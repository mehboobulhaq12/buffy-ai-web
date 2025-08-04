import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { ChatHeader } from './ChatHeader';
import { ChatWindow } from './ChatWindow';
import { ChatInput } from './ChatInput';
import { useChat } from '@/hooks/useChat';

export function BuffyApp() {
  const { messages, isLoading, error, retryCountdown, sendMessage, clearChat, exportChat, stopGeneration } = useChat();
  const [chatLogs] = useState<Array<{ id: string; title: string; timestamp: Date }>>([]);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleNewTest = () => {
    clearChat();
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsMobileSidebarOpen(false);
  };

  const handleChatSelect = (sessionId: string) => {
    // Reload the component with the selected session
    window.location.hash = `session=${sessionId}`;
    window.location.reload();
    setIsMobileSidebarOpen(false);
  };

  const handleQuestionClick = (question: string) => {
    sendMessage(question);
    setIsMobileSidebarOpen(false);
  };

  const toggleMobileSidebar = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen);
  };

  return (
    <div className="min-h-screen bg-background flex w-full relative">
      {/* Mobile Menu Button */}
      <button
        onClick={toggleMobileSidebar}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-card border border-neon-violet/30 rounded-lg text-foreground hover:bg-accent transition-colors"
      >
        {isMobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        lg:w-1/4 lg:min-w-[300px] lg:max-w-[350px] lg:h-screen lg:sticky lg:top-0
        ${isMobileSidebarOpen 
          ? 'fixed inset-y-0 left-0 w-80 z-40 transform translate-x-0' 
          : 'fixed inset-y-0 left-0 w-80 z-40 transform -translate-x-full lg:translate-x-0'
        }
        transition-transform duration-300 ease-in-out
      `}>
        <Sidebar 
          onNewTest={handleNewTest}
          onExport={exportChat}
          chatLogs={chatLogs}
          onChatSelect={handleChatSelect}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-h-screen lg:ml-0">
        <div className="lg:hidden h-16"></div> {/* Spacer for mobile menu button */}
        <ChatHeader />
        <ChatWindow messages={messages} onQuestionClick={handleQuestionClick} />
        <ChatInput 
          onSendMessage={sendMessage}
          onStopGeneration={stopGeneration}
          isLoading={isLoading}
          error={error}
          retryCountdown={retryCountdown}
        />
      </div>
    </div>
  );
}