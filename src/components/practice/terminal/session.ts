// A conversa com a máquina, sem React: o que já saiu na tela, o que ela espera agora, os objetivos
// e o registro que permite refazer a sessão. A máquina é determinística: repetir os mesmos passos
// devolve a pessoa exatamente onde ela parou.
import type { TerminalExercise } from "@/domain/lesson";
import {
  createMachine,
  type Machine,
  type Mode,
  type Screen,
  type ShellOutput,
} from "@/engines/shell";

export type Entry =
  /** O que a pessoa digitou, com o prompt que estava na frente. */
  | { id: number; kind: "line"; prefix: string; prompt: string; text: string }
  /** Saída, com cores ANSI. */
  | { id: number; kind: "out"; text: string }
  /** Aviso da interface, fora da máquina. */
  | { id: number; kind: "note"; text: string };
export interface GoalState {
  name: string;
  pass: boolean;
  hint?: string;
}
export interface View {
  entries: readonly Entry[];
  /** Pedaço de linha que o programa deixou aberto ("Continuar? [S/n] "): a digitação entra depois dele. */
  tail: string;
  mode: Mode;
  prompt: string;
  screen: Screen | undefined;
  goals: readonly GoalState[];
  /** Objetivos cumpridos no último passo, para anunciar. */
  news: readonly string[];
  /** A pessoa já fez algo nesta máquina. */
  used: boolean;
}

/** Passos gravados: linha, tecla, resposta de tela cheia e tempo que passou. */
export type Step =
  { l: string } | { k: "c" | "z" | "d" } | { a: string | null; stay?: boolean } | { w: number };
interface Saved {
  v: 1;
  steps: Step[];
  /** A gravação parou antes do fim (senha digitada ou sessão muito longa). */
  cut?: "senha" | "limite";
}
const MAX_STEPS = 150;
const MAX_CHARS = 40_000;
const MAX_ENTRIES = 400;
const MAX_OUTPUT = 20_000;
/** Senha das contas da máquina: pública, pode ficar no rascunho. */
const LAB_PASSWORD = "lab";

const isStep = (s: unknown): s is Step => {
  if (typeof s !== "object" || s === null) return false;
  const o = s as Record<string, unknown>;
  return (
    typeof o.l === "string" ||
    o.k === "c" ||
    o.k === "z" ||
    o.k === "d" ||
    typeof o.w === "number" ||
    o.a === null ||
    typeof o.a === "string"
  );
};
/** Rascunho estragado não pode impedir a pessoa de estudar: começa do zero. */
export function readSaved(draft: string | null): Saved {
  try {
    const o = JSON.parse(draft ?? "null") as Partial<Saved> | null;
    if (o?.v === 1 && Array.isArray(o.steps) && o.steps.every(isStep))
      return { v: 1, steps: o.steps, cut: o.cut };
  } catch {}
  return { v: 1, steps: [] };
}

export class Session {
  private machine: Machine;
  private saved: Saved = { v: 1, steps: [] };
  private seq = 0;
  private listeners = new Set<() => void>();
  view: View;

