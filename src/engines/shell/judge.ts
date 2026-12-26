// Roda as linhas do juiz no simulador, do mesmo jeito que `scripts/compare-shell.mjs` as roda no
// bash de verdade. Só testes e o script usam este arquivo.
import { createMachine } from "./machine";

export interface Result {
  out: string;
  err: string;
  code: number;
}

/** O mesmo roteiro dos dois lados: cada linha com a própria saída, no mesmo shell. */
export const driver = (count: number): string => `umask 022
cd /home/ana/t || exit 1
for __i in {0..${count - 1}}; do
  __j=/home/ana/.judge/$__i
  eval "$(cat $__j)" > $__j.o 2> $__j.e < /dev/null
  echo $? > $__j.c
done
`;

/** Tira o que depende da versão do bash, da pasta ou do relógio, e não do comportamento. */
export const normalize = (s: string): string =>
  s
    .replace(/^\S*run\.sh: (?:eval: )?line \d+: /gm, "bash: ")
    .replace(/^bash: eval: line \d+: /gm, "bash: ")
    .replace(/ from `[^']+' command on line \d+$/gm, "")
    .replace(/^sed: .*$/gm, (l) => l.replace(/`/g, "'").replace(/\bsed\w{6}\b/, "sedXXXXXX"))
    .replace(/arithmetic syntax error/g, "syntax error")
    .replace(/integer expected/g, "integer expression expected");

export function runSimulated(files: Record<string, string>, lines: readonly string[]): Result[] {
  const m = createMachine({
    users: [{ name: "ana", uid: 1000 }],
    files: {
      ...Object.fromEntries(Object.entries(files).map(([k, v]) => [`/home/ana/t/${k}`, v])),
      ...Object.fromEntries(lines.map((l, i) => [`/home/ana/.judge/${i}`, `${l}\n`])),
      "/home/ana/.judge/run.sh": driver(lines.length),
    },
    dirs: [{ path: "/home/ana/t", mode: "755" }],
  });
  const run = m.exec(
    "env -i HOME=/home/ana PATH=/usr/bin LC_ALL=C.UTF-8 TZ=UTC USER=ana TERM=dumb bash ~/.judge/run.sh",
  );
  const read = (path: string) => {
    const r = m.exec(`base64 -w0 ${path} 2>/dev/null`).stdout;
    return r === ""
      ? ""
      : new TextDecoder().decode(Uint8Array.from(atob(r), (c) => c.charCodeAt(0)));
  };
  return lines.map((_, i) => ({
    out: normalize(read(`~/.judge/${i}.o`)),
    err: normalize(read(`~/.judge/${i}.e`)) || (i === 0 ? run.stderr : ""),
    code: Number(read(`~/.judge/${i}.c`) || Number.NaN),
  }));
}
