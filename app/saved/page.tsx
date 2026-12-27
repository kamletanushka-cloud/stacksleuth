"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { clearSaved, deleteSaved, loadSaved, type SavedError } from "../../lib/store";

export default function SavedPage() {
  const [items, setItems] = useState<SavedError[]>([]);
  useEffect(() => { setItems(loadSaved()); }, []);

  function exportJson() {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "stacksleuth-saved-errors.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="label text-[#1d3fd1]">On this device</p>
      <h1 className="mt-3 text-5xl font-black uppercase tracking-tighter sm:text-6xl">Saved errors</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#2c2c32]">
        <strong>{items.length}</strong> explanation(s) remembered in this browser. Your personal error
        notebook — the second time an error appears, you will recognise it in seconds.
      </p>

      {items.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={exportJson} className="btn-ghost">Export JSON</button>
          <button onClick={() => { clearSaved(); setItems([]); }} className="btn-ghost text-[#d8232a]">Clear all</button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="panel mt-8 p-8">
          <p className="leading-7">
            Nothing saved yet. <Link href="/" className="font-bold underline underline-offset-2">Explain an error</Link> and
            press “Save explanation” — it will be remembered here.
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-5">
          {items.map((item, i) => (
            <li key={item.id} className="panel p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xl font-black">
                  <span className="font-mono2 mr-3 text-sm text-[#1d3fd1]">{String(i + 1).padStart(2, "0")}</span>
                  {item.title}
                </p>
                <p className="font-mono2 text-xs uppercase tracking-widest text-[#5a5a60]">{item.category} · {item.at}</p>
              </div>
              <pre className="font-mono2 mt-3 overflow-x-auto whitespace-pre-wrap border-[1.5px] border-[#101014] bg-white p-3 text-sm leading-6">{item.input}</pre>
              <button onClick={() => setItems(deleteSaved(item.id))} className="font-mono2 mt-3 text-xs font-semibold uppercase tracking-widest text-[#d8232a]">
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
