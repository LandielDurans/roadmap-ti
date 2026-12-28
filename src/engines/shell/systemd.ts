// systemd: lê as unidades dos arquivos, sobe e derruba processos, reinicia e agenda.

import type { User } from "./accounts";
import { dirname, Files, FsError, join } from "./fs";
import { elfName } from "./image";
import { type Kernel, type Proc, SIG, SIGNALS, signalNumber } from "./kernel";
import type { UnitState } from "./system";
import { DAEMONS, type Daemon } from "./units";
import { httpPorts, loadNginx } from "./web";

export type Section = Map<string, string[]>;
export interface Unit {
  name: string;
  /** Caminho do arquivo principal. */
  path: string;
  text: string;
  /** Arquivos extras (`x.service.d/*.conf`). */
  drops: { path: string; text: string }[];
  sections: Map<string, Section>;
  masked: boolean;
  /** Mudou no disco desde o último `daemon-reload`. */
  stale: boolean;
}
export const UNIT_DIRS = [
  "/etc/systemd/system",
  "/run/systemd/system",
  "/usr/local/lib/systemd/system",
  "/usr/lib/systemd/system",
];
const ALIASES: Record<string, string> = {
  "sshd.service": "ssh.service",
  "syslog.service": "rsyslog.service",
  "default.target": "graphical.target",
  "runlevel3.target": "multi-user.target",
  "runlevel5.target": "graphical.target",
  "ctrl-alt-del.target": "reboot.target",
};

export function parseIni(text: string, into = new Map<string, Section>()): Map<string, Section> {
  let cur: Section | undefined;
  for (const raw of text.replace(/\\\n/g, " ").split("\n")) {
    const l = raw.trim();
    if (l === "" || /^[#;]/.test(l)) continue;
    const h = /^\[(.+)\]$/.exec(l);
    if (h) {
      cur = into.get(h[1] as string) ?? new Map();
      into.set(h[1] as string, cur);
      continue;
    }
    const eq = l.indexOf("=");
    if (eq < 0 || !cur) continue;
    const [key, value] = [l.slice(0, eq).trim(), l.slice(eq + 1).trim()];
    // Atribuir vazio limpa a lista herdada do arquivo principal.
    if (value === "") cur.set(key, []);
    else cur.set(key, [...(cur.get(key) ?? []), value]);
  }
  return into;
}
/** Separa a linha de comando de uma unidade, com aspas e `$VAR`. */
export function splitExec(s: string, env: Map<string, string>): string[] {
  const out: string[] = [];
  for (const m of s.matchAll(/(?:"((?:[^"\\]|\\.)*)"|'([^']*)'|((?:[^\s"'\\]|\\.)+))+/g)) {
    const w = m[0];
    const bare = /^\$(\w+)$/.exec(w);
    if (bare) {
      const v = env.get(bare[1] as string) ?? "";
      out.push(...v.split(/\s+/).filter(Boolean));
      continue;
    }
    const plain = w
      .replace(/"((?:[^"\\]|\\.)*)"|'([^']*)'/g, (_, a, b) => a ?? b ?? "")
      .replace(/\\(.)/g, "$1");
    out.push(plain.replace(/\$\{(\w+)\}/g, (_, n: string) => env.get(n) ?? "").replace(/%%/g, "%"));
  }
  return out;
}
export const seconds = (s: string | undefined, or: number): number => {
  if (s === undefined) return or;
  if (s === "infinity") return Number.POSITIVE_INFINITY;
  let t = 0;
  for (const m of s.matchAll(/(\d+(?:\.\d+)?)\s*(ms|s(?:ec)?|m(?:in)?|h|d|w)?/g))
    t +=
      Number(m[1]) *
      ({ ms: 0.001, s: 1, sec: 1, m: 60, min: 60, h: 3600, d: 86400, w: 604800 }[m[2] ?? "s"] ?? 1);
  return t;
};

const EXIT_NAMES: Record<number, string> = {
  0: "SUCCESS",
  1: "FAILURE",
  2: "INVALIDARGUMENT",
  3: "NOTIMPLEMENTED",
  4: "NOPERMISSION",
  5: "NOTINSTALLED",
  6: "NOTCONFIGURED",
  7: "NOTRUNNING",
  64: "USAGE",
  65: "DATAERR",
  66: "NOINPUT",
  67: "NOUSER",
  68: "NOHOST",
  69: "UNAVAILABLE",
  70: "SOFTWARE",
  71: "OSERR",
  72: "OSFILE",
  73: "CANTCREAT",
  74: "IOERR",
  75: "TEMPFAIL",
  76: "PROTOCOL",
  77: "NOPERM",
  78: "CONFIG",
  126: "n/a",
  127: "n/a",
  200: "CHDIR",
  203: "EXEC",
  209: "STDOUT",
  216: "GROUP",
  217: "USER",
  226: "NAMESPACE",
  233: "RUNTIME_DIRECTORY",
  238: "STATE_DIRECTORY",
  239: "CACHE_DIRECTORY",
  240: "LOGS_DIRECTORY",
  241: "CONFIGURATION_DIRECTORY",
  255: "EXCEPTION",
};
export const statusText = (code: number) => `${code}/${EXIT_NAMES[code] ?? "n/a"}`;
/** Como o `systemctl status` escreve: só dá nome aos códigos do C e aos do próprio systemd. */
export const statusShort = (code: number) =>
  code < 2 || code >= 200 ? statusText(code).replace("/n/a", "") : String(code);
const how = ({ code, sig }: { code: number; sig: number }) =>
  sig
    ? `code=killed, status=${sig}/${SIGNALS[sig] ?? sig}`
    : `code=exited, status=${statusText(code)}`;

/** Pastas que o systemd prepara para o serviço: diretiva, onde ficam, variável e código de saída. */
const OWN_DIRS = [
  ["RuntimeDirectory", "/run", 233],
  ["StateDirectory", "/var/lib", 238],
  ["CacheDirectory", "/var/cache", 239],
  ["LogsDirectory", "/var/log", 240],
  ["ConfigurationDirectory", "/etc", 241],
] as const;

/** Com que conta, pasta e ambiente os comandos de um serviço rodam. */
interface Identity {
  acc: User;
  gid: number;
  cwd: string;
  env: Map<string, string>;
}
const YES = /^(yes|true|on|1)$/i;
/** Como o serviço (ou um comando dele) terminou. Sem `result`, deu certo. */
interface End {
  code: number;
  sig: number;
  result?: "exit-code" | "signal" | "timeout";
}
const FINE: End = { code: 0, sig: 0 };
const failure = (code: number, sig = 0): End => ({
  code,
  sig,
  result: sig ? "signal" : "exit-code",
});
const JOB_WHY = {
  "exit-code": "the control process exited with error code",
  signal: "a fatal signal was delivered to the control process",
  timeout: "a timeout was exceeded",
};
/** Prazo em ms. No systemd, 0 e `infinity` desligam o prazo. */
const deadline = (s: string | undefined, or: number) => {
  const t = seconds(s, or) * 1000;
  return t > 0 ? Math.min(t, 7 * 86400_000) : 7 * 86400_000;
};

export class Systemd {
  constructor(readonly k: Kernel) {
    k.sys.onExit = (p) => this.onExit(p);
  }
  get sys() {
    return this.k.sys;
  }
  private root = new Files(this.k.fs, () => ({
    cwd: "/",
    uid: 0,
    gid: 0,
    groups: [],
    umask: 0o022,
  }));

