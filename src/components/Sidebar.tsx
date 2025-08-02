import { Plus, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  onNewTest: () => void;
  onExport: () => void;
  chatLogs: Array<{ id: string; title: string; timestamp: Date }>;
}

export function Sidebar({ onNewTest, onExport, chatLogs }: SidebarProps) {

  return (
    <div className="w-full h-full bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Header */}
      <div className="p-4 lg:p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3 mb-3">
          <a 
            href="https://effect3.agency" 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-6 h-6 lg:w-8 lg:h-8 bg-white rounded-full flex items-center justify-center cursor-pointer hover:scale-105 transition-transform duration-200"
          >
            <img 
              src="/lovable-uploads/430d7ebf-2d61-422c-8fc7-ea5be406255b.png" 
              alt="Effect3 Logo" 
              className="w-4 h-4 lg:w-5 lg:h-5 object-contain rounded-full"
            />
          </a>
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

      {/* Avatar Section */}
      <div className="px-4 py-6 flex-1 flex flex-col items-center justify-center">
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500 rounded-full opacity-75 group-hover:opacity-100 blur-sm group-hover:blur-md transition-all duration-300 animate-pulse"></div>
          <div className="relative bg-white rounded-full p-1">
            <img 
              src="/lovable-uploads/229f93e7-0c93-40ef-a741-1843b782abc5.png" 
              alt="Buffy Avatar" 
              className="w-32 h-32 lg:w-40 lg:h-40 object-cover rounded-full hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
        
        <div className="mt-4 text-center">
          <div className="text-sm font-semibold text-sidebar-foreground mb-1">
            Hey it's Me...
          </div>
          <div className="text-xs text-muted-foreground">
            Ready to validate your business?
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