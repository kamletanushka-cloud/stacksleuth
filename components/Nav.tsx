"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "01 Explainer" },
  { href: "/library", label: "02 Library" },
  { href: "/saved", label: "03 Saved" },
  { href: "/how-it-works", label: "04 Method" },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <header className="border-b-[1.5px] border-[#101014] bg-[#f4f4f0]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-baseline gap-3">
          <span className="text-3xl font-black uppercase tracking-tighter">Stack<span className="text-[#1d3fd1]">Sleuth</span></span>
          <span className="font-mono2 hidden text-[10px] uppercase tracking-[0.3em] text-[#5a5a60] sm:inline">Errors, explained</span>
        </Link>
        <nav className="flex flex-wrap gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={
                "font-mono2 px-3 py-2 text-xs font-semibold uppercase tracking-widest transition " +
                (pathname === l.href ? "bg-[#101014] text-[#f4f4f0]" : "text-[#101014] hover:bg-[#1d3fd1] hover:text-white")
              }
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
