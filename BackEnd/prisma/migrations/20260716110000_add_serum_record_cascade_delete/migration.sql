ALTER TABLE "serum_soldiers" DROP CONSTRAINT "serum_soldiers_serum_id_fkey";

ALTER TABLE "serum_soldiers"
ADD CONSTRAINT "serum_soldiers_serum_id_fkey"
FOREIGN KEY ("serum_id") REFERENCES "serum_records"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;
