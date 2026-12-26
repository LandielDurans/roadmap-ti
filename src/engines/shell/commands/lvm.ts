// LVM: discos físicos, grupos e volumes lógicos.
import { type Cmd, type CommandFn, parseSize } from "../cmd";
import type { Co } from "../kernel";
import { deviceOf, lvName, nodeOf, syncDev, wipe } from "../storage";
import type { Block, VolumeGroup } from "../system";
import { grid } from "./disk";

/** Extensão física: 4 MiB, o padrão. */
const PE = 4 * 1024 ** 2;
const dev = (c: Cmd, s: string) => deviceOf(c.k, s, c.p.cwd);
const block = (c: Cmd, name: string) => c.k.sys.blocks.find((b) => b.name === name);
const pvExtents = (b: Block) => Math.floor((b.size - 1024 ** 2) / PE);
const total = (c: Cmd, v: VolumeGroup) =>
  v.pvs.reduce((n, p) => n + pvExtents(block(c, p) as Block), 0);
const used = (v: VolumeGroup) => v.lvs.reduce((n, l) => n + l.extents, 0);
const free = (c: Cmd, v: VolumeGroup) => total(c, v) - used(v);
/** Extensões ocupadas em cada disco, na ordem em que entraram no grupo. */
const usedOn = (c: Cmd, v: VolumeGroup, pv: string): number => {
  let left = used(v);
  for (const p of v.pvs) {
    const n = Math.min(left, pvExtents(block(c, p) as Block));
    if (p === pv) return n;
    left -= n;
  }
  return 0;
};
/** "<10.00g": o `<` avisa que o valor foi arredondado para cima. */
const sz = (n: number): string => {
  if (n === 0) return "0 ";
  let u = 0;
  let v = n;
  while (v >= 1024 && u < 4) {
    v /= 1024;
    u++;
  }
  const r = v.toFixed(2);
  return `${Number(r) > v + 1e-9 ? "<" : ""}${r}${"bkmgt"[u]}`;
};
const big = (n: number): string => {
  const s = sz(n);
  return s === "0 "
    ? "0   "
    : s.replace(
        /([bkmgt])$/,
        (_, u: string) => ` ${{ b: "B", k: "KiB", m: "MiB", g: "GiB", t: "TiB" }[u]}`,
      );
};
const only = (c: Cmd, run: CommandFn): CommandFn =>
  function* (x: Cmd): Co {
    void c;
    if (!x.root) {
      x.err(
        "  WARNING: Running as a non-root user. Functionality may be unavailable.\n  /run/lock/lvm/P_global:aux: open failed: Permission denied\n",
      );
      return 5;
    }
    const r = run(x);
    return typeof r === "object" && r !== null ? yield* r as Co : ((r as number | undefined) ?? 0);
  };
const cmd =
  (run: CommandFn): CommandFn =>
  (x: Cmd) =>
    (only(x, run) as (c: Cmd) => Co)(x);
