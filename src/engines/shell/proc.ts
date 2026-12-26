// /proc, /sys e o que mais o kernel mostra como arquivo.
import { digest } from "./bytes";
import type { Inode } from "./fs";
import type { Builder } from "./image";
import type { Kernel, Proc } from "./kernel";
import { strftime } from "./time";

export const MEM = { total: 2014336, swap: 0 };
const TICK = 100;

/** Memória usada, em kB: base da imagem mais o que os processos declaram. */
export function memory(k: Kernel) {
  let rss = 0;
  for (const p of k.procs.values()) rss += p.state === "Z" ? 0 : p.rss;
  const used = Math.min(MEM.total - 40_000, 168_000 + Math.round(rss * 0.6));
  const cache = Math.min(914_212, MEM.total - used - 30_000);
  const swap = k.sys.swaps.reduce((n, s) => n + s.size / 1024, 0);
  const free = MEM.total - used - cache;
  return {
    total: MEM.total,
    used,
    free,
    shared: 1128,
    cache,
    available: Math.round(free + cache * 0.88),
    swap,
  };
}
export function load(k: Kernel): [number, number, number] {
  let cpu = 0;
  for (const p of k.procs.values()) if (p.state !== "Z" && p.state !== "T") cpu += p.cpu;
  const n = cpu / 100;
  return [n * 0.93 + 0.04, n * 0.81 + 0.05, n * 0.62 + 0.01];
}
const kthread = (p: Proc) => p.argv[0]?.startsWith("[") === true;
export const cmdline = (p: Proc) => p.argv.join(" ");
export const stateOf = (p: Proc): string =>
  p.state === "I"
    ? "I"
    : p.state === "T"
      ? "T"
      : p.state === "Z"
        ? "Z"
        : p.state === "R"
          ? "R"
          : "S";

const HEX = (ip: string) =>
  ip
    .split(".")
    .map((x) => Number(x).toString(16).padStart(2, "0").toUpperCase())
    .reverse()
    .join("");

export function attachProc(k: Kernel, b: Builder) {
  const { fs } = k;
  const { sys } = k;
  const add = (path: string, key: string, mode = 0o444) => {
    const n = b.put(path, "", mode);
    n.dyn = key;
    n.mtime = n.ctime = n.atime = k.now;
    return n;
  };
  const proc = b.dir("/proc", 0o555);
  for (const f of [
    "cpuinfo",
    "meminfo",
    "uptime",
    "loadavg",
    "version",
    "partitions",
    "filesystems",
    "modules",
    "swaps",
    "cmdline",
    "stat",
    "vmstat",
    "devices",
    "interrupts",
    "crypto",
  ])
    add(`/proc/${f}`, `proc:${f}`);
  b.link("/proc/mounts", "self/mounts");
  b.link("/proc/net", "self/net");
  b.link("/proc/self", "").dyn = "self";
  for (const f of ["tcp", "udp", "dev", "route", "arp", "tcp6"]) add(`/proc/net_/${f}`, `net:${f}`);
  for (const name of sys.sysctl.keys())
    add(`/proc/sys/${name.replace(/\./g, "/")}`, `sysctl:${name}`, 0o644);
  // A pasta `net` de cada processo é a mesma: um só espaço de rede.
  const net = b.files.look("/proc/net_");
  proc.kids?.delete("net_");
  for (const l of sys.links) {
    for (const f of ["address", "operstate", "mtu", "speed", "carrier"])
      add(`/sys/class/net/${l.name}/${f}`, `link:${l.name}:${f}`);
    for (const f of ["rx_bytes", "tx_bytes", "rx_errors", "tx_errors"])
      add(`/sys/class/net/${l.name}/statistics/${f}`, `link:${l.name}:${f}`);
  }
  for (const d of ["sda", "sdb", "sdc"]) {
    add(`/sys/block/${d}/size`, `blk:${d}:size`);
    add(`/sys/block/${d}/queue/rotational`, `blk:${d}:rotational`);
    add(`/sys/block/${d}/queue/scheduler`, `blk:${d}:scheduler`);
  }
  for (const [f, v] of [
    ["cgroup.controllers", "cpuset cpu io memory hugetlb pids rdma misc"],
    ["cgroup.subtree_control", "cpuset cpu io memory pids"],
    ["system.slice/memory.max", "max"],
    ["user.slice/memory.max", "max"],
    ["system.slice/ssh.service/memory.max", "max"],
    ["system.slice/ssh.service/pids.max", "2207"],
  ] as const)
    add(`/sys/fs/cgroup/${f}`, `text:${v}\n`, f.endsWith(".max") ? 0o644 : 0o444);
  add("/sys/fs/cgroup/system.slice/ssh.service/cgroup.procs", "cgprocs:ssh.service", 0o644);
  add("/sys/module/apparmor/parameters/enabled", "text:Y\n");
  add("/sys/kernel/mm/transparent_hugepage/enabled", "text:always [madvise] never\n", 0o644);
  add("/sys/class/thermal/thermal_zone0/temp", "text:41000\n");
  const flag = (ino: number) => {
    const n = fs.get(ino);
    if (n.kind !== "d") return;
    n.dyn = "dir";
    n.mode = 0o555;
    n.mtime = n.ctime = n.atime = k.now;
    for (const kid of n.kids?.values() ?? []) flag(kid);
  };
  flag(proc.ino);
  flag((b.files.look("/sys") as { ino: number }).ino);
  if (net) flag(net.ino);
  wire(k, net?.ino ?? 0);
}

