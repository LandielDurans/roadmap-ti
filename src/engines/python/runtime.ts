// O que roda dentro do worker do Python: liga o Pyodide e atende pedidos.
//
// ATENÇÃO: `pythonRuntime` vai como texto (`toString()`) para dentro do worker. Nada de fora
// dela pode ser usado, nem import: tudo o que precisa chega por parâmetro.

export interface PythonFail {
  tipo: string;
  mensagem: string;
  /** Erro de sintaxe no próprio código da pessoa: ele nem começou a rodar. */
  sintaxe: boolean;
  modulo: string | null;
  linha: number | null;
  coluna: number | null;
  /** O que o Python imprime, só com os quadros do programa da pessoa. */
  texto: string;
}
export interface PythonEnd {
  erro: PythonFail | null;
  codigo: number;
  valores: ({ valor: string } | { erro: string } | null)[];
}
export type ToPython =
  | { t: "boot"; wasm: ArrayBuffer | null; stdlib: ArrayBuffer | null }
  | { t: "run"; id: number; code: string; setup: string; stdin: string; exprs: (string | null)[] };
export type FromPython =
  | { t: "ready" }
  | { t: "failed"; message: string }
  | { t: "out"; id: number; text: string }
  | { t: "end"; id: number; end: PythonEnd }
  /** O interpretador quebrou e precisa recomeçar. */
  | { t: "fatal"; id: number; message: string };

interface Channel {
  send(m: FromPython): void;
  on(f: (m: ToPython) => void): void;
}
interface PyodideLike {
  runPython(code: string): unknown;
  globals: { get(name: string): (...args: unknown[]) => string };
}
export type LoadPython = (files: {
  wasm: ArrayBuffer | null;
  stdlib: ArrayBuffer | null;
}) => Promise<PyodideLike>;

export function pythonRuntime(channel: Channel, load: LoadPython, host: string) {
  let run: ((...args: unknown[]) => string) | null = null;
  channel.on(async (m) => {
    if (m.t === "boot") {
      try {
        const py = await load({ wasm: m.wasm, stdlib: m.stdlib });
        py.runPython(host);
        run = py.globals.get("executar");
        channel.send({ t: "ready" });
      } catch (error) {
        channel.send({ t: "failed", message: String(error) });
      }
      return;
    }
    const { id } = m;
    try {
      if (!run) throw new Error("Python ainda não está pronto");
      const text = run(m.code, m.setup, m.stdin, JSON.stringify(m.exprs), (text: string) =>
        channel.send({ t: "out", id, text }),
      );
      channel.send({ t: "end", id, end: JSON.parse(text) as PythonEnd });
    } catch (error) {
      channel.send({ t: "fatal", id, message: String(error) });
    }
  });
}

/** Navegador: os arquivos já vieram da página; o Pyodide os recebe por um `fetch` de mentira. */
export const loadInBrowser = (async (files, scope: Record<string, unknown>) => {
  const known: Record<string, [ArrayBuffer | null, string]> = {
    "pyodide.asm.wasm": [files.wasm, "application/wasm"],
    "python_stdlib.zip": [files.stdlib, "application/zip"],
  };
  (globalThis as { fetch: unknown }).fetch = async (input: unknown) => {
    const url = typeof input === "object" && input !== null && "url" in input ? input.url : input;
    const file = known[String(url).split("/").pop() ?? ""];
    if (!file?.[0]) throw new TypeError("Failed to fetch");
    return new Response(file[0], { headers: { "Content-Type": file[1] } });
  };
  const start = scope.load as (o: unknown) => Promise<PyodideLike>;
  return start({
    indexURL: "https://motor.invalid/",
    packageBaseUrl: "https://motor.invalid/",
    createPyodideModule: scope.create,
    lockFileContents: { info: scope.info, packages: {} },
    env: scope.env,
  });
}) satisfies (files: Parameters<LoadPython>[0], scope: Record<string, unknown>) => Promise<unknown>;
