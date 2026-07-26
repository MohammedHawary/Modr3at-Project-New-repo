CREATE TABLE "barracks_resource_items" (
  "id" SERIAL NOT NULL,
  "barracks_id" INTEGER NOT NULL,
  "name" TEXT NOT NULL,
  "working_count" INTEGER NOT NULL DEFAULT 0,
  "broken_count" INTEGER NOT NULL DEFAULT 0,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "barracks_resource_items_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "barracks_resource_items_barracks_id_idx" ON "barracks_resource_items"("barracks_id");
CREATE UNIQUE INDEX "barracks_resource_items_barracks_id_name_key" ON "barracks_resource_items"("barracks_id", "name");

ALTER TABLE "barracks_resource_items"
  ADD CONSTRAINT "barracks_resource_items_barracks_id_fkey"
  FOREIGN KEY ("barracks_id") REFERENCES "barracks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "barracks_resource_items" ("barracks_id", "name", "working_count", "broken_count", "sort_order")
SELECT b."id", item."name", b."capacity", 0, item."sort_order"
FROM "barracks" b
CROSS JOIN (
  VALUES
    ('المراتب', 1),
    ('المخدات', 2),
    ('سلك زباب', 3),
    ('دواية', 4),
    ('لمبة', 5),
    ('مروحة', 6),
    ('صاعق نموس', 7),
    ('باب', 8)
) AS item("name", "sort_order")
ON CONFLICT ("barracks_id", "name") DO NOTHING;
