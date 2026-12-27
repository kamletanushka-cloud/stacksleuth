"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { exampleForPattern, PATTERNS } from "../../lib/engine";

export default function LibraryPage() {
  const [query, setQuery] = useState("");
  const categories = useMemo(() => Array.from(new Set(PATTERNS.map((p) => p.category))), []);
  const filtered = PATTERNS.filter((p) =>
    (p.title + " " + p.category + " " + p.plain).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="label text-[#1d3fd1]">Reference index</p>
      <h1 className="mt-3 text-5xl font-black uppercase tracking-tighter sm:text-6xl">Error library</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#2c2c32]">
        Every pattern StackSleuth recognises — {PATTERNS.length} across Python, JavaScript, React/Next.js,
        npm, git, SQL and HTTP. Search by symptom, not just by name — then open any pattern as a live investigation with a worked example.
      </p>
      <input
        className="field mt-6 max-w-xl"
        placeholder="Search: undefined, port, merge, CORS, module…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {categories.map((category) => {
        const items = filtered.filter((p) => p.category === category);
        if (!items.length) return null;
        return (
          <section key={category} className="mt-12">
            <h2 className="border-b-[3px] border-[#101014] pb-2 text-3xl font-black uppercase tracking-tight">{category}</h2>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {items.map((p, i) => (
                <article key={p.id} className="panel p-5">
                  <p className="font-mono2 text-xs text-[#5a5a60]">{category.toUpperCase()} / {String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-1 text-xl font-black leading-snug">{p.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#2c2c32]">{p.plain}</p>
                  <p className="mt-3 text-sm leading-6"><span className="font-black uppercase">Fix: </span>{p.fixSteps[0]}.</p>
                  <Link
                    href={"/?q=" + encodeURIComponent(exampleForPattern(p.id))}
                    className="font-mono2 mt-4 inline-block border-[1.5px] border-[#101014] bg-[#fbfbf8] px-3 py-2 text-xs font-bold uppercase tracking-widest hover:bg-[#1d3fd1] hover:text-white"
                  >
                    Investigate an example →
                  </Link>
                </article>
              ))}
            </div>
          </section>
        );
      })}
      {filtered.length === 0 && <p className="mt-8">No pattern matches that search. Try “undefined”, “port” or “merge”.</p>}
    </main>
  );
}
