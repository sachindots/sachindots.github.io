---
title: "Building Korkai (formerly LearnD): free interview prep for 9 tech roles"
date: 2026-12-13 11:50:00 +0530
description: "Why I built Korkai (formerly LearnD), free interview prep with a 391-problem DSA path, 22 courses and AI mocks, and how it runs for zero rupees."
tags: [Build log, Careers, Software engineering]
series: Build log
video: /site/shots/learnd-showcase.mp4
video_alt: "32-second showcase, made while it was still called LearnD: role paths, the two-pointer visualizer, the daily question and the home dashboard"
image: /assets/img/posts/building-learnd-free-interview-prep.webp
---

*Update, 14 December 2026: LearnD is now called Korkai (கொற்கை), after the ancient Pandya pearl port. Same site, same free lessons, new name. The video was made before the rename, so it still says LearnD.*

Interview prep usually means fourteen tabs: a PDF of OS notes, a DSA sheet, a system design playlist, someone's SQL questions and a mock interview site. None of them talk to each other, and none of them know when your interview is. Korkai puts all of it in one free place, with a plan built from your interview date.

## What is in it

- **9 role paths.** Software engineer (with backend, frontend, mobile or QA focus), AI engineer, forward deployed engineer, GTM engineer, ML engineer, data engineer, data analyst, DevOps/SRE and security engineer. Each path is an ordered list of courses, and courses are shared, so progress in DBMS counts for every path that uses it.
- **A 19-step DSA path.** 391 problems linked to LeetCode, plus concept checks, from Big-O to dynamic programming. Articles show code in Python, C++, Java and JavaScript, and step-by-step visualizers let you watch two pointers or a graph search move.
- **217 lessons with quizzes across 22 subjects.** DBMS, OS, networks, OOP, low-level and system design, backend, ML, AI agents, aptitude, behavioural and more. Every module ends with free videos and reading.
- **Practice tools.** Python exercises that run in the browser, guides for 32 companies, an AI mock interview with a scorecard, and a resume builder with a 30-point checklist.
- **A reason to come back.** A daily question, streaks, points, badges and one leaderboard.

## How it runs for free

Korkai is a Next.js app exported as a static site on GitHub Pages. Every article, quiz, visualizer and the planner work with no account, and progress is saved in the browser. It also installs as an app and works offline.

Sign-in, sync, comments and the leaderboard use Supabase on its free tier. Every table has row-level security, so people can only write their own rows. Points are not sent by the browser: it only saves what you did, and Postgres adds up the points from an `item_points` table generated from the content. You can't post your own score.

The AI features use the learner's own key (Anthropic, Gemini, OpenRouter, Groq, OpenAI and others). The key stays in their browser and goes only to that provider, so I pay nothing per mock interview and never see anyone's key.

Python runs in a web worker with Pyodide, so code never leaves the page:

```text
browser -> py-worker.js -> Pyodide (CPython compiled to WebAssembly)
```

## How I built it

I built Korkai with Claude as my pair programmer, in stages: the DSA path first, then subjects and roles, then community, AI and the planner. After every deploy, 137 Playwright tests run against the live site, create two throwaway accounts, and delete them at the end. That suite caught real problems, like GitHub Pages rate limits from link prefetching, which I fixed by turning prefetch off on long lists.

## Links

- [Korkai](https://dotlearnd.github.io)
- [Source code on GitHub](https://github.com/DotLearnd/dotlearnd.github.io)
