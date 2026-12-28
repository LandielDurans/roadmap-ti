// Liga a máquina: imagem padrão, serviços, histórico recente e o que a aula pediu.
import type { ShellFile, ShellSetup } from "@/domain/lesson";
import { Accounts } from "./accounts";
import { digest, seedOf } from "./bytes";
import { loadUfw } from "./firewall";
import { dirname, Fs } from "./fs";
import {
  BOOT,
  type Builder,
  builder,
  buildImage,
  DEFAULT_PASSWORD,
  elf,
  NOW,
  passwordHash,
} from "./image";
import { installPackage } from "./install";
import { Kernel, type Proc } from "./kernel";
import { PACKAGES } from "./packages";
import { attachProc, MEM } from "./proc";
import { syncDev } from "./storage";
import { System } from "./system";
import type { Systemd } from "./systemd";
import { parseDate } from "./time";
import { BASE_SERVICES, DAEMONS, TIMER_NAMES } from "./units";

const HOUR = 3600_000;
const GB = 1024 ** 3;
const SECTOR = 512;
/** PIDs dos serviços da imagem: fixos, na ordem em que sobem. */
const PIDS: Record<string, number> = {
  "systemd-journald": 342,
  "systemd-udevd": 391,
  "systemd-networkd": 512,
  "systemd-resolved": 623,
  "systemd-timesyncd": 624,
  dbus: 701,
  "systemd-logind": 713,
  rsyslog: 721,
  cron: 728,
  "unattended-upgrades": 742,
  ssh: 811,
};
const KTHREADS: [number, number, string][] = [
  [2, 0, "kthreadd"],
  [3, 2, "pool_workqueue_release"],
  [4, 2, "kworker/R-rcu_g"],
  [16, 2, "ksoftirqd/0"],
  [17, 2, "rcu_preempt"],
  [18, 2, "migration/0"],
  [24, 2, "ksoftirqd/1"],
  [35, 2, "kauditd"],
  [37, 2, "oom_reaper"],
  [39, 2, "kcompactd0"],
  [94, 2, "kswapd0"],
  [188, 2, "scsi_eh_0"],
  [231, 2, "jbd2/sda2-8"],
  [232, 2, "kworker/R-ext4-"],
];
const SYSCTL: Record<string, string> = {
  "fs.file-max": "9223372036854775807",
  "fs.inotify.max_user_watches": "14866",
  "fs.protected_fifos": "1",
  "fs.protected_hardlinks": "1",
  "fs.protected_regular": "2",
  "fs.protected_symlinks": "1",
  "fs.suid_dumpable": "2",
  "kernel.dmesg_restrict": "1",
  "kernel.domainname": "(none)",
  "kernel.hostname": "lab",
  "kernel.kptr_restrict": "1",
  "kernel.osrelease": "6.8.0-45-generic",
  "kernel.ostype": "Linux",
  "kernel.panic": "0",
  "kernel.pid_max": "4194304",
  "kernel.randomize_va_space": "2",
  "kernel.sysrq": "176",
  "kernel.threads-max": "15425",
  "kernel.unprivileged_userns_clone": "1",
  "kernel.yama.ptrace_scope": "1",
  "net.core.somaxconn": "4096",
  "net.ipv4.conf.all.accept_redirects": "0",
  "net.ipv4.conf.all.accept_source_route": "0",
  "net.ipv4.conf.all.log_martians": "0",
  "net.ipv4.conf.all.rp_filter": "2",
  "net.ipv4.conf.all.send_redirects": "1",
  "net.ipv4.conf.default.accept_redirects": "1",
  "net.ipv4.conf.default.rp_filter": "2",
  "net.ipv4.conf.default.send_redirects": "1",
  "net.ipv4.icmp_echo_ignore_all": "0",
  "net.ipv4.icmp_echo_ignore_broadcasts": "1",
  "net.ipv4.ip_forward": "0",
  "net.ipv4.ip_local_port_range": "32768\t60999",
  "net.ipv4.tcp_fin_timeout": "60",
  "net.ipv4.tcp_keepalive_time": "7200",
  "net.ipv4.tcp_max_syn_backlog": "128",
  "net.ipv4.tcp_syncookies": "1",
  "net.ipv6.conf.all.disable_ipv6": "0",
  "net.ipv6.conf.all.forwarding": "0",
  "net.ipv6.conf.default.disable_ipv6": "0",
  "vm.dirty_background_ratio": "10",
  "vm.dirty_ratio": "20",
  "vm.max_map_count": "65530",
  "vm.overcommit_memory": "0",
  "vm.swappiness": "60",
  "vm.vfs_cache_pressure": "100",
};

