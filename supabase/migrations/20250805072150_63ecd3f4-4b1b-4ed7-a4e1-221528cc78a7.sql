-- Fix the handle_new_user function to not include password
-- and ensure it works with the current users table structure

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (
    id, 
    name, 
    email, 
    country, 
    profession, 
    company
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'country', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'profession', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'company', '')
  );
  RETURN NEW;
END;
$$;

-- Also remove the password column from users table since it should be in auth.users
ALTER TABLE public.users DROP COLUMN IF EXISTS password;