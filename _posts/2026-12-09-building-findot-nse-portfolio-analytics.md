---
title: "Building FinDot: a privacy-first NSE portfolio tracker and finance course"
date: 2026-12-09 20:00:00 +0530
description: "How I built FinDot to turn Indian broker CSVs into live NSE risk analytics, trade forensics, and an 18-chapter finance course safely."
tags: [Build log, Data, Python, Finance]
series: Build log
image: /assets/img/posts/building-findot-nse-portfolio-analytics.webp
---

Indian broker apps show today's green or red P&L, and a pile of end-of-year CSV exports rarely gets opened twice. I wanted a single Linux-friendly workspace that turns raw brokerage files into live NSE risk metrics, trade psychology insights, and a plain-English finance course without putting my personal holdings on the internet.

## Why I built it

Four problems pushed me to build FinDot instead of using Power BI or a spreadsheet:

1. **Power BI Desktop doesn't run natively on Linux.** Consolidating multi-year trade ledgers and pulling live NSE quotes required a Python pipeline anyway.
2. **Broker dashboards hide portfolio risk.** They don't flag when two holdings move at `r = 0.85` daily correlation, or estimate your 95% 1-day Value at Risk in rupees.
3. **Closed trades hold behavioral clues.** Looking at hundreds of past trades shows whether you cut winners early while holding losing positions for months hoping to break even.
4. **Beginners hit a wall of jargon.** Showing Sharpe, Beta, 200-DMA, or Option Greeks without context confuses new investors unless the explanation sits right beside the chart.

## How the pipeline works

FinDot separates ingestion, market data, quantitative math, and presentation into clean layers:

```text
Broker CSV/XLSX (Zerodha, Groww, Upstox, Angel One, IIFL)
        |
        v
parsers.py (auto-detect + column mapper) --> SQLite (owner-scoped)
Live NSE / yfinance (.NS + ^NSEI) ---------> market_quotes + 1Y price_history
        |
        v
FastAPI Analytics API
  - Quant Risk (Sharpe, Sortino, Alpha, Beta, 95% VaR, Correlation, Simulator)
  - Behavioral Forensics (Disposition Ratio, Holding-Horizon Win Rate, STCG Tax)
  - Finance Academy (6 Modules, 18 Chapters + Quizzes)
  - Per-Graph AI Coach (Static Guide + Cached LLM Insights)
```

For IIFL Capital users, there is also an optional connector (`iifl_connector.py`) for IIFL's free XTS Blaze Open API (`https://ttblaze.iifl.com`), while live prices and 1-year daily closes default to zero-key `yfinance` `.NS` tickers with an NSE public quote fallback.

## Teaching inside the charts

Instead of leaving metrics unexplained, every chart ships with a two-part coach (`GraphCoach.tsx`):

- **Learn This Graph:** an instant breakdown of what the axes show, what a healthy pattern looks like, warning signs, and a link to the matching chapter.
- **AI Insight:** FastAPI extracts a compact statistical summary for that chart, hashes it with SHA-256, and checks `ai_insights_cache` in SQLite. It supports NVIDIA NIM, Google Gemini, and OpenCode/OpenAI-compatible endpoints, with a deterministic built-in rule engine fallback when no API key is set.

Beside the analytics lab, I wrote an 18-chapter self-study **Finance Academy** covering personal finance foundations, NSE/BSE order mechanics, financial statements, technical indicators (`50/200-DMA`, `RSI-14`, `India VIX`), a 4-chapter **Futures & Options** guide (margin, daily MTM, Open Interest, Option Chains, Greeks, IV Crush, and SEBI's retail F&O loss findings), and Indian capital gains taxes (20% STCG, 12.5% LTCG, and tax-loss harvesting).

## Shipping to GitHub Pages without leaking personal data

The hardest constraint was publishing both the code and a working live demo without exposing real brokerage holdings or client IDs.

1. `.gitignore` and `.dockerignore` exclude all `holdings.csv`, `GL_Summary_*.xlsx`, `*.db*`, and `.env` files.
2. `export_demo_snapshot.py` creates a temporary SQLite database in `/tmp`, seeds a synthetic ₹5,00,000 starter portfolio (12 NSE stocks and 24 sample trades), fetches public market history, and writes clean JSON files into `frontend/public/demo-data/`.
3. On GitHub Pages (`VITE_STATIC_DEMO=true`), `apiFetch` serves the synthetic showcase from `demo-data/` and persists course quiz progress, watchlists, and What-If simulations in `localStorage`. Locally or in Docker (`PUBLIC_DEMO_MODE=true`), the exact same React app talks to FastAPI and SQLite.

All analysis and lessons are strictly educational tools for self-review, not SEBI-registered investment advice.

## Links

- [Live Demo](https://sachinselvaraju.tech/FinDot/)
- [Source Code on GitHub](https://github.com/sachindots/FinDot)
