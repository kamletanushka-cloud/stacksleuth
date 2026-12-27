export type Cause = { title: string; evidence: string; likelihood: "High" | "Medium" | "Low" };

export type Explanation = {
  matched: boolean;
  id: string;
  title: string;
  category: string;
  language: string;
  file: string | null;
  line: number | null;
  plain: string;
  senior: string;
  causes: Cause[];
  fixSteps: string[];
  fixCode: string | null;
  prevention: string;
};

export type Pattern = {
  id: string;
  title: string;
  category: string;
  language: string;
  test: RegExp;
  plain: string;
  senior: string;
  causes: string[];
  fixSteps: string[];
  fixCode: string | null;
  prevention: string;
};

export const PATTERNS: Pattern[] = [
  {
    id: "py-module-not-found", title: "Python: ModuleNotFoundError", category: "Python", language: "Python",
    test: /ModuleNotFoundError|No module named/i,
    plain: "Python was told to import a library it cannot find. The code is fine — the package simply is not installed in the environment running it, or the name is misspelled.",
    senior: "Import resolution failed at runtime: the module is absent from sys.path for the active interpreter, usually a venv/interpreter mismatch rather than a code defect.",
    causes: ["Package not installed in this environment", "Wrong virtual environment / interpreter selected", "Import name differs from install name (e.g. PIL vs Pillow)", "Typo in the module name"],
    fixSteps: ["Activate the project's virtual environment", "Install the package with the same Python that runs the code", "Verify with a one-line import test"],
    fixCode: "python -m pip install <package-name>\npython -c \"import <module>; print('ok')\"",
    prevention: "Keep a requirements.txt and install from it; always use python -m pip so packages land in the interpreter you actually run.",
  },
  {
    id: "py-indentation", title: "Python: IndentationError", category: "Python", language: "Python",
    test: /IndentationError|unexpected indent|unindent does not match/i,
    plain: "Python uses indentation to define blocks, and one line is indented inconsistently — often tabs mixed with spaces after copy-paste.",
    senior: "The tokenizer hit an indent level that matches no enclosing block; classic tab/space mixing or a stray indent after a non-block line.",
    causes: ["Tabs and spaces mixed in the same file", "Line indented after a statement that opens no block", "Copy-paste shifted a block by one level"],
    fixSteps: ["Show whitespace in your editor", "Convert all indentation to 4 spaces", "Re-indent the block under its if/for/def line"],
    fixCode: "# VS Code: Cmd+Shift+P -> \"Convert Indentation to Spaces\"\nif condition:\n    do_something()  # exactly 4 spaces",
    prevention: "Set your editor to insert 4 spaces for Tab in Python files and enable format-on-save.",
  },
  {
    id: "py-name-error", title: "Python: NameError", category: "Python", language: "Python",
    test: /NameError|name '[^']+' is not defined/i,
    plain: "The code uses a variable or function name that does not exist at that point — misspelled, never assigned, or defined later / in another scope.",
    senior: "Name lookup failed in local/enclosing/global/builtin scopes; typically a typo, use-before-assignment, or a name defined inside a function used outside it.",
    causes: ["Typo in the variable name", "Variable assigned inside an if/try that did not run", "Function used before it is defined or imported"],
    fixSteps: ["Compare the spelling with where it is defined", "Check the assignment actually runs before this line", "Move shared values out of inner scopes"],
    fixCode: "total = 0\nfor item in items:\n    total += item.price\nprint(total)",
    prevention: "Use an editor with linting (Pylance/ruff) — it underlines undefined names before you run.",
  },
  {
    id: "py-type-error", title: "Python: TypeError", category: "Python", language: "Python",
    test: /TypeError: (unsupported operand|can only concatenate|'[^']+' object is not (callable|subscriptable|iterable)|takes \d+ positional)/i,
    plain: "An operation was applied to the wrong kind of value — like adding a number to text, or calling something that is not a function.",
    senior: "Type mismatch at runtime: operand types are incompatible, or an object is used with a protocol it does not implement (callable/subscriptable/iterable).",
    causes: ["String + number without conversion", "Variable shadowed a function name (e.g. list = [...])", "Function called with wrong number of arguments", "None where a list/dict was expected"],
    fixSteps: ["Print type() of the values involved", "Convert explicitly with int()/str()/float()", "Rename variables that shadow builtins"],
    fixCode: "age = int(input(\"Age: \"))\nprint(\"Next year: \" + str(age + 1))",
    prevention: "Convert input at the boundary; add type hints so editors catch mismatches early.",
  },
  {
    id: "py-key-error", title: "Python: KeyError", category: "Python", language: "Python",
    test: /KeyError/i,
    plain: "The code asked a dictionary for a key that is not in it. The data does not have the shape the code expected.",
    senior: "dict.__getitem__ raised for a missing key; the payload schema differs from assumptions (renamed field, error response, empty result).",
    causes: ["Key name misspelled or case differs", "API returned an error body instead of data", "Optional field absent for this record"],
    fixSteps: ["Print the dictionary's keys before accessing", "Use .get() with a default for optional fields", "Check the API response status first"],
    fixCode: "print(data.keys())\nname = data.get(\"name\", \"Unknown\")",
    prevention: "Validate external data at the edge; prefer .get() for anything optional.",
  },
  {
    id: "py-attribute-error", title: "Python: AttributeError", category: "Python", language: "Python",
    test: /AttributeError|'NoneType' object has no attribute/i,
    plain: "The code asked an object for a method or property it does not have — very often the object is None because an earlier step returned nothing.",
    senior: "Attribute lookup failed on the instance/class; 'NoneType' variant means a function returned None implicitly and the caller chained off it.",
    causes: ["Earlier function returned None (missing return)", "Method name misspelled", "Wrong object type (list instead of dict, etc.)"],
    fixSteps: ["Print the object and its type before the failing line", "Trace back to where it was created", "Add an explicit return in the producing function"],
    fixCode: "result = find_user(id)\nif result is None:\n    raise ValueError(\"User not found\")\nprint(result.name)",
    prevention: "Fail fast on None at boundaries instead of letting it travel.",
  },
  {
    id: "py-syntax-error", title: "Python: SyntaxError", category: "Python", language: "Python",
    test: /SyntaxError/i,
    plain: "Python could not even parse the file — a bracket, quote or colon is missing or misplaced. The reported line is where it gave up, which may be after the real mistake.",
    senior: "Parse failure; the caret position is the first token the grammar could not accept, frequently one line below an unclosed bracket or string.",
    causes: ["Missing closing bracket or quote on a previous line", "Missing colon after if/for/def", "Using = instead of == in a condition"],
    fixSteps: ["Look at the line above the reported one", "Check brackets/quotes balance in the block", "Comment out halves to bisect if needed"],
    fixCode: "if score >= 50:   # colon required\n    print(\"pass\")",
    prevention: "Editor bracket-matching + format-on-save catches most of these instantly.",
  },
  {
    id: "py-zero-division", title: "Python: ZeroDivisionError", category: "Python", language: "Python",
    test: /ZeroDivisionError|division by zero/i,
    plain: "Something was divided by zero — usually an average/count computed over an empty list.",
    senior: "Denominator evaluated to 0; typically len(collection) on an empty collection or a counter that never incremented.",
    causes: ["Empty list/dataset", "Counter never incremented due to a filter", "User input of 0 not validated"],
    fixSteps: ["Guard the denominator before dividing", "Decide the empty-case result explicitly"],
    fixCode: "average = total / count if count else 0",
    prevention: "Treat empty input as a normal case, not an exception.",
  },
  {
    id: "py-file-not-found", title: "Python: FileNotFoundError", category: "Python", language: "Python",
    test: /FileNotFoundError|No such file or directory/i,
    plain: "The path in the code does not exist from where the program is running. Relative paths are resolved from the current working directory, not the script's folder.",
    senior: "open() failed with ENOENT; cwd differs from the script location, or the filename/case does not match the filesystem.",
    causes: ["Running from a different folder than expected", "Filename typo or case mismatch", "File not yet created/downloaded"],
    fixSteps: ["Print os.getcwd() and compare with the path", "Build paths relative to the script file", "Check exact filename spelling"],
    fixCode: "from pathlib import Path\npath = Path(__file__).parent / \"data.csv\"\ntext = path.read_text()",
    prevention: "Anchor paths to __file__ or config, never to wherever the terminal happens to be.",
  },
  {
    id: "js-undefined-property", title: "JavaScript: Cannot read properties of undefined/null", category: "JavaScript", language: "JavaScript",
    test: /Cannot read properties of (undefined|null)|cannot read property/i,
    plain: "The code tried to read a property (like .name or .map) on a value that is undefined or null — the data had not arrived yet, or the lookup found nothing.",
    senior: "Property access on nullish base; in React this is usually async state rendered before fetch resolves, or an optional field assumed present.",
    causes: ["API data not loaded yet on first render", "Array .find() returned undefined", "Nested field missing in some records", "Prop not passed by the parent"],
    fixSteps: ["Log the value right before the failing line", "Use optional chaining with a fallback", "Render a loading state until data exists"],
    fixCode: "const name = user?.profile?.name ?? \"Guest\";\nif (!data) return <p>Loading…</p>;",
    prevention: "Type your API responses (TypeScript) and treat loading/empty as first-class states.",
  },
  {
    id: "js-not-a-function", title: "JavaScript: X is not a function", category: "JavaScript", language: "JavaScript",
    test: /is not a function/i,
    plain: "The code called something as a function, but that value is not one — often a wrong import, or a variable overwritten with data.",
    senior: "Call expression on a non-callable binding; commonly default vs named import mismatch, or a method that exists on a different type (e.g. .map on an object).",
    causes: ["Default import where a named export exists (or reverse)", ".map/.filter called on an object, not an array", "Variable reassigned to a non-function"],
    fixSteps: ["Check the export style in the source file", "Log typeof the value before calling", "Convert objects with Object.values() before mapping"],
    fixCode: "import { helper } from \"./utils\"; // named\nimport helper from \"./utils\";   // default — match the export",
    prevention: "Let TypeScript check imports; avoid reassigning function names.",
  },
  {
    id: "js-reference-error", title: "JavaScript: ReferenceError", category: "JavaScript", language: "JavaScript",
    test: /ReferenceError|\b[A-Za-z_$][\w$]* is not defined/i,
    plain: "A variable name is used where it does not exist — typo, missing import, or browser-only code (window/document) running on the server.",
    senior: "Unresolvable reference; in Next.js, 'window is not defined' indicates client-only APIs executing during SSR.",
    causes: ["Typo or missing import", "window/document/localStorage used during server rendering", "Variable declared inside a block, used outside"],
    fixSteps: ["Check spelling and imports", "Move browser-only code into useEffect", "Widen the variable's scope"],
    fixCode: "useEffect(() => {\n  console.log(window.innerWidth);\n}, []);",
    prevention: "Remember Next.js renders on the server first; guard browser APIs.",
  },
  {
    id: "js-syntax-unexpected", title: "JavaScript: SyntaxError — Unexpected token", category: "JavaScript", language: "JavaScript",
    test: /SyntaxError: Unexpected token|Unexpected token '<'/i,
    plain: "The parser met a character it did not expect. 'Unexpected token <' usually means an HTML error page was parsed as JSON/JavaScript.",
    senior: "Parse failure at an unexpected token; '<' variant indicates a non-JSON response (404 HTML) fed to JSON.parse or a script tag.",
    causes: ["API URL wrong, returning an HTML 404 page", "Missing comma/bracket in an object or array", "JSON with trailing commas or single quotes"],
    fixSteps: ["Open the API URL directly and see what it returns", "Check response.ok before .json()", "Validate the JSON structure"],
    fixCode: "const res = await fetch(url);\nif (!res.ok) throw new Error(\"HTTP \" + res.status);\nconst data = await res.json();",
    prevention: "Always check HTTP status before parsing bodies.",
  },
  {
    id: "js-module-not-found", title: "Module not found (JS/TS)", category: "JavaScript", language: "JavaScript",
    test: /Module not found|Cannot find module|Failed to resolve import/i,
    plain: "The bundler cannot find the file or package being imported — wrong path, wrong case, or the package is not installed.",
    senior: "Resolution failure in the bundler: relative path, alias config, case-sensitive filesystem, or missing dependency in node_modules.",
    causes: ["Relative path depth wrong (../ count)", "Filename case differs (Button.tsx vs button.tsx)", "Package not installed", "Path alias @/ not configured"],
    fixSteps: ["Verify the exact path and case on disk", "Install the package if it is external", "Restart the dev server after config changes"],
    fixCode: "npm install <package>\n// then check: import X from \"./components/X\"",
    prevention: "Use editor auto-import so paths are generated, not typed.",
  },
  {
    id: "cors", title: "CORS blocked request", category: "Web / HTTP", language: "Web",
    test: /CORS|Access-Control-Allow-Origin|blocked by CORS policy/i,
    plain: "The browser blocked your page from reading a response from another origin because that server did not grant permission. It is a server configuration issue, not a frontend bug.",
    senior: "Cross-origin response lacked a matching Access-Control-Allow-Origin header for this origin/method/headers; preflight may also be failing.",
    causes: ["API does not allow your frontend's origin", "Credentials mode mismatch", "Custom headers trigger a failing preflight"],
    fixSteps: ["Enable CORS on the API for your origin", "Or proxy through your own backend/Next.js route", "Match credentials settings on both sides"],
    fixCode: "// Next.js route handler as proxy:\nexport async function GET() {\n  const res = await fetch(\"https://api.example.com/data\");\n  return Response.json(await res.json());\n}",
    prevention: "Plan the origin story early; proxy third-party APIs through your server.",
  },
  {
    id: "hydration", title: "React hydration mismatch", category: "React / Next.js", language: "React",
    test: /hydration|did not match|server rendered/i,
    plain: "The HTML rendered on the server does not match what React renders in the browser — usually dates, random values, or browser-only data used during first render.",
    senior: "Server/client tree divergence during hydration; nondeterministic render inputs (Date.now, Math.random, locale formatting, localStorage) are the usual culprits.",
    causes: ["Rendering current time/date directly", "Random IDs generated during render", "Reading localStorage/window in initial state", "Invalid HTML nesting (div inside p)"],
    fixSteps: ["Move time/random/browser values into useEffect state", "Use suppressHydrationWarning only for truly static text", "Fix invalid element nesting"],
    fixCode: "const [now, setNow] = useState(\"\");\nuseEffect(() => setNow(new Date().toLocaleString()), []);",
    prevention: "First client render must equal server HTML; defer anything environment-specific.",
  },
  {
    id: "npm-eresolve", title: "npm: ERESOLVE peer dependency conflict", category: "npm / tooling", language: "npm",
    test: /ERESOLVE|peer dep|Could not resolve dependency/i,
    plain: "Two packages demand incompatible versions of a shared dependency, so npm refuses to guess. Common with very new React/Next versions and older libraries.",
    senior: "npm's strict peer resolution found conflicting ranges; --legacy-peer-deps restores npm v6 behaviour and installs anyway.",
    causes: ["Library not yet updated for your React/Next major", "Mixed major versions across the tree"],
    fixSteps: ["Read which two packages conflict in the output", "Update the outdated library if possible", "Otherwise install with --legacy-peer-deps and test"],
    fixCode: "npm install --legacy-peer-deps",
    prevention: "Check peer ranges before upgrading framework majors; pin versions that work together.",
  },
  {
    id: "npm-eacces-enoent", title: "npm: EACCES / ENOENT", category: "npm / tooling", language: "npm",
    test: /EACCES|ENOENT.*package\.json|npm ERR! code ENOENT/i,
    plain: "Either npm lacks permission to write where it needs to (EACCES), or it cannot find package.json because you are in the wrong folder (ENOENT).",
    senior: "Filesystem-level failure: permission ownership on global prefix/cache, or cwd without a package.json for the requested script.",
    causes: ["Running npm outside the project folder", "Global install into a root-owned prefix", "Corrupted npm cache"],
    fixSteps: ["cd into the folder containing package.json", "Avoid sudo with npm; use a version manager (nvm)", "Clear cache if errors persist"],
    fixCode: "cd my-project\nls package.json\nnpm install",
    prevention: "Install Node via nvm so global packages live in your home directory.",
  },
  {
    id: "git-not-repo", title: "Git: not a git repository", category: "Git", language: "Git",
    test: /not a git repository/i,
    plain: "You ran a git command in a folder that is not inside a repository — usually one level too high or too low.",
    senior: "No .git directory found walking up from cwd; the command needs to run inside the working tree.",
    causes: ["Wrong folder in terminal", "Repository not cloned/initialised yet"],
    fixSteps: ["cd into the project folder", "Or initialise/clone the repo first"],
    fixCode: "cd my-project\ngit status",
    prevention: "Check pwd + git status before running git commands in a new terminal.",
  },
  {
    id: "git-merge-conflict", title: "Git: merge conflict", category: "Git", language: "Git",
    test: /merge conflict|CONFLICT \(content\)|Automatic merge failed/i,
    plain: "Two branches changed the same lines, and git needs a human to decide the final version. Nothing is broken — it is waiting for your decision.",
    senior: "Three-way merge produced conflicting hunks marked with <<<<<<< ======= >>>>>>>; resolution is manual edit + add + commit.",
    causes: ["Same lines edited on both branches", "Long-lived branch drifted from main"],
    fixSteps: ["Open conflicted files and find the markers", "Keep the correct combined version, delete markers", "git add the files and commit"],
    fixCode: "git status            # lists conflicted files\n# edit files, remove <<<<<<< ======= >>>>>>>\ngit add .\ngit commit",
    prevention: "Merge main into your branch often; keep branches short-lived.",
  },
  {
    id: "git-rejected-push", title: "Git: push rejected (non-fast-forward)", category: "Git", language: "Git",
    test: /rejected.*non-fast-forward|failed to push some refs|fetch first/i,
    plain: "The remote branch has commits you do not have locally, so git refuses to overwrite them. Pull first, then push.",
    senior: "Remote ref is not an ancestor of local HEAD; integrate remote changes via pull --rebase or merge before pushing.",
    causes: ["Someone (or you, elsewhere) pushed meanwhile", "Edited files directly on GitHub"],
    fixSteps: ["Pull with rebase to replay your commits on top", "Resolve conflicts if any", "Push again"],
    fixCode: "git pull --rebase origin main\ngit push",
    prevention: "Pull before starting work and before pushing; avoid editing on GitHub and locally in parallel.",
  },
  {
    id: "git-detached-head", title: "Git: detached HEAD", category: "Git", language: "Git",
    test: /detached HEAD|HEAD detached/i,
    plain: "You are looking at a specific commit rather than a branch. Commits made here are easy to lose because no branch points at them.",
    senior: "HEAD references a commit directly instead of a branch ref; create a branch to retain any work done in this state.",
    causes: ["Checked out a commit hash or tag", "CI/checkout tools leaving HEAD detached"],
    fixSteps: ["Create a branch at this point if you made changes", "Or switch back to your branch"],
    fixCode: "git switch -c my-branch   # keep work\ngit switch main           # or go back",
    prevention: "Check git branch before committing in an unfamiliar state.",
  },
  {
    id: "sql-relation", title: "SQL: relation/table does not exist", category: "SQL / database", language: "SQL",
    test: /relation .* does not exist|table .* doesn'?t exist|no such table/i,
    plain: "The query names a table the database does not have — wrong database, wrong schema, or migrations never ran.",
    senior: "Catalog lookup failed for the relation; check search_path/schema, connected database, and migration state.",
    causes: ["Connected to the wrong database/environment", "Migration not applied", "Table name case/schema mismatch"],
    fixSteps: ["List tables in the connected database", "Run pending migrations", "Qualify with schema if needed"],
    fixCode: "\\dt                  -- list tables (psql)\nSELECT * FROM public.users;",
    prevention: "Automate migrations in deployment; log which database the app connected to.",
  },
  {
    id: "sql-duplicate-key", title: "SQL: duplicate key / unique violation", category: "SQL / database", language: "SQL",
    test: /duplicate key|unique constraint|UNIQUE constraint failed/i,
    plain: "You tried to insert a value that must be unique (like an email or ID) but already exists.",
    senior: "Unique index rejected the insert; handle as a conflict — check-then-insert races mean the constraint, not app logic, is the source of truth.",
    causes: ["Record already exists (double submit/retry)", "Seed data inserted twice", "ID sequence out of sync"],
    fixSteps: ["Check whether the record already exists", "Use upsert semantics where appropriate", "Make retries idempotent"],
    fixCode: "INSERT INTO users (email) VALUES ($1)\nON CONFLICT (email) DO NOTHING;",
    prevention: "Design writes to be idempotent; surface conflicts as friendly messages.",
  },
  {
    id: "sql-syntax", title: "SQL: syntax error", category: "SQL / database", language: "SQL",
    test: /syntax error at or near|You have an error in your SQL syntax/i,
    plain: "The database could not parse the query — a keyword, comma or quote is wrong near the reported position.",
    senior: "Parser error at the indicated token; frequently reserved words as identifiers, missing commas, or string interpolation breaking quoting.",
    causes: ["Reserved word used as column name", "Missing comma between columns", "Unescaped quote in interpolated string"],
    fixSteps: ["Read the query around the reported token", "Quote identifiers if reserved", "Use parameterised queries instead of string building"],
    fixCode: "SELECT id, \"order\" FROM orders WHERE user_id = $1;",
    prevention: "Parameterise everything — it prevents both syntax errors and SQL injection.",
  },
  {
    id: "http-401-403", title: "HTTP 401 / 403 — auth or permission", category: "Web / HTTP", language: "HTTP",
    test: /\b401\b|\b403\b|Unauthorized|Forbidden/i,
    plain: "401 means 'not logged in / bad credentials'; 403 means 'logged in but not allowed'. The server understood you and said no.",
    senior: "Authentication (401) vs authorisation (403) failure; check token presence/expiry, header format, and resource-level permissions/RLS.",
    causes: ["Missing or expired token", "Wrong API key / environment", "Row-level security or role permissions denying access"],
    fixSteps: ["Confirm the Authorization header is sent", "Check token expiry and audience", "Verify permissions for that exact resource"],
    fixCode: "fetch(url, { headers: { Authorization: \"Bearer \" + token } })",
    prevention: "Log status + response body in development; never debug auth blind.",
  },
  {
    id: "http-404", title: "HTTP 404 — not found", category: "Web / HTTP", language: "HTTP",
    test: /\b404\b|Not Found/i,
    plain: "The URL or resource does not exist on that server — wrong path, wrong ID, or the route was never defined.",
    senior: "No route/resource matched; in SPAs check client routing rewrites, in APIs check base URL and path parameters.",
    causes: ["Typo in URL or ID", "Wrong environment base URL", "Route defined with different method/path"],
    fixSteps: ["Open the exact URL and compare with docs", "Log the full request URL", "Check the ID exists in the database"],
    fixCode: "console.log(\"Requesting:\", url);",
    prevention: "Centralise base URLs in config; type route params.",
  },
  {
    id: "http-500-502", title: "HTTP 500 / 502 — server error", category: "Web / HTTP", language: "HTTP",
    test: /\b500\b|\b502\b|Internal Server Error|Bad Gateway/i,
    plain: "The server itself crashed or could not reach its upstream. The bug is on the backend — your request may be perfectly fine.",
    senior: "Unhandled server exception (500) or gateway upstream failure (502); diagnosis requires server logs, env vars, and dependency health.",
    causes: ["Missing environment variable on the server", "Database connection failure", "Unhandled exception in the handler", "Upstream service down/timing out"],
    fixSteps: ["Read the server logs for the stack trace", "Verify production env vars are set", "Reproduce the endpoint locally"],
    fixCode: "# Vercel: Project -> Logs; check env vars exist for Production",
    prevention: "Fail loudly at startup when required env vars are missing.",
  },
  {
    id: "eaddrinuse", title: "Port already in use (EADDRINUSE)", category: "npm / tooling", language: "Node",
    test: /EADDRINUSE|address already in use|port \d+ is already in use/i,
    plain: "Another process — usually an earlier dev server you forgot — is already listening on that port.",
    senior: "bind() failed because the port is occupied; identify the PID and terminate it, or choose another port.",
    causes: ["Previous dev server still running", "Another app using the same port"],
    fixSteps: ["Find and stop the process on that port", "Or start on a different port"],
    fixCode: "lsof -i :3000        # find PID (Mac)\nkill <PID>\nnpm run dev -- -p 3001",
    prevention: "Stop dev servers with Ctrl+C instead of closing the terminal.",
  },
  {
    id: "env-undefined", title: "Environment variable undefined", category: "Web / HTTP", language: "Next.js",
    test: /process\.env\.[A-Z_]+.*undefined|environment variable.*(missing|not set|undefined)|Missing.*API key/i,
    plain: "The code read a configuration value that is not set in this environment. In Next.js, browser-visible variables must start with NEXT_PUBLIC_, and changes need a server restart.",
    senior: "Env lookup returned undefined: unset in this deployment target, missing NEXT_PUBLIC_ prefix for client exposure, or server not restarted after editing .env.local.",
    causes: ["Variable set locally but not in Vercel Production", "Missing NEXT_PUBLIC_ prefix for client code", "Dev server not restarted after .env edit", "Typo in variable name"],
    fixSteps: ["Compare names character by character", "Add the variable in Vercel for Production, then redeploy", "Restart the dev server locally"],
    fixCode: "# .env.local\nNEXT_PUBLIC_SUPABASE_URL=https://...\nGEMINI_API_KEY=...   # server-only, no prefix",
    prevention: "Validate required env vars at startup with a clear error message.",
  },
  {
    id: "react-hooks", title: "React: invalid hook call / hooks order", category: "React / Next.js", language: "React",
    test: /Invalid hook call|Rendered (more|fewer) hooks|hooks can only be called/i,
    plain: "Hooks (useState, useEffect…) were called conditionally, in a loop, or outside a component — React needs them in the same order every render.",
    senior: "Hook dispatcher mismatch or order violation; conditional early returns before hooks are the classic cause.",
    causes: ["Hook after an early return", "Hook inside if/loop/callback", "Two copies of React in the tree"],
    fixSteps: ["Move all hooks to the top of the component", "Replace conditional hooks with conditions inside the hook", "Check for duplicate React installs"],
    fixCode: "function Page() {\n  const [data, setData] = useState(null); // hooks first\n  if (!data) return <p>Loading…</p>;\n}",
    prevention: "Enable the react-hooks ESLint rules — they catch this at write time.",
  },
  {
    id: "json-parse", title: "JSON parse error", category: "JavaScript", language: "JavaScript",
    test: /Unexpected end of JSON input|is not valid JSON|JSON\.parse/i,
    plain: "Something that is not valid JSON was parsed as JSON — often an empty response or an HTML error page.",
    senior: "JSON.parse received empty/truncated/non-JSON input; inspect the raw body and status before parsing.",
    causes: ["Empty response body (204 or error)", "HTML error page instead of JSON", "Truncated response"],
    fixSteps: ["Log the raw text before parsing", "Check response.ok and content-type", "Handle empty bodies explicitly"],
    fixCode: "const text = await res.text();\nconst data = text ? JSON.parse(text) : null;",
    prevention: "Never assume a body is JSON; verify status and content-type first.",
  },
];

