// Arquivos e pastas: ls, cp, mv, rm, mkdir, touch, ln, stat, du, file, tree, dd…
import { byteLen, byteSlice, fromBytes, toBytes } from "../bytes";
import { type Cmd, type CommandFn, cq, human, lpad, pad, parseSize, q, shellQuote } from "../cmd";
import { basename, byCode, dirname, Files, FsError, type Inode, join } from "../fs";
import { globMatch } from "../glob";
import type { Co } from "../kernel";
import { parseDate, strftime } from "../time";
import { applyMode, modeString, octal, permString } from "./modes";

export const asRoot = (c: Cmd): Files =>
  new Files(c.k.fs, () => ({ cwd: c.p.cwd, uid: 0, gid: 0, groups: [0], umask: c.p.umask }));
export const zoneOf = (c: Cmd): string => c.env("TZ") ?? c.k.sys.timezone;

const ARCHIVE = /\.(tar|tgz|gz|bz2|xz|zip|deb|rpm|jar|7z|zst|rar)$/;
const IMAGE = /\.(jpe?g|png|gif|svg|webp|mp4|mkv|webm|avi)$/;
export function colorOf(c: Cmd, path: string, n: Inode): string {
  if (n.kind === "l") return c.fs.look(path) ? "01;36" : "40;31;01";
  if (n.kind === "d") {
    if (n.mode & 0o1000 && n.mode & 0o002) return "30;42";
    if (n.mode & 0o002) return "34;42";
    return n.mode & 0o1000 ? "37;44" : "01;34";
  }
  if (n.kind === "b" || n.kind === "c") return "40;33;01";
  if (n.kind === "p") return "40;33";
  if (n.kind === "s") return "01;35";
  if (n.mode & 0o4000) return "37;41";
  if (n.mode & 0o2000) return "30;43";
  if (n.mode & 0o111) return "01;32";
  return ARCHIVE.test(path) ? "01;31" : IMAGE.test(path) ? "01;35" : "";
}
const paint = (s: string, code: string) => (code ? `\x1b[${code}m${s}\x1b[0m` : s);

/** Data do `ls -l`: hora se for recente, ano se tiver mais de seis meses ou estiver no futuro. */
export function lsDate(c: Cmd, t: number, style?: string): string {
  if (style === "full-iso") return strftime("%Y-%m-%d %H:%M:%S.%N %z", t, zoneOf(c));
  if (style === "long-iso") return strftime("%Y-%m-%d %H:%M", t, zoneOf(c));
  if (style?.startsWith("+")) return strftime(style.slice(1), t, zoneOf(c));
  const recent = c.now - t < 15778476_000 && t <= c.now + 1000;
  if (style === "iso") return strftime(recent ? "%m-%d %H:%M" : "%Y-%m-%d ", t, zoneOf(c));
  return strftime(recent ? "%b %e %H:%M" : "%b %e  %Y", t, zoneOf(c));
}

interface Item {
  name: string;
  path: string;
  node: Inode;
  /** A pasta tem `r` e não tem `x`: só o nome e o tipo são conhecidos. */
  lost?: boolean;
}
const versionSort = (a: string, b: string): number => {
  const x = a.match(/\d+|\D+/g) ?? [];
  const y = b.match(/\d+|\D+/g) ?? [];
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const [p, r] = [x[i] ?? "", y[i] ?? ""];
    if (p === r) continue;
    return /^\d/.test(p) && /^\d/.test(r) && Number(p) !== Number(r)
      ? Number(p) - Number(r)
      : byCode(p, r);
  }
  return 0;
};

const ls: CommandFn = (c: Cmd) => {
  c.usageCode = 2;
  const o = c.opts(
    "aAlhrRtSX1dFpisngoGcuUfQmCxLHkvNbqBI:T:w:",
    {
      all: "a",
      "almost-all": "A",
      "human-readable": "h",
      reverse: "r",
      recursive: "R",
      directory: "d",
      classify: "F",
      inode: "i",
      size: "s",
      "numeric-uid-gid": "n",
      "no-group": "G",
      "quote-name": "Q",
      dereference: "L",
      "color::": "color",
      "group-directories-first": "gdf",
      "time-style:": "style",
      "full-time": "full",
      "sort:": "sort",
      "time:": "time",
      "ignore:": "I",
      "hide:": "hide",
      "file-type": "p",
      si: "si",
      literal: "N",
      "ignore-backups": "B",
      kibibytes: "k",
      "format:": "format",
      "width:": "w",
      "hyperlink::": "nada",
      author: "nada",
    },
    "-ZD --context --dired --block-size --zero --indicator-style --quoting-style --show-control-chars --hide-control-chars",
  );
  const long =
    o.has("l") ||
    o.has("n") ||
    o.has("g") ||
    o.has("o") ||
    o.has("full") ||
    o.get("format") === "long";
  const tty = c.tty();
  const color = o.list.some(
    (x) =>
      x.name === "color" &&
      (x.value === undefined || x.value === "always" || (x.value === "auto" && tty)),
  );
  const dirOnly = o.has("d");
  const last = o.list.filter((x) => "aAf".includes(x.name)).pop()?.name;
  const style = o.has("full") ? "full-iso" : o.get("style");
  const timeKey =
    o.has("u") || /^(atime|access|use)$/.test(o.get("time") ?? "")
      ? "atime"
      : o.has("c") || /^(ctime|status)$/.test(o.get("time") ?? "")
        ? "ctime"
        : "mtime";
  const sortKey =
    o.list
      .filter((x) => "tSXUfv".includes(x.name) || x.name === "sort")
      .map((x) =>
        x.name === "sort"
          ? ({ time: "t", size: "S", extension: "X", none: "U", version: "v" }[x.value ?? ""] ?? "")
          : x.name,
      )
      .pop() ?? (!long && (o.has("c") || o.has("u")) ? "t" : "");
  let code = 0;

  const order = (list: Item[]) => {
    const by = (a: Item, b: Item): number => {
      if (sortKey === "t" && a.node[timeKey] !== b.node[timeKey])
        return b.node[timeKey] - a.node[timeKey];
      if (sortKey === "S") {
        const d = c.k.fs.size(b.node) - c.k.fs.size(a.node);
        if (d !== 0) return d;
      }
      if (sortKey === "X") {
        const e = (s: string) => /\.[^.]*$/.exec(s)?.[0] ?? "";
        const d = byCode(e(a.name), e(b.name));
        if (d !== 0) return d;
      }
      if (sortKey === "v") return versionSort(a.name, b.name);
      return byCode(a.name, b.name);
    };
    if (sortKey !== "U" && sortKey !== "f") list.sort(by);
    if (o.has("r")) list.reverse();
    if (o.has("gdf")) {
      const isDir = (i: Item) => (i.node.kind === "l" ? c.fs.isDir(i.path) : i.node.kind === "d");
      list.sort((a, b) => Number(isDir(b)) - Number(isDir(a)));
    }
    return list;
  };
  const suffix = (n: Inode) => {
    if (n.kind === "d" && (o.has("F") || o.has("p"))) return "/";
    if (!o.has("F")) return n.kind === "p" && o.has("p") ? "|" : "";
    return n.kind === "l"
      ? "@"
      : n.kind === "s"
        ? "="
        : n.kind === "p"
          ? "|"
          : n.kind === "f" && n.mode & 0o111
            ? "*"
            : "";
  };
  const quote = (s: string) =>
    o.has("Q") ? `"${s.replace(/["\\]/g, "\\$&")}"` : tty && !o.has("N") ? shellQuote(s) : s;
  const show = (list: Item[], header: boolean) => {
    const blocks = (n: Inode) => c.k.fs.blocks(n);
    if (header && (long || o.has("s"))) {
      const t = list.reduce((n, i) => n + (i.lost ? 0 : blocks(i.node)), 0);
      c.say(`total ${o.has("h") ? human(t * 1024) : t}`);
    }
    if (list.length === 0) return;
    const names = list.map((i) => quote(i.name));
    const shift = tty && !o.has("Q") && names.some((n) => n.startsWith("'") || n.startsWith('"'));
    const label = (i: Item, n: number) => {
      const s = names[n] as string;
      const tint = i.lost ? (i.node.kind === "d" ? "01;34" : "") : colorOf(c, i.path, i.node);
      const text = paint(s, color ? tint : "");
      return `${shift && !/^['"]/.test(s) ? " " : ""}${text}`;
    };
    const inoW = o.has("i") ? Math.max(...list.map((i) => String(i.node.ino).length)) : 0;
    const used = (i: Item) =>
      i.lost ? "?" : o.has("h") ? human(blocks(i.node) * 1024) : String(blocks(i.node));
    const blkW = o.has("s") ? Math.max(...list.map((i) => used(i).length)) : 0;
    const lead = (i: Item) =>
      (o.has("i") ? `${lpad(i.lost ? "?" : String(i.node.ino), inoW)} ` : "") +
      (o.has("s") ? `${lpad(used(i), blkW)} ` : "");
    if (long) {
      const acc = c.k.accounts;
      const rows = list.map((i) => {
        const n = i.node;
        if (i.lost)
          return {
            mode: `${modeString(n)[0]}?????????`,
            links: "?",
            user: "?",
            group: "?",
            size: "?",
            date: "?".padStart(12),
          };
        const bytes = c.k.fs.size(n);
        return {
          mode: modeString(n) + (n.acl ? "+" : ""),
          links: String(n.nlink),
          user: o.has("n") ? String(n.uid) : acc.userName(n.uid),
          group: o.has("n") ? String(n.gid) : acc.groupName(n.gid),
          size: n.rdev
            ? `${n.rdev[0]}, ${lpad(String(n.rdev[1]), 3)}`
            : o.has("h")
              ? human(bytes)
              : o.has("si")
                ? human(bytes, 1000)
                : String(n.kind === "l" && !n.dyn ? byteLen(c.fs.target(n)) : bytes),
          date: lsDate(c, n[timeKey], style),
        };
      });
      const w = (k: "mode" | "links" | "user" | "group" | "size" | "date") =>
        Math.max(...rows.map((r) => r[k].length));
      const [wm, wl, wu, wg, ws, wd] = [
        w("mode"),
        w("links"),
        w("user"),
        w("group"),
        w("size"),
        w("date"),
      ];
      for (const [n, i] of list.entries()) {
        const r = rows[n] as (typeof rows)[number];
        const target = i.node.kind === "l" && !i.lost ? c.fs.target(i.node) : "";
        const to = target ? c.fs.look(i.path) : undefined;
        const arrow = target
          ? ` -> ${paint(quote(target), color ? (to ? colorOf(c, join(dirname(i.path), target), to) : "40;31;01") : "")}${to ? suffix(to) : ""}`
          : suffix(i.node);
        c.say(
          `${lead(i)}${pad(r.mode, wm)} ${lpad(r.links, wl)} ${o.has("g") ? "" : `${pad(r.user, wu)} `}${o.has("o") || o.has("G") ? "" : `${pad(r.group, wg)} `}${lpad(r.size, ws)} ${pad(r.date, wd)} ${label(i, n)}${arrow}`,
        );
      }
      return;
    }
    const cells = list.map((i, n) => ({
      text: `${lead(i)}${label(i, n)}${suffix(i.node)}`,
      len: [
        ...`${lead(i)}${shift && !/^['"]/.test(names[n] as string) ? " " : ""}${names[n]}${suffix(i.node)}`,
      ].length,
    }));
    if (o.has("m")) {
      c.say(cells.map((x) => x.text).join(", "));
      return;
    }
    if (o.has("1") || (!tty && !o.has("C") && !o.has("x"))) {
      for (const x of cells) c.say(x.text);
      return;
    }
    c.out(grid(cells, Number(o.get("w") ?? c.cols), o.has("x")));
  };

  const listDir = (path: string, title: string | null, first: boolean) => {
    let names: string[];
    try {
      names = c.fs.readdir(path);
    } catch (e) {
      c.warn(`cannot open directory ${q(path)}: ${c.why(e)}`);
      code = code === 0 || !o.has("R") ? 2 : code;
      return;
    }
    if (title !== null) c.say(`${first ? "" : "\n"}${quote(title)}:`);
    const items: Item[] = [];
    const self = c.fs.stat(path);
    const open = c.fs.can(path, 1);
    const lose = (name: string, kind: Inode["kind"]) => {
      // O tipo vem da própria pasta; o resto exigiria atravessá-la.
      const asks = long || o.has("s") || o.has("i") || /[tS]/.test(sortKey);
      if (asks || (kind !== "d" && (color || o.has("F")))) {
        c.warn(
          `cannot access ${q(name.startsWith(".") ? `${path}/${name}` : join(path, name))}: Permission denied`,
        );
        code = 1;
      }
      const times = { atime: 0, mtime: 0, ctime: 0 };
      const node = { ...self, ...times, ino: 0, kind, mode: 0, data: "" };
      items.push({ name, path: join(path, name), node, lost: true });
    };
    if (!open && (last === "a" || last === "f")) for (const n of [".", ".."]) lose(n, "d");
    else if (last === "a" || last === "f") {
      items.push({ name: ".", path, node: self });
      const up = c.fs.look(join(path, ".."));
      if (up) items.push({ name: "..", path: join(path, ".."), node: up });
    }
    for (const name of names) {
      if (name.startsWith(".") && !last) continue;
      if (o.has("B") && name.endsWith("~")) continue;
      if (
        o.all("I").some((g) => globMatch(g, name)) ||
        (!last && o.all("hide").some((g) => globMatch(g, name)))
      )
        continue;
      const p = join(path, name);
      const node = c.fs.look(p, o.has("L")) ?? c.fs.look(p, false);
      const ino = self.kids?.get(name);
      if (node) items.push({ name, path: p, node });
      else lose(name, ino === undefined ? "f" : c.k.fs.get(ino).kind);
    }
    show(order(items), true);
    if (o.has("R"))
      for (const i of items)
        if (i.name !== "." && i.name !== ".." && i.node.kind === "d")
          listDir(i.path, i.path, false);
  };

  const paths = o.rest.length > 0 ? o.rest : ["."];
  const files: Item[] = [];
  const dirs: Item[] = [];
  for (const path of paths) {
    try {
      const direct = c.fs.find(path, false).node;
      let node = direct;
      // Link para pasta dado como argumento é seguido, menos com -l, -d ou -F.
      if (direct?.kind === "l" && (o.has("L") || o.has("H") || (!long && !dirOnly && !o.has("F"))))
        node = c.fs.look(path) ?? direct;
      if (direct?.kind === "l" && path.endsWith("/")) node = c.fs.stat(path);
      if (!node) throw new FsError("ENOENT", path);
      (node.kind === "d" && !dirOnly ? dirs : files).push({ name: path, path, node });
    } catch (e) {
      c.warn(`cannot access ${q(path)}: ${c.why(e)}`);
      code = 2;
    }
  }
  if (files.length > 0) show(order(files), false);
  order(dirs);
  for (const [i, d] of dirs.entries())
    listDir(d.path, paths.length > 1 || o.has("R") ? d.path : null, i === 0 && files.length === 0);
  return code;
};

