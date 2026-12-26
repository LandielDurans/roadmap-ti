// Unidades do systemd da imagem e dos pacotes que trazem serviço.

export interface Daemon {
  /** Descrição da unidade. */
  desc: string;
  /** Linha de comando do processo principal, como aparece no `ps`. */
  exec: string;
  /** Título do processo, quando o programa troca o próprio nome. */
  title?: string;
  user?: string;
  type?: "simple" | "notify" | "forking" | "oneshot" | "dbus";
  docs?: string;
  /** Filhos que aparecem no `ps`. */
  workers?: { title: string; user: string; count: number }[];
  ports?: { proto: "tcp" | "udp"; port: number; address: string }[];
  rss?: number;
  /** Mensagens que o próprio serviço escreve ao subir. */
  says?: string[];
  extra?: string;
  alias?: string;
}

export const DAEMONS: Record<string, Daemon> = {
  ssh: {
    desc: "OpenBSD Secure Shell server",
    exec: "/usr/sbin/sshd -D $SSHD_OPTS",
    title: "sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups",
    type: "notify",
    docs: "man:sshd(8)\n             man:sshd_config(5)",
    rss: 7900,
    says: ["Server listening on 0.0.0.0 port 22.", "Server listening on :: port 22."],
    extra:
      "ExecStartPre=/usr/sbin/sshd -t\nExecReload=/usr/sbin/sshd -t\nKillMode=process\nRestart=on-failure\nRestartPreventExitStatus=255\nEnvironmentFile=-/etc/default/ssh",
    alias: "sshd.service",
  },
  cron: {
    desc: "Regular background program processing daemon",
    exec: "/usr/sbin/cron -f -P $EXTRA_OPTS",
    title: "/usr/sbin/cron -f -P",
    docs: "man:cron(8)",
    rss: 2700,
    says: ["(CRON) INFO (pidfile fd = 3)", "(CRON) INFO (Running @reboot jobs)"],
    extra: "EnvironmentFile=-/etc/default/cron\nKillMode=process\nRestart=on-failure",
  },
  rsyslog: {
    desc: "System Logging Service",
    exec: "/usr/sbin/rsyslogd -n -iNONE",
    user: "syslog",
    type: "notify",
    docs: "man:rsyslogd(8)",
    rss: 5900,
    extra: "Restart=on-failure",
  },
  dbus: {
    desc: "D-Bus System Message Bus",
    exec: "/usr/bin/dbus-daemon --system --address=systemd: --nofork --nopidfile --systemd-activation --syslog-only",
    title:
      "@dbus-daemon --system --address=systemd: --nofork --nopidfile --systemd-activation --syslog-only",
    user: "messagebus",
    type: "notify",
    docs: "man:dbus-daemon(1)",
    rss: 5200,
  },
  "systemd-journald": {
    desc: "Journal Service",
    exec: "/usr/lib/systemd/systemd-journald",
    type: "notify",
    docs: "man:systemd-journald.service(8)",
    rss: 17400,
    extra: "Restart=always",
  },
  "systemd-logind": {
    desc: "User Login Management",
    exec: "/usr/lib/systemd/systemd-logind",
    type: "notify",
    docs: "man:sd-login(3)",
    rss: 8700,
  },
  "systemd-networkd": {
    desc: "Network Configuration",
    exec: "/usr/lib/systemd/systemd-networkd",
    user: "systemd-network",
    type: "notify",
    docs: "man:systemd-networkd.service(8)",
    rss: 9300,
  },
  "systemd-resolved": {
    desc: "Network Name Resolution",
    exec: "/usr/lib/systemd/systemd-resolved",
    user: "systemd-resolve",
    type: "notify",
    docs: "man:systemd-resolved.service(8)",
    rss: 12600,
    ports: [
      { proto: "udp", port: 53, address: "127.0.0.53%lo" },
      { proto: "tcp", port: 53, address: "127.0.0.53%lo" },
    ],
  },
  "systemd-timesyncd": {
    desc: "Network Time Synchronization",
    exec: "/usr/lib/systemd/systemd-timesyncd",
    user: "systemd-timesync",
    type: "notify",
    docs: "man:systemd-timesyncd.service(8)",
    rss: 7700,
  },
  "systemd-udevd": {
    desc: "Rule-based Manager for Device Events and Files",
    exec: "/usr/lib/systemd/systemd-udevd",
    type: "notify",
    docs: "man:systemd-udevd.service(8)",
    rss: 7600,
  },
  "unattended-upgrades": {
    desc: "Unattended Upgrades Shutdown",
    exec: "/usr/bin/python3 /usr/share/unattended-upgrades/unattended-upgrade-shutdown --wait-for-signal",
    docs: "man:unattended-upgrade(8)",
    rss: 22900,
  },
  apparmor: {
    desc: "Load AppArmor profiles",
    exec: "/usr/sbin/apparmor_parser --replace /etc/apparmor.d",
    type: "oneshot",
    docs: "man:apparmor(7)",
  },
  ufw: {
    desc: "Uncomplicated firewall",
    exec: "/usr/sbin/ufw enable-if-configured",
    type: "oneshot",
    docs: "man:ufw(8)",
  },
  nginx: {
    desc: "A high performance web server and a reverse proxy server",
    exec: "/usr/sbin/nginx -g 'daemon on; master_process on;'",
    title: "nginx: master process /usr/sbin/nginx -g daemon on; master_process on;",
    type: "forking",
    docs: "man:nginx(8)",
    rss: 1700,
    workers: [{ title: "nginx: worker process", user: "www-data", count: 2 }],
    ports: [{ proto: "tcp", port: 80, address: "0.0.0.0" }],
    extra:
      "PIDFile=/run/nginx.pid\nExecStartPre=/usr/sbin/nginx -t -q -g 'daemon on; master_process on;'\nExecReload=/usr/sbin/nginx -g 'daemon on; master_process on;' -s reload\nTimeoutStopSec=5",
  },
  apache2: {
    desc: "The Apache HTTP Server",
    exec: "/usr/sbin/apache2 -k start",
    type: "forking",
    docs: "https://httpd.apache.org/docs/2.4/",
    rss: 5100,
    workers: [{ title: "/usr/sbin/apache2 -k start", user: "www-data", count: 2 }],
    ports: [{ proto: "tcp", port: 80, address: "0.0.0.0" }],
    extra: "Restart=on-abort",
  },
  postgresql: {
    desc: "PostgreSQL RDBMS",
    exec: "/usr/lib/postgresql/16/bin/postgres -D /var/lib/postgresql/16/main",
    user: "postgres",
    rss: 30100,
    ports: [{ proto: "tcp", port: 5432, address: "127.0.0.1" }],
    says: ["database system is ready to accept connections"],
  },
  mysql: {
    desc: "MySQL Community Server",
    exec: "/usr/sbin/mysqld",
    user: "mysql",
    type: "notify",
    rss: 391000,
    ports: [{ proto: "tcp", port: 3306, address: "127.0.0.1" }],
    says: ["/usr/sbin/mysqld: ready for connections."],
  },
  "redis-server": {
    desc: "Advanced key-value store",
    exec: "/usr/bin/redis-server 127.0.0.1:6379",
    user: "redis",
    type: "notify",
    rss: 6100,
    ports: [{ proto: "tcp", port: 6379, address: "127.0.0.1" }],
    says: ["Ready to accept connections tcp"],
  },
  fail2ban: {
    desc: "Fail2Ban Service",
    exec: "/usr/bin/python3 /usr/bin/fail2ban-server -xf start",
    docs: "man:fail2ban(1)",
    rss: 24100,
    says: ["Server ready"],
  },
  auditd: {
    desc: "Security Auditing Service",
    exec: "/sbin/auditd",
    type: "forking",
    docs: "man:auditd(8)",
    rss: 2300,
  },
  docker: {
    desc: "Docker Application Container Engine",
    exec: "/usr/bin/dockerd -H fd:// --containerd=/run/containerd/containerd.sock",
    type: "notify",
    docs: "https://docs.docker.com",
    rss: 78000,
  },
  atd: {
    desc: "Deferred execution scheduler",
    exec: "/usr/sbin/atd -f",
    docs: "man:atd(8)",
    rss: 1900,
  },
};
/** Serviços que já vêm na imagem, na ordem em que sobem. */
export const BASE_SERVICES = [
  "systemd-journald",
  "systemd-udevd",
  "systemd-networkd",
  "systemd-resolved",
  "systemd-timesyncd",
  "dbus",
  "systemd-logind",
  "rsyslog",
  "cron",
  "unattended-upgrades",
  "ssh",
  "apparmor",
  "ufw",
];