/** Liga os textos gerados a um núcleo (o original ou uma cópia usada na conferência). */
export function wire(k: Kernel, netIno: number) {
  const { fs, sys } = k;
  const made = new Map<number, string>();
  const proc = fs.get(fs.root.kids?.get("proc") ?? 0);
  const kid = (
    dir: { kids?: Map<string, number> },
    name: string,
    kind: "f" | "l" | "d",
    key: string,
    mode: number,
    p: Proc,
  ) => {
    const n = fs.make(kind, mode, p.uid, p.gid);
    n.dyn = key;
    n.mtime = n.ctime = n.atime = p.start;
    dir.kids?.set(name, n.ino);
    return n;
  };
  const drop = (ino: number) => {
    const n = fs.inodes.get(ino);
    if (!n || ino === netIno) return;
    for (const c of n.kids?.values() ?? []) drop(c);
    fs.inodes.delete(ino);
  };
  for (const [name, ino] of proc.kids ?? [])
    if (/^\d+$/.test(name)) {
      proc.kids?.delete(name);
      drop(ino);
    }
  fs.refresh = () => {
    for (const [pid] of made)
      if (!k.procs.has(pid)) {
        const ino = proc.kids?.get(String(pid));
        if (ino) drop(ino);
        proc.kids?.delete(String(pid));
        made.delete(pid);
      }
    for (const p of k.procs.values()) {
      // Número e modo do link de cada arquivo aberto: 5 lê, 3 grava, 7 os dois.
      const fds =
        p.fds.size > 0
          ? [...p.fds].map(
              ([n, f]) => `${n}:${f.dev === "tty" ? 7 : (f.r ? 5 : 1) | (f.w ? 3 : 1)}`,
            )
          : ["0:7", "1:7", "2:7"];
      const sig = `${fds};${p.uid};${p.state === "Z"}`;
      const old = made.get(p.pid);
      if (old === sig) continue;
      if (old !== undefined) drop(proc.kids?.get(String(p.pid)) ?? 0);
      made.set(p.pid, sig);
      const d = fs.make("d", 0o555, p.uid, p.gid);
      d.dyn = "dir";
      d.mtime = d.ctime = p.start;
      proc.kids?.set(String(p.pid), d.ino);
      for (const f of [
        "cmdline",
        "comm",
        "status",
        "stat",
        "statm",
        "cgroup",
        "limits",
        "maps",
        "mounts",
        "mountinfo",
        "oom_score",
        "oom_score_adj",
        "io",
        "loginuid",
      ])
        kid(d, f, "f", `pid:${p.pid}:${f}`, 0o444, p);
      kid(d, "environ", "f", `pid:${p.pid}:environ`, 0o400, p);
      for (const l of ["exe", "cwd", "root"]) kid(d, l, "l", `pid:${p.pid}:${l}`, 0o777, p);
      const fd = kid(d, "fd", "d", "dir", 0o500, p);
      for (const n of p.state === "Z" || kthread(p) ? [] : fds) {
        const [at = "", can] = n.split(":");
        kid(fd, at, "l", `pid:${p.pid}:fd:${at}`, Number(can) << 6, p).size = 64;
      }
      const ns = kid(d, "ns", "d", "dir", 0o511, p);
      for (const n of ["cgroup", "ipc", "mnt", "net", "pid", "time", "user", "uts"])
        kid(ns, n, "l", `ns:${n}`, 0o777, p);
      d.kids?.set("net", netIno);
    }
  };
  fs.opened = (key) => {
    const m = /^pid:(\d+):fd:(\d+)$/.exec(key);
    const f = m && k.procs.get(Number(m[1]))?.fds.get(Number(m[2]));
    return f?.sub || (f?.node && !fs.inodes.has(f.node.ino)) ? f.node : undefined;
  };
  fs.dynamic = (key, who) => {
    const [kind = "", ...rest] = key.split(":");
    switch (kind) {
      case "self":
        return String((who as Proc | undefined)?.pid ?? 1);
      case "text":
        return key.slice(5);
      case "dir":
        return "";
      case "proc":
        return general(k, rest[0] ?? "");
      case "net":
        return network(k, rest[0] ?? "");
      case "sysctl":
        return `${sys.sysctl.get(key.slice(7)) ?? ""}\n`;
      case "ns":
        return `${rest[0]}:[${4026531834 + ["cgroup", "ipc", "mnt", "net", "pid", "time", "user", "uts"].indexOf(rest[0] ?? "") + 1}]`;
      case "cgprocs":
        return [...k.procs.values()]
          .filter((p) => p.service === rest[0])
          .map((p) => `${p.pid}\n`)
          .join("");
      case "blk": {
        const d = sys.blocks.find((x) => x.name === rest[0]);
        return rest[1] === "size"
          ? `${Math.floor((d?.size ?? 0) / 512)}\n`
          : rest[1] === "rotational"
            ? "0\n"
            : "[none] mq-deadline \n";
      }
      case "link": {
        const l = sys.links.find((x) => x.name === rest[0]);
        const v: Record<string, string> = {
          address: l?.mac ?? "",
          operstate: l?.name === "lo" ? "unknown" : l?.up ? "up" : "down",
          mtu: l?.name === "lo" ? "65536" : "1500",
          speed: "1000",
          carrier: l?.up ? "1" : "0",
        };
        return `${v[rest[1] ?? ""] ?? (rest[1]?.endsWith("bytes") ? "48210934" : "0")}\n`;
      }
      case "pid": {
        const p = k.procs.get(Number(rest[0]));
        return p ? ofProcess(k, p, rest.slice(1)) : "";
      }
      default:
        return "";
    }
  };
  fs.setting = (name) => k.sys.sysctl.get(name);
  fs.onDynWrite = (key, data) => {
    if (key.startsWith("sysctl:")) setSysctl(k, key.slice(7), data.trim());
  };
}
export function setSysctl(k: Kernel, name: string, value: string) {
  k.sys.sysctl.set(name, value.replace(/\s+/g, "\t"));
  if (name === "kernel.hostname") k.sys.hostname = value;
}

