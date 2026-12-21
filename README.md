# Regex Lab

**Write, test and understand regular expressions.**

Regex Lab is a live regular expression playground. Matches highlight as you type, capture groups are broken down for every match, and each pattern is explained token by token in plain English.

**Live:** [mahdijafari.online/projects/regex-lab](https://mahdijafari.online/projects/regex-lab/)

![Screenshot](docs/screenshot.webp)

## Features

- Pattern editor with JavaScript flag toggles and clear error messages
- Live match highlighting in the test string, with capture group details
- Matches table, replace preview (`$1`, `$<name>`, `$&`) and copy buttons
- Token-by-token explanation of the pattern, colour-matched to the input
- Generated code snippets for JavaScript, Python and Go
- Library of common patterns (email, URL, UUID, JWT, ISO date…) and a cheat sheet
- Pattern history with pinning, shareable links and keyboard shortcuts

## Why I built it

Regex is easy to write and hard to read back. I wanted a playground that explains a pattern while you write it, and that cannot be frozen by a bad expression.

## Key decisions

- **Evaluation in a Web Worker.** Patterns run off the main thread, so a slow or catastrophic expression never freezes the page.
- **Safe limits.** Results are capped at 5,000 matches and zero-length matches are stepped over safely; both are covered by unit tests in [`src/test`](src/test).
- **Own tokenizer.** The plain-English explanation comes from a small tokenizer in [`src/lib/regex.ts`](src/lib/regex.ts), so every token in the explanation maps back to the exact characters in the pattern.

## Tech

React 19 · TypeScript · Vite · Tailwind CSS · Web Workers · Vitest

## Getting started

```sh
npm install
npm run dev
npm test
npm run build
```

Set `BASE_PATH` to build for a sub-folder, e.g. `BASE_PATH=/projects/regex-lab/ npm run build`.

---

Built by [Mahdi Jafari](https://mahdijafari.online).
