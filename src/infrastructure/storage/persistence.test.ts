import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createDefaultState,
  STORAGE_KEY_V1,
  STORAGE_KEY_V2,
  STORAGE_KEY_V2_BACKUP,
  STORAGE_KEY_V2_CORRUPT,
} from "@/domain/state";
import { migrateV1 } from "@/infrastructure/migration/migrateV1";
import { inputText, legacyContent, NOW, SENSITIVE_MARKER } from "@/test/fixtures/migration";
import {
  createPersister,
  loadState,
  preserveCorrupt,
  previewV1Reimport,
  readCorruptCopies,
  replaceState,
  resetState,
  restoreBackup,
  saveState,
  V1WriteForbiddenError,
  writeKey,
} from "./persistence";
import { createMemoryStorage, createSafeStorage } from "./safeStorage";

const content = legacyContent();
const KEYS = [STORAGE_KEY_V1, STORAGE_KEY_V2, STORAGE_KEY_V2_BACKUP, STORAGE_KEY_V2_CORRUPT];

/** Storage em memória com registro de escritas e falhas injetáveis. */
function setup(initial: Record<string, string>, opts: { failFor?: string[] } = {}) {
  const mem = createMemoryStorage(initial);
  const writes: string[] = [];
  const removes: string[] = [];
  let cleared = false;
  const spy: Storage = {
    get length() {
      return mem.length;
    },
    key: (i) => mem.key(i),
    getItem: (k) => mem.getItem(k),
    setItem: (k, v) => {
      if (opts.failFor?.includes(k)) {
        const e = new Error("cota");
        e.name = "QuotaExceededError";
        throw e;
      }
      if (KEYS.includes(k)) writes.push(k);
      mem.setItem(k, v);
    },
    removeItem: (k) => {
      if (KEYS.includes(k)) removes.push(k);
      mem.removeItem(k);
    },
    clear: () => {
      cleared = true;
      mem.clear();
    },
  };
  const storage = createSafeStorage(() => spy);
  const v1Before = initial[STORAGE_KEY_V1] ?? null;
  return {
    mem,
    storage,
    writes,
    assertInvariant() {
      expect(writes).not.toContain(STORAGE_KEY_V1);
      expect(removes).not.toContain(STORAGE_KEY_V1);
      expect(cleared).toBe(false);
      expect(mem.getItem(STORAGE_KEY_V1)).toBe(v1Before);
    },
  };
}

const consoleCalls: string[] = [];
beforeEach(() => {
  consoleCalls.length = 0;
  for (const m of ["log", "info", "warn", "error", "debug"] as const) {
    vi.spyOn(console, m).mockImplementation((...args: unknown[]) => {
      consoleCalls.push(args.map(String).join(" "));
    });
  }
});
afterEach(() => {
  vi.restoreAllMocks();
  expect(consoleCalls.join("\n")).not.toContain(SENSITIVE_MARKER);
});

const V1_02 = inputText("02-v1-parcial-storage");
const V1_03 = inputText("03-v1-completo-export");
const V2_09 = inputText("09-ja-v2-bruto");

