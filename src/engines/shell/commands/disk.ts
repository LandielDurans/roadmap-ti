// Discos: df, lsblk, blkid, mount, findmnt, fdisk, parted, mkfs, swap e a manutenção dos sistemas de arquivos.
import { type Cmd, type CommandFn, human, lpad, pad, parseSize } from "../cmd";
import type { Mount } from "../fs";
import type { Kernel } from "../kernel";
import { deviceOf, type FstabLine, fstab, kernelOpts, nodeOf, PSEUDO, usage } from "../storage";
import type { Block } from "../system";
import { asRoot } from "./files";

const DMESG = "\n       dmesg(1) may have more information after failed mount system call.";
export const mountsOf = (k: Kernel, b: Block) =>
  k.fs.mounts.filter((m) => deviceOf(k, m.source) === b);
export const dev = (c: Cmd, s: string) => deviceOf(c.k, s, c.p.cwd);
/** "9,3G" → "9.3G": tamanho curto do lsblk, sem casa decimal quando é redondo. */
export const short = (n: number): string => {
  let u = 0;
  let v = n;
  while (v >= 1024 && u < 5) {
    v /= 1024;
    u++;
  }
  const r = Math.round(v * 10) / 10;
  return `${Number.isInteger(r) ? r : r.toFixed(1)}${"BKMGTP"[u]}`;
};
export const long = (n: number): string => {
  let u = 0;
  let v = n;
  while (v >= 1024 && u < 5) {
    v /= 1024;
    u++;
  }
  const r = Math.round(v * 100) / 100;
  return `${r} ${["B", "KiB", "MiB", "GiB", "TiB", "PiB"][u]}`;
};
export interface Col {
  title: string;
  right?: boolean;
  min?: number;
}
/** Colunas do util-linux: um espaço entre elas e a última sem preenchimento. */
export function grid(cols: Col[], rows: string[][], head = true): string {
  const all = head ? [cols.map((x) => x.title), ...rows] : rows;
  const w = cols.map((x, i) => Math.max(x.min ?? 0, ...all.map((r) => (r[i] ?? "").length)));
  return all
    .map((r) =>
      cols
        .map((x, i) =>
          x.right
            ? lpad(r[i] ?? "", w[i] as number)
            : i === cols.length - 1
              ? (r[i] ?? "")
              : pad(r[i] ?? "", w[i] as number),
        )
        .join(" "),
    )
    .map((l) => `${l}\n`)
    .join("");
}

