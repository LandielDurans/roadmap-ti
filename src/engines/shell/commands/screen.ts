// Telas cheias: o editor (nano) e o paginador (less, man). A interface desenha; aqui só o conteúdo.
import { type Cmd, cq, q } from "../cmd";
import { dirname, FsError } from "../fs";
import { elfName } from "../image";
import type { Co, Proc } from "../kernel";

/** Mostra um texto longo. Fora do terminal, só imprime. */
export function* page(c: Cmd, title: string, text: string): Co<void> {
  if (!c.tty(1)) {
    c.out(text);
    return;
  }
  const { tty } = c.k;
  tty.screen = { kind: "pager", title, text };
  tty.answer = undefined;
  yield { t: "screen" };
  tty.screen = undefined;
  tty.answer = undefined;
}

const lines = (s: string) => {
  const n = s === "" ? 0 : s.split("\n").length - (s.endsWith("\n") ? 1 : 0);
  return `${n} line${n === 1 ? "" : "s"}`;
};
/** Abre um arquivo no editor até a pessoa sair. Devolve true se gravou. */
export function* edit(c: Cmd, path: string, o: { readOnly?: boolean } = {}): Co<boolean> {
  const { tty } = c.k;
  let text = "";
  let isNew = false;
  let note: string | undefined;
  if (!c.tty(1)) c.fail("standard output is not a terminal".replace(/^/, ""));
  try {
    const n = c.fs.stat(path);
    if (n.kind === "d") c.fail(`${q(path)} is a directory`.replace(/'/g, '"'));
    text = c.fs.read(path);
    note = c.fs.can(path, 2)
      ? `Read ${lines(text)}`
      : `File ${cq(path).replace(/[‘’]/g, "'")} is unwritable`;
  } catch (e) {
    if (!(e instanceof FsError)) throw e;
    if (e.errno === "ENOENT") {
      isNew = true;
      note = c.fs.isDir(dirname(path)) ? "New File" : `Directory '${dirname(path)}' does not exist`;
    } else note = `Error reading ${path}: ${e.message}`;
  }
  let saved = false;
  for (;;) {
    tty.screen = {
      kind: "editor",
      title: path,
      text,
      isNew,
      readOnly: o.readOnly || (!isNew && !c.fs.can(path, 2)),
      note,
    };
    tty.answer = undefined;
    yield { t: "screen" };
    const a = tty.answer as { save: string | null; stay?: boolean } | undefined;
    tty.answer = undefined;
    if (a && a.save !== null) {
      text = a.save;
      try {
        c.fs.write(path, text);
        note = `Wrote ${lines(text)}`;
        isNew = false;
        saved = true;
      } catch (e) {
        note = `Error writing ${path}: ${c.why(e)}`;
        continue;
      }
    }
    if (!a?.stay) break;
  }
  tty.screen = undefined;
  return saved;
}

const SCREEN_EDITORS = new Set(["nano", "editor", "pico", "rnano"]);
/**
 * Abre no editor da pessoa: a primeira destas variáveis que tiver valor, ou o `editor` do sistema.
 * O nano é a tela do simulador; qualquer outro programa roda de verdade, então um script serve de
 * editor e o `vim` explica por que não abre aqui.
 */
export function* chosenEditor(
  c: Cmd,
  path: string,
  vars: readonly string[],
  setup?: (p: Proc) => void,
): Co {
  const typed = vars.map((v) => c.env(v)?.trim()).find((v) => v);
  const argv = typed?.split(/\s+/) ?? ["editor"];
  const at = c.which(argv[0] as string)[0];
  const prog = at && elfName(c.fs.content(c.fs.stat(at)));
  if (!typed || (prog && SCREEN_EDITORS.has(prog))) {
    yield* edit(c, path);
    return 0;
  }
  return yield* c.exec([...argv, path], setup);
}
