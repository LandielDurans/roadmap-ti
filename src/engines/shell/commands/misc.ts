// Utilitários avulsos: data, ambiente, contas, tempo, editor, paginador e o próprio bash.
import { BUILTINS } from "../builtins";
import { type Cmd, type CommandFn, cq, pad, searchPath } from "../cmd";
import { FsError } from "../fs";
import { type Co, SIG, SIGNALS, signalNumber } from "../kernel";
import { MANUALS, manual } from "../man";
import { toJs } from "../regex";
import { Jump, Shell } from "../shell";
import { parseDate, strftime } from "../time";
import { zoneOf } from "./files";
import { edit, page } from "./screen";

/** Versão em arquivo de um comando interno: `/usr/bin/echo`. */
const outer =
  (name: string): CommandFn =>
  (c: Cmd) =>
    (BUILTINS[name] as NonNullable<(typeof BUILTINS)[string]>)(new Shell(c.k, c.p), c);

/** No Debian e no Ubuntu, `sh` é o dash: lê só o que o POSIX descreve. */
const dash: CommandFn = (c: Cmd) => bashAs(c, true);
const bash: CommandFn = (c: Cmd) => bashAs(c, false);
const bashAs = function* (c: Cmd, posix: boolean): Co {
  const sh = new Shell(c.k, c.p);
  sh.dash = posix;
  const args = [...c.args];
  let command: string | undefined;
  let check = false;
  let interactive = false;
  sh.login = (c.p.argv[0] ?? "").startsWith("-");
  let stdin = false;
  let rc = true;
  let profile = true;
  while (/^[-+]./.test(args[0] ?? "") && args[0] !== "--") {
    const a = args.shift() as string;
    if (a.startsWith("--")) {
      if (a === "--login") sh.login = true;
      else if (a === "--norc") rc = false;
      else if (a === "--noprofile") profile = false;
      else if (a === "--posix") continue;
      else if (a === "--version") {
        c.say("GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)");
        return 0;
      } else if (a === "--help") {
        c.help();
        return 0;
      } else if (a === "--rcfile" || a === "--init-file") args.shift();
      else {
        c.err(`bash: ${a}: invalid option\n`);
        return 2;
      }
      continue;
    }
    const on = a[0] === "-";
    let wantO = false;
    let wantC = false;
    for (const f of a.slice(1)) {
      if (f === "c") {
        wantC = true;
        sh.flags.add(f);
      } else if (f === "n" && on) check = true;
      else if (f === "i") interactive = true;
      else if (f === "l") sh.login = true;
      else if (f === "s") stdin = true;
      else if (f === "o") wantO = true;
      else if (f === "O") {
        const name = args.shift() ?? "";
        if (on) sh.shopts.add(name);
        else sh.shopts.delete(name);
      } else if (/[abefhkmuvxBCEHPT]/.test(f)) {
        if (on) sh.flags.add(f);
        else sh.flags.delete(f);
      } else {
        c.err(`bash: -${f}: invalid option\n`);
        return 2;
      }
    }
    if (wantO) {
      const name = args.shift() ?? "";
      if (name === "pipefail") sh.pipefail = on;
      else {
        const f = {
          errexit: "e",
          nounset: "u",
          xtrace: "x",
          verbose: "v",
          noglob: "f",
          noexec: "n",
          noclobber: "C",
        }[name];
        if (f) sh.flags.add(f);
      }
    }
    if (wantC) command = "";
  }
  if (args[0] === "--") args.shift();
  sh.name = c.name;
  sh.pidOfMain = c.p.pid;
  sh.init(c.p.env);
  // `bash -l script` e `#!/bin/bash -l`: o perfil é lido antes, como numa entrada na máquina.
  const run = (then: () => Co<unknown>, typed = false) =>
    sh.main(() =>
      (sh.login && profile) || (typed && rc && !sh.login) ? start(sh, c, then, typed) : then(),
    );
  if (command !== undefined) {
    const src = args.shift();
    if (src === undefined) {
      c.err(`${sh.name}: -c: option requires an argument\n`);
      return 2;
    }
    if (args.length > 0) sh.name = args.shift() as string;
    sh.args = args;
    // `bash -ic`: lê o ~/.bashrc e aceita os apelidos, mas roda só o que foi pedido.
    const then = function* (): Co<void> {
      if (interactive) {
        for (const f of "imH") sh.flags.add(f);
        sh.shopts.add("expand_aliases");
        sh.interactive = false;
        sh.where = sh.tag;
      }
      yield* sh.source(src, { check });
    };
    return yield* run(then, interactive);
  }
  if (args.length > 0 && !stdin) {
    const file = args.shift() as string;
    sh.args = args;
    let src: string;
    try {
      const path =
        c.fs.exists(file) || file.includes("/")
          ? file
          : (searchPath(c.fs, c.env("PATH") ?? "", file)[0] ?? file);
      if (c.fs.isDir(path)) {
        c.err(`${sh.name}: ${file}: Is a directory\n`);
        return 126;
      }
      src = c.fs.read(path);
      if (/^\x7fELF/.test(src)) {
        c.err(`${file}: ${file}: cannot execute binary file\n`);
        return 126;
      }
    } catch (e) {
      const why = c.why(e);
      c.err(`${sh.name}: ${file}: ${why}\n`);
      return why === "Permission denied" ? 126 : 127;
    }
    sh.name = file;
    sh.script = file;
    return yield* run(() => sh.source(src, { check }));
  }
  if (!interactive && !c.tty(0)) {
    const src = yield* c.stdin();
    sh.args = args;
    return yield* run(() => sh.source(src, { check }));
  }
  sh.args = args;
  if (sh.login ? profile : rc) yield* start(sh, c, function* () {}, true);
  return yield* sh.interact();
};
/** Lê os arquivos de partida do shell antes de seguir. */
export function* start(sh: Shell, c: Cmd, then: () => Co<unknown>, interactive = false): Co<void> {
  const home = c.env("HOME") ?? "/";
  const run = function* (path: string): Co<boolean> {
    if (!c.fs.can(path, 4)) return false;
    sh.interactive = interactive;
    const { from, where } = sh;
    sh.from = path;
    if (!interactive) sh.where = () => `${path}: line ${sh.line}: `;
    try {
      yield* sh.source(c.fs.read(path));
    } catch (e) {
      // `return` no perfil só encerra a leitura dele, e não a sessão.
      if (e instanceof Jump && e.kind === "return") sh.status = e.count;
      else if (!(e instanceof FsError)) throw e;
    } finally {
      sh.from = from;
      sh.where = where;
    }
    return true;
  };
  sh.sourced++;
  if (interactive && sh.dash) sh.vars.set("PS1", c.p.uid === 0 ? "# " : "$ ");
  if (interactive && sh.vars.get("PS1") === undefined) sh.vars.set("PS1", "\\s-\\v\\$ ");
  if (sh.login) {
    yield* run("/etc/profile");
    for (const f of sh.dash ? [".profile"] : [".bash_profile", ".bash_login", ".profile"])
      if (yield* run(`${home}/${f}`)) break;
  } else if (!sh.dash) {
    yield* run("/etc/bash.bashrc");
    yield* run(`${home}/.bashrc`);
  }
  sh.sourced--;
  if (!interactive) {
    yield* then();
    return;
  }
  const hist = sh.vars.get("HISTFILE") ?? (c.tty(0) ? `${home}/.bash_history` : undefined);
  if (hist && c.tty(0)) {
    sh.vars.set("HISTFILE", hist);
    if (c.fs.can(hist, 4)) sh.history = c.fs.read(hist).split("\n").filter(Boolean);
  }
  sh.status = 0;
  yield* then();
}

