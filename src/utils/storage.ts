let failed = false;
const fallback = new Map<string, string | null>();

export function storageFailed() {
  return failed;
}

function reportFailure() {
  if (failed) return;
  failed = true;
  queueMicrotask(() => window.dispatchEvent(new Event('gradfluxo-storage-error')));
}

export function read(key: string) {
  if (fallback.has(key)) return fallback.get(key) ?? null;
  try {
    return localStorage.getItem(key);
  } catch {
    reportFailure();
    return null;
  }
}

export function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    fallback.delete(key);
  } catch {
    fallback.set(key, value);
    reportFailure();
  }
}
