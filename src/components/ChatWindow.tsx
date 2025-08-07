import { useEffect, useRef } from 'react';
import { ChatMessage } from '@/types/chat';
import { MessageBubble } from './MessageBubble';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ChatWindowProps {
  messages: ChatMessage[];
  onQuestionClick: (question: string) => void;
}

export function ChatWindow({ messages, onQuestionClick }: ChatWindowProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollToBottom = () => {
      if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
          viewport.scrollTop = viewport.scrollHeight;
        }
      }
    };

    // Scroll on every message change (user or bot)
    scrollToBottom();
    
    // Multiple scroll attempts for dynamic content and typewriter effect
    const timers = [
      setTimeout(scrollToBottom, 100),
      setTimeout(scrollToBottom, 300),
      setTimeout(scrollToBottom, 600),
      setTimeout(scrollToBottom, 1000),
      setTimeout(scrollToBottom, 2000)
    ];

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [messages]);

  return (
    <ScrollArea ref={scrollAreaRef} className="flex-1 px-3 lg:px-4">
      <div className="max-w-4xl mx-auto py-4 lg:py-6">
        {messages.length === 0 ? (
          <div className="text-center py-8 lg:py-16 space-y-8">
            <div className="text-muted-foreground">
              <div className="text-base lg:text-lg font-medium mb-2">Ready for interrogation?</div>
              <div className="text-sm lg:text-base">
                Describe your startup idea and BUFFY will stress-test it with ruthless precision.
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-foreground">
                Critical Questions to Get Started
              </h4>
              <div className="grid gap-3 max-w-3xl mx-auto">
                {[
                  'I think my idea is fundable. Can you tear it apart like a VC?',
                  'Want to hear a startup idea — tell me if it\'s trash?',
                  'I think I found a broken part of the world — mind if I pitch the fix?',
                  'Can you gut-check a business idea before I waste 6 months?'
                ].map((question, index) => (
                  <button
                    key={index}
                    onClick={() => onQuestionClick(question)}
                    className="p-4 text-left bg-card border border-neon-violet/30 rounded-lg text-card-foreground hover:bg-accent transition-all duration-200 hover:border-neon-violet/50 hover:shadow-lg hover:shadow-neon-violet/20"
                  >
                    <span className="text-sm font-medium">{question}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {messages.map((message, index) => {
              console.log(`Rendering message ${index}:`, { 
                id: message.id, 
                from: message.from, 
                isTyping: message.isTyping,
                messageLength: message.message.length 
              });
              return (
                <div key={message.id}>
                  <MessageBubble message={message} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ScrollArea>
  );
}