  // ---------- Arquivos ----------
  full(name: string): string {
    const n = /\.(service|timer|socket|target|mount|path|slice|scope|swap|device|automount)$/.test(
      name,
    )
      ? name
      : `${name}.service`;
    return ALIASES[n] ?? n;
  }
  private locate(name: string): string | undefined {
    const tpl = name.replace(/@[^.]*\./, "@.");
    for (const n of [name, tpl])
      for (const d of UNIT_DIRS) if (this.root.look(`${d}/${n}`, false)) return `${d}/${n}`;
    return undefined;
  }
  /** Unidade carregada, ou undefined se não existe arquivo com esse nome. */
  unit(raw: string): Unit | undefined {
    let name = this.full(raw);
    let path = this.locate(name);
    if (!path) return undefined;
    const node = this.root.look(path, false);
    if (node?.kind === "l" && node.data !== "/dev/null" && !name.includes("@")) {
      // Link com outro nome é um apelido.
      const real = this.root.look(path) ? this.root.real(path) : "";
      const base = real.slice(real.lastIndexOf("/") + 1);
      if (base && base !== name && !base.includes("@")) name = base;
      if (real) path = real;
    }
    const masked =
      this.root.look(path)?.kind === "c" ||
      (this.root.look(path)?.kind === "f" &&
        this.root.read(path) === "" &&
        path.startsWith("/etc"));
    const disk = masked ? "" : this.root.look(path) ? this.root.read(path) : "";
    const drops: Unit["drops"] = [];
    for (const d of UNIT_DIRS) {
      const dir = `${d}/${name}.d`;
      if (this.root.isDir(dir))
        for (const f of this.root.readdir(dir))
          if (f.endsWith(".conf"))
            drops.push({ path: `${dir}/${f}`, text: this.root.read(`${dir}/${f}`) });
    }
    const now = [disk, ...drops.map((d) => d.text)].join("\0");
    const held = this.sys.loaded.get(name);
    const known = this.sys.units.has(name) || this.enabled(name) === "enabled";
    const stale = known && held !== undefined && held !== now;
    const use = stale ? held : now;
    if (!stale) this.sys.loaded.set(name, now);
    const inst = /@([^.]+)\./.exec(name)?.[1];
    const parts = (inst ? use.replace(/%[iI]/g, inst) : use).split("\0");
    const sections = new Map<string, Section>();
    for (const t of parts)
      parseIni(t.replace(/%n/g, name).replace(/%H/g, this.sys.hostname), sections);
    return { name, path, text: disk, drops, sections, masked, stale };
  }
  get(u: Unit, section: string, key: string): string | undefined {
    const l = u.sections.get(section)?.get(key);
    return l?.[l.length - 1];
  }
  all(u: Unit, section: string, key: string): string[] {
    return u.sections.get(section)?.get(key) ?? [];
  }
  describe(name: string): string {
    const u = this.unit(name);
    return (u && this.get(u, "Unit", "Description")) || this.full(name);
  }
  reload() {
    this.sys.loaded.clear();
    for (const n of this.sys.units.keys()) this.unit(n);
  }
  /** Todos os nomes de unidade com arquivo. */
  files(): string[] {
    const out = new Set<string>();
    for (const d of UNIT_DIRS)
      if (this.root.isDir(d))
        for (const f of this.root.readdir(d))
          if (/\.(service|timer|socket|target|mount|path)$/.test(f)) out.add(f);
    return [...out].sort();
  }
  enabled(raw: string): string {
    const name = this.full(raw);
    const path = this.locate(name);
    if (!path) return "";
    const node = this.root.look(path, false);
    if (node?.kind === "l" && node.data === "/dev/null") return "masked";
    if (
      node?.kind === "l" &&
      !path.includes("@") &&
      this.root.look(path) &&
      !this.root.real(path).endsWith(`/${name}`)
    )
      return "alias";
    const etc = "/etc/systemd/system";
    for (const d of this.root.readdir(etc))
      if (
        /\.(wants|requires)$/.test(d) &&
        this.root.isDir(`${etc}/${d}`) &&
        this.root.look(`${etc}/${d}/${name}`, false)
      )
        return "enabled";
    const text = this.root.look(path) ? this.root.read(path) : "";
    return /^\s*\[Install\]/m.test(text) && /^\s*(WantedBy|RequiredBy|Alias|Also)\s*=/m.test(text)
      ? "disabled"
      : "static";
  }
  /** Links que `enable` cria: [link, alvo]. */
  installLinks(u: Unit): [string, string][] {
    const out: [string, string][] = [];
    const etc = "/etc/systemd/system";
    for (const [key, suffix] of [
      ["WantedBy", "wants"],
      ["RequiredBy", "requires"],
    ] as const)
      for (const t of this.all(u, "Install", key).flatMap((x) => x.split(/\s+/)))
        out.push([`${etc}/${t}.${suffix}/${u.name}`, u.path]);
    for (const a of this.all(u, "Install", "Alias").flatMap((x) => x.split(/\s+/)))
      out.unshift([`${etc}/${a}`, u.path]);
    return out;
  }

  // ---------- Estado ----------
  state(raw: string): UnitState {
    const name = this.full(raw);
    return this.sys.units.get(name) ?? { active: "inactive", sub: "dead", since: 0 };
  }
  isActive(raw: string): boolean {
    return this.state(raw).active === "active";
  }
  procs(name: string): Proc[] {
    return [...this.k.procs.values()].filter((p) => p.service === name && p.state !== "Z");
  }
  private set(name: string, s: Partial<UnitState> & Pick<UnitState, "active" | "sub">) {
    const old = this.sys.units.get(name);
    this.sys.units.set(name, {
      restarts: old?.restarts,
      starts: old?.starts,
      ...s,
      since: this.k.now,
    });
  }
  private log(msg: string, unit: string, prio = 6) {
    this.sys.log("systemd", msg, { pid: 1, unit, prio });
  }