export interface Start {
  k: Kernel;
  b: Builder;
  user: string;
  cwd: string;
}

export function bare(setup: ShellSetup): { k: Kernel; b: Builder } {
  const fs = new Fs();
  const k = new Kernel(fs);
  k.accounts = new Accounts(fs);
  k.sys = new System(
    k,
    seedOf(JSON.stringify([setup.user ?? "ana", Object.keys(setup.files ?? {})])),
  );
  buildImage(fs, k.sys);
  hardware(k);
  return { k, b: builder(fs) };
}

function hardware(k: Kernel) {
  const { sys } = k;
  sys.boot = BOOT;
  for (const [n, v] of Object.entries(SYSCTL)) sys.sysctl.set(n, v);
  sys.links = [
    {
      name: "lo",
      mac: "00:00:00:00:00:00",
      up: true,
      addrs: [
        { ip: "127.0.0.1", prefix: 8, scope: "host" },
        { ip: "::1", prefix: 128, scope: "host" },
      ],
    },
    {
      name: "eth0",
      mac: "52:54:00:8a:4c:10",
      up: true,
      addrs: [
        { ip: "192.168.56.10", prefix: 24, scope: "global" },
        { ip: "fe80::5054:ff:fe8a:4c10", prefix: 64, scope: "link" },
      ],
    },
  ];
  sys.routes = [
    { dst: "default", via: "192.168.56.1", dev: "eth0", proto: "static" },
    { dst: "192.168.56.0/24", dev: "eth0", proto: "kernel", src: "192.168.56.10" },
  ];
  const disk = 40 * GB;
  sys.blocks = [
    { name: "sda", size: disk, type: "disk", major: 8, minor: 0, table: "gpt" },
    {
      name: "sda1",
      size: 1024 ** 2,
      type: "part",
      parent: "sda",
      major: 8,
      minor: 1,
      start: 2048,
      partType: "BIOS boot",
      partuuid: "3f1c6d0a-7b42-4c55-a0b1-5a0e9f4d1c11",
    },
    {
      name: "sda2",
      size: disk - 2 * 1024 ** 2 - 33 * SECTOR,
      type: "part",
      parent: "sda",
      major: 8,
      minor: 2,
      start: 4096,
      partType: "Linux filesystem",
      fs: "ext4",
      uuid: "8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55",
      partuuid: "b7e2a4c9-1d3f-4e68-8a57-60c2f9d4b322",
      root: k.fs.root.ino,
      used: 4_612_008,
    },
    { name: "sdb", size: 10 * GB, type: "disk", major: 8, minor: 16 },
    { name: "sdc", size: 5 * GB, type: "disk", major: 8, minor: 32 },
  ];
  sys.modules = [
    { name: "tls", size: 155648, used: [] },
    { name: "nf_tables", size: 376832, used: [] },
    { name: "nfnetlink", size: 20480, used: ["nf_tables"] },
    { name: "binfmt_misc", size: 24576, used: [] },
    { name: "intel_rapl_msr", size: 20480, used: [] },
    { name: "dm_multipath", size: 45056, used: [] },
    { name: "efi_pstore", size: 12288, used: [] },
    { name: "ip_tables", size: 32768, used: [] },
    { name: "x_tables", size: 65536, used: ["ip_tables"] },
    { name: "autofs4", size: 57344, used: [] },
    { name: "virtio_net", size: 98304, used: [] },
    { name: "net_failover", size: 20480, used: ["virtio_net"] },
    { name: "failover", size: 16384, used: ["net_failover"] },
    { name: "psmouse", size: 217088, used: [] },
    { name: "virtio_scsi", size: 28672, used: [] },
  ];
  k.fs.mounts[0] = { ...(k.fs.mounts[0] as (typeof k.fs.mounts)[0]), opts: "rw,relatime" };
}

