
CREATE OR REPLACE FUNCTION public.auto_create_security_record()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO security_records (soldier_id, status, notes)
  VALUES (NEW.id, 'غير متابع', '');
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_auto_security_record
AFTER INSERT ON public.soldiers
FOR EACH ROW
EXECUTE FUNCTION public.auto_create_security_record();
