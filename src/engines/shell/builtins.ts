// Comandos internos do bash.
import type { Cmd, CommandFn } from "./cmd";
import { deparse } from "./deparse";
import { evalArith } from "./expand";
import { escapes, shellPrintf } from "./format";
import { FsError } from "./fs";
import { type Co, type Proc, SIG, SIGNALS, signalNumber } from "./kernel";
import { manual } from "./man";
import { ExitShell, type Job, Jump, SET_FLAGS, type Shell, traceQuote } from "./shell";
import type { Assign } from "./syntax";
import { evalTest } from "./testexpr";
import { strftime } from "./time";
import { ShellError, type Var } from "./vars";

type Builtin = (sh: Shell, c: Cmd, arrays?: Map<string, Assign>) => ReturnType<CommandFn>;

const NAME = /^[A-Za-z_]\w*$/;
const isKeyword = (s: string) =>
  [
    "if",
    "then",
    "else",
    "elif",
    "fi",
    "case",
    "esac",
    "for",
    "select",
    "while",
    "until",
    "do",
    "done",
    "in",
    "function",
    "time",
    "{",
    "}",
    "!",
    "[[",
    "]]",
    "coproc",
  ].includes(s);

const dq = (s: string) => `"${s.replace(/[\\"$`]/g, "\\$&")}"`;
export function describeVar(name: string, v: Var): string {
  const flags = `${v.list ? "a" : ""}${v.map ? "A" : ""}${v.integer ? "i" : ""}${v.lower ? "l" : ""}${v.ref ? "n" : ""}${v.readonly ? "r" : ""}${v.upper ? "u" : ""}${v.exported ? "x" : ""}`;
  const head = `declare -${flags || "-"} ${name}`;
  if (v.list)
    return `${head}=(${[...v.list]
      .sort((a, b) => a[0] - b[0])
      .map(([k, x]) => `[${k}]=${dq(x)}`)
      .join(" ")})`;
  if (v.map)
    return `${head}=(${[...v.map].map(([k, x]) => `[${/^\w+$/.test(k) ? k : dq(k)}]=${dq(x)} `).join("")})`;
  return v.value === undefined ? head : `${head}=${dq(v.value)}`;
}
const functionText = (sh: Shell, name: string) => {
  const f = sh.funcs.get(name);
  return f ? deparse(f) : "";
};

const declare: Builtin = (sh, c, arrays) => {
  const flags = { on: new Set<string>(), off: new Set<string>() };
  const names: string[] = [];
  for (const [i, a] of c.args.entries()) {
    if (a === "--") {
      names.push(...c.args.slice(i + 1));
      break;
    }
    const m = /^([-+])([a-zA-Z]+)$/.exec(a);
    if (m && names.length === 0)
      for (const f of m[2] as string) (m[1] === "-" ? flags.on : flags.off).add(f);
    else names.push(a);
  }
  if (c.name === "export") flags.on.add("x");
  if (c.name === "readonly") flags.on.add("r");
  if (c.name === "export" && flags.on.has("n")) {
    flags.on.delete("n");
    flags.on.delete("x");
    flags.off.add("x");
  }
  for (const f of [...flags.on, ...flags.off])
    if (!"aAfFgilnrtuxpI".includes(f)) {
      c.warn(`-${f}: invalid option`);
      return 2;
    }
  const print = flags.on.has("p");
  flags.on.delete("p");
  if (flags.on.has("f") || flags.on.has("F")) {
    const list = names.length > 0 ? names : [...sh.funcs.keys()].sort();
    let code = 0;
    for (const n of list) {
      if (!sh.funcs.has(n)) code = 1;
      else if (c.name === "export") {
        if (flags.on.has("n")) sh.sharedFuncs.delete(n);
        else sh.sharedFuncs.add(n);
      } else if (flags.on.has("F"))
        c.say(names.length > 0 ? n : `declare -f${sh.sharedFuncs.has(n) ? "x" : ""} ${n}`);
      else c.say(functionText(sh, n));
    }
    return code;
  }
  if (names.length === 0) {
    for (const n of sh.vars.names()) {
      const v = sh.vars.find(n);
      if (!v) continue;
      const has = (f: string) =>
        ({
          x: v.exported,
          r: v.readonly,
          i: v.integer,
          a: v.list,
          A: v.map,
          l: v.lower,
          u: v.upper,
          n: v.ref,
        })[f];
      if ([...flags.on].every((f) => has(f))) c.say(describeVar(n, v));
    }
    return 0;
  }
  let code = 0;
  const local =
    c.name === "local" ||
    ((c.name === "declare" || c.name === "typeset") && sh.inFunction && !flags.on.has("g"));
  if (c.name === "local" && !sh.inFunction) {
    c.err(`${sh.where()}local: can only be used in a function\n`);
    return 1;
  }
  const todo: Co<string>[] = [];
  for (const a of names) {
    const m = /^([A-Za-z_]\w*)(?:\[(.*?)\])?(?:(\+?)=([\s\S]*))?$/.exec(a);
    if (!m) {
      c.err(`${sh.where()}${c.name}: \`${a}': not a valid identifier\n`);
      code = 1;
      continue;
    }
    const name = m[1] as string;
    if (print) {
      const v = sh.vars.find(name);
      if (v) c.say(describeVar(name, v));
      else {
        c.err(`${sh.where()}${c.name}: ${name}: not found\n`);
        code = 1;
      }
      continue;
    }
    if (
      m[4] !== undefined &&
      sh.vars.find(name)?.readonly &&
      !(local && !sh.vars.scopes[sh.vars.scopes.length - 1]?.has(name))
    ) {
      c.err(
        `${sh.where()}${c.name === "export" || c.name === "readonly" ? "" : `${c.name}: `}${name}: readonly variable\n`,
      );
      code = 1;
      continue;
    }
    const slot = sh.vars.slot(name, local);
    if (flags.on.has("n")) {
      slot.ref = true;
      slot.value = m[4];
      continue;
    }
    if (flags.on.has("A") && !slot.map) {
      slot.map = new Map();
      slot.value = undefined;
    }
    if (flags.on.has("a") && !slot.list && !slot.map) {
      slot.list = new Map(slot.value === undefined ? [] : [[0, slot.value]]);
      slot.value = undefined;
    }
    for (const [f, key] of [
      ["i", "integer"],
      ["l", "lower"],
      ["u", "upper"],
      ["x", "exported"],
    ] as const) {
      if (flags.on.has(f)) slot[key] = true;
      if (flags.off.has(f)) slot[key] = false;
    }
    const arr = arrays?.get(name);
    if (arr) todo.push(sh.assignOne(arr, local));
    else if (m[4] !== undefined)
      sh.vars.set(name, m[4], { append: m[3] === "+", local, key: m[2] });
    if (flags.on.has("r")) {
      if (arr) todo.push(freeze(slot));
      else slot.readonly = true;
    }
  }
  if (todo.length === 0) return code;
  return (function* (): Co {
    for (const t of todo) yield* t;
    return code;
  })();
};
/** Depois das atribuições que vieram antes na mesma linha. */
function* freeze(v: Var): Co<string> {
  yield { t: "run" };
  v.readonly = true;
  return "";
}