/** Processos do sistema, serviços e os últimos dias de registro. */
export function powerOn(k: Kernel, b: Builder, sd: Systemd) {
  const { sys, fs } = k;
  fs.now = BOOT;
  mountAll(k, b);
  syncDev(k);
  const init = k.spawn(undefined, { argv: ["/sbin/init"], env: new Map() });
  k.procs.delete(init.pid);
  const pid1 = Object.assign(
    k.spawn(undefined, {
      argv: ["/sbin/init"],
      env: new Map([
        ["HOME", "/"],
        ["TERM", "linux"],
      ]),
    }),
    { rss: 13_300, vsz: 22_420, time: 6 },
  ) as Proc;
  k.procs.delete(pid1.pid);
  Object.defineProperty(pid1, "pid", { value: 1 });
  Object.assign(pid1, { ppid: 0, pgid: 1 });
  k.procs.set(1, pid1);
  for (const [pid, ppid, name] of KTHREADS) {
    k.nextPid = pid;
    Object.assign(k.spawn(undefined, { argv: [`[${name}]`], env: new Map() }), {
      ppid,
      state: "I",
      rss: 0,
      vsz: 0,
      pgid: 0,
    });
  }
  attachProc(k, b);

  const kernel = (ms: number, msg: string, prio = 6) => {
    fs.now = BOOT + ms;
    sys.log("kernel", msg, { prio });
  };
  kernel(
    0,
    "Linux version 6.8.0-45-generic (buildd@lcy02-amd64-115) (x86_64-linux-gnu-gcc-13 (Ubuntu 13.2.0-23ubuntu4) 13.2.0, GNU ld (GNU Binutils for Ubuntu) 2.42) #45-Ubuntu SMP PREEMPT_DYNAMIC Fri Aug 30 12:02:04 UTC 2024",
    5,
  );
  kernel(
    0,
    "Command line: BOOT_IMAGE=/boot/vmlinuz-6.8.0-45-generic root=UUID=8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55 ro quiet splash",
  );
  kernel(1, "Hypervisor detected: KVM");
  kernel(
    12,
    "Memory: 1987144K/2096632K available (22528K kernel code, 4448K rwdata, 14240K rodata, 4976K init, 4748K bss, 109228K reserved, 0K cma-reserved)",
  );
  kernel(204, "smp: Brought up 1 node, 2 CPUs");
  kernel(611, "AppArmor: AppArmor initialized");
  kernel(1320, "sd 0:0:0:0: [sda] 83886080 512-byte logical blocks: (42.9 GB/40.0 GiB)", 5);
  kernel(1331, " sda: sda1 sda2");
  kernel(1342, "sd 0:0:1:0: [sdb] 20971520 512-byte logical blocks: (10.7 GB/10.0 GiB)", 5);
  kernel(1343, "sd 0:0:2:0: [sdc] 10485760 512-byte logical blocks: (5.37 GB/5.00 GiB)", 5);
  kernel(
    1998,
    "EXT4-fs (sda2): mounted filesystem 8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55 ro with ordered data mode. Quota mode: none.",
  );
  kernel(
    2714,
    "EXT4-fs (sda2): re-mounted 8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55 r/w. Quota mode: none.",
  );
  kernel(
    3090,
    'audit: type=1400 audit(1772970408.090:2): apparmor="STATUS" operation="profile_load" profile="unconfined" name="rsyslogd" pid=463 comm="apparmor_parser"',
    5,
  );
  kernel(3480, "virtio_net virtio0 eth0: renamed from enp0s3");

  for (const n of BASE_SERVICES)
    for (const [link, target] of sd.installLinks(
      sd.unit(n) as NonNullable<ReturnType<Systemd["unit"]>>,
    ))
      b.link(link, target);
  for (const n of TIMER_NAMES)
    b.link(
      `/etc/systemd/system/timers.target.wants/${n}.timer`,
      `/usr/lib/systemd/system/${n}.timer`,
    );
  b.link("/etc/systemd/system/default.target", "/usr/lib/systemd/system/graphical.target");
  let t = 3600;
  for (const n of BASE_SERVICES) {
    t += 170;
    fs.now = BOOT + t;
    k.nextPid = PIDS[n] ?? 460 + t / 10;
    sd.start(n);
  }
  for (const n of [
    "local-fs",
    "sysinit",
    "network",
    "network-online",
    "basic",
    "sockets",
    "timers",
    "getty",
    "multi-user",
    "graphical",
  ]) {
    t += 90;
    fs.now = BOOT + t;
    sys.units.set(`${n}.target`, { active: "active", sub: "active", since: fs.now });
    sys.log("systemd", `Reached target ${n}.target - ${sd.describe(`${n}.target`)}.`, {
      pid: 1,
      unit: `${n}.target`,
    });
  }
  const day = Math.floor(NOW / (24 * HOUR)) * 24 * HOUR;
  for (const n of TIMER_NAMES) {
    sys.units.set(`${n}.timer`, { active: "active", sub: "waiting", since: BOOT + 5000 });
    sys.lastRun.set(`armed:${n}.timer`, BOOT + 5000);
    sys.lastRun.set(
      `${n}.timer`,
      n === "fstrim" ? day - 24 * HOUR : day + (n.startsWith("apt") ? 6 * HOUR + 1_400_000 : 0),
    );
  }
  k.nextPid = 834;
  sys.units.set("getty@tty1.service", {
    active: "active",
    sub: "running",
    since: BOOT + 5600,
    pid: 834,
  });
  Object.assign(
    k.spawn(pid1, {
      argv: ["/sbin/agetty", "-o", "-p -- \\u", "--noclear", "-", "linux"],
      env: new Map(),
    }),
    { tty: "tty1", service: "getty@tty1.service", rss: 1900, vsz: 6100, pgid: 834 },
  );
  fs.now = BOOT + 6100;
  sys.log("systemd", `Startup finished in 3.412s (kernel) + 9.871s (userspace) = 13.284s.`, {
    pid: 1,
  });

  // As horas mais recentes: o cron de hora em hora, os timers da madrugada.
  const said = (at: number, ident: string, msg: string, pid?: number, unit?: string) => {
    fs.now = at;
    sys.log(ident, msg, { pid, unit });
  };
  for (const n of ["logrotate", "man-db", "dpkg-db-backup"]) {
    const what = sd.describe(`${n}.service`);
    said(day + 4000, "systemd", `Starting ${n}.service - ${what}...`, 1, `${n}.service`);
    said(day + 5000, "systemd", `${n}.service: Deactivated successfully.`, 1, `${n}.service`);
    said(day + 5000, "systemd", `Finished ${n}.service - ${what}.`, 1, `${n}.service`);
  }
  for (let h = 0; h < 6; h++) {
    const at = day + (9 + h) * HOUR + 17 * 60_000 + 1000;
    if (at > NOW) break;
    const pid = 1180 + h * 31;
    said(
      at,
      "CRON",
      "pam_unix(cron:session): session opened for user root(uid=0) by root(uid=0)",
      pid,
      "cron.service",
    );
    said(
      at,
      "CRON",
      "(root) CMD (cd / && run-parts --report /etc/cron.hourly)",
      pid + 1,
      "cron.service",
    );
    said(at, "CRON", "pam_unix(cron:session): session closed for user root", pid, "cron.service");
  }
  for (const p of k.procs.values()) if (p.pid > 1) p.time = Math.round((p.rss / 4000) * 10) / 10;
}