describe("persistência — cenários S1–S15 (03 §3.6)", () => {
  it("S1 storage vazio → padrão, sem gravar", () => {
    const t = setup({});
    const r = loadState(t.storage, content, NOW);
    expect(r.state).toEqual(createDefaultState(NOW));
    expect(r.persistence).toBe("ok");
    expect(t.writes).toEqual([]);
    expect(r.migrateCalled).toBe(false);
    expect(r.notices).toEqual([]);
    t.assertInvariant();
  });

  it("S2 só v1 válida → migra e grava V2", () => {
    const t = setup({ [STORAGE_KEY_V1]: V1_02 });
    const r = loadState(t.storage, content, NOW);
    const expected = migrateV1(JSON.parse(V1_02), content, NOW).state;
    expect(r.state).toEqual(expected);
    expect(t.writes).toEqual([STORAGE_KEY_V2]);
    expect(t.mem.getItem(STORAGE_KEY_V2)).toBe(JSON.stringify(expected));
    expect(r.notices[0]?.kind).toBe("migracao-concluida");
    expect(JSON.stringify(r.notices)).not.toContain("Reler");
    t.assertInvariant();

    // S10: segunda carga usa a V2 e não migra de novo
    const t2 = setup({
      [STORAGE_KEY_V1]: V1_02,
      [STORAGE_KEY_V2]: t.mem.getItem(STORAGE_KEY_V2) ?? "",
    });
    const r2 = loadState(t2.storage, content, NOW);
    expect(r2.migrateCalled).toBe(false);
    expect(r2.state.migratedFrom?.version).toBe(1);
    expect(t2.writes).toEqual([]);
    t2.assertInvariant();
  });

  it("S3 v2 válida e v1 presentes → v2 vence", () => {
    const t = setup({ [STORAGE_KEY_V2]: V2_09, [STORAGE_KEY_V1]: V1_03 });
    const r = loadState(t.storage, content, NOW);
    expect(r.state).toEqual(JSON.parse(V2_09));
    expect(r.migrateCalled).toBe(false);
    expect(t.writes).toEqual([]);
    expect(r.hasV1).toBe(true);
    t.assertInvariant();
  });

  it("S4 v2 corrompida + v1 válida → cópia _corrupt e migração", () => {
    const corrupt = '{"version":2,"topics":{';
    const t = setup({ [STORAGE_KEY_V2]: corrupt, [STORAGE_KEY_V1]: V1_02 });
    const r = loadState(t.storage, content, NOW);
    expect(t.writes).toEqual([STORAGE_KEY_V2_CORRUPT, STORAGE_KEY_V2]);
    expect(t.mem.getItem(STORAGE_KEY_V2_CORRUPT)).toBe(corrupt);
    expect(r.migrateCalled).toBe(true);
    expect(r.notices.map((n) => n.kind)).toEqual(["v2-corrompida-recuperada-da-v1"]);
    t.assertInvariant();
  });

  it("S5 v2 corrompida sem v1 → padrão + _corrupt", () => {
    const t = setup({ [STORAGE_KEY_V2]: "nao-e-json" });
    const r = loadState(t.storage, content, NOW);
    expect(r.state).toEqual(createDefaultState(NOW));
    expect(t.writes).toEqual([STORAGE_KEY_V2_CORRUPT]);
    expect(r.notices.map((n) => n.kind)).toEqual(["v2-corrompida"]);
    t.assertInvariant();
  });

  it("S6 v1 ilegível → padrão, nada gravado, banner", () => {
    const t = setup({ [STORAGE_KEY_V1]: inputText("06-json-invalido") });
    const r = loadState(t.storage, content, NOW);
    expect(r.state).toEqual(createDefaultState(NOW));
    expect(t.writes).toEqual([]);
    expect(r.migrateCalled).toBe(false);
    expect(r.notices.map((n) => n.kind)).toEqual(["v1-ilegivel"]);
    t.assertInvariant();
  });

  it("S7 v1 com raiz rejeitada → padrão + banner", () => {
    const t = setup({ [STORAGE_KEY_V1]: '{"topics":1}' });
    const r = loadState(t.storage, content, NOW);
    expect(r.migrateCalled).toBe(true);
    expect(t.writes).toEqual([]);
    expect(r.notices.map((n) => n.kind)).toEqual(["v1-ilegivel"]);
    t.assertInvariant();
  });

  it("S8 localStorage lança SecurityError → memória, sem exceção", () => {
    const storage = createSafeStorage(() => {
      const e = new Error("bloqueado");
      e.name = "SecurityError";
      throw e;
    });
    const r = loadState(storage, content, NOW);
    expect(storage.available).toBe(false);
    expect(r.persistence).toBe("memoria");
    expect(r.state).toEqual(createDefaultState(NOW));
  });

  it("S9 falha ao gravar a v2 migrada → estado em memória, persistência erro", () => {
    const t = setup({ [STORAGE_KEY_V1]: V1_03 }, { failFor: [STORAGE_KEY_V2] });
    const r = loadState(t.storage, content, NOW);
    expect(r.persistence).toBe("erro");
    expect(r.state.topics["debug-profissional"]?.status).toBe("done");
    expect(t.mem.getItem(STORAGE_KEY_V2)).toBeNull();
    t.assertInvariant();
  });

  it("S10 segunda carga no MESMO storage usa a V2 e não chama migrateV1", () => {
    const t = setup({ [STORAGE_KEY_V1]: V1_03 });
    const r1 = loadState(t.storage, content, NOW);
    expect(r1.migrateCalled).toBe(true);
    expect(t.writes).toEqual([STORAGE_KEY_V2]);
    const r2 = loadState(t.storage, content, "2027-01-01T00:00:00.000Z");
    expect(r2.migrateCalled).toBe(false);
    expect(r2.notices).toEqual([]);
    expect(r2.state).toEqual(r1.state);
    expect(t.writes).toEqual([STORAGE_KEY_V2]); // nada novo gravado
    t.assertInvariant();
  });

  it("V2 corrompida e a cópia _corrupt falha (cota) → sem migrar, sem gravar, holdWrites", () => {
    const corrupt = '{"version":2,"topics":{';
    const t = setup(
      { [STORAGE_KEY_V2]: corrupt, [STORAGE_KEY_V1]: V1_02 },
      { failFor: [STORAGE_KEY_V2_CORRUPT] },
    );
    const r = loadState(t.storage, content, NOW);
    expect(r.holdWrites).toBe(true);
    expect(r.persistence).toBe("erro");
    expect(r.migrateCalled).toBe(false);
    expect(r.notices.map((n) => n.kind)).toEqual(["v2-corrompida-sem-copia"]);
    expect(t.writes).toEqual([]);
    expect(t.mem.getItem(STORAGE_KEY_V2)).toBe(corrupt); // a única cópia continua lá
    expect(readCorruptCopies(t.storage, true)).toEqual([{ key: STORAGE_KEY_V2, raw: corrupt }]);
    t.assertInvariant();
  });

  it("segunda corrupção não apaga a primeira cópia _corrupt", () => {
    const first = "primeira-copia-danificada";
    const second = '{"version":2,';
    const t = setup({ [STORAGE_KEY_V2_CORRUPT]: first, [STORAGE_KEY_V2]: second });
    const r = loadState(t.storage, content, NOW);
    expect(t.mem.getItem(STORAGE_KEY_V2_CORRUPT)).toBe(first);
    expect(t.mem.getItem(STORAGE_KEY_V2)).toBe(second);
    expect(r.holdWrites).toBe(true);
    expect(t.writes).toEqual([]);
    expect(readCorruptCopies(t.storage, true).map((c) => c.raw)).toEqual([first, second]);
    // mesma cópia já guardada → segue normalmente
    expect(preserveCorrupt(t.storage, first)).toBe(true);
    t.assertInvariant();
  });

  it("S11 corrida entre abas: V2 surge antes da gravação → ela vence", () => {
    const t = setup({ [STORAGE_KEY_V1]: V1_02 });
    const original = t.storage.get.bind(t.storage);
    let calls = 0;
    t.storage.get = (key: string) => {
      if (key === STORAGE_KEY_V2) {
        calls++;
        if (calls >= 2) return { ok: true, value: V2_09 };
      }
      return original(key);
    };
    const r = loadState(t.storage, content, NOW);
    expect(r.state).toEqual(JSON.parse(V2_09));
    expect(t.writes).toEqual([]);
    t.assertInvariant();
  });

  it("S12 reimportar da versão anterior: prévia sem gravar; confirmar grava backup + V2", () => {
    const t = setup({ [STORAGE_KEY_V2]: V2_09, [STORAGE_KEY_V1]: V1_03 });
    const preview = previewV1Reimport(t.storage, content, NOW);
    expect(preview?.ok).toBe(true);
    expect(t.writes).toEqual([]);
    expect(JSON.stringify(preview?.ok ? preview.warnings : [])).not.toContain(SENSITIVE_MARKER);
    if (!preview?.ok) return;
    replaceState(t.storage, preview.state);
    expect(t.writes).toEqual([STORAGE_KEY_V2_BACKUP, STORAGE_KEY_V2]);
    expect(t.mem.getItem(STORAGE_KEY_V2_BACKUP)).toBe(V2_09);
    t.assertInvariant();
  });

  it("S13 reset: backup + padrão gravado (não remove V2)", () => {
    const t = setup({ [STORAGE_KEY_V2]: V2_09, [STORAGE_KEY_V1]: V1_03 });
    const { state } = resetState(t.storage, NOW);
    expect(t.writes).toEqual([STORAGE_KEY_V2_BACKUP, STORAGE_KEY_V2]);
    expect(t.mem.getItem(STORAGE_KEY_V2)).toBe(JSON.stringify(state));
    expect(loadState(t.storage, content, NOW).migrateCalled).toBe(false);
    t.assertInvariant();
  });

  it("S14 restaurar backup troca V2 ↔ V2_BACKUP", () => {
    const a = JSON.stringify(createDefaultState("2026-01-01T00:00:00.000Z"));
    const t = setup({ [STORAGE_KEY_V2]: a, [STORAGE_KEY_V2_BACKUP]: V2_09 });
    const r = restoreBackup(t.storage, content, NOW);
    expect(r.ok).toBe(true);
    expect(t.mem.getItem(STORAGE_KEY_V2)).toBe(V2_09);
    expect(t.mem.getItem(STORAGE_KEY_V2_BACKUP)).toBe(a);
    restoreBackup(t.storage, content, NOW);
    expect(t.mem.getItem(STORAGE_KEY_V2)).toBe(a);
    t.assertInvariant();
  });

  it("writeKey(V1) lança; saveState grava só V2", () => {
    const t = setup({});
    expect(() => writeKey(t.storage, STORAGE_KEY_V1, "x")).toThrow(V1WriteForbiddenError);
    saveState(t.storage, createDefaultState(NOW));
    expect(t.writes).toEqual([STORAGE_KEY_V2]);
  });

  it("debounce: várias mudanças → uma gravação; flush grava na hora", () => {
    vi.useFakeTimers();
    const saved: number[] = [];
    const results: boolean[] = [];
    const p = createPersister(
      (s) => {
        saved.push(s.plan.hoursPerWeek);
        return { ok: true, value: undefined };
      },
      (ok) => results.push(ok),
      400,
    );
    for (const h of [5, 6, 7])
      p.schedule({
        ...createDefaultState(NOW),
        plan: { ...createDefaultState(NOW).plan, hoursPerWeek: h },
      });
    vi.advanceTimersByTime(399);
    expect(saved).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(saved).toEqual([7]);
    p.schedule(createDefaultState(NOW));
    p.flush();
    expect(saved).toEqual([7, 10]);
    expect(results).toEqual([true, true]);
    vi.useRealTimers();
  });
});

describe("estado grande", () => {
  it("mais de 1 MB de anotações grava, reabre e volta igual (antes abria vazio)", () => {
    const { storage } = setup({});
    const topics = Object.fromEntries(
      content.topics
        .slice(0, 70)
        .map((t) => [
          t.id,
          { status: "doing" as const, checked: [], notes: "語".repeat(19_000), updatedAt: NOW },
        ]),
    );
    const state = { ...createDefaultState(NOW), topics };
    expect(new Blob([JSON.stringify(state)]).size).toBeGreaterThan(1024 * 1024);
    expect(saveState(storage, state).ok).toBe(true);
    const loaded = loadState(storage, content, NOW);
    expect(loaded.notices).toEqual([]);
    expect(loaded.state.topics).toEqual(topics);
  });
});
