-- Fix nullable user_id columns for better security
-- Make user_id NOT NULL in all user-data tables to prevent orphaned records

-- Update chat_messages table
ALTER TABLE public.chat_messages 
ALTER COLUMN user_id SET NOT NULL;

-- Update chat_sessions table  
ALTER TABLE public.chat_sessions
ALTER COLUMN user_id SET NOT NULL;

-- Update credit_transactions table
ALTER TABLE public.credit_transactions
ALTER COLUMN user_id SET NOT NULL;

-- Update startup_analyses table
ALTER TABLE public.startup_analyses
ALTER COLUMN user_id SET NOT NULL;

-- Update user_subscriptions table
ALTER TABLE public.user_subscriptions
ALTER COLUMN user_id SET NOT NULL;

-- Add foreign key constraints for better data integrity
ALTER TABLE public.chat_messages
ADD CONSTRAINT fk_chat_messages_user_id 
FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.chat_sessions
ADD CONSTRAINT fk_chat_sessions_user_id 
FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.credit_transactions
ADD CONSTRAINT fk_credit_transactions_user_id 
FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.startup_analyses
ADD CONSTRAINT fk_startup_analyses_user_id 
FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.user_subscriptions
ADD CONSTRAINT fk_user_subscriptions_user_id 
FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- Enhance RLS policies with missing operations
-- Add DELETE policies for chat_messages
CREATE POLICY "Users can delete own chat messages" 
ON public.chat_messages 
FOR DELETE 
USING (auth.uid() = user_id);

-- Add DELETE policies for chat_sessions
CREATE POLICY "Users can delete own chat sessions" 
ON public.chat_sessions 
FOR DELETE 
USING (auth.uid() = user_id);

-- Add DELETE policies for startup_analyses
CREATE POLICY "Users can delete own analyses" 
ON public.startup_analyses 
FOR DELETE 
USING (auth.uid() = user_id);

-- Add DELETE policies for credit_transactions
CREATE POLICY "Users can delete own credit transactions" 
ON public.credit_transactions 
FOR DELETE 
USING (auth.uid() = user_id);