function extractMeta(text: string) {
  const fileMatch = text.match(/([\w./-]+\.(?:py|tsx?|jsx?|sql|json|mjs|cjs))(?::(\d+))?/i);
  const lineMatch = text.match(/line (\d+)/i);
  return {
    file: fileMatch ? fileMatch[1] : null,
    line: fileMatch && fileMatch[2] ? Number(fileMatch[2]) : lineMatch ? Number(lineMatch[1]) : null,
  };
}

export function explain(raw: string): Explanation {
  const text = raw.trim();
  const meta = extractMeta(text);
  const scored = PATTERNS
    .map((p) => {
      const m = text.match(p.test);
      return { p, hit: Boolean(m), specificity: m ? m[0].length : 0 };
    })
    .filter((s) => s.hit)
    .sort((a, b) => b.specificity - a.specificity);

  if (!text || scored.length === 0) {
    return {
      matched: false,
      id: "unknown",
      title: "No known pattern matched — structured debugging plan",
      category: "Unknown",
      language: "Unknown",
      file: meta.file,
      line: meta.line,
      plain: "This error is not in the pattern library yet, which does not mean it is rare — it means we debug it methodically instead of guessing.",
      senior: "Unclassified failure. Isolate by bisection, capture exact inputs, and compare against the last known-good state.",
      causes: [
        { title: "Recent change introduced it", evidence: "Most new errors correlate with the latest edit/deploy", likelihood: "High" },
        { title: "Environment difference", evidence: "Works in one place, fails in another", likelihood: "Medium" },
        { title: "Data shape assumption", evidence: "Code expects a field/shape the data does not have", likelihood: "Medium" },
      ],
      fixSteps: [
        "Copy the exact error text, including file and line",
        "Reproduce it with the smallest possible input",
        "Check what changed last (git diff / last deploy)",
        "Log the values involved right before the failing line",
        "Search the exact error message in quotes",
        "Register it in your saved errors with what fixed it",
      ],
      fixCode: null,
      prevention: "Keep errors verbatim; paraphrased errors lose the searchable keywords.",
    };
  }

  const best = scored[0].p;
  const others = scored.slice(1, 3).map((s) => s.p.title);
  return {
    matched: true,
    id: best.id,
    title: best.title,
    category: best.category,
    language: best.language,
    file: meta.file,
    line: meta.line,
    plain: best.plain,
    senior: best.senior,
    causes: best.causes.map((c, i) => ({
      title: c,
      evidence: i === 0 ? "Most common cause for this error class" : "Also frequently responsible",
      likelihood: i === 0 ? "High" : i === 1 ? "Medium" : "Low",
    })),
    fixSteps: best.fixSteps,
    fixCode: best.fixCode,
    prevention: best.prevention + (others.length ? " Also detected: " + others.join("; ") + "." : ""),
  };
}