const TIMERS: Record<string, [string, string, string, string?]> = {
  // nome: descrição, OnCalendar, comando, descrição do serviço
  logrotate: [
    "Daily rotation of log files",
    "daily",
    "/usr/sbin/logrotate /etc/logrotate.conf",
    "Rotate log files",
  ],
  "man-db": [
    "Daily man-db regeneration",
    "daily",
    "/usr/bin/mandb --quiet",
    "Daily man-db regeneration",
  ],
  "apt-daily": [
    "Daily apt download activities",
    "*-*-* 6,18:00",
    "/usr/lib/apt/apt.systemd.daily update",
    "Daily apt download activities",
  ],
  "apt-daily-upgrade": [
    "Daily apt upgrade and clean activities",
    "*-*-* 6:00",
    "/usr/lib/apt/apt.systemd.daily install",
    "Daily apt upgrade and clean activities",
  ],
  fstrim: [
    "Discard unused filesystem blocks once a week",
    "weekly",
    "/usr/sbin/fstrim --listed-in /etc/fstab:/proc/self/mountinfo --verbose --quiet-unsupported",
    "Discard unused blocks on filesystems from /etc/fstab",
  ],
  "dpkg-db-backup": [
    "Daily dpkg database backup timer",
    "daily",
    "/usr/libexec/dpkg/dpkg-db-backup",
    "Daily dpkg database backup service",
  ],
  "systemd-tmpfiles-clean": [
    "Daily Cleanup of Temporary Directories",
    "daily",
    "/usr/bin/systemd-tmpfiles --clean",
    "Cleanup of Temporary Directories",
  ],
};
const TARGETS: Record<string, string> = {
  "graphical.target": "Graphical Interface",
  "multi-user.target": "Multi-User System",
  "basic.target": "Basic System",
  "sysinit.target": "System Initialization",
  "local-fs.target": "Local File Systems",
  "network.target": "Network",
  "network-online.target": "Network is Online",
  "rescue.target": "Rescue Mode",
  "emergency.target": "Emergency Mode",
  "timers.target": "Timer Units",
  "sockets.target": "Socket Units",
  "paths.target": "Path Units",
  "swap.target": "Swaps",
  "getty.target": "Login Prompts",
  "poweroff.target": "System Power Off",
  "reboot.target": "System Reboot",
  "halt.target": "System Halt",
};

