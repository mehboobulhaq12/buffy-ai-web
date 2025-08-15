import { ChatMessage } from '@/types/chat';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { TypewriterText } from './TypewriterText';

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  if (message.isTyping) {
    return (
      <div className="flex items-start gap-2 lg:gap-3 mb-8 lg:mb-10 animate-fade-in">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full overflow-hidden flex-shrink-0 glow-effect">
               <img
                 src={`${import.meta.env.VITE_BASE_URL || '/'}lovable-uploads/af45159b-a337-41be-a22b-81113187d29a.png`}
                 alt="BUFFY Avatar"
                 className="w-full h-full object-cover"
               />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Meet BUFFY – Business Interrogator</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <div className="chat-bubble-bot">
          <div className="typing-dots">
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
          </div>
        </div>
      </div>
    );
  }

  if (message.from === 'user') {
    return (
      <div className="flex justify-end mb-8 lg:mb-10 animate-fade-in">
        <div className="chat-bubble-user">
          <div className="whitespace-pre-wrap text-sm lg:text-base">{message.message}</div>
          <div className="text-xs text-muted-foreground mt-2 opacity-70">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2 lg:gap-3 mb-8 lg:mb-10 animate-fade-in">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>
            <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full overflow-hidden flex-shrink-0 glow-effect pulse-glow">
               <img
                 src={`${import.meta.env.VITE_BASE_URL || '/'}lovable-uploads/af45159b-a337-41be-a22b-81113187d29a.png`}
                 alt="BUFFY Avatar"
                 className="w-full h-full object-cover"
               />
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>Meet BUFFY – Business Interrogator</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
        <div className="chat-bubble-bot">
          <div className="prose prose-invert prose-sm max-w-none text-sm lg:text-base [&_ol]:list-decimal [&_ol]:ml-4 [&_ul]:list-disc [&_ul]:ml-4 [&_li]:my-1 [&_li]:ml-2 [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-bold [&_strong]:font-bold [&_strong]:text-primary [&_strong]:bg-primary/10 [&_strong]:px-1 [&_strong]:rounded">
            {message.isLoaded ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.message}
              </ReactMarkdown>
            ) : (
              <TypewriterText text={message.message} speed={20} />
            )}
          </div>
        <div className="text-xs text-muted-foreground mt-2 opacity-70">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
        </div>
      </div>
    </div>
  );
}