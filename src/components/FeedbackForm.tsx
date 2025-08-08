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

export function FeedbackForm({ onClose }: { onClose?: () => void }) {
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { profile } = useUserProfile();
  const { user } = useAuth();

  const MAX_FEEDBACK_CHARS = 500;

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

    if (feedback.trim().length > MAX_FEEDBACK_CHARS) {
      toast({
        title: "Too long",
        description: `Please keep feedback under ${MAX_FEEDBACK_CHARS} characters.`,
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
        title: "Thanks! Your feedback makes a big difference. 🙌",
        description: "",
      });
      
      setFeedback('');
      onClose?.();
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
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        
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
            placeholder="Share your thoughts… we’re listening!"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="min-h-[100px] text-sm resize-none"
            maxLength={MAX_FEEDBACK_CHARS}
            disabled={isSubmitting}
          />
          <div className="mt-1 flex justify-end">
            <span className="text-[10px] text-muted-foreground">{feedback.length}/{MAX_FEEDBACK_CHARS} characters</span>
          </div>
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