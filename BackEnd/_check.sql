SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'EconomicStatus_new') as economic_status_new_exists;
SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'MaritalStatus_new') as marital_status_new_exists;
SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Religion_new') as religion_new_exists;
SELECT column_name FROM information_schema.columns WHERE table_name = 'soldiers' AND column_name IN ('attendance', 'attendance_type_id');
