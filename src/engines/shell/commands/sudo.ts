// Trocar de identidade: sudo, sudoedit, visudo, su, newgrp e sg.
import type { User } from "../accounts";
import { type Cmd, type CommandFn, searchPath } from "../cmd";
import { basename, dirname, FsError } from "../fs";
import { passwordHash } from "../image";
import type { Co, Proc } from "../kernel";
import { fatal, judge, parseSudoers, rootFiles, rulesFor, setting, showError } from "../sudoers";
import { chosenEditor } from "./screen";

const SECURE = "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/snap/bin";
const ROOT_PATH = "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin";
const USER_PATH = "/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games";
const DAY = 86_400_000;

export const ttyName = (c: Cmd) => (c.p.tty === "?" ? "unknown" : c.p.tty);

/** Confere a senha com o resumo guardado em /etc/shadow. */
export function checkPassword(c: Cmd, u: User, typed: string): boolean {
  const hash = c.k.accounts.shadows().find((s) => s.name === u.name)?.hash ?? "!";
  const salt = /^\$y\$j9T\$([^$]*)\$/.exec(hash)?.[1];
  return hash === "" ? typed === "" : salt !== undefined && passwordHash(typed, salt) === hash;
}
/** Pergunta direto no terminal, mesmo com a entrada desviada. */
export function* askTty(c: Cmd, question: string, secret = true): Co<string | null> {
  if (c.p.tty === "?") return null;
  const fd = 250;
  c.open(fd, { r: true, w: true, dev: "tty" });
  c.k.write(c.p, fd, question);
  c.k.tty.secret = secret;
  const a = yield* c.k.readLine(c.p, fd);
  c.k.tty.secret = false;
  if (secret) c.k.write(c.p, fd, "\n");
  c.k.close(c.p, fd);
  return a === null ? null : a.replace(/\n$/, "");
}
export function become(c: Cmd, p: Proc, u: User, gid = u.gid) {
  p.uid = u.uid;
  p.ruid = u.uid;
  p.gid = gid;
  p.groups = [gid, ...c.k.accounts.groupsOf(u).filter((g) => g !== gid)];
}
export function shellEnv(u: User): [string, string][] {
  return [
    ["HOME", u.home],
    ["SHELL", u.shell || "/bin/sh"],
    ["USER", u.name],
    ["LOGNAME", u.name],
  ];
}
/** Sobe um programa com outra identidade e espera terminar. */
export function* runAs(
  c: Cmd,
  o: { path: string; argv: string[]; env: Map<string, string>; setup: (p: Proc) => void },
): Co {
  const p = c.k.spawn(c.p, { argv: o.argv, env: o.env });
  o.setup(p);
  try {
    p.task = c.k.loader(p, o.path, o.argv);
  } catch (e) {
    if (e instanceof FsError && e.errno === "ENOEXEC") {
      p.argv = ["sh", o.path, ...o.argv.slice(1)];
      p.task = c.k.loader(p, "/bin/sh", p.argv);
    } else {
      c.k.exit(p, 1);
      c.k.reap(p.pid);
      c.warn(`unable to execute ${o.path}: ${c.why(e)}`);
      return 1;
    }
  }
  yield* c.wait(p);
  return p.sig ? 128 + p.sig : p.code;
}

