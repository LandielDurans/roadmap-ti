// find e xargs.
import { type Cmd, type CommandFn, cq, lpad, pad, q } from "../cmd";
import { escapes } from "../format";
import { basename, dirname, type Inode } from "../fs";
import { globMatch } from "../glob";
import { type Co, Quit } from "../kernel";
import { toJs } from "../regex";
import { parseDate, strftime } from "../time";
import { lsDate, zoneOf } from "./files";
import { applyMode, modeString } from "./modes";

interface Entry {
  path: string;
  node: Inode;
  depth: number;
  root: string;
}
type Test = (e: Entry) => boolean | Co<boolean>;
type Expr =
  | { t: "test"; f: Test; action?: boolean }
  | { t: "not"; a: Expr }
  | { t: "and" | "or" | "list"; a: Expr; b: Expr };

const DAY = 86400_000;
const REAL =
  "-fstype -fls -fprintf -fprint0 -context -ilname -ignore_readdir_race -noignore_readdir_race -used -files0-from -daystart".split(
    " ",
  );

export const find: CommandFn = function* (c: Cmd): Co {
  const args = [...c.args];
  let follow = false;
  let followTop = false;
  while (/^-([HLP]|O\d|D)$/.test(args[0] ?? "")) {
    const a = args.shift();
    if (a === "-L") follow = true;
    if (a === "-P") follow = false;
    if (a === "-H") followTop = true;
  }
  const roots: string[] = [];
  while (args.length > 0 && !/^(-.+|[()!,])$/.test(args[0] as string))
    roots.push(args.shift() as string);
  if (roots.length === 0) roots.push(".");
  let i = 0;
  let min = 0;
  let max = Number.POSITIVE_INFINITY;
  let depthFirst = false;
  /** `-depth` escrito pela pessoa, `-delete` e `-prune` na mesma busca. */
  let asked = false;
  let deletes = false;
  let pruned = false;
  let xdev = false;
  let action = false;
  let quit = false;
  let prune = false;
  let code = 0;
  const batches: { cmd: string[]; list: string[]; dir?: string }[] = [];

  const need = (name: string): string => {
    const v = args[i++];
    if (v === undefined) c.fail(`missing argument to \`${name}'`);
    return v;
  };
  const compare = (name: string, v: string): ((n: number) => boolean) => {
    const m = /^([-+]?)(\d+)$/.exec(v);
    if (!m) c.fail(`invalid argument \`${v}' to \`${name}'`);
    const n = Number(m[2]);
    return m[1] === "+" ? (x) => x > n : m[1] === "-" ? (x) => x < n : (x) => x === n;
  };
  const who = (v: string, group: boolean): number => {
    const id = group ? c.k.accounts.group(v)?.gid : c.k.accounts.user(v)?.uid;
    if (id !== undefined) return id;
    if (/^\d+$/.test(v)) return Number(v);
    return c.fail(`${cq(v)} is not the name of ${group ? "an existing group" : "a known user"}`);
  };
  const time = (e: Entry, key: string): number =>
    key === "a"
      ? e.node.atime
      : key === "c"
        ? e.node.ctime
        : key === "B"
          ? Math.min(e.node.ctime, e.node.mtime)
          : e.node.mtime;
  /** `-exec`: monta e roda o comando de cada arquivo. */
  const exec = (name: string): Expr => {
    const cmd: string[] = [];
    for (;;) {
      const a = args[i++];
      if (a === undefined) c.fail(`missing argument to \`${name}'`);
      if (a === ";") break;
      if (a === "+" && cmd[cmd.length - 1] === "{}") {
        const b = { cmd: cmd.slice(0, -1), list: [] as string[] };
        batches.push(b);
        action = true;
        return {
          t: "test",
          f: (e) => b.list.push(name === "-execdir" ? `./${basename(e.path)}` : e.path) > 0,
        };
      }
      cmd.push(a);
    }
    if (cmd.length === 0) c.fail(`invalid argument \`;' to \`${name}'`);
    action = true;
    const inDir = name.endsWith("dir");
    return {
      t: "test",
      f: function* (e) {
        const path = inDir ? `./${basename(e.path)}` : e.path;
        const argv = cmd.map((x) => x.split("{}").join(path));
        if (name.startsWith("-ok")) {
          const a = yield* c.ask(`< ${argv[0]} ... ${e.path} > ? `);
          if (a === null || !/^[yYsS]/.test(a)) return false;
        }
        const r = yield* c.exec(
          argv,
          inDir
            ? (p) => {
                p.cwd = c.fs.real(dirname(e.path));
              }
            : undefined,
        );
        if (r === 127 && !c.which(argv[0] as string)[0]) return false;
        return r === 0;
      },
    };
  };
  const printf = (format: string): Test => {
    const parts = format.split(/(%[-0# +]*\d*(?:\.\d+)?(?:[ACT].|[a-zA-Z%]))/);
    return (e) => {
      const n = e.node;
      let s = "";
      for (const [k, p] of parts.entries()) {
        if (k % 2 === 0) {
          s += escapes(p, { echo: false }).text;
          continue;
        }
        const m = /^%([-0# +]*)(\d*)(?:\.(\d+))?(.*)$/.exec(p) as RegExpExecArray;
        const d = m[4] as string;
        const t = (ms: number) =>
          /^.@$/.test(d)
            ? `${Math.floor(ms / 1000)}.0000000000`
            : d[1] === "+"
              ? strftime("%Y-%m-%d+%H:%M:%S.0000000000", ms, zoneOf(c))
              : d[1] === "T"
                ? `${strftime("%H:%M:%S", ms, zoneOf(c))}.0000000000`
                : d[1] === "S"
                  ? `${strftime("%S", ms, zoneOf(c))}.0000000000`
                  : strftime(`%${d[1]}`, ms, zoneOf(c));
        const full = (ms: number) => strftime("%a %b %e %H:%M:%S.0000000000 %Y", ms, zoneOf(c));
        const v: Record<string, () => string> = {
          p: () => e.path,
          f: () => (e.depth === 0 ? basename(e.path) : basename(e.path)),
          h: () => (e.path.includes("/") ? e.path.slice(0, e.path.lastIndexOf("/")) || "" : "."),
          P: () => (e.depth === 0 ? "" : e.path.slice(e.root.length).replace(/^\//, "")),
          H: () => e.root,
          s: () => String(size(e)),
          d: () => String(e.depth),
          m: () => (n.mode & 0o7777).toString(8),
          M: () => modeString(n),
          u: () => c.k.accounts.userName(n.uid),
          g: () => c.k.accounts.groupName(n.gid),
          U: () => String(n.uid),
          G: () => String(n.gid),
          i: () => String(n.ino),
          n: () => String(n.nlink),
          y: () => n.kind,
          Y: () => c.fs.look(e.path)?.kind ?? (n.kind === "l" ? "N" : n.kind),
          l: () => (n.kind === "l" ? c.fs.target(n) : ""),
          k: () => String(c.k.fs.blocks(n)),
          b: () => String(c.k.fs.blocks(n) * 2),
          t: () => full(n.mtime),
          a: () => full(n.atime),
          c: () => full(n.ctime),
          D: () => "2050",
          F: () => "ext4",
          "%": () => "%",
        };
        const x =
          v[d]?.() ??
          (d[0] === "T" ? t(n.mtime) : d[0] === "A" ? t(n.atime) : d[0] === "C" ? t(n.ctime) : p);
        s += m[2]
          ? m[1]?.includes("-")
            ? pad(x, Number(m[2]))
            : x.padStart(Number(m[2]), m[1]?.includes("0") ? "0" : " ")
          : x;
      }
      c.out(s);
      return true;
    };
  };
  const size = (e: Entry) =>
    e.node.kind === "l" ? c.fs.target(e.node).length : c.k.fs.size(e.node);
  const primary = (): Expr => {
    const a = args[i++];
    if (a === undefined)
      c.fail(
        "expected an expression after the last operator".replace(
          /^expected.*$/,
          "invalid expression; I was expecting to find a ')' somewhere but did not see one.",
        ),
      );
    const test = (f: Test): Expr => ({ t: "test", f });
    const file = (path: string): Inode => {
      const n = c.fs.look(path);
      if (!n) c.fail(`${cq(path)}: No such file or directory`);
      return n;
    };
    switch (a) {
      case "(": {
        if (args[i] === ")") c.fail("invalid expression; empty parentheses are not allowed.");
        const e = list();
        if (args[i++] !== ")")
          c.fail(
            "invalid expression; I was expecting to find a ')' somewhere but did not see one.",
          );
        return e;
      }
      case ")":
        c.fail(
          "invalid expression; you have used a binary operator ')' with nothing before it.".replace(
            /^.*$/,
            "invalid expression; expected to find a ')' but didn't see one. Perhaps you need an extra predicate after 'find'",
          ),
        );
        break;
      case "!":
      case "-not":
        return { t: "not", a: primary() };
      case "-name":
      case "-iname": {
        const g = need(a);
        const low = a === "-iname";
        return test((e) =>
          globMatch(
            low ? g.toLowerCase() : g,
            low ? basename(e.path).toLowerCase() : basename(e.path),
          ),
        );
      }
      case "-path":
      case "-wholename":
      case "-ipath":
      case "-iwholename": {
        const g = need(a);
        const low = a.startsWith("-i");
        return test((e) =>
          globMatch(low ? g.toLowerCase() : g, low ? e.path.toLowerCase() : e.path),
        );
      }
      case "-lname": {
        const g = need(a);
        return test((e) => e.node.kind === "l" && globMatch(g, c.fs.target(e.node)));
      }
      case "-regex":
      case "-iregex": {
        const r = toJs(need(a), { ere: ere(), icase: a === "-iregex" });
        const re = new RegExp(`^(?:${r.source})$`, r.flags);
        return test((e) => re.test(e.path));
      }
      case "-regextype":
        regextype = need(a);
        return test(() => true);
      case "-type":
      case "-xtype": {
        const v = need(a);
        for (const x of v.split(","))
          if (!/^[fdlcbps]$/.test(x)) c.fail(`Unknown argument to ${a}: ${x}`);
        const kinds = v.split(",");
        return test((e) =>
          kinds.includes(a === "-xtype" ? (c.fs.look(e.path)?.kind ?? "l") : e.node.kind),
        );
      }
      case "-size": {
        const v = need(a);
        const m = /^([-+]?)(\d+)([cwbkMG]?)$/.exec(v);
        if (!m) c.fail(`Invalid argument \`${v}' to -size`);
        const unit = { c: 1, w: 2, b: 512, "": 512, k: 1024, M: 1 << 20, G: 1 << 30 }[
          m[3] as "c"
        ] as number;
        const cmp = compare(a, (m[1] as string) + m[2]);
        // Arredonda para cima na unidade pedida: `-size -1M` só acha arquivo vazio.
        return test((e) => cmp(Math.ceil(size(e) / unit)));
      }
      case "-empty":
        return test((e) =>
          e.node.kind === "f"
            ? size(e) === 0 && !e.node.dyn
            : e.node.kind === "d" && !e.node.dyn && (e.node.kids?.size ?? 0) === 0,
        );
      case "-mtime":
      case "-atime":
      case "-ctime":
      case "-mmin":
      case "-amin":
      case "-cmin": {
        const cmp = compare(a, need(a));
        const unit = a.endsWith("min") ? 60_000 : DAY;
        const m = a.endsWith("min");
        return test((e) => {
          const age = (c.now - time(e, a[1] as string)) / unit;
          return cmp(m ? Math.ceil(age) : Math.floor(age));
        });
      }
      case "-newer":
      case "-anewer":
      case "-cnewer": {
        const t = file(need(a)).mtime;
        return test((e) => time(e, a === "-newer" ? "m" : (a[1] as string)) > t);
      }
      case "-perm": {
        const v = need(a);
        const kind = /^[-/]/.exec(v)?.[0] ?? "";
        const m = applyMode(v.slice(kind.length), 0, false, 0);
        if (m === undefined) c.fail(`invalid mode ${cq(v)}`);
        return test((e) => {
          const x = e.node.mode & 0o7777;
          return kind === "-" ? (x & m) === m : kind === "/" ? m === 0 || (x & m) !== 0 : x === m;
        });
      }
      case "-user":
      case "-uid": {
        const id = who(need(a), false);
        return test((e) => e.node.uid === id);
      }
      case "-group":
      case "-gid": {
        const id = who(need(a), true);
        return test((e) => e.node.gid === id);
      }
      case "-nouser":
        return test((e) => !c.k.accounts.user(e.node.uid));
      case "-nogroup":
        return test((e) => !c.k.accounts.group(e.node.gid));
      case "-links": {
        const cmp = compare(a, need(a));
        return test((e) => cmp(e.node.nlink));
      }
      case "-inum": {
        const cmp = compare(a, need(a));
        return test((e) => cmp(e.node.ino));
      }
      case "-samefile": {
        const n = file(need(a));
        return test((e) => e.node === n);
      }
      case "-readable":
        return test((e) => c.fs.can(e.path, 4));
      case "-writable":
        return test((e) => c.fs.can(e.path, 2));
      case "-executable":
        return test((e) => c.fs.can(e.path, 1));
      case "-maxdepth":
      case "-mindepth": {
        const v = need(a);
        if (!/^\d+$/.test(v))
          c.fail(`Expected a positive decimal integer argument to ${a}, but got ${cq(v)}`);
        if (a === "-maxdepth") max = Number(v);
        else min = Number(v);
        return test(() => true);
      }
      case "-depth":
      case "-d":
        depthFirst = asked = true;
        return test(() => true);
      case "-mount":
      case "-xdev":
        xdev = true;
        return test(() => true);
      case "-follow":
        follow = true;
        return test(() => true);
      case "-noleaf":
      case "-warn":
      case "-nowarn":
      case "-true":
        return test(() => true);
      case "-false":
        return test(() => false);
      case "-prune":
        pruned = true;
        return test(() => {
          prune = true;
          return true;
        });
      case "-quit":
        action = true;
        return test(() => {
          quit = true;
          return true;
        });
      case "-print":
      case "-print0":
        action = true;
        return test((e) => {
          c.out(e.path + (a === "-print0" ? "\0" : "\n"));
          return true;
        });
      case "-printf":
        action = true;
        return test(printf(need(a)));
      case "-fprint": {
        action = true;
        const n = c.fs.open(need(a), { truncate: true });
        return test((e) => {
          c.fs.store(n, `${n.data}${e.path}\n`);
          return true;
        });
      }
      case "-ls":
        action = true;
        return test((e) => {
          const n = e.node;
          c.say(
            `${lpad(String(n.ino), 9)} ${lpad(String(c.k.fs.blocks(n)), 6)} ${modeString(n)} ${lpad(String(n.nlink), 3)} ${pad(c.k.accounts.userName(n.uid), 8)} ${pad(c.k.accounts.groupName(n.gid), 8)} ${lpad(String(size(e)), 8)} ${lsDate(c, n.mtime)} ${e.path}${n.kind === "l" ? ` -> ${c.fs.target(n)}` : ""}`,
          );
          return true;
        });
      case "-delete":
        action = deletes = true;
        depthFirst = true;
        return test((e) => {
          if (e.path === ".") return true;
          try {
            if (e.node.kind === "d") c.fs.rmdir(e.path);
            else c.fs.unlink(e.path);
            return true;
          } catch (x) {
            c.warn(`cannot delete ${cq(e.path)}: ${c.why(x)}`);
            code = 1;
            return false;
          }
        });
      case "-exec":
      case "-execdir":
      case "-ok":
      case "-okdir":
        return exec(a);
    }
    const nm = /^-newer([aBcm])([aBcmt])$/.exec(a);
    if (nm) {
      const v = need(a);
      const t =
        nm[2] === "t"
          ? parseDate(v, c.now, zoneOf(c))
          : time({ node: file(v) } as Entry, nm[2] as string);
      if (t === undefined)
        c.fail(`I cannot figure out how to interpret ${cq(v)} as a date or time`);
      return test((e) => time(e, nm[1] as string) > t);
    }
    if (REAL.includes(a))
      c.unsupported(
        `O teste \`${a}\` do \`find\``,
        "Veja `man find` para os testes disponíveis aqui.",
      );
    if (a.startsWith("-")) c.fail(`unknown predicate \`${a}'`);
    c.warn(`paths must precede expression: \`${a}'`);
    if (roots.length > 0 && c.args.some((x) => x === a)) {
      const prev = args[i - 2];
      if (prev !== undefined && c.fs.exists(a))
        c.warn(`possible unquoted pattern after predicate \`${args[i - 3] ?? "-name"}'?`);
    }
    throw new Quit(1);
  };
  let regextype = "emacs";
  const ere = () => /extended|egrep|awk/.test(regextype);
  const and = (): Expr => {
    let e = primary();
    while (i < args.length) {
      const a = args[i];
      if (a === ")" || a === "-o" || a === "-or" || a === ",") break;
      if (a === "-a" || a === "-and") i++;
      e = { t: "and", a: e, b: primary() };
    }
    return e;
  };
  const or = (): Expr => {
    let e = and();
    while (args[i] === "-o" || args[i] === "-or") {
      i++;
      if (args[i] === undefined || args[i] === ")")
        c.fail(
          `invalid expression; you have used a binary operator '-o' with nothing after it.`.replace(
            /you have used.*$/,
            "expected an expression after '-o'.",
          ),
        );
      e = { t: "or", a: e, b: and() };
    }
    return e;
  };
  const list = (): Expr => {
    let e = or();
    while (args[i] === ",") {
      i++;
      e = { t: "list", a: e, b: or() };
    }
    return e;
  };
  let expr: Expr | undefined;
  if (args.length > 0) {
    expr = list();
    if (i < args.length) c.fail(`invalid expression; you have too many ')'`);
  }

  const evaluate = function* (x: Expr, e: Entry): Co<boolean> {
    switch (x.t) {
      case "test": {
        const r = x.f(e);
        return typeof r === "boolean" ? r : yield* r;
      }
      case "not":
        return !(yield* evaluate(x.a, e));
      case "and":
        return (yield* evaluate(x.a, e)) && !quit && (yield* evaluate(x.b, e));
      case "or":
        return (yield* evaluate(x.a, e)) || (!quit && (yield* evaluate(x.b, e)));
      case "list":
        yield* evaluate(x.a, e);
        return yield* evaluate(x.b, e);
    }
  };
  if (deletes && pruned && !asked)
    c.fail(
      "The -delete action automatically turns on -depth, but -prune does nothing when -depth is in effect.  If you want to carry on anyway, just explicitly use the -depth option.",
    );
  const act = function* (e: Entry): Co<void> {
    if (e.depth < min) return;
    if (!expr) c.say(e.path);
    else if ((yield* evaluate(expr, e)) && !action) c.say(e.path);
  };
  let steps = 0;
  const walk = function* (path: string, depth: number, root: string, mount: string): Co<void> {
    if (quit) return;
    const node = c.fs.look(path, follow || (depth === 0 && followTop)) ?? c.fs.look(path, false);
    if (!node) return;
    if (
      xdev &&
      depth > 0 &&
      node.kind === "d" &&
      c.k.fs.mountOf(c.fs.find(path, false).path).target !== mount
    )
      return;
    const e: Entry = { path, node, depth, root };
    prune = false;
    if (!depthFirst) yield* act(e);
    if (++steps % 200 === 0) {
      yield* c.k.drain(c.p);
      yield { t: "run" };
    }
    if (quit) return;
    if (node.kind === "d" && depth < max && !(prune && !depthFirst)) {
      let names: string[] = [];
      try {
        names = c.fs.readdir(path);
      } catch (x) {
        c.warn(`${cq(path)}: ${c.why(x)}`);
        code = 1;
      }
      for (const n of names)
        yield* walk(path.endsWith("/") ? path + n : `${path}/${n}`, depth + 1, root, mount);
    }
    if (depthFirst && !quit) yield* act(e);
  };
  for (const root of roots) {
    try {
      c.fs.stat(root, false);
    } catch (e) {
      c.warn(`${cq(root)}: ${c.why(e)}`);
      code = 1;
      continue;
    }
    yield* walk(root, 0, root, c.k.fs.mountOf(c.fs.find(root).path).target);
  }
  for (const b of batches)
    for (let k = 0; k < b.list.length; k += 1000)
      if ((yield* c.exec([...b.cmd, ...b.list.slice(k, k + 1000)])) !== 0) code = 1;
  return code;
};

export const xargs: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "0n:I:d:rtpP:L:a:E:s:xe::i::l::o",
    {
      null: "0",
      "max-args:": "n",
      "replace::": "i",
      "delimiter:": "d",
      "no-run-if-empty": "r",
      verbose: "t",
      interactive: "p",
      "max-procs:": "P",
      "max-lines::": "l",
      "arg-file:": "a",
      "max-chars:": "s",
      exit: "x",
    },
    "--process-slot-var --show-limits",
    { stop: true },
  );
  const cmd = o.rest.length > 0 ? o.rest : ["echo"];
  let text = "";
  try {
    text = o.has("a") ? c.fs.read(o.get("a") as string) : yield* c.stdin();
  } catch (e) {
    c.fail(`Cannot open input file ${cq(o.get("a") as string)}: ${c.why(e)}`);
  }
  const replace = o.has("I") ? o.get("I") : o.has("i") ? (o.get("i") ?? "{}") : undefined;
  const items: { s: string; line: number }[] = [];
  if (o.has("0") || o.has("d")) {
    const d = o.has("0") ? "\0" : escapes(o.get("d") as string, { echo: false }).text;
    const l = text.split(d);
    if (l[l.length - 1] === "") l.pop();
    items.push(...l.map((s, line) => ({ s, line })));
  } else if (replace !== undefined) {
    for (const [line, l] of text.split("\n").entries()) {
      const s = l.replace(/^[ \t]+/, "");
      if (s !== "")
        items.push({
          s: s.replace(/\\(.)|"([^"]*)"|'([^']*)'/g, (_, a, b, d) => a ?? b ?? d ?? ""),
          line,
        });
    }
  } else {
    let s = "";
    let any = false;
    let line = 0;
    let quote = "";
    for (let i = 0; i < text.length; i++) {
      const ch = text[i] as string;
      if (quote) {
        if (ch === quote) quote = "";
        else if (ch === "\n")
          c.fail(
            `unmatched ${quote === "'" ? "single" : "double"} quote; by default quotes are special to xargs unless you use the -0 option`,
          );
        else s += ch;
      } else if (ch === "'" || ch === '"') {
        quote = ch;
        any = true;
      } else if (ch === "\\") {
        s += text[++i] ?? "";
        any = true;
      } else if (/[ \t\n]/.test(ch)) {
        if (any || s !== "") items.push({ s, line });
        s = "";
        any = false;
        if (ch === "\n") line++;
      } else s += ch;
    }
    if (quote)
      c.fail(
        `unmatched ${quote === "'" ? "single" : "double"} quote; by default quotes are special to xargs unless you use the -0 option`,
      );
    if (any || s !== "") items.push({ s, line });
  }
  const eof = o.get("E");
  if (eof !== undefined) {
    const k = items.findIndex((x) => x.s === eof);
    if (k >= 0) items.splice(k);
  }
  const groups: string[][] = [];
  const n = o.has("n") ? Number(o.get("n")) : Number.POSITIVE_INFINITY;
  if (o.has("n") && !(n > 0)) c.fail(`value ${o.get("n")} for -n option should be >= 1`);
  const L = o.has("L") ? Number(o.get("L")) : o.has("l") ? Number(o.get("l") ?? 1) : 0;
  if (replace !== undefined)
    for (const x of items) groups.push(cmd.map((a) => a.split(replace).join(x.s)));
  else if (L > 0) {
    let lines: number[] = [];
    let g: string[] = [];
    for (const x of items) {
      if (!lines.includes(x.line)) {
        if (lines.length === L) {
          groups.push([...cmd, ...g]);
          lines = [];
          g = [];
        }
        lines.push(x.line);
      }
      g.push(x.s);
    }
    if (g.length > 0) groups.push([...cmd, ...g]);
  } else {
    const chars = Number(o.get("s") ?? 128000);
    let g: string[] = [];
    let used = cmd.join(" ").length + 1;
    for (const x of items) {
      if (g.length >= n || (g.length > 0 && used + x.s.length + 1 > chars)) {
        groups.push([...cmd, ...g]);
        g = [];
        used = cmd.join(" ").length + 1;
      }
      g.push(x.s);
      used += x.s.length + 1;
    }
    if (g.length > 0 || (items.length === 0 && !o.has("r"))) groups.push([...cmd, ...g]);
  }
  let code = 0;
  const name = cmd[0] as string;
  for (const g of groups) {
    if (o.has("t") || o.has("p")) {
      const line = g.map((x) => (/[\s'"\\$*?;&|<>()]/.test(x) || x === "" ? q(x) : x)).join(" ");
      if (o.has("p")) {
        const a = yield* c.ask(`${line}?...`);
        if (a === null || !/^[yYsS]/.test(a)) continue;
      } else c.err(`${line}\n`);
    }
    if (!name.includes("/") && !c.which(name)[0]) {
      c.warn(`${name}: No such file or directory`);
      return 127;
    }
    const p = c.child(g, (x) => {
      if (!o.has("a")) c.k.put(x, 0, { r: true, w: false, dev: "null" });
    });
    if (typeof p === "number") return p;
    yield* c.wait(p);
    if (p.sig) {
      c.warn(`${name}: terminated by signal ${p.sig}`);
      return 125;
    }
    if (p.code === 255) {
      c.warn(`${name}: exited with status 255; aborting`);
      return 124;
    }
    if (p.code !== 0) code = 123;
  }
  return code;
};
