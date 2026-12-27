import { describe, expect, it } from "vitest";
import { explain, PATTERNS } from "./engine";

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
