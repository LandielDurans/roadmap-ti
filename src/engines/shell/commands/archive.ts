// Pacotes e compressão: tar, gzip, bzip2, xz, zip. O gzip e o tar são de verdade, byte a byte.
import { byteLen, crc32, deflate, fromBytes, inflate, toBytes } from "../bytes";
import { type Cmd, type CommandFn, lpad, pad, plural, q } from "../cmd";
import { basename, dirname, FsError, type Inode, join } from "../fs";
import { globMatch } from "../glob";
import { type Co, Quit } from "../kernel";
import { strftime } from "../time";
import { zoneOf } from "./files";
import { modeString } from "./modes";

type Kind = "gzip" | "bzip2" | "xz";
const u32 = (n: number) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
const u16 = (n: number) => [n & 255, (n >>> 8) & 255];
const r32 = (b: Uint8Array, i: number) =>
  ((b[i] ?? 0) | ((b[i + 1] ?? 0) << 8) | ((b[i + 2] ?? 0) << 16) | ((b[i + 3] ?? 0) << 24)) >>> 0;
const r16 = (b: Uint8Array, i: number) => (b[i] ?? 0) | ((b[i + 1] ?? 0) << 8);
const cat = (...parts: (Uint8Array | number[])[]): Uint8Array => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};
const MAGIC = { bzip2: [0x42, 0x5a, 0x68, 0x39], xz: [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0] };

export function compress(kind: Kind, s: string, mtime = 0, name = ""): string {
  const raw = toBytes(s);
  const body = cat(deflate(raw), u32(crc32(raw)), u32(raw.length));
  if (kind === "gzip")
    return fromBytes(
      cat(
        [0x1f, 0x8b, 8, name ? 8 : 0, ...u32(Math.floor(mtime / 1000)), 0, 3],
        name ? [...toBytes(name), 0] : [],
        body,
      ),
    );
  // bzip2 e xz: assinatura de verdade por fora, o mesmo algoritmo por dentro.
  return fromBytes(cat(MAGIC[kind], body));
}
export function kindOf(s: string): Kind | undefined {
  const b = toBytes(s.slice(0, 8));
  if (b[0] === 0x1f && b[1] === 0x8b) return "gzip";
  if (MAGIC.bzip2.every((x, i) => b[i] === x)) return "bzip2";
  if (MAGIC.xz.every((x, i) => b[i] === x)) return "xz";
  return undefined;
}
/** Lança Error com a mensagem do programa se não for o formato. */
export function expand(kind: Kind, s: string): string {
  if (kindOf(s) !== kind) throw new Error("not in gzip format");
  const b = toBytes(s);
  let out = "";
  let at = 0;
  while (at < b.length) {
    if (kind === "gzip") {
      if (b[at] !== 0x1f || b[at + 1] !== 0x8b) break;
      const flags = b[at + 3] ?? 0;
      at += 10;
      if (flags & 4) at += 2 + r16(b, at);
      if (flags & 8) while (b[at++] !== 0 && at < b.length);
      if (flags & 16) while (b[at++] !== 0 && at < b.length);
      if (flags & 2) at += 2;
    } else at += MAGIC[kind].length;
    let r: { data: Uint8Array; end: number };
    try {
      r = inflate(b, at);
    } catch {
      throw new Error("invalid compressed data--format violated");
    }
    if (r.end + 8 > b.length) throw new Error("unexpected end of file");
    if (crc32(r.data) !== r32(b, r.end)) throw new Error("invalid compressed data--crc error");
    out += fromBytes(r.data);
    at = r.end + 8;
  }
  return out;
}

