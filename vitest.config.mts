import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    environment: "jsdom",
    // A porta 3000 local está ocupada por outro serviço; o padrão do jsdom confunde.
    environmentOptions: { jsdom: { url: "http://localhost:3210/" } },
    globals: false,
    // Com vários núcleos ocupados, os testes de tela passam dos 5 s padrão sem haver defeito.
    testTimeout: 15_000,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.mjs"],
    exclude: ["e2e/**", "node_modules/**", "out/**"],
  },
});
