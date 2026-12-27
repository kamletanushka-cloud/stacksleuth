"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { clearSaved, deleteSaved, loadSaved, setSavedStatus, type CaseStatus, type SavedError } from "../../lib/store";

export default function SavedPage() {
  const [items, setItems] = useState<SavedError[]>([]);
  const [filter, setFilter] = useState<"all" | CaseStatus>("all");
  const statusOf = (item: SavedError): CaseStatus => item.status ?? "open";
  const visible = items.filter((item) => filter === "all" || statusOf(item) === filter);
  const solvedCount = items.filter((item) => statusOf(item) === "solved").length;
  useEffect(() => {
    // localStorage only exists client-side; hydrate after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(loadSaved());
  }, []);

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
        <strong>{items.length}</strong> case(s) remembered in this browser — {solvedCount} solved,{" "}
        {items.length - solvedCount} still open. Your personal case archive: the second time an error
        appears, you will recognise it in seconds.
      </p>

      {items.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex border-[1.5px] border-[#101014]">
            {(["all", "open", "solved"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={"font-mono2 px-3 py-2 text-xs font-semibold uppercase tracking-widest " +
                  (filter === f ? "bg-[#101014] text-[#f4f4f0]" : "bg-[#fbfbf8]")}
              >
                {f} ({f === "all" ? items.length : f === "solved" ? solvedCount : items.length - solvedCount})
              </button>
            ))}
          </div>
          <button onClick={exportJson} className="btn-ghost">Export JSON</button>
          <button onClick={() => { clearSaved(); setItems([]); }} className="btn-ghost text-[#d8232a]">Clear all</button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="panel mt-8 p-8">
          <p className="leading-7">
            Nothing saved yet. <Link href="/" className="font-bold underline underline-offset-2">Explain an error</Link> and
            press “File case in Saved” — it will be remembered here.
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-5">
          {visible.map((item, i) => (
            <li key={item.id} className="panel p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xl font-black">
                  <span className="font-mono2 mr-3 text-sm text-[#1d3fd1]">{String(i + 1).padStart(2, "0")}</span>
                  {item.title}
                  <span className={"font-mono2 ml-3 border-[1.5px] px-2 py-0.5 align-middle text-[11px] font-bold uppercase tracking-widest " +
                    (statusOf(item) === "solved"
                      ? "border-[#1d7a3a] text-[#1d7a3a]"
                      : "border-[#d8232a] text-[#d8232a]")}>
                    {statusOf(item)}
                  </span>
                </p>
                <p className="font-mono2 text-xs uppercase tracking-widest text-[#5a5a60]">
                  {item.caseNumber ? item.caseNumber + " · " : ""}{item.category} · {item.at}
                </p>
              </div>
              <pre className="font-mono2 mt-3 overflow-x-auto whitespace-pre-wrap border-[1.5px] border-[#101014] bg-white p-3 text-sm leading-6">{item.input}</pre>
              {item.leadingCause && (
                <p className="mt-2 text-sm text-[#2c2c32]">Prime suspect: <strong>{item.leadingCause}</strong></p>
              )}
              <div className="mt-3 flex flex-wrap gap-4">
                <button
                  onClick={() => setItems(setSavedStatus(item.id, statusOf(item) === "solved" ? "open" : "solved"))}
                  className="font-mono2 text-xs font-semibold uppercase tracking-widest text-[#1d3fd1]"
                >
                  {statusOf(item) === "solved" ? "Reopen case" : "Mark solved"}
                </button>
                <Link
                  href={"/?q=" + encodeURIComponent(item.input)}
                  className="font-mono2 text-xs font-semibold uppercase tracking-widest text-[#1d3fd1]"
                >
                  Re-investigate
                </Link>
                <button onClick={() => setItems(deleteSaved(item.id))} className="font-mono2 text-xs font-semibold uppercase tracking-widest text-[#d8232a]">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {items.length > 0 && visible.length === 0 && (
        <p className="panel mt-8 p-6 leading-7">No {filter} cases. Switch the filter above.</p>
      )}
    </main>
  );
}
