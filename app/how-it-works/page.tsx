import Link from "next/link";
import { PATTERNS } from "../../lib/engine";

export default function HowItWorksPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="label text-[#1d3fd1]">Methodology</p>
      <h1 className="mt-3 text-5xl font-black uppercase tracking-tighter sm:text-6xl">How it works</h1>

      <section className="panel mt-10 p-6 leading-7 sm:p-8">
        <h2 className="text-2xl font-black uppercase">Pattern engine, not guesswork</h2>
        <p className="mt-3 text-[#2c2c32]">
          StackSleuth matches your error against {PATTERNS.length} documented error patterns across Python,
          JavaScript, React/Next.js, npm, git, SQL and HTTP. Each match returns the same structured diagnosis:
          what broke in plain English (or senior shorthand), likely causes ranked by how often they are
          responsible, fix steps with copyable code, and prevention. File and line are extracted when present.
          It runs entirely in your browser — no API key, no upload, works offline once loaded.
        </p>
      </section>

      <section className="panel mt-8 p-6 leading-7 sm:p-8">
        <h2 className="text-2xl font-black uppercase">When nothing matches</h2>
        <p className="mt-3 text-[#2c2c32]">
          Unknown errors still get a structured debugging plan — reproduce small, check what changed last,
          log the values, search the exact message — instead of a blank page. An unmatched error is a
          library gap, not a dead end.
        </p>
      </section>

      <section className="panel mt-8 p-6 leading-7 sm:p-8">
        <h2 className="text-2xl font-black uppercase">Limitations</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[#2c2c32]">
          <li>Causes are ranked by frequency, not certainty — your codebase context decides.</li>
          <li>It explains error classes; it cannot see your files, so it cannot point at your exact line of logic.</li>
          <li>Fix snippets are templates: adapt names, paths and versions to your project.</li>
          <li>Saved explanations live in this browser only; export them from <Link href="/saved" className="font-bold underline underline-offset-2">Saved</Link> to keep a copy.</li>
        </ul>
      </section>
    </main>
  );
}
