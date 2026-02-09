import React from 'react';
import { ResearchPhase } from '../types';
import { Activity, Database, Code, PlayCircle, ShieldCheck, PieChart, FileText, Check } from 'lucide-react';

interface PhaseIndicatorProps {
  currentPhase: ResearchPhase;
}

const steps = [
  { id: ResearchPhase.PLANNING, label: 'Plan', icon: Activity },
  { id: ResearchPhase.DATA_ACQUISITION, label: 'Data', icon: Database },
  { id: ResearchPhase.STRATEGY_DEV, label: 'Code', icon: Code },
  { id: ResearchPhase.BACKTESTING, label: 'Test', icon: PlayCircle },
  { id: ResearchPhase.VALIDATION, label: 'Verify', icon: ShieldCheck },
  { id: ResearchPhase.RISK_ASSESSMENT, label: 'Risk', icon: PieChart },
  { id: ResearchPhase.REPORTING, label: 'Report', icon: FileText },
];

export const PhaseIndicator: React.FC<PhaseIndicatorProps> = ({ currentPhase }) => {
  const currentIndex = steps.findIndex(s => s.id === currentPhase);
  const isCompleted = currentPhase === ResearchPhase.COMPLETED;
  const activeIndex = isCompleted ? steps.length : currentIndex;

  return (
    <div className="w-full py-6 px-4">
      <div className="relative flex items-center justify-between w-full">
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-terminal-border -z-10 rounded-full"></div>
        <div 
          className="absolute left-0 top-1/2 transform -translate-y-1/2 h-1 bg-terminal-green -z-10 transition-all duration-700 ease-in-out rounded-full"
          style={{ width: `${Math.max(0, (activeIndex / (steps.length - 1)) * 100)}%` }}
        ></div>

        {steps.map((step, index) => {
          const isActive = index === activeIndex;
          const isPast = index < activeIndex;
          const Icon = isPast ? Check : step.icon;

          return (
            <div key={step.id} className="flex flex-col items-center group">
              <div 
                className={`
                  w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 bg-terminal-bg
                  ${isActive ? 'border-terminal-blue text-terminal-blue shadow-[0_0_15px_rgba(88,166,255,0.4)] scale-110' : 
                    isPast ? 'border-terminal-green text-terminal-green bg-terminal-green/10' : 
                    'border-terminal-border text-terminal-gray'}
                `}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span 
                className={`
                  mt-2 text-xs font-medium tracking-wider uppercase transition-colors duration-300
                  ${isActive ? 'text-terminal-blue' : isPast ? 'text-terminal-green' : 'text-terminal-gray'}
                `}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
