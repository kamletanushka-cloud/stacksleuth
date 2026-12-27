# 🔍 StackSleuth

![CI](https://github.com/kamletanushka-cloud/stacksleuth/actions/workflows/ci.yml/badge.svg)

### Errors, explained. What broke. Why. Fix it.

**Live demo:** https://stacksleuth-five.vercel.app

StackSleuth is an interactive error **investigation**, not a paste-and-answer
box. Paste a traceback, a console error, an npm failure — or describe the
problem in your own words — and a case file opens: the evidence in your trace
is highlighted and clickable, suspects (likely causes) are ranked with
suspicion bars, a short interrogation narrows them live (eliminated causes
get struck through), and an interactive fix checklist walks you to a verdict
you can copy, file and stamp SOLVED. It is a pattern engine, not a black
box: no API key, nothing uploaded, works in the browser.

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

32 documented error patterns across:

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
unknown errors still return a structured debugging plan with triage
questions — never a blank page.

## 🕵️ The investigation

- **Evidence board** — your trace re-rendered with the error class, pattern
  fingerprint, file/line and named suspects highlighted; click any highlight
  to learn why it matters
- **Interrogation** — 1–3 branching yes/no questions specific to the error
  (e.g. "Does `pip list` show the package?"); answers re-rank suspects live,
  eliminated causes are struck through, answers can be retracted or skipped
- **Investigation timeline** — Reading trace → Classifying → Ranking causes
  → Interrogating → Verdict, with a deterministic case number (CASE-XXXX)
- **Fix checklist** — interactive steps with progress, copy per step, copyable
  fix code, and a "Fixed it" completion that stamps the case SOLVED
- **Verdict card** — prime suspect + confidence, copyable as a text summary
- **Second opinion** — paste a second error and get a same-root-cause /
  related / separate-cases verdict

## 🗂️ Pages

- **Explainer** — the full investigation: evidence board, interrogation,
  fix checklist, verdict, compare mode, Plain English / Senior toggle
- **Library** — searchable index of every pattern, grouped by category; each
  card opens a worked example investigation
- **Saved** — persistent case archive with open/solved filter, reopen,
  re-investigate, delete, clear and JSON export
- **How it works** — the five-stage methodology and honest limitations

## 🧪 Tested

The engine (`lib/engine.ts`) is covered by 44 Vitest unit tests
(`lib/engine.test.ts`) — every error class, manually-typed descriptions,
file/line extraction, evidence spans, interrogation reranking (including
cause elimination), checklist logic, case numbers, verdict summaries,
compare mode, library examples classifying back to their own pattern, and
the unknown-error fallback. GitHub Actions CI runs tests and a production
build on every push.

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
