# Nihongo N5

Minimal, dependency-free Duolingo-style trainer. Each unit = one topic: learn cards, multiple choice (both directions), kana typing, sentence building. Progress and XP are saved in localStorage.

## Add a unit
Append an object to `UNITS` in `data.js` (`words` with `r` kana, optional `k` kanji, `en`; `sentences` with `en` and token array `t`).

## Planned units
Numbers/time, shopping, directions, routine, family, home, hobbies, weather, health, travel.

## Deploy
Import this repo at vercel.com/new (Framework: Other, no build command).
