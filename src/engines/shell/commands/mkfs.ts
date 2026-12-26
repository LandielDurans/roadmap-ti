// Sistemas de arquivos e swap: mkfs, fsck, resize2fs, tune2fs, mkswap, swapon.
import { type Cmd, type CommandFn, pad, parseSize } from "../cmd";
import type { Co } from "../kernel";
import { format, fstab, GiB, nodeOf, syncDev, usage, wipe } from "../storage";
import type { Block } from "../system";
import { dev, grid, long, mountsOf, points, short } from "./disk";
import { busyDisk, commit } from "./partitions";

const mkfs = (forced?: string): CommandFn =>
  function* (c: Cmd): Co {
    const argv = [...c.args];
    let type = forced;
    if (!type) {
      const i = argv.findIndex((a) => a === "-t" || a === "--type");
      const j = argv.findIndex((a) => /^(-t.+|--type=)/.test(a));
      if (i >= 0) [, type] = argv.splice(i, 2);
      else if (j >= 0) type = (argv.splice(j, 1)[0] as string).replace(/^(-t|--type=)/, "");
      type ??= "ext2";
    }
    if (!/^(ext[234]|xfs|vfat|fat|msdos)$/.test(type)) {
      if (/^(btrfs|ntfs|exfat|f2fs|jfs|minix|bfs|cramfs)$/.test(type))
        c.unsupported(
          `\`mkfs.${type}\``,
          "Cria outro tipo de sistema de arquivos.",
          "Aqui há `ext4`, `ext3`, `ext2`, `xfs` e `vfat`.",
        );
      c.err(`mkfs: failed to execute mkfs.${type}: No such file or directory\n`);
      return 1;
    }
    if (type === "fat" || type === "msdos") type = "vfat";
    const ext = type.startsWith("ext");
    const flags = new Map<string, string>();
    const files: string[] = [];
    const takes = ext
      ? /^-(L|m|U|b|i|I|N|O|E|T|t|J|M|C|G|g|d|e|r|l|z)$/
      : type === "xfs"
        ? /^-(L|b|d|i|l|m|n|s|r|p)$/
        : /^-(F|n|i|s|S|f|b|r|R|h|D|M|g|N)$/;
    for (let i = 0; i < argv.length; i++) {
      const a = argv[i] as string;
      if (takes.test(a)) flags.set(a.slice(1), argv[++i] ?? "");
      else if (a.startsWith("-") && a.length > 1) for (const x of a.slice(1)) flags.set(x, "1");
      else files.push(a);
    }
    if (ext && flags.has("t")) type = flags.get("t") as string;
    const f = files[0];
    const head = ext
      ? "mke2fs 1.47.0 (5-Feb-2023)"
      : type === "vfat"
        ? "mkfs.fat 4.2 (2021-01-31)"
        : "";
    if (!f) {
      c.err(
        ext
          ? "Usage: mkfs.ext4 [-c|-l filename] [-b block-size] [-C cluster-size]\n\t[-i bytes-per-inode] [-I inode-size] [-J journal-options]\n\t[-L volume-label] [-m reserved-blocks-percentage] [-F] [-q] device [blocks-count]\n"
          : `no device name given in argument list\n`,
      );
      return 1;
    }
    if (head && !flags.has("q")) c.err(`${head}\n`);
    const b = dev(c, f);
    const node = c.fs.look(f);
    if (!node) {
      c.err(
        ext
          ? `The file ${f} does not exist and no size was specified.\n`
          : type === "xfs"
            ? `Error accessing specified device ${f}: No such file or directory\n`
            : `mkfs.vfat: unable to open ${f}: No such file or directory\n`,
      );
      return 1;
    }
    if (!b) {
      if (node.kind === "f")
        c.limit(
          "Criar um sistema de arquivos dentro de um arquivo comum não funciona aqui. Use o disco livre `/dev/sdb`.",
        );
      c.err(`${f} is not a block special device.\n`);
      return 1;
    }
    if (!c.root) {
      c.err(
        ext
          ? `mkfs.${type}: Permission denied while trying to determine filesystem size\n`
          : type === "xfs"
            ? `mkfs.xfs: cannot open ${f}: Permission denied\n`
            : `mkfs.vfat: unable to open ${f}: Permission denied\n`,
      );
      return 1;
    }
    const label = flags.get(type === "vfat" ? "n" : "L");
    if (points(c.k, b).length > 0) {
      c.err(
        ext
          ? `${f} is mounted; will not make a filesystem here!\n`
          : type === "xfs"
            ? `mkfs.xfs: ${f} contains a mounted filesystem\n`
            : `mkfs.vfat: ${f} contains a mounted filesystem.\n`,
      );
      return 1;
    }
    if (c.k.sys.vgs.some((v) => v.pvs.includes(b.name)) || (b.type === "disk" && busyDisk(c, b))) {
      c.err(
        ext
          ? `${f} is apparently in use by the system; will not make a filesystem here!\n`
          : `mkfs.${type}: ${f} contains a mounted filesystem\n`,
      );
      return 1;
    }
    if (type === "xfs" && b.size < 300 * 1024 ** 2) {
      c.err("Filesystem must be larger than 300MB.\n");
      return 1;
    }
    if (label && label.length > (type === "vfat" ? 11 : type === "xfs" ? 12 : 16)) {
      c.err(
        ext
          ? `Warning: label too long; will be truncated to '${label.slice(0, 16)}'\n\n`
          : `label too long\n`,
      );
      if (!ext) return 1;
    }
    const has = b.table
      ? `Found a ${b.table} partition table in ${f}`
      : b.fs
        ? `${f} contains a ${b.fs} file system${b.label ? ` labelled '${b.label}'` : ""}`
        : undefined;
    if (has && type === "xfs" && !flags.has("f")) {
      c.err(
        `mkfs.xfs: ${f} appears to contain an existing ${b.table ? `partition table (${b.table})` : `filesystem (${b.fs})`}.\nmkfs.xfs: Use the -f option to force overwrite.\n`,
      );
      return 1;
    }
    if (has && ext && !flags.has("F") && c.k.isTty(c.p, 0)) {
      const a = yield* c.ask(`${has}\nProceed anyway? (y,N) `);
      if (!/^y/i.test(a ?? "")) return 1;
    }
    if (flags.has("n") && ext) return 0;
    if (b.table) commit(c.k, b, undefined, []);
    format(c.k, b, type, label?.slice(0, 16), flags.get("U"));
    if (flags.has("q")) return 0;
    const blocks = Math.floor(b.size / 4096);
    if (ext) {
      const inodes = Math.ceil(blocks / 4 / 8192) * 8192;
      const groups = [1, 3, 5, 7, 9, 25, 27, 49, 81, 125, 243, 343]
        .map((g) => g * 32768)
        .filter((x) => x < blocks);
      const lines: string[] = [];
      let l = "\t";
      for (const [i, g] of groups.entries()) {
        const t = `${g}${i < groups.length - 1 ? ", " : ""}`;
        if (l.length + t.length > 72) {
          lines.push(l);
          l = "\t";
        }
        l += t;
      }
      lines.push(l);
      const journal =
        b.size > 32 * GiB ? 65536 : b.size > 4 * GiB ? 16384 : b.size > GiB / 2 ? 4096 : 1024;
      c.say(
        `Creating filesystem with ${blocks} 4k blocks and ${inodes} inodes\nFilesystem UUID: ${b.uuid}\n${groups.length > 0 ? `Superblock backups stored on blocks: \n${lines.join("\n").replace(/, $/gm, ", ")}\n` : ""}\nAllocating group tables: done                            \nWriting inode tables: done                            \n${type === "ext2" ? "" : `Creating journal (${journal} blocks): done\n`}Writing superblocks and filesystem accounting information: done\n`,
      );
    } else if (type === "xfs") {
      const ag = Math.floor(blocks / 4);
      c.say(
        `meta-data=${pad(f, 22)} isize=512    agcount=4, agsize=${ag} blks\n         =                       sectsz=512   attr=2, projid32bit=1\n         =                       crc=1        finobt=1, sparse=1, rmapbt=1\n         =                       reflink=1    bigtime=1 inobtcount=1 nrext64=0\ndata     =                       bsize=4096   blocks=${blocks}, imaxpct=25\n         =                       sunit=0      swidth=0 blks\nnaming   =version 2              bsize=4096   ascii-ci=0, ftype=1\nlog      =internal log           bsize=4096   blocks=16384, version=2\n         =                       sectsz=512   sunit=0 blks, lazy-count=1\nrealtime =none                   extsz=4096   blocks=0, rtextents=0`,
      );
    }
    return 0;
  };
