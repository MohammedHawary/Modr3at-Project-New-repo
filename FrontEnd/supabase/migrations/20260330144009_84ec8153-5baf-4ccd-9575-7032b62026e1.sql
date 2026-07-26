
CREATE OR REPLACE FUNCTION public.validate_add_soldier(
  p_name text, p_military_number text, p_registry_number text DEFAULT ''::text,
  p_unit_id text DEFAULT NULL::text, p_weapon text DEFAULT ''::text, p_religion text DEFAULT 'مسلم'::text,
  p_governorate text DEFAULT ''::text, p_marital_status text DEFAULT 'أعزب'::text,
  p_phase_id text DEFAULT NULL::text, p_sub_unit_id text DEFAULT NULL::text,
  p_barracks_id text DEFAULT NULL::text, p_economic_status text DEFAULT NULL::text,
  p_attendance text DEFAULT ''::text, p_specialization text DEFAULT ''::text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  new_id uuid;
BEGIN
  IF p_name IS NULL OR trim(p_name) = '' THEN
    RETURN jsonb_build_object('success', false, 'error', 'الاسم مطلوب');
  END IF;
  IF p_military_number IS NULL OR trim(p_military_number) = '' THEN
    RETURN jsonb_build_object('success', false, 'error', 'الرقم العسكري مطلوب');
  END IF;
  IF p_registry_number IS NULL OR trim(p_registry_number) = '' THEN
    RETURN jsonb_build_object('success', false, 'error', 'رقم السجل مطلوب');
  END IF;
  
  IF EXISTS(SELECT 1 FROM soldiers WHERE military_number = trim(p_military_number)) THEN
    RETURN jsonb_build_object('success', false, 'error', 'الرقم العسكري مسجل مسبقاً');
  END IF;
  
  INSERT INTO soldiers (name, military_number, registry_number, unit_id, weapon, religion, governorate, marital_status, phase_id, sub_unit_id, barracks_id, economic_status, attendance, specialization)
  VALUES (
    trim(p_name), trim(p_military_number), COALESCE(trim(p_registry_number), ''),
    CASE WHEN p_unit_id IS NOT NULL AND p_unit_id != '' THEN p_unit_id::uuid ELSE NULL END,
    COALESCE(p_weapon, ''), COALESCE(p_religion, 'مسلم'), COALESCE(p_governorate, ''), COALESCE(p_marital_status, 'أعزب'),
    CASE WHEN p_phase_id IS NOT NULL AND p_phase_id != '' THEN p_phase_id::uuid ELSE NULL END,
    CASE WHEN p_sub_unit_id IS NOT NULL AND p_sub_unit_id != '' THEN p_sub_unit_id::uuid ELSE NULL END,
    CASE WHEN p_barracks_id IS NOT NULL AND p_barracks_id != '' THEN p_barracks_id::uuid ELSE NULL END,
    p_economic_status, COALESCE(p_attendance, ''), COALESCE(p_specialization, '')
  )
  RETURNING id INTO new_id;
  
  RETURN jsonb_build_object('success', true, 'id', new_id);
END;
$function$;
