// Integração do ProgressProvider com o storage (auditoria #5 e #12): flush em pagehide e
// visibilitychange, evento storage (S15), cancelamento da gravação pendente em
// importar/zerar/restaurar e gravação suspensa quando a V2 danificada é a única cópia.
import { act, render, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { CONTENT } from "@/content";
import type { TopicId } from "@/domain/ids";
import type { Chapter } from "@/domain/lesson";
import {
  type AppStateV2,
  createDefaultState,
  STORAGE_KEY_V1,
  STORAGE_KEY_V2,
  STORAGE_KEY_V2_BACKUP,
  STORAGE_KEY_V2_CORRUPT,
} from "@/domain/state";
import { createMemoryStorage, createSafeStorage } from "@/infrastructure/storage/safeStorage";
import { SITE } from "@/test/site";
import {
  ProgressProvider,
  useProgress,
  useProgressActions,
  useProgressMeta,
} from "./ProgressProvider";
import { useLessonProgress } from "./useLessonProgress";

const NOW = "2026-12-18T12:00:00.000Z";
const TOPIC = "c-para-embarcados" as TopicId;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Api = ReturnType<typeof useProgressActions> & {
  state: () => AppStateV2;
  writesHeld: () => boolean;
};

function Probe({ api }: { api: Api }) {
  const actions = useProgressActions();
  const s = useProgress();
  const meta = useProgressMeta();
  Object.assign(api, actions, { state: () => s.app, writesHeld: () => meta.writesHeld });
  return <span data-testid="hydrated">{String(s.hydrated)}</span>;
}

function harness(initial: Record<string, string> = {}, failFor: string[] = []) {
  const mem = createMemoryStorage(initial);
  const writes: string[] = [];
  const spy: Storage = {
    get length() {
      return mem.length;
    },
    key: (i) => mem.key(i),
    getItem: (k) => mem.getItem(k),
    setItem: (k, v) => {
      if (failFor.includes(k)) {
        const e = new Error("cota");
        e.name = "QuotaExceededError";
        throw e;
      }
      if (k.startsWith("roadmap_ti_2026")) writes.push(k);
      mem.setItem(k, v);
    },
    removeItem: (k) => mem.removeItem(k),
    clear: () => mem.clear(),
  };
  const api = {} as Api;
  const utils = render(
    <ProgressProvider
      content={SITE}
      storageFactory={() => createSafeStorage(() => spy)}
      clock={() => NOW}
    >
      <Probe api={api} />
    </ProgressProvider>,
  );
  const v2 = (): AppStateV2 | null => {
    const raw = mem.getItem(STORAGE_KEY_V2);
    return raw ? (JSON.parse(raw) as AppStateV2) : null;
  };
  return { api, mem, writes, v2, utils };
}

async function hydrated(h: ReturnType<typeof harness>) {
  await waitFor(() => expect(h.utils.getByTestId("hydrated").textContent).toBe("true"));
}

const note = (s: AppStateV2 | null) => s?.topics[TOPIC]?.notes;

afterEach(() => {
  Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
});

describe("ProgressProvider × storage", () => {
  it("pagehide grava na hora o que está pendente no debounce", async () => {
    const h = harness();
    await hydrated(h);
    act(() => h.api.act({ type: "SET_TOPIC_NOTES", topicId: TOPIC, notes: "nota rapida" }));
    expect(note(h.v2())).toBeUndefined(); // ainda no debounce de 400 ms
    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    expect(note(h.v2())).toBe("nota rapida");
  });

  it("visibilitychange para hidden também faz flush", async () => {
    const h = harness();
    await hydrated(h);
    act(() => h.api.act({ type: "SET_TOPIC_NOTES", topicId: TOPIC, notes: "trocou de app" }));
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(note(h.v2())).toBe("trocou de app");
  });

  it("S15: evento storage da chave V1 é ignorado (nada muda, nada é gravado)", async () => {
    const h = harness();
    await hydrated(h);
    const before = h.api.state();
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", { key: STORAGE_KEY_V1, newValue: '{"app":"x"}' }),
      );
    });
    expect(h.api.state()).toBe(before);
    await wait(450);
    expect(h.writes).toEqual([]);
  });

  it("evento storage da V2 (outra aba) substitui o estado sem regravar", async () => {
    const h = harness();
    await hydrated(h);
    const other = createDefaultState(NOW);
    other.topics[TOPIC] = { status: "doing", checked: [], notes: "outra aba", updatedAt: NOW };
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", { key: STORAGE_KEY_V2, newValue: JSON.stringify(other) }),
      );
    });
    expect(note(h.api.state())).toBe("outra aba");
    await wait(450);
    expect(h.writes).toEqual([]);
  });

  it("importar cancela a gravação pendente e a próxima ação volta a ser salva", async () => {
    const h = harness();
    await hydrated(h);
    act(() => h.api.act({ type: "SET_TOPIC_NOTES", topicId: TOPIC, notes: "antes de importar" }));
    const imported = createDefaultState(NOW);
    imported.topics[TOPIC] = { status: "done", checked: [], notes: "importado", updatedAt: NOW };
    act(() => {
      h.api.replace(imported);
    });
    await wait(450); // o timer antigo dispararia aqui
    expect(note(h.v2())).toBe("importado");
    act(() => h.api.act({ type: "SET_TOPIC_NOTES", topicId: TOPIC, notes: "depois" }));
    await wait(450);
    expect(note(h.v2())).toBe("depois");
  });

  it("zerar cancela a gravação pendente", async () => {
    const h = harness({ [STORAGE_KEY_V2]: JSON.stringify(createDefaultState(NOW)) });
    await hydrated(h);
    act(() => h.api.act({ type: "SET_TOPIC_NOTES", topicId: TOPIC, notes: "vai sumir" }));
    act(() => {
      h.api.reset();
    });
    await wait(450);
    expect(h.v2()?.topics[TOPIC]).toBeUndefined();
    expect(h.mem.getItem(STORAGE_KEY_V2_BACKUP)).not.toBeNull();
  });

  it("restaurar cancela a gravação pendente", async () => {
    const backup = createDefaultState(NOW);
    backup.topics[TOPIC] = { status: "doing", checked: [], notes: "do backup", updatedAt: NOW };
    const h = harness({
      [STORAGE_KEY_V2]: JSON.stringify(createDefaultState(NOW)),
      [STORAGE_KEY_V2_BACKUP]: JSON.stringify(backup),
    });
    await hydrated(h);
    act(() => h.api.act({ type: "SET_TOPIC_NOTES", topicId: TOPIC, notes: "pendente" }));
    act(() => {
      expect(h.api.restore()).toBe(true);
    });
    await wait(450);
    expect(note(h.v2())).toBe("do backup");
  });

  it("V2 danificada sem cópia possível: nada grava até liberar", async () => {
    const corrupt = '{"version":2,"topics":{';
    const h = harness({ [STORAGE_KEY_V2]: corrupt }, [STORAGE_KEY_V2_CORRUPT]);
    await hydrated(h);
    expect(h.api.writesHeld()).toBe(true);
    expect(h.api.corruptCopies()).toEqual([{ key: STORAGE_KEY_V2, raw: corrupt }]);
    act(() => h.api.act({ type: "SET_TOPIC_NOTES", topicId: TOPIC, notes: "editando" }));
    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    await wait(450);
    expect(h.mem.getItem(STORAGE_KEY_V2)).toBe(corrupt);
    act(() => h.api.releaseWrites());
    expect(note(h.v2())).toBe("editando");
    expect(h.api.writesHeld()).toBe(false);
  });
});