const mkswap: CommandFn = (c: Cmd) => {
  const o = c.opts("L:U:fcp:v:q", { "label:": "L", "uuid:": "U", force: "f" });
  const f = o.rest[0];
  if (!f) {
    c.err("mkswap: error: Nowhere to set up swap on?\n");
    return 1;
  }
  const n = c.fs.look(f);
  if (!n) {
    c.err(`mkswap: cannot open ${f}: No such file or directory\n`);
    return 1;
  }
  if (!c.fs.can(f, 2)) {
    c.err(`mkswap: cannot open ${f}: Permission denied\n`);
    return 1;
  }
  const b = n.kind === "b" ? dev(c, f) : undefined;
  if (c.k.sys.swaps.some((s) => s.name === c.fs.real(f)) || (b && points(c.k, b).length > 0)) {
    c.err(`mkswap: error: ${f} is mounted; will not make swapspace\n`);
    return 1;
  }
  const size = b ? b.size : c.k.fs.size(n);
  if (size < 40960) {
    c.err(`mkswap: error: swap area needs to be at least 40 KiB\n`);
    return 1;
  }
  if (!b && n.mode & 0o077)
    c.err(
      `mkswap: ${f}: insecure permissions ${(n.mode & 0o777).toString(8).padStart(4, "0")}, fix with: chmod 0600 ${f}\n`,
    );
  if (!b && n.uid !== 0)
    c.err(`mkswap: ${f}: insecure file owner ${n.uid}, fix with: chown 0:0 ${f}\n`);
  const uuid = o.get("U") ?? c.k.sys.uuid(`swap:${f}:${c.now}`);
  if (b) {
    wipe(b);
    Object.assign(b, { fs: "swap", uuid, label: o.get("L") });
    syncDev(c.k);
  } else {
    // A assinatura fica no começo do arquivo, sem mudar o tamanho dele.
    n.data = `SWAPSPACE2 ${uuid}`;
    n.size = size;
    n.mtime = c.now;
  }
  c.say(
    `Setting up swapspace version 1, size = ${long(size - 4096)} (${size - 4096} bytes)\n${o.has("L") ? `LABEL=${o.get("L")}` : "no label"}, UUID=${uuid}`,
  );
  return 0;
};
const swapon: CommandFn = (c: Cmd) => {
  const o = c.opts("asvp:d::L:U:ef", {
    all: "a",
    summary: "s",
    "show::": "show",
    "priority:": "p",
    noheadings: "nh",
    raw: "raw",
    bytes: "bytes",
    verbose: "v",
  });
  const { swaps } = c.k.sys;
  if (o.has("s") || o.has("show") || (o.rest.length === 0 && !o.has("a"))) {
    if (o.has("s")) {
      c.out(c.fs.read("/proc/swaps"));
      return 0;
    }
    if (swaps.length > 0)
      c.out(
        grid(
          [
            { title: "NAME" },
            { title: "TYPE" },
            { title: "SIZE", right: true },
            { title: "USED", right: true },
            { title: "PRIO", right: true },
          ],
          swaps.map((s) => [
            s.name,
            s.name.startsWith("/dev") ? "partition" : "file",
            short(s.size),
            "0B",
            String(s.prio),
          ]),
          !o.has("nh"),
        ),
      );
    return 0;
  }
  let code = 0;
  const list = o.has("a")
    ? fstab(c.k)
        .rows.filter((r) => r.type === "swap" && !/noauto/.test(r.opts))
        .map((r) => ({ f: r.spec, prio: Number(/pri=(\d+)/.exec(r.opts)?.[1] ?? Number.NaN) }))
    : o.rest.map((f) => ({ f, prio: Number(o.get("p") ?? Number.NaN) }));
  for (const { f, prio } of list) {
    const bad = (s: string) => {
      c.err(`swapon: ${s}\n`);
      code = o.has("a") ? 255 : 255;
    };
    const b = dev(c, f);
    const n = b ? undefined : c.fs.look(f);
    if (!b && !n) {
      bad(
        /^(UUID|LABEL)=/.test(f)
          ? `cannot find the device for ${f}`
          : `cannot open ${f}: No such file or directory`,
      );
      continue;
    }
    if (!c.root) {
      bad(`cannot open ${f}: Permission denied`);
      continue;
    }
    const name = b ? (b.type === "lvm" ? `/dev/dm-${b.minor}` : nodeOf(b)) : c.fs.real(f);
    if (swaps.some((s) => s.name === name)) {
      if (!o.has("a")) bad(`${f}: swapon failed: Device or resource busy`);
      continue;
    }
    if (b ? b.fs !== "swap" : !n?.data.startsWith("SWAPSPACE2")) {
      bad(`${f}: read swap header failed`);
      continue;
    }
    if (n && n.mode & 0o077)
      c.err(
        `swapon: ${f}: insecure permissions ${(n.mode & 0o777).toString(8).padStart(4, "0")}, 0600 suggested.\n`,
      );
    const size = (b ? b.size : c.k.fs.size(n as NonNullable<typeof n>)) - 4096;
    swaps.push({ name, size, prio: Number.isNaN(prio) ? -2 - swaps.length : prio });
    c.k.sys.log(
      "kernel",
      `Adding ${Math.floor(size / 1024)}k swap on ${name}.  Priority:${swaps.at(-1)?.prio} extents:1 across:${Math.floor(size / 1024)}k`,
    );
  }
  return code;
};
const swapoff: CommandFn = (c: Cmd) => {
  const o = c.opts("avL:U:", { all: "a" });
  const { sys } = c.k;
  if (!c.root) {
    c.err("swapoff: Not superuser.\n");
    return 1;
  }
  if (o.has("a")) {
    sys.swaps = [];
    return 0;
  }
  let code = 0;
  for (const f of o.rest) {
    const b = dev(c, f);
    const name = b
      ? b.type === "lvm"
        ? `/dev/dm-${b.minor}`
        : nodeOf(b)
      : c.fs.look(f)
        ? c.fs.real(f)
        : f;
    if (!sys.swaps.some((s) => s.name === name)) {
      c.err(
        `swapoff: ${f}: swapoff failed: ${b || c.fs.look(f) ? "Invalid argument" : "No such file or directory"}\n`,
      );
      code = 4;
    }
    sys.swaps = sys.swaps.filter((s) => s.name !== name);
  }
  return code;
};
const fsck: CommandFn = (c: Cmd) => {
  const o = c.opts("AaCfnpyMNPRTVt:lrsvcb:B:DE:kL:", {});
  const direct = /^(e2fsck|fsck\.ext[234])$/.test(c.name);
  if (!direct && !o.has("T")) c.say("fsck from util-linux 2.39.3");
  const list = o.has("A")
    ? fstab(c.k)
        .rows.filter(
          (r) => r.pass !== "0" && r.type !== "swap" && !(o.has("R") && r.target === "/"),
        )
        .map((r) => r.spec)
    : o.rest;
  if (o.has("N")) {
    for (const f of list)
      c.say(
        `[/usr/sbin/fsck.${dev(c, f)?.fs ?? "ext4"} (1) -- ${mountsOf(c.k, dev(c, f) as Block)[0]?.target ?? f}] fsck.${dev(c, f)?.fs ?? "ext4"} ${f} `,
      );
    return 0;
  }
  let code = 0;
  for (const f of list) {
    const b = dev(c, f);
    if (!b) {
      c.err(
        `e2fsck 1.47.0 (5-Feb-2023)\nfsck.ext4: No such file or directory while trying to open ${f}\nPossibly non-existent device?\n`,
      );
      code = 8;
      continue;
    }
    if (b.fs === "xfs") {
      c.say(
        "If you wish to check the consistency of an XFS filesystem or\nrepair a damaged filesystem, see xfs_repair(8).",
      );
      continue;
    }
    c.err("e2fsck 1.47.0 (5-Feb-2023)\n");
    if (!c.root) {
      c.err(
        `fsck.ext4: Permission denied while trying to open ${f}\nYou must have r/w access to the filesystem or be root\n`,
      );
      code = 8;
      continue;
    }
    if (mountsOf(c.k, b).length > 0 && !o.has("n")) {
      c.err(`${f} is mounted.\ne2fsck: Cannot continue, aborting.\n\n\n`);
      code = 8;
      continue;
    }
    if (!b.fs?.startsWith("ext")) {
      c.err(
        `fsck.ext2: Bad magic number in super-block while trying to open ${f}\n\nThe superblock could not be read or does not describe a valid ext2/ext3/ext4\nfilesystem.  If the device is valid and it really contains an ext2/ext3/ext4\nfilesystem (and not swap or ufs or something else), then the superblock\nis corrupt, and you might try running e2fsck with an alternate superblock:\n    e2fsck -b 8193 <device>\n or\n    e2fsck -b 32768 <device>\n\n`,
      );
      code = 8;
      continue;
    }
    const blocks = Math.floor((b.fsSize ?? b.size) / 4096);
    const inodes = Math.ceil(blocks / 4 / 8192) * 8192;
    const u = usage(c.k, {
      at: 0,
      root: b.root ?? 0,
      target: "",
      source: nodeOf(b),
      type: b.fs,
      opts: "",
    });
    const used = Math.round((u.used + (b.fsSize ?? b.size) / 1024 - u.total) / 4);
    if (o.has("f")) {
      c.say(
        "Pass 1: Checking inodes, blocks, and sizes\nPass 2: Checking directory structure\nPass 3: Checking directory connectivity\nPass 4: Checking reference counts\nPass 5: Checking group summary information",
      );
      b.checked = c.now;
    }
    c.say(
      `${b.label ?? f}: ${o.has("f") ? "" : "clean, "}${u.iused}/${inodes} files${o.has("f") ? " (0.0% non-contiguous)" : ""}, ${used}/${blocks} blocks`,
    );
  }
  return code;
};
const resize2fs: CommandFn = (c: Cmd) => {
  const o = c.opts("fFpMPd:S:z:", {});
  const [f, want] = o.rest;
  c.err("resize2fs 1.47.0 (5-Feb-2023)\n");
  if (!f) {
    c.err(
      "Usage: resize2fs [-d debug_flags] [-f] [-F] [-M] [-P] [-p] device [-b|-s|new_size] [-S RAID-stride] [-z undo_file]\n\n",
    );
    return 1;
  }
  const b = dev(c, f);
  if (!b) {
    if (c.fs.look(f)?.kind === "d")
      c.err(
        `resize2fs: Is a directory while trying to open ${f}\nCouldn't find valid filesystem superblock.\n`,
      );
    else c.err(`open: No such file or directory while opening ${f}\n`);
    return 1;
  }
  if (!c.root) {
    c.err(`open: Permission denied while opening ${f}\n`);
    return 1;
  }
  if (!b.fs?.startsWith("ext")) {
    c.err(
      `resize2fs: Bad magic number in super-block while trying to open ${f}\nCouldn't find valid filesystem superblock.\n`,
    );
    return 1;
  }
  const now = Math.floor((b.fsSize ?? b.size) / 4096);
  const to = want
    ? Math.floor(
        (/^\d+$/.test(want)
          ? Number(want) * 4096
          : /^\d+s$/.test(want)
            ? Number(want.slice(0, -1)) * 512
            : parseSize(want)) / 4096,
      )
    : Math.floor(b.size / 4096);
  if (Number.isNaN(to)) {
    c.err(`resize2fs: Invalid new size: ${want}\n`);
    return 1;
  }
  if (to > Math.floor(b.size / 4096)) {
    c.err(
      `The containing partition (or device) is only ${Math.floor(b.size / 4096)} (4k) blocks.\nYou requested a new size of ${to} blocks.\n\n`,
    );
    return 1;
  }
  const m = mountsOf(c.k, b)[0];
  if (to === now) {
    c.err(`The filesystem is already ${now} (4k) blocks long.  Nothing to do!\n\n`);
    return 0;
  }
  if (m) {
    c.say(`Filesystem at ${nodeOf(b)} is mounted on ${m.target}; on-line resizing required`);
    if (to < now) {
      c.err("resize2fs: On-line shrinking not supported\n");
      return 1;
    }
    c.say(
      `old_desc_blocks = ${Math.ceil(now / 32768 / 64)}, new_desc_blocks = ${Math.ceil(to / 32768 / 64)}`,
    );
  } else if (!o.has("f") && (b.checked === undefined || to < now)) {
    if (b.checked === undefined) {
      c.err(`Please run 'e2fsck -f ${f}' first.\n\n`);
      return 1;
    }
  }
  if (!m) c.say(`Resizing the filesystem on ${nodeOf(b)} to ${to} (4k) blocks.`);
  b.fsSize = to * 4096;
  c.say(`The filesystem on ${nodeOf(b)} is now ${to} (4k) blocks long.\n`);
  return 0;
};
const growfs: CommandFn = (c: Cmd) => {
  const o = c.opts("dD:nxe:l:L:m:", {});
  const f = o.rest[0] ?? "";
  const m =
    c.k.fs.mounts.find((x) => c.fs.look(f) && x.target === c.fs.real(f)) ??
    c.k.fs.mounts.find((x) => dev(c, x.source) === dev(c, f) && dev(c, f));
  const b = m && dev(c, m.source);
  if (!m || !b || b.fs !== "xfs") {
    c.err(`xfs_growfs: ${f} is not a mounted XFS filesystem\n`);
    return 1;
  }
  if (!c.root) {
    c.err("xfs_growfs: XFS_IOC_FSGROWFSDATA xfsctl failed: Operation not permitted\n");
    return 1;
  }
  const old = Math.floor((b.fsSize ?? b.size) / 4096);
  const now = Math.floor(b.size / 4096);
  c.say(
    `meta-data=${pad(m.source, 22)} isize=512    agcount=4, agsize=${Math.floor(old / 4)} blks\ndata     =                       bsize=4096   blocks=${old}, imaxpct=25`,
  );
  if (now === old) c.say("data size unchanged, skipping");
  else c.say(`data blocks changed from ${old} to ${now}`);
  b.fsSize = b.size;
  return 0;
};
const tune2fs: CommandFn = (c: Cmd) => {
  const e2label = c.name === "e2label";
  const dump = c.name === "dumpe2fs";
  const o = c.opts(e2label ? "" : dump ? "hbfixo:" : "lL:m:c:i:U:r:o:O:e:E:C:T:M:jfu:g:J:", {});
  const f = o.rest[0];
  if (!f) c.usage("missing operand");
  const b = dev(c, f);
  if (!b || !c.root || !b.fs?.startsWith("ext")) {
    c.err(
      `${e2label ? "" : `${c.name} 1.47.0 (5-Feb-2023)\n`}${c.name}: ${!b ? "No such file or directory" : c.root ? "Bad magic number in super-block" : "Permission denied"} while trying to open ${f}\n${b ? "" : "Couldn't find valid filesystem superblock.\n"}`,
    );
    return 1;
  }
  if (e2label) {
    if (o.rest[1] !== undefined) {
      b.label = o.rest[1] || undefined;
      syncDev(c.k);
    } else c.say(b.label ?? "");
    return 0;
  }
  if (o.has("l") || dump) {
    const blocks = Math.floor((b.fsSize ?? b.size) / 4096);
    const inodes = Math.ceil(blocks / 4 / 8192) * 8192;
    const u = usage(c.k, {
      at: 0,
      root: b.root ?? 0,
      target: "",
      source: nodeOf(b),
      type: b.fs,
      opts: "",
    });
    c.say(
      `${dump ? "dumpe2fs" : "tune2fs"} 1.47.0 (5-Feb-2023)\nFilesystem volume name:   ${b.label ?? "<none>"}\nLast mounted on:          ${mountsOf(c.k, b)[0]?.target ?? "<not available>"}\nFilesystem UUID:          ${b.uuid}\nFilesystem magic number:  0xEF53\nFilesystem revision #:    1 (dynamic)\nFilesystem features:      has_journal ext_attr resize_inode dir_index orphan_file filetype extent 64bit flex_bg metadata_csum_seed sparse_super large_file huge_file dir_nlink extra_isize metadata_csum\nDefault mount options:    user_xattr acl\nFilesystem state:         clean\nErrors behavior:          Continue\nFilesystem OS type:       Linux\nInode count:              ${inodes}\nBlock count:              ${blocks}\nReserved block count:     ${Math.floor(blocks * (b.reserved ?? 0.05))}\nFree blocks:              ${Math.floor((u.total - u.used) / 4)}\nFree inodes:              ${inodes - u.iused}\nFirst block:              0\nBlock size:               4096\nFragment size:            4096\nMaximum mount count:      ${b.maxMounts ?? -1}\nCheck interval:           0 (<none>)\nInode size:\t          256\nJournal inode:            8`,
    );
    return 0;
  }
  c.say("tune2fs 1.47.0 (5-Feb-2023)");
  if (o.has("L")) b.label = o.get("L") || undefined;
  if (o.has("U"))
    b.uuid = o.get("U") === "random" ? c.k.sys.uuid(`${b.name}:${c.now}`) : o.get("U");
  if (o.has("m")) {
    b.reserved = Number(o.get("m")) / 100;
    c.say(
      `Setting reserved blocks percentage to ${o.get("m")}% (${Math.floor(((b.fsSize ?? b.size) / 4096) * b.reserved)} blocks)`,
    );
  }
  if (o.has("c")) {
    b.maxMounts = Number(o.get("c"));
    c.say(`Setting maximal mount count to ${o.get("c")}`);
  }
  if (o.has("i"))
    c.say(
      `Setting interval between checks to ${Number.parseInt(o.get("i") as string, 10) * 86400} seconds`,
    );
  syncDev(c.k);
  return 0;
};
const blockdev: CommandFn = (c: Cmd) => {
  const [flag, f = ""] = c.args;
  const b = dev(c, f);
  if (!b || !c.root) {
    c.err(`blockdev: cannot open ${f}: ${b ? "Permission denied" : "No such file or directory"}\n`);
    return 1;
  }
  const out: Record<string, string> = {
    "--getsize64": String(b.size),
    "--getsz": String(b.size / 512),
    "--getss": "512",
    "--getpbsz": "512",
    "--getbsz": "4096",
    "--getro": "0",
    "--getra": "256",
  };
  const v = out[flag ?? ""];
  if (v !== undefined) c.say(v);
  else if (!/^--(rereadpt|flushbufs)$/.test(flag ?? ""))
    c.unsupported(
      `\`blockdev ${flag}\``,
      "Muda ajustes do dispositivo.",
      "Aqui há `--getsize64`, `--getss` e `--getbsz`.",
    );
  return 0;
};
const losetup: CommandFn = (c: Cmd) => {
  if (c.args.length === 0 || c.args[0] === "-a" || c.args[0] === "-l" || c.args[0] === "--list")
    return 0;
  if (c.args[0] === "-f" && c.args.length === 1) {
    c.say("/dev/loop0");
    return 0;
  }
  return c.unsupported(
    "`losetup`",
    "Faz um arquivo comum parecer um disco.",
    "Aqui, use o disco livre `/dev/sdb`.",
  );
};
const repair: CommandFn = (c: Cmd) => {
  const o = c.opts("nLvdfe", {});
  const b = dev(c, o.rest[0] ?? "");
  if (b?.fs !== "xfs") {
    c.err(
      `xfs_repair: ${b ? "bad primary superblock - bad magic number !!!" : `${o.rest[0]}: No such file or directory`}\n`,
    );
    return 1;
  }
  if (points(c.k, b).length > 0) {
    c.err(
      `xfs_repair: ${o.rest[0]} contains a mounted filesystem\nxfs_repair: ${o.rest[0]} contains a mounted and writable filesystem\n\nfatal error -- couldn't initialize XFS library\n`,
    );
    return 1;
  }
  c.say(
    "Phase 1 - find and verify superblock...\nPhase 2 - using internal log\nPhase 3 - for each AG...\nPhase 4 - check for duplicate blocks...\nPhase 5 - rebuild AG headers and trees...\nPhase 6 - check inode connectivity...\nPhase 7 - verify and correct link counts...\ndone",
  );
  return 0;
};

export const MKFS: Record<string, CommandFn> = {
  mkfs: mkfs(),
  mke2fs: mkfs("ext2"),
  "mkfs.ext2": mkfs("ext2"),
  "mkfs.ext3": mkfs("ext3"),
  "mkfs.ext4": mkfs("ext4"),
  "mkfs.xfs": mkfs("xfs"),
  "mkfs.vfat": mkfs("vfat"),
  "mkfs.fat": mkfs("vfat"),
  mkswap,
  swapon,
  swapoff,
  fsck,
  e2fsck: fsck,
  "fsck.ext4": fsck,
  resize2fs,
  xfs_growfs: growfs,
  xfs_repair: repair,
  tune2fs,
  e2label: tune2fs,
  dumpe2fs: tune2fs,
  blockdev,
  losetup,
};
