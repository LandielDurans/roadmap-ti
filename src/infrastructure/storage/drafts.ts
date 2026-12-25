// Rascunhos dos exercícios (ADR 0011): o código e as respostas que a pessoa ainda está
// escrevendo. Ficam numa chave própria, com teto, fora do progresso e da exportação. Perder um
// rascunho é chato; perder progresso é grave: por isso nada aqui pode atrapalhar o estado.
import { STORAGE_KEY_DRAFTS } from "@/domain/state";
import { isPlainObject, parseJsonSafe } from "@/infrastructure/transfer/safeJson";
import type { SafeStorage } from "./safeStorage";

/** Teto de um rascunho, em caracteres. Acima disso ele vale só enquanto a página está aberta. */
export const DRAFT_MAX = 50_000;
/** Teto de todos somados: perto de um décimo do espaço que o navegador dá ao site. */
export const DRAFTS_TOTAL_MAX = 500_000;

interface Draft {
  text: string;
  /** Milissegundos da última edição: os mais antigos saem primeiro. */
  at: number;
}
type Drafts = Map<string, Draft>;

export interface DraftStore {
  get(key: string): string | null;
  /** Vale na hora para `get`; a gravação espera a pessoa parar de digitar. */
  set(key: string, text: string): void;
  flush(): void;
}

function read(storage: SafeStorage): Drafts {
  const out: Drafts = new Map();
  const saved = storage.get(STORAGE_KEY_DRAFTS);
  if (!saved.ok || saved.value === null) return out;
  const parsed = parseJsonSafe(saved.value);
  if (!parsed.ok || !isPlainObject(parsed.value) || !isPlainObject(parsed.value.items)) return out;
  for (const [key, d] of Object.entries(parsed.value.items))
    if (isPlainObject(d) && typeof d.text === "string" && typeof d.at === "number")
      out.set(key, { text: d.text, at: d.at });
  return out;
}

/** Os mais recentes que cabem no total. */
function newestThatFit(drafts: Drafts): Drafts {
  let total = 0;
  const newest = [...drafts].sort(([, a], [, b]) => b.at - a.at);
  return new Map(
    newest.filter(([key, d]) => {
      total += key.length + d.text.length;
      return total <= DRAFTS_TOTAL_MAX;
    }),
  );
}

export function createDraftStore(
  storageFactory: () => SafeStorage,
  clock: () => number = Date.now,
  delay = 400,
): DraftStore {
  let storage: SafeStorage | null = null;
  let memory: Drafts | null = null;
  const dirty = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | null = null;

  const open = () => {
    storage ??= storageFactory();
    return storage;
  };
  const loaded = () => {
    memory ??= read(open());
    return memory;
  };
  const flush = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    if (dirty.size === 0) return;
    // Relê antes de gravar: outra aba pode ter guardado rascunhos de outros exercícios.
    const next = read(open());
    for (const key of dirty) {
      const d = loaded().get(key);
      if (d && d.text.length <= DRAFT_MAX) next.set(key, d);
    }
    const items = Object.fromEntries(newestThatFit(next));
    // Se não couber (cota), o rascunho continua na memória e a próxima edição tenta de novo.
    if (open().set(STORAGE_KEY_DRAFTS, JSON.stringify({ version: 1, items })).ok) dirty.clear();
  };
  return {
    get: (key) => loaded().get(key)?.text ?? null,
    set(key, text) {
      loaded().set(key, { text, at: clock() });
      dirty.add(key);
      if (timer) clearTimeout(timer);
      timer = setTimeout(flush, delay);
    },
    flush,
  };
}
