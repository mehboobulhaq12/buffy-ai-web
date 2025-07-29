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
    const scrollToBottom = (smooth = true) => {
      if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
          viewport.scrollTo({
            top: viewport.scrollHeight,
            behavior: smooth ? 'smooth' : 'auto'
          });
        }
      }
    };

    if (messages.length > 0) {
      // Immediate scroll without animation for instant feedback
      scrollToBottom(false);
      
      // Smooth scroll after a brief delay for typewriter effect
      const smoothScrollTimeout = setTimeout(() => scrollToBottom(true), 100);
      
      // Additional scrolls for dynamic content like typewriter
      const additionalScrolls = [300, 500, 1000].map(delay => 
        setTimeout(() => scrollToBottom(true), delay)
      );

      return () => {
        clearTimeout(smoothScrollTimeout);
        additionalScrolls.forEach(clearTimeout);
      };
    }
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
                  'What are the most critical assumptions in my business model that could break it?',
                  'How would a well-funded competitor easily beat this idea?',
                  'What is the biggest blind spot I might have in my go-to-market strategy?',
                  'What part of this idea would a skeptical investor immediately question?',
                  'How does this solution fail under real-world user behavior and friction?'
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
            {messages.map((message, index) => (
              <div key={message.id}>
                <MessageBubble message={message} />
              </div>
            ))}
          </div>
        )}
      </div>
    </ScrollArea>
  );
}