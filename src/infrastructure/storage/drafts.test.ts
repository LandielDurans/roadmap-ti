import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createDefaultState,
  STORAGE_KEY_DRAFTS,
  STORAGE_KEY_V2,
  STORAGE_KEY_V2_BACKUP,
} from "@/domain/state";
import { createDraftStore, DRAFT_MAX, DRAFTS_TOTAL_MAX } from "./drafts";
import { replaceState, saveState } from "./persistence";
import { createMemoryStorage, createSafeStorage } from "./safeStorage";

const NOW = "2026-12-25T10:00:00.000Z";
const items = (mem: Storage) =>
  Object.keys(JSON.parse(mem.getItem(STORAGE_KEY_DRAFTS) ?? '{"items":{}}').items);

function setup(mem = createMemoryStorage()) {
  let now = 0;
  const open = () =>
    createDraftStore(
      () => createSafeStorage(() => mem),
      () => ++now,
    );
  return { mem, open, drafts: open() };
}
/** Armazenamento com teto de caracteres, como o do navegador. */
function limited(max: number) {
  const mem = createMemoryStorage();
  const size = () =>
    Array.from({ length: mem.length }, (_, i) => mem.getItem(mem.key(i) ?? "") ?? "").join("")
      .length;
  return Object.assign(Object.create(mem) as Storage, {
    getItem: mem.getItem,
    removeItem: mem.removeItem,
    setItem: (k: string, v: string) => {
      if (size() - (mem.getItem(k)?.length ?? 0) + v.length > max) {
        const e = new Error("cota");
        e.name = "QuotaExceededError";
        throw e;
      }
      mem.setItem(k, v);
    },
  });
}

describe("rascunhos", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("vale na hora, grava quando a pessoa para de digitar e volta na próxima visita", () => {
    const { mem, open, drafts } = setup();
    drafts.set("t/e", "int x");
    drafts.set("t/e", "int x = 1;");
    expect(drafts.get("t/e")).toBe("int x = 1;");
    expect(mem.getItem(STORAGE_KEY_DRAFTS)).toBeNull();
    vi.advanceTimersByTime(400);
    expect(open().get("t/e")).toBe("int x = 1;");
    expect(open().get("t/outro")).toBeNull();
    expect(mem.getItem(STORAGE_KEY_V2)).toBeNull();
  });

  it("flush grava já (fechar a aba)", () => {
    const { open, drafts } = setup();
    drafts.set("t/e", "x");
    drafts.flush();
    expect(open().get("t/e")).toBe("x");
  });

  it("duas abas escrevendo em exercícios diferentes não apagam uma à outra", () => {
    const { mem, open, drafts } = setup();
    const other = open();
    expect(other.get("t/b")).toBeNull();
    drafts.set("t/a", "da primeira");
    drafts.flush();
    other.set("t/b", "da segunda");
    other.flush();
    expect(items(mem).sort()).toEqual(["t/a", "t/b"]);
  });

  it("passou do total: saem os mais antigos", () => {
    const { mem, open, drafts } = setup();
    const n = Math.ceil(DRAFTS_TOTAL_MAX / DRAFT_MAX) + 3;
    for (let i = 0; i < n; i++) drafts.set(`t/e${i}`, "x".repeat(DRAFT_MAX));
    drafts.set("t/e0", "editado por último");
    drafts.flush();
    const kept = items(mem);
    expect(kept).toContain("t/e0");
    expect(kept).toContain(`t/e${n - 1}`);
    expect(kept).not.toContain("t/e1");
    expect(mem.getItem(STORAGE_KEY_DRAFTS)?.length).toBeLessThan(DRAFTS_TOTAL_MAX * 1.05);
    expect(open().get("t/e0")).toBe("editado por último");
  });

  it("um rascunho grande demais não substitui o último que cabia", () => {
    const { open, drafts } = setup();
    drafts.set("t/e", "cabe");
    drafts.flush();
    drafts.set("t/e", "x".repeat(DRAFT_MAX + 1));
    drafts.flush();
    expect(drafts.get("t/e")).toHaveLength(DRAFT_MAX + 1);
    expect(open().get("t/e")).toBe("cabe");
  });

  it("dados estragados ou estranhos na chave não quebram", () => {
    for (const raw of [
      "{",
      "[]",
      '{"items":[]}',
      '{"items":{"t/e":3,"t/f":{"text":1,"at":1},"__proto__":{"text":"x","at":1}}}',
    ]) {
      const { drafts } = setup(createMemoryStorage({ [STORAGE_KEY_DRAFTS]: raw }));
      expect(drafts.get("t/e")).toBeNull();
      expect(drafts.get("t/f")).toBeNull();
      drafts.set("t/e", "novo");
      drafts.flush();
      expect(drafts.get("t/e")).toBe("novo");
    }
  });

  it("armazenamento bloqueado: funciona só na memória", () => {
    const drafts = createDraftStore(() =>
      createSafeStorage(() => {
        throw new Error("SecurityError");
      }),
    );
    drafts.set("t/e", "x");
    vi.advanceTimersByTime(1000);
    drafts.flush();
    expect(drafts.get("t/e")).toBe("x");
  });

  it("espaço cheio: o progresso entra e os rascunhos cedem o lugar", () => {
    const mem = limited(3000);
    const storage = createSafeStorage(() => mem);
    mem.setItem(STORAGE_KEY_DRAFTS, "x".repeat(2800));
    const state = createDefaultState(NOW);
    expect(saveState(storage, state).ok).toBe(true);
    expect(mem.getItem(STORAGE_KEY_DRAFTS)).toBeNull();
    // Importar: o backup também passa na frente.
    mem.setItem(STORAGE_KEY_DRAFTS, "x".repeat(2600));
    expect(replaceState(storage, state).ok).toBe(true);
    expect(mem.getItem(STORAGE_KEY_V2_BACKUP)).not.toBeNull();
  });

  it("se nem assim couber, o rascunho fica onde estava", () => {
    const mem = limited(200);
    const storage = createSafeStorage(() => mem);
    mem.setItem(STORAGE_KEY_DRAFTS, "x".repeat(100));
    expect(saveState(storage, createDefaultState(NOW))).toEqual({ ok: false, reason: "cota" });
    expect(mem.getItem(STORAGE_KEY_DRAFTS)).toHaveLength(100);
  });
});