/** Colunas do `ls`: preenche de cima para baixo com o máximo de colunas que cabe. */
export function grid(
  cells: { text: string; len: number }[],
  width: number,
  across = false,
): string {
  const n = cells.length;
  let cols = 1;
  let widths = [0];
  for (let k = Math.min(n, Math.floor(width / 3) || 1); k >= 1; k--) {
    const rows = Math.ceil(n / k);
    const w = Array<number>(k).fill(0);
    for (const [i, x] of cells.entries()) {
      const col = across ? i % k : Math.floor(i / rows);
      w[col] = Math.max(w[col] ?? 0, x.len + 2);
    }
    const used = w.filter((x) => x > 0);
    if (used.reduce((a, b) => a + b, 0) - 2 < width || k === 1) {
      cols = k;
      widths = w;
      break;
    }
  }
  const rows = Math.ceil(n / cols);
  let out = "";
  for (let r = 0; r < rows; r++) {
    let line = "";
    for (let k = 0; k < cols; k++) {
      const i = across ? r * cols + k : k * rows + r;
      const x = cells[i];
      if (!x) continue;
      const more = across ? k < cols - 1 && i + 1 < n : cells[(k + 1) * rows + r] !== undefined;
      line += x.text + (more ? " ".repeat((widths[k] as number) - x.len) : "");
    }
    out += `${line}\n`;
  }
  return out;
}

// ---------- Cópia, movimento e remoção ----------
export function* askYes(c: Cmd, question: string): Co<boolean> {
  const a = yield* c.ask(`${c.name}: ${question} `);
  return a !== null && /^[yYsS]/.test(a);
}
interface CopyOptions {
  recursive: boolean;
  preserve: boolean;
  force: boolean;
  ask: boolean;
  noClobber: boolean;
  update: boolean;
  verbose: boolean;
  noFollow: boolean;
  /** Tira o destino antes e cria outro no lugar, como o `install`. */
  replace?: boolean;
  link?: "hard" | "soft";
}
const kindName = (n: Inode) =>
  ({
    f: n.data === "" && !n.size ? "regular empty file" : "regular file",
    d: "directory",
    l: "symbolic link",
    c: "character special file",
    b: "block special file",
    p: "fifo",
    s: "socket",
  })[n.kind];

function* copyOne(c: Cmd, from: string, to: string, o: CopyOptions, top = true): Co<boolean> {
  let src: Inode;
  try {
    src = c.fs.stat(from, !(o.noFollow || (o.recursive && !top)));
  } catch (e) {
    c.warn(`cannot stat ${q(from)}: ${c.why(e)}`);
    return false;
  }
  let dst: Inode | undefined;
  try {
    dst = c.fs.find(to).node;
  } catch (e) {
    // `arquivo/`: o último nome existe e não é pasta.
    if (e instanceof FsError && e.errno === "ENOTDIR") {
      c.warn(`cannot stat ${q(to)}: ${e.message}`);
      return false;
    }
  }
  if (src.kind === "d") {
    if (!o.recursive) {
      c.warn(`-r not specified; omitting directory ${q(from)}`);
      return false;
    }
    if (dst && dst.kind !== "d") {
      c.warn(`cannot overwrite non-directory ${q(to)} with directory ${q(from)}`);
      return false;
    }
    const inside = (() => {
      try {
        return `${c.fs.find(to).path}/`.startsWith(`${c.fs.real(from)}/`);
      } catch {
        return false;
      }
    })();
    if (inside) {
      c.warn(`cannot copy a directory, ${q(from)}, into itself, ${q(to)}`);
      return false;
    }
    let names: string[];
    try {
      names = c.fs.readdir(from);
    } catch (e) {
      c.warn(`cannot access ${q(from)}: ${c.why(e)}`);
      return false;
    }
    if (!dst) {
      try {
        c.fs.mkdir(to, src.mode & 0o777);
      } catch (e) {
        c.warn(`cannot create directory ${q(to)}: ${c.why(e)}`);
        return false;
      }
      if (o.verbose) c.say(`${q(from)} -> ${q(to)}`);
    }
    let ok = true;
    for (const name of names)
      if (!(yield* copyOne(c, join(from, name), join(to, name), o, false))) ok = false;
    if (o.preserve) keep(c, src, to);
    return ok;
  }
  if (dst?.kind === "d") {
    c.warn(`cannot overwrite directory ${q(to)} with non-directory`);
    return false;
  }
  if (dst && dst === src) {
    c.warn(`${q(from)} and ${q(to)} are the same file`);
    return false;
  }
  if (dst && o.noClobber) return true;
  if (dst && o.update && dst.mtime >= src.mtime) return true;
  if (dst && o.ask && !(yield* askYes(c, `overwrite ${q(to)}?`))) return false;
  try {
    if (o.link === "hard") c.fs.link(from, to);
    else if (o.link === "soft") c.fs.symlink(from, to);
    else if (src.kind === "l") {
      if (c.fs.look(to, false)) c.fs.unlink(to);
      c.fs.symlink(c.fs.target(src), to);
    } else {
      let data: string;
      try {
        data = c.fs.read(from);
      } catch (e) {
        c.warn(`cannot open ${q(from)} for reading: ${c.why(e)}`);
        return false;
      }
      if (dst && o.replace) {
        try {
          c.fs.unlink(to);
          dst = undefined;
        } catch (e) {
          c.warn(`cannot remove ${q(to)}: ${c.why(e)}`);
          return false;
        }
      }
      if (dst && o.force && !c.fs.can(to, 2)) {
        c.fs.unlink(to);
        dst = undefined;
      }
      // O destino que já existe é aberto sem `O_CREAT`.
      const n = c.fs.open(to, { truncate: true, create: !dst, mode: src.mode & 0o777 });
      c.fs.store(n, data);
      if (src.size !== undefined && !src.dyn) {
        n.data = src.data;
        n.size = src.size;
      }
      if (o.preserve) keep(c, src, to);
    }
  } catch (e) {
    // `cp arquivo nova/`: o kernel diz "é pasta", e o `cp` traduz para o que a pessoa errou.
    const why =
      e instanceof FsError && e.errno === "EISDIR" && to.endsWith("/")
        ? "Not a directory"
        : c.why(e);
    c.warn(
      `cannot create ${o.link === "soft" || src.kind === "l" ? "symbolic link" : o.link === "hard" ? "hard link" : "regular file"} ${q(to)}: ${why}`,
    );
    return false;
  }
  if (o.verbose) c.say(`${q(from)} -> ${q(to)}`);
  return true;
}
function keep(c: Cmd, src: Inode, to: string) {
  const n = c.fs.stat(to);
  if (c.p.uid === 0) {
    n.uid = src.uid;
    n.gid = src.gid;
  } else if (src.gid === c.p.gid || c.p.groups.includes(src.gid)) n.gid = src.gid;
  n.mode = src.mode & (c.p.uid === 0 || src.uid === c.p.uid ? 0o7777 : 0o777);
  if (src.acl)
    n.acl = {
      users: new Map(src.acl.users),
      groups: new Map(src.acl.groups),
      group: src.acl.group,
    };
  n.mtime = src.mtime;
  n.atime = src.atime;
}

