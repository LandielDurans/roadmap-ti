// Partições: fdisk, parted, sfdisk, partprobe e wipefs.
import { type Cmd, type CommandFn, lpad, pad, parseSize } from "../cmd";
import type { Co, Kernel } from "../kernel";
import { nodeOf, SECTOR, syncDev, wipe } from "../storage";
import type { Block } from "../system";
import { type Col, dev, grid, long, points, short } from "./disk";

// ---------- Partições ----------
const TYPES: Record<string, { gpt: string; dos: string; hex: string; alias?: string }> = {
  linux: { gpt: "Linux filesystem", dos: "Linux", hex: "83" },
  swap: { gpt: "Linux swap", dos: "Linux swap / Solaris", hex: "82" },
  lvm: { gpt: "Linux LVM", dos: "Linux LVM", hex: "8e" },
  raid: { gpt: "Linux RAID", dos: "Linux raid autodetect", hex: "fd" },
  uefi: { gpt: "EFI System", dos: "EFI (FAT-12/16/32)", hex: "ef" },
  fat: { gpt: "Microsoft basic data", dos: "W95 FAT32 (LBA)", hex: "c" },
};
/** Identificadores que o `sfdisk -d` escreve e lê de volta numa tabela GPT. */
const GUID: Record<string, string> = {
  linux: "0FC63DAF-8483-4772-8E79-3D69D8477DE4",
  swap: "0657FD6D-A4AB-43C4-84E5-0933C84B4F4F",
  lvm: "E6D6D379-F507-44C2-A23C-238F2A3DF928",
  raid: "A19D880F-05FC-4D3B-A006-743F0F84911E",
  uefi: "C12A7328-F81F-11D2-BA4B-00A0C93EC93B",
  fat: "EBD0A0A2-B9E5-4433-87C0-68B6B72699C7",
  "BIOS boot": "21686148-6449-6E6F-744E-656564454649",
};
const GPT_CODE: Record<string, string> = {
  "1": "uefi",
  "19": "swap",
  "20": "linux",
  "30": "lvm",
  "42": "lvm",
  "29": "raid",
  "43": "raid",
  "11": "fat",
};
const parts = (k: Kernel, disk: Block) =>
  k.sys.blocks
    .filter((b) => b.type === "part" && b.parent === disk.name)
    .sort((a, z) => (a.start ?? 0) - (z.start ?? 0));
const number = (b: Block) => Number(/\d+$/.exec(b.name)?.[0] ?? 0);
function listDisk(k: Kernel, disk: Block, table: Block["table"], ps: Part[], id: string): string {
  let s = `Disk /dev/${disk.name}: ${long(disk.size)}, ${disk.size} bytes, ${disk.size / SECTOR} sectors\nDisk model: QEMU HARDDISK   \nUnits: sectors of 1 * 512 = 512 bytes\nSector size (logical/physical): 512 bytes / 512 bytes\nI/O size (minimum/optimal): 512 bytes / 512 bytes\n`;
  if (!table) return s;
  s += `Disklabel type: ${table}\nDisk identifier: ${id}\n`;
  if (ps.length === 0) return s;
  void k;
  const rows = ps.map((p) => [
    `/dev/${disk.name}${p.n}`,
    ...(table === "dos" ? [p.boot ? "*" : ""] : []),
    String(p.start),
    String(p.end),
    String(p.end - p.start + 1),
    short((p.end - p.start + 1) * SECTOR),
    ...(table === "dos" ? [TYPES[p.type]?.hex ?? "83"] : []),
    (table === "dos" ? TYPES[p.type]?.dos : (TYPES[p.type]?.gpt ?? p.type)) ?? p.type,
  ]);
  const cols: Col[] = [
    { title: "Device" },
    ...(table === "dos" ? [{ title: "Boot" }] : []),
    { title: "Start", right: true },
    { title: "End", right: true },
    { title: "Sectors", right: true },
    { title: "Size", right: true },
    ...(table === "dos" ? [{ title: "Id", right: true }] : []),
    { title: "Type" },
  ];
  return `${s}\n${grid(cols, rows)}`;
}
interface Part {
  n: number;
  start: number;
  end: number;
  type: string;
  boot?: boolean;
  /** Partição que já existia: mantém o que há dentro. */
  old?: Block;
}
const typeKey = (b: Block): string =>
  Object.entries(TYPES).find(([, t]) => t.gpt === b.partType || t.dos === b.partType)?.[0] ??
  b.partType ??
  "linux";
const load = (k: Kernel, d: Block): Part[] =>
  parts(k, d).map((b) => ({
    n: number(b),
    start: b.start ?? 2048,
    end: (b.start ?? 2048) + b.size / SECTOR - 1,
    type: typeKey(b),
    old: b,
  }));