  // ---------- Partida ----------
  /** Devolve a mensagem do `systemctl` se falhou. */
  start(raw: string, seen = new Set<string>()): string | undefined {
    const name = this.full(raw);
    if (seen.has(name)) return undefined;
    seen.add(name);
    const u = this.unit(name);
    if (!u) return `Failed to start ${name}: Unit ${name} not found.`;
    if (u.masked) return `Failed to start ${name}: Unit ${name} is masked.`;
    // Já está subindo (quem espera para tentar de novo é outro caso).
    const { active, sub } = this.state(name);
    if (active === "active" || (active === "activating" && sub !== "auto-restart"))
      return undefined;
    const missing: string[] = [];
    const list = (key: string) => this.all(u, "Unit", key).flatMap((x) => x.split(/\s+/));
    // O que ele puxa e que pede para vir depois dele (`After=` na outra unidade) espera.
    const needs = list("Requires");
    const pulls = this.order([...needs, ...list("Wants")]);
    const later = pulls.filter((d) => this.follows(d, name));
    for (const dep of needs)
      if (!this.unit(dep) && !/\.(mount|slice|device)$/.test(dep))
        return `Failed to start ${name}: Unit ${dep} not found.`;
    for (const dep of pulls)
      if (this.unit(dep) && !later.includes(dep) && this.start(dep, seen) && needs.includes(dep))
        missing.push(dep);
    if (missing.length > 0)
      return `A dependency job for ${name} failed. See 'journalctl -xe' for details.`;
    const msg = this.begin(u, seen);
    for (const dep of later) if (this.unit(dep)) this.start(dep, seen);
    return msg;
  }
  /** `a` tem de subir depois de `b`? */
  private follows(a: string, b: string): boolean {
    const has = (from: string, key: string, to: string) => {
      const u = this.unit(from);
      return !!u && this.all(u, "Unit", key).some((x) => x.split(/\s+/).includes(this.full(to)));
    };
    return has(a, "After", b) || has(b, "Before", a);
  }
  /** Põe em fila o que vai subir junto: `After=` e `Before=` mandam na ordem, e só entre eles. */
  order(names: string[]): string[] {
    const out: string[] = [];
    const visit = (n: string, path: string[]) => {
      if (out.includes(n) || path.includes(n)) return;
      for (const other of names)
        if (other !== n && this.follows(n, other)) visit(other, [...path, n]);
      out.push(n);
    };
    for (const n of names) visit(n, []);
    return out;
  }
  private begin(u: Unit, seen: Set<string>): string | undefined {
    const { name } = u;
    for (const cond of this.all(u, "Unit", "ConditionPathExists")) {
      const neg = cond.startsWith("!");
      if (this.root.exists(cond.replace(/^!/, "")) === neg) {
        this.log(
          `${name} - ${this.describe(name)} was skipped because of an unmet condition check (ConditionPathExists=${cond}).`,
          name,
        );
        return undefined;
      }
    }
    const desc = `${name} - ${this.describe(name)}`;
    if (!name.endsWith(".service")) {
      const sub = name.endsWith(".timer")
        ? "waiting"
        : name.endsWith(".socket")
          ? "listening"
          : name.endsWith(".mount")
            ? "mounted"
            : "active";
      this.set(name, { active: "active", sub });
      if (name.endsWith(".timer")) this.sys.lastRun.set(`armed:${name}`, this.k.now);
      this.log(
        name.endsWith(".target")
          ? `Reached target ${desc}.`
          : name.endsWith(".socket")
            ? `Listening on ${desc}.`
            : `Started ${desc}.`,
        name,
      );
      if (name.endsWith(".target")) this.wants(name, seen);
      return undefined;
    }
    const conflicts = this.all(u, "Unit", "Conflicts").flatMap((x) => x.split(/\s+/));
    for (const x of conflicts) if (this.isActive(x)) this.stop(x);
    return this.launch(u);
  }
  /** Sobe o que um alvo puxa. */
  private wants(target: string, seen: Set<string>) {
    const dir = `/etc/systemd/system/${target}.wants`;
    if (this.root.isDir(dir))
      for (const f of this.order(this.root.readdir(dir))) this.start(f, seen);
  }
  private environment(
    u: Unit,
    user: { name: string; home: string; shell: string },
  ): Map<string, string> | string {
    const env = new Map([
      ["LANG", "C.UTF-8"],
      ["PATH", "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin"],
    ]);
    if (this.get(u, "Service", "User"))
      for (const [a, b] of [
        ["HOME", user.home],
        ["LOGNAME", user.name],
        ["USER", user.name],
        ["SHELL", user.shell],
      ])
        env.set(a as string, b as string);
    env.set("INVOCATION_ID", this.sys.uuid(u.name + this.k.now).replace(/-/g, ""));
    for (const line of this.all(u, "Service", "Environment"))
      for (const m of line.matchAll(/"([^"=]+)=([^"]*)"|'([^'=]+)=([^']*)'|(\w+)=(\S*)/g))
        env.set((m[1] ?? m[3] ?? m[5]) as string, m[2] ?? m[4] ?? m[6] ?? "");
    for (const f of this.all(u, "Service", "EnvironmentFile")) {
      const path = f.replace(/^-/, "");
      if (!this.root.exists(path)) {
        if (!f.startsWith("-")) return path;
        continue;
      }
      for (const l of this.root.read(path).split("\n")) {
        const m = /^\s*([A-Za-z_]\w*)=(.*)$/.exec(l);
        if (m) env.set(m[1] as string, (m[2] as string).trim().replace(/^(["'])(.*)\1$/, "$2"));
      }
    }
    return env;
  }
  /** Caminhos de uma diretiva como `StateDirectory=`. Nome absoluto ou com `..` não vale. */
  private ownDirs(u: Unit, key: string, base: string): string[] {
    return this.all(u, "Service", key)
      .flatMap((x) => x.split(/\s+/))
      .map((x) => x.replace(/:.*$/, ""))
      .filter((x) => x !== "" && !x.startsWith("/") && !x.split("/").includes(".."))
      .map((x) => join(base, x));
  }
  /** Cria as pastas do serviço e passa para a conta dele o que já estava dentro. */
  private prepare(u: Unit, uid: number, gid: number) {
    for (const [key, base, code] of OWN_DIRS) {
      const dirs = this.ownDirs(u, key, base);
      if (dirs.length === 0) continue;
      const mode = this.get(u, "Service", `${key}Mode`);
      try {
        for (const d of dirs) {
          if (!this.root.isDir(d)) this.root.mkdirp(d, 0o755);
          this.root.chmod(d, mode && /^[0-7]{3,4}$/.test(mode) ? Number.parseInt(mode, 8) : 0o755);
          if (key !== "ConfigurationDirectory") this.adopt(d, uid, gid);
        }
      } catch (e) {
        if (!(e instanceof FsError)) throw e;
        return {
          code,
          base,
          why: e.errno === "EPERM" ? "Operation not permitted" : "Not a directory",
        };
      }
    }
    return undefined;
  }
  /** Troca o dono de tudo. Se a pasta de cima já é da conta, o systemd não olha o que está dentro. */
  private adopt(dir: string, uid: number, gid: number) {
    const top = this.root.stat(dir);
    if (top.uid === uid && top.gid === gid) return;
    const walk = (path: string) => {
      if (this.root.look(path, false)?.kind === "d")
        for (const f of this.root.readdir(path)) walk(join(path, f));
      this.root.chown(path, uid, gid, false);
    };
    walk(dir);
  }
  /** A pasta de `RuntimeDirectory=` some quando o serviço para. */
  private clean(u: Unit) {
    if (/^(yes|true|on|1)$/i.test(this.get(u, "Service", "RuntimeDirectoryPreserve") ?? "")) return;
    const wipe = (path: string) => {
      if (this.root.look(path, false)?.kind !== "d") return this.root.unlink(path);
      for (const f of this.root.readdir(path)) wipe(join(path, f));
      this.root.rmdir(path);
    };
    for (const d of this.ownDirs(u, "RuntimeDirectory", "/run"))
      if (this.root.look(d, false)) wipe(d);
  }
  private identity(u: Unit): Identity | "USER" | "ENV" {
    const who = this.get(u, "Service", "User") ?? "root";
    const acc = this.k.accounts.user(/^\d+$/.test(who) ? Number(who) : who);
    if (!acc) return "USER";
    const env = this.environment(u, acc);
    if (typeof env === "string") return "ENV";
    const cwd = (this.get(u, "Service", "WorkingDirectory") ?? "/")
      .replace(/^-/, "")
      .replace(/^~$/, acc.home);
    const group = this.get(u, "Service", "Group");
    const gid = group
      ? (this.k.accounts.group(/^\d+$/.test(group) ? Number(group) : group)?.gid ?? acc.gid)
      : acc.gid;
    // Todo comando do serviço acha as pastas dele no ambiente, o da parada também.
    for (const [key, base] of OWN_DIRS) {
      const dirs = this.ownDirs(u, key, base);
      const name = key.replace("Directory", "_DIRECTORY").toUpperCase();
      if (dirs.length > 0 && !env.has(name)) env.set(name, dirs.join(":"));
    }
    return { acc, gid, cwd, env };
  }
  /** Prepara um processo do serviço. Sem `p`, ele nem começou, e `code` diz o motivo. */
  private exec(
    u: Unit,
    id: Identity,
    line: string,
    extra: Record<string, string> = {},
  ): { p?: Proc; code: number; daemon?: string } {
    const { name } = u;
    const { acc, gid, cwd } = id;
    const env = new Map([...id.env, ...Object.entries(extra)]);
    const argv = splitExec(line.replace(/^[-@+!:]+/, ""), env);
    const init = this.k.procs.get(1) as Proc;
    const p = this.k.spawn(init, { argv, env });
    p.pgid = p.pid;
    p.tty = "?";
    p.service = name;
    p.uid = p.ruid = line.startsWith("+") ? 0 : acc.uid;
    p.gid = gid;
    p.groups = this.k.accounts.groupsOf(acc);
    const umask = this.get(u, "Service", "UMask");
    p.umask = umask ? Number.parseInt(umask, 8) : 0o022;
    p.rss = 3600;
    this.outputs(u, p, argv);
    const bad = (code: number, step: string, msg: string) => {
      const id = `(${(argv[0] ?? "").replace(/.*\//, "").slice(0, 8)})`;
      this.sys.log(id, msg, { pid: p.pid, unit: name, prio: 3 });
      this.sys.log(
        id,
        `${name}: Failed at step ${step} spawning ${argv[0]}: ${msg.replace(/^.*: /, "")}`,
        { pid: p.pid, unit: name, prio: 3 },
      );
      p.service = undefined;
      this.k.exit(p, code);
      this.k.reap(p.pid);
      return { code };
    };
    for (const g of this.all(u, "Service", "SupplementaryGroups").flatMap((x) => x.split(/\s+/))) {
      const group = this.k.accounts.group(/^\d+$/.test(g) ? Number(g) : g);
      if (!group)
        return bad(
          216,
          "GROUP",
          `${name}: Failed to determine supplementary groups: No such process`,
        );
      p.groups = [...p.groups, group.gid];
    }
    if (!this.root.isDir(cwd))
      return bad(
        200,
        "CHDIR",
        `${name}: Changing to the requested working directory failed: No such file or directory`,
      );
    p.cwd = this.root.real(cwd);
    const path = argv[0]?.includes("/")
      ? argv[0]
      : ["/usr/local/sbin", "/usr/local/bin", "/usr/sbin", "/usr/bin"]
          .map((d) => `${d}/${argv[0]}`)
          .find((x) => p.files.exists(x));
    if (!path || !p.files.exists(path))
      return bad(
        203,
        "EXEC",
        `${name}: Failed to locate executable ${argv[0]}: No such file or directory`,
      );
    if (!p.files.can(path, 1) || p.files.isDir(path))
      return bad(203, "EXEC", `${name}: Failed to execute ${argv[0]}: Permission denied`);
    const data = p.files.look(path)?.data ?? "";
    const prog = elfName(data);
    // Script sem `#!`: o shell até roda, o systemd não.
    if (prog === undefined && !data.startsWith("#!"))
      return bad(203, "EXEC", `${name}: Failed to execute ${argv[0]}: Exec format error`);
    if (prog !== undefined && !this.runs(prog, argv)) return { p, code: 0, daemon: prog };
    try {
      p.task = this.k.loader(p, path, argv);
    } catch (e) {
      if (!(e instanceof FsError)) throw e;
      return bad(
        203,
        "EXEC",
        `${name}: Failed to execute ${argv[0]}: ${e.errno === "ENOENT" ? "No such file or directory" : "Exec format error"}`,
      );
    }
    return { p, code: 0 };
  }
  /** `TimeoutStartSec=` ou `TimeoutStopSec=`, em ms. O `oneshot` não tem prazo de partida. */
  private patience(u: Unit | undefined, when: "Start" | "Stop"): number {
    const get = (key: string) => (u ? this.get(u, "Service", key) : undefined);
    const or = when === "Start" && get("Type") === "oneshot" ? 0 : 90;
    return deadline(get(`Timeout${when}Sec`) ?? get("TimeoutSec"), or);
  }
  /** Espera um comando do serviço. Se o prazo acaba, encerra e devolve `timeout`. */
  private wait(u: Unit, p: Proc, key: string, also?: (q: Proc) => boolean): End {
    p.service = undefined;
    if (!this.k.hold([p], this.patience(u, key.startsWith("ExecStop") ? "Stop" : "Start"), also)) {
      const step = {
        ExecStop: "Stopping",
        ExecStopPost: "State 'stop-post'",
        ExecStartPre: "start-pre operation",
        ExecStartPost: "start-post operation",
      }[key];
      this.log(`${u.name}: ${step ?? "start operation"} timed out. Terminating.`, u.name, 4);
      const tree = [...this.k.procs.values()].filter((q) => this.k.under(q, p.pid));
      for (const sig of [SIG.TERM, SIG.KILL]) {
        for (const q of tree) if (q.state !== "Z") this.k.signal(q, sig);
        if (this.k.hold(tree, this.patience(u, "Stop"))) break;
      }
      for (const q of tree) this.bury(q);
      return { code: p.code, sig: p.sig, result: "timeout" };
    }
    this.k.reap(p.pid);
    return p.sig || p.code ? failure(p.sig ? 0 : p.code, p.sig) : FINE;
  }
  /** Roda em ordem os comandos de `ExecStartPre=`, `ExecStop=`… e devolve a falha, se houver. */
  private control(
    u: Unit,
    id: Identity,
    key: string,
    main?: Proc,
    extra: Record<string, string> = {},
  ): End | undefined {
    const { name } = u;
    for (const line of this.all(u, "Service", key)) {
      const alive = main && main.state !== "Z" && this.k.procs.has(main.pid);
      const r = this.exec(u, id, line, { ...extra, ...(alive ? { MAINPID: `${main.pid}` } : {}) });
      if (r.p && r.daemon) this.k.exit(r.p, 0);
      // O serviço continua andando: o comando pode esperar por ele.
      const end =
        r.p && !r.daemon
          ? this.wait(u, r.p, key, (q) => q.service === name && q.state !== "Z")
          : r.code
            ? failure(r.code)
            : FINE;
      if (!end.result || (line.startsWith("-") && end.result !== "timeout")) continue;
      this.log(`${name}: Control process exited, ${how(end)}`, name, 5);
      return end;
    }
    return undefined;
  }
  /** `ExecStopPost=`: roda depois que o serviço para, tenha dado certo ou não. */
  private after(u: Unit, end: End): End {
    if (this.all(u, "Service", "ExecStopPost").length === 0) return end;
    const id = this.identity(u);
    if (typeof id === "string") return end;
    const bad = this.control(u, id, "ExecStopPost", undefined, {
      SERVICE_RESULT: end.result ?? "success",
      EXIT_CODE: end.sig ? "killed" : "exited",
      EXIT_STATUS: end.sig ? (SIGNALS[end.sig] ?? `${end.sig}`) : `${end.code}`,
    });
    return end.result ? end : (bad ?? end);
  }
  /** Saída que não conta como falha: 0 e o que estiver em `SuccessExitStatus=`. */
  private fine(u: Unit, code: number, sig = 0): boolean {
    const ok = this.all(u, "Service", "SuccessExitStatus").flatMap((x) => x.split(/\s+/));
    if (sig) return [1, 2, 13, 15].includes(sig) || ok.includes(`SIG${SIGNALS[sig]}`);
    return code === 0 || ok.includes(`${code}`) || ok.includes(EXIT_NAMES[code] ?? "-");
  }
  /** Quem era o principal e acabou enquanto o `ExecStartPost=` rodava. */
  private early = new Map<string, Proc>();
  private launch(u: Unit): string | undefined {
    const { name } = u;
    const type = this.get(u, "Service", "Type") ?? "simple";
    const desc = `${name} - ${this.describe(name)}`;
    const oneshot = type === "oneshot";
    const starts = this.all(u, "Service", "ExecStart");
    // `control`: foi um comando de antes ou de depois da partida que falhou, e não o programa.
    const refusal = (end: End) =>
      `Job for ${name} failed because ${JOB_WHY[end.result ?? "exit-code"]}.\nSee "systemctl status ${name}" and "journalctl -xeu ${name}" for details.`;
    const settle = (end: End, control = false): string | undefined => {
      this.failed(u, this.after(u, end), control);
      // Para o `simple`, a partida já tinha dado certo quando o programa caiu.
      if (!control && /^(simple|exec|idle)$/.test(type)) return undefined;
      return refusal(end);
    };
    if (starts.length === 0 || (!oneshot && starts.length > 1)) {
      this.log(
        `${name}: Service has ${starts.length === 0 ? "no ExecStart=, ExecStop=, or SuccessAction=" : "more than one ExecStart= setting, which is only allowed for Type=oneshot services"}. Refusing.`,
        name,
        3,
      );
      this.set(name, { active: "inactive", sub: "dead" });
      return `Failed to start ${name}: Unit ${name} has a bad unit file setting.\nSee system logs and 'systemctl status ${name}' for details.`;
    }
    for (const s of starts) {
      const cmd = s.replace(/^[-@+!:]+/, "");
      if (!/^["']?(\/|\$|%)/.test(cmd) && !/^[\w.-]+(\s|$)/.test(cmd)) {
        this.log(
          `${u.path}: Neither a valid executable name nor an absolute path: ${cmd.split(/\s/)[0]}`,
          name,
          3,
        );
        return `Failed to start ${name}: Unit ${name} has a bad unit file setting.\nSee system logs and 'systemctl status ${name}' for details.`;
      }
    }
    // Falhou vezes demais em pouco tempo: o systemd desiste.
    const old = this.sys.units.get(name);
    const recent = (old?.starts ?? []).filter((t) => this.k.now - t < 10_000);
    if (recent.length >= 5) {
      this.log(`${name}: Start request repeated too quickly.`, name, 4);
      // Quem já vinha de uma falha fica com o motivo dela.
      const result = old?.result ?? "start-limit-hit";
      this.log(`${name}: Failed with result '${result}'.`, name, 4);
      this.log(`Failed to start ${desc}.`, name, 3);
      this.sys.units.set(name, {
        active: "failed",
        sub: "failed",
        since: this.k.now,
        result,
        code: old?.code,
        restarts: old?.restarts,
        starts: recent,
      });
      return `Job for ${name} failed.\nSee "systemctl status ${name}" and "journalctl -xeu ${name}" for details.`;
    }
    this.sys.units.set(name, {
      active: "activating",
      sub: "start",
      since: this.k.now,
      restarts: old?.restarts,
      starts: [...recent, this.k.now],
    });
    const has = (key: string) => this.all(u, "Service", key).length > 0;
    if (oneshot || type !== "simple" || has("ExecStartPre") || has("ExecStartPost"))
      this.log(`Starting ${desc}...`, name);

    const id = this.identity(u);
    if (id === "USER") {
      const pid = this.k.nextPid++;
      this.sys.log(
        `(${this.exeName(starts[0] as string)})`,
        `${name}: Failed to determine user credentials: No such process`,
        { pid, unit: name, prio: 3 },
      );
      this.sys.log(
        `(${this.exeName(starts[0] as string)})`,
        `${name}: Failed at step USER spawning ${starts[0]?.split(/\s/)[0]}: No such process`,
        { pid, unit: name, prio: 3 },
      );
      return settle(failure(217));
    }
    if (id === "ENV") {
      this.log(`${name}: Failed to load environment files: No such file or directory`, name, 3);
      this.log(`${name}: Failed to run 'start' task: No such file or directory`, name, 3);
      this.sys.units.set(name, {
        active: "failed",
        sub: "failed",
        since: this.k.now,
        result: "resources",
        starts: recent,
      });
      this.log(`${name}: Failed with result 'resources'.`, name, 4);
      this.log(`Failed to start ${desc}.`, name, 3);
      return `Job for ${name} failed because of unavailable resources or another system error.\nSee "systemctl status ${name}" and "journalctl -xeu ${name}" for details.`;
    }
    const refused = this.prepare(u, id.acc.uid, id.gid);
    if (refused) {
      const { code, base, why } = refused;
      const step = statusText(code).replace(/^.*\//, "");
      const who = `(${this.exeName(starts[0] as string)})`;
      const pid = this.k.nextPid++;
      for (const x of [
        `${name}: Failed to set up special execution directory in ${base}: ${why}`,
        `${name}: Failed at step ${step} spawning ${starts[0]?.split(/\s/)[0]}: ${why}`,
      ])
        this.sys.log(who, x, { pid, unit: name, prio: 3 });
      this.log(`${name}: Main process exited, code=exited, status=${statusText(code)}`, name, 5);
      return settle(failure(code));
    }
    const pre = this.control(u, id, "ExecStartPre");
    if (pre) return settle(pre, true);
    if (oneshot) {
      for (const line of starts) {
        const r = this.exec(u, id, line);
        let end = r.code ? failure(r.code) : FINE;
        if (r.p && r.daemon) this.k.exit(r.p, 0);
        else if (r.p) end = this.wait(u, r.p, "ExecStart");
        const ok = end.result !== "timeout" && this.fine(u, end.code, end.sig);
        if (!ok && (!line.startsWith("-") || end.result === "timeout")) {
          this.log(`${name}: Main process exited, ${how(end)}`, name, 5);
          return settle(end);
        }
      }
      const post = this.control(u, id, "ExecStartPost");
      if (post) return settle(post, true);
      const stay = YES.test(this.get(u, "Service", "RemainAfterExit") ?? "");
      this.sys.units.set(
        name,
        stay
          ? { active: "active", sub: "exited", since: this.k.now, code: 0 }
          : { active: "inactive", sub: "dead", since: this.k.now, code: 0 },
      );
      if (!stay) {
        const end = this.after(u, this.control(u, id, "ExecStop") ?? FINE);
        if (end.result) {
          this.failed(u, end, true);
          return refusal(end);
        }
        this.clean(u);
        this.log(`${name}: Deactivated successfully.`, name);
      }
      this.log(`Finished ${desc}.`, name);
      return undefined;
    }
    const r = this.exec(u, id, starts[0] as string);
    if (!r.p) {
      this.log(`Started ${desc}.`, name);
      this.log(`${name}: Main process exited, code=exited, status=${statusText(r.code)}`, name, 5);
      return settle(failure(r.code));
    }
    const p = r.p;
    this.sys.units.set(name, {
      ...(this.sys.units.get(name) as UnitState),
      active: "active",
      sub: "running",
      since: this.k.now,
      pid: p.pid,
    });
    if (r.daemon) {
      const refused = this.daemonize(name, r.daemon, p);
      if (refused) {
        p.service = undefined;
        this.k.exit(p, 1);
        this.k.reap(p.pid);
        this.log(
          `${name}: ${type === "forking" ? "Control" : "Main"} process exited, code=exited, status=${statusText(1)}`,
          name,
          5,
        );
        return settle(failure(1));
      }
    } else {
      p.cpu = 0;
      p.state = "S";
      // Unidade da aula que roda um script: as portas declaradas são dele, e fecham com ele.
      for (const w of this.sys.plans.get(name) ?? [])
        this.sys.bind({ ...w, process: w.process ?? p.comm, pid: p.pid, reserved: name });
    }
    if (has("ExecStartPost")) {
      const now = this.sys.units.get(name) as UnitState;
      this.sys.units.set(name, { ...now, active: "activating", sub: "start-post" });
      this.early.delete(name);
      const post = this.control(u, id, "ExecStartPost", p);
      const gone = this.early.get(name);
      const st = this.sys.units.get(name) as UnitState;
      if (st.sub === "start-post" && !post && gone) {
        // O programa acabou antes do comando de depois da partida: só agora o serviço segue para o fim.
        this.sys.units.set(name, { ...st, active: "active", sub: "running" });
        this.onExit(gone, true);
        if (this.sys.units.get(name)?.result)
          return refusal(failure(gone.sig ? 0 : gone.code, gone.sig));
        this.log(`Started ${desc}.`, name);
        return undefined;
      }
      if (st.sub !== "start-post")
        return `Job for ${name} failed because the control process exited with error code.\nSee "systemctl status ${name}" and "journalctl -xeu ${name}" for details.`;
      if (post) {
        this.sys.units.set(name, { ...st, active: "deactivating", sub: "stop-sigterm" });
        this.halt(u, name);
        return settle(post, true);
      }
      this.sys.units.set(name, { ...st, active: "active", sub: "running" });
    }
    this.log(`Started ${desc}.`, name);
    return undefined;
  }
  private exeName = (line: string) =>
    (line.replace(/^[-@+!:]+/, "").split(/\s/)[0] ?? "").replace(/.*\//, "").slice(0, 8);
  /** Este programa é simulado (roda de verdade) ou fica só como processo? */
  runs: (prog: string, argv: string[]) => boolean = () => false;

  /** O que o serviço escreve vai para o registro (ou para o arquivo pedido). */
  private outputs(u: Unit, p: Proc, argv: string[]) {
    const ident =
      this.get(u, "Service", "SyslogIdentifier") ??
      (argv[0] ?? "")
        .replace(/.*\//, "")
        .replace(/^(sh|bash|dash)$/, (s) => (argv[1] && !argv[1].startsWith("-") ? s : s));
    const { sys } = this;
    this.k.put(p, 0, { r: true, w: false, dev: "null" });
    for (const [fd, key, prio] of [
      [1, "StandardOutput", 6],
      [2, "StandardError", 6],
    ] as const) {
      const to =
        this.get(u, "Service", key) ??
        (fd === 2 ? (this.get(u, "Service", "StandardOutput") ?? "journal") : "journal");
      const file = /^(append|file|truncate):(.+)$/.exec(to);
      if (file) {
        try {
          this.k.put(p, fd, {
            r: false,
            w: true,
            append: true,
            node: this.root.open(file[2] as string, {
              append: true,
              truncate: file[1] === "truncate",
            }),
          });
          continue;
        } catch {
          // Pasta não existe: cai no registro mesmo.
        }
      }
      if (to === "null") {
        this.k.put(p, fd, { r: false, w: true, dev: "null" });
        continue;
      }
      let half = "";
      const sink = {
        get buf() {
          return "";
        },
        set buf(s: string) {
          const lines = (half + s).split("\n");
          half = lines.pop() ?? "";
          for (const l of lines)
            if (l !== "") sys.log(ident, l, { pid: p.pid, unit: u.name, prio });
        },
      };
      this.k.put(p, fd, { r: false, w: true, sink });
    }
  }
  /** Processo que fica de pé sem executar nada: servidor web, SSH, banco… Devolve o motivo se recusar. */
  daemonize(unit: string, prog: string, p: Proc): string | undefined {
    const base = unit.replace(/\.service$/, "");
    const d: Daemon | undefined =
      DAEMONS[base] && (DAEMONS[base] as Daemon).exec.includes(prog) ? DAEMONS[base] : undefined;
    p.task = undefined;
    p.state = "S";
    for (const fd of [...p.fds.keys()]) this.k.close(p, fd);
    // Título sem espaço depois do nome é um processo que trocou o próprio título ("sshd: ...").
    if (d?.title) p.argv = /^[@/]/.test(d.title) ? d.title.split(" ") : [d.title];
    p.rss = d?.rss ?? 11_200;
    p.vsz = p.rss * 4;
    const { sys } = this;
    const wants = this.listens(prog);
    if (prog === "nginx") loadNginx(this.k);
    if (prog === "sshd") this.sys.sshd = sshdConfig(this.root);
    if (prog !== "sshd" && prog !== "nginx") {
      wants.push(...(d?.ports ?? []), ...(sys.plans.get(unit) ?? []));
      const m = /-m http\.server\s*(\d+)?/.exec(p.argv.join(" "));
      if (m) wants.push({ proto: "tcp", port: Number(m[1] ?? 8000), address: "0.0.0.0" });
    }
    for (const w of wants) {
      const taken = sys.ports.find(
        (x) =>
          x.port === w.port &&
          x.proto === w.proto &&
          (x.address === w.address || (!w.address.includes(":") && x.address === "0.0.0.0")),
      );
      if (!taken) continue;
      if (prog === "nginx")
        for (let i = 0; i < 2; i++)
          sys.log(
            "nginx",
            `nginx: [emerg] bind() to ${w.address}:${w.port} failed (98: Address already in use)`,
            { pid: p.pid, unit, prio: 3 },
          );
      else if (prog === "sshd")
        sys.log(
          "sshd",
          `error: Bind to port ${w.port} on ${w.address} failed: Address already in use.`,
          { pid: p.pid, unit, prio: 3 },
        );
      else
        sys.log(prog, `bind: address already in use (${w.address}:${w.port})`, {
          pid: p.pid,
          unit,
          prio: 3,
        });
      return "porta ocupada";
    }
    const name =
      prog === "nginx"
        ? "nginx"
        : prog === "sshd"
          ? "sshd"
          : ((p.argv[0] ?? prog).replace(/.*\//, "").split(/[ :]/)[0] ?? prog);
    for (const w of wants)
      sys.ports.push({
        process: (w as { process?: string }).process ?? name,
        pid: p.pid,
        ...w,
        address: w.address,
      });
    if (prog === "sshd")
      for (const w of wants)
        sys.log("sshd", `Server listening on ${w.address.replace(/[[\]]/g, "")} port ${w.port}.`, {
          pid: p.pid,
          unit,
        });
    else for (const s of d?.says ?? []) sys.log(base, s, { pid: p.pid, unit });
    for (const w of d?.workers ?? [])
      for (let i = 0; i < w.count; i++) {
        const kid = this.k.spawn(p, { argv: [w.title], env: new Map() });
        kid.pgid = p.pid;
        kid.uid = kid.ruid = this.k.accounts.user(w.user)?.uid ?? 33;
        kid.gid = this.k.accounts.group(w.user)?.gid ?? 33;
        kid.rss = 5200;
        kid.vsz = 57_000;
      }
    if (prog === "nginx") this.root.write("/run/nginx.pid", `${p.pid}\n`);
    return undefined;
  }

  /** Endereços que a configuração manda abrir. */
  private listens(prog: string): { proto: "tcp" | "udp"; port: number; address: string }[] {
    if (prog === "nginx") return httpPorts(this.root);
    if (prog !== "sshd") return [];
    const conf = sshdConfig(this.root);
    const ports = conf.get("port") ?? ["22"];
    const addrs = conf.get("listenaddress") ?? ["0.0.0.0", "::"];
    return addrs.flatMap((a) =>
      ports.map((n) => ({
        proto: "tcp" as const,
        port: Number(/^[\d.]+:(\d+)$/.exec(a)?.[1] ?? n),
        address: a.includes(".") ? a.replace(/:\d+$/, "") : `[${a}]`,
      })),
    );
  }
  /** `reload`: o processo continua o mesmo e abre as portas da configuração nova. */
  refresh(name: string) {
    const prog = name === "nginx.service" ? "nginx" : "sshd";
    const pid = this.state(name).pid;
    if (pid === undefined) return;
    this.dropPorts(pid);
    for (const w of this.listens(prog)) this.sys.ports.push({ ...w, process: prog, pid });
    if (prog === "nginx") loadNginx(this.k);
    else this.sys.sshd = sshdConfig(this.root);
  }

  // ---------- Parada e falha ----------
  stop(raw: string): string | undefined {
    const name = this.full(raw);
    const u = this.unit(name);
    const st = this.sys.units.get(name);
    if (!u && !st) return `Failed to stop ${name}: Unit ${name} not loaded.`;
    if (!st || (st.active !== "active" && st.active !== "activating")) return undefined;
    const desc = `${name} - ${this.describe(name)}`;
    if (st.sub === "auto-restart") {
      // Já está parado, à espera da nova tentativa: o systemd só desiste dela.
      this.sys.units.set(name, { active: "inactive", sub: "dead", since: this.k.now, code: 0 });
      this.log(`Stopped ${desc}.`, name);
      return undefined;
    }
    const service = name.endsWith(".service");
    const main = st.pid === undefined ? undefined : this.k.procs.get(st.pid);
    let end = FINE;
    if (service) {
      this.log(`Stopping ${desc}...`, name);
      // Daqui em diante, o fim do processo é o pedido: não é queda, nem chama o `Restart=`.
      this.sys.units.set(name, {
        ...st,
        active: "deactivating",
        sub: "stop",
        restartAt: undefined,
      });
      const id = u && this.identity(u);
      const bad =
        u && id && typeof id !== "string" ? this.control(u, id, "ExecStop", main) : undefined;
      const last = this.halt(u, name, main);
      end = bad ?? last;
      if (u) {
        end = this.after(u, end);
        this.clean(u);
      }
    }
    if (end.result) {
      this.log(`${name}: Failed with result '${end.result}'.`, name, 4);
      this.sys.units.set(name, {
        active: "failed",
        sub: "failed",
        since: this.k.now,
        code: end.code,
        sig: end.sig || undefined,
        result: end.result,
        pid: st.pid,
      });
    } else {
      this.sys.units.set(name, { active: "inactive", sub: "dead", since: this.k.now, code: 0 });
      if (service) this.log(`${name}: Deactivated successfully.`, name);
    }
    this.log(
      name.endsWith(".target")
        ? `Stopped target ${desc}.`
        : name.endsWith(".socket")
          ? `Closed ${desc}.`
          : `Stopped ${desc}.`,
      name,
    );
    if (name === "nginx.service" && this.root.exists("/run/nginx.pid"))
      this.root.unlink("/run/nginx.pid");
    return undefined;
  }
  /**
   * Manda o `KillSignal=` a todos, espera o prazo de `TimeoutStopSec=` e só então mata.
   * É o tempo que o `trap` de um script tem para arrumar a casa.
   */
  private halt(u: Unit | undefined, name: string, main?: Proc): End {
    const get = (key: string) => (u ? this.get(u, "Service", key) : undefined);
    const mode = get("KillMode") ?? "control-group";
    const pid = main?.pid ?? this.sys.units.get(name)?.pid;
    const sig = signalNumber(get("KillSignal") ?? "TERM") ?? SIG.TERM;
    // O `nginx` e outros programas prontos tratam o sinal de parada escolhido para eles e saem com 0.
    const polite = main?.task === undefined && sig !== SIG.KILL;
    // `process` só mira o principal: o filho em segundo plano e a sessão aberta pelo `sshd` continuam.
    const all = this.procs(name).filter(
      (p) => mode !== "process" || pid === undefined || p.pid === pid,
    );
    const first = mode === "mixed" ? all.filter((p) => p.pid === pid) : all;
    if (mode !== "none") {
      for (const p of first) this.k.signal(p, sig);
      // Quem pediu a parada de dentro do próprio serviço não pode esperar por si mesmo.
      const ok = this.k.hold(
        first.filter((p) => !p.running),
        this.patience(u, "Stop"),
      );
      if (!ok) this.log(`${name}: State 'stop-sigterm' timed out. Killing.`, name, 4);
      for (const p of all) {
        if (p.state === "Z" || !this.k.procs.has(p.pid)) continue;
        if (!ok)
          this.log(`${name}: Killing process ${p.pid} (${p.comm}) with signal SIGKILL.`, name, 5);
        this.k.signal(p, SIG.KILL);
      }
      if (!ok) {
        const end = { code: main?.code ?? 0, sig: main?.sig ?? 0 };
        if (main?.sig === SIG.KILL) this.log(`${name}: Main process exited, ${how(end)}`, name, 5);
        for (const p of all) this.bury(p);
        return { ...end, code: end.sig ? 0 : end.code, result: "timeout" };
      }
    }
    for (const p of all) this.bury(p);
    if (main?.state !== "Z" || !u || (polite && main.sig === sig)) return FINE;
    if (this.fine(u, main.sig ? 0 : main.code, main.sig))
      return { code: main.sig ? 0 : main.code, sig: main.sig };
    this.log(`${name}: Main process exited, ${how(main)}`, name, 5);
    return failure(main.sig ? 0 : main.code, main.sig);
  }
  private bury(p: Proc) {
    this.dropPorts(p.pid);
    if (p.state === "Z") this.k.procs.delete(p.pid);
  }
  private dropPorts(pid: number) {
    this.sys.ports = this.sys.ports.filter((x) => x.pid !== pid);
  }
  private failed(u: Unit, end: End, control = false) {
    const { name } = u;
    const old = this.sys.units.get(name);
    const { code, sig, result } = end;
    const policy = this.get(u, "Service", "Restart") ?? "no";
    const prevent = (this.get(u, "Service", "RestartPreventExitStatus") ?? "")
      .split(/\s+/)
      .includes(String(code));
    const again =
      !prevent &&
      (policy === "always" ||
        (policy === "on-success" && !result) ||
        (policy === "on-failure" && result !== undefined) ||
        (policy === "on-abnormal" && (result === "signal" || result === "timeout")) ||
        (policy === "on-abort" && result === "signal"));
    if (result) this.log(`${name}: Failed with result '${result}'.`, name, 4);
    else this.log(`${name}: Deactivated successfully.`, name);
    this.clean(u);
    if (again) {
      const wait = seconds(this.get(u, "Service", "RestartSec"), 0.1);
      this.sys.units.set(name, {
        active: "activating",
        sub: "auto-restart",
        since: this.k.now,
        code,
        sig,
        result,
        restarts: old?.restarts,
        starts: old?.starts,
        restartAt: this.k.now + wait * 1000,
      });
    } else {
      this.sys.units.set(name, {
        active: result ? "failed" : "inactive",
        sub: result ? "failed" : "dead",
        since: this.k.now,
        code,
        sig,
        result,
        restarts: old?.restarts,
        starts: old?.starts,
        pid: old?.pid,
      });
      if (control || ((this.get(u, "Service", "Type") ?? "simple") !== "simple" && result))
        this.log(`Failed to start ${name} - ${this.describe(name)}.`, name, 3);
    }
  }
  /**
   * O processo principal terminou sozinho (ou alguém o matou).
   * `late`: ele já tinha terminado, e o serviço esperava o `ExecStartPost=`.
   */
  private onExit(p: Proc, late = false) {
    const name = p.service as string;
    const st = this.sys.units.get(name);
    if (!st || st.pid !== p.pid || st.active === "deactivating") return this.dropPorts(p.pid);
    const u = this.unit(name);
    const kids = this.procs(name).filter((q) => q !== p);
    const heir = kids[0];
    if (
      u &&
      heir &&
      !st.forked &&
      p.code === 0 &&
      !p.sig &&
      this.get(u, "Service", "Type") === "forking"
    ) {
      // `Type=forking`: quem o systemd chamou sai, e o serviço é o filho que ficou.
      for (const x of this.sys.ports) if (x.pid === p.pid) x.pid = heir.pid;
      this.sys.units.set(name, { ...st, pid: heir.pid, forked: true });
      return;
    }
    this.dropPorts(p.pid);
    const sweep = () => {
      if (u && /^(process|none)$/.test(this.get(u, "Service", "KillMode") ?? "")) return;
      for (const kid of this.procs(name)) {
        kid.service = undefined;
        this.k.exit(kid, 0, SIG.TERM);
        this.k.procs.delete(kid.pid);
      }
    };
    if (!u) {
      sweep();
      this.sys.units.set(name, { active: "inactive", sub: "dead", since: this.k.now });
      return;
    }
    // SIGTERM, SIGHUP, SIGINT e SIGPIPE contam como saída limpa.
    const { code, sig } = p;
    let end: End = this.fine(u, sig ? 0 : code, sig)
      ? { code: sig ? 0 : code, sig }
      : failure(sig ? 0 : code, sig);
    if (end.result && !late) this.log(`${name}: Main process exited, ${how(end)}`, name, 5);
    if (st.sub === "start-post") {
      this.early.set(name, p);
      return;
    }
    if (!end.result && YES.test(this.get(u, "Service", "RemainAfterExit") ?? "")) {
      this.sys.units.set(name, { ...st, sub: "exited", pid: undefined, code: end.code });
      return;
    }
    if (!end.result && st.active === "active" && this.all(u, "Service", "ExecStop").length > 0) {
      // Só quem saiu bem passa pelo `ExecStop=`. Quem caiu vai direto ao `ExecStopPost=`.
      const id = this.identity(u);
      this.sys.units.set(name, { ...st, active: "deactivating", sub: "stop" });
      if (typeof id !== "string") end = this.control(u, id, "ExecStop") ?? end;
    }
    sweep();
    end = this.after(u, end);
    this.failed(u, end, late && end.result !== undefined);
  }

  // ---------- Relógio ----------
  /** Quando o próximo reinício de serviço vence. */
  nextRestart(): number {
    let t = Number.POSITIVE_INFINITY;
    for (const st of this.sys.units.values()) t = Math.min(t, st.restartAt ?? t);
    return t;
  }
  /** Dispara, na ordem e na hora de cada um, o que venceu entre os dois instantes. */
  tick(from: number, to: number) {
    let at = from;
    for (let i = 0; i < 300; i++) {
      let next: { name: string; when: number; timer: boolean } | undefined;
      for (const [name, st] of this.sys.units) {
        const timer = name.endsWith(".timer") && st.active === "active" && !this.busy(name);
        const when =
          st.restartAt ?? (timer ? this.nextRun(name, this.fired(name, from)) : undefined);
        if (when !== undefined && when <= to && when < (next?.when ?? Number.POSITIVE_INFINITY))
          next = { name, when: Math.max(when, at), timer };
      }
      if (!next) break;
      const { name, when, timer } = next;
      this.k.fs.now = when;
      if (timer) {
        const u = this.unit(name);
        this.sys.lastRun.set(name, when);
        if (u) this.start(this.target(u));
      } else {
        const st = this.sys.units.get(name) as UnitState;
        const restarts = (st.restarts ?? 0) + 1;
        this.sys.units.set(name, {
          ...st,
          active: "inactive",
          sub: "dead",
          restartAt: undefined,
          restarts,
        });
        this.log(`${name}: Scheduled restart job, restart counter is at ${restarts}.`, name);
        this.start(name);
      }
      // O que rodou pode ter gastado tempo, e quem venceu nesse meio já foi atendido.
      at = Math.max(when, this.k.now);
    }
    this.k.fs.now = Math.max(this.k.now, to);
  }
  /** O que o timer dispara. */
  private target(u: Unit): string {
    return this.get(u, "Timer", "Unit") ?? u.name.replace(/\.timer$/, ".service");
  }
  /** Enquanto o que ele disparou não termina, o timer não dispara de novo. */
  private busy(timer: string): boolean {
    const u = this.unit(timer);
    return !!u && !/^(inactive|failed)$/.test(this.state(this.target(u)).active);
  }
  /** De quando contar o próximo disparo. É de cada timer: dois podem vencer no mesmo instante. */
  private fired(timer: string, from: number): number {
    const { lastRun } = this.sys;
    return Math.max(from, lastRun.get(timer) ?? 0, lastRun.get(`armed:${timer}`) ?? 0);
  }
  /** Próximo disparo de um timer. */
  nextRun(name: string, after: number): number | undefined {
    const u = this.unit(name);
    if (!u) return undefined;
    const list: number[] = [];
    for (const c of this.all(u, "Timer", "OnCalendar")) {
      const t = nextCalendar(c, after);
      if (t !== undefined) list.push(t);
    }
    const armed = this.sys.lastRun.get(`armed:${name}`) ?? this.sys.boot;
    const last = this.sys.lastRun.get(name);
    for (const [key, base] of [
      ["OnBootSec", this.sys.boot],
      ["OnStartupSec", this.sys.boot],
      ["OnActiveSec", armed],
    ] as const) {
      const v = this.get(u, "Timer", key);
      if (v !== undefined && last === undefined)
        list.push(Math.max(after + 1, base + seconds(v, 0) * 1000));
    }
    const every =
      this.get(u, "Timer", "OnUnitActiveSec") ?? this.get(u, "Timer", "OnUnitInactiveSec");
    if (every !== undefined && last !== undefined)
      list.push(Math.max(after + 1, last + seconds(every, 0) * 1000));
    return list.length > 0 ? Math.min(...list) : undefined;
  }
}

/** Próximo instante de uma expressão `OnCalendar`. undefined se não entender. */
export function nextCalendar(spec: string, after: number): number | undefined {
  const short: Record<string, string> = {
    minutely: "*-*-* *:*:00",
    hourly: "*-*-* *:00:00",
    daily: "*-*-* 00:00:00",
    weekly: "Mon *-*-* 00:00:00",
    monthly: "*-*-01 00:00:00",
    yearly: "*-01-01 00:00:00",
    annually: "*-01-01 00:00:00",
    quarterly: "*-01,04,07,10-01 00:00:00",
  };
  let s = (short[spec.trim()] ?? spec).trim().replace(/\s+UTC$/, "");
  const names = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  let days: Set<number> | undefined;
  const dow = /^([A-Za-z]{3,9}(?:(?:,|\.\.|-)[A-Za-z]{3,9})*)(?:\s+|$)/.exec(s);
  if (dow) {
    days = new Set();
    for (const part of (dow[1] as string).split(",")) {
      const [a, b] = part.split(/\.\.|-/).map((x) => names.indexOf(x.slice(0, 3).toLowerCase()));
      if (a === undefined || a < 0 || b === -1) return undefined;
      for (let d = a; ; d = (d + 1) % 7) {
        days.add(d);
        if (d === (b ?? a)) break;
      }
    }
    s = s.slice(dow[0].length);
  }
  let [date, time] = s.split(/\s+/);
  if (date?.includes(":")) [date, time] = ["*-*-*", date];
  date = date || "*-*-*";
  time = time ?? "00:00:00";
  const dp = date.split("-");
  if (dp.length === 2) dp.unshift("*");
  const tp = time.split(":");
  if (tp.length === 2) tp.push("00");
  if (dp.length !== 3 || tp.length !== 3) return undefined;
  const set = (p: string, lo: number, hi: number): number[] | undefined => {
    const out = new Set<number>();
    for (const x of p.split(",")) {
      const m = /^(\*|\d+)(?:\.\.(\d+))?(?:\/(\d+))?$/.exec(x);
      if (!m) return undefined;
      const from = m[1] === "*" ? lo : Number(m[1]);
      const to = m[2] ? Number(m[2]) : m[1] === "*" || m[3] ? hi : from;
      if (from < lo || to > hi) return undefined;
      for (let v = from; v <= to; v += Number(m[3] ?? 1)) out.add(v);
    }
    return [...out].sort((a, b) => a - b);
  };
  const [Y, M, D] = [
    set(dp[0] as string, 1970, 2199),
    set(dp[1] as string, 1, 12),
    set(dp[2] as string, 1, 31),
  ];
  const [h, mi, se] = [
    set(tp[0] as string, 0, 23),
    set(tp[1] as string, 0, 59),
    set((tp[2] as string).replace(/\.\d+$/, ""), 0, 59),
  ];
  if (!Y || !M || !D || !h || !mi || !se) return undefined;
  const start = new Date(after);
  for (let i = 0; i < 3700; i++) {
    const day = new Date(
      Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + i),
    );
    if (
      !Y.includes(day.getUTCFullYear()) ||
      !M.includes(day.getUTCMonth() + 1) ||
      !D.includes(day.getUTCDate()) ||
      (days && !days.has(day.getUTCDay()))
    )
      continue;
    for (const a of h)
      for (const b of mi)
        for (const x of se) {
          const t = day.getTime() + ((a * 60 + b) * 60 + x) * 1000;
          if (t > after) return t;
        }
  }
  return undefined;
}

/** Configuração efetiva do sshd: a primeira ocorrência vence, como no OpenSSH. */
export function sshdConfig(
  files: Files,
  path = "/etc/ssh/sshd_config",
  errors?: string[],
): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const many = new Set([
    "port",
    "listenaddress",
    "acceptenv",
    "hostkey",
    "allowusers",
    "denyusers",
    "allowgroups",
    "denygroups",
  ]);
  const known =
    "port addressfamily listenaddress hostkey rekeylimit ciphers kexalgorithms macs hostkeyalgorithms syslogfacility loglevel logingracetime permitrootlogin strictmodes maxauthtries maxsessions maxstartups pubkeyauthentication authorizedkeysfile authorizedkeyscommand authorizedkeyscommanduser authorizedprincipalsfile hostbasedauthentication ignoreuserknownhosts ignorerhosts passwordauthentication permitemptypasswords kbdinteractiveauthentication challengeresponseauthentication kerberosauthentication gssapiauthentication gssapicleanupcredentials usepam allowagentforwarding allowtcpforwarding allowstreamlocalforwarding gatewayports x11forwarding x11displayoffset x11uselocalhost permittty permituserenvironment permituserrc printmotd printlastlog tcpkeepalive compression clientaliveinterval clientalivecountmax usedns pidfile permittunnel permitopen chrootdirectory versionaddendum banner acceptenv subsystem allowusers denyusers allowgroups denygroups match forcecommand authenticationmethods trustedusercakeys debianbanner disableforwarding exposeauthinfo casignaturealgorithms pubkeyacceptedalgorithms requiredrsasize persourcemaxstartups".split(
      " ",
    );
  let match = false;
  const read = (file: string, depth: number) => {
    const node = files.look(file);
    if (node?.kind !== "f") return;
    for (const [i, raw] of files.read(file).split("\n").entries()) {
      const l = raw.replace(/(^|\s)#.*$/, "").trim();
      if (l === "") continue;
      const m = /^(\S+?)(?:\s*=\s*|\s+)(.*)$/.exec(l);
      const key = (m?.[1] ?? l).toLowerCase();
      const value = (m?.[2] ?? "").trim();
      if (key === "include") {
        const dir = dirname(value.startsWith("/") ? value : join("/etc/ssh", value));
        const ext = value.slice(value.lastIndexOf("*") + 1);
        if (value.includes("*")) {
          if (files.isDir(dir) && depth < 8)
            for (const f of files.readdir(dir))
              if (f.endsWith(ext) && !f.startsWith(".")) read(`${dir}/${f}`, depth + 1);
        } else read(value, depth + 1);
        continue;
      }
      if (!known.includes(key)) {
        errors?.push(`${file}: line ${i + 1}: Bad configuration option: ${m?.[1] ?? l}`);
        continue;
      }
      if (value === "") {
        errors?.push(`${file} line ${i + 1}: Missing argument.`);
        continue;
      }
      if (key === "port" && !(Number(value) > 0 && Number(value) < 65536))
        errors?.push(`${file} line ${i + 1}: Badly formatted port number.`);
      if (
        /^(passwordauthentication|pubkeyauthentication|x11forwarding|usepam|permitemptypasswords|allowtcpforwarding|printmotd|kbdinteractiveauthentication|strictmodes|tcpkeepalive|allowagentforwarding)$/.test(
          key,
        ) &&
        !/^(yes|no|all|local|remote)$/i.test(value)
      )
        errors?.push(`${file} line ${i + 1}: unsupported option "${value}".`);
      if (
        key === "permitrootlogin" &&
        !/^(yes|no|prohibit-password|without-password|forced-commands-only)$/i.test(value)
      )
        errors?.push(`${file} line ${i + 1}: unsupported option "${value}".`);
      if (key === "match") {
        match = true;
        continue;
      }
      if (match) continue;
      if (many.has(key))
        out.set(key, [
          ...(out.get(key) ?? []),
          ...(/users|groups|acceptenv/.test(key) ? value.split(/\s+/) : [value]),
        ]);
      else if (!out.has(key)) out.set(key, [value]);
    }
  };
  read(path, 0);
  return out;
}