export const SAMPLES: { label: string; text: string }[] = [
  { label: "Python import", text: "ModuleNotFoundError: No module named 'pandas' (File \"main.py\", line 3)" },
  { label: "React undefined", text: "TypeError: Cannot read properties of undefined (reading 'map') at Dashboard (app/page.tsx:42)" },
  { label: "npm conflict", text: "npm ERR! code ERESOLVE — Could not resolve dependency: peer react@\"^18\" from some-lib" },
  { label: "Described in words", text: "my app says cannot read properties of undefined when I click login" },
  { label: "Git push rejected", text: "error: failed to push some refs — rejected, non-fast-forward, fetch first" },
];

/* ------------------------------------------------------------------ */
/* Investigation layer: evidence, interrogation, checklist, verdict   */
/* ------------------------------------------------------------------ */

export type EvidenceKind = "error-class" | "keyword" | "file-line" | "quoted";

export type EvidenceSpan = {
  start: number;
  end: number;
  text: string;
  kind: EvidenceKind;
  why: string;
};

const KIND_PRIORITY: Record<EvidenceKind, number> = {
  "error-class": 4,
  "file-line": 3,
  keyword: 2,
  quoted: 1,
};

/** Find the exact tokens in the pasted text that the diagnosis rests on. */
export function extractEvidence(raw: string, explanation: Explanation): EvidenceSpan[] {
  const text = raw;
  const spans: EvidenceSpan[] = [];
  const push = (start: number, end: number, kind: EvidenceKind, why: string) => {
    if (start < 0 || end <= start || end > text.length) return;
    spans.push({ start, end, text: text.slice(start, end), kind, why });
  };

  // Error class names, e.g. ModuleNotFoundError, TypeError
  for (const m of text.matchAll(/\b[A-Z][A-Za-z]*(?:Error|Exception|Warning)\b/g)) {
    push(m.index, m.index + m[0].length, "error-class",
      "The error class. This single word narrows the failure to one family — everything else in the message is detail.");
  }

  // File + line references
  for (const m of text.matchAll(/[\w./-]+\.(?:py|tsx?|jsx?|sql|json|mjs|cjs)(?::\d+(?::\d+)?)?/gi)) {
    push(m.index, m.index + m[0].length, "file-line",
      "Where it blew up. Start reading your code at this file and line — then read upwards, because the cause is usually earlier than the crash.");
  }
  for (const m of text.matchAll(/\bline \d+\b/gi)) {
    push(m.index, m.index + m[0].length, "file-line",
      "The reported line. Python and browsers report where they gave up, which can be a line or two after the real mistake.");
  }

  // The exact phrase the matched pattern keyed on
  const pattern = PATTERNS.find((p) => p.id === explanation.id);
  if (pattern) {
    const flags = pattern.test.flags.includes("g") ? pattern.test.flags : pattern.test.flags + "g";
    const globalTest = new RegExp(pattern.test.source, flags);
    for (const m of text.matchAll(globalTest)) {
      push(m.index, m.index + m[0].length, "keyword",
        "The fingerprint. This exact phrase is what matched the \"" + pattern.title + "\" pattern in the library — paraphrasing it away is why described errors are harder to place.");
      if (spans.length > 24) break;
    }
  }

  // Quoted names: modules, keys, properties
  for (const m of text.matchAll(/'[^'\n]{1,60}'|"[^"\n]{1,60}"/g)) {
    push(m.index, m.index + m[0].length, "quoted",
      "A name the runtime is complaining about — a module, key or property. Check its spelling against where it is defined; a one-letter difference is a classic culprit.");
  }

  // Resolve overlaps: highest-priority kind wins, then longest span.
  const sorted = spans.sort((a, b) =>
    KIND_PRIORITY[b.kind] - KIND_PRIORITY[a.kind] || (b.end - b.start) - (a.end - a.start));
  const kept: EvidenceSpan[] = [];
  for (const s of sorted) {
    if (kept.some((k) => s.start < k.end && k.start < s.end)) continue;
    kept.push(s);
  }
  return kept.sort((a, b) => a.start - b.start).slice(0, 16);
}