const df: CommandFn = (c: Cmd) => {
  const o = c.opts("hHkmTiat:x:lPB:v", {
    "human-readable": "h",
    si: "H",
    "print-type": "T",
    inodes: "i",
    all: "a",
    "type:": "t",
    "exclude-type:": "x",
    local: "l",
    portability: "P",
    "block-size:": "B",
    total: "total",
    "output::": "output",
    sync: "sync",
    "no-sync": "nosync",
  });
  const { fs } = c.k;
  let list: Mount[] = [];
  let code = 0;
  if (o.rest.length > 0) {
    for (const f of o.rest) {
      const n = c.fs.look(f);
      if (!n) {
        c.warn(`${f}: No such file or directory`);
        code = 1;
        continue;
      }
      const b = n.kind === "b" ? dev(c, f) : undefined;
      const on = b && fs.mounts.find((m) => deviceOf(c.k, m.source) === b);
      list.push(on ?? fs.mountOf(c.fs.real(f)));
    }
    if (list.length === 0) return 1;
  } else {
    list = fs.mounts.filter(
      (m, i) =>
        o.has("a") || (!PSEUDO.test(m.type) && fs.mounts.findIndex((x) => x.root === m.root) === i),
    );
    if (!o.has("a"))
      list = list.filter(
        (m) =>
          !fs.mounts.some(
            (x) => x !== m && x.target === m.target && fs.mounts.indexOf(x) > fs.mounts.indexOf(m),
          ),
      );
    // Como no real: /run aparece antes do disco.
    list.sort((a, b) => Number(b.target === "/run") - Number(a.target === "/run"));
  }
  if (o.has("t")) list = list.filter((m) => o.all("t").includes(m.type));
  if (o.has("x")) list = list.filter((m) => !o.all("x").includes(m.type));
  if (list.length === 0) c.fail("no file systems processed");
  const unit = o.has("m")
    ? 1024
    : o.has("B")
      ? parseSize((o.get("B") as string).replace(/^([KMGT])$/i, "1$1")) / 1024
      : 1;
  const size = (kb: number) =>
    o.has("h")
      ? human(kb * 1024)
      : o.has("H")
        ? human(kb * 1024, 1000)
        : String(Math.ceil(kb / unit));
  const count = (n: number) => (o.has("h") ? human(n) : o.has("H") ? human(n, 1000) : String(n));
  const pct = (used: number, free: number) =>
    used + free === 0 ? "-" : `${Math.ceil((used * 100) / (used + free) - 1e-9)}%`;
  const rows = list.map((m) => {
    const u = PSEUDO.test(m.type)
      ? { total: 0, used: 0, free: 0, itotal: 0, iused: 0 }
      : usage(c.k, m);
    return { m, u };
  });
  const sizeHead =
    o.has("h") || o.has("H")
      ? "Size"
      : o.has("P")
        ? "1024-blocks"
        : o.has("m")
          ? "1M-blocks"
          : o.has("B")
            ? `${(o.get("B") as string).replace(/^1(?=[KMGT])/, "").replace(/^([KMGT])$/i, "1$1")}-blocks`
            : "1K-blocks";
  if (o.has("output")) {
    const F: Record<string, [Col, (r: (typeof rows)[0]) => string]> = {
      source: [{ title: "Filesystem", min: 14 }, (r) => r.m.source],
      fstype: [{ title: "Type" }, (r) => r.m.type],
      size: [{ title: sizeHead, right: true, min: 5 }, (r) => size(r.u.total)],
      used: [{ title: "Used", right: true, min: 5 }, (r) => size(r.u.used)],
      avail: [
        { title: sizeHead === "Size" ? "Avail" : "Avail", right: true, min: 5 },
        (r) => size(r.u.free),
      ],
      pcent: [{ title: "Use%", right: true, min: 4 }, (r) => pct(r.u.used, r.u.free)],
      itotal: [{ title: "Inodes", right: true, min: 5 }, (r) => count(r.u.itotal)],
      iused: [{ title: "IUsed", right: true, min: 5 }, (r) => count(r.u.iused)],
      iavail: [{ title: "IFree", right: true, min: 5 }, (r) => count(r.u.itotal - r.u.iused)],
      ipcent: [
        { title: "IUse%", right: true, min: 4 },
        (r) => pct(r.u.iused, r.u.itotal - r.u.iused),
      ],
      target: [{ title: "Mounted on" }, (r) => r.m.target],
      file: [{ title: "File" }, () => "-"],
    };
    const names = (
      o.get("output") ||
      "source,fstype,itotal,iused,iavail,ipcent,size,used,avail,pcent,file,target"
    ).split(",");
    for (const n of names) if (!F[n]) c.usage(`option --output: field '${n}' unknown`);
    c.out(
      grid(
        names.map((n) => (F[n] as [Col, unknown])[0]),
        rows.map((r) => names.map((n) => (F[n] as [Col, (r: (typeof rows)[0]) => string])[1](r))),
      ),
    );
    return code;
  }
  const inode = o.has("i");
  const cols: Col[] = [
    { title: "Filesystem", min: 14 },
    ...(o.has("T") ? [{ title: "Type" }] : []),
    { title: inode ? "Inodes" : sizeHead, right: true, min: 5 },
    { title: inode ? "IUsed" : "Used", right: true, min: 5 },
    { title: inode ? "IFree" : sizeHead === "Size" ? "Avail" : "Available", right: true, min: 5 },
    { title: inode ? "IUse%" : o.has("P") ? "Capacity" : "Use%", right: true, min: 4 },
    { title: "Mounted on" },
  ];
  const line = (source: string, type: string, u: ReturnType<typeof usage>, target: string) => [
    source,
    ...(o.has("T") ? [type] : []),
    ...(inode
      ? [
          count(u.itotal),
          count(u.iused),
          count(u.itotal - u.iused),
          pct(u.iused, u.itotal - u.iused),
        ]
      : [size(u.total), size(u.used), size(u.free), pct(u.used, u.free)]),
    target,
  ];
  const out = rows.map(({ m, u }) => line(m.source, m.type, u, m.target));
  if (o.has("total")) {
    const t = { total: 0, used: 0, free: 0, itotal: 0, iused: 0 };
    for (const { u } of rows)
      for (const key of Object.keys(t) as (keyof typeof t)[]) t[key] += u[key];
    out.push(line("total", "-", t, "-"));
  }
  c.out(grid(cols, out));
  return code;
};

// ---------- lsblk e blkid ----------
const FSVER: Record<string, string> = {
  ext4: "1.0",
  ext3: "1.0",
  ext2: "1.0",
  vfat: "FAT32",
  swap: "1",
  LVM2_member: "LVM2 001",
  xfs: "",
};
const kids = (k: Kernel, b: Block): Block[] =>
  k.sys.blocks.filter((x) =>
    x.type === "lvm"
      ? k.sys.vgs.some((v) => v.pvs.includes(b.name) && usesPv(k, v.name, x.name, b.name))
      : x.parent === b.name,
  );