const USAGE = `usage: sudo -h | -K | -k | -V
usage: sudo -v [-ABkNnS] [-g group] [-h host] [-p prompt] [-u user]
usage: sudo -l [-ABkNnS] [-g group] [-h host] [-p prompt] [-U user] [-u user] [command [arg ...]]
usage: sudo [-ABbEHkNnPS] [-C num] [-D directory] [-g group] [-h host] [-p prompt] [-R directory] [-T timeout] [-u user] [VAR=value] [-i | -s] [command [arg ...]]
usage: sudo -e [-ABkNnS] [-C num] [-D directory] [-g group] [-h host] [-p prompt] [-R directory] [-T timeout] [-u user] file ...
`;
const LONG: Record<string, string> = {
  user: "u",
  group: "g",
  login: "i",
  shell: "s",
  list: "l",
  "other-user": "U",
  "reset-timestamp": "k",
  "remove-timestamp": "K",
  validate: "v",
  "non-interactive": "n",
  stdin: "S",
  "preserve-env": "E",
  "set-home": "H",
  edit: "e",
  background: "b",
  version: "V",
  help: "h",
  prompt: "p",
  chdir: "D",
};
interface Request {
  flags: Set<string>;
  values: Map<string, string>;
  keep: string[];
  vars: [string, string][];
  argv: string[];
}
function parseArgs(c: Cmd): Request {
  const r: Request = { flags: new Set(), values: new Map(), keep: [], vars: [], argv: [] };
  const args = [...c.args];
  const bad = (s: string): never => {
    c.err(`sudo: ${s}\n${USAGE}`);
    throw new QuitSudo();
  };
  while (args.length > 0) {
    const a = args[0] as string;
    if (a === "--") {
      args.shift();
      break;
    }
    if (a.startsWith("--")) {
      args.shift();
      const [name = "", ...rest] = a.slice(2).split("=");
      const f = LONG[name];
      if (!f) bad(`unrecognized option '${a}'`);
      if (f === "E" && rest.length > 0) r.keep.push(...rest.join("=").split(","));
      else if (/[ugUpD]/.test(f as string))
        r.values.set(f as string, rest.length > 0 ? rest.join("=") : (args.shift() ?? ""));
      else r.flags.add(f as string);
      continue;
    }
    if (/^-./.test(a)) {
      args.shift();
      for (let i = 1; i < a.length; i++) {
        const f = a[i] as string;
        if (/[ugUpDCTRrth]/.test(f) && !(f === "h" && a.length === 2)) {
          const v = a.slice(i + 1) || args.shift();
          if (v === undefined) bad(`option requires an argument -- '${f}'`);
          r.values.set(f, v as string);
          break;
        }
        if (!/[AbBEeHhiKklNnPSsVv]/.test(f)) bad(`invalid option -- '${f}'`);
        r.flags.add(f);
      }
      continue;
    }
    const v = /^([A-Za-z_]\w*)=([\s\S]*)$/.exec(a);
    if (!v) break;
    r.vars.push([v[1] as string, v[2] as string]);
    args.shift();
  }
  r.argv = args;
  return r;
}
class QuitSudo extends Error {}

const stampOf = (name: string) => `/run/sudo/ts/${name}`;

