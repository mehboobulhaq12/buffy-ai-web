import { useState } from 'react';
import { LogOut, MessageSquare, Download, ChevronLeft, ChevronRight, Edit, Trash2, Check, X, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { FeedbackForm } from './FeedbackForm';

interface SidebarProps {
  onNewTest: () => void;
  onExport: () => void;
  onChatSelect: (sessionId: string) => void;
  onLogout: () => void;
  sessions: any[];
  loading: boolean;
  currentSessionId?: string | null;
  onDeleteSession: (sessionId: string) => void;
  onUpdateSessionName: (sessionId: string, newName: string) => void;
  onSidebarCollapse: (collapsed: boolean) => void;
}

export function Sidebar({ onNewTest, onExport, onChatSelect, onLogout, sessions, loading, currentSessionId, onDeleteSession, onUpdateSessionName, onSidebarCollapse }: SidebarProps) {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const { toast } = useToast();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Error",
        description: "Failed to sign out",
        variant: "destructive"
      });
    } else {
      onLogout();
    }
  };

  const handleDeleteConfirm = (sessionId: string) => {
    onDeleteSession(sessionId);
    toast({
      title: "Chat Deleted",
      description: "Chat session has been deleted successfully.",
    });
  };

  return (
    <div className={`${isCollapsed ? 'w-16' : 'w-full'} h-full bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300`}>
      {/* Header - User Profile */}
      <div className={`${isCollapsed ? 'p-2' : 'p-4'} border-b border-sidebar-border`}>
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-2">
            <Avatar className="w-8 h-8 flex-shrink-0">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                {profile?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const newCollapsedState = !isCollapsed;
                setIsCollapsed(newCollapsedState);
                onSidebarCollapse(newCollapsedState);
              }}
              className="p-2 h-8 w-8 flex-shrink-0 hover:bg-sidebar-accent hidden xl:flex"
              title="Expand sidebar"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="w-10 h-10 flex-shrink-0">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary/10 text-primary">
                {profile?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h2 className="font-bold text-sidebar-foreground text-base truncate">
                {profile?.name || user?.email || 'User'}
              </h2>
              <p className="text-xs text-sidebar-foreground/70">
                {profile?.profession || 'Business Validator'}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const newCollapsedState = !isCollapsed;
                setIsCollapsed(newCollapsedState);
                onSidebarCollapse(newCollapsedState);
              }}
              className="p-1 h-auto flex-shrink-0 hidden xl:flex"
              title="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Primary Actions */}
      <div className="p-4 space-y-3">
        <Button 
          onClick={onNewTest}
          className={`gap-2 text-sm font-medium w-full ${isCollapsed ? 'px-2' : ''}`}
          variant="default"
          size="sm"
          title={isCollapsed ? "New Test" : undefined}
        >
          <MessageSquare className="w-4 h-4 flex-shrink-0" />
          {!isCollapsed && "New Test"}
        </Button>
        
        <div className="flex items-center gap-2">
          <Button 
            onClick={onExport}
            className={`gap-2 text-sm font-medium flex-1 ${isCollapsed ? 'px-2' : ''}`}
            variant="outline"
            size="sm"
            title={isCollapsed ? "Export Verdict" : undefined}
          >
            <Download className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && "Export Verdict"}
          </Button>
          {!isCollapsed && (
            <div className="text-xs text-sidebar-foreground/60 font-mono whitespace-nowrap">
              V2.0
            </div>
          )}
        </div>
      </div>

      {/* Chat History - Hide when collapsed */}
      {!isCollapsed && (
        <div className="px-4 py-3 flex-1 flex flex-col overflow-hidden">
          <h3 className="text-sm font-medium text-sidebar-foreground mb-3">Chat History</h3>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="text-xs text-muted-foreground">Loading...</div>
            ) : sessions.length === 0 ? (
              <div className="text-xs text-muted-foreground">No chat history yet</div>
            ) : (
              sessions.map((session, index) => (
                <div
                  key={session.id}
                  className={`flex items-center gap-3 p-3 rounded-lg hover:bg-sidebar-accent cursor-pointer transition-all duration-300 group mb-2 animate-slide-in-right ${
                    currentSessionId === session.id 
                      ? 'bg-primary/20 border-l-4 border-primary shadow-lg ring-1 ring-primary/30' 
                      : 'hover:border-l-2 hover:border-sidebar-border/50'
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <MessageSquare className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div 
                    className="flex-1 min-w-0"
                    onClick={() => onChatSelect(session.id)}
                  >
                    {editingSessionId === session.id ? (
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <Input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="h-6 text-sm"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              onUpdateSessionName(session.id, editingName);
                              setEditingSessionId(null);
                            } else if (e.key === 'Escape') {
                              setEditingSessionId(null);
                            }
                          }}
                          autoFocus
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                          onClick={() => {
                            onUpdateSessionName(session.id, editingName);
                            setEditingSessionId(null);
                          }}
                        >
                          <Check className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                          onClick={() => setEditingSessionId(null)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <p className={`text-sm font-medium truncate ${
                          currentSessionId === session.id ? 'text-primary font-semibold' : 'text-sidebar-foreground'
                        }`}>
                          {session.session_name || 'Untitled Chat'}
                        </p>
                        <p className={`text-xs font-medium ${
                          currentSessionId === session.id ? 'text-primary/80' : 'text-sidebar-foreground/70'
                        }`}>
                          {new Date(session.updated_at).toLocaleDateString()}
                        </p>
                      </>
                    )}
                  </div>
                  {editingSessionId !== session.id && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingSessionId(session.id);
                          setEditingName(session.session_name || 'Untitled Chat');
                        }}
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Chat Session</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this chat session? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteConfirm(session.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Buffy Avatar Section */}
      {!isCollapsed && (
        <div className="px-4 py-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500 rounded-full opacity-75 blur-sm animate-pulse"></div>
              <div className="relative bg-white rounded-full p-1">
                <img
                  src={`${import.meta.env.VITE_BASE_URL || '/'}lovable-uploads/229f93e7-0c93-40ef-a741-1843b782abc5.png`}
                  alt="Buffy Avatar"
                  className="w-12 h-12 object-cover rounded-full"
                />
              </div>
            </div>
            
            <div>
              <div className="text-xs font-semibold text-sidebar-foreground">
                Hey it's Me...
              </div>
              <div className="text-xs text-muted-foreground">
                Ready to validate your business?
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Button */}
      {!isCollapsed && (
        <div className="p-4 border-t border-sidebar-border">
          <Dialog open={isFeedbackOpen} onOpenChange={setIsFeedbackOpen}>
            <DialogTrigger asChild>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Send Feedback
              </Button>
            </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>We'd love your feedback!</DialogTitle>
              <p className="text-sm text-muted-foreground mt-2">
                Your thoughts help us make this better for you. It only takes a few seconds and means a lot!
              </p>
            </DialogHeader>
            <FeedbackForm onClose={() => setIsFeedbackOpen(false)} />
          </DialogContent>
          </Dialog>
        </div>
      )}

      {/* Footer */}
      {!isCollapsed && (
        <div className="p-4 border-t border-sidebar-border">
          <div className="text-xs text-muted-foreground text-center">
            <div className="font-mono">
              Powered by{' '}
              <a 
                href="https://effect3.agency" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline cursor-pointer"
              >
                EFFECT3
              </a>
            </div>
            <div className="mt-1">Tactical Business Validation</div>
          </div>
        </div>
      )}
    </div>
  );
}