describe("aulas em mais de uma aba", () => {
  const solve = (h: ReturnType<typeof harness>, exerciseId: string) =>
    act(() => h.api.act({ type: "SOLVE_EXERCISE", topicId: TOPIC, exerciseId }));
  const flush = () =>
    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
  /** Outra aba gravou `state` (o navegador avisa as demais pelo evento storage). */
  const otherTab = (h: ReturnType<typeof harness>, state: AppStateV2) => {
    const text = JSON.stringify(state);
    h.mem.setItem(STORAGE_KEY_V2, text);
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY_V2, newValue: text }));
    });
  };
  const solved = (s: AppStateV2 | null) => s?.lessons?.[TOPIC]?.solved;

  it("aba com o site antigo aberto regrava sem o campo: os exercícios não somem", async () => {
    const h = harness();
    await hydrated(h);
    solve(h, "primeiro");
    flush();
    const { lessons: _, ...old } = h.v2() ?? createDefaultState(NOW);
    old.topics[TOPIC] = {
      status: "doing",
      checked: [],
      notes: "escrita na aba antiga",
      updatedAt: NOW,
    };
    otherTab(h, old);
    expect(note(h.api.state())).toBe("escrita na aba antiga");
    expect(solved(h.api.state())).toEqual(["primeiro"]);
    solve(h, "segundo");
    flush();
    expect(solved(h.v2())).toEqual(["primeiro", "segundo"]);
    expect(note(h.v2())).toBe("escrita na aba antiga");
  });

  it("duas abas novas somam: a que recebe o estado continua dele", async () => {
    const h = harness();
    await hydrated(h);
    solve(h, "primeiro");
    flush();
    const other = h.v2() ?? createDefaultState(NOW);
    otherTab(h, {
      ...other,
      lessons: { [TOPIC]: { solved: ["da-outra", "primeiro"], updatedAt: NOW } },
    });
    solve(h, "segundo");
    flush();
    expect(solved(h.v2())).toEqual(["da-outra", "primeiro", "segundo"]);
  });

  it("zerar em outra aba, mesmo antiga, zera os exercícios aqui também", async () => {
    const h = harness();
    await hydrated(h);
    solve(h, "primeiro");
    flush();
    otherTab(h, createDefaultState(NOW));
    expect(solved(h.api.state())).toBeUndefined();
  });

  it("importar um arquivo de antes das aulas troca tudo, e 'restaurar' devolve", async () => {
    const h = harness();
    await hydrated(h);
    solve(h, "primeiro");
    flush();
    act(() => {
      h.api.replace(createDefaultState(NOW));
    });
    expect(solved(h.v2())).toBeUndefined();
    act(() => {
      h.api.restore();
    });
    expect(solved(h.api.state())).toEqual(["primeiro"]);
    expect(solved(h.v2())).toEqual(["primeiro"]);
  });
});