const testCmd: Builtin = (sh, c) => {
  let args = c.args;
  if (c.name === "[") {
    if (args[args.length - 1] !== "]") {
      c.err(`${sh.where()}[: missing \`]'\n`);
      return 2;
    }
    args = args.slice(0, -1);
  }
  if (sh.dash && args.length === 3 && args[1] === "==") {
    c.err(`${sh.where()}${c.name}: ${args[0]}: unexpected operator\n`);
    return 2;
  }
  try {
    return evalTest(c.p, args, (n) => sh.isSet(n)) ? 0 : 1;
  } catch (e) {
    const why = (e as Error).message;
    const dash = why
      .replace(/^(.*): integer expression expected$/, "Illegal number: $1")
      .replace(/^(.*): (unary|binary) operator expected$/, "$1: unexpected operator");
    c.err(`${sh.where()}${c.name}: ${sh.dash ? dash : why}\n`);
    return 2;
  }
};

/** Alvos de `kill`: PIDs e `%trabalho`. */
function* killCmd(sh: Shell, c: Cmd): Co {
  let sig: number = SIG.TERM;
  const targets: string[] = [];
  for (let i = 0; i < c.args.length; i++) {
    const a = c.args[i] as string;
    if (a === "--") {
      targets.push(...c.args.slice(i + 1));
      break;
    }
    if (a === "-l" || a === "-L") {
      const x = c.args[i + 1];
      if (x) {
        const n = signalNumber(x);
        if (n === undefined) {
          c.err(`${sh.where()}kill: ${x}: invalid signal specification\n`);
          return 1;
        }
        c.say(/^\d+$/.test(x) ? (SIGNALS[n > 128 ? n - 128 : n] ?? "") : String(n));
        return 0;
      }
      const names = SIGNALS.slice(1).map((s, n) => `${String(n + 1).padStart(2)}) SIG${s}`);
      for (let j = 0; j < names.length; j += 5) c.say(names.slice(j, j + 5).join("\t"));
      return 0;
    }
    let spec: string | undefined;
    if ((a === "-s" || a === "-n") && targets.length === 0) spec = c.args[++i] ?? "";
    else if (/^-./.test(a) && targets.length === 0) spec = a.slice(1);
    else {
      targets.push(a);
      continue;
    }
    const n = signalNumber(spec);
    if (n === undefined) {
      c.err(`${sh.where()}kill: ${spec}: invalid signal specification\n`);
      return 1;
    }
    sig = n;
  }
  if (targets.length === 0) {
    c.err(
      "kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ... or kill -l [sigspec]\n",
    );
    return 2;
  }
  let code = 0;
  for (const t of targets) {
    let list: Proc[];
    let job: Job | undefined;
    if (t.startsWith("%")) {
      job = sh.findJob(t);
      if (!job) {
        c.err(`${sh.where()}kill: ${t}: no such job\n`);
        code = 1;
        continue;
      }
      // Num script, o trabalho está no grupo do próprio shell: só os processos dele recebem.
      const { pgid, procs } = job;
      list = pgid === sh.proc.pgid ? procs : [...c.k.procs.values()].filter((p) => p.pgid === pgid);
    } else if (!/^-?\d+$/.test(t)) {
      c.err(`${sh.where()}kill: ${t}: arguments must be process or job IDs\n`);
      code = 1;
      continue;
    } else {
      const n = Number(t);
      list =
        n < 0
          ? [...c.k.procs.values()].filter((p) => p.pgid === -n)
          : n === 0
            ? [...c.k.procs.values()].filter((p) => p.pgid === c.p.pgid)
            : [c.k.procs.get(n)].filter((p) => p !== undefined);
      if (list.length === 0 || list.every((p) => p.state === "Z" && p.ppid !== c.p.pid)) {
        c.err(`${sh.where()}kill: (${t}) - No such process\n`);
        code = 1;
        continue;
      }
    }
    if (c.p.uid !== 0 && list.every((p) => p.ruid !== c.p.uid && p.uid !== c.p.uid)) {
      c.err(`${sh.where()}kill: (${t}) - Operation not permitted\n`);
      code = 1;
      continue;
    }
    for (const p of list)
      if (c.p.uid === 0 || p.ruid === c.p.uid || p.uid === c.p.uid) c.k.signal(p, sig);
  }
  yield { t: "run" };
  return code;
}

function* readCmd(sh: Shell, c: Cmd): Co {
  let raw = false;
  let silent = false;
  let prompt = "";
  let array: string | undefined;
  let delim = "\n";
  let count: number | undefined;
  let exact = false;
  let timeout: number | undefined;
  let fd = 0;
  const names: string[] = [];
  for (let i = 0; i < c.args.length; i++) {
    const a = c.args[i] as string;
    if (names.length > 0 || !/^-[a-zA-Z]/.test(a)) {
      if (a !== "--") names.push(a);
      continue;
    }
    for (let j = 1; j < a.length; j++) {
      const f = a[j] as string;
      if (sh.dash && !"rp".includes(f)) throw new ShellError(`read: Illegal option -${f}`, true, 2);
      if (f === "r") raw = true;
      else if (f === "s") silent = true;
      else if (f === "e") continue;
      else if ("padnNtui".includes(f)) {
        const v = a.slice(j + 1) || (c.args[++i] ?? "");
        if (f === "p") prompt = v;
        if (f === "a") array = v;
        if (f === "d") delim = v === "" ? "\0" : (v[0] as string);
        if (f === "n" || f === "N") count = Number(v);
        if (f === "N") exact = true;
        if (f === "t") timeout = Number(v);
        if (f === "u") fd = Number(v);
        break;
      } else {
        c.err(`${sh.where()}read: ${sh.dash ? `Illegal option -${f}` : `-${f}: invalid option`}\n`);
        return 2;
      }
    }
  }
  for (const n of names)
    if (!NAME.test(n.replace(/\[.*\]$/, ""))) {
      c.err(`${sh.where()}read: \`${n}': not a valid identifier\n`);
      return 1;
    }
  const tty = c.tty(fd);
  if (prompt && tty) c.err(prompt);
  if (tty) c.k.tty.secret = silent;
  if (tty && timeout !== undefined && c.k.tty.input.length === 0) {
    // Ninguém responde a tempo num roteiro: o prazo estoura.
    yield { t: "sleep", until: c.now + timeout * 1000 };
    return 142;
  }
  let text = "";
  let eof = false;
  for (;;) {
    const line = yield* c.k.readLine(c.p, fd, delim);
    if (line === null) {
      eof = true;
      break;
    }
    if (count !== undefined && !tty && text.length + line.length > count) {
      const cut = count - text.length;
      if (exact || !line.slice(0, cut).includes(delim)) {
        c.k.unread(c.p, fd, line.slice(cut));
        text += line.slice(0, cut);
        break;
      }
    }
    const ended = line.endsWith(delim) && !exact;
    text += ended ? line.slice(0, -1) : line;
    if (!ended) eof = true;
    // Barra invertida no fim continua a leitura na próxima linha.
    if (!raw && ended && /(?:^|[^\\])(?:\\\\)*\\$/.test(text)) {
      text = text.slice(0, -1);
      if (tty) c.err("> ");
      continue;
    }
    break;
  }
  c.k.tty.secret = false;
  if (count !== undefined) text = [...text].slice(0, count).join("");
  const esc: boolean[] = [];
  let clean = "";
  for (let i = 0; i < text.length; i++) {
    const hit = !raw && text[i] === "\\" && i + 1 < text.length;
    if (hit) i++;
    clean += text[i];
    esc.push(hit);
  }
  const ifs = sh.vars.get("IFS") ?? " \t\n";
  const white = (i: number) =>
    !esc[i] && " \t\n".includes(clean[i] ?? "x") && ifs.includes(clean[i] ?? "\0");
  const sep = (i: number) => i < clean.length && !esc[i] && ifs.includes(clean[i] as string);
  const wanted = array !== undefined ? Number.POSITIVE_INFINITY : names.length;
  const fields: string[] = [];
  if (wanted === 0) sh.vars.set("REPLY", clean);
  else {
    let i = 0;
    while (i < clean.length && white(i)) i++;
    while (i < clean.length && fields.length < wanted - 1) {
      const from = i;
      while (i < clean.length && !sep(i)) i++;
      fields.push(clean.slice(from, i));
      while (i < clean.length && white(i)) i++;
      if (sep(i) && !white(i) && !(i > from && white(i - 1) && false)) i++;
      while (i < clean.length && white(i)) i++;
    }
    if (i < clean.length) {
      let end = clean.length;
      while (end > i && white(end - 1)) end--;
      // Um único separador no fim some junto com o último campo.
      const rest = clean.slice(i, end);
      const first = [...rest].findIndex((_, k) => sep(i + k));
      fields.push(
        first === rest.length - 1 && first >= 0 && !white(end - 1) ? rest.slice(0, -1) : rest,
      );
    }
    if (array !== undefined)
      sh.vars.setList(
        array,
        fields.map((f) => [undefined, f]),
      );
    else
      for (const [n, name] of names.entries())
        sh.vars.set(name.replace(/\[.*\]$/, ""), fields[n] ?? "", {
          key: /\[(.*)\]$/.exec(name)?.[1],
        });
  }
  return eof ? 1 : 0;
}