export const sudo: CommandFn = function* (c: Cmd): Co {
  try {
    return yield* sudoMain(c, c.name === "sudoedit");
  } catch (e) {
    if (e instanceof QuitSudo) return 1;
    throw e;
  }
};
function* sudoMain(c: Cmd, asEdit: boolean): Co {
  const { accounts: acc, sys } = c.k;
  const r = parseArgs(c);
  if (asEdit) r.flags.add("e");
  const f = r.flags;
  const has = (x: string) => f.has(x);
  if (has("h")) {
    c.help();
    return 0;
  }
  if (has("V")) {
    c.say("Sudo version 1.9.15p5\nSudoers policy plugin version 1.9.15p5");
    return 0;
  }
  if (c.p.uid !== 0) {
    c.warn("/usr/bin/sudo must be owned by uid 0 and have the setuid bit set");
    return 1;
  }
  const me = acc.user(c.p.ruid);
  if (!me) {
    c.warn(`you do not exist in the passwd database`);
    return 1;
  }
  const files = rootFiles(c.fs);
  if (has("K") || has("k")) {
    if (files.look(stampOf(me.name))) files.unlink(stampOf(me.name));
    if (r.argv.length === 0 && !has("v") && !has("l") && !has("s") && !has("i")) return 0;
  }
  const bare = r.argv.length === 0;
  if (bare && !["v", "l", "i", "s"].some(has)) {
    c.err(USAGE);
    return 1;
  }
  const rules = parseSudoers(files, "/etc/sudoers", undefined, (s) => c.warn(s));
  for (const e of fatal(rules)) c.err(`${showError(e)}\n`);
  if (rules.files.length === 0) {
    c.warn(
      "no valid sudoers sources found, quitting\nsudo: error initializing audit plugin sudoers_audit",
    );
    return 1;
  }
  const find = (name: string): User | undefined =>
    name.startsWith("#") ? acc.user(Number(name.slice(1))) : acc.user(name);
  const wanted = r.values.get("u") ?? (r.values.has("g") ? me.name : "root");
  const target = find(wanted);
  if (!target) {
    c.warn(`unknown user ${wanted}`);
    c.warn("error initializing audit plugin sudoers_audit");
    return 1;
  }
  const group = r.values.get("g");
  const gid = group === undefined ? undefined : acc.group(group)?.gid;
  if (group !== undefined && gid === undefined) {
    c.warn(`unknown group ${group}`);
    c.warn("error initializing audit plugin sudoers_audit");
    return 1;
  }
  const groups = acc.groupsOf(me);
  const host = sys.hostname;

  // O que vai rodar, já com o caminho completo.
  const secure = setting(rules, "secure_path", me.name);
  const path = typeof secure === "string" ? secure : (c.env("PATH") ?? SECURE);
  let argv = r.argv;
  let program = "";
  let shown = "";
  let relative: string | undefined;
  if (has("e")) {
    program = "sudoedit";
    shown = argv.join(" ");
  } else if (has("i") || has("s")) {
    const sh = has("i") ? target.shell || "/bin/sh" : (c.env("SHELL") ?? me.shell);
    program = sh;
    const cmd = argv.map((a) => a.replace(/[^\w./=:@%+,-]/g, "\\$&")).join(" ");
    argv = [has("i") ? `-${basename(sh)}` : sh, ...(bare ? [] : ["-c", cmd])];
    shown = argv.slice(1).join(" ");
  } else if (!bare) {
    const name = argv[0] as string;
    // Caminho relativo parte da pasta atual de quem chamou.
    const from = `${c.p.cwd}/${dirname(name)}`;
    const full = name.startsWith("/")
      ? name
      : name.includes("/")
        ? `${files.isDir(from) ? files.real(from) : from}/${basename(name)}`.replace(/^\/+/, "/")
        : undefined;
    const at = full
      ? files.look(full) && !files.isDir(full) && files.can(full, 1)
        ? full
        : undefined
      : searchPath(files, path, name)[0];
    if (!at) {
      const node = full ? files.look(full) : undefined;
      c.warn(`${name}: command not found`);
      if (node) return 1;
      if (/^(cd|alias|bg|export|fg|history|jobs|read|set|source|ulimit|umask|unset)$/.test(name)) {
        c.warn(`"${name}" is a shell built-in command, it cannot be run directly.`);
        c.warn("the -s option may be used to run a privileged shell.");
        c.warn("the -D option may be used to run a command in a specific directory.");
      }
      return 1;
    }
    program = at;
    shown = argv.slice(1).join(" ");
    if (full && !name.startsWith("/")) relative = name;
  }

  // `./x` aparece como foi digitado, a não ser que a regra que o libera traga o caminho inteiro.
  const typed = () => (relative && !(verdict.allowed && verdict.byPath) ? relative : program);
  const log = (what: string) =>
    sys.log(
      "sudo",
      `${me.name.padStart(8)} : ${what}TTY=${ttyName(c)} ; PWD=${c.p.cwd} ; USER=${target.name}${group ? ` ; GROUP=${group}` : ""} ; COMMAND=${has("l") && !program ? "list" : `${typed()}${shown ? ` ${shown}` : ""}`}`,
      { uid: me.uid },
    );
  const verdict = judge(
    rules,
    acc,
    me,
    groups,
    host,
    program ? { user: target, group, path: program, args: shown } : undefined,
  );
  const listing = has("l");
  const other = r.values.get("U");
  // `sudo -l` e `sudo -v` só dispensam a senha quando alguma regra dispensa.
  const any = judge(rules, acc, me, groups, host);
  const free =
    c.p.ruid === 0 ||
    (program && !listing ? verdict.nopasswd && verdict.allowed : any.nopasswd) ||
    setting(rules, "authenticate", me.name) === false ||
    (target.uid === me.uid && !group && !listing && !has("v"));
  const minutes = Number(setting(rules, "timestamp_timeout", me.name) ?? 15);
  const stamp = files.look(stampOf(me.name));
  const fresh =
    !has("k") && stamp !== undefined && (minutes < 0 || c.now - stamp.mtime < minutes * 60_000);
  if (!free && !fresh) {
    if (has("n")) {
      c.warn("a password is required");
      return 1;
    }
    if (c.p.tty === "?" && !has("S")) {
      c.warn(
        "a terminal is required to read the password; either use the -S option to read from standard input or configure an askpass helper",
      );
      c.warn("a password is required");
      return 1;
    }
    const tries = Number(setting(rules, "passwd_tries", me.name) ?? 3);
    const prompt = (r.values.get("p") ?? "[sudo] password for %p: ")
      .replace(/%p|%u/g, me.name)
      .replace(/%U/g, target.name)
      .replace(/%h|%H/g, host);
    let ok = false;
    let wrong = 0;
    for (let i = 0; i < tries && !ok; i++) {
      let answer: string | null;
      if (has("S")) {
        c.err(prompt);
        answer = (yield* c.line())?.replace(/\n$/, "") ?? null;
      } else answer = yield* askTty(c, prompt);
      if (answer === null) {
        if (i === 0) c.warn("no password was provided");
        c.warn("a password is required");
        return 1;
      }
      ok = checkPassword(c, me, answer);
      if (ok) break;
      wrong++;
      sys.log(
        "sudo",
        `pam_unix(sudo:auth): authentication failure; logname=${me.name} uid=${me.uid} euid=0 tty=/dev/${ttyName(c)} ruser=${me.name} rhost=  user=${me.name}`,
        { uid: me.uid, prio: 5 },
      );
      if (i + 1 < tries) c.err("Sorry, try again.\n");
    }
    if (!ok) {
      c.warn(`${wrong} incorrect password attempt${wrong === 1 ? "" : "s"}`);
      log(`${wrong} incorrect password attempt${wrong === 1 ? "" : "s"} ; `);
      return 1;
    }
    if (minutes !== 0) {
      if (!files.isDir("/run/sudo/ts")) {
        files.mkdir("/run/sudo", 0o711);
        files.mkdir("/run/sudo/ts", 0o700);
      }
      files.write(stampOf(me.name), `${ttyName(c)}\n`, 0o600);
    }
  }
  if (has("v")) {
    if (any.known) return 0;
    c.err(`Sorry, user ${me.name} may not run sudo on ${host}.\n`);
    return 1;
  }
  if (listing) {
    const about = other ? find(other) : me;
    if (!about) {
      c.warn(`unknown user ${other}`);
      return 1;
    }
    // Ver a lista dos outros é para o root e para quem roda tudo como root ou como a pessoa.
    const mayAsk = (user: User) =>
      judge(rules, acc, me, groups, host, { user, path: "list", args: about.name }).allowed;
    const chief = acc.user(0);
    if (
      about !== me &&
      about.uid !== me.uid &&
      c.p.ruid !== 0 &&
      !mayAsk(about) &&
      !(chief && mayAsk(chief))
    ) {
      c.err(
        `Sorry, user ${me.name} is not allowed to execute 'list' as ${about.name} on ${host}.\n`,
      );
      return 1;
    }
    if (program) {
      // Com `-U`, quem é julgado é a outra pessoa.
      const run = { user: target, group, path: program, args: shown };
      if (!judge(rules, acc, about, acc.groupsOf(about), host, run).allowed) return 1;
      c.say(`${relative ?? program}${shown ? ` ${shown}` : ""}`);
      return 0;
    }
    const list = rulesFor(rules, acc, about, acc.groupsOf(about), host);
    if (list.length === 0) {
      c.say(
        other
          ? `User ${about.name} is not allowed to run sudo on ${host}.`
          : `Sorry, user ${me.name} may not run sudo on ${host}.`,
      );
      return other ? 0 : 1;
    }
    log("");
    const d = rules.defaults.filter((x) => !x.who || x.who === about.name).map((x) => x.text);
    if (d.length > 0)
      c.say(`Matching Defaults entries for ${about.name} on ${host}:\n    ${d.join(", ")}\n`);
    c.say(`User ${about.name} may run the following commands on ${host}:\n${list.join("\n")}`);
    return 0;
  }
  if (!verdict.known && c.p.ruid !== 0) {
    c.err(
      `${me.name} is not in the sudoers file.\nThis incident has been reported to the administrator.\n`,
    );
    log("user NOT in sudoers ; ");
    return 1;
  }
  if (!verdict.allowed) {
    c.err(
      `Sorry, user ${me.name} is not allowed to execute '${typed()}${shown ? ` ${shown}` : ""}' as ${target.name}${group ? `:${group}` : ""} on ${host}.\n`,
    );
    log("command not allowed ; ");
    return 1;
  }
  if (has("e")) {
    log("");
    return yield* sudoEditFiles(c, me, target, argv);
  }
  const dir = r.values.get("D");
  if (dir !== undefined && !files.isDir(dir)) {
    c.warn(`unable to change directory to ${dir}: No such file or directory`);
    return 1;
  }

  // Ambiente limpo (`env_reset`), com o que a política deixa passar.
  const env = new Map<string, string>();
  const keep = new Set(["TERM", "LANG", "LANGUAGE", "COLORTERM", "DISPLAY", "TZ", ...r.keep]);
  for (const d of rules.defaults)
    if (d.name === "env_keep" && typeof d.value === "string")
      for (const v of d.value.split(/\s+/)) keep.add(v);
  const all = has("E") || setting(rules, "env_reset", me.name) === false;
  if ((has("E") || r.keep.length > 0) && !verdict.setenv) {
    c.warn("sorry, you are not allowed to preserve the environment");
    return 1;
  }
  for (const [k, v] of c.p.env) if (all || keep.has(k) || k.startsWith("LC_")) env.set(k, v);
  for (const [k, v] of shellEnv(target))
    if (k !== "HOME" || !all || has("H") || has("i")) env.set(k, v);
  if (has("i") && target.uid !== 0) env.set("PATH", USER_PATH);
  else env.set("PATH", path);
  env.set("MAIL", `/var/mail/${target.name}`);
  env.set("SUDO_COMMAND", `${typed()}${shown ? ` ${shown}` : ""}`);
  env.set("SUDO_USER", me.name);
  env.set("SUDO_UID", String(me.uid));
  env.set("SUDO_GID", String(me.gid));
  if (r.vars.length > 0 && !verdict.setenv) {
    c.warn(
      `sorry, you are not allowed to set the following environment variables: ${r.vars.map(([k]) => k).join(", ")}`,
    );
    return 1;
  }
  for (const [k, v] of r.vars) env.set(k, v);
  log("");
  const session = (what: string) =>
    sys.log(
      "sudo",
      `pam_unix(sudo${has("i") ? "-i" : ""}:session): session ${what} for user ${target.name}${what === "opened" ? `(uid=${target.uid}) by ${me.name}(uid=${me.uid})` : ""}`,
      { uid: me.uid },
    );
  session("opened");
  const code = yield* runAs(c, {
    // O script vê em `$0` o caminho com que foi chamado.
    path: dir === undefined ? typed() : program,
    argv: relative ? [typed(), ...argv.slice(1)] : argv,
    env,
    setup: (p) => {
      become(c, p, target, gid);
      p.umask = c.p.umask | 0o022;
      if (has("i")) p.cwd = files.isDir(target.home) ? target.home : "/";
      if (dir !== undefined) p.cwd = files.real(dir);
    },
  });
  session("closed");
  return code;
}

