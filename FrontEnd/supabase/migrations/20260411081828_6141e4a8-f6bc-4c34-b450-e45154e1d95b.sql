ALTER TABLE public.soldiers ADD COLUMN arrival_date text DEFAULT NULL;

-- Backfill existing soldiers with their created_at date
UPDATE public.soldiers SET arrival_date = to_char(created_at, 'YYYY-MM-DD') WHERE arrival_date IS NULL;