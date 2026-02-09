import React, { useEffect, useRef, useState } from 'react';
import { LogEntry } from '../types';
import { Terminal, CheckCircle2, AlertTriangle, Info, XCircle, ArrowDown } from 'lucide-react';

interface TerminalOutputProps {
  logs: LogEntry[];
}

export const TerminalOutput: React.FC<TerminalOutputProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);

  // Smart auto-scroll: Only scroll to bottom if we were already there
  useEffect(() => {
    if (isAtBottom && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, isAtBottom]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      // Check if we are within 50px of the bottom
      const atBottom = scrollHeight - scrollTop - clientHeight < 50;
      setIsAtBottom(atBottom);
    }
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      setIsAtBottom(true);
    }
  };

  const getIcon = (type: LogEntry['type']) => {
    switch (type) {
      case 'success': return <CheckCircle2 className="w-4 h-4 text-terminal-green" />;
      case 'error': return <XCircle className="w-4 h-4 text-terminal-red" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'system': return <Terminal className="w-4 h-4 text-terminal-blue" />;
      default: return <Info className="w-4 h-4 text-terminal-gray" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-terminal-bg border border-terminal-border rounded-lg overflow-hidden font-mono text-sm shadow-xl relative group">
      <div className="flex items-center px-4 py-2 bg-[#161B22] border-b border-terminal-border shrink-0">
        <Terminal className="w-4 h-4 mr-2 text-terminal-gray" />
        <span className="font-semibold text-terminal-text">HedgeMind Kernel</span>
        <div className="ml-auto flex space-x-2">
          <div className="w-3 h-3 rounded-full bg-terminal-red/20 border border-terminal-red/50"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
          <div className="w-3 h-3 rounded-full bg-terminal-green/20 border border-terminal-green/50"></div>
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-2 scroll-smooth"
      >
        {logs.length === 0 && (
          <div className="text-terminal-gray italic opacity-50">System ready. Waiting for hypothesis...</div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex items-start space-x-3 animate-in fade-in slide-in-from-bottom-1 duration-300">
            <span className="text-terminal-gray text-xs mt-0.5 min-w-[60px] select-none">
              {log.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second:'2-digit' })}
            </span>
            <div className="mt-0.5 shrink-0">{getIcon(log.type)}</div>
            <div className={`flex-1 break-words ${
              log.type === 'error' ? 'text-terminal-red' : 
              log.type === 'success' ? 'text-terminal-green' : 
              'text-terminal-text'
            }`}>
              <span className="opacity-70 mr-2 select-none">[{log.phase || 'SYSTEM'}]</span>
              {log.message}
            </div>
          </div>
        ))}
      </div>

      {/* Scroll to bottom button if user scrolled up */}
      {!isAtBottom && logs.length > 0 && (
        <button 
          onClick={scrollToBottom}
          className="absolute bottom-4 right-4 p-2 bg-terminal-blue text-white rounded-full shadow-lg opacity-80 hover:opacity-100 transition-opacity"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};