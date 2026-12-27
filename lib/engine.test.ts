import { describe, expect, it } from "vitest";
import {
  buildVerdictSummary,
  checklistProgress,
  compareErrors,
  exampleForPattern,
  explain,
  extractEvidence,
  getQuestions,
  makeCaseNumber,
  PATTERNS,
  rankCauses,
  toggleStep,
} from "./engine";

describe("explain — pasted errors", () => {
  const cases: Array<[string, string]> = [
    ["ModuleNotFoundError: No module named 'pandas'", "py-module-not-found"],
    ["IndentationError: unexpected indent", "py-indentation"],
    ["NameError: name 'total' is not defined", "py-name-error"],
    ["TypeError: can only concatenate str (not \"int\") to str", "py-type-error"],
    ["KeyError: 'email'", "py-key-error"],
    ["AttributeError: 'NoneType' object has no attribute 'name'", "py-attribute-error"],
    ["SyntaxError: invalid syntax", "py-syntax-error"],
    ["ZeroDivisionError: division by zero", "py-zero-division"],
    ["FileNotFoundError: [Errno 2] No such file or directory: 'data.csv'", "py-file-not-found"],
    ["TypeError: Cannot read properties of undefined (reading 'map')", "js-undefined-property"],
    ["TypeError: items.map is not a function", "js-not-a-function"],
    ["ReferenceError: window is not defined", "js-reference-error"],
    ["SyntaxError: Unexpected token '<', \"<!DOCTYPE\" is not valid JSON", "js-syntax-unexpected"],
    ["Module not found: Can't resolve './components/Button'", "js-module-not-found"],
    ["Access to fetch blocked by CORS policy: No 'Access-Control-Allow-Origin' header", "cors"],
    ["Error: Hydration failed because the server rendered HTML did not match the client", "hydration"],
    ["npm ERR! code ERESOLVE — Could not resolve dependency", "npm-eresolve"],
    ["fatal: not a git repository (or any of the parent directories): .git", "git-not-repo"],
    ["CONFLICT (content): Merge conflict in app/page.tsx", "git-merge-conflict"],
    ["error: failed to push some refs — non-fast-forward", "git-rejected-push"],
    ["ERROR: relation \"users\" does not exist", "sql-relation"],
    ["duplicate key value violates unique constraint \"users_email_key\"", "sql-duplicate-key"],
    ["Request failed with status code 403 Forbidden", "http-401-403"],
    ["GET /api/users 404 Not Found", "http-404"],
    ["500 Internal Server Error", "http-500-502"],
    ["Error: listen EADDRINUSE: address already in use :::3000", "eaddrinuse"],
    ["Missing GEMINI_API_KEY environment variable is not set", "env-undefined"],
  ];
  for (const [text, id] of cases) {
    it("classifies: " + id, () => {
      const r = explain(text);
      expect(r.matched).toBe(true);
      expect(r.id).toBe(id);
      expect(r.causes.length).toBeGreaterThan(0);
      expect(r.fixSteps.length).toBeGreaterThan(0);
    });
  }
});

describe("explain — manually described errors", () => {
  it("registers a described undefined-property error", () => {
    const r = explain("my app says cannot read properties of undefined when I click login");
    expect(r.id).toBe("js-undefined-property");
  });
  it("registers a described port clash", () => {
    const r = explain("next dev says port 3000 is already in use");
    expect(r.id).toBe("eaddrinuse");
  });
  it("extracts file and line", () => {
    const r = explain("TypeError: Cannot read properties of null (reading 'id') at app/page.tsx:42");
    expect(r.file).toContain("page.tsx");
    expect(r.line).toBe(42);
  });
  it("unknown errors still get a structured plan", () => {
    const r = explain("the frobnicate widget exploded mysteriously");
    expect(r.matched).toBe(false);
    expect(r.fixSteps.length).toBeGreaterThan(3);
    expect(r.plain.length).toBeGreaterThan(0);
  });
  it("library covers at least 25 patterns", () => {
    expect(PATTERNS.length).toBeGreaterThanOrEqual(25);
  });
});

