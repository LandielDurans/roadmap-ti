// Usuários, grupos, senhas e quem está na máquina. Tudo lê e grava /etc/passwd, group e shadow.
import type { Group, Shadow, User } from "../accounts";
import { digest } from "../bytes";
import { type Cmd, type CommandFn, cq, lpad, pad } from "../cmd";
import { dirname, type Files, join } from "../fs";
import { passwordHash } from "../image";
import { type Co, Quit } from "../kernel";
import { load } from "../proc";
import { rootFiles } from "../sudoers";
import { parseDate, strftime } from "../time";
import { inHosts, lookup } from "../web";
import { KERNEL } from "./misc";
import { askTty, checkPassword, SUDO, ttyName } from "./sudo";

const DAY = 86_400_000;
const LOGIN = /^[a-z_][a-z0-9_-]*\$?$/;
const today = (c: Cmd) => Math.floor(c.now / DAY);
const acc = (c: Cmd) => c.k.accounts;
const me = (c: Cmd) => acc(c).userName(c.p.ruid);

const id: CommandFn = (c: Cmd) => {
  const o = c.opts("ugGnrzaZ", {
    user: "u",
    group: "g",
    groups: "G",
    name: "n",
    real: "r",
    zero: "z",
    context: "Z",
  });
  const a = acc(c);
  const only = ["u", "g", "G"].filter((f) => o.has(f));
  if (o.has("Z")) c.fail("--context (-Z) works only on an SELinux-enabled kernel");
  if (only.length > 1)
    c.fail('cannot print "only" of more than one choice'.replace('"only"', "'only'"));
  if (only.length === 0 && (o.has("n") || o.has("r")))
    c.fail("printing only names or real IDs requires -u, -g, or -G");
  let code = 0;
  const end = o.has("z") ? "\0" : "\n";
  for (const name of o.rest.length > 0 ? o.rest : [undefined]) {
    const u =
      name === undefined
        ? undefined
        : (a.user(name) ?? (/^\+?\d+$/.test(name) ? a.user(Number(name)) : undefined));
    if (name !== undefined && !u) {
      c.warn(`${cq(name)}: no such user`);
      code = 1;
      continue;
    }
    const uid = u ? u.uid : o.has("r") || only.length === 0 ? c.p.ruid : c.p.uid;
    const gid = u ? u.gid : c.p.gid;
    const list = u ? a.groupsOf(u) : [gid, ...c.p.groups.filter((g) => g !== gid)];
    const un = (n: number) => (o.has("n") ? a.userName(n) : String(n));
    const gn = (n: number) => (o.has("n") ? a.groupName(n) : String(n));
    if (o.has("u")) c.out(un(uid) + end);
    else if (o.has("g")) c.out(gn(gid) + end);
    else if (o.has("G")) c.out(list.map(gn).join(o.has("z") ? "\0" : " ") + end);
    else {
      const user = (n: number) => `${n}${a.user(n) ? `(${a.userName(n)})` : ""}`;
      const group = (n: number) => `${n}${a.group(n) ? `(${a.groupName(n)})` : ""}`;
      const eff = !u && c.p.uid !== c.p.ruid ? ` euid=${user(c.p.uid)}` : "";
      c.out(`uid=${user(uid)} gid=${group(gid)}${eff} groups=${list.map(group).join(",")}${end}`);
    }
  }
  return code;
};
const whoami: CommandFn = (c: Cmd) => {
  const o = c.opts("");
  if (o.rest.length > 0) c.usage(`extra operand ${cq(o.rest[0] as string)}`);
  c.say(acc(c).userName(c.p.uid));
};
const groups: CommandFn = (c: Cmd) => {
  const o = c.opts("");
  const a = acc(c);
  const names = (l: readonly number[]) => l.map(a.groupName).join(" ");
  if (o.rest.length === 0) {
    c.say(names([c.p.gid, ...c.p.groups.filter((g) => g !== c.p.gid)]));
    return 0;
  }
  let code = 0;
  for (const n of o.rest) {
    const u = a.user(n);
    if (u) c.say(`${n} : ${names(a.groupsOf(u))}`);
    else {
      c.warn(`${cq(n)}: no such user`);
      code = 1;
    }
  }
  return code;
};

// ---------- Sessões ----------
interface Session {
  user: string;
  tty: string;
  from: string;
  at: number;
}
/** Quem está ligado agora: os registros sem saída. */
const sessions = (c: Cmd): Session[] => c.k.sys.logins.filter((l) => l.out === undefined);

