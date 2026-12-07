---
title: "Building ArimaOps: a team of AI agents I can actually trust"
date: 2026-11-10 20:00:00 +0530
description: "Why I built ArimaOps, a self-hosted team of AI coding agents, and how it keeps them sandboxed, cross-checked and unable to merge without me."
tags: [Build log, AI agents, Security, Rust]
series: Build log
video: https://arimaops.tech/assets/video/tour.mp4
video_alt: "ArimaOps 90-second tour: first run, sign-in and the agent team at work"
image: /assets/img/arima.webp
---

By November I had Claude Code in one terminal, Codex in another and Gemini CLI in a third. Each was good on its own. Together they were a mess I had to supervise by hand. ArimaOps started as the tool that would supervise them for me.

## Why I built it

Four reasons, in the order they annoyed me:

1. **Juggling CLIs by hand.** Every agent had its own terminal, its own context and no idea the others existed.
2. **I couldn't trust them alone.** An agent that can push to `main` or send an email on its own is one bad prompt away from a bad day.
3. **I was already paying.** I have subscriptions. I didn't want a tool that charged me again per call, so ArimaOps runs the CLIs I already sign in to, plus free models.
4. **Not just code.** The same idea, a lead who plans and workers who build, works for security testing, research and marketing too.

## How it works

You give the **lead** one sentence. It writes a spec you approve and splits it into small tasks: one task, one branch, one pull request. **Workers** pick up tasks, each in its own checkout of the repo. A **reviewer** checks every branch, and a **second model from a different maker** gives its own opinion, so one model's blind spots get a second look.

**Gates** decide when a task is really done: tests pass, CI is green, the reviewer signed off. Templates set the roles and gates for dev, security, research and marketing teams. You can change any of it per project.

You watch it all from a dashboard or your phone, with chat, a board and an inbox of everything waiting on you.

{% include diagrams/arimaops.html %}

## Why a second model, from another maker

This part comes from research, not taste. In 2023, Du and colleagues at MIT and Google Brain had several copies of a language model propose answers and [debate them over a few rounds](https://arxiv.org/abs/2305.14325). It made their reasoning better and cut down on made-up facts. So ArimaOps lets models argue before a task counts as done.

But who judges matters. In 2024, Panickssery, Bowman and Feng showed that [LLM evaluators recognise and favour their own writing](https://arxiv.org/abs/2404.13076), scoring it higher than equally good text from others. A model grading its own team's work is a biased grader. That's why the second opinion in ArimaOps comes from a model built by a different company.

## The hard part: keeping agents in their lane

Getting agents to write code was easy. Getting them to write code *safely*, on my own machine, was most of the work.

**Every agent gets its own box.** In Sandbox mode each agent runs in a Docker Sandbox, a small VM with its own copy of the repo. It can't see the rest of my machine. On cloud servers that can't run VMs, Container mode uses plain Docker instead: a non-root user, one network per team where containers can't talk to each other, and a firewall rule that forces all their traffic through HQ.

**The internet is allow-listed.** AI services, GitHub and package registries are open. Anything else becomes a request on my screen: **Allow once**, **Always for this project**, or **Deny**. Agents ask with a tool instead of trying to work around the block, and blocked requests they didn't ask about are listed too.

**The box is the boundary, so there are no prompts.** Because the container contains the damage, each CLI can run in its "don't ask" mode. That's what makes a team of agents fast. They aren't stopping every few seconds to ask permission.

**Secrets stay out of reach.** API keys sit in an AES-256-GCM vault whose master key comes from the OS keychain. The UI only ever shows "set ✓ ending 1a2b", and any stored secret is masked before terminal output leaves the server. Containers never get my GitHub login, only a fine-grained token for one repo.

**Some things only a human does.** HQ never merges a pull request and never sends a message. People sign in as owner, operator or viewer, and risky actions from a phone need an authenticator code.

None of this is visible when it works. That's the point.

## Numbers

HQ started as a Node server. I rewrote it in Rust (axum, tokio, SQLite) and measured both on the same machine, limited to 2 CPUs and 1 GB:

<div class="stat-row">
  <h3>Memory at idle · lower is better</h3>
  <div class="stat"><span class="lbl">Node</span><span class="track"><span class="fill cool" style="--w:100%"></span></span><span class="val">78–95 MiB</span></div>
  <div class="stat"><span class="lbl">Rust</span><span class="track"><span class="fill" style="--w:4%"></span></span><span class="val">3 MiB</span></div>
  <h3>Requests a second · higher is better</h3>
  <div class="stat"><span class="lbl">Node</span><span class="track"><span class="fill cool" style="--w:40%"></span></span><span class="val">15.2k</span></div>
  <div class="stat"><span class="lbl">Rust</span><span class="track"><span class="fill" style="--w:100%"></span></span><span class="val">37.8k</span></div>
  <h3>Slowest 1% of requests · lower is better</h3>
  <div class="stat"><span class="lbl">Node</span><span class="track"><span class="fill cool" style="--w:100%"></span></span><span class="val">37 ms</span></div>
  <div class="stat"><span class="lbl">Rust</span><span class="track"><span class="fill" style="--w:38%"></span></span><span class="val">14 ms</span></div>
</div>

The models still set the pace of real work, but the server is no longer what you wait on.

The best test was using it for real. A six-agent team built [RoleFit](https://sachinselvaraju.tech/rolefit/) from a spec: 6 merged pull requests and 202 tests, with me approving each step from my phone.

## What's still open

DNS lookups in Container mode aren't filtered yet, Antigravity doesn't run there, and in-app updates still need a signed manifest. They're on the list.

## Links

- Website: [arimaops.tech](https://arimaops.tech)
- Code: [github.com/sachindots/arimaops](https://github.com/sachindots/arimaops)
- Benchmarks and method: [docs/benchmarks.md](https://github.com/sachindots/arimaops/blob/main/docs/benchmarks.md)
- Du et al., [Improving Factuality and Reasoning in Language Models through Multiagent Debate](https://arxiv.org/abs/2305.14325) (2023)
- Panickssery et al., [LLM Evaluators Recognize and Favor Their Own Generations](https://arxiv.org/abs/2404.13076) (2024)
