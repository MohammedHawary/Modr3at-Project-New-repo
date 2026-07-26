/**
 * Prisma seed file - essential data only
 * Seeds what the project needs at minimum to function:
 * attendance types, admin user, and site config
 */
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";
import {
  Prisma,
  PrismaClient,
} from "../src/generated/prisma/client.js";
import { DEFAULT_SITE_CONTENT } from "../src/modules/site-content/types/site-content.types.js";
import { DEFAULT_SITE_IMAGES } from "../src/modules/site-images/types/site-images.types.js";

const saltRounds = parseInt(process.env.PASSWORD_SALT_ROUNDS || "12", 10);

async function seedDatabase(connectionString: string, dbName: string) {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  console.log(`\n🌱 Seeding essential data for ${dbName}...`);

  // --- Attendance Types (required for soldiers) ---
  const attendanceTypes = [
    { name: "قوة المركز", color: "#22c55e", affectsStrength: true, sortOrder: 1 },
    { name: "مرحل", color: "#f59e0b", affectsStrength: false, sortOrder: 2 },
    { name: "غائب", color: "#ef4444", affectsStrength: true, sortOrder: 3 },
    { name: "إجازة", color: "#3b82f6", affectsStrength: false, sortOrder: 4 },
  ];

  const attendanceTypeMap = new Map<string, number>();
  for (const item of attendanceTypes) {
    const existing = await prisma.attendanceType.findFirst({
      where: { name: item.name },
    });
    if (existing) {
      attendanceTypeMap.set(item.name, existing.id);
    } else {
      const result = await prisma.attendanceType.create({ data: item });
      attendanceTypeMap.set(item.name, result.id);
    }
  }
  console.log("✅ Attendance types seeded");

  // --- Sub Attendance Types ---
  const subAttendanceTypes = [
    {
      name: "موجود بالطابور",
      attendanceTypeId: attendanceTypeMap.get("قوة المركز")!,
      color: "#22c55e",
      sortOrder: 1,
    },
    {
      name: "ترحيل طبيعي",
      attendanceTypeId: attendanceTypeMap.get("مرحل")!,
      color: "#f59e0b",
      sortOrder: 1,
    },
    {
      name: "هروب",
      attendanceTypeId: attendanceTypeMap.get("غائب")!,
      color: "#b91c1c",
      sortOrder: 1,
    },
  ];

  for (const item of subAttendanceTypes) {
    const existing = await prisma.subAttendanceType.findFirst({
      where: { name: item.name, attendanceTypeId: item.attendanceTypeId },
    });
    if (!existing) {
      await prisma.subAttendanceType.create({ data: item });
    }
  }
  console.log("✅ Sub attendance types seeded");

  // --- Admin User (required to log in) ---
  const adminPassword = await bcrypt.hash("admin", saltRounds);
  const existingAdmin = await prisma.user.findFirst({
    where: { username: "admin" },
  });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        militaryId: "MIL-ADMIN",
        username: "admin",
        label: "مدير النظام",
        password: adminPassword,
        role: "ADMIN",
        userType: "SYSTEM",
        unitId: null,
        jwtVersion: 0,
      },
    });
  }
  console.log("✅ Admin user seeded");

  // --- Site Content (singleton, read on every page) ---
  const existingContent = await prisma.siteContent.findFirst();
  if (!existingContent) {
    await prisma.siteContent.create({
      data: {
        content: DEFAULT_SITE_CONTENT as unknown as Prisma.InputJsonValue,
      },
    });
  }
  console.log("✅ Site content seeded");

  // --- Site Images (singleton, read on every page) ---
  const existingImages = await prisma.siteImages.findFirst();
  if (!existingImages) {
    await prisma.siteImages.create({
      data: {
        images: DEFAULT_SITE_IMAGES as unknown as Prisma.InputJsonValue,
      },
    });
  }
  console.log("✅ Site images seeded");

  // --- Theme Colors (singleton, read on every page) ---
  const existingTheme = await prisma.themeColor.findFirst();
  if (!existingTheme) {
    await prisma.themeColor.create({
      data: {
        colors: {
          primary: "#1e3a5f",
          secondary: "#2d5a87",
          accent: "#f59e0b",
          background: "#f3f4f6",
          text: "#1f2937",
        },
      },
    });
  }
  console.log("✅ Theme colors seeded");

  console.log(`\n🎉 Seed completed successfully for ${dbName}!\n`);

  await prisma.$disconnect();
}

async function main() {
  const dbUrl = process.env.DATABASE_URL;
  const dbName = process.env.NODE_ENV?.toUpperCase();

  if (!dbUrl || !dbName) {
    throw new Error("Database Url & Database Name are required.");
  }

  await seedDatabase(dbUrl, dbName);

  console.log("\n✅ All databases seeded successfully!");
}

main().catch(console.error);
