import { useState } from 'react';
import { Menu, X, LogOut } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { ChatHeader } from './ChatHeader';
import { ChatWindow } from './ChatWindow';
import { ChatInput } from './ChatInput';
import { useChat } from '@/hooks/useChat';
import { useChatHistory } from '@/hooks/useChatHistory';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

export function BuffyApp() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { sessions, loading, createSession, refreshSessions, deleteSession, updateSessionName } = useChatHistory();
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  
  const { messages, isLoading, error, retryCountdown, sendMessage, clearChat, exportChat, stopGeneration, loadChatSession } = useChat(currentSessionId || undefined);
  
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleNewTest = () => {
    clearChat();
    setCurrentSessionId(null); // Reset to create new session
    // Refresh chat history to show any new sessions
    setTimeout(() => refreshSessions(), 1000);
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsMobileSidebarOpen(false);
  };

  const handleChatSelect = (sessionId: string) => {
    console.log('🔄 Switching to chat session:', sessionId);
    setCurrentSessionId(sessionId);
    // Load the chat session using the loadChatSession function from useChat
    loadChatSession(sessionId);
    setIsMobileSidebarOpen(false);
  };

  const handleQuestionClick = (question: string) => {
    sendMessage(question);
    // Refresh chat history after sending the first message  
    setTimeout(() => refreshSessions(), 2000);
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

  // Add state to track sidebar collapse status
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background flex w-full relative">
      {/* Top bar with logout button */}
      <div className="fixed top-4 right-4 z-40 lg:z-50">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="gap-2 bg-background/80 backdrop-blur-sm border border-border hover:bg-accent"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
      
      {/* Mobile Menu Button - Always visible on mobile, even when sidebar is "collapsed" */}
      <button
        onClick={toggleMobileSidebar}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-card border border-neon-violet/30 rounded-lg text-foreground hover:bg-accent transition-colors"
      >
        {isMobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-20"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        ${isSidebarCollapsed ? 'lg:w-16' : 'lg:w-1/4 lg:min-w-[300px] lg:max-w-[350px]'} 
        lg:h-screen lg:sticky lg:top-0
        ${isMobileSidebarOpen 
          ? 'fixed inset-y-0 left-0 w-80 z-30 transform translate-x-0' 
          : 'fixed inset-y-0 left-0 w-80 z-30 transform -translate-x-full'
        } lg:transform-none lg:translate-x-0
        transition-all duration-300 ease-in-out
        overflow-hidden
      `}>
        <Sidebar 
          onNewTest={handleNewTest}
          onExport={exportChat}
          onChatSelect={handleChatSelect}
          onLogout={handleLogout}
          sessions={sessions}
          loading={loading}
          currentSessionId={currentSessionId}
          onDeleteSession={deleteSession}
          onUpdateSessionName={updateSessionName}
          onSidebarCollapse={setIsSidebarCollapsed}
        />
      </div>

      {/* Main Chat Area */}
      <div className={`
        flex-1 flex flex-col min-h-screen 
        transition-all duration-300 ease-in-out
        ${isMobileSidebarOpen ? 'lg:ml-0' : 'lg:ml-0'}
        lg:ml-0
      `}>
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