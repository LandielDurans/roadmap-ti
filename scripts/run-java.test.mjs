// @vitest-environment node
import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, it } from "vitest";

const script = join(import.meta.dirname, "run-java.mjs");
let dir = "";
beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), "roda-java-teste-"));
  await writeFile(
    join(dir, "Main.java"),
    `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner s = new Scanner(System.in);
    int t = 0;
    while (s.hasNextInt()) t += s.nextInt();
    System.out.println("total " + t);
  }
}
`,
  );
});
afterAll(() => rm(dir, { recursive: true, force: true }));

/** Roda o script; `feed` escreve na entrada dele, que é um socket, como a de um editor. */
const run = (feed) =>
  new Promise((done, fail) => {
    const p = spawn(process.execPath, [script, join(dir, "Main.java")], {
      env: { ...process.env, COMPARE_TMP: dir },
    });
    let out = "";
    for (const s of [p.stdout, p.stderr])
      s.on("data", (b) => {
        out += b;
      });
    p.on("error", fail);
    p.on("close", (code) => done({ code, out }));
    feed(p.stdin);
  });

it("entrada em pedaços, que chega aos poucos, é lida até o fim", async () => {
  const r = await run((stdin) => {
    stdin.write("3 ");
    setTimeout(() => stdin.end("4\n"), 1500);
  });
  expect(r).toEqual({ code: 0, out: "== ok\ntotal 7\n" });
});

it("entrada aberta em que ninguém escreve não trava nem quebra", async () => {
  expect(await run(() => {})).toEqual({ code: 0, out: "== ok\ntotal 0\n" });
});
