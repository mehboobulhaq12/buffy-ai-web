import { Plus, Download, LogOut, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useChatHistory } from '@/hooks/useChatHistory';
import { useToast } from '@/hooks/use-toast';

interface SidebarProps {
  onNewTest: () => void;
  onExport: () => void;
  chatLogs: Array<{ id: string; title: string; timestamp: Date }>;
  onChatSelect?: (sessionId: string) => void;
}

export function Sidebar({ onNewTest, onExport, chatLogs, onChatSelect }: SidebarProps) {
  const { signOut } = useAuth();
  const { profile, loading: profileLoading } = useUserProfile();
  const { sessions, loading: sessionsLoading } = useChatHistory();
  const { toast } = useToast();

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast({
        title: "Error",
        description: "Failed to sign out",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="w-full h-full bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Header - User Profile */}
      <div className="p-4 lg:p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="w-8 h-8 lg:w-10 lg:h-10">
            <AvatarImage src="/lovable-uploads/129c2f19-343c-4284-9dec-b4723b41d0b1.png" />
            <AvatarFallback>
              {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-sidebar-foreground text-sm lg:text-base truncate">
              {profileLoading ? 'Loading...' : profile?.name || 'User'}
            </h2>
            <Badge variant="secondary" className="text-xs font-mono">
              {profileLoading ? '...' : profile?.plan || 'Free'}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            className="p-1 h-auto"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="p-3 lg:p-4 space-y-2 lg:space-y-3">
        <Button 
          onClick={onNewTest}
          className="sidebar-button gap-2 text-xs lg:text-sm font-medium w-full"
          variant="outline"
          size="sm"
        >
          <Plus className="w-3 h-3 lg:w-4 lg:h-4" />
          New Test
        </Button>
        
        <Button 
          onClick={onExport}
          className="sidebar-button gap-2 text-xs lg:text-sm font-medium w-full"
          variant="outline"
          size="sm"
        >
          <Download className="w-3 h-3 lg:w-4 lg:h-4" />
          Export Verdict
        </Button>
      </div>

      {/* Chat History */}
      <div className="px-3 lg:px-4 py-3 flex-1 flex flex-col">
        <h3 className="text-sm font-medium text-sidebar-foreground mb-3">Chat History</h3>
        <ScrollArea className="flex-1">
          {sessionsLoading ? (
            <div className="text-xs text-muted-foreground">Loading...</div>
          ) : sessions.length === 0 ? (
            <div className="text-xs text-muted-foreground">No chat history yet</div>
          ) : (
            <div className="space-y-2">
              {sessions.map((session) => (
                <Button
                  key={session.id}
                  variant="ghost"
                  size="sm"
                  onClick={() => onChatSelect?.(session.id)}
                  className="w-full justify-start text-left h-auto p-2 text-xs"
                >
                  <MessageSquare className="w-3 h-3 mr-2 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate">
                      {session.session_name || 'Untitled Chat'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(session.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Buffy Avatar Section */}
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

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="text-xs text-muted-foreground text-center">
          <div className="font-mono">Powered by EFFECT3</div>
          <div className="mt-1">Tactical Business Validation</div>
        </div>
      </div>
    </div>
  );
}