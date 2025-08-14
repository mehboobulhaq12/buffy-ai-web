-- Add SELECT policy to feedback table to restrict users to only view their own feedback
CREATE POLICY "Users can view own feedback" ON public.feedback
FOR SELECT 
USING (auth.uid() = user_id);