"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  buildVerdictSummary,
  checklistProgress,
  compareErrors,
  explain,
  extractEvidence,
  getQuestions,
  makeCaseNumber,
  PATTERNS,
  rankCauses,
  SAMPLES,
  toggleStep,
  type Answer,
  type EvidenceSpan,
  type Explanation,
} from "../lib/engine";
import { loadSaved, saveError, type SavedError } from "../lib/store";

const TIMELINE = ["Reading trace", "Classifying", "Ranking causes", "Interrogating", "Verdict"] as const;

const KIND_LABEL: Record<EvidenceSpan["kind"], string> = {
  "error-class": "Error class",
  keyword: "Pattern fingerprint",
  "file-line": "File / line",
  quoted: "Named suspect",
};

export default function Home() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"plain" | "senior">("plain");
  const [saved, setSaved] = useState<SavedError[]>([]);
  const [notice, setNotice] = useState("");
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [skipped, setSkipped] = useState(false);
  const [doneSteps, setDoneSteps] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<number | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareInput, setCompareInput] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    // localStorage + URL param only exist client-side; hydrate after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaved(loadSaved());
    // Library cards deep-link an example: /?q=<encoded error>
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setInput(q);
  }, []);

  const result: Explanation | null = useMemo(
    () => (input.trim() ? explain(input) : null),
    [input],
  );
  const evidence = useMemo(
    () => (result ? extractEvidence(input, result) : []),
    [input, result],
  );
  const questions = useMemo(() => (result ? getQuestions(result) : []), [result]);
  const ranked = useMemo(
    () => (result ? rankCauses(result, answers) : []),
    [result, answers],
  );
  const answeredCount = Object.keys(answers).length;
  const nextQuestion = questions.find((q) => !answers[q.id]) ?? null;
  const interrogationDone = skipped || (questions.length > 0 && !nextQuestion);
  const caseNumber = useMemo(() => (input.trim() ? makeCaseNumber(input) : ""), [input]);
  const progress = checklistProgress(result?.fixSteps.length ?? 0, doneSteps);
  const comparison = useMemo(
    () => (compareOpen && input.trim() && compareInput.trim()
      ? compareErrors(input, compareInput)
      : null),
    [compareOpen, input, compareInput],
  );

  // Timeline stage: 0 idle, then one step per investigation phase reached.
  const stage = !result
    ? 0
    : solved || interrogationDone
      ? 5
      : answeredCount > 0
        ? 4
        : 3;

  function resetInvestigation() {
    setAnswers({});
    setSkipped(false);
    setDoneSteps([]);
    setSolved(false);
    setSelectedEvidence(null);
    setNotice("");
  }

  function changeInput(value: string) {
    setInput(value);
    resetInvestigation();
  }

  function persist(status: "open" | "solved") {
    if (!result || !input.trim()) return;
    const entry: SavedError = {
      id: caseNumber || String(Date.now()),
      input: input.slice(0, 400),
      title: result.title,
      category: result.category,
      at: new Date().toLocaleString("en-IN"),
      status,
      caseNumber,
      leadingCause: ranked[0]?.title,
    };
    setSaved(saveError(entry));
  }

  function save() {
    persist(solved ? "solved" : "open");
    setNotice(caseNumber + " filed in Saved as " + (solved ? "SOLVED" : "OPEN") + ".");
  }

  function markFixed() {
    setSolved(true);
    setDoneSteps(result ? result.fixSteps.map((_, i) => i) : []);
    persist("solved");
    setNotice(caseNumber + " closed — saved as SOLVED. Case dismissed. 🎉");
  }

  async function copyText(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(""), 2000);
    } catch { /* clipboard unavailable */ }
  }

  function renderEvidence() {
    if (!evidence.length) return <span>{input}</span>;
    const parts: React.ReactNode[] = [];
    let cursor = 0;
    evidence.forEach((span, i) => {
      if (span.start > cursor) parts.push(<span key={"t" + i}>{input.slice(cursor, span.start)}</span>);
      parts.push(
        <button
          key={"e" + i}
          type="button"
          onClick={() => setSelectedEvidence(selectedEvidence === i ? null : i)}
          className={
            "evidence-mark evidence-" + span.kind +
            (selectedEvidence === i ? " evidence-selected" : "")
          }
          title={KIND_LABEL[span.kind] + " — click to see why it matters"}
        >
          {span.text}
        </button>,
      );
      cursor = span.end;
    });
    if (cursor < input.length) parts.push(<span key="tail">{input.slice(cursor)}</span>);
    return parts;
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="label text-[#1d3fd1]">Error investigation — {PATTERNS.length} patterns, zero API keys</p>
      <h1 className="mt-3 max-w-4xl text-5xl font-black uppercase leading-[0.95] tracking-tighter sm:text-7xl">
        What broke.<br />Why. <span className="text-[#1d3fd1]">Fix it.</span>
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-[#2c2c32]">
        Paste a traceback, a console error, an npm failure — or describe it in your own words.
        StackSleuth opens a case file: it highlights the evidence, interrogates you to narrow the
        suspects, then walks you through the fix until the case is closed.
      </p>

      {/* Investigation timeline */}
      <ol className="panel mt-8 flex flex-wrap items-center gap-x-2 gap-y-3 px-4 py-4 sm:px-6" aria-label="Investigation progress">
        {TIMELINE.map((label, i) => {
          const step = i + 1;
          const state = stage >= step ? "done" : stage === step - 1 && stage > 0 ? "current" : "todo";
          return (
            <li key={label} className="flex items-center gap-2">
              <span
                className={
                  "timeline-dot " +
                  (state === "done"
                    ? "bg-[#1d3fd1] text-white"
                    : state === "current"
                      ? "timeline-current bg-[#fbfbf8] text-[#1d3fd1]"
                      : "bg-[#ececf4] text-[#8a8a90]")
                }
              >
                {state === "done" ? "✓" : step}
              </span>
              <span className={"font-mono2 text-[11px] font-semibold uppercase tracking-widest " +
                (state === "todo" ? "text-[#8a8a90]" : "text-[#101014]")}>
                {label}
              </span>
              {step < TIMELINE.length && <span className="mx-1 hidden h-[1.5px] w-6 bg-[#101014] sm:block" aria-hidden />}
            </li>
          );
        })}
        {caseNumber && (
          <span className="font-mono2 ml-auto text-xs font-bold uppercase tracking-widest text-[#1d3fd1]">
            {caseNumber} · {solved ? "Solved" : "Open"}
          </span>
        )}
      </ol>

      <section className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
        {/* ---------- left: evidence intake ---------- */}
        <div className="panel p-6 sm:p-8">
          <p className="label">01 — The evidence</p>
          <textarea
            className="field font-mono2 mt-4 min-h-40 resize-y text-sm leading-6"
            placeholder={"Paste it verbatim:\nModuleNotFoundError: No module named 'pandas'\n\nOr describe it:\nmy app says cannot read properties of undefined when I click login"}
            value={input}
            onChange={(e) => changeInput(e.target.value)}
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button onClick={save} disabled={!result} className="btn-primary">File case in Saved</button>
            <button onClick={() => { changeInput(""); setCompareInput(""); }} className="btn-ghost">Clear</button>
            {notice && <span className="text-sm font-semibold text-[#1d3fd1]">{notice}</span>}
          </div>
          <p className="label mt-8">Open a sample case</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SAMPLES.map((s) => (
              <button key={s.label} onClick={() => changeInput(s.text)} className="font-mono2 border-[1.5px] border-[#101014] bg-[#fbfbf8] px-3 py-2 text-xs font-semibold uppercase tracking-widest hover:bg-[#1d3fd1] hover:text-white">
                {s.label}
              </button>
            ))}
          </div>

          {result && (
            <>
              <p className="label mt-8 text-[#1d3fd1]">Evidence board — click a highlight</p>
              <div className="font-mono2 mt-3 whitespace-pre-wrap break-words border-[1.5px] border-[#101014] bg-white p-4 text-sm leading-7">
                {renderEvidence()}
              </div>
              <ul className="font-mono2 mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] uppercase tracking-widest text-[#5a5a60]">
                {(Object.keys(KIND_LABEL) as EvidenceSpan["kind"][]).map((kind) => (
                  <li key={kind} className="flex items-center gap-1.5">
                    <span className={"evidence-swatch evidence-" + kind} aria-hidden />
                    {KIND_LABEL[kind]}
                  </li>
                ))}
              </ul>
              {selectedEvidence !== null && evidence[selectedEvidence] && (
                <div className="mt-3 border-[1.5px] border-[#1d3fd1] bg-[#ececf4] p-4 text-sm leading-6">
                  <p className="font-mono2 text-xs font-bold uppercase tracking-widest text-[#1d3fd1]">
                    {KIND_LABEL[evidence[selectedEvidence].kind]}: “{evidence[selectedEvidence].text}”
                  </p>
                  <p className="mt-1">{evidence[selectedEvidence].why}</p>
                </div>
              )}
              {evidence.length === 0 && (
                <p className="mt-3 text-sm leading-6 text-[#5a5a60]">
                  No hard evidence tokens found — that happens with described errors. The interrogation
                  on the right will do the narrowing instead.
                </p>
              )}
            </>
          )}

          {/* compare / second opinion */}
          <div className="mt-8 border-t-[1.5px] border-[#101014] pt-5">
            <button
              onClick={() => setCompareOpen(!compareOpen)}
              className="font-mono2 text-xs font-bold uppercase tracking-widest text-[#1d3fd1] underline underline-offset-4"
            >
              {compareOpen ? "Close second opinion" : "Second opinion — compare another error"}
            </button>
            {compareOpen && (
              <>
                <textarea
                  className="field font-mono2 mt-3 min-h-24 resize-y text-sm leading-6"
                  placeholder="Paste the second error — same root cause, or a different case entirely?"
                  value={compareInput}
                  onChange={(e) => setCompareInput(e.target.value)}
                />
                {comparison && (
                  <div className="mt-3 border-[1.5px] border-[#101014] bg-white p-4 text-sm leading-6">
                    <p className="font-mono2 text-xs font-bold uppercase tracking-widest">
                      {comparison.samePattern
                        ? "Verdict: same root cause"
                        : comparison.sameCategory
                          ? "Verdict: related cases"
                          : "Verdict: separate cases"}
                    </p>
                    <p className="mt-1">{comparison.verdict}</p>
                  </div>
                )}
              </>
            )}
          </div>

          <p className="mt-8 border-t-[1.5px] border-[#101014] pt-4 text-sm leading-6 text-[#2c2c32]">
            <span className="font-black text-[#d8232a]">Rule:</span> always paste errors verbatim.
            Paraphrasing deletes the exact keywords that identify the problem.
          </p>
        </div>

        {/* ---------- right: investigation ---------- */}
        <div className="panel relative p-6 sm:p-8">
          {solved && <span className="case-stamp" aria-hidden>Solved</span>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="label">02 — Investigation {caseNumber && <span className="text-[#1d3fd1]">· {caseNumber}</span>}</p>
            <div className="flex border-[1.5px] border-[#101014]">
              {(["plain", "senior"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={"font-mono2 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest " + (mode === m ? "bg-[#101014] text-[#f4f4f0]" : "bg-[#fbfbf8]")}
                >
                  {m === "plain" ? "Plain English" : "Senior"}
                </button>
              ))}
            </div>
          </div>

          {result ? (
            <>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight">{result.title}</h2>
              <p className="font-mono2 mt-2 text-xs uppercase tracking-widest text-[#5a5a60]">
                {result.category} · {result.language}
                {result.file && " · " + result.file}
                {result.line && " · line " + result.line}
                {result.matched ? " · pattern matched" : " · unclassified"}
              </p>
              <p className="mt-4 leading-7 text-[#2c2c32]">{mode === "plain" ? result.plain : result.senior}</p>

              {/* suspects */}
              <p className="label mt-7 text-[#1d3fd1]">
                The suspects — ranked {answeredCount > 0 && <span>(updated by your answers)</span>}
              </p>
              <ol className="mt-3 space-y-3">
                {ranked.map((c, i) => (
                  <li
                    key={c.title}
                    className={"border-[1.5px] p-3 transition-opacity duration-500 " +
                      (c.status === "eliminated"
                        ? "border-[#c9c9cf] bg-[#f0f0ea] opacity-60"
                        : c.status === "leading"
                          ? "border-[#1d3fd1] bg-white shadow-[4px_4px_0_rgba(29,63,209,0.35)]"
                          : "border-[#101014] bg-white")}
                  >
                    <div className="flex gap-3">
                      <span className="text-2xl font-black text-[#1d3fd1]">{String(i + 1).padStart(2, "0")}</span>
                      <span className="min-w-0 flex-1">
                        <span className={"font-bold " + (c.status === "eliminated" ? "line-through" : "")}>{c.title}</span>
                        <span className="font-mono2 ml-2 text-[11px] font-bold uppercase tracking-widest text-[#5a5a60]">
                          {c.weight}%{c.status === "leading" && answeredCount > 0 ? " · prime suspect" : ""}
                          {c.status === "eliminated" ? " · eliminated" : ""}
                        </span>
                        <span className="block text-sm text-[#5a5a60]">{c.evidence}</span>
                        <span className="mt-2 block h-2 border border-[#101014] bg-[#ececf4]" aria-hidden>
                          <span
                            className={"block h-full transition-all duration-700 ease-out " +
                              (c.status === "eliminated" ? "bg-[#c9c9cf]" : "bg-[#1d3fd1]")}
                            style={{ width: c.weight + "%" }}
                          />
                        </span>
                      </span>
                    </div>
                  </li>
                ))}
              </ol>

              {/* interrogation */}
              {!interrogationDone && nextQuestion && (
                <div className="mt-7 border-[1.5px] border-[#101014] bg-[#101014] p-5 text-[#f4f4f0]">
                  <p className="label text-[#9db4ff]">
                    Interrogation — question {answeredCount + 1} of {questions.length}
                  </p>
                  <p className="mt-2 text-lg font-bold leading-snug">{nextQuestion.text}</p>
                  <p className="mt-1 text-sm text-[#c9c9cf]">{nextQuestion.hint}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={() => setAnswers({ ...answers, [nextQuestion.id]: "yes" })}
                      className="border-[1.5px] border-[#f4f4f0] bg-[#1d3fd1] px-5 py-2 font-bold text-white hover:bg-[#f4f4f0] hover:text-[#101014]"
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setAnswers({ ...answers, [nextQuestion.id]: "no" })}
                      className="border-[1.5px] border-[#f4f4f0] bg-transparent px-5 py-2 font-bold hover:bg-[#f4f4f0] hover:text-[#101014]"
                    >
                      No
                    </button>
                    <button
                      onClick={() => setSkipped(true)}
                      className="font-mono2 px-2 py-2 text-xs font-semibold uppercase tracking-widest text-[#c9c9cf] underline underline-offset-4"
                    >
                      Skip interrogation
                    </button>
                  </div>
                </div>
              )}

              {answeredCount > 0 && (
                <ul className="mt-4 space-y-2">
                  {questions.filter((q) => answers[q.id]).map((q) => (
                    <li key={q.id} className="flex flex-wrap items-baseline gap-x-3 text-sm leading-6">
                      <span className="font-mono2 text-[11px] font-bold uppercase tracking-widest text-[#1d3fd1]">
                        {answers[q.id] === "yes" ? "Yes" : "No"}
                      </span>
                      <span>{answers[q.id] === "yes" ? q.yesNote : q.noNote}</span>
                      <button
                        onClick={() => {
                          const next = { ...answers };
                          delete next[q.id];
                          setAnswers(next);
                          setSkipped(false);
                        }}
                        className="font-mono2 text-[11px] font-semibold uppercase tracking-widest text-[#d8232a] underline underline-offset-2"
                      >
                        Retract
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {/* fix checklist */}
              <div className="mt-7 flex flex-wrap items-baseline justify-between gap-2">
                <p className="label text-[#1d3fd1]">The fix — checklist</p>
                <p className="font-mono2 text-xs font-bold uppercase tracking-widest">
                  {progress.done}/{progress.total} done
                </p>
              </div>
              <div className="mt-2 h-2.5 border-[1.5px] border-[#101014] bg-[#ececf4]" aria-hidden>
                <div
                  className={"h-full transition-all duration-500 " + (progress.complete ? "bg-[#1d7a3a]" : "bg-[#1d3fd1]")}
                  style={{ width: progress.pct + "%" }}
                />
              </div>
              <ol className="mt-3 space-y-2">
                {result.fixSteps.map((step, i) => {
                  const done = doneSteps.includes(i);
                  return (
                    <li key={step} className="flex items-start gap-3 border-[1.5px] border-[#101014] bg-white p-3">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={done}
                        aria-label={"Mark step " + (i + 1) + (done ? " not done" : " done")}
                        onClick={() => setDoneSteps(toggleStep(doneSteps, i))}
                        className={"mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border-[1.5px] border-[#101014] font-black " +
                          (done ? "bg-[#1d7a3a] text-white" : "bg-[#fbfbf8] text-transparent")}
                      >
                        ✓
                      </button>
                      <span className={"flex-1 leading-6 " + (done ? "text-[#5a5a60] line-through" : "")}>
                        <span className="font-mono2 mr-2 text-xs font-bold text-[#1d3fd1]">{i + 1}.</span>
                        {step}
                      </span>
                      <button
                        onClick={() => copyText(step, "step" + i)}
                        className="font-mono2 shrink-0 text-[11px] font-semibold uppercase tracking-widest text-[#5a5a60] underline underline-offset-2 hover:text-[#1d3fd1]"
                      >
                        {copied === "step" + i ? "Copied ✓" : "Copy"}
                      </button>
                    </li>
                  );
                })}
              </ol>
              {result.fixCode && (
                <>
                  <pre className="code-block mt-4">{result.fixCode}</pre>
                  <button onClick={() => copyText(result.fixCode!, "code")} className="btn-ghost mt-3">
                    {copied === "code" ? "Copied ✓" : "Copy fix code"}
                  </button>
                </>
              )}

              {/* verdict */}
              <div className="mt-7 border-[3px] border-[#101014] bg-[#ececf4] p-5">
                <p className="label">Verdict — {caseNumber}</p>
                <p className="mt-2 leading-7">
                  {ranked[0] ? (
                    <>
                      Prime suspect: <strong>{ranked[0].title}</strong> at{" "}
                      <strong>{ranked[0].weight}%</strong>
                      {answeredCount > 0
                        ? " after " + answeredCount + " interrogation answer" + (answeredCount === 1 ? "" : "s") + "."
                        : " on pattern evidence alone — answer the interrogation to narrow it further."}
                    </>
                  ) : (
                    "No suspect identified yet."
                  )}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {!solved ? (
                    <button onClick={markFixed} className="btn-primary">Fixed it — close the case ✓</button>
                  ) : (
                    <span className="font-black uppercase text-[#1d7a3a]">Case closed. Solved. 🎉</span>
                  )}
                  <button
                    onClick={() => copyText(
                      buildVerdictSummary({ caseNumber, explanation: result, ranked, answeredCount, solved }),
                      "verdict",
                    )}
                    className="btn-ghost"
                  >
                    {copied === "verdict" ? "Copied ✓" : "Copy verdict summary"}
                  </button>
                </div>
              </div>

              <p className="mt-6 border-t-[1.5px] border-[#101014] pt-4 text-sm leading-6">
                <span className="font-black uppercase">Prevent it: </span>{result.prevention}
              </p>
            </>
          ) : (
            <div className="mt-4 leading-7 text-[#2c2c32]">
              <p>
                Your case file opens here as you type: the evidence gets highlighted, suspects are
                ranked, and a short interrogation narrows them down before you touch any code.
              </p>
              <ol className="mt-4 list-decimal space-y-1.5 pl-5">
                <li>Paste or describe the error</li>
                <li>Click the highlighted evidence to see why it matters</li>
                <li>Answer 2–3 questions — watch suspects get eliminated</li>
                <li>Work the fix checklist, then close the case</li>
              </ol>
              <p className="mt-4">
                Closed and open cases live in{" "}
                <Link href="/saved" className="font-bold underline underline-offset-2">Saved</Link>{" "}
                ({saved.length} so far).
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