const cd: Builtin = (sh, c) => {
  if (c.args[0] === "--help" && !sh.dash) {
    c.say(
      manual("cd") ?? "cd: cd [-L|[-P [-e]] [-@]] [dir]\n    Change the shell working directory.",
    );
    return 2;
  }
  const args = c.args.filter((a) => a !== "-L" && a !== "--");
  const physical = args[0] === "-P";
  if (physical) args.shift();
  if (args.length > 1) {
    c.err(`${sh.where()}cd: too many arguments\n`);
    return 1;
  }
  let target = args[0];
  let show = false;
  if (target === undefined) {
    target = sh.vars.get("HOME");
    if (target === undefined) {
      c.err(`${sh.where()}cd: HOME not set\n`);
      return 1;
    }
  } else if (target === "-") {
    target = sh.vars.get("OLDPWD");
    if (target === undefined) {
      c.err(`${sh.where()}cd: OLDPWD not set\n`);
      return 1;
    }
    show = true;
  }
  if (target === "") return 0;
  return changeDir(sh, c, target, show, physical);
};
function changeDir(sh: Shell, c: Cmd, target: string, show = false, physical = false): number {
  const old = sh.vars.get("PWD") ?? c.p.cwd;
  // Caminho lógico: ".." desfaz o link por onde a pessoa entrou.
  const parts: string[] = [];
  for (const s of (target.startsWith("/") ? target : `${old}/${target}`).split("/")) {
    if (s === "" || s === ".") continue;
    if (s === "..") parts.pop();
    else parts.push(s);
  }
  const logical = `/${parts.join("/")}`;
  try {
    const n = c.fs.stat(logical);
    if (n.kind !== "d") throw new FsError("ENOTDIR", target);
    c.k.fs.need(n, c.p, 1, target);
    const real = c.fs.real(logical);
    c.p.cwd = real;
    const now = physical ? real : logical;
    sh.vars.set("OLDPWD", old);
    if (!sh.dash) sh.vars.slot("OLDPWD").exported = true;
    sh.vars.set("PWD", now);
    if (show) c.say(now);
    return 0;
  } catch (e) {
    if (sh.dash) {
      c.err(`${sh.where()}cd: can't cd to ${target}\n`);
      return 2;
    }
    c.err(`${sh.where()}${c.name}: ${target}: ${c.why(e)}\n`);
    return 1;
  }
}

const showDirs = (sh: Shell, c: Cmd, o: { v?: boolean; p?: boolean; l?: boolean } = {}) => {
  const home = sh.vars.get("HOME") ?? "";
  const list = [sh.vars.get("PWD") ?? "", ...sh.dirs].map((d) =>
    !o.l && home && (d === home || d.startsWith(`${home}/`)) ? `~${d.slice(home.length)}` : d,
  );
  if (o.v) for (const [i, d] of list.entries()) c.say(`${String(i).padStart(2)}  ${d}`);
  else if (o.p) for (const d of list) c.say(d);
  else c.say(list.join(" "));
};

const number = (sh: Shell, c: Cmd, s: string | undefined, or: number): number => {
  if (s === undefined) return or;
  if (!/^[-+]?\d+$/.test(s)) {
    c.err(`${sh.where()}${c.name}: ${s}: numeric argument required\n`);
    throw new ExitShell(2);
  }
  return Number(s);
};

function describe(sh: Shell, name: string, all: boolean): string[] {
  const out: string[] = [];
  const alias = sh.aliases.get(name);
  if (alias !== undefined) out.push(`${name} is aliased to \`${alias}'`);
  if (isKeyword(name)) out.push(`${name} is a shell keyword`);
  if (sh.funcs.has(name)) out.push(`${name} is a function\n${functionText(sh, name)}`);
  if (BUILTINS[name]) out.push(`${name} is a shell builtin`);
  if (out.length === 0 && sh.hashed.has(name) && !all)
    return [`${name} is hashed (${sh.findProgram(name)})`];
  if (out.length === 0 || all)
    for (const p of sh.search(name).slice(0, all ? undefined : 1)) out.push(`${name} is ${p}`);
  return all ? out : out.slice(0, 1);
}