function general(k: Kernel, name: string): string {
  const { sys } = k;
  const up = (k.now - sys.boot) / 1000;
  switch (name) {
    case "uptime":
      return `${up.toFixed(2)} ${(up * 1.93).toFixed(2)}\n`;
    case "loadavg": {
      const l = load(k);
      const run = [...k.procs.values()].filter((p) => p.state === "R").length;
      return `${l.map((x) => x.toFixed(2)).join(" ")} ${Math.max(1, run)}/${k.procs.size + 62} ${k.nextPid - 1}\n`;
    }
    case "version":
      return "Linux version 6.8.0-45-generic (buildd@lcy02-amd64-115) (x86_64-linux-gnu-gcc-13 (Ubuntu 13.2.0-23ubuntu4) 13.2.0, GNU ld (GNU Binutils for Ubuntu) 2.42) #45-Ubuntu SMP PREEMPT_DYNAMIC Fri Aug 30 12:02:04 UTC 2024\n";
    case "cmdline":
      return "BOOT_IMAGE=/boot/vmlinuz-6.8.0-45-generic root=UUID=8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55 ro quiet splash\n";
    case "cpuinfo":
      return [0, 1]
        .map(
          (n) =>
            `processor\t: ${n}\nvendor_id\t: GenuineIntel\ncpu family\t: 6\nmodel\t\t: 85\nmodel name\t: Intel(R) Xeon(R) CPU @ 2.20GHz\nstepping\t: 7\nmicrocode\t: 0x1\ncpu MHz\t\t: 2200.000\ncache size\t: 39424 KB\nphysical id\t: 0\nsiblings\t: 2\ncore id\t\t: ${n}\ncpu cores\t: 2\napicid\t\t: ${n}\nfpu\t\t: yes\nflags\t\t: fpu vme de pse tsc msr pae mce cx8 apic sep mtrr pge mca cmov pat pse36 clflush mmx fxsr sse sse2 ss ht syscall nx pdpe1gb rdtscp lm constant_tsc aes avx avx2 hypervisor lahf_lm\nbogomips\t: 4400.00\naddress sizes\t: 46 bits physical, 48 bits virtual\n\n`,
        )
        .join("");
    case "meminfo": {
      const m = memory(k);
      const row = (n: string, v: number) =>
        `${`${n}:`.padEnd(15)} ${String(Math.round(v)).padStart(8)} kB\n`;
      return [
        ["MemTotal", m.total],
        ["MemFree", m.free],
        ["MemAvailable", m.available],
        ["Buffers", 41_812],
        ["Cached", m.cache - 41_812 - 96_404],
        ["SwapCached", 0],
        ["Active", m.used * 0.7 + 210_000],
        ["Inactive", m.cache * 0.6],
        ["SwapTotal", m.swap],
        ["SwapFree", m.swap],
        ["Dirty", 84],
        ["Writeback", 0],
        ["AnonPages", m.used * 0.55],
        ["Mapped", 118_240],
        ["Shmem", m.shared],
        ["Slab", 143_880],
        ["SReclaimable", 96_404],
        ["PageTables", 4_212],
        ["CommitLimit", m.total / 2],
        ["Committed_AS", m.used * 2.4],
      ]
        .map(([n, v]) => row(n as string, v as number))
        .join("");
    }
    case "partitions":
      return `major minor  #blocks  name\n\n${sys.blocks.map((b) => `${String(b.major).padStart(4)} ${String(b.minor).padStart(8)} ${String(Math.floor(b.size / 1024)).padStart(10)} ${b.type === "lvm" ? `dm-${b.minor}` : b.name}\n`).join("")}`;
    case "filesystems":
      return "nodev\tsysfs\nnodev\ttmpfs\nnodev\tproc\nnodev\tcgroup2\nnodev\tdevtmpfs\nnodev\tsecurityfs\nnodev\tpipefs\nnodev\toverlay\n\text3\n\text2\n\text4\n\tsquashfs\n\tvfat\n\txfs\n";
    case "modules":
      return sys.modules
        .map(
          (m) =>
            `${m.name} ${m.size} ${m.used.length} ${m.used.length > 0 ? `${m.used.join(",")},` : "-"} Live 0x0000000000000000\n`,
        )
        .join("");
    case "swaps":
      return `Filename\t\t\t\tType\t\tSize\t\tUsed\t\tPriority\n${sys.swaps.map((s) => `${s.name.padEnd(40)}${s.name.startsWith("/dev") ? "partition" : "file\t"}\t${Math.floor(s.size / 1024)}\t\t0\t\t${s.prio}\n`).join("")}`;
    case "stat":
      return `cpu  148213 1204 60218 ${Math.round(up * 193)} 3120 0 1804 0 0 0\ncpu0 74200 610 30112 ${Math.round(up * 96)} 1560 0 1102 0 0 0\ncpu1 74013 594 30106 ${Math.round(up * 97)} 1560 0 702 0 0 0\nctxt 91827364\nbtime ${Math.floor(sys.boot / 1000)}\nprocesses ${k.nextPid}\nprocs_running 1\nprocs_blocked 0\n`;
    case "devices":
      return "Character devices:\n  1 mem\n  4 tty\n  5 /dev/tty\n 10 misc\n136 pts\n\nBlock devices:\n  7 loop\n  8 sd\n253 device-mapper\n";
    default:
      return "";
  }
}
function network(k: Kernel, name: string): string {
  const { sys } = k;
  if (name === "dev")
    return `Inter-|   Receive                                                |  Transmit\n face |bytes    packets errs drop fifo frame compressed multicast|bytes    packets errs drop fifo colls carrier compressed\n${sys.links.map((l) => `${l.name.padStart(6)}: ${l.name === "lo" ? "182044     1732    0    0    0     0          0         0   182044     1732    0    0    0     0       0          0" : "48210934   39120    0    0    0     0          0         0  5120341   21044    0    0    0     0       0          0"}\n`).join("")}`;
  if (name === "arp")
    return "IP address       HW type     Flags       HW address            Mask     Device\n192.168.56.1     0x1         0x2         52:54:00:12:35:02     *        eth0\n";
  if (name === "route")
    return "Iface\tDestination\tGateway \tFlags\tRefCnt\tUse\tMetric\tMask\t\tMTU\tWindow\tIRTT\neth0\t00000000\t0138A8C0\t0003\t0\t0\t0\t00000000\t0\t0\t0\neth0\t0038A8C0\t00000000\t0001\t0\t0\t0\t00FFFFFF\t0\t0\t0\n";
  const v6 = name.endsWith("6");
  const list = sys.ports.filter(
    (p) => p.proto === name.slice(0, 3) && p.address.includes(":") === v6,
  );
  return `  sl  local_address rem_address   st tx_queue rx_queue tr tm->when retrnsmt   uid  timeout inode\n${list
    .map(
      (p, i) =>
        `${String(i).padStart(4)}: ${v6 ? "0".repeat(32) : HEX(p.address.replace(/%.*/, "").replace("*", "0.0.0.0"))}:${p.port.toString(16).toUpperCase().padStart(4, "0")} ${v6 ? "0".repeat(32) : "00000000"}:0000 ${p.proto === "tcp" ? "0A" : "07"} 00000000:00000000 00:00000000 00000000 ${String(k.procs.get(p.pid)?.uid ?? 0).padStart(5)}        0 ${20000 + p.port} 1 0000000000000000 100 0 0 10 0\n`,
    )
    .join("")}`;
}