export type Answer = "yes" | "no";

export type InterrogationQuestion = {
  id: string;
  text: string;
  hint: string;
  /** Multipliers applied to cause weights (by cause index) per answer. */
  yes: Record<number, number>;
  no: Record<number, number>;
  yesNote: string;
  noNote: string;
};

const Q = (
  id: string, text: string, hint: string,
  yes: Record<number, number>, no: Record<number, number>,
  yesNote: string, noNote: string,
): InterrogationQuestion => ({ id, text, hint, yes, no, yesNote, noNote });

const SPECIFIC_QUESTIONS: Record<string, InterrogationQuestion[]> = {
  "py-module-not-found": [
    Q("pip-list", "Does `pip list` (in this terminal) show the package?",
      "Run pip list and look for the package name.",
      { 0: 0.05, 1: 2.4 }, { 0: 2.6, 1: 0.5 },
      "Installed but invisible → the running Python is a different environment.",
      "Not installed here at all → install it into this environment."),
    Q("same-python", "Do you run the code with the same Python you install with?",
      "python -m pip and python should point at the same interpreter/venv.",
      { 1: 0.15, 2: 1.5, 3: 1.5 }, { 1: 2.8 },
      "Same interpreter → suspicion moves to the import name or a typo.",
      "Different interpreters → packages land where the code never looks."),
    Q("import-name", "Is the import name identical to the package name?",
      "e.g. you install Pillow but import PIL; install scikit-learn, import sklearn.",
      { 2: 0.15, 3: 1.8 }, { 2: 2.8 },
      "Names match → check the spelling letter by letter.",
      "Names differ → that mismatch is very likely the whole story."),
  ],
  "js-undefined-property": [
    Q("from-api", "Does this value come from an API / fetch call?",
      "Data that arrives after first render is undefined until it lands.",
      { 0: 2.4 }, { 0: 0.25, 3: 1.9 },
      "Async data → first render runs before the response exists.",
      "Local data → look at props and lookups instead."),
    Q("first-render", "Does it crash on first load, then work after a refresh or delay?",
      "Timing-dependent crashes point at loading states.",
      { 0: 2.8, 1: 0.4 }, { 0: 0.35, 1: 1.8, 2: 1.8 },
      "Classic loading-state bug: render waits for nobody.",
      "Consistent crash → the value is genuinely missing, not late."),
    Q("uses-find", "Is there a .find() or array index lookup just before it?",
      ".find() returns undefined when nothing matches.",
      { 1: 2.6 }, { 1: 0.1, 2: 1.6 },
      "The lookup found nothing and the code chained off undefined.",
      "No lookup → a nested field or prop is missing."),
  ],
  "cors": [
    Q("own-api", "Do you control the API server being called?",
      "CORS is configured on the server, never fixed from the frontend alone.",
      { 0: 2.2 }, { 0: 0.4, 1: 1.4 },
      "You can allow your origin in the server's CORS config.",
      "Third-party API → proxy it through your own backend route."),
    Q("credentials", "Are you sending cookies / credentials with the request?",
      "credentials: 'include' needs exact-origin (not *) permission.",
      { 1: 2.6 }, { 1: 0.3, 2: 1.7 },
      "Credentialed requests are stricter: wildcard origins are rejected.",
      "No credentials → origin allowlist or preflight headers."),
  ],
  "hydration": [
    Q("time-random", "Do you render the current date/time or a random value?",
      "Server and browser compute different values milliseconds apart.",
      { 0: 2.6, 1: 2.2 }, { 0: 0.25, 1: 0.25, 2: 1.9, 3: 1.6 },
      "Nondeterministic render — defer it to useEffect.",
      "Look at browser-only state or invalid HTML nesting."),
    Q("browser-state", "Does initial state read localStorage or window?",
      "The server has neither; first client render must match server HTML.",
      { 2: 2.8 }, { 2: 0.2, 3: 2.0 },
      "Move that read into useEffect after mount.",
      "Check for <div> inside <p> and similar nesting violations."),
  ],
  "npm-eresolve": [
    Q("new-framework", "Did you recently upgrade React / Next.js to a new major?",
      "Libraries lag framework majors; peer ranges lag with them.",
      { 0: 2.6 }, { 0: 0.5, 1: 2.0 },
      "A library has not caught up with your framework version yet.",
      "Mixed majors inside the tree itself."),
    Q("named-lib", "Does the error name one specific library as the conflict?",
      "npm prints exactly which two packages disagree.",
      { 0: 1.8 }, { 1: 1.8 },
      "Update or replace that one library first.",
      "Read the full tree conflict before reaching for flags."),
  ],
  "eaddrinuse": [
    Q("ran-before", "Did you already start this dev server in another terminal?",
      "The forgotten server is the usual squatter.",
      { 0: 2.8 }, { 0: 0.4, 1: 2.2 },
      "Your own earlier server still holds the port.",
      "Another app owns it — find the PID with lsof."),
  ],
  "env-undefined": [
    Q("works-local", "Does it work locally but fail in production (or the reverse)?",
      "Env vars are per-environment; local .env.local does not deploy itself.",
      { 0: 2.8 }, { 0: 0.4, 1: 1.8, 3: 1.6 },
      "Set the variable in the failing environment and redeploy.",
      "Check the NEXT_PUBLIC_ prefix and exact spelling."),
    Q("browser-use", "Is the variable read in browser/client code?",
      "Client code only sees NEXT_PUBLIC_ variables in Next.js.",
      { 1: 2.6 }, { 1: 0.2, 2: 1.7 },
      "Without the prefix it is stripped from the browser bundle.",
      "Server-side → restart after editing .env files."),
  ],
  "git-rejected-push": [
    Q("github-edit", "Did you edit files directly on GitHub recently?",
      "Web edits create remote commits your clone does not have.",
      { 1: 2.6 }, { 0: 2.0 },
      "Those web commits are why the push is rejected.",
      "Someone/something pushed meanwhile — pull --rebase."),
  ],
  "http-500-502": [
    Q("after-deploy", "Did it start right after a deploy or config change?",
      "Missing production env vars are the #1 post-deploy 500.",
      { 0: 2.6, 2: 1.5 }, { 0: 0.5, 1: 1.9, 3: 1.7 },
      "Compare production env vars against local ones.",
      "Check database/upstream health in the server logs."),
    Q("all-endpoints", "Do all endpoints fail, or just one?",
      "Everything down = infrastructure; one route = code.",
      { 1: 2.4, 3: 2.0 }, { 2: 2.6 },
      "Shared dependency (DB/upstream) is likely down.",
      "One handler is throwing — read its stack trace."),
  ],
  "js-module-not-found": [
    Q("relative-path", "Is the failing import a relative path (./ or ../)?",
      "Relative paths break on folder moves and case differences.",
      { 0: 2.4, 1: 1.8 }, { 2: 2.6 },
      "Count the ../ levels and compare filename case exactly.",
      "Package import → it is probably not installed."),
  ],
  "react-hooks": [
    Q("early-return", "Is there an early return (if … return) before this hook?",
      "Hooks after a conditional return change order between renders.",
      { 0: 2.8 }, { 0: 0.3, 1: 2.2 },
      "Move every hook above the first return.",
      "Look for hooks inside conditions, loops or callbacks."),
  ],
  "py-name-error": [
    Q("defined-above", "Is the name defined above this line in the same scope?",
      "Order and scope decide what exists when the line runs.",
      { 0: 2.4 }, { 1: 2.2, 2: 1.8 },
      "Defined but still failing → spelling differs somewhere.",
      "It is defined too late, conditionally, or in another scope."),
  ],
  "sql-duplicate-key": [
    Q("double-submit", "Could this insert run twice (retry, double click, re-seed)?",
      "Duplicate-key errors love repeated writes.",
      { 0: 2.4, 1: 1.8 }, { 0: 0.4, 2: 2.0 },
      "Make the write idempotent with ON CONFLICT.",
      "Check whether the ID sequence fell behind existing rows."),
  ],
};

