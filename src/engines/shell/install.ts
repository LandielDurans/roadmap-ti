// Instala e remove pacotes: programas, arquivos de configuração, unidade do serviço e registro do dpkg.
import { basename } from "./fs";
import type { Builder } from "./image";
import { installFiles } from "./image";
import type { Kernel } from "./kernel";
import { NGINX_FILES } from "./nginx";
import { type Pkg, pkgByName } from "./packages";
import { strftime, ZONES } from "./time";
import { DAEMONS, serviceFile, unitFiles } from "./units";

/** Arquivos de cada pacote além dos programas. Os de /etc são configuração: só somem com purge. */
export const EXTRA_FILES: Record<string, Record<string, string>> = {
  "nginx-common": NGINX_FILES,
  apache2: {
    "/etc/apache2/apache2.conf": `ServerRoot "/etc/apache2"\nPidFile \${APACHE_PID_FILE}\nTimeout 300\nKeepAlive On\nUser www-data\nGroup www-data\nErrorLog \${APACHE_LOG_DIR}/error.log\nIncludeOptional sites-enabled/*.conf\n`,
    "/etc/apache2/ports.conf": "Listen 80\n",
    "/etc/apache2/sites-available/000-default.conf": `<VirtualHost *:80>\n\tServerAdmin webmaster@localhost\n\tDocumentRoot /var/www/html\n\tErrorLog \${APACHE_LOG_DIR}/error.log\n\tCustomLog \${APACHE_LOG_DIR}/access.log combined\n</VirtualHost>\n`,
    "/var/www/html/index.html":
      "<!DOCTYPE html>\n<html>\n<head><title>Apache2 Ubuntu Default Page: It works</title></head>\n<body><h1>It works!</h1></body>\n</html>\n",
  },
  fail2ban: {
    "/etc/fail2ban/jail.conf":
      "[DEFAULT]\nignoreself = true\nbantime  = 10m\nfindtime  = 10m\nmaxretry = 5\nbackend = auto\n\n[sshd]\nport    = ssh\nlogpath = %(sshd_log)s\nbackend = %(sshd_backend)s\n",
    "/etc/fail2ban/jail.d/defaults-debian.conf":
      "[DEFAULT]\nbanaction = nftables\nbackend = systemd\n\n[sshd]\nenabled = true\n",
  },
  "redis-server": {
    "/etc/redis/redis.conf":
      "bind 127.0.0.1 -::1\nprotected-mode yes\nport 6379\ntimeout 0\ndaemonize yes\nsupervised auto\nlogfile /var/log/redis/redis-server.log\ndir /var/lib/redis\n# requirepass foobared\n",
  },
  postgresql: {
    "/etc/postgresql/16/main/postgresql.conf":
      "data_directory = '/var/lib/postgresql/16/main'\nhba_file = '/etc/postgresql/16/main/pg_hba.conf'\n#listen_addresses = 'localhost'\nport = 5432\nmax_connections = 100\n",
    "/etc/postgresql/16/main/pg_hba.conf":
      "local   all             postgres                                peer\nlocal   all             all                                     peer\nhost    all             all             127.0.0.1/32            scram-sha-256\n",
  },
  "mysql-server": {
    "/etc/mysql/mysql.conf.d/mysqld.cnf":
      "[mysqld]\nuser\t\t= mysql\nbind-address\t\t= 127.0.0.1\nmysqlx-bind-address\t= 127.0.0.1\nlog_error = /var/log/mysql/error.log\n",
  },
  auditd: {
    "/etc/audit/auditd.conf":
      "local_events = yes\nlog_file = /var/log/audit/audit.log\nlog_group = adm\nmax_log_file = 8\n",
    "/etc/audit/rules.d/audit.rules": "-D\n-b 8192\n--backlog_wait_time 60000\n-f 1\n",
  },
};
/** Contas de sistema criadas na instalação. */
const ACCOUNTS: Record<string, [string, number]> = {
  "redis-server": ["redis", 110],
  postgresql: ["postgres", 111],
  "mysql-server": ["mysql", 112],
};