const setCmd: Builtin = (sh, c) => {
  if (c.args.length === 0) {
    for (const n of sh.vars.names()) {
      const v = sh.vars.find(n);
      if (!v || (v.value === undefined && !v.list && !v.map)) continue;
      c.say(
        v.list || v.map
          ? describeVar(n, v).replace(/^declare \S+ /, "")
          : `${n}=${traceQuote(v.value ?? "")}`,
      );
    }
    return 0;
  }
  const apply = (letter: string, on: boolean) => {
    if (on) sh.flags.add(letter);
    else sh.flags.delete(letter);
    if (letter === "a") sh.vars.allExport = on;
  };
  for (let i = 0; i < c.args.length; i++) {
    const a = c.args[i] as string;
    if (a === "--" || a === "-") {
      sh.args = c.args.slice(i + 1);
      return 0;
    }
    if (!/^[-+]/.test(a)) {
      sh.args = c.args.slice(i);
      return 0;
    }
    const on = a[0] === "-";
    for (const f of a.slice(1)) {
      if (f === "o") {
        const name = c.args[++i];
        if (name === undefined) {
          const rows = [
            ...Object.entries(SET_FLAGS).map(([k, n]) => [n, sh.flag(k)] as const),
            ["pipefail", sh.pipefail] as const,
            ["emacs", sh.interactive] as const,
            ["vi", false] as const,
          ];
          for (const [n, v] of rows.sort((x, y) => (x[0] < y[0] ? -1 : 1)))
            c.say(on ? `${n.padEnd(15)}\t${v ? "on" : "off"}` : `set ${v ? "-" : "+"}o ${n}`);
          return 0;
        }
        const letter = Object.keys(SET_FLAGS).find((k) => SET_FLAGS[k] === name);
        if (sh.dash && !letter) throw new ShellError(`set: Illegal option -o ${name}`, true, 2);
        if (name === "pipefail") sh.pipefail = on;
        else if (letter) apply(letter, on);
        else if (
          ![
            "posix",
            "vi",
            "emacs",
            "history",
            "ignoreeof",
            "nolog",
            "privileged",
            "physical",
            "onecmd",
            "interactive-comments",
          ].includes(name)
        ) {
          c.err(`${sh.where()}set: ${name}: invalid option name\n`);
          return 2;
        }
      } else if (SET_FLAGS[f]) apply(f, on);
      else if (!"pt".includes(f)) {
        c.err(
          `${sh.where()}set: ${a}: invalid option\nset: usage: set [-abefhkmnptuvxBCEHPT] [-o option-name] [--] [-] [arg ...]\n`,
        );
        return 2;
      }
    }
  }
  return 0;
};

const trap: Builtin = (sh, c) => {
  const args = c.args[0] === "--" ? c.args.slice(1) : c.args;
  const label = (n: string) => (["EXIT", "ERR", "DEBUG", "RETURN"].includes(n) ? n : `SIG${n}`);
  if (args[0] === "-l") {
    const names = SIGNALS.slice(1).map((s, n) => `${String(n + 1).padStart(2)}) SIG${s}`);
    for (let j = 0; j < names.length; j += 5) c.say(names.slice(j, j + 5).join("\t"));
    return 0;
  }
  if (args.length === 0 || args[0] === "-p") {
    const order = ["EXIT", ...SIGNALS.slice(1), "ERR", "RETURN"];
    for (const n of order) {
      const t = sh.traps.get(n);
      if (t !== undefined && (args.length < 2 || args.slice(1).some((x) => key(x) === n)))
        c.say(`trap -- '${t.replace(/'/g, "'\\''")}' ${label(n)}`);
    }
    return 0;
  }
  function key(s: string): string | undefined {
    const u = s.toUpperCase().replace(/^SIG/, "");
    if (u === "ERR" || u === "EXIT" || u === "RETURN") return u;
    const n = signalNumber(s);
    return n === undefined ? undefined : SIGNALS[n];
  }
  let action: string | null = args[0] as string;
  let sigs = args.slice(1);
  if (args.length === 1 || action === "-") {
    if (args.length === 1) sigs = args;
    action = null;
  }
  let code = 0;
  for (const s of sigs) {
    if (/^(sig)?debug$/i.test(s)) {
      c.k.unsupported = true;
      c.err(
        `[simulador] \`trap ... ${s}\` existe no bash, mas não aqui. Use EXIT, ERR, RETURN ou um sinal, como INT e TERM.\n`,
      );
      return 2;
    }
    const k = key(s);
    if (!k) {
      c.err(`${sh.where()}trap: ${s}: invalid signal specification\n`);
      code = 1;
      continue;
    }
    if (action === null) sh.traps.delete(k);
    else sh.traps.set(k, action);
  }
  return code;
};

const source: Builtin = function* (sh, c): Co {
  const file = c.args[0];
  if (file === undefined) {
    c.err(
      `${sh.where()}${c.name}: filename argument required\n${c.name}: usage: ${c.name} filename [arguments]\n`,
    );
    return 2;
  }
  let path = file;
  if (!file.includes("/")) {
    const dir = (sh.vars.get("PATH") ?? "")
      .split(":")
      .find((d) => c.fs.look(`${d}/${file}`)?.kind === "f");
    if (dir) path = `${dir}/${file}`;
  }
  let text: string;
  try {
    if (c.fs.isDir(path)) throw new FsError("EISDIR", file);
    text = c.fs.read(path);
  } catch (e) {
    const msg = c.why(e);
    c.err(
      `${sh.where()}${msg === "Is a directory" ? `${c.name}: ` : ""}${file}: ${msg.toLowerCase().startsWith("is a") ? "is a directory" : msg}\n`,
    );
    return 1;
  }
  const [args, from, where] = [sh.args, sh.from, sh.where];
  if (c.args.length > 1) sh.args = c.args.slice(1);
  sh.from = path;
  sh.frames.push({ name: "source", src: path, line: sh.line });
  // No prompt, o erro de um arquivo lido com `source` sai com o nome do shell.
  if (!sh.interactive) sh.where = () => `${path}: line ${sh.line}: `;
  sh.sourced++;
  const line = sh.line;
  try {
    sh.status = 0;
    yield* sh.source(text);
  } catch (e) {
    if (!(e instanceof Jump) || e.kind !== "return") throw e;
    sh.status = e.count;
  } finally {
    const back = sh.traps.get("RETURN");
    if (back) yield* sh.trap(back);
    sh.sourced--;
    sh.args = args;
    sh.from = from;
    sh.frames.pop();
    sh.where = where;
    sh.line = line;
  }
  return sh.status;
};

const jump =
  (kind: "break" | "continue"): Builtin =>
  (sh, c) => {
    if (!sh.inLoop) {
      c.err(`${sh.where()}${kind}: only meaningful in a \`for', \`while', or \`until' loop\n`);
      return 0;
    }
    const n = number(sh, c, c.args[0], 1);
    if (n < 1) {
      c.err(`${sh.where()}${kind}: ${c.args[0]}: loop count out of range\n`);
      throw new Jump("break", 999);
    }
    sh.status = 0;
    throw new Jump(kind, n);
  };

