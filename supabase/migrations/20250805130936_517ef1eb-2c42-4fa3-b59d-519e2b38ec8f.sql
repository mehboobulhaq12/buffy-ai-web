-- Add deleted_at column to chat_sessions for soft delete
ALTER TABLE public.chat_sessions 
ADD COLUMN deleted_at TIMESTAMP WITHOUT TIME ZONE NULL;