
ALTER TABLE public.literacy_enrollments 
  ADD COLUMN IF NOT EXISTS reading_level text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS writing_level text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS reading_writing_level text NOT NULL DEFAULT '';

ALTER TABLE public.literacy_progress 
  ADD COLUMN IF NOT EXISTS step text NOT NULL DEFAULT '';

ALTER TABLE public.literacy_progress 
  ALTER COLUMN score SET DEFAULT 0,
  ALTER COLUMN max_score SET DEFAULT 0;
