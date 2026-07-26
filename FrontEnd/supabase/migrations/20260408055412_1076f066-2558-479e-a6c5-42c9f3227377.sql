
-- Literacy courses table
CREATE TABLE public.literacy_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.literacy_courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "literacy_courses_all" ON public.literacy_courses FOR ALL TO public USING (true) WITH CHECK (true);

-- Literacy enrollments (soldier <-> course)
CREATE TABLE public.literacy_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  soldier_id uuid NOT NULL REFERENCES public.soldiers(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.literacy_courses(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'ملتحق',
  enrolled_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(soldier_id, course_id)
);
ALTER TABLE public.literacy_enrollments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "literacy_enrollments_all" ON public.literacy_enrollments FOR ALL TO public USING (true) WITH CHECK (true);

-- Literacy progress records
CREATE TABLE public.literacy_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id uuid NOT NULL REFERENCES public.literacy_enrollments(id) ON DELETE CASCADE,
  date text NOT NULL,
  score integer NOT NULL DEFAULT 0,
  max_score integer NOT NULL DEFAULT 100,
  notes text DEFAULT '',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.literacy_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "literacy_progress_all" ON public.literacy_progress FOR ALL TO public USING (true) WITH CHECK (true);
