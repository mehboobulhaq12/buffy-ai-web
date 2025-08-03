-- Fix RLS on plans table - make it readable by authenticated users
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

-- Plans should be readable by all authenticated users (they need to see available plans)
CREATE POLICY "Authenticated users can view plans" 
ON public.plans 
FOR SELECT 
TO authenticated
USING (true);

-- Fix RLS on user_subscriptions table
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can only view their own subscriptions
CREATE POLICY "Users can view own subscriptions" 
ON public.user_subscriptions 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

-- Users can only insert their own subscriptions (for signup process)
CREATE POLICY "Users can create own subscriptions" 
ON public.user_subscriptions 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can update their own subscriptions (for plan changes)
CREATE POLICY "Users can update own subscriptions" 
ON public.user_subscriptions 
FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id);

-- Create a function to automatically create user profile and assign free plan
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  free_plan_id uuid;
BEGIN
  -- Get the free plan ID (assuming there's a plan with name 'Free')
  SELECT id INTO free_plan_id FROM public.plans WHERE name = 'Free' LIMIT 1;
  
  -- Insert user profile
  INSERT INTO public.users (id, email, name, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    NOW(),
    NOW()
  );
  
  -- Assign free plan if it exists
  IF free_plan_id IS NOT NULL THEN
    INSERT INTO public.user_subscriptions (
      user_id,
      plan_id,
      status,
      current_period_start,
      current_period_end,
      created_at,
      updated_at
    ) VALUES (
      NEW.id,
      free_plan_id,
      'active',
      NOW(),
      NOW() + INTERVAL '1 year', -- Free plan valid for 1 year
      NOW(),
      NOW()
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to run the function when a new user signs up
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create a free plan if it doesn't exist (using a different approach)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.plans WHERE name = 'Free') THEN
    INSERT INTO public.plans (name, price_monthly, price_yearly, credits_included, features, is_active)
    VALUES (
      'Free',
      0,
      0,
      1000,
      '{"chat_messages": 100, "analyses": 5, "exports": true}',
      true
    );
  END IF;
END $$;