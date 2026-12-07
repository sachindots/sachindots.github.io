---
title: "Molmo 3: a free AI that guesses distance from one photo"
date: 2026-12-11 19:30:00 +0530
description: "Ai2's Molmo 3 points at objects in a photo and estimates how far away they are. I ran the 4B model on a 6 GB laptop GPU."
tags: [Computer vision, Open-source AI]
series: AI Drop
instagram:          # add the reel link once it is live: https://www.instagram.com/reel/CODE/
image: /assets/img/posts/molmo-3-distance-from-one-photo.webp
---

Ai2 released Molmo 3 on December 3. It looks at a single photo and can tell roughly how far away things are, and point to, outline or box any object you name. I ran the small version on my laptop with a photo of two copper kettles.

## What it is

Molmo 3 is a **vision-language model**: you give it an image and a question in plain words, and it answers in words plus coordinates on the image. This version adds a sense of 3D. From one ordinary photo it estimates **depth** (distance from the camera) and which way surfaces face, which is what a robot arm needs to know before it grabs something.

It comes in 4B and 8B sizes (billions of parameters, a rough measure of model size). It is fully open: the weights, the training data and the code. The 4B model is Apache 2.0.

## What I asked it

I asked: "Point to each kettle and tell me how far each is from the camera."

![Molmo 3 points to two kettles and estimates 0.41 m for the front one and 0.68 m for the back one](/assets/img/posts/molmo-3-kettles.webp)

It put a point on each kettle and said the front one is 0.41 m away and the back one 0.68 m. The order is right. These are the model's estimates; I have no measured distances for this photo, so I can't tell you how close they are.

Then: "Point to the kettle handles and tell me how far each is from the camera."

![Molmo 3 points to both kettle handles: 0.54 m and 0.69 m](/assets/img/posts/molmo-3-handles.webp)

Front handle 0.54 m, back handle 0.69 m. The front handle's arch sits behind the kettle body, so it being further than the body (0.41 m) makes sense. The pink dots and labels are drawn by my script from the model's answer.

## Running it on a 6 GB GPU

The download is 19.5 GB. A 6 GB laptop GPU can't hold the whole model, so I split it between the GPU and normal RAM. It loads in about 23 seconds, and each answer takes 20 to 80 seconds. On a 12 GB or bigger GPU it fits and runs much faster.

What didn't work: squeezing it to 4-bit to fit in 6 GB. It returned garbage or empty answers. The failed script and its output are in the repo too. Use transformers 5.5.3, the version Ai2 tested; a newer one crashed.

```bash
git clone https://github.com/sachindots/build-with-dot
cd build-with-dot/03-molmo3-kettles
uv venv .venv --python 3.12
VIRTUAL_ENV=.venv uv pip install torch torchvision "transformers==5.5.3" accelerate numpy pillow
mkdir -p outputs && .venv/bin/python run_molmo.py outputs
```

No GPU? Ai2 has a free playground in the browser. It needs no account, but you accept their terms first.

## Links

- Code and outputs: [build-with-dot/03-molmo3-kettles](https://github.com/sachindots/build-with-dot/tree/main/03-molmo3-kettles)
- Ai2's announcement: [Molmo 3](https://allenai.org/blog/molmo3)
- Model: [allenai/Molmo3-4B](https://huggingface.co/allenai/Molmo3-4B)
- Playground: [playground.allenai.org](https://playground.allenai.org/?model=molmo3-8b)
- Photo: "Copper tea kettles" by Athena Lam, CC0, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Copper_tea_kettles_(Unsplash).jpg)