const vgOf = (c: Cmd, name: string): VolumeGroup | undefined =>
  c.k.sys.vgs.find((v) => v.name === name.replace(/^\/dev\//, "").replace(/\/$/, ""));
const missingVg = (c: Cmd, name: string) => {
  c.err(`  Volume group "${name}" not found\n  Cannot process volume group ${name}\n`);
  return 5;
};
interface Lv {
  vg: VolumeGroup;
  lv: VolumeGroup["lvs"][number];
  b: Block;
}
/** Acha o volume por `vg/lv`, `/dev/vg/lv` ou `/dev/mapper/vg-lv`. */
function lvOf(c: Cmd, s: string): Lv | undefined {
  const b = s.startsWith("/") ? dev(c, s) : undefined;
  const [g, l] = s.replace(/^\/dev\//, "").split("/");
  for (const vg of c.k.sys.vgs)
    for (const lv of vg.lvs) {
      const x = block(c, lvName(vg.name, lv.name)) as Block;
      if (b ? b === x : vg.name === g && lv.name === l) return { vg, lv, b: x };
    }
  return undefined;
}
const missingLv = (c: Cmd, s: string) => {
  const [g = "", l] = s.replace(/^\/dev\//, "").split("/");
  if (!vgOf(c, g)) return missingVg(c, g);
  c.err(
    l
      ? `  Failed to find logical volume "${g}/${l}"\n`
      : `  Please specify a logical volume path.\n`,
  );
  return 5;
};
const mounted = (c: Cmd, b: Block) =>
  c.k.fs.mounts.some((m) => dev(c, m.source) === b) ||
  c.k.sys.swaps.some((s) => dev(c, s.name) === b);
const uid = (c: Cmd, s: string) => {
  const u = [0, 1].map((i) => c.k.sys.uuid(`${s}:${i}`).replace(/-/g, "")).join("");
  return u.replace(/^(.{6})(.{4})(.{4})(.{4})(.{4})(.{4})(.{6}).*$/, "$1-$2-$3-$4-$5-$6-$7");
};

const makePv = (c: Cmd, f: string): Block | undefined => {
  const b = dev(c, f);
  if (!b) {
    c.err(
      c.fs.look(f)
        ? `  Cannot use ${f}: device is not a block device\n`
        : `  No device found for ${f}.\n`,
    );
    return undefined;
  }
  if (b.table) {
    c.err(`  Cannot use ${f}: device is partitioned\n`);
    return undefined;
  }
  if (mounted(c, b)) {
    c.err(
      `  Can't open ${f} exclusively.  Mounted filesystem?\n  Can't open ${f} exclusively.  Mounted filesystem?\n`,
    );
    return undefined;
  }
  const v = c.k.sys.vgs.find((x) => x.pvs.includes(b.name));
  if (v) {
    c.err(
      `  Can't initialize physical volume "${f}" of volume group "${v.name}" without -ff\n  ${f}: physical volume not initialized.\n`,
    );
    return undefined;
  }
  return b;
};
const sign = function* (c: Cmd, b: Block, f: string, yes: boolean): Co<boolean> {
  if (b.fs && b.fs !== "LVM2_member") {
    if (!yes) {
      const a = yield* c.ask(
        `WARNING: ${b.fs} signature detected on ${f} at offset 1080. Wipe it? [y/n]: `,
      );
      if (!/^y/i.test(a ?? "")) {
        c.err(`  Aborted wiping of ${b.fs}.\n  1 existing signature left on the device.\n`);
        return false;
      }
    }
    c.say(`  Wiping ${b.fs} signature on ${f}.`);
    wipe(b);
  }
  b.fs = "LVM2_member";
  b.uuid = uid(c, `pv:${b.name}:${c.now}`);
  syncDev(c.k);
  return true;
};
const pvcreate: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "fyvqu:",
    { force: "f", yes: "y" },
    "--dataalignment --metadatasize --restorefile --norestorefile",
  );
  if (o.rest.length === 0) {
    c.err(
      "  No command with matching syntax recognised.  Run 'pvcreate --help' for more information.\n",
    );
    return 3;
  }
  let code = 0;
  for (const f of o.rest) {
    const b = makePv(c, f);
    if (!b || !(yield* sign(c, b, f, o.has("y") || o.has("f")))) {
      code = 5;
      continue;
    }
    c.say(`  Physical volume "${f}" successfully created.`);
  }
  return code;
};
const pvremove: CommandFn = (c: Cmd) => {
  const o = c.opts("fy", {});
  let code = 0;
  for (const f of o.rest) {
    const b = dev(c, f);
    const v = b && c.k.sys.vgs.find((x) => x.pvs.includes(b.name));
    if (v) {
      c.err(
        `  PV ${f} is used by VG ${v.name} so please use vgreduce first.\n  (If you are certain you need pvremove, then confirm by using --force twice.)\n  ${f}: physical volume label not removed.\n`,
      );
      code = 5;
    } else if (b?.fs !== "LVM2_member") {
      c.err(`  No PV found on device ${f}.\n`);
      code = 5;
    } else {
      wipe(b);
      syncDev(c.k);
      c.say(`  Labels on physical volume "${f}" successfully wiped.`);
    }
  }
  return code;
};
/** Junta discos a um grupo, criando o disco físico quando ainda não existe. */
const join = function* (c: Cmd, list: string[], yes: boolean): Co<string[] | undefined> {
  const out: string[] = [];
  for (const f of list) {
    const b = dev(c, f);
    const v = b && c.k.sys.vgs.find((x) => x.pvs.includes(b.name));
    if (v) {
      c.err(
        `  Physical volume '${f}' is already in volume group '${v.name}'\n  Unable to add physical volume '${f}' to volume group '${v.name}'\n  ${f}: physical volume not initialized.\n`,
      );
      return undefined;
    }
    if (b?.fs !== "LVM2_member") {
      const p = makePv(c, f);
      if (!p || !(yield* sign(c, p, f, yes))) return undefined;
      c.say(`  Physical volume "${f}" successfully created.`);
    }
    out.push((b as Block).name);
  }
  return out;
};
const vgcreate: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("fys:v", { yes: "y", "physicalextentsize:": "s" });
  const [name, ...pvs] = o.rest;
  if (!name || pvs.length === 0) {
    c.err(
      name
        ? "  Please enter physical volume name(s)\n"
        : "  No command with matching syntax recognised.  Run 'vgcreate --help' for more information.\n",
    );
    return 3;
  }
  if (o.has("s") && parseSize((o.get("s") as string).toUpperCase()) !== PE)
    c.limit("Aqui a extensão física tem sempre 4 MiB, o valor padrão. Tire o `-s`.");
  if (vgOf(c, name)) {
    c.err(`  A volume group called ${name} already exists.\n`);
    return 5;
  }
  if (!/^[\w+.][\w+.-]*$/.test(name) || c.k.fs.root.kids?.get("dev") === undefined) {
    c.err(
      `  Name contains invalid character, valid set includes: [a-zA-Z0-9.-_+].\n  New volume group name "${name}" is invalid.\n`,
    );
    return 3;
  }
  const list = yield* join(c, pvs, o.has("y"));
  if (!list) return 5;
  c.k.sys.vgs.push({ name, pvs: list, lvs: [], uuid: uid(c, `vg:${name}:${c.now}`) });
  syncDev(c.k);
  c.say(`  Volume group "${name}" successfully created`);
  return 0;
};
const vgextend: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("fyv", { yes: "y" });
  const [name = "", ...pvs] = o.rest;
  const v = vgOf(c, name);
  if (!v) return missingVg(c, name);
  const list = yield* join(c, pvs, o.has("y"));
  if (!list) return 5;
  v.pvs.push(...list);
  c.say(`  Volume group "${v.name}" successfully extended`);
  return 0;
};
const vgreduce: CommandFn = (c: Cmd) => {
  const o = c.opts("ay", {});
  const [name = "", ...pvs] = o.rest;
  const v = vgOf(c, name);
  if (!v) return missingVg(c, name);
  for (const f of pvs) {
    const b = dev(c, f);
    if (!b || !v.pvs.includes(b.name)) {
      c.err(`  Physical Volume "${f}" not found in Volume Group "${v.name}".\n`);
      return 5;
    }
    if (usedOn(c, v, b.name) > 0) {
      c.err(`  Physical volume "${f}" still in use\n`);
      return 5;
    }
    if (v.pvs.length === 1) {
      c.err(`  Can't remove final physical volume "${f}" from volume group "${v.name}"\n`);
      return 5;
    }
    v.pvs = v.pvs.filter((p) => p !== b.name);
    c.say(`  Removed "${f}" from volume group "${v.name}"`);
  }
  return 0;
};
const dropLv = (c: Cmd, x: Lv) => {
  x.vg.lvs = x.vg.lvs.filter((l) => l !== x.lv);
  c.k.sys.blocks = c.k.sys.blocks.filter((b) => b !== x.b);
  syncDev(c.k);
};
const vgremove: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("fy", { force: "f", yes: "y" });
  const v = vgOf(c, o.rest[0] ?? "");
  if (!v) return missingVg(c, o.rest[0] ?? "");
  const yes = o.has("f") || o.has("y");
  if (v.lvs.length > 0) {
    if (
      !yes &&
      !/^y/i.test(
        (yield* c.ask(
          `Do you really want to remove volume group "${v.name}" containing ${v.lvs.length} logical volumes? [y/n]: `,
        )) ?? "",
      )
    ) {
      c.say(`  Volume group "${v.name}" not removed`);
      return 5;
    }
    for (const lv of [...v.lvs]) {
      const x = lvOf(c, `${v.name}/${lv.name}`) as Lv;
      if (mounted(c, x.b)) {
        c.err(`  Logical volume ${v.name}/${lv.name} contains a filesystem in use.\n`);
        return 5;
      }
      dropLv(c, x);
      c.say(`  Logical volume "${lv.name}" successfully removed.`);
    }
  }
  c.k.sys.vgs = c.k.sys.vgs.filter((x) => x !== v);
  syncDev(c.k);
  c.say(`  Volume group "${v.name}" successfully removed`);
  return 0;
};
/** "10G" com `-L`, "100%FREE" com `-l`: em extensões. `+` soma ao que há. */
function extents(
  c: Cmd,
  v: VolumeGroup,
  o: { get(n: string): string | undefined },
  now: number,
): number | undefined {
  const L = o.get("L");
  const l = o.get("l");
  const m = /^([+-]?)(.*)$/.exec((L ?? l ?? "") as string) as RegExpExecArray;
  let n: number;
  if (L !== undefined) {
    const bytes = parseSize(
      (m[2] as string)
        .replace(/^([\d.]+)$/, "$1M")
        .replace(/[kmgt]b?$/i, (x) => (x[0] as string).toUpperCase()),
    );
    if (Number.isNaN(bytes)) {
      c.err(`  Invalid argument for --size: ${L}\n  Error during parsing of command line.\n`);
      return undefined;
    }
    n = Math.ceil(bytes / PE);
    if (bytes % PE !== 0)
      c.say(`  Rounding size to boundary between physical extents: ${big(n * PE)}.`);
  } else {
    const p = /^(\d+)(?:%(FREE|VG|PVS|ORIGIN|LV))?$/i.exec(m[2] as string);
    if (!p) {
      c.err(`  Invalid argument for --extents: ${l}\n  Error during parsing of command line.\n`);
      return undefined;
    }
    const base = p[2]?.toUpperCase() === "FREE" ? free(c, v) : total(c, v);
    n = p[2] ? Math.floor((Number(p[1]) / 100) * base) : Number(p[1]);
    // `-l 100%FREE` sem o sinal, ao estender, é "todo o espaço livre" como tamanho final.
  }
  return m[1] === "+" ? now + n : m[1] === "-" ? now - n : n;
}
const lvcreate: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("L:l:n:ysT:i:m:Wz:C:p:V:r:a:", {
    "size:": "L",
    "extents:": "l",
    "name:": "n",
    yes: "y",
    snapshot: "s",
    "type:": "type",
    "stripes:": "i",
    "mirrors:": "m",
    "wipesignatures:": "ws",
  });
  if (
    o.has("s") ||
    o.has("T") ||
    o.has("i") ||
    o.has("m") ||
    (o.has("type") && o.get("type") !== "linear")
  )
    c.unsupported(
      "Esse tipo de volume no `lvcreate`",
      "Cria instantâneos, volumes finos, espelhos ou faixas.",
      "Aqui os volumes são lineares: `lvcreate -L 2G -n dados vg0`.",
    );
  const v = vgOf(c, o.rest[0] ?? "");
  if (!o.rest[0]) {
    c.err("  Please provide a volume group name\n");
    return 3;
  }
  if (!v) return missingVg(c, o.rest[0]);
  if (!o.has("L") && !o.has("l")) {
    c.err(
      "  No command with matching syntax recognised.  Run 'lvcreate --help' for more information.\n",
    );
    return 3;
  }
  let i = 0;
  while (v.lvs.some((l) => l.name === `lvol${i}`)) i++;
  const name = o.get("n") ?? `lvol${i}`;
  if (v.lvs.some((l) => l.name === name)) {
    c.err(`  Logical Volume "${name}" already exists in volume group "${v.name}"\n`);
    return 5;
  }
  const n = extents(c, v, o, 0);
  if (n === undefined) return 3;
  if (n <= 0 || n > free(c, v)) {
    if (n <= 0) c.err("  Unable to create new logical volume with no extents.\n");
    else
      c.err(
        `  Volume group "${v.name}" has insufficient free space (${free(c, v)} extents): ${n} required.\n`,
      );
    return 5;
  }
  v.lvs.push({ name, extents: n });
  let minor = 0;
  while (c.k.sys.blocks.some((b) => b.type === "lvm" && b.minor === minor)) minor++;
  c.k.sys.blocks.push({
    name: lvName(v.name, name),
    size: n * PE,
    type: "lvm",
    parent: v.pvs[0],
    major: 252,
    minor,
  });
  syncDev(c.k);
  c.say(`  Logical volume "${name}" created.`);
  return 0;
};
/** Muda o tamanho e, com `-r`, o sistema de arquivos junto. */
const resize = (mode: "extend" | "reduce" | "any"): CommandFn =>
  function* (c: Cmd): Co {
    const o = c.opts("L:l:rfyn", {
      "size:": "L",
      "extents:": "l",
      resizefs: "r",
      force: "f",
      yes: "y",
    });
    const x = lvOf(c, o.rest[0] ?? "");
    if (!x) return missingLv(c, o.rest[0] ?? "");
    const { vg, lv, b } = x;
    const now = lv.extents;
    if (!o.has("L") && !o.has("l")) {
      c.err(
        "  No command with matching syntax recognised.\n  Please specify either size or extents.\n",
      );
      return 3;
    }
    const n = extents(c, vg, o, now);
    if (n === undefined) return 3;
    const full = `${vg.name}/${lv.name}`;
    if (n === now) {
      c.err(`  New size (${n} extents) matches existing size (${now} extents).\n`);
      return 5;
    }
    if ((mode === "extend" && n < now) || (mode === "reduce" && n > now)) {
      c.err(
        `  New size given (${n} extents) not ${mode === "extend" ? "larger" : "less"} than existing size (${now} extents)\n`,
      );
      return 5;
    }
    if (n - now > free(c, vg)) {
      c.err(
        `  Insufficient free space: ${n - now} extents needed, but only ${free(c, vg)} available\n`,
      );
      return 5;
    }
    const ext = b.fs?.startsWith("ext") === true;
    const live = c.k.fs.mounts.some((m) => dev(c, m.source) === b);
    if (n < now) {
      if (n <= 0) {
        c.err("  New size of 0 not permitted\n");
        return 3;
      }
      if (b.fs === "xfs" && o.has("r")) {
        c.err(
          "  File system reduce is not supported on xfs.\n  Filesystem check failed.\n".replace(
            "  Filesystem check failed.\n",
            "",
          ),
        );
        return 5;
      }
      if (!o.has("r") && (b.fsSize ?? 0) > n * PE && b.fs) {
        c.say(
          `  WARNING: Reducing active${live ? " and open" : ""} logical volume to ${big(n * PE)}.\n  THIS MAY DESTROY YOUR DATA (filesystem etc.)`,
        );
        const a =
          o.has("f") || o.has("y")
            ? "y"
            : yield* c.ask(`Do you really want to reduce ${full}? [y/n]: `);
        if (!/^y/i.test(a ?? "")) {
          c.err(`  Logical volume ${full} NOT reduced.\n`);
          return 5;
        }
        // Cortou por cima do sistema de arquivos: ele não monta mais.
        wipe(b);
      } else if (live && ext && o.has("r")) {
        const a = o.has("y")
          ? "y"
          : yield* c.ask(
              `Do you want to unmount "${c.k.fs.mounts.find((m) => dev(c, m.source) === b)?.target}" ? [Y|n] `,
            );
        if (!/^(y.*)?$/i.test(a ?? "n")) return 5;
      }
    }
    lv.extents = n;
    b.size = n * PE;
    if (o.has("r") && (ext || b.fs === "xfs")) b.fsSize = b.size;
    c.say(
      `  Size of logical volume ${full} changed from ${big(now * PE)} (${now} extents) to ${big(n * PE)} (${n} extents).\n  Logical volume ${full} successfully resized.`,
    );
    if (o.has("r") && ext)
      c.say(
        `resize2fs 1.47.0 (5-Feb-2023)\nThe filesystem on ${nodeOf(b)} is now ${b.size / 4096} (4k) blocks long.\n`,
      );
    if (o.has("r") && b.fs === "xfs")
      c.say(`data blocks changed from ${(now * PE) / 4096} to ${b.size / 4096}`);
    return 0;
  };