const diskId = (k: Kernel, d: Block, table: Block["table"], salt = "") => {
  const u = k.sys.uuid(`tabela:${d.name}:${salt}`);
  return table === "gpt" ? u.toUpperCase() : `0x${u.slice(0, 8)}`;
};
/** Grava a tabela: cria e tira partições do sistema. */
export function commit(k: Kernel, d: Block, table: Block["table"], ps: Part[]) {
  if (d.fs) wipe(d);
  d.table = table;
  k.sys.blocks = k.sys.blocks.filter(
    (b) => !(b.type === "part" && b.parent === d.name && !ps.some((p) => p.old === b)),
  );
  for (const p of ps) {
    const size = (p.end - p.start + 1) * SECTOR;
    const label = (table === "dos" ? TYPES[p.type]?.dos : TYPES[p.type]?.gpt) ?? p.type;
    if (p.old) {
      Object.assign(p.old, { size, start: p.start, partType: label });
      continue;
    }
    k.sys.blocks.push({
      name: `${d.name}${p.n}`,
      size,
      type: "part",
      parent: d.name,
      major: d.major,
      minor: d.minor + p.n,
      start: p.start,
      partType: label,
      partuuid:
        table === "gpt"
          ? k.sys.uuid(`${d.name}${p.n}:${k.now}`)
          : `${diskId(k, d, "dos").slice(2)}-0${p.n}`,
    });
  }
  const order = (b: Block) =>
    `${b.type === "lvm" ? "z" : ""}${b.parent ?? b.name}${b.type === "part" ? String(number(b)).padStart(3, "0") : ""}`;
  k.sys.blocks.sort((a, b) => (order(a) < order(b) ? -1 : 1));
  syncDev(k);
}
/** Primeiro espaço livre do disco, alinhado em 1 MiB. */
function gap(
  d: Block,
  ps: Part[],
  table: Block["table"],
): { from: number; to: number } | undefined {
  const last = d.size / SECTOR - (table === "gpt" ? 34 : 1);
  let from = 2048;
  for (const p of [...ps].sort((a, b) => a.start - b.start)) {
    if (p.start - from >= 2048) return { from, to: p.start - 1 };
    from = Math.max(from, Math.ceil((p.end + 1) / 2048) * 2048);
  }
  return last - from >= 2048 ? { from, to: last } : undefined;
}
export const busyDisk = (c: Cmd, d: Block) =>
  c.k.sys.blocks.some(
    (b) =>
      (b === d || b.parent === d.name) &&
      (points(c.k, b).length > 0 || c.k.sys.vgs.some((v) => v.pvs.includes(b.name))),
  );

