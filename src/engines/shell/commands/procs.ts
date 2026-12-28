// Processos, memória e carga: ps, pgrep, pkill, top, free, lsof e companhia.
import { type Cmd, type CommandFn, lpad, pad } from "../cmd";
import type { Inode } from "../fs";
import { type Co, type Proc, Quit, SIG, SIGNALS, signalNumber } from "../kernel";
import { cmdline, exeOf, load, MEM, memory, openPath, pathOf, stateOf } from "../proc";
import { strftime } from "../time";
import { page } from "./screen";
import { uptimeLine } from "./users";

const DAY = 86_400_000;
const kthread = (p: Proc) => p.argv[0]?.startsWith("[") === true;
const all = (c: Cmd) => [...c.k.procs.values()].sort((a, b) => a.pid - b.pid);
/** Só o dono e o root mandam sinal. */
const mayKill = (c: Cmd, p: Proc) => c.p.uid === 0 || c.p.uid === p.ruid || c.p.ruid === p.ruid;

const elapsed = (c: Cmd, p: Proc) => Math.max(0, (c.now - p.start) / 1000);
function cpuOf(c: Cmd, p: Proc): number {
  if (p.cpu > 0) return p.cpu;
  const s = elapsed(c, p);
  return s > 0 ? Math.min(99.9, (p.time / s) * 100) : 0;
}
const memOf = (p: Proc) => (p.rss / MEM.total) * 100;
const hms = (s: number, days = true) => {
  const n = Math.floor(s);
  const d = Math.floor(n / 86400);
  const t = [Math.floor(n / 3600) % (days ? 24 : 1e9), Math.floor(n / 60) % 60, n % 60];
  return `${days && d > 0 ? `${d}-` : ""}${t.map((x) => String(x).padStart(2, "0")).join(":")}`;
};
const tty = (p: Proc) => (p.tty === "?" ? "?" : p.tty);
function stat(c: Cmd, p: Proc): string {
  const s = stateOf(p);
  const leader = p.pgid === p.pid && (p.tty === "?" || p.argv[0]?.startsWith("-"));
  return `${s}${p.nice < 0 || (kthread(p) && /^\[(kworker\/R|kworker\/\d:0H)/.test(cmdline(p))) ? "<" : ""}${p.nice > 0 ? "N" : ""}${leader && !kthread(p) ? "s" : ""}${/rsyslogd|polkitd|dockerd|mysqld/.test(cmdline(p)) ? "l" : ""}${p.tty !== "?" && p.pgid === c.k.tty.fg ? "+" : ""}`;
}
const started = (c: Cmd, p: Proc) =>
  strftime(
    c.now - p.start < DAY ? "%H:%M" : c.now - p.start < 300 * DAY ? "%b%d" : "%Y",
    p.start,
    c.k.sys.timezone,
  );
const sid = (c: Cmd, p: Proc): number => {
  if (kthread(p)) return 0;
  if (p.tty === "?") return p.pgid;
  for (let q: Proc | undefined = p; q; q = c.k.procs.get(q.ppid))
    if (q.argv[0]?.startsWith("-") || c.k.procs.get(q.ppid)?.tty !== p.tty) return q.pid;
  return p.pgid;
};

interface Column {
  head: string;
  width: number;
  left?: boolean;
  get: (c: Cmd, p: Proc) => string | number;
  /** Largura máxima: o que passa vira `+`, como nome de usuário longo. */
  cut?: boolean;
}
const user = (id: (p: Proc) => number) => (c: Cmd, p: Proc) => c.k.accounts.userName(id(p));
const args = (_: Cmd, p: Proc) => (p.state === "Z" ? `[${p.comm}] <defunct>` : cmdline(p));
const comm = (_: Cmd, p: Proc) =>
  (kthread(p) ? cmdline(p).slice(1, -1) : p.comm).slice(0, 15) +
  (p.state === "Z" ? " <defunct>" : "");
