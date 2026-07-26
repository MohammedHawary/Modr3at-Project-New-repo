
CREATE TABLE public.attendance_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  affects_strength boolean NOT NULL DEFAULT false,
  color text NOT NULL DEFAULT '#6b7280',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.attendance_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "attendance_types_all" ON public.attendance_types FOR ALL TO public USING (true) WITH CHECK (true);

-- Insert default attendance types
INSERT INTO public.attendance_types (name, affects_strength, color, sort_order) VALUES
  ('حاضر', false, '#22c55e', 0),
  ('غائب', true, '#ef4444', 1),
  ('مأذون', true, '#f59e0b', 2),
  ('مستشفى', true, '#3b82f6', 3);
