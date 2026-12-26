// O que scripts/copy-engines.mjs publica para o SQL. Conferido em sql.test.ts.
// Caminhos por extenso: scripts/package-claude-page.mjs procura estes textos no código gerado.
import type { EngineAsset } from "@/engines/web/downloads";

export const SQL_ASSETS = [
  { path: "motores/sqljs-1.17.0/sql-wasm.js", bytes: 62_144 },
  { path: "motores/sqljs-1.17.0/sql-wasm.wasm", bytes: 688_280 },
] as const satisfies readonly EngineAsset[];
