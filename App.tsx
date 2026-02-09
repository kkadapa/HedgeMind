import React, { useState, useEffect, useRef } from 'react';
import { ResearchPhase, LogEntry, ResearchArtifact } from './types';
import { generatePhaseContent } from './services/geminiService';
import { PhaseIndicator } from './components/PhaseIndicator';
import { TerminalOutput } from './components/TerminalOutput';
import { ArtifactView } from './components/ArtifactView';
import { BrainCircuit, Play, StopCircle, RefreshCw, ChevronRight, BarChart2, PieChart, Activity } from 'lucide-react';

const PHASE_ORDER = [
  ResearchPhase.PLANNING,
  ResearchPhase.DATA_ACQUISITION,
  ResearchPhase.STRATEGY_DEV,
  ResearchPhase.BACKTESTING,
  ResearchPhase.VALIDATION,
  ResearchPhase.RISK_ASSESSMENT,
  ResearchPhase.REPORTING,
];

const COMMON_HYPOTHESES = [
  "Gold performs well when real interest rates are negative",
  "Bitcoin momentum correlates with global liquidity injections",
  "Small-cap value stocks outperform during early economic recovery",
  "Mean reversion in S&P 500 sectors after 3-sigma moves",
  "Volatility targeting improves risk-adjusted returns in 60/40 portfolios",
  "Buying VIX futures in backwardation generates alpha",
  "Momentum factor crashes following extended bear markets"
];