const SUDO_EDITORS = ["SUDO_EDITOR", "VISUAL", "EDITOR"];
/** Edita uma cópia com o usuário comum e grava como o dono (`sudoedit`). */
function* sudoEditFiles(c: Cmd, me: User, target: User, paths: string[]): Co {
  if (paths.length === 0) {
    c.err(USAGE);
    return 1;
  }
  const files = rootFiles(c.fs);
  let code = 0;
  for (const p of paths) {
    const path = p.startsWith("/") ? p : `${c.p.cwd}/${p}`;
    if (files.isDir(path)) {
      c.warn(`${p}: not a regular file`);
      code = 1;
      continue;
    }
    const old = files.look(path);
    if (!old && !files.isDir(dirname(path))) {
      c.warn(`${p}: No such file or directory`);
      code = 1;
      continue;
    }
    const before = old ? files.read(path) : "";
    const temp = `/var/tmp/${basename(path).replace(/(\.[^.]*)?$/, ".XXk3Vq9d$1")}`;
    const t = files.write(temp, before, 0o600);
    t.uid = me.uid;
    t.gid = me.gid;
    yield* chosenEditor(c, temp, SUDO_EDITORS, (child) => become(c, child, me));
    const after = files.read(temp);
    files.unlink(temp);
    if (after === before) {
      c.warn(`${p} unchanged`);
      continue;
    }
    const n = files.write(path, after, old ? undefined : 0o644);
    if (!old) {
      n.uid = target.uid;
      n.gid = target.gid;
    }
  }
  return code;
}