const lvremove: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("fy", { force: "f", yes: "y" });
  let code = 0;
  for (const s of o.rest) {
    const x = lvOf(c, s);
    if (!x) {
      code = missingLv(c, s);
      continue;
    }
    if (mounted(c, x.b)) {
      c.err(`  Logical volume ${x.vg.name}/${x.lv.name} contains a filesystem in use.\n`);
      code = 5;
      continue;
    }
    if (!o.has("f") && !o.has("y")) {
      const a = yield* c.ask(
        `Do you really want to remove active logical volume ${x.vg.name}/${x.lv.name}? [y/n]: `,
      );
      if (!/^y/i.test(a ?? "")) {
        c.say(`  Logical volume ${x.vg.name}/${x.lv.name} not removed.`);
        code = 5;
        continue;
      }
    }
    dropLv(c, x);
    c.say(`  Logical volume "${x.lv.name}" successfully removed.`);
  }
  return code;
};
const rename: CommandFn = (c: Cmd) => {
  const list = [...c.args].filter((a) => !a.startsWith("-"));
  if (c.name === "vgrename") {
    const v = vgOf(c, list[0] ?? "");
    const to = list[1];
    if (!v || !to) return missingVg(c, list[0] ?? "");
    for (const l of v.lvs) (block(c, lvName(v.name, l.name)) as Block).name = lvName(to, l.name);
    c.say(`  Volume group "${v.name}" successfully renamed to "${to}"`);
    v.name = to;
  } else {
    const [from, to] =
      list.length === 3
        ? [`${list[0]}/${list[1]}`, list[2]]
        : [list[0] ?? "", list[1]?.replace(/^.*\//, "")];
    const x = lvOf(c, from);
    if (!x || !to) return missingLv(c, from);
    c.say(`  Renamed "${x.lv.name}" to "${to}" in volume group "${x.vg.name}"`);
    x.lv.name = to;
    x.b.name = lvName(x.vg.name, to);
  }
  syncDev(c.k);
  return 0;
};

// ---------- Consulta ----------
const indent = (s: string) => s.replace(/^(?=.)/gm, "  ");
const OPTS = "vo:ahsS:O:" as const;
const LONG = {
  "options:": "o",
  noheadings: "nh",
  "units:": "u",
  nosuffix: "ns",
  "separator:": "sep",
  segments: "seg",
  all: "a",
};
function report(
  c: Cmd,
  o: ReturnType<Cmd["opts"]>,
  def: string[],
  F: Record<string, { title: string; right?: boolean }>,
  rows: Record<string, string>[],
) {
  if (rows.length === 0) return;
  const want = o.get("o");
  const names = want
    ? want.startsWith("+")
      ? def.concat(want.slice(1).split(","))
      : want.split(",")
    : def;
  for (const n of names)
    if (!F[n]) {
      c.err(`  Unrecognised field: ${n}\n`);
      return;
    }
  const fix = (n: string, v: string) => {
    if (!o.has("u") || !/(size|free|used)$/.test(n)) return v;
    const raw = /^<?([\d.]+)([bkmgt])/.exec(v);
    if (!raw) return v;
    const bytes = Number(raw[1]) * 1024 ** "bkmgt".indexOf(raw[2] as string);
    const u = (o.get("u") as string).toLowerCase();
    const p = "bkmgt".indexOf(u);
    return p < 0
      ? v
      : `${u === "b" ? Math.round(bytes) : (bytes / 1024 ** p).toFixed(2)}${o.has("ns") ? "" : u.toUpperCase() === "B" ? "B" : u}`;
  };
  c.out(
    indent(
      grid(
        names.map((n) => F[n] as { title: string }),
        rows.map((r) => names.map((n) => fix(n, r[n] ?? ""))),
        !o.has("nh"),
      ),
    ),
  );
}
const pvs: CommandFn = (c: Cmd) => {
  const o = c.opts(OPTS, LONG);
  const list = c.k.sys.blocks.filter(
    (b) => b.fs === "LVM2_member" && (o.rest.length === 0 || o.rest.some((f) => dev(c, f) === b)),
  );
  for (const f of o.rest)
    if (dev(c, f)?.fs !== "LVM2_member") c.err(`  Failed to find physical volume "${f}".\n`);
  report(
    c,
    o,
    ["pv_name", "vg_name", "pv_fmt", "pv_attr", "pv_size", "pv_free"],
    {
      pv_name: { title: "PV" },
      vg_name: { title: "VG" },
      pv_fmt: { title: "Fmt" },
      pv_attr: { title: "Attr" },
      pv_size: { title: "PSize", right: true },
      pv_free: { title: "PFree", right: true },
      pv_used: { title: "Used", right: true },
      pv_uuid: { title: "PV UUID" },
    },
    list.map((b) => {
      const v = c.k.sys.vgs.find((x) => x.pvs.includes(b.name));
      const n = v ? pvExtents(b) * PE : b.size;
      const u = v ? usedOn(c, v, b.name) * PE : 0;
      return {
        pv_name: nodeOf(b),
        vg_name: v?.name ?? "",
        pv_fmt: "lvm2",
        pv_attr: v ? "a--" : "---",
        pv_size: sz(n),
        pv_free: sz(n - u),
        pv_used: sz(u),
        pv_uuid: b.uuid ?? "",
      };
    }),
  );
  return 0;
};
const vgs: CommandFn = (c: Cmd) => {
  const o = c.opts(OPTS, LONG);
  let code = 0;
  for (const n of o.rest) if (!vgOf(c, n)) code = missingVg(c, n);
  report(
    c,
    o,
    ["vg_name", "pv_count", "lv_count", "snap_count", "vg_attr", "vg_size", "vg_free"],
    {
      vg_name: { title: "VG" },
      pv_count: { title: "#PV", right: true },
      lv_count: { title: "#LV", right: true },
      snap_count: { title: "#SN", right: true },
      vg_attr: { title: "Attr" },
      vg_size: { title: "VSize", right: true },
      vg_free: { title: "VFree", right: true },
      vg_uuid: { title: "VG UUID" },
      vg_extent_size: { title: "Ext", right: true },
      vg_free_count: { title: "Free", right: true },
      vg_extent_count: { title: "#Ext", right: true },
      pv_name: { title: "PV" },
    },
    c.k.sys.vgs
      .filter((v) => o.rest.length === 0 || o.rest.some((n) => vgOf(c, n) === v))
      .map((v) => ({
        vg_name: v.name,
        pv_count: String(v.pvs.length),
        lv_count: String(v.lvs.length),
        snap_count: "0",
        vg_attr: "wz--n-",
        vg_size: sz(total(c, v) * PE),
        vg_free: sz(free(c, v) * PE),
        vg_uuid: v.uuid,
        vg_extent_size: "4.00m",
        vg_free_count: String(free(c, v)),
        vg_extent_count: String(total(c, v)),
        pv_name: `/dev/${v.pvs[0]}`,
      })),
  );
  return code;
};
const lvs: CommandFn = (c: Cmd) => {
  const o = c.opts(OPTS, LONG);
  let code = 0;
  for (const n of o.rest) if (!vgOf(c, n) && !lvOf(c, n)) code = missingLv(c, n);
  const rows = c.k.sys.vgs
    .flatMap((v) => v.lvs.map((l) => ({ v, l, b: block(c, lvName(v.name, l.name)) as Block })))
    .filter(
      (x) =>
        o.rest.length === 0 || o.rest.some((n) => vgOf(c, n) === x.v || lvOf(c, n)?.lv === x.l),
    );
  const blank = { title: "" };
  report(
    c,
    o,
    [
      "lv_name",
      "vg_name",
      "lv_attr",
      "lv_size",
      "pool_lv",
      "origin",
      "data_percent",
      "metadata_percent",
      "move_pv",
      "mirror_log",
      "copy_percent",
      "convert_lv",
    ],
    {
      lv_name: { title: "LV" },
      vg_name: { title: "VG" },
      lv_attr: { title: "Attr" },
      lv_size: { title: "LSize", right: true },
      pool_lv: { title: "Pool" },
      origin: { title: "Origin" },
      data_percent: { title: "Data%" },
      metadata_percent: { title: "Meta%" },
      move_pv: { title: "Move" },
      mirror_log: { title: "Log" },
      copy_percent: { title: "Cpy%Sync" },
      convert_lv: { title: "Convert" },
      lv_path: { title: "Path" },
      lv_uuid: { title: "LV UUID" },
      devices: { title: "Devices" },
      seg_count: { title: "#Seg", right: true },
      lv_dm_path: { title: "DMPath" },
      blank,
    },
    rows.map(({ v, l, b }) => ({
      lv_name: l.name,
      vg_name: v.name,
      lv_attr: `-wi-a${mounted(c, b) ? "o" : "-"}----`,
      lv_size: sz(l.extents * PE),
      lv_path: `/dev/${v.name}/${l.name}`,
      lv_uuid: uid(c, `lv:${v.name}/${l.name}`),
      devices: `/dev/${v.pvs[0]}(0)`,
      seg_count: "1",
      lv_dm_path: nodeOf(b),
    })),
  );
  return code;
};
const pvdisplay: CommandFn = (c: Cmd) => {
  const o = c.opts("Csm", {});
  for (const b of c.k.sys.blocks.filter(
    (x) => x.fs === "LVM2_member" && (o.rest.length === 0 || o.rest.some((f) => dev(c, f) === x)),
  )) {
    const v = c.k.sys.vgs.find((x) => x.pvs.includes(b.name));
    if (!v) {
      c.say(
        `  "${nodeOf(b)}" is a new physical volume of "${big(b.size)}"\n  --- NEW Physical volume ---\n  PV Name               ${nodeOf(b)}\n  VG Name               \n  PV Size               ${big(b.size)}\n  Allocatable           NO\n  PE Size               0   \n  Total PE              0\n  Free PE               0\n  Allocated PE          0\n  PV UUID               ${b.uuid}\n   `,
      );
      continue;
    }
    const n = pvExtents(b);
    const u = usedOn(c, v, b.name);
    const lost = b.size - n * PE;
    c.say(
      `  --- Physical volume ---\n  PV Name               ${nodeOf(b)}\n  VG Name               ${v.name}\n  PV Size               ${big(b.size)} / not usable ${big(lost)}\n  Allocatable           yes ${n === u ? "(but full)" : ""}\n  PE Size               4.00 MiB\n  Total PE              ${n}\n  Free PE               ${n - u}\n  Allocated PE          ${u}\n  PV UUID               ${b.uuid}\n   `,
    );
  }
  return 0;
};
const vgdisplay: CommandFn = (c: Cmd) => {
  const o = c.opts("svC", {});
  for (const n of o.rest) if (!vgOf(c, n)) return missingVg(c, n);
  for (const v of c.k.sys.vgs.filter(
    (x) => o.rest.length === 0 || o.rest.some((n) => vgOf(c, n) === x),
  )) {
    const open = v.lvs.filter((l) => mounted(c, block(c, lvName(v.name, l.name)) as Block)).length;
    c.say(
      `  --- Volume group ---\n  VG Name               ${v.name}\n  System ID             \n  Format                lvm2\n  Metadata Areas        ${v.pvs.length}\n  Metadata Sequence No  ${1 + v.lvs.length}\n  VG Access             read/write\n  VG Status             resizable\n  MAX LV                0\n  Cur LV                ${v.lvs.length}\n  Open LV               ${open}\n  Max PV                0\n  Cur PV                ${v.pvs.length}\n  Act PV                ${v.pvs.length}\n  VG Size               ${big(total(c, v) * PE)}\n  PE Size               4.00 MiB\n  Total PE              ${total(c, v)}\n  Alloc PE / Size       ${used(v)} / ${big(used(v) * PE).trim()}\n  Free  PE / Size       ${free(c, v)} / ${big(free(c, v) * PE).trim()}\n  VG UUID               ${v.uuid}\n   `,
    );
  }
  return 0;
};
const lvdisplay: CommandFn = (c: Cmd) => {
  const o = c.opts("mvC", {});
  for (const n of o.rest) if (!vgOf(c, n) && !lvOf(c, n)) return missingLv(c, n);
  for (const v of c.k.sys.vgs)
    for (const l of v.lvs) {
      if (o.rest.length > 0 && !o.rest.some((n) => vgOf(c, n) === v || lvOf(c, n)?.lv === l))
        continue;
      const b = block(c, lvName(v.name, l.name)) as Block;
      c.say(
        `  --- Logical volume ---\n  LV Path                /dev/${v.name}/${l.name}\n  LV Name                ${l.name}\n  VG Name                ${v.name}\n  LV UUID                ${uid(c, `lv:${v.name}/${l.name}`)}\n  LV Write Access        read/write\n  LV Creation host, time ${c.k.sys.hostname}, 2026-03-10 14:32:05 +0000\n  LV Status              available\n  # open                 ${mounted(c, b) ? 1 : 0}\n  LV Size                ${big(l.extents * PE)}\n  Current LE             ${l.extents}\n  Segments               1\n  Allocation             inherit\n  Read ahead sectors     auto\n  - currently set to     256\n  Block device           ${b.major}:${b.minor}\n   `,
      );
    }
  return 0;
};
const scan: CommandFn = (c: Cmd) => {
  if (c.name === "vgscan")
    for (const v of c.k.sys.vgs) c.say(`  Found volume group "${v.name}" using metadata type lvm2`);
  else if (c.name === "lvscan")
    for (const v of c.k.sys.vgs)
      for (const l of v.lvs)
        c.say(`  ACTIVE            '/dev/${v.name}/${l.name}' [${big(l.extents * PE)}] inherit`);
  else {
    const list = c.k.sys.blocks.filter((b) => b.fs === "LVM2_member");
    for (const b of list) {
      const v = c.k.sys.vgs.find((x) => x.pvs.includes(b.name));
      c.say(
        v
          ? `  PV ${nodeOf(b)}   VG ${v.name}             lvm2 [${big(pvExtents(b) * PE)} / ${big((pvExtents(b) - usedOn(c, v, b.name)) * PE).trim()} free]`
          : `  PV ${nodeOf(b)}                      lvm2 [${big(b.size)}]`,
      );
    }
    c.say(
      list.length === 0
        ? "  No matching physical volumes found"
        : `  Total: ${list.length} [${big(list.reduce((n, b) => n + b.size, 0))}] / in use: ${c.k.sys.vgs.flatMap((v) => v.pvs).length} [${big(c.k.sys.vgs.reduce((n, v) => n + total(c, v) * PE, 0)).trim()}] / in no VG: ${list.filter((b) => !c.k.sys.vgs.some((v) => v.pvs.includes(b.name))).length} [0   ]`,
    );
  }
  return 0;
};
const pvresize: CommandFn = (c: Cmd) => {
  for (const f of c.args) {
    if (dev(c, f)?.fs !== "LVM2_member") {
      c.err(`  Failed to find physical volume "${f}".\n`);
      return 5;
    }
    c.say(
      `  Physical volume "${f}" changed\n  1 physical volume(s) resized or updated / 0 physical volume(s) not resized`,
    );
  }
  return 0;
};
const change: CommandFn = (c: Cmd) => {
  if (c.name === "vgchange")
    for (const v of c.k.sys.vgs)
      c.say(`  ${v.lvs.length} logical volume(s) in volume group "${v.name}" now active`);
  return 0;
};

export const LVM: Record<string, CommandFn> = Object.fromEntries(
  Object.entries({
    pvcreate,
    pvremove,
    pvresize,
    pvs,
    pvdisplay,
    pvscan: scan,
    vgcreate,
    vgextend,
    vgreduce,
    vgremove,
    vgrename: rename,
    vgs,
    vgdisplay,
    vgscan: scan,
    vgchange: change,
    lvcreate,
    lvextend: resize("extend"),
    lvreduce: resize("reduce"),
    lvresize: resize("any"),
    lvremove,
    lvrename: rename,
    lvs,
    lvdisplay,
    lvscan: scan,
    lvchange: change,
  }).map(([name, run]) => [name, cmd(run)]),
);
