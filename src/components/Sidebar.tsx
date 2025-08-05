import { Plus, Download, MessageSquare, ChevronLeft, ChevronRight, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useChatHistory } from '@/hooks/useChatHistory';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

interface SidebarProps {
  onNewTest: () => void;
  onExport: () => void;
  chatLogs: Array<{ id: string; title: string; timestamp: Date }>;
  onChatSelect?: (sessionId: string) => void;
  onLogout?: () => void;
}

export function Sidebar({ onNewTest, onExport, chatLogs, onChatSelect, onLogout }: SidebarProps) {
  const { signOut } = useAuth();
  const { profile, loading: profileLoading } = useUserProfile();
  const { sessions, loading: sessionsLoading } = useChatHistory();
  const { toast } = useToast();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast({
        title: "Error",
        description: "Failed to sign out",
        variant: "destructive"
      });
    } else {
      onLogout?.();
    }
  };

  return (
    <div className={`${isCollapsed ? 'w-16' : 'w-80'} h-full bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300`}>
      {/* Header - User Profile */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="w-10 h-10 flex-shrink-0">
            <AvatarFallback className="bg-primary/10 text-primary">
              <User className="w-5 h-5" />
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <h2 className="font-bold text-sidebar-foreground text-base truncate">
                {profileLoading ? 'Loading...' : profile?.name || 'User'}
              </h2>
              <Badge variant="secondary" className="text-xs font-mono">
                {profileLoading ? '...' : profile?.plan || 'Free'}
              </Badge>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 h-auto flex-shrink-0"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="p-4 space-y-3">
        <Button 
          onClick={onNewTest}
          className={`gap-2 text-sm font-medium w-full ${isCollapsed ? 'px-2' : ''}`}
          variant="outline"
          size="sm"
          title={isCollapsed ? "New Test" : undefined}
        >
          <Plus className="w-4 h-4 flex-shrink-0" />
          {!isCollapsed && "New Test"}
        </Button>
        
        <Button 
          onClick={onExport}
          className={`gap-2 text-sm font-medium w-full ${isCollapsed ? 'px-2' : ''}`}
          variant="outline"
          size="sm"
          title={isCollapsed ? "Export Verdict" : undefined}
        >
          <Download className="w-4 h-4 flex-shrink-0" />
          {!isCollapsed && "Export Verdict"}
        </Button>
      </div>

      {/* Chat History */}
      <div className="px-4 py-3 flex-1 flex flex-col">
        {!isCollapsed && <h3 className="text-sm font-medium text-sidebar-foreground mb-3">Chat History</h3>}
        <ScrollArea className="flex-1">
          {sessionsLoading ? (
            <div className="text-xs text-muted-foreground">{isCollapsed ? "..." : "Loading..."}</div>
          ) : sessions.length === 0 ? (
            <div className="text-xs text-muted-foreground">{isCollapsed ? "0" : "No chat history yet"}</div>
          ) : (
            <div className="space-y-2">
              {sessions.map((session) => (
                <Button
                  key={session.id}
                  variant="ghost"
                  size="sm"
                  onClick={() => onChatSelect?.(session.id)}
                  className={`w-full justify-start text-left h-auto p-2 text-xs ${isCollapsed ? 'px-2' : ''}`}
                  title={isCollapsed ? session.session_name || 'Untitled Chat' : undefined}
                >
                  <MessageSquare className="w-3 h-3 flex-shrink-0" />
                  {!isCollapsed && (
                    <div className="min-w-0 flex-1 ml-2">
                      <div className="truncate">
                        {session.session_name || 'Untitled Chat'}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(session.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  )}
                </Button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Buffy Avatar Section */}
      {!isCollapsed && (
        <div className="px-4 py-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500 rounded-full opacity-75 blur-sm animate-pulse"></div>
              <div className="relative bg-white rounded-full p-1">
                <img 
                  src="/lovable-uploads/229f93e7-0c93-40ef-a741-1843b782abc5.png" 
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

      {/* Footer */}
      {!isCollapsed && (
        <div className="p-4 border-t border-sidebar-border">
          <div className="text-xs text-muted-foreground text-center">
            <div className="font-mono">Powered by EFFECT3</div>
            <div className="mt-1">Tactical Business Validation</div>
          </div>
        </div>
      )}
    </div>
  );
}