const date: CommandFn = (c: Cmd) => {
  const o = c.opts(
    "d:uRI::r:s:f:",
    {
      "date:": "d",
      utc: "u",
      universal: "u",
      "rfc-email": "R",
      "iso-8601::": "I",
      "rfc-3339:": "3339",
      "reference:": "r",
      "set:": "s",
    },
    "--debug --resolution",
  );
  const tz = o.has("u") ? "UTC" : zoneOf(c);
  if (o.has("s")) {
    if (!c.root) c.warn("cannot set date: Operation not permitted");
    const t = parseDate(o.get("s") as string, c.now, tz);
    if (t === undefined) c.fail(`invalid date ${cq(o.get("s") as string)}`);
    c.say(strftime("%a %b %e %H:%M:%S %Z %Y", t, tz));
    if (!c.root) return 1;
    c.k.fs.now = t;
    // Como `timer_time_change`: disparo que ficou no futuro passa a valer agora. Dentro de uma
    // tarefa não: ela mesma voltaria o relógio e se chamaria outra vez, sem fim.
    if (c.k.depth === 0)
      for (const [n, at] of c.k.sys.lastRun) if (at > t) c.k.sys.lastRun.set(n, t);
    return 0;
  }
  let t = c.now;
  const d = o.get("d");
  if (d !== undefined) {
    const v = parseDate(d, c.now, tz);
    if (v === undefined) c.fail(`invalid date ${cq(d)}`);
    t = v;
  }
  const r = o.get("r");
  if (r !== undefined) {
    try {
      t = c.fs.stat(r).mtime;
    } catch (e) {
      c.fail(`${r}: ${c.why(e)}`);
    }
  }
  let f = "%a %b %e %H:%M:%S %Z %Y";
  if (o.has("R")) f = "%a, %d %b %Y %H:%M:%S %z";
  if (o.has("I")) {
    const kinds = ["hours", "minutes", "date", "seconds", "ns"];
    const kind = kinds.find((x) => x.startsWith(o.get("I") ?? "date"));
    if (!kind) {
      c.warn(`invalid argument ${cq(o.get("I") as string)} for ${cq("--iso-8601")}`);
      c.err(
        `Valid arguments are:\n${kinds.map((x) => `  - ${cq(x)}\n`).join("")}Try 'date --help' for more information.\n`,
      );
      return 1;
    }
    f =
      {
        date: "%Y-%m-%d",
        hours: "%Y-%m-%dT%H%:z",
        minutes: "%Y-%m-%dT%H:%M%:z",
        seconds: "%Y-%m-%dT%H:%M:%S%:z",
        ns: "%Y-%m-%dT%H:%M:%S,%N%:z",
      }[kind] ?? "%Y-%m-%d";
  }
  if (o.has("3339")) f = o.get("3339") === "date" ? "%Y-%m-%d" : "%Y-%m-%d %H:%M:%S%:z";
  const extra = o.rest[0];
  if (extra !== undefined) {
    if (!extra.startsWith("+")) {
      if (/^\d{8}/.test(extra))
        c.unsupported(
          "Mudar o relógio com `date MMDDhhmm`",
          "Ajusta a hora da máquina.",
          "Use `sudo date -s '2026-03-10 15:00'` ou `timedatectl`.",
        );
      c.usage(
        o.rest.length > 1
          ? `extra operand ${cq(o.rest[1] as string)}`
          : `invalid date ${cq(extra)}`,
      );
    }
    if (o.rest.length > 1) c.usage(`extra operand ${cq(o.rest[1] as string)}`);
    f = extra.slice(1);
  }
  c.say(strftime(f, t, tz));
};