function mountAll(k: Kernel, b: Builder) {
  const m = k.fs.mounts;
  const at = (path: string) => (b.files.look(path) as { ino: number }).ino;
  for (const [target, source, type, opts] of [
    ["/proc", "proc", "proc", "rw,nosuid,nodev,noexec,relatime"],
    ["/sys", "sysfs", "sysfs", "rw,nosuid,nodev,noexec,relatime"],
    [
      "/dev",
      "udev",
      "devtmpfs",
      "rw,nosuid,relatime,size=967208k,nr_inodes=241802,mode=755,inode64",
    ],
    ["/dev/pts", "devpts", "devpts", "rw,nosuid,noexec,relatime,gid=5,mode=620,ptmxmode=000"],
    ["/run", "tmpfs", "tmpfs", "rw,nosuid,nodev,noexec,relatime,size=201436k,mode=755,inode64"],
    ["/dev/shm", "tmpfs", "tmpfs", "rw,nosuid,nodev,inode64"],
    ["/run/lock", "tmpfs", "tmpfs", "rw,nosuid,nodev,noexec,relatime,size=5120k,inode64"],
    [
      "/sys/fs/cgroup",
      "cgroup2",
      "cgroup2",
      "rw,nosuid,nodev,noexec,relatime,nsdelegate,memory_recursiveprot",
    ],
    [
      "/run/user/1000",
      "tmpfs",
      "tmpfs",
      "rw,nosuid,nodev,relatime,size=201432k,nr_inodes=50358,mode=700,uid=1000,gid=1000,inode64",
    ],
  ] as const) {
    if (!b.files.look(target)) b.dir(target);
    m.push({ at: at(target), root: at(target), target, source, type, opts });
  }
}

