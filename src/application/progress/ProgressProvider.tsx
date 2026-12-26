"use client";
// Liga o store puro à persistência (02 §3.2–3.3, 03 §3.6): carrega no useEffect, grava com
// debounce, faz flush em pagehide/visibilitychange e escuta o evento `storage` de outras abas.
// Regra (auditoria #1): todo texto digitado vai ao store na hora; o único debounce é o do
// persister, que o flush de pagehide/visibilitychange esvazia. Nenhum componente guarda
// edição pendente fora do store.
// Regra (auditoria #5): importar/resetar/restaurar cancelam a gravação pendente, e o estado
// que eles gravam vira a "linha de base" (comparação por referência, sem flag skipSave).
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { AreaContent } from "@/domain/content";
import type { SiteIndex } from "@/domain/site-index";
import { type AppStateV2, STORAGE_KEY_V2, STORAGE_KEY_V2_BACKUP } from "@/domain/state";
import { nowIso } from "@/infrastructure/browser/environment";
import { createDraftStore, type DraftStore } from "@/infrastructure/storage/drafts";
import {
  createPersister,
  type LoadNotice,
  loadState,
  previewV1Reimport,
  readCorruptCopies,
  replaceState,
  resetState,
  restoreBackup,
  saveState,
} from "@/infrastructure/storage/persistence";
import { createSafeStorage, type SafeStorage } from "@/infrastructure/storage/safeStorage";
import type { ImportResult } from "@/infrastructure/transfer/importState";
import { parseJsonSafe } from "@/infrastructure/transfer/safeJson";
import { validateState } from "@/infrastructure/transfer/validateState";
import type { Action } from "./actions";
import { initialStoreState, type StoreState, storeReducer } from "./reducer";
import { createStore, type Store } from "./store";

/** Instante fixo para o estado pré-renderizado (evita divergência de hidratação). */
export const PRERENDER_NOW = "2026-01-01T00:00:00.000Z";

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type ActionInput = DistributiveOmit<Extract<Action, { now: string }>, "now">;

export interface ProgressMeta {
  storageAvailable: boolean;
  hasV1: boolean;
  hasBackup: boolean;
  notices: LoadNotice[];
  /** Gravação suspensa: a V2 danificada é a única cópia (auditoria #2). */
  writesHeld: boolean;
}

type Persister = ReturnType<typeof createPersister>;

interface Ctx {
  store: Store<StoreState, Action>;
  meta: ProgressMeta;
  act: (a: ActionInput) => void;
  replace: (state: AppStateV2) => boolean;
  reset: () => boolean;
  restore: () => boolean;
  previewV1: () => ImportResult | null;
  dismissNotice: (kind: LoadNotice["kind"]) => void;
  corruptCopies: () => { key: string; raw: string }[];
  releaseWrites: () => void;
  drafts: DraftStore;
  content: SiteIndex;
}

const ProgressCtx = createContext<Ctx | null>(null);
const defaultStorageFactory = () => createSafeStorage();

