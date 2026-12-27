export type CaseStatus = "open" | "solved";

export type SavedError = {
  id: string;
  input: string;
  title: string;
  category: string;
  at: string;
  /** Investigation state; older saved entries predate this and count as open. */
  status?: CaseStatus;
  caseNumber?: string;
  leadingCause?: string;
};

const KEY = "stacksleuth-saved-v1";

export function loadSaved(): SavedError[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SavedError[]) : [];
  } catch {
    return [];
  }
}

function write(items: SavedError[]) {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
}

export function saveError(entry: SavedError): SavedError[] {
  const existing = loadSaved();
  // Re-saving the same case updates it (e.g. open -> solved) instead of duplicating.
  const withoutSameCase = entry.caseNumber
    ? existing.filter((s) => s.caseNumber !== entry.caseNumber)
    : existing;
  const next = [entry, ...withoutSameCase].slice(0, 50);
  write(next);
  return next;
}

export function setSavedStatus(id: string, status: CaseStatus): SavedError[] {
  const next = loadSaved().map((s) => (s.id === id ? { ...s, status } : s));
  write(next);
  return next;
}

export function deleteSaved(id: string): SavedError[] {
  const next = loadSaved().filter((s) => s.id !== id);
  write(next);
  return next;
}

export function clearSaved() {
  write([]);
}
