import { Client } from "pg";

const resourceDefaults = [
  { name: "سلك زباب", total: 6, sortOrder: 3 },
  { name: "دواية", total: 6, sortOrder: 4 },
  { name: "لمبة", total: 6, sortOrder: 5 },
  { name: "مروحة", total: 3, sortOrder: 6 },
  { name: "صاعق نموس", total: 2, sortOrder: 7 },
  { name: "باب", total: 1, sortOrder: 8 },
];

type UpdatedResourceRow = {
  name: string;
  affected_count: string;
};

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const client = new Client({ connectionString: databaseUrl });

try {
  await client.connect();
  await client.query("BEGIN");

  const updatedRows: UpdatedResourceRow[] = [];

  for (const resourceDefault of resourceDefaults) {
    const result = await client.query<UpdatedResourceRow>(
      `
        WITH upserted AS (
          INSERT INTO barracks_resource_items (
            barracks_id,
            name,
            working_count,
            broken_count,
            sort_order,
            created_at,
            updated_at
          )
          SELECT
            barracks.id,
            $1,
            $2,
            0,
            $3,
            NOW(),
            NOW()
          FROM barracks
          ON CONFLICT (barracks_id, name) DO UPDATE SET
            broken_count = LEAST(barracks_resource_items.broken_count, $2),
            working_count = $2 - LEAST(barracks_resource_items.broken_count, $2),
            sort_order = $3,
            updated_at = NOW()
          RETURNING name
        )
        SELECT name, COUNT(*) AS affected_count
        FROM upserted
        GROUP BY name
      `,
      [resourceDefault.name, resourceDefault.total, resourceDefault.sortOrder],
    );

    updatedRows.push(...result.rows);
  }

  await client.query("COMMIT");

  console.log("Barracks resource defaults updated:");
  for (const row of updatedRows) {
    console.log(`- ${row.name}: ${row.affected_count} rows`);
  }
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