const users: CommandFn = (c: Cmd) => {
  const l = sessions(c).map((s) => s.user);
  if (l.length > 0) c.say(l.sort().join(" "));
};
const who: CommandFn = (c: Cmd) => {
  const o = c.opts("abdHlmpqrstTuw", {
    all: "a",
    boot: "b",
    heading: "H",
    count: "q",
    runlevel: "r",
    users: "u",
    login: "l",
    mesg: "T",
  });
  const { sys } = c.k;
  const when = (t: number) => strftime("%Y-%m-%d %H:%M", t, sys.timezone);
  let list = sessions(c);
  if (o.has("q")) {
    c.say(list.map((s) => s.user).join(" "));
    c.say(`# users=${list.length}`);
    return;
  }
  if (o.has("H")) c.say("NAME     LINE         TIME             COMMENT");
  if (o.has("b") || o.has("a")) c.say(`         system boot  ${when(sys.boot)}`);
  if (o.has("r") || o.has("a")) c.say(`         run-level 5  ${when(sys.boot + 6000)}`);
  if ((o.has("b") || o.has("r")) && !o.has("a")) return;
  // `who am i`: qualquer dupla de palavras serve.
  if (o.has("m") || o.rest.length === 2) list = list.filter((s) => s.tty === ttyName(c)).slice(-1);
  for (const s of list)
    c.say(`${pad(s.user, 8)} ${pad(s.tty, 12)} ${when(s.at)}${s.from ? ` (${s.from})` : ""}`);
};
const age = (ms: number) => {
  const m = Math.floor(ms / 60_000);
  const [d, h] = [Math.floor(m / 1440), Math.floor((m % 1440) / 60)];
  const clock =
    h > 0 ? `${lpad(String(h), 2)}:${String(m % 60).padStart(2, "0")}` : `${m % 60} min`;
  return `${d > 0 ? `${d} day${d > 1 ? "s" : ""}, ` : ""}${clock}`;
};
/** Primeira linha do `uptime`, do `w` e do `top`. */
export function uptimeLine(c: Cmd): string {
  const { sys } = c.k;
  const n = sessions(c).length;
  const l = load(c.k).map((x) => x.toFixed(2));
  return ` ${strftime("%H:%M:%S", c.now, sys.timezone)} up ${age(c.now - sys.boot)},  ${n} user${n === 1 ? "" : "s"},  load average: ${l.join(", ")}`;
}
const w: CommandFn = (c: Cmd) => {
  const o = c.opts("hsfiuo", { "no-header": "h", short: "s", from: "f", "ip-addr": "i" });
  if (!o.has("h")) {
    c.say(uptimeLine(c));
    c.say("USER     TTY      FROM             LOGIN@   IDLE   JCPU   PCPU  WHAT");
  }
  for (const s of sessions(c)) {
    if (o.rest[0] && s.user !== o.rest[0]) continue;
    const mine = s.tty === ttyName(c);
    const at =
      c.now - s.at < DAY
        ? strftime("%H:%M", s.at, c.k.sys.timezone)
        : strftime("%a%H", s.at, c.k.sys.timezone);
    c.say(
      `${pad(s.user.slice(0, 8), 8)} ${pad(s.tty, 8)} ${pad(s.from || "-", 16)} ${pad(at, 7)} ${pad(mine ? "0.00s" : "12:04", 6)}  0.05s  0.00s ${mine ? c.p.argv.join(" ") : "-bash"}`,
    );
  }
};
const last: CommandFn = (c: Cmd) => {
  const digits = c.args.findIndex((a) => /^-\d+$/.test(a));
  if (digits >= 0) c.args.splice(digits, 1, "-n", (c.args[digits] as string).slice(1));
  const o = c.opts("n:aFxiwdRf:s:t:p:", {
    limit: "n",
    fulltimes: "F",
    fullnames: "w",
    hostlast: "a",
  });
  const { sys } = c.k;
  const bad = c.name === "lastb";
  if (bad && c.p.uid !== 0) c.fail("cannot open /var/log/btmp: Permission denied");
  const max = Number(o.get("n") ?? 1000);
  const full = o.has("F");
  const fmt = full ? "%a %b %e %H:%M:%S %Y" : "%a %b %e %H:%M";
  const t = (at: number, f = fmt) => strftime(f, at, sys.timezone);
  const rows: { at: number; names: string[]; line: string }[] = [];
  const row = (user: string, tty: string, from: string, at: number, end: string) =>
    rows.push({
      at,
      names: [user, tty],
      line: o.has("a")
        ? `${pad(user.slice(0, 8), 8)} ${pad(tty, 12)} ${t(at)} ${pad(end, 20)} ${from}`.trimEnd()
        : `${pad(o.has("w") ? user : user.slice(0, 8), 8)} ${pad(tty, 12)} ${pad(from.slice(0, 16), 16)} ${t(at)} ${end}`,
    });
  const span = (from: number, to: number) => {
    const m = Math.floor((to - from) / 60_000);
    const d = Math.floor(m / 1440);
    return `- ${t(to, full ? fmt : "%H:%M")}  (${d ? `${d}+` : ""}${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")})`;
  };
  if (bad) {
    for (const f of sys.failures) row(f.user, "ssh:notty", f.from, f.at, span(f.at, f.at));
  } else {
    for (const l of sys.logins)
      row(
        l.user,
        l.tty,
        l.from,
        l.at,
        l.out === undefined ? "  still logged in" : span(l.at, l.out),
      );
    row("reboot", "system boot", KERNEL, sys.boot, "  still running");
  }
  const want = o.rest;
  const shown = rows
    .filter((r) => want.length === 0 || r.names.some((n) => want.includes(n)))
    .sort((a, b) => b.at - a.at)
    .slice(0, max);
  for (const r of shown) c.say(r.line);
  const first = Math.min(...rows.map((r) => r.at), sys.boot);
  c.say(`\n${bad ? "btmp" : "wtmp"} begins ${t(first, "%a %b %e %H:%M:%S %Y")}`);
};
const lastlog: CommandFn = (c: Cmd) => {
  const o = c.opts("u:b:t:SC", { "user:": "u" });
  const { sys } = c.k;
  c.say("Username         Port     From                                       Latest");
  for (const u of acc(c).users()) {
    if (o.has("u") && u.name !== o.get("u")) continue;
    const l = sys.logins.filter((x) => x.user === u.name).pop();
    c.say(
      l
        ? `${pad(u.name, 16)} ${pad(l.tty, 8)} ${pad(l.from, 39)}    ${strftime("%a %b %e %H:%M:%S %z %Y", l.at, sys.timezone)}`
        : `${pad(u.name, 16)}                                            **Never logged in**`,
    );
  }
};

// ---------- Conta nova, mudança e remoção ----------
const log = (c: Cmd, msg: string) => c.k.sys.log(c.name, msg, { pid: c.p.pid });
/** As ferramentas do pacote `passwd` trancam os arquivos antes: sem root, é aqui que param. */
function lock(c: Cmd, file: string, code = 1) {
  if (c.p.uid === 0) return;
  c.warn("Permission denied.");
  c.warn(`cannot lock ${file}; try again later.`);
  throw new Quit(code);
}
/** O próximo número livre, contando a partir do maior já usado na faixa. */
function nextId(c: Cmd, system: boolean): number {
  const a = acc(c);
  const used = new Set([...a.users().map((u) => u.uid), ...a.groups().map((g) => g.gid)]);
  if (system) {
    for (let n = 999; n > 100; n--) if (!used.has(n)) return n;
    c.fail("can't get unique system UID (no more available UIDs)", 4);
  }
  let n = 1000;
  for (const u of used) if (u >= n && u < 60_000) n = u + 1;
  return n;
}
const findGroup = (c: Cmd, g: string): Group | undefined =>
  acc(c).group(g) ?? (/^\d+$/.test(g) ? acc(c).group(Number(g)) : undefined);
function groupList(c: Cmd, list: string): Group[] {
  const out: Group[] = [];
  let bad = false;
  for (const g of list.split(",").filter(Boolean)) {
    const found = findGroup(c, g);
    if (found) out.push(found);
    else {
      c.warn(`group '${g}' does not exist`);
      bad = true;
    }
  }
  if (bad) throw new Quit(6);
  return out;
}
const join2 = (c: Cmd, g: Group, user: string) => {
  const now = acc(c).group(g.name) ?? g;
  if (!now.members.includes(user)) acc(c).saveGroup({ ...now, members: [...now.members, user] });
};
const leave = (c: Cmd, g: Group, user: string) =>
  acc(c).saveGroup({ ...g, members: g.members.filter((m) => m !== user) });
function defaults(c: Cmd): Record<string, string> {
  const out: Record<string, string> = {
    SHELL: "/bin/sh",
    HOME: "/home",
    SKEL: "/etc/skel",
    GROUP: "100",
  };
  const f = rootFiles(c.fs);
  const text = f.look("/etc/default/useradd") ? f.read("/etc/default/useradd") : "";
  for (const m of text.matchAll(/^([A-Z_]+)=(.*)$/gm)) out[m[1] as string] = m[2] as string;
  return out;
}
function setting(c: Cmd, name: string, other: string): string {
  const f = rootFiles(c.fs);
  const text = f.look("/etc/login.defs") ? f.read("/etc/login.defs") : "";
  return new RegExp(`^${name}\\s+(\\S+)`, "m").exec(text)?.[1] ?? other;
}
const expireDay = (c: Cmd, s: string): string => {
  if (s === "" || s === "-1") return "";
  if (/^\d+$/.test(s)) return s;
  const t = parseDate(s, c.now);
  if (t === undefined) c.fail(`invalid date '${s}'`, 3);
  return String(Math.floor(t / DAY));
};
/** Copia /etc/skel para a pasta nova. */
function makeHome(c: Cmd, u: User, skel: string, mode: number) {
  const f = rootFiles(c.fs);
  const up = dirname(u.home);
  if (!f.look(up)) f.mkdir(up, 0o755);
  const d = f.mkdir(u.home, mode);
  d.mode = mode;
  d.uid = u.uid;
  d.gid = u.gid;
  const copy = (from: string, to: string) => {
    for (const n of f.isDir(from) ? f.readdir(from) : []) {
      const src = f.stat(join(from, n));
      const at = join(to, n);
      const made =
        src.kind === "d" ? f.mkdir(at, src.mode) : f.write(at, f.read(join(from, n)), src.mode);
      made.uid = u.uid;
      made.gid = u.gid;
      if (src.kind === "d") copy(join(from, n), at);
    }
  };
  copy(skel, u.home);
}
const shellOk = (c: Cmd, s: string) =>
  rootFiles(c.fs).can(s, 1) || c.warn(`Warning: missing or non-executable shell '${s}'`);