const SUFFIX: Record<Kind, string> = { gzip: ".gz", bzip2: ".bz2", xz: ".xz" };
const packer: CommandFn = function* (c: Cmd): Co {
  const kind: Kind = /^(bz|bunzip)/.test(c.name) ? "bzip2" : /xz/.test(c.name) ? "xz" : "gzip";
  const o = c.opts(
    "dkcvlfrtqnN123456789S:T:ez",
    {
      decompress: "d",
      uncompress: "d",
      keep: "k",
      stdout: "c",
      "to-stdout": "c",
      verbose: "v",
      list: "l",
      force: "f",
      recursive: "r",
      test: "t",
      quiet: "q",
      "no-name": "n",
      name: "N",
      fast: "1",
      best: "9",
      "threads:": "T",
      extreme: "e",
      compress: "z",
    },
    "-aLhs --rsyncable --synchronous",
  );
  const open = o.has("d") || /^(gunzip|bunzip2|unxz|zcat|bzcat|xzcat)$/.test(c.name);
  const out = o.has("c") || /cat$/.test(c.name);
  const tool = /cat$|^gunzip$/.test(c.name) ? kind : c.name;
  const say = (s: string) => c.err(`${tool}: ${s}\n`);
  const suf = SUFFIX[kind];
  let code = 0;
  let first = true;
  const files = [...o.rest];
  if (o.has("r"))
    for (let i = 0; i < files.length; i++) {
      const p = files[i] as string;
      if (c.fs.isDir(p)) files.splice(i--, 1, ...c.fs.readdir(p).map((n) => join(p, n)));
    }
  for (let path of files.length > 0 ? files : ["-"]) {
    if (path === "-") {
      if (!open && c.tty(1)) {
        say(
          "compressed data not written to a terminal. Use -f to force compression.\nFor help, type: gzip -h",
        );
        return 1;
      }
      const s = yield* c.stdin();
      try {
        c.out(open ? expand(kind, s) : compress(kind, s));
      } catch (e) {
        c.err(`\n${tool}: stdin: ${(e as Error).message}\n`);
        code = 1;
      }
      continue;
    }
    if (open && !c.fs.exists(path) && c.fs.exists(path + suf)) path += suf;
    let n: Inode;
    try {
      n = c.fs.stat(path);
      if (n.kind === "d") {
        say(`${path} is a directory -- ignored`);
        code = 2;
        continue;
      }
      const text = c.fs.read(path);
      if (o.has("l")) {
        const plain = byteLen(expand(kind, text));
        const packed = byteLen(text);
        if (first) c.say("         compressed        uncompressed  ratio uncompressed_name");
        first = false;
        c.say(
          `${lpad(String(packed), 19)} ${lpad(String(plain), 19)} ${lpad(ratio(packed, plain), 5)} ${path.replace(/\.gz$/, "")}`,
        );
        continue;
      }
      if (o.has("t")) {
        expand(kind, text);
        if (o.has("v")) c.err(`${path}:\t OK\n`);
        continue;
      }
      if (!open && path.endsWith(suf) && !out) {
        say(`${path} already has ${suf} suffix -- unchanged`);
        code = 2;
        continue;
      }
      if (open && !path.endsWith(suf) && !/\.tgz$/.test(path) && !out) {
        say(`${path}: unknown suffix -- ignored`);
        code = 2;
        continue;
      }
      const res = open
        ? expand(kind, text)
        : compress(kind, text, n.mtime, o.has("n") ? "" : basename(path));
      if (out) {
        c.out(res);
        continue;
      }
      const to = open
        ? path.replace(/\.tgz$/, ".tar").replace(new RegExp(`\\${suf}$`), "")
        : path + suf;
      if (c.fs.exists(to) && !o.has("f")) {
        const a = c.tty(0)
          ? yield* c.ask(`${tool}: ${to} already exists; do you wish to overwrite (y or n)? `)
          : null;
        if (a === null || !/^[yYsS]/.test(a)) {
          c.err(
            c.tty(0) ? "\tnot overwritten\n" : `${tool}: ${to} already exists;\tnot overwritten\n`,
          );
          code = 2;
          continue;
        }
      }
      // Apaga o antigo e cria outro, como o gzip e o unzip: não escreve por cima.
      if (c.fs.look(to, false)) c.fs.unlink(to);
      const m = c.fs.write(to, res, n.mode & 0o777);
      m.mode = n.mode & 0o777;
      m.mtime = n.mtime;
      if (o.has("v"))
        c.err(
          `${path}:\t ${open ? ratio(byteLen(text), byteLen(res)) : ratio(byteLen(res), byteLen(text))} -- ${o.has("k") ? "created" : "replaced with"} ${to}\n`,
        );
      if (!o.has("k")) c.fs.unlink(path);
    } catch (e) {
      if (e instanceof FsError) say(`${path}: ${e.message}`);
      else if (e instanceof Error && !(e instanceof Quit))
        c.err(`\n${tool}: ${path}: ${e.message}\n`);
      else throw e;
      code = 1;
    }
  }
  return code;
};
const ratio = (packed: number, plain: number) =>
  `${plain === 0 ? "0.0" : (((plain - packed) / plain) * 100).toFixed(1)}%`;

