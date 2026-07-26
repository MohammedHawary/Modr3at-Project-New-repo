import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client.js";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  console.log("DATABASE_URL:", process.env.DATABASE_URL);

  // Test if table exists
  const tables = await prisma.$queryRawUnsafe(`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'attendance_types'
  `);
  console.log("Tables found:", tables);

  // Test inserting into attendance_types without defaults
  try {
    const result = await prisma.$queryRawUnsafe(`
      INSERT INTO attendance_types (id, name, color, affects_strength, sort_order)
      VALUES ('test-1', 'Test', '#000000', true, 1)
      RETURNING *
    `);
    console.log("Insert result:", result);

    // Delete test record
    await prisma.$queryRawUnsafe(`DELETE FROM attendance_types WHERE id = 'test-1'`);
    console.log("Insert succeeded!");
  } catch (e) {
    console.log("Insert error:", e.message);
  }

  // Try using create with model - explicitly provide id
  try {
    const ct = await prisma.attendanceType.create({
      data: {
        id: 2,
        name: "Test2",
        color: "#000000",
        affectsStrength: true,
        sortOrder: 2,
      },
    });
    console.log("Model create result:", ct);
  } catch (e) {
    console.log("Model create error:", e.message);
  }

  await prisma.$disconnect();
}

main().catch(console.error);