/** Um volume lógico ocupa os discos do grupo na ordem em que entraram. */
function usesPv(k: Kernel, vg: string, lv: string, pv: string): boolean {
  const v = k.sys.vgs.find((x) => x.name === vg);
  if (!v || !lv.startsWith(`${vg.replace(/-/g, "--")}-`)) return false;
  const map: [number, string][] = [];
  let at = 0;
  for (const p of v.pvs) {
    at += Math.floor(
      ((k.sys.blocks.find((b) => b.name === p)?.size ?? 0) - 1024 ** 2) / (4 * 1024 ** 2),
    );
    map.push([at, p]);
  }
  let from = 0;
  for (const l of v.lvs) {
    const to = from + l.extents;
    if (lv === `${vg.replace(/-/g, "--")}-${l.name.replace(/-/g, "--")}`) {
      let lo = 0;
      for (const [hi, p] of map) {
        if (p === pv) return from < hi && to > lo;
        lo = hi;
      }
    }
    from = to;
  }
  return false;
}
export const points = (k: Kernel, b: Block): string[] => {
  const path = nodeOf(b);
  if (k.sys.swaps.some((s) => s.name === path || deviceOf(k, s.name) === b)) return ["[SWAP]"];
  return mountsOf(k, b)
    .map((m) => m.target)
    .reverse();
};
const lsblk: CommandFn = (c: Cmd) => {
  const o = c.opts("fo:plndbamJPSte:I:OrsTDiz", {
    fs: "f",
    "output:": "o",
    paths: "p",
    list: "l",
    noheadings: "n",
    nodeps: "d",
    bytes: "b",
    all: "a",
    perms: "m",
    json: "J",
    pairs: "P",
    topology: "t",
    scsi: "S",
    "exclude:": "e",
    raw: "r",
    inverse: "s",
    "output-all": "O",
    tree: "T",
  });
  if (["m", "S", "t", "O", "s", "D", "z"].some((x) => o.has(x)))
    c.unsupported(
      "Essa opção do `lsblk`",
      "Mostra outras colunas do dispositivo.",
      "Aqui há `-f`, `-o`, `-p`, `-l`, `-n`, `-d`, `-b`, `-J` e `-P`.",
    );
  const all: Record<string, [Col, (b: Block, tree: string) => string | string[]]> = {
    NAME: [{ title: "NAME" }, (b, t) => t + (o.has("p") ? nodeOf(b) : b.name)],
    KNAME: [{ title: "KNAME" }, (b) => (b.type === "lvm" ? `dm-${b.minor}` : b.name)],
    PATH: [{ title: "PATH" }, (b) => nodeOf(b)],
    "MAJ:MIN": [{ title: "MAJ:MIN" }, (b) => `${lpad(String(b.major), 3)}:${b.minor}`],
    RM: [{ title: "RM", right: true }, () => "0"],
    SIZE: [{ title: "SIZE", right: true }, (b) => (o.has("b") ? String(b.size) : short(b.size))],
    RO: [{ title: "RO", right: true }, () => "0"],
    TYPE: [{ title: "TYPE" }, (b) => b.type],
    MOUNTPOINTS: [{ title: "MOUNTPOINTS" }, (b) => points(c.k, b)],
    MOUNTPOINT: [{ title: "MOUNTPOINT" }, (b) => points(c.k, b)[0] ?? ""],
    FSTYPE: [{ title: "FSTYPE" }, (b) => b.fs ?? ""],
    FSVER: [{ title: "FSVER" }, (b) => FSVER[b.fs ?? ""] ?? ""],
    LABEL: [{ title: "LABEL" }, (b) => b.label ?? ""],
    UUID: [{ title: "UUID" }, (b) => b.uuid ?? ""],
    PARTUUID: [{ title: "PARTUUID" }, (b) => b.partuuid ?? ""],
    PARTTYPENAME: [{ title: "PARTTYPENAME" }, (b) => b.partType ?? ""],
    PKNAME: [{ title: "PKNAME" }, (b) => b.parent ?? ""],
    PTTYPE: [
      { title: "PTTYPE" },
      (b) => b.table ?? c.k.sys.blocks.find((x) => x.name === b.parent)?.table ?? "",
    ],
    MODEL: [{ title: "MODEL" }, (b) => (b.type === "disk" ? "QEMU HARDDISK" : "")],
    ROTA: [{ title: "ROTA", right: true }, () => "0"],
    FSAVAIL: [
      { title: "FSAVAIL", right: true },
      (b) =>
        mountsOf(c.k, b)[0] ? short(usage(c.k, mountsOf(c.k, b)[0] as Mount).free * 1024) : "",
    ],
    "FSUSE%": [
      { title: "FSUSE%", right: true },
      (b) => {
        const m = mountsOf(c.k, b)[0];
        if (!m) return "";
        const u = usage(c.k, m);
        return `${Math.round((u.used * 100) / u.total)}%`;
      },
    ],
    FSSIZE: [
      { title: "FSSIZE", right: true },
      (b) =>
        mountsOf(c.k, b)[0] ? short(usage(c.k, mountsOf(c.k, b)[0] as Mount).total * 1024) : "",
    ],
  };
  let names = o.has("f")
    ? ["NAME", "FSTYPE", "FSVER", "LABEL", "UUID", "FSAVAIL", "FSUSE%", "MOUNTPOINTS"]
    : ["NAME", "MAJ:MIN", "RM", "SIZE", "RO", "TYPE", "MOUNTPOINTS"];
  const want = o.get("o");
  if (want)
    names = (want.startsWith("+") ? names.concat(want.slice(1).split(",")) : want.split(",")).map(
      (x) => x.toUpperCase(),
    );
  for (const n of names) if (!all[n]) c.fail(`unknown column: ${n}`);
  const roots: Block[] = [];
  let code = 0;
  if (o.rest.length > 0)
    for (const f of o.rest) {
      const b = dev(c, f);
      if (b) roots.push(b);
      else {
        c.err(`lsblk: ${f}: not a block device\n`);
        code = 32;
      }
    }
  else roots.push(...c.k.sys.blocks.filter((b) => b.type === "disk"));
  const rows: string[][] = [];
  const flat =
    o.has("l") || o.has("P") || o.has("r") || (want !== undefined && !names.includes("NAME"));
  const seen: Block[] = [];
  const json = (b: Block): Record<string, unknown> => {
    const out: Record<string, unknown> = {};
    for (const n of names) {
      const v = (all[n] as [Col, (b: Block, t: string) => string | string[]])[1](b, "");
      out[n.toLowerCase()] = Array.isArray(v)
        ? v.length > 0
          ? v
          : [null]
        : n === "RM" || n === "RO"
          ? v === "1"
          : v === ""
            ? null
            : v.trim();
    }
    const list = o.has("d") ? [] : kids(c.k, b);
    if (list.length > 0) out.children = list.map(json);
    return out;
  };
  if (o.has("J")) {
    const text = JSON.stringify({ blockdevices: roots.map(json) }, null, 3);
    c.say(text);
    return code;
  }
  const add = (b: Block, lead: string, next: string) => {
    if (flat && seen.includes(b)) return;
    seen.push(b);
    const cells = names.map((n) =>
      (all[n] as [Col, (b: Block, t: string) => string | string[]])[1](b, flat ? "" : lead),
    );
    const deep = Math.max(1, ...cells.map((x) => (Array.isArray(x) ? x.length : 1)));
    const more = kids(c.k, b).length > 0 && !o.has("d");
    for (let i = 0; i < deep; i++)
      rows.push(
        cells.map((x, j) =>
          Array.isArray(x)
            ? (x[i] ?? "")
            : i === 0
              ? x
              : names[j] === "NAME"
                ? next + (more ? "│ " : "")
                : "",
        ),
      );
    if (o.has("d")) return;
    const list = kids(c.k, b);
    list.forEach((x, i) => {
      const last = i === list.length - 1;
      add(x, `${next}${last ? "└─" : "├─"}`, `${next}${last ? "  " : "│ "}`);
    });
  };
  for (const b of roots) add(b, "", "");
  if (o.has("P")) {
    for (const r of rows) c.say(names.map((n, i) => `${n}="${(r[i] ?? "").trim()}"`).join(" "));
    return code;
  }
  c.out(
    grid(
      names.map((n) => (all[n] as [Col, unknown])[0]),
      rows,
      !o.has("n"),
    ),
  );
  return code;
};
const blkid: CommandFn = (c: Cmd) => {
  const o = c.opts("s:o:L:U:kgpc:w:t:l", {
    "match-tag:": "s",
    "output:": "o",
    "label:": "L",
    "uuid:": "U",
    "match-token:": "t",
  });
  if (o.has("L") || o.has("U")) {
    const b = deviceOf(c.k, o.has("L") ? `LABEL=${o.get("L")}` : `UUID=${o.get("U")}`);
    if (!b) return 2;
    c.say(nodeOf(b));
    return 0;
  }
  const list =
    o.rest.length > 0
      ? o.rest.map((f) => dev(c, f))
      : c.k.sys.blocks.filter((b) => b.type !== "disk" || b.fs);
  let any = false;
  for (const b of list) {
    if (!b) continue;
    const parent = c.k.sys.blocks.find((x) => x.name === b.parent);
    const tags: [string, string][] = [];
    if (b.label) tags.push(["LABEL", b.label]);
    if (b.uuid) tags.push(["UUID", b.uuid]);
    if (b.fs && b.fs !== "swap" && b.fs !== "LVM2_member")
      tags.push(["BLOCK_SIZE", b.fs.startsWith("ext") ? "4096" : "512"]);
    if (b.fs) tags.push(["TYPE", b.fs]);
    if (b.table && o.rest.length > 0) tags.push(["PTTYPE", b.table]);
    if (b.partuuid && parent) tags.push(["PARTUUID", b.partuuid]);
    if (tags.length === 0) continue;
    const token = o.get("t");
    if (token && !tags.some(([k, v]) => `${k}=${v}` === token.replace(/"/g, ""))) continue;
    const pick = o.has("s") ? tags.filter(([k]) => o.all("s").includes(k)) : tags;
    if (pick.length === 0) continue;
    any = true;
    if (o.get("o") === "value") for (const [, v] of pick) c.say(v);
    else if (o.get("o") === "export")
      c.say([`DEVNAME=${nodeOf(b)}`, ...pick.map(([k, v]) => `${k}=${v}`), ""].join("\n"));
    else if (o.get("o") === "device") c.say(nodeOf(b));
    else c.say(`${nodeOf(b)}: ${pick.map(([k, v]) => `${k}="${v}"`).join(" ")}`);
  }
  return any ? 0 : 2;
};

// ---------- Montagem ----------
type Want = Pick<FstabLine, "spec" | "target" | "type" | "opts">;
/** Monta e devolve a mensagem de erro, no texto do mount. */
export function attach(c: Cmd, w: Want): { code: number; msg: string } | undefined {
  const { fs, sys } = c.k;
  const files = asRoot(c);
  const bad = (msg: string, code = 32) => ({
    code,
    msg: `mount: ${w.target}: ${msg}${code === 32 ? DMESG : ""}`,
  });
  const at = files.look(w.target);
  if (!at) return bad("mount point does not exist.");
  const opts = w.opts.split(",");
  const target = files.real(w.target);
  if (opts.includes("bind") || opts.includes("rbind") || w.type === "bind") {
    const from = files.look(w.spec);
    if (!from) return bad(`special device ${w.spec} does not exist.`);
    if ((from.kind === "d") !== (at.kind === "d"))
      return bad(
        at.kind === "d" ? "mount point is a directory" : "mount point is not a directory.",
      );
    const under = fs.mountOf(files.real(w.spec));
    fs.mounts.push({
      at: at.ino,
      root: from.ino,
      target,
      source: under.source,
      type: under.type,
      opts: under.opts,
    });
    return undefined;
  }
  if (at.kind !== "d") return bad("mount point is not a directory.");
  if (w.type === "tmpfs" || w.spec === "tmpfs") {
    const n = fs.make(
      "d",
      Number.parseInt(/mode=(\d+)/.exec(w.opts)?.[1] ?? "1777", 8),
      Number(/uid=(\d+)/.exec(w.opts)?.[1] ?? 0),
      Number(/gid=(\d+)/.exec(w.opts)?.[1] ?? 0),
    );
    fs.mounts.push({
      at: at.ino,
      root: n.ino,
      target,
      source: w.spec,
      type: "tmpfs",
      opts: kernelOpts("tmpfs", w.opts),
    });
    return undefined;
  }
  if (PSEUDO.test(w.type)) return undefined;
  if (/^(nfs4?|cifs|smb3?)$/.test(w.type) || /^\/\/|^[\w.-]+:\//.test(w.spec)) {
    const kind = w.type.startsWith("nfs") || /:\//.test(w.spec) ? "NFS" : "SMB";
    c.limit(
      `Montar uma pasta de outra máquina por ${kind} precisa de um servidor, e aqui só existe esta. Pratique com o disco livre \`/dev/sdb\`.`,
    );
  }
  const b = dev(c, w.spec);
  if (!b) {
    const n = files.look(w.spec);
    if (/^(UUID|LABEL|PARTUUID)=/.test(w.spec))
      return { code: 32, msg: `mount: ${w.target}: can't find ${w.spec}.` };
    if (n?.kind === "f")
      c.limit(
        "Montar um arquivo de imagem com `loop` não funciona aqui. Use o disco livre `/dev/sdb`.",
      );
    if (n) return bad(`${w.spec} is not a block device.`);
    return bad(`special device ${w.spec} does not exist.`);
  }
  const source = nodeOf(b);
  if (fs.mounts.some((m) => m.target === target && deviceOf(c.k, m.source) === b))
    return bad(`${source} already mounted on ${target}.`);
  if (
    !b.fs ||
    !b.root ||
    (w.type !== "auto" &&
      w.type !== "" &&
      w.type !== b.fs &&
      !(w.type.startsWith("ext") && b.fs.startsWith("ext")))
  ) {
    if (b.fs === "LVM2_member" || b.fs === "swap") return bad(`unknown filesystem type '${b.fs}'.`);
    return bad(
      `wrong fs type, bad option, bad superblock on ${source}, missing codepage or helper program, or other error.`,
    );
  }
  const odd = opts.find(
    (x) =>
      !/^(defaults|ro|rw|auto|noauto|nofail|no?exec|no?suid|no?dev|async|sync|users?|nouser|owner|group|remount|_netdev|loop|discard|errors=\S+|data=\S+|commit=\d+|(no|rel|strict|lazy|nodir)?(dir)?atime|uid=\d+|gid=\d+|umask=\d+|fmask=\d+|dmask=\d+|mode=\d+|size=\S+|acl|noacl|user_xattr|barrier=\d|nobarrier|usrquota|grpquota|prjquota|quota|logbufs=\d+|x-systemd\.\S+|comment=\S+|pri=\d+|)$/.test(
        x,
      ),
  );
  if (odd)
    return bad(
      `wrong fs type, bad option, bad superblock on ${source}, missing codepage or helper program, or other error.`,
    );
  const top = fs.inodes.get(b.root);
  if (b.fs === "vfat" && top) {
    const mask = Number.parseInt(/umask=(\d+)/.exec(w.opts)?.[1] ?? "022", 8);
    top.mode = 0o777 & ~mask;
    top.uid = Number(/uid=(\d+)/.exec(w.opts)?.[1] ?? 0);
    top.gid = Number(/gid=(\d+)/.exec(w.opts)?.[1] ?? 0);
  }
  fs.mounts.push({
    at: at.ino,
    root: b.root,
    target,
    source,
    type: b.fs,
    opts: kernelOpts(b.fs, w.opts),
  });
  sys.log(
    "kernel",
    `${b.fs === "xfs" ? "XFS" : "EXT4-fs"} (${b.type === "lvm" ? `dm-${b.minor}` : b.name}): mounted filesystem ${b.uuid} r/w with ordered data mode. Quota mode: none.`,
  );
  return undefined;
}
/** O `mount` tem SUID: quem decide é o usuário que chamou. */
const isRoot = (c: Cmd) => c.p.ruid === 0;
const mount: CommandFn = (c: Cmd) => {
  const o = c.opts("at:o:vBrwnfL:U:lMRO:T:Fsi", {
    all: "a",
    "types:": "t",
    "options:": "o",
    verbose: "v",
    bind: "B",
    rbind: "B",
    "read-only": "r",
    "label:": "L",
    "uuid:": "U",
    mkdir: "mkdir",
    "source:": "src",
    "target:": "tgt",
    "make-private": "mp",
    "make-rprivate": "mp",
    "make-shared": "mp",
    fake: "f",
    move: "M",
  });
  const { fs } = c.k;
  const opts = [...o.all("o"), ...(o.has("r") ? ["ro"] : []), ...(o.has("B") ? ["bind"] : [])].join(
    ",",
  );
  const say = (m: Mount) => c.say(`${m.source} on ${m.target} type ${m.type} (${m.opts})`);
  if (o.has("mp")) return 0;
  if (
    o.rest.length === 0 &&
    !o.has("a") &&
    !o.has("src") &&
    !o.has("tgt") &&
    !o.has("L") &&
    !o.has("U")
  ) {
    for (const m of fs.mounts)
      if (!o.has("t") || (o.get("t") as string).split(",").includes(m.type)) say(m);
    return 0;
  }
  const { rows, errors } = fstab(c.k);
  if (o.has("a")) {
    if (!isRoot(c)) {
      c.err('mount: only root can use "--all" option\n');
      return 1;
    }
    let code = 0;
    for (const n of errors) c.err(`mount: /etc/fstab: parse error at line ${n} -- ignored\n`);
    for (const r of rows) {
      if (
        r.type === "swap" ||
        r.target === "none" ||
        r.opts.split(",").includes("noauto") ||
        r.target === "/"
      )
        continue;
      if (o.has("t") && !(o.get("t") as string).split(",").includes(r.type)) continue;
      const real = c.fs.look(r.target) ? c.fs.real(r.target) : r.target;
      if (fs.mounts.some((m) => m.target === real)) {
        if (o.has("v")) c.say(`${pad(r.target, 25)}: already mounted`);
        continue;
      }
      const e = attach(c, r);
      if (e && !r.opts.split(",").includes("nofail")) {
        c.err(`${e.msg}\n`);
        code = 32;
      } else if (!e && o.has("v")) c.say(`${pad(r.target, 25)}: successfully mounted`);
    }
    return code;
  }
  let [src, target] = o.rest;
  if (o.has("L")) [src, target] = [`LABEL=${o.get("L")}`, src];
  if (o.has("U")) [src, target] = [`UUID=${o.get("U")}`, src];
  if (o.has("src")) src = o.get("src");
  if (o.has("tgt")) target = o.get("tgt");
  const remount = opts.split(",").includes("remount");
  if (remount) {
    const what = target ?? src ?? "";
    const real = c.fs.look(what) ? c.fs.real(what) : what;
    const m = [...fs.mounts].reverse().find((x) => x.target === real || x.source === what);
    if (!isRoot(c)) {
      c.err(`mount: ${what}: must be superuser to use mount.${DMESG}\n`);
      return 32;
    }
    if (!m) {
      c.err(`mount: ${what}: mount point not mounted or bad option.${DMESG}\n`);
      return 32;
    }
    // Sem mudança explícita, valem as opções do fstab.
    const extra = opts.split(",").filter((x) => x !== "remount");
    const base =
      extra.length === 0
        ? (rows.find((r) => r.target === m.target)?.opts ?? m.opts)
        : [m.opts, ...extra].join(",");
    const last = new Map<string, string>();
    for (const x of base.split(","))
      last.set(
        /^(ro|rw)$/.test(x)
          ? "rw"
          : /^(no)?(exec|suid|dev)$/.test(x)
            ? x.replace(/^no/, "")
            : /atime$/.test(x)
              ? "atime"
              : (x.split("=")[0] as string),
        x,
      );
    m.opts = kernelOpts(m.type, [...last.values()].join(","));
    return 0;
  }
  if (src !== undefined && target === undefined) {
    const real = c.fs.look(src) ? c.fs.real(src) : src;
    const b = dev(c, src);
    const row = rows.find(
      (r) => r.target === src || r.target === real || r.spec === src || (b && dev(c, r.spec) === b),
    );
    if (!row) {
      c.err(`mount: ${src}: can't find in /etc/fstab.\n`);
      return 1;
    }
    if (!isRoot(c) && !/(^|,)users?(,|$)/.test(row.opts)) {
      c.err(`mount: ${row.target}: must be superuser to use mount.${DMESG}\n`);
      return 32;
    }
    const e = attach(c, { ...row, opts: opts ? `${row.opts},${opts}` : row.opts });
    if (e) c.err(`${e.msg}\n`);
    return e?.code ?? 0;
  }
  if (src === undefined || target === undefined) {
    c.err("mount: bad usage\nTry 'mount --help' for more information.\n");
    return 1;
  }
  if (!isRoot(c)) {
    c.err(`mount: ${target}: must be superuser to use mount.${DMESG}\n`);
    return 32;
  }
  if (o.has("mkdir") && !c.fs.look(target)) c.fs.mkdirp(target);
  const e = attach(c, { spec: src, target, type: o.get("t") ?? "auto", opts });
  if (e) c.err(`${e.msg}\n`);
  else if (o.has("v")) c.say(`mount: ${src} mounted on ${target}.`);
  return e?.code ?? 0;
};
const umount: CommandFn = (c: Cmd) => {
  const o = c.opts("alfRvt:dnrA", {
    all: "a",
    lazy: "l",
    force: "f",
    recursive: "R",
    verbose: "v",
    "types:": "t",
  });
  const { fs, procs } = c.k;
  if (o.rest.length === 0 && !o.has("a")) {
    c.err("umount: bad usage\nTry 'umount --help' for more information.\n");
    return 1;
  }
  if (o.has("a"))
    c.limit(
      "`umount -a` desmonta tudo que der, até pastas do sistema. Aqui, desmonte uma de cada vez: `umount /mnt`.",
    );
  let code = 0;
  for (const what of o.rest) {
    const real = c.fs.look(what)?.kind === "d" ? c.fs.real(what) : what;
    const b = dev(c, what);
    const m = [...fs.mounts]
      .reverse()
      .find((x) => x.target === real || (b && deviceOf(c.k, x.source) === b));
    const bad = (s: string) => {
      c.err(`umount: ${what}: ${s}\n`);
      code = 32;
    };
    if (!m) {
      if (!c.fs.look(what)) bad("no mount point specified.");
      else bad("not mounted.");
      continue;
    }
    if (!isRoot(c)) {
      bad("must be superuser to unmount.");
      continue;
    }
    const inside = (p: string) => p === m.target || p.startsWith(`${m.target}/`);
    const nested = fs.mounts.filter((x) => x !== m && inside(x.target) && x.target !== m.target);
    const busy =
      m.target === "/" ||
      [...procs.values()].some((p) => p.state !== "Z" && inside(p.cwd)) ||
      (nested.length > 0 && !o.has("R"));
    if (busy && !o.has("l")) {
      bad("target is busy.");
      continue;
    }
    fs.mounts = fs.mounts.filter((x) => x !== m && !(o.has("R") && nested.includes(x)));
    if (o.has("v")) c.say(`umount: ${m.target} (${m.source}) unmounted`);
  }
  return code;
};
const mountpoint: CommandFn = (c: Cmd) => {
  const o = c.opts("qdx", { quiet: "q" });
  const p = o.rest[0];
  if (p === undefined) c.usage("bad usage");
  if (!c.fs.look(p)) {
    if (!o.has("q")) c.err(`mountpoint: ${p}: No such file or directory\n`);
    return 1;
  }
  const on = c.k.fs.mounts.some((m) => m.target === c.fs.real(p));
  if (!o.has("q")) c.say(`${p} is ${on ? "" : "not "}a mountpoint`);
  return on ? 0 : 32;
};
const findmnt: CommandFn = (c: Cmd) => {
  const o = c.opts("t:no:lrT:S:sxJDPNMO:RUuvmkaby:efcd:AiC", {
    "types:": "t",
    noheadings: "n",
    "output:": "o",
    list: "l",
    raw: "r",
    "target:": "T",
    "source:": "S",
    fstab: "s",
    verify: "x",
    json: "J",
    df: "D",
    pairs: "P",
    "mountpoint:": "M",
    kernel: "k",
    submounts: "R",
    "first-only": "f",
    verbose: "vv",
    real: "real",
    evaluate: "e",
    "options:": "O",
  });
  const { fs } = c.k;
  const { rows, errors } = fstab(c.k);
  if (o.has("x")) {
    let parse = 0;
    let err = 0;
    let warn = 0;
    for (const n of errors) {
      c.say(`findmnt: /etc/fstab: parse error at line ${n} -- ignored`);
      parse++;
    }
    for (const r of rows) {
      const bad: string[] = [];
      if (r.type !== "swap" && r.target !== "none") {
        const at = c.fs.look(r.target);
        if (!r.target.startsWith("/")) {
          bad.push("   [E] target specified without a leading slash");
          err++;
        } else if (!at) {
          const soft = /(^|,)(nofail|noauto)(,|$)/.test(r.opts);
          bad.push(
            `   [${soft ? "W" : "E"}] unreachable${soft ? "" : " on boot required"} target: No such file or directory`,
          );
          soft ? warn++ : err++;
        } else if (at.kind !== "d") {
          bad.push("   [E] target is not a directory");
          err++;
        }
      }
      if (!PSEUDO.test(r.type) && r.type !== "tmpfs" && !/^(nfs|cifs)/.test(r.type)) {
        const b = dev(c, r.spec);
        const file = !b && r.type === "swap" ? c.fs.look(r.spec) : undefined;
        if (!b && !file) {
          const soft = /(^|,)(nofail|noauto)(,|$)/.test(r.opts);
          bad.push(
            `   [${soft ? "W" : "E"}] unreachable${soft ? "" : " on boot required"} source: ${r.spec}${/^\w+=/.test(r.spec) ? "" : ": No such file or directory"}`,
          );
          soft ? warn++ : err++;
        } else if (b && !b.fs) {
          bad.push(`   [W] cannot detect on-disk filesystem type`);
          warn++;
        } else if (b && b.fs !== r.type && r.type !== "auto") {
          bad.push(`   [W] ${r.type} does not match with on-disk ${b.fs}`);
          warn++;
        }
      }
      if (!/^\d+$/.test(r.pass) || (r.target === "/" && r.pass !== "1" && r.pass !== "0")) {
        bad.push(`   [W] non-root filesystem required fsck pass: ${r.pass}`);
        warn++;
      }
      if (bad.length > 0) c.say(`${r.target}\n${bad.join("\n")}`);
    }
    if (parse + err + warn === 0) c.say("Success, no errors or warnings detected");
    else
      c.say(
        `\n${parse} parse error${parse === 1 ? "" : "s"}, ${err} error${err === 1 ? "" : "s"}, ${warn} warning${warn === 1 ? "" : "s"}`,
      );
    return err + parse > 0 ? 1 : 0;
  }
  let list: Mount[] = o.has("s")
    ? rows.map((r) => ({
        at: 0,
        root: 0,
        target: r.target,
        source: r.spec,
        type: r.type,
        opts: r.opts,
      }))
    : [...fs.mounts];
  let names = o.has("D")
    ? ["SOURCE", "FSTYPE", "SIZE", "USED", "AVAIL", "USE%", "TARGET"]
    : ["TARGET", "SOURCE", "FSTYPE", "OPTIONS"];
  const want = o.get("o");
  if (want)
    names = (want.startsWith("+") ? names.concat(want.slice(1).split(",")) : want.split(",")).map(
      (x) => x.toUpperCase(),
    );
  const { rest } = o;
  let filtered =
    o.has("l") || o.has("r") || o.has("s") || o.has("D") || o.has("P") || !names.includes("TARGET");
  if (o.has("D")) list = list.filter((m) => !PSEUDO.test(m.type));
  if (o.has("real")) list = list.filter((m) => m.source.startsWith("/dev/"));
  if (o.has("T")) {
    const p = o.get("T") as string;
    if (!c.fs.look(p)) return 1;
    list = [fs.mountOf(c.fs.real(p))];
    filtered = true;
  }
  if (o.has("t")) {
    const ts = (o.get("t") as string).split(",");
    list = list.filter((m) => ts.includes(m.type));
    filtered = true;
  }
  const what = o.get("S") ?? o.get("M") ?? rest[0];
  if (what !== undefined) {
    const b = dev(c, what);
    const real = c.fs.look(what) ? c.fs.real(what) : what;
    list = list.filter(
      (m) => m.target === real || m.source === what || (b && dev(c, m.source) === b),
    );
    if (rest[1]) list = list.filter((m) => m.target === rest[1]);
    filtered = !o.has("R");
  }
  if (list.length === 0) return 1;
  const field = (m: Mount, n: string, lead = ""): string => {
    const b = deviceOf(c.k, m.source);
    const u = () => usage(c.k, m);
    const F: Record<string, () => string> = {
      TARGET: () => lead + m.target,
      SOURCE: () => m.source,
      FSTYPE: () => m.type,
      OPTIONS: () => m.opts,
      "FS-OPTIONS": () => m.opts,
      UUID: () => b?.uuid ?? "",
      LABEL: () => b?.label ?? "",
      SIZE: () => short(u().total * 1024),
      USED: () => short(u().used * 1024),
      AVAIL: () => short(u().free * 1024),
      "USE%": () => `${Math.ceil((u().used * 100) / (u().used + u().free))}%`,
      PROPAGATION: () => "shared",
    };
    return F[n]?.() ?? c.fail(`unknown column: ${n}`);
  };
  if (o.has("J")) {
    c.say(
      JSON.stringify(
        {
          filesystems: list.map((m) =>
            Object.fromEntries(names.map((n) => [n.toLowerCase(), field(m, n)])),
          ),
        },
        null,
        3,
      ),
    );
    return 0;
  }
  if (o.has("P")) {
    for (const m of list) c.say(names.map((n) => `${n}="${field(m, n)}"`).join(" "));
    return 0;
  }
  const right = /^(SIZE|USED|AVAIL|USE%)$/;
  const cols = names.map((n) => ({ title: n, right: right.test(n) }));
  const out: string[][] = [];
  if (filtered) for (const m of list) out.push(names.map((n) => field(m, n)));
  else {
    const kidsOf = (m: Mount) =>
      list.filter(
        (x) =>
          x !== m &&
          (x.target.startsWith(m.target === "/" ? "/" : `${m.target}/`) || x.target === m.target) &&
          parentOf(x) === m,
      );
    const parentOf = (x: Mount): Mount | undefined => {
      let best: Mount | undefined;
      for (const m of list)
        if (
          m !== x &&
          list.indexOf(m) < list.indexOf(x) &&
          (x.target === m.target || x.target.startsWith(m.target === "/" ? "/" : `${m.target}/`)) &&
          (!best || m.target.length >= best.target.length)
        )
          best = m;
      return best;
    };
    const walk = (m: Mount, lead: string, next: string) => {
      out.push(names.map((n) => field(m, n, lead)));
      const ks = kidsOf(m);
      ks.forEach((x, i) => {
        walk(
          x,
          `${next}${i === ks.length - 1 ? "└─" : "├─"}`,
          `${next}${i === ks.length - 1 ? "  " : "│ "}`,
        );
      });
    };
    for (const m of list.filter((x) => !parentOf(x))) walk(m, "", "");
  }
  c.out(grid(cols, out, !o.has("n")));
  return 0;
};

export const DISK: Record<string, CommandFn> = {
  df,
  lsblk,
  blkid,
  mount,
  umount,
  mountpoint,
  findmnt,
};