// ---------- tar ----------
interface Member {
  name: string;
  type: "0" | "1" | "2" | "3" | "4" | "5" | "6";
  mode: number;
  uid: number;
  gid: number;
  user: string;
  group: string;
  mtime: number;
  link: string;
  data: Uint8Array;
}
const oct = (n: number, len: number) => `${n.toString(8).padStart(len - 1, "0")}\0`;
function writeTar(list: Member[]): string {
  const chunks: Uint8Array[] = [];
  const one = (m: Member) => {
    const h = new Uint8Array(512);
    const put = (at: number, s: string | Uint8Array, max: number) =>
      h.set((typeof s === "string" ? toBytes(s) : s).slice(0, max), at);
    if (byteLen(m.name) > 100)
      one({
        ...m,
        name: "././@LongLink",
        type: "L" as "0",
        link: "",
        data: toBytes(`${m.name}\0`),
      });
    put(0, m.name, 100);
    put(100, oct(m.mode & 0o7777, 8), 8);
    put(108, oct(m.uid, 8), 8);
    put(116, oct(m.gid, 8), 8);
    put(124, oct(m.data.length, 12), 12);
    put(136, oct(Math.max(0, Math.floor(m.mtime / 1000)), 12), 12);
    put(148, "        ", 8);
    put(156, m.type, 1);
    put(157, m.link, 100);
    put(257, "ustar  \0", 8);
    put(265, m.user, 32);
    put(297, m.group, 32);
    put(
      148,
      `${h
        .reduce((a, b) => a + b, 0)
        .toString(8)
        .padStart(6, "0")}\0 `,
      8,
    );
    chunks.push(h, m.data);
    if (m.data.length % 512) chunks.push(new Uint8Array(512 - (m.data.length % 512)));
  };
  for (const m of list) one(m);
  const size = chunks.reduce((n, x) => n + x.length, 0) + 1024;
  chunks.push(new Uint8Array(1024 + ((10240 - (size % 10240)) % 10240)));
  return fromBytes(cat(...chunks));
}
function readTar(s: string): Member[] | null {
  const b = toBytes(s);
  const out: Member[] = [];
  let long = "";
  const text = (at: number, len: number) =>
    fromBytes(b.slice(at, at + len)).replace(/\0[\s\S]*$/, "");
  const num = (at: number, len: number) => Number.parseInt(text(at, len).trim() || "0", 8) || 0;
  for (let i = 0; i + 512 <= b.length && b[i] !== 0; ) {
    if (text(i + 257, 5) !== "ustar") return null;
    const size = num(i + 124, 12);
    const type = text(i + 156, 1) || "0";
    const data = b.slice(i + 512, i + 512 + size);
    if (type === "L") long = fromBytes(data).replace(/\0$/, "");
    else {
      out.push({
        name: long || text(i, 100),
        type: type as "0",
        mode: num(i + 100, 8),
        uid: num(i + 108, 8),
        gid: num(i + 116, 8),
        user: text(i + 265, 32),
        group: text(i + 297, 32),
        mtime: num(i + 136, 12) * 1000,
        link: text(i + 157, 100),
        data,
      });
      long = "";
    }
    i += 512 + Math.ceil(size / 512) * 512;
  }
  return out.length === 0 && s !== "" && b[0] !== 0 ? null : out;
}

