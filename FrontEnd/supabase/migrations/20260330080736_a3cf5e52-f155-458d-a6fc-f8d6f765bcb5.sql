
-- Add transfer fields to soldiers table
ALTER TABLE public.soldiers ADD COLUMN transfer_unit TEXT DEFAULT NULL;
ALTER TABLE public.soldiers ADD COLUMN transfer_date TEXT DEFAULT NULL;

-- Create transfer_units table for managing available transfer units
CREATE TABLE public.transfer_units (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.transfer_units ENABLE ROW LEVEL SECURITY;

-- Allow all access (same pattern as other tables)
CREATE POLICY "transfer_units_all" ON public.transfer_units FOR ALL TO public USING (true) WITH CHECK (true);
