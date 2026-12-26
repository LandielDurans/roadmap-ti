// Discos: nós em /dev, sistemas de arquivos, ocupação e montagem. Usado por `df`, `mount`, `mkfs` e LVM.
import { Files, type Inode, type Mount } from "./fs";
import { builder } from "./image";
import type { Kernel } from "./kernel";
import type { Block } from "./system";

export const SECTOR = 512;
export const GiB = 1024 ** 3;

const root = (k: Kernel) =>
  new Files(k.fs, () => ({ cwd: "/", uid: 0, gid: 0, groups: [], umask: 0o022 }));
/** Caminho de um dispositivo como o `mount` mostra. */
export const nodeOf = (b: Block) => (b.type === "lvm" ? `/dev/mapper/${b.name}` : `/dev/${b.name}`);
/** `dados-web` do grupo `vg0` vira `vg0-dados--web`, como o device-mapper faz. */
export const lvName = (vg: string, lv: string) =>
  `${vg.replace(/-/g, "--")}-${lv.replace(/-/g, "--")}`;

/** Cria e tira os arquivos de /dev conforme os discos, partições e volumes que existem. */
export function syncDev(k: Kernel) {
  const b = builder(k.fs);
  const fs = root(k);
  for (const x of k.sys.blocks) {
    const path = x.type === "lvm" ? `/dev/dm-${x.minor}` : `/dev/${x.name}`;
    if (!fs.look(path, false)) {
      const n = b.dev(path, "b", 0o660, [x.major, x.minor], x.name, "disk");
      n.mtime = n.ctime = n.atime = k.now;
    }
  }
  const live = new Set(k.sys.blocks.filter((x) => x.type !== "lvm").map((x) => x.name));
  for (const f of fs.readdir("/dev"))
    if (/^sd[a-z]\d*$/.test(f) && !live.has(f)) fs.unlink(`/dev/${f}`);
    else if (
      /^dm-\d+$/.test(f) &&
      !k.sys.blocks.some((x) => x.type === "lvm" && f === `dm-${x.minor}`)
    )
      fs.unlink(`/dev/${f}`);
  const names = new Set<string>();
  const link = (path: string, to: string) => {
    if (fs.look(path, false)) return;
    const n = b.link(path, to);
    n.mtime = n.ctime = n.atime = k.now;
  };
  for (const vg of k.sys.vgs)
    for (const lv of vg.lvs) {
      const x = k.sys.blocks.find((y) => y.name === lvName(vg.name, lv.name));
      if (!x) continue;
      names.add(x.name);
      for (const [path, to] of [
        [`/dev/mapper/${x.name}`, `../dm-${x.minor}`],
        [`/dev/${vg.name}/${lv.name}`, `../dm-${x.minor}`],
      ] as const)
        link(path, to);
    }
  for (const f of fs.readdir("/dev/mapper"))
    if (f !== "control" && !names.has(f)) fs.unlink(`/dev/mapper/${f}`);
  for (const f of fs.readdir("/dev")) {
    const dir = `/dev/${f}`;
    if (fs.look(dir, false)?.kind !== "d") continue;
    const links = fs
      .readdir(dir)
      .filter((x) => fs.look(`${dir}/${x}`, false)?.data.startsWith("../dm-"));
    if (f === "mapper" || links.length === 0) {
      if (
        f !== "mapper" &&
        f !== "shm" &&
        f !== "pts" &&
        f !== "disk" &&
        fs.readdir(dir).length === 0
      )
        fs.rmdir(dir);
      continue;
    }
    const vg = k.sys.vgs.find((v) => v.name === f);
    for (const x of links) if (!vg?.lvs.some((l) => l.name === x)) fs.unlink(`${dir}/${x}`);
    if (fs.readdir(dir).length === 0) fs.rmdir(dir);
  }
  for (const [kind, key] of [
    ["by-uuid", "uuid"],
    ["by-label", "label"],
    ["by-partuuid", "partuuid"],
  ] as const) {
    const dir = `/dev/disk/${kind}`;
    if (!fs.isDir(dir)) {
      if (!k.sys.blocks.some((x) => x[key])) continue;
      b.dir(dir);
    }
    const want = new Map(
      k.sys.blocks.flatMap((x) =>
        x[key]
          ? [[x[key], `../../${x.type === "lvm" ? `dm-${x.minor}` : x.name}`] as [string, string]]
          : [],
      ),
    );
    for (const f of fs.readdir(dir)) if (!want.has(f)) fs.unlink(`${dir}/${f}`);
    for (const [name, to] of want) link(`${dir}/${name}`, to);
  }
}

