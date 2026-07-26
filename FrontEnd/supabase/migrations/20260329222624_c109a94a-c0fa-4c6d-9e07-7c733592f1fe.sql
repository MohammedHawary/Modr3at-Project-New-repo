
-- Enable pgcrypto for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Hash existing plain-text passwords with bcrypt
UPDATE public.system_users SET password = crypt(password, gen_salt('bf'));
UPDATE public.unit_users SET password = crypt(password, gen_salt('bf'));

-- Login verification function (server-side password check)
CREATE OR REPLACE FUNCTION public.verify_login(p_id text, p_password text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  sys_user record;
  u_user record;
BEGIN
  SELECT id, role, label INTO sys_user FROM system_users 
  WHERE id = p_id AND password = crypt(p_password, password);
  IF FOUND THEN
    RETURN jsonb_build_object('success', true, 'role', sys_user.role, 'userId', sys_user.id, 'unitId', null, 'label', sys_user.label);
  END IF;

  SELECT id, unit_id, label INTO u_user FROM unit_users 
  WHERE id = p_id AND password = crypt(p_password, password);
  IF FOUND THEN
    RETURN jsonb_build_object('success', true, 'role', 'unit', 'userId', u_user.id, 'unitId', u_user.unit_id, 'label', u_user.label);
  END IF;

  RETURN jsonb_build_object('success', false);
END;
$$;

-- Change password function (server-side)
CREATE OR REPLACE FUNCTION public.change_user_password(p_user_id text, p_current text, p_new text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_new IS NULL OR length(trim(p_new)) < 6 THEN
    RETURN false;
  END IF;
  IF EXISTS(SELECT 1 FROM system_users WHERE id = p_user_id AND password = crypt(p_current, password)) THEN
    UPDATE system_users SET password = crypt(p_new, gen_salt('bf')) WHERE id = p_user_id;
    RETURN true;
  END IF;
  IF EXISTS(SELECT 1 FROM unit_users WHERE id = p_user_id AND password = crypt(p_current, password)) THEN
    UPDATE unit_users SET password = crypt(p_new, gen_salt('bf')) WHERE id = p_user_id;
    RETURN true;
  END IF;
  RETURN false;
END;
$$;

-- Manage system users with password hashing
CREATE OR REPLACE FUNCTION public.manage_system_user(
  p_action text, p_id text, p_password text DEFAULT NULL, p_role text DEFAULT NULL, p_label text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_action = 'add' THEN
    IF p_id IS NULL OR trim(p_id) = '' OR p_password IS NULL OR trim(p_password) = '' THEN
      RETURN jsonb_build_object('success', false, 'error', 'بيانات ناقصة');
    END IF;
    IF EXISTS(SELECT 1 FROM system_users WHERE id = p_id) OR EXISTS(SELECT 1 FROM unit_users WHERE id = p_id) THEN
      RETURN jsonb_build_object('success', false, 'error', 'اسم المستخدم موجود مسبقاً');
    END IF;
    INSERT INTO system_users (id, password, role, label) 
    VALUES (trim(p_id), crypt(p_password, gen_salt('bf')), COALESCE(p_role, 'viewer'), COALESCE(p_label, ''));
    RETURN jsonb_build_object('success', true);
  ELSIF p_action = 'update' THEN
    IF p_password IS NOT NULL AND trim(p_password) != '' THEN
      UPDATE system_users SET password = crypt(p_password, gen_salt('bf')) WHERE id = p_id;
    END IF;
    IF p_role IS NOT NULL THEN
      UPDATE system_users SET role = p_role WHERE id = p_id;
    END IF;
    IF p_label IS NOT NULL THEN
      UPDATE system_users SET label = p_label WHERE id = p_id;
    END IF;
    RETURN jsonb_build_object('success', true);
  ELSIF p_action = 'delete' THEN
    DELETE FROM system_users WHERE id = p_id;
    RETURN jsonb_build_object('success', true);
  END IF;
  RETURN jsonb_build_object('success', false, 'error', 'Unknown action');
END;
$$;

-- Manage unit users with password hashing
CREATE OR REPLACE FUNCTION public.manage_unit_user(
  p_action text, p_id text, p_password text DEFAULT NULL, p_unit_id text DEFAULT NULL, p_label text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_action = 'add' THEN
    IF p_id IS NULL OR trim(p_id) = '' OR p_password IS NULL OR trim(p_password) = '' THEN
      RETURN jsonb_build_object('success', false, 'error', 'بيانات ناقصة');
    END IF;
    IF EXISTS(SELECT 1 FROM system_users WHERE id = p_id) OR EXISTS(SELECT 1 FROM unit_users WHERE id = p_id) THEN
      RETURN jsonb_build_object('success', false, 'error', 'اسم المستخدم موجود مسبقاً');
    END IF;
    INSERT INTO unit_users (id, password, unit_id, label) 
    VALUES (trim(p_id), crypt(p_password, gen_salt('bf')), p_unit_id, COALESCE(p_label, ''));
    RETURN jsonb_build_object('success', true);
  ELSIF p_action = 'update' THEN
    IF p_password IS NOT NULL AND trim(p_password) != '' THEN
      UPDATE unit_users SET password = crypt(p_password, gen_salt('bf')) WHERE id = p_id;
    END IF;
    IF p_unit_id IS NOT NULL THEN
      UPDATE unit_users SET unit_id = p_unit_id WHERE id = p_id;
    END IF;
    IF p_label IS NOT NULL THEN
      UPDATE unit_users SET label = p_label WHERE id = p_id;
    END IF;
    RETURN jsonb_build_object('success', true);
  ELSIF p_action = 'delete' THEN
    DELETE FROM unit_users WHERE id = p_id;
    RETURN jsonb_build_object('success', true);
  END IF;
  RETURN jsonb_build_object('success', false, 'error', 'Unknown action');
END;
$$;

-- Validate and add soldier (server-side uniqueness + required field checks)
CREATE OR REPLACE FUNCTION public.validate_add_soldier(
  p_name text, p_military_number text, p_registry_number text DEFAULT '',
  p_unit_id text DEFAULT NULL, p_weapon text DEFAULT '', p_religion text DEFAULT 'مسلم',
  p_governorate text DEFAULT '', p_marital_status text DEFAULT 'أعزب',
  p_phase_id text DEFAULT NULL, p_sub_unit_id text DEFAULT NULL,
  p_barracks_id text DEFAULT NULL, p_economic_status text DEFAULT NULL,
  p_attendance text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
  
  INSERT INTO soldiers (name, military_number, registry_number, unit_id, weapon, religion, governorate, marital_status, phase_id, sub_unit_id, barracks_id, economic_status, attendance)
  VALUES (
    trim(p_name), trim(p_military_number), COALESCE(trim(p_registry_number), ''),
    CASE WHEN p_unit_id IS NOT NULL AND p_unit_id != '' THEN p_unit_id::uuid ELSE NULL END,
    COALESCE(p_weapon, ''), COALESCE(p_religion, 'مسلم'), COALESCE(p_governorate, ''), COALESCE(p_marital_status, 'أعزب'),
    CASE WHEN p_phase_id IS NOT NULL AND p_phase_id != '' THEN p_phase_id::uuid ELSE NULL END,
    CASE WHEN p_sub_unit_id IS NOT NULL AND p_sub_unit_id != '' THEN p_sub_unit_id::uuid ELSE NULL END,
    CASE WHEN p_barracks_id IS NOT NULL AND p_barracks_id != '' THEN p_barracks_id::uuid ELSE NULL END,
    p_economic_status, COALESCE(p_attendance, '')
  )
  RETURNING id INTO new_id;
  
  RETURN jsonb_build_object('success', true, 'id', new_id);
END;
$$;

-- Create phase only if no active phase exists (server-side business rule)
CREATE OR REPLACE FUNCTION public.create_phase_if_allowed(p_name text, p_year text, p_expected_count integer DEFAULT 0)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_id uuid;
BEGIN
  IF EXISTS(SELECT 1 FROM phases WHERE status = 'active') THEN
    RETURN jsonb_build_object('success', false, 'error', 'يجب إنهاء المرحلة الحالية أولاً');
  END IF;
  
  INSERT INTO phases (name, year, status, expected_count) 
  VALUES (p_name, p_year, 'active', COALESCE(p_expected_count, 0))
  RETURNING id INTO new_id;
  
  RETURN jsonb_build_object('success', true, 'id', new_id);
END;
$$;

-- Bulk update attendance with validation
CREATE OR REPLACE FUNCTION public.bulk_update_attendance(p_soldier_ids uuid[], p_attendance text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_count integer;
BEGIN
  IF p_soldier_ids IS NULL OR array_length(p_soldier_ids, 1) IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'لم يتم تحديد جنود');
  END IF;
  
  UPDATE soldiers SET attendance = COALESCE(p_attendance, '') WHERE id = ANY(p_soldier_ids);
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  
  RETURN jsonb_build_object('success', true, 'updated', updated_count);
END;
$$;

-- Bulk update soldiers (general purpose, server-side)
CREATE OR REPLACE FUNCTION public.bulk_update_soldiers(
  p_soldier_ids uuid[], 
  p_attendance text DEFAULT NULL, 
  p_unit_id text DEFAULT NULL,
  p_sub_unit_id text DEFAULT NULL,
  p_barracks_id text DEFAULT NULL,
  p_economic_status text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_count integer;
BEGIN
  IF p_soldier_ids IS NULL OR array_length(p_soldier_ids, 1) IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'لم يتم تحديد جنود');
  END IF;
  
  IF p_attendance IS NOT NULL THEN
    UPDATE soldiers SET attendance = p_attendance WHERE id = ANY(p_soldier_ids);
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
$$;