export const visudo: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("cf:qsPVhxO", {
    check: "c",
    "file:": "f",
    quiet: "q",
    strict: "s",
  });
  const files = c.fs;
  const path = o.get("f") ?? o.rest[0] ?? "/etc/sudoers";
  const own = path === "/etc/sudoers";
  const quiet = o.has("q");
  try {
    if (files.look(path) || o.has("c")) files.read(path);
    if (!o.has("c") && own && c.p.uid !== 0) throw new FsError("EACCES", path);
  } catch (e) {
    c.warn(`unable to open ${path}: ${c.why(e)}`);
    return 1;
  }
  const check = (text?: string): boolean => {
    const s = parseSudoers(files, path, text);
    const bad = fatal(s);
    if (!quiet) for (const e of s.errors) c.err(`${showError(e)}\n`);
    if (bad.length > 0 || (o.has("s") && s.errors.length > 0)) return false;
    if (!o.has("c")) return true;
    let ok = true;
    for (const f of s.files) {
      const n = files.look(f);
      if (own && n) {
        if (n.uid !== 0 || n.gid !== 0) {
          c.err(`${f}: wrong owner (uid, gid) should be (0, 0)\n`);
          ok = false;
          continue;
        }
        if ((n.mode & 0o777) !== 0o440) {
          c.err(`${f}: bad permissions, should be mode 0440\n`);
          ok = false;
          continue;
        }
      }
      if (!quiet) c.say(`${f}: parsed OK`);
    }
    return ok;
  };
  if (o.has("c")) return check() ? 0 : 1;
  // Como o de verdade: edita uma cópia e só troca o arquivo se a sintaxe passar.
  const temp = `${path}.tmp`;
  const before = files.look(path) ? files.read(path) : "";
  files.write(temp, before, 0o440);
  for (;;) {
    yield* chosenEditor(c, temp, SUDO_EDITORS);
    const text = files.read(temp);
    if (text === before) {
      files.unlink(temp);
      c.warn(`${temp} unchanged`);
      return 0;
    }
    let save = check(text);
    while (!save) {
      const a = (yield* askTty(c, "What now? ", false))?.trim();
      if (a === null || a === undefined || a === "x") {
        files.unlink(temp);
        return 1;
      }
      if (a === "e") break;
      if (a === "Q") save = true;
      else
        c.say(
          "Options are:\n  (e)dit sudoers file again\n  e(x)it without saving changes to sudoers file\n  (Q)uit and save changes to sudoers file (DANGER!)\n",
        );
    }
    if (!save) continue;
    files.unlink(temp);
    const n = files.write(path, text, 0o440);
    n.mode = 0o440;
    return 0;
  }
};