const useradd: CommandFn = (c: Cmd) => {
  c.usageCode = 2;
  const o = c.opts("b:c:d:De:f:g:G:hk:K:lmMNop:rR:s:u:UZ:", {
    "comment:": "c",
    "home-dir:": "d",
    "base-dir:": "b",
    defaults: "D",
    "expiredate:": "e",
    "inactive:": "f",
    "gid:": "g",
    "groups:": "G",
    "skel:": "k",
    "create-home": "m",
    "no-create-home": "M",
    "no-user-group": "N",
    "non-unique": "o",
    "password:": "p",
    system: "r",
    "shell:": "s",
    "uid:": "u",
    "user-group": "U",
    badname: "badname",
  });
  const d = defaults(c);
  if (o.has("D")) {
    c.say(
      `GROUP=${d.GROUP}\nHOME=${d.HOME}\nINACTIVE=-1\nEXPIRE=\nSHELL=${o.get("s") ?? d.SHELL}\nSKEL=${d.SKEL}\nCREATE_MAIL_SPOOL=no\nLOG_INIT=yes`,
    );
    return 0;
  }
  const name = o.rest[0];
  if (name === undefined || o.rest.length > 1) {
    c.err(
      "Usage: useradd [options] LOGIN\n       useradd -D\n       useradd -D [options]\n\nVeja: man useradd\n",
    );
    return 2;
  }
  const a = acc(c);
  if (!LOGIN.test(name) && !(o.has("badname") && !/[:\s/]/.test(name))) {
    c.warn(`invalid user name '${name}': use --badname to ignore`);
    return 3;
  }
  lock(c, "/etc/passwd");
  if (a.user(name)) {
    c.warn(`user '${name}' already exists`);
    return 9;
  }
  const extra = groupList(c, o.get("G") ?? "");
  const own = !o.has("g") && !o.has("N");
  if (own && a.group(name)) {
    c.warn(`group ${name} exists - if you want to add this user to that group, use -g.`);
    return 9;
  }
  const given = o.get("u");
  if (given !== undefined && !/^\d+$/.test(given)) {
    c.warn(`invalid user ID '${given}'`);
    return 3;
  }
  const uid = given === undefined ? nextId(c, o.has("r")) : Number(given);
  if (a.user(uid) && !o.has("o")) {
    c.warn(`UID ${uid} is not unique`);
    return 4;
  }
  const primary = o.has("g")
    ? findGroup(c, o.get("g") as string)
    : own
      ? undefined
      : a.group(Number(d.GROUP));
  if (o.has("g") && !primary) {
    c.warn(`group '${o.get("g")}' does not exist`);
    return 6;
  }
  const gid = primary?.gid ?? (a.group(uid) ? nextId(c, o.has("r")) : uid);
  const home = o.get("d") ?? `${o.get("b") ?? d.HOME}/${name}`;
  const shell = o.get("s") ?? (d.SHELL as string);
  if (o.has("s") && shell !== "") shellOk(c, shell);
  if (own) {
    a.saveGroup({ name, gid, members: [] });
    log(c, `new group: name=${name}, GID=${gid}`);
  }
  const u: User = { name, uid, gid, gecos: o.get("c") ?? "", home, shell };
  a.saveUser(u);
  a.saveShadow({
    name,
    hash: o.get("p") ?? "!",
    rest: [
      String(today(c)),
      ...(o.has("r") ? ["", "", ""] : ["0", "99999", "7"]),
      o.get("f") ?? "",
      expireDay(c, o.get("e") ?? ""),
      "",
    ],
  });
  log(
    c,
    `new user: name=${name}, UID=${uid}, GID=${gid}, home=${home}, shell=${shell}, from=/dev/${ttyName(c)}`,
  );
  for (const g of extra) {
    join2(c, g, name);
    log(c, `add '${name}' to group '${g.name}'`);
    log(c, `add '${name}' to shadow group '${g.name}'`);
  }
  if (o.has("m") && !o.has("M")) {
    if (rootFiles(c.fs).look(home)) {
      c.warn(`warning: the home directory ${home} already exists.`);
      c.warn("Not copying any file from skel directory into it.");
    } else
      makeHome(
        c,
        u,
        o.get("k") ?? (d.SKEL as string),
        Number.parseInt(setting(c, "HOME_MODE", "0750"), 8),
      );
  }
  return 0;
};

/** Processo vivo do usuário: as ferramentas se recusam a mexer na conta. */
const busy = (c: Cmd, u: User) =>
  [...c.k.procs.values()].find((p) => p.ruid === u.uid && p.state !== "Z" && u.uid !== 0)?.pid;

const removeAll = (f: Files, path: string) => {
  const n = f.look(path, false);
  if (!n) return;
  if (n.kind === "d") {
    for (const k of f.readdir(path)) removeAll(f, join(path, k));
    f.rmdir(path);
  } else f.unlink(path);
};
const userdel: CommandFn = (c: Cmd) => {
  c.usageCode = 2;
  const o = c.opts("rfhZR:", { remove: "r", force: "f" });
  const name = o.rest[0];
  if (name === undefined || o.rest.length > 1) {
    c.err("Usage: userdel [options] LOGIN\n\nVeja: man userdel\n");
    return 2;
  }
  const a = acc(c);
  const u = a.user(name);
  if (!u) {
    c.warn(`user '${name}' does not exist`);
    return 6;
  }
  const pid = busy(c, u);
  if (pid && !o.has("f")) {
    c.warn(`user ${name} is currently used by process ${pid}`);
    return 8;
  }
  lock(c, "/etc/passwd");
  a.remove("/etc/passwd", name);
  a.remove("/etc/shadow", name);
  log(c, `delete user '${name}'`);
  for (const g of a.groups())
    if (g.members.includes(name)) {
      leave(c, g, name);
      log(c, `delete '${name}' from group '${g.name}'`);
      log(c, `delete '${name}' from shadow group '${g.name}'`);
    }
  const own = a.group(name);
  if (own && own.gid === u.gid) {
    if (own.members.length > 0) c.warn(`group ${name} not removed because it has other members.`);
    else if (a.users().some((x) => x.gid === own.gid))
      c.warn(`group ${name} is the primary group of another user and is not removed.`);
    else {
      a.remove("/etc/group", name);
      a.remove("/etc/gshadow", name);
      log(c, `removed group '${name}' owned by '${name}'`);
      log(c, `removed shadow group '${name}' owned by '${name}'`);
    }
  }
  if (o.has("r")) {
    const f = rootFiles(c.fs);
    if (f.look(`/var/mail/${name}`)) f.unlink(`/var/mail/${name}`);
    else c.warn(`${name} mail spool (/var/mail/${name}) not found`);
    const n = f.look(u.home);
    if (!n) c.warn(`${name} home directory (${u.home}) not found`);
    else if (n.uid !== u.uid && !o.has("f")) c.warn(`${u.home} not owned by ${name}, not removing`);
    else removeAll(f, u.home);
    const tab = `/var/spool/cron/crontabs/${name}`;
    if (f.look(tab)) f.unlink(tab);
  }
  return 0;
};

