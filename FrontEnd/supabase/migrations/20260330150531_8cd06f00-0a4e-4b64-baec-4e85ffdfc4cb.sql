
-- Shooting types table
CREATE TABLE public.shooting_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  is_training_authority boolean NOT NULL DEFAULT false,
  max_score integer NOT NULL DEFAULT 4,
  score_ranges jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.shooting_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY "shooting_types_all" ON public.shooting_types FOR ALL TO public USING (true) WITH CHECK (true);

-- Shooting tests table
CREATE TABLE public.shooting_tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  soldier_id uuid NOT NULL REFERENCES public.soldiers(id) ON DELETE CASCADE,
  shooting_type_id uuid NOT NULL REFERENCES public.shooting_types(id) ON DELETE CASCADE,
  score integer NOT NULL DEFAULT 0,
  date text NOT NULL,
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.shooting_tests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "shooting_tests_all" ON public.shooting_tests FOR ALL TO public USING (true) WITH CHECK (true);