export const su: CommandFn = function* (c: Cmd): Co {
  const args = [...c.args];
  let login = false;
  let command: string | undefined;
  let shell: string | undefined;
  let keep = false;
  const pos: string[] = [];
  while (args.length > 0) {
    const a = args.shift() as string;
    if (a === "-" || a === "-l" || a === "--login") login = true;
    else if (a === "--") {
      pos.push(...args.splice(0));
    } else if (/^(-c|--command)$/.test(a)) command = args.shift() ?? "";
    else if (a.startsWith("--command=")) command = a.slice(10);
    else if (/^(-s|--shell)$/.test(a)) shell = args.shift();
    else if (a.startsWith("--shell=")) shell = a.slice(8);
    else if (/^(-m|-p|--preserve-environment)$/.test(a)) keep = true;
    else if (/^-[lmp]*c$/.test(a)) {
      login ||= a.includes("l");
      keep ||= /[mp]/.test(a);
      command = args.shift() ?? "";
    } else if (a === "--help") {
      c.help();
      return 0;
    } else if (a.startsWith("-")) c.usage(`invalid option -- '${a.replace(/^-+/, "")[0]}'`);
    else pos.push(a, ...(pos.length === 0 ? [] : args.splice(0)));
  }
  const { accounts: acc, sys } = c.k;
  const name = pos.shift() ?? "root";
  const u = acc.user(name);
  if (!u) {
    c.warn(
      `user ${name} does not exist or the user entry does not contain all the required fields`,
    );
    return 1;
  }
  const me = acc.user(c.p.ruid);
  const from = me?.name ?? String(c.p.ruid);
  // O `runuser` do root é o `su` sem conferência de conta.
  const quiet = c.name === "runuser";
  const service = `${quiet ? "runuser" : "su"}${login ? "-l" : ""}`;
  if (c.p.uid !== 0) {
    c.warn("must be suid to work properly");
    return 1;
  }
  const mine = `${from} on ${ttyName(c)}`;
  if (c.p.ruid !== 0) {
    const typed = yield* askTty(c, "Password: ");
    if (typed === null || !checkPassword(c, u, typed)) {
      sys.log(
        "su",
        `pam_unix(${service}:auth): authentication failure; logname=${from} uid=${c.p.ruid} euid=0 tty=/dev/${ttyName(c)} ruser=${from} rhost=  user=${u.name}`,
        { pid: c.p.pid, prio: 5 },
      );
      sys.log("su", `FAILED SU (to ${u.name}) ${mine}`, { pid: c.p.pid, prio: 4 });
      c.warn("Authentication failure");
      return 1;
    }
  }
  const expires = acc.shadows().find((s) => s.name === u.name)?.rest[5];
  if (!quiet && expires && Number(expires) * DAY <= c.now) {
    c.err("Your account has expired; please contact your system administrator.\n");
    c.warn("User account has expired");
    return 1;
  }
  const sh = shell ?? ((keep ? c.env("SHELL") : undefined) || u.shell || "/bin/sh");
  const env = new Map<string, string>(login ? [] : c.p.env);
  if (login) {
    const term = c.env("TERM");
    if (term) env.set("TERM", term);
    env.set("LANG", "C.UTF-8");
    env.set("MAIL", `/var/mail/${u.name}`);
    env.set("PATH", u.uid === 0 ? ROOT_PATH : USER_PATH);
  }
  if (!keep || login)
    for (const [k, v] of shellEnv(u))
      if (login || u.uid !== 0 || /HOME|SHELL/.test(k)) env.set(k, v);
  if (!quiet) sys.log("su", `(to ${u.name}) ${mine}`, { pid: c.p.pid });
  const session = (what: string) =>
    sys.log(
      quiet ? "runuser" : "su",
      `pam_unix(${service}:session): session ${what} for user ${u.name}${what === "opened" ? `(uid=${u.uid}) by ${from}(uid=${c.p.ruid})` : ""}`,
      { pid: c.p.pid },
    );
  if (!c.fs.look(sh)) {
    c.warn(`failed to execute ${sh}: No such file or directory`);
    return 127;
  }
  session("opened");
  const code = yield* runAs(c, {
    path: sh,
    argv: [
      `${login ? "-" : ""}${basename(sh)}`,
      ...(command === undefined ? [] : ["-c", command]),
      ...pos,
    ],
    env,
    setup: (p) => {
      become(c, p, u);
      p.umask = acc.umaskOf(u);
      if (!login) return;
      if (rootFiles(c.fs).isDir(u.home)) p.cwd = u.home;
      else {
        c.warn(`warning: cannot change directory to ${u.home}: No such file or directory`);
        p.cwd = "/";
      }
    },
  });
  session("closed");
  return code;
};

