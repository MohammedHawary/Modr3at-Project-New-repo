CREATE TABLE IF NOT EXISTS public.user_theme_preferences (
  user_id text PRIMARY KEY,
  colors jsonb,
  design_tokens jsonb,
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.user_theme_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_theme_preferences_all"
ON public.user_theme_preferences
FOR ALL
USING (true)
WITH CHECK (true);