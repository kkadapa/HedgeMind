<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# HedgeMind - Autonomous AI Research Agent

HedgeMind is a sophisticated AI-powered research agent designed to simulate the workflow of a quantitative analyst. It autonomously plans, executes, and reports on financial market hypotheses using Google's Gemini models.

## 🚀 Features

-   **Autonomous Research Workflow**: Automatically progresses through Planning, Data Acquisition, Strategy Development, Backtesting, Validation, Risk Assessment, and Reporting phases.
-   **Hypothesis-Driven Analysis**: Users provide a trading hypothesis (e.g., "Bitcoin momentum correlates with liquidity injections"), and the agent builds a research plan around it.
-   **Real-time Artifact Generation**: Creates live artifacts including:
    -   Research Plans (Markdown)
    -   Python Strategy Code
    -   Backtest Results & Equity Curves (Interactive Charts)
    -   Risk Assessment Reports
-   **Dual Mode Operation**:
    -   **Live Mode**: Connects to Google's Gemini 1.5 Pro/Flash models for deep analysis.
    -   **Demo Mode**: Fully functional offline mode with simulated data and responses for testing UI/UX.
-   **Interactive Terminal**: A retro-styled terminal interface that provides real-time logs of the agent's "thought process" and actions.

## 🛠️ Tech Stack

-   **Frontend**: React 19, Vite, TypeScript
-   **Styling**: Tailwind CSS (custom "Terminal" theme)
-   **AI Integration**: Google Gen AI SDK (`@google/genai`)
-   **Visualization**: Recharts for equity curves and data plotting
-   **Icons**: Lucide React

## 📦 Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/hedgemind.git
    cd hedgemind
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment**
    Create a `.env.local` file in the root directory:
    ```bash
    # Get your key from https://aistudio.google.com/
    GEMINI_API_KEY=your_api_key_here
    ```
    > **Note**: If no API key is provided, the app will automatically default to **Demo Mode**, utilizing mock data for all research phases.

## 🏃‍♂️ Usage

1.  **Start the development server**
    ```bash
    npm run dev
    ```

2.  **Open in Browser**
    Navigate to `http://localhost:3000` (or the URL shown in your terminal).

3.  **Run a Research Session**
    -   **Quick Start**: Select a template like "Multi-Strategy Comparison".
    -   **Custom Hypothesis**: Enter a market theory (e.g., "Gold outperforms during periods of negative real rates") in the input field.
    -   Click the **Play/Start** button.

4.  **Monitor & Analyze**
    -   Watch the **Terminal** for real-time logs of the agent's actions.
    -   Observe the **Phase Indicator** as it moves through the research lifecycle.
    -   View generated **Artifacts** (Code, Charts, Methodologies) in the right-hand panel. Artifacts can be downloaded for external use.

## 🧠 System Architecture

The agent operates on a linear state machine model:
1.  **Planning**: Deconstructs the user's hypothesis into actionable steps.
2.  **Execution**: Simulates data gathering and code generation (Python).
3.  **Analysis**: Performs logic checks and backtesting simulations.
4.  **Reporting**: Synthesizes findings into a final summary.

Each phase utilizes prompt engineering techniques to direct the LLM's context and output format, ensuring structured and actionable results.