const cal: CommandFn = (c: Cmd) => {
  const o = c.opts("3my1", { monday: "m", three: "3", year: "y" });
  const now = new Date(c.now + c.k.sys.tzOffset(c.env("TZ")) * 60_000);
  let [m, y] = [now.getUTCMonth(), now.getUTCFullYear()];
  if (o.rest.length === 1) y = Number(o.rest[0]);
  if (o.rest.length >= 2) {
    m = Number(o.rest[o.rest.length - 2]) - 1;
    y = Number(o.rest[o.rest.length - 1]);
  }
  if (!(m >= 0 && m < 12) || !(y > 0)) c.fail(`illegal month value: use 1-12`);
  const month = (year: number, mon: number, head: boolean): string[] => {
    const first = new Date(Date.UTC(year, mon, 1));
    const days = new Date(Date.UTC(year, mon + 1, 0)).getUTCDate();
    const offset = (first.getUTCDay() - (o.has("m") ? 1 : 0) + 7) % 7;
    const name = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ][mon] as string;
    const title = head ? `${name} ${year}` : name;
    const out = [
      `${" ".repeat(Math.floor((20 - title.length) / 2))}${title}`.padEnd(20),
      o.has("m") ? "Mo Tu We Th Fr Sa Su" : "Su Mo Tu We Th Fr Sa",
    ];
    for (let w = 0; w < 6; w++)
      out.push(
        Array.from({ length: 7 }, (_, i) => w * 7 + i - offset + 1)
          .map((d) => (d >= 1 && d <= days ? String(d).padStart(2) : "  "))
          .join(" "),
      );
    return out;
  };
  const print = (list: string[][]) => {
    for (let i = 0; i < 8; i++)
      c.say(
        list
          .map((l) => l[i])
          .join("  ")
          .trimEnd()
          .padEnd(i === 0 ? 0 : 0) || "",
      );
  };
  if (o.has("y") || o.rest.length === 1) {
    c.say(`${" ".repeat(30)}${y}`);
    for (let q = 0; q < 4; q++) print([0, 1, 2].map((k) => month(y, q * 3 + k, false)));
  } else if (o.has("3"))
    print(
      [-1, 0, 1].map((k) =>
        month(m + k < 0 ? y - 1 : m + k > 11 ? y + 1 : y, (m + k + 12) % 12, true),
      ),
    );
  else print([month(y, m, true)]);
};

const env: CommandFn = function* (c: Cmd): Co {
  const args = [...c.args];
  const vars = c.name === "env" ? c.p.env : new Map(c.p.env);
  for (;;) {
    const a = args[0];
    if (a === "-i" || a === "-" || a === "--ignore-environment") vars.clear();
    else if (a === "-u" || a === "--unset") vars.delete(args.splice(1, 1)[0] ?? "");
    else if (a?.startsWith("-u")) vars.delete(a.slice(2));
    else if (a?.startsWith("--unset=")) vars.delete(a.slice(8));
    else if (a === "-C" || a === "--chdir") c.p.cwd = c.fs.real(args.splice(1, 1)[0] ?? ".");
    else if (a?.startsWith("-S")) args.splice(1, 0, ...a.slice(2).trim().split(/\s+/));
    else if (a === "--help") {
      c.help();
      return 0;
    } else if (a?.startsWith("-") && a !== "--") {
      c.usageCode = 125;
      c.usage(a.startsWith("--") ? `unrecognized option '${a}'` : `invalid option -- '${a[1]}'`);
    } else break;
    args.shift();
  }
  if (args[0] === "--") args.shift();
  while (/^[^=]+=/.test(args[0] ?? "")) {
    const a = args.shift() as string;
    vars.set(a.slice(0, a.indexOf("=")), a.slice(a.indexOf("=") + 1));
  }
  if (args.length === 0) {
    for (const [k, v] of vars) c.say(`${k}=${v}`);
    return 0;
  }
  return yield* replace(c, args);
};
/** Troca este processo por outro programa, como o `exec` do C. */
export function* replace(c: Cmd, argv: string[], fail = 127): Co {
  const path = c.which(argv[0] as string)[0];
  if (!path) {
    const n = argv[0]?.includes("/") ? c.fs.look(argv[0]) : undefined;
    c.warn(`${cq(argv[0] as string)}: ${n ? "Permission denied" : "No such file or directory"}`);
    return n ? 126 : fail;
  }
  try {
    const task = c.k.loader(c.p, path, argv);
    c.p.argv = argv;
    return yield* task;
  } catch (e) {
    if (!(e instanceof FsError)) throw e;
    c.warn(`${cq(argv[0] as string)}: ${e.message}`);
    return 126;
  }
}

const seconds = (c: Cmd, s: string): number => {
  const m = /^(\d+(?:\.\d*)?|\.\d+)([smhd]?)$/.exec(s);
  if (!m) return s === "infinity" ? 1e12 : c.usage(`invalid time interval ${cq(s)}`);
  return Number(m[1]) * { s: 1, m: 60, h: 3600, d: 86400, "": 1 }[m[2] as "s"] * 1000;
};
const sleep: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("", {});
  if (o.rest.length === 0) c.usage("missing operand");
  yield { t: "sleep", until: c.now + o.rest.reduce((n, s) => n + seconds(c, s), 0) };
  return 0;
};
const timeout: CommandFn = function* (c: Cmd): Co {
  c.usageCode = 125;
  const o = c.opts(
    "s:k:vfp",
    { "signal:": "s", "kill-after:": "k", verbose: "v", foreground: "f", "preserve-status": "p" },
    "",
    { stop: true },
  );
  const [time, ...cmd] = o.rest;
  if (time === undefined || cmd.length === 0)
    c.usage(time === undefined ? "missing operand" : `missing operand after ${cq(time)}`);
  const limit = seconds(c, time);
  let sig =
    signalNumber(o.get("s") ?? "TERM") ?? c.usage(`${cq(o.get("s") ?? "")}: invalid signal`);
  const p = c.child(cmd, undefined, "failed to run command ");
  if (typeof p === "number") return p;
  let until = limit === 0 ? undefined : c.now + limit;
  let late = false;
  const dead = () => p.state === "Z" || !c.k.procs.has(p.pid);
  while (!dead()) {
    yield { t: "child", pids: [p.pid], until };
    if (until !== undefined && c.now >= until && !dead()) {
      if (o.has("v")) c.warn(`sending signal ${SIGNALS[sig]} to command ${cq(cmd[0] as string)}`);
      // O sinal vai para o grupo: alcança os filhos dos filhos. Com `-f`, só para o comando.
      const all = o.has("f")
        ? [p]
        : [...c.k.procs.values()].filter((q) => c.k.under(q, p.pid)).reverse();
      if (sig) for (const q of all) c.k.signal(q, sig);
      // O programa pode tratar o sinal e demorar: o `timeout` espera por ele, ou pelo prazo do `-k`.
      const wait = !late && o.has("k") ? seconds(c, o.get("k") as string) : 0;
      until = wait > 0 ? c.now + wait : undefined;
      late = true;
      sig = SIG.KILL;
    }
  }
  c.k.reap(p.pid);
  if (late && p.sig === SIG.KILL && !o.has("f")) {
    // O KILL vai para o grupo inteiro, e o próprio `timeout` cai junto.
    c.k.signal(c.p, SIG.KILL);
    yield { t: "run" };
  }
  return !late || o.has("p") ? p.code : p.sig === SIG.KILL ? 137 : 124;
};
const nohup: CommandFn = function* (c: Cmd): Co {
  if (c.args.length === 0) {
    c.usageCode = 125;
    c.usage("missing operand");
  }
  c.p.ignored.add(SIG.HUP);
  if (c.tty(1)) {
    let file = "nohup.out";
    let node: ReturnType<typeof c.fs.open>;
    try {
      node = c.fs.open(file, { append: true, mode: 0o600 });
    } catch {
      file = `${c.env("HOME")}/nohup.out`;
      node = c.fs.open(file, { append: true, mode: 0o600 });
    }
    c.warn(
      `${c.tty(0) ? "ignoring input and " : ""}appending output to ${cq(file).replace(/[‘’]/g, "'")}`,
    );
    c.open(1, { r: false, w: true, append: true, node });
    if (c.tty(2)) c.open(2, { r: false, w: true, append: true, node });
  }
  if (c.tty(0)) c.open(0, { r: true, w: false, dev: "null" });
  return yield* replace(c, c.args);
};
const watch: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "n:dtgxcbe",
    {
      "interval:": "n",
      "differences::": "d",
      "no-title": "t",
      chgexit: "g",
      exec: "x",
      color: "c",
    },
    "",
    { stop: true },
  );
  if (o.rest.length === 0) {
    c.err("\nUsage:\n watch [options] command\n");
    return 1;
  }
  const cmd = o.rest.join(" ");
  const run = c.sync(o.has("x") ? o.rest : ["sh", "-c", cmd], { capture: true });
  const n = Number(o.get("n") ?? 2).toFixed(1);
  const right = `${c.k.sys.hostname}: ${strftime("%a %b %e %H:%M:%S %Y", c.now, zoneOf(c))}`;
  const left = `Every ${n}s: ${cmd}`;
  const head = o.has("t")
    ? ""
    : `${pad(left, Math.max(left.length + 1, c.cols - right.length))}${right}\n\n`;
  yield* page(c, `watch ${cmd}`, head + run.out);
  return 0;
};
const time: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "pf:o:v",
    { portability: "p", "format:": "f", verbose: "v" },
    "-aq --append --output",
    { stop: true },
  );
  if (o.rest.length === 0) {
    c.err(
      "Usage: time [-apvV] [-f format] [-o file] [--append] [--verbose]\n       [--portability] [--format=format] [--output=file] [--version]\n       [--quiet] [--help] command [arg...]\n",
    );
    return 125;
  }
  const at = c.now;
  const code = yield* c.exec(o.rest);
  const s = (c.now - at) / 1000;
  if (o.has("p")) c.err(`real ${s.toFixed(2)}\nuser 0.00\nsys 0.00\n`);
  else
    c.err(
      `0.00user 0.00system 0:${s.toFixed(2).padStart(5, "0")}elapsed ${s > 0 ? 0 : 100}%CPU (0avgtext+0avgdata 2048maxresident)k\n0inputs+0outputs (0major+96minor)pagefaults 0swaps\n`,
    );
  return code;
};

const expr: CommandFn = (c: Cmd) => {
  c.usageCode = 2;
  const a = c.args[0] === "--" ? c.args.slice(1) : c.args;
  if (a.length === 0) c.usage("missing operand");
  let i = 0;
  const die = (s: string): never => c.fail(s, 2);
  const isInt = (s: string) => /^-?\d+$/.test(s);
  const int = (s: string) => (isInt(s) ? BigInt(s) : die("non-integer argument"));
  const atom = (): string => {
    const t = a[i++];
    if (t === undefined)
      return die(`syntax error: missing argument after ${cq(a[a.length - 1] as string)}`);
    if (t === "(") {
      const v = or();
      if (a[i++] !== ")")
        die(
          `syntax error: expecting ')' after ${cq(a[i - 2] as string)}`.replace(
            "expecting ')'",
            "expecting ')'",
          ),
        );
      return v;
    }
    if (t === "+" && a[i] !== undefined) return a[i++] as string;
    if (t === "length" && a[i] !== undefined) return String([...atom()].length);
    if (t === "index" && a.length > i + 1) {
      const [s, set] = [atom(), atom()];
      return String([...s].findIndex((x) => set.includes(x)) + 1);
    }
    if (t === "substr" && a.length > i + 2) {
      const [s, p, n] = [atom(), Number(atom()), Number(atom())];
      return p > 0 && n > 0 ? [...s].slice(p - 1, p - 1 + n).join("") : "";
    }
    if (t === "match" && a.length > i + 1) return match(atom(), atom());
    return t;
  };
  const match = (s: string, re: string): string => {
    const r = toJs(re, {});
    const m = new RegExp(`^(?:${r.source})`, r.flags).exec(s);
    if (/\\\(/.test(re)) return m?.[1] ?? "";
    return String(m ? [...m[0]].length : 0);
  };
  const colon = (): string => {
    let l = atom();
    while (a[i] === ":") {
      i++;
      l = match(l, atom());
    }
    return l;
  };
  const chain =
    (next: () => string, ops: string[], f: (op: string, l: string, r: string) => string) =>
    (): string => {
      let l = next();
      while (ops.includes(a[i] as string)) l = f(a[i++] as string, l, next());
      return l;
    };
  const mul = chain(colon, ["*", "/", "%"], (op, l, r) => {
    const [x, y] = [int(l), int(r)];
    if (op !== "*" && y === 0n) die("division by zero");
    return String(op === "*" ? x * y : op === "/" ? x / y : x % y);
  });
  const add = chain(mul, ["+", "-"], (op, l, r) =>
    String(op === "+" ? int(l) + int(r) : int(l) - int(r)),
  );
  const cmp = chain(add, ["<", "<=", "=", "==", "!=", ">=", ">"], (op, l, r) => {
    const d =
      isInt(l) && isInt(r)
        ? BigInt(l) < BigInt(r)
          ? -1
          : BigInt(l) > BigInt(r)
            ? 1
            : 0
        : l < r
          ? -1
          : l > r
            ? 1
            : 0;
    return (
      op === "<"
        ? d < 0
        : op === "<="
          ? d <= 0
          : op === ">"
            ? d > 0
            : op === ">="
              ? d >= 0
              : op === "!="
                ? d !== 0
                : d === 0
    )
      ? "1"
      : "0";
  });
  const nul = (s: string) => s === "" || /^-?0+$/.test(s);
  const and = chain(cmp, ["&"], (_, l, r) => (nul(l) || nul(r) ? "0" : l));
  const or = chain(and, ["|"], (_, l, r) => (nul(l) ? (nul(r) ? "0" : r) : l));
  const v = or();
  if (i < a.length) die(`syntax error: unexpected argument ${cq(a[i] as string)}`);
  c.say(v);
  return nul(v) ? 1 : 0;
};

const nano: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "lvBRwix+",
    { linenumbers: "l", view: "v", backup: "B", restricted: "R" },
    "-ACDEFGHIJKLMNOPQSTUWXYZabcdefghjkmnopqrstuyz",
  );
  const files = o.rest.filter((a) => !/^\+\d/.test(a));
  if (files.length === 0) {
    c.warn("Diga qual arquivo editar: `nano arquivo`.");
    return 1;
  }
  for (const f of files) yield* edit(c, f, { readOnly: o.has("v") });
  return 0;
};
const less: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("NSRFXiInrEseMmQgGp:", {
    "LINE-NUMBERS": "N",
    "chop-long-lines": "S",
    "quit-if-one-screen": "F",
  });
  if (o.rest.length === 0 && c.tty(0)) {
    c.err(
      c.name === "more"
        ? "more: bad usage\nTry 'more --help' for more information.\n"
        : 'Missing filename ("less --help" for help)\n',
    );
    return 1;
  }
  let text = "";
  for (const path of o.rest.length > 0 ? o.rest : ["-"]) {
    try {
      if (path !== "-" && c.fs.isDir(path)) {
        c.err(`${path} is a directory\n`);
        return 1;
      }
      const s = yield* c.input(path);
      if (s.startsWith("\x1f")) text += c.sync(["zcat", path], { capture: true }).out;
      else text += s;
    } catch (e) {
      c.err(`${path}: ${c.why(e)}\n`);
      return 1;
    }
  }
  if (o.has("N"))
    text = text
      .replace(/\n$/, "")
      .split("\n")
      .map((l, i) => `${String(i + 1).padStart(7)} ${l}`)
      .join("\n");
  const rows = text.split("\n").length;
  if (o.has("F") && rows < c.k.tty.rows) c.out(text);
  else yield* page(c, o.rest[0] ?? "", text);
  return 0;
};
const man: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("kfaw", { apropos: "k", whatis: "f" });
  const names = o.rest.filter((a) => !/^[1-8]$/.test(a));
  if (names.length === 0) {
    c.err("What manual page do you want?\nFor example, try 'man man'.\n");
    return 1;
  }
  if (o.has("k") || o.has("f")) return yield* c.exec([o.has("k") ? "apropos" : "whatis", ...names]);
  let code = 0;
  const section = o.rest.find((a) => /^[1-8]$/.test(a));
  for (const n of names) {
    const text = manual(n, section, c.cols);
    if (!text) {
      c.err(`No manual entry for ${n}\n`);
      code = 16;
      continue;
    }
    yield* page(c, `man ${n}`, `${text}\n`);
  }
  return code;
};
const whatis: CommandFn = (c: Cmd) => {
  const words = c.args.filter((a) => !a.startsWith("-"));
  if (words.length === 0) {
    c.err(`${c.name} what?\n`);
    return 1;
  }
  let code = 0;
  for (const w of words) {
    const hits = MANUALS.filter(([n, d]) =>
      c.name === "whatis" ? n === w : `${n} ${d}`.toLowerCase().includes(w.toLowerCase()),
    );
    if (hits.length === 0) {
      c.err(`${w}: nothing appropriate.\n`);
      code = 16;
    }
    for (const [n, d, s] of hits) c.say(`${pad(`${n} (${s})`, 20)} - ${d}`);
  }
  return code;
};