const CATEGORY_QUESTIONS: Record<string, InterrogationQuestion[]> = {
  Python: [
    Q("cat-py-venv", "Is your virtual environment activated in this terminal?",
      "The prompt usually shows (venv) when it is.",
      { 1: 0.4 }, { 1: 2.2, 0: 1.4 },
      "Environment is right — look closer at the code/data.",
      "Wrong environment explains a whole family of Python surprises."),
    Q("cat-py-recent", "Did this work before your last change?",
      "Recent-change correlation is the strongest debugging signal there is.",
      { 0: 1.6 }, { 2: 1.6 },
      "Diff your last change first.",
      "It may never have worked — re-read the setup steps."),
  ],
  JavaScript: [
    Q("cat-js-console", "Have you logged the actual value right before the failing line?",
      "console.log the value and its typeof — guessing is slower.",
      { 0: 1.5 }, { 0: 1.8 },
      "Compare the logged shape with what the code expects.",
      "Log it first; half of JS bugs confess immediately."),
    Q("cat-js-recent", "Did this break after installing/updating a package?",
      "Version changes quietly alter APIs and import shapes.",
      { 1: 1.9 }, { 0: 1.5 },
      "Check that package's changelog / export style.",
      "Look at data shape and timing instead."),
  ],
  Git: [
    Q("cat-git-status", "Does `git status` show what you expect?",
      "Branch, staged files and conflicts — status tells the truth.",
      { 0: 1.4 }, { 0: 2.0 },
      "State is as expected; follow the fix steps.",
      "Fix the state status reveals before anything else."),
  ],
  "SQL / database": [
    Q("cat-sql-env", "Are you connected to the database you think you are?",
      "Local vs production mix-ups cause phantom missing tables.",
      { 1: 0.4 }, { 0: 2.4 },
      "Right database — check migrations and names.",
      "Wrong database explains 'missing' everything."),
  ],
};