// ---------- O que a aula pediu ----------
export function applySetup(
  k: Kernel,
  b: Builder,
  sd: Systemd,
  setup: ShellSetup,
): { user: string; cwd: string } {
  const { sys, fs } = k;
  const user = setup.user ?? "ana";
  const when = NOW - 20 * HOUR;
  fs.now = when;
  const users = [...(setup.users ?? [])];
  const has = (n: string) => k.accounts.user(n) !== undefined || users.some((u) => u.name === n);
  if (!has(user) || (user === "root" && !has("ana")))
    users.unshift({ name: user === "root" ? "ana" : user, groups: ["adm", "sudo"] });
  for (const u of users) addUser(k, b, u);
  if (!k.accounts.user(user)) throw new Error(`setup: o usuário "${user}" não existe`);

  for (const d of setup.dirs ?? []) {
    const own = owner(k, d.path, d.owner, d.group);
    folder(b, dirname(d.path), own);
    b.dir(d.path, mode(d.mode, 0o755, d.path), own.user, own.group, when);
  }
  // Como nas imagens de nuvem: quem administra a máquina usa o sudo sem senha. Uma aula sobre o
  // próprio sudo traz o arquivo dela em /etc/sudoers.d e este não entra.
  const u = k.accounts.user(user) as NonNullable<ReturnType<typeof k.accounts.user>>;
  const rules = Object.keys(setup.files ?? {}).some((p) => p.startsWith("/etc/sudoers"));
  const admin = k.accounts.group("sudo")?.members.includes(user);
  if (u.uid !== 0 && admin && !rules)
    b.put(
      "/etc/sudoers.d/90-cloud-init-users",
      `# Created by cloud-init v. 24.1.3 on Tue, 03 Feb 2026 11:04:52 +0000\n\n# User rules for ${user}\n${user} ALL=(ALL) NOPASSWD:ALL\n`,
      0o440,
    );
  for (const [path, f] of Object.entries(setup.files ?? {})) addFile(k, b, path, f, when);
  if (Object.keys(setup.files ?? {}).some((p) => /^\/etc\/(ufw\/|default\/ufw$)/.test(p)))
    loadUfw(b.files, sys.ufw);

  // Processos declarados existem antes dos serviços, que podem adotar um deles.
  for (const p of setup.processes ?? []) {
    const u = k.accounts.user(p.user);
    if (!u) throw new Error(`setup: o processo ${p.pid} é de "${p.user}", que não existe`);
    pidOk(p.pid, `o processo "${p.command}"`);
    if (k.procs.has(p.pid)) throw new Error(`setup: o PID ${p.pid} já está em uso na imagem`);
    fs.now = NOW - 3 * HOUR + (p.pid % 97) * 1000;
    const next = k.nextPid;
    k.nextPid = p.pid;
    const argv = p.command.startsWith("[") ? [p.command] : p.command.split(" ").filter(Boolean);
    const q = k.spawn(k.procs.get(1), {
      argv,
      env: new Map([
        ["PATH", "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin"],
        ["HOME", u.home],
        ["USER", u.name],
      ]),
    });
    k.nextPid = next;
    const cpu = p.cpu ?? 0;
    Object.assign(q, {
      uid: u.uid,
      ruid: u.uid,
      gid: u.gid,
      groups: k.accounts.groupsOf(u),
      pgid: q.pid,
      cpu,
      state: cpu > 50 ? "R" : "S",
      tty: "?",
      service: undefined,
      rss: p.mem === undefined ? 5400 : Math.round((p.mem / 100) * MEM.total),
      time: Math.round((cpu / 100) * 3 * 3600),
    } satisfies Partial<Proc>);
    q.vsz = Math.round(q.rss * 2.4) + 4000;
  }
  // No boot, `After=` e `Before=` das unidades da aula mandam na ordem.
  const services = setup.services ?? [];
  const names = services.map((s) => sd.full(s.name));
  for (const n of sd.order(names))
    addService(k, b, sd, setup, services[names.indexOf(n)] as (typeof services)[number]);
  for (const p of setup.ports ?? []) {
    const address = p.address ?? "0.0.0.0";
    if (sys.ports.some((x) => x.port === p.port && x.proto === p.proto && x.address === address))
      continue;
    // A porta de um serviço parado só abre quando ele subir.
    const down = (setup.services ?? []).some(
      (s) => !s.active && sd.full(s.name) === sd.full(p.process),
    );
    // Sem `pid`, a porta é do programa que já está de pé com esse nome, ou de um processo novo.
    let pid = p.pid ?? [...k.procs.values()].find((x) => x.comm === p.process.slice(0, 15))?.pid;
    if (down && (pid === undefined || !k.procs.has(pid))) continue;
    if (pid === undefined) for (pid = 2000; k.procs.has(pid); ) pid++;
    pidOk(pid, `a porta ${p.port}`);
    if (!k.procs.has(pid)) {
      const next = k.nextPid;
      k.nextPid = pid;
      fs.now = NOW - 3 * HOUR;
      Object.assign(k.spawn(k.procs.get(1), { argv: [p.process], env: new Map() }), {
        pgid: pid,
        tty: "?",
        service: undefined,
      });
      k.nextPid = next;
    }
    sys.ports.push({ proto: p.proto, port: p.port, address, process: p.process, pid });
  }
  const home = k.accounts.user(user)?.home ?? "/";
  return { user, cwd: setup.cwd ?? home };
}