/** Programa que o processo executa, como o link /proc/PID/exe. */
export function exeOf(p: Proc): string {
  const a = (p.argv[0] ?? "").replace(/^[-@]/, "");
  if (kthread(p)) return "";
  if (/^sshd:/.test(a)) return "/usr/sbin/sshd";
  if (/^nginx:/.test(a)) return "/usr/sbin/nginx";
  if (a === "/sbin/init") return "/usr/lib/systemd/systemd";
  if (a.startsWith("/")) return a.split(" ")[0]?.replace(/^\/(s?bin)\//, "/usr/$1/") ?? a;
  if (a.startsWith("(")) return "/usr/lib/systemd/systemd";
  const name = a.replace(/:.*/, "").split(" ")[0] ?? "";
  for (const d of ["/usr/bin", "/usr/sbin", "/usr/local/bin"])
    if (p.files.look(`${d}/${name}`)) return `${d}/${name}`;
  return `/usr/bin/${name}`;
}
function ofProcess(k: Kernel, p: Proc, [what = "", arg = ""]: string[]): string {
  const acc = k.accounts;
  switch (what) {
    case "cmdline":
      return kthread(p) || p.state === "Z" ? "" : p.argv.map((a) => `${a}\0`).join("");
    case "comm":
      return `${p.comm}\n`;
    case "environ":
      return [...p.env].map(([a, v]) => `${a}=${v}\0`).join("");
    case "exe":
      return exeOf(p);
    case "cwd":
      return p.cwd;
    case "root":
      return "/";
    case "fd": {
      const f = p.fds.get(Number(arg));
      if (!f)
        return p.tty !== "?"
          ? `/dev/${p.tty}`
          : arg === "0"
            ? "/dev/null"
            : `socket:[${20000 + p.pid}]`;
      if (f.dev === "tty") return "/dev/pts/0";
      if (f.dev) return `/dev/${f.dev}`;
      if (f.pipe || f.sink || f.sub) return `pipe:[${31000 + p.pid}]`;
      return f.node ? openPath(k, f.node) : "/tmp/sh-thd (deleted)";
    }
    case "loginuid":
      return p.tty === "?" ? "4294967295" : "1000";
    case "status": {
      const caps = p.uid === 0 ? "000001ffffffffff" : "0000000000000000";
      const st = stateOf(p);
      const word = { S: "sleeping", R: "running", T: "stopped", Z: "zombie", I: "idle" }[st as "S"];
      return `Name:\t${p.comm}\nUmask:\t${p.umask.toString(8).padStart(4, "0")}\nState:\t${st} (${word})\nTgid:\t${p.pid}\nNgid:\t0\nPid:\t${p.pid}\nPPid:\t${p.ppid === p.pid ? 0 : p.ppid}\nTracerPid:\t0\nUid:\t${p.ruid}\t${p.uid}\t${p.uid}\t${p.uid}\nGid:\t${p.gid}\t${p.gid}\t${p.gid}\t${p.gid}\nFDSize:\t256\nGroups:\t${p.groups.join(" ")} \nVmPeak:\t${String(p.vsz).padStart(8)} kB\nVmSize:\t${String(p.vsz).padStart(8)} kB\nVmRSS:\t${String(p.rss).padStart(8)} kB\nThreads:\t1\nSigQ:\t0/7712\nCapInh:\t0000000000000000\nCapPrm:\t${caps}\nCapEff:\t${caps}\nCapBnd:\t000001ffffffffff\nCapAmb:\t0000000000000000\nNoNewPrivs:\t0\nSeccomp:\t0\nCpus_allowed_list:\t0-1\n`;
    }
    case "stat":
      return `${p.pid} (${p.comm}) ${stateOf(p)} ${p.ppid} ${p.pgid} ${p.pgid} ${p.tty === "?" ? 0 : 34816} -1 4194304 620 0 0 0 ${Math.round(p.time * TICK)} 0 0 0 20 ${p.nice} 1 0 ${Math.max(0, Math.round(((p.start - k.sys.boot) / 1000) * TICK))} ${p.vsz * 1024} ${Math.round(p.rss / 4)}\n`;
    case "statm":
      return `${Math.round(p.vsz / 4)} ${Math.round(p.rss / 4)} ${Math.round(p.rss / 6)} 200 0 ${Math.round(p.rss / 8)} 0\n`;
    case "cgroup":
      return `0::${p.service ? `/system.slice/${p.service}` : p.tty !== "?" ? "/user.slice/user-1000.slice/session-3.scope" : p.pid === 1 ? "/init.scope" : "/"}\n`;
    case "limits":
      return "Limit                     Soft Limit           Hard Limit           Units     \nMax cpu time              unlimited            unlimited            seconds   \nMax file size             unlimited            unlimited            bytes     \nMax stack size            8388608              unlimited            bytes     \nMax core file size        0                    unlimited            bytes     \nMax processes             7712                 7712                 processes \nMax open files            1024                 1048576              files     \nMax locked memory         257793024            257793024            bytes     \n";
    case "maps": {
      const base = digest("sha256", `${p.pid}`).slice(0, 8);
      return `5${base}000-5${base}f000 r-xp 00002000 08:02 1048 ${exeOf(p)}\n7f${base}00-7f${base}ff r-xp 00028000 08:02 2210 /usr/lib/x86_64-linux-gnu/libc.so.6\n7ffd${base}0-7ffd${base}f rw-p 00000000 00:00 0 [stack]\n`;
    }
    case "mounts":
      return k.fs.mounts.map((m) => `${m.source} ${m.target} ${m.type} ${m.opts} 0 0\n`).join("");
    case "mountinfo":
      return k.fs.mounts
        .map(
          (m, i) => `${24 + i} 1 8:2 / ${m.target} ${m.opts} shared:1 - ${m.type} ${m.source} rw\n`,
        )
        .join("");
    case "oom_score":
      return "667\n";
    case "oom_score_adj":
      return p.service === "ssh.service" ? "-1000\n" : "0\n";
    case "io":
      return "rchar: 210344\nwchar: 1804\nsyscr: 214\nsyscw: 31\nread_bytes: 0\nwrite_bytes: 0\ncancelled_write_bytes: 0\n";
    default:
      void acc;
      return "";
  }
}
/** Caminho de um inode já aberto. */
export function pathOf(k: Kernel, ino: number): string | undefined {
  const go = (dir: number, path: string): string | undefined => {
    const d = k.fs.inodes.get(dir);
    for (const [name, n] of d?.kids ?? []) {
      if (n === ino) return `${path}/${name}`;
      const kid = k.fs.inodes.get(n);
      if (kid?.kind === "d" && !kid.dyn) {
        const r = go(k.fs.mounts.find((m) => m.at === n)?.root ?? n, `${path}/${name}`);
        if (r) return r;
      }
    }
    return undefined;
  };
  return go(k.fs.root.ino, "");
}
/** Nome de um arquivo aberto, como o `/proc` e o `lsof` mostram. */
export const openPath = (k: Kernel, n: Inode): string =>
  pathOf(k, n.ino) ?? `${n.was ?? "/"} (deleted)`;
export const bootTime = (k: Kernel) => strftime("%Y-%m-%d %H:%M:%S", k.sys.boot);
