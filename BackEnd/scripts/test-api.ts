/**
 * API Test Script — uses Prisma to seed data, then hits endpoints via fetch.
 * Run with: bun run --env-file=.env.development scripts/test-api.ts
 */
import { PrismaClient, Government } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import { randomInt } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE_URL = process.env.API_URL ?? "http://localhost:3001/api/v1";
const OUTPUT_FILE = join(__dirname, "api-test-results.md");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

let token = "";
const results: string[] = [];

// ─── Helpers ───────────────────────────────────────────────────────────────────

async function login(username: string, password: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error(`Login failed: ${res.status} ${res.statusText}`);
  const data = (await res.json()) as { accessToken: string };
  return data.accessToken;
}

async function api(method: string, path: string, body?: unknown) {
  const opts: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  };
  if (body) opts.body = JSON.stringify(body);
  return fetch(`${BASE_URL}${path}`, opts);
}

function report(
  title: string,
  method: string,
  url: string,
  payload: unknown,
  status: number,
  response: unknown,
) {
  const payloadJson = payload
    ? `\n**Payload:**\n\`\`\`json\n${JSON.stringify(payload, null, 2)}\n\`\`\``
    : "";
  const responseJson = JSON.stringify(response, null, 2);
  results.push(`
### ${title}

| Item | Value |
|------|-------|
| **Method** | \`${method}\` |
| **URL** | \`${url}\` |${payloadJson}
| **Status** | \`${status}\` |
| **Response** |
\`\`\`json
${responseJson}
\`\`\`
`);
  const icon = status >= 200 && status < 300 ? "✓" : "✗";
  console.log(`  ${icon} ${status}  ${title}`);
}

// ─── Seed ──────────────────────────────────────────────────────────────────────

async function seedData() {
  const phase = await prisma.phase.create({
    data: {
      name: `Test Phase ${randomInt(10000, 99999)}`,
      year: "2099",
      expectedCount: 5,
    },
  });

  const soldiers: { id: number }[] = [];
  for (let i = 0; i < 3; i++) {
    const s = await prisma.soldier.create({
      data: {
        name: `Test Soldier ${randomInt(10000, 99999)}`,
        militaryNumber: `SEED-${randomInt(100000, 999999)}`,
        registryNumber: "999",
        phaseId: phase.id,
        religion: "MUSLIM",
        governorate: Government.CAIRO,
        maritalStatus: "SINGLE",
        attendanceTypeId: undefined,
      },
    });
    soldiers.push(s);
    await prisma.securityRecord.create({
      data: {
        soldierId: s.id,
        status: "CLEAR",
        notes: "",
        updatedBy: "system",
      },
    });
  }

  const unit = await prisma.unit.findFirst();
  return { phase, soldiers, unitId: unit?.id ?? null };
}

async function cleanup(phaseId: number) {
  await prisma.$transaction(async (tx) => {
    // delete soldiers + cascade
    const soldierIds = await tx.soldier.findMany({ where: { phaseId }, select: { id: true } });
    for (const s of soldierIds) {
      await tx.soldier.delete({ where: { id: s.id } });
    }
    await tx.phase.delete({ where: { id: phaseId } });
  });
}

// ─── Tests ─────────────────────────────────────────────────────────────────────

