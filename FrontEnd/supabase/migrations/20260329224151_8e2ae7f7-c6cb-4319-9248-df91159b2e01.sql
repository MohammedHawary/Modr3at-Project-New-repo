
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Re-hash all plain-text passwords with bcrypt
-- First update system_users passwords that aren't already hashed
UPDATE public.system_users 
SET password = crypt(password, gen_salt('bf'))
WHERE password NOT LIKE '$2a$%' AND password NOT LIKE '$2b$%';

UPDATE public.unit_users 
SET password = crypt(password, gen_salt('bf'))
WHERE password NOT LIKE '$2a$%' AND password NOT LIKE '$2b$%';

-- Now recreate verify_login to use extensions.crypt explicitly
CREATE OR REPLACE FUNCTION public.verify_login(p_id text, p_password text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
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

-- Recreate other functions with correct search_path
CREATE OR REPLACE FUNCTION public.change_user_password(p_user_id text, p_current text, p_new text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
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

CREATE OR REPLACE FUNCTION public.manage_system_user(p_action text, p_id text, p_password text DEFAULT NULL, p_role text DEFAULT NULL, p_label text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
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

CREATE OR REPLACE FUNCTION public.manage_unit_user(p_action text, p_id text, p_password text DEFAULT NULL, p_unit_id text DEFAULT NULL, p_label text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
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
