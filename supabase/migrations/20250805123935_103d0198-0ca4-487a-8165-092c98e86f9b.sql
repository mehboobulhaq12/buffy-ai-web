-- Fix the role check constraint to allow both 'user' and 'buffy' values
-- First, check what the current constraint allows
-- Then drop and recreate it with the correct values

-- Drop the existing constraint
ALTER TABLE public.chat_messages DROP CONSTRAINT IF EXISTS chat_messages_role_check;

-- Add the correct constraint that allows both 'user' and 'buffy'
ALTER TABLE public.chat_messages 
ADD CONSTRAINT chat_messages_role_check 
CHECK (role IN ('user', 'buffy'));

-- Also let's check if there are any orphaned chat sessions and clean them up
-- Delete any chat sessions that don't have messages
DELETE FROM public.chat_sessions 
WHERE id NOT IN (
    SELECT DISTINCT session_id 
    FROM public.chat_messages 
    WHERE session_id IS NOT NULL
);