const tar: CommandFn = function* (c: Cmd): Co {
  c.usageCode = 2;
  // Estilo antigo: `tar czf x.tgz pasta`; os valores vêm depois, na ordem das letras.
  const a0 = c.args[0];
  if (a0 && !a0.startsWith("-") && /^[a-zA-Z]+$/.test(a0)) {
    const rest = c.args.slice(1);
    const head: string[] = [];
    for (const ch of a0)
      head.push(`-${ch}`, ...("fCTXbKNVIg".includes(ch) ? rest.splice(0, 1) : []));
    c.args.splice(0, c.args.length, ...head, ...rest);
  }
  const o = c.opts(
    "cxtruvf:zjJaC:pkOhT:PSmwX:o",
    {
      create: "c",
      extract: "x",
      get: "x",
      list: "t",
      append: "r",
      update: "u",
      verbose: "v",
      "file:": "f",
      gzip: "z",
      gunzip: "z",
      bzip2: "j",
      xz: "J",
      "auto-compress": "a",
      "directory:": "C",
      "preserve-permissions": "p",
      "same-permissions": "p",
      "keep-old-files": "k",
      "to-stdout": "O",
      dereference: "h",
      "files-from:": "T",
      "absolute-names": "P",
      sparse: "S",
      touch: "m",
      "exclude:": "exclude",
      "exclude-from:": "X",
      "strip-components:": "strip",
      delete: "delete",
      diff: "d",
      compare: "d",
      "same-owner": "nada",
      "no-same-owner": "o",
      "numeric-owner": "numeric",
      "one-file-system": "nada",
      acls: "nada",
      xattrs: "nada",
      selinux: "nada",
      wildcards: "wild",
      "owner:": "owner",
      "group:": "group",
      "mode:": "mode",
      "remove-files": "remove",
      overwrite: "nada",
      totals: "nada",
      "transform:": "transform",
      null: "nada",
      "exclude-vcs": "vcs",
      "no-recursion": "norec",
      "ignore-failed-read": "nada",
      "full-time": "full",
    },
    "-gAdWMLbBsKNVIiZnlRU --listed-incremental --newer --newer-mtime --zstd --checkpoint --label --use-compress-program --sort --mtime --verify --multi-volume",
  );
  const modes = ["c", "x", "t", "r", "u", "d", "delete"].filter((m) => o.has(m));
  if (modes.length === 0) {
    c.warn("You must specify one of the '-Acdtrux', '--delete' or '--test-label' options");
    c.err("Try 'tar --help' or 'tar --usage' for more information.\n");
    return 2;
  }
  if (modes.length > 1) {
    c.warn("You may not specify more than one '-Acdtrux', '--delete' or  '--test-label' option");
    c.err("Try 'tar --help' or 'tar --usage' for more information.\n");
    return 2;
  }
  const mode = modes[0] as string;
  const file = o.get("f");
  const verbose = o.list.filter((x) => x.name === "v").length;
  let failed = false;
  const leave = (code: number) => {
    if (failed) c.warn("Exiting with failure status due to previous errors");
    return failed ? 2 : code;
  };
  // `-C` vale para os nomes que vêm depois dele.
  const names: { path: string; dir: string }[] = [];
  let dir = ".";
  for (let i = 0; i < c.args.length; i++) {
    const a = c.args[i] as string;
    if (a === "-C" || a === "--directory") dir = c.args[++i] ?? ".";
    else if (a.startsWith("--directory=")) dir = a.slice(12);
    else if (/^-[a-zA-Z]*C$/.test(a) && !/^--/.test(a)) dir = c.args[++i] ?? ".";
    else if (a.startsWith("-C")) dir = a.slice(2);
    else if (
      /^-[a-zA-Z]*[fTX]$/.test(a) ||
      /^--(file|exclude|files-from|exclude-from|strip-components|owner|group|mode|transform)$/.test(
        a,
      )
    )
      i++;
    else if (!a.startsWith("-") && o.rest.includes(a)) names.push({ path: a, dir });
  }
  for (const f of o.all("T"))
    for (const l of (yield* c.input(f)).split(/[\n\0]/)) if (l) names.push({ path: l, dir });
  const skip = [
    ...o.all("exclude"),
    ...o.all("X").flatMap((f) => c.fs.read(f).split("\n").filter(Boolean)),
    ...(o.has("vcs") ? [".git", ".svn"] : []),
  ];
  const excluded = (p: string) =>
    skip.some(
      (g) =>
        globMatch(g, p) ||
        globMatch(g.replace(/\/$/, ""), basename(p)) ||
        p === g ||
        p.startsWith(`${g.replace(/\/$/, "")}/`),
    );
  const long = (m: Member): string => {
    const size = m.type === "3" || m.type === "4" ? "0,0" : String(m.data.length);
    const [u, g] = o.has("numeric")
      ? [String(m.uid), String(m.gid)]
      : [m.user || String(m.uid), m.group || String(m.gid)];
    const kind = { "0": "-", "1": "h", "2": "l", "3": "c", "4": "b", "5": "d", "6": "p" }[m.type];
    const used = u.length + g.length + size.length + 2;
    width = Math.max(width, used);
    const w = width - used + size.length;
    return `${kind}${modeString({ mode: m.mode, kind: "f" } as Inode).slice(1)} ${u}/${g} ${lpad(size, w)} ${strftime(o.has("full") ? "%Y-%m-%d %H:%M:%S" : "%Y-%m-%d %H:%M", m.mtime, zoneOf(c))} ${m.name}${m.type === "2" ? ` -> ${m.link}` : m.type === "1" ? ` link to ${m.link}` : ""}`;
  };
  let width = 19;
  const kindBy = (): Kind | undefined =>
    o.has("z")
      ? "gzip"
      : o.has("j")
        ? "bzip2"
        : o.has("J")
          ? "xz"
          : o.has("a")
            ? /\.(tar\.gz|tgz)$/.test(file ?? "")
              ? "gzip"
              : /\.(tar\.bz2|tbz2?)$/.test(file ?? "")
                ? "bzip2"
                : /\.(tar\.xz|txz)$/.test(file ?? "")
                  ? "xz"
                  : undefined
            : undefined;
  const rename = (s: string): string => {
    let t = s;
    for (const x of o.all("transform")) {
      const m = /^s(.)(.*?)\1(.*?)\1(g?)$/.exec(x);
      if (m) t = t.replace(new RegExp(m[2] as string, m[4]), m[3] as string);
    }
    return t;
  };

  const collect = (): Member[] => {
    const list: Member[] = [];
    const seen = new Map<number, string>();
    let told = false;
    const strip = (p: string) => {
      const s = o.has("P")
        ? p
        : p.replace(/^(\/+|(\.\.\/)+)/, (x) => {
            if (!told) c.warn(`Removing leading \`${x}' from member names`);
            told = true;
            return "";
          });
      return s;
    };
    const add = (dirAt: string, p: string, top: boolean) => {
      const real = p.startsWith("/") || dirAt === "." ? p : join(dirAt, p);
      if (excluded(p)) return;
      let n: Inode;
      try {
        n = c.fs.stat(real, o.has("h"));
        if (file && n === c.fs.look(file)) {
          c.warn(`${p}: file is the archive; not dumped`);
          return;
        }
        const own = o.get("owner")?.split(":")[0];
        const grp = o.get("group")?.split(":")[0];
        const m: Member = {
          name: rename(strip(p)),
          type: "0",
          mode: n.mode,
          uid: n.uid,
          gid: n.gid,
          user: own ?? c.k.accounts.userName(n.uid),
          group: grp ?? c.k.accounts.groupName(n.gid),
          mtime: n.mtime,
          link: "",
          data: new Uint8Array(),
        };
        if (n.kind === "s") {
          c.warn(`${p}: socket ignored`);
          return;
        }
        if (n.kind === "d") {
          m.type = "5";
          m.name = `${m.name.replace(/\/+$/, "")}/`;
          if (m.name === "/") m.name = "./";
        } else if (n.kind === "l") {
          m.type = "2";
          m.link = c.fs.target(n);
        } else if (n.kind !== "f") m.type = n.kind === "c" ? "3" : n.kind === "b" ? "4" : "6";
        else if (n.nlink > 1 && seen.has(n.ino)) {
          m.type = "1";
          m.link = seen.get(n.ino) as string;
        } else {
          m.data = toBytes(c.fs.read(real));
          seen.set(n.ino, m.name);
        }
        list.push(m);
        if (verbose)
          (file === undefined || file === "-"
            ? (s: string) => c.err(`${s}\n`)
            : (s: string) => c.say(s))(verbose > 1 ? long(m) : m.name);
        if (n.kind === "d" && !o.has("norec"))
          for (const k of c.fs.readdir(real)) add(dirAt, `${p.replace(/\/+$/, "")}/${k}`, false);
        if (o.has("remove") && n.kind !== "d") c.fs.unlink(real);
      } catch (e) {
        const why = c.why(e);
        c.warn(
          `${p}: Cannot ${top && why === "No such file or directory" ? "stat" : why === "Permission denied" ? "open" : "stat"}: ${why}`,
        );
        failed = true;
      }
    };
    for (const x of names) add(x.dir, x.path, true);
    return list;
  };
  const load = function* (): Co<Member[]> {
    let s: string;
    if (file === undefined || file === "-") {
      if (c.tty(0)) {
        c.err(
          "tar: Refusing to read archive contents from terminal (missing -f option?)\ntar: Error is not recoverable: exiting now\n",
        );
        throw new Quit(2);
      }
      s = yield* c.stdin();
    } else {
      try {
        s = c.fs.read(file);
      } catch (e) {
        const why = c.why(e);
        const what = why === "Is a directory" ? "Cannot read" : "Cannot open";
        if (o.has("z") || o.has("j") || o.has("J"))
          c.err(
            `tar (child): ${file}: ${what}: ${why}\ntar (child): Error is not recoverable: exiting now\ntar: Child returned status 2\ntar: Error is not recoverable: exiting now\n`,
          );
        else c.err(`tar: ${file}: ${what}: ${why}\ntar: Error is not recoverable: exiting now\n`);
        throw new Quit(2);
      }
    }
    const kind = kindOf(s);
    const want = o.has("z") ? "gzip" : o.has("j") ? "bzip2" : o.has("J") ? "xz" : undefined;
    if (want && kind !== want) {
      const msg =
        want === "gzip"
          ? "\ngzip: stdin: not in gzip format\n"
          : want === "bzip2"
            ? "bzip2: (stdin) is not a bzip2 file.\n"
            : "xz: (stdin): File format not recognized\n";
      c.err(
        `${msg}tar: Child returned status ${want === "bzip2" ? 2 : 1}\ntar: Error is not recoverable: exiting now\n`,
      );
      throw new Quit(2);
    }
    if (kind) {
      try {
        s = expand(kind, s);
      } catch (e) {
        c.err(
          `\ngzip: stdin: ${(e as Error).message}\ntar: Child returned status 1\ntar: Error is not recoverable: exiting now\n`,
        );
        throw new Quit(2);
      }
    }
    const list = readTar(s);
    if (!list) {
      c.err(
        "tar: This does not look like a tar archive\ntar: Exiting with failure status due to previous errors\n",
      );
      throw new Quit(2);
    }
    return list;
  };
  const save = (list: Member[]): number => {
    let s = writeTar(list);
    const kind = kindBy();
    if (kind) s = compress(kind, s);
    if (file === undefined || file === "-") {
      if (c.tty(1)) {
        c.err(
          "tar: Refusing to write archive contents to terminal (missing -f option?)\ntar: Error is not recoverable: exiting now\n",
        );
        return 2;
      }
      c.out(s);
      return leave(0);
    }
    try {
      c.fs.write(file, s);
    } catch (e) {
      const why = c.why(e);
      if (kind)
        c.err(
          `tar (child): ${file}: Cannot open: ${why}\ntar (child): Error is not recoverable: exiting now\n`,
        );
      else c.err(`tar: ${file}: Cannot open: ${why}\ntar: Error is not recoverable: exiting now\n`);
      return 2;
    }
    return leave(0);
  };

  if (mode === "c") {
    if (names.length === 0) {
      c.err(
        "tar: Cowardly refusing to create an empty archive\nTry 'tar --help' or 'tar --usage' for more information.\n",
      );
      return 2;
    }
    // Quem falha ao abrir o destino nem começa a ler a origem.
    if (file && file !== "-") {
      const at = dirname(file);
      if (!c.fs.isDir(at)) return save([]);
      if (!c.fs.look(file)) c.fs.can(at, 2);
    }
    return save(collect());
  }
  if (mode === "r" || mode === "u") {
    if (file && kindOf(c.fs.exists(file) ? c.fs.read(file) : "")) {
      c.err("tar: Cannot update compressed archives\ntar: Error is not recoverable: exiting now\n");
      return 2;
    }
    const old = file && c.fs.exists(file) ? yield* load() : [];
    const fresh = collect().filter(
      (m) => mode === "r" || !old.some((x) => x.name === m.name && x.mtime >= m.mtime),
    );
    return save([...old, ...fresh]);
  }
  const list = yield* load();
  const picked = new Set<string>();
  const wanted = (m: Member) => {
    if (excluded(m.name.replace(/\/$/, ""))) return false;
    if (names.length === 0) return true;
    let hit = false;
    for (const x of names) {
      const w = x.path.replace(/\/+$/, "");
      const n = m.name.replace(/\/$/, "");
      if (n === w || n.startsWith(`${w}/`) || (o.has("wild") && globMatch(w, n))) {
        picked.add(x.path);
        hit = true;
      }
    }
    return hit;
  };
  if (mode === "delete") return save(list.filter((m) => !wanted(m)));
  const strip = Number(o.get("strip") ?? 0);
  const dirs: { path: string; m: Member }[] = [];
  let told = false;
  for (const m of list) {
    if (!wanted(m)) continue;
    if (mode === "t") {
      c.say(verbose ? long(m) : m.name);
      continue;
    }
    if (mode === "d") {
      const n = c.fs.look(m.name, false);
      if (!n) c.err(`tar: ${m.name}: Warning: Cannot stat: No such file or directory\n`);
      else {
        if (m.type === "0" && fromBytes(m.data) !== c.fs.content(n))
          c.say(
            `${m.name}: ${m.data.length === c.k.fs.size(n) ? "Contents" : "Size"} differ${m.data.length === c.k.fs.size(n) ? "" : "s"}`,
          );
        if (Math.floor(n.mtime / 1000) !== Math.floor(m.mtime / 1000))
          c.say(`${m.name}: Mod time differs`);
      }
      continue;
    }
    if (o.has("O")) {
      c.out(fromBytes(m.data));
      continue;
    }
    let name = rename(m.name);
    if (!o.has("P"))
      name = name.replace(/^\/+/, (x) => {
        if (!told) c.warn(`Removing leading \`${x}' from member names`);
        told = true;
        return "";
      });
    if (!o.has("P") && /(^|\/)\.\.(\/|$)/.test(name)) {
      c.warn(`${name}: Member name contains '..', skipping`);
      failed = true;
      continue;
    }
    if (strip > 0) {
      name = name
        .split("/")
        .filter((_, i, l) => i >= strip || (i === l.length - 1 && l.length <= strip && l[i] === ""))
        .join("/");
      if (name === "") continue;
    }
    if (verbose) c.say(verbose > 1 ? long(m) : m.name);
    const to = dir === "." || name.startsWith("/") ? name : join(dir, name);
    try {
      if (dir !== "." && !c.fs.isDir(dir)) {
        c.err(
          `tar: ${dir}: Cannot open: ${c.fs.exists(dir) ? "Not a directory" : "No such file or directory"}\ntar: Error is not recoverable: exiting now\n`,
        );
        return 2;
      }
      // Cria as pastas que o pacote não traz.
      const parts = dirname(to).split("/");
      for (let i = 1; i <= parts.length; i++) {
        const at = parts.slice(0, i).join("/");
        if (at !== "" && at !== "." && !c.fs.exists(at)) c.fs.mkdir(at);
      }
      const old = c.fs.look(to, false);
      if (m.type === "5") {
        if (!old) c.fs.mkdir(to);
        dirs.push({ path: to, m });
        continue;
      }
      if (old && o.has("k")) {
        c.warn(`${name}: Cannot open: File exists`);
        failed = true;
        continue;
      }
      if (old?.kind === "d") throw new FsError("EISDIR", to);
      if (old) c.fs.unlink(to);
      if (m.type === "2") c.fs.symlink(m.link, to);
      else if (m.type === "1") c.fs.link(dir === "." ? m.link : join(dir, m.link), to);
      else if (m.type === "0") {
        c.fs.write(to, fromBytes(m.data), 0o600);
        restore(c, to, m, o.has("p"), o.has("o"), o.has("m"));
      }
    } catch (e) {
      c.warn(`${name}: Cannot ${m.type === "5" ? "mkdir" : "open"}: ${c.why(e)}`);
      failed = true;
    }
  }
  for (const d of dirs.reverse()) restore(c, d.path, d.m, o.has("p"), o.has("o"), o.has("m"));
  for (const x of names)
    if (!picked.has(x.path)) {
      c.warn(`${x.path}: Not found in archive`);
      failed = true;
    }
  return leave(0);
};
/** Só o root devolve o dono; a umask vale para quem não é root e não pediu `-p`. */
function restore(c: Cmd, path: string, m: Member, keep: boolean, noOwner: boolean, touch: boolean) {
  const n = c.fs.stat(path);
  if (c.root && !noOwner) {
    n.uid = c.k.accounts.user(m.user)?.uid ?? m.uid;
    n.gid = c.k.accounts.group(m.group)?.gid ?? m.gid;
  }
  n.mode = keep || c.root ? m.mode & 0o7777 : m.mode & 0o777 & ~c.p.umask;
  if (!touch) n.mtime = m.mtime;
}