const UNKNOWN_QUESTIONS: InterrogationQuestion[] = [
  Q("unk-before", "Did this exact thing work before?",
    "Worked-then-broke and never-worked are different investigations.",
    { 0: 2.6 }, { 0: 0.3, 2: 1.7 },
    "Something changed — find it with git diff / deploy history.",
    "Setup or assumption problem from the start."),
  Q("unk-prod-only", "Does it fail in only one environment (e.g. production but not local)?",
    "Environment-only failures implicate config, env vars and versions.",
    { 1: 2.8 }, { 1: 0.3, 2: 1.6 },
    "Compare env vars, versions and data between environments.",
    "Reproducible everywhere is good news: debug it locally."),
  Q("unk-data", "Does it fail only for some inputs / records / users?",
    "Input-dependent failures implicate data shape.",
    { 2: 2.8 }, { 2: 0.3, 0: 1.5 },
    "Find the smallest failing input and inspect its shape.",
    "Fails for everything → code path or config, not data."),
];

export function getQuestions(explanation: Explanation): InterrogationQuestion[] {
  if (!explanation.matched) return UNKNOWN_QUESTIONS;
  const specific = SPECIFIC_QUESTIONS[explanation.id];
  if (specific) return specific;
  return CATEGORY_QUESTIONS[explanation.category] ?? [
    Q("gen-recent", "Did this start after a recent change (code, package, deploy)?",
      "Most new errors correlate with the latest change.",
      { 0: 2.0 }, { 0: 0.5, 1: 1.6 },
      "Inspect that change first.",
      "Look at environment and data assumptions."),
    Q("gen-everywhere", "Does it fail everywhere, or only in one environment?",
      "One-environment failures implicate config and versions.",
      { 1: 2.0 }, { 0: 1.5 },
      "Compare the environments side by side.",
      "Reproducible everywhere — debug locally with logs."),
  ];
}

