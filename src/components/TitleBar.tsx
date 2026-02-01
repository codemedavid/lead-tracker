import { useState, useEffect } from 'react';
import { Minus, Square, X, Copy } from 'lucide-react';

// Type declaration for electron API
declare global {
  interface Window {
    electronAPI?: {
      minimizeWindow: () => Promise<void>;
      maximizeWindow: () => Promise<void>;
      closeWindow: () => Promise<void>;
      isMaximized: () => Promise<boolean>;
      onWindowStateChange: (callback: (isMaximized: boolean) => void) => void;
    };
  }
}

export function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    // Check initial window state
    window.electronAPI?.isMaximized().then(setIsMaximized);

    // Listen for window state changes
    window.electronAPI?.onWindowStateChange((maximized: boolean) => {
      setIsMaximized(maximized);
    });
  }, []);

  const handleMinimize = () => {
    window.electronAPI?.minimizeWindow();
  };

  const handleMaximize = () => {
    window.electronAPI?.maximizeWindow();
  };

  const handleClose = () => {
    window.electronAPI?.closeWindow();
  };

  return (
    <div 
      className="h-10 bg-white border-b border-slate-200 flex items-center justify-between select-none"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      {/* Left: Icon and Title */}
      <div 
        className="flex items-center gap-2 px-4"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      >
        <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded flex items-center justify-center">
          <span className="text-white font-bold text-xs">₱</span>
        </div>
        <span className="font-semibold text-slate-800 text-sm">LeadTracker</span>
      </div>

      {/* Center: Draggable area */}
      <div 
        className="flex-1 h-full"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      />

      {/* Right: Window Controls */}
      <div className="flex items-center" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        <button
          onClick={handleMinimize}
          className="w-12 h-10 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors"
          title="Minimize"
        >
          <Minus size={16} />
        </button>
        <button
          onClick={handleMaximize}
          className="w-12 h-10 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors"
          title={isMaximized ? "Restore" : "Maximize"}
        >
          {isMaximized ? <Copy size={14} /> : <Square size={14} />}
        </button>
        <button
          onClick={handleClose}
          className="w-12 h-10 flex items-center justify-center text-slate-500 hover:bg-red-500 hover:text-white transition-colors"
          title="Close"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
