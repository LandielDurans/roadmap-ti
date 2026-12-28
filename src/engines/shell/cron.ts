// cron: lê as tabelas do disco e roda o que vence quando o relógio virtual anda.

import { Files } from "./fs";
import type { Kernel, Proc } from "./kernel";

export interface Job {
  when: (d: Date) => boolean;
  reboot?: boolean;
  user: string;
  cmd: string;
  env: Map<string, string>;
}
const NAMES = {
  month: ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"],
  day: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"],
};
const SHORT: Record<string, string> = {
  "@hourly": "0 * * * *",
  "@daily": "0 0 * * *",
  "@midnight": "0 0 * * *",
  "@weekly": "0 0 * * 0",
  "@monthly": "0 0 1 * *",
  "@yearly": "0 0 1 1 *",
  "@annually": "0 0 1 1 *",
};
const RANGES: [string, number, number][] = [
  ["minute", 0, 59],
  ["hour", 0, 23],
  ["day-of-month", 1, 31],
  ["month", 1, 12],
  ["day-of-week", 0, 7],
];

/** Valores de um campo, ou undefined se estiver errado. */
function field(
  text: string,
  lo: number,
  hi: number,
  names?: string[],
  base = 0,
): Set<number> | undefined {
  const out = new Set<number>();
  const num = (s: string): number => {
    const i = names?.indexOf(s.toLowerCase()) ?? -1;
    return i >= 0 ? i + base : /^\d+$/.test(s) ? Number(s) : Number.NaN;
  };
  for (const part of text.split(",")) {
    const m = /^(\*|[A-Za-z0-9]+)(?:-([A-Za-z0-9]+))?(?:\/(\d+))?$/.exec(part);
    if (!m) return undefined;
    const from = m[1] === "*" ? lo : num(m[1] as string);
    const to = m[2] ? num(m[2]) : m[1] === "*" ? hi : from;
    const step = Number(m[3] ?? 1);
    if (!(from >= lo && to <= hi && from <= to) || step < 1 || (m[3] && m[1] !== "*" && !m[2]))
      return undefined;
    for (let v = from; v <= to; v += step) out.add(v);
  }
  return out;
}
/** Lê uma tabela. Os erros saem como o `crontab` real: "bad minute". */
export function parseCrontab(
  text: string,
  user?: string,
): { jobs: Job[]; errors: { line: number; msg: string }[] } {
  const jobs: Job[] = [];
  const errors: { line: number; msg: string }[] = [];
  const env = new Map<string, string>();
  for (const [i, raw] of text.split("\n").entries()) {
    const l = raw.trim();
    if (l === "" || l.startsWith("#")) continue;
    const v = /^([A-Za-z_]\w*)\s*=\s*(.*)$/.exec(l);
    if (v) {
      env.set(v[1] as string, (v[2] as string).replace(/^(["'])(.*)\1$/, "$2"));
      continue;
    }
    const bad = (msg: string) => errors.push({ line: i, msg });
    let rest = l;
    let spec = "";
    if (l.startsWith("@")) {
      const w = l.split(/\s+/)[0] as string;
      rest = l.slice(w.length).trim();
      spec = SHORT[w] ?? (w === "@reboot" ? "" : "?");
      if (spec === "?") {
        bad("bad time specifier");
        continue;
      }
    } else {
      const m = /^(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)(?:\s+([\s\S]*))?$/.exec(l);
      if (!m) {
        const n = l.split(/\s+/).length;
        const wrong = RANGES.findIndex(
          ([, lo, hi], k) =>
            k < n &&
            !field(
              l.split(/\s+/)[k] as string,
              lo,
              hi,
              k === 3 ? NAMES.month : k === 4 ? NAMES.day : undefined,
              k === 3 ? 1 : 0,
            ),
        );
        bad(`bad ${wrong >= 0 ? RANGES[wrong]?.[0] : (RANGES[n]?.[0] ?? "command")}`);
        continue;
      }
      spec = m.slice(1, 6).join(" ");
      rest = m[6] ?? "";
    }
    let who = user;
    if (who === undefined) {
      who = rest.split(/\s+/)[0] ?? "";
      rest = rest.slice(who.length).trim();
    }
    if (rest === "") {
      bad("bad command");
      continue;
    }
    // `%` vira quebra de linha: o que vem depois do primeiro é a entrada do comando.
    const cmd = rest
      .replace(/\\%/g, "\u0001")
      .replace(/%[\s\S]*$/, "")
      .split("\u0001")
      .join("%");
    const base = { user: who, cmd, env: new Map(env) };
    if (spec === "") {
      jobs.push({ ...base, reboot: true, when: () => false });
      continue;
    }
    const f = spec.split(" ");
    const sets = RANGES.map(([, lo, hi], k) =>
      field(
        f[k] as string,
        lo,
        hi,
        k === 3 ? NAMES.month : k === 4 ? NAMES.day : undefined,
        k === 3 ? 1 : 0,
      ),
    );
    const wrong = sets.findIndex((s) => !s);
    if (wrong >= 0) {
      bad(`bad ${RANGES[wrong]?.[0]}`);
      continue;
    }
    const [mi, h, dom, mon, dow] = sets as Set<number>[];
    if (dow?.has(7)) dow.add(0);
    const [starDom, starDow] = [(f[2] as string).startsWith("*"), (f[4] as string).startsWith("*")];
    jobs.push({
      ...base,
      when: (d) => {
        if (
          !mi?.has(d.getUTCMinutes()) ||
          !h?.has(d.getUTCHours()) ||
          !mon?.has(d.getUTCMonth() + 1)
        )
          return false;
        const [a, b] = [dom?.has(d.getUTCDate()) === true, dow?.has(d.getUTCDay()) === true];
        // Com os dois campos preenchidos, basta um valer.
        return starDom || starDow ? a && b : a || b;
      },
    });
  }
  return { jobs, errors };
}

export class Cron {
  private files: Files;
  private cache = new Map<string, { text: string; jobs: Job[] }>();
  constructor(private k: Kernel) {
    this.files = new Files(k.fs, () => ({ cwd: "/", uid: 0, gid: 0, groups: [], umask: 0o022 }));
  }
  private jobs(): Job[] {
    const out: Job[] = [];
    const add = (path: string, user?: string) => {
      const n = this.files.look(path);
      if (n?.kind !== "f") return;
      let hit = this.cache.get(path);
      if (!hit || hit.text !== n.data) {
        hit = { text: n.data, jobs: parseCrontab(n.data, user).jobs };
        this.cache.set(path, hit);
      }
      out.push(...hit.jobs);
    };
    add("/etc/crontab");
    // O cron ignora arquivo com ponto no nome e o que outros podem alterar.
    if (this.files.isDir("/etc/cron.d"))
      for (const f of this.files.readdir("/etc/cron.d"))
        if (
          /^[A-Za-z0-9_-]+$/.test(f) &&
          this.files.stat(`/etc/cron.d/${f}`).uid === 0 &&
          !(this.files.stat(`/etc/cron.d/${f}`).mode & 0o022)
        )
          add(`/etc/cron.d/${f}`);
    const spool = "/var/spool/cron/crontabs";
    if (this.files.isDir(spool))
      for (const u of this.files.readdir(spool))
        if (this.k.accounts.user(u)) add(`${spool}/${u}`, u);
    return out;
  }
  tick(from: number, to: number, running: boolean) {
    if (!running) return;
    const MIN = 60_000;
    // O relógio voltou: alguém acertou a data.
    const { lastRun } = this.k.sys;
    if (to < (lastRun.get("cron") ?? 0)) lastRun.delete("cron");
    let t = Math.floor(Math.max(from, lastRun.get("cron") ?? 0) / MIN) * MIN + MIN;
    if (to - t > 1440 * MIN) t = Math.floor(to / MIN) * MIN - 1440 * MIN;
    const off = this.k.sys.tzOffset() * MIN;
    for (; t <= to; t += MIN) {
      // O relógio pode andar dentro de outra espera, que já atendeu este minuto.
      lastRun.set("cron", t);
      const d = new Date(t + off);
      for (const j of this.jobs()) if (j.when(d)) this.launch(j);
    }
  }
  private launch(j: Job) {
    const { k } = this;
    const u = k.accounts.user(j.user);
    if (!u) return;
    const env = new Map([
      ["HOME", u.home],
      ["LOGNAME", u.name],
      ["PATH", "/usr/bin:/bin"],
      ["LANG", "C.UTF-8"],
      ["SHELL", "/bin/sh"],
      ["PWD", u.home],
      ...j.env,
    ]);
    const p = k.spawn(k.procs.get(1), { argv: ["/bin/sh", "-c", j.cmd], env });
    const daemon = [...k.procs.values()].find(
      (x) => x.service === "cron.service" && x.pid !== p.pid,
    );
    Object.assign(p, {
      uid: u.uid,
      ruid: u.uid,
      gid: u.gid,
      groups: k.accounts.groupsOf(u),
      tty: "?",
      pgid: p.pid,
      ppid: daemon?.pid ?? 1,
      cwd: this.files.isDir(u.home) ? u.home : "/",
    } satisfies Partial<Proc>);
    k.sys.log(
      "CRON",
      `pam_unix(cron:session): session opened for user ${u.name}(uid=${u.uid}) by ${u.name}(uid=0)`,
      { pid: p.pid - 1, unit: "cron.service" },
    );
    k.sys.log("CRON", `(${u.name}) CMD (${j.cmd})`, { pid: p.pid, unit: "cron.service" });
    const sink = { buf: "" };
    k.put(p, 0, { r: true, w: false, dev: "null" });
    k.put(p, 1, { r: false, w: true, sink });
    k.put(p, 2, { r: false, w: true, sink });
    p.task = k.loader(p, "/bin/sh", p.argv);
    p.service = undefined;
    k.finish(p);
    if (sink.buf !== "")
      k.sys.log("CRON", "(CRON) info (No MTA installed, discarding output)", {
        pid: p.pid - 1,
        unit: "cron.service",
      });
    k.sys.log("CRON", `pam_unix(cron:session): session closed for user ${u.name}`, {
      pid: p.pid - 1,
      unit: "cron.service",
    });
  }
}