const shadowOf = (c: Cmd, name: string): Shadow =>
  acc(c)
    .shadows()
    .find((s) => s.name === name) ?? {
    name,
    hash: "!",
    rest: [String(today(c)), "0", "99999", "7", "", "", ""],
  };

const usermod: CommandFn = (c: Cmd) => {
  c.usageCode = 2;
  const o = c.opts("ac:d:e:f:g:G:l:Lmop:rR:s:u:UZ:h", {
    append: "a",
    "comment:": "c",
    "home:": "d",
    "expiredate:": "e",
    "inactive:": "f",
    "gid:": "g",
    "groups:": "G",
    "login:": "l",
    lock: "L",
    "move-home": "m",
    "non-unique": "o",
    "password:": "p",
    remove: "r",
    "shell:": "s",
    "uid:": "u",
    unlock: "U",
  });
  const name = o.rest[0];
  if (name === undefined || o.rest.length > 1 || o.list.length === 0) {
    c.err("Usage: usermod [options] LOGIN\n\nVeja: man usermod\n");
    return 2;
  }
  const a = acc(c);
  const old = a.user(name);
  if (!old) {
    c.warn(`user '${name}' does not exist`);
    return 6;
  }
  if (o.has("a") && !o.has("G")) {
    c.warn("-a flag is only allowed with the -G flag");
    return 2;
  }
  if (o.has("m") && !o.has("d")) {
    c.warn("-m flag is only allowed with the -d flag");
    return 2;
  }
  const list = o.has("G") ? groupList(c, o.get("G") as string) : [];
  const primary = o.has("g") ? findGroup(c, o.get("g") as string) : undefined;
  if (o.has("g") && !primary) {
    c.warn(`group '${o.get("g")}' does not exist`);
    return 6;
  }
  if (o.has("l") || o.has("u") || (o.has("d") && o.has("m"))) {
    const pid = busy(c, old);
    if (pid) {
      c.warn(`user ${name} is currently used by process ${pid}`);
      return 8;
    }
  }
  const login = o.get("l") ?? name;
  if (!LOGIN.test(login)) {
    c.warn(`invalid user name '${login}': use --badname to ignore`);
    return 3;
  }
  if (login !== name && a.user(login)) {
    c.warn(`user '${login}' already exists`);
    return 9;
  }
  const uid = o.has("u") ? Number(o.get("u")) : old.uid;
  if (uid !== old.uid && a.user(uid) && !o.has("o")) {
    c.warn(`UID '${uid}' already exists`);
    return 4;
  }
  lock(c, "/etc/passwd");
  const u: User = {
    ...old,
    name: login,
    uid,
    gid: primary?.gid ?? old.gid,
    gecos: o.get("c") ?? old.gecos,
    home: o.get("d") ?? old.home,
    shell: o.get("s") ?? old.shell,
  };
  if (o.has("s")) shellOk(c, u.shell);
  const s = shadowOf(c, name);
  const rest = [...s.rest];
  let { hash } = s;
  if (o.has("p")) hash = o.get("p") as string;
  if (o.has("L")) {
    if (!hash.startsWith("!")) hash = `!${hash}`;
    log(c, `lock user '${name}' password`);
  }
  if (o.has("U")) {
    if (/^!+\*?$/.test(hash) || hash === "*") {
      c.warn(
        "unlocking the user's password would result in a passwordless account.\nYou should set a password with usermod -p to unlock this user's password.",
      );
      return 1;
    }
    hash = hash.replace(/^!/, "");
    log(c, `unlock user '${name}' password`);
  }
  if (o.has("e")) rest[5] = expireDay(c, o.get("e") as string);
  if (o.has("f")) rest[4] = o.get("f") === "-1" ? "" : (o.get("f") as string);
  a.saveUser(u, name);
  a.saveShadow({ name: login, hash, rest }, name);
  for (const [flag, what, x, y] of [
    ["s", "shell", old.shell, u.shell],
    ["d", "home", old.home, u.home],
    ["l", "name", old.name, u.name],
    ["u", "UID", old.uid, u.uid],
    ["g", "GID", old.gid, u.gid],
  ] as const)
    if (o.has(flag) && x !== y) log(c, `change user '${name}' ${what} from '${x}' to '${y}'`);
  const f = rootFiles(c.fs);
  if (o.has("G"))
    for (const g of a.groups()) {
      const wanted = list.some((x) => x.name === g.name);
      const inside = g.members.includes(name);
      if (wanted && !inside && !o.has("r")) {
        join2(c, g, login);
        log(c, `add '${login}' to group '${g.name}'`);
        log(c, `add '${login}' to shadow group '${g.name}'`);
      } else if (inside && (o.has("r") ? wanted : !wanted && !o.has("a"))) {
        leave(c, g, name);
        log(c, `delete '${name}' from group '${g.name}'`);
        log(c, `delete '${name}' from shadow group '${g.name}'`);
      }
    }
  if (login !== name)
    for (const g of a.groups())
      if (g.members.includes(name))
        a.saveGroup({ ...g, members: g.members.map((m) => (m === name ? login : m)) });
  if (o.has("m") && u.home !== old.home) {
    if (f.look(u.home)) {
      c.warn(`directory ${u.home} exists`);
      return 12;
    }
    if (f.look(old.home)) {
      if (!f.look(dirname(u.home))) f.mkdir(dirname(u.home), 0o755);
      f.rename(old.home, u.home);
    }
  }
  // Os arquivos da pasta pessoal acompanham a mudança de número.
  if (uid !== old.uid || u.gid !== old.gid) {
    const walk = (p: string) => {
      const n = f.look(p, false);
      if (!n) return;
      if (n.uid === old.uid) n.uid = uid;
      if (n.gid === old.gid) n.gid = u.gid;
      if (n.kind === "d") for (const k of f.readdir(p)) walk(join(p, k));
    };
    walk(u.home);
  }
  return 0;
};

