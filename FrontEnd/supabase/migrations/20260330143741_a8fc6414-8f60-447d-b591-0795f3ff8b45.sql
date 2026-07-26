
-- Create specializations lookup table (same pattern as weapons)
CREATE TABLE public.specializations (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.specializations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "specializations_all" ON public.specializations FOR ALL TO public USING (true) WITH CHECK (true);

-- Add specialization column to soldiers
ALTER TABLE public.soldiers ADD COLUMN specialization text DEFAULT '' NOT NULL;
