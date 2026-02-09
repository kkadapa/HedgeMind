import { GoogleGenAI, Type } from "@google/genai";
import { ResearchPhase } from "../types";
import { PHASE_PROMPTS, SYSTEM_INSTRUCTION } from "../constants";

// Initialize Gemini
// Note: process.env.API_KEY is expected to be available.
const API_KEY = process.env.API_KEY || "";
const IS_DEMO_MODE = !API_KEY || API_KEY.includes("PLACEHOLDER");
const ai = API_KEY && !IS_DEMO_MODE ? new GoogleGenAI({ apiKey: API_KEY }) : null;

export const generatePhaseContent = async (
  phase: ResearchPhase,
  hypothesis: string,
  previousContext: string = ""
): Promise<{ text: string; json?: any }> => {
  // --- MOCK MODE FOR DEMO ---
  if (IS_DEMO_MODE || !ai) {
    console.log(`[DEMO MODE] Generating mock response for phase: ${phase}`);
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate latency

    if (phase === ResearchPhase.PLANNING) {
      return {
        text: `### Research Plan for Hypothesis: "${hypothesis}"
        
1. **Data Acquisition**: Fetch historical price data for relevant assets (e.g., XAU/USD, TIPS, Real Yields) from Yahoo Finance and FRED.
2. **Correlation Analysis**: Calculate rolling correlations between Gold prices and Real Interest Rates over 10-year, 5-year, and 1-year horizons.
3. **Regime Detection**: Identify periods of negative vs. positive real rates.
4. **Strategy Development**: Design a trend-following signal based on rate regimes.
5. **Backtest**: Simulate trading performance.`
      };
    }
    
    if (phase === ResearchPhase.DATA_ACQUISITION) {
      return {
        text: `### Data Sources Configured
        
- **Gold (GC=F)**: Daily OHLCV data fetched from 2010-01-01 to present.
- **10Y TIPS (DFII10)**: Real yield data from FRED.
- **CPI (CPIAUCSL)**: Inflation adjustments.

Data cleaning complete. 3,542 rows processed. 0 missing values detected. Merged dataset ready for analysis.`
      };
    }
    
    if (phase === ResearchPhase.STRATEGY_DEV) {
      return {
        text: `Based on the correlation analysis, here is the proposed Python strategy logic:

\`\`\`python
def signal_logic(df):
    """
    Long Gold when Real Rates < 0.5%
    Neutral when Real Rates > 0.5%
    """
    df['Real_Rate_MA'] = df['Real_Rate'].rolling(window=20).mean()
    
    df['Signal'] = 0
    df['Signal'][df['Real_Rate_MA'] < 0.5] = 1 # Long
    df['Signal'][df['Real_Rate_MA'] > 1.5] = -1 # Short (Hedge)
    
    return df
\`\`\`

The logic assumes a non-linear relationship where Gold accelerates as rates dive deeper into negative territory.`
      };
    }
    
    if (phase === ResearchPhase.BACKTESTING) {
      // Mock metrics
      const mockJson = {
        metrics: {
          sharpeRatio: 1.85,
          maxDrawdown: -14.2,
          totalReturn: 124.5,
          winRate: 0.58,
          trades: 142,
          totalTransactionCosts: 1.2
        },
        equityCurve: Array.from({ length: 30 }, (_, i) => ({
          date: new Date(2023, 0, i + 1).toISOString().split('T')[0],
          strategy: 100 * (1 + (i * 0.02) + (Math.random() * 0.05 - 0.025)),
          benchmark: 100 * (1 + (i * 0.01) + (Math.random() * 0.04 - 0.02))
        }))
      };
      return { text: "Backtest simulation complete. Metrics generated.", json: mockJson };
    }

    // Default for others
    return {
      text: `Analysis for **${phase}** complete. 
      
Checking assumptions against the hypothesis: "${hypothesis}".
No critical anomalies found. Proceeding to next step.`
    };
  }
  // --------------------------

  const modelId = "gemini-3-flash-preview";
  
  const promptTemplate = PHASE_PROMPTS[phase];
  if (!promptTemplate) {
    throw new Error(`No prompt for phase ${phase}`);
  }

  const prompt = promptTemplate(hypothesis);
  const fullContents = `
    Context from previous steps:
    ${previousContext}
    
    Current Task:
    ${prompt}
  `;

  try {
    // Special handling for Backtesting to enforce JSON output
    if (phase === ResearchPhase.BACKTESTING) {
        // Safe access to ai in non-demo mode
        if (!ai) throw new Error("AI not initialized");

      const response = await ai.models.generateContent({
        model: modelId,
        contents: fullContents,
        config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    metrics: {
                        type: Type.OBJECT,
                        properties: {
                            sharpeRatio: { type: Type.NUMBER },
                            maxDrawdown: { type: Type.NUMBER },
                            totalReturn: { type: Type.NUMBER },
                            winRate: { type: Type.NUMBER },
                            trades: { type: Type.INTEGER },
                            totalTransactionCosts: { type: Type.NUMBER, description: "Total percentage impact of costs" }
                        }
                    },
                    equityCurve: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                date: { type: Type.STRING },
                                strategy: { type: Type.NUMBER },
                                benchmark: { type: Type.NUMBER }
                            }
                        }
                    }
                }
            }
        }
      });
      
      let text = response.text || "{}";
      
      // Robust JSON extraction: Find the first '{' and the last '}'
      const startIndex = text.indexOf('{');
      const endIndex = text.lastIndexOf('}');
      
      if (startIndex !== -1 && endIndex !== -1 && endIndex >= startIndex) {
        text = text.substring(startIndex, endIndex + 1);
      } else {
        // Fallback cleanup if structure isn't clear
        text = text.replace(/```json/g, "").replace(/```/g, "").trim();
      }

      // Cleanup trailing commas which JSON.parse hates but LLMs sometimes produce
      text = text.replace(/,(\s*[}\]])/g, '$1');

      try {
        const json = JSON.parse(text);
        return { text: "Backtest simulation complete. Metrics generated.", json };
      } catch (e) {
        console.error("JSON Parse Error:", e);
        console.log("Failed JSON Text:", text);
        // Fallback to avoid crashing the workflow
        return { 
          text: "Simulation data generation failed. Using simplified estimate.", 
          json: {
            metrics: { sharpeRatio: 0, maxDrawdown: 0, totalReturn: 0, winRate: 0, trades: 0 },
            equityCurve: []
          }
        };
      }
    } 
    
    // Standard Text Generation for other phases
    // Safe access to ai in non-demo mode
    if (!ai) throw new Error("AI not initialized");
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: fullContents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });

    return { text: response.text || "No response generated." };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};