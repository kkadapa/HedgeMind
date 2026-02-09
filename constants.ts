import { ResearchPhase } from './types';

export const SYSTEM_INSTRUCTION = `You are HedgeMind, an institutional-grade autonomous trading strategy researcher. 
Your goal is to simulate the rigorous process of quantitative finance research.
You are rigorous, skeptical, and precise. You do not give financial advice; you produce research.
You prioritize risk management, edge case detection, and statistical significance over raw returns.
`;

export const PHASE_PROMPTS: Record<ResearchPhase, (context: string) => string> = {
  [ResearchPhase.IDLE]: () => "",
  [ResearchPhase.PLANNING]: (hypothesis) => `
    **PHASE 1: HYPOTHESIS ANALYSIS**
    Hypothesis: "${hypothesis}"
    
    1. Deconstruct this hypothesis into testable components.
    2. Identify specific data requirements (tickers, frequency, fields).
    3. Outline the backtesting methodology (in-sample/out-sample dates).
    4. List 3 potential biases (e.g., look-ahead, survivorship) to watch for.
    
    Output a structured research plan in Markdown.
  `,
  [ResearchPhase.DATA_ACQUISITION]: () => `
    **PHASE 2: DATA ACQUISITION & PROCESSING**
    
    Simulate the retrieval of the required data. 
    1. Describe the data sources being "connected" to (e.g., Alpha Vantage, FRED).
    2. Write a Python script (using pandas/yfinance/alpha_vantage) that WOULD be used to fetch this data.
    3. Confirm the data range and quality checks performed (e.g., filling NaNs, aligning timestamps).
    
    Output the Python code block and a summary of the "fetched" dataset.
  `,
  [ResearchPhase.STRATEGY_DEV]: () => `
    **PHASE 3: STRATEGY IMPLEMENTATION**
    
    Develop the vectorized backtesting code for the hypothesis with ADVANCED EXECUTION MODELING.
    1. Define Entry/Exit logic clearly.
    2. Implement position sizing (volatility targeting or fixed fractional).
    3. Implement an ADVANCED TRANSACTION COST MODEL:
       - Fixed commissions per trade.
       - Slippage based on volatility and trade size relative to Average Daily Volume (e.g., Square Root Law: Cost = σ * (Size/ADV)^0.5).
       - Market impact decay factors where appropriate.
    
    Output the complete, fully commented Python class/script for the strategy including the specific CostModel logic.
  `,
  [ResearchPhase.BACKTESTING]: () => `
    **PHASE 4: BACKTESTING SIMULATION**
    
    Simulate the execution of the strategy over the defined historical period using the Advanced Transaction Cost Model.
    Generate a JSON object containing:
    1. "metrics": { 
         "sharpeRatio": float, 
         "maxDrawdown": float, 
         "totalReturn": float, 
         "winRate": float, 
         "trades": int,
         "totalTransactionCosts": float (total percentage impact of fees/slippage)
       }
    2. "equityCurve": Array of objects [{ "date": "YYYY-MM-DD", "strategy": float, "benchmark": float }] for a representative period. 
    IMPORTANT: Limit the "equityCurve" to a MAXIMUM of 15 data points to ensure the output is concise and parsable.
    
    Ensure the simulated results are realistic (not perfect) and reflect the drag from transaction costs.
  `,
  [ResearchPhase.VALIDATION]: () => `
    **PHASE 5: VALIDATION & STRESS TESTING**
    
    Perform out-of-sample testing and regime analysis.
    1. Compare In-Sample vs. Out-of-Sample performance.
    2. Describe how the strategy performed during specific stress periods (e.g., 2008 GFC, 2020 Covid).
    3. Identify any signs of overfitting.
    
    Output a validation report in Markdown.
  `,
  [ResearchPhase.RISK_ASSESSMENT]: () => `
    **PHASE 6: RISK ASSESSMENT**
    
    Define the risk parameters for this strategy.
    1. Recommended maximum capital allocation.
    2. Correlation with major asset classes (SPY, TLT, GLD).
    3. Stop-loss and risk management rules.
    
    Output a risk memo in Markdown.
  `,
  [ResearchPhase.REPORTING]: () => `
    **PHASE 7: FINAL RESEARCH MEMO**
    
    Synthesize all previous findings into an Institutional Research Memo.
    Structure:
    - Executive Summary
    - Methodology
    - Key Findings (refer to the backtest metrics)
    - Risk Factors
    - Conclusion & Recommendation (Research Grade: Alpha / Beta / Reject)
    
    Output the full report in Markdown.
  `,
  [ResearchPhase.COMPLETED]: () => "",
  [ResearchPhase.ERROR]: () => "",
};

export const MOCK_CHART_DATA = [
  { date: '2020-01', strategy: 100, benchmark: 100 },
  { date: '2020-02', strategy: 102, benchmark: 101 },
  { date: '2020-03', strategy: 98, benchmark: 85 }, // Crash
  { date: '2020-04', strategy: 105, benchmark: 95 },
  { date: '2020-05', strategy: 108, benchmark: 100 },
  { date: '2020-06', strategy: 110, benchmark: 102 },
];