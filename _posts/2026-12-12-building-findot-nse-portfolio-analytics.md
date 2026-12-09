---
title: "Building FinDot: a privacy-first NSE portfolio tracker and finance course"
date: 2026-12-12 19:00:00 +0530
description: "How I built FinDot to turn Indian broker CSVs into live NSE risk analytics, trade forensics, and an 18-chapter finance course safely."
tags: [Build log, Data, Python, Finance]
series: Build log
image: /assets/img/posts/building-findot-nse-portfolio-analytics.webp
---

Indian broker apps show today's green or red P&amp;L, and end-of-year CSV exports rarely get opened twice. I wanted one Linux-friendly app that turns raw brokerage files into live NSE risk metrics, trade psychology insights, and a plain-English finance course without putting personal holdings on the internet.

## Why I built it

Four gaps pushed me to build FinDot instead of using Power BI or another spreadsheet:

1. **Power BI Desktop does not run natively on Linux.** Consolidating multi-year trade ledgers and pulling live NSE prices required a Python pipeline anyway.
2. **Broker dashboards hide portfolio risk.** They show single-stock gainers and losers, not whether two big holdings move at `r = 0.85` daily correlation or what your 95% one-day Value at Risk looks like in rupees.
3. **Closed trades hold behavioral clues.** Looking across hundreds of realized lots reveals whether you cut winners early while holding losing positions for months hoping to break even.
4. **Beginners hit a wall of jargon.** Showing Sharpe, Beta, 200-DMA, or Option Greeks without explanation overwhelms new investors unless the lesson sits right beside the chart.

## Architecture

FinDot separates ingestion, market data, quantitative math, and education into clean backend modules behind a React workspace:

{% include diagrams/findot.html %}

`parsers.py` reads uploaded CSV or Excel exports, auto-detects headers from **Zerodha Kite**, **Groww**, **Upstox**, **Angel One**, and **IIFL Capital**, and offers a two-step preview with custom column mapping for generic sheets. For IIFL Capital users, `iifl_connector.py` also supports IIFL's free XTS Blaze Open API (`https://ttblaze.iifl.com`) to sync demat holdings directly, while live NSE quotes and 1-year daily closes default to zero-key `yfinance` `.NS` tickers with an NSE public endpoint fallback.

## Quantitative risk beyond green and red P&amp;L

Using 1 year of daily closing prices for every holding and **NIFTY 50 (`^NSEI`)**, `analytics_quant.py` computes risk-adjusted metrics against India's 6.5% 91-day T-Bill proxy:

```python
ann_ret = (1.0 + p.mean()) ** 252 - 1.0
ann_vol = p.std(ddof=1) * np.sqrt(252)
sharpe = (ann_ret - 0.065) / ann_vol
beta = np.cov(p, bench)[0, 1] / np.var(bench, ddof=1)
alpha = ann_ret - (0.065 + beta * (bench_ann_ret - 0.065))
var_95_1d_inr = abs(np.percentile(p, 5)) * portfolio_value
```

From that same daily return matrix, the **Analytics Lab** builds:

- **Pairwise correlation clusters:** Flags twin holdings moving together above `r = 0.75` (for example, two oil marketers like `IOC` and `BPCL`, or two power lenders like `RECLTD` and `PFC`) so combined weights don't disguise sector concentration.
- **0–100 Multi-Factor Stock Scorecard:** Combines 50-DMA/200-DMA trend regime, RSI(14), 6-month relative strength against NIFTY 50, volatility/drawdown risk, and cost P&amp;L.
- **What-If Rebalancing Sandbox:** Toggle off laggards or prune tiny `<1%` tail positions, rotate the freed capital into NIFTY 50 ETF, top winners, or T-Bills, and see the live before-and-after change in Return, Sharpe, Volatility, Beta, and Max Drawdown.

## Trade forensics: catching your own habits

Most traders never audit their own exit timing. `analytics_behavior.py` scans closed trade lots to measure:

- **Disposition Effect ratio:** `avg_loss_hold_days / avg_win_hold_days`. A ratio above `1.5x` means losing trades sit in the portfolio far longer than winning trades.
- **Holding-horizon edge:** Grouping realized P&amp;L across `0-7d`, `8-30d`, `31-90d`, `91-365d`, and `>365d` shows which holding window actually generates your profits and whether short-term errors are turning into involuntary multi-year holds.
- **STCG tax-loss harvesting:** Pairs open unrealized losses against your realized short-term gains pool (`20%` STCG in India) so you can estimate year-end tax offsets before March 31.

## Teaching inside the charts

Every chart embeds a two-part coach (`GraphCoach.tsx` + `ai_coach.py`):

- **Learn This Graph:** an instant guide explaining what the axes measure, healthy signs, warning signs, and a direct link to the matching chapter.
- **AI Insight:** instead of dumping raw tables into an LLM, FastAPI builds a compact summary JSON for that specific chart, hashes it with SHA-256, and checks `ai_insights_cache` in SQLite. It supports **NVIDIA NIM**, **Google Gemini**, and **OpenCode / OpenAI-compatible** keys, plus a deterministic built-in rule engine so insights work even with zero API keys.

For structured self-study, I wrote a **6-module, 18-chapter Finance Academy** (`course_catalog.json`) covering personal finance foundations, NSE/BSE order mechanics, financial statements, technical indicators (`50/200-DMA`, `RSI-14`, `India VIX`), a 4-chapter **Futures &amp; Options** track (lot size, margin, daily MTM, physical delivery, Option Chains, Greeks, IV Crush, and SEBI's F&amp;O loss data), portfolio construction, and Indian taxes (`20%` STCG, `12.5%` LTCG above ₹1.25L, and F&amp;O ITR-3 reporting). Each chapter ends with a formula box, an NSE rupee example, a common trap callout, and a two-question quiz.

## Shipping to GitHub Pages without leaking a single rupee

The hardest constraint was publishing the code and a live interactive demo without exposing real brokerage holdings or client IDs.

1. `.gitignore` and `.dockerignore` exclude all `holdings.csv`, `GL_Summary_*.xlsx`, `*.db*`, and `.env` files.
2. `export_demo_snapshot.py` creates a fresh temporary SQLite database in `/tmp`, seeds a synthetic ₹5,00,000 starter portfolio (12 NSE stocks and 24 sample trades), fetches public NSE history, and exports clean JSON files to `frontend/public/demo-data/`.
3. On GitHub Pages (`VITE_STATIC_DEMO=true`), `apiFetch` serves the synthetic showcase from `demo-data/` and persists quiz progress, watchlists, and What-If simulations in `localStorage`. Locally (`./start.sh`) or in Docker (`PUBLIC_DEMO_MODE=true`), the exact same React UI talks to FastAPI and SQLite.

All analysis, insights, and course chapters are strictly educational tools for self-review, not SEBI-registered investment advice.

## Links

- [Live Demo](https://sachinselvaraju.tech/FinDot/)
- [Source Code on GitHub](https://github.com/sachindots/FinDot)
- [IIFL XTS Blaze API Docs](https://ttblaze.iifl.com/doc/interactive/)
