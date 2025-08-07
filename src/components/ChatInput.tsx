import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, AlertCircle, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface ChatInputProps {
  onSendMessage: (message: string) => boolean | Promise<boolean>;
  onStopGeneration: () => void;
  isLoading: boolean;
  error: string | null;
  retryCountdown: number;
  isGuestMode?: boolean;
  guestCanSend?: boolean;
  onGuestLimitReached?: () => void;
}

export function ChatInput({ 
  onSendMessage, 
  onStopGeneration, 
  isLoading, 
  error, 
  retryCountdown, 
  isGuestMode = false,
  guestCanSend = true,
  onGuestLimitReached 
}: ChatInputProps) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-focus when chatbot response completes (isLoading changes from true to false)
  useEffect(() => {
    if (!isLoading && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      if (isGuestMode && !guestCanSend) {
        onGuestLimitReached?.();
        return;
      }
      const success = onSendMessage(message.trim());
      if (success !== false) {
        setMessage('');
      } else if (isGuestMode) {
        // If sendMessage returns false in guest mode, it means limit reached
        onGuestLimitReached?.();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const isDisabled = isLoading || (isGuestMode && !guestCanSend);

  return (
    <div className="sticky bottom-0 bg-background/95 backdrop-blur-sm border-t border-border p-3 lg:p-4">
      {error && (
        <Alert className="mb-4 border-destructive/50 bg-destructive/10">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-destructive-foreground text-sm">
            {error}
            {retryCountdown > 0 && (
              <span className="ml-2 font-mono">
                Retrying in {retryCountdown}...
              </span>
            )}
          </AlertDescription>
        </Alert>
      )}
      
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
        <div className={`input-bar flex items-end gap-2 lg:gap-3 ${isGuestMode && !guestCanSend ? 'relative' : ''}`}>
          {isGuestMode && !guestCanSend && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 rounded-lg flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <p className="text-sm">Free message limit reached</p>
                <p className="text-xs">Sign up to continue chatting</p>
              </div>
            </div>
          )}
          
          <div className="flex-1">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isGuestMode ? "Try Buffy for free - describe your startup idea..." : "Describe your startup idea..."}
              disabled={isDisabled}
              className="border-0 bg-transparent resize-none min-h-[50px] lg:min-h-[60px] max-h-32 focus-visible:ring-0 placeholder:text-muted-foreground text-sm lg:text-base"
              rows={1}
            />
          </div>
          
          <div className="flex items-center gap-1 lg:gap-2">
            {isLoading ? (
              <Button
                type="button"
                size="icon"
                onClick={onStopGeneration}
                disabled={isGuestMode && !guestCanSend}
                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground transition-all duration-200 hover:shadow-lg hover:shadow-destructive/25 w-8 h-8 lg:w-10 lg:h-10"
              >
                <Square className="w-4 h-4 lg:w-5 lg:h-5" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                disabled={!message.trim() || (isGuestMode && !guestCanSend)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-200 hover:shadow-lg hover:shadow-primary/25 w-8 h-8 lg:w-10 lg:h-10"
              >
                <Send className="w-4 h-4 lg:w-5 lg:h-5" />
              </Button>
            )}
          </div>
        </div>
        
        <div className="mt-2 text-xs text-muted-foreground text-center hidden lg:block">
          Press <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Enter</kbd> to send, 
          <kbd className="px-1 py-0.5 bg-muted rounded text-xs ml-1">Shift + Enter</kbd> for new line
        </div>
      </form>
    </div>
  );
}