export type RankedCause = {
  index: number;
  title: string;
  evidence: string;
  likelihood: Cause["likelihood"];
  /** Share of total suspicion, 0–100. */
  weight: number;
  status: "leading" | "possible" | "eliminated";
};

const BASE_WEIGHTS = [55, 27, 12, 6, 4];

export function rankCauses(
  explanation: Explanation,
  answers: Record<string, Answer>,
): RankedCause[] {
  const questions = getQuestions(explanation);
  const raw = explanation.causes.map((cause, i) => {
    let w = BASE_WEIGHTS[i] ?? 4;
    for (const q of questions) {
      const answer = answers[q.id];
      if (!answer) continue;
      const effects = answer === "yes" ? q.yes : q.no;
      if (effects[i] !== undefined) w *= effects[i];
    }
    return { cause, index: i, raw: w };
  });
  const total = raw.reduce((sum, r) => sum + r.raw, 0) || 1;
  const answered = Object.keys(answers).length;
  const ranked = raw
    .map((r) => ({
      index: r.index,
      title: r.cause.title,
      evidence: r.cause.evidence,
      likelihood: r.cause.likelihood,
      weight: Math.round((r.raw / total) * 100),
      status: "possible" as RankedCause["status"],
    }))
    .sort((a, b) => b.weight - a.weight);
  ranked.forEach((r, position) => {
    if (position === 0) r.status = "leading";
    else if (answered > 0 && r.weight < 5) r.status = "eliminated";
  });
  return ranked;
}

