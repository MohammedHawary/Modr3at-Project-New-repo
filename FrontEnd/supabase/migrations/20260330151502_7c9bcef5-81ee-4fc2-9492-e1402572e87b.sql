
-- Add role column to unit_users (default 'unit' for existing users)
ALTER TABLE public.unit_users ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'unit';

-- Update verify_login to return actual role from unit_users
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

  SELECT id, unit_id, label, role INTO u_user FROM unit_users 
  WHERE id = p_id AND password = crypt(p_password, password);
  IF FOUND THEN
    RETURN jsonb_build_object('success', true, 'role', u_user.role, 'userId', u_user.id, 'unitId', u_user.unit_id, 'label', u_user.label);
  END IF;

  RETURN jsonb_build_object('success', false);
END;
$$;

-- Update manage_unit_user to support role
CREATE OR REPLACE FUNCTION public.manage_unit_user(p_action text, p_id text, p_password text DEFAULT NULL, p_unit_id text DEFAULT NULL, p_label text DEFAULT NULL, p_role text DEFAULT 'unit')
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
    INSERT INTO unit_users (id, password, unit_id, label, role) 
    VALUES (trim(p_id), crypt(p_password, gen_salt('bf')), p_unit_id, COALESCE(p_label, ''), COALESCE(p_role, 'unit'));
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
    IF p_role IS NOT NULL AND p_role != '' THEN
      UPDATE unit_users SET role = p_role WHERE id = p_id;
    END IF;
    RETURN jsonb_build_object('success', true);
  ELSIF p_action = 'delete' THEN
    DELETE FROM unit_users WHERE id = p_id;
    RETURN jsonb_build_object('success', true);
  END IF;
  RETURN jsonb_build_object('success', false, 'error', 'Unknown action');
END;
$$;

-- Delete the system_user 'shooting' (was created earlier, now unit-based)
DELETE FROM system_users WHERE id = 'shooting';
