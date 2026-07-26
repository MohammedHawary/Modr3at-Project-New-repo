ALTER TABLE "blood_donation_soldiers" DROP CONSTRAINT "blood_donation_soldiers_donation_id_fkey";

ALTER TABLE "blood_donation_soldiers"
ADD CONSTRAINT "blood_donation_soldiers_donation_id_fkey"
FOREIGN KEY ("donation_id") REFERENCES "blood_donation_records"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;
