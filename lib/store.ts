export type SavedError = {
  id: string;
  input: string;
  title: string;
  category: string;
  at: string;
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
  const next = [entry, ...loadSaved()].slice(0, 50);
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
