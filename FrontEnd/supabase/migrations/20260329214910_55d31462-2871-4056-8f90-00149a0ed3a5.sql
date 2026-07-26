
-- ============================================
-- منظومة إدارة مركز تدريب المدرعات - قاعدة البيانات الكاملة
-- ============================================

-- 1. PHASES (الدفعات)
CREATE TABLE public.phases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  year TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended')),
  expected_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ
);
ALTER TABLE public.phases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "phases_all" ON public.phases FOR ALL USING (true) WITH CHECK (true);

-- 2. WEAPONS (الأسلحة)
CREATE TABLE public.weapons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.weapons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "weapons_all" ON public.weapons FOR ALL USING (true) WITH CHECK (true);

-- 3. UNITS (الوحدات)
CREATE TABLE public.units (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  commander TEXT,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
CREATE POLICY "units_all" ON public.units FOR ALL USING (true) WITH CHECK (true);

-- 4. SUB_UNITS (الوحدات الفرعية)
CREATE TABLE public.sub_units (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'أخرى',
  commander TEXT,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.sub_units ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sub_units_all" ON public.sub_units FOR ALL USING (true) WITH CHECK (true);

-- 5. SOLDIERS (الجنود)
CREATE TABLE public.soldiers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  military_number TEXT NOT NULL,
  registry_number TEXT NOT NULL DEFAULT '',
  unit_id UUID REFERENCES public.units(id) ON DELETE SET NULL,
  weapon TEXT NOT NULL DEFAULT '',
  religion TEXT NOT NULL DEFAULT 'مسلم',
  governorate TEXT NOT NULL DEFAULT '',
  marital_status TEXT NOT NULL DEFAULT 'أعزب',
  phase_id UUID REFERENCES public.phases(id) ON DELETE SET NULL,
  sub_unit_id UUID REFERENCES public.sub_units(id) ON DELETE SET NULL,
  barracks_id UUID,
  economic_status TEXT,
  attendance TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.soldiers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "soldiers_all" ON public.soldiers FOR ALL USING (true) WITH CHECK (true);

-- 6. BARRACKS (العنابر)
CREATE TABLE public.barracks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sub_unit_id UUID NOT NULL,
  name TEXT NOT NULL,
  capacity INT NOT NULL DEFAULT 0,
  broken_beds INT NOT NULL DEFAULT 0,
  broken_lockers INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.barracks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "barracks_all" ON public.barracks FOR ALL USING (true) WITH CHECK (true);

-- 7. BATHROOMS (الحمامات)
CREATE TABLE public.bathrooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sub_unit_id UUID NOT NULL,
  name TEXT NOT NULL,
  toilets_total INT NOT NULL DEFAULT 0,
  toilets_broken INT NOT NULL DEFAULT 0,
  urinals_total INT NOT NULL DEFAULT 0,
  urinals_broken INT NOT NULL DEFAULT 0,
  sinks_total INT NOT NULL DEFAULT 0,
  sinks_broken INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.bathrooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bathrooms_all" ON public.bathrooms FOR ALL USING (true) WITH CHECK (true);

-- 8. CUSTOM_BROKEN_ITEMS (عناصر مكسورة مخصصة)
CREATE TABLE public.custom_broken_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sub_unit_id UUID NOT NULL,
  name TEXT NOT NULL,
  total INT NOT NULL DEFAULT 0,
  broken INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.custom_broken_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "custom_broken_items_all" ON public.custom_broken_items FOR ALL USING (true) WITH CHECK (true);

-- 9. MEDICAL_VISITS (الكشوفات الطبية)
CREATE TABLE public.medical_visits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  soldier_id UUID NOT NULL REFERENCES public.soldiers(id) ON DELETE CASCADE,
  clinic TEXT NOT NULL,
  date TEXT NOT NULL,
  diagnosis TEXT NOT NULL DEFAULT '',
  treatment TEXT NOT NULL DEFAULT '',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.medical_visits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "medical_visits_all" ON public.medical_visits FOR ALL USING (true) WITH CHECK (true);

-- 10. DISMISSAL_RECORDS (سجلات الرفت)
CREATE TABLE public.dismissal_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  soldier_id UUID NOT NULL REFERENCES public.soldiers(id) ON DELETE CASCADE,
  scheduled_date TEXT NOT NULL,
  result TEXT,
  result_date TEXT,
  reason TEXT NOT NULL DEFAULT '',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.dismissal_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "dismissal_records_all" ON public.dismissal_records FOR ALL USING (true) WITH CHECK (true);

-- 11. SERUM_RECORDS (سجلات الأمصال)
CREATE TABLE public.serum_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  serum_type TEXT NOT NULL,
  date TEXT NOT NULL,
  soldier_ids UUID[] NOT NULL DEFAULT '{}',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.serum_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "serum_records_all" ON public.serum_records FOR ALL USING (true) WITH CHECK (true);

-- 12. BLOOD_DONATION_RECORDS (سجلات التبرع بالدم)
CREATE TABLE public.blood_donation_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date TEXT NOT NULL,
  soldier_ids UUID[] NOT NULL DEFAULT '{}',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.blood_donation_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "blood_donation_records_all" ON public.blood_donation_records FOR ALL USING (true) WITH CHECK (true);

-- 13. SECURITY_RECORDS (سجلات الأمن)
CREATE TABLE public.security_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  soldier_id UUID NOT NULL REFERENCES public.soldiers(id) ON DELETE CASCADE UNIQUE,
  status TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT
);
ALTER TABLE public.security_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "security_records_all" ON public.security_records FOR ALL USING (true) WITH CHECK (true);

-- 14. FITNESS_TESTS (اختبارات اللياقة)
CREATE TABLE public.fitness_tests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  soldier_id UUID NOT NULL REFERENCES public.soldiers(id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  push_ups INT NOT NULL DEFAULT 0,
  push_ups_percent NUMERIC,
  sit_ups INT NOT NULL DEFAULT 0,
  sit_ups_percent NUMERIC,
  pull_ups INT NOT NULL DEFAULT 0,
  pull_ups_percent NUMERIC,
  modified_push_ups INT NOT NULL DEFAULT 0,
  modified_push_ups_percent NUMERIC,
  run_time_seconds INT NOT NULL DEFAULT 0,
  run_percent NUMERIC,
  overall_percent NUMERIC,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.fitness_tests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fitness_tests_all" ON public.fitness_tests FOR ALL USING (true) WITH CHECK (true);

-- 15. MEDICAL_SETTINGS (إعدادات الطبية)
CREATE TABLE public.medical_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  items JSONB NOT NULL DEFAULT '[]'
);
ALTER TABLE public.medical_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "medical_settings_all" ON public.medical_settings FOR ALL USING (true) WITH CHECK (true);

-- Insert default medical settings
INSERT INTO public.medical_settings (key, items) VALUES
  ('specialties', '["باطنة","عظام","جلدية","عيون","أنف وأذن","أسنان","جراحة","مخ وأعصاب","صدر","قلب","مسالك بولية","نفسية","أخرى"]'),
  ('hospitals', '["المستشفى العسكري","مستشفى الجلاء","مستشفى القبة","مستشفى المعاده","مستشفى الحلمية","مستشفى طابا","مستشفى كوبري القبة","مستشفى الهايكستب","أخرى"]'),
  ('visitResults', '["راحة من الخدمات والطوابير","راحة أسبوع","راحة 3 أيام","راحة يوم","عودة للوحدة","تحويل مستشفى","تمارض","متابعة","أخرى"]'),
  ('dismissalReasons', '["حالة نفسية","إصابة مزمنة","مرض مزمن","عدم لياقة طبية","إعاقة","أخرى"]'),
  ('serumTypes', '["التيتانوس","الأنفلونزا","الالتهاب الكبدي","الحمى الشوكية","كورونا","أخرى"]');

-- 16. SITE_CONTENT (محتوى الموقع)
CREATE TABLE public.site_content (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  content JSONB NOT NULL DEFAULT '{}'
);
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "site_content_all" ON public.site_content FOR ALL USING (true) WITH CHECK (true);

-- 17. SITE_IMAGES (صور الموقع)
CREATE TABLE public.site_images (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  images JSONB NOT NULL DEFAULT '{}'
);
ALTER TABLE public.site_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "site_images_all" ON public.site_images FOR ALL USING (true) WITH CHECK (true);

-- 18. THEME_COLORS (ألوان الثيم)
CREATE TABLE public.theme_colors (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  colors JSONB NOT NULL DEFAULT '{}'
);
ALTER TABLE public.theme_colors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "theme_colors_all" ON public.theme_colors FOR ALL USING (true) WITH CHECK (true);

-- 19. SYSTEM_USERS (مستخدمي النظام)
CREATE TABLE public.system_users (
  id TEXT PRIMARY KEY,
  password TEXT NOT NULL,
  role TEXT NOT NULL,
  label TEXT NOT NULL
);
ALTER TABLE public.system_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "system_users_all" ON public.system_users FOR ALL USING (true) WITH CHECK (true);

-- Insert default system users
INSERT INTO public.system_users (id, password, role, label) VALUES
  ('admin', 'admin123', 'admin', 'المدير العام'),
  ('personnel', 'personnel123', 'personnel', 'شئون الأفراد'),
  ('medical', 'medical123', 'medical', 'الطبية'),
  ('security', 'security123', 'security', 'الأمن'),
  ('fitness', 'fitness123', 'fitness', 'اللياقة البدنية'),
  ('viewer', 'viewer123', 'viewer', 'مستخدم عاده (استعلام)');

-- 20. UNIT_USERS (مستخدمي الوحدات)
CREATE TABLE public.unit_users (
  id TEXT PRIMARY KEY,
  password TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  label TEXT NOT NULL
);
ALTER TABLE public.unit_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "unit_users_all" ON public.unit_users FOR ALL USING (true) WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX idx_soldiers_phase ON public.soldiers(phase_id);
CREATE INDEX idx_soldiers_unit ON public.soldiers(unit_id);
CREATE INDEX idx_soldiers_military_number ON public.soldiers(military_number);
CREATE INDEX idx_medical_visits_soldier ON public.medical_visits(soldier_id);
CREATE INDEX idx_medical_visits_clinic ON public.medical_visits(clinic);
CREATE INDEX idx_dismissal_records_soldier ON public.dismissal_records(soldier_id);
CREATE INDEX idx_fitness_tests_soldier ON public.fitness_tests(soldier_id);
CREATE INDEX idx_security_records_soldier ON public.security_records(soldier_id);
CREATE INDEX idx_sub_units_unit ON public.sub_units(unit_id);