export function serviceFile(name: string, d: Daemon): string {
  const type = d.type ?? "simple";
  return `[Unit]
Description=${d.desc}
${
  d.docs
    ? `Documentation=${d.docs
        .split("\n")
        .map((x) => x.trim())
        .join(" ")}\n`
    : ""
}After=network.target${name === "ssh" ? " auditd.service\nConditionPathExists=!/etc/ssh/sshd_not_to_be_run" : ""}

[Service]
Type=${type}
${type === "oneshot" ? "RemainAfterExit=yes\n" : ""}ExecStart=${d.exec}
${d.user ? `User=${d.user}\n` : ""}${d.extra ? `${d.extra}\n` : ""}
[Install]
WantedBy=multi-user.target
${d.alias ? `Alias=${d.alias}\n` : ""}`;
}

export function unitFiles(): Record<string, string> {
  const out: Record<string, string> = {};
  const dir = "/usr/lib/systemd/system";
  for (const n of BASE_SERVICES) out[`${dir}/${n}.service`] = serviceFile(n, DAEMONS[n] as Daemon);
  for (const [n, [desc, when, cmd, what]] of Object.entries(TIMERS)) {
    out[`${dir}/${n}.timer`] =
      `[Unit]\nDescription=${desc}\n\n[Timer]\nOnCalendar=${when}\nRandomizedDelaySec=12h\nPersistent=true\n\n[Install]\nWantedBy=timers.target\n`;
    out[`${dir}/${n}.service`] =
      `[Unit]\nDescription=${what}\n\n[Service]\nType=oneshot\nExecStart=${cmd}\n`;
  }
  for (const [n, desc] of Object.entries(TARGETS))
    out[`${dir}/${n}`] =
      `[Unit]\nDescription=${desc}\nDocumentation=man:systemd.special(7)\n${/multi-user|graphical|rescue/.test(n) ? "AllowIsolate=yes\n" : ""}`;
  out[`${dir}/getty@.service`] =
    "[Unit]\nDescription=Getty on %I\nDocumentation=man:agetty(8) man:systemd-getty-generator(8)\n\n[Service]\nExecStart=-/sbin/agetty -o '-p -- \\\\u' --noclear - $TERM\nType=idle\nRestart=always\nRestartSec=0\n\n[Install]\nWantedBy=getty.target\n";
  out[`${dir}/rescue.service`] =
    "[Unit]\nDescription=Rescue Shell\n\n[Service]\nExecStart=-/usr/lib/systemd/systemd-sulogin-shell rescue\nType=idle\n";
  out[`${dir}/ssh.socket`] =
    "[Unit]\nDescription=OpenBSD Secure Shell server socket\nBefore=sockets.target\n\n[Socket]\nListenStream=22\nAccept=no\n\n[Install]\nWantedBy=sockets.target\n";
  out[`${dir}/-.mount`] = "[Unit]\nDescription=Root Mount\n";
  delete out[`${dir}/-.mount`];
  return out;
}
export const TIMER_NAMES = Object.keys(TIMERS);