/** Separa destino e origens; resolve "para dentro da pasta" ou "com este nome". */
function targets(
  c: Cmd,
  rest: string[],
  dir: string | undefined,
  plain: boolean,
): { from: string; to: string }[] {
  const list = [...rest];
  if (dir === undefined && list.length === 0) c.usage("missing file operand");
  const dest =
    dir ??
    (list.length > 1
      ? (list.pop() as string)
      : c.usage(`missing destination file operand after ${q(list[0] as string)}`));
  const isDir = !plain && c.fs.isDir(dest);
  if (dir !== undefined && !isDir)
    c.fail(
      `target directory ${q(dest)}: ${c.fs.exists(dest) ? "Not a directory" : "No such file or directory"}`,
    );
  if (list.length > 1 && !isDir)
    c.fail(
      `target ${q(dest)}: ${c.fs.exists(dest) ? "Not a directory" : "No such file or directory"}`,
    );
  return list.map((from) => ({
    from,
    to: isDir
      ? join(dest, basename(from) === ".." || basename(from) === "." ? "" : basename(from))
      : dest,
  }));
}

const cp: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "rRapfinuvt:TlsLPdHxb",
    {
      recursive: "r",
      archive: "a",
      "preserve::": "p",
      force: "f",
      interactive: "i",
      "no-clobber": "n",
      update: "u",
      verbose: "v",
      "target-directory:": "t",
      "no-target-directory": "T",
      link: "l",
      "symbolic-link": "s",
      dereference: "L",
      "no-dereference": "P",
      "one-file-system": "x",
      parents: "parents",
      "reflink::": "nada",
      "sparse:": "nada",
      "remove-destination": "replace",
      "no-preserve:": "nada",
    },
    "-SZ --backup --suffix --context --attributes-only --copy-contents --strip-trailing-slashes",
  );
  if (o.has("b"))
    c.unsupported(
      "A opção `-b` do `cp`",
      "Guarda uma cópia do destino antes de sobrescrever.",
      "Copie antes: `cp arquivo arquivo.bak`.",
    );
  const asked = o.list.filter((x) => "ifn".includes(x.name)).pop()?.name;
  const opt: CopyOptions = {
    recursive: o.has("r") || o.has("R") || o.has("a"),
    preserve: o.has("p") || o.has("a"),
    force: o.has("f"),
    ask: asked === "i",
    noClobber: o.has("n") && asked !== "i",
    update: o.has("u"),
    verbose: o.has("v"),
    noFollow: o.has("P") || o.has("d") || o.has("a"),
    replace: o.has("replace"),
    link: o.has("l") ? "hard" : o.has("s") ? "soft" : undefined,
  };
  let ok = true;
  for (const t of targets(c, o.rest, o.get("t"), o.has("T"))) {
    if (o.has("parents")) {
      const dest = o.get("t") ?? (o.rest[o.rest.length - 1] as string);
      t.to = join(dest, t.from.replace(/^\/+/, ""));
      let at = dest;
      for (const s of dirname(t.from)
        .split("/")
        .filter((x) => x && x !== ".")) {
        at = join(at, s);
        if (!c.fs.exists(at)) c.fs.mkdir(at);
      }
    }
    if (!(yield* copyOne(c, t.from, t.to, opt))) ok = false;
  }
  return ok ? 0 : 1;
};