const groupadd: CommandFn = (c: Cmd) => {
  c.usageCode = 2;
  const o = c.opts("fg:K:op:rR:hU:", {
    force: "f",
    "gid:": "g",
    system: "r",
    "non-unique": "o",
    "users:": "U",
  });
  const name = o.rest[0];
  if (name === undefined || o.rest.length > 1) {
    c.err("Usage: groupadd [options] GROUP\n\nVeja: man groupadd\n");
    return 2;
  }
  const a = acc(c);
  if (!LOGIN.test(name)) {
    c.warn(`'${name}' is not a valid group name`);
    return 3;
  }
  if (a.group(name)) {
    if (o.has("f")) return 0;
    c.warn(`group '${name}' already exists`);
    return 9;
  }
  const g = o.get("g");
  if (g !== undefined && !/^\d+$/.test(g)) {
    c.warn(`invalid group ID '${g}'`);
    return 3;
  }
  if (g !== undefined && a.group(Number(g)) && !o.has("o")) {
    c.warn(`GID '${g}' already exists`);
    return 4;
  }
  lock(c, "/etc/group", 10);
  const gid = g === undefined ? nextId(c, o.has("r")) : Number(g);
  a.saveGroup({ name, gid, members: (o.get("U") ?? "").split(",").filter(Boolean) });
  log(c, `group added to /etc/group: name=${name}, GID=${gid}`);
  log(c, `group added to /etc/gshadow: name=${name}`);
  log(c, `new group: name=${name}, GID=${gid}`);
  return 0;
};
const groupdel: CommandFn = (c: Cmd) => {
  const o = c.opts("fhR:");
  const name = o.rest[0];
  if (name === undefined) {
    c.err("Usage: groupdel [options] GROUP\n\nVeja: man groupdel\n");
    return 2;
  }
  const a = acc(c);
  const g = a.group(name);
  if (!g) {
    c.warn(`group '${name}' does not exist`);
    return 6;
  }
  const owner = a.users().find((u) => u.gid === g.gid);
  if (owner && !o.has("f")) {
    c.warn(`cannot remove the primary group of user '${owner.name}'`);
    return 8;
  }
  lock(c, "/etc/group", 10);
  a.remove("/etc/group", name);
  a.remove("/etc/gshadow", name);
  log(c, `group '${name}' removed from /etc/group`);
  log(c, `group '${name}' removed from /etc/gshadow`);
  log(c, `group '${name}' removed`);
  return 0;
};
const groupmod: CommandFn = (c: Cmd) => {
  const o = c.opts("g:n:op:hR:aU:", {
    "gid:": "g",
    "new-name:": "n",
    "non-unique": "o",
    append: "a",
    "users:": "U",
  });
  const name = o.rest[0];
  if (name === undefined) {
    c.err("Usage: groupmod [options] GROUP\n\nVeja: man groupmod\n");
    return 2;
  }
  const a = acc(c);
  const g = a.group(name);
  if (!g) {
    c.warn(`group '${name}' does not exist`);
    return 6;
  }
  const to = o.get("n") ?? name;
  if (to !== name && a.group(to)) {
    c.warn(`group '${to}' already exists`);
    return 9;
  }
  const gid = o.has("g") ? Number(o.get("g")) : g.gid;
  if (gid !== g.gid && a.group(gid) && !o.has("o")) {
    c.warn(`GID '${gid}' already exists`);
    return 4;
  }
  lock(c, "/etc/group", 10);
  const members = o.has("U")
    ? [
        ...new Set([
          ...(o.has("a") ? g.members : []),
          ...(o.get("U") as string).split(",").filter(Boolean),
        ]),
      ]
    : g.members;
  a.saveGroup({ name: to, gid, members }, name);
  for (const u of a.users()) if (u.gid === g.gid && gid !== g.gid) a.saveUser({ ...u, gid });
  log(
    c,
    `group changed in /etc/group (group ${name}/${g.gid}${to !== name ? `, new name: ${to}` : ""}${gid !== g.gid ? `, new gid: ${gid}` : ""})`,
  );
  return 0;
};
const gpasswd: CommandFn = (c: Cmd) => {
  const o = c.opts("a:d:rRM:A:Q:", {
    "add:": "a",
    "delete:": "d",
    "members:": "M",
    "administrators:": "A",
    "remove-password": "r",
  });
  const name = o.rest[0];
  if (name === undefined) {
    c.err("Usage: gpasswd [option] GROUP\n\nVeja: man gpasswd\n");
    return 2;
  }
  const a = acc(c);
  const g = a.group(name);
  if (!g) {
    c.warn(`group '${name}' does not exist in /etc/group`);
    return 3;
  }
  if (c.p.ruid !== 0) {
    c.warn("Permission denied.");
    return 1;
  }
  const user = o.get("a") ?? o.get("d");
  if (user !== undefined && !a.user(user)) {
    c.warn(`user '${user}' does not exist`);
    return 3;
  }
  if (o.has("a")) {
    c.say(`Adding user ${user} to group ${name}`);
    join2(c, g, user as string);
    log(c, `user ${user} added by ${me(c)} to group ${name}`);
  } else if (o.has("d")) {
    c.say(`Removing user ${user} from group ${name}`);
    if (!g.members.includes(user as string)) {
      c.warn(`user '${user}' is not a member of '${name}'`);
      return 3;
    }
    leave(c, g, user as string);
    log(c, `user ${user} removed by ${me(c)} from group ${name}`);
  } else if (o.has("M")) {
    const members = (o.get("M") as string).split(",").filter(Boolean);
    const lost = members.find((m) => !a.user(m));
    if (lost) {
      c.warn(`user '${lost}' does not exist`);
      return 3;
    }
    a.saveGroup({ ...g, members });
    log(c, `members of group ${name} set by ${me(c)} to ${members.join(",")}`);
  } else
    c.unsupported(
      "Senha de grupo",
      "Ela deixa quem não é membro entrar com `newgrp`, e quase ninguém usa.",
      "Aqui, use `gpasswd -a usuário grupo` ou `gpasswd -d usuário grupo`.",
    );
  return 0;
};