/* ------------------------- fix checklist ------------------------- */

export function toggleStep(done: number[], stepIndex: number): number[] {
  return done.includes(stepIndex)
    ? done.filter((d) => d !== stepIndex)
    : [...done, stepIndex].sort((a, b) => a - b);
}

export function checklistProgress(totalSteps: number, done: number[]) {
  const doneCount = done.filter((d) => d >= 0 && d < totalSteps).length;
  return {
    done: doneCount,
    total: totalSteps,
    pct: totalSteps === 0 ? 100 : Math.round((doneCount / totalSteps) * 100),
    complete: totalSteps > 0 && doneCount === totalSteps,
  };
}

/* --------------------------- case file --------------------------- */

export function makeCaseNumber(input: string): string {
  let hash = 0;
  const text = input.trim().toLowerCase();
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  const suffix = hash.toString(36).toUpperCase().padStart(4, "0").slice(-4);
  return "CASE-" + suffix;
}

export function buildVerdictSummary(args: {
  caseNumber: string;
  explanation: Explanation;
  ranked: RankedCause[];
  answeredCount: number;
  solved: boolean;
}): string {
  const { caseNumber, explanation, ranked, answeredCount, solved } = args;
  const lead = ranked[0];
  const lines = [
    "STACKSLEUTH " + caseNumber + (solved ? " — SOLVED" : " — OPEN"),
    "Error: " + explanation.title +
      (explanation.file ? " (" + explanation.file + (explanation.line ? ":" + explanation.line : "") + ")" : ""),
    lead
      ? "Leading cause (" + lead.weight + "% after " + answeredCount + " interrogation answer" +
        (answeredCount === 1 ? "" : "s") + "): " + lead.title
      : "Leading cause: undetermined",
    "Fix: " + explanation.fixSteps.join(" → "),
    ...(explanation.fixCode ? ["Code: " + explanation.fixCode.replace(/\n/g, " ; ")] : []),
    "Prevent: " + explanation.prevention,
  ];
  return lines.join("\n");
}

/* --------------------------- compare ----------------------------- */

export type Comparison = {
  samePattern: boolean;
  sameCategory: boolean;
  verdict: string;
  a: Explanation;
  b: Explanation;
};

export function compareErrors(first: string, second: string): Comparison {
  const a = explain(first);
  const b = explain(second);
  const samePattern = a.matched && b.matched && a.id === b.id;
  const sameCategory = a.category === b.category && a.category !== "Unknown";
  const verdict = samePattern
    ? "Same root cause. Both errors match \"" + a.title + "\" — fix it once, in one place, and both should die."
    : sameCategory
      ? "Related, not identical. Both live in " + a.category + " (\"" + a.title + "\" vs \"" + b.title +
        "\") — one may be masking the other; fix the first and re-test."
      : "Different problems. \"" + a.title + "\" (" + a.category + ") and \"" + b.title + "\" (" +
        b.category + ") do not share a root cause — investigate them as separate cases.";
  return { samePattern, sameCategory, verdict, a, b };
}

/* ---------------------- library examples ------------------------- */

export const PATTERN_EXAMPLES: Record<string, string> = {
  "py-module-not-found": "ModuleNotFoundError: No module named 'pandas' (File \"main.py\", line 3)",
  "py-indentation": "IndentationError: unexpected indent (File \"app.py\", line 14)",
  "py-name-error": "NameError: name 'total' is not defined (File \"cart.py\", line 22)",
  "py-type-error": "TypeError: can only concatenate str (not \"int\") to str",
  "py-key-error": "KeyError: 'email'",
  "py-attribute-error": "AttributeError: 'NoneType' object has no attribute 'name'",
  "py-syntax-error": "SyntaxError: invalid syntax (File \"main.py\", line 9)",
  "py-zero-division": "ZeroDivisionError: division by zero",
  "py-file-not-found": "FileNotFoundError: [Errno 2] No such file or directory: 'data.csv'",
  "js-undefined-property": "TypeError: Cannot read properties of undefined (reading 'map') at Dashboard (app/page.tsx:42)",
  "js-not-a-function": "TypeError: items.map is not a function",
  "js-reference-error": "ReferenceError: window is not defined",
  "js-syntax-unexpected": "SyntaxError: Unexpected token '<', \"<!DOCTYPE\" is not valid JSON",
  "js-module-not-found": "Module not found: Can't resolve './components/Button'",
  "cors": "Access to fetch at 'https://api.example.com' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header",
  "hydration": "Error: Hydration failed because the server rendered HTML did not match the client",
  "npm-eresolve": "npm ERR! code ERESOLVE — Could not resolve dependency: peer react@\"^18\" from some-lib",
  "npm-eacces-enoent": "npm ERR! code ENOENT — syscall open, path 'package.json'",
  "git-not-repo": "fatal: not a git repository (or any of the parent directories): .git",
  "git-merge-conflict": "CONFLICT (content): Merge conflict in app/page.tsx — Automatic merge failed",
  "git-rejected-push": "error: failed to push some refs — rejected, non-fast-forward, fetch first",
  "git-detached-head": "You are in 'detached HEAD' state. HEAD detached at 9f31c2a",
  "sql-relation": "ERROR: relation \"users\" does not exist",
  "sql-duplicate-key": "duplicate key value violates unique constraint \"users_email_key\"",
  "sql-syntax": "ERROR: syntax error at or near \"FORM\"",
  "http-401-403": "Request failed with status code 403 Forbidden",
  "http-404": "GET https://api.example.com/users/99 404 Not Found",
  "http-500-502": "500 Internal Server Error",
  "eaddrinuse": "Error: listen EADDRINUSE: address already in use :::3000",
  "env-undefined": "Missing GEMINI_API_KEY environment variable is not set",
  "react-hooks": "Invalid hook call. Hooks can only be called inside of the body of a function component",
  "json-parse": "SyntaxError: Unexpected end of JSON input",
};

export function exampleForPattern(patternId: string): string {
  return PATTERN_EXAMPLES[patternId] ?? "";
}
