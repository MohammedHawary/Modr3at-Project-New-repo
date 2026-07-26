CREATE OR REPLACE FUNCTION public.delete_phase_cascade(p_phase_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_soldier_ids uuid[];
  v_enrollment_ids uuid[];
  v_deleted_soldiers integer := 0;
BEGIN
  IF p_phase_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'معرف المرحلة مطلوب');
  END IF;

  IF NOT EXISTS(SELECT 1 FROM phases WHERE id = p_phase_id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'المرحلة غير موجودة');
  END IF;

  SELECT array_agg(id) INTO v_soldier_ids FROM soldiers WHERE phase_id = p_phase_id;

  IF v_soldier_ids IS NOT NULL AND array_length(v_soldier_ids, 1) > 0 THEN
    DELETE FROM medical_visits WHERE soldier_id = ANY(v_soldier_ids);
    DELETE FROM fitness_tests WHERE soldier_id = ANY(v_soldier_ids);
    DELETE FROM shooting_tests WHERE soldier_id = ANY(v_soldier_ids);
    DELETE FROM dismissal_records WHERE soldier_id = ANY(v_soldier_ids);
    DELETE FROM punishment_records WHERE soldier_id = ANY(v_soldier_ids);
    DELETE FROM security_records WHERE soldier_id = ANY(v_soldier_ids);
    DELETE FROM supply_distributions WHERE soldier_id = ANY(v_soldier_ids);
    DELETE FROM soldier_social_records WHERE soldier_id = ANY(v_soldier_ids);

    SELECT array_agg(id) INTO v_enrollment_ids FROM literacy_enrollments WHERE soldier_id = ANY(v_soldier_ids);
    IF v_enrollment_ids IS NOT NULL AND array_length(v_enrollment_ids, 1) > 0 THEN
      DELETE FROM literacy_progress WHERE enrollment_id = ANY(v_enrollment_ids);
    END IF;
    DELETE FROM literacy_enrollments WHERE soldier_id = ANY(v_soldier_ids);

    UPDATE serum_records
      SET soldier_ids = (SELECT COALESCE(array_agg(s), '{}'::uuid[]) FROM unnest(soldier_ids) s WHERE s <> ALL(v_soldier_ids))
      WHERE soldier_ids && v_soldier_ids;
    DELETE FROM serum_records WHERE array_length(soldier_ids, 1) IS NULL;

    UPDATE blood_donation_records
      SET soldier_ids = (SELECT COALESCE(array_agg(s), '{}'::uuid[]) FROM unnest(soldier_ids) s WHERE s <> ALL(v_soldier_ids))
      WHERE soldier_ids && v_soldier_ids;
    DELETE FROM blood_donation_records WHERE array_length(soldier_ids, 1) IS NULL;

    DELETE FROM soldiers WHERE id = ANY(v_soldier_ids);
    GET DIAGNOSTICS v_deleted_soldiers = ROW_COUNT;
  END IF;

  DELETE FROM phases WHERE id = p_phase_id;

  RETURN jsonb_build_object('success', true, 'deleted_soldiers', v_deleted_soldiers);
END;
$function$;