export function ProgressProvider({
  content,
  children,
  storageFactory = defaultStorageFactory,
  clock = nowIso,
}: {
  content: SiteIndex;
  children: ReactNode;
  storageFactory?: () => SafeStorage;
  clock?: () => string;
}) {
  const [store] = useState(() => createStore(storeReducer, initialStoreState(PRERENDER_NOW)));
  const [drafts] = useState(() => createDraftStore(storageFactory));
  const storageRef = useRef<SafeStorage | null>(null);
  const persisterRef = useRef<Persister | null>(null);
  /** Último `app` já gravado (ou deliberadamente não gravável); mudanças além dele agendam. */
  const baselineRef = useRef<AppStateV2 | null>(null);
  const holdRef = useRef(false);
  const factoryRef = useRef(storageFactory);
  const clockRef = useRef(clock);
  const [meta, setMeta] = useState<ProgressMeta>({
    storageAvailable: true,
    hasV1: false,
    hasBackup: false,
    notices: [],
    writesHeld: false,
  });

  useEffect(() => {
    const now = () => clockRef.current();
    const storage = factoryRef.current();
    storageRef.current = storage;
    const outcome = loadState(storage, content, now());
    holdRef.current = Boolean(outcome.holdWrites);
    baselineRef.current = outcome.state;
    store.dispatch({ type: "HYDRATE", state: outcome.state, persistence: outcome.persistence });
    setMeta({
      storageAvailable: storage.available,
      hasV1: outcome.hasV1,
      hasBackup: outcome.hasBackup,
      notices: outcome.notices,
      writesHeld: holdRef.current,
    });
    if (!storage.available) return;

    const persister = createPersister(
      (s) => saveState(storage, s),
      (ok) => {
        const want = ok ? "ok" : "erro";
        if (store.getState().persistence !== want)
          store.dispatch({ type: "SET_PERSISTENCE", persistence: want });
      },
    );
    persisterRef.current = persister;
    const unsub = store.subscribe(() => {
      const s = store.getState();
      if (!s.hydrated || s.app === baselineRef.current || holdRef.current) return;
      baselineRef.current = s.app;
      persister.schedule(s.app);
    });

    const flush = () => {
      persister.flush();
      drafts.flush();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY_V2_BACKUP) {
        setMeta((m) => ({ ...m, hasBackup: e.newValue !== null }));
        return;
      }
      if (e.key !== STORAGE_KEY_V2 || e.newValue === null) return;
      const p = parseJsonSafe(e.newValue);
      if (!p.ok) return;
      const v = validateState(p.value, content, now());
      if (!v.ok) return;
      persister.cancel();
      baselineRef.current = v.state;
      store.dispatch({ type: "REPLACE_STATE", state: v.state });
      if (holdRef.current) {
        // Outra aba já sobrescreveu a V2 danificada: não há mais o que proteger.
        holdRef.current = false;
        setMeta((m) => ({
          ...m,
          writesHeld: false,
          notices: m.notices.filter((n) => n.kind !== "v2-corrompida-sem-copia"),
        }));
      }
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("storage", onStorage);
    return () => {
      flush();
      persisterRef.current = null;
      unsub();
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("storage", onStorage);
    };
  }, [store, content, drafts]);

  const act = useCallback(
    (a: ActionInput) => store.dispatch({ ...a, now: clockRef.current() } as Action),
    [store],
  );

  /** Troca o estado inteiro por um que já foi gravado (ou não deve ser autosalvo). */
  const adopt = useCallback(
    (state: AppStateV2) => {
      persisterRef.current?.cancel();
      baselineRef.current = state;
      store.dispatch({ type: "REPLACE_STATE", state });
    },
    [store],
  );

  const releaseHold = useCallback(() => {
    if (!holdRef.current) return;
    holdRef.current = false;
    setMeta((m) => ({
      ...m,
      writesHeld: false,
      notices: m.notices.filter((n) => n.kind !== "v2-corrompida-sem-copia"),
    }));
  }, []);

  const replace = useCallback(
    (state: AppStateV2) => {
      const storage = storageRef.current;
      persisterRef.current?.cancel();
      if (!storage?.available) {
        adopt(state);
        return true;
      }
      // Importar é uma decisão explícita: o backup guarda a V2 atual (mesmo a danificada).
      const ok = replaceState(storage, state).ok;
      releaseHold();
      setMeta((m) => ({ ...m, hasBackup: true }));
      adopt(state);
      store.dispatch({ type: "SET_PERSISTENCE", persistence: ok ? "ok" : "erro" });
      return ok;
    },
    [store, adopt, releaseHold],
  );

  const reset = useCallback(() => {
    const storage = storageRef.current;
    const now = clockRef.current();
    persisterRef.current?.cancel();
    if (storage?.available) {
      const { state, result } = resetState(storage, now);
      releaseHold();
      adopt(state);
      setMeta((m) => ({ ...m, hasBackup: true }));
      store.dispatch({ type: "SET_PERSISTENCE", persistence: result.ok ? "ok" : "erro" });
      return result.ok;
    }
    store.dispatch({ type: "RESET", now });
    return true;
  }, [store, adopt, releaseHold]);

  const restore = useCallback(() => {
    const storage = storageRef.current;
    if (!storage?.available) return false;
    persisterRef.current?.cancel();
    const r = restoreBackup(storage, content, clockRef.current());
    if (!r.ok) return false;
    releaseHold();
    adopt(r.state);
    return true;
  }, [content, adopt, releaseHold]);

  const corruptCopies = useCallback(() => {
    const storage = storageRef.current;
    if (!storage?.available) return [];
    return readCorruptCopies(storage, holdRef.current);
  }, []);

  /** O usuário já copiou os dados danificados: volta a gravar o estado atual. */
  const releaseWrites = useCallback(() => {
    if (!holdRef.current) return;
    releaseHold();
    const s = store.getState();
    baselineRef.current = s.app;
    persisterRef.current?.schedule(s.app);
    persisterRef.current?.flush();
  }, [store, releaseHold]);

  const previewV1 = useCallback(() => {
    const storage = storageRef.current;
    if (!storage?.available) return null;
    return previewV1Reimport(storage, content, clockRef.current());
  }, [content]);

  const dismissNotice = useCallback((kind: LoadNotice["kind"]) => {
    setMeta((m) => ({ ...m, notices: m.notices.filter((n) => n.kind !== kind) }));
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      store,
      meta,
      act,
      replace,
      reset,
      restore,
      previewV1,
      dismissNotice,
      corruptCopies,
      releaseWrites,
      drafts,
      content,
    }),
    [
      store,
      meta,
      act,
      replace,
      reset,
      restore,
      previewV1,
      dismissNotice,
      corruptCopies,
      releaseWrites,
      drafts,
      content,
    ],
  );
  return <ProgressCtx.Provider value={value}>{children}</ProgressCtx.Provider>;
}

