
-- Social status types (shared across all units)
CREATE TABLE public.social_status_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.social_status_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY social_status_types_all ON public.social_status_types FOR ALL USING (true) WITH CHECK (true);

-- Social status records per soldier
CREATE TABLE public.soldier_social_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  soldier_id uuid NOT NULL,
  status_type_id uuid NOT NULL,
  notes text NOT NULL DEFAULT '',
  date text NOT NULL,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.soldier_social_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY soldier_social_records_all ON public.soldier_social_records FOR ALL USING (true) WITH CHECK (true);
CREATE INDEX idx_soldier_social_records_soldier ON public.soldier_social_records(soldier_id);
CREATE INDEX idx_soldier_social_records_type ON public.soldier_social_records(status_type_id);
