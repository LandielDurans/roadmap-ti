// Serviços e registro: systemctl, journalctl, service, logrotate e a família do systemd.
import { type Cmd, type CommandFn, lpad, pad, parseSize } from "../cmd";
import { basename, dirname, FsError } from "../fs";
import { shortLine } from "../journal";
import { type Co, type Proc, Quit, SIG, signalNumber } from "../kernel";
import { cmdline } from "../proc";
import type { LogEntry, UnitState } from "../system";
import { nextCalendar, seconds, splitExec, statusText, type Unit } from "../systemd";
import { parseDate, strftime, validZone, ZONES } from "../time";
import { compress } from "./archive";
import { asRoot, zoneOf } from "./files";
import { KERNEL } from "./misc";
import { chosenEditor, page } from "./screen";

const paint = (c: Cmd, code: string, s: string) => (c.tty(1) ? `\x1b[${code}m${s}\x1b[0m` : s);
/** Como o `less -F`: só abre o paginador quando não cabe na tela. */
export function* paged(c: Cmd, title: string, text: string, off = false): Co<void> {
  if (!off && c.tty(1) && text.split("\n").length > c.k.tty.rows * 3) yield* page(c, title, text);
  else c.out(text);
}
/** "5min ago", "2 days ago", como o systemd escreve. */
export function span(ms: number, parts = 2): string {
  const s = Math.floor(ms / 1000);
  if (ms < 1000) return `${Math.max(1, Math.round(ms))}ms`;
  const units: [number, string][] = [
    [31557600, "y"],
    [2629800, "month"],
    [604800, "week"],
    [86400, "day"],
    [3600, "h"],
    [60, "min"],
    [1, "s"],
  ];
  const out: string[] = [];
  let left = s;
  for (const [n, u] of units) {
    const v = Math.floor(left / n);
    if (v === 0) continue;
    left -= v * n;
    out.push(/month|week|day/.test(u) ? `${v} ${u}${v > 1 ? "s" : ""}` : `${v}${u}`);
    if (out.length === parts || (u === "min" && v >= 5 && out.length === 1)) break;
  }
  return out.join(" ");
}
const stamp = (c: Cmd, t: number) => strftime("%a %Y-%m-%d %H:%M:%S %Z", t, c.k.sys.timezone);

// ---------- systemctl ----------
const VERBS: Record<string, string> = {
  start: "start",
  stop: "stop",
  restart: "restart",
  "try-restart": "restart",
  condrestart: "restart",
  reload: "reload",
  "reload-or-restart": "reload-or-restart",
  "force-reload": "reload-or-restart",
  kill: "kill",
};
const REAL =
  "set-property daemon-reexec preset preset-all revert add-wants add-requires list-machines list-paths list-automounts link import-environment set-environment show-environment freeze thaw bind mount-image service-log-level".split(
    " ",
  );
const POWER: Record<string, string> = {
  reboot: "Reinicia a máquina.",
  poweroff: "Desliga a máquina.",
  halt: "Para o sistema sem cortar a energia.",
  suspend: "Suspende a máquina na memória.",
  hibernate: "Grava a memória no disco e desliga.",
  shutdown: "Desliga ou reinicia a máquina, na hora ou com hora marcada.",
  kexec: "Carrega outro kernel sem passar pela BIOS.",
  rescue: "Leva a máquina ao modo de resgate, só com o root no console.",
  emergency: "Leva a máquina ao modo de emergência, só com a raiz montada.",
};
export const power = (c: Cmd, what: string): never =>
  c.unsupported(
    `\`${what}\``,
    POWER[what.split(" ").pop() ?? ""] ?? "Muda o estado de energia da máquina.",
    "A máquina simulada fica sempre ligada. Para saber o que volta depois de um boot, use `systemctl is-enabled serviço` e `findmnt --verify`.",
  );

function table(
  c: Cmd,
  rows: string[][],
  heads: string[] | undefined,
  dot?: (r: string[]) => string,
): string {
  const all = heads ? [heads, ...rows] : rows;
  const w = (all[0] ?? []).map((_, i) => Math.max(...all.map((r) => (r[i] ?? "").length)));
  const line = (r: string[]) =>
    r
      .map((x, i) => (i === r.length - 1 ? x : pad(x, w[i] as number)))
      .join(" ")
      .trimEnd();
  return [
    ...(heads ? [paint(c, "4", `${dot ? "  " : ""}${line(heads)}`)] : []),
    ...rows.map((r) => `${dot ? `${dot(r)} ` : ""}${line(r)}`),
  ].join("\n");
}
const mark = (c: Cmd, st: UnitState): string =>
  st.active === "active"
    ? paint(c, "1;32", "●")
    : st.active === "failed"
      ? paint(c, "1;31", "×")
      : st.active === "activating"
        ? paint(c, "1;32", "●")
        : "○";
const matches = (name: string, globs: string[]) =>
  globs.length === 0 ||
  globs.some((g) =>
    new RegExp(
      `^${g
        .replace(/[.+^${}()|\\]/g, "\\$&")
        .replace(/\*/g, ".*")
        .replace(/\?/g, ".")}$`,
    ).test(name),
  );

/** Registro que a pessoa pode ler: root e o grupo `adm` veem tudo. */
export function readable(c: Cmd): boolean {
  if (c.root) return true;
  const { accounts: acc } = c.k;
  return ["adm", "systemd-journal"].some((g) => c.p.groups.includes(acc.group(g)?.gid ?? -1));
}
const ownEntry = (c: Cmd, e: LogEntry) => readable(c) || e.uid === c.p.uid;

function logTail(c: Cmd, name: string, n: number): string[] {
  const { sys } = c.k;
  return sys.journal
    .filter((e) => e.unit === name && ownEntry(c, e))
    .slice(-n)
    .map((e) => color(c, e, shortLine(e, sys.hostname, sys.timezone)));
}
const color = (c: Cmd, e: LogEntry, line: string) =>
  e.prio <= 3
    ? paint(c, "1;31", line)
    : e.prio === 4
      ? paint(c, "1;33", line)
      : e.prio === 5
        ? paint(c, "1", line)
        : line;

function status(c: Cmd, raw: string, lines: number): { text: string; code: number } {
  const sd = c.k.systemd;
  const name = sd.full(raw);
  const u = sd.unit(name);
  const st = sd.state(u?.name ?? name);
  if (!u) {
    c.err(`Unit ${name} could not be found.\n`);
    return { text: "", code: 4 };
  }
  if (u.stale)
    c.err(
      `${paint(c, "1;33", "Warning:")} The unit file, source configuration file or drop-ins of ${u.name} changed on disk. Run 'systemctl daemon-reload' to reload units.\n`,
    );
  const desc = sd.get(u, "Unit", "Description");
  const on = sd.enabled(name);
  const out = [`${mark(c, st)} ${u.name}${desc && !u.masked ? ` - ${desc}` : ""}`];
  const row = (k: string, v: string) => out.push(`${lpad(k, 11)}: ${v}`);
  const tint = (s: string) =>
    s === "enabled" ? paint(c, "1;32", s) : s === "disabled" ? paint(c, "1;33", s) : s;
  row(
    "Loaded",
    u.masked
      ? `${paint(c, "1;31", "masked")} (Reason: Unit ${u.name} is masked.)`
      : `loaded (${u.path}; ${tint(on)}${/^(enabled|disabled|masked)$/.test(on) ? `; preset: ${tint("enabled")}` : ""})`,
  );
  if (u.drops.length > 0) {
    row("Drop-In", dirname(u.drops[0]?.path ?? ""));
    u.drops.forEach((d, i) => {
      out.push(`             ${i === u.drops.length - 1 ? "└─" : "├─"}${basename(d.path)}`);
    });
  }
  const ago = (t: number) => `${stamp(c, t)}; ${span(c.now - t)} ago`;
  const since = st.since > 0 ? ` since ${ago(st.since)}` : "";
  const main = sd.all(u, "Service", "ExecStart")[0]?.replace(/^[-@+!:]+/, "") ?? "";
  const how = st.sig
    ? `code=killed, signal=${Object.entries(SIG).find(([, n]) => n === st.sig)?.[0] ?? st.sig}`
    : `code=exited, status=${st.code === 0 ? "0/SUCCESS" : statusText(st.code ?? 0)}`;
  if (st.active === "failed")
    row("Active", `${paint(c, "1;31", "failed")} (Result: ${st.result ?? "exit-code"})${since}`);
  else if (st.active === "activating")
    row(
      "Active",
      `${paint(c, "1;33", `activating (${st.sub})`)}${st.result ? ` (Result: ${st.result})` : ""}${since}`,
    );
  else if (st.active === "active")
    row("Active", `${paint(c, "1;32", `active (${st.sub})`)}${since}`);
  else row("Active", `inactive (dead)${since}`);
  if (name.endsWith(".timer") && st.active === "active") {
    const next = sd.nextRun(name, c.now);
    row("Trigger", next === undefined ? "n/a" : `${stamp(c, next)}; ${span(next - c.now)} left`);
    row("Triggers", `● ${sd.get(u, "Timer", "Unit") ?? name.replace(/\.timer$/, ".service")}`);
  }
  if (
    name.endsWith(".service") &&
    sd.unit(name.replace(/\.service$/, ".timer")) &&
    sd.isActive(name.replace(/\.service$/, ".timer"))
  )
    row("TriggeredBy", `${paint(c, "1;32", "●")} ${name.replace(/\.service$/, ".timer")}`);
  sd.all(u, "Unit", "Documentation")
    .flatMap((x) => x.split(/\s+/))
    .forEach((d, i) => {
      if (i === 0) row("Docs", d);
      else out.push(`             ${d}`);
    });
  const procs = sd.procs(u.name);
  if (
    name.endsWith(".service") &&
    st.since > 0 &&
    (st.active !== "active" || st.sub === "exited") &&
    st.code !== undefined &&
    st.result !== "start-limit-hit"
  ) {
    const pid =
      st.pid ??
      c.k.sys.journal.filter((e) => e.unit === u.name && e.pid !== 1 && e.pid !== undefined).pop()
        ?.pid;
    row(
      "Process",
      `${pid ?? ""}${pid ? " " : ""}ExecStart=${main} (${st.code === 0 && !st.sig ? how : paint(c, "1;31", how)})`,
    );
    if (pid) row("Main PID", `${pid} (${how})`);
    row("CPU", "9ms");
  }
  if (procs.length > 0) {
    const lead = c.k.procs.get(st.pid ?? -1) ?? procs[0];
    if (lead) row("Main PID", `${lead.pid} (${lead.comm})`);
    row("Tasks", `${procs.length} (limit: 2276)`);
    const mem = procs.reduce((n, p) => n + p.rss, 0) * 0.55;
    const mb = (kb: number) => `${(kb / 1024).toFixed(1)}M`;
    const max = PROPS.MemoryMax?.(c, u.name, u, st) ?? "infinity";
    const roof =
      max === "infinity"
        ? ""
        : `max: ${mb(Number(max) / 1024)} available: ${mb(Number(max) / 1024 - mem)} `;
    row("Memory", `${mb(mem)} (${roof}peak: ${mb(mem * 1.12)})`);
    const cpu = procs.reduce((n, p) => n + p.time, 0);
    row("CPU", cpu < 1 ? `${Math.max(9, Math.round(cpu * 1000))}ms` : `${cpu.toFixed(3)}s`);
    row("CGroup", `/system.slice/${u.name}`);
    procs.forEach((p, i) => {
      const t = cmdline(p);
      out.push(
        `             ${i === procs.length - 1 ? "└─" : "├─"}${p.pid} ${p.argv.length === 1 && t.includes(" ") ? `"${t}"` : t}`,
      );
    });
  }
  const log = lines > 0 ? logTail(c, u.name, lines) : [];
  if (lines > 0 && !readable(c) && c.k.sys.journal.some((e) => e.unit === u.name))
    out.push("", "Warning: some journal files were not opened due to insufficient permissions.");
  else if (log.length > 0) out.push("", ...log);
  return {
    text: `${out.join("\n")}\n`,
    code: st.active === "active" || st.active === "activating" ? 0 : 3,
  };
}