export default function App() {
  const [hypothesis, setHypothesis] = useState('Gold performs well when real interest rates are negative');
  const [isRunning, setIsRunning] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<ResearchPhase>(ResearchPhase.IDLE);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [artifacts, setArtifacts] = useState<ResearchArtifact[]>([]);
  const [selectedArtifactId, setSelectedArtifactId] = useState<string | null>(null);
  
  // Ref to store cumulative context for the AI
  const contextRef = useRef("");

  const QUICK_STARTS = [
    {
      title: "Multi-Strategy Comparison",
      description: "Compare 5 different momentum strategies and recommend the best",
      icon: <BarChart2 className="w-5 h-5 text-terminal-blue" />
    },
    {
      title: "Portfolio Construction",
      description: "Build a market-neutral portfolio using mean-reversion strategies",
      icon: <PieChart className="w-5 h-5 text-terminal-green" />
    },
    {
      title: "Live Market Monitoring",
      description: "Monitor this strategy in real-time and alert when conditions trigger",
      icon: <Activity className="w-5 h-5 text-terminal-red" />
    }
  ];

  const addLog = (message: string, type: LogEntry['type'] = 'info', phase?: ResearchPhase) => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date(),
      message,
      type,
      phase: phase || currentPhase
    }]);
  };

  const addArtifact = (title: string, type: ResearchArtifact['type'], content: string, data?: any) => {
    const id = Math.random().toString(36).substring(7);
    const newArtifact = { id, title, type, content, phase: currentPhase, data };
    setArtifacts(prev => [...prev, newArtifact]);
    setSelectedArtifactId(id); // Auto-select new artifact
    return newArtifact;
  };

  const runPhase = async (phase: ResearchPhase) => {
    setCurrentPhase(phase);
    addLog(`Initiating ${phase}...`, 'system', phase);
    
    try {
      const response = await generatePhaseContent(phase, hypothesis, contextRef.current);
      
      // Update Context
      contextRef.current += `\n\n[PHASE: ${phase}]\n${response.text}`;
      
      addLog(`Phase ${phase} complete.`, 'success', phase);
      
      // Create Artifact based on phase
      if (phase === ResearchPhase.BACKTESTING && response.json) {
        addArtifact('Backtest Results', 'chart', JSON.stringify(response.json, null, 2), response.json);
        
        const sharpe = response.json.metrics.sharpeRatio.toFixed(2);
        const costs = response.json.metrics.totalTransactionCosts 
          ? ` | Est. Costs: ${response.json.metrics.totalTransactionCosts.toFixed(2)}%` 
          : '';
          
        addLog(`Metrics: Sharpe ${sharpe}${costs}`, 'success', phase);
      } else if (phase === ResearchPhase.STRATEGY_DEV || phase === ResearchPhase.DATA_ACQUISITION) {
        // Extract code blocks if possible, otherwise just text
        const codeMatch = response.text.match(/```python([\s\S]*?)```/);
        const code = codeMatch ? codeMatch[1].trim() : response.text;
        const type = codeMatch ? 'code' : 'markdown';
        addArtifact(`${phase} Output`, type, code);
      } else {
        addArtifact(`${phase} Report`, 'markdown', response.text);
      }
      
      return true;
    } catch (error) {
      addLog(`Error in ${phase}: ${(error as Error).message}`, 'error', phase);
      setIsRunning(false);
      setCurrentPhase(ResearchPhase.ERROR);
      return false;
    }
  };

  useEffect(() => {
    const executeWorkflow = async () => {
      if (!isRunning) return;

      for (const phase of PHASE_ORDER) {
        if (!isRunning) break; // Check cancellation
        const success = await runPhase(phase);
        if (!success) break;
        // Small delay for UI feel
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
      
      if (isRunning) {
        setCurrentPhase(ResearchPhase.COMPLETED);
        addLog('Research workflow completed successfully.', 'success');
        setIsRunning(false);
      }
    };

    if (isRunning && currentPhase === ResearchPhase.IDLE) {
      // Start the loop
      executeWorkflow();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  const handleStart = () => {
    if (!hypothesis.trim()) {
      addLog("Please enter a valid hypothesis.", 'warning');
      return;
    }
    setLogs([]);
    setArtifacts([]);
    contextRef.current = "";
    setCurrentPhase(ResearchPhase.IDLE);
    setIsRunning(true);
    addLog('Starting autonomous research session...', 'system');
  };

  const handleStop = () => {
    setIsRunning(false);
    addLog('Research session stopped by user.', 'warning');
  };

  const selectedArtifact = artifacts.find(a => a.id === selectedArtifactId) || artifacts[artifacts.length - 1] || null;

  return (
    <div className="min-h-screen bg-[#0D1117] text-terminal-text font-sans flex flex-col overflow-hidden">
      {/* Header */}
      <header className="border-b border-terminal-border bg-[#161B22] p-4 flex items-center justify-between z-10">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded bg-terminal-green flex items-center justify-center text-white">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-white">HedgeMind <span className="text-terminal-gray font-normal text-sm ml-2">v2.4.1 (Alpha)</span></h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-xs font-mono">
            <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-terminal-green animate-pulse' : 'bg-terminal-gray'}`}></span>
            <span>{isRunning ? 'AGENT ACTIVE' : 'SYSTEM IDLE'}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel: Controls & Terminal */}
        <div className="w-1/3 min-w-[400px] border-r border-terminal-border flex flex-col bg-[#0D1117]">
          
          {/* Input Area */}
          <div className="p-4 border-b border-terminal-border space-y-4">
            <div>
              <div className="flex justify-between items-end mb-2">
                <label className="text-xs font-mono text-terminal-gray uppercase tracking-wider block">Trading Hypothesis</label>
                {!isRunning && (
                   <select 
                     className="bg-[#0D1117] border border-terminal-border text-xs text-terminal-blue rounded px-2 py-0.5 outline-none hover:border-terminal-blue cursor-pointer max-w-[180px]"
                     onChange={(e) => setHypothesis(e.target.value)}
                     value=""
                   >
                     <option value="" disabled>Load Example</option>
                     {COMMON_HYPOTHESES.map((h, i) => (
                       <option key={i} value={h} className="text-terminal-text bg-[#0D1117]">
                         {h.length > 25 ? h.substring(0, 25) + '...' : h}
                       </option>
                     ))}
                   </select>
                )}
              </div>
              <textarea 
                className="w-full bg-[#161B22] border border-terminal-border rounded p-3 text-sm focus:outline-none focus:border-terminal-blue transition-colors text-white resize-none"
                rows={3}
                value={hypothesis}
                onChange={(e) => setHypothesis(e.target.value)}
                placeholder="E.g., Bitcoin momentum correlates with liquidity injections..."
                disabled={isRunning}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <button
                onClick={isRunning ? handleStop : handleStart}
                className={`flex items-center px-4 py-2 rounded text-sm font-bold transition-all ${
                  isRunning 
                    ? 'bg-terminal-red/10 text-terminal-red border border-terminal-red/50 hover:bg-terminal-red/20' 
                    : 'bg-terminal-green text-white hover:bg-[#268a3b]'
                }`}
              >
                {isRunning ? (
                  <><StopCircle className="w-4 h-4 mr-2" /> Stop Agent</>
                ) : (
                  <><Play className="w-4 h-4 mr-2" /> Start Research</>
                )}
              </button>
              
              {!isRunning && artifacts.length > 0 && (
                <button 
                  onClick={() => { setLogs([]); setArtifacts([]); setCurrentPhase(ResearchPhase.IDLE); }}
                  className="p-2 text-terminal-gray hover:text-white"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Phase Progress */}
          <div className="border-b border-terminal-border bg-[#0D1117]">
            <PhaseIndicator currentPhase={currentPhase} />
          </div>

          {/* Terminal */}
          <div className="flex-1 p-4 overflow-hidden relative">
            <TerminalOutput logs={logs} />
          </div>
        </div>

        {/* Right Panel: Artifacts & Visualization */}
        <div className="flex-1 flex flex-col bg-[#010409]">
          
          {/* Artifact Tabs */}
          {artifacts.length > 0 && (
            <div className="flex items-center bg-[#0D1117] border-b border-terminal-border px-2 overflow-x-auto no-scrollbar">
              {artifacts.map((art) => (
                <button
                  key={art.id}
                  onClick={() => setSelectedArtifactId(art.id)}
                  className={`
                    px-4 py-3 text-xs font-mono border-b-2 transition-colors whitespace-nowrap flex items-center
                    ${selectedArtifactId === art.id 
                      ? 'border-terminal-blue text-terminal-blue bg-[#161B22]' 
                      : 'border-transparent text-terminal-gray hover:text-white'}
                  `}
                >
                  {art.title}
                </button>
              ))}
            </div>
          )}

          {/* Viewer */}
          <div className="flex-1 p-6 overflow-hidden relative">
            {artifacts.length > 0 ? (
              <ArtifactView artifact={selectedArtifact} />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-terminal-border select-none p-8">
                <div className="w-24 h-24 rounded-full border-4 border-dashed border-terminal-border animate-[spin_10s_linear_infinite] flex items-center justify-center mb-6">
                  <BrainCircuit className="w-10 h-10 opacity-20" />
                </div>
                <h3 className="text-xl font-bold text-terminal-gray mb-2">HedgeMind Workspace</h3>
                <p className="text-terminal-gray/50 max-w-md text-center mb-12">
                  Awaiting instructions. Enter a hypothesis on the left or select a research template below to begin.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl">
                  {QUICK_STARTS.map((qs, i) => (
                    <button
                      key={i}
                      onClick={() => setHypothesis(qs.description)}
                      className="text-left p-4 border border-terminal-border rounded bg-[#161B22] hover:border-terminal-blue hover:bg-[#1C2128] transition-all group relative overflow-hidden"
                    >
                      <div className="flex items-center mb-2">
                        <div className="p-2 rounded bg-terminal-bg border border-terminal-border group-hover:border-terminal-blue/50 transition-colors">
                          {qs.icon}
                        </div>
                        <span className="ml-3 font-semibold text-sm text-terminal-text group-hover:text-white">{qs.title}</span>
                      </div>
                      <p className="text-xs text-terminal-gray group-hover:text-terminal-gray/80 leading-relaxed">
                        {qs.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}