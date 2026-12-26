// Baixa os motores grandes (Python e SQL) do próprio site, no primeiro uso, contando o andamento.
import { EngineUnavailable } from "./isolated-worker";

export type BigEngine = "python" | "sql";
export interface DownloadState {
  phase: "parado" | "baixando" | "iniciando" | "pronto";
  /** Bytes já recebidos e o total, sem compressão. */
  loaded: number;
  total: number;
}
/** Tamanho aproximado do download comprimido, para avisar antes. */
export const DOWNLOAD_LABEL: Readonly<Record<BigEngine, string>> = {
  python: "6 MB",
  sql: "0,4 MB",
};

/** Página de licenças dos motores, publicada junto com eles. */
export const LICENSES_PAGE = "motores/LICENCAS.html";

const IDLE: DownloadState = { phase: "parado", loaded: 0, total: 0 };
const states = new Map<BigEngine, DownloadState>();
const watchers = new Set<() => void>();

export const downloadState = (engine: BigEngine): DownloadState => states.get(engine) ?? IDLE;
export function setDownload(engine: BigEngine, state: DownloadState): void {
  states.set(engine, state);
  for (const w of watchers) w();
}
export function watchDownloads(onChange: () => void): () => void {
  watchers.add(onChange);
  return () => watchers.delete(onChange);
}

/** Arquivo publicado por scripts/copy-engines.mjs, a partir da raiz do site. `bytes` é o tamanho sem compressão. */
export interface EngineAsset {
  path: string;
  bytes: number;
}

async function readAll(asset: EngineAsset, onBytes: (n: number) => void): Promise<ArrayBuffer> {
  // Relativo ao documento: o site pode estar em qualquer subcaminho (ADR 0001).
  const url = new URL(`./${asset.path}`, document.baseURI);
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
    onBytes(value.length);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    all.set(c, at);
    at += c.length;
  }
  return all.buffer;
}

/** Baixa todos em paralelo. Se um falhar, volta ao começo e a próxima tentativa repete. */
export async function downloadEngine(
  engine: BigEngine,
  assets: readonly EngineAsset[],
): Promise<ArrayBuffer[]> {
  const total = assets.reduce((n, a) => n + a.bytes, 0);
  let loaded = 0;
  setDownload(engine, { phase: "baixando", loaded, total });
  try {
    const files = await Promise.all(
      assets.map((a) =>
        readAll(a, (n) => {
          loaded = Math.min(total, loaded + n);
          setDownload(engine, { phase: "baixando", loaded, total });
        }),
      ),
    );
    setDownload(engine, { phase: "iniciando", loaded: total, total });
    return files;
  } catch {
    setDownload(engine, IDLE);
    throw new EngineUnavailable(
      navigator.onLine === false
        ? "Você está sem conexão, e este motor ainda não tinha sido baixado. Conecte e tente de novo."
        : "Não deu para baixar o motor desta linguagem. Pode ser a conexão, ou o site onde a página está embutida. Tente de novo.",
    );
  }
}