/** Um PID que não é número contamina a contagem da máquina inteira, que não acha mais o próximo. */
function pidOk(pid: number, what: string) {
  if (!Number.isInteger(pid) || pid < 1)
    throw new Error(`setup: ${what} precisa de um \`pid\` inteiro, e veio ${pid}`);
}
function mode(text: string | undefined, or: number, path: string): number {
  if (text === undefined) return or;
  if (!/^[0-7]{3,4}$/.test(text)) throw new Error(`setup: permissão "${text}" inválida em ${path}`);
  return Number.parseInt(text, 8);
}
/** Dono padrão: quem mora naquela pasta de /home; fora dela, o root. */
function owner(
  k: Kernel,
  path: string,
  user?: string,
  group?: string,
): { user: string; group: string } {
  const name =
    user ??
    k.accounts
      .users()
      .find(
        (u) => u.uid >= 1000 && u.uid < 60000 && (path === u.home || path.startsWith(`${u.home}/`)),
      )?.name ??
    "root";
  const u = k.accounts.user(name);
  if (!u) throw new Error(`setup: o dono "${name}" de ${path} não existe; declare em users`);
  const g = group ?? k.accounts.groupName(u.gid);
  if (!k.accounts.group(g))
    throw new Error(`setup: o grupo "${g}" de ${path} não existe; declare em users`);
  return { user: name, group: g };
}
function folder(b: Builder, path: string, own: { user: string; group: string }) {
  if (!b.files.look(path)) {
    folder(b, dirname(path), own);
    b.dir(path, 0o755, own.user, own.group, NOW - 20 * HOUR);
  }
}
function addFile(k: Kernel, b: Builder, path: string, f: ShellFile, when: number) {
  if (!path.startsWith("/")) throw new Error(`setup: use caminho absoluto em "${path}"`);
  const o = typeof f === "string" ? { content: f } : f;
  const own = owner(k, path, o.owner, o.group);
  let at = when;
  if (o.mtime !== undefined) {
    const t = parseDate(o.mtime, NOW, "UTC");
    if (t === undefined) throw new Error(`setup: data "${o.mtime}" inválida em ${path}`);
    at = t;
  }
  folder(b, dirname(path), {
    user: own.user,
    group: k.accounts.groupName(k.accounts.user(own.user)?.gid ?? 0),
  });
  const big = /^@tamanho:(\d+)([KMG]?)(?:\n([\s\S]*))?$/.exec(o.content);
  const fallback = /^\/etc\/(sudoers|shadow|gshadow)/.test(path)
    ? path.startsWith("/etc/sudoers")
      ? 0o440
      : 0o640
    : path.startsWith("/var/spool/cron/crontabs/")
      ? 0o600
      : 0o644;
  if (path.startsWith("/var/log/") && b.files.look(path)) b.files.unlink(path);
  const n = b.put(
    path,
    big ? (big[3] ?? "") : o.content,
    mode(o.mode, fallback, path),
    own.user,
    own.group,
    at,
  );
  n.size = big ? Number(big[1]) * 1024 ** " KMG".indexOf(big[2] || " ") : undefined;
  if (path.startsWith("/var/log/")) k.sys.frozen.add(n.ino);
  if (path.startsWith("/var/spool/cron/crontabs/")) {
    n.uid = k.accounts.user(dirnameless(path))?.uid ?? n.uid;
    n.gid = k.accounts.group("crontab")?.gid ?? n.gid;
  }
}
const dirnameless = (p: string) => p.slice(p.lastIndexOf("/") + 1);