function useCtx(): Ctx {
  const c = useContext(ProgressCtx);
  if (!c) throw new Error("useProgress fora do ProgressProvider");
  return c;
}

/** Estado do store (useSyncExternalStore; snapshot do servidor = estado padrão). */
export function useProgress(): StoreState {
  const { store } = useCtx();
  return useSyncExternalStore(store.subscribe, store.getState, store.getInitialState);
}

export function useProgressActions() {
  const { act, replace, reset, restore, previewV1, dismissNotice, corruptCopies, releaseWrites } =
    useCtx();
  return { act, replace, reset, restore, previewV1, dismissNotice, corruptCopies, releaseWrites };
}

export function useProgressMeta(): ProgressMeta {
  return useCtx().meta;
}

/** Rascunho de um exercício: o que a pessoa escreveu e ainda não resolveu (ADR 0011). */
export function useDraft(
  topicId: string,
  exerciseId: string,
): [draft: string | null, save: (draft: string) => void] {
  const { drafts } = useCtx();
  const key = `${topicId}/${exerciseId}`;
  const [draft, setDraft] = useState(() => drafts.get(key));
  const save = useCallback(
    (text: string) => {
      setDraft(text);
      drafts.set(key, text);
    },
    [drafts, key],
  );
  return [draft, save];
}

/** Índice do site: todas as áreas, sem o texto delas. */
export function useSite(): SiteIndex {
  return useCtx().content;
}

const AreaCtx = createContext<AreaContent | null>(null);

/** Conteúdo da área ativa para as telas abaixo. No site, quem usa é o `AreaGate`. */
export function AreaProvider({ content, children }: { content: AreaContent; children: ReactNode }) {
  return <AreaCtx.Provider value={content}>{children}</AreaCtx.Provider>;
}

/** Conteúdo e identidade da área ativa. Só vale abaixo do `AreaGate`. */
export function useContent(): AreaContent {
  const content = useContext(AreaCtx);
  if (!content) throw new Error("useContent fora do AreaGate: o conteúdo da área ainda não chegou");
  return content;
}
