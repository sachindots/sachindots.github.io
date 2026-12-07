---
title: "I tested Amazon's Chronos-3 forecasting AI on real electricity data"
date: 2026-12-09 19:30:00 +0530
description: "Chronos-3 can take a plain-English note with its forecast. On Great Britain's power use over Easter 2025, the note made it slightly worse."
tags: [Forecasting, Open-source AI]
series: Build with Dot
instagram:          # add the reel link once it is live: https://www.instagram.com/reel/CODE/
image: /assets/img/posts/amazon-chronos-3-forecast-test.webp
---

Amazon released Chronos-3 on December 4. It predicts numbers over time, like sales or electricity use, and the new part is that you can hand it a note in plain English, such as "Monday is a holiday". I ran it on my laptop to see if the note actually helps. On my test, it didn't.

## What Chronos-3 is

A **time series** is just a list of numbers in date order: daily sales, hourly traffic, a city's power use. Chronos-3 is a **foundation model** for them, which means it was trained on lots of different series and can forecast a new one without any training on your data. It comes in five sizes, from Tiny to Large, and the weights are free under Apache 2.0.

The note doesn't go in as raw text. A helper language model first rewrites it into short fixed-format sentences that mark *when* something happens ("a drop, 7 days into the forecast"). Those sentences are turned into numbers by a small text model and fed in next to the series.

## My test

I used Great Britain's daily electricity demand from NESO, the grid operator. The model saw everything from January 2023 to 13 April 2025, then forecast the next 14 days, which include Good Friday and Easter Monday. April 2025 is after the model's training cutoff, so it had never seen these days.

I ran it twice:

1. Numbers only.
2. Numbers plus a note: both days are bank holidays, and last Easter, demand dropped about 3.8 GW on Easter Monday.

![Chronos-3 forecast of GB electricity demand over Easter 2025, with and without the note](/assets/img/posts/chronos-3-easter-chart.webp)

## Result

I scored both with **MAE** (mean absolute error): on an average day, how far off the forecast was. **GW** is gigawatts, a unit of power.

| Run | Average daily error |
| --- | --- |
| Numbers only | 1.00 GW |
| With the note | 1.04 GW |

The note made it slightly worse. It pushed Easter Monday down by 3.5 GW, but this year's real dip was smaller than last year's, so that one day went from 1.41 to 2.11 GW off.

Amazon's own Easter Monday example cut the error by 53%, so the feature does work. The lesson from my run: a note only helps if it is right. If you tell the model to expect last year's pattern, it will.

One honest detail: the library's note-rewriting step calls a model on AWS, and I don't have an AWS account. That step was written by hand, following the library's own prompt, and checked by the library's own parser. Nothing was tuned after seeing the results.

## Run it yourself

```bash
git clone https://github.com/sachindots/build-with-dot
cd build-with-dot/02-chronos3-easter
uv venv .venv --python 3.12
VIRTUAL_ENV=.venv uv pip install "chronos-forecasting>=3.0" pandas matplotlib jupyter
.venv/bin/python forecast.py
```

The first run downloads about 2 GB of models. A GPU helps, but the CPU works. Each forecast took a couple of seconds on an RTX 3060 laptop GPU.

## Links

- Code and results: [build-with-dot/02-chronos3-easter](https://github.com/sachindots/build-with-dot/tree/main/02-chronos3-easter)
- Amazon's announcement: [Introducing Chronos-3](https://www.amazon.science/blog/introducing-chronos-3-steering-forecasts-with-natural-language)
- Model: [amazon/chronos-3-base](https://huggingface.co/amazon/chronos-3-base) · [chronos-forecasting on GitHub](https://github.com/amazon-science/chronos-forecasting)
- Data: [NESO Historic Demand Data](https://www.neso.energy/data-portal/historic-demand-data) (NESO Open Data Licence)