/** Apaga uma árvore; devolve false se algo sobrou. */
function* removeTree(
  c: Cmd,
  path: string,
  o: { force: boolean; ask: boolean; verbose: boolean; recursive: boolean; dirs: boolean },
): Co<boolean> {
  let n: Inode;
  const link = c.fs.linkSlash(path);
  try {
    n = c.fs.stat(path, false);
  } catch (err) {
    const e = link && err instanceof FsError ? new FsError("ENOTDIR", path) : err;
    const missing = e instanceof FsError && (e.errno === "ENOENT" || e.errno === "ENOTDIR");
    if (o.force && missing) return true;
    c.warn(`cannot remove ${q(path)}: ${c.why(e)}`);
    return false;
  }
  if (n.kind === "d") {
    if (!o.recursive && !o.dirs) {
      c.warn(`cannot remove ${q(path)}: Is a directory`);
      return false;
    }
    let names: string[] = [];
    try {
      names = c.fs.readdir(path);
    } catch (e) {
      if ((n.kids?.size ?? 0) > 0) {
        c.warn(`cannot remove ${q(path)}: ${c.why(e)}`);
        return false;
      }
    }
    if (o.ask && names.length > 0 && !(yield* askYes(c, `descend into directory ${q(path)}?`)))
      return true;
    let ok = true;
    if (o.recursive)
      for (const name of names) if (!(yield* removeTree(c, join(path, name), o))) ok = false;
    if (!ok) return false;
    if (o.ask && !(yield* askYes(c, `remove directory ${q(path)}?`))) return true;
    try {
      c.fs.rmdir(path);
      if (o.verbose) c.say(`removed directory ${q(path)}`);
      return true;
    } catch (e) {
      // `rm -rf link/` esvazia a pasta de verdade e deixa o link, sem reclamar.
      if (link && o.force) return true;
      c.warn(`cannot remove ${q(path)}: ${c.why(e)}`);
      return false;
    }
  }
  const locked = n.kind === "f" && !c.k.fs.allowed(n, c.p, 2);
  if (!o.force && (o.ask || (locked && c.tty(0)))) {
    const what = `${locked ? "write-protected " : ""}${kindName(n)}`;
    if (!(yield* askYes(c, `remove ${what} ${q(path)}?`))) return true;
  }
  try {
    c.fs.unlink(path);
    if (o.verbose) c.say(`removed ${q(path)}`);
    return true;
  } catch (e) {
    c.warn(`cannot remove ${q(path)}: ${c.why(e)}`);
    return false;
  }
}
const rm: CommandFn = function* (c: Cmd): Co {
  // `rm -rascunho.csv`: o GNU mostra como apagar um arquivo cujo nome começa com hífen.
  c.tip = () => {
    const name = c.args.find((a) => a.startsWith("-") && c.fs.look(a, false));
    if (name === undefined) return undefined;
    const typed = /^[\w.,+@%/:=-]+$/.test(name) ? name : q(name);
    return `Try '${c.name} ./${typed}' to remove the file ${q(name)}.`;
  };
  const o = c.opts("rRfivdI", {
    recursive: "r",
    force: "f",
    verbose: "v",
    dir: "d",
    "interactive::": "i",
    "one-file-system": "nada",
    "preserve-root::": "nada",
    "no-preserve-root": "root",
  });
  const lastAsk = o.list.filter((x) => "fiI".includes(x.name)).pop();
  const ask = lastAsk?.name === "i" && lastAsk.value !== "never";
  const force = o.has("f") && lastAsk?.name === "f";
  if (o.rest.length === 0) {
    if (o.has("f")) return 0;
    c.usage("missing operand");
  }
  const recursive = o.has("r") || o.has("R");
  if (lastAsk?.name === "I" && (o.rest.length > 3 || recursive)) {
    const n = o.rest.length;
    if (
      !(yield* askYes(
        c,
        `remove ${n} argument${n === 1 ? "" : "s"}${recursive ? " recursively" : ""}?`,
      ))
    )
      return 0;
  }
  let ok = true;
  for (const path of o.rest) {
    if (recursive && !o.has("root") && c.fs.look(path) === c.k.fs.root) {
      c.warn(
        `it is dangerous to operate recursively on ${path === "/" ? "'/'" : `${q(path)} (same as '/')`}`,
      );
      c.warn("use --no-preserve-root to override this failsafe");
      ok = false;
      continue;
    }
    if (/(^|\/)\.\.?\/*$/.test(path)) {
      c.warn(`refusing to remove '.' or '..' directory: skipping ${q(path)}`);
      ok = false;
      continue;
    }
    if (
      !(yield* removeTree(c, path, {
        force,
        ask,
        verbose: o.has("v"),
        recursive,
        dirs: o.has("d"),
      }))
    )
      ok = false;
  }
  return ok ? 0 : 1;
};

const mv: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "finuvt:Tb",
    {
      force: "f",
      interactive: "i",
      "no-clobber": "n",
      update: "u",
      verbose: "v",
      "target-directory:": "t",
      "no-target-directory": "T",
    },
    "-SZ --backup --suffix --context --exchange --no-copy --strip-trailing-slashes",
  );
  if (o.has("b"))
    c.unsupported("A opção `-b` do `mv`", "Guarda uma cópia do destino antes de sobrescrever.");
  const asked = o.list.filter((x) => "ifn".includes(x.name)).pop()?.name;
  let ok = true;
  for (const { from, to } of targets(c, o.rest, o.get("t"), o.has("T"))) {
    const src = c.fs.look(from, false);
    if (!src) {
      try {
        c.fs.stat(from, false);
      } catch (e) {
        c.warn(`cannot stat ${q(from)}: ${c.why(e)}`);
      }
      ok = false;
      continue;
    }
    const dst = c.fs.look(to, false);
    if (dst === src) {
      c.warn(`${q(from)} and ${q(to)} are the same file`);
      ok = false;
      continue;
    }
    if (dst && dst.kind !== "d" && src.kind === "d") {
      c.warn(`cannot overwrite non-directory ${q(to)} with directory ${q(from)}`);
      ok = false;
      continue;
    }
    if (dst && asked === "n") continue;
    if (dst && o.has("u") && dst.mtime >= src.mtime) continue;
    if (
      dst &&
      dst.kind !== "d" &&
      (asked === "i" || (asked !== "f" && c.tty(0) && !c.k.fs.allowed(dst, c.p, 2)))
    ) {
      const how =
        asked === "i"
          ? `overwrite ${q(to)}?`
          : `replace ${q(to)}, overriding mode ${octal(dst.mode & 0o7777)} (${permString(dst.mode)})?`;
      if (!(yield* askYes(c, how))) {
        ok = false;
        continue;
      }
    }
    try {
      c.fs.rename(from, to);
      if (o.has("v")) c.say(`renamed ${q(from)} -> ${q(to)}`);
    } catch (e) {
      if (e instanceof FsError && e.errno === "EXDEV") {
        const opt = {
          recursive: true,
          preserve: true,
          force: true,
          ask: false,
          noClobber: false,
          update: false,
          verbose: false,
          noFollow: true,
        };
        if (
          !(yield* copyOne(c, from, to, opt)) ||
          !(yield* removeTree(c, from, {
            force: true,
            ask: false,
            verbose: false,
            recursive: true,
            dirs: true,
          }))
        )
          ok = false;
        else if (o.has("v")) c.say(`copied ${q(from)} -> ${q(to)}\nremoved ${q(from)}`);
        continue;
      }
      if (e instanceof FsError && e.errno === "EINVAL")
        c.warn(`cannot move ${q(from)} to a subdirectory of itself, ${q(to)}`);
      else c.warn(`cannot move ${q(from)} to ${q(to)}: ${c.why(e)}`);
      ok = false;
    }
  }
  return ok ? 0 : 1;
};

const mkdir: CommandFn = (c: Cmd) => {
  const o = c.opts("pvm:", { parents: "p", verbose: "v", "mode:": "m" }, "-Z --context");
  if (o.rest.length === 0) c.usage("missing operand");
  let code = 0;
  const spec = o.get("m");
  const mode = spec === undefined ? undefined : applyMode(spec, 0o777, true, 0);
  if (spec !== undefined && mode === undefined) c.fail(`invalid mode ${cq(spec)}`);
  for (const path of o.rest) {
    try {
      if (o.has("p")) {
        if (path === "") throw new FsError("ENOENT", path);
        let at = path.startsWith("/") ? "/" : "";
        const parts = path.split("/").filter(Boolean);
        for (const [i, s] of parts.entries()) {
          at = join(at, s);
          const n = c.fs.look(at);
          if (n?.kind === "d") continue;
          if (n) throw new FsError(i < parts.length - 1 ? "ENOTDIR" : "EEXIST", at);
          // Um componente que não dá para atravessar é erro de permissão, não de falta.
          c.fs.find(at);
          c.fs.mkdir(at);
          if (o.has("v")) c.say(`${c.name}: created directory ${q(at)}`);
          if (i === parts.length - 1 && mode !== undefined) c.fs.stat(at).mode = mode;
        }
      } else {
        const n = c.fs.mkdir(path);
        if (mode !== undefined) n.mode = mode;
        if (o.has("v")) c.say(`${c.name}: created directory ${q(path)}`);
      }
    } catch (e) {
      c.warn(
        `cannot create directory ${cq(e instanceof FsError && o.has("p") ? e.path : path)}: ${c.why(e)}`,
      );
      code = 1;
    }
  }
  return code;
};
const rmdir: CommandFn = (c: Cmd) => {
  const o = c.opts("pv", { parents: "p", verbose: "v", "ignore-fail-on-non-empty": "ignore" });
  if (o.rest.length === 0) c.usage("missing operand");
  let code = 0;
  for (const path of o.rest) {
    const list = [path];
    if (o.has("p"))
      for (let d = dirname(path); d !== "." && d !== "/"; d = dirname(d)) list.push(d);
    for (const p of list) {
      try {
        if (o.has("v")) c.say(`${c.name}: removing directory, ${q(p)}`);
        c.fs.rmdir(p);
      } catch (e) {
        if (o.has("ignore") && e instanceof FsError && e.errno === "ENOTEMPTY") break;
        const why = c.fs.linkSlash(p) ? "Symbolic link not followed" : c.why(e);
        c.warn(`failed to remove ${p === path ? "" : "directory "}${q(p)}: ${why}`);
        code = 1;
        break;
      }
    }
  }
  return code;
};

const touch: CommandFn = (c: Cmd) => {
  const o = c.opts("acmt:d:r:hf", {
    "no-create": "c",
    "date:": "d",
    "reference:": "r",
    "no-dereference": "h",
    "time:": "time",
  });
  if (o.rest.length === 0) c.usage("missing file operand");
  let [at, mt] = [c.now, c.now];
  const d = o.get("d");
  const t = o.get("t");
  const ref = o.get("r");
  if (ref !== undefined) {
    const n = c.fs.look(ref);
    if (!n) c.fail(`failed to get attributes of ${q(ref)}: No such file or directory`);
    [at, mt] = [n.atime, n.mtime];
  }
  if (d !== undefined) {
    const v = parseDate(d, c.now, zoneOf(c));
    if (v === undefined) c.fail(`invalid date format ${cq(d)}`);
    at = mt = v;
  }
  if (t !== undefined) {
    const m = /^(\d{2}|\d{4})?(\d\d)(\d\d)(\d\d)(\d\d)(?:\.(\d\d))?$/.exec(t);
    const year = m?.[1]
      ? m[1].length === 2
        ? 2000 + Number(m[1])
        : Number(m[1])
      : new Date(c.now).getUTCFullYear();
    const v = m
      ? parseDate(`${year}-${m[2]}-${m[3]} ${m[4]}:${m[5]}:${m[6] ?? "00"}`, c.now, zoneOf(c))
      : undefined;
    if (v === undefined) c.fail(`invalid date format ${cq(t)}`);
    at = mt = v;
  }
  const onlyA = o.has("a") || /^(access|atime|use)$/.test(o.get("time") ?? "");
  const onlyM = o.has("m") || /^(modify|mtime)$/.test(o.get("time") ?? "");
  let code = 0;
  for (const path of o.rest) {
    try {
      if (!c.fs.find(path, !o.has("h")).node) {
        if (o.has("c")) continue;
        c.fs.open(path);
      }
      c.fs.utime(
        path,
        onlyM && !onlyA ? undefined : at,
        onlyA && !onlyM ? undefined : mt,
        !o.has("h"),
      );
    } catch (e) {
      if (e instanceof FsError && e.errno === "EISDIR")
        c.warn(`setting times of ${q(path)}: No such file or directory`);
      else c.warn(`cannot touch ${q(path)}: ${c.why(e)}`);
      code = 1;
    }
  }
  return code;
};

/** Caminho relativo de uma pasta até um alvo. */
export function relative(from: string, to: string): string {
  const a = from.split("/").filter(Boolean);
  const b = to.split("/").filter(Boolean);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return [...a.slice(i).map(() => ".."), ...b.slice(i)].join("/") || ".";
}
const ln: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "sfvnrTt:iLP",
    {
      symbolic: "s",
      force: "f",
      verbose: "v",
      "no-dereference": "n",
      relative: "r",
      "no-target-directory": "T",
      "target-directory:": "t",
      interactive: "i",
      logical: "L",
      physical: "P",
    },
    "-bSd --backup --suffix",
  );
  const list = [...o.rest];
  if (list.length === 0) c.usage("missing file operand");
  const dir = o.get("t");
  let dest = dir ?? (list.length === 1 ? "." : (list.pop() as string));
  const node = c.fs.look(dest, false);
  const into = !o.has("T") && (o.has("n") ? node?.kind === "d" : c.fs.isDir(dest));
  if (list.length > 1 && !into)
    c.fail(`target ${q(dest)}: ${node ? "Not a directory" : "No such file or directory"}`);
  let code = 0;
  for (const src of list) {
    const path = into ? join(dest, basename(src)) : dest;
    const what = o.has("s") ? "symbolic" : "hard";
    try {
      if (!o.has("s")) {
        const s = c.fs.look(src, false);
        if (!s) {
          c.fs.stat(src);
          throw new FsError("ENOENT", src);
        }
        if (s.kind === "d") {
          c.warn(`${src}: hard link not allowed for directory`);
          code = 1;
          continue;
        }
      }
      if (c.fs.look(path, false)) {
        if (o.has("i") && !(yield* askYes(c, `replace ${q(path)}?`))) continue;
        if (o.has("f") || o.has("i")) c.fs.unlink(path);
      }
      const target = o.has("r")
        ? relative(dirname(c.fs.find(path, false).path), c.fs.find(src).path)
        : src;
      if (o.has("s")) c.fs.symlink(target, path);
      else c.fs.link(src, path);
      if (o.has("v")) c.say(`${q(path)} ${o.has("s") ? "->" : "=>"} ${q(target)}`);
    } catch (e) {
      const noSource = !o.has("s") && !c.fs.look(src, false);
      if (noSource) c.warn(`failed to access ${q(src)}: ${c.why(e)}`);
      else
        c.warn(
          `failed to create ${what} link ${q(path)}${o.has("s") ? "" : ` => ${q(src)}`}: ${c.why(e)}`,
        );
      code = 1;
    }
  }
  dest = "";
  return code;
};

// ---------- Informação ----------
const stamp = (c: Cmd, t: number) => strftime("%Y-%m-%d %H:%M:%S.%N %z", t, zoneOf(c));
const stat: CommandFn = (c: Cmd) => {
  const o = c.opts(
    "Lfc:t",
    { dereference: "L", "file-system": "f", "format:": "c", "printf:": "printf", terse: "t" },
    "--cached",
  );
  if (o.rest.length === 0) c.usage("missing operand");
  let code = 0;
  for (const path of o.rest) {
    let n: Inode;
    try {
      n = c.fs.stat(path, o.has("L"));
    } catch (e) {
      c.warn(
        `${o.has("f") ? "cannot read file system information for" : "cannot statx"} ${q(path)}: ${c.why(e)}`,
      );
      code = 1;
      continue;
    }
    const user = c.k.accounts.userName(n.uid);
    const group = c.k.accounts.groupName(n.gid);
    const size = n.kind === "l" && !n.dyn ? byteLen(c.fs.target(n)) : c.k.fs.size(n);
    if (o.has("f")) {
      const m = c.k.fs.mountOf(c.fs.find(path).path);
      c.say(
        `  File: "${path}"\n    ID: 8ab2c4d61f3e5a70 Namelen: 255     Type: ${m.type === "ext4" ? "ext2/ext3" : m.type}\nBlock size: 4096       Fundamental block size: 4096\nBlocks: Total: 10255636   Free: 8433907    Available: 7908127\nInodes: Total: 2621440    Free: 2496114`,
      );
      continue;
    }
    const dev = c.k.fs.mountOf(c.fs.find(path, false).path);
    const f = o.get("c") ?? o.get("printf");
    if (f !== undefined) {
      const text = f.replace(
        /%([-0#+ ]*)(\d*)([a-zA-Z%])/g,
        (all, flags: string, w: string, ch: string) => {
          const v: Record<string, () => string> = {
            a: () => (n.mode & 0o7777).toString(8),
            A: () => modeString(n),
            b: () => String(c.k.fs.blocks(n) * 2),
            B: () => "512",
            d: () => "2050",
            D: () => "802",
            f: () =>
              (
                n.mode |
                {
                  f: 0o100000,
                  d: 0o040000,
                  l: 0o120000,
                  c: 0o020000,
                  b: 0o060000,
                  p: 0o010000,
                  s: 0o140000,
                }[n.kind]
              ).toString(16),
            F: () => kindName(n),
            g: () => String(n.gid),
            G: () => group,
            h: () => String(n.nlink),
            i: () => String(n.ino),
            m: () => dev.target,
            n: () => path,
            N: () => (n.kind === "l" ? `${q(path)} -> ${q(c.fs.target(n))}` : q(path)),
            o: () => "4096",
            s: () => String(size),
            u: () => String(n.uid),
            U: () => user,
            w: () => stamp(c, n.ctime),
            W: () => String(Math.floor(n.ctime / 1000)),
            x: () => stamp(c, n.atime),
            X: () => String(Math.floor(n.atime / 1000)),
            y: () => stamp(c, n.mtime),
            Y: () => String(Math.floor(n.mtime / 1000)),
            z: () => stamp(c, n.ctime),
            Z: () => String(Math.floor(n.ctime / 1000)),
            "%": () => "%",
          };
          const s = v[ch]?.();
          if (s === undefined) return all;
          if (!w) return s;
          return flags.includes("-")
            ? pad(s, Number(w))
            : s.padStart(Number(w), flags.includes("0") ? "0" : " ");
        },
      );
      if (o.has("printf")) c.out(text.replace(/\\n/g, "\n").replace(/\\t/g, "\t"));
      else c.say(text);
      continue;
    }
    c.say(`  File: ${path}${n.kind === "l" ? ` -> ${c.fs.target(n)}` : ""}`);
    c.say(
      `  Size: ${pad(String(size), 10)}\tBlocks: ${pad(String(c.k.fs.blocks(n) * 2), 10)} IO Block: 4096   ${kindName(n)}`,
    );
    c.say(
      `Device: 8,2\tInode: ${pad(String(n.ino), 11)} Links: ${n.rdev ? `${pad(String(n.nlink), 5)} Device type: ${n.rdev[0]},${n.rdev[1]}` : n.nlink}`,
    );
    c.say(
      `Access: (${octal(n.mode & 0o7777)}/${modeString(n)})  Uid: (${lpad(String(n.uid), 5)}/${lpad(user, 8)})   Gid: (${lpad(String(n.gid), 5)}/${lpad(group, 8)})`,
    );
    c.say(
      `Access: ${stamp(c, n.atime)}\nModify: ${stamp(c, n.mtime)}\nChange: ${stamp(c, n.ctime)}\n Birth: ${stamp(c, Math.min(n.ctime, n.mtime))}`,
    );
  }
  return code;
};

const readlink: CommandFn = (c: Cmd) => {
  const o = c.opts("femnqsvz", {
    canonicalize: "f",
    "canonicalize-existing": "e",
    "canonicalize-missing": "m",
    "no-newline": "n",
    quiet: "q",
    silent: "s",
    verbose: "v",
    zero: "z",
  });
  if (o.rest.length === 0) c.usage("missing operand");
  let code = 0;
  for (const path of o.rest) {
    try {
      let s: string;
      if (o.has("f") || o.has("e") || o.has("m")) {
        const f = o.has("m") ? undefined : c.fs.find(path);
        if (o.has("e") && !f?.node) throw new FsError("ENOENT", path);
        s = f?.path ?? missing(c, path);
      } else {
        const n = c.fs.stat(path, false);
        if (n.kind !== "l") throw new FsError("EINVAL", path);
        s = c.fs.target(n);
      }
      c.out(s + (o.has("n") ? "" : o.has("z") ? "\0" : "\n"));
    } catch (e) {
      if (o.has("v")) c.warn(`${path}: ${c.why(e)}`);
      code = 1;
    }
  }
  return code;
};
/** Caminho absoluto só pelo texto, sem seguir link. */
function plainPath(cwd: string, path: string): string {
  const out: string[] = [];
  for (const part of (path.startsWith("/") ? path : `${cwd}/${path}`).split("/"))
    if (part === "..") out.pop();
    else if (part !== "" && part !== ".") out.push(part);
  return `/${out.join("/")}`;
}
/** `-m`: resolve o que existe e completa o resto só pelo texto. */
function missing(c: Cmd, path: string): string {
  let at = path.startsWith("/") ? "/" : c.p.cwd;
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") at = dirname(at);
    else {
      const next = join(at, part);
      at = c.fs.look(next) ? c.fs.find(next).path : next;
    }
  }
  return at;
}
const realpath: CommandFn = (c: Cmd) => {
  const o = c.opts("emLPqsz", {
    "canonicalize-existing": "e",
    "canonicalize-missing": "m",
    strip: "s",
    "no-symlinks": "s",
    quiet: "q",
    "relative-to:": "to",
    "relative-base:": "base",
    logical: "L",
    physical: "P",
  });
  if (o.rest.length === 0) c.usage("missing operand");
  let code = 0;
  for (const path of o.rest) {
    try {
      const f = o.has("m") ? undefined : c.fs.find(path);
      if (o.has("e") && !f?.node) throw new FsError("ENOENT", path);
      const plain = o.has("s") ? plainPath(c.p.cwd, path) : (f?.path ?? missing(c, path));
      const to = o.get("to");
      c.say(to === undefined ? plain : relative(missing(c, to), plain));
    } catch (e) {
      if (!o.has("q")) c.warn(`${path}: ${c.why(e)}`);
      code = 1;
    }
  }
  return code;
};

const du: CommandFn = (c: Cmd) => {
  const o = c.opts(
    "shacd:bkmxS0LDH",
    {
      summarize: "s",
      "human-readable": "h",
      all: "a",
      total: "c",
      "max-depth:": "d",
      bytes: "b",
      "apparent-size": "apparent",
      "exclude:": "exclude",
      "one-file-system": "x",
      "separate-dirs": "S",
      si: "si",
      dereference: "L",
      "dereference-args": "D",
    },
    "-BtXlP --block-size --threshold --time --time-style --inodes --files0-from --exclude-from --count-links",
  );
  const depth = o.has("s") ? 0 : Number(o.get("d") ?? Number.POSITIVE_INFINITY);
  if (Number.isNaN(depth)) c.usage(`invalid maximum depth ${q(o.get("d") ?? "")}`);
  const apparent = o.has("b") || o.has("apparent");
  const size = (n: Inode) =>
    apparent ? (n.kind === "d" && n.dyn ? 0 : c.k.fs.size(n)) : c.k.fs.blocks(n) * 1024;
  const fmt = (bytes: number) =>
    o.has("b")
      ? String(bytes)
      : o.has("h")
        ? human(bytes)
        : o.has("si")
          ? human(bytes, 1000)
          : String(Math.ceil(bytes / (o.has("m") ? 1048576 : 1024)));
  const seen = new Set<number>();
  let code = 0;
  let total = 0;
  const walk = (path: string, level: number, mount: string): number => {
    // O link conta por si: só `-L`, `-D` e a barra no fim (`du link/`) entram na pasta.
    const into = o.has("L") || (level === 0 && (o.has("D") || o.has("H")));
    const n = c.fs.look(path, into) ?? c.fs.look(path, false);
    if (!n) return 0;
    if (n.nlink > 1 && n.kind === "f") {
      if (seen.has(n.ino)) return 0;
      seen.add(n.ino);
    }
    let sum = size(n);
    if (n.kind === "d" && !n.dyn) {
      let names: string[] = [];
      try {
        names = c.fs.readdir(path);
      } catch (e) {
        c.warn(`cannot read directory ${q(path)}: ${c.why(e)}`);
        code = 1;
      }
      for (const name of names) {
        const p = join(path, name);
        if (o.all("exclude").some((g) => globMatch(g, name) || globMatch(g, p))) continue;
        if (o.has("x") && c.k.fs.mountOf(c.fs.find(p, false).path).target !== mount) continue;
        const kid = c.fs.look(p, false);
        const s = walk(p, level + 1, mount);
        if (!(o.has("S") && kid?.kind === "d")) sum += s;
      }
    }
    if (level <= depth && (n.kind === "d" || o.has("a") || level === 0))
      c.say(`${fmt(sum)}\t${path}`);
    return sum;
  };
  for (const path of o.rest.length > 0 ? o.rest : ["."]) {
    try {
      c.fs.stat(path, false);
    } catch (e) {
      c.warn(`cannot access ${q(path)}: ${c.why(e)}`);
      code = 1;
      continue;
    }
    total += walk(path, 0, c.k.fs.mountOf(c.fs.find(path).path).target);
  }
  if (o.has("c")) c.say(`${fmt(total)}\ttotal`);
  return code;
};

/** O que o `file` diz de um conteúdo. */
export function describeContent(full: string): string {
  if (full === "") return "empty";
  if (byteLen(full) === 1) return "very short file (no magic)";
  const s = full.replace(/\0+$/, "");
  if (s === "") return "data";
  if (s.startsWith("\x7fELF"))
    return "ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0, stripped";
  const b = toBytes(s.slice(0, 600));
  if (b[0] === 0x1f && b[1] === 0x8b)
    return `gzip compressed data, from Unix, original size modulo 2^32 ${gzipSize(s)}`;
  if (s.startsWith("BZh")) return "bzip2 compressed data, block size = 900k";
  if (b[0] === 0xfd && s.slice(1, 5) === "7zXZ") return "XZ compressed data, checksum CRC64";
  if (s.startsWith("PK\x03\x04"))
    return "Zip archive data, at least v2.0 to extract, compression method=deflate";
  if (s.slice(257, 262) === "ustar") return "POSIX tar archive (GNU)";
  if (b[0] === 0x89 && s.slice(1, 4) === "PNG") return "PNG image data";
  if (b[0] === 0xff && b[1] === 0xd8) return "JPEG image data";
  if (s.startsWith("%PDF-")) return `PDF document, version ${s.slice(5, 8)}`;
  if (s.startsWith("-----BEGIN OPENSSH PRIVATE KEY")) return "OpenSSH private key";
  if (s.startsWith("-----BEGIN CERTIFICATE")) return "PEM certificate";
  if (/^ssh-(ed25519|rsa) /.test(s))
    return `OpenSSH ${s.startsWith("ssh-rsa") ? "RSA" : "ED25519"} public key`;
  // Byte solto de 0xA0 em diante, sem controle no meio, é texto de uma codificação antiga.
  const odd = (x: string) => {
    const n = x.charCodeAt(0);
    return n < 7 || (n > 13 && n < 27) || n === 127 || (n >= 0xdc80 && n < 0xdca0 && n !== 0xdc85);
  };
  const old = /[\udc80-\udcff]/.test(s);
  const latin = old && ![...s].some(odd);
  // De 0x80 a 0x9F (menos o NEL) são as aspas e travessões do Windows, que o `file` não nomeia.
  const windows = old && !latin && ![...s].some((x) => odd(x) && x < "\udc80");
  if (/[\0\udc80-\udcff]/.test(s) && !latin && !windows) return "data";
  const enc = windows
    ? "Non-ISO extended-ASCII text"
    : latin
      ? "ISO-8859 text"
      : /[^\0-\x7f]/.test(s)
        ? "Unicode text, UTF-8 text"
        : "ASCII text";
  const crlf = /\r\n/.test(s)
    ? ", with CRLF line terminators"
    : s.includes("\n")
      ? ""
      : ", with no line terminators";
  const she = /^#!\s*(\S+)(?:\s+(\S+))?/.exec(s);
  if (she) {
    const prog = basename(she[1] === "/usr/bin/env" ? (she[2] ?? "") : (she[1] ?? ""));
    const what =
      {
        bash: "Bourne-Again shell script",
        sh: "POSIX shell script",
        python3: "Python script",
        python: "Python script",
        perl: "Perl script",
      }[prog] ?? `a ${she[1]}${she[2] ? ` ${she[2]}` : ""} script`;
    return `${what}, ${enc} executable${crlf}`;
  }
  try {
    if (/^\s*[[{]/.test(s) && typeof JSON.parse(s) === "object") return "JSON text data";
  } catch {
    // Não é JSON: segue como texto.
  }
  if (/^\s*<!doctype html|^\s*<html/i.test(s)) return `HTML document, ${enc}${crlf}`;
  if (s.startsWith("<?xml")) return `XML 1.0 document, ${enc}${crlf}`;
  const long = s.split("\n").some((l) => l.length > 300)
    ? `, with very long lines (${Math.max(...s.split("\n").map((l) => l.length))})`
    : "";
  return `${enc}${long}${crlf}`;
}
function gzipSize(s: string): number {
  const b = toBytes(s);
  const n = b.length;
  return (
    ((b[n - 4] ?? 0) |
      ((b[n - 3] ?? 0) << 8) |
      ((b[n - 2] ?? 0) << 16) |
      ((b[n - 1] ?? 0) << 24)) >>>
    0
  );
}
const file: CommandFn = (c: Cmd) => {
  const o = c.opts(
    "biLhksz",
    { brief: "b", mime: "i", "mime-type": "type", dereference: "L" },
    "-fFmnprCcdeEZ0 --files-from --magic-file",
  );
  if (o.rest.length === 0) {
    c.err(
      "Usage: file [-bcCdEhikLlNnprsSvzZ0] [--apple] [--extension] [--mime-encoding]\n            [--mime-type] [-e <testname>] [-F <separator>]  [-f <namefile>]\n            [-m <magicfiles>] [-P <parameter=value>] [--exclude-quiet]\n            <file> ...\n",
    );
    return 1;
  }
  const w = Math.max(...o.rest.map((p) => p.length));
  for (const path of o.rest) {
    let text: string;
    const n = c.fs.look(path, o.has("L"));
    if (!n) text = `cannot open \`${path}' (No such file or directory)`;
    else if (n.kind === "d") text = `${n.mode & 0o1000 ? "sticky, " : ""}directory`;
    else if (n.kind === "l")
      text = `${c.fs.look(path) ? "" : "broken "}symbolic link to ${c.fs.target(n)}`;
    else if (n.kind === "c") text = `character special (${n.rdev?.join("/")})`;
    else if (n.kind === "b") text = `block special (${n.rdev?.join("/")})`;
    else if (n.kind === "p") text = "fifo (named pipe)";
    else if (n.kind === "s") text = "socket";
    else {
      try {
        text = `${n.mode & 0o4000 ? "setuid, " : ""}${n.mode & 0o2000 ? "setgid, " : ""}${n.mode & 0o1000 ? "sticky, " : ""}${n.size !== undefined && n.data === "" ? "data" : describeContent(c.fs.read(path))}`;
      } catch (e) {
        text = `cannot open \`${path}' (${c.why(e)})`
          .replace(/^cannot open/, "regular file, no read permission")
          .replace(/, no read permission `.*$/, ", no read permission");
      }
    }
    if (o.has("i") || o.has("type")) {
      const mime =
        n?.kind === "d"
          ? "inode/directory"
          : n?.kind === "l"
            ? "inode/symlink"
            : /ELF/.test(text)
              ? "application/x-pie-executable"
              : /gzip/.test(text)
                ? "application/gzip"
                : /tar archive/.test(text)
                  ? "application/x-tar"
                  : /Zip/.test(text)
                    ? "application/zip"
                    : /JSON/.test(text)
                      ? "application/json"
                      : /HTML/.test(text)
                        ? "text/html"
                        : /shell script/.test(text)
                          ? "text/x-shellscript"
                          : /empty/.test(text)
                            ? "inode/x-empty"
                            : /text/.test(text)
                              ? "text/plain"
                              : "application/octet-stream";
      text = o.has("type")
        ? mime
        : `${mime}; charset=${/UTF-8/.test(text) ? "utf-8" : /ISO-8859/.test(text) ? "iso-8859-1" : /Non-ISO/.test(text) ? "unknown-8bit" : /text|JSON|script|HTML/.test(text) ? "us-ascii" : "binary"}`;
    }
    c.say(o.has("b") ? text : `${pad(`${path}:`, w + 1)} ${text}`);
  }
};

const tree: CommandFn = (c: Cmd) => {
  const o = c.opts(
    "aL:dfhispugDFCnI:P:tr",
    { noreport: "noreport", dirsfirst: "dirsfirst", du: "du", prune: "prune" },
    "-lxqNQoAScXJHT --gitignore --fromfile --inodes --device --filelimit",
  );
  const max = Number(o.get("L") ?? Number.POSITIVE_INFINITY);
  if (o.has("L") && !(max >= 1)) c.fail("Invalid level, must be greater than 0.");
  const color = (c.tty() && !o.has("n")) || o.has("C");
  let dirs = 0;
  let files = 0;
  const info = (n: Inode): string => {
    const bits: string[] = [];
    if (o.has("p")) bits.push(modeString(n));
    if (o.has("u")) bits.push(pad(c.k.accounts.userName(n.uid), 8));
    if (o.has("g")) bits.push(pad(c.k.accounts.groupName(n.gid), 8));
    if (o.has("h")) bits.push(lpad(human(c.k.fs.size(n)), 4));
    else if (o.has("s")) bits.push(lpad(String(c.k.fs.size(n)), 11));
    if (o.has("D")) bits.push(lsDate(c, n.mtime));
    return bits.length > 0 ? `[${bits.join(" ")}]  ` : "";
  };
  const line = (path: string, n: Inode, name: string) => {
    const mark = o.has("F")
      ? n.kind === "d"
        ? "/"
        : n.kind === "l"
          ? "@"
          : n.mode & 0o111
            ? "*"
            : ""
      : "";
    return `${info(n)}${paint(name, color ? colorOf(c, path, n) : "")}${mark}${n.kind === "l" ? ` -> ${c.fs.target(n)}` : ""}`;
  };
  const walk = (path: string, prefix: string, level: number) => {
    let names: string[];
    try {
      names = c.fs.readdir(path);
    } catch {
      return;
    }
    let kids = names
      .filter((x) => o.has("a") || !x.startsWith("."))
      .filter((x) => !(o.get("I") ?? "").split("|").some((g) => g !== "" && globMatch(g, x)))
      .map((name) => ({
        name,
        path: join(path, name),
        node: c.fs.look(join(path, name), false) as Inode,
      }))
      .filter((k) => k.node && (!o.has("d") || k.node.kind === "d"))
      .filter(
        (k) =>
          !o.has("P") ||
          k.node.kind === "d" ||
          (o.get("P") ?? "").split("|").some((g) => globMatch(g, k.name)),
      );
    if (o.has("t")) kids.sort((a, b) => a.node.mtime - b.node.mtime);
    if (o.has("r")) kids.reverse();
    if (o.has("dirsfirst"))
      kids = [
        ...kids.filter((k) => k.node.kind === "d"),
        ...kids.filter((k) => k.node.kind !== "d"),
      ];
    for (const [i, k] of kids.entries()) {
      const end = i === kids.length - 1;
      const branch = o.has("i") ? "" : `${prefix}${end ? "└── " : "├── "}`;
      c.say(branch + line(k.path, k.node, o.has("f") ? k.path : k.name));
      if (k.node.kind === "d") {
        dirs++;
        if (level < max) walk(k.path, `${prefix}${end ? "    " : "│   "}`, level + 1);
      } else files++;
    }
  };
  for (const root of o.rest.length > 0 ? o.rest : ["."]) {
    const n = c.fs.look(root);
    if (n?.kind !== "d") {
      c.say(`${root}  [error opening dir]`);
      continue;
    }
    c.say(line(root, n, root));
    walk(root, "", 1);
  }
  if (!o.has("noreport"))
    c.say(
      `\n${dirs} director${dirs === 1 ? "y" : "ies"}${o.has("d") ? "" : `, ${files} file${files === 1 ? "" : "s"}`}`,
    );
};

const mktemp: CommandFn = (c: Cmd) => {
  const o = c.opts("dup:tq", {
    directory: "d",
    "dry-run": "u",
    "tmpdir::": "p",
    quiet: "q",
    "suffix:": "suffix",
  });
  const template = o.rest[0] ?? "tmp.XXXXXXXXXX";
  if (!/X{3,}/.test(template)) c.fail(`too few X's in template ${cq(template)}`);
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const name =
    template.replace(/X{3,}(?=[^X]*$)/, (x) =>
      [...x].map(() => chars[Math.floor(c.k.sys.rand() * chars.length)]).join(""),
    ) + (o.get("suffix") ?? "");
  const path =
    o.rest[0] === undefined || o.has("p") || o.has("t")
      ? join(o.get("p") ?? c.env("TMPDIR") ?? "/tmp", name)
      : name;
  if (!o.has("u")) {
    try {
      if (o.has("d")) c.fs.mkdir(path).mode = 0o700;
      else c.fs.write(path, "").mode = 0o600;
    } catch (e) {
      c.fail(
        `failed to create ${o.has("d") ? "directory" : "file"} via template ${cq(join(dirname(path), template))}: ${c.why(e)}`,
      );
    }
  }
  c.say(path);
};

const dd: CommandFn = function* (c: Cmd): Co {
  const a = new Map<string, string>();
  for (const x of c.args) {
    const m = /^(\w+)=(.*)$/.exec(x);
    if (!m?.[1]) c.usage(`unrecognized operand ${cq(x)}`);
    if (
      ![
        "if",
        "of",
        "bs",
        "ibs",
        "obs",
        "count",
        "skip",
        "seek",
        "conv",
        "status",
        "iflag",
        "oflag",
        "cbs",
      ].includes(m[1])
    )
      c.usage(`unrecognized operand ${cq(x)}`);
    a.set(m[1], m[2] ?? "");
  }
  const size = (k: string, or: number) => {
    const v = a.get(k);
    if (v === undefined) return or;
    const n = v
      .split("x")
      .reduce((t, s) => t * parseSize(s.replace(/c$/, "").replace(/w$/, "")), 1);
    if (Number.isNaN(n)) c.fail(`invalid number: ${cq(v)}`);
    return n;
  };
  const bs = size("bs", size("ibs", 512));
  const count = a.has("count") ? size("count", 0) : undefined;
  const skip = size("skip", 0) * bs;
  const seek = size("seek", 0) * bs;
  const input = a.get("if");
  let data = "";
  let bytes = 0;
  const src = input === undefined ? undefined : c.fs.look(input);
  const block = src?.kind === "b" ? c.k.sys.block(input ?? "") : undefined;
  let node: Inode | undefined;
  if (input !== undefined && !src) c.fail(`failed to open ${q(input)}: No such file or directory`);
  if (src?.kind === "c" && src.data === "zero") {
    if (count === undefined)
      c.fail("[simulador] sem `count`, esta cópia encheria o disco. Diga quantos blocos copiar.");
    bytes = bs * count;
  } else if (src?.kind === "c" && src.data !== "null") {
    bytes = bs * (count ?? 1);
    data = c.k.random(Math.min(bytes, 1 << 20));
  } else if (block) {
    bytes = Math.min(block.size - skip, count === undefined ? block.size : bs * count);
    data = skip === 0 ? "\0".repeat(446) : "";
  } else {
    try {
      data = src ? c.fs.read(input ?? "") : yield* c.stdin();
    } catch (e) {
      c.fail(`failed to open ${q(input ?? "")}: ${c.why(e)}`);
    }
    if (src?.size !== undefined && src.data === "") {
      bytes = Math.max(0, Math.min(src.size - skip, count === undefined ? src.size : bs * count));
      data = "";
      node = src;
    } else {
      data = byteSlice(data, skip, count === undefined ? undefined : skip + bs * count);
      bytes = byteLen(data);
    }
  }
  const conv = (a.get("conv") ?? "").split(",");
  if (conv.includes("ucase")) data = data.toUpperCase();
  if (conv.includes("lcase")) data = data.toLowerCase();
  const of = a.get("of");
  const target = of === undefined ? undefined : c.fs.look(of);
  if (of === undefined) c.out(data || "\0".repeat(Math.min(bytes, 65536)));
  else if (target?.kind === "b") {
    if (!c.root) c.fail(`failed to open ${q(of)}: Permission denied`);
    const b = c.k.sys.block(of);
    // Gravar por cima do começo do disco apaga a assinatura do que havia ali.
    if (b && seek === 0)
      Object.assign(b, {
        fs: undefined,
        uuid: undefined,
        label: undefined,
        root: undefined,
        table: undefined,
      });
  } else if (target?.kind !== "c") {
    try {
      const n = c.fs.open(of, { truncate: !conv.includes("notrunc") && seek === 0 });
      const sparse = data === "" && bytes > 0;
      void node;
      if (sparse) {
        n.size = seek + bytes;
        n.data = "";
        c.fs.stamp(n);
      } else if (seek > 0 || conv.includes("notrunc")) {
        const old = c.fs.content(n);
        const pre = byteSlice(old, 0, seek);
        c.fs.store(
          n,
          pre + "\0".repeat(Math.max(0, seek - byteLen(pre))) + data + byteSlice(old, seek + bytes),
        );
      } else c.fs.store(n, data);
    } catch (e) {
      c.fail(`failed to open ${q(of)}: ${c.why(e)}`);
    }
  }
  const status = a.get("status");
  if (status !== "none") {
    const full = Math.floor(bytes / bs);
    const part = bytes % bs ? 1 : 0;
    c.err(`${full}+${part} records in\n${full}+${part} records out\n`);
    if (status !== "noxfer") {
      const s = Math.max(0.0001, bytes / 1.9e9);
      const dec =
        bytes < 1000
          ? ""
          : ` (${siSize(bytes, 1000)}${bytes >= 1024 ? `, ${siSize(bytes, 1024)}` : ""})`;
      c.err(
        `${bytes} byte${bytes === 1 ? "" : "s"}${dec} copied, ${s < 0.001 ? s.toExponential(5).replace(/e-0?/, "e-0") : Number(s.toPrecision(6))} s, ${siSize(Math.round(bytes / s), 1000)}/s\n`,
      );
    }
  }
  return 0;
};
function siSize(n: number, base: number): string {
  const units = base === 1000 ? ["B", "kB", "MB", "GB", "TB"] : ["B", "KiB", "MiB", "GiB", "TiB"];
  let u = 0;
  let v = n;
  while (v >= base && u < 4) {
    v /= base;
    u++;
  }
  return `${v < 10 && u > 0 ? v.toFixed(1) : Math.round(v)} ${units[u]}`;
}

const truncate: CommandFn = (c: Cmd) => {
  const o = c.opts("s:cr:o", { "size:": "s", "no-create": "c", "reference:": "r" });
  const spec = o.get("s");
  if (spec === undefined && !o.has("r"))
    c.usage("you must specify either '--size' or '--reference'");
  if (o.rest.length === 0) c.usage("missing file operand");
  for (const path of o.rest) {
    if (o.has("c") && !c.fs.exists(path)) continue;
    let n: Inode;
    try {
      n = c.fs.open(path);
    } catch (e) {
      c.fail(`cannot open ${q(path)} for writing: ${c.why(e)}`);
    }
    const cur = c.k.fs.size(n);
    const m = /^([-+<>/%]?)(.*)$/.exec(
      spec ?? String(c.k.fs.size(c.fs.stat(o.get("r") ?? ""))),
    ) as RegExpExecArray;
    const v = parseSize(m[2] ?? "");
    if (Number.isNaN(v)) c.fail(`Invalid number: ${cq(spec ?? "")}`);
    const size = m[1] === "+" ? cur + v : m[1] === "-" ? Math.max(0, cur - v) : v;
    if (size <= cur && n.size === undefined) c.fs.store(n, byteSlice(n.data, 0, size));
    else if (cur === 0 || n.size !== undefined) {
      n.data = "";
      n.size = size;
      c.fs.stamp(n);
    } else c.fs.store(n, n.data + "\0".repeat(Math.min(size - cur, 1 << 24)));
  }
};
const fallocate: CommandFn = (c: Cmd) => {
  const o = c.opts("l:o:nv", { "length:": "l", "offset:": "o", verbose: "v" }, "-cdipxz");
  const n = parseSize(o.get("l") ?? "");
  const path = o.rest[0];
  if (Number.isNaN(n) || n <= 0)
    c.fail(o.has("l") ? `invalid length value specified` : "no length argument specified");
  if (path === undefined) c.fail("no filename specified");
  try {
    const f = c.fs.open(path);
    f.data = "";
    f.size = n;
    c.fs.stamp(f);
  } catch (e) {
    c.fail(`cannot open ${path}: ${c.why(e)}`);
  }
};

const install: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("dm:o:g:Dvt:Tpsbc", {
    directory: "d",
    "mode:": "m",
    "owner:": "o",
    "group:": "g",
    verbose: "v",
    "target-directory:": "t",
    "preserve-timestamps": "p",
  });
  const spec = o.get("m") ?? "755";
  if (applyMode(spec, 0, true, 0) === undefined) c.fail(`invalid mode ${q(spec)}`);
  const finish = (path: string) => {
    const n = c.fs.stat(path);
    const mode = applyMode(spec, n.kind === "d" ? n.mode & 0o7777 : 0, n.kind === "d", 0) ?? n.mode;
    const [u, g] = [o.get("o"), o.get("g")];
    const uid =
      u === undefined ? undefined : c.k.accounts.user(/^\d+$/.test(u) ? Number(u) : u)?.uid;
    const gid =
      g === undefined ? undefined : c.k.accounts.group(/^\d+$/.test(g) ? Number(g) : g)?.gid;
    if (u !== undefined && uid === undefined) c.fail(`invalid user ${q(u)}`);
    if (g !== undefined && gid === undefined) c.fail(`invalid group ${q(g)}`);
    try {
      if (uid !== undefined || gid !== undefined) c.fs.chown(path, uid, gid);
    } catch (e) {
      c.fail(`cannot change ownership of ${q(path)}: ${c.why(e)}`);
    }
    try {
      c.fs.chmod(path, mode);
    } catch (e) {
      c.fail(`cannot change permissions of ${q(path)}: ${c.why(e)}`);
    }
  };
  // As pastas do caminho nascem em 755, qualquer que seja o umask.
  const folders = (path: string) => {
    const mask = c.p.umask;
    c.p.umask = 0o022;
    c.sync(["mkdir", "-p", path]);
    c.p.umask = mask;
  };
  if (o.has("d")) {
    for (const path of o.rest) {
      if (!c.fs.isDir(path)) folders(path);
      if (!c.fs.isDir(path)) return 1;
      if (o.has("v")) c.say(`${c.name}: creating directory ${q(path)}`);
      finish(path);
    }
    return 0;
  }
  if (o.has("D")) folders(o.get("t") ?? dirname(o.rest[o.rest.length - 1] ?? ""));
  let ok = true;
  for (const t of targets(c, o.rest, o.get("t"), o.has("T"))) {
    if (
      yield* copyOne(c, t.from, t.to, {
        recursive: false,
        preserve: false,
        force: true,
        ask: false,
        noClobber: false,
        update: false,
        verbose: o.has("v"),
        noFollow: false,
        replace: true,
      })
    )
      finish(t.to);
    else ok = false;
  }
  return ok ? 0 : 1;
};

const shred: CommandFn = (c: Cmd) => {
  const o = c.opts("uzn:vfx", {
    remove: "u",
    zero: "z",
    "iterations:": "n",
    verbose: "v",
    force: "f",
  });
  if (o.rest.length === 0) c.usage("missing file operand");
  for (const path of o.rest) {
    try {
      const n = c.fs.open(path, { create: false });
      const size = c.k.fs.size(n);
      if (o.has("v"))
        for (let i = 1; i <= Number(o.get("n") ?? 3); i++)
          c.err(`shred: ${path}: pass ${i}/${o.get("n") ?? 3} (random)...\n`);
      c.fs.store(n, c.k.random(Math.min(size, 65536)));
      if (o.has("u")) c.fs.unlink(path);
    } catch (e) {
      c.fail(`${path}: failed to open for writing: ${c.why(e)}`);
    }
  }
};

const split: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "l:b:n:da:",
    {
      "lines:": "l",
      "bytes:": "b",
      "number:": "n",
      "numeric-suffixes": "d",
      "suffix-length:": "a",
      "additional-suffix:": "suffix",
      verbose: "v",
    },
    "-Cetux --elide-empty-files --filter --separator --unbuffered --hex-suffixes --line-bytes",
  );
  const text = yield* c.input(o.rest[0] ?? "-");
  const prefix = o.rest[1] ?? "x";
  const parts: string[] = [];
  const b = o.get("b");
  const n = o.get("n");
  const lines = text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  if (n !== undefined) {
    const m = /^(?:([lr])\/)?(\d+)$/.exec(n);
    if (/^([lr]\/)?\d+\/\d+$/.test(n))
      c.unsupported(`\`split -n ${n}\``, "Mostra um pedaço só.", "Aqui, use `-n N` ou `-n l/N`.");
    const count = Number(m?.[2]);
    if (!m || count === 0) c.fail(`invalid number of chunks: ${cq(n)}`);
    const total = byteLen(text);
    // O resto da divisão vai um byte por vez para os primeiros pedaços.
    const end = (i: number) => Math.floor(total / count) * i + Math.min(i, total % count);
    for (let i = 0; i < count; i++) parts.push("");
    if (m[1] === undefined) {
      const bytes = toBytes(text);
      for (let i = 0; i < count; i++) parts[i] = fromBytes(bytes.slice(end(i), end(i + 1)));
    } else {
      let at = 0;
      let done = 0;
      for (const [i, l] of lines.entries()) {
        parts[m[1] === "r" ? i % count : at] += l;
        done += byteLen(l);
        while (at < count - 1 && done >= end(at + 1)) at++;
      }
    }
  } else if (b !== undefined) {
    const size = parseSize(b);
    if (!(size > 0)) c.fail(`invalid number of bytes: ${cq(b)}`);
    const bytes = toBytes(text);
    for (let i = 0; i < bytes.length; i += size) parts.push(fromBytes(bytes.slice(i, i + size)));
  } else {
    const per = Number(o.get("l") ?? 1000);
    if (!(per > 0)) c.fail(`invalid number of lines: ${cq(o.get("l") ?? "")}`);
    for (let i = 0; i < lines.length; i += per) parts.push(lines.slice(i, i + per).join(""));
  }
  const len = Number(o.get("a") ?? 2);
  for (const [i, p] of parts.entries()) {
    let s = "";
    for (let k = 0, x = i; k < len; k++) {
      s = (o.has("d") ? String(x % 10) : String.fromCharCode(97 + (x % 26))) + s;
      x = Math.floor(x / (o.has("d") ? 10 : 26));
    }
    c.fs.write(`${prefix}${s}${o.get("suffix") ?? ""}`, p);
  }
  return 0;
};

const namei: CommandFn = (c: Cmd) => {
  const o = c.opts("lmnovx", {
    long: "l",
    modes: "m",
    nosymlinks: "n",
    owners: "o",
    vertical: "v",
    mountpoints: "x",
  });
  const modes = o.has("l") || o.has("m");
  const owners = o.has("l") || o.has("o");
  const flat = o.has("l") || o.has("v");
  let code = 0;
  let uw = 0;
  let gw = 0;
  for (const path of o.rest) {
    const rows: { name: string; level: number; node?: Inode; at?: string; error?: string }[] = [];
    /** Cada trecho do caminho; o destino de um link aparece recuado, logo abaixo dele. */
    const walk = (at: string, parts: string[], level: number): string | undefined => {
      let here = at;
      for (const name of parts) {
        const full = name === "/" ? "/" : here === "" ? name : join(here, name);
        let node: Inode;
        try {
          node = c.fs.stat(full, false);
        } catch (e) {
          if (!(e instanceof FsError)) throw e;
          rows.push({ name, level, error: e.message });
          return undefined;
        }
        rows.push({ name, level, node, at: full });
        if (node.kind === "l" && !o.has("n")) {
          if (level >= 40) return undefined;
          const to = c.fs.target(node);
          const next = walk(to.startsWith("/") ? "" : here, pieces(to), level + 1);
          if (next === undefined) return undefined;
          here = next;
        } else here = full;
      }
      return here;
    };
    const pieces = (p: string) => [
      ...(p.startsWith("/") ? ["/"] : []),
      ...p.split("/").filter(Boolean),
    ];
    walk("", pieces(path), 0);
    for (const { node } of rows)
      if (node) {
        uw = Math.max(uw, c.k.accounts.userName(node.uid).length);
        gw = Math.max(gw, c.k.accounts.groupName(node.gid).length);
      }
    c.say(`f: ${path}`);
    for (const { name, level, node, at, error } of rows) {
      if (!node) {
        const pad = 3 + (modes ? 9 : 0) + (owners ? uw + gw + 2 : 0) + (flat ? 0 : 1) + level * 2;
        c.say(`${" ".repeat(pad)}${name} - ${error}`);
        code = 1;
        break;
      }
      const real = o.has("x") && at ? c.fs.find(at, false).path : undefined;
      const mark = real !== undefined && c.k.fs.mountOf(real).target === real;
      const kind = mark ? "D" : node.kind === "f" ? "-" : node.kind;
      const own = owners
        ? ` ${c.k.accounts.userName(node.uid).padEnd(uw)} ${c.k.accounts.groupName(node.gid).padEnd(gw)}`
        : "";
      const to = node.kind === "l" ? ` -> ${c.fs.target(node)}` : "";
      const pad = flat ? "" : " ".repeat(level * 2 + 1);
      const deep = flat && level > 0 ? "  ".repeat(level) : "";
      c.say(`${pad}${modes ? kind + modeString(node).slice(1) : kind}${own} ${deep}${name}${to}`);
    }
  }
  return code;
};

export const FILES: Record<string, CommandFn> = {
  ls,
  dir: ls,
  vdir: ls,
  cp,
  mv,
  rm,
  mkdir,
  rmdir,
  touch,
  ln,
  stat,
  readlink,
  realpath,
  du,
  file,
  tree,
  mktemp,
  dd,
  truncate,
  fallocate,
  install,
  shred,
  split,
  namei,
  link(c: Cmd) {
    if (c.args.length !== 2)
      c.usage(c.args.length < 2 ? "missing operand" : `extra operand ${cq(c.args[2] ?? "")}`);
    c.fs.link(c.args[0] as string, c.args[1] as string);
  },
  unlink(c: Cmd) {
    if (c.args.length !== 1)
      c.usage(c.args.length === 0 ? "missing operand" : `extra operand ${cq(c.args[1] ?? "")}`);
    try {
      c.fs.unlink(c.args[0] as string);
    } catch (e) {
      c.fail(`cannot unlink ${q(c.args[0] as string)}: ${c.why(e)}`);
    }
  },
  basename(c: Cmd) {
    const o = c.opts("as:z", { multiple: "a", "suffix:": "s", zero: "z" }, "", { stop: true });
    if (o.rest.length === 0) c.usage("missing operand");
    const many = o.has("a") || o.has("s");
    if (!many && o.rest.length > 2) c.usage(`extra operand ${cq(o.rest[2] ?? "")}`);
    const suf = o.get("s") ?? (many ? "" : (o.rest[1] ?? ""));
    for (const p of many ? o.rest : o.rest.slice(0, 1)) {
      const b = basename(p);
      c.out(
        (suf !== "" && b !== suf && b.endsWith(suf) ? b.slice(0, -suf.length) : b) +
          (o.has("z") ? "\0" : "\n"),
      );
    }
  },
  dirname(c: Cmd) {
    const o = c.opts("z", { zero: "z" });
    if (o.rest.length === 0) c.usage("missing operand");
    for (const p of o.rest) c.out(dirname(p) + (o.has("z") ? "\0" : "\n"));
  },
  mkfifo(c: Cmd) {
    const o = c.opts("m:", { "mode:": "m" });
    if (o.rest.length === 0) c.usage("missing operand");
    for (const p of o.rest) {
      try {
        c.fs.node(p, "p", applyMode(o.get("m") ?? "666", 0, false, 0) ?? 0o666);
      } catch (e) {
        c.fail(`cannot create fifo ${q(p)}: ${c.why(e)}`);
      }
    }
  },
  mknod(c: Cmd) {
    const o = c.opts("m:", { "mode:": "m" });
    const [path, type, major, minor] = o.rest;
    if (!path || !type) c.usage("missing operand");
    if (type === "p") {
      c.fs.node(path, "p", 0o666);
      return;
    }
    if (!c.root) c.fail(`${path}: Operation not permitted`);
    c.fs.node(path, type === "b" ? "b" : "c", 0o666, [Number(major), Number(minor)]);
  },
  sync() {},
};
