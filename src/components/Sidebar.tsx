import { Plus, Download, Archive, Clock, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useState } from 'react';

interface SidebarProps {
  onNewTest: () => void;
  onExport: () => void;
  chatLogs: Array<{ id: string; title: string; timestamp: Date }>;
}

export function Sidebar({ onNewTest, onExport, chatLogs }: SidebarProps) {
  const [savedAttacksOpen, setSavedAttacksOpen] = useState(false);
  const [chatLogsOpen, setChatLogsOpen] = useState(false);


  const savedAttacks = [
    'SaaS Validation Framework',
    'B2B Market Entry',
    'Consumer App Stress Test',
    'Fintech Compliance Check'
  ];

  return (
    <div className="w-full h-full bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Header */}
      <div className="p-4 lg:p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-6 h-6 lg:w-8 lg:h-8 bg-white rounded-full flex items-center justify-center">
            <img 
              src="/lovable-uploads/430d7ebf-2d61-422c-8fc7-ea5be406255b.png" 
              alt="Effect3 Logo" 
              className="w-4 h-4 lg:w-5 lg:h-5 object-contain rounded-full"
            />
          </div>
          <div>
            <h2 className="font-bold text-sidebar-foreground text-sm lg:text-base">EFFECT3</h2>
            <span className="text-xs text-muted-foreground font-mono">v1.20</span>
          </div>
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


      {/* Saved Attacks */}
      <div className="px-4 mb-4">
        <Collapsible open={savedAttacksOpen} onOpenChange={setSavedAttacksOpen}>
          <CollapsibleTrigger className="flex items-center justify-between w-full text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 hover:text-sidebar-foreground transition-colors">
            <span>Saved Attacks</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${savedAttacksOpen ? 'rotate-180' : ''}`} />
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-1">
            {savedAttacks.map((attack, index) => (
              <button
                key={index}
                className="w-full text-left px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent rounded-md transition-colors"
              >
                {attack}
              </button>
            ))}
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Chat Logs */}
      <div className="px-4 flex-1 overflow-hidden">
        <Collapsible open={chatLogsOpen} onOpenChange={setChatLogsOpen}>
          <CollapsibleTrigger className="flex items-center justify-between w-full text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 hover:text-sidebar-foreground transition-colors">
            <div className="flex items-center gap-2">
              <Clock className="w-3 h-3" />
              <span>Chat Logs</span>
            </div>
            <ChevronDown className={`w-3 h-3 transition-transform ${chatLogsOpen ? 'rotate-180' : ''}`} />
          </CollapsibleTrigger>
          <CollapsibleContent className="overflow-y-auto max-h-64">
            <div className="space-y-1">
              {chatLogs.length === 0 ? (
                <p className="text-xs text-muted-foreground px-3 py-2">No chat sessions yet</p>
              ) : (
                chatLogs.map((log) => (
                  <button
                    key={log.id}
                    className="w-full text-left px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent rounded-md transition-colors"
                  >
                    <div className="truncate">{log.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {log.timestamp.toLocaleDateString()}
                    </div>
                  </button>
                ))
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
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