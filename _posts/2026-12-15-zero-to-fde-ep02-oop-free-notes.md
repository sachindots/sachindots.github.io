---
title: "Zero to FDE Ep 2 free notes: OOP in Python, explained simply"
date: 2026-12-15 22:30:00 +0530
description: "Free 8-page OOP notes: classes, objects, the four pillars, composition, special methods and 5 interview answers, with Python code."
tags: [Careers, Software engineering]
series: Zero to FDE
image: /assets/img/posts/zero-to-fde-ep02-oop-free-notes.webp
---

Most people learn OOP as four long words to memorise before an interview. Episode 2 of Zero to FDE does it the other way round: one everyday example for each idea, then a few lines of Python, then the one line worth remembering.

**[Download the free notes (PDF, 8 pages)](/assets/notes/zero-to-fde-ep02-oop-free-notes.pdf)**

## The four pillars in one line each

- Encapsulation is an ATM: keep the data locked, and only change it through safe doors.
- Abstraction is a Pay button: simple on the outside, details on the inside.
- Inheritance is a family recipe: keep everything, and add only what's new.
- Polymorphism is a play button: the same instruction, and each thing answers in its own way.

## The rule every example protects

The code in the episode comes back to one rule: your balance can never go below zero by mistake. This is the method that guards it.

```python
def withdraw(self, amount):
    if amount <= 0:
        raise ValueError("Amount must be positive")
    if amount > self._balance:
        raise ValueError("Not enough balance")
    self._balance -= amount
```

## What's in the notes

- Classes, objects, `__init__`, `self`, and class vs instance attributes
- The four pillars, abstract classes, `super()` and duck typing
- Composition vs inheritance, special methods, `@classmethod` vs `@staticmethod`, and why Python has no method overloading
- 3 mistakes beginners make
- 5 interview questions with short answers you can say out loud

In the episode, an AI coding agent writes the first classes for Paisa AI, the project this series builds in public, and the tests check them. The YouTube link will be added here once the video goes live.

## Links

- Paisa AI code: [github.com/sachindots/paisa-ai](https://github.com/sachindots/paisa-ai)
- The classes from this episode: [pull request 5](https://github.com/sachindots/paisa-ai/pull/5)
- Episode 1 notes: [how software is really built](/blog/zero-to-fde-ep01-free-notes/)
