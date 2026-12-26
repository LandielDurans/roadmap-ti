// A máquina por dentro: cron, kernel, módulos, parâmetros, AppArmor, namespaces, idioma e partida.
import { type Cmd, type CommandFn, lpad, pad } from "../cmd";
import { parseCrontab } from "../cron";
import { dirname, FsError } from "../fs";
import { KERNEL } from "../image";
import { type Co, Quit } from "../kernel";
import { setSysctl } from "../proc";
import { strftime } from "../time";
import { grid } from "./disk";
import { asRoot } from "./files";
import { chosenEditor } from "./screen";
import { become, shellEnv, su } from "./sudo";

// ---------- cron ----------
const TEMPLATE =
  "# Edit this file to introduce tasks to be run by cron.\n# \n# Each task to run has to be defined through a single line\n# indicating with different fields when the task will be run\n# and what command to run for the task\n# \n# To define the time you can provide concrete values for\n# minute (m), hour (h), day of month (dom), month (mon),\n# and day of week (dow) or use '*' in these fields (for 'any').\n# \n# Notice that tasks will be started based on the cron's system\n# daemon's notion of time and timezones.\n# \n# Output of the crontab jobs (including errors) is sent through\n# email to the user the crontab file belongs to (unless redirected).\n# \n# For example, you can run a backup of all your user accounts\n# at 5 a.m every week with:\n# 0 5 * * 1 tar -zcf /var/backups/home.tgz /home/\n# \n# For more information see the manual pages of crontab(5) and cron(8)\n# \n# m h  dom mon dow   command\n";
const crontab: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("u:lerin", {});
  const acc = c.k.accounts;
  const me = acc.user(c.p.ruid);
  const name = o.get("u") ?? me?.name ?? "";
  if (o.has("u") && c.p.ruid !== 0 && name !== me?.name) {
    c.err("must be privileged to use -u\n");
    return 1;
  }
  if (o.has("u") && !acc.user(name)) {
    c.err(`crontab:  user \`${name}' unknown\n`);
    return 1;
  }
  const fs = asRoot(c);
  const listed = (f: string) =>
    fs.look(f) &&
    fs
      .read(f)
      .split("\n")
      .some((l) => l.trim() === me?.name);
  if (
    c.p.ruid !== 0 &&
    (fs.look("/etc/cron.allow") ? !listed("/etc/cron.allow") : listed("/etc/cron.deny"))
  ) {
    c.err(
      `You (${me?.name}) are not allowed to use this program (crontab)\nSee crontab(1) for more information\n`,
    );
    return 1;
  }
  const spool = "/var/spool/cron/crontabs";
  const path = `${spool}/${name}`;
  const save = (text: string, label: string): boolean => {
    const { errors } = parseCrontab(text, name);
    if (errors.length > 0) {
      for (const e of errors) c.err(`"${label}":${e.line}: ${e.msg}\n`);
      c.err("errors in crontab file, can't install.\n");
      return false;
    }
    if (text !== "" && !text.endsWith("\n")) {
      c.err("new crontab file is missing newline before EOF, can't install.\n");
      return false;
    }
    if (!fs.isDir(spool)) fs.mkdirp(spool, 0o1730);
    // O `crontab` grava um temporário na pasta e o renomeia por cima.
    const n = fs.look(path) ? fs.replace(path, text) : fs.write(path, text);
    n.mode = 0o600;
    n.uid = acc.user(name)?.uid ?? 0;
    n.gid = acc.group("crontab")?.gid ?? 0;
    c.k.sys.log("crontab", `(${me?.name}) REPLACE (${name})`, { pid: c.p.pid });
    return true;
  };
  if (o.has("l")) {
    if (!fs.look(path)) {
      c.err(`no crontab for ${name}\n`);
      return 1;
    }
    c.out(fs.read(path));
    return 0;
  }
  if (o.has("r")) {
    if (!fs.look(path)) {
      c.err(`no crontab for ${name}\n`);
      return 1;
    }
    if (o.has("i")) {
      const a = yield* c.ask(`crontab: really delete ${name}'s crontab? (y/n) `);
      if (!/^y/i.test(a ?? "")) return 0;
    }
    fs.unlink(path);
    c.k.sys.log("crontab", `(${me?.name}) DELETE (${name})`, { pid: c.p.pid });
    return 0;
  }
  if (o.has("e")) {
    const old = fs.look(path) ? fs.read(path) : undefined;
    if (old === undefined) c.err(`no crontab for ${name} - using an empty one\n`);
    const temp = `/tmp/crontab.${c.k.sys.uuid(`cron${c.p.pid}`).slice(0, 6)}/crontab`;
    fs.mkdirp(temp.replace(/\/crontab$/, ""), 0o700);
    fs.stat(dirname(temp)).uid = c.p.ruid;
    const n = fs.write(temp, old ?? TEMPLATE);
    n.uid = c.p.ruid;
    const start = n.data;
    const done = () => {
      fs.unlink(temp);
      fs.rmdir(temp.replace(/\/crontab$/, ""));
    };
    for (;;) {
      const failed = yield* chosenEditor(c, temp, ["VISUAL", "EDITOR"]);
      const text = fs.read(temp);
      if (failed) {
        c.err(`crontab: "${c.env("VISUAL") || c.env("EDITOR")}" exited with status ${failed}\n`);
        done();
        return 1;
      }
      if (text === start) {
        c.err("No modification made\n");
        done();
        return old === undefined ? 1 : 0;
      }
      c.err("crontab: installing new crontab\n");
      if (save(text, temp)) {
        done();
        return 0;
      }
      let a: string | null = null;
      do a = yield* c.ask("Do you want to retry the same edit? (y/n) ");
      while (a !== null && !/^[yn]/i.test(a.trim()));
      if (a === null || /^n/i.test(a.trim())) {
        c.err(`crontab: edits left in ${temp}\n`);
        return 1;
      }
    }
  }
  const file = o.rest[0];
  if (file === undefined) {
    c.err(
      "crontab: usage error: file name must be specified for replace\nusage:\tcrontab [-u user] file\n\tcrontab [ -u user ] [ -i ] { -e | -l | -r }\n\t\t(default operation is replace, per 1003.2)\n\t-e\t(edit user's crontab)\n\t-l\t(list user's crontab)\n\t-r\t(delete user's crontab)\n\t-i\t(prompt before deleting user's crontab)\n",
    );
    return 1;
  }
  let text = "";
  if (file === "-") text = yield* c.stdin();
  else {
    // O arquivo é lido com a permissão de quem chamou, não com a do grupo do programa.
    try {
      text = c.fs.read(file);
    } catch (e) {
      c.err(`${file}: ${c.why(e)}\n`);
      return 1;
    }
  }
  return save(text, file) ? 0 : 1;
};

