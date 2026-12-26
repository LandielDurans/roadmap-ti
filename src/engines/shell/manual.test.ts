import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createMachine, strip } from "./index";

// O manual é a única fonte de quem escreve as aulas: o que ele mostra tem que ser o que a máquina responde.
const manual = readFileSync("docs/motores/terminal.md", "utf8");
const blocks = (lang: string) =>
  [...manual.matchAll(new RegExp(`\`\`\`${lang}\\n([\\s\\S]*?)\\n\`\`\``, "g"))].map(
    (m) => m[1] as string,
  );

describe("docs/motores/terminal.md", () => {
  it("os blocos de console são a saída da máquina", () => {
    expect(blocks("console").length).toBeGreaterThan(2);
    for (const block of blocks("console")) {
      const m = createMachine({});
      const lines = block.split("\n").flatMap((l) => {
        const cmd = /^\S+@lab:[^$#]*[$#] (.*)$/.exec(l)?.[1];
        if (cmd === undefined) return [];
        const prompt = m.prompt();
        const r = m.exec(cmd);
        const out = strip((r.chunks ?? []).map((c) => c.text).join("")).trimEnd();
        return [`${prompt} ${cmd}`, ...(out ? [out] : [])];
      });
      expect(lines.join("\n")).toBe(block);
    }
  });
  it("o que ele diz que não é simulado responde isso, e o que pede instalação pede", () => {
    const [install = "", missing = ""] = blocks("text");
    for (const cmd of missing.split("\n"))
      expect(createMachine({}).exec(cmd).unsupported, cmd).toBe(true);
    for (const cmd of install.split("\n")) {
      const r = createMachine({}).exec(cmd);
      expect(r.stderr, cmd).toContain("sudo apt install");
      expect(r.unsupported ?? false, cmd).toBe(false);
    }
  });
});