describe("useLessonProgress", () => {
  it("capítulo concluído = todos os subtópicos dele marcados; reabrir desmarca", async () => {
    const topic = CONTENT.topics.find((t) => t.id === TOPIC);
    if (!topic) throw new Error(TOPIC);
    const chapter = (covers: string[]): Chapter => ({ id: "c", title: "c", covers, blocks: [] });
    const [a, ...rest] = topic.subtopics.map((s) => s.id) as [string, ...string[]];
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ProgressProvider
        content={SITE}
        storageFactory={() => createSafeStorage(() => createMemoryStorage())}
      >
        {children}
      </ProgressProvider>
    );
    const { result } = renderHook(
      () => ({ lesson: useLessonProgress(TOPIC), app: useProgress().app }),
      { wrapper },
    );
    act(() => result.current.lesson.setChapterDone(chapter([a]), true));
    expect(result.current.lesson.isChapterDone(chapter([a]))).toBe(true);
    expect(result.current.lesson.isChapterDone(chapter([a, ...rest]))).toBe(false);
    expect(result.current.lesson.isChapterDone(chapter([]))).toBe(false);
    act(() => result.current.lesson.setChapterDone(chapter(rest), true));
    expect(result.current.app.topics[TOPIC]?.status).toBe("done");
    act(() => result.current.lesson.solve("x"));
    expect(result.current.lesson.solved.has("x")).toBe(true);
    expect(result.current.app.topics[TOPIC]?.status).toBe("done");
    act(() => result.current.lesson.setChapterDone(chapter([a]), false));
    expect(result.current.app.topics[TOPIC]?.status).toBe("doing");
    expect(result.current.app.topics[TOPIC]?.checked).toHaveLength(rest.length);
  });
});