/** `newgrp grupo` abre um shell; `sg grupo comando` roda um só. */
export const newgrp: CommandFn = function* (c: Cmd): Co {
  const { accounts: acc } = c.k;
  const args = c.args.filter((a) => a !== "-" && a !== "-c");
  const u = acc.user(c.p.ruid);
  if (!u) return 1;
  const name = args[0];
  const g = name === undefined ? acc.group(u.gid) : (acc.group(name) ?? acc.group(Number(name)));
  if (!g) {
    c.warn(`group '${name}' does not exist`);
    return 1;
  }
  if (c.p.ruid !== 0 && g.gid !== u.gid && !g.members.includes(u.name)) {
    yield* askTty(c, "Password: ");
    c.err("Invalid password.\n");
    return 1;
  }
  const sh = u.shell || "/bin/sh";
  const cmd = c.name === "sg" ? args.slice(1).join(" ") : "";
  return yield* runAs(c, {
    path: sh,
    argv: cmd ? ["sh", "-c", cmd] : [basename(sh)],
    env: new Map(c.p.env),
    setup: (p) => {
      p.uid = p.ruid = u.uid;
      p.gid = g.gid;
      p.groups = [g.gid, ...acc.groupsOf(u).filter((x) => x !== g.gid)];
    },
  });
};
export const SUDO: Record<string, CommandFn> = {
  sudo,
  sudoedit: sudo,
  visudo,
  su,
  newgrp,
  sg: newgrp,
};
