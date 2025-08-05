import { useState } from 'react';
import { Menu, X, LogOut } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { ChatHeader } from './ChatHeader';
import { ChatWindow } from './ChatWindow';
import { ChatInput } from './ChatInput';
import { useChat } from '@/hooks/useChat';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

export function BuffyApp() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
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

  const handleLogout = async () => {
    const { error } = await signOut();
    if (error) {
      toast({
        title: "Error",
        description: "Failed to sign out",
        variant: "destructive"
      });
    } else {
      navigate('/auth');
    }
  };

  return (
    <div className="min-h-screen bg-background flex w-full relative">
      {/* Top bar with logout button */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="p-2 h-auto"
        >
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
      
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
          onLogout={handleLogout}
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