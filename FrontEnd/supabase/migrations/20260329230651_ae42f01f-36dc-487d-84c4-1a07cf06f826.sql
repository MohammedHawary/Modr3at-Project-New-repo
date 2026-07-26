
CREATE OR REPLACE FUNCTION public.create_phase_if_allowed(p_name text, p_year text, p_expected_count integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  new_id uuid;
  active_count integer;
BEGIN
  SELECT count(*) INTO active_count FROM phases WHERE status = 'active';
  
  IF active_count >= 2 THEN
    RETURN jsonb_build_object('success', false, 'error', 'لا يمكن فتح أكثر من مرحلتين في نفس الوقت');
  END IF;

  IF EXISTS(SELECT 1 FROM phases WHERE name = p_name AND year = p_year) THEN
    RETURN jsonb_build_object('success', false, 'error', 'هذه الدفعة موجودة بالفعل في نفس السنة');
  END IF;
  
  INSERT INTO phases (name, year, status, expected_count) 
  VALUES (p_name, p_year, 'active', COALESCE(p_expected_count, 0))
  RETURNING id INTO new_id;
  
  RETURN jsonb_build_object('success', true, 'id', new_id);
END;
$function$;
