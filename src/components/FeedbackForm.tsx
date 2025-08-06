import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useAuth } from '@/hooks/useAuth';
import { Send } from 'lucide-react';

export function FeedbackForm() {
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { profile } = useUserProfile();
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!feedback.trim()) {
      toast({
        title: "Error",
        description: "Please enter your feedback message.",
        variant: "destructive"
      });
      return;
    }

    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to submit feedback.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('feedback')
        .insert({
          user_id: user.id,
          name: profile?.name || 'Unknown User',
          email: profile?.email || user.email || 'unknown@email.com',
          feedback_message: feedback.trim()
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Thank you for your feedback! We appreciate your input.",
      });
      
      setFeedback('');
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 border-t border-border">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="feedback-title" className="text-sm font-medium">
            Send Feedback
          </Label>
        </div>
        
        <div>
          <Label htmlFor="feedback-name" className="text-xs text-muted-foreground">
            Name
          </Label>
          <Input
            id="feedback-name"
            value={profile?.name || 'Loading...'}
            disabled
            className="text-sm"
          />
        </div>

        <div>
          <Label htmlFor="feedback-email" className="text-xs text-muted-foreground">
            Email
          </Label>
          <Input
            id="feedback-email"
            value={profile?.email || user?.email || 'Loading...'}
            disabled
            className="text-sm"
          />
        </div>

        <div>
          <Label htmlFor="feedback-message" className="text-xs text-muted-foreground">
            Message
          </Label>
          <Textarea
            id="feedback-message"
            placeholder="Please share your feedback, suggestions, or report any issues..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="min-h-[100px] text-sm resize-none"
            disabled={isSubmitting}
          />
        </div>

        <Button
          type="submit"
          disabled={isSubmitting || !feedback.trim()}
          className="w-full gap-2"
          size="sm"
        >
          <Send className="w-4 h-4" />
          {isSubmitting ? 'Sending...' : 'Send Feedback'}
        </Button>
      </form>
    </div>
  );
}