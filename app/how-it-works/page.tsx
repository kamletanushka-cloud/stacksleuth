import Link from "next/link";
import { PATTERNS } from "../../lib/engine";

export default function HowItWorksPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="label text-[#1d3fd1]">Methodology</p>
      <h1 className="mt-3 text-5xl font-black uppercase tracking-tighter sm:text-6xl">How it works</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#2c2c32]">
        StackSleuth is not paste-and-pray. Every error opens a case file and moves through five
        stages — reading the trace, classifying it, ranking suspects, interrogating you, and
        reaching a verdict you can copy, file and close.
      </p>

      <section className="panel mt-10 p-6 leading-7 sm:p-8">
        <h2 className="text-2xl font-black uppercase">1 · Evidence board</h2>
        <p className="mt-3 text-[#2c2c32]">
          Your pasted error is re-rendered with the exact tokens the diagnosis rests on highlighted:
          the <strong>error class</strong>, the <strong>pattern fingerprint</strong> phrase that matched,
          the <strong>file and line</strong>, and any <strong>named suspect</strong> in quotes. Click a
          highlight and it explains why that token matters — so you learn to read traces yourself,
          not just receive an answer.
        </p>
      </section>

      <section className="panel mt-8 p-6 leading-7 sm:p-8">
        <h2 className="text-2xl font-black uppercase">2 · Pattern engine, not guesswork</h2>
        <p className="mt-3 text-[#2c2c32]">
          The trace is matched against {PATTERNS.length} documented error patterns across Python,
          JavaScript, React/Next.js, npm, git, SQL and HTTP, with the most specific match winning.
          Causes start ranked by how often they are responsible, shown as suspicion bars with
          percentages. It runs entirely in your browser — no API key, no upload, works offline
          once loaded. Manually described errors register too.
        </p>
      </section>

      <section className="panel mt-8 p-6 leading-7 sm:p-8">
        <h2 className="text-2xl font-black uppercase">3 · Interrogation</h2>
        <p className="mt-3 text-[#2c2c32]">
          A static ranking is only a starting suspicion. StackSleuth then asks 1–3 branching
          questions specific to your error — “Does pip list show the package?”, “Does it crash on
          first load, then work?” — and every answer re-weights the suspects live: bars animate,
          the prime suspect sharpens, and eliminated causes are struck through. Retract any answer
          to re-run the ranking, or skip the interrogation entirely. Unknown errors get generic
          triage questions instead (worked before? one environment only? some inputs only?).
        </p>
      </section>

      <section className="panel mt-8 p-6 leading-7 sm:p-8">
        <h2 className="text-2xl font-black uppercase">4 · Fix checklist &amp; verdict</h2>
        <p className="mt-3 text-[#2c2c32]">
          Fix steps are an interactive checklist with progress (0/4 → 4/4), a copy button per step,
          and copyable fix code. Each case gets a case number and a verdict card — prime suspect,
          confidence after interrogation, fix and prevention — that copies as a plain-text summary
          for your notes or a teammate. “Fixed it” stamps the case SOLVED and files it in{" "}
          <Link href="/saved" className="font-bold underline underline-offset-2">Saved</Link>,
          where open and solved cases can be filtered, reopened and re-investigated.
        </p>
      </section>

      <section className="panel mt-8 p-6 leading-7 sm:p-8">
        <h2 className="text-2xl font-black uppercase">5 · Second opinion</h2>
        <p className="mt-3 text-[#2c2c32]">
          Two errors at once? Compare mode pastes a second error and judges whether they share a
          root cause (same pattern), are related (same family — one may be masking the other), or
          are separate cases entirely.
        </p>
      </section>

      <section className="panel mt-8 p-6 leading-7 sm:p-8">
        <h2 className="text-2xl font-black uppercase">When nothing matches</h2>
        <p className="mt-3 text-[#2c2c32]">
          Unknown errors still get a structured debugging plan — reproduce small, check what changed
          last, log the values, search the exact message — plus triage interrogation, instead of a
          blank page. An unmatched error is a library gap, not a dead end.
        </p>
      </section>

      <section className="panel mt-8 p-6 leading-7 sm:p-8">
        <h2 className="text-2xl font-black uppercase">Limitations</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[#2c2c32]">
          <li>Percentages are suspicion shares from pattern frequency plus your answers — not measured probabilities.</li>
          <li>It explains error classes; it cannot see your files, so it cannot point at your exact line of logic.</li>
          <li>Fix snippets are templates: adapt names, paths and versions to your project.</li>
          <li>Saved cases live in this browser only; export them from <Link href="/saved" className="font-bold underline underline-offset-2">Saved</Link> to keep a copy.</li>
        </ul>
      </section>
    </main>
  );
}
