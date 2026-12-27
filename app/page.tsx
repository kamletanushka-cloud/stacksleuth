"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { explain, PATTERNS, SAMPLES, type Explanation } from "../lib/engine";
import { loadSaved, saveError, type SavedError } from "../lib/store";

export default function Home() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"plain" | "senior">("plain");
  const [saved, setSaved] = useState<SavedError[]>([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => { setSaved(loadSaved()); }, []);
  const result: Explanation | null = useMemo(() => (input.trim() ? explain(input) : null), [input]);

  function save() {
    if (!result || !input.trim()) return;
    const entry: SavedError = {
      id: String(Date.now()),
      input: input.slice(0, 400),
      title: result.title,
      category: result.category,
      at: new Date().toLocaleString("en-IN"),
    };
    setSaved(saveError(entry));
    setNotice("Saved. " + (saved.length + 1) + " explanation(s) in Saved.");
  }

  async function copyFix() {
    if (!result?.fixCode) return;
    try {
      await navigator.clipboard.writeText(result.fixCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="label text-[#1d3fd1]">Error explainer — {PATTERNS.length} patterns, zero API keys</p>
      <h1 className="mt-3 max-w-4xl text-5xl font-black uppercase leading-[0.95] tracking-tighter sm:text-7xl">
        What broke.<br />Why. <span className="text-[#1d3fd1]">Fix it.</span>
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-[#2c2c32]">
        Paste a traceback, a console error, an npm failure — or describe it in your own words.
        StackSleuth names the error class, ranks the likely causes with evidence, and gives the exact fix.
      </p>

      <section className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="panel p-6 sm:p-8">
          <p className="label">01 — The error</p>
          <textarea
            className="field font-mono2 mt-4 min-h-48 resize-y text-sm leading-6"
            placeholder={"Paste it verbatim:\nModuleNotFoundError: No module named 'pandas'\n\nOr describe it:\nmy app says cannot read properties of undefined when I click login"}
            value={input}
            onChange={(e) => { setInput(e.target.value); setNotice(""); }}
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button onClick={save} disabled={!result} className="btn-primary">Save explanation</button>
            <button onClick={() => { setInput(""); setNotice(""); }} className="btn-ghost">Clear</button>
            {notice && <span className="text-sm font-semibold text-[#1d3fd1]">{notice}</span>}
          </div>
          <p className="label mt-8">Try one</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SAMPLES.map((s) => (
              <button key={s.label} onClick={() => setInput(s.text)} className="font-mono2 border-[1.5px] border-[#101014] bg-[#fbfbf8] px-3 py-2 text-xs font-semibold uppercase tracking-widest hover:bg-[#1d3fd1] hover:text-white">
                {s.label}
              </button>
            ))}
          </div>
          <p className="mt-8 border-t-[1.5px] border-[#101014] pt-4 text-sm leading-6 text-[#2c2c32]">
            <span className="font-black text-[#d8232a]">Rule:</span> always paste errors verbatim.
            Paraphrasing deletes the exact keywords that identify the problem.
          </p>
        </div>

        <div className="panel p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="label">02 — Diagnosis</p>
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

              <p className="label mt-7 text-[#1d3fd1]">Likely causes, ranked</p>
              <ol className="mt-3 space-y-3">
                {result.causes.map((c, i) => (
                  <li key={c.title} className="flex gap-3 border-[1.5px] border-[#101014] bg-white p-3">
                    <span className="text-2xl font-black text-[#1d3fd1]">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="font-bold">{c.title}</span>
                      <span className="font-mono2 ml-2 text-[11px] uppercase tracking-widest text-[#5a5a60]">{c.likelihood}</span>
                      <span className="block text-sm text-[#5a5a60]">{c.evidence}</span>
                    </span>
                  </li>
                ))}
              </ol>

              <p className="label mt-7 text-[#1d3fd1]">The fix</p>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 leading-7">
                {result.fixSteps.map((s) => <li key={s}>{s}</li>)}
              </ol>
              {result.fixCode && (
                <>
                  <pre className="code-block mt-4">{result.fixCode}</pre>
                  <button onClick={copyFix} className="btn-ghost mt-3">{copied ? "Copied ✓" : "Copy fix"}</button>
                </>
              )}
              <p className="mt-6 border-t-[1.5px] border-[#101014] pt-4 text-sm leading-6">
                <span className="font-black uppercase">Prevent it: </span>{result.prevention}
              </p>
            </>
          ) : (
            <p className="mt-4 leading-7 text-[#2c2c32]">
              Your diagnosis appears here as you type — error class, ranked causes, fix steps with code,
              and how to prevent it next time. Save it and it stays in{" "}
              <Link href="/saved" className="font-bold underline underline-offset-2">Saved</Link> ({saved.length} so far).
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