/** Acha o dispositivo por caminho, link, `UUID=` ou `LABEL=`. */
export function deviceOf(k: Kernel, spec: string, cwd = "/"): Block | undefined {
  const m = /^(UUID|LABEL|PARTUUID)=(.*)$/.exec(spec);
  if (m) {
    const key = (m[1] as string).toLowerCase() as "uuid" | "label" | "partuuid";
    const v = (m[2] as string).replace(/^"(.*)"$/, "$1");
    return k.sys.blocks.find((b) => b[key] === v);
  }
  const fs = new Files(k.fs, () => ({ cwd, uid: 0, gid: 0, groups: [], umask: 0 }));
  const n = fs.look(spec);
  if (n?.kind !== "b" || !n.rdev) return undefined;
  return k.sys.blocks.find((b) => b.major === n.rdev?.[0] && b.minor === n.rdev?.[1]);
}

/** Grava um sistema de arquivos novo: raiz vazia, UUID novo. */
export function format(k: Kernel, b: Block, type: string, label?: string, uuid?: string) {
  const n = k.fs.make("d", 0o755, 0, 0);
  n.nlink = 2;
  const n0 = k.sys.uuid(`${b.name}:${type}:${k.now}:${k.sys.rand()}`);
  Object.assign(b, {
    fs: type,
    uuid: uuid ?? (type === "vfat" ? n0.slice(0, 9).toUpperCase() : n0),
    label,
    root: n.ino,
    table: undefined,
    fsSize: b.size,
    used: type === "xfs" ? Math.round(b.size / 1024 / 51) : type === "vfat" ? 4 : 0,
  });
  if (type.startsWith("ext")) {
    const lost = k.fs.make("d", 0o700, 0, 0);
    lost.size = 16384;
    n.kids?.set("lost+found", lost.ino);
    n.nlink++;
  }
  syncDev(k);
}
/** Apaga a assinatura do dispositivo. */
export function wipe(b: Block) {
  for (const key of ["fs", "uuid", "label", "root", "table", "fsSize", "used"] as const)
    delete b[key];
}

/** Ocupação de um sistema de arquivos, em KiB e em inodes. */
export function usage(k: Kernel, m: Mount) {
  const seen = new Set<number>();
  const covered = new Set(k.fs.mounts.filter((x) => x !== m).map((x) => x.root));
  let kb = 0;
  let inodes = 0;
  const walk = (n: Inode) => {
    if (seen.has(n.ino)) return;
    seen.add(n.ino);
    inodes++;
    kb += k.fs.blocks(n);
    for (const kid of n.kids?.values() ?? []) {
      const x = k.fs.inodes.get(kid);
      if (x && !covered.has(kid)) walk(x);
    }
  };
  const top = k.fs.inodes.get(m.root);
  if (top) walk(top);
  // Apagar o nome não libera o espaço enquanto um programa mantém o arquivo aberto.
  for (const n of k.orphans()) if (k.fs.mountOf(n.was ?? "/").root === m.root) walk(n);
  const b = deviceOf(k, m.source);
  if (!b) {
    const size = /size=(\d+)k/.exec(m.opts);
    const pct = /size=(\d+)([mMgG])/.exec(m.opts);
    const total = size
      ? Number(size[1])
      : pct
        ? Number(pct[1]) * (/g/i.test(pct[2] ?? "") ? 1024 ** 2 : 1024)
        : 1007168;
    const used = m.target === "/run" ? Math.max(1108, kb - 4) : Math.max(0, kb - 4);
    return { total, used, free: Math.max(0, total - used), itotal: 251792, iused: inodes };
  }
  const size = (b.fsSize ?? b.size) / 1024;
  if (b.fs === "xfs") {
    const total = Math.floor(size - 65536);
    const used = (b.used ?? 0) + kb;
    return {
      total,
      used,
      free: Math.max(0, total - used),
      itotal: Math.floor(size / 2),
      iused: inodes + 2,
    };
  }
  if (b.fs === "vfat") {
    const total = Math.floor(size * 0.998);
    const used = 4 + kb;
    return { total, used, free: Math.max(0, total - used), itotal: 0, iused: 0 };
  }
  const journal =
    size > 32 * 1024 ** 2
      ? 262_144
      : size > 4 * 1024 ** 2
        ? 65_536
        : size > 512 * 1024
          ? 16_384
          : 4096;
  const total = Math.floor(size - size / 64 - journal - size * 0.0036);
  // A raiz do sistema tem muito mais arquivos do que a imagem guarda: `used` cobre o resto.
  const used = (b.used ?? 0) + (b.name === "sda2" ? kb : Math.max(24, kb + 4));
  const reserved = Math.floor(size * (b.reserved ?? 0.05));
  return {
    total,
    used,
    free: Math.max(0, total - used - reserved),
    itotal: Math.floor(size / 16),
    iused: inodes + (b.name === "sda2" ? 82_104 : 9),
  };
}

