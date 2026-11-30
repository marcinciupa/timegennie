// What a visitor typed before signing in. The email link usually opens in a new tab, so it has to outlive this one.
// One hour: long enough for the 30-minute link, short enough not to greet the next person on a shared computer.
const KEY = "gt-draft";
const MAX_AGE = 60 * 60 * 1000;

export function saveDraft(data: object) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ path: location.pathname, at: Date.now(), data }));
  } catch {
    // Private mode or full storage: the form still works, it just won't survive the new tab.
  }
}

export function readDraft<T>(): T | null {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return d && d.path === location.pathname && Date.now() - d.at < MAX_AGE ? (d.data as T) : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Same as above.
  }
}
