# Regex Lab

**Write, test and understand regular expressions.**

Regex Lab is a live regular expression playground. Matches highlight as you type, capture groups are broken down for every match, and each pattern is explained token by token in plain English.

**Live:** [mahdijafari.online/projects/regex-lab](https://mahdijafari.online/projects/regex-lab/)

## Features

- Pattern editor with JavaScript flag toggles and clear error messages
- Live match highlighting in the test string, with capture group details
- Matches table, replace preview (`$1`, `$<name>`, `$&`) and copy buttons
- Token-by-token explanation of the pattern, colour-matched to the input
- Generated code snippets for JavaScript, Python and Go
- Library of common patterns (email, URL, UUID, JWT, ISO date…) and a cheat sheet
- Pattern history with pinning, shareable links and keyboard shortcuts

## How it works

Patterns are evaluated in a Web Worker, so a slow or catastrophic expression never freezes the page. Results are capped at 5,000 matches and zero-length matches are handled safely. Tokenizing and evaluation logic lives in [`src/lib/regex.ts`](src/lib/regex.ts) and is covered by unit tests.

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