export interface FstabLine {
  spec: string;
  target: string;
  type: string;
  opts: string;
  dump: string;
  pass: string;
  n: number;
}
export function fstab(k: Kernel): { rows: FstabLine[]; errors: number[] } {
  const rows: FstabLine[] = [];
  const errors: number[] = [];
  const text = root(k).look("/etc/fstab")?.data ?? "";
  for (const [i, raw] of text.split("\n").entries()) {
    const l = raw.trim();
    if (l === "" || l.startsWith("#")) continue;
    const [spec = "", target, type, opts = "defaults", dump = "0", pass = "0"] = l.split(/\s+/);
    if (!target || !type) {
      errors.push(i + 1);
      continue;
    }
    rows.push({ spec, target: target.replace(/\\040/g, " "), type, opts, dump, pass, n: i + 1 });
  }
  return { rows, errors };
}
export const PSEUDO =
  /^(proc|sysfs|devtmpfs|devpts|cgroup2?|securityfs|tracefs|debugfs|bpf|mqueue|hugetlbfs|configfs|pstore|fusectl)$/;

/** Opções como o kernel as guarda: `defaults` some, `ro` ocupa o lugar de `rw`. */
export function kernelOpts(type: string, given: string): string {
  const out = new Map<string, string>([["rw", "rw"]]);
  if (type !== "tmpfs") out.set("atime", "relatime");
  for (const o of given.split(",")) {
    if (
      /^(defaults|auto|noauto|nofail|user|users|nouser|_netdev|exec|suid|dev|async|owner|group|x-.*|loop|bind|remount|)$/.test(
        o,
      )
    ) {
      if (/^(user|users)$/.test(o)) for (const x of ["nosuid", "nodev", "noexec"]) out.set(x, x);
      if (o === "exec" || o === "suid" || o === "dev") out.delete(`no${o}`);
      continue;
    }
    if (o === "ro" || o === "rw") out.set("rw", o);
    else if (/^(no|rel|strict|lazy)atime$/.test(o)) out.set("atime", o);
    else
      out.set(
        o.split("=")[0] as string,
        o.replace(
          /^size=(\d+)([mMgG])$/,
          (_, n: string, u: string) => `size=${Number(n) * (/g/i.test(u) ? 1024 ** 2 : 1024)}k`,
        ),
      );
  }
  // Ordem do kernel: rw, segurança, tempo, resto.
  const first = ["rw", "nosuid", "nodev", "noexec", "atime"].flatMap((x) =>
    out.has(x) ? [out.get(x) as string] : [],
  );
  const rest = [...out]
    .filter(([x]) => !["rw", "nosuid", "nodev", "noexec", "atime"].includes(x))
    .map(([, v]) => v);
  return [
    ...first,
    ...rest,
    ...(type === "xfs" ? ["attr2", "inode64", "logbufs=8", "logbsize=32k", "noquota"] : []),
    ...(type === "tmpfs" ? ["inode64"] : []),
  ].join(",");
}
