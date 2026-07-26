
-- Punishment types (settings)
CREATE TABLE public.punishment_types (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.punishment_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY "punishment_types_all" ON public.punishment_types FOR ALL TO public USING (true) WITH CHECK (true);

-- Punishment records
CREATE TABLE public.punishment_records (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  soldier_id uuid NOT NULL REFERENCES public.soldiers(id) ON DELETE CASCADE,
  punishment_type text NOT NULL DEFAULT '',
  reason text NOT NULL DEFAULT '',
  notes text,
  date text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.punishment_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "punishment_records_all" ON public.punishment_records FOR ALL TO public USING (true) WITH CHECK (true);