const col = (head: string, width: number, get: Column["get"], o: Partial<Column> = {}): Column => ({
  head,
  width,
  get,
  ...o,
});
const COLUMNS: Record<string, Column> = {
  pid: col("PID", 7, (_, p) => p.pid),
  ppid: col("PPID", 7, (_, p) => p.ppid),
  pgid: col("PGID", 7, (_, p) => p.pgid),
  sid: col("SID", 7, sid),
  tgid: col("TGID", 7, (_, p) => p.pid),
  user: col(
    "USER",
    8,
    user((p) => p.uid),
    { left: true, cut: true },
  ),
  ruser: col(
    "RUSER",
    8,
    user((p) => p.ruid),
    { left: true, cut: true },
  ),
  uid: col("UID", 5, (_, p) => p.uid),
  ruid: col("RUID", 5, (_, p) => p.ruid),
  gid: col("GID", 5, (_, p) => p.gid),
  group: col("GROUP", 8, (c, p) => c.k.accounts.groupName(p.gid), { left: true, cut: true }),
  pcpu: col("%CPU", 4, (c, p) => cpuOf(c, p).toFixed(1)),
  c: col("C", 2, (c, p) => Math.floor(cpuOf(c, p))),
  pmem: col("%MEM", 4, (_, p) => memOf(p).toFixed(1)),
  vsz: col("VSZ", 6, (_, p) => p.vsz),
  rss: col("RSS", 5, (_, p) => p.rss),
  sz: col("SZ", 5, (_, p) => Math.round(p.vsz / 4)),
  tty: col("TT", 8, (_, p) => tty(p), { left: true }),
  stat: col("STAT", 4, stat, { left: true }),
  s: col("S", 1, (_, p) => stateOf(p), { left: true }),
  start: col("START", 5, started),
  stime: col("STIME", 5, started),
  lstart: col("STARTED", 24, (c, p) => strftime("%a %b %e %H:%M:%S %Y", p.start, c.k.sys.timezone)),
  bsdtime: col("TIME", 6, (_, p) => {
    const s = Math.floor(p.time);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }),
  time: col("TIME", 8, (_, p) => hms(p.time)),
  etime: col("ELAPSED", 11, (c, p) => {
    const s = elapsed(c, p);
    const t = hms(s);
    return t.startsWith("00:") ? t.slice(3) : t;
  }),
  etimes: col("ELAPSED", 7, (c, p) => Math.floor(elapsed(c, p))),
  ni: col("NI", 3, (_, p) =>
    kthread(p) && p.nice === 0 ? (/kworker\/R/.test(cmdline(p)) ? -20 : 0) : p.nice,
  ),
  pri: col("PRI", 3, (_, p) => 19 - p.nice),
  opri: col("PRI", 3, (_, p) => 80 + p.nice),
  f: col("F", 1, (_, p) => (kthread(p) ? 1 : p.uid === 0 ? 4 : 0)),
  wchan: col("WCHAN", 6, () => "-", { left: true }),
  addr: col("ADDR", 4, () => "-", { left: true }),
  nlwp: col("NLWP", 4, () => 1),
  psr: col("PSR", 3, (_, p) => p.pid % 2),
  cls: col("CLS", 3, () => "TS"),
  comm: col("COMMAND", 15, comm, { left: true }),
  args: col("COMMAND", 27, args, { left: true }),
  unit: col("UNIT", 31, (_, p) => p.service ?? "-", { left: true }),
  cgroup: col(
    "CGROUP",
    27,
    (_, p) => `0::/${p.service ? `system.slice/${p.service}` : "user.slice"}`,
    { left: true },
  ),
  exe: col("EXE", 27, (_, p) => exeOf(p) || "-", { left: true }),
};
const ALIAS: Record<string, string> = {
  "%cpu": "pcpu",
  "%mem": "pmem",
  cmd: "args",
  command: "args",
  ucmd: "comm",
  ucomm: "comm",
  fname: "comm",
  euser: "user",
  uname: "user",
  euid: "uid",
  egid: "gid",
  egroup: "group",
  tt: "tty",
  tname: "tty",
  state: "s",
  rssize: "rss",
  rsz: "rss",
  vsize: "vsz",
  nice: "ni",
  pgrp: "pgid",
  sess: "sid",
  session: "sid",
  cputime: "time",
  start_time: "start",
  bsdstart: "start",
  cp: "c",
  flags: "f",
  flag: "f",
  thcount: "nlwp",
  lwp: "pid",
  tid: "pid",
  spid: "pid",
};
interface Shown extends Column {
  id: string;
}
const pick = (id: string, head?: string, width?: number): Shown => {
  const base = COLUMNS[id] as Column;
  return {
    ...base,
    id,
    head: head ?? base.head,
    width: width ?? Math.max(base.width, (head ?? "").length),
  };
};
function formatList(c: Cmd, spec: string): Shown[] {
  const out: Shown[] = [];
  const parts = spec.split(/[\s,]+/).filter(Boolean);
  for (let i = 0; i < parts.length; i++) {
    const [raw = "", ...rest] = (parts[i] as string).split("=");
    // `cmd=Nome` engole o resto: o cabeçalho pode ter vírgula.
    const head =
      rest.length > 0
        ? [rest.join("="), ...(rest[0] ? parts.splice(i + 1) : [])].join(",")
        : undefined;
    const [name = "", w] = raw.split(":");
    const id = ALIAS[name.toLowerCase()] ?? name.toLowerCase();
    if (!COLUMNS[id]) {
      c.err(
        `error: unknown user-defined format specifier "${name}"\n\nUsage:\n ps [options]\n\n Try 'ps --help <simple|list|output|threads|misc|all>'\n  or 'ps --help <s|l|o|t|m|a>'\n for additional help text.\n\nFor more details see ps(1).\n`,
      );
      throw new Quit(1);
    }
    const known: Record<string, string> = {
      cmd: "CMD",
      euser: "EUSER",
      tt: "TT",
      tty: "TT",
      tname: "TTY",
      start_time: "START",
      euid: "EUID",
      egid: "EGID",
      ucmd: "CMD",
      lwp: "LWP",
      tid: "TID",
    };
    const col = pick(id, head ?? known[name.toLowerCase()], w ? Number(w) : undefined);
    if (w) col.cut = false;
    out.push(col);
  }
  return out;
}
function render(
  c: Cmd,
  list: Proc[],
  cols: Shown[],
  o: { heads: boolean; tree?: Map<number, string>; wide: boolean },
) {
  const line = (cells: string[]) => {
    let s = "";
    cells.forEach((v, i) => {
      const k = cols[i] as Shown;
      const last = i === cols.length - 1;
      s += (i > 0 ? " " : "") + (k.left ? (last ? v : pad(v, k.width)) : lpad(v, k.width));
    });
    return s;
  };
  const limit = !o.wide && c.tty(1) ? c.cols : Number.POSITIVE_INFINITY;
  if (o.heads && cols.some((k) => k.head !== ""))
    c.say(
      line(cols.map((k) => k.head))
        .trimEnd()
        .slice(0, limit),
    );
  for (const p of list) {
    const cells = cols.map((k) => {
      let v = String(k.get(c, p));
      if ((k.id === "args" || k.id === "comm") && o.tree) v = (o.tree.get(p.pid) ?? "") + v;
      return k.cut && v.length > k.width ? `${v.slice(0, k.width - 1)}+` : v;
    });
    c.say([...line(cells)].slice(0, limit).join(""));
  }
}
/** Ordem e desenho da árvore de `ps --forest`. */
function forest(list: Proc[], flat = false): { order: Proc[]; art: Map<number, string> } {
  const inside = new Set(list.map((p) => p.pid));
  const art = new Map<number, string>();
  const order: Proc[] = [];
  const walk = (p: Proc, prefix: string, lead: string) => {
    order.push(p);
    art.set(p.pid, lead);
    const kids = list.filter((x) => x.ppid === p.pid && x !== p);
    kids.forEach((k, i) => {
      const last = i === kids.length - 1;
      walk(
        k,
        prefix + (flat ? "  " : last ? "    " : "|   "),
        flat ? `${prefix}  ` : `${prefix} \\_ `,
      );
    });
  };
  for (const p of list) if (!inside.has(p.ppid) || p.ppid === p.pid) walk(p, "", "");
  return { order, art };
}