export function addUser(
  k: Kernel,
  b: Builder,
  u: { name: string; uid?: number; groups?: string[]; shell?: string },
) {
  const acc = k.accounts;
  if (u.name === "root") return;
  if (acc.user(u.name)) return;
  let uid = u.uid ?? 1000;
  const taken = u.uid === undefined ? undefined : acc.user(u.uid);
  if (taken) throw new Error(`setup: o uid ${uid} de "${u.name}" já é de "${taken.name}"`);
  if (u.uid === undefined) while (acc.user(uid) || acc.group(uid)) uid++;
  const system = uid < 1000;
  if (!acc.group(u.name))
    acc.saveGroup({ name: u.name, gid: acc.group(uid) ? free(k, 1000) : uid, members: [] });
  const gid = acc.group(u.name)?.gid ?? uid;
  const home = system ? `/var/lib/${u.name}` : `/home/${u.name}`;
  acc.saveUser({
    name: u.name,
    uid,
    gid,
    gecos: system ? "" : u.name.charAt(0).toUpperCase() + u.name.slice(1),
    home,
    shell: u.shell ?? (system ? "/usr/sbin/nologin" : "/bin/bash"),
  });
  acc.saveShadow({
    name: u.name,
    hash: system ? "!" : passwordHash(DEFAULT_PASSWORD, digest("sha256", u.name).slice(0, 16)),
    rest: ["20487", "0", "99999", "7", "", "", ""],
  });
  for (const g of u.groups ?? []) {
    const old = acc.group(g) ?? { name: g, gid: free(k, 1001), members: [] };
    if (!old.members.includes(u.name)) acc.saveGroup({ ...old, members: [...old.members, u.name] });
  }
  if (!system) {
    b.dir(home, 0o750, u.name, u.name, NOW - 30 * 24 * HOUR);
    for (const f of [".bashrc", ".profile", ".bash_logout"])
      b.put(
        `${home}/${f}`,
        b.files.read(`/etc/skel/${f}`),
        0o644,
        u.name,
        u.name,
        NOW - 30 * 24 * HOUR,
      );
  }
}
const free = (k: Kernel, from: number): number => {
  let g = from;
  while (k.accounts.group(g) || k.accounts.user(g)) g++;
  return g;
};

