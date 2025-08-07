import { useState } from 'react';
import { Menu, X, LogOut, MessageCircle, UserPlus, LogIn } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { ChatHeader } from './ChatHeader';
import { ChatWindow } from './ChatWindow';
import { ChatInput } from './ChatInput';
import { GuestSignupModal } from './GuestSignupModal';
import { useChat } from '@/hooks/useChat';
import { useChatHistory } from '@/hooks/useChatHistory';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { ChatMessage } from '@/types/chat';

interface BuffyAppProps {
  isGuestMode?: boolean;
  guestSession?: {
    guestSession: any;
    isGuestLimitReached: boolean;
    addGuestMessage: (message: ChatMessage) => boolean;
    getGuestMessages: () => ChatMessage[];
    getRemainingMessages: () => number;
    clearGuestSession: () => void;
    canSendMessage: () => boolean;
    maxMessages: number;
  };
}

export function BuffyApp({ isGuestMode = false, guestSession }: BuffyAppProps) {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { sessions, loading, createSession, refreshSessions, deleteSession, updateSessionName } = useChatHistory();
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  
  const { messages, isLoading, error, retryCountdown, sendMessage, clearChat, exportChat, stopGeneration, loadChatSession } = useChat(currentSessionId || undefined, isGuestMode, guestSession);
  
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showGuestSignupModal, setShowGuestSignupModal] = useState(false);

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
    const success = sendMessage(question);
    if (!success && isGuestMode && guestSession?.isGuestLimitReached) {
      setShowGuestSignupModal(true);
      return;
    }
    // Refresh chat history after sending the first message  
    if (!isGuestMode) {
      setTimeout(() => refreshSessions(), 2000);
    }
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
    setShowLogoutDialog(false);
  };

  const handleGuestSignupSuccess = () => {
    // Migration will be handled by useChat hook
    setShowGuestSignupModal(false);
    toast({
      title: "Welcome!",
      description: "Your conversation has been saved and you can continue chatting!",
    });
  };

  // Add state to track sidebar collapse status
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background flex w-full relative">
      {/* Top bar with status and auth buttons */}
      <div className="fixed top-4 right-4 z-40 lg:z-50 flex items-center gap-3">
        {/* Guest mode: message counter and auth buttons */}
        {isGuestMode && guestSession && (
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
              <MessageCircle className="w-3 h-3 mr-1" />
              {guestSession.getRemainingMessages()}/{guestSession.maxMessages} free messages
            </Badge>
            
            {guestSession.isGuestLimitReached ? (
              <Button
                onClick={() => setShowGuestSignupModal(true)}
                size="sm"
                className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
              >
                Sign Up to Continue
              </Button>
            ) : (
              <div className="flex items-center gap-1">
                <Button
                  onClick={() => navigate('/auth')}
                  variant="outline"
                  size="sm"
                  className="gap-1"
                >
                  <LogIn className="w-3 h-3" />
                  Login
                </Button>
                <Button
                  onClick={() => navigate('/auth')}
                  size="sm"
                  className="gap-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
                >
                  <UserPlus className="w-3 h-3" />
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        )}
        
        {/* Logout button for authenticated users */}
        {!isGuestMode && (
          <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 bg-background/80 backdrop-blur-sm border border-border hover:bg-accent"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to log out? You'll need to sign in again to access your chats.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleLogout}>Logout</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
      
      {/* Mobile/Tablet Menu Button - Show only for authenticated users */}
      {!isGuestMode && (
        <button
          onClick={toggleMobileSidebar}
          className="xl:hidden fixed top-4 left-4 z-50 p-2 bg-card border border-neon-violet/30 rounded-lg text-foreground hover:bg-accent transition-colors"
        >
          {isMobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      )}

      {/* Mobile/Tablet Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div 
          className="xl:hidden fixed inset-0 bg-black/50 z-20"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Hide for guest users */}
      {!isGuestMode && (
        <div className={`
          ${isSidebarCollapsed ? 'xl:w-16' : 'xl:w-1/4 xl:min-w-[300px] xl:max-w-[350px]'} 
          xl:h-screen xl:sticky xl:top-0
          ${isMobileSidebarOpen 
            ? 'fixed inset-y-0 left-0 w-80 sm:w-96 z-30 transform translate-x-0' 
            : 'fixed inset-y-0 left-0 w-80 sm:w-96 z-30 transform -translate-x-full'
          } xl:transform-none xl:translate-x-0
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
      )}

      {/* Main Chat Area */}
      <div className={`
        flex-1 flex flex-col min-h-screen 
        transition-all duration-300 ease-in-out
      `}>
        <div className="xl:hidden h-16"></div> {/* Spacer for mobile/tablet menu button */}
        <ChatHeader />
        <ChatWindow messages={messages} onQuestionClick={handleQuestionClick} />
        <ChatInput 
          onSendMessage={sendMessage}
          onStopGeneration={stopGeneration}
          isLoading={isLoading}
          error={error}
          retryCountdown={retryCountdown}
          isGuestMode={isGuestMode}
          guestCanSend={guestSession?.canSendMessage()}
          onGuestLimitReached={() => setShowGuestSignupModal(true)}
        />
      </div>

      {/* Guest Signup Modal */}
      <GuestSignupModal
        isOpen={showGuestSignupModal}
        onClose={() => setShowGuestSignupModal(false)}
        onSignupSuccess={handleGuestSignupSuccess}
      />
    </div>
  );
}