export function ChatHeader() {
  return (
    <div className="bg-background p-4 lg:p-8 border-b border-border relative overflow-hidden">
      {/* Animated Floating Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-2 h-2 bg-primary rounded-full animate-pulse"></div>
        <div className="absolute top-20 right-20 w-1 h-1 bg-secondary rounded-full animate-pulse animate-[pulse_3s_ease-in-out_infinite]"></div>
        <div className="absolute bottom-10 left-20 w-1.5 h-1.5 bg-accent rounded-full animate-pulse animate-[pulse_2s_ease-in-out_infinite]"></div>
        <div className="absolute bottom-20 right-10 w-2 h-2 bg-primary rounded-full animate-pulse animate-[pulse_4s_ease-in-out_infinite]"></div>
        <div className="absolute top-1/2 left-1/4 w-1 h-1 bg-violet-400 rounded-full animate-pulse animate-[pulse_2.5s_ease-in-out_infinite]"></div>
        <div className="absolute top-1/3 right-1/3 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse animate-[pulse_3.5s_ease-in-out_infinite]"></div>
        
        {/* Animated Plus Signs */}
        <div className="absolute top-16 left-1/2 text-primary text-xl animate-pulse animate-[pulse_2s_ease-in-out_infinite] opacity-30">+</div>
        <div className="absolute bottom-16 right-1/4 text-secondary text-lg animate-pulse animate-[pulse_3s_ease-in-out_infinite] opacity-20">+</div>
      </div>
      
      <div className="text-center max-w-4xl mx-auto relative z-10 animate-fade-in">
        {/* Effect3 Logo with Blue Box Background */}
        <div className="mb-4 animate-fade-in">
          <div className="hover-scale inline-flex items-center justify-center animate-[morph_6s_ease-in-out_infinite]">
            <div className="bg-gradient-to-r from-neon-blue/20 to-primary/20 border border-neon-blue/30 rounded-lg px-3 py-2 backdrop-blur-sm">
              <img 
                src="/lovable-uploads/60fede14-fefa-4535-9a08-80715b8d1c20.png" 
                alt="Effect3 Logo" 
                className="h-6 lg:h-8 opacity-90 hover:opacity-100 transition-all duration-300"
              />
            </div>
          </div>
        </div>
        
        <h1 className="buffy-header mb-4 animate-pulse-glow font-raleway font-black text-4xl lg:text-6xl">
          MEET BUFFY
        </h1>
        <p className="buffy-subtitle animate-fade-in" style={{ animationDelay: '0.2s' }}>
          Your ruthless startup stress-tester. Built by Effect3.
        </p>
        <div className="mt-6 text-xs text-muted-foreground font-mono animate-fade-in" style={{ animationDelay: '0.4s' }}>
          Introducing our Business Validation Agent, ready to validate your business idea before any toxic investor does.
        </div>
      </div>
    </div>
  );
}