import { Client } from "pg";

const expectedEnumLabels: Record<string, string[]> = {
  EconomicStatus: ["منخفض", "متوسط", "مرتفع"],
  Government: [
    "القاهره",
    "الجيزه",
    "الاسكندريه",
    "دمياط",
    "الدقهليه",
    "البحيره",
    "كفر الشيخ",
    "المنوفيه",
    "الغربيه",
    "الشرقيه",
    "الاسماعيليه",
    "بورسعيد",
    "السويس",
    "القليوبيه",
    "الفيوم",
    "بني سويف",
    "المنيا",
    "اسيوط",
    "سوهاج",
    "قنا",
    "الاقصر",
    "اسوان",
    "البحر الاحمر",
    "مطروح",
    "الوادي الجديد",
    "شمال سيناء",
    "جنوب سيناء",
  ],
  MaritalStatus: ["أعزب", "متزوج"],
  Qualification: ["عالي", "فوق المتوسط", "متوسط", "عادة"],
  Religion: ["مسلم", "مسيحى"],
};

type EnumRow = {
  enum_name: string;
  enum_label: string;
};

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const client = new Client({ connectionString: databaseUrl });

const normalizeLabels = (labels: string[]) => [...labels].sort((left, right) => left.localeCompare(right, "ar"));

try {
  await client.connect();

  const result = await client.query<EnumRow>(`
    SELECT t.typname AS enum_name, e.enumlabel AS enum_label
    FROM pg_type t
    JOIN pg_enum e ON e.enumtypid = t.oid
    WHERE t.typname = ANY($1::text[])
    ORDER BY t.typname, e.enumsortorder
  `, [Object.keys(expectedEnumLabels)]);

  const actualByEnum = new Map<string, string[]>();

  for (const row of result.rows) {
    const labels = actualByEnum.get(row.enum_name) ?? [];
    labels.push(row.enum_label);
    actualByEnum.set(row.enum_name, labels);
  }

  const failures: string[] = [];

  for (const [enumName, expectedLabels] of Object.entries(expectedEnumLabels)) {
    const actualLabels = actualByEnum.get(enumName) ?? [];
    const normalizedExpected = normalizeLabels(expectedLabels);
    const normalizedActual = normalizeLabels(actualLabels);

    if (normalizedExpected.join("|") !== normalizedActual.join("|")) {
      failures.push(
        `${enumName}: expected [${expectedLabels.join(", ")}] but found [${actualLabels.join(", ")}]`,
      );
    }
  }

  if (failures.length > 0) {
    console.error("Database enum drift detected:");
    for (const failure of failures) {
      console.error(`- ${failure}`);
    }
    process.exit(1);
  }

  console.log("Database enums match Prisma expectations.");
} finally {
  await client.end();
}