const fdisk: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("lb:B:c::u::t:wWsoxn", { list: "l", "type:": "t" });
  if (o.has("l") || o.has("x")) {
    const list =
      o.rest.length > 0
        ? o.rest
        : c.k.sys.blocks.filter((b) => b.type === "disk" || b.type === "lvm").map(nodeOf);
    let first = true;
    let code = 0;
    for (const f of list) {
      const b = dev(c, f);
      if (!c.root && c.fs.look(f)) {
        c.err(`fdisk: cannot open ${f}: Permission denied\n`);
        code = 1;
        continue;
      }
      if (!b) {
        c.err(
          `fdisk: cannot open ${f}: ${c.fs.look(f) ? "Inappropriate ioctl for device" : "No such file or directory"}\n`,
        );
        code = 1;
        continue;
      }
      if (!first) c.say("\n");
      first = false;
      c.out(
        b.type === "disk"
          ? listDisk(c.k, b, b.table, load(c.k, b), diskId(c.k, b, b.table))
          : listDisk(c.k, b, undefined, [], "")
              .replace("/dev/", "/dev/mapper/")
              .replace(/Disk model.*\n/, ""),
      );
    }
    return code;
  }
  const f = o.rest[0];
  if (!f) {
    c.err("fdisk: bad usage\nTry 'fdisk --help' for more information.\n");
    return 1;
  }
  const d = dev(c, f);
  if (!d || !c.root) {
    c.err(
      `fdisk: cannot open ${f}: ${!c.fs.look(f) ? "No such file or directory" : c.root ? "Inappropriate ioctl for device" : "Permission denied"}\n`,
    );
    return 1;
  }
  if (d.type !== "disk")
    c.limit(
      `\`${f}\` é uma partição, não um disco. Aqui, abra o disco inteiro: \`fdisk /dev/${d.parent ?? "sdb"}\`.`,
    );
  c.say(
    "\nWelcome to fdisk (util-linux 2.39.3).\nChanges will remain in memory only, until you decide to write them.\nBe careful before using the write command.\n",
  );
  let table = d.table;
  let ps = load(c.k, d);
  let salt = "";
  if (busyDisk(c, d))
    c.say(
      "This disk is currently in use - repartitioning is probably a bad idea.\nIt's recommended to umount all file systems, and swapoff all swap\npartitions on this disk.\n",
    );
  if (!table) {
    table = "dos";
    salt = String(c.now);
    if (d.fs)
      c.say(
        `The device contains '${d.fs}' signature and it will be removed by a write command. See fdisk(8) man page and --wipe option for more details.\n`,
      );
    c.say(
      `Device does not contain a recognized partition table.\nCreated a new DOS (MBR) disklabel with disk identifier ${diskId(c.k, d, "dos", salt)}.\n`,
    );
  }
  const ask = (s: string) => c.ask(s);
  const sizeOf = (n: number) => long(n * SECTOR);
  for (;;) {
    const a = yield* ask("Command (m for help): ");
    if (a === null) {
      c.say("");
      return 1;
    }
    const cmd = a.trim();
    c.say("");
    if (cmd === "") continue;
    if (cmd === "q") return 0;
    if (cmd === "m")
      c.say(
        "Help:\n\n  DOS (MBR)\n   a   toggle a bootable flag\n\n  Generic\n   d   delete a partition\n   F   list free unpartitioned space\n   l   list known partition types\n   n   add a new partition\n   p   print the partition table\n   t   change a partition type\n   v   verify the partition table\n   i   print information about a partition\n\n  Misc\n   m   print this menu\n\n  Save & Exit\n   w   write table to disk and exit\n   q   quit without saving changes\n\n  Create a new label\n   g   create a new empty GPT partition table\n   o   create a new empty MBR (DOS) partition table\n\n",
      );
    else if (cmd === "p") c.say(listDisk(c.k, d, table, ps, diskId(c.k, d, table, salt)));
    else if (cmd === "g" || cmd === "o") {
      table = cmd === "g" ? "gpt" : "dos";
      ps = [];
      salt = `${c.now}${cmd}`;
      c.say(
        cmd === "g"
          ? `Created a new GPT disklabel (GUID: ${diskId(c.k, d, "gpt", salt)}).\n`
          : `Created a new DOS (MBR) disklabel with disk identifier ${diskId(c.k, d, "dos", salt)}.\n`,
      );
    } else if (cmd === "l")
      c.say(
        table === "gpt"
          ? "  1 EFI System\n 19 Linux swap\n 20 Linux filesystem\n 29 Linux RAID\n 30 Linux LVM\n\nAliases:\n   linux  swap  uefi  raid  lvm\n"
          : "82  Linux swap / Solaris\n83  Linux\n8e  Linux LVM\nfd  Linux raid autodetect\nef  EFI (FAT-12/16/32)\n c  W95 FAT32 (LBA)\n\nAliases:\n   linux  swap  uefi  raid  lvm\n",
      );
    else if (cmd === "F") {
      const g = gap(d, ps, table);
      const n = g ? g.to - g.from + 1 : 0;
      c.say(
        `Unpartitioned space /dev/${d.name}: ${sizeOf(n)}, ${n * SECTOR} bytes, ${n} sectors\nUnits: sectors of 1 * 512 = 512 bytes\nSector size (logical/physical): 512 bytes / 512 bytes\n${
          g
            ? `\n${grid(
                [
                  { title: "Start", right: true },
                  { title: "End", right: true },
                  { title: "Sectors", right: true },
                  { title: "Size", right: true },
                ],
                [[String(g.from), String(g.to), String(n), short(n * SECTOR)]],
              )}`
            : ""
        }`,
      );
    } else if (cmd === "v")
      c.say(
        `No errors detected.\nRemaining ${(gap(d, ps, table)?.to ?? 0) - (gap(d, ps, table)?.from ?? 0)} unallocated 512-byte sectors.\n`,
      );
    else if (cmd === "a" && table === "dos" && ps.length > 0) {
      const p = ps.length === 1 ? ps[0] : ps.find((x) => x.n === Number(1));
      if (p) {
        p.boot = !p.boot;
        c.say(
          `Selected partition ${p.n}\nThe bootable flag on partition ${p.n} is ${p.boot ? "enabled" : "disabled"} now.\n`,
        );
      }
    } else if (cmd === "n") {
      const g = gap(d, ps, table);
      const max = table === "gpt" ? 128 : 4;
      if (!g || ps.length >= max) {
        c.say(
          ps.length >= max ? "All primary partitions are in use." : "No free sectors available.\n",
        );
        continue;
      }
      if (table === "dos") {
        const k = (
          (yield* ask(
            `Partition type\n   p   primary (${ps.length} primary, 0 extended, ${4 - ps.length} free)\n   e   extended (container for logical partitions)\nSelect (default p): `,
          )) ?? ""
        ).trim();
        if (k === "e") {
          c.say(
            "\n[simulador] Partição estendida só faz falta em tabelas MBR com mais de quatro partições. Aqui, use `p`, ou crie uma tabela GPT com `g`.\n",
          );
          continue;
        }
        if (k === "") c.say("\nUsing default response p.");
        else if (k !== "p") {
          c.say(`Value out of range.\n`);
          continue;
        }
      }
      let free = 1;
      while (ps.some((p) => p.n === free)) free++;
      const free0 = free;
      const pick = function* (
        q1: string,
        lo: number,
        hi: number,
        def: number,
        size = false,
      ): Co<number | undefined> {
        for (;;) {
          const t = ((yield* ask(q1)) ?? "q").trim();
          if (t === "") return def;
          if (t === "q") return undefined;
          let v = Number(t);
          const m = /^\+(\d+(?:\.\d+)?)([KMGTP]?)(i?B)?$/i.exec(t);
          if (size && m)
            v = m[2]
              ? Math.floor(((base + parseSize(`${m[1]}${m[2]}`) / SECTOR) / 2048) * 2048) - 1
              : base + Number(m[1]);
          const neg = /^-(\d+)([KMGTP])$/i.exec(t);
          if (size && neg) v = hi - parseSize(`${neg[1]}${neg[2]}`) / SECTOR;
          if (Number.isInteger(v) && v >= lo && v <= hi) return v;
          c.say("Value out of range.");
        }
      };
      let base = g.from;
      const n = yield* pick(
        `Partition number (${free0}-${max}, default ${free0}): `,
        1,
        max,
        free0,
      );
      if (n === undefined) continue;
      const start = yield* pick(
        `First sector (${g.from}-${g.to}, default ${g.from}): `,
        g.from,
        g.to,
        g.from,
      );
      if (start === undefined) continue;
      base = start;
      const end = yield* pick(
        `Last sector, +/-sectors or +/-size{K,M,G,T,P} (${start}-${g.to}, default ${g.to}): `,
        start,
        g.to,
        g.to,
        true,
      );
      if (end === undefined) continue;
      ps.push({ n, start, end, type: "linux" });
      ps.sort((x, y) => x.n - y.n);
      c.say(
        `\nCreated a new partition ${n} of type '${table === "gpt" ? "Linux filesystem" : "Linux"}' and of size ${sizeOf(end - start + 1)}.\n`,
      );
    } else if (cmd === "d" || cmd === "t" || cmd === "i") {
      if (ps.length === 0) {
        c.say(
          "No partition is defined yet!\nCould not " +
            (cmd === "d" ? "delete partition 1" : "change type") +
            "\n",
        );
        continue;
      }
      let p = ps[0] as Part;
      if (ps.length > 1) {
        const def = (ps.at(-1) as Part).n;
        const t = (
          (yield* ask(`Partition number (${ps.map((x) => x.n).join(",")}, default ${def}): `)) ?? ""
        ).trim();
        const hit = ps.find((x) => x.n === Number(t === "" ? def : t));
        if (!hit) {
          c.say("Value out of range.\n");
          continue;
        }
        p = hit;
      } else c.say(`Selected partition ${p.n}`);
      if (cmd === "d") {
        ps = ps.filter((x) => x !== p);
        c.say(`Partition ${p.n} has been deleted.\n`);
      } else if (cmd === "i")
        c.say(
          `         Device: /dev/${d.name}${p.n}\n          Start: ${p.start}\n            End: ${p.end}\n        Sectors: ${p.end - p.start + 1}\n           Size: ${short((p.end - p.start + 1) * SECTOR)}\n           Type: ${TYPES[p.type]?.gpt ?? p.type}\n`,
        );
      else {
        const t = (
          (yield* ask(
            table === "gpt"
              ? "Partition type or alias (type L to list all): "
              : "Hex code or alias (type L to list all): ",
          )) ?? ""
        )
          .trim()
          .toLowerCase();
        if (t === "l") {
          c.say(
            table === "gpt"
              ? "  1 EFI System\n 19 Linux swap\n 20 Linux filesystem\n 29 Linux RAID\n 30 Linux LVM\n"
              : "82  Linux swap / Solaris\n83  Linux\n8e  Linux LVM\nfd  Linux raid autodetect\n",
          );
          continue;
        }
        const key = TYPES[t]
          ? t
          : table === "gpt"
            ? GPT_CODE[t]
            : Object.entries(TYPES).find(([, x]) => x.hex === t)?.[0];
        if (!key) {
          c.say(`Failed to parse '${t}' partition type.\n`);
          continue;
        }
        const name = (x: string) => (table === "gpt" ? TYPES[x]?.gpt : TYPES[x]?.dos) ?? x;
        c.say(`Changed type of partition '${name(p.type)}' to '${name(key)}'.\n`);
        p.type = key;
      }
    } else if (cmd === "w") {
      commit(c.k, d, table, ps);
      c.say("The partition table has been altered.");
      if (busyDisk(c, d) && ps.some((p) => p.old)) c.say("Syncing disks.\n");
      else c.say("Calling ioctl() to re-read partition table.\nSyncing disks.\n");
      return 0;
    } else c.say(`${cmd}: unknown command`);
  }
};
const parted: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("slma:hv", { script: "s", list: "l", machine: "m", "align:": "a" }, "", {
    stop: true,
  });
  const unitOut = (n: number) => {
    const mb = n / 1e6;
    return mb >= 9995
      ? `${(n / 1e9).toFixed(n / 1e9 >= 100 ? 0 : 1)}GB`
      : mb >= 100
        ? `${Math.round(mb)}MB`
        : mb >= 1
          ? `${Number(mb.toFixed(mb >= 10 ? 1 : 2))}MB`
          : `${Number((n / 1000).toFixed(1))}kB`;
  };
  const flags = new Map<string, string[]>();
  const show = (d: Block) => {
    const table = d.table;
    c.say(
      `Model: QEMU QEMU HARDDISK (scsi)\nDisk /dev/${d.name}: ${unitOut(d.size)}\nSector size (logical/physical): 512B/512B\nPartition Table: ${table === "gpt" ? "gpt" : table === "dos" ? "msdos" : "unknown"}\nDisk Flags: \n`,
    );
    if (!table) return;
    const ps = parts(c.k, d);
    if (ps.length === 0) {
      c.say(
        table === "gpt"
          ? "Number  Start  End  Size  File system  Name  Flags\n"
          : "Number  Start  End  Size  Type  File system  Flags\n",
      );
      return;
    }
    const rows = ps.map((b) => {
      const s = (b.start ?? 0) * SECTOR;
      const fl =
        b.partType === "Linux LVM"
          ? "lvm"
          : b.partType === "Linux swap"
            ? "swap"
            : b.partType === "EFI System"
              ? "boot, esp"
              : b.partType === "BIOS boot"
                ? "bios_grub"
                : "";
      return [
        lpad(String(number(b)), 2),
        unitOut(s),
        unitOut(s + b.size),
        unitOut(b.size),
        ...(table === "gpt" ? [] : ["primary"]),
        b.fs && b.fs !== "LVM2_member" ? (b.fs === "swap" ? "linux-swap(v1)" : b.fs) : "",
        ...(table === "gpt" ? [names.get(b.name) ?? ""] : []),
        fl,
      ];
    });
    const heads =
      table === "gpt"
        ? ["Number", "Start", "End", "Size", "File system", "Name", "Flags"]
        : ["Number", "Start", "End", "Size", "Type", "File system", "Flags"];
    const w = heads.map((h, i) => Math.max(h.length, ...rows.map((r) => (r[i] ?? "").length)));
    for (const r of [heads, ...rows])
      c.say(
        r
          .map((x, i) => pad(x, w[i] as number))
          .join("  ")
          .trimEnd(),
      );
    c.say("");
  };
  const names = c.k.sys.partNames;
  void flags;
  if (o.has("l")) {
    if (!c.root) return 0;
    for (const d of c.k.sys.blocks.filter((b) => b.type === "disk")) {
      if (!d.table) c.err(`Error: /dev/${d.name}: unrecognised disk label\n`);
      show(d);
    }
    return 0;
  }
  const f = o.rest.shift() ?? "/dev/sda";
  const d = dev(c, f);
  if (!d) {
    c.err(`Error: Could not stat device ${f} - No such file or directory.\n`);
    return 1;
  }
  if (!c.root) {
    c.err(`Error: Error opening ${f}: Permission denied\n`);
    return 1;
  }
  const words: string[] = [...o.rest];
  const interactive = words.length === 0;
  const place = (s: string, end: boolean): number => {
    const m = /^(\d+(?:\.\d+)?)\s*(%|s|[KMGT]i?B|B|[KMGT])?$/i.exec(s);
    if (!m) return Number.NaN;
    const n = Number(m[1]);
    const u = m[2] ?? "MB";
    const total = d.size / SECTOR;
    const max = total - (d.table === "gpt" ? 34 : 1);
    let at =
      u === "%"
        ? (n / 100) * total
        : u === "s"
          ? n
          : parseSize(`${n}${u.length === 1 ? `${u}B` : u}`) / SECTOR;
    if (u !== "s") at = Math.round(at / 2048) * 2048 - (end ? 1 : 0);
    return Math.max(end ? 0 : 34, Math.min(end ? max : max, Math.max(at, end ? 0 : 2048)));
  };
  const run = function* (w: string[]): Co<number> {
    const verb = w.shift() as string;
    const err = (s: string) => {
      c.err(`Error: ${s}\n`);
      return 1;
    };
    if (/^(p|print)$/.test(verb)) {
      if (!d.table) c.err(`Error: /dev/${d.name}: unrecognised disk label\n`);
      show(d);
      return d.table ? 0 : 1;
    }
    if (/^(mklabel|mktable)$/.test(verb)) {
      const t = w.shift() ?? (yield* c.ask("New disk label type? ")) ?? "";
      if (!/^(gpt|msdos|dos)$/.test(t)) return err(`Expecting a disk label type.`);
      if (busyDisk(c, d)) return err(`Partition(s) on /dev/${d.name} are being used.`);
      if (d.table && !o.has("s")) {
        const a = yield* c.ask(
          `Warning: The existing disk label on /dev/${d.name} will be destroyed and all data on this disk will be lost. Do you want to continue?\nYes/No? `,
        );
        if (!/^y/i.test(a ?? "")) return 1;
      }
      commit(c.k, d, t === "gpt" ? "gpt" : "dos", []);
      return 0;
    }
    if (verb === "mkpart") {
      if (!d.table) return err(`/dev/${d.name}: unrecognised disk label`);
      const next = function* (q1: string): Co<string> {
        return w.shift() ?? (yield* c.ask(q1)) ?? "";
      };
      const name = yield* next(
        d.table === "gpt" ? "Partition name?  []? " : "Partition type?  primary/extended? ",
      );
      if (d.table === "dos" && !/^(primary|extended|logical)$/.test(name))
        return err(`parted: invalid token: ${name}`);
      if (interactive && w.length === 0)
        w.push((yield* c.ask("File system type?  [ext2]? ")) || "ext2");
      const type = /^(ext[234]|xfs|linux-swap(\(v1\))?|fat(16|32)|ntfs|btrfs)$/.test(w[0] ?? "")
        ? w.shift()
        : undefined;
      const s = place(yield* next("Start? "), false);
      const e = place(yield* next("End? "), true);
      if (Number.isNaN(s) || Number.isNaN(e)) return err("Invalid number.");
      const ps = load(c.k, d);
      if (e <= s) return err("The start must be before the end.");
      let from = s;
      for (const p of ps) if (from >= p.start && from <= p.end) from = p.end + 1;
      if (from !== s && from - s > 4096)
        return err("You requested a partition that overlaps an existing one.");
      from = Math.ceil(from / 2048) * 2048;
      const limit = Math.min(e, ...ps.filter((p) => p.start > from).map((p) => p.start - 1));
      let n = 1;
      while (ps.some((p) => p.n === n)) n++;
      ps.push({
        n,
        start: from,
        end: limit,
        type: type?.startsWith("linux-swap") ? "swap" : "linux",
      });
      commit(c.k, d, d.table, ps);
      if (d.table === "gpt" && name) names.set(`${d.name}${n}`, name);
      return 0;
    }
    if (verb === "rm" || verb === "set" || verb === "name" || verb === "resizepart") {
      const n = Number(w.shift() ?? (yield* c.ask("Partition number? ")));
      const b = c.k.sys.blocks.find((x) => x.name === `${d.name}${n}` && x.type === "part");
      if (!b) return err("Partition doesn't exist.");
      if (verb === "rm") {
        if (points(c.k, b).length > 0)
          return err(
            `Partition /dev/${b.name} is being used. You must unmount it before you modify it with Parted.`,
          );
        commit(
          c.k,
          d,
          d.table,
          load(c.k, d).filter((p) => p.n !== n),
        );
        names.delete(b.name);
      } else if (verb === "name") names.set(b.name, w.shift() ?? "");
      else if (verb === "resizepart") {
        const e = place(w.shift() ?? (yield* c.ask("End? ")) ?? "", true);
        if (Number.isNaN(e) || e <= (b.start ?? 0)) return err("Invalid number.");
        const ps = load(c.k, d);
        const p = ps.find((x) => x.n === n) as Part;
        p.end = Math.min(e, ...ps.filter((x) => x.start > p.start).map((x) => x.start - 1));
        commit(c.k, d, d.table, ps);
      } else {
        const [flag = "", on = "on"] = w.splice(0, 2);
        const map: Record<string, string> = {
          lvm: "lvm",
          swap: "swap",
          raid: "raid",
          esp: "uefi",
          boot: d.table === "gpt" ? "uefi" : "linux",
        };
        if (!map[flag]) return err(`Unknown flag: ${flag}`);
        const ps = load(c.k, d);
        const p = ps.find((x) => x.n === n) as Part;
        p.type = on === "on" ? (map[flag] as string) : "linux";
        commit(c.k, d, d.table, ps);
      }
      return 0;
    }
    if (verb === "align-check") {
      const [, n = "1"] = w.splice(0, 2);
      c.say(`${n} aligned`);
      return 0;
    }
    if (verb === "unit") {
      w.shift();
      return 0;
    }
    if (/^(help|\?)$/.test(verb)) {
      c.say(
        "  mklabel,mktable LABEL-TYPE               create a new disklabel (partition table)\n  mkpart PART-TYPE [FS-TYPE] START END     make a partition\n  name NUMBER NAME                         name partition NUMBER as NAME\n  print [devices|free|list,all]            display the partition table\n  quit                                     exit program\n  resizepart NUMBER END                    resize partition NUMBER\n  rm NUMBER                                delete partition NUMBER\n  set NUMBER FLAG STATE                    change the FLAG on partition NUMBER",
      );
      return 0;
    }
    return err(`parted: invalid token: ${verb}`);
  };
  if (interactive) {
    c.say(
      `GNU Parted 3.6\nUsing /dev/${d.name}\nWelcome to GNU Parted! Type 'help' to view a list of commands.`,
    );
    for (;;) {
      const a = yield* c.ask("(parted) ");
      if (a === null) return 0;
      const w = a.trim().split(/\s+/).filter(Boolean);
      if (w.length === 0) continue;
      if (/^q(uit)?$/.test(w[0] as string)) {
        c.say("Information: You may need to update /etc/fstab.\n");
        return 0;
      }
      yield* run(w);
    }
  }
  while (words.length > 0) {
    const code = yield* run(words);
    if (code !== 0) return code;
  }
  if (!/^(p|print|align-check)$/.test(o.rest[0] ?? "") && !o.has("s"))
    c.say("Information: You may need to update /etc/fstab.\n");
  return 0;
};
const sfdisk: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "ldJfN:qV",
    { list: "l", dump: "d", force: "f" },
    "--delete --append --part-type",
  );
  const f = o.rest[0] ?? "/dev/sda";
  const d = dev(c, f);
  if (!c.root || !d) {
    c.err(`sfdisk: cannot open ${f}: ${d ? "Permission denied" : "No such file or directory"}\n`);
    return 1;
  }
  if (o.has("l")) {
    c.out(listDisk(c.k, d, d.table, load(c.k, d), diskId(c.k, d, d.table)));
    return 0;
  }
  if (o.has("d")) {
    c.say(
      `label: ${d.table ?? "dos"}\nlabel-id: ${diskId(c.k, d, d.table)}\ndevice: /dev/${d.name}\nunit: sectors\nsector-size: 512\n`,
    );
    for (const p of load(c.k, d))
      c.say(
        `/dev/${d.name}${p.n} : start=${lpad(String(p.start), 12)}, size=${lpad(String(p.end - p.start + 1), 12)}, type=${(d.table === "gpt" ? GUID[p.type] : TYPES[p.type]?.hex) ?? (d.table === "gpt" ? GUID.linux : "83")}`,
      );
    return 0;
  }
  if (busyDisk(c, d)) {
    c.err(
      "Checking that no-one is using this disk right now ... FAILED\n\nThis disk is currently in use - repartitioning is probably a bad idea.\nUmount all file systems, and swapoff all swap partitions on this disk.\nUse the --no-reread flag to suppress this check.\n\nsfdisk: Use the --force flag to overrule all checks.\n",
    );
    return 1;
  }
  let table: Block["table"] = "dos";
  const ps: Part[] = [];
  for (const raw of (yield* c.stdin()).split("\n")) {
    const l = raw.trim();
    const lab = /^label:\s*(gpt|dos)/.exec(l);
    if (lab) table = lab[1] as "gpt" | "dos";
    if (l === "" || /^[\w-]+:/.test(l) || l.startsWith("#")) continue;
    const text = l.replace(/^\/dev\/\S+\s*:\s*/, "");
    const named = new Map(
      [...text.matchAll(/(\w+)=\s*([^,\s]+)/g)].map((m) => [m[1] as string, m[2] as string]),
    );
    const [s = "", z = "", t = ""] =
      named.size > 0
        ? [named.get("start") ?? "", named.get("size") ?? "", named.get("type") ?? ""]
        : text.split(",").map((x) => x.trim());
    const g = gap(d, ps, table);
    if (!g) break;
    const start = s === "" ? g.from : /^\d+$/.test(s) ? Number(s) : parseSize(s) / SECTOR;
    const end =
      z === "" || z === "+"
        ? g.to
        : start + (/^\d+$/.test(z) ? Number(z) : parseSize(z) / SECTOR) - 1;
    const key =
      {
        S: "swap",
        V: "lvm",
        L: "linux",
        U: "uefi",
        R: "raid",
        "8e": "lvm",
        "82": "swap",
        "83": "linux",
      }[t] ??
      Object.keys(GUID).find((x) => GUID[x] === t.toUpperCase() || TYPES[x]?.hex === t) ??
      (TYPES[t] ? t : "linux");
    ps.push({ n: ps.length + 1, start, end: Math.min(end, g.to), type: key });
  }
  commit(c.k, d, table, ps);
  c.say(
    `Checking that no-one is using this disk right now ... OK\n\n>>> Created a new ${table === "gpt" ? "GPT disklabel" : "DOS (MBR) disklabel"}.\n${ps.map((p) => `/dev/${d.name}${p.n}: Created a new partition ${p.n} of type '${(table === "gpt" ? TYPES[p.type]?.gpt : TYPES[p.type]?.dos) ?? p.type}' and of size ${long((p.end - p.start + 1) * SECTOR)}.\n`).join("")}/dev/${d.name}${ps.length + 1}: Done.\n\nThe partition table has been altered.\nCalling ioctl() to re-read partition table.\nSyncing disks.`,
  );
  return 0;
};
const partprobe: CommandFn = (c: Cmd) => {
  if (!c.root)
    c.err(
      "Error: Partition(s) on /dev/sda have been written, but we have been unable to inform the kernel of the change: Permission denied\n",
    );
  return c.root ? 0 : 1;
};
const wipefs: CommandFn = (c: Cmd) => {
  const o = c.opts("afno:qt:b", { all: "a", force: "f", "no-act": "n", quiet: "q", "types:": "t" });
  let code = 0;
  for (const f of o.rest) {
    const b = dev(c, f);
    if (!b || !c.root) {
      c.err(
        `wipefs: error: ${f}: probing initialization failed: ${b ? "Permission denied" : "No such file or directory"}\n`,
      );
      code = 1;
      continue;
    }
    const sig: [string, string, string][] = [];
    if (b.fs === "LVM2_member") sig.push(["0x218", "LVM2_member", "4c 56 4d 32 20 30 30 31"]);
    else if (b.fs === "swap") sig.push(["0xff6", "swap", "53 57 41 50 53 50 41 43 45 32"]);
    else if (b.fs === "xfs") sig.push(["0x0", "xfs", "58 46 53 42"]);
    else if (b.fs === "vfat") sig.push(["0x52", "vfat", "46 41 54 33 32 20 20 20"]);
    else if (b.fs) sig.push(["0x438", b.fs, "53 ef"]);
    if (b.table)
      sig.push([
        b.table === "gpt" ? "0x200" : "0x1fe",
        b.table,
        b.table === "gpt" ? "45 46 49 20 50 41 52 54" : "55 aa",
      ]);
    if (!o.has("a")) {
      if (sig.length > 0)
        c.out(
          grid(
            [
              { title: "DEVICE" },
              { title: "OFFSET" },
              { title: "TYPE" },
              { title: "UUID" },
              { title: "LABEL" },
            ],
            sig.map(([off, t]) => [b.name, off, t, b.uuid ?? "", b.label ?? ""]),
          ),
        );
      continue;
    }
    if (points(c.k, b).length > 0 || busyDisk(c, b)) {
      c.err(`wipefs: error: ${f}: probing initialization failed: Device or resource busy\n`);
      code = 1;
      continue;
    }
    for (const [off, t, bytes] of sig)
      if (!o.has("q"))
        c.say(
          `${f}: ${bytes.split(" ").length} bytes were erased at offset 0x${off.slice(2).padStart(8, "0")} (${t}): ${bytes}`,
        );
    if (o.has("n")) continue;
    if (b.table) commit(c.k, b, undefined, []);
    wipe(b);
    syncDev(c.k);
  }
  return code;
};

export const PARTITIONS: Record<string, CommandFn> = {
  fdisk,
  parted,
  sfdisk,
  partprobe,
  wipefs,
};