function addService(
  k: Kernel,
  b: Builder,
  sd: Systemd,
  setup: ShellSetup,
  s: NonNullable<ShellSetup["services"]>[number],
) {
  const { sys, fs } = k;
  const name = sd.full(s.name);
  const base = name.replace(/\.service$/, "");
  fs.now = NOW - 26 * HOUR;
  if (!sd.unit(name)) {
    const pkg = PACKAGES.find((p) => p.service === base && !p.base);
    if (pkg) installPackage(k, b, pkg);
  }
  const mine =
    (setup.processes ?? []).find(
      (p) =>
        p.command.split(" ")[0]?.replace(/.*\//, "") === base || p.command.startsWith(`${base}:`),
    ) ??
    (setup.processes ?? []).find((p) =>
      (setup.ports ?? []).some((x) => x.pid === p.pid && x.process === base),
    );
  const ports = (setup.ports ?? []).filter(
    (p) => p.process === base || (mine !== undefined && p.pid === mine.pid),
  );
  const plan = ports.map((p) => ({
    proto: p.proto,
    port: p.port,
    address: p.address ?? "0.0.0.0",
    process: p.process,
  }));
  if (!DAEMONS[base]) sys.plans.set(name, plan);
  if (!sd.unit(name)) {
    const cmd = mine?.command.startsWith("/") ? mine.command : `/usr/local/bin/${base}`;
    b.put(
      `/etc/systemd/system/${name}`,
      `[Unit]\nDescription=${base}\nAfter=network.target\n\n[Service]\nExecStart=${cmd}\n${mine && mine.user !== "root" ? `User=${mine.user}\n` : ""}Restart=on-failure\n\n[Install]\nWantedBy=multi-user.target\n`,
    );
  }
  const u = sd.unit(name);
  if (!u) return;
  // Serviço de pé sem o programa no disco: a aula não descreveu, a máquina completa.
  const exe =
    (sd.get(u, "Service", "ExecStart") ?? "").replace(/^[-@+!:]+/, "").split(/\s+/)[0] ?? "";
  if (
    exe.startsWith("/") &&
    !b.files.look(exe) &&
    (s.active || u.path === `/etc/systemd/system/${name}`) &&
    !(setup.files && `/etc/systemd/system/${name}` in setup.files && !s.active)
  )
    b.put(exe, elf(exe.replace(/.*\//, "")), 0o755);
  for (const [link, target] of sd.installLinks(u)) {
    if (s.enabled) b.link(link, target);
    else if (b.files.look(link, false)) b.files.unlink(link);
  }
  if (sd.isActive(name)) {
    if (!s.active) sd.stop(name);
  } else if (s.active) {
    fs.now = NOW - 3 * HOUR;
    const next = k.nextPid;
    if (mine) {
      // O processo já foi declarado: vira o principal do serviço.
      const p = k.procs.get(mine.pid);
      if (p) {
        p.service = name;
        sys.units.set(name, { active: "active", sub: "running", since: fs.now, pid: p.pid });
        sys.log("systemd", `Started ${name} - ${sd.describe(name)}.`, { pid: 1, unit: name });
        for (const x of plan) sys.ports.push({ ...x, pid: p.pid });
      }
    } else {
      const pid = ports[0]?.pid;
      k.nextPid = pid && !k.procs.has(pid) ? pid : Math.max(next, 900 + (seedOf(base) % 90));
      sd.start(name);
      k.nextPid = Math.max(next, k.nextPid);
    }
    sys.units.set(name, { ...sd.state(name), starts: undefined });
  }
  // O processo que escreveu estas linhas: o de agora, ou o que já morreu.
  const wrote = sd.state(name).pid ?? 900 + (seedOf(base) % 90);
  for (const [i, l] of (s.log ?? []).entries()) {
    fs.now = NOW - 2 * HOUR + i * 61_000;
    sys.log(base, l, {
      pid: wrote,
      unit: name,
      prio: /\b(error|erro|fatal|fail(ed|ure)?|falha|emerg|crit)\b/i.test(l) ? 3 : 6,
    });
  }
  if (!s.active && s.enabled && (s.log?.length ?? 0) > 0 && !sd.isActive(name)) {
    sys.units.set(name, {
      active: "failed",
      sub: "failed",
      since: fs.now,
      result: "exit-code",
      code: 1,
      pid: wrote,
    });
    sys.log("systemd", `${name}: Main process exited, code=exited, status=1/FAILURE`, {
      pid: 1,
      unit: name,
      prio: 5,
    });
    sys.log("systemd", `${name}: Failed with result 'exit-code'.`, { pid: 1, unit: name, prio: 4 });
  }
}
