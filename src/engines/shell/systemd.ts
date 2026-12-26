// systemd: lê as unidades dos arquivos, sobe e derruba processos, reinicia e agenda.

import { dirname, Files, FsError, join } from "./fs";
import { elfName } from "./image";
import { type Kernel, type Proc, SIG } from "./kernel";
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
  1: "FAILURE",
  2: "INVALIDARGUMENT",
  3: "NOTIMPLEMENTED",
  4: "NOPERMISSION",
  5: "NOTINSTALLED",
  6: "NOTCONFIGURED",
  7: "NOTRUNNING",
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
const SIG_NAMES: Record<number, string> = {
  1: "HUP",
  2: "INT",
  6: "ABRT",
  9: "KILL",
  11: "SEGV",
  15: "TERM",
};

/** Pastas que o systemd prepara para o serviço: diretiva, onde ficam, variável e código de saída. */
const OWN_DIRS = [
  ["RuntimeDirectory", "/run", 233],
  ["StateDirectory", "/var/lib", 238],
  ["CacheDirectory", "/var/cache", 239],
  ["LogsDirectory", "/var/log", 240],
  ["ConfigurationDirectory", "/etc", 241],
] as const;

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
    if (this.isActive(name)) return undefined;
    const missing: string[] = [];
    for (const dep of this.all(u, "Unit", "Requires").flatMap((x) => x.split(/\s+/))) {
      if (!this.unit(dep) && !/\.(mount|slice|device)$/.test(dep))
        return `Failed to start ${name}: Unit ${dep} not found.`;
      if (this.unit(dep) && this.start(dep, seen)) missing.push(dep);
    }
    if (missing.length > 0)
      return `A dependency job for ${name} failed. See 'journalctl -xe' for details.`;
    for (const dep of this.all(u, "Unit", "Wants").flatMap((x) => x.split(/\s+/)))
      if (this.unit(dep)) this.start(dep, seen);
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
    if (this.root.isDir(dir)) for (const f of this.root.readdir(dir)) this.start(f, seen);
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
  private prepare(u: Unit, uid: number, gid: number, env: Map<string, string>) {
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
      const name = key.replace("Directory", "_DIRECTORY").toUpperCase();
      if (!env.has(name)) env.set(name, dirs.join(":"));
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
  private launch(u: Unit): string | undefined {
    const { name } = u;
    const type = this.get(u, "Service", "Type") ?? "simple";
    const desc = `${name} - ${this.describe(name)}`;
    const oneshot = type === "oneshot";
    const starts = this.all(u, "Service", "ExecStart");
    const settle = (
      code: number,
      step: string,
      extra: string[],
      how = "control process",
    ): string | undefined => {
      for (const x of extra) this.log(x, name, 3);
      this.failed(u, code, 0, step);
      if (type === "simple" || type === "exec" || type === "idle") return undefined;
      return how === "control process"
        ? `Job for ${name} failed because the control process exited with error code.\nSee "systemctl status ${name}" and "journalctl -xeu ${name}" for details.`
        : `Job for ${name} failed.\nSee "systemctl status ${name}" and "journalctl -xeu ${name}" for details.`;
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
      this.log(`${name}: Failed with result '${old?.result ?? "exit-code"}'.`, name, 4);
      this.log(`Failed to start ${desc}.`, name, 3);
      this.sys.units.set(name, {
        active: "failed",
        sub: "failed",
        since: this.k.now,
        result: "start-limit-hit",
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
    if (oneshot || type !== "simple" || this.all(u, "Service", "ExecStartPre").length > 0)
      this.log(`Starting ${desc}...`, name);

    const who = this.get(u, "Service", "User") ?? "root";
    const acc = this.k.accounts.user(/^\d+$/.test(who) ? Number(who) : who);
    if (!acc) {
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
      return settle(217, "USER", []);
    }
    const env = this.environment(u, acc);
    if (typeof env === "string") {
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
    const cwd = (this.get(u, "Service", "WorkingDirectory") ?? "/")
      .replace(/^-/, "")
      .replace(/^~$/, acc.home);
    const group = this.get(u, "Service", "Group");
    const gid = group
      ? (this.k.accounts.group(/^\d+$/.test(group) ? Number(group) : group)?.gid ?? acc.gid)
      : acc.gid;
    const refused = this.prepare(u, acc.uid, gid, env);
    if (refused) {
      const { code, base, why } = refused;
      const step = statusText(code).replace(/^.*\//, "");
      const id = `(${this.exeName(starts[0] as string)})`;
      const pid = this.k.nextPid++;
      for (const x of [
        `${name}: Failed to set up special execution directory in ${base}: ${why}`,
        `${name}: Failed at step ${step} spawning ${starts[0]?.split(/\s/)[0]}: ${why}`,
      ])
        this.sys.log(id, x, { pid, unit: name, prio: 3 });
      this.log(`${name}: Main process exited, code=exited, status=${statusText(code)}`, name, 5);
      return settle(code, step, []);
    }
    const make = (line: string): { p?: Proc; code: number; step: string; daemon?: string } => {
      const argv = splitExec(line.replace(/^[-@+!:]+/, ""), env);
      const init = this.k.procs.get(1) as Proc;
      const p = this.k.spawn(init, { argv, env: new Map(env) });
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
        return { code, step };
      };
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
      if (prog !== undefined && !this.runs(prog, argv))
        return { p, code: 0, step: "", daemon: prog };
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
      return { p, code: 0, step: "" };
    };

    for (const line of this.all(u, "Service", "ExecStartPre")) {
      const r = make(line);
      const code = r.p && !r.daemon ? this.finish(r.p) : r.code;
      if (r.p && r.daemon) this.k.exit(r.p, 0);
      if (code !== 0 && !line.startsWith("-")) {
        this.log(
          `${name}: Control process exited, code=exited, status=${statusText(code)}`,
          name,
          5,
        );
        return settle(code, "", []);
      }
    }
    if (oneshot) {
      for (const line of starts) {
        const r = make(line);
        let code = r.code;
        if (r.p && r.daemon) this.k.exit(r.p, 0);
        else if (r.p) code = this.finish(r.p);
        if (code !== 0 && !line.startsWith("-")) {
          this.log(
            `${name}: Main process exited, code=exited, status=${statusText(code)}`,
            name,
            5,
          );
          return settle(code, r.step, []);
        }
      }
      const stay = /^(yes|true|on|1)$/i.test(this.get(u, "Service", "RemainAfterExit") ?? "");
      this.sys.units.set(
        name,
        stay
          ? { active: "active", sub: "exited", since: this.k.now, code: 0 }
          : { active: "inactive", sub: "dead", since: this.k.now, code: 0 },
      );
      if (!stay) {
        this.clean(u);
        this.log(`${name}: Deactivated successfully.`, name);
      }
      this.log(`Finished ${desc}.`, name);
      return undefined;
    }
    const r = make(starts[0] as string);
    if (!r.p) {
      this.log(`Started ${desc}.`, name);
      this.log(`${name}: Main process exited, code=exited, status=${statusText(r.code)}`, name, 5);
      return settle(r.code, r.step, []);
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
        return settle(1, "", []);
      }
    } else {
      p.cpu = 0;
      p.state = "S";
    }
    this.log(`Started ${desc}.`, name);
    return undefined;
  }
  private exeName = (line: string) =>
    (line.replace(/^[-@+!:]+/, "").split(/\s/)[0] ?? "").replace(/.*\//, "").slice(0, 8);
  private finish(p: Proc): number {
    p.service = undefined;
    const code = this.k.finish(p);
    return code;
  }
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
    if (name.endsWith(".service")) {
      this.log(`Stopping ${desc}...`, name);
      if (u)
        for (const line of this.all(u, "Service", "ExecStop")) {
          const p = this.k.spawn(this.k.procs.get(1), {
            argv: splitExec(
              line.replace(/^[-@+!:]+/, ""),
              new Map([["MAINPID", String(st.pid ?? "")]]),
            ),
          });
          this.outputs(u, p, p.argv);
          try {
            if (!this.runs((p.argv[0] ?? "").replace(/.*\//, ""), p.argv))
              throw new FsError("ENOENT");
            p.task = this.k.loader(p, p.argv[0] ?? "", p.argv);
            this.k.finish(p);
          } catch (e) {
            if (!(e instanceof FsError)) throw e;
            this.k.exit(p, 0);
          }
        }
    }
    this.sys.units.set(name, { active: "inactive", sub: "dead", since: this.k.now, code: 0 });
    this.killAll(name, SIG.TERM);
    if (u) this.clean(u);
    if (name.endsWith(".service")) this.log(`${name}: Deactivated successfully.`, name);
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
  killAll(name: string, sig: number) {
    const u = this.unit(name);
    const only =
      u && this.get(u, "Service", "KillMode") === "process"
        ? this.sys.units.get(name)?.pid
        : undefined;
    for (const p of this.procs(name)) {
      if (only !== undefined && p.pid !== only && p.tty !== "?") continue;
      p.service = undefined;
      this.k.signal(p, sig);
      if (p.state !== "Z") this.k.signal(p, SIG.KILL);
      this.dropPorts(p.pid);
      this.k.procs.delete(p.pid);
    }
  }
  private dropPorts(pid: number) {
    this.sys.ports = this.sys.ports.filter((x) => x.pid !== pid);
  }
  private failed(u: Unit, code: number, sig: number, _step = "") {
    const { name } = u;
    const old = this.sys.units.get(name);
    const result = sig ? "signal" : "exit-code";
    const policy = this.get(u, "Service", "Restart") ?? "no";
    const prevent = (this.get(u, "Service", "RestartPreventExitStatus") ?? "")
      .split(/\s+/)
      .includes(String(code));
    const again =
      !prevent &&
      (policy === "always" ||
        (policy === "on-failure" && (code !== 0 || sig !== 0)) ||
        (policy === "on-abnormal" && sig !== 0) ||
        (policy === "on-abort" && [6, 11].includes(sig)));
    if (code !== 0 || sig) this.log(`${name}: Failed with result '${result}'.`, name, 4);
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
        active: code === 0 && !sig ? "inactive" : "failed",
        sub: code === 0 && !sig ? "dead" : "failed",
        since: this.k.now,
        code,
        sig,
        result: code === 0 && !sig ? undefined : result,
        restarts: old?.restarts,
        starts: old?.starts,
        pid: old?.pid,
      });
      if ((this.get(u, "Service", "Type") ?? "simple") !== "simple" && (code !== 0 || sig))
        this.log(`Failed to start ${name} - ${this.describe(name)}.`, name, 3);
    }
  }
  /** O processo principal terminou sozinho (ou alguém o matou). */
  private onExit(p: Proc) {
    const name = p.service as string;
    this.dropPorts(p.pid);
    const st = this.sys.units.get(name);
    if (!st || st.pid !== p.pid) return;
    const u = this.unit(name);
    for (const kid of this.procs(name)) {
      kid.service = undefined;
      this.k.exit(kid, 0, SIG.TERM);
      this.k.procs.delete(kid.pid);
    }
    if (!u) {
      this.sys.units.set(name, { active: "inactive", sub: "dead", since: this.k.now });
      return;
    }
    // SIGTERM, SIGHUP, SIGINT e SIGPIPE contam como saída limpa.
    const clean = [1, 2, 13, 15].includes(p.sig) || (p.sig === 0 && p.code === 0);
    if (p.sig && !clean)
      this.log(
        `${name}: Main process exited, code=killed, status=${p.sig}/${SIG_NAMES[p.sig] ?? p.sig}`,
        name,
        5,
      );
    else if (!clean)
      this.log(`${name}: Main process exited, code=exited, status=${statusText(p.code)}`, name, 5);
    this.failed(u, clean ? 0 : p.sig ? 0 : p.code, clean ? 0 : p.sig);
  }

  // ---------- Relógio ----------
  tick(from: number, to: number) {
    for (const [name, st] of [...this.sys.units]) {
      if (st.restartAt !== undefined && st.restartAt <= to) {
        const n = (st.restarts ?? 0) + 1;
        this.sys.units.set(name, {
          ...st,
          active: "inactive",
          sub: "dead",
          restartAt: undefined,
          restarts: n,
        });
        this.log(`${name}: Scheduled restart job, restart counter is at ${n}.`, name);
        this.start(name);
      }
      if (name.endsWith(".timer") && st.active === "active") {
        const next = this.nextRun(name, from);
        if (next !== undefined && next <= to) {
          const u = this.unit(name);
          this.sys.lastRun.set(name, next);
          this.start((u && this.get(u, "Timer", "Unit")) ?? name.replace(/\.timer$/, ".service"));
        }
      }
    }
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