// ---------- zip ----------
interface ZipEntry {
  name: string;
  data: string;
  time: number;
  dir: boolean;
}
function writeZip(list: ZipEntry[]): string {
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let at = 0;
  for (const e of list) {
    const raw = toBytes(e.data);
    const packed = deflate(raw);
    const stored = e.dir || packed.length >= raw.length;
    const body = stored ? raw : packed;
    const d = new Date(e.time);
    const dos = [
      ...u16((d.getUTCHours() << 11) | (d.getUTCMinutes() << 5) | (d.getUTCSeconds() >> 1)),
      ...u16(((d.getUTCFullYear() - 1980) << 9) | ((d.getUTCMonth() + 1) << 5) | d.getUTCDate()),
    ];
    const name = toBytes(e.name);
    const common = [
      ...u16(20),
      ...u16(0),
      ...u16(stored ? 0 : 8),
      ...dos,
      ...u32(crc32(raw)),
      ...u32(body.length),
      ...u32(raw.length),
      ...u16(name.length),
      ...u16(0),
    ];
    const local = cat([0x50, 0x4b, 3, 4], common, name, body);
    central.push(
      cat([0x50, 0x4b, 1, 2, ...u16(20)], common, u16(0), u16(0), u16(0), u32(0), u32(at), name),
    );
    parts.push(local);
    at += local.length;
  }
  const dir = cat(...central);
  return fromBytes(
    cat(
      ...parts,
      dir,
      [0x50, 0x4b, 5, 6, 0, 0, 0, 0],
      u16(list.length),
      u16(list.length),
      u32(dir.length),
      u32(at),
      u16(0),
    ),
  );
}
function readZip(s: string): (ZipEntry & { packed: number })[] | null {
  const b = toBytes(s);
  const out: (ZipEntry & { packed: number })[] = [];
  if (r32(b, 0) !== 0x04034b50) return null;
  for (let i = 0; r32(b, i) === 0x04034b50; ) {
    const [method, packed, nameLen, extra] = [
      r16(b, i + 8),
      r32(b, i + 18),
      r16(b, i + 26),
      r16(b, i + 28),
    ];
    const name = fromBytes(b.slice(i + 30, i + 30 + nameLen));
    const start = i + 30 + nameLen + extra;
    const [t, d] = [r16(b, i + 10), r16(b, i + 12)];
    const time = Date.UTC(
      (d >> 9) + 1980,
      ((d >> 5) & 15) - 1,
      d & 31,
      t >> 11,
      (t >> 5) & 63,
      (t & 31) * 2,
    );
    out.push({
      name,
      time,
      dir: name.endsWith("/"),
      packed,
      data: fromBytes(method === 0 ? b.slice(start, start + packed) : inflate(b, start).data),
    });
    i = start + packed;
  }
  return out;
}
const zip: CommandFn = (c: Cmd) => {
  const o = c.opts(
    "rqvjujmu9101x:e",
    { "recurse-paths": "r", quiet: "q", "exclude:": "x" },
    "-dfgtyzADFJKLRSTVXZ",
  );
  if (o.has("e"))
    c.unsupported(
      "A opção `-e` do `zip`",
      "Ela pede uma senha e cifra o pacote com um método fraco.",
      "Para cifrar de verdade, use `gpg -c` no Linux.",
    );
  let [name, ...files] = o.rest;
  if (!name || files.length === 0) {
    c.err(
      "\nzip error: Nothing to do! (try: zip -r x . -i x)\n".replace(
        "(try: zip -r x . -i x)",
        `(${name ?? "zip"})`,
      ),
    );
    return 12;
  }
  if (!/\.\w+$/.test(name)) name += ".zip";
  const old = c.fs.exists(name) ? (readZip(c.fs.read(name)) ?? []) : [];
  const list: ZipEntry[] = [...old];
  let code = 0;
  const add = (p: string) => {
    if (o.all("x").some((g) => globMatch(g, p))) return;
    const n = c.fs.look(p);
    if (!n) {
      c.err(`\tzip warning: name not matched: ${p}\n`);
      code = 12;
      return;
    }
    const dir = n.kind === "d";
    const inner = (o.has("j") ? basename(p) : p.replace(/^\.?\/+/, "")) + (dir ? "/" : "");
    if (inner !== "/" && inner !== "./" && !(dir && o.has("j"))) {
      const e: ZipEntry = { name: inner, data: dir ? "" : c.fs.read(p), time: n.mtime, dir };
      const at = list.findIndex((x) => x.name === inner);
      const raw = byteLen(e.data);
      const packed = Math.min(raw, deflate(toBytes(e.data)).length);
      if (!o.has("q"))
        c.say(
          `${at >= 0 ? "updating" : "  adding"}: ${inner} (${packed < raw ? `deflated ${Math.round((100 * (raw - packed)) / raw)}%` : "stored 0%"})`,
        );
      if (at >= 0) list[at] = e;
      else list.push(e);
    }
    if (dir && o.has("r"))
      for (const k of c.fs.readdir(p))
        if (join(p, k) !== name) add(`${p.replace(/\/+$/, "")}/${k}`);
  };
  for (const f of files) add(f);
  if (list.length === 0) {
    c.err(`\nzip error: Nothing to do! (${name})\n`);
    return 12;
  }
  c.fs.write(name, writeZip(list));
  return code;
};
const unzip: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("lvd:oqnptj", {});
  let name = o.rest[0];
  if (!name) {
    c.help();
    return 0;
  }
  if (!c.fs.exists(name) && c.fs.exists(`${name}.zip`)) name += ".zip";
  if (!c.fs.exists(name)) {
    c.err(`unzip:  cannot find or open ${name}, ${name}.zip or ${name}.ZIP.\n`);
    return 9;
  }
  const list = readZip(c.fs.read(name));
  if (!list) {
    c.err(
      `Archive:  ${name}\n  End-of-central-directory signature not found.  Either this file is not\n  a zipfile, or it constitutes one disk of a multi-part archive.\nunzip:  cannot find zipfile directory in one of ${name} or\n        ${name}.zip, and cannot find ${name}.ZIP, period.\n`,
    );
    return 9;
  }
  const pick = list.filter(
    (e) => o.rest.length < 2 || o.rest.slice(1).some((g) => globMatch(g, e.name)),
  );
  if (!o.has("q") && !o.has("p")) c.say(`Archive:  ${name}`);
  if (o.has("l") || o.has("v")) {
    c.say("  Length      Date    Time    Name\n---------  ---------- -----   ----");
    let total = 0;
    for (const e of pick) {
      const n = byteLen(e.data);
      total += n;
      c.say(`${lpad(String(n), 9)}  ${strftime("%Y-%m-%d %H:%M", e.time)}   ${e.name}`);
    }
    c.say(
      `---------                     -------\n${lpad(String(total), 9)}                     ${pick.length} ${plural(pick.length, "file", "files")}`,
    );
    return 0;
  }
  if (o.has("t")) {
    for (const e of pick) c.say(`    testing: ${pad(e.name, 22)}   OK`);
    c.say(`No errors detected in compressed data of ${name}.`);
    return 0;
  }
  const base = o.get("d") ?? ".";
  let all = o.has("o");
  for (const e of pick) {
    if (o.has("p")) {
      c.out(e.data);
      continue;
    }
    const inner = o.has("j") ? basename(e.name) : e.name.replace(/^\/+|\.\.\//g, "");
    const to = base === "." ? inner : join(base, inner);
    const parts = (e.dir ? to.replace(/\/$/, "") : dirname(to)).split("/");
    for (let i = 1; i <= parts.length; i++) {
      const at = parts.slice(0, i).join("/");
      if (at === "" || at === "." || c.fs.exists(at)) continue;
      c.fs.mkdir(at);
      if (e.dir && i === parts.length && !o.has("q")) c.say(`   creating: ${to}`);
    }
    if (e.dir) continue;
    if (c.fs.exists(to) && !all) {
      if (o.has("n")) continue;
      const a = yield* c.ask(`replace ${to}? [y]es, [n]o, [A]ll, [N]one, [r]ename: `);
      if (a === "A") all = true;
      else if (a === null || a === "N") return 0;
      else if (!/^y/.test(a)) continue;
    }
    if (c.fs.look(to, false)) c.fs.unlink(to);
    c.fs.write(to, e.data).mtime = e.time;
    if (!o.has("q")) c.say(`  inflating: ${to}  `);
  }
  return 0;
};

export const ARCHIVE: Record<string, CommandFn> = {
  tar,
  gzip: packer,
  gunzip: packer,
  zcat: packer,
  bzip2: packer,
  bunzip2: packer,
  bzcat: packer,
  xz: packer,
  unxz: packer,
  xzcat: packer,
  zip,
  unzip,
  *zgrep(c: Cmd) {
    const files = c.args.filter((a) => c.fs.exists(a));
    const rest = c.args.filter((a) => !files.includes(a));
    let code = 1;
    if (files.length === 0) return yield* c.exec(["grep", ...rest]);
    for (const f of files) {
      const s = c.fs.read(f);
      const kind = kindOf(s);
      const r = c.sync(["grep", ...(files.length > 1 ? ["-H", `--label=${f}`] : []), ...rest], {
        stdin: kind ? expand(kind, s) : s,
      });
      if (r.code !== 1 && code !== 0) code = r.code;
    }
    return code;
  },
  *zless(c: Cmd) {
    return yield* c.exec(["less", ...c.args]);
  },
};
export { q };