async function runTests() {
  console.log("\n📡 Starting API tests...\n");

  console.log("🔑 Logging in...");
  token = await login("admin", "admin");
  console.log(`  Token: ${token.substring(0, 20)}...`);

  console.log("\n🌱 Seeding test data...");
  const { phase, soldiers, unitId } = await seedData();
  const soldierIds = soldiers.map((s) => s.id);
  console.log(`  Phase: ${phase.name} (id: ${phase.id})`);
  console.log(`  Soldiers: ${soldierIds.join(", ")}`);
  if (unitId) console.log(`  Unit: ${unitId}`);

  // 1 ─ Create Soldier (success)
  console.log("\n📝 1. Create Soldier (Success)");
  const milNum = `API-${randomInt(100000, 999999)}`;
  const p1 = {
    name: "API Test Soldier",
    militaryNumber: milNum,
    registryNumber: "999",
    weapon: "آلي",
    religion: "MUSLIM",
    governorate: "القاهرة",
    maritalStatus: "SINGLE",
    attendance: "PRESENT",
  };
  const r1 = await api("POST", "/soldiers", p1);
  report(
    "Create Soldier (Success)",
    "POST",
    `${BASE_URL}/soldiers`,
    p1,
    r1.status,
    await r1.json(),
  );

  // 2 ─ Create Soldier (duplicate military number)
  console.log("\n📝 2. Create Soldier (Duplicate Military Number)");
  const p2 = { name: "Duplicate", militaryNumber: milNum, registryNumber: "999" };
  const r2 = await api("POST", "/soldiers", p2);
  report(
    "Create Soldier (Duplicate)",
    "POST",
    `${BASE_URL}/soldiers`,
    p2,
    r2.status,
    await r2.json(),
  );

  // 3 ─ Bulk Update (only attendance — null fields skipped)
  console.log("\n📝 3. Bulk Update (null = skip)");
  const p3 = { soldierIds, attendance: "PRESENT" };
  const r3 = await api("POST", "/soldiers/bulk-update", p3);
  report(
    "Bulk Update (null = skip)",
    "POST",
    `${BASE_URL}/soldiers/bulk-update`,
    p3,
    r3.status,
    await r3.json(),
  );

  // 4 ─ Bulk Update (set unitId)
  if (unitId) {
    console.log("\n📝 4. Bulk Update (set unitId)");
    const p4 = { soldierIds, unitId };
    const r4 = await api("POST", "/soldiers/bulk-update", p4);
    report(
      "Bulk Update (set unitId)",
      "POST",
      `${BASE_URL}/soldiers/bulk-update`,
      p4,
      r4.status,
      await r4.json(),
    );
  }

  // 5 ─ Bulk Attendance
  console.log("\n📝 5. Bulk Attendance Update");
  const p5 = { soldierIds, attendance: "ABSENT" };
  const r5 = await api("POST", "/soldiers/bulk-attendance", p5);
  report(
    "Bulk Attendance",
    "POST",
    `${BASE_URL}/soldiers/bulk-attendance`,
    p5,
    r5.status,
    await r5.json(),
  );

  // 6 ─ Create Phase (ensure <2 active phases first)
  console.log("\n📝 6. Create Test Phase");
  const activePhases = await prisma.phase.findMany({
    where: { status: "ACTIVE" },
    select: { id: true },
    take: 3,
  });
  if (activePhases.length >= 2) {
    // delete oldest active phase to make room
    await prisma.phase.delete({ where: { id: activePhases[0].id } });
    console.log(`  Deleted phase ${activePhases[0].id} to make room`);
  }
  const p6 = { name: `API Phase ${randomInt(10000, 99999)}`, year: "2099", expectedCount: 10 };
  const r6 = await api("POST", "/phases", p6);
  const phase6 = (await r6.json()) as { id?: number };
  report("Create Phase", "POST", `${BASE_URL}/phases`, p6, r6.status, phase6);

  // 7 ─ Delete Phase Cascade
  if (phase6.id) {
    console.log("\n📝 7. Delete Phase Cascade");
    const r7 = await api("DELETE", `/phases/${phase6.id}`);
    report(
      "Delete Phase Cascade",
      "DELETE",
      `${BASE_URL}/phases/${phase6.id}`,
      undefined,
      r7.status,
      await r7.json(),
    );
  }

  // Cleanup
  console.log("\n🧹 Cleaning up...");
  await cleanup(phase.id);

  // Write MD
  const md = `# API Test Results

**Date:** ${new Date().toISOString()}
**Base URL:** ${BASE_URL}
**User:** admin

${results.join("\n")}
`;
  await writeFile(OUTPUT_FILE, md, "utf8");
  console.log(`\n✅ Results → ${OUTPUT_FILE}`);
}

runTests()
  .then(() => {
    console.log("\n✅ Done!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("\n❌", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