// ---------- Senhas ----------
const setPassword = (c: Cmd, name: string, plain: string) => {
  const s = shadowOf(c, name);
  const salt = digest("sha256", `${name}:${c.now}:${plain.length}`).slice(0, 16);
  acc(c).saveShadow({
    ...s,
    hash: passwordHash(plain, salt),
    rest: [String(today(c)), ...s.rest.slice(1)],
  });
};
const locked = (h: string) => (h === "" ? "NP" : /^[!*]/.test(h) ? "L" : "P");
const passwd: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("adehi:kln:qr:R:Sux:w:s", {
    all: "a",
    delete: "d",
    expire: "e",
    lock: "l",
    unlock: "u",
    status: "S",
    "mindays:": "n",
    "maxdays:": "x",
    "warndays:": "w",
    "inactive:": "i",
    quiet: "q",
    stdin: "s",
  });
  const a = acc(c);
  if (o.has("s"))
    c.unsupported(
      "`passwd --stdin`",
      "É uma opção do Red Hat; o `passwd` do Debian e do Ubuntu não tem.",
      "Aqui, use `echo 'usuário:senha' | sudo chpasswd`.",
    );
  const root = c.p.ruid === 0;
  const name = o.rest[0] ?? me(c);
  const u = a.user(name);
  const status = (n: string) => {
    const s = shadowOf(c, n);
    const v = (i: number, d: string) => s.rest[i] || d;
    c.say(
      `${n} ${locked(s.hash)} ${strftime("%Y-%m-%d", Number(v(0, "0")) * DAY)} ${v(1, "0")} ${v(2, "99999")} ${v(3, "7")} ${v(4, "-1")}`,
    );
  };
  if (o.has("S") && o.has("a")) {
    if (!root) c.fail("Permission denied.");
    for (const x of a.users()) status(x.name);
    return 0;
  }
  if (!u) {
    c.warn(`user '${name}' does not exist`);
    return 1;
  }
  if (!root && u.uid !== c.p.ruid) {
    c.warn(`You may not view or modify password information for ${name}.`);
    return 1;
  }
  if (o.has("S")) {
    status(name);
    return 0;
  }
  const flags = ["l", "u", "d", "e", "n", "x", "w", "i"].filter((x) => o.has(x));
  if (flags.length > 0) {
    if (!root) c.fail("Permission denied.");
    const s = shadowOf(c, name);
    const rest = [...s.rest];
    let { hash } = s;
    if (o.has("l") && !hash.startsWith("!")) hash = `!${hash}`;
    if (o.has("u")) {
      if (/^!+\*?$/.test(hash)) {
        c.warn(
          "unlocking the password would result in a passwordless account.\nYou should set a password with usermod -p to unlock the password of this account.",
        );
        return 3;
      }
      hash = hash.replace(/^!/, "");
    }
    if (o.has("d")) hash = "";
    if (o.has("e")) rest[0] = "0";
    for (const [f, i] of [
      ["n", 1],
      ["x", 2],
      ["w", 3],
      ["i", 4],
    ] as const)
      if (o.has(f)) rest[i] = o.get(f) === "-1" ? "" : (o.get(f) as string);
    a.saveShadow({ name, hash, rest });
    if (!o.has("q")) c.warn("password changed.");
    log(c, `password for '${name}' changed by '${me(c)}'`);
    return 0;
  }
  const read = (text: string) => (c.tty(0) ? askTty(c, text) : c.ask(text, true));
  const fail = (why?: string) => {
    if (why) c.err(`${why}\n`);
    c.warn("Authentication token manipulation error");
    c.warn("password unchanged");
    return 10;
  };
  if (!root) {
    c.err(`Changing password for ${name}.\n`);
    const old = yield* read("Current password: ");
    if (old === null || !checkPassword(c, u, old)) return fail();
  }
  for (let i = 0; i < 3; i++) {
    const one = yield* read("New password: ");
    if (one === null) return fail();
    const two = yield* read("Retype new password: ");
    if (one === "" && two === "") {
      c.err("No password has been supplied.\n");
      if (i === 2) return fail();
      continue;
    }
    if (one !== two) return fail("Sorry, passwords do not match.");
    if (!root && one.length < 6) {
      c.err("You must choose a longer password.\n");
      continue;
    }
    setPassword(c, name, one);
    c.k.sys.log("passwd", `pam_unix(passwd:chauthtok): password changed for ${name}`, {
      pid: c.p.pid,
    });
    c.warn("password updated successfully");
    return 0;
  }
  return fail();
};
const chpasswd: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("ec:ms:R:", { encrypted: "e", "crypt-method:": "c" });
  const text = yield* c.stdin();
  if (c.p.uid !== 0) {
    c.warn("Permission denied.");
    c.warn("cannot lock /etc/passwd; try again later.");
    return 1;
  }
  let code = 0;
  for (const [i, l] of text.split("\n").entries()) {
    if (l === "") continue;
    const at = l.indexOf(":");
    if (at < 0) {
      c.warn(`line ${i + 1}: missing new password`);
      code = 1;
      continue;
    }
    const [name, pass] = [l.slice(0, at), l.slice(at + 1)];
    if (!acc(c).user(name)) {
      c.warn(
        `(user ${name}) pam_chauthtok() failed, error:\nAuthentication token manipulation error`,
      );
      c.warn(`(line ${i + 1}, user ${name}) password not changed`);
      code = 1;
      continue;
    }
    if (o.has("e")) acc(c).saveShadow({ ...shadowOf(c, name), hash: pass });
    else setPassword(c, name, pass);
    c.k.sys.log("chpasswd", `pam_unix(chpasswd:chauthtok): password changed for ${name}`, {
      pid: c.p.pid,
    });
  }
  return code;
};
const chage: CommandFn = (c: Cmd) => {
  const o = c.opts("d:E:hI:ilm:M:W:R:", {
    "lastday:": "d",
    "expiredate:": "E",
    "inactive:": "I",
    list: "l",
    "mindays:": "m",
    "maxdays:": "M",
    "warndays:": "W",
    iso8601: "i",
  });
  const name = o.rest[0];
  if (name === undefined) {
    c.err("Usage: chage [options] LOGIN\n\nVeja: man chage\n");
    return 2;
  }
  const u = acc(c).user(name);
  if (c.p.ruid !== 0 && !(o.has("l") && u?.uid === c.p.ruid)) {
    c.warn("Permission denied.");
    return 1;
  }
  if (!u) {
    c.warn(`user '${name}' does not exist in /etc/passwd`);
    return 1;
  }
  const s = shadowOf(c, name);
  const r = [...s.rest];
  if (o.has("l")) {
    const day = (n: number) => strftime(o.has("i") ? "%Y-%m-%d" : "%b %d, %Y", n * DAY);
    const last = r[0] === "" ? -1 : Number(r[0]);
    const max = r[2] === "" || r[2] === undefined ? -1 : Number(r[2]);
    const must = last === 0 ? "password must be changed" : undefined;
    const expires = must ?? (last < 0 || max < 0 || max >= 99999 ? "never" : day(last + max));
    const inactive = r[4]
      ? (must ?? (max >= 99999 ? "never" : day(last + max + Number(r[4]))))
      : (must ?? "never");
    c.say(
      `Last password change\t\t\t\t\t: ${must ?? (last < 0 ? "never" : day(last))}\nPassword expires\t\t\t\t\t: ${expires}\nPassword inactive\t\t\t\t\t: ${inactive}\nAccount expires\t\t\t\t\t\t: ${r[5] ? day(Number(r[5])) : "never"}\nMinimum number of days between password change\t\t: ${r[1] || -1}\nMaximum number of days between password change\t\t: ${r[2] || -1}\nNumber of days of warning before password expires\t: ${r[3] || -1}`,
    );
    return 0;
  }
  if (o.list.length === 0)
    c.unsupported(
      "O modo de perguntas do `chage`",
      "Ele pede cada prazo da senha, um por um.",
      "Aqui, passe a opção direto: `chage -M 90 -W 7 usuário`.",
    );
  if (o.has("d")) r[0] = o.get("d") === "0" ? "0" : expireDay(c, o.get("d") as string);
  if (o.has("E")) r[5] = expireDay(c, o.get("E") as string);
  for (const [f, i] of [
    ["m", 1],
    ["M", 2],
    ["W", 3],
    ["I", 4],
  ] as const) {
    if (!o.has(f)) continue;
    const v = o.get(f) as string;
    if (!/^-?\d+$/.test(v)) {
      c.warn(`invalid numeric argument '${v}'`);
      return 2;
    }
    r[i] = v === "-1" ? "" : v;
  }
  acc(c).saveShadow({ ...s, rest: r });
  log(c, `changed password expiry for ${name}`);
  return 0;
};

