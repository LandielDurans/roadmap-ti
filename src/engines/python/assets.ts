// O que scripts/copy-engines.mjs publica para o Python. Conferido em python.test.ts.
// Caminhos por extenso: scripts/package-claude-page.mjs procura estes textos no código gerado.
import type { EngineAsset } from "@/engines/web/downloads";

export const PYTHON_ASSETS = [
  { path: "motores/pyodide-314.0.8/pyodide.js", bytes: 1_268_247 },
  { path: "motores/pyodide-314.0.8/pyodide.asm.wasm", bytes: 9_597_892 },
  { path: "motores/pyodide-314.0.8/python_stdlib.zip", bytes: 2_545_550 },
] as const satisfies readonly EngineAsset[];
/** Identificação do pacote, que o Pyodide confere ao ligar (de pyodide-lock.json). */
export const PYODIDE_INFO = {
  abi_version: "2026_0",
  arch: "wasm32",
  platform: "emscripten_5_0_3",
  python: "3.14.2",
} as const;
