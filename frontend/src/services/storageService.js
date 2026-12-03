const STORAGE_PREFIX = 'aakaar_v2_';


/**
 * Lightweight localStorage abstraction for Phase 2 frontend persistence.
 * In Phase 3-5, calls here will be swapped for FastAPI REST endpoints.
 */
export function loadStored(key, fallback) {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveStored(key, value) {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode failures cleanly
  }
}

export function clearAllStored() {
  try {
    Object.keys(window.localStorage)
      .filter((k) => k.startsWith(STORAGE_PREFIX))
      .forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage failures
  }
}