// ---------- adduser e deluser, do Debian ----------
const info = (c: Cmd, s: string) => c.say(`info: ${s}`);
const fatal = (c: Cmd, s: string, code = 1): never => {
  c.err(`fatal: ${s}\n`);
  throw new Quit(code);
};
const adduser: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("qh", {
    system: "system",
    group: "group",
    "disabled-password": "nopass",
    "disabled-login": "nopass",
    "gecos:": "gecos",
    "comment:": "gecos",
    "home:": "home",
    "shell:": "shell",
    "uid:": "uid",
    "gid:": "gid",
    "ingroup:": "ingroup",
    "no-create-home": "nohome",
    quiet: "q",
    "allow-bad-names": "bad",
  });
  const a = acc(c);
  if (c.p.uid !== 0) fatal(c, "Only root may add a user or group to the system.");
  const [name, group] = o.rest;
  if (name === undefined) fatal(c, "Only one or two names allowed.", 1);
  const who = name as string;
  const say = (s: string) => (o.has("q") ? undefined : info(c, s));
  const run = (argv: string[], stdin?: string) => c.sync(argv, { stdin }).code;
  if (c.name === "addgroup" || (o.has("group") && !o.has("system"))) {
    if (group === undefined) {
      if (a.group(who)) fatal(c, `The group \`${who}' already exists.`);
      say(
        o.has("system")
          ? "Selecting GID from range 100 to 999 ..."
          : "Selecting GID from range 1000 to 59999 ...",
      );
      const code = run([
        "groupadd",
        ...(o.has("system") ? ["-r"] : []),
        ...(o.has("gid") ? ["-g", o.get("gid") as string] : []),
        who,
      ]);
      if (code === 0) say(`Adding group \`${who}' (GID ${a.group(who)?.gid}) ...`);
      return code;
    }
  }
  if (group !== undefined) {
    if (!a.user(who)) fatal(c, `The user \`${who}' does not exist.`);
    const g = a.group(group) ?? fatal(c, `The group \`${group}' does not exist.`);
    if (g.members.includes(who)) {
      say(`The user \`${who}' is already a member of \`${group}'.`);
      return 0;
    }
    say(`Adding user \`${who}' to group \`${group}' ...`);
    join2(c, g, who);
    return 0;
  }
  if (!LOGIN.test(who))
    fatal(
      c,
      "Please enter a username matching the regular expression\n            configured via the NAME_REGEX configuration variable.  Use the\n            `--allow-bad-names' option to relax this check or reconfigure\n            NAME_REGEX in configuration.",
    );
  if (a.user(who)) {
    if (o.has("system")) {
      say(`The system user \`${who}' already exists. Exiting.`);
      return 0;
    }
    fatal(c, `The user \`${who}' already exists.`);
  }
  const system = o.has("system");
  const home = o.get("home") ?? (system ? "/nonexistent" : `/home/${who}`);
  say(
    system
      ? `Adding system user \`${who}' (UID ${nextId(c, true)}) ...`
      : `Adding user \`${who}' ...`,
  );
  if (!system) say("Selecting UID/GID from range 1000 to 59999 ...");
  const shell = o.get("shell") ?? (system ? "/usr/sbin/nologin" : "/bin/bash");
  const inside = o.get("ingroup");
  if (inside && !a.group(inside)) fatal(c, `The group \`${inside}' does not exist.`);
  const uid = o.has("uid") ? Number(o.get("uid")) : nextId(c, system);
  let gid = inside ? (a.group(inside)?.gid as number) : system && !o.has("group") ? 65534 : uid;
  if (!inside && gid !== 65534) {
    if (a.group(gid)) gid = nextId(c, system);
    say(`Adding new group \`${who}' (${gid}) ...`);
    if (run(["groupadd", ...(system ? ["-r"] : []), "-g", String(gid), who]) !== 0) return 1;
  }
  say(
    `Adding new user \`${who}' (${uid}) with group \`${a.groupName(gid)}${system ? "" : ` (${gid})`}' ...`,
  );
  const code = run([
    "useradd",
    ...(system ? ["-r"] : []),
    "-u",
    String(uid),
    "-g",
    String(gid),
    "-d",
    home,
    "-s",
    shell,
    who,
  ]);
  if (code !== 0) return code;
  if (o.has("nohome") || home === "/nonexistent")
    say(
      `Not creating ${home === "/nonexistent" ? "`/nonexistent'" : `home directory \`${home}'`}.`,
    );
  else if (rootFiles(c.fs).look(home))
    say(`The home directory \`${home}' already exists.  Not touching this directory.`);
  else {
    say(`Creating home directory \`${home}' ...`);
    if (!system) say("Copying files from `/etc/skel' ...");
    makeHome(c, a.user(who) as User, system ? "/dev/null" : "/etc/skel", system ? 0o755 : 0o750);
  }
  if (system) return 0;
  if (!o.has("nopass"))
    for (;;) {
      const r = yield* c.exec(["passwd", who]);
      if (r === 0) break;
      const again = yield* c.ask("Try again? [y/N] ");
      if (!/^y/i.test(again ?? "")) break;
    }
  let gecos = o.get("gecos");
  if (gecos === undefined) {
    c.say(
      `Changing the user information for ${who}\nEnter the new value, or press ENTER for the default`,
    );
    for (;;) {
      const parts: string[] = [];
      for (const f of ["Full Name", "Room Number", "Work Phone", "Home Phone", "Other"])
        parts.push((yield* c.ask(`\t${f} []: `)) ?? "");
      gecos = parts.join(",");
      const ok = yield* c.ask("Is the information correct? [Y/n] ");
      if (ok === null || !/^n/i.test(ok)) break;
    }
  }
  const u = a.user(who) as User;
  a.saveUser({ ...u, gecos: gecos.replace(/^,+$/, ",,,") });
  const extra = a.group("users");
  if (extra) {
    say(`Adding new user \`${who}' to supplemental / extra groups \`users' ...`);
    say(`Adding user \`${who}' to group \`users' ...`);
    join2(c, extra, who);
  }
  return 0;
};
const deluser: CommandFn = (c: Cmd) => {
  const o = c.opts("qh", {
    "remove-home": "home",
    "remove-all-files": "all",
    group: "group",
    system: "system",
    quiet: "q",
    "only-if-empty": "empty",
    backup: "backup",
  });
  const a = acc(c);
  if (c.p.uid !== 0) fatal(c, "Only root may remove a user or group from the system.");
  const [name, group] = o.rest;
  const who = name ?? fatal(c, "Only one or two names allowed.");
  const say = (s: string) => (o.has("q") ? undefined : info(c, s));
  if ((c.name === "delgroup" || o.has("group")) && group === undefined) {
    const g = a.group(who) ?? fatal(c, `The group \`${who}' does not exist.`, 3);
    const owner = a.users().find((u) => u.gid === g.gid);
    if (owner) fatal(c, `\`${owner.name}' still has \`${who}' as their primary group!`, 7);
    say(`Removing group \`${who}' ...`);
    return c.sync(["groupdel", who]).code;
  }
  const u = a.user(who) ?? fatal(c, `The user \`${who}' does not exist.`, 2);
  if (group !== undefined) {
    const g = a.group(group) ?? fatal(c, `The group \`${group}' does not exist.`, 3);
    if (!g.members.includes(who))
      fatal(c, `The user \`${who}' is not a member of group \`${group}'.`, 6);
    say(`Removing user \`${who}' from group \`${group}' ...`);
    leave(c, g, who);
    return 0;
  }
  if (o.has("all")) {
    c.unsupported(
      "`deluser --remove-all-files`",
      "Procura e apaga tudo que é do usuário no disco inteiro.",
      `Aqui, use \`find / -user ${who}\` para ver a lista antes, e \`deluser --remove-home\`.`,
    );
  }
  if (o.has("home")) {
    say("Looking for files to backup/remove ...");
    say("Removing files ...");
    removeAll(rootFiles(c.fs), u.home);
  }
  say(`Removing crontab ...`);
  const tab = `/var/spool/cron/crontabs/${who}`;
  if (rootFiles(c.fs).look(tab)) rootFiles(c.fs).unlink(tab);
  say(`Removing user \`${who}' ...`);
  return c.sync(["userdel", who]).code;
};

