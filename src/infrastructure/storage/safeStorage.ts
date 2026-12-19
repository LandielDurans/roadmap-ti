// Acesso ao localStorage sempre em try/catch (iframe sandbox lança SecurityError até no getter).
export type StorageResult<T> =
  { ok: true; value: T } | { ok: false; reason: "indisponivel" | "cota" | "erro" };

export interface SafeStorage {
  available: boolean;
  get(key: string): StorageResult<string | null>;
  set(key: string, value: string): StorageResult<void>;
  remove(key: string): StorageResult<void>;
}

const PROBE_KEY = "__rt_probe__";

function reasonOf(error: unknown): "cota" | "erro" {
  const name = error instanceof Error ? error.name : "";
  return name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED" ? "cota" : "erro";
}

const defaultGetter = (): Storage => window.localStorage;

export function createSafeStorage(getStorage: () => Storage = defaultGetter): SafeStorage {
  let storage: Storage | null = null;
  try {
    storage = getStorage();
    storage.setItem(PROBE_KEY, "1");
    storage.removeItem(PROBE_KEY);
  } catch {
    storage = null;
  }
  if (!storage) {
    const no = { ok: false as const, reason: "indisponivel" as const };
    return { available: false, get: () => no, set: () => no, remove: () => no };
  }
  const s = storage;
  return {
    available: true,
    get(key) {
      try {
        return { ok: true, value: s.getItem(key) };
      } catch (e) {
        return { ok: false, reason: reasonOf(e) };
      }
    },
    set(key, value) {
      try {
        s.setItem(key, value);
        return { ok: true, value: undefined };
      } catch (e) {
        return { ok: false, reason: reasonOf(e) };
      }
    },
    remove(key) {
      try {
        s.removeItem(key);
        return { ok: true, value: undefined };
      } catch (e) {
        return { ok: false, reason: reasonOf(e) };
      }
    },
  };
}

/** Armazenamento em memória (testes e fallback). */
export function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => (map.has(k) ? (map.get(k) as string) : null),
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (k) => {
      map.delete(k);
    },
    setItem: (k, v) => {
      map.set(k, String(v));
    },
  };
}
