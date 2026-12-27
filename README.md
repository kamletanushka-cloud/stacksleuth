# 🔍 StackSleuth

![CI](https://github.com/kamletanushka-cloud/stacksleuth/actions/workflows/ci.yml/badge.svg)

### Errors, explained. What broke. Why. Fix it.

**Live demo:** https://stacksleuth-five.vercel.app

StackSleuth is an explainable error explainer. Paste a traceback, a console
error, an npm failure — or describe the problem in your own words — and get a
structured diagnosis: what broke in plain English (or senior shorthand),
likely causes ranked with evidence, exact fix steps with copyable code, and
how to prevent it next time. It is a pattern engine, not a black box: no API
key, nothing uploaded, works in the browser.

## 📸 Screenshots

### Explainer
![StackSleuth explainer](screenshots/s1-explainer.png)

### Error library
![Error library](screenshots/s2-library.png)

### Saved errors
![Saved errors](screenshots/s3-saved.png)

### How it works
![How it works](screenshots/s4-how-it-works.png)

## ✨ What it covers

30 documented error patterns across:

- **Python** — ModuleNotFound, Indentation, Name, Type, Key, Attribute,
  Syntax, ZeroDivision, FileNotFound
- **JavaScript** — cannot read properties of undefined/null, is not a
  function, ReferenceError, unexpected token, module not found, JSON parse
- **React / Next.js** — hydration mismatch, invalid hook call, env vars
- **npm / tooling** — ERESOLVE peer conflicts, EACCES/ENOENT, EADDRINUSE
- **Git** — not a repository, merge conflicts, rejected pushes, detached HEAD
- **SQL** — relation does not exist, duplicate key, syntax errors
- **HTTP / web** — CORS, 401/403, 404, 500/502

Manually described errors register too ("my app says cannot read properties
of undefined when I click login"), file/line are extracted when present, and
unknown errors still return a structured debugging plan — never a blank page.

## 🗂️ Pages

- **Explainer** — paste or describe; diagnosis updates as you type, with a
  Plain English / Senior toggle
- **Library** — searchable index of every pattern, grouped by category
- **Saved** — persistent saved explanations with count, delete, clear and
  JSON export
- **How it works** — methodology and honest limitations

## 🧪 Tested

The engine (`lib/engine.ts`) is covered by Vitest unit tests
(`lib/engine.test.ts`) — every error class, manually-typed descriptions,
file/line extraction, and the unknown-error fallback. GitHub Actions CI runs
tests and a production build on every push.

```bash
npm test
```

## 🛠️ Tech Stack

Next.js · TypeScript · Tailwind CSS · Vitest · GitHub Actions

Design: Swiss editorial / blueprint — off-white paper, cobalt, black grid,
oversized grotesque type, mono annotations.

## 🚀 Run Locally

```bash
git clone https://github.com/kamletanushka-cloud/stacksleuth.git
cd stacksleuth
npm install --legacy-peer-deps
npm run dev
```

Open http://localhost:3000 — no API keys, no environment variables.

## 🌱 Future Improvements

- Screenshot OCR for error dialogs
- VS Code extension using the same engine
- Community-contributed patterns with tests required per pattern
- Hindi explanations toggle

---

Built by **Tanushka Kamle** — MCA student, aspiring AI engineer,
content creator & video editor.