const chsh: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("s:hlR:", { "shell:": "s", "list-shells": "l" });
  const name = o.rest[0] ?? me(c);
  const u = acc(c).user(name);
  if (!u) {
    c.warn(`user '${name}' does not exist`);
    return 1;
  }
  if (c.p.ruid !== 0 && u.uid !== c.p.ruid) {
    c.warn(`You may not change the shell for '${name}'.`);
    return 1;
  }
  const f = rootFiles(c.fs);
  if (c.p.ruid !== 0) {
    const p = yield* askTty(c, "Password: ");
    if (p === null || !checkPassword(c, u, p)) {
      c.warn("PAM: Authentication failure");
      return 1;
    }
  }
  let shell = o.get("s");
  if (shell === undefined) {
    c.say(
      `Changing the login shell for ${name}\nEnter the new value, or press ENTER for the default`,
    );
    shell = (yield* c.ask(`\tLogin Shell [${u.shell}]: `)) || u.shell;
  }
  const valid = f.look("/etc/shells") ? f.read("/etc/shells").split("\n") : [];
  if (!valid.includes(shell)) {
    if (c.p.ruid !== 0 || !f.can(shell, 1)) {
      c.warn(c.p.ruid !== 0 ? `${shell} is an invalid shell` : `Warning: ${shell} does not exist`);
      if (c.p.ruid !== 0) return 1;
    }
  }
  acc(c).saveUser({ ...u, shell });
  log(c, `changed user '${name}' shell to '${shell}'`);
  return 0;
};
const chfn: CommandFn = (c: Cmd) => {
  const o = c.opts("f:r:w:h:o:", {
    "full-name:": "f",
    "room:": "r",
    "work-phone:": "w",
    "home-phone:": "h",
    "other:": "o",
  });
  const name = o.rest[0] ?? me(c);
  const u = acc(c).user(name);
  if (!u) {
    c.warn(`user '${name}' does not exist`);
    return 1;
  }
  if (c.p.ruid !== 0 && (u.uid !== c.p.ruid || o.has("f"))) {
    c.warn("Permission denied.");
    return 1;
  }
  if (o.list.length === 0)
    c.unsupported(
      "O modo de perguntas do `chfn`",
      "Ele pede nome, sala e telefones.",
      "Aqui, use `chfn -f 'Nome Completo' usuário`.",
    );
  const g = u.gecos.split(",");
  for (const [f, i] of [
    ["f", 0],
    ["r", 1],
    ["w", 2],
    ["h", 3],
    ["o", 4],
  ] as const)
    if (o.has(f)) g[i] = o.get(f) as string;
  acc(c).saveUser({ ...u, gecos: Array.from(g, (x) => x ?? "").join(",") });
  log(c, `changed user '${name}' information`);
  return 0;
};

/** Confere as linhas dos arquivos de conta. */
const pwck: CommandFn = (c: Cmd) => {
  const o = c.opts("qrsR:");
  if (c.p.uid !== 0 && !o.has("r")) {
    c.warn("Permission denied.");
    c.warn("cannot lock /etc/passwd; try again later.");
    return 5;
  }
  const f = rootFiles(c.fs);
  let bad = 0;
  if (c.name === "grpck") {
    for (const l of f.read("/etc/group").split("\n"))
      if (l !== "" && l.split(":").length !== 4) {
        c.say(`invalid group file entry\ndelete line '${l}'? No`);
        bad++;
      }
    for (const g of acc(c).groups())
      for (const m of g.members)
        if (!acc(c).user(m)) {
          c.say(`group '${g.name}': no user '${m}'`);
          bad++;
        }
  } else {
    for (const l of f.read("/etc/passwd").split("\n"))
      if (l !== "" && l.split(":").length !== 7) {
        c.say(`invalid password file entry\ndelete line '${l}'? No`);
        bad++;
      }
    for (const u of acc(c).users()) {
      if (!acc(c).group(u.gid)) {
        c.say(`user '${u.name}': no group ${u.gid}`);
        bad++;
      }
      if (!f.isDir(u.home) && !o.has("q"))
        c.say(`user '${u.name}': directory '${u.home}' does not exist`);
      if (u.shell && !f.can(u.shell, 1)) {
        c.say(`user '${u.name}': program '${u.shell}' does not exist`);
        bad++;
      }
    }
  }
  if (bad > 0) c.say(`${c.name}: no changes`);
  return bad > 0 ? 2 : 0;
};

const getent: CommandFn = (c: Cmd) => {
  const o = c.opts("s:i", {});
  const [db, ...keys] = o.rest;
  if (db === undefined) {
    c.err("Usage: getent [OPTION...] database [key ...]\nVeja: man getent\n");
    return 1;
  }
  const f = rootFiles(c.fs);
  const a = acc(c);
  const read = (p: string) =>
    (f.look(p) ? f.read(p) : "").split("\n").filter((l) => l !== "" && !l.startsWith("#"));
  if (db === "shadow" && c.p.uid !== 0) return keys.length > 0 ? 2 : 0;
  if (["passwd", "group", "shadow", "gshadow"].includes(db)) {
    const lines = read(`/etc/${db}`);
    if (keys.length === 0) {
      c.out(lines.map((l) => `${l}\n`).join(""));
      return 0;
    }
    let code = 0;
    for (const k of keys) {
      const l =
        lines.find((x) => x.startsWith(`${k}:`)) ??
        (/^\d+$/.test(k) && db !== "shadow" ? lines.find((x) => x.split(":")[2] === k) : undefined);
      if (l) c.say(l);
      else code = 2;
    }
    return code;
  }
  if (db === "initgroups") {
    for (const k of keys) {
      const u = a.user(k);
      c.say(`${pad(k, 21)} ${u ? a.groupsOf(u).join(" ") : ""}`.trimEnd());
    }
    return 0;
  }
  if (/^(hosts|ahosts|ahostsv4)$/.test(db)) {
    if (keys.length === 0) {
      for (const l of read("/etc/hosts")) {
        const [ip = "", ...names] = l.split(/\s+/);
        c.say(`${pad(ip, 15)} ${names.join(" ")}`);
      }
      return 0;
    }
    let code = 0;
    for (const k of keys) {
      const dns = lookup(c.k, k);
      const ip = inHosts(c.k, k) ?? ("ip" in dns ? dns.ip : undefined);
      if (ip === undefined) code = 2;
      else if (db === "hosts") c.say(`${pad(ip, 15)} ${k}`);
      else
        for (const [i, kind] of ["STREAM", "DGRAM", "RAW"].entries())
          c.say(`${pad(ip, 15)} ${pad(kind, 6)} ${i === 0 ? k : ""}`);
    }
    return code;
  }
  if (["services", "protocols", "networks"].includes(db)) {
    let code = 0;
    const rows = read(`/etc/${db}`).map((l) => l.replace(/\s*#.*/, "").split(/\s+/));
    const show = (r: string[]) => c.say(`${pad(r[0] as string, 21)} ${r.slice(1).join(" ")}`);
    if (keys.length === 0) for (const r of rows) show(r);
    for (const k of keys) {
      const [n, proto] = k.split("/");
      const r = rows.find(
        (x) => (x[0] === n || x[1]?.split("/")[0] === n) && (!proto || x[1]?.endsWith(`/${proto}`)),
      );
      if (r) show(r);
      else code = 2;
    }
    return code;
  }
  c.err(
    `Unknown database: ${db}\nTry \`getent --help' or \`getent --usage' for more information.\n`,
  );
  return 1;
};
const nologin: CommandFn = (c: Cmd) => {
  c.say("This account is currently not available.");
  return 1;
};
const logname: CommandFn = (c: Cmd) => {
  const s = sessions(c).find((x) => x.tty === ttyName(c));
  if (!s) c.fail("no login name");
  c.say(s.user);
};

export const USERS: Record<string, CommandFn> = {
  id,
  whoami,
  groups,
  users,
  who,
  w,
  last,
  lastb: last,
  lastlog,
  useradd,
  userdel,
  usermod,
  groupadd,
  groupdel,
  groupmod,
  gpasswd,
  passwd,
  chpasswd,
  chage,
  adduser,
  addgroup: adduser,
  deluser,
  delgroup: deluser,
  chsh,
  chfn,
  pwck,
  grpck: pwck,
  getent,
  nologin,
  logname,
  ...SUDO,
};