  constructor(
    private readonly exercise: Pick<TerminalExercise, "setup" | "goals">,
    draft: string | null = null,
    private cols = 80,
    private rows = 24,
  ) {
    this.machine = createMachine(exercise.setup);
    this.machine.resize(cols, rows);
    this.view = this.fresh();
    this.restore(readSaved(draft));
  }
  private fresh(): View {
    return {
      entries: [],
      tail: "",
      mode: this.machine.mode(),
      prompt: this.machine.prompt(),
      screen: undefined,
      goals: this.machine.check(this.exercise.goals),
      news: [],
      used: false,
    };
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  snapshot = () => this.view;
  private emit(next: Partial<View>) {
    this.view = { ...this.view, ...next };
    for (const fn of this.listeners) fn();
  }

  /** O que guardar para retomar depois. */
  get draft(): string {
    return JSON.stringify(this.saved);
  }
  private record(step: Step) {
    if (this.saved.cut) return;
    const { steps } = this.saved;
    if ("l" in step && this.view.mode === "secret" && !this.canKeep(step.l)) {
      this.saved = { v: 1, steps, cut: "senha" };
      return;
    }
    const last = steps[steps.length - 1];
    // Tempo seguido vira um passo só.
    const next =
      "w" in step && last && "w" in last
        ? [...steps.slice(0, -1), { w: last.w + step.w }]
        : [...steps, step];
    this.saved =
      next.length > MAX_STEPS || JSON.stringify(next).length > MAX_CHARS
        ? { v: 1, steps, cut: "limite" }
        : { v: 1, steps: next };
  }
  /** Senha só entra no rascunho se já é pública ou se a pessoa já a escreveu às claras. */
  private canKeep(secret: string): boolean {
    return (
      secret === "" ||
      secret === LAB_PASSWORD ||
      (secret.length > 3 &&
        this.saved.steps.some(
          (s) => "l" in s && s.l.length > secret.length && s.l.includes(secret),
        ))
    );
  }
  private restore(saved: Saved) {
    if (saved.steps.length === 0) return;
    for (const s of saved.steps) {
      if ("l" in s) this.type(s.l);
      else if ("k" in s) this.press(s.k);
      else if ("w" in s) this.tick(s.w);
      else this.answer(s.a, s.stay);
    }
    this.saved = saved;
    this.note(
      saved.cut === "senha"
        ? "Sessão retomada até antes da senha que você digitou: senha não fica guardada."
        : saved.cut
          ? "Sessão retomada até onde o rascunho alcança."
          : "Sessão retomada: a máquina está como você deixou.",
    );
    this.emit({ news: [] });
  }
  note(text: string) {
    this.emit({ entries: this.push([{ id: this.seq++, kind: "note", text }]) });
  }
  /** `replace`: quantas das últimas entradas dão lugar às novas. */
  private push(more: Entry[], replace = 0): Entry[] {
    const { entries } = this.view;
    const all = [...entries.slice(0, entries.length - replace), ...more];
    return all.length > MAX_ENTRIES ? all.slice(-MAX_ENTRIES) : all;
  }

  /** Junta o que a pessoa fez com a resposta da máquina. */
  private settle(echo: Entry | undefined, r: ShellOutput, tail: string) {
    const { machine, view } = this;
    const text = (r.chunks ?? []).map((c) => c.text).join("");
    const cut = text.lastIndexOf("\n") + 1;
    const mode = machine.mode();
    // Um pedaço de linha só fica aberto se a digitação continua nele; em execução, também.
    const body = tail && !echo ? tail + text.slice(0, cut) : text.slice(0, cut);
    const added: Entry[] = echo ? [echo] : [];
    const last = view.entries[view.entries.length - 1];
    // O mesmo programa continua escrevendo: cresce a mesma saída.
    const grow = !echo && !r.clear && last?.kind === "out" && last.text.length < MAX_OUTPUT;
    if (cut > 0 && body !== "")
      added.push(
        grow ? { ...last, text: last.text + body } : { id: this.seq++, kind: "out", text: body },
      );
    const goals = machine.check(this.exercise.goals);
    this.emit({
      entries: r.clear
        ? added.filter((e) => e.kind === "out")
        : added.length > 0
          ? this.push(added, grow ? 1 : 0)
          : view.entries,
      tail: cut > 0 || echo ? text.slice(cut) : tail + text,
      mode,
      prompt: machine.prompt(),
      screen: machine.screen(),
      goals,
      news: goals.filter((g, i) => g.pass && !view.goals[i]?.pass).map((g) => g.name),
      used: true,
    });
  }
  private echo(text: string): Entry {
    const { tail, prompt, mode } = this.view;
    return {
      id: this.seq++,
      kind: "line",
      prefix: tail,
      prompt: prompt === "" ? "" : `${prompt} `,
      text: mode === "secret" ? "" : text,
    };
  }

  type(line: string) {
    if (this.view.mode === "closed" && line.trim() === "") return;
    this.record({ l: line });
    const echo = this.echo(line);
    this.settle(echo, this.machine.exec(line), "");
  }
  /** Ctrl+C, Ctrl+Z e Ctrl+D. `typed` é o que estava na linha e foi abandonado. */
  press(k: "c" | "z" | "d", typed = "") {
    this.record({ k });
    const running = this.view.mode === "running";
    const echo = running ? undefined : this.echo(typed);
    const r = this.machine.key(k);
    const first = r.chunks?.[0];
    if (echo?.kind === "line" && first?.text.startsWith("^C\n")) {
      echo.text += "^C";
      first.text = first.text.slice(3);
    }
    this.settle(echo, r, this.view.tail);
  }
  /** Um programa em primeiro plano segue rodando. */
  tick(ms: number) {
    if (this.view.mode !== "running") return;
    this.record({ w: ms });
    this.settle(undefined, this.machine.wait(ms), this.view.tail);
  }
  /** Fecha (ou grava) o editor e o paginador. */
  answer(save: string | null, stay = false) {
    this.record(stay ? { a: save, stay } : { a: save });
    this.settle(undefined, this.machine.answer({ save, stay }), this.view.tail);
  }
  /** Mostra as opções do Tab como o bash: a linha volta logo abaixo. */
  showOptions(typed: string, options: readonly string[]) {
    const echo = this.echo(typed);
    this.emit({
      entries: this.push([
        echo,
        { id: this.seq++, kind: "out", text: columns(options, this.cols) },
      ]),
      tail: "",
    });
  }
  complete(line: string, cursor: number) {
    return this.machine.complete(line, cursor);
  }
  history(): readonly string[] {
    return this.machine.history();
  }
  clear() {
    this.emit({ entries: [] });
  }
  resize(cols: number, rows: number) {
    if (cols === this.cols && rows === this.rows) return;
    this.cols = cols;
    this.rows = rows;
    this.machine.resize(cols, rows);
  }
  restart() {
    this.machine = createMachine(this.exercise.setup);
    this.machine.resize(this.cols, this.rows);
    this.saved = { v: 1, steps: [] };
    this.view = this.fresh();
    this.note("Máquina reiniciada: tudo voltou ao começo do exercício.");
  }
}

/** Nomes em colunas, de cima para baixo, como o Tab do bash. */
export function columns(names: readonly string[], width: number): string {
  // De um caminho, só o último pedaço interessa.
  const list = names.map((n) => /([^/]+\/?)$/.exec(n)?.[1] ?? n);
  const w = Math.max(...list.map((n) => n.length)) + 2;
  const cols = Math.max(1, Math.floor(width / w));
  const rows = Math.ceil(list.length / cols);
  let out = "";
  for (let r = 0; r < rows; r++) {
    let line = "";
    for (let c = 0; c < cols; c++) line += (list[c * rows + r] ?? "").padEnd(w);
    out += `${line.trimEnd()}\n`;
  }
  return out;
}
/** Começo comum a todas as opções. */
export function common(options: readonly string[]): string {
  let p = options[0] ?? "";
  for (const o of options) while (!o.startsWith(p)) p = p.slice(0, -1);
  return p;
}
/** O celular e muito site trocam aspas e hífens por versões "bonitas", que o shell não entende. */
export const plainKeys = (s: string): string =>
  s
    .replace(/[\u201c\u201d\u201e]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\u2014/g, "--")
    .replace(/\u2013/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00a0/g, " ")
    .replace(/\r\n?/g, "\n");
