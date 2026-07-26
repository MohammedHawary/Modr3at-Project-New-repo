ALTER TABLE public.medical_visits 
  ADD COLUMN IF NOT EXISTS hospital text DEFAULT '',
  ADD COLUMN IF NOT EXISTS procedure text DEFAULT '',
  ADD COLUMN IF NOT EXISTS medical_status text DEFAULT '';