describe("evidence board", () => {
  it("highlights error class, fingerprint, file/line and quoted suspect without overlaps", () => {
    const text = "ModuleNotFoundError: No module named 'pandas' (File \"main.py\", line 3)";
    const spans = extractEvidence(text, explain(text));
    const kinds = spans.map((s) => s.kind);
    expect(kinds).toContain("error-class");
    expect(kinds).toContain("file-line");
    expect(spans.some((s) => s.text.includes("pandas"))).toBe(true);
    for (const span of spans) {
      expect(text.slice(span.start, span.end)).toBe(span.text);
      expect(span.why.length).toBeGreaterThan(10);
    }
    const sorted = [...spans].sort((a, b) => a.start - b.start);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].start).toBeGreaterThanOrEqual(sorted[i - 1].end);
    }
  });
  it("described errors still produce evidence or an empty board, never a crash", () => {
    const text = "my app says cannot read properties of undefined when I click login";
    const spans = extractEvidence(text, explain(text));
    expect(spans.length).toBeGreaterThan(0);
    expect(extractEvidence("something broke", explain("something broke"))).toEqual([]);
  });
});

describe("interrogation reranking", () => {
  it("pip list = yes eliminates 'not installed' and promotes wrong-environment", () => {
    const result = explain("ModuleNotFoundError: No module named 'pandas'");
    const before = rankCauses(result, {});
    expect(before[0].title).toContain("not installed");
    const questions = getQuestions(result);
    expect(questions.length).toBeGreaterThanOrEqual(2);
    const after = rankCauses(result, { [questions[0].id]: "yes" });
    expect(after[0].title).toContain("Wrong virtual environment");
    const notInstalled = after.find((c) => c.title.includes("not installed"));
    expect(notInstalled?.status).toBe("eliminated");
    expect(after.reduce((sum, c) => sum + c.weight, 0)).toBeGreaterThanOrEqual(98);
  });
  it("pip list = no strengthens 'not installed'", () => {
    const result = explain("ModuleNotFoundError: No module named 'pandas'");
    const q = getQuestions(result)[0];
    const after = rankCauses(result, { [q.id]: "no" });
    expect(after[0].title).toContain("not installed");
    expect(after[0].weight).toBeGreaterThan(55);
  });
  it("unknown errors get triage questions that rerank", () => {
    const result = explain("the frobnicate widget exploded mysteriously");
    const questions = getQuestions(result);
    expect(questions.length).toBe(3);
    const after = rankCauses(result, { [questions[1].id]: "yes" });
    expect(after[0].title).toContain("Environment");
  });
  it("every pattern yields at least one interrogation question", () => {
    for (const pattern of PATTERNS) {
      const result = explain(exampleForPattern(pattern.id));
      expect(getQuestions(result).length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("fix checklist", () => {
  it("toggles steps and reports progress", () => {
    let done: number[] = [];
    done = toggleStep(done, 0);
    done = toggleStep(done, 2);
    expect(checklistProgress(4, done)).toEqual({ done: 2, total: 4, pct: 50, complete: false });
    done = toggleStep(done, 0);
    expect(done).toEqual([2]);
    expect(checklistProgress(2, [0, 1]).complete).toBe(true);
    expect(checklistProgress(0, []).pct).toBe(100);
  });
});

describe("case file + verdict", () => {
  it("case numbers are deterministic and distinct per error", () => {
    expect(makeCaseNumber("KeyError: 'email'")).toBe(makeCaseNumber("KeyError: 'email'"));
    expect(makeCaseNumber("KeyError: 'email'")).toMatch(/^CASE-[0-9A-Z]{4}$/);
    expect(makeCaseNumber("KeyError: 'email'")).not.toBe(makeCaseNumber("KeyError: 'name'"));
  });
  it("verdict summary carries case, suspect, fix and status", () => {
    const result = explain("ModuleNotFoundError: No module named 'pandas'");
    const summary = buildVerdictSummary({
      caseNumber: makeCaseNumber("x"),
      explanation: result,
      ranked: rankCauses(result, {}),
      answeredCount: 2,
      solved: true,
    });
    expect(summary).toContain("SOLVED");
    expect(summary).toContain("Leading cause");
    expect(summary).toContain("pip");
  });
});

describe("compare mode", () => {
  it("same pattern = same root cause", () => {
    const c = compareErrors("KeyError: 'email'", "KeyError: 'name'");
    expect(c.samePattern).toBe(true);
    expect(c.verdict).toContain("Same root cause");
  });
  it("same family = related, different family = separate", () => {
    expect(compareErrors("KeyError: 'email'", "NameError: name 'x' is not defined").sameCategory).toBe(true);
    const separate = compareErrors("KeyError: 'email'", "fatal: not a git repository");
    expect(separate.samePattern).toBe(false);
    expect(separate.sameCategory).toBe(false);
  });
});

describe("library examples", () => {
  it("every pattern example classifies back to its own pattern", () => {
    for (const pattern of PATTERNS) {
      const example = exampleForPattern(pattern.id);
      expect(example.length, pattern.id).toBeGreaterThan(0);
      expect(explain(example).id, pattern.id).toBe(pattern.id);
    }
  });
});