const LISTED = /\.(service|timer|socket|target|mount|path)$/;
function reloadService(c: Cmd, name: string): string | undefined {
  const sd = c.k.systemd;
  const u = sd.unit(name);
  if (!u) return `Failed to reload ${name}: Unit ${name} not found.`;
  const st = sd.state(name);
  if (st.active !== "active") return `${name} is not active, cannot reload.`;
  const lines = sd.all(u, "Service", "ExecReload");
  if (lines.length === 0)
    return `Failed to reload ${name}: Job type reload is not applicable for unit ${name}.\nSee system logs and 'systemctl status ${name}' for details.`;
  const desc = `${name} - ${sd.describe(name)}`;
  c.k.sys.log("systemd", `Reloading ${desc}...`, { pid: 1, unit: name });
  for (const line of lines) {
    const argv = splitExec(
      line.replace(/^[-@+!:]+/, ""),
      new Map([["MAINPID", String(st.pid ?? "")]]),
    );
    const prog = basename(argv[0] ?? "");
    if (prog === "kill") {
      const p = c.k.procs.get(Number(argv[argv.length - 1]));
      if (p) c.k.signal(p, signalNumber((argv[1] ?? "-15").replace(/^-/, "")) ?? 15);
      continue;
    }
    const seen: string[] = [];
    const r = c.sync(argv, {
      capture: true,
      setup: (p) => {
        p.uid = p.ruid = 0;
        p.gid = 0;
        c.k.put(p, 2, {
          r: false,
          w: true,
          sink: {
            get buf() {
              return "";
            },
            set buf(s: string) {
              seen.push(s);
            },
          },
        });
      },
    });
    if (r.code !== 0) {
      for (const l of seen.join("").split("\n").filter(Boolean))
        c.k.sys.log(prog, l, { pid: c.k.nextPid++, unit: name, prio: 3 });
      c.k.sys.log(
        "systemd",
        `${name}: Control process exited, code=exited, status=${statusText(r.code)}`,
        { pid: 1, unit: name, prio: 5 },
      );
      c.k.sys.log("systemd", `Reload failed for ${desc}.`, { pid: 1, unit: name, prio: 3 });
      return `Job for ${name} failed because the control process exited with error code.\nSee "systemctl status ${name}" and "journalctl -xeu ${name}" for details.`;
    }
  }
  if (/^(nginx|ssh)\.service$/.test(name)) sd.refresh(name);
  c.k.sys.log("systemd", `Reloaded ${desc}.`, { pid: 1, unit: name });
  return undefined;
}

type Prop = (c: Cmd, name: string, u: Unit | undefined, st: UnitState) => string;
/** Diretiva de `[Service]` como o arquivo escreve; sem ela, o padrão do systemd. */
const own =
  (key: string, or = ""): Prop =>
  (c, _n, u) =>
    (u && c.k.systemd.get(u, "Service", key)) || or;
const lines =
  (section: string, key: string): Prop =>
  (c, _n, u) =>
    u ? c.k.systemd.all(u, section, key).join(" ") : "";
const flag =
  (key: string): Prop =>
  (c, _n, u) => {
    const v = (u && c.k.systemd.get(u, "Service", key)) ?? "no";
    return /^(yes|true|on|1)$/i.test(v) ? "yes" : /^(no|false|off|0)$/i.test(v) ? "no" : v;
  };
/** `RestartSec=5` aparece como `RestartUSec=5s`. */
const time =
  (key: string, or: string): Prop =>
  (c, _n, u) => {
    const v = u && c.k.systemd.get(u, "Service", key);
    return v === undefined ? or : v === "infinity" ? v : span(seconds(v, 0) * 1000) || "0";
  };
const bytes =
  (key: string): Prop =>
  (c, _n, u) => {
    const m = /^([\d.]+)([KMGT]?)$/.exec((u && c.k.systemd.get(u, "Service", key)) ?? "");
    return m ? String(Number(m[1]) * 1024 ** " KMGT".indexOf(m[2] || " ")) : "infinity";
  };
