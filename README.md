# AI Project Analysis & Estimation Agent

An AI-powered web application that analyzes project requirements, designs architecture, generates diagrams, and estimates effort — all in one automated pipeline.

## Features

- **Requirement Analysis** — AI parses and deeply analyzes your project requirements
- **Architecture Research** — Researches and recommends the best architectural patterns
- **Diagram Generation** — Generates interactive Mermaid.js architecture diagrams
- **Deep Analysis** — Detailed component breakdown with design decisions and trade-offs
- **Effort Estimation** — Module-by-module effort breakdown with timeline estimates
- **Export** — Download results as PDF or Markdown

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, Tailwind CSS
- **AI:** Anthropic Claude API (claude-sonnet-4-6) with multi-step agent logic
- **Diagrams:** Mermaid.js
- **Search:** Tavily API (optional, for architecture research)
- **Export:** jsPDF + jspdf-autotable

## Setup

1. Install dependencies:

```bash
npm install
```

2. Add your API keys to `.env.local`:

```
ANTHROPIC_API_KEY=your_anthropic_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here  # Optional
```

3. Start the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## How It Works

1. Enter project requirements in the textarea
2. Click "Analyze Project" to start the AI pipeline
3. Watch real-time progress as the agent works through 5 steps
4. View the complete analysis dashboard with architecture, diagrams, and estimates
5. Export results as PDF or Markdown

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key |
| `TAVILY_API_KEY` | No | Tavily API key for web search (falls back to curated results) |
