CREATE TABLE "bathroom_resource_items" (
  "id" SERIAL NOT NULL,
  "bathroom_id" INTEGER NOT NULL,
  "name" TEXT NOT NULL,
  "working_count" INTEGER NOT NULL DEFAULT 0,
  "broken_count" INTEGER NOT NULL DEFAULT 0,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "bathroom_resource_items_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "bathroom_resource_items_bathroom_id_idx" ON "bathroom_resource_items"("bathroom_id");
CREATE UNIQUE INDEX "bathroom_resource_items_bathroom_id_name_key" ON "bathroom_resource_items"("bathroom_id", "name");

ALTER TABLE "bathroom_resource_items"
  ADD CONSTRAINT "bathroom_resource_items_bathroom_id_fkey"
  FOREIGN KEY ("bathroom_id") REFERENCES "bathrooms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "bathroom_resource_items" ("bathroom_id", "name", "working_count", "broken_count", "sort_order")
SELECT b."id", item."name", 10, 0, item."sort_order"
FROM "bathrooms" b
CROSS JOIN (
  VALUES
    ('حنفية', 1),
    ('محبس زاوي', 2),
    ('سيفون صرف', 3),
    ('مراية', 4),
    ('خرطوم', 5),
    ('سلك زباب', 6),
    ('لمبة', 7),
    ('دواية', 8),
    ('خلاط حوض', 9),
    ('خلاط دش', 10),
    ('ماسورة دش', 11),
    ('سخان طاقة شمسية', 12),
    ('لي سخان', 13),
    ('باب', 14),
    ('قلب خلاط', 15)
) AS item("name", "sort_order")
ON CONFLICT ("bathroom_id", "name") DO NOTHING;
