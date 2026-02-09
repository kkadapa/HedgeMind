export enum ResearchPhase {
  IDLE = 'IDLE',
  PLANNING = 'PLANNING',
  DATA_ACQUISITION = 'DATA_ACQUISITION',
  STRATEGY_DEV = 'STRATEGY_DEV',
  BACKTESTING = 'BACKTESTING',
  VALIDATION = 'VALIDATION',
  RISK_ASSESSMENT = 'RISK_ASSESSMENT',
  REPORTING = 'REPORTING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'system';
  phase?: ResearchPhase;
}

export interface ChartDataPoint {
  date: string;
  strategy: number;
  benchmark: number;
}

export interface BacktestMetrics {
  sharpeRatio: number;
  maxDrawdown: number;
  totalReturn: number;
  winRate: number;
  trades: number;
  totalTransactionCosts?: number; // Total drag in %
}

export interface ResearchArtifact {
  id: string;
  title: string;
  type: 'markdown' | 'code' | 'json' | 'chart';
  content: string; // Markdown string, code string, or JSON string
  phase: ResearchPhase;
  data?: any; // For charts
}

export interface ResearchState {
  hypothesis: string;
  currentPhase: ResearchPhase;
  logs: LogEntry[];
  artifacts: ResearchArtifact[];
  metrics: BacktestMetrics | null;
  progress: number;
}