const ps: CommandFn = function* (c: Cmd): Co {
  // Os vizinhos do pipe já começaram quando o `ps` olha: por isso `ps aux | grep x` acha o `grep`.
  for (let i = 0; i < 3; i++) yield { t: "turn" };
  const fail = (s: string): never => {
    c.err(
      `error: ${s}\n\nUsage:\n ps [options]\n\n Try 'ps --help <simple|list|output|threads|misc|all>'\n  or 'ps --help <s|l|o|t|m|a>'\n for additional help text.\n\nFor more details see ps(1).\n`,
    );
    throw new Quit(1);
  };
  const flags = new Set<string>();
  const formats: Shown[] = [];
  const picks: ((p: Proc) => boolean)[] = [];
  let sort: string | undefined;
  let heads = true;
  let wide = false;
  let tree = false;
  let bsd = false;
  const { accounts: acc } = c.k;
  const list = (s: string) => s.split(/[\s,]+/).filter(Boolean);
  const byUser = (s: string) => {
    const ids = list(s).map(
      (n) => acc.user(n)?.uid ?? (/^\d+$/.test(n) ? Number(n) : fail(`user name does not exist`)),
    );
    picks.push((p) => ids.includes(p.uid));
  };
  const byPid = (s: string) => {
    const ids = list(s).map((n) =>
      /^\d+$/.test(n) ? Number(n) : fail("process ID list syntax error"),
    );
    picks.push((p) => ids.includes(p.pid));
  };
  const byTty = (s: string) => {
    const names = list(s).map((t) => t.replace(/^\/dev\//, ""));
    picks.push((p) =>
      names.some((n) => p.tty === n || p.tty === `tty${n}` || (n === "-" && p.tty === "?")),
    );
  };
  const a = [...c.args];
  const none = (what: string): never =>
    c.unsupported(
      what,
      "Mostra as linhas de execução dentro de cada processo.",
      "Aqui, use `ps aux` ou `ps -ef`.",
    );
  while (a.length > 0) {
    const x = a.shift() as string;
    if (x.startsWith("--")) {
      const [name = "", ...rest] = x.slice(2).split("=");
      const value = () =>
        rest.length > 0 ? rest.join("=") : (a.shift() ?? fail("list of process IDs must follow"));
      if (name === "sort") sort = value();
      else if (name === "forest") tree = true;
      else if (name === "no-headers" || name === "no-heading" || name === "noheaders")
        heads = false;
      else if (name === "headers") heads = true;
      else if (name === "pid") byPid(value());
      else if (name === "ppid") {
        const ids = list(value()).map(Number);
        picks.push((p) => ids.includes(p.ppid));
      } else if (name === "user" || name === "User") byUser(value());
      else if (name === "format") formats.push(...formatList(c, value()));
      else if (name === "tty") byTty(value());
      else if (name === "width" || name === "cols" || name === "columns") {
        value();
        wide = true;
      } else if (name === "version") {
        c.say("ps from procps-ng 4.0.4");
        return 0;
      } else if (name === "help") {
        c.help();
        return 0;
      } else fail("unknown gnu long option");
      continue;
    }
    if (x.startsWith("-") && x.length > 1) {
      for (let i = 1; i < x.length; i++) {
        const f = x[i] as string;
        const value = (what: string) => {
          const v = x.slice(i + 1) || a.shift();
          i = x.length;
          return v ?? fail(what);
        };
        if (/[eAdafFlHNjw]/.test(f)) {
          if (f === "w") wide = true;
          else if (f === "H") flags.add("H");
          else flags.add(f === "A" ? "e" : f);
        } else if (f === "o" || f === "O") {
          const v = value("format specification must follow -o");
          if (f === "O")
            formats.push(
              pick("pid"),
              ...formatList(c, v),
              pick("s"),
              pick("tty"),
              pick("time"),
              pick("args"),
            );
          else formats.push(...formatList(c, v));
        } else if (f === "p" || f === "q") byPid(value("list of process IDs must follow -p"));
        else if (f === "u" || f === "U") byUser(value("list of users must follow -u"));
        else if (f === "C") {
          const names = list(value("list of command names must follow -C"));
          picks.push((p) => names.includes(p.comm));
        } else if (f === "t") byTty(value("list of terminals (pty, tty...) must follow -t"));
        else if (f === "G" || f === "g") {
          const ids = list(value("list of real groups must follow -G")).map(
            (g) => acc.group(g)?.gid ?? Number(g),
          );
          picks.push((p) => ids.includes(p.gid));
        } else if (/[LTmM]/.test(f)) none(`\`ps -${f}\``);
        else if (f === "V") {
          c.say("ps from procps-ng 4.0.4");
          return 0;
        } else if (f === "x") {
          flags.add("bx");
          bsd = true;
        } else fail("unsupported SysV option");
      }
      continue;
    }
    if (/^\d+$/.test(x.split(",")[0] ?? "")) {
      byPid(x);
      bsd = true;
      continue;
    }
    bsd = true;
    for (let i = 0; i < x.length; i++) {
      const f = x[i] as string;
      const value = () => {
        const v = x.slice(i + 1) || a.shift();
        i = x.length;
        return v ?? fail("format specification must follow o");
      };
      if (f === "a" || f === "x" || f === "u" || f === "l" || f === "j" || f === "e")
        flags.add(`b${f}`);
      else if (f === "f") tree = true;
      else if (f === "w") wide = true;
      else if (f === "h") heads = false;
      else if (f === "o") formats.push(...formatList(c, value()));
      else if (f === "k") sort = value();
      else if (f === "p") byPid(value());
      else if (f === "t") byTty(value());
      else if (f === "U") byUser(value());
      else if (f === "H" || f === "m") none(`\`ps ${f}\``);
      else if (f !== "c" && f !== "n" && f !== "r" && f !== "S")
        fail("unsupported option (BSD syntax)");
      else if (f === "r") sort = "-pcpu";
    }
  }
  const has = (f: string) => flags.has(f);
  let found = all(c).filter((p) => {
    if (picks.length > 0) return picks.some((t) => t(p)) !== has("N");
    if (has("e") || (has("ba") && has("bx"))) return true;
    if (has("d")) return sid(c, p) !== p.pid;
    if (has("a")) return p.tty !== "?" && sid(c, p) !== p.pid;
    if (has("ba")) return p.tty !== "?";
    if (has("bx")) return p.uid === c.p.uid;
    return p.uid === c.p.uid && (bsd ? p.tty !== "?" : p.tty === c.p.tty);
  });
  let cols = formats;
  if (cols.length === 0) {
    const cmd = pick("args", "CMD");
    const short = pick("comm", "CMD");
    if (has("bu"))
      cols = [
        "user",
        "pid",
        "pcpu",
        "pmem",
        "vsz",
        "rss",
        "tty",
        "stat",
        "start",
        "bsdtime",
        "args",
      ].map((n) => pick(n, n === "tty" ? "TTY" : undefined));
    else if (has("bl"))
      cols = [
        pick("f"),
        pick("uid"),
        pick("pid"),
        pick("ppid"),
        pick("pri"),
        pick("ni"),
        pick("vsz"),
        pick("rss"),
        pick("wchan"),
        pick("stat"),
        pick("tty", "TTY"),
        pick("bsdtime"),
        pick("args"),
      ];
    else if (has("l"))
      cols = [
        pick("f"),
        pick("s"),
        pick("uid"),
        pick("pid"),
        pick("ppid"),
        pick("c"),
        pick("opri"),
        pick("ni"),
        pick("addr", "ADDR", 2),
        pick("sz", "SZ", 5),
        pick("wchan"),
        pick("tty", "TTY"),
        pick("time"),
        has("f") ? cmd : short,
      ];
    else if (has("F"))
      cols = [
        pick("user", "UID"),
        pick("pid"),
        pick("ppid"),
        pick("c"),
        pick("sz"),
        pick("rss"),
        pick("psr"),
        pick("stime"),
        pick("tty", "TTY"),
        pick("time"),
        cmd,
      ];
    else if (has("f"))
      cols = [
        pick("user", "UID"),
        pick("pid"),
        pick("ppid"),
        pick("c"),
        pick("stime"),
        pick("tty", "TTY"),
        pick("time"),
        cmd,
      ];
    else if (has("j") || has("bj"))
      cols = [pick("pid"), pick("pgid"), pick("sid"), pick("tty", "TTY"), pick("time"), short];
    else if (bsd)
      cols = [pick("pid"), pick("tty", "TTY"), pick("stat"), pick("bsdtime"), pick("args")];
    else cols = [pick("pid"), pick("tty", "TTY"), pick("time"), short];
  }
  if (sort !== undefined) {
    const keys = sort.split(",").map((k) => {
      const m = /^([+-]?)(.+)$/.exec(k.trim());
      const id = ALIAS[(m?.[2] ?? "").toLowerCase()] ?? (m?.[2] ?? "").toLowerCase();
      if (!COLUMNS[id]) fail("unknown sort specifier");
      return { down: m?.[1] === "-", id };
    });
    const value = (p: Proc, id: string): string | number =>
      id === "pcpu"
        ? cpuOf(c, p)
        : id === "pmem"
          ? p.rss
          : /time/.test(id) && !/etime/.test(id)
            ? p.time
            : id === "start" || id === "stime" || id === "lstart"
              ? p.start
              : (COLUMNS[id] as Column).get(c, p);
    found = [...found].sort((x, y) => {
      for (const k of keys) {
        const [u, v] = [value(x, k.id), value(y, k.id)];
        const d =
          typeof u === "number" && typeof v === "number"
            ? u - v
            : String(u) < String(v)
              ? -1
              : String(u) > String(v)
                ? 1
                : 0;
        if (d !== 0) return k.down ? -d : d;
      }
      return x.pid - y.pid;
    });
  }
  let art: Map<number, string> | undefined;
  if (tree || has("H")) {
    const f = forest(found, has("H") && !tree);
    found = f.order;
    art = f.art;
  }
  render(c, found, cols, { heads, tree: art, wide });
  return found.length > 0 ? 0 : 1;
};

// ---------- Achar e avisar por nome ----------
const grepProcs: CommandFn = (c: Cmd) => {
  const kill = c.name === "pkill";
  let sig: number = SIG.TERM;
  if (kill) {
    const i = c.args.findIndex(
      (x) => /^-(\d+|(SIG)?[A-Z][A-Z0-9]+)$/.test(x) && signalNumber(x.slice(1)) !== undefined,
    );
    if (i >= 0) sig = signalNumber((c.args.splice(i, 1)[0] as string).slice(1)) as number;
  }
  const o = c.opts(kill ? "fu:U:t:P:xnovceG:g:i" : "alfu:U:t:P:xnovcd:G:g:iw", {
    "list-full": "a",
    "list-name": "l",
    full: "f",
    "euid:": "u",
    "uid:": "U",
    "terminal:": "t",
    "parent:": "P",
    exact: "x",
    newest: "n",
    oldest: "o",
    inverse: "v",
    count: "c",
    "delimiter:": "d",
    "signal:": "signal",
    echo: "e",
    "ignore-case": "i",
    "group:": "G",
    "pgroup:": "g",
  });
  if (o.has("signal"))
    sig = signalNumber(o.get("signal") as string) ?? c.fail(`Unknown signal "${o.get("signal")}".`);
  const pattern = o.rest[0];
  const selective = ["u", "U", "t", "P", "G", "g"].some((x) => o.has(x));
  if (o.rest.length > 1) c.usage("only one pattern can be provided");
  if (pattern === undefined && !selective) {
    c.err(
      `${c.name}: no matching criteria specified\nTry \`${c.name} --help' for more information.\n`,
    );
    return 2;
  }
  let re: RegExp | undefined;
  try {
    re =
      pattern === undefined
        ? undefined
        : new RegExp(o.has("x") ? `^(?:${pattern})$` : pattern, o.has("i") ? "i" : "");
  } catch {
    c.warn(`Unmatched [, [^, [:, [., or [=`);
    return 2;
  }
  const uids = (s: string | undefined) =>
    s
      ?.split(",")
      .map(
        (n) =>
          c.k.accounts.user(n)?.uid ??
          (/^\d+$/.test(n) ? Number(n) : c.fail(`invalid user name: ${n}`, 2)),
      );
  const [eu, ru] = [uids(o.get("u")), uids(o.get("U"))];
  let found = all(c).filter((p) => {
    if (p === c.p || p.state === "Z") return false;
    const text = o.has("f") ? cmdline(p) : comm(c, p);
    const ok =
      (!re || re.test(text)) &&
      (!eu || eu.includes(p.uid)) &&
      (!ru || ru.includes(p.ruid)) &&
      (!o.has("t") || (o.get("t") as string).split(",").includes(p.tty)) &&
      (!o.has("P") || (o.get("P") as string).split(",").map(Number).includes(p.ppid)) &&
      (!o.has("g") || (o.get("g") as string).split(",").map(Number).includes(p.pgid)) &&
      (!o.has("G") ||
        (o.get("G") as string)
          .split(",")
          .some((g) => (c.k.accounts.group(g)?.gid ?? Number(g)) === p.gid));
    return ok !== o.has("v");
  });
  if (!o.has("f") && pattern !== undefined && pattern.length > 15 && found.length === 0)
    c.warn(
      "pattern that searches for process name longer than 15 characters will result in zero matches\nTry `" +
        `${c.name} -f' option to match against the complete command line.`,
    );
  const by = [...found].sort((x, y) => x.start - y.start || x.pid - y.pid);
  if (o.has("n")) found = by.slice(-1);
  if (o.has("o")) found = by.slice(0, 1);
  if (kill) {
    let done = 0;
    for (const p of found) {
      if (!mayKill(c, p)) {
        c.warn(`killing pid ${p.pid} failed: Operation not permitted`);
        continue;
      }
      done++;
      if (o.has("e")) c.say(`${p.comm} killed (pid ${p.pid})`);
      c.k.signal(p, sig);
    }
    if (o.has("c")) c.say(String(found.length));
    return found.length === 0 || done === 0 ? 1 : 0;
  }
  if (o.has("c")) c.say(String(found.length));
  else if (found.length > 0)
    c.say(
      found
        .map((p) => `${p.pid}${o.has("a") ? ` ${cmdline(p)}` : o.has("l") ? ` ${comm(c, p)}` : ""}`)
        .join(o.get("d") ?? "\n"),
    );
  return found.length > 0 ? 0 : 1;
};

const killall: CommandFn = (c: Cmd) => {
  let sig: number = SIG.TERM;
  const i = c.args.findIndex(
    (x) => /^-(\d+|(SIG)?[A-Z][A-Z0-9]+)$/.test(x) && signalNumber(x.slice(1)) !== undefined,
  );
  if (i >= 0) sig = signalNumber((c.args.splice(i, 1)[0] as string).slice(1)) as number;
  const o = c.opts("eIs:u:vqwlrg", {
    exact: "e",
    "ignore-case": "I",
    "signal:": "s",
    "user:": "u",
    verbose: "v",
    quiet: "q",
    wait: "w",
    list: "l",
    regexp: "r",
  });
  if (o.has("l")) {
    c.say(SIGNALS.slice(1, 32).join(" "));
    return 0;
  }
  if (o.has("s"))
    sig =
      signalNumber(o.get("s") as string) ??
      c.fail(`${o.get("s")}: unknown signal; killall -l lists signals.`);
  if (o.rest.length === 0 && !o.has("u")) {
    c.err("Usage: killall [OPTION]... [--] NAME...\nVeja: man killall\n");
    return 1;
  }
  const uid = o.has("u") ? c.k.accounts.user(o.get("u") as string)?.uid : undefined;
  if (o.has("u") && uid === undefined) c.fail(`Cannot find user ${o.get("u")}`);
  let code = 0;
  for (const name of o.rest.length > 0 ? o.rest : [undefined]) {
    const re = o.has("r") && name ? new RegExp(name) : undefined;
    const low = (s: string) => (o.has("I") ? s.toLowerCase() : s);
    const found = all(c).filter(
      (p) =>
        p !== c.p &&
        !kthread(p) &&
        p.state !== "Z" &&
        (name === undefined ||
          (re ? re.test(p.comm) : low(p.comm) === low(name.replace(/.*\//, "").slice(0, 15)))) &&
        (uid === undefined || p.uid === uid),
    );
    let done = 0;
    for (const p of found) {
      if (!mayKill(c, p)) {
        c.err(`${p.comm}(${p.pid}): Operation not permitted\n`);
        continue;
      }
      done++;
      c.k.signal(p, sig);
      if (o.has("v")) c.warn(`Killed ${p.comm}(${p.pid}) with signal ${sig}`);
    }
    if (done === 0) {
      if (!o.has("q") && name !== undefined) c.err(`${name}: no process found\n`);
      code = 1;
    }
  }
  return code;
};
const pidof: CommandFn = (c: Cmd) => {
  const o = c.opts("scxqo:S:", { "single-shot": "s" });
  const out: number[] = [];
  for (const n of o.rest) {
    const list = all(c)
      .filter(
        (p) =>
          !kthread(p) &&
          p.state !== "Z" &&
          (p.comm === n.replace(/.*\//, "") ||
            (o.has("x") && p.argv.slice(1, 2).some((a) => a.replace(/.*\//, "") === n))),
      )
      .map((p) => p.pid)
      .reverse();
    out.push(...(o.has("s") ? list.slice(0, 1) : list));
  }
  if (out.length > 0 && !o.has("q")) c.say(out.join(o.get("S") ?? " "));
  return out.length > 0 ? 0 : 1;
};
const renice: CommandFn = (c: Cmd) => {
  const args = [...c.args];
  let value: number | undefined;
  let mode = "p";
  let relative = false;
  let code = 0;
  const ids: [string, string][] = [];
  while (args.length > 0) {
    const a = args.shift() as string;
    if (a === "-n" || a === "--priority") value = Number(args.shift());
    else if (a === "--relative") {
      relative = true;
      value = Number(args.shift());
    } else if (/^-[pgu]$/.test(a)) mode = a.slice(1);
    else if (a === "--pid" || a === "--pgrp" || a === "--user")
      mode = a[2] === "p" && a[3] === "i" ? "p" : a === "--user" ? "u" : "g";
    else if (value === undefined) value = Number(a);
    else ids.push([mode, a]);
  }
  if (value === undefined || Number.isNaN(value) || ids.length === 0) {
    c.err("renice: not enough arguments\nTry 'renice --help' for more information.\n");
    return 1;
  }
  for (const [m, id] of ids) {
    const uid = m === "u" ? (c.k.accounts.user(id)?.uid ?? Number(id)) : -1;
    const list = all(c).filter((p) =>
      m === "p" ? p.pid === Number(id) : m === "g" ? p.pgid === Number(id) : p.uid === uid,
    );
    const what = m === "p" ? "process ID" : m === "g" ? "process group ID" : "user ID";
    const label = m === "u" ? String(uid) : id;
    if (list.length === 0) {
      c.warn(`failed to get priority for ${label} (${what}): No such process`);
      code = 1;
      continue;
    }
    const old = Math.min(...list.map((p) => p.nice));
    const to = Math.max(-20, Math.min(19, relative ? old + value : value));
    const denied = c.p.uid !== 0 && list.some((p) => p.uid !== c.p.uid || to < p.nice);
    if (denied) {
      c.warn(
        `failed to set priority for ${label} (${what}): ${list.some((p) => p.uid !== c.p.uid) ? "Operation not permitted" : "Permission denied"}`,
      );
      code = 1;
      continue;
    }
    for (const p of list) p.nice = to;
    c.say(`${label} (${what}) old priority ${old}, new priority ${to}`);
  }
  return code;
};

// ---------- Árvore ----------
const pstree: CommandFn = (c: Cmd) => {
  const o = c.opts("apculnhsgAUGT", {
    arguments: "a",
    "show-pids": "p",
    "uid-changes": "u",
    "compact-not": "c",
    "show-parents": "s",
    ascii: "A",
    "numeric-sort": "n",
    long: "l",
  });
  const ascii = o.has("A");
  const [H, T, L, V, S] = ascii ? ["-", "|", "`", "|", "+"] : ["─", "├", "└", "│", "┬"];
  const who = o.rest[0];
  const list = all(c)
    .filter((p) => !kthread(p) && p !== c.p && p.state !== "Z")
    .concat(c.p);
  const label = (p: Proc) => {
    const name = p.comm;
    const up = c.k.procs.get(p.ppid);
    const extra = [
      ...(o.has("p") ? [String(p.pid)] : []),
      ...(o.has("u") && up && up.uid !== p.uid ? [c.k.accounts.userName(p.uid)] : []),
    ];
    return `${name}${extra.length > 0 ? `(${extra.join(",")})` : ""}${o.has("a") && p.argv.length > 1 ? ` ${p.argv.slice(1).join(" ")}` : ""}`;
  };
  const kids = (p: Proc) =>
    list
      .filter((x) => x.ppid === p.pid && x !== p)
      .sort((x, y) =>
        o.has("n") ? x.pid - y.pid : x.comm < y.comm ? -1 : x.comm > y.comm ? 1 : x.pid - y.pid,
      );
  const text = (p: Proc): string[] => {
    const own = label(p);
    const groups: { lines: string[]; n: number }[] = [];
    for (const k of kids(p)) {
      const lines = text(k);
      const same = groups.find(
        (g) => !o.has("c") && !o.has("p") && g.lines.join("\n") === lines.join("\n"),
      );
      if (same) same.n++;
      else groups.push({ lines, n: 1 });
    }
    if (o.has("a")) {
      const out = [own];
      groups.forEach((g, i) => {
        const last = i === groups.length - 1;
        g.lines.forEach((l, j) => {
          out.push(`  ${j === 0 ? `${last ? L : T}${H}` : last ? "  " : `${V} `}${l}`);
        });
      });
      return out;
    }
    if (groups.length === 0) return [own];
    const gap = " ".repeat([...own].length);
    const out: string[] = [];
    groups.forEach((g, i) => {
      const last = i === groups.length - 1;
      const many = g.n > 1 ? `${g.n}*[${g.lines[0]}]` : undefined;
      (many ? [many] : g.lines).forEach((l, j) => {
        const joint =
          i === 0 && j === 0
            ? `${own}${H}${groups.length > 1 ? S : H}${H}`
            : j === 0
              ? `${gap} ${last ? L : T}${H}`
              : `${gap} ${last ? " " : V} `;
        out.push(joint + l);
      });
    });
    return out;
  };
  const roots =
    who === undefined
      ? [c.k.procs.get(1) as Proc]
      : /^\d+$/.test(who)
        ? list.filter((p) => p.pid === Number(who))
        : (() => {
            const uid = c.k.accounts.user(who)?.uid;
            if (uid === undefined) {
              c.err(`No such user name: ${who}\n`);
              throw new Quit(1);
            }
            return list.filter((p) => p.uid === uid && c.k.procs.get(p.ppid)?.uid !== uid);
          })();
  if (roots.length === 0) return 1;
  c.say(roots.map((p) => text(p).join("\n")).join("\n\n"));
  return 0;
};

// ---------- Memória e carga ----------
const uptime: CommandFn = (c: Cmd) => {
  const o = c.opts("ps", { pretty: "p", since: "s" });
  const { sys } = c.k;
  if (o.has("s")) c.say(strftime("%Y-%m-%d %H:%M:%S", sys.boot, sys.timezone));
  else if (o.has("p")) {
    const m = Math.floor((c.now - sys.boot) / 60_000);
    const parts: [number, string][] = [
      [Math.floor(m / 10080), "week"],
      [Math.floor(m / 1440) % 7, "day"],
      [Math.floor(m / 60) % 24, "hour"],
      [m % 60, "minute"],
    ];
    c.say(
      `up ${
        parts
          .filter(([n]) => n > 0)
          .map(([n, u]) => `${n} ${u}${n === 1 ? "" : "s"}`)
          .join(", ") || "0 minutes"
      }`,
    );
  } else c.say(uptimeLine(c));
};
const free: CommandFn = (c: Cmd) => {
  const o = c.opts("bkmghwtls:c:v", {
    bytes: "b",
    kibi: "k",
    mebi: "m",
    gibi: "g",
    human: "h",
    wide: "w",
    total: "t",
    "seconds:": "s",
    "count:": "c",
    mega: "mega",
    giga: "giga",
    si: "si",
    lohi: "l",
  });
  if (o.has("s"))
    c.unsupported(
      "`free -s`",
      "Repete a medição a cada tantos segundos.",
      "Aqui, rode `free -h` de novo quando quiser.",
    );
  const m = memory(c.k);
  const show = (kb: number) => {
    if (o.has("h")) {
      const units = ["Ki", "Mi", "Gi", "Ti"];
      if (kb === 0) return "0B";
      let n = kb;
      let i = 0;
      while (n >= 1000 && i < 3) {
        n /= 1024;
        i++;
      }
      return `${n < 9.95 ? n.toFixed(1) : Math.round(n)}${units[i]}`;
    }
    const div = o.has("b")
      ? 1 / 1024
      : o.has("m")
        ? 1024
        : o.has("g")
          ? 1024 ** 2
          : o.has("mega")
            ? 1e6 / 1024
            : o.has("giga")
              ? 1e9 / 1024
              : 1;
    return String(Math.floor(kb / div));
  };
  const row = (name: string, cells: number[]) =>
    c.say(pad(name, 8) + cells.map((n) => lpad(show(n), 12)).join(""));
  const wide = o.has("w");
  c.say(
    `${" ".repeat(8)}${(wide ? ["total", "used", "free", "shared", "buffers", "cache", "available"] : ["total", "used", "free", "shared", "buff/cache", "available"]).map((h) => lpad(h, 12)).join("")}`,
  );
  const buffers = Math.round(m.cache * 0.06);
  row(
    "Mem:",
    wide
      ? [m.total, m.used, m.free, m.shared, buffers, m.cache - buffers, m.available]
      : [m.total, m.used, m.free, m.shared, m.cache, m.available],
  );
  row("Swap:", [m.swap, 0, m.swap]);
  if (o.has("t")) row("Total:", [m.total + m.swap, m.used, m.free + m.swap]);
  return 0;
};
const vmstat: CommandFn = (c: Cmd) => {
  const o = c.opts("adfsmnSwtp", {});
  const m = memory(c.k);
  const [l] = load(c.k);
  const running = all(c).filter((p) => stateOf(p) === "R").length;
  const busy = Math.min(100, Math.round(l * 50));
  if (o.has("s")) {
    c.say(
      `${lpad(String(m.total), 13)} K total memory\n${lpad(String(m.used), 13)} K used memory\n${lpad(String(m.free), 13)} K free memory\n${lpad(String(m.swap), 13)} K total swap`,
    );
    return;
  }
  c.say(
    "procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------\n r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu",
  );
  const times = Math.min(5, Number(o.rest[1] ?? 1));
  for (let i = 0; i < times; i++)
    c.say(
      ` ${running}  0      0 ${lpad(String(m.free), 6)} ${lpad(String(Math.round(m.cache * 0.06)), 6)} ${lpad(String(Math.round(m.cache * 0.94)), 6)}    0    0     3     9   61   98 ${lpad(String(Math.round(busy * 0.8)), 2)} ${lpad(String(Math.round(busy * 0.2)), 2)} ${lpad(String(100 - busy), 3)}  0  0  0`,
    );
};

function topText(
  c: Cmd,
  o: { user?: string; pids?: number[]; sort: string; rows: number; full: boolean },
): string {
  const { accounts: acc } = c.k;
  const list = all(c);
  const count = (s: string) => list.filter((p) => stateOf(p) === s).length;
  const m = memory(c.k);
  const mib = (kb: number) => lpad((kb / 1024).toFixed(1), 8);
  const total = list.reduce((n, p) => n + p.cpu, 0) / 2;
  const us = Math.min(99, total * 0.85);
  const sy = Math.min(99 - us, total * 0.15 + 0.3);
  const n = (x: number) => lpad(x.toFixed(1), 5);
  const zombies = list.filter((p) => p.state === "Z").length;
  const run = Math.max(1, count("R"));
  const head = [
    `top -${uptimeLine(c)}`,
    `Tasks: ${lpad(String(list.length), 3)} total, ${lpad(String(run), 3)} running, ${lpad(String(list.length - run - count("T") - zombies), 3)} sleeping, ${lpad(String(count("T")), 3)} stopped, ${lpad(String(zombies), 3)} zombie`,
    `%Cpu(s):${n(us)} us,${n(sy)} sy,  0.0 ni,${n(100 - us - sy)} id,  0.0 wa,  0.0 hi,  0.0 si,  0.0 st `,
    `MiB Mem : ${mib(m.total)} total, ${mib(m.free)} free, ${mib(m.used)} used, ${mib(m.cache)} buff/cache     `,
    `MiB Swap: ${mib(m.swap)} total, ${mib(m.swap)} free, ${mib(0)} used. ${mib(m.available)} avail Mem `,
    "",
    "    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND",
  ];
  const uid = o.user === undefined ? undefined : (acc.user(o.user)?.uid ?? Number(o.user));
  const key = (p: Proc) =>
    o.sort === "%MEM" ? p.rss : o.sort === "PID" ? p.pid : o.sort === "TIME+" ? p.time : p.cpu;
  const rows = list
    .filter((p) => (uid === undefined || p.uid === uid) && (!o.pids || o.pids.includes(p.pid)))
    .sort((a, b) => key(b) - key(a) || a.pid - b.pid)
    .slice(0, o.rows)
    .map((p) => {
      const name = acc.userName(p.uid);
      const cs = Math.floor((p.time % 60) * 100);
      return `${lpad(String(p.pid), 7)} ${pad(name.length > 8 ? `${name.slice(0, 7)}+` : name, 8)}  ${p.nice === -20 ? "  0" : lpad(String(20 + p.nice), 2).padStart(2)} ${lpad(String(p.nice), 3)} ${lpad(String(p.vsz), 7)} ${lpad(String(p.rss), 6)} ${lpad(String(Math.round(p.rss * 0.7)), 6)} ${stateOf(p)} ${lpad(p.cpu.toFixed(1), 5)} ${lpad(memOf(p).toFixed(1), 5)} ${lpad(`${Math.floor(p.time / 60)}:${String(Math.floor(cs / 100)).padStart(2, "0")}.${String(cs % 100).padStart(2, "0")}`, 9)} ${o.full ? cmdline(p) : comm(c, p)}`;
    });
  return [...head, ...rows].join("\n");
}
/** `top`: com `-b` sai no texto; na tela, um retrato que não se mexe. */
const top: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("bn:u:U:p:o:d:cHiSsw", { "batch-mode": "b", "iterations:": "n" });
  const sort = (o.get("o") ?? "%CPU").replace(/^[+-]/, "").toUpperCase();
  const pids = o.has("p") ? (o.get("p") as string).split(",").map(Number) : undefined;
  if (o.has("u") && !c.k.accounts.user(o.get("u") as string) && !/^\d+$/.test(o.get("u") as string))
    c.fail("Invalid user");
  const text = topText(c, {
    user: o.get("u"),
    pids,
    sort,
    rows: o.has("b") ? 1000 : 200,
    full: o.has("c"),
  });
  if (o.has("b") || !c.tty(1)) {
    const times = Math.min(3, Number(o.get("n") ?? 1));
    for (let i = 0; i < times; i++) c.say(i > 0 ? `\n${text}` : text);
    return 0;
  }
  yield* page(c, c.name, `${text}\n`);
  return 0;
};
const htop: CommandFn = function* (c: Cmd): Co {
  yield* page(c, "htop", `${topText(c, { sort: "%CPU", rows: 200, full: true })}\n`);
  return 0;
};

// ---------- Arquivos abertos ----------
const SERVICE: Record<number, string> = {
  22: "ssh",
  25: "smtp",
  53: "domain",
  80: "http",
  443: "https",
  3306: "mysql",
  5432: "postgresql",
  8080: "http-alt",
};
const lsof: CommandFn = (c: Cmd) => {
  // `-i :22` e `-ti :22`: o endereço pode vir separado, e só aí é o endereço.
  const at = c.args.findIndex((x) => /^-[antPl]*i$/.test(x));
  if (at >= 0 && /^(4|6)?(tcp|udp)?(@[^:]+)?(:[\w,-]+)?$/i.test(c.args[at + 1] ?? "-"))
    c.args.splice(at, 2, `${c.args[at]}${c.args[at + 1]}`);
  const o = c.opts("ani::u:p:c:tPs::Ld:D:lbwFR", {});
  const plus = o.rest.findIndex((x) => /^\+[dD]$/.test(x));
  let under: string | undefined;
  if (plus >= 0) under = o.rest.splice(plus, 2)[1];
  // `+L` mostra a coluna de links; `+L1` fica só com quem tem menos de 1, os apagados em uso.
  const links = o.rest.findIndex((x) => /^\+L\d*$/.test(x));
  const below = links >= 0 ? Number(o.rest.splice(links, 1)[0]?.slice(2) || 0) : undefined;
  for (const [k, does] of [
    ["F", "Escreve campo por campo, para outro programa ler."],
    ["R", "Mostra também o PID do pai."],
  ] as const)
    if (o.has(k)) c.unsupported(`\`lsof -${k}\``, does, "Aqui, use `lsof -t` para ter só os PIDs.");
  interface Row {
    p: Proc;
    fd: string;
    type: string;
    dev: string;
    size: string;
    links: string;
    node: string;
    name: string;
  }
  const rows: Row[] = [];
  const { sys } = c.k;
  const nodev = "8,2";
  const mine = (p: Proc) => c.p.uid === 0 || p.uid === c.p.uid;
  for (const p of all(c)) {
    if (kthread(p) || p.state === "Z") continue;
    if (!mine(p)) continue;
    const file = (fd: string, path: string, open?: Inode) => {
      const n = open ?? p.files.look(path);
      if (!n) return;
      const type =
        n.kind === "d" ? "DIR" : n.kind === "c" ? "CHR" : n.kind === "p" ? "FIFO" : "REG";
      rows.push({
        p,
        fd,
        type,
        dev: n.kind === "c" ? (n.rdev?.join(",") ?? "1,3") : nodev,
        size: n.kind === "c" ? "0t0" : String(c.k.fs.size(n)),
        links: String(Math.max(0, n.nlink)),
        node: String(n.ino),
        name: path,
      });
    };
    file("cwd", p.cwd);
    file("rtd", "/");
    const exe = exeOf(p);
    if (exe) file("txt", exe);
    if (p.fds.size > 0) {
      for (const [fd, f] of [...p.fds].sort(([a], [b]) => a - b)) {
        const how = f.r && f.w ? "u" : f.w ? "w" : "r";
        if (f.dev === "tty")
          rows.push({
            p,
            fd: `${fd}u`,
            type: "CHR",
            dev: "136,0",
            size: "0t0",
            links: "1",
            node: "3",
            name: `/dev/${p.tty === "?" ? "pts/0" : p.tty}`,
          });
        else if (f.dev) file(`${fd}${how}`, `/dev/${f.dev}`);
        else if (f.pipe || f.sink)
          rows.push({
            p,
            fd: `${fd}${how}`,
            type: "FIFO",
            dev: "0,14",
            size: "0t0",
            links: "1",
            node: String(31000 + p.pid),
            name: "pipe",
          });
        else if (f.node) file(`${fd}${how}`, openPath(c.k, f.node), f.node);
      }
    } else {
      file("0r", "/dev/null");
      for (const [i, l] of logsOf(p).entries()) file(`${i + 3}w`, l);
    }
    let fd = 6;
    for (const s of sys.ports.filter((x) => x.pid === p.pid)) {
      const v6 = s.address.includes(":");
      const host = /^(0\.0\.0\.0|\[::\]|\*)$/.test(s.address)
        ? "*"
        : s.address.replace("127.0.0.1", o.has("n") ? "127.0.0.1" : "localhost");
      const port = o.has("P") ? String(s.port) : (SERVICE[s.port] ?? String(s.port));
      rows.push({
        p,
        fd: `${fd++}u`,
        type: v6 ? "IPv6" : "IPv4",
        dev: String(20000 + s.port),
        size: "0t0",
        links: "",
        node: s.proto.toUpperCase(),
        name: `${host}:${port}${s.proto === "tcp" ? " (LISTEN)" : ""}`,
      });
    }
  }
  const tests: ((r: Row) => boolean)[] = [];
  if (o.has("i")) {
    const spec = o.get("i") ?? "";
    const m = /^(4|6)?(tcp|udp)?(?:@([^:]+))?(?::([\w,-]+))?$/i.exec(spec);
    if (!m) c.fail(`unacceptable Internet address: -i ${spec}`);
    const ports = (m[4] ?? "")
      .split(",")
      .filter(Boolean)
      .map((x) => Object.entries(SERVICE).find(([, n]) => n === x)?.[0] ?? x);
    tests.push((r) => {
      if (
        !/^IPv/.test(r.type) ||
        (m[1] && r.type !== `IPv${m[1]}`) ||
        (m[2] && r.node !== m[2].toUpperCase())
      )
        return false;
      const port = String(Number(r.dev) - 20000);
      return (
        ports.length === 0 ||
        ports.some(
          (x) =>
            x === port ||
            (x.includes("-") &&
              Number(port) >= Number(x.split("-")[0]) &&
              Number(port) <= Number(x.split("-")[1])),
        )
      );
    });
  }
  const users = o.get("u");
  if (users !== undefined) {
    const not = users.startsWith("^");
    const names = users.replace(/^\^/, "").split(",");
    tests.push((r) => names.includes(c.k.accounts.userName(r.p.uid)) !== not);
  }
  if (below) tests.push((r) => r.links !== "" && Number(r.links) < below);
  const only = o.get("d");
  if (only !== undefined) {
    const not = only.startsWith("^");
    const want = only.replace(/\^/g, "").split(",");
    tests.push((r) => {
      const name = r.fd.replace(/(\d)[urw]$/, "$1");
      const hit = want.some((w) => {
        const [from, to] = w.split("-").map(Number);
        return (
          w === name || (to !== undefined && Number(name) >= Number(from) && Number(name) <= to)
        );
      });
      return hit !== not;
    });
  }
  if (o.has("p"))
    tests.push((r) => (o.get("p") as string).split(",").map(Number).includes(r.p.pid));
  if (o.has("c")) tests.push((r) => r.p.comm.startsWith(o.get("c") as string));
  if (under !== undefined) {
    const dir = c.fs.look(under) ? c.fs.real(under) : under;
    tests.push((r) => r.name === dir || r.name.startsWith(`${dir === "/" ? "" : dir}/`));
  }
  if (o.rest.length > 0) {
    const want: string[] = [];
    for (const f of o.rest) {
      if (!c.fs.look(f)) {
        c.err(`lsof: status error on ${f}: No such file or directory\n`);
        continue;
      }
      const real = c.fs.real(f);
      const mount = c.k.fs.mounts.find((m) => m.target === real && real !== "/");
      want.push(real);
      if (mount) tests.push((r) => r.name.startsWith(`${real}/`));
    }
    tests.push((r) => want.includes(r.name));
  }
  const shown =
    tests.length === 0
      ? rows
      : rows.filter((r) => (o.has("a") ? tests.every((t) => t(r)) : tests.some((t) => t(r))));
  if (shown.length === 0) return 1;
  if (o.has("t")) {
    c.say([...new Set(shown.map((r) => r.p.pid))].join("\n"));
    return 0;
  }
  const name = (r: Row) => (o.has("l") ? String(r.p.uid) : c.k.accounts.userName(r.p.uid));
  // As larguras do lsof 4.95: comando à esquerda, o resto à direita, tipo do acesso colado no número.
  const w = (get: (r: Row) => string, min: number) =>
    Math.max(min, ...shown.map((r) => get(r).length));
  const comm = (r: Row) => r.p.comm.slice(0, 9);
  const [wc, wp, wu, wt, wd, ws, wn] = [
    w(comm, 7),
    w((r) => String(r.p.pid), 3),
    w(name, 4),
    w((r) => r.type, 4),
    w((r) => r.dev, 6),
    w((r) => r.size, 8),
    w((r) => r.node, 4),
  ];
  const nlink = (s: string) => (below === undefined ? "" : ` ${lpad(s, 5)}`);
  c.say(
    `${pad("COMMAND", wc)} ${lpad("PID", wp)} ${lpad("USER", wu)}   FD   ${lpad("TYPE", wt)} ${lpad("DEVICE", wd)} ${lpad("SIZE/OFF", ws)}${nlink("NLINK")} ${lpad("NODE", wn)} NAME`,
  );
  for (const r of shown) {
    const [, fd = r.fd, how = " "] = /^(\d+)([urw])$/.exec(r.fd) ?? [];
    c.say(
      `${pad(comm(r), wc)} ${lpad(String(r.p.pid), wp)} ${lpad(name(r), wu)} ${lpad(fd, 4)}${how}  ${lpad(r.type, wt)} ${lpad(r.dev, wd)} ${lpad(r.size, ws)}${nlink(r.links)} ${lpad(r.node, wn)} ${r.name}`,
    );
  }
  return 0;
};
/** Registros que cada serviço mantém abertos. */
function logsOf(p: Proc): string[] {
  const a = cmdline(p);
  if (/nginx/.test(a)) return ["/var/log/nginx/access.log", "/var/log/nginx/error.log"];
  if (/rsyslogd/.test(a)) return ["/var/log/syslog", "/var/log/auth.log", "/var/log/kern.log"];
  if (/apache2/.test(a)) return ["/var/log/apache2/error.log", "/var/log/apache2/access.log"];
  return [];
}
const fuser: CommandFn = (c: Cmd) => {
  let sig: number = SIG.KILL;
  const i = c.args.findIndex((x) => /^-(SIG)?[A-Z]{3,}$/.test(x));
  if (i >= 0) sig = signalNumber((c.args.splice(i, 1)[0] as string).slice(1)) ?? SIG.KILL;
  const o = c.opts("kvmMuin:sa46", {
    kill: "k",
    verbose: "v",
    mount: "m",
    user: "u",
    interactive: "i",
    "namespace:": "n",
  });
  if (o.rest.length === 0) c.fail("No process specification given");
  let any = false;
  if (o.has("v")) c.err("                     USER        PID ACCESS COMMAND\n");
  for (const t of o.rest) {
    const net =
      /^(\d+)\/(tcp|udp)$/.exec(t) ?? (o.has("n") ? ([t, t, o.get("n")] as string[]) : null);
    let pids: [number, string][] = [];
    if (net)
      pids = c.k.sys.ports
        .filter((p) => p.port === Number(net[1]) && p.proto === net[2])
        .map((p) => [p.pid, "F...."]);
    else {
      if (!c.fs.look(t)) {
        c.err(`Specified filename ${t} does not exist.\n`);
        continue;
      }
      const real = c.fs.real(t);
      const deep = o.has("m") || c.k.fs.mounts.some((m) => m.target === real && real !== "/");
      const hit = (x: string) => x === real || (deep && x.startsWith(`${real}/`));
      for (const p of all(c)) {
        if (kthread(p)) continue;
        if (hit(p.cwd)) pids.push([p.pid, "..c.."]);
        else if (hit(exeOf(p))) pids.push([p.pid, "...e."]);
        else if (
          [
            ...logsOf(p),
            ...[...p.fds.values()].flatMap((f) => (f.node ? [pathOf(c.k, f.node.ino) ?? ""] : [])),
          ].some(hit)
        )
          pids.push([p.pid, "F...."]);
      }
    }
    const seen = pids.filter(([pid], k) => {
      const p = c.k.procs.get(pid);
      return p && (c.p.uid === 0 || p.uid === c.p.uid) && pids.findIndex(([x]) => x === pid) === k;
    });
    if (seen.length === 0) continue;
    any = true;
    if (o.has("v")) {
      seen.forEach(([pid, how], k) => {
        const p = c.k.procs.get(pid) as Proc;
        c.err(
          `${pad(k === 0 ? `${t}:` : "", 20)} ${pad(c.k.accounts.userName(p.uid), 8)} ${lpad(String(pid), 6)} ${how} ${p.comm}\n`,
        );
      });
    } else {
      c.err(`${pad(`${t}:`, 20)}`);
      c.out(seen.map(([pid]) => lpad(String(pid), 6)).join(""));
      c.err("\n");
    }
    if (o.has("k"))
      for (const [pid] of seen) {
        const p = c.k.procs.get(pid);
        if (p && mayKill(c, p)) c.k.signal(p, sig);
      }
  }
  return any ? 0 : 1;
};
const pwdx: CommandFn = (c: Cmd) => {
  let code = 0;
  for (const a of c.args) {
    const p = c.k.procs.get(Number(a));
    if (!p) {
      c.say(`${a}: No such process`);
      code = 1;
    } else if (c.p.uid !== 0 && p.uid !== c.p.uid) {
      c.say(`${a}: Permission denied`);
      code = 1;
    } else c.say(`${a}: ${p.cwd}`);
  }
  return code;
};
const pmap: CommandFn = (c: Cmd) => {
  const o = c.opts("xXdqp", {});
  const p = c.k.procs.get(Number(o.rest[0]));
  if (!p) return 42;
  c.say(`${p.pid}:   ${cmdline(p)}`);
  const size = Math.round(p.vsz / 3);
  for (const [at, kb, how, what] of [
    ["000055d0c8a00000", size, "r-x--", exeOf(p).replace(/.*\//, "")],
    ["000055d0c9e4b000", size, "rw---", "  [ anon ]"],
    ["00007f1c2a600000", p.vsz - 2 * size - 132, "r-x--", "libc.so.6"],
    ["00007ffd3c1e2000", 132, "rw---", "  [ stack ]"],
  ] as const)
    c.say(`${at} ${lpad(`${kb}K`, 6)} ${how} ${what}`);
  c.say(` total ${lpad(`${p.vsz}K`, 16)}`);
  return 0;
};
const iostat: CommandFn = (c: Cmd) => {
  c.opts("xdhkmcNtyzp", {});
  const [l] = load(c.k);
  const us = Math.min(98, l * 45);
  c.say(
    `Linux 6.8.0-45-generic (${c.k.sys.hostname}) \t${strftime("%m/%d/%y", c.now)} \t_x86_64_\t(2 CPU)\n`,
  );
  c.say(
    `avg-cpu:  %user   %nice %system %iowait  %steal   %idle\n        ${lpad(us.toFixed(2), 7)}    0.00    0.21    0.04    0.00 ${lpad((99.75 - us).toFixed(2), 7)}\n`,
  );
  c.say(
    "Device             tps    kB_read/s    kB_wrtn/s    kB_dscd/s    kB_read    kB_wrtn    kB_dscd",
  );
  for (const d of c.k.sys.blocks.filter((b) => b.type === "disk"))
    c.say(
      d.name === "sda"
        ? "sda               1.32         4.12        11.80         0.00    1146201    3282004          0"
        : `${pad(d.name, 10)}        0.01         0.05         0.00         0.00      13210          0          0`,
    );
};

export const PROCS: Record<string, CommandFn> = {
  ps,
  pgrep: grepProcs,
  pkill: grepProcs,
  killall,
  pidof,
  renice,
  pstree,
  uptime,
  free,
  vmstat,
  top,
  htop,
  lsof,
  fuser,
  pwdx,
  pmap,
  iostat,
};