// Na ordem em que o systemd 255 escreve, que não é a ordem pedida em `-p`.
const PROPS: Record<string, Prop> = {
  Type: own("Type", "simple"),
  Restart: own("Restart", "no"),
  RestartUSec: time("RestartSec", "100ms"),
  TimeoutStartUSec: time("TimeoutStartSec", "1min 30s"),
  TimeoutStopUSec: time("TimeoutStopSec", "1min 30s"),
  RemainAfterExit: flag("RemainAfterExit"),
  MainPID: (_c, _n, _u, st) => String(st.active === "active" ? (st.pid ?? 0) : 0),
  Result: (_c, _n, _u, st) => st.result ?? "success",
  NRestarts: (_c, _n, _u, st) => String(st.restarts ?? 0),
  ExecMainStartTimestamp: (c, _n, _u, st) =>
    st.active === "active" && st.pid ? stamp(c, st.since) : "",
  ExecMainPID: (_c, _n, _u, st) => String(st.pid ?? 0),
  ExecMainCode: (_c, _n, _u, st) => (st.sig ? "2" : st.code === undefined ? "0" : "1"),
  ExecMainStatus: (_c, _n, _u, st) => String(st.sig ?? st.code ?? 0),
  ExecStart: (c, _n, u) => {
    const l = u && c.k.systemd.get(u, "Service", "ExecStart");
    return l
      ? `{ path=${l.split(/\s/)[0]} ; argv[]=${l} ; ignore_errors=no ; start_time=[n/a] ; stop_time=[n/a] ; pid=0 ; code=(null) ; status=0/0 }`
      : "";
  },
  Slice: (c, n, u) => (u ? own("Slice", "system.slice")(c, n, u, c.k.systemd.state(n)) : ""),
  ControlGroup: (c, n) => (c.k.systemd.procs(n).length > 0 ? `/system.slice/${n}` : ""),
  MemoryCurrent: (c, n) => {
    const kb = c.k.systemd.procs(n).reduce((x, p) => x + p.rss, 0);
    return kb > 0 ? String(Math.round(kb * 0.55) * 1024) : "[not set]";
  },
  TasksCurrent: (c, n) => String(c.k.systemd.procs(n).length || "[not set]"),
  CPUQuotaPerSecUSec: (c, _n, u) => {
    const v = Number.parseFloat((u && c.k.systemd.get(u, "Service", "CPUQuota")) ?? "");
    return v > 0 ? span(v * 10) : "infinity";
  },
  MemoryHigh: bytes("MemoryHigh"),
  MemoryMax: bytes("MemoryMax"),
  Environment: (c, _n, u) =>
    u ? c.k.systemd.all(u, "Service", "Environment").join(" ").replace(/"/g, "") : "",
  EnvironmentFiles: (c, _n, u) =>
    (u ? c.k.systemd.all(u, "Service", "EnvironmentFile") : [])
      .map((f) => `${f.replace(/^-/, "")} (ignore_errors=${f.startsWith("-") ? "yes" : "no"})`)
      .join("\n"),
  UMask: own("UMask", "0022"),
  LimitNOFILE: own("LimitNOFILE", "524288"),
  WorkingDirectory: own("WorkingDirectory"),
  StandardOutput: own("StandardOutput", "journal"),
  User: own("User"),
  Group: own("Group"),
  DynamicUser: flag("DynamicUser"),
  ReadWritePaths: lines("Service", "ReadWritePaths"),
  ReadOnlyPaths: lines("Service", "ReadOnlyPaths"),
  PrivateTmp: flag("PrivateTmp"),
  PrivateDevices: flag("PrivateDevices"),
  ProtectClock: flag("ProtectClock"),
  ProtectKernelTunables: flag("ProtectKernelTunables"),
  ProtectKernelModules: flag("ProtectKernelModules"),
  ProtectKernelLogs: flag("ProtectKernelLogs"),
  ProtectControlGroups: flag("ProtectControlGroups"),
  PrivateNetwork: flag("PrivateNetwork"),
  ProtectHome: flag("ProtectHome"),
  ProtectSystem: flag("ProtectSystem"),
  NoNewPrivileges: flag("NoNewPrivileges"),
  LockPersonality: flag("LockPersonality"),
  ...Object.fromEntries(
    ["Runtime", "State", "Cache", "Logs", "Configuration"].flatMap((x) => [
      [`${x}DirectoryMode`, own(`${x}DirectoryMode`, "0755")],
      [`${x}Directory`, lines("Service", `${x}Directory`)],
    ]),
  ),
  MemoryDenyWriteExecute: flag("MemoryDenyWriteExecute"),
  RestrictRealtime: flag("RestrictRealtime"),
  RestrictSUIDSGID: flag("RestrictSUIDSGID"),
  KillMode: own("KillMode", "control-group"),
  Id: (_, n) => n,
  Names: (_, n) => n,
  Requires: lines("Unit", "Requires"),
  Wants: lines("Unit", "Wants"),
  WantedBy: lines("Install", "WantedBy"),
  After: lines("Unit", "After"),
  Description: (c, n) => c.k.systemd.describe(n),
  LoadState: (_c, _n, u) => (!u ? "not-found" : u.masked ? "masked" : "loaded"),
  ActiveState: (_c, _n, _u, st) => st.active,
  SubState: (_c, _n, _u, st) => st.sub,
  FragmentPath: (_c, _n, u) => u?.path ?? "",
  DropInPaths: (_c, _n, u) => u?.drops.map((d) => d.path).join(" ") ?? "",
  UnitFileState: (c, n) => c.k.systemd.enabled(n),
  UnitFilePreset: (_c, _n, u) => (u ? "enabled" : ""),
  StateChangeTimestamp: (c, _n, _u, st) => (st.since ? stamp(c, st.since) : ""),
  ActiveEnterTimestamp: (c, _n, _u, st) => (st.active === "active" ? stamp(c, st.since) : ""),
  NeedDaemonReload: (_c, _n, u) => (u?.stale ? "yes" : "no"),
};
/** Existe no systemd e não está na tabela: melhor dizer do que omitir a linha. */
const isProp = (p: string) =>
  /Timestamp(Monotonic)?$|USec$|Accounting$|^Can[A-Z]|^Condition|^Limit[A-Z]/.test(p) ||
  Object.values(SECTIONS).some((l) => l.includes(p));

/** O pedido volta depois que o programa teve tempo de abrir os arquivos e a porta dele. */
function* breathe(c: Cmd): Co<void> {
  yield { t: "sleep", until: c.now + 40 };
}
const systemctl: CommandFn = function* (c: Cmd): Co {
  const sd = c.k.systemd;
  const { sys } = c.k;
  if (c.args.includes("--user"))
    c.unsupported(
      "`systemctl --user`",
      "Controla os serviços da sessão de um usuário, sem root.",
      "Aqui, pratique com os serviços do sistema.",
    );
  const o = c.opts(
    "t:aln:p:qfs:o:H:M:",
    {
      "type:": "t",
      all: "a",
      full: "l",
      "lines:": "n",
      "property:": "p",
      quiet: "q",
      force: "f",
      "signal:": "s",
      "output:": "o",
      "state:": "state",
      "no-pager": "nopager",
      "no-legend": "nolegend",
      "legend:": "legend",
      plain: "plain",
      now: "now",
      failed: "failed",
      value: "value",
      reverse: "reverse",
      "no-block": "noblock",
      "no-ask-password": "noask",
      wait: "wait",
      system: "system",
      runtime: "runtime",
      "kill-who:": "who",
      "kill-whom:": "who",
      after: "after",
      before: "before",
      "drop-in:": "dropin",
      stdin: "stdin",
    },
    "--root --dry-run --job-mode --show-types --with-dependencies --preset-mode",
  );
  if (o.has("H") || o.has("M"))
    c.unsupported(
      "`systemctl -H`",
      "Controla os serviços de outra máquina por SSH.",
      "Aqui, controle os desta máquina.",
    );
  const [verb = "list-units", ...names] = o.rest;
  const globs = names;
  const legend = !o.has("nolegend") && o.get("legend") !== "false";
  const quiet = o.has("q");
  const need = () => {
    if (names.length === 0) {
      c.err("Too few arguments.\n");
      throw new Quit(1);
    }
  };
  const denied = (what: string): never => {
    c.err(`${what}: Interactive authentication required.\n`);
    throw new Quit(1);
  };

  if (verb === "status") {
    if (names.length === 0) {
      const failed = [...sys.units.values()].filter((s) => s.active === "failed").length;
      yield* paged(
        c,
        "systemctl status",
        `${paint(c, failed ? "1;31" : "1;32", "●")} ${sys.hostname}\n    State: ${failed ? "degraded" : "running"}\n    Units: ${sys.units.size} loaded (incl. loaded aliases)\n     Jobs: 0 queued\n   Failed: ${failed} units\n    Since: ${stamp(c, sys.boot)}; ${span(c.now - sys.boot)} ago\n  systemd: 255.4-1ubuntu8\n   CGroup: /\n${tree(c, "           ")}`,
        o.has("nopager"),
      );
      return 0;
    }
    let text = "";
    let code = 0;
    const list = names.flatMap((n) => {
      if (/^\d+$/.test(n)) {
        const p = c.k.procs.get(Number(n));
        if (!p?.service)
          c.err(`Failed to get unit for PID ${n}: PID ${n} does not belong to any loaded unit.\n`);
        return p?.service ? [p.service] : [];
      }
      return n.includes("*") ? [...sys.units.keys()].filter((x) => matches(x, [n])).sort() : [n];
    });
    for (const n of list) {
      const s = status(c, n, o.has("n") ? Number(o.get("n")) : 10);
      if (s.text) text += `${text ? "\n" : ""}${s.text}`;
      code = s.code || code;
    }
    yield* paged(c, "systemctl status", text, o.has("nopager"));
    return code;
  }
  if (VERBS[verb]) {
    need();
    const what = VERBS[verb] as string;
    let code = 0;
    for (const raw of names.flatMap((n) =>
      n.includes("*") ? [...sys.units.keys()].filter((x) => matches(x, [n])) : [n],
    )) {
      const name = sd.unit(raw)?.name ?? sd.full(raw);
      const word = what === "reload-or-restart" ? "reload-or-restart" : what;
      if (!c.root) {
        c.err(
          `Failed to ${word} ${name}: Interactive authentication required.\nSee system logs and 'systemctl status ${name}' for details.\n`,
        );
        code = 1;
        continue;
      }
      const u = sd.unit(name);
      if (u?.stale)
        c.err(
          `${paint(c, "1;33", "Warning:")} The unit file, source configuration file or drop-ins of ${name} changed on disk. Run 'systemctl daemon-reload' to reload units.\n`,
        );
      let msg: string | undefined;
      if (what === "kill") {
        const list = sd.procs(name);
        if (!sd.isActive(name)) msg = `Failed to kill unit ${name}: Unit ${name} not loaded.`;
        const sig = signalNumber(o.get("s") ?? "TERM");
        if (sig === undefined) c.fail(`Failed to parse signal string ${o.get("s")}.`);
        const main = o.get("who") === "main";
        for (const p of list) if (!main || p.pid === sd.state(name).pid) c.k.signal(p, sig);
      } else if (what === "stop") msg = sd.stop(name);
      else if (what === "start") msg = sd.start(name);
      else if (what === "reload") msg = reloadService(c, name);
      else if (!u) msg = `Failed to restart ${name}: Unit ${name} not found.`;
      else if (u.masked) msg = `Failed to restart ${name}: Unit ${name} is masked.`;
      else if (verb.startsWith("try") || verb.startsWith("cond") ? !sd.isActive(name) : false)
        msg = undefined;
      else if (
        what === "reload-or-restart" &&
        sd.isActive(name) &&
        sd.all(u, "Service", "ExecReload").length > 0
      )
        msg = reloadService(c, name);
      else {
        if (sd.isActive(name) || sd.state(name).active === "activating") sd.stop(name);
        msg = sd.start(name);
      }
      if (msg) {
        code = /not found/.test(msg) ? 5 : 1;
        if (!quiet) c.err(`${msg}\n`);
      } else if (what === "stop") {
        const by = [
          name.replace(/\.service$/, ".timer"),
          name.replace(/\.service$/, ".socket"),
        ].filter((x) => x !== name && sd.isActive(x));
        if (by.length > 0)
          c.err(
            `Stopping '${name}', but its triggering units are still active:\n${by.join("\n")}\n`,
          );
      }
    }
    if (what !== "stop" && what !== "kill") yield* breathe(c);
    return code;
  }
  switch (verb) {
    case "is-active":
    case "is-failed": {
      need();
      let code = verb === "is-active" ? 3 : 1;
      for (const n of names) {
        const st = sd.state(sd.unit(n)?.name ?? n);
        if (!quiet) c.say(st.active);
        if (verb === "is-active" ? st.active === "active" : st.active === "failed") code = 0;
        else if (verb === "is-active" && !sd.unit(n)) code = code === 0 ? 0 : 4;
      }
      return code;
    }
    case "is-enabled": {
      need();
      let code = 0;
      for (const n of names) {
        const s = sd.enabled(n);
        if (s === "") {
          if (!quiet) c.err(sd.full(n).startsWith("-") ? "" : `not-found\n`);
          code = 4;
          continue;
        }
        if (!quiet) c.say(s);
        if (!/^(enabled|static|alias|indirect)$/.test(s)) code = 1;
      }
      return code;
    }
    case "is-system-running": {
      const bad = [...sys.units.values()].some((s) => s.active === "failed");
      if (!quiet) c.say(bad ? "degraded" : "running");
      return bad ? 1 : 0;
    }
    case "enable":
    case "disable":
    case "reenable":
    case "mask":
    case "unmask": {
      need();
      const fs = asRoot(c);
      const etc = "/etc/systemd/system";
      let code = 0;
      for (const raw of names) {
        const byPath = raw.includes("/");
        const name = byPath ? basename(raw) : sd.full(raw);
        if (!c.root) denied(`Failed to ${verb} unit`);
        const u = sd.unit(name);
        if (byPath && !u) {
          if (!c.fs.exists(raw)) c.fail(`Failed to ${verb} unit: Unit file ${raw} does not exist.`);
          fs.symlink(raw, `${etc}/${name}`);
          c.err(`Created symlink ${etc}/${name} → ${raw}.\n`);
        }
        const unit = sd.unit(name);
        if (verb === "mask") {
          if (!unit) c.err(`Unit ${name} does not exist, proceeding anyway.\n`);
          const at = `${etc}/${name}`;
          const had = fs.look(at, false);
          if (had?.kind === "l" && had.data === "/dev/null") continue;
          if (had) {
            c.err(`Failed to mask unit: File ${at} already exists.\n`);
            code = 1;
            continue;
          }
          fs.symlink("/dev/null", at);
          c.err(`Created symlink ${at} → /dev/null.\n`);
          sys.loaded.delete(name);
          if (o.has("now")) sd.stop(name);
          continue;
        }
        if (verb === "unmask") {
          const at = `${etc}/${name}`;
          if (fs.look(at, false)?.data === "/dev/null") {
            fs.unlink(at);
            c.err(`Removed "${at}".\n`);
          }
          sys.loaded.delete(name);
          continue;
        }
        if (!unit) {
          c.err(`Failed to ${verb} unit: Unit file ${name} does not exist.\n`);
          code = 1;
          continue;
        }
        if (unit.masked) {
          c.err(`Failed to ${verb} unit: Unit file ${unit.path} is masked.\n`);
          code = 1;
          continue;
        }
        if (
          unit.path.includes("/lib/") &&
          ["ssh.service", "cron.service", "nginx.service"].includes(unit.name) &&
          verb !== "reenable"
        )
          c.err(
            `Synchronizing state of ${unit.name} with SysV service script with /usr/lib/systemd/systemd-sysv-install.\nExecuting: /usr/lib/systemd/systemd-sysv-install ${verb} ${unit.name.replace(/\.service$/, "")}\n`,
          );
        const links = sd.installLinks(unit);
        if (links.length === 0) {
          c.err(
            `The unit files have no installation config (WantedBy=, RequiredBy=, UpheldBy=,\nAlias= settings in the [Install] section, and DefaultInstance= for template\nunits). This means they are not meant to be enabled or disabled using systemctl.\n \nPossible reasons for having these kinds of units are:\n• A unit may be statically enabled by being symlinked from another unit's\n  .wants/, .requires/, or .upholds/ directory.\n• A unit's purpose may be to act as a helper for some other unit which has\n  a requirement dependency on it.\n• A unit may be started when needed via activation (socket, path, timer,\n  D-Bus, udev, scripted systemctl call, ...).\n• In case of template units, the unit is meant to be enabled with some\n  instance name specified.\n`,
          );
          continue;
        }
        if (verb === "disable" || verb === "reenable")
          for (const [at] of links)
            if (fs.look(at, false)) {
              fs.unlink(at);
              c.err(`Removed "${at}".\n`);
            }
        if (verb !== "disable")
          for (const [at, to] of links) {
            if (fs.look(at, false)) continue;
            fs.mkdirp(dirname(at));
            fs.symlink(to, at);
            c.err(`Created symlink ${at} → ${to}.\n`);
          }
        sys.loaded.delete(unit.name);
        sd.unit(unit.name);
        if (o.has("now")) {
          const msg = verb === "disable" ? sd.stop(name) : sd.start(name);
          if (verb !== "disable") yield* breathe(c);
          if (msg) {
            c.err(`${msg}\n`);
            code = 1;
          }
        }
      }
      return code;
    }
    case "daemon-reload":
      if (!c.root) denied("Failed to reload daemon");
      sd.reload();
      return 0;
    case "reset-failed": {
      if (!c.root) denied("Failed to reset failed state");
      for (const [n, st] of [...sys.units])
        if (
          st.active === "failed" &&
          (names.length === 0 || names.map((x) => sd.full(x)).includes(n))
        )
          sys.units.set(n, { active: "inactive", sub: "dead", since: 0 });
      return 0;
    }
    case "cat": {
      need();
      let code = 0;
      const out: string[] = [];
      for (const n of names) {
        const u = sd.unit(n);
        if (!u) {
          c.err(`No files found for ${sd.full(n)}.\n`);
          code = 1;
          continue;
        }
        for (const f of u.masked ? [] : [{ path: u.path, text: u.text }, ...u.drops])
          out.push(`${paint(c, "36", `# ${f.path}`)}\n${f.text}`);
      }
      yield* paged(c, "systemctl cat", out.join("\n"), o.has("nopager"));
      return code;
    }
    case "edit": {
      need();
      if (!c.root) denied("Failed to edit unit");
      const u = sd.unit(names[0] as string);
      if (!u) {
        c.err(
          `No files found for ${sd.full(names[0] as string)}.\nRun 'systemctl edit --force --full ${sd.full(names[0] as string)}' to create a new unit.\n`,
        );
        return 1;
      }
      const fs = asRoot(c);
      const path = o.has("l")
        ? `/etc/systemd/system/${u.name}`
        : `/etc/systemd/system/${u.name}.d/override.conf`;
      const old = fs.exists(path) ? fs.read(path) : undefined;
      fs.mkdirp(dirname(path));
      if (old === undefined && o.has("l")) fs.write(path, u.text);
      yield* chosenEditor(c, path, ["SYSTEMD_EDITOR", "EDITOR", "VISUAL"]);
      const now = fs.exists(path) ? fs.read(path) : "";
      if (now.trim() === "") {
        if (fs.exists(path)) fs.unlink(path);
        c.err(`Editing "${path}" canceled: temporary file is empty.\n`);
        return 1;
      }
      c.err(`Successfully installed edited file '${path}'.\n`);
      sd.reload();
      return 0;
    }
    case "show": {
      const props = o.all("p").flatMap((x) => x.split(","));
      const out: string[] = [];
      for (const n of names.length > 0 ? names : ["-.slice"]) {
        const u = sd.unit(n);
        const name = u?.name ?? sd.full(n);
        const st = sd.state(name);
        const miss = props.find((p) => !PROPS[p] && isProp(p));
        if (miss)
          c.unsupported(
            `\`systemctl show -p ${miss}\``,
            "É uma propriedade que o systemd guarda de cada unidade.",
            "Veja as que existem aqui com `systemctl show serviço`.",
          );
        const keys = Object.keys(PROPS).filter((p) =>
          props.length > 0 ? props.includes(p) : PROPS[p]?.(c, name, u, st) !== "",
        );
        out.push(
          keys
            .map((k) => `${o.has("value") ? "" : `${k}=`}${PROPS[k]?.(c, name, u, st)}`)
            .join("\n"),
        );
      }
      yield* paged(c, "systemctl show", `${out.join("\n\n")}\n`, o.has("nopager"));
      return 0;
    }
    case "get-default": {
      const l = asRoot(c).look("/etc/systemd/system/default.target", false);
      c.say(l?.kind === "l" ? basename(l.data) : sys.target);
      return 0;
    }
    case "set-default": {
      need();
      if (!c.root) denied("Failed to set default target");
      const u = sd.unit(names[0] as string);
      if (!u?.name.endsWith(".target"))
        c.fail(`Failed to set default target: Unit file ${names[0]} does not exist.`);
      const fs = asRoot(c);
      const at = "/etc/systemd/system/default.target";
      if (fs.look(at, false)) {
        fs.unlink(at);
        c.err(`Removed "${at}".\n`);
      }
      fs.symlink(u.path, at);
      c.err(`Created symlink ${at} → ${u.path}.\n`);
      return 0;
    }
    case "isolate": {
      need();
      if (/rescue|emergency|poweroff|reboot/.test(names[0] ?? ""))
        return power(c, `systemctl isolate ${(names[0] ?? "").replace(/\.target$/, "")}`);
      if (!c.root) denied(`Failed to start ${names[0]}`);
      const u = sd.unit(names[0] as string);
      if (!u) {
        c.err(
          `Failed to start ${sd.full(names[0] as string)}: Unit ${sd.full(names[0] as string)} not found.\n`,
        );
        return 5;
      }
      sys.target = u.name;
      sd.start(u.name);
      if (u.name === "multi-user.target") sys.units.delete("graphical.target");
      return 0;
    }
    case "list-unit-files": {
      const type = o.get("t");
      const states = o.get("state")?.split(",");
      const rows = sd
        .files()
        .filter((f) => (!type || f.endsWith(`.${type}`)) && matches(f, globs))
        .map((f) => {
          const s = sd.enabled(f);
          return [
            f,
            s,
            /^(static|alias|masked)$/.test(s) ? (s === "masked" ? "enabled" : "-") : "enabled",
          ];
        })
        .filter((r) => !states || states.includes(r[1] as string));
      const text = `${table(c, rows, legend ? ["UNIT FILE", "STATE", "PRESET"] : undefined)}\n${legend ? `\n${rows.length} unit files listed.\n` : ""}`;
      yield* paged(c, "systemctl list-unit-files", text, o.has("nopager"));
      return 0;
    }
    case "list-timers": {
      const rows = [...new Set([...sys.units.keys(), ...(o.has("a") ? sd.files() : [])])]
        .filter((n) => n.endsWith(".timer") && matches(n, globs) && (o.has("a") || sd.isActive(n)))
        .map((n) => {
          const next = sd.isActive(n) ? sd.nextRun(n, c.now) : undefined;
          const last = sys.lastRun.get(n);
          const u = sd.unit(n);
          return {
            next: next ?? Number.POSITIVE_INFINITY,
            row: [
              next === undefined ? "-" : stamp(c, next),
              next === undefined ? "-" : span(next - c.now),
              last === undefined ? "-" : stamp(c, last),
              last === undefined ? "-" : `${span(c.now - last)} ago`,
              n,
              (u && sd.get(u, "Timer", "Unit")) || n.replace(/\.timer$/, ".service"),
            ],
          };
        })
        .sort((a, b) => a.next - b.next)
        .map((x) => x.row);
      const text = `${table(c, rows, legend ? ["NEXT", "LEFT", "LAST", "PASSED", "UNIT", "ACTIVATES"] : undefined)}\n${legend ? `\n${rows.length} timers listed.\n${o.has("a") ? "" : "Pass --all to see loaded but inactive timers, too.\n"}` : ""}`;
      yield* paged(c, "systemctl list-timers", text, o.has("nopager"));
      return 0;
    }
    case "list-sockets": {
      const rows = [...sys.units.keys()]
        .filter((n) => n.endsWith(".socket") && sd.isActive(n))
        .map((n) => {
          const u = sd.unit(n);
          return [
            (u && sd.get(u, "Socket", "ListenStream")) || "-",
            n,
            n.replace(/\.socket$/, ".service"),
          ];
        });
      c.say(`${table(c, rows, ["LISTEN", "UNIT", "ACTIVATES"])}\n\n${rows.length} sockets listed.`);
      return 0;
    }
    case "list-dependencies": {
      const root = sd.full(names[0] ?? "default.target");
      if (!sd.unit(root)) c.fail(`Failed to get dependencies: Unit ${root} not found.`);
      const out: string[] = [root];
      const seen = new Set([root]);
      const deps = (n: string): string[] => {
        const fs = asRoot(c);
        const u = sd.unit(n);
        const list = u
          ? [...sd.all(u, "Unit", "Requires"), ...sd.all(u, "Unit", "Wants")].flatMap((x) =>
              x.split(/\s+/),
            )
          : [];
        for (const d of [`/etc/systemd/system/${n}.wants`, `/etc/systemd/system/${n}.requires`])
          if (fs.isDir(d)) list.push(...fs.readdir(d));
        if (n === "graphical.target") list.push("multi-user.target");
        if (n === "multi-user.target") list.push("basic.target");
        if (n === "basic.target") list.push("sockets.target", "sysinit.target", "timers.target");
        return [...new Set(list)].filter((x) => sd.unit(x)).sort();
      };
      const back = o.has("reverse")
        ? (n: string) => sd.files().filter((f) => deps(f).includes(n))
        : deps;
      const walk = (n: string, lead: string) => {
        const l = back(n);
        l.forEach((d, i) => {
          const last = i === l.length - 1;
          out.push(`${mark(c, sd.state(d))} ${lead}${last ? "└─" : "├─"}${d}`);
          if (!seen.has(d) || !d.endsWith(".target")) {
            seen.add(d);
            if (d.endsWith(".target") || o.has("a")) walk(d, `${lead}${last ? "  " : "│ "}`);
          }
        });
      };
      walk(root, "");
      yield* paged(c, "systemctl list-dependencies", `${out.join("\n")}\n`, o.has("nopager"));
      return 0;
    }
    case "list-jobs":
      c.say("No jobs running.");
      return 0;
    case "list-units": {
      const types = o.get("t")?.split(",");
      const states = o.has("failed") ? ["failed"] : o.get("state")?.split(",");
      const names2 = new Set([
        ...sys.units.keys(),
        ...(o.has("a") || states ? sd.files().filter((f) => !f.includes("@")) : []),
      ]);
      const rows = [...names2]
        .filter(
          (n) =>
            LISTED.test(n) &&
            matches(n, globs) &&
            (!types || types.some((t) => n.endsWith(`.${t}`))),
        )
        .map((n) => ({ n, u: sd.unit(n), st: sd.state(n) }))
        .filter(
          ({ n, st }) =>
            sd.unit(n)?.name === n &&
            (states
              ? states.includes(st.active) || states.includes(st.sub)
              : o.has("a") ||
                st.active === "active" ||
                st.active === "failed" ||
                st.active === "activating"),
        )
        .sort((a, b) => (a.n < b.n ? -1 : 1))
        .map(({ n, u, st }) => [
          n,
          u?.masked ? "masked" : u ? "loaded" : "not-found",
          st.active,
          st.sub,
          sd.describe(n),
        ]);
      const text = `${table(c, rows, legend ? ["UNIT", "LOAD", "ACTIVE", "SUB", "DESCRIPTION"] : undefined, (r) => (o.has("plain") ? " " : r[2] === "failed" ? paint(c, "1;31", "●") : " "))}\n${
        legend
          ? `\nLegend: LOAD   → Reflects whether the unit definition was properly loaded.\n        ACTIVE → The high-level unit activation state, i.e. generalization of SUB.\n        SUB    → The low-level unit activation state, values depend on unit type.\n\n${rows.length} loaded units listed.${o.has("a") || o.has("failed") ? "" : " Pass --all to see loaded but inactive units, too.\nTo show all installed unit files use 'systemctl list-unit-files'."}\n`
          : ""
      }`;
      yield* paged(c, "systemctl list-units", text, o.has("nopager"));
      return 0;
    }
    case "help":
      return yield* c.exec([
        "man",
        basename(sd.full(names[0] ?? "systemctl")).replace(/\.service$/, ""),
      ]);
    default:
      if (POWER[verb]) return power(c, `systemctl ${verb}`);
      if (REAL.includes(verb))
        c.unsupported(
          `\`systemctl ${verb}\``,
          "É um subcomando do systemd.",
          "Veja `man systemctl` para o que funciona aqui.",
        );
      c.err(`Unknown command verb '${verb}'.\n`);
      return 1;
  }
};
function tree(c: Cmd, lead: string): string {
  const sd = c.k.systemd;
  const units = [...c.k.sys.units.keys()].filter((n) => sd.procs(n).length > 0).sort();
  const line = (p: Proc) =>
    `${p.pid} ${p.argv.length === 1 && cmdline(p).includes(" ") ? `"${cmdline(p)}"` : cmdline(p)}`;
  const out = [`${lead}├─init.scope`, `${lead}│ └─1 /sbin/init`, `${lead}├─system.slice`];
  units.forEach((n, i) => {
    const end = i === units.length - 1;
    out.push(`${lead}│ ${end ? "└─" : "├─"}${n}`);
    const ps = sd.procs(n);
    ps.forEach((p, j) => {
      out.push(`${lead}│ ${end ? "  " : "│ "}${j === ps.length - 1 ? "└─" : "├─"}${line(p)}`);
    });
  });
  const mine = [...c.k.procs.values()].filter(
    (p) => !p.service && p.pid !== 1 && !p.argv[0]?.startsWith("[") && !/agetty/.test(cmdline(p)),
  );
  out.push(`${lead}└─user.slice`, `${lead}  └─user-1000.slice`, `${lead}    └─session-3.scope`);
  mine.forEach((p, i) => {
    out.push(`${lead}      ${i === mine.length - 1 ? "└─" : "├─"}${line(p)}`);
  });
  return `${out.join("\n")}\n`;
}
const cgls: CommandFn = function* (c: Cmd): Co {
  c.opts("alu:", { "no-pager": "nopager" });
  yield* paged(c, "systemd-cgls", `CGroup /:\n-.slice\n${tree(c, "")}`);
  return 0;
};

const service: CommandFn = function* (c: Cmd): Co {
  const [name, verb] = c.args;
  const sd = c.k.systemd;
  if (name === "--status-all") {
    for (const f of sd
      .files()
      .filter((x) =>
        /^(ssh|cron|nginx|apache2|ufw|apparmor|dbus|rsyslog|unattended-upgrades|mysql|postgresql|fail2ban|docker|redis-server)\.service$/.test(
          x,
        ),
      ))
      c.say(` [ ${sd.isActive(f) ? "+" : "-"} ]  ${f.replace(/\.service$/, "")}`);
    return 0;
  }
  if (!name || !verb) {
    c.err(
      "Usage: service < option > | --status-all | [ service_name [ command | --full-restart ] ]\n",
    );
    return 1;
  }
  if (!sd.unit(name) && verb !== "status") {
    c.err(`${name}: unrecognized service\n`);
    return 1;
  }
  return yield* c.exec(["systemctl", verb === "--full-restart" ? "restart" : verb, name]);
};

// ---------- journalctl ----------
const LEVELS = ["emerg", "alert", "crit", "err", "warning", "notice", "info", "debug"];
const level = (c: Cmd, s: string): number => {
  const n = /^[0-7]$/.test(s)
    ? Number(s)
    : LEVELS.indexOf(s === "error" ? "err" : s === "warn" ? "warning" : s);
  if (n < 0) c.fail(`Unknown log level ${s}`);
  return n;
};
/** `--since` aceita o formato do systemd e os relativos ("1h ago", "-30min"). */
function when(c: Cmd, s: string): number {
  const rel =
    /^([-+]?)\s*((?:\d+\s*(?:s|sec|seconds?|m|min|minutes?|h|hr|hours?|d|days?|w|weeks?|months?)\s*)+)(ago)?$/.exec(
      s.trim(),
    );
  if (rel && (rel[1] || rel[3])) {
    let t = 0;
    for (const m of (rel[2] as string).matchAll(/(\d+)\s*([a-z]+)/g)) {
      const u = m[2] as string;
      t +=
        Number(m[1]) *
        (u.startsWith("s")
          ? 1
          : u.startsWith("mo")
            ? 2629800
            : u.startsWith("m")
              ? 60
              : u.startsWith("h")
                ? 3600
                : u.startsWith("d")
                  ? 86400
                  : 604800);
    }
    return c.now + (rel[1] === "+" ? 1 : -1) * t * 1000;
  }
  const word = s.trim();
  if (word === "today" || word === "yesterday" || word === "tomorrow") {
    const day = parseDate("00:00", c.now, c.k.sys.timezone) ?? c.now;
    return day + (word === "yesterday" ? -86_400_000 : word === "tomorrow" ? 86_400_000 : 0);
  }
  const t = parseDate(s, c.now, c.k.sys.timezone);
  if (t === undefined || /\bago\b/.test(s) || /^\d{4}$/.test(s)) {
    if (t !== undefined && /\bago\b/.test(s)) return t;
    c.err(`Failed to parse timestamp: ${s}\n`);
    throw new Quit(1);
  }
  return t;
}
const EXPLAIN: [RegExp, string, string][] = [
  [
    /^Started |^Finished /,
    "A start job for unit UNIT has finished successfully",
    "The job identifier is JOB.",
  ],
  [/^Starting /, "A start job for unit UNIT has begun execution", "The job identifier is JOB."],
  [
    /^Failed to start /,
    "A start job for unit UNIT has failed",
    "The job identifier is JOB and the job result is failed.",
  ],
  [
    /^Stopped /,
    "A stop job for unit UNIT has finished",
    "The job identifier is JOB and the job result is done.",
  ],
  [
    /process exited/,
    "An ExecStart= process belonging to unit UNIT has exited.",
    "The process' exit code is 'exited' and its exit status is CODE.",
  ],
  [
    /Failed with result/,
    "Unit failed",
    "The unit UNIT has entered the 'failed' state with result 'exit-code'.",
  ],
];
const journalctl: CommandFn = function* (c: Cmd): Co {
  const { sys } = c.k;
  const sd = c.k.systemd;
  // `-n 20` e `-b -1`: o valor é opcional, mas também vale separado.
  c.args.forEach((a, i) => {
    const next = c.args[i + 1] ?? "";
    if (/^(-[fnrxeamqkl]*n|--lines)$/.test(a) && /^(\+?\d+|all)$/.test(next))
      c.args.splice(i, 2, a.startsWith("--") ? `${a}=${next}` : a + next);
    else if (/^-b$|^--boot$/.test(a) && /^[-+]?\d+$/.test(next))
      c.args.splice(i, 2, a === "-b" ? a + next : `${a}=${next}`);
  });
  const o = c.opts(
    "u:fn::rxeap:b::kS:U:o:g:t:qmlNF:D:c",
    {
      "unit:": "u",
      follow: "f",
      "lines::": "n",
      reverse: "r",
      catalog: "x",
      "pager-end": "e",
      all: "a",
      "priority:": "p",
      "boot::": "b",
      dmesg: "k",
      "since:": "S",
      "until:": "U",
      "output:": "o",
      "grep:": "g",
      "case-sensitive::": "case",
      "identifier:": "t",
      quiet: "q",
      merge: "m",
      full: "l",
      "no-full": "nofull",
      "no-pager": "nopager",
      "no-tail": "notail",
      "no-hostname": "nohost",
      utc: "utc",
      "disk-usage": "usage",
      "list-boots": "boots",
      "vacuum-size:": "vacsize",
      "vacuum-time:": "vactime",
      "vacuum-files:": "vacfiles",
      rotate: "rotate",
      flush: "flush",
      sync: "sync",
      verify: "verify",
      header: "header",
      "field:": "F",
      system: "system",
      "directory:": "D",
    },
    "--user --file --root --cursor --after-cursor --show-cursor --list-catalog --setup-keys --namespace --user-unit",
  );
  const bytes = () => 8_388_608 * Math.max(1, Math.ceil(sys.journal.length / 1500)) + 8_388_608;
  const size = () => `${(bytes() / 1048576).toFixed(1)}M`;
  if (o.has("usage")) {
    c.say(`Archived and active journals take up ${size()} in the file system.`);
    return 0;
  }
  if (o.has("boots")) {
    const all = sys.journal.filter((e) => e.at >= sys.boot);
    const id = sys.uuid("boot").replace(/-/g, "");
    c.say(
      `IDX BOOT ID                          FIRST ENTRY                 LAST ENTRY\n  0 ${id} ${stamp(c, all[0]?.at ?? sys.boot)} ${stamp(c, all[all.length - 1]?.at ?? c.now)}`,
    );
    return 0;
  }
  if (["vacsize", "vactime", "vacfiles", "rotate", "flush", "sync"].some((x) => o.has(x))) {
    if (!c.root) {
      c.err("Failed to open system journal: Permission denied\n");
      return 1;
    }
    const before = sys.journal.length;
    if (o.has("vactime")) {
      const t = when(c, `-${o.get("vactime")}`);
      sys.journal = sys.journal.filter((e) => e.at >= t);
    } else if (o.has("vacsize")) {
      const max = parseSize((o.get("vacsize") as string).replace(/B$/, ""));
      if (max < bytes()) sys.journal = sys.journal.slice(-600);
    }
    const id = sys.uuid("machine").replace(/-/g, "");
    if (/vac/.test([...["vacsize", "vactime", "vacfiles"].filter((x) => o.has(x))].join()))
      c.err(
        `Vacuuming done, freed ${before > sys.journal.length ? "8.0M" : "0B"} of archived journals from /var/log/journal/${id}.\n`,
      );
    return 0;
  }
  if (o.has("verify")) {
    c.err(`PASS: /var/log/journal/${sys.uuid("machine").replace(/-/g, "")}/system.journal\n`);
    return 0;
  }
  const tz = o.has("utc") ? "UTC" : zoneOf(c);
  const units = o
    .all("u")
    .flatMap((x) => x.split(","))
    .map((n) => (n.includes("*") ? n : (sd.unit(n)?.name ?? sd.full(n))));
  let lo = 0;
  let hi = 7;
  if (o.has("p")) {
    const [a = "", b] = (o.get("p") as string).split("..");
    if (b === undefined) hi = level(c, a);
    else [lo, hi] = [level(c, a), level(c, b)].sort((x, y) => x - y) as [number, number];
  }
  const since = o.has("S") ? when(c, o.get("S") as string) : undefined;
  const until = o.has("U") ? when(c, o.get("U") as string) : undefined;
  let bootOf: number | undefined;
  if (o.has("b") || o.has("k")) {
    let v = o.get("b");
    const i = o.rest.findIndex((x) => /^-?\d+$/.test(x));
    if (o.has("b") && v === undefined && i >= 0) v = o.rest.splice(i, 1)[0];
    bootOf = Number(v ?? 0);
    if (Number.isNaN(bootOf)) c.fail(`Failed to parse boot descriptor '${v}'`);
    if (bootOf !== 0 && bootOf !== 1) {
      c.err(`Data from the specified boot is not available: No such boot ID in journal\n`);
      return 1;
    }
  }
  let re: RegExp | undefined;
  if (o.has("g")) {
    const g = o.get("g") as string;
    try {
      re = new RegExp(g, g === g.toLowerCase() ? "i" : "");
    } catch {
      c.err(`Bad pattern "${g}"\n`);
      return 1;
    }
  }
  const fields: Record<string, (e: LogEntry) => string | undefined> = {
    _PID: (e) => (e.pid === undefined ? undefined : String(e.pid)),
    _UID: (e) => String(e.uid ?? 0),
    _COMM: (e) => e.ident,
    _SYSTEMD_UNIT: (e) => (e.ident === "systemd" ? "init.scope" : e.unit),
    UNIT: (e) => (e.ident === "systemd" ? e.unit : undefined),
    SYSLOG_IDENTIFIER: (e) => e.ident,
    PRIORITY: (e) => String(e.prio),
    MESSAGE: (e) => e.msg,
    _HOSTNAME: () => sys.hostname,
    _TRANSPORT: (e) =>
      e.ident === "kernel" ? "kernel" : e.ident === "systemd" ? "journal" : "syslog",
  };
  if (o.has("F")) {
    const get = fields[o.get("F") as string];
    if (get)
      c.out(
        [...new Set(sys.journal.map(get).filter((x) => x !== undefined))]
          .map((x) => `${x}\n`)
          .join(""),
      );
    return 0;
  }
  const tests: { key: string; value: string }[] = [];
  for (const a of o.rest) {
    if (a === "+")
      c.unsupported(
        "`+` no `journalctl`",
        "Soma dois grupos de filtros.",
        "Aqui, rode um filtro por vez.",
      );
    if (a.startsWith("/")) {
      if (!c.fs.exists(a)) c.fail(`Failed to add match '${a}': No such file or directory`);
      tests.push({ key: "_COMM", value: basename(a).slice(0, 15) });
      continue;
    }
    const eq = a.indexOf("=");
    if (eq < 1) {
      c.err(`Failed to add match '${a}': Invalid argument\n`);
      return 1;
    }
    tests.push({ key: a.slice(0, eq), value: a.slice(eq + 1) });
  }
  const keep = (e: LogEntry) =>
    ownEntry(c, e) &&
    e.prio >= lo &&
    e.prio <= hi &&
    (units.length === 0 ||
      units.some((n) => e.unit === n || (n.includes("*") && matches(e.unit ?? "", [n])))) &&
    (since === undefined || e.at >= since) &&
    (until === undefined || e.at <= until) &&
    (bootOf === undefined || e.at >= sys.boot) &&
    (!o.has("k") || e.ident === "kernel") &&
    (!o.has("t") || o.all("t").includes(e.ident)) &&
    (!re || re.test(e.msg)) &&
    // Mesmo campo soma, campos diferentes combinam.
    [...new Set(tests.map((t) => t.key))].every((k) =>
      tests.some((t) => t.key === k && fields[k]?.(e) === t.value),
    );
  const fmt = o.get("o") ?? "short";
  const known =
    "short short-iso short-iso-precise short-precise short-full short-unix short-monotonic cat json json-pretty verbose with-unit".split(
      " ",
    );
  if (!known.includes(fmt)) {
    if (/^(export|json-sse|json-seq|help)$/.test(fmt))
      c.unsupported(
        `\`journalctl -o ${fmt}\``,
        "É um formato de saída do registro.",
        "Aqui, use `-o json` ou `-o short-iso`.",
      );
    c.err(`Unknown output format '${fmt}'.\n`);
    return 1;
  }
  const host = o.has("nohost") ? "" : `${sys.hostname} `;
  const show = (e: LogEntry): string => {
    const who = `${e.ident}${e.pid !== undefined ? `[${e.pid}]` : ""}: ${e.msg}`;
    const line = (f: string) => color(c, e, `${strftime(f, e.at, tz)} ${host}${who}`);
    if (fmt === "cat") return color(c, e, e.msg);
    if (fmt === "short-iso") return line("%Y-%m-%dT%H:%M:%S%:z");
    if (fmt === "short-iso-precise") return line("%Y-%m-%dT%H:%M:%S.%6N%:z");
    if (fmt === "short-precise") return line("%b %d %H:%M:%S.%6N");
    if (fmt === "short-full" || fmt === "with-unit") return line("%a %Y-%m-%d %H:%M:%S %Z");
    if (fmt === "short-unix") return line("%s.%6N");
    if (fmt === "short-monotonic")
      return color(c, e, `[${lpad(((e.at - sys.boot) / 1000).toFixed(6), 13)}] ${host}${who}`);
    if (fmt.startsWith("json") || fmt === "verbose") {
      const j: Record<string, string> = {
        __REALTIME_TIMESTAMP: `${Math.floor(e.at)}000`,
        _HOSTNAME: sys.hostname,
        PRIORITY: String(e.prio),
        SYSLOG_IDENTIFIER: e.ident,
        _TRANSPORT: fields._TRANSPORT?.(e) ?? "syslog",
        ...(e.pid !== undefined ? { _PID: String(e.pid) } : {}),
        _UID: String(e.uid ?? 0),
        ...(e.unit ? { [e.ident === "systemd" ? "UNIT" : "_SYSTEMD_UNIT"]: e.unit } : {}),
        MESSAGE: e.msg,
      };
      if (fmt === "json") return JSON.stringify(j);
      if (fmt === "json-pretty") return JSON.stringify(j, null, "\t");
      return `${strftime("%a %Y-%m-%d %H:%M:%S.%6N %Z", e.at, tz)}\n${Object.entries(j)
        .slice(1)
        .map(([k, v]) => `    ${k}=${v}`)
        .join("\n")}`;
    }
    return line("%b %d %H:%M:%S");
  };
  const full = (e: LogEntry): string => {
    if (!o.has("x") || e.ident !== "systemd" || !e.unit) return show(e);
    const hit = EXPLAIN.find(([r]) => r.test(e.msg));
    if (!hit) return show(e);
    const code = /status=(\d+)/.exec(e.msg)?.[1] ?? "1";
    const fill = (s: string) =>
      s
        .replace("UNIT", e.unit as string)
        .replace("JOB", String(1200 + (e.at % 977)))
        .replace("CODE", code);
    return `${show(e)}\n░░ Subject: ${fill(hit[1]).replace(/\.$/, "")}\n░░ Defined-By: systemd\n░░ Support: http://www.ubuntu.com/support\n░░ \n░░ ${fill(hit[1]).replace(/\.?$/, ".")}\n░░ \n░░ ${fill(hit[2])}`;
  };
  if (!readable(c) && !o.has("q"))
    c.err(
      "Hint: You are currently not seeing messages from other users and the system.\n      Users in groups 'adm', 'systemd-journal' can see all messages.\n      Pass -q to turn off this notice.\n",
    );
  let list = sys.journal.filter(keep);
  let n = o.has("n") ? o.get("n") : undefined;
  if (o.has("n") && n === undefined) {
    const i = o.rest.findIndex((x) => /^\+?\d+$|^all$/.test(x));
    n = i >= 0 ? o.rest[i] : "10";
  }
  if (n === undefined && o.has("f") && !o.has("notail")) n = "10";
  if (n === undefined && o.has("e")) n = "1000";
  if (n !== undefined && n !== "all") {
    if (!/^\+?\d+$/.test(n)) {
      c.err(`Failed to parse lines '${n}'\n`);
      return 1;
    }
    list = n.startsWith("+")
      ? list.slice(0, Number(n))
      : Number(n) === 0
        ? []
        : list.slice(-Number(n));
  }
  if (o.has("r")) list = [...list].reverse();
  const text = list.map((e) => `${full(e)}\n`).join("");
  if (!o.has("f")) {
    if (text === "") {
      if (!o.has("q")) c.say("-- No entries --");
      return re ? 1 : 0;
    }
    yield* paged(c, "journalctl", text, o.has("nopager"));
    return 0;
  }
  c.out(text);
  let seen = sys.journal.length;
  for (;;) {
    yield { t: "sleep", until: c.now + 1000 };
    if (sys.journal.length < seen) seen = 0;
    for (const e of sys.journal.slice(seen)) if (keep(e)) c.say(full(e));
    seen = sys.journal.length;
  }
};

const logger: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "t:p:isf:",
    { "tag:": "t", "priority:": "p", id: "i", stderr: "s", "file:": "f" },
    "-n -P -T -d -u -e --server --port --tcp --udp",
  );
  const text =
    o.rest.length > 0
      ? o.rest.join(" ")
      : o.has("f")
        ? c.fs.read(o.get("f") as string)
        : yield* c.stdin();
  const pr = o.get("p") ?? "user.notice";
  const [fac, lev] = pr.includes(".") ? pr.split(".") : ["user", pr];
  const prio = LEVELS.indexOf(lev === "warn" ? "warning" : lev === "error" ? "err" : (lev ?? ""));
  if (prio < 0) c.fail(`unknown priority name: ${pr}`);
  const facs =
    "kern user mail daemon auth syslog lpr news uucp cron authpriv ftp local0 local1 local2 local3 local4 local5 local6 local7".split(
      " ",
    );
  if (!facs.includes(fac as string)) c.fail(`unknown facility name: ${fac}`);
  const ident = o.get("t") ?? c.k.accounts.userName(c.p.uid);
  for (const l of text.split("\n")) {
    if (l === "") continue;
    c.k.sys.log(ident, l, { prio, uid: c.p.uid, pid: o.has("i") ? c.p.pid : undefined });
    if (o.has("s"))
      c.err(
        `<${facs.indexOf(fac as string) * 8 + prio}>${strftime("%b %d %H:%M:%S", c.now, c.k.sys.timezone)} ${ident}: ${l}\n`,
      );
  }
  return 0;
};
const cat: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("t:p:", { "identifier:": "t", "priority:": "p" }, "", { stop: true });
  const ident = o.get("t") ?? (o.rest[0] ? basename(o.rest[0]) : "cat");
  const prio = o.has("p") ? level(c, o.get("p") as string) : 6;
  let text = "";
  if (o.rest.length > 0) text = c.sync(o.rest, { capture: true }).out;
  else text = yield* c.stdin();
  for (const l of text.split("\n"))
    if (l !== "") c.k.sys.log(ident, l, { prio, uid: c.p.uid, pid: c.p.pid });
  return 0;
};