export function dpkgLog(k: Kernel, b: Builder, line: string) {
  b.files.append("/var/log/dpkg.log", `${strftime("%Y-%m-%d %H:%M:%S", k.now)} ${line}\n`);
}
export function installPackage(k: Kernel, b: Builder, p: Pkg, auto = false) {
  const now = k.now;
  for (const d of p.deps) {
    const x = pkgByName(d);
    const s = k.sys.packages.get(d);
    if (x && (!s || s.config)) installPackage(k, b, x, true);
  }
  installFiles(b, p, now);
  const acc = ACCOUNTS[p.name];
  if (acc && !k.accounts.user(acc[0])) {
    k.accounts.saveGroup({ name: acc[0], gid: acc[1], members: [] });
    k.accounts.saveUser({
      name: acc[0],
      uid: acc[1],
      gid: acc[1],
      gecos: "",
      home: `/var/lib/${acc[0]}`,
      shell: "/usr/sbin/nologin",
    });
    k.accounts.saveShadow({ name: acc[0], hash: "!", rest: ["20522", "", "", "", "", "", ""] });
  }
  for (const [path, text] of Object.entries(EXTRA_FILES[p.name] ?? {}))
    if (!b.files.look(path) || !path.startsWith("/etc/"))
      b.put(path, text, 0o644, "root", "root", now);
  if (p.name === "nginx-common") {
    if (!b.files.look("/etc/nginx/sites-enabled/default", false))
      b.link("/etc/nginx/sites-enabled/default", "/etc/nginx/sites-available/default");
    b.dir("/var/log/nginx", 0o755, "root", "adm", now);
    for (const f of ["access.log", "error.log"])
      if (!b.files.look(`/var/log/nginx/${f}`))
        b.put(`/var/log/nginx/${f}`, "", 0o640, "www-data", "adm", now);
    b.dir("/etc/nginx/conf.d");
    b.dir("/etc/nginx/modules-enabled");
  }
  const d = p.service ? DAEMONS[p.service] : undefined;
  if (p.service && d) {
    const path = `/usr/lib/systemd/system/${p.service}.service`;
    b.put(path, serviceFile(p.service, d), 0o644, "root", "root", now);
    b.link(`/etc/systemd/system/multi-user.target.wants/${p.service}.service`, path);
    const exe = d.exec.split(" ")[0] as string;
    if (!b.files.look(exe))
      b.put(
        exe.replace(/^\/sbin/, "/usr/sbin"),
        `\x7fELF\x02\x01\x01\0lab:${exe.replace(/.*\//, "")}\0`,
        0o755,
        "root",
        "root",
        now,
      );
  }
  b.dir(`/usr/share/doc/${p.name}`, 0o755, "root", "root", now);
  k.sys.packages.set(p.name, { version: p.version, auto });
  k.sys.loaded.clear();
}
/** Arquivos da imagem que não estão no PATH, com o dono da lista oficial de cada pacote. */
const EXTRA_PATHS: Record<string, string[]> = {
  dbus: ["/usr/lib/dbus-1.0/dbus-daemon-launch-helper"],
  "dbus-daemon": ["/usr/bin/dbus-daemon"],
  "libpam-modules-bin": ["/usr/sbin/unix_chkpwd"],
  "openssh-client": ["/usr/lib/openssh/ssh-keysign"],
  rsyslog: ["/usr/lib/rsyslog/rsyslog-rotate"],
  systemd: [
    "/usr/lib/systemd/systemd",
    "/usr/lib/systemd/systemd-journald",
    "/usr/lib/systemd/systemd-logind",
    "/usr/lib/systemd/systemd-networkd",
  ],
  "systemd-resolved": ["/usr/lib/systemd/systemd-resolved"],
  "systemd-timesyncd": ["/usr/lib/systemd/systemd-timesyncd"],
  tzdata: ZONES.map((z) => `/usr/share/zoneinfo/${z}`),
  udev: ["/usr/lib/systemd/systemd-udevd"],
  "util-linux": ["/usr/sbin/getty"],
};
/** Unidades da imagem que não são do pacote `systemd`. As de `Pkg.service` já têm dono. */
const UNIT_OWNER: Record<string, RegExp> = {
  apt: /^apt-daily/,
  dbus: /^dbus\./,
  dpkg: /^dpkg-db-backup\./,
  logrotate: /^logrotate\./,
  "man-db": /^man-db\./,
  "openssh-server": /^ssh\./,
  apparmor: /^apparmor\./,
  cron: /^cron\./,
  rsyslog: /^rsyslog\./,
  "systemd-resolved": /^systemd-resolved\./,
  "systemd-timesyncd": /^systemd-timesyncd\./,
  udev: /^systemd-udevd\./,
  ufw: /^ufw\./,
  "unattended-upgrades": /^unattended-upgrades\./,
  "util-linux": /^fstrim\./,
};
const UNITS = new Map<string, string[]>();
for (const path of Object.keys(unitFiles())) {
  const name = basename(path);
  const owner = Object.entries(UNIT_OWNER).find(([, re]) => re.test(name))?.[0] ?? "systemd";
  UNITS.set(owner, [...(UNITS.get(owner) ?? []), path]);
}
/** Caminhos que pertencem a um pacote, para `dpkg -L` e a remoção. */
export function filesOf(p: Pkg): string[] {
  const out = [
    ...p.bins.map((x) => `/usr/bin/${x}`),
    ...p.sbins.map((x) => `/usr/sbin/${x}`),
    ...Object.keys(EXTRA_FILES[p.name] ?? {}),
    ...(EXTRA_PATHS[p.name] ?? []),
    ...(UNITS.get(p.name) ?? []),
  ];
  if (p.service) out.push(`/usr/lib/systemd/system/${p.service}.service`);
  if (p.name === "openssh-server")
    out.push(
      "/usr/lib/openssh/sftp-server",
      "/usr/lib/systemd/system/ssh.service",
      "/etc/default/ssh",
    );
  if (p.name === "cron") out.push("/etc/crontab", "/usr/lib/systemd/system/cron.service");
  if (p.name === "sudo") out.push("/etc/sudoers", "/etc/sudoers.d/README", "/etc/pam.d/sudo");
  if (p.name === "passwd") out.push("/etc/login.defs", "/etc/default/useradd");
  return [...new Set(out), `/usr/share/doc/${p.name}`];
}
function wipe(b: Builder, path: string) {
  const n = b.files.look(path, false);
  if (n?.kind === "d") {
    for (const f of b.files.readdir(path)) wipe(b, `${path}/${f}`);
    b.files.rmdir(path);
  } else if (n) b.files.unlink(path);
}
export function removePackage(k: Kernel, b: Builder, name: string, purge: boolean) {
  const p = pkgByName(name);
  if (!p) return;
  for (const path of filesOf(p)) {
    if (path.startsWith("/etc/") && !purge) continue;
    const n = b.files.look(path, false);
    if (n && n.kind !== "d") b.files.unlink(path);
    else if (n && (n.kids?.size ?? 0) === 0) b.files.rmdir(path);
  }
  if (p.service) {
    const w = `/etc/systemd/system/multi-user.target.wants/${p.service}.service`;
    if (b.files.look(w, false)) b.files.unlink(w);
    k.sys.units.delete(`${p.service}.service`);
    k.sys.loaded.delete(`${p.service}.service`);
  }
  if (purge && p.name === "nginx-common") wipe(b, "/etc/nginx");
  if (purge) k.sys.packages.delete(name);
  else k.sys.packages.set(name, { version: p.version, config: true });
}