const factor: CommandFn = function* (c: Cmd): Co {
  const list = c.args.length > 0 ? c.args : (yield* c.stdin()).split(/\s+/).filter(Boolean);
  for (const s of list) {
    if (!/^\d+$/.test(s)) {
      c.warn(`${cq(s)} is not a valid positive integer`);
      return 1;
    }
    let n = BigInt(s);
    const f: bigint[] = [];
    for (let d = 2n; d * d <= n && d < 3_000_000n; d += d === 2n ? 1n : 2n)
      while (n % d === 0n) {
        f.push(d);
        n /= d;
      }
    if (n > 1n) f.push(n);
    c.say(`${s}:${f.map((x) => ` ${x}`).join("")}`);
  }
  return 0;
};

export const MISC: Record<string, CommandFn> = {
  bash,
  sh: bash,
  rbash: bash,
  dash,
  date,
  cal,
  ncal: cal,
  env,
  sleep,
  timeout,
  nohup,
  watch,
  time,
  expr,
  nano,
  pico: nano,
  rnano: nano,
  editor: nano,
  less,
  more: less,
  pager: less,
  zmore: less,
  man,
  whatis,
  apropos: whatis,
  factor,
  echo: outer("echo"),
  printf: outer("printf"),
  test: outer("test"),
  "[": outer("["),
  pwd: outer("pwd"),
  kill: outer("kill"),
  true: () => 0,
  false: () => 1,
  printenv(c: Cmd) {
    if (c.args.length === 0) for (const [k, v] of c.p.env) c.say(`${k}=${v}`);
    let code = 0;
    for (const n of c.args) {
      const v = c.env(n);
      if (v === undefined) code = 1;
      else c.say(v);
    }
    return code;
  },
  uname(c: Cmd) {
    const o = c.opts("asnrvmpio", {
      all: "a",
      "kernel-name": "s",
      nodename: "n",
      "kernel-release": "r",
      "kernel-version": "v",
      machine: "m",
      processor: "p",
      "hardware-platform": "i",
      "operating-system": "o",
    });
    if (o.rest.length > 0) c.usage(`extra operand ${cq(o.rest[0] as string)}`);
    const v: [string, string][] = [
      ["s", "Linux"],
      ["n", c.k.sys.hostname],
      ["r", KERNEL],
      ["v", "#45-Ubuntu SMP PREEMPT_DYNAMIC Fri Aug 30 12:02:04 UTC 2024"],
      ["m", "x86_64"],
      ["p", "x86_64"],
      ["i", "x86_64"],
      ["o", "GNU/Linux"],
    ];
    const all = o.has("a");
    c.say(
      v
        .filter(([k]) => all || o.has(k) || (o.list.length === 0 && k === "s"))
        .map(([, x]) => x)
        .join(" "),
    );
  },
  arch: (c: Cmd) => c.say("x86_64"),
  nproc: (c: Cmd) => c.say("2"),
  *yes(c: Cmd) {
    const line = `${c.args.length > 0 ? c.args.join(" ") : "y"}\n`;
    const chunk = line.repeat(Math.max(1, Math.floor(8192 / line.length)));
    for (;;) {
      c.out(chunk);
      yield* c.k.drain(c.p);
      yield { t: "run" };
    }
  },
  clear(c: Cmd) {
    if (c.tty()) c.k.clearScreen = true;
    else c.out("\x1b[H\x1b[2J\x1b[3J");
  },
  tty(c: Cmd) {
    c.say(c.tty(0) ? "/dev/pts/0" : "not a tty");
    return c.tty(0) ? 0 : 1;
  },
  stty(c: Cmd) {
    if (c.args[0] === "size") c.say(`${c.k.tty.rows} ${c.cols}`);
    else if (c.args.length === 0) c.say(`speed 38400 baud; line = 0;\n-brkint -imaxbel iutf8`);
  },
  tput(c: Cmd) {
    const [what, n] = c.args;
    if (what === "cols") c.say(String(c.cols));
    else if (what === "lines") c.say(String(c.k.tty.rows));
    else if (what === "clear") c.k.clearScreen = true;
    else if (what === "setaf") c.out(`\x1b[3${n}m`);
    else if (what === "setab") c.out(`\x1b[4${n}m`);
    else if (what === "bold") c.out("\x1b[1m");
    else if (what === "sgr0") c.out("\x1b[0m");
  },
  getconf(c: Cmd) {
    const v: Record<string, string> = {
      PAGE_SIZE: "4096",
      PAGESIZE: "4096",
      _NPROCESSORS_ONLN: "2",
      _NPROCESSORS_CONF: "2",
      CLK_TCK: "100",
      ARG_MAX: "2097152",
      OPEN_MAX: "1024",
      LONG_BIT: "64",
      PATH: "/bin:/usr/bin",
      NAME_MAX: "255",
    };
    const x = v[c.args[0] ?? ""];
    if (x === undefined) c.fail(`Unrecognized variable \`${c.args[0] ?? ""}'`, 2);
    c.say(x);
  },
  which(c: Cmd) {
    const o = c.opts("as", { all: "a" });
    let code = 0;
    for (const n of o.rest) {
      const hits = c.which(n, o.has("a"));
      if (hits.length === 0) code = 1;
      for (const h of hits) if (!o.has("s")) c.say(h);
    }
    return code;
  },
  whereis(c: Cmd) {
    for (const n of c.args.filter((a) => !a.startsWith("-"))) {
      const bins = ["/usr/bin", "/usr/sbin", "/usr/local/bin", "/usr/local/sbin"]
        .map((d) => `${d}/${n}`)
        .filter((p) => c.fs.exists(p));
      const more = [`/etc/${n}`, `/usr/lib/${n}`, `/usr/share/${n}`].filter((p) => c.fs.exists(p));
      c.say(
        `${n}:${[...bins, ...more, ...(manual(n) ? [`/usr/share/man/man1/${n}.1.gz`] : [])].map((x) => ` ${x}`).join("")}`,
      );
    }
  },
  hostid: (c: Cmd) => c.say("00000000"),
  logname: (c: Cmd) => c.say(c.env("LOGNAME") ?? c.k.accounts.userName(c.p.ruid)),
  uuidgen(c: Cmd) {
    const h = [...c.k.random(16)]
      .map((x) => (x.charCodeAt(0) & 255).toString(16).padStart(2, "0"))
      .join("");
    c.say(
      `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${"89ab"[Number.parseInt(h[16] as string, 16) % 4]}${h.slice(17, 20)}-${h.slice(20)}`,
    );
  },
  *nice(c: Cmd) {
    const o = c.opts("n:", { "adjustment:": "n" }, "", { stop: true });
    if (o.rest.length === 0) {
      c.say(String(c.p.nice));
      return 0;
    }
    const n = Number(o.get("n") ?? 10);
    if (Number.isNaN(n)) c.fail(`invalid adjustment ${cq(o.get("n") ?? "")}`, 125);
    if (n < 0 && !c.root) c.warn("cannot set niceness: Permission denied");
    else c.p.nice = Math.max(-20, Math.min(19, c.p.nice + n));
    return yield* replace(c, o.rest);
  },
  *ionice(c: Cmd) {
    const o = c.opts("c:n:p:t", { "class:": "c", "classdata:": "n" }, "", { stop: true });
    if (o.rest.length === 0) {
      c.say("none: prio 0");
      return 0;
    }
    return yield* replace(c, o.rest);
  },
  *stdbuf(c: Cmd) {
    const o = c.opts("i:o:e:", { "input:": "i", "output:": "o", "error:": "e" }, "", {
      stop: true,
    });
    return yield* replace(c, o.rest);
  },
  *setsid(c: Cmd) {
    const o = c.opts("fcw", { fork: "f", wait: "w" }, "", { stop: true });
    if (o.rest.length === 0) c.fail("no command specified");
    c.p.pgid = c.p.pid;
    c.p.tty = "?";
    return yield* replace(c, o.rest);
  },
  *flock(c: Cmd) {
    const o = c.opts(
      "nxsuw:c:E:",
      {
        nonblock: "n",
        exclusive: "x",
        shared: "s",
        unlock: "u",
        "wait:": "w",
        "timeout:": "w",
        "command:": "c",
        "conflict-exit-code:": "E",
      },
      "",
      { stop: true },
    );
    const [file, ...cmd] = o.rest;
    if (file === undefined) c.fail("requires file descriptor, file or directory", 64);
    const kind = o.has("s") ? "sh" : "ex";
    let f = c.p.fds.get(Number(file));
    if (/^\d+$/.test(file) && cmd.length === 0 && !o.has("c")) {
      if (!f) c.fail(`${file}: Bad file descriptor`, 65);
      if (o.has("u")) {
        f.lock = undefined;
        return 0;
      }
    } else {
      let fd = 3;
      while (c.p.fds.has(fd)) fd++;
      c.k.put(c.p, fd, { r: true, w: false, node: c.fs.open(file, {}) });
      f = c.p.fds.get(fd);
    }
    if (!f) return 1;
    const limit = o.get("w");
    const until = limit === undefined ? Number.POSITIVE_INFINITY : c.now + Number(limit) * 1000;
    while (c.k.locked(f, kind)) {
      if (o.has("n") || c.now >= until) return Number(o.get("E") ?? 1);
      yield { t: "sleep", until: Math.min(until, c.now + 100) };
    }
    f.lock = kind;
    if (/^\d+$/.test(file) && cmd.length === 0 && !o.has("c")) return 0;
    if (o.has("c")) return yield* c.exec(["sh", "-c", o.get("c") as string]);
    return yield* replace(c, cmd[0] === "-c" ? ["sh", "-c", ...cmd.slice(1)] : cmd);
  },
  *"run-parts"(c: Cmd) {
    const o = c.opts("va:", {
      test: "test",
      report: "report",
      list: "list",
      verbose: "v",
      "arg:": "a",
      "exit-on-error": "x",
    });
    const dir = o.rest[0];
    if (dir === undefined) c.fail("missing operand");
    let code = 0;
    for (const n of c.fs.readdir(dir).filter((x) => /^[A-Za-z0-9_-]+$/.test(x))) {
      const path = `${dir}/${n}`;
      if (o.has("list") || o.has("test")) {
        if (o.has("list") || c.fs.can(path, 1)) c.say(path);
      } else if (c.fs.can(path, 1)) {
        const r = yield* c.exec([path, ...o.all("a")]);
        if (r !== 0) {
          c.warn(`${path} exited with return code ${r}`);
          code = 1;
        }
      }
    }
    return code;
  },
  *tsort(c: Cmd) {
    const w = (yield* c.input(c.args[0] ?? "-")).split(/\s+/).filter(Boolean);
    const nodes = [...new Set(w)];
    const edges: [string, string][] = [];
    for (let i = 0; i + 1 < w.length; i += 2)
      if (w[i] !== w[i + 1]) edges.push([w[i] as string, w[i + 1] as string]);
    while (nodes.length > 0) {
      const targets = new Set(edges.map(([, b]) => b));
      const i = nodes.findIndex((n) => !targets.has(n));
      if (i < 0) {
        c.warn(`${c.args[0] ?? "-"}: input contains a loop:`);
        return 1;
      }
      const n = nodes.splice(i, 1)[0] as string;
      c.say(n);
      for (let k = edges.length - 1; k >= 0; k--) if (edges[k]?.[0] === n) edges.splice(k, 1);
    }
    return 0;
  },
};
export const KERNEL = "6.8.0-45-generic";