// ---------- Análise e verificação ----------
const SECTIONS: Record<string, string[]> = {
  Unit: "Description Documentation After Before Requires Wants BindsTo PartOf Conflicts OnFailure OnSuccess Requisite Upholds PropagatesReloadTo ReloadPropagatedFrom JoinsNamespaceOf RequiresMountsFor DefaultDependencies ConditionPathExists ConditionPathIsDirectory ConditionFileNotEmpty ConditionUser ConditionHost ConditionVirtualization AssertPathExists StartLimitIntervalSec StartLimitBurst StartLimitAction SourcePath AllowIsolate IgnoreOnIsolate RefuseManualStart RefuseManualStop StopWhenUnneeded CollectMode JobTimeoutSec".split(
    " ",
  ),
  Install: "WantedBy RequiredBy UpheldBy Alias Also DefaultInstance".split(" "),
  Service:
    "Type ExecStart ExecStartPre ExecStartPost ExecReload ExecStop ExecStopPost ExecCondition Restart RestartSec RestartSteps RestartMaxDelaySec RestartPreventExitStatus RestartForceExitStatus SuccessExitStatus RemainAfterExit PIDFile BusName TimeoutSec TimeoutStartSec TimeoutStopSec WatchdogSec User Group DynamicUser SupplementaryGroups WorkingDirectory RootDirectory Environment EnvironmentFile PassEnvironment UnsetEnvironment StandardInput StandardOutput StandardError SyslogIdentifier SyslogLevel KillMode KillSignal SendSIGKILL UMask Nice CPUQuota CPUWeight CPUAccounting MemoryMax MemoryHigh MemoryLow MemoryAccounting TasksMax TasksAccounting IOWeight Slice Delegate LimitNOFILE LimitNPROC LimitCORE LimitMEMLOCK OOMScoreAdjust OOMPolicy ProtectSystem ProtectHome ProtectKernelTunables ProtectKernelModules ProtectKernelLogs ProtectControlGroups ProtectClock ProtectHostname ProtectProc ProcSubset PrivateTmp PrivateDevices PrivateNetwork PrivateUsers PrivateMounts NoNewPrivileges ReadWritePaths ReadOnlyPaths InaccessiblePaths ExecPaths NoExecPaths TemporaryFileSystem BindPaths BindReadOnlyPaths CapabilityBoundingSet AmbientCapabilities SecureBits AppArmorProfile RestrictAddressFamilies RestrictNamespaces RestrictRealtime RestrictSUIDSGID LockPersonality MemoryDenyWriteExecute RemoveIPC SystemCallFilter SystemCallArchitectures SystemCallErrorNumber IPAddressAllow IPAddressDeny DevicePolicy DeviceAllow KeyringMode StateDirectory CacheDirectory LogsDirectory RuntimeDirectory ConfigurationDirectory RuntimeDirectoryMode StateDirectoryMode CacheDirectoryMode LogsDirectoryMode ConfigurationDirectoryMode RuntimeDirectoryPreserve NotifyAccess TTYPath TTYReset TTYVHangup GuessMainPID NonBlocking Sockets FileDescriptorStoreMax LoadCredential SetCredential".split(
      " ",
    ),
  Timer:
    "OnCalendar OnBootSec OnStartupSec OnActiveSec OnUnitActiveSec OnUnitInactiveSec AccuracySec RandomizedDelaySec FixedRandomDelay Persistent WakeSystem Unit RemainAfterElapse OnClockChange OnTimezoneChange".split(
      " ",
    ),
};
const analyze: CommandFn = function* (c: Cmd): Co {
  const sd = c.k.systemd;
  const o = c.opts(
    "",
    {
      "no-pager": "nopager",
      "iterations:": "iter",
      man: "man",
      "man::": "man",
      "recursive-errors:": "rec",
      system: "system",
    },
    "--user --offline --threshold --order --from-pattern --base-time --root --security-policy --json",
  );
  const [verb = "time", ...rest] = o.rest;
  if (verb === "time") {
    c.say(
      "Startup finished in 3.412s (kernel) + 9.871s (userspace) = 13.284s \ngraphical.target reached after 9.803s in userspace.",
    );
    return 0;
  }
  if (verb === "blame") {
    const known: [string, string][] = [
      ["4.107s", "unattended-upgrades.service"],
      ["2.044s", "systemd-networkd.service"],
      ["1.312s", "apparmor.service"],
      ["812ms", "systemd-udevd.service"],
      ["640ms", "ssh.service"],
      ["401ms", "rsyslog.service"],
      ["388ms", "systemd-resolved.service"],
      ["297ms", "systemd-logind.service"],
      ["180ms", "ufw.service"],
      ["122ms", "systemd-journald.service"],
    ];
    yield* paged(
      c,
      "systemd-analyze blame",
      `${known
        .filter(([, n]) => sd.unit(n))
        .map(([t, n]) => `${lpad(t, 6)} ${n}`)
        .join("\n")}\n`,
    );
    return 0;
  }
  if (verb === "critical-chain") {
    c.say(
      'The time when unit became active or started is printed after the "@" character.\nThe time the unit took to start is printed after the "+" character.\n\ngraphical.target @9.803s\n└─multi-user.target @9.802s\n  └─unattended-upgrades.service @5.694s +4.107s\n    └─network.target @5.690s\n      └─systemd-networkd.service @3.644s +2.044s\n        └─systemd-udevd.service @2.830s +812ms\n          └─sysinit.target @2.811s',
    );
    return 0;
  }
  if (verb === "calendar") {
    let code = 0;
    if (rest.length === 0) c.fail("Too few arguments.");
    const times = Number(o.get("iter") ?? 1);
    for (const [i, spec] of rest.entries()) {
      let t = nextCalendar(spec, c.now);
      if (i > 0) c.say("");
      if (t === undefined) {
        c.err(`Failed to parse calendar specification '${spec}': Invalid argument\n`);
        code = 1;
        continue;
      }
      const norm = normalCalendar(spec);
      if (norm !== spec) c.say(`  Original form: ${spec}`);
      c.say(`${lpad("Normalized form", norm === spec ? 15 : 15)}: ${norm}`);
      for (let k = 0; k < times && t !== undefined; k++) {
        c.say(
          `${lpad(k === 0 ? "Next elapse" : `Iteration #${k + 1}`, 15)}: ${stamp(c, t)}\n${lpad("From now", 15)}: ${span(t - c.now)} left`,
        );
        t = nextCalendar(spec, t);
      }
    }
    return code;
  }
  if (verb === "verify") {
    let code = 0;
    if (rest.length === 0) c.fail("Too few arguments.");
    for (const f of rest) {
      const path = f.includes("/") ? f : sd.unit(f)?.path;
      if (!path || !c.fs.exists(path)) {
        c.err(`Failed to prepare filename ${f}: No such file or directory\n`);
        code = 1;
        continue;
      }
      const name = basename(path);
      const issues = lint(c, name, path, c.fs.read(path));
      for (const s of issues) c.err(`${s.text}\n`);
      if (issues.some((s) => s.bad)) code = 1;
    }
    return code;
  }
  if (verb === "security")
    c.unsupported(
      "`systemd-analyze security`",
      "Dá uma nota de exposição a cada serviço, pelas diretivas de isolamento.",
      "Aqui, leia as diretivas com `systemctl cat serviço`.",
    );
  if (
    /^(plot|dump|dot|unit-paths|exit-status|capability|condition|syscall-filter|filesystems|cat-config|log-level|timestamp|timespan|inspect-elf|fdstore|image-policy|pcrs|srk)$/.test(
      verb,
    )
  )
    c.unsupported(
      `\`systemd-analyze ${verb}\``,
      "É um subcomando de diagnóstico do systemd.",
      "Aqui há `time`, `blame`, `critical-chain`, `calendar` e `verify`.",
    );
  c.err(`Unknown command verb '${verb}'.\n`);
  return 1;
};
function normalCalendar(spec: string): string {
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
  const s = short[spec.trim()] ?? spec.trim();
  const m = /^((?:[A-Za-z]{3,9}(?:(?:,|\.\.|-)[A-Za-z]{3,9})*)\s*)?(\S*-\S*)?\s*(\S*:\S*)?$/.exec(
    s,
  );
  if (!m) return s;
  const day = (m[1] ?? "")
    .trim()
    .replace(/[A-Za-z]+/g, (x) => (x[0] as string).toUpperCase() + x.slice(1, 3).toLowerCase())
    .replace(/-/g, "..");
  const date = m[2] ? (m[2].split("-").length === 2 ? `*-${m[2]}` : m[2]) : "*-*-*";
  const two = (x: string) => x.replace(/\d+/g, (n) => n.padStart(2, "0"));
  const step = (x: string) => two(x).replace(/\/(\d+)/g, (_, n: string) => `/${Number(n)}`);
  const tp = (m[3] ?? "00:00:00").split(":");
  if (tp.length === 2) tp.push("00");
  return `${day ? `${day} ` : ""}${date
    .split("-")
    .map((x, i) => (i === 0 ? x : step(x)))
    .join("-")} ${tp.map(step).join(":")}`;
}
/** O que o `systemd-analyze verify` aponta num arquivo de unidade. */
export function lint(
  c: Cmd,
  name: string,
  path: string,
  text: string,
): { text: string; bad: boolean }[] {
  const out: { text: string; bad: boolean }[] = [];
  let section = "";
  const seen = new Map<string, string>();
  text.split("\n").forEach((raw, i) => {
    const l = raw.trim();
    if (l === "" || /^[#;]/.test(l)) return;
    const h = /^\[(.*)\]$/.exec(l);
    if (h) {
      section = h[1] as string;
      if (!SECTIONS[section] && !/^(X-|Socket|Mount|Path|Slice|Swap|Scope|Automount)/.test(section))
        out.push({ text: `${path}:${i + 1}: Unknown section '${section}'. Ignoring.`, bad: false });
      return;
    }
    const eq = l.indexOf("=");
    if (eq < 1) {
      out.push({ text: `${path}:${i + 1}: Missing '=', ignoring line.`, bad: false });
      return;
    }
    if (section === "") {
      out.push({ text: `${path}:${i + 1}: Assignment outside of section. Ignoring.`, bad: false });
      return;
    }
    const [key, value] = [l.slice(0, eq).trim(), l.slice(eq + 1).trim()];
    if (SECTIONS[section] && !SECTIONS[section]?.includes(key))
      out.push({
        text: `${path}:${i + 1}: Unknown key '${key}' in section [${section}], ignoring.`,
        bad: false,
      });
    seen.set(`${section}.${key}`, value);
    if (
      section === "Service" &&
      key === "Restart" &&
      !/^(no|always|on-success|on-failure|on-abnormal|on-abort|on-watchdog)$/.test(value)
    )
      out.push({
        text: `${path}:${i + 1}: Failed to parse service restart specifier, ignoring: ${value}`,
        bad: false,
      });
    if (
      section === "Service" &&
      key === "Type" &&
      !/^(simple|exec|forking|oneshot|dbus|notify|notify-reload|idle)$/.test(value)
    )
      out.push({
        text: `${path}:${i + 1}: Failed to parse service type, ignoring: ${value}`,
        bad: false,
      });
    if (section === "Timer" && key === "OnCalendar" && nextCalendar(value, c.now) === undefined)
      out.push({
        text: `${path}:${i + 1}: Failed to parse calendar specification, ignoring: ${value}`,
        bad: false,
      });
    if (section === "Service" && /^Exec/.test(key) && value !== "") {
      const prog =
        value
          .replace(/^[-@+!:]+/, "")
          .replace(/^["']/, "")
          .split(/["'\s]/)[0] ?? "";
      if (prog.includes("/") && !prog.startsWith("/"))
        out.push({
          text: `${path}:${i + 1}: Neither a valid executable name nor an absolute path: ${prog}`,
          bad: true,
        });
      else if (prog.startsWith("/")) {
        const n = asRoot(c).look(prog);
        if (!n)
          out.push({
            text: `${name}: Command ${prog} is not executable: No such file or directory`,
            bad: true,
          });
        else if (!(n.mode & 0o111))
          out.push({
            text: `${name}: Command ${prog} is not executable: Permission denied`,
            bad: true,
          });
      }
    }
  });
  if (name.endsWith(".service")) {
    if (!seen.has("Service.ExecStart") && seen.get("Service.Type") !== "oneshot")
      out.push({
        text: `${name}: Service has no ExecStart=, ExecStop=, or SuccessAction=. Refusing.`,
        bad: true,
      });
    if (
      /^(always|on-success)$/.test(seen.get("Service.Restart") ?? "") &&
      seen.get("Service.Type") === "oneshot"
    )
      out.push({
        text: `${name}: Service has Restart= set to either always or on-success, which isn't allowed for Type=oneshot services. Refusing.`,
        bad: true,
      });
  }
  if (name.endsWith(".timer") && ![...seen.keys()].some((k) => /^Timer\.On/.test(k)))
    out.push({ text: `${name}: Timer unit lacks value setting. Refusing.`, bad: true });
  if (out.some((x) => x.bad))
    out.push({ text: `Unit ${name} has a bad unit file setting.`, bad: true });
  return out;
}

// ---------- Relógio e nome da máquina ----------
const timedatectl: CommandFn = (c: Cmd) => {
  const { sys } = c.k;
  const o = c.opts(
    "p:a",
    { "no-pager": "nopager", "property:": "p", value: "value", all: "a" },
    "--adjust-system-clock --monitor",
  );
  const [verb = "status", arg] = o.rest;
  const needRoot = (s: string) => {
    if (!c.root) {
      c.err(`Failed to ${s}: Interactive authentication required.\n`);
      throw new Quit(1);
    }
  };
  if (verb === "status") {
    const f = "%a %Y-%m-%d %H:%M:%S";
    c.say(
      `               Local time: ${strftime(`${f} %Z`, c.now, sys.timezone)}\n           Universal time: ${strftime(f, c.now, "UTC")} UTC\n                 RTC time: ${strftime(f, c.now, "UTC")}\n                Time zone: ${sys.zoneLink ?? "n/a"} (${strftime("%Z, %z", c.now, sys.timezone)})\nSystem clock synchronized: ${sys.ntp ? "yes" : "no"}\n              NTP service: ${sys.ntp ? "active" : "inactive"}\n          RTC in local TZ: no`,
    );
    return 0;
  }
  if (verb === "show") {
    const all: Record<string, string> = {
      Timezone: sys.zoneLink ?? "",
      LocalRTC: "no",
      CanNTP: "yes",
      NTP: sys.ntp ? "yes" : "no",
      NTPSynchronized: sys.ntp ? "yes" : "no",
      TimeUSec: stamp(c, c.now),
      RTCTimeUSec: stamp(c, c.now),
    };
    const keys = o.has("p") ? o.all("p") : Object.keys(all);
    for (const k of keys)
      if (all[k] !== undefined) c.say(`${o.has("value") ? "" : `${k}=`}${all[k]}`);
    return 0;
  }
  if (verb === "list-timezones") {
    c.say(ZONES.join("\n"));
    return 0;
  }
  if (verb === "set-timezone") {
    if (!arg || !validZone(arg)) {
      c.err(`Failed to set time zone: Invalid or not installed time zone '${arg ?? ""}'\n`);
      return 1;
    }
    needRoot("set time zone");
    const fs = asRoot(c);
    fs.write("/etc/timezone", `${arg}\n`);
    if (fs.look("/etc/localtime", false)) fs.unlink("/etc/localtime");
    fs.symlink(`/usr/share/zoneinfo/${arg}`, "/etc/localtime");
    return 0;
  }
  if (verb === "set-ntp") {
    if (!arg || !/^(true|false|yes|no|on|off|1|0)$/.test(arg)) {
      c.err(`Failed to parse boolean value '${arg ?? ""}': Invalid argument\n`);
      return 1;
    }
    needRoot("set ntp");
    sys.ntp = /^(true|yes|on|1)$/.test(arg);
    if (sys.ntp) c.k.systemd.start("systemd-timesyncd");
    else c.k.systemd.stop("systemd-timesyncd");
    return 0;
  }
  if (verb === "set-time") {
    needRoot("set time");
    if (sys.ntp) {
      c.err("Failed to set time: Automatic time synchronization is enabled\n");
      return 1;
    }
    c.unsupported(
      "`timedatectl set-time`",
      "Acerta o relógio à mão.",
      "Aqui o relógio é fixo, para a mesma aula dar sempre a mesma resposta.",
    );
  }
  if (verb === "timesync-status" || verb === "show-timesync") {
    c.say(
      `       Server: 185.125.190.57 (ntp.ubuntu.com)\nPoll interval: 34min 8s (min: 32s; max 34min 8s)\n         Leap: normal\n      Version: 4\n      Stratum: 2\n    Reference: 84A3601D\n    Precision: 1us (-25)\nRoot distance: 29.083ms (max: 5s)\n       Offset: +412us\n        Delay: 187.226ms\n       Jitter: 1.102ms\n Packet count: 131\n    Frequency: -11,843ppm`,
    );
    return 0;
  }
  c.err(`Unknown command verb '${verb}'.\n`);
  return 1;
};
const hostnamectl: CommandFn = (c: Cmd) => {
  const { sys } = c.k;
  const o = c.opts("", {
    static: "static",
    transient: "transient",
    pretty: "pretty",
    "json:": "json",
    "no-ask-password": "noask",
  });
  const [verb = "status", arg] = o.rest;
  // O nome fixo vem do /etc/hostname; o `hostname X` só muda o do kernel, até a próxima partida.
  const fixed = asRoot(c).look("/etc/hostname")?.data.trim() ?? "";
  const set = (name: string | undefined) => {
    if (!name) c.fail("Too few arguments.");
    if (!c.root) {
      c.err("Could not set static hostname: Interactive authentication required.\n");
      return 1;
    }
    if (!/^[A-Za-z0-9]([A-Za-z0-9.-]{0,62}[A-Za-z0-9])?$/.test(name)) {
      c.err(`Could not set static hostname: Invalid static hostname '${name}'\n`);
      return 1;
    }
    sys.hostname = name;
    sys.sysctl.set("kernel.hostname", name);
    asRoot(c).write("/etc/hostname", `${name}\n`);
    return 0;
  };
  if (verb === "set-hostname") return set(arg);
  if (verb === "hostname") {
    if (arg) return set(arg);
    c.say(o.has("static") ? fixed : sys.hostname);
    return 0;
  }
  if (verb !== "status") {
    if (/^(icon-name|chassis|deployment|location)$/.test(verb)) return 0;
    c.err(`Unknown command verb '${verb}'.\n`);
    return 1;
  }
  if (o.has("static") || o.has("transient")) {
    c.say(o.has("static") ? fixed : sys.hostname);
    return 0;
  }
  const rows =
    `Static hostname: ${fixed || "n/a"}\n${sys.hostname === fixed ? "" : `Transient hostname: ${sys.hostname}\n`}Icon name: computer-vm\n         Chassis: vm\n      Machine ID: ${sys.uuid("machine").replace(/-/g, "")}\n         Boot ID: ${sys.uuid("boot").replace(/-/g, "")}\n  Virtualization: kvm\nOperating System: Ubuntu 24.04 LTS\n          Kernel: Linux ${KERNEL}\n    Architecture: x86-64\n Hardware Vendor: QEMU\n  Hardware Model: Standard PC _Q35 + ICH9, 2009_\nFirmware Version: 1.16.3-debian-1.16.3-2`
      .split("\n")
      .map((l) => l.trim());
  const wide = Math.max(...rows.map((l) => l.indexOf(":")));
  c.say(rows.map((l) => " ".repeat(wide - l.indexOf(":")) + l).join("\n"));
  return 0;
};
const loginctl: CommandFn = (c: Cmd) => {
  const { sys, accounts: acc } = c.k;
  const o = c.opts("ap:n:l", {
    "no-pager": "nopager",
    "no-legend": "nolegend",
    all: "a",
    "property:": "p",
  });
  const [verb = "list-sessions", arg] = o.rest;
  const on = sys.logins.filter((l) => l.out === undefined);
  const rows = on.map((l, i) => ({ id: String(3 + i), uid: acc.user(l.user)?.uid ?? 0, ...l }));
  if (verb === "list-sessions") {
    c.say(
      `SESSION  UID USER SEAT TTY`.concat(
        "\n",
        rows
          .map((r) => `${lpad(r.id, 7)} ${lpad(String(r.uid), 4)} ${r.user} -    ${r.tty}`)
          .join("\n"),
        `\n\n${rows.length} sessions listed.`,
      ),
    );
    return 0;
  }
  if (verb === "list-users") {
    c.say(
      `${lpad("UID", 4)} USER LINGER STATE\n${[...new Map(rows.map((r) => [r.uid, r])).values()].map((r) => `${r.uid} ${r.user}  ${c.fs.look(`/var/lib/systemd/linger/${r.user}`) ? "yes" : "no"}     active`).join("\n")}`,
    );
    return 0;
  }
  if (verb === "enable-linger" || verb === "disable-linger") {
    const who = arg ?? acc.userName(c.p.uid);
    if (!acc.user(who)) c.fail(`Failed to look up user ${who}: No such process`);
    if (!c.root && acc.user(who)?.uid !== c.p.uid) {
      c.err("Could not enable linger: Interactive authentication required.\n");
      return 1;
    }
    const fs = asRoot(c);
    fs.mkdirp("/var/lib/systemd/linger");
    if (verb === "enable-linger") fs.write(`/var/lib/systemd/linger/${who}`, "");
    else if (fs.look(`/var/lib/systemd/linger/${who}`)) fs.unlink(`/var/lib/systemd/linger/${who}`);
    return 0;
  }
  if (
    /^(session-status|user-status|show-session|show-user|terminate-session|terminate-user|kill-session|kill-user|lock-session|list-seats)$/.test(
      verb,
    )
  )
    c.unsupported(
      `\`loginctl ${verb}\``,
      "Mostra ou encerra sessões abertas.",
      "Aqui, use `loginctl list-sessions`, `who` e `w`.",
    );
  c.err(`Unknown command verb '${verb}'.\n`);
  return 1;
};
const runlevel: CommandFn = (c: Cmd) => {
  c.say(`N ${c.k.sys.target === "multi-user.target" ? 3 : 5}`);
};

// ---------- logrotate ----------
interface Rule {
  globs: string[];
  o: Map<string, string>;
  post: string;
  pre: string;
  where: string;
}
const WORDS =
  "daily weekly monthly yearly hourly rotate compress nocompress delaycompress nodelaycompress missingok nomissingok notifempty ifempty create nocreate copytruncate nocopytruncate copy nocopy dateext nodateext dateformat olddir noolddir size minsize maxsize minage maxage sharedscripts nosharedscripts su shred noshred extension addextension compresscmd uncompresscmd compressext compressoptions mail nomail mailfirst maillast start dateyesterday datehourago tabooext renamecopy createolddir nocreateolddir include".split(
    " ",
  );
function parseRotate(
  c: Cmd,
  path: string,
  base: Map<string, string>,
  rules: Rule[],
  errors: string[],
) {
  const fs = c.fs;
  const lines = fs.read(path).split("\n");
  let cur: Rule | undefined;
  let script: "post" | "pre" | "skip" | undefined;
  let head = "";
  for (const [i, raw] of lines.entries()) {
    const l = raw.trim();
    if (script) {
      if (l === "endscript") script = undefined;
      else if (cur && script !== "skip") cur[script] += `${raw}\n`;
      continue;
    }
    if (l === "" || l.startsWith("#")) continue;
    if (cur && l === "}") {
      rules.push(cur);
      cur = undefined;
      continue;
    }
    if (!cur && (/^["'/]/.test(l) || head !== "")) {
      head += ` ${l}`;
      if (!l.includes("{")) continue;
      const globs = [...head.replace(/\{.*$/, "").matchAll(/"([^"]+)"|'([^']+)'|(\S+)/g)].map(
        (m) => (m[1] ?? m[2] ?? m[3]) as string,
      );
      cur = { globs, o: new Map(base), post: "", pre: "", where: path };
      head = "";
      continue;
    }
    const m = /^(\w+)(?:[\s=]+(.*))?$/.exec(l);
    const [key, value] = [m?.[1] ?? l, (m?.[2] ?? "").trim()];
    if (/^(postrotate|prerotate|firstaction|lastaction|preremove)$/.test(key)) {
      script =
        key === "prerotate"
          ? "pre"
          : key === "postrotate" || key === "lastaction"
            ? "post"
            : "skip";
      continue;
    }
    if (key === "include") {
      if (fs.isDir(value))
        for (const f of fs.readdir(value)) parseRotate(c, `${value}/${f}`, base, rules, errors);
      else if (fs.exists(value)) parseRotate(c, value, base, rules, errors);
      continue;
    }
    if (!WORDS.includes(key)) {
      errors.push(`error: ${path}:${i + 1} unknown option '${key}' -- ignoring line`);
      continue;
    }
    const to = cur?.o ?? base;
    if (/^(hourly|daily|weekly|monthly|yearly)$/.test(key)) to.set("every", key);
    else if (key === "size") {
      to.set("size", value);
      to.delete("every");
    } else if (key.startsWith("no") && key !== "notifempty") to.delete(key.slice(2));
    else if (key === "ifempty") to.delete("notifempty");
    else if (key === "rotate" && !/^-?\d+$/.test(value))
      errors.push(`error: ${path}:${i + 1} bad rotation count '${value}'`);
    else to.set(key, value);
  }
  if (cur) errors.push(`error: ${path}:${lines.length} missing end of block '}'`);
}
const logrotate: CommandFn = (c: Cmd) => {
  const o = c.opts("dfvs:m:l:", {
    debug: "d",
    force: "f",
    verbose: "v",
    "state:": "s",
    "mail:": "m",
    "log:": "l",
  });
  if (o.rest.length === 0) {
    c.err(
      "logrotate 3.21.0 - Copyright (C) 1995-2001 Red Hat, Inc.\nThis may be freely redistributed under the terms of the GNU General Public License\n\nUsage: logrotate [-dfv?] [-d|--debug] [-f|--force] [-m|--mail=command]\n        [-s|--state=statefile] [--skip-state-lock] [--wait-for-state-lock] [-v|--verbose]\n        [-l|--log=logfile] [--version] [-?|--help] [--usage] [OPTION...] <configfile>\n",
    );
    return 1;
  }
  const dry = o.has("d");
  const loud = dry || o.has("v");
  const say = (s: string) => {
    if (loud) c.err(`${s}\n`);
  };
  const rules: Rule[] = [];
  const errors: string[] = [];
  const stateFile = o.get("s") ?? "/var/lib/logrotate/status";
  if (dry)
    c.err(
      "warning: logrotate in debug mode does nothing except printing debug messages!  Consider using verbose mode (-v) instead if this is not what you want.\n\n",
    );
  for (const f of o.rest) {
    if (!c.fs.exists(f)) {
      c.err(`error: cannot stat ${f}: No such file or directory\n`);
      return 1;
    }
    say(`reading config file ${f}`);
    parseRotate(c, f, new Map([["rotate", "0"]]), rules, errors);
  }
  for (const e of errors) c.err(`${e}\n`);
  let code = errors.length > 0 ? 1 : 0;
  const state = new Map<string, number>();
  if (c.fs.exists(stateFile))
    for (const m of c.fs
      .read(stateFile)
      .matchAll(/^"(.+)" (\d+)-(\d+)-(\d+)(?:-(\d+):(\d+):(\d+))?$/gm))
      state.set(
        m[1] as string,
        Date.UTC(
          Number(m[2]),
          Number(m[3]) - 1,
          Number(m[4]),
          Number(m[5] ?? 0),
          Number(m[6] ?? 0),
          Number(m[7] ?? 0),
        ),
      );
  say("Reading state from file: ".concat(stateFile, "\n"));
  say(`Handling ${rules.length} logs`);
  const run = (script: string, args: string[]) => {
    const r = c.sync(["/bin/sh", "-c", script, "logrotate_script", ...args]);
    if (r.code !== 0) {
      c.err("error: error running non-shared postrotate script\n");
      code = 1;
    }
  };
  for (const rule of rules) {
    const has = (k: string) => rule.o.has(k);
    const keep = Math.max(0, Number(rule.o.get("rotate") ?? 0));
    const every = rule.o.get("every") ?? (has("size") ? "" : "weekly");
    say(
      `\nrotating pattern: ${rule.globs.join(" ")}  ${o.has("f") ? "forced from command line" : has("size") ? rule.o.get("size") : `after ${every === "daily" ? "1 days" : every}`} (${keep} rotations)`,
    );
    say(
      `${has("notifempty") ? "empty log files are not rotated" : "empty log files are rotated"}, old logs are removed`,
    );
    const files = rule.globs.flatMap((g) => {
      if (!/[*?[]/.test(g)) {
        if (!c.fs.exists(g) && !has("missingok")) {
          c.err(`error: stat of ${g} failed: No such file or directory\n`);
          code = 1;
        }
        return c.fs.exists(g) ? [g] : [];
      }
      const dir = dirname(g);
      return c.fs.isDir(dir)
        ? c.fs
            .readdir(dir)
            .filter((f) => matches(f, [basename(g)]))
            .map((f) => `${dir}/${f}`)
        : [];
    });
    const done: string[] = [];
    for (const f of files) {
      say(`considering log ${f}`);
      const n = c.fs.stat(f);
      const size = c.k.fs.size(n);
      const parent = c.fs.stat(dirname(f));
      if (
        !has("su") &&
        ((parent.mode & 0o002) !== 0 || ((parent.mode & 0o020) !== 0 && parent.gid !== 0))
      ) {
        c.err(
          `error: skipping "${f}" because parent directory has insecure permissions (It's world writable or writable by group which is not "root") Set "su" directive in config file to tell logrotate which user/group should be used for rotation.\n`,
        );
        code = 1;
        continue;
      }
      const last = state.get(f);
      say(`  Now: ${strftime("%Y-%m-%d %H:%M", c.now, c.k.sys.timezone)}`);
      if (last !== undefined) say(`  Last rotated at ${strftime("%Y-%m-%d %H:%M", last, "UTC")}`);
      const gap =
        { hourly: 3600, daily: 86400, weekly: 604800, monthly: 2592000, yearly: 31536000 }[every] ??
        0;
      const bySize = has("size") ? size >= parseSize(rule.o.get("size") as string) : false;
      const max = rule.o.get("maxsize");
      let go =
        o.has("f") ||
        bySize ||
        (max !== undefined && size >= parseSize(max)) ||
        (gap > 0 && last !== undefined && c.now - last >= gap * 1000);
      if (last === undefined && !go) {
        // Primeira vez: só anota a data, como o programa real.
        state.set(f, c.now);
      }
      if (go && has("notifempty") && size === 0) {
        say("  log does not need rotating (log is empty)");
        go = false;
      } else if (!go)
        say(
          `  log does not need rotating (log has ${last === undefined || gap > 0 ? "been rotated recently" : "not reached the size"})`,
        );
      if (!go) continue;
      say("  log needs rotating");
      if (dry) continue;
      const dirOf = rule.o.get("olddir")
        ? rule.o.get("olddir")?.startsWith("/")
          ? (rule.o.get("olddir") as string)
          : `${dirname(f)}/${rule.o.get("olddir")}`
        : dirname(f);
      if (!c.fs.isDir(dirOf)) {
        c.err(`error: ${rule.where}: olddir ${dirOf} does not exist -- ignoring\n`);
        code = 1;
        continue;
      }
      const base = `${dirOf}/${basename(f)}`;
      if (rule.pre) run(rule.pre, [f]);
      try {
        const dated = has("dateext")
          ? `${base}${strftime(rule.o.get("dateformat") || "-%Y%m%d", c.now, c.k.sys.timezone)}`
          : undefined;
        if (dated && (c.fs.exists(dated) || c.fs.exists(`${dated}.gz`))) {
          c.err(`error: destination ${dated} already exists, skipping rotation\n`);
          continue;
        }
        const nth = (i: number) =>
          ["", ".gz"].map((x) => `${base}.${i}${x}`).filter((x) => c.fs.exists(x));
        if (!dated) {
          for (const x of nth(keep)) c.fs.unlink(x);
          for (let i = keep - 1; i >= 1; i--)
            for (const x of nth(i))
              c.fs.rename(x, `${base}.${i + 1}${x.endsWith(".gz") ? ".gz" : ""}`);
        }
        const first = dated ?? `${base}.1`;
        const meta = { mode: n.mode & 0o7777, uid: n.uid, gid: n.gid };
        if (keep === 0) {
          if (has("copytruncate")) c.fs.write(f, "");
          else c.fs.unlink(f);
        } else if (has("copytruncate") || has("copy")) {
          c.fs.write(first, c.fs.read(f));
          Object.assign(c.fs.stat(first), meta);
          if (has("copytruncate")) c.fs.write(f, "");
        } else c.fs.rename(f, first);
        if (has("create") && !has("copytruncate") && !c.fs.exists(f)) {
          const [mode, owner, group] = (rule.o.get("create") ?? "").split(/\s+/);
          c.fs.write(f, "");
          Object.assign(c.fs.stat(f), {
            mode: mode ? Number.parseInt(mode, 8) : meta.mode,
            uid: owner ? (c.k.accounts.user(owner)?.uid ?? meta.uid) : meta.uid,
            gid: group ? (c.k.accounts.group(group)?.gid ?? meta.gid) : meta.gid,
          });
        }
        if (has("compress") && keep > 0) {
          const target = has("delaycompress") ? (dated ? undefined : `${base}.2`) : first;
          if (target && c.fs.exists(target)) {
            const src = c.fs.stat(target);
            c.fs.write(`${target}.gz`, compress("gzip", c.fs.read(target)));
            Object.assign(c.fs.stat(`${target}.gz`), {
              mode: src.mode,
              uid: src.uid,
              gid: src.gid,
            });
            c.fs.unlink(target);
          }
        }
        if (dated) {
          const old = c.fs
            .readdir(dirOf)
            .filter((x) => x.startsWith(`${basename(f)}-`))
            .sort();
          for (const x of old.slice(0, Math.max(0, old.length - keep)))
            c.fs.unlink(`${dirOf}/${x}`);
        }
      } catch (e) {
        if (!(e instanceof FsError)) throw e;
        c.err(`error: failed to rename ${f} to ${base}.1: ${e.message}\n`);
        code = 1;
        continue;
      }
      state.set(f, c.now);
      done.push(f);
      if (rule.post && !has("sharedscripts")) run(rule.post, [f]);
    }
    if (done.length > 0 && rule.post && has("sharedscripts"))
      run(rule.post, [rule.globs.join(" ")]);
  }
  if (!dry) {
    try {
      const at = (t: number) => {
        const d = new Date(t);
        return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}-${d.getUTCHours()}:${d.getUTCMinutes()}:${d.getUTCSeconds()}`;
      };
      c.fs.write(
        stateFile,
        `logrotate state -- version 2\n${[...state].map(([f, t]) => `"${f}" ${at(t)}\n`).join("")}`,
      );
    } catch (e) {
      c.err(`error: error creating stub state file ${stateFile}: ${c.why(e)}\n`);
      return 3;
    }
  }
  return code;
};

export const SERVICES: Record<string, CommandFn> = {
  systemctl,
  service,
  journalctl,
  logger,
  "rsyslog-rotate": () => 0,
  "systemd-cat": cat,
  // `Type=notify` já conta como pronto ao subir: o aviso é aceito e não muda nada.
  "systemd-notify": () => 0,
  "systemd-cgls": cgls,
  "systemd-analyze": analyze,
  timedatectl,
  hostnamectl,
  loginctl,
  runlevel,
  logrotate,
  shutdown: (c: Cmd) => power(c, "shutdown"),
  reboot: (c: Cmd) => power(c, "reboot"),
  poweroff: (c: Cmd) => power(c, "poweroff"),
  halt: (c: Cmd) => power(c, "halt"),
};