// ---------- Parâmetros do kernel ----------
const sysctl: CommandFn = (c: Cmd) => {
  const o = c.opts("anwp::eqNr:bXAxdf::h", {
    all: "a",
    values: "n",
    write: "w",
    "load::": "p",
    system: "system",
    ignore: "e",
    quiet: "q",
    names: "N",
    "pattern:": "r",
  });
  const { sysctl: map } = c.k.sys;
  let code = 0;
  const show = (k: string) => {
    const v = map.get(k) ?? "";
    c.say(o.has("n") ? v : o.has("N") ? k : `${k} = ${v}`);
  };
  const set = (raw: string, from?: string): void => {
    const m = /^-?\s*([\w./*-]+)\s*=\s*(.*)$/.exec(raw);
    if (!m) {
      c.err(
        from
          ? `sysctl: ${from}: invalid syntax, continuing...\n`
          : `sysctl: "${raw}" must be of the form name=value\n`,
      );
      code = 1;
      return;
    }
    const k = (m[1] as string).replace(/\//g, ".");
    if (!map.has(k)) {
      if (!o.has("e"))
        c.err(
          `sysctl: cannot stat /proc/sys/${k.replace(/\./g, "/")}: No such file or directory\n`,
        );
      code = 1;
      return;
    }
    if (!c.root) {
      c.err(`sysctl: permission denied on key "${k}"${from ? ", ignoring" : ""}\n`);
      code = 1;
      return;
    }
    const v = (m[2] as string).trim();
    if (/^-?\d+(\s+-?\d+)*$/.test(map.get(k) ?? "") && !/^-?\d+(\s+-?\d+)*$/.test(v)) {
      c.err(`sysctl: setting key "${k}": Invalid argument\n`);
      code = 1;
      return;
    }
    setSysctl(c.k, k, v);
    if (!o.has("q")) show(k);
  };
  const load = (f: string) => {
    let text = "";
    try {
      text = c.fs.read(f);
    } catch (e) {
      c.err(`sysctl: cannot open "${f}": ${c.why(e)}\n`);
      code = 255;
      return;
    }
    for (const [i, l] of text.split("\n").entries())
      if (l.trim() && !/^\s*[#;]/.test(l)) set(l.trim(), `${f}(${i + 1})`);
  };
  if (o.has("system")) {
    const files = new Map<string, string>();
    for (const d of ["/usr/lib/sysctl.d", "/run/sysctl.d", "/etc/sysctl.d"])
      if (c.fs.isDir(d))
        for (const f of c.fs.readdir(d)) if (f.endsWith(".conf")) files.set(f, `${d}/${f}`);
    const list = [...files].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, p]) => p);
    list.push("/etc/sysctl.conf");
    for (const f of list) {
      if (!c.fs.look(f)) continue;
      c.say(`* Applying ${f} ...`);
    }
    for (const f of list) if (c.fs.look(f)) load(f);
    return code;
  }
  if (o.has("p") || o.has("f")) {
    for (const f of [o.get("p") || o.get("f") || undefined, ...o.rest]
      .filter((x): x is string => Boolean(x))
      .concat(!o.get("p") && !o.get("f") && o.rest.length === 0 ? ["/etc/sysctl.conf"] : []))
      load(f);
    return code;
  }
  if (o.has("a")) {
    const re = o.has("r") ? new RegExp(o.get("r") as string) : undefined;
    for (const k of [...map.keys()].sort()) if (!re || re.test(k)) show(k);
    return 0;
  }
  if (o.rest.length === 0) {
    c.err(
      "\nUsage:\n sysctl [options] [variable[=value] ...]\n\nOptions:\n  -a, --all            display all variables\n  -n, --values         print only values of the given variable(s)\n  -p, --load[=<file>]  read values from file\n      --system         read values from all system directories\n  -w, --write          enable writing a value to variable\n\nFor more details see sysctl(8).\n",
    );
    return 1;
  }
  for (const a of o.rest) {
    if (a.includes("=")) set(a);
    else {
      const k = a.replace(/\//g, ".");
      const under = [...map.keys()].filter((x) => x.startsWith(`${k}.`)).sort();
      if (map.has(k)) show(k);
      else if (under.length > 0) for (const x of under) show(x);
      else {
        if (!o.has("e"))
          c.err(
            `sysctl: cannot stat /proc/sys/${k.replace(/\./g, "/")}: No such file or directory\n`,
          );
        code = 1;
      }
    }
  }
  return code;
};
const dmesg: CommandFn = (c: Cmd) => {
  const o = c.opts("THwl:f:kxncCWerSduLt:P", {
    ctime: "T",
    human: "H",
    follow: "w",
    "level:": "l",
    "facility:": "f",
    kernel: "k",
    decode: "x",
    clear: "C",
    "read-clear": "c",
    "follow-new": "W",
    reltime: "e",
    raw: "r",
    "color::": "color",
    notime: "t2",
    "time-format:": "tf",
    nopager: "P",
    "since:": "since",
    "until:": "until",
    userspace: "u",
  });
  if (!c.root && c.k.sys.sysctl.get("kernel.dmesg_restrict") !== "0") {
    c.err("dmesg: read kernel buffer failed: Operation not permitted\n");
    return 1;
  }
  if (o.has("C"))
    c.limit(
      "`dmesg -C` apaga as mensagens do kernel. Aqui elas ficam, porque o diário e o `/var/log/kern.log` são montados a partir delas.",
    );
  const LEVEL = ["emerg", "alert", "crit", "err", "warn", "notice", "info", "debug"];
  const want = o.has("l")
    ? (o.get("l") as string)
        .split(",")
        .flatMap((x) => (x.endsWith("+") ? LEVEL.slice(0, LEVEL.indexOf(x.slice(0, -1)) + 1) : [x]))
    : undefined;
  for (const w of want ?? []) if (!LEVEL.includes(w)) c.fail(`unknown level '${w}'`);
  const { boot, timezone, journal } = c.k.sys;
  for (const e of journal) {
    if (e.ident !== "kernel" || e.at < boot) continue;
    const lv = LEVEL[e.prio ?? 6] as string;
    if (want && !want.includes(lv)) continue;
    const up = (e.at - boot) / 1000;
    const when =
      o.has("T") || o.has("H") || o.get("tf") === "ctime"
        ? strftime("%a %b %e %H:%M:%S %Y", e.at, timezone)
        : o.get("tf") === "iso"
          ? strftime("%Y-%m-%dT%H:%M:%S,000000%:z", e.at, timezone)
          : lpad(up.toFixed(6), 12);
    c.say(
      `${o.has("x") ? `kern  :${pad(lv, 6)}: ` : ""}${o.has("t2") || o.has("t") ? "" : `[${when}] `}${e.msg}`,
    );
  }
  return 0;
};
const lsmod: CommandFn = (c: Cmd) => {
  c.say("Module                  Size  Used by");
  for (const m of c.k.sys.modules)
    c.say(
      `${pad(m.name, 19)} ${lpad(String(m.size), 8)}  ${m.used.length}${m.used.length > 0 ? ` ${m.used.join(",")}` : ""}`,
    );
};
/** Módulos que existem no disco: [tamanho, descrição, dependências]. */
const MODULES: Record<string, [number, string, string[]]> = {
  br_netfilter: [32768, "Linux ethernet netfilter firewall bridge", ["bridge"]],
  bridge: [421888, "Ethernet bridge driver", ["stp", "llc"]],
  stp: [12288, "SAP/STP demux", ["llc"]],
  llc: [16384, "LLC IEEE 802.2 core support", []],
  overlay: [212992, "Overlay filesystem", []],
  ip_vs: [221184, "IP Virtual Server", ["nf_conntrack"]],
  nf_conntrack: [196608, "Netfilter connection tracking", []],
  xfs: [2453504, "SGI XFS with ACLs, security attributes, realtime", []],
  btrfs: [2031616, "BTRFS filesystem", ["raid6_pq", "xor"]],
  raid6_pq: [122880, "RAID6 Q-syndrome calculations", []],
  xor: [20480, "RAID5 checksumming functions", []],
  usb_storage: [86016, "USB Mass Storage driver for Linux", []],
  vfat: [20480, "VFAT filesystem support", ["fat"]],
  fat: [106496, "FAT filesystem support", []],
  nfs: [573440, "NFS client support", []],
  wireguard: [114688, "WireGuard secure network tunnel", []],
  zram: [40960, "Compressed RAM Block Device", []],
  dummy: [12288, "Dummy network interface driver", []],
  loop: [40960, "Loopback device support", []],
  tun: [69632, "Universal TUN/TAP device driver", []],
  bonding: [196608, "Ethernet Channel Bonding Driver", ["tls"]],
  "8021q": [45056, "802.1Q/802.1ad VLAN Protocol", ["garp", "mrp"]],
  garp: [20480, "IEEE 802.1D Generic Attribute Registration Protocol", []],
  mrp: [20480, "IEEE 802.1Q Multiple Registration Protocol", []],
  cramfs: [49152, "Compressed ROM file system", []],
  dccp: [131072, "DCCP - Datagram Congestion Controlled Protocol", []],
  sctp: [454656, "Support for the SCTP protocol (RFC2960)", ["libcrc32c"]],
  libcrc32c: [12288, "CRC32c (Castagnoli) calculations", []],
};
/** Regras de /etc/modprobe.d: `blacklist` só vale para carga automática; `install x /bin/false` proíbe. */
const barred = (c: Cmd, name: string): boolean => {
  const fs = asRoot(c);
  if (!fs.isDir("/etc/modprobe.d")) return false;
  return fs
    .readdir("/etc/modprobe.d")
    .some(
      (f) =>
        f.endsWith(".conf") &&
        new RegExp(`^\\s*install\\s+${name}\\s+(/usr)?/bin/(false|true)`, "m").test(
          fs.read(`/etc/modprobe.d/${f}`),
        ),
    );
};
const modprobe: CommandFn = (c: Cmd) => {
  const o = c.opts("rvnfqDacC:R:i", {
    remove: "r",
    verbose: "v",
    "dry-run": "n",
    "show-depends": "D",
    showconfig: "c",
    quiet: "q",
    all: "a",
  });
  const { modules } = c.k.sys;
  const name = (o.rest[0] ?? "").replace(/-/g, "_");
  if (!name) {
    c.err("modprobe: ERROR: missing parameters. See -h.\n");
    return 1;
  }
  const loaded = modules.find((m) => m.name === name);
  if (!loaded && !MODULES[name]) {
    c.err(
      o.has("r")
        ? `modprobe: FATAL: Module ${name} not found.\n`
        : `modprobe: FATAL: Module ${o.rest[0]} not found in directory /lib/modules/${KERNEL}\n`,
    );
    return 1;
  }
  if (!c.root && !o.has("n") && !o.has("D")) {
    c.err(
      o.has("r")
        ? `modprobe: ERROR: ../libkmod/libkmod-module.c:856 kmod_module_remove_module() could not remove '${name}': Operation not permitted\n`
        : `modprobe: ERROR: could not insert '${name}': Operation not permitted\n`,
    );
    return 1;
  }
  if (o.has("r")) {
    if (!loaded) return 0;
    if (loaded.used.length > 0) {
      c.err(`modprobe: FATAL: Module ${name} is in use.\n`);
      return 1;
    }
    if (!o.has("n")) {
      c.k.sys.modules = modules.filter((m) => m !== loaded);
      for (const m of c.k.sys.modules) m.used = m.used.filter((x) => x !== name);
    }
    return 0;
  }
  const add = (n: string, by?: string) => {
    const have = c.k.sys.modules.find((m) => m.name === n);
    const [size, , deps] = MODULES[n] ?? [20480, "", []];
    if (have) {
      if (by && !have.used.includes(by)) have.used.push(by);
      return;
    }
    for (const d of deps) add(d, n);
    if (o.has("v") || o.has("D")) c.say(`insmod /lib/modules/${KERNEL}/kernel/${n}.ko.zst `);
    if (!o.has("n") && !o.has("D"))
      c.k.sys.modules.unshift({ name: n, size, used: by ? [by] : [] });
  };
  if (barred(c, name)) {
    if (o.has("v") || o.has("n")) c.say("install /bin/false ");
    if (!o.has("n"))
      c.err(
        `modprobe: ERROR: ../libkmod/libkmod-module.c:1047 command_do() Error running install command '/bin/false' for module ${name}: retcode 1\nmodprobe: ERROR: could not insert '${name}': Invalid argument\n`,
      );
    return o.has("n") ? 0 : 1;
  }
  add(name);
  return 0;
};
const rmmod: CommandFn = (c: Cmd) => {
  const o = c.opts("fvs", {});
  let code = 0;
  for (const n of o.rest) {
    const name = n.replace(/-/g, "_").replace(/\.ko.*$/, "");
    const m = c.k.sys.modules.find((x) => x.name === name);
    if (!m) c.err(`rmmod: ERROR: Module ${name} is not currently loaded\n`);
    else if (!c.root)
      c.err(
        `rmmod: ERROR: ../libkmod/libkmod-module.c:856 kmod_module_remove_module() could not remove '${name}': Operation not permitted\nrmmod: ERROR: could not remove module ${name}: Operation not permitted\n`,
      );
    else if (m.used.length > 0)
      c.err(`rmmod: ERROR: Module ${name} is in use by: ${m.used.join(" ")}\n`);
    else {
      c.k.sys.modules = c.k.sys.modules.filter((x) => x !== m);
      for (const x of c.k.sys.modules) x.used = x.used.filter((y) => y !== name);
      continue;
    }
    code = 1;
  }
  return code;
};
const modinfo: CommandFn = (c: Cmd) => {
  const o = c.opts("F:dalpn0k:", { "field:": "F" });
  let code = 0;
  for (const n of o.rest) {
    const name = n.replace(/-/g, "_");
    const hit =
      MODULES[name] ??
      (c.k.sys.modules.some((m) => m.name === name)
        ? [0, "Linux kernel module", [] as string[]]
        : undefined);
    if (!hit) {
      c.err(`modinfo: ERROR: Module ${n} not found.\n`);
      code = 1;
      continue;
    }
    const f: [string, string][] = [
      ["filename", `/lib/modules/${KERNEL}/kernel/${name}.ko.zst`],
      ["description", hit[1] as string],
      ["license", "GPL"],
      ["srcversion", c.k.sys.uuid(name).replace(/-/g, "").slice(0, 23).toUpperCase()],
      ["depends", (hit[2] as string[]).join(",")],
      ["retpoline", "Y"],
      ["intree", "Y"],
      ["name", name],
      ["vermagic", `${KERNEL} SMP preempt mod_unload modversions `],
    ];
    const field =
      o.get("F") ??
      (o.has("d") ? "description" : o.has("n") ? "filename" : o.has("l") ? "license" : undefined);
    if (field) c.say(f.find(([k]) => k === field)?.[1] ?? "");
    else for (const [k, v] of f) c.say(`${pad(`${k}:`, 15)} ${v}`);
  }
  return code;
};
const lscpu: CommandFn = (c: Cmd) => {
  const o = c.opts("eap::bcyJxB", { "extended::": "e", "parse::": "p", json: "J" });
  if (o.has("J"))
    c.unsupported("`lscpu -J`", "Mostra os dados da CPU em JSON.", "Aqui, use `lscpu` sem opção.");
  if (o.has("e")) {
    c.out(
      grid(
        [
          { title: "CPU", right: true },
          { title: "NODE", right: true },
          { title: "SOCKET", right: true },
          { title: "CORE", right: true },
          { title: "L1d:L1i:L2:L3" },
          { title: "ONLINE", right: true },
        ],
        [0, 1].map((n) => [String(n), "0", "0", String(n), `${n}:${n}:${n}:0`, "yes"]),
      ),
    );
    return 0;
  }
  if (o.has("p")) {
    c.say(
      "# The following is the parsable format, which can be fed to other\n# programs. Each different item in every column has an unique ID\n# starting usually from zero.\n# CPU,Core,Socket,Node,,L1d,L1i,L2,L3\n0,0,0,0,,0,0,0,0\n1,1,0,0,,1,1,1,0",
    );
    return 0;
  }
  c.say(
    "Architecture:             x86_64\n  CPU op-mode(s):         32-bit, 64-bit\n  Address sizes:          46 bits physical, 48 bits virtual\n  Byte Order:             Little Endian\nCPU(s):                   2\n  On-line CPU(s) list:    0,1\nVendor ID:                GenuineIntel\n  Model name:             Intel(R) Xeon(R) CPU @ 2.20GHz\n    CPU family:           6\n    Model:                85\n    Thread(s) per core:   1\n    Core(s) per socket:   2\n    Socket(s):            1\n    Stepping:             7\n    BogoMIPS:             4400.00\n    Flags:                fpu vme de pse tsc msr pae mce cx8 apic sep mtrr pge mca cmov pat pse36 clflush mmx fxsr sse sse2 ss ht syscall nx pdpe1gb rdtscp lm constant_tsc aes avx avx2 hypervisor lahf_lm\nVirtualization features:  \n  Hypervisor vendor:      KVM\n  Virtualization type:    full\nCaches (sum of all):      \n  L1d:                    64 KiB (2 instances)\n  L1i:                    64 KiB (2 instances)\n  L2:                     2 MiB (2 instances)\n  L3:                     38.5 MiB (1 instance)\nNUMA:                     \n  NUMA node(s):           1\n  NUMA node0 CPU(s):      0,1",
  );
  return 0;
};
const lsmem: CommandFn = (c: Cmd) =>
  c.say(
    "RANGE                                  SIZE  STATE REMOVABLE BLOCK\n0x0000000000000000-0x000000007fffffff    2G online       yes  0-15\n\nMemory block size:       128M\nTotal online memory:       2G\nTotal offline memory:      0B",
  );

// ---------- AppArmor ----------
interface Profile {
  name: string;
  file: string;
  mode: "enforce" | "complain" | "unconfined";
}
function profiles(c: Cmd): Profile[] {
  const fs = asRoot(c);
  const dir = "/etc/apparmor.d";
  const out: Profile[] = [];
  if (!fs.isDir(dir)) return out;
  for (const f of fs.readdir(dir)) {
    if (fs.look(`${dir}/${f}`)?.kind !== "f" || fs.look(`${dir}/disable/${f}`, false)) continue;
    const m = /^(?:profile\s+)?(\S+)(?:\s+(\/\S+))?\s*(?:flags=\(([^)]*)\)\s*)?\{/m.exec(
      fs.read(`${dir}/${f}`),
    );
    if (m)
      out.push({
        name: m[1] as string,
        file: f,
        mode: /complain/.test(m[3] ?? "")
          ? "complain"
          : /unconfined/.test(m[3] ?? "")
            ? "unconfined"
            : "enforce",
      });
  }
  return out.sort((a, b) => (a.name < b.name ? -1 : 1));
}
const aaStatus: CommandFn = (c: Cmd) => {
  const o = c.opts("vh", {
    verbose: "v",
    enabled: "enabled",
    profiled: "profiled",
    enforced: "enforced",
    complaining: "complaining",
    json: "json",
    "pretty-json": "json",
    count: "count",
  });
  if (o.has("json"))
    c.unsupported("`aa-status --json`", "Mostra o mesmo em JSON.", "Aqui, use `sudo aa-status`.");
  if (o.has("enabled")) return 0;
  if (!c.root) {
    c.err(
      "apparmor module is loaded.\nYou do not have enough privilege to read the profile set.\n",
    );
    return 4;
  }
  const all = profiles(c);
  const by = (m: Profile["mode"]) => all.filter((p) => p.mode === m);
  if (o.has("profiled") || o.has("enforced") || o.has("complaining")) {
    c.say(
      String(
        o.has("profiled") ? all.length : by(o.has("enforced") ? "enforce" : "complain").length,
      ),
    );
    return 0;
  }
  const short = (n: string) => n.replace(/^\/(usr\/)?s?bin\//, "");
  const procs = [...c.k.procs.values()].flatMap((p) => {
    const exe = short(p.argv[0]?.split(" ")[0]?.replace(/:$/, "") ?? "");
    const hit = all.find((x) => short(x.name) === exe);
    return hit ? [{ p, hit, exe }] : [];
  });
  const list = (rows: string[]) => rows.map((r) => `\n   ${r}`).join("");
  const running = (m: Profile["mode"]) =>
    procs
      .filter((x) => x.hit.mode === m)
      .map((x) => `/usr/sbin/${x.exe} (${x.p.pid}) ${x.hit.name}`);
  c.say(
    `apparmor module is loaded.\n${all.length} profiles are loaded.\n${by("enforce").length} profiles are in enforce mode.${list(by("enforce").map((p) => p.name))}\n${by("complain").length} profiles are in complain mode.${list(by("complain").map((p) => p.name))}\n0 profiles are in prompt mode.\n0 profiles are in kill mode.\n${by("unconfined").length} profiles are in unconfined mode.${list(by("unconfined").map((p) => p.name))}\n${procs.length} processes have profiles defined.\n${running("enforce").length} processes are in enforce mode.${list(running("enforce"))}\n${running("complain").length} processes are in complain mode.${list(running("complain"))}\n0 processes are in prompt mode.\n0 processes are in kill mode.\n0 processes are unconfined but have a profile defined.\n0 processes are in mixed mode.`,
  );
  return 0;
};
const aaMode: CommandFn = (c: Cmd) => {
  const o = c.opts("d:r", {});
  if (!c.root) {
    c.err(`${c.name}: ERROR: You need to be root to use this command\n`);
    return 1;
  }
  const fs = asRoot(c);
  let code = 0;
  for (const what of o.rest) {
    const p =
      profiles(c).find(
        (x) =>
          x.name === what ||
          x.file === what ||
          `/etc/apparmor.d/${x.file}` === what ||
          x.file === what.replace(/^\//, "").replace(/\//g, "."),
      ) ??
      (fs.look(`/etc/apparmor.d/disable/${what.replace(/^.*\//, "")}`, false)
        ? { name: what, file: what.replace(/^.*\//, ""), mode: "enforce" as const }
        : undefined);
    if (!p) {
      c.err(
        `Can't find ${what} in the system path list. If the name of the application\nis correct, please run 'which ${what}' as a user with correct PATH\nenvironment set up in order to find the fully-qualified path and\nuse the full path as parameter.\n`,
      );
      code = 1;
      continue;
    }
    const path = `/etc/apparmor.d/${p.file}`;
    const off = `/etc/apparmor.d/disable/${p.file}`;
    if (c.name === "aa-disable") {
      c.say(`Disabling ${path}.`);
      fs.mkdirp("/etc/apparmor.d/disable", 0o755);
      if (!fs.look(off, false)) fs.symlink(path, off);
      continue;
    }
    if (fs.look(off, false)) fs.unlink(off);
    const complain = c.name === "aa-complain";
    c.say(`Setting ${path} to ${complain ? "complain" : "enforce"} mode.`);
    const text = fs.read(path);
    const bare = text.replace(/^((?:profile\s+)?\S+(?:\s+\/\S+)?)\s*flags=\([^)]*\)\s*\{/m, "$1 {");
    fs.write(
      path,
      complain
        ? bare.replace(/^((?:profile\s+)?[^\s#]\S*(?:\s+\/\S+)?)\s*\{/m, "$1 flags=(complain) {")
        : bare,
    );
  }
  return code;
};

// ---------- Contêineres por baixo ----------
const NS = ["cgroup", "ipc", "mnt", "net", "pid", "time", "user", "uts"].map(
  (n, i) => [n, 4026531835 + i] as const,
);
const lsns: CommandFn = (c: Cmd) => {
  const o = c.opts("t:p:lno:rJuW", { "type:": "t", "task:": "p" });
  const all = [...c.k.procs.values()].filter((p) => c.root || p.uid === c.p.uid);
  const first = all[0];
  const rows = NS.filter(([n]) => !o.has("t") || o.get("t") === n).map(([n, id]) => [
    String(id),
    n,
    String(all.length),
    String(first?.pid ?? 1),
    c.k.accounts.userName(first?.uid ?? 0),
    (first?.argv.join(" ") ?? "").slice(0, 40),
  ]);
  c.out(
    grid(
      [
        { title: "NS", right: true },
        { title: "TYPE" },
        { title: "NPROCS", right: true },
        { title: "PID", right: true },
        { title: "USER" },
        { title: "COMMAND" },
      ],
      rows,
      !o.has("n"),
    ),
  );
};
const isolate: CommandFn = (c: Cmd) =>
  c.unsupported(
    `\`${c.name}\``,
    c.name === "unshare"
      ? "Roda um programa em namespaces novos: é o que um contêiner faz por baixo."
      : c.name === "chroot"
        ? "Roda um programa com outra pasta no lugar da raiz."
        : "Faz parte do isolamento de processos.",
    "Aqui, veja os namespaces com `lsns` e `ls -l /proc/$$/ns`, e os limites em `/sys/fs/cgroup`.",
  );
const affinity: CommandFn = (c: Cmd) => {
  const o = c.opts("pca", { pid: "p", "cpu-list": "c" }, "", { stop: true });
  if (!o.has("p")) c.limit("Aqui o `taskset` só consulta: `taskset -cp PID`.");
  const pid = o.rest.at(-1) ?? "";
  if (!c.k.procs.has(Number(pid))) c.fail(`failed to get pid ${pid}'s affinity: No such process`);
  c.say(
    o.has("c")
      ? `pid ${pid}'s current affinity list: 0,1`
      : `pid ${pid}'s current affinity mask: 3`,
  );
  return 0;
};

// ---------- Partida ----------
const grub: CommandFn = (c: Cmd) => {
  const o = c.opts("o:h", { "output:": "o" });
  const mk = c.name === "grub-mkconfig";
  if (!c.root) {
    c.err(
      mk
        ? "/usr/sbin/grub-mkconfig: 260: cannot create /boot/grub/grub.cfg.new: Permission denied\n"
        : "/usr/sbin/grub-mkconfig: You must run this as root\n",
    );
    return 1;
  }
  const fs = asRoot(c);
  const conf = new Map<string, string>();
  const read = (f: string) => {
    for (const l of fs.look(f) ? fs.read(f).split("\n") : []) {
      const m = /^\s*(GRUB_\w+)=(.*)$/.exec(l);
      if (m) conf.set(m[1] as string, (m[2] as string).replace(/^(["'])(.*)\1$/, "$2"));
    }
  };
  read("/etc/default/grub");
  if (fs.isDir("/etc/default/grub.d"))
    for (const f of fs.readdir("/etc/default/grub.d"))
      if (f.endsWith(".cfg")) read(`/etc/default/grub.d/${f}`);
  const line = [conf.get("GRUB_CMDLINE_LINUX"), conf.get("GRUB_CMDLINE_LINUX_DEFAULT")]
    .filter(Boolean)
    .join(" ");
  const root = "root=UUID=8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55";
  const text = `#\n# DO NOT EDIT THIS FILE\n#\n# It is automatically generated by grub-mkconfig using templates\n# from /etc/grub.d and settings from /etc/default/grub\n#\nset default="${conf.get("GRUB_DEFAULT") ?? "0"}"\nset timeout_style=${conf.get("GRUB_TIMEOUT_STYLE") ?? "menu"}\nset timeout=${conf.get("GRUB_TIMEOUT") ?? "5"}\n\nmenuentry 'Ubuntu' --class ubuntu --class gnu-linux --class gnu --class os {\n\tlinux\t/boot/vmlinuz-${KERNEL} ${root} ro  ${line}\n\tinitrd\t/boot/initrd.img-${KERNEL}\n}\nmenuentry 'Ubuntu, with Linux ${KERNEL} (recovery mode)' --class ubuntu {\n\tlinux\t/boot/vmlinuz-${KERNEL} ${root} ro recovery nomodeset\n\tinitrd\t/boot/initrd.img-${KERNEL}\n}\n`;
  if (mk && !o.has("o")) {
    c.out(text);
    c.err("Generating grub configuration file ...\ndone\n");
    return 0;
  }
  const dest = o.get("o") ?? "/boot/grub/grub.cfg";
  c.err(
    `Sourcing file \`/etc/default/grub'\nGenerating grub configuration file ...\nFound linux image: /boot/vmlinuz-${KERNEL}\nFound initrd image: /boot/initrd.img-${KERNEL}\nWarning: os-prober will not be executed to detect other bootable partitions.\nSystems on them will not be added to the GRUB boot configuration.\nCheck GRUB_DISABLE_OS_PROBER documentation entry.\ndone\n`,
  );
  fs.mkdirp("/boot/grub", 0o755);
  fs.write(dest, text).mode = 0o444;
  return 0;
};
const initramfs: CommandFn = (c: Cmd) => {
  const o = c.opts("uck:dvb:", {});
  if (!c.root) {
    c.err("update-initramfs: ERROR: you must be root to run this\n".replace("ERROR: ", ""));
    return 1;
  }
  if (!o.has("u") && !o.has("c") && !o.has("d")) {
    c.err("You must specify at least one of -c, -u, or -d.\n");
    return 1;
  }
  c.say(`update-initramfs: ${o.has("d") ? "Deleting" : "Generating"} /boot/initrd.img-${KERNEL}`);
  const n = c.fs.look(`/boot/initrd.img-${KERNEL}`);
  if (n) n.mtime = c.now;
  return 0;
};

// ---------- Idioma, bibliotecas e miudezas ----------
const LC = [
  "LC_CTYPE",
  "LC_NUMERIC",
  "LC_TIME",
  "LC_COLLATE",
  "LC_MONETARY",
  "LC_MESSAGES",
  "LC_PAPER",
  "LC_NAME",
  "LC_ADDRESS",
  "LC_TELEPHONE",
  "LC_MEASUREMENT",
  "LC_IDENTIFICATION",
];
const locale: CommandFn = (c: Cmd) => {
  const o = c.opts("amck", { "all-locales": "a", charmaps: "m" });
  if (o.has("a")) c.say("C\nC.utf8\nen_US.utf8\nPOSIX");
  else if (o.has("m")) c.say("ASCII\nISO-8859-1\nUTF-8");
  else if (o.rest[0] === "charmap") c.say("UTF-8");
  else {
    const lang = c.env("LANG") ?? "";
    const all = c.env("LC_ALL") ?? "";
    c.say(
      `LANG=${lang}\nLANGUAGE=${c.env("LANGUAGE") ?? ""}\n${LC.map((k) => (c.env(k) ? `${k}=${c.env(k)}` : `${k}="${all || lang || "POSIX"}"`)).join("\n")}\nLC_ALL=${all}`,
    );
  }
};
const localectl: CommandFn = (c: Cmd) => {
  const [verb = "status", ...rest] = c.args;
  const fs = asRoot(c);
  if (verb === "status") {
    const lang = fs.look("/etc/default/locale")
      ? (/^LANG="?([^"\n]*)/m.exec(fs.read("/etc/default/locale"))?.[1] ?? "")
      : "C.UTF-8";
    c.say(
      `System Locale: LANG=${lang}\n    VC Keymap: (unset)\n   X11 Layout: us\n    X11 Model: pc105`,
    );
    return 0;
  }
  if (verb === "list-locales") {
    c.say("C.UTF-8\nen_US.UTF-8");
    return 0;
  }
  if (verb === "set-locale") {
    if (!c.root) {
      c.err("Failed to issue method call: Access denied\n");
      return 1;
    }
    fs.write(
      "/etc/default/locale",
      `${rest.map((r) => (r.includes("=") ? r : `LANG=${r}`)).join("\n")}\n`,
    );
    return 0;
  }
  return c.unsupported(
    `\`localectl ${verb}\``,
    "Ajusta teclado e idioma do console.",
    "Aqui há `status`, `list-locales` e `set-locale`.",
  );
};
const ldd: CommandFn = (c: Cmd) => {
  let code = 0;
  for (const f of c.args.filter((a) => !a.startsWith("-"))) {
    const n = c.fs.look(f);
    if (!n) {
      c.err(
        `ldd: ./${f}: No such file or directory\n`.replace(
          "./",
          f.startsWith("/") || f.startsWith(".") ? "" : "./",
        ),
      );
      code = 1;
    } else if (!n.data.startsWith("\x7fELF")) {
      c.say("\tnot a dynamic executable");
      code = 1;
    } else
      c.say(
        `\tlinux-vdso.so.1 (0x00007ffd8a3f2000)\n\tlibc.so.6 => /lib/x86_64-linux-gnu/libc.so.6 (0x00007f1b2c000000)\n\t/lib64/ld-linux-x86-64.so.2 (0x00007f1b2c4a1000)`,
      );
  }
  return code;
};
const dircolors: CommandFn = (c: Cmd) => {
  const o = c.opts("bcp", { "bourne-shell": "b", sh: "b", "print-database": "p" });
  if (o.has("p"))
    c.say(
      "# Configuration file for dircolors, a utility to help you set the\n# LS_COLORS environment variable used by GNU ls with the --color option.\nDIR 01;34\nLINK 01;36\nEXEC 01;32\nSETUID 37;41\nSTICKY_OTHER_WRITABLE 30;42",
    );
  else
    c.say(
      "LS_COLORS='rs=0:di=01;34:ln=01;36:mh=00:pi=40;33:so=01;35:do=01;35:bd=40;33;01:cd=40;33;01:or=40;31;01:mi=00:su=37;41:sg=30;43:ca=00:tw=30;42:ow=34;42:st=37;44:ex=01;32:*.tar=01;31:*.gz=01;31:*.zip=01;31:';\nexport LS_COLORS",
    );
};
const hwclock: CommandFn = (c: Cmd) => {
  const o = c.opts("rwsuvl", { show: "r", systohc: "w", hctosys: "s", utc: "u", verbose: "v" });
  if (!c.root) {
    c.err(
      "hwclock: Cannot access the Hardware Clock via any known method.\nhwclock: Use the --verbose option to see the details of our search for an access method.\n",
    );
    return 1;
  }
  if (!o.has("w") && !o.has("s"))
    c.say(strftime("%Y-%m-%d %H:%M:%S.000000%:z", c.now, c.k.sys.timezone));
  return 0;
};
/** `systemd-run` sem opção de isolamento: um serviço passageiro. */
const systemdRun: CommandFn = (c: Cmd) =>
  c.unsupported(
    "`systemd-run`",
    "Roda um comando como serviço temporário, com limites de memória e CPU.",
    "Aqui, escreva a unidade em `/etc/systemd/system/nome.service` com `MemoryMax=` e `CPUQuota=` e suba com `systemctl start`.",
  );
const udevadm: CommandFn = (c: Cmd) => {
  if (/^(trigger|settle|control)$/.test(c.args[0] ?? "")) {
    if (c.root || c.args[0] === "settle") return 0;
    c.err(`Failed to ${c.args[0]}: Permission denied\n`);
    return 1;
  }
  return c.unsupported(
    "`udevadm`",
    "Consulta e recarrega as regras que criam os arquivos de `/dev`.",
    "Aqui, veja os discos com `lsblk` e os módulos com `lsmod`.",
  );
};
const alternatives: CommandFn = (c: Cmd) => {
  const o = c.opts("", {
    config: "config",
    display: "display",
    list: "list",
    query: "display",
    "get-selections": "gs",
    set: "set",
    install: "install",
    auto: "auto",
  });
  const name = o.rest[0] ?? "";
  if ((o.has("config") || o.has("display") || o.has("list")) && name === "editor") {
    if (o.has("list")) c.say("/bin/nano");
    else if (o.has("config"))
      c.say(
        "There is only one alternative in link group editor (providing /usr/bin/editor): /bin/nano\nNothing to configure.",
      );
    else
      c.say(
        "editor - auto mode\n  link best version is /bin/nano\n  link currently points to /bin/nano\n  link editor is /usr/bin/editor\n/bin/nano - priority 40",
      );
    return 0;
  }
  if (o.has("gs")) {
    c.say(
      `${pad("awk", 30)} ${pad("auto", 8)} /usr/bin/mawk\n${pad("editor", 30)} ${pad("auto", 8)} /bin/nano\n${pad("pager", 30)} ${pad("auto", 8)} /usr/bin/less`,
    );
    return 0;
  }
  if (o.has("list") || o.has("display") || o.has("config")) {
    c.err(`update-alternatives: error: no alternatives for ${name}\n`);
    return 2;
  }
  return c.unsupported(
    "Essa ação do `update-alternatives`",
    "Escolhe qual programa atende por um nome genérico, como `editor`.",
    "Aqui há `--config editor` e `--get-selections`.",
  );
};
const rcd: CommandFn = function* (c: Cmd): Co {
  const [name = "", verb = ""] = c.args.filter((a) => a !== "-f");
  const map: Record<string, string> = {
    enable: "enable",
    disable: "disable",
    defaults: "enable",
    remove: "disable",
  };
  if (!map[verb]) {
    c.err(
      "usage: update-rc.d [-f] <basename> remove\n       update-rc.d [-f] <basename> defaults\n       update-rc.d [-f] <basename> defaults-disabled\n       update-rc.d <basename> disable|enable [S|2|3|4|5]\n",
    );
    return 1;
  }
  const p = c.child(["systemctl", map[verb], name]);
  if (typeof p === "number") throw new Quit(p);
  yield* c.wait(p);
  return p.code;
};
/** `getopt` de scripts antigos: arruma os argumentos na ordem que o `case` espera. */
const getopt: CommandFn = (c: Cmd) => {
  const o = c.opts(
    "o:l:n:asuTqQ",
    { "options:": "o", "longoptions:": "l", "long:": "l", "name:": "n", alternative: "a" },
    "",
    { stop: true },
  );
  const spec = o.get("o") ?? o.rest.shift() ?? "";
  const longs = (o.get("l") ?? "").split(",").filter(Boolean);
  const quote = (s: string) => `'${s.replace(/'/g, "'\\''")}'`;
  const out: string[] = [];
  const free: string[] = [];
  const list = [...o.rest];
  const who = o.get("n") ?? "getopt";
  let code = 0;
  while (list.length > 0) {
    const a = list.shift() as string;
    if (a === "--") {
      free.push(...list);
      break;
    }
    if (a.startsWith("--")) {
      const [n = "", v] = a.slice(2).split(/=(.*)/s);
      const hit = longs.find((l) => l.replace(/:+$/, "") === n);
      if (!hit) {
        c.err(`${who}: unrecognized option '--${n}'\n`);
        code = 1;
        continue;
      }
      out.push(`--${n}`);
      if (hit.endsWith(":")) {
        const x = v ?? list.shift();
        if (x === undefined) {
          c.err(`${who}: option '--${n}' requires an argument\n`);
          code = 1;
        } else out.push(quote(x));
      }
    } else if (a.startsWith("-") && a.length > 1) {
      for (let i = 1; i < a.length; i++) {
        const at = spec.replace(/^[+-]/, "").indexOf(a[i] as string);
        if (at < 0 || a[i] === ":") {
          c.err(`${who}: invalid option -- '${a[i]}'\n`);
          code = 1;
          continue;
        }
        out.push(`-${a[i]}`);
        if (spec.replace(/^[+-]/, "")[at + 1] === ":") {
          const x = a.slice(i + 1) || list.shift();
          if (x === undefined) {
            c.err(`${who}: option requires an argument -- '${a[i]}'\n`);
            code = 1;
          } else out.push(quote(x));
          break;
        }
      }
    } else free.push(a);
  }
  c.say(` ${[...out, "--", ...free.map(quote)].join(" ")}`);
  return code;
};
const runuser: CommandFn = function* (c: Cmd): Co {
  if (!c.root) {
    c.err("runuser: may not be used by non-root users\n");
    return 1;
  }
  // `-u`: roda o programa direto, sem shell e sem passar pelo sudo. Sem ele, age como o `su`.
  if (!/^(-u|--user)/.test(c.args[0] ?? "")) return (yield* su(c) as Co) ?? 0;
  const o = c.opts("u:g:G:", { "user:": "u", "group:": "g", "supp-group:": "G" }, "", {
    stop: true,
  });
  const { accounts: acc } = c.k;
  const name = o.get("u") ?? "";
  const u = acc.user(name);
  if (!u)
    c.fail(
      `user ${name} does not exist or the user entry does not contain all the required fields`,
    );
  const group = o.get("g");
  const gid = group === undefined ? undefined : acc.group(group)?.gid;
  if (group !== undefined && gid === undefined) c.fail(`group ${group} does not exist`);
  const typed = o.rest[0];
  if (typed === undefined) c.fail("no command was specified");
  const env = new Map([...c.p.env, ...shellEnv(u)]);
  const path = typed.includes("/") ? typed : c.which(typed)[0];
  const p = c.k.spawn(c.p, { argv: o.rest, env });
  become(c, p, u, gid);
  try {
    if (!path) throw new FsError("ENOENT", typed);
    p.task = c.k.loader(p, path, o.rest);
  } catch (e) {
    c.k.exit(p, 1);
    c.k.reap(p.pid);
    c.fail(`failed to execute ${typed}: ${c.why(e)}`);
  }
  yield* c.wait(p);
  return p.sig ? 128 + p.sig : p.code;
};

export const HOST: Record<string, CommandFn> = {
  crontab,
  sysctl,
  dmesg,
  lsmod,
  modprobe,
  rmmod,
  modinfo,
  lscpu,
  lsmem,
  "aa-status": aaStatus,
  apparmor_status: aaStatus,
  "aa-enabled"(c: Cmd) {
    c.say("Yes");
  },
  "aa-enforce": aaMode,
  "aa-complain": aaMode,
  "aa-disable": aaMode,
  lsns,
  unshare: isolate,
  chroot: isolate,
  taskset: affinity,
  "update-grub": grub,
  "grub-mkconfig": grub,
  "update-initramfs": initramfs,
  locale,
  localectl,
  ldd,
  ldconfig: () => 0,
  depmod: () => 0,
  dircolors,
  hwclock,
  "systemd-run": systemdRun,
  udevadm,
  "update-alternatives": alternatives,
  "update-rc.d": rcd,
  getopt,
  runuser,
};
