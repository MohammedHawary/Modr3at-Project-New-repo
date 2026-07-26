
ALTER TABLE public.soldiers ADD COLUMN secondary_attendance text DEFAULT '' NOT NULL;

CREATE OR REPLACE FUNCTION public.bulk_update_soldiers(p_soldier_ids uuid[], p_attendance text DEFAULT NULL::text, p_unit_id text DEFAULT NULL::text, p_sub_unit_id text DEFAULT NULL::text, p_barracks_id text DEFAULT NULL::text, p_economic_status text DEFAULT NULL::text, p_secondary_attendance text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  updated_count integer;
BEGIN
  IF p_soldier_ids IS NULL OR array_length(p_soldier_ids, 1) IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'لم يتم تحديد جنود');
  END IF;
  
  IF p_attendance IS NOT NULL THEN
    UPDATE soldiers SET attendance = p_attendance WHERE id = ANY(p_soldier_ids);
  END IF;
  IF p_secondary_attendance IS NOT NULL THEN
    UPDATE soldiers SET secondary_attendance = p_secondary_attendance WHERE id = ANY(p_soldier_ids);
  END IF;
  IF p_unit_id IS NOT NULL THEN
    UPDATE soldiers SET unit_id = CASE WHEN p_unit_id = '' THEN NULL ELSE p_unit_id::uuid END WHERE id = ANY(p_soldier_ids);
  END IF;
  IF p_sub_unit_id IS NOT NULL THEN
    UPDATE soldiers SET sub_unit_id = CASE WHEN p_sub_unit_id = '' THEN NULL ELSE p_sub_unit_id::uuid END WHERE id = ANY(p_soldier_ids);
  END IF;
  IF p_barracks_id IS NOT NULL THEN
    UPDATE soldiers SET barracks_id = CASE WHEN p_barracks_id = '' THEN NULL ELSE p_barracks_id::uuid END WHERE id = ANY(p_soldier_ids);
  END IF;
  IF p_economic_status IS NOT NULL THEN
    UPDATE soldiers SET economic_status = CASE WHEN p_economic_status = '' THEN NULL ELSE p_economic_status END WHERE id = ANY(p_soldier_ids);
  END IF;
  
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN jsonb_build_object('success', true, 'updated', updated_count);
END;
$function$;