export const BUILTINS: Record<string, Builtin> = {
  ":": () => 0,
  true: () => 0,
  false: () => 1,
  echo(sh, c) {
    if (sh.dash) {
      // O `echo` do dash só conhece `-n` e sempre interpreta `\\n`.
      const n = c.args[0] === "-n";
      const e = escapes(c.args.slice(n ? 1 : 0).join(" "), { echo: true });
      c.out(e.text + (n || e.stop ? "" : "\n"));
      return 0;
    }
    let i = 0;
    let nl = true;
    let esc = false;
    for (; /^-[neE]+$/.test(c.args[i] ?? ""); i++) {
      if (c.args[i]?.includes("n")) nl = false;
      esc = /e[^E]*$/.test(c.args[i] ?? "") || (esc && !c.args[i]?.includes("E"));
    }
    const text = c.args.slice(i).join(" ");
    if (!esc) c.out(text + (nl ? "\n" : ""));
    else {
      const e = escapes(text, { echo: true });
      c.out(e.text + (nl && !e.stop ? "\n" : ""));
    }
  },
  printf(sh, c) {
    let args = c.args;
    let into: string | undefined;
    if (args[0] === "-v") {
      into = args[1];
      args = args.slice(2);
    }
    if (args[0] === "--") args = args.slice(1);
    if (args.length === 0) {
      c.err("printf: usage: printf [-v var] format [arguments]\n");
      return 2;
    }
    const r = shellPrintf(args[0] as string, args.slice(1), {
      warn: (m) => c.err(`${sh.where()}printf: ${m}\n`),
      date: (f, a) =>
        strftime(
          f || "%X",
          a === undefined || a === "-1" ? c.now : a === "-2" ? c.k.sys.boot : Number(a) * 1000,
          sh.vars.get("TZ") ?? c.k.sys.timezone,
        ),
    });
    if (into)
      sh.vars.set(into.replace(/\[.*\]$/, ""), r.text, { key: /\[(.*)\]$/.exec(into)?.[1] });
    else c.out(r.text);
    return r.bad ? 1 : 0;
  },
  test: testCmd,
  "[": testCmd,
  cd,
  pwd(sh, c) {
    c.say(c.args.includes("-P") ? c.p.cwd : (sh.vars.get("PWD") ?? c.p.cwd));
  },
  pushd(sh, c) {
    const a = c.args[0];
    const cwd = sh.vars.get("PWD") ?? "";
    if (a === undefined || /^\+\d+$/.test(a)) {
      const n = a === undefined ? 1 : Number(a);
      const all = [cwd, ...sh.dirs];
      if (sh.dirs.length === 0 || n >= all.length) {
        c.err(
          `${sh.where()}pushd: ${a === undefined ? "no other directory" : `${a}: directory stack index out of range`}\n`,
        );
        return 1;
      }
      const turned =
        a === undefined
          ? [all[1] as string, all[0] as string, ...all.slice(2)]
          : [...all.slice(n), ...all.slice(0, n)];
      if (changeDir(sh, c, turned[0] as string)) return 1;
      sh.dirs = turned.slice(1);
    } else {
      if (changeDir(sh, c, a)) return 1;
      sh.dirs = [cwd, ...sh.dirs];
    }
    showDirs(sh, c);
  },
  popd(sh, c) {
    if (sh.dirs.length === 0) {
      c.err(`${sh.where()}popd: directory stack empty\n`);
      return 1;
    }
    if (changeDir(sh, c, sh.dirs[0] as string)) return 1;
    sh.dirs = sh.dirs.slice(1);
    showDirs(sh, c);
  },
  dirs(sh, c) {
    if (c.args.includes("-c")) sh.dirs = [];
    else
      showDirs(sh, c, {
        v: c.args.some((a) => a.includes("v")),
        p: c.args.includes("-p"),
        l: c.args.includes("-l"),
      });
  },
  exit(sh, c) {
    const code = number(sh, c, c.args[0], sh.status) & 255;
    if (sh.interactive) {
      if (sh.jobs.some((j) => sh.stateOf(j) === "Stopped") && !sh.warnedExit) {
        c.err("exit\nThere are stopped jobs.\n");
        sh.warnedExit = true;
        return 1;
      }
      c.err(sh.login ? "logout\n" : "exit\n");
    }
    throw new ExitShell(code);
  },
  logout(sh, c) {
    if (!sh.login) {
      c.err(`${sh.where()}logout: not login shell: use \`exit'\n`);
      return 1;
    }
    c.err("logout\n");
    throw new ExitShell(sh.status);
  },
  return(sh, c) {
    if (!sh.inFunction && sh.sourced === 0) {
      c.err(`${sh.where()}return: can only \`return' from a function or sourced script\n`);
      return 2;
    }
    throw new Jump("return", number(sh, c, c.args[0], sh.status) & 255);
  },
  break: jump("break"),
  continue: jump("continue"),
  shift(sh, c) {
    const n = number(sh, c, c.args[0], 1);
    if (n > sh.args.length || n < 0) return 1;
    sh.args = sh.args.slice(n);
  },
  export: declare,
  readonly: declare,
  declare,
  typeset: declare,
  local: declare,
  unset(sh, c) {
    let code = 0;
    let only = "";
    for (const a of c.args) {
      if (a === "-f" || a === "-v" || a === "-n") {
        only = a;
        continue;
      }
      const m = /^([A-Za-z_]\w*)\[(.*)\]$/.exec(a);
      const name = m?.[1] ?? a;
      if (only !== "-f" && sh.vars.find(name)?.readonly) {
        c.err(`${sh.where()}unset: ${name}: cannot unset: readonly variable\n`);
        code = 1;
      } else if (only !== "-f" && sh.vars.find(name)) {
        const map = sh.vars.find(name)?.map;
        sh.vars.unset(
          name,
          m
            ? map
              ? (m[2] as string).replace(/^(["'])(.*)\1$/, "$2")
              : String(evalArith(sh, m[2] as string))
            : undefined,
        );
      } else if (only !== "-v") sh.funcs.delete(name);
    }
    return code;
  },
  set: setCmd,
  shopt(sh, c) {
    const mode = c.args.find((a) => /^-[suqpo]+$/.test(a));
    const names = c.args.filter((a) => !a.startsWith("-"));
    const known = [
      "autocd",
      "cdspell",
      "checkjobs",
      "checkwinsize",
      "cmdhist",
      "direxpand",
      "dotglob",
      "execfail",
      "expand_aliases",
      "extglob",
      "failglob",
      "globskipdots",
      "globstar",
      "histappend",
      "huponexit",
      "inherit_errexit",
      "lastpipe",
      "lithist",
      "nocaseglob",
      "nocasematch",
      "nullglob",
      "patsub_replacement",
      "progcomp",
      "promptvars",
      "sourcepath",
      "xpg_echo",
    ];
    let code = 0;
    if (names.length === 0) {
      for (const n of known)
        if (!mode || (mode === "-s") === sh.shopts.has(n))
          c.say(`${n.padEnd(20)}\t${sh.shopts.has(n) ? "on" : "off"}`);
      return 0;
    }
    for (const n of names) {
      if (n === "login_shell") {
        if (mode !== "-q") c.say(`${n.padEnd(20)}\t${sh.login ? "on" : "off"}`);
        if (!sh.login) code = 1;
        continue;
      }
      if (!known.includes(n) && !sh.shopts.has(n)) {
        c.err(`${sh.where()}shopt: ${n}: invalid shell option name\n`);
        code = 1;
      } else if (mode?.includes("s")) sh.shopts.add(n);
      else if (mode?.includes("u")) sh.shopts.delete(n);
      else {
        if (!sh.shopts.has(n)) code = 1;
        if (!mode?.includes("q")) c.say(`${n.padEnd(20)}\t${sh.shopts.has(n) ? "on" : "off"}`);
      }
    }
    return code;
  },
  alias(sh, c) {
    let code = 0;
    const show = (n: string) =>
      c.say(`alias ${n}='${(sh.aliases.get(n) ?? "").replace(/'/g, "'\\''")}'`);
    const args = c.args.filter((a) => a !== "-p");
    if (args.length === 0) for (const n of [...sh.aliases.keys()].sort()) show(n);
    for (const a of args) {
      const i = a.indexOf("=");
      if (i > 0) sh.aliases.set(a.slice(0, i), a.slice(i + 1));
      else if (sh.aliases.has(a)) show(a);
      else {
        c.err(`${sh.where()}alias: ${a}: not found\n`);
        code = 1;
      }
    }
    return code;
  },
  unalias(sh, c) {
    let code = 0;
    if (c.args[0] === "-a") sh.aliases.clear();
    else
      for (const a of c.args)
        if (!sh.aliases.delete(a)) {
          c.err(`${sh.where()}unalias: ${a}: not found\n`);
          code = 1;
        }
    return code;
  },
  type(sh, c) {
    let code = 0;
    const flags = c.args.filter((a) => /^-[atpPf]+$/.test(a)).join("");
    for (const n of c.args.filter((a) => !a.startsWith("-"))) {
      if (flags.includes("t")) {
        const kind = sh.aliases.has(n)
          ? "alias"
          : isKeyword(n)
            ? "keyword"
            : sh.funcs.has(n)
              ? "function"
              : sh.hasBuiltin(n)
                ? "builtin"
                : sh.search(n).length > 0
                  ? "file"
                  : "";
        if (kind) c.say(kind);
        else code = 1;
        continue;
      }
      if (/p/i.test(flags)) {
        const hidden =
          !flags.includes("P") && (sh.aliases.has(n) || sh.funcs.has(n) || sh.hasBuiltin(n));
        const p = hidden ? undefined : sh.search(n)[0];
        if (p) c.say(p);
        else if (!hidden) code = 1;
        continue;
      }
      const lines = describe(sh, n, flags.includes("a"));
      if (lines.length === 0) {
        c.err(`${sh.where()}type: ${n}: not found\n`);
        code = 1;
      }
      for (const l of lines) c.say(l);
    }
    return code;
  },
  *command(sh, c): Co {
    const verbose = c.args[0] === "-V";
    if (c.args[0] === "-v" || verbose) {
      let code = 1;
      for (const n of c.args.slice(1)) {
        const lines = verbose ? describe(sh, n, false) : [];
        const alias = sh.aliases.get(n);
        const s = verbose
          ? lines[0]
          : alias !== undefined
            ? `alias ${n}='${alias}'`
            : isKeyword(n) || sh.funcs.has(n) || sh.hasBuiltin(n)
              ? n
              : (sh.hashed.get(n)?.path ?? sh.search(n)[0]);
        if (s) {
          c.say(s);
          code = 0;
        } else if (verbose) c.err(`${sh.where()}command: ${n}: not found\n`);
      }
      return code;
    }
    const args = c.args[0] === "-p" || c.args[0] === "--" ? c.args.slice(1) : c.args;
    if (args.length === 0) return 0;
    const saved = sh.funcs.get(args[0] as string);
    if (saved) sh.funcs.delete(args[0] as string);
    try {
      yield* sh.run(args);
    } finally {
      if (saved) sh.funcs.set(args[0] as string, saved);
    }
    return sh.status;
  },
  *builtin(sh, c): Co {
    if (!BUILTINS[c.args[0] ?? ""]) {
      c.err(`${sh.where()}builtin: ${c.args[0]}: not a shell builtin\n`);
      return 1;
    }
    yield* sh.run(c.args);
    return sh.status;
  },
  *eval(sh, c): Co {
    sh.status = 0;
    const depth = sh.evals++;
    try {
      yield* sh.source(c.args.join(" "), { line: sh.line });
    } finally {
      sh.evals = depth;
    }
    return sh.status;
  },
  source,
  ".": source,
  *exec(sh, c): Co {
    const args = [...c.args];
    let as: string | undefined;
    while (/^-[cla]/.test(args[0] ?? "")) if (args.shift() === "-a") as = args.shift();
    const path = args[0]?.includes("/") ? args[0] : sh.findProgram(args[0] ?? "");
    c.p.env = sh.environment();
    try {
      if (!path) throw new FsError("ENOENT", args[0]);
      c.fs.stat(path);
      const argv = [as ?? (args[0] as string), ...args.slice(1)];
      const task = c.k.loader(c.p, path, argv);
      c.p.argv = argv;
      c.p.traps = undefined;
      const code = yield* task;
      throw new ExitShell(code);
    } catch (e) {
      if (!(e instanceof FsError)) throw e;
      c.err(`${sh.where()}exec: ${args[0]}: ${path ? e.message : "not found"}\n`);
      const code = path ? 126 : 127;
      if (!sh.interactive) throw new ExitShell(code);
      return code;
    }
  },
  trap,
  kill: (sh, c) => killCmd(sh, c),
  jobs(sh, c) {
    const f = c.args.filter((a) => a.startsWith("-")).join("");
    for (const j of [...sh.jobs]) {
      const st = sh.stateOf(j);
      if ((f.includes("r") && st !== "Running") || (f.includes("s") && st !== "Stopped")) continue;
      if (f.includes("p")) c.say(String(j.pgid));
      else c.say(sh.jobLine(j, f.includes("l")));
      if (sh.guest) continue;
      j.told = st;
      if (st !== "Running" && st !== "Stopped") sh.dropJob(j);
    }
  },
  *fg(sh, c): Co {
    const j = sh.findJob(c.args[0] ?? "");
    if (!sh.interactive || !j) {
      c.err(
        `${sh.where()}fg: ${sh.interactive ? `${c.args[0] ?? "current"}: no such job` : "no job control"}\n`,
      );
      return 1;
    }
    c.say(j.src);
    yield* sh.resume(j);
    return sh.status;
  },
  bg(sh, c) {
    const j = c.args[0]
      ? sh.findJob(c.args[0])
      : (sh.jobs.filter((x) => sh.stateOf(x) === "Stopped").pop() ?? sh.findJob(""));
    if (!sh.interactive || !j) {
      c.err(
        `${sh.where()}bg: ${sh.interactive ? `${c.args[0] ?? "current"}: no such job` : "no job control"}\n`,
      );
      return 1;
    }
    if (sh.stateOf(j) === "Running") {
      c.err(`${sh.where()}bg: job ${j.id} already in background\n`);
      return 0;
    }
    c.k.signalGroup(j.pgid, SIG.CONT);
    j.told = "Running";
    sh.lastBg = j.pgid;
    c.say(`[${j.id}]${sh.jobMark(j)} ${j.src} &`);
  },
  *wait(sh, c): Co {
    const args = c.args.filter((a) => !a.startsWith("-"));
    if (c.args.some((a) => /^-[a-z]*n/.test(a))) {
      // `wait -n`: o primeiro que terminar, seja qual for.
      for (;;) {
        const list = sh.jobs.filter(
          (j) => args.length === 0 || args.some((a) => sh.findJob(a) === j || String(j.pgid) === a),
        );
        if (list.length === 0) return 127;
        const over = list.find((j) => !/^(Running|Stopped)$/.test(sh.stateOf(j)));
        if (over) {
          const code = over.procs[over.procs.length - 1]?.code ?? 0;
          sh.dropJob(over);
          return code;
        }
        yield { t: "child", pids: list.flatMap((j) => j.procs.map((p) => p.pid)), intr: true };
        if (c.p.pending.length > 0) {
          const sig = c.p.pending[0] as number;
          yield* sh.signals();
          return 128 + sig;
        }
      }
    }
    const jobs =
      args.length > 0
        ? args.map((a) =>
            a.startsWith("%")
              ? sh.findJob(a)
              : sh.jobs.find((j) => j.procs.some((p) => p.pid === Number(a))),
          )
        : [...sh.jobs];
    let code = 0;
    for (const [i, j] of jobs.entries()) {
      if (!j) {
        const done = sh.doneCodes.get(Number(args[i]));
        if (done !== undefined) {
          code = done;
          continue;
        }
        c.err(
          `${sh.where()}wait: ${args[i]?.startsWith("%") ? `${args[i]}: no such job` : `pid ${args[i]} is not a child of this shell`}\n`,
        );
        code = 127;
        continue;
      }
      for (;;) {
        const live = j.procs.filter((p) => p.state !== "Z" && c.k.procs.has(p.pid));
        if (live.length === 0) break;
        yield { t: "child", pids: live.map((p) => p.pid), intr: true };
        if (c.p.pending.length > 0) {
          const sig = c.p.pending[0] as number;
          yield* sh.signals();
          return 128 + sig;
        }
      }
      code = args.length > 0 ? (j.procs[j.procs.length - 1]?.code ?? 0) : 0;
      if (sh.interactive) sh.report();
      else sh.dropJob(j);
    }
    return code;
  },
  disown(sh, c) {
    const j = sh.findJob(c.args.find((a) => !a.startsWith("-")) ?? "");
    if (!j) {
      c.err(`${sh.where()}disown: current: no such job\n`);
      return 1;
    }
    if (!c.args.includes("-h")) sh.jobs = sh.jobs.filter((x) => x !== j);
  },
  read: (sh, c) => readCmd(sh, c),
  *mapfile(sh, c): Co {
    const args = [...c.args];
    let strip = false;
    let delim = "\n";
    let max = 0;
    let skip = 0;
    let name = "MAPFILE";
    let origin: number | undefined;
    let fd = 0;
    while (args.length > 0) {
      const a = args.shift() as string;
      if (!/^-[a-zA-Z]/.test(a)) {
        if (a !== "--") name = a;
        continue;
      }
      for (let j = 1; j < a.length; j++) {
        const f = a[j] as string;
        if (f === "t") {
          strip = true;
          continue;
        }
        if (!"dnsuOCc".includes(f)) {
          c.err(
            `${sh.where()}${c.name}: -${f}: invalid option\n${c.name}: usage: ${c.name} [-d delim] [-n count] [-O origin] [-s count] [-t] [-u fd] [-C callback] [-c quantum] [array]\n`,
          );
          return 2;
        }
        const v = a.slice(j + 1) || (args.shift() ?? "");
        if (f === "d") delim = v[0] ?? "\0";
        else if (f === "n") max = Number(v);
        else if (f === "s") skip = Number(v);
        else if (f === "u") fd = Number(v);
        else if (f === "O") origin = Number(v);
        else c.unsupported(`\`${c.name} -${f}\``, "Chama uma função a cada tanto de linhas.");
        break;
      }
    }
    let text = "";
    if (fd === 0) text = yield* c.stdin();
    else
      for (;;) {
        const l = yield* c.k.readLine(c.p, fd);
        if (l === null) break;
        text += l;
      }
    let items = text.split(delim).map((l) => l + delim);
    const tail = items.pop()?.slice(0, -1) ?? "";
    if (tail !== "") items.push(tail);
    items = items.slice(skip, max > 0 ? skip + max : undefined);
    const values = items.map((l) => (strip && l.endsWith(delim) ? l.slice(0, -1) : l));
    if (origin === undefined)
      sh.vars.setList(
        name,
        values.map((l) => [undefined, l]),
      );
    else for (const [i, l] of values.entries()) sh.vars.set(name, l, { key: String(origin + i) });
    return 0;
  },
  getopts(sh, c) {
    const [spec, name, ...rest] = c.args;
    if (!spec || !name) {
      c.err("getopts: usage: getopts optstring name [arg ...]\n");
      return 2;
    }
    const args = c.args.length > 2 ? rest : sh.args;
    let ind = Number(sh.vars.get("OPTIND") ?? 1);
    if (ind < 1) ind = 1;
    if (ind !== sh.optState.ind) sh.optState = { ind, pos: 1 };
    const quiet = spec.startsWith(":");
    const arg = args[ind - 1];
    const finish = (code: number) => {
      sh.vars.set("OPTIND", String(ind));
      sh.optState.ind = ind;
      return code;
    };
    if (arg === undefined || !/^-./.test(arg) || arg === "--") {
      if (arg === "--") ind++;
      sh.vars.set(name, "?");
      return finish(1);
    }
    const ch = arg[sh.optState.pos] as string;
    sh.optState.pos++;
    const step = () => {
      if (sh.optState.pos >= arg.length) {
        ind++;
        sh.optState.pos = 1;
      }
    };
    const at = spec.indexOf(ch, quiet ? 1 : 0);
    if (at < 0 || ch === ":") {
      step();
      sh.vars.set(name, "?");
      if (quiet) sh.vars.set("OPTARG", ch);
      else {
        sh.vars.unset("OPTARG");
        c.err(`${sh.name}: illegal option -- ${ch}\n`);
      }
      return finish(0);
    }
    if (spec[at + 1] !== ":") {
      step();
      sh.vars.unset("OPTARG");
      sh.vars.set(name, ch);
      return finish(0);
    }
    let value: string | undefined = arg.slice(sh.optState.pos);
    if (value === "") value = args[ind++];
    ind++;
    sh.optState.pos = 1;
    if (value === undefined) {
      ind = args.length + 1;
      sh.vars.set(name, quiet ? ":" : "?");
      if (quiet) sh.vars.set("OPTARG", ch);
      else c.err(`${sh.name}: option requires an argument -- ${ch}\n`);
      return finish(0);
    }
    sh.vars.set("OPTARG", value);
    sh.vars.set(name, ch);
    return finish(0);
  },
  let(sh, c) {
    if (c.args.length === 0) throw new ShellError("expression expected");
    let v = 0n;
    for (const a of c.args) v = evalArith(sh, a);
    return v === 0n ? 1 : 0;
  },
  history(sh, c) {
    const a = c.args[0];
    if (a === "-c") {
      sh.history.length = 0;
      return 0;
    }
    if (a === "-w" || a === "-a") {
      c.fs.write(sh.vars.get("HISTFILE") ?? "", sh.history.map((h) => `${h}\n`).join(""));
      return 0;
    }
    if (a === "-d") {
      sh.history.splice(Number(c.args[1]) - 1, 1);
      return 0;
    }
    if (a !== undefined && !/^\d+$/.test(a)) {
      c.err(
        `${sh.where()}history: ${a}: ${a.startsWith("-") ? "invalid option" : "numeric argument required"}\n`,
      );
      return 1;
    }
    const from = a === undefined ? 0 : Math.max(0, sh.history.length - Number(a));
    for (const [i, h] of sh.history.entries())
      if (i >= from) c.say(`${String(i + 1).padStart(5)}  ${h}`);
  },
  fc(sh, c) {
    if (!c.args.includes("-l"))
      c.unsupported(
        "`fc`",
        "Abre o último comando num editor.",
        "Use a seta para cima e edite a linha.",
      );
    const from = Math.max(0, sh.history.length - 16);
    for (const [i, h] of sh.history.entries()) if (i >= from) c.say(`${i + 1}\t ${h}`);
  },
  umask(sh, c) {
    const a = c.args.find((x) => !x.startsWith("-") || /^-[rwx]/.test(x));
    if (a === undefined) {
      const m = c.p.umask;
      if (c.args.includes("-S")) {
        const part = (n: number) => `${n & 4 ? "r" : ""}${n & 2 ? "w" : ""}${n & 1 ? "x" : ""}`;
        const k = ~m & 0o777;
        c.say(`u=${part(k >> 6)},g=${part((k >> 3) & 7)},o=${part(k & 7)}`);
      } else c.say(`${c.args.includes("-p") ? "umask " : ""}${m.toString(8).padStart(4, "0")}`);
      return 0;
    }
    if (/^[0-7]+$/.test(a)) {
      c.p.umask = Number.parseInt(a, 8) & 0o777;
      return 0;
    }
    if (/^\d+$/.test(a)) {
      c.err(`${sh.where()}umask: ${a}: octal number out of range\n`);
      return 1;
    }
    let keep = ~c.p.umask & 0o777;
    for (const cl of a.split(",")) {
      const m = /^([ugoa]*)([-+=])([rwx]*)$/.exec(cl);
      if (!m) {
        c.err(`${sh.where()}umask: \`${cl[0]}': invalid symbolic mode operator\n`);
        return 1;
      }
      const bits = [...(m[3] ?? "")].reduce((n, x) => n | { r: 4, w: 2, x: 1 }[x as "r"], 0);
      for (const w of m[1] && !m[1].includes("a") ? m[1] : "ugo") {
        const s = { u: 6, g: 3, o: 0 }[w as "u"];
        if (m[2] === "=") keep = (keep & ~(7 << s)) | (bits << s);
        else keep = m[2] === "+" ? keep | (bits << s) : keep & ~(bits << s);
      }
    }
    c.p.umask = ~keep & 0o777;
  },
  hash(sh, c) {
    const flags = new Set<string>();
    const names: string[] = [];
    let path: string | undefined;
    for (let i = 0; i < c.args.length; i++) {
      const a = c.args[i] as string;
      if (names.length > 0 || !/^-./.test(a) || a === "--") {
        if (a !== "--") names.push(a);
        continue;
      }
      for (const f of a.slice(1)) {
        if (!"lrpdt".includes(f)) {
          c.err(
            `${sh.where()}hash: -${f}: invalid option\nhash: usage: hash [-lr] [-p pathname] [-dt] [name ...]\n`,
          );
          return 2;
        }
        flags.add(f);
        if (f === "p") path = c.args[++i];
      }
    }
    let code = 0;
    const lost = (n: string) => {
      c.err(`${sh.where()}hash: ${n}: not found\n`);
      code = 1;
    };
    if (flags.has("r")) sh.hashed.clear();
    if (names.length === 0) {
      if (flags.has("r")) return 0;
      if (sh.hashed.size === 0) c.say("hash: hash table empty");
      else if (flags.has("l"))
        for (const [n, h] of sh.hashed) c.say(`builtin hash -p ${h.path} ${n}`);
      else {
        c.say("hits\tcommand");
        for (const h of sh.hashed.values()) c.say(`${String(h.hits).padStart(4)}\t${h.path}`);
      }
      return 0;
    }
    for (const n of names) {
      const known = sh.hashed.get(n);
      if (flags.has("t")) {
        if (known) c.say(`${names.length > 1 ? `${n}\t` : ""}${known.path}`);
        else lost(n);
      } else if (flags.has("d")) {
        if (!sh.hashed.delete(n)) lost(n);
      } else if (path !== undefined) sh.hashed.set(n, { path, hits: 0 });
      else if (!n.includes("/") && !BUILTINS[n] && !sh.funcs.has(n)) {
        const at = sh.search(n)[0];
        if (at) sh.hashed.set(n, { path: at, hits: 0 });
        else lost(n);
      }
    }
    return code;
  },
  ulimit(sh, c) {
    const rows: [string, string, string][] = [
      ["core file size              (blocks, -c)", "c", "0"],
      ["data seg size               (kbytes, -d)", "d", "unlimited"],
      ["scheduling priority                 (-e)", "e", "0"],
      ["file size                   (blocks, -f)", "f", "unlimited"],
      ["pending signals                     (-i)", "i", "15465"],
      ["max locked memory           (kbytes, -l)", "l", "8192"],
      ["max memory size             (kbytes, -m)", "m", "unlimited"],
      ["open files                          (-n)", "n", "1024"],
      ["pipe size                (512 bytes, -p)", "p", "8"],
      ["stack size                  (kbytes, -s)", "s", "8192"],
      ["cpu time                   (seconds, -t)", "t", "unlimited"],
      ["max user processes                  (-u)", "u", "15465"],
      ["virtual memory              (kbytes, -v)", "v", "unlimited"],
      ["file locks                          (-x)", "x", "unlimited"],
    ];
    const flags = c.args
      .filter((a) => a.startsWith("-"))
      .join("")
      .replace(/-/g, "");
    if (flags.includes("a")) for (const r of rows) c.say(`${r[0]} ${r[2]}`);
    else {
      const f = flags.replace(/[SH]/g, "") || "f";
      const row = rows.find((r) => r[1] === f);
      if (c.args.some((a) => /^\d+$|^unlimited$/.test(a))) return 0;
      if (!row) {
        c.err(`${sh.where()}ulimit: -${f}: invalid option\n`);
        return 2;
      }
      c.say(f === "n" && flags.includes("H") ? "1048576" : row[2]);
    }
  },
  times(_, c) {
    c.out("0m0.010s 0m0.006s\n0m0.022s 0m0.014s\n");
  },
  help(sh, c) {
    const topic = c.args.find((a) => !a.startsWith("-"));
    if (topic === undefined) {
      c.say(
        "Comandos internos do bash. Use `help NOME` para um deles e `man COMANDO` para os programas.\n",
      );
      const names = Object.keys(BUILTINS)
        .filter((n) => /\w/.test(n))
        .sort();
      for (let i = 0; i < names.length; i += 6)
        c.say(
          names
            .slice(i, i + 6)
            .map((n) => n.padEnd(12))
            .join("")
            .trimEnd(),
        );
      return 0;
    }
    const text =
      manual(topic) ?? (BUILTINS[topic] ? `${topic}: comando interno do bash.` : undefined);
    if (!text) {
      c.err(
        `${sh.where()}help: no help topics match \`${topic}'.  Try \`help help' or \`man -k ${topic}' or \`info ${topic}'.\n`,
      );
      return 1;
    }
    c.say(text);
  },
  enable: (_, c) => c.unsupported("`enable`", "Liga e desliga comandos internos do bash."),
  bind: (_, c) => c.unsupported("`bind`", "Configura atalhos de teclado do bash."),
  complete: (_, c) =>
    c.unsupported("`complete`", "Define como o Tab completa os argumentos de um comando."),
  compgen: (_, c) => c.unsupported("`compgen`", "Gera as sugestões do Tab."),
  suspend: (_, c) => c.unsupported("`suspend`", "Para o próprio shell até receber SIGCONT."),
  caller(sh, c) {
    const n = Number(c.args[0] ?? 0);
    const line = sh.vars.item("BASH_LINENO", n);
    if (!sh.inFunction || line === undefined) return 1;
    const src = sh.vars.item("BASH_SOURCE", n + 1);
    if (c.args.length === 0) c.say(`${line} ${src ?? "NULL"}`);
    else if (src === undefined) return 1;
    else c.say(`${line} ${sh.vars.item("FUNCNAME", n + 1)} ${src}`);
  },
};
BUILTINS.readarray = BUILTINS.mapfile as Builtin;
