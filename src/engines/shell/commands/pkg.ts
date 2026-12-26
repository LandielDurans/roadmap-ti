// Pacotes: apt, apt-get, apt-cache, apt-mark, dpkg, dpkg-query, debsums.
import { type Cmd, type CommandFn, lpad, pad } from "../cmd";
import { basename } from "../fs";
import { type Builder, builder, elf } from "../image";
import { dpkgLog, EXTRA_FILES, filesOf, installPackage, removePackage } from "../install";
import type { Co } from "../kernel";
import { PACKAGES, type Pkg, pkgByName } from "../packages";
import { strftime } from "../time";
import { DAEMONS } from "../units";
import { dnsWorks } from "../web";
import { asRoot } from "./files";
import { regenerateHostKeys } from "./remote";

const SUITE = "noble";
const MIRROR = "http://archive.ubuntu.com/ubuntu";
/** Sem estes a máquina não funciona: o apt se recusa a tirar. */
const ESSENTIAL =
  /^(bash|coreutils|grep|sed|findutils|diffutils|tar|gzip|util-linux|bsdutils|login|libc-bin|dpkg|apt|hostname|init-system-helpers|debianutils|perl-base|ncurses-bin|systemd|mount|passwd|udev)$/;

const comp = (p: Pkg) => (p.section.startsWith("universe/") ? "universe" : "main");
const arch = (p: Pkg) =>
  /-common$|^(ansible|certbot|cowsay|debsums|lynis|bash-completion|tzdata|adduser|ca-certificates|fail2ban)$/.test(
    p.name,
  )
    ? "all"
    : "amd64";
const kb = (n: number): string =>
  n >= 1000
    ? `${(n / 1000).toFixed(n >= 100_000 ? 0 : 1).replace(/\B(?=(\d{3})+(?!\d))/g, ",")} MB`
    : `${n} kB`;
const space = (n: number): string => (n >= 10_000 ? kb(n) : `${n.toLocaleString("en-US")} kB`);
const debSize = (p: Pkg) => Math.max(4, Math.round(p.size * 0.36));

interface State {
  version: string;
  auto?: boolean;
  hold?: boolean;
  config?: boolean;
}
const state = (c: Cmd, name: string): State | undefined => {
  const s = c.k.sys.packages.get(name);
  return s && !s.config ? s : undefined;
};
/** Versão que o apt instalaria agora. */
const candidate = (c: Cmd, p: Pkg) => (c.k.sys.aptFresh && p.newer ? p.newer : p.version);
const upgradable = (c: Cmd) =>
  PACKAGES.filter(
    (p) => c.k.sys.aptFresh && p.newer && state(c, p.name) && state(c, p.name)?.version !== p.newer,
  );
/** Há alguma fonte de pacotes ligada? */
function sources(c: Cmd): boolean {
  const fs = asRoot(c);
  const files = [
    "/etc/apt/sources.list",
    ...(fs.isDir("/etc/apt/sources.list.d")
      ? fs.readdir("/etc/apt/sources.list.d").map((f) => `/etc/apt/sources.list.d/${f}`)
      : []),
  ];
  return files.some((f) => fs.look(f)?.kind === "f" && /^(Types:\s*deb|deb\s)/m.test(fs.read(f)));
}
const distance = (a: string, b: string): number => {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        (row[j] as number) + 1,
        (next[j - 1] as number) + 1,
        (row[j - 1] as number) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    row = next;
  }
  return row[b.length] as number;
};
/** Pacote do catálogo, ou a resposta certa para o que não está nele. */
function locate(c: Cmd, name: string): Pkg | undefined {
  const p = sources(c) || state(c, name) ? pkgByName(name) : undefined;
  if (p) return p;
  if (!pkgByName(name) && /^[a-z0-9][a-z0-9+.-]+$/.test(name)) {
    const near = PACKAGES.some(
      (x) => distance(x.name, name) <= 2 && Math.min(x.name.length, name.length) > 3,
    );
    if (!near)
      c.limit(
        `\`${name}\` não está no catálogo desta máquina. No Ubuntu de verdade pode existir: confira com \`apt show ${name}\` lá. Aqui, veja o que há com \`apt list\` ou \`apt search palavra\`.`,
      );
  }
  return undefined;
}
const reading = (c: Cmd, quiet: boolean) => {
  if (!quiet)
    c.say(
      "Reading package lists... Done\nBuilding dependency tree... Done\nReading state information... Done",
    );
};
const wrap = (names: string[], cols: number): string => {
  const lines: string[] = [];
  let line = " ";
  for (const n of names) {
    if (line.length + n.length + 1 > cols && line.trim()) {
      lines.push(line);
      line = " ";
    }
    line += ` ${n}`;
  }
  return lines.concat(line).join("\n");
};
const green = (c: Cmd, s: string) => (c.tty(1) ? `\x1b[32m${s}\x1b[0m` : s);
const lock = (c: Cmd): number => {
  c.err(
    "E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?\n",
  );
  return 100;
};
const entries = (c: Cmd) => 83_412 + c.k.sys.packages.size * 7;

/** Escreve no histórico que a pessoa consulta depois. */
function history(c: Cmd, b: Builder, line: string, parts: [string, string[]][]) {
  const at = strftime("%Y-%m-%d  %H:%M:%S", c.now, c.k.sys.timezone);
  const by = c.env("SUDO_USER");
  const text = parts
    .filter(([, l]) => l.length > 0)
    .map(([k, l]) => `${k}: ${l.join(", ")}\n`)
    .join("");
  if (text === "") return;
  b.files.append(
    "/var/log/apt/history.log",
    `\nStart-Date: ${at}\nCommandline: ${line}\n${by ? `Requested-By: ${by} (${c.k.accounts.user(by)?.uid})\n` : ""}${text}End-Date: ${at}\n`,
  );
}
function* download(c: Cmd, list: { p: Pkg; v: string }[], quiet: boolean): Co<boolean> {
  if (!dnsWorks(c.k)) {
    for (const [i, { p, v }] of list.entries())
      c.say(
        `Err:${i + 1} ${MIRROR} ${SUITE}/${comp(p)} amd64 ${p.name} ${arch(p)} ${v}\n  Temporary failure resolving 'archive.ubuntu.com'`,
      );
    for (const { p, v } of list)
      c.err(
        `E: Failed to fetch ${MIRROR}/pool/${comp(p)}/${p.name[0]}/${p.name}/${p.name}_${v.replace(/^\d+:/, "")}_${arch(p)}.deb  Temporary failure resolving 'archive.ubuntu.com'\n`,
      );
    c.err(
      "E: Unable to fetch some archives, maybe run apt-get update or try with --fix-missing?\n",
    );
    return false;
  }
  let n = 0;
  for (const { p, v } of list) {
    yield { t: "sleep", until: c.now + 180 };
    if (!quiet)
      c.say(
        `Get:${++n} ${MIRROR} ${SUITE}${v === p.newer ? "-updates" : ""}/${comp(p)} amd64 ${p.name} ${arch(p)} ${v} [${kb(debSize(p))}]`,
      );
  }
  const total = list.reduce((s, { p }) => s + debSize(p), 0);
  if (!quiet) c.say(`Fetched ${kb(total)} in 1s (${space(total)}/s)`);
  return true;
}
/** Sobe o serviço que o pacote trouxe, como o script de instalação faz. */
function bring(c: Cmd, p: Pkg) {
  if (!p.service || !DAEMONS[p.service]) return;
  c.k.systemd.reload();
  const unit = `${p.service}.service`;
  c.say(
    `Created symlink /etc/systemd/system/multi-user.target.wants/${unit} → /usr/lib/systemd/system/${unit}.`,
  );
  const bad = c.k.systemd.start(unit);
  if (bad)
    c.err(
      `Job for ${unit} failed because the control process exited with error code.\nSee "systemctl status ${unit}" and "journalctl -xeu ${unit}" for details.\ninvoke-rc.d: initscript ${p.service}, action "start" failed.\n`,
    );
}
const scan = (c: Cmd) =>
  c.say(
    "Scanning processes...                                                           \nScanning linux images...                                                        \n\nRunning kernel seems to be up-to-date.\n\nNo services need to be restarted.\n\nNo containers need to be restarted.\n\nNo user sessions are running outdated binaries.\n\nNo VM guests are running outdated hypervisor (qemu) binaries on this host.",
  );

/** Dependências que faltam, antes de quem precisa delas. */
function closure(c: Cmd, wanted: Pkg[]): Pkg[] {
  const out: Pkg[] = [];
  const add = (p: Pkg) => {
    if (out.includes(p)) return;
    for (const d of p.deps) {
      const x = pkgByName(d);
      if (x && !state(c, x.name)) add(x);
    }
    out.push(p);
  };
  for (const p of wanted) add(p);
  return out;
}
/** Instalados sozinhos por alguém que já foi embora. */
function orphans(c: Cmd, gone: string[] = []): string[] {
  const needed = new Set<string>();
  const walk = (name: string) => {
    for (const d of pkgByName(name)?.deps ?? [])
      if (!needed.has(d)) {
        needed.add(d);
        walk(d);
      }
  };
  for (const [name, s] of c.k.sys.packages)
    if (!s.config && !s.auto && !gone.includes(name)) walk(name);
  return [...c.k.sys.packages]
    .filter(
      ([n, s]) => s.auto && !s.config && !pkgByName(n)?.base && !needed.has(n) && !gone.includes(n),
    )
    .map(([n]) => n)
    .sort();
}

const apt: CommandFn = function* (c: Cmd): Co {
  const tool = c.name;
  const friendly = tool === "apt";
  if (c.args.includes("--version") || c.args[0] === "-v") {
    c.say("apt 2.7.14 (amd64)");
    return 0;
  }
  const o = c.opts(
    "yqsfdmuVht:o:c:",
    {
      yes: "y",
      "assume-yes": "y",
      quiet: "q",
      simulate: "s",
      "dry-run": "s",
      "just-print": "s",
      "fix-broken": "f",
      "download-only": "d",
      purge: "purge",
      "no-install-recommends": "nr",
      "install-suggests": "is",
      reinstall: "reinstall",
      "only-upgrade": "only",
      "no-upgrade": "noup",
      "allow-downgrades": "ad",
      "auto-remove": "ar",
      autoremove: "ar",
      installed: "installed",
      upgradable: "upgradable",
      upgradeable: "upgradable",
      "all-versions": "a",
      "names-only": "names",
      "fix-missing": "m",
      "with-new-pkgs": "wn",
      "show-progress": "sp",
      "no-show-upgraded": "nsu",
      "assume-no": "no",
      "target-release:": "t",
      "option:": "o",
      full: "full",
      help: "h",
    },
    "--print-uris --allow-unauthenticated --allow-remove-essential --config-file --ignore-hold --build-dep",
  );
  const [verb, ...names] = o.rest;
  if (friendly && !c.tty(1) && verb && verb !== "help")
    c.err("\nWARNING: apt does not have a stable CLI interface. Use with caution in scripts.\n\n");
  const quiet = o.all("q").length >= 2 || o.list.filter((x) => x.name === "q").length >= 2;
  const line = [tool, ...c.args].join(" ");
  const b = builder(c.k.fs);
  const { sys } = c.k;
  const sim = o.has("s");
  const held = (n: string) => sys.packages.get(n)?.hold;
  const bad = (msg: string) => {
    c.err(`E: ${msg}\n`);
    return 100;
  };
  const ask = function* (): Co<boolean> {
    if (o.has("y") || quiet) return true;
    if (o.has("no")) return false;
    const a = yield* c.ask("Do you want to continue? [Y/n] ");
    const go = a !== null && /^\s*(y.*)?$/i.test(a);
    if (!go) c.say("Abort.");
    return go;
  };
  const notUpgraded = (list: string[]) =>
    upgradable(c).filter((p) => !list.includes(p.name)).length;
  /** Tira pacotes e conta o que sobrou. */
  const remove = function* (list: Pkg[], purge: boolean): Co<number> {
    const left = orphans(
      c,
      list.map((p) => p.name),
    ).filter((n) => !list.some((p) => p.name === n));
    const auto = verb !== "autoremove" && verb !== "autopurge" && !o.has("ar");
    if (left.length > 0 && auto)
      c.say(
        `The following package${left.length > 1 ? "s were" : " was"} automatically installed and ${left.length > 1 ? "are" : "is"} no longer required:\n${wrap(left, 80)}\nUse '${c.env("SUDO_USER") ? "sudo " : ""}apt autoremove' to remove ${left.length > 1 ? "them" : "it"}.`,
      );
    const all = auto ? list : [...list, ...left.map((n) => pkgByName(n) as Pkg)];
    if (all.length > 0)
      c.say(
        `The following packages will be REMOVED:\n${wrap(all.map((p) => `${p.name}${purge ? "*" : ""}`).sort(), 80)}`,
      );
    c.say(
      `0 upgraded, 0 newly installed, ${all.length} to remove and ${notUpgraded(all.map((p) => p.name))} not upgraded.`,
    );
    if (all.length === 0) return 0;
    if (sim) {
      for (const p of all)
        c.say(`${purge ? "Purg" : "Remv"} ${p.name} [${state(c, p.name)?.version ?? p.version}]`);
      return 0;
    }
    c.say(
      `After this operation, ${space(all.reduce((s, p) => s + p.size, 0))} disk space will be freed.`,
    );
    if (!(yield* ask())) return 1;
    c.say(`(Reading database ... ${entries(c)} files and directories currently installed.)`);
    const gone: string[] = [];
    for (const p of all) {
      const v = sys.packages.get(p.name)?.version ?? p.version;
      yield { t: "sleep", until: c.now + 150 };
      if (state(c, p.name)) {
        c.say(`Removing ${p.name} (${v}) ...`);
        if (p.service && c.k.systemd.unit(`${p.service}.service`))
          c.k.systemd.stop(`${p.service}.service`);
        dpkgLog(c.k, b, `startup packages remove`);
        dpkgLog(c.k, b, `remove ${p.name}:${arch(p)} ${v} <none>`);
      }
      if (purge) {
        c.say(`Purging configuration files for ${p.name} (${v}) ...`);
        dpkgLog(c.k, b, `purge ${p.name}:${arch(p)} ${v} <none>`);
      }
      removePackage(c.k, b, p.name, purge);
      dpkgLog(
        c.k,
        b,
        `status ${purge ? "not-installed" : "config-files"} ${p.name}:${arch(p)} ${purge ? "<none>" : v}`,
      );
      gone.push(`${p.name}:amd64 (${v})`);
    }
    c.say("Processing triggers for man-db (2.12.0-4build2) ...");
    history(c, b, line, [[purge ? "Purge" : "Remove", gone]]);
    c.k.systemd.reload();
    return 0;
  };

  if (!verb || verb === "help" || o.has("h")) {
    c.say(
      "apt 2.7.14 (amd64)\nUsage: apt [options] command\n\napt is a commandline package manager and provides commands for\nsearching and managing as well as querying information about packages.\nIt provides the same functionality as the specialized APT tools,\nlike apt-get and apt-cache, but enables options more suitable for\ninteractive use by default.\n\nMost used commands:\n  list - list packages based on package names\n  search - search in package descriptions\n  show - show package details\n  install - install packages\n  reinstall - reinstall packages\n  remove - remove packages\n  autoremove - automatically remove all unused packages\n  update - update list of available packages\n  upgrade - upgrade the system by installing/upgrading packages\n  full-upgrade - upgrade the system by removing/installing/upgrading packages\n  edit-sources - edit the source information file\n  satisfy - satisfy dependency strings",
    );
    return 0;
  }
  if (verb === "update") {
    if (!c.root) {
      c.say("Reading package lists... Done");
      c.err(
        "E: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)\nE: Unable to lock directory /var/lib/apt/lists/\n",
      );
      return 100;
    }
    if (!sources(c)) {
      c.say(
        "Reading package lists... Done\nBuilding dependency tree... Done\nReading state information... Done\nAll packages are up to date.",
      );
      return 0;
    }
    if (!dnsWorks(c.k)) {
      const all: [string, string][] = [
        [MIRROR, SUITE],
        [MIRROR, `${SUITE}-updates`],
        [MIRROR, `${SUITE}-backports`],
        ["http://security.ubuntu.com/ubuntu", `${SUITE}-security`],
      ];
      for (const [i, [u, s]] of all.entries())
        c.say(
          `Err:${i + 1} ${u} ${s} InRelease\n  Temporary failure resolving '${u.split("/")[2]}'`,
        );
      c.say(
        "Reading package lists... Done\nBuilding dependency tree... Done\nReading state information... Done\nAll packages are up to date.",
      );
      for (const [u, s] of all)
        c.err(
          `W: Failed to fetch ${u}/dists/${s}/InRelease  Temporary failure resolving '${u.split("/")[2]}'\n`,
        );
      c.err(
        "W: Some index files failed to download. They have been ignored, or old ones used instead.\n",
      );
      return 0;
    }
    const get = sys.aptFresh ? "Hit" : "Get";
    const row = (n: number, u: string, s: string, size: string) =>
      c.say(`${get}:${n} ${u} ${s} InRelease${sys.aptFresh ? "" : ` [${size}]`}`);
    c.say(`Hit:1 ${MIRROR} ${SUITE} InRelease`);
    yield { t: "sleep", until: c.now + 200 };
    row(2, MIRROR, `${SUITE}-updates`, "126 kB");
    row(3, MIRROR, `${SUITE}-backports`, "126 kB");
    yield { t: "sleep", until: c.now + 200 };
    row(4, "http://security.ubuntu.com/ubuntu", `${SUITE}-security`, "126 kB");
    if (!sys.aptFresh)
      c.say(
        `Get:5 ${MIRROR} ${SUITE}-updates/main amd64 Packages [1,118 kB]\nGet:6 ${MIRROR} ${SUITE}-updates/universe amd64 Packages [1,062 kB]\nFetched 2,558 kB in 1s (2,558 kB/s)`,
      );
    sys.aptFresh = true;
    b.dir("/var/lib/apt/lists").mtime = c.now;
    const n = upgradable(c).length;
    reading(c, false);
    if (friendly)
      c.say(
        n === 0
          ? "All packages are up to date."
          : `${n} package${n > 1 ? "s" : ""} can be upgraded. Run 'apt list --upgradable' to see ${n > 1 ? "them" : "it"}.`,
      );
    return 0;
  }
  if (
    verb === "install" ||
    verb === "reinstall" ||
    verb === "upgrade" ||
    verb === "full-upgrade" ||
    verb === "dist-upgrade"
  ) {
    if (!c.root && !sim) return lock(c);
    reading(c, quiet);
    const fresh: Pkg[] = [];
    const better: Pkg[] = [];
    const again: Pkg[] = [];
    const drop: Pkg[] = [];
    const whole = verb !== "install" && verb !== "reinstall";
    let failed = false;
    if (whole) {
      c.say("Calculating upgrade... Done");
      better.push(...upgradable(c).filter((p) => !held(p.name)));
      const kept = upgradable(c).filter((p) => held(p.name));
      if (kept.length > 0)
        c.say(
          `The following packages have been kept back:\n${wrap(kept.map((p) => p.name).sort(), 80)}`,
        );
    }
    for (const raw of names) {
      if (/\.deb$/.test(raw)) {
        if (!c.fs.look(raw)) return bad(`Unsupported file ${raw} given on commandline`);
        c.limit(
          "Instalar um `.deb` avulso não funciona aqui. Os pacotes desta máquina vêm do `apt install nome`.",
        );
      }
      const [, name = "", ver] = /^([^=]+?)(?:=(.+))?$/.exec(raw) as RegExpExecArray;
      const minus = name.endsWith("-") && !pkgByName(name);
      const p = locate(c, minus ? name.slice(0, -1) : name);
      if (!p) {
        c.err(`E: Unable to locate package ${name}\n`);
        failed = true;
        continue;
      }
      if (minus) {
        if (state(c, p.name)) drop.push(p);
        continue;
      }
      if (ver && ver !== candidate(c, p) && ver !== state(c, p.name)?.version) {
        c.err(`E: Version '${ver}' for '${p.name}' was not found\n`);
        failed = true;
        continue;
      }
      const s = state(c, p.name);
      if (!s) {
        if (o.has("only"))
          c.say(`Skipping ${p.name}, it is not installed and only upgrades are requested.`);
        else fresh.push(p);
      } else if (s.version !== candidate(c, p) && !o.has("noup")) better.push(p);
      else if (o.has("reinstall") || verb === "reinstall") again.push(p);
      else {
        c.say(`${p.name} is already the newest version (${s.version}).`);
        if (s.auto) {
          if (!sim) sys.packages.set(p.name, { ...s, auto: false });
          c.say(`${p.name} set to manually installed.`);
        }
      }
    }
    if (failed) return 100;
    const list = closure(c, fresh);
    const extra = list.filter((p) => !fresh.includes(p));
    const orph = orphans(c).filter((n) => !list.some((p) => p.deps.includes(n)));
    const say = (t: string) => {
      if (!quiet) c.say(t);
    };
    if (orph.length > 0)
      say(
        `The following package${orph.length > 1 ? "s were" : " was"} automatically installed and ${orph.length > 1 ? "are" : "is"} no longer required:\n${wrap(orph, 80)}\nUse '${c.env("SUDO_USER") ? "sudo " : ""}apt autoremove' to remove ${orph.length > 1 ? "them" : "it"}.`,
      );
    const names2 = (l: Pkg[]) => wrap(l.map((p) => p.name).sort(), 80);
    if (extra.length > 0)
      say(`The following additional packages will be installed:\n${names2(extra)}`);
    if (list.length > 0) say(`The following NEW packages will be installed:\n${names2(list)}`);
    if (better.length > 0) say(`The following packages will be upgraded:\n${names2(better)}`);
    say(
      `${better.length} upgraded, ${list.length} newly installed, ${again.length > 0 ? `${again.length} reinstalled, ` : ""}${drop.length} to remove and ${notUpgraded([...better, ...list].map((p) => p.name))} not upgraded.`,
    );
    const todo = [...list, ...better, ...again].map((p) => ({ p, v: candidate(c, p) }));
    if (todo.length === 0) return drop.length > 0 ? yield* remove(drop, o.has("purge")) : 0;
    if (sim) {
      for (const { p, v } of todo)
        c.say(
          `Inst ${p.name} ${state(c, p.name) ? `[${state(c, p.name)?.version}] ` : ""}(${v} Ubuntu:24.04/${SUITE} [${arch(p)}])`,
        );
      for (const { p, v } of todo)
        c.say(`Conf ${p.name} (${v} Ubuntu:24.04/${SUITE} [${arch(p)}])`);
      return 0;
    }
    const need = todo.reduce((s, x) => s + debSize(x.p), 0);
    const grow = list.reduce((s, p) => s + p.size, 0);
    say(
      `Need to get ${kb(need)} of archives.\nAfter this operation, ${grow > 0 ? space(grow) : "0 B"} of additional disk space will be used.`,
    );
    // Como no real: só pergunta quando vai além do que a pessoa pediu.
    if ((extra.length > 0 || whole || drop.length > 0) && !(yield* ask())) return 1;
    if (!(yield* download(c, todo, quiet))) return 100;
    if (o.has("d")) {
      c.say("Download complete and in download only mode");
      return 0;
    }
    const before = entries(c);
    let first = true;
    dpkgLog(c.k, b, "startup archives unpack");
    for (const { p, v } of todo) {
      const old = state(c, p.name)?.version;
      yield { t: "sleep", until: c.now + 160 };
      if (!old) c.say(`Selecting previously unselected package ${p.name}.`);
      if (first)
        c.say(`(Reading database ... ${before} files and directories currently installed.)`);
      first = false;
      c.say(
        `Preparing to unpack .../${p.name}_${v.replace(":", "%3a")}_${arch(p)}.deb ...\nUnpacking ${p.name} (${v}) ${old ? `over (${old}) ` : ""}...`,
      );
      dpkgLog(
        c.k,
        b,
        `${old ? "upgrade" : "install"} ${p.name}:${arch(p)} ${old ?? "<none>"} ${v}`,
      );
      dpkgLog(c.k, b, `status half-installed ${p.name}:${arch(p)} ${v}`);
      dpkgLog(c.k, b, `status unpacked ${p.name}:${arch(p)} ${v}`);
    }
    dpkgLog(c.k, b, "startup packages configure");
    const done: Record<"Install" | "Upgrade" | "Reinstall", string[]> = {
      Install: [],
      Upgrade: [],
      Reinstall: [],
    };
    for (const { p, v } of todo) {
      const s = state(c, p.name);
      yield { t: "sleep", until: c.now + 160 };
      c.say(`Setting up ${p.name} (${v}) ...`);
      if (s) {
        // Troca os programas; o serviço volta com o binário novo e a configuração fica.
        installPackage(c.k, b, p, s.auto);
        sys.packages.set(p.name, { ...s, version: v });
        if (p.name === "openssh-server") c.k.systemd.start("ssh.service");
        done[s.version === v ? "Reinstall" : "Upgrade"].push(
          `${p.name}:amd64 (${s.version === v ? v : `${s.version}, ${v}`})`,
        );
      } else {
        installPackage(c.k, b, p, extra.includes(p));
        sys.packages.set(p.name, { version: v, auto: extra.includes(p) });
        bring(c, p);
        done.Install.push(`${p.name}:amd64 (${v}${extra.includes(p) ? ", automatic" : ""})`);
      }
      dpkgLog(c.k, b, `configure ${p.name}:${arch(p)} ${v} <none>`);
      dpkgLog(c.k, b, `status installed ${p.name}:${arch(p)} ${v}`);
    }
    if (list.some((p) => p.name === "nginx" || p.name === "apache2"))
      c.say("Processing triggers for ufw (0.36.2-6) ...");
    c.say("Processing triggers for man-db (2.12.0-4build2) ...");
    history(c, b, line, [
      ["Install", done.Install],
      ["Upgrade", done.Upgrade],
      ["Reinstall", done.Reinstall],
    ]);
    if (drop.length > 0) yield* remove(drop, o.has("purge"));
    if (!quiet) scan(c);
    return 0;
  }
  if (/^(remove|purge|autoremove|autopurge|auto-remove)$/.test(verb)) {
    if (!c.root && !sim) return lock(c);
    reading(c, quiet);
    const purge = verb === "purge" || verb === "autopurge" || o.has("purge");
    const list: Pkg[] = [];
    let failed = false;
    for (const name of names) {
      const p = locate(c, name);
      if (!p) {
        c.err(`E: Unable to locate package ${name}\n`);
        failed = true;
        continue;
      }
      const s = sys.packages.get(p.name);
      if (!s || (s.config && !purge)) {
        c.say(`Package '${p.name}' is not installed, so not removed`);
        continue;
      }
      if (ESSENTIAL.test(p.name)) {
        c.err(
          `WARNING: The following essential packages will be removed.\nThis should NOT be done unless you know exactly what you are doing!\n  ${p.name}\nE: Removing essential system-critical packages is not permitted. This might break the system.\n`,
        );
        return 100;
      }
      list.push(p);
      // Quem depende sai junto.
      for (const [n, x] of sys.packages)
        if (!x.config && pkgByName(n)?.deps.includes(p.name) && !list.some((y) => y.name === n))
          list.push(pkgByName(n) as Pkg);
    }
    if (failed) return 100;
    if (verb.startsWith("auto") && names.length === 0)
      list.push(...orphans(c).map((n) => pkgByName(n) as Pkg));
    return yield* remove(list, purge);
  }
  if (verb === "list") {
    if (friendly) c.say("Listing... Done");
    const globs = names.map(
      (n) =>
        new RegExp(
          `^${n
            .replace(/[.+^${}()|\\]/g, "\\$&")
            .replace(/\*/g, ".*")
            .replace(/\?/g, ".")}$`,
        ),
    );
    for (const p of [...PACKAGES].sort((a, z) => (a.name < z.name ? -1 : 1))) {
      if (globs.length > 0 && !globs.some((g) => g.test(p.name))) continue;
      const s = state(c, p.name);
      const up = s && s.version !== candidate(c, p);
      if (o.has("installed") && !s) continue;
      if (o.has("upgradable") && !up) continue;
      const v = candidate(c, p);
      const from = p.newer === v ? `${SUITE}-updates,${SUITE}-security` : SUITE;
      const tag = up
        ? `[upgradable from: ${s.version}]`
        : s
          ? `[installed${s.auto ? ",automatic" : ""}]`
          : sys.packages.get(p.name)?.config
            ? "[residual-config]"
            : "";
      const now = o.has("installed") || (s && !up);
      c.say(
        `${green(c, p.name)}/${from}${now ? ",now" : ""} ${v} ${arch(p)}${tag ? ` ${tag}` : ""}`,
      );
    }
    return 0;
  }
  if (verb === "search") {
    if (names.length === 0) return bad("You must give at least one search pattern");
    if (friendly) c.say("Sorting... Done\nFull Text Search... Done");
    const res = names.map((n) => new RegExp(n, "i"));
    for (const p of [...PACKAGES].sort((a, z) => (a.name < z.name ? -1 : 1))) {
      const text = o.has("names") || o.has("n") ? p.name : `${p.name} ${p.desc}`;
      if (!res.every((r) => r.test(text))) continue;
      if (!friendly) c.say(`${p.name} - ${p.desc}`);
      else
        c.say(
          `${green(c, p.name)}/${SUITE}${state(c, p.name) ? ",now" : ""} ${candidate(c, p)} ${arch(p)}${state(c, p.name) ? ` [installed${state(c, p.name)?.auto ? ",automatic" : ""}]` : ""}\n  ${p.desc}\n`,
        );
    }
    return 0;
  }
  if (verb === "show" || verb === "showpkg" || verb === "info") {
    if (names.length === 0) return bad("No packages found");
    let code = 0;
    for (const n of names) {
      const p = locate(c, n);
      if (!p) {
        c.err(`N: Unable to locate package ${n}\n${friendly ? "" : ""}E: No packages found\n`);
        code = 100;
        continue;
      }
      const s = state(c, p.name);
      c.say(
        `Package: ${p.name}\nVersion: ${candidate(c, p)}\nPriority: ${ESSENTIAL.test(p.name) ? "required" : "optional"}\nSection: ${p.section}\nOrigin: Ubuntu\nMaintainer: Ubuntu Developers <ubuntu-devel-discuss@lists.ubuntu.com>\nInstalled-Size: ${space(p.size)}\n${p.deps.length > 0 ? `Depends: ${p.deps.join(", ")}\n` : ""}Download-Size: ${kb(debSize(p))}\n${s ? `APT-Manual-Installed: ${s.auto ? "no" : "yes"}\n` : ""}APT-Sources: ${MIRROR} ${SUITE}/${comp(p)} amd64 Packages\nDescription: ${p.desc}\n`,
      );
    }
    return code;
  }
  if (verb === "policy") {
    if (names.length === 0)
      c.limit(
        "`apt-cache policy` sem nome lista a prioridade de cada fonte. Aqui, passe um pacote: `apt-cache policy nginx`.",
      );
    for (const n of names) {
      const p = locate(c, n);
      if (!p) {
        if (friendly) c.err(`N: Unable to locate package ${n}\n`);
        continue;
      }
      const s = state(c, p.name);
      const cand = candidate(c, p);
      const rows = [...new Set([cand, p.version])].map((v) => {
        const on = s?.version === v;
        return `${on ? " ***" : "    "} ${v} 500\n        500 ${MIRROR} ${SUITE}${v === p.newer ? "-updates" : ""}/${comp(p)} amd64 Packages${on ? "\n        100 /var/lib/dpkg/status" : ""}`;
      });
      c.say(
        `${p.name}:\n  Installed: ${s?.version ?? "(none)"}\n  Candidate: ${cand}\n  Version table:\n${rows.join("\n")}`,
      );
    }
    return 0;
  }
  if (verb === "depends" || verb === "rdepends" || verb === "madison") {
    for (const n of names) {
      const p = locate(c, n);
      if (!p) return bad("No packages found");
      if (verb === "madison")
        c.say(
          `${lpad(p.name, 10)} | ${candidate(c, p)} | ${MIRROR} ${SUITE}/${comp(p)} amd64 Packages`,
        );
      else if (verb === "depends")
        c.say([p.name, ...p.deps.map((d) => `  Depends: ${d}`)].join("\n"));
      else
        c.say(
          [
            p.name,
            "Reverse Depends:",
            ...PACKAGES.filter((x) => x.deps.includes(p.name)).map((x) => `  ${x.name}`),
          ].join("\n"),
        );
    }
    return 0;
  }
  if (verb === "pkgnames" || verb === "stats") {
    c.say(
      verb === "stats"
        ? `Total package names: ${PACKAGES.length}`
        : PACKAGES.map((p) => p.name).join("\n"),
    );
    return 0;
  }
  if (/^(clean|autoclean|auto-clean|distclean)$/.test(verb)) {
    if (!c.root)
      return bad(
        "Could not open lock file /var/cache/apt/archives/lock - open (13: Permission denied)",
      );
    if (verb !== "clean") reading(c, false);
    return 0;
  }
  if (verb === "check") {
    reading(c, false);
    return 0;
  }
  if (
    /^(edit-sources|satisfy|download|source|build-dep|changelog|moo|dselect-upgrade|indextargets|why|why-not|history)$/.test(
      verb,
    )
  ) {
    if (verb === "moo") {
      c.say(
        '                 (__) \n                 (oo) \n           /------\\/ \n          / |    ||   \n         *  /\\---/\\ \n            ~~   ~~   \n..."Have you mooed today?"...',
      );
      return 0;
    }
    c.unsupported(
      `\`${tool} ${verb}\``,
      "É um uso menos comum do apt.",
      verb === "edit-sources"
        ? "Aqui, abra `/etc/apt/sources.list.d/ubuntu.sources` com `sudo nano`."
        : "Aqui há `update`, `install`, `remove`, `purge`, `upgrade`, `autoremove`, `list`, `search`, `show` e `policy`.",
    );
  }
  return bad(`Invalid operation ${verb}`);
};
const mark: CommandFn = (c: Cmd) => {
  const [verb, ...names] = c.args;
  const { packages } = c.k.sys;
  if (verb?.startsWith("show")) {
    const want: Record<string, (s: State) => boolean> = {
      showhold: (s) => s.hold === true,
      showauto: (s) => s.auto === true,
      showmanual: (s) => !s.auto,
      showholds: (s) => s.hold === true,
    };
    const f = want[verb];
    if (f)
      for (const [n, s] of [...packages].sort(([a], [z]) => (a < z ? -1 : 1)))
        if (!s.config && f(s)) c.say(n);
    return 0;
  }
  if (!verb || !/^(hold|unhold|auto|manual)$/.test(verb)) {
    c.err(`E: Invalid operation ${verb ?? ""}\n`);
    return 100;
  }
  if (!c.root) {
    c.err(
      "E: Could not create temporary file for /var/lib/apt/extended_states - mkstemp (13: Permission denied)\nE: Failed to write temporary StateFile /var/lib/apt/extended_states\n",
    );
    return 100;
  }
  for (const n of names) {
    const p = locate(c, n);
    if (!p) {
      c.err(`E: Unable to locate package ${n}\nE: No packages found\n`);
      return 100;
    }
    const s = packages.get(p.name);
    if (!s || s.config) {
      c.say(`${p.name} was already not on hold.`);
      continue;
    }
    if (verb === "hold" || verb === "unhold") {
      const on = verb === "hold";
      c.say(
        s.hold === on || (!on && !s.hold)
          ? `${p.name} was already ${on ? "set on hold" : "not on hold"}.`
          : on
            ? `${p.name} set on hold.`
            : `Canceled hold on ${p.name}.`,
      );
      packages.set(p.name, { ...s, hold: on });
    } else {
      const on = verb === "auto";
      c.say(
        Boolean(s.auto) === on
          ? `${p.name} was already set to ${on ? "automatically" : "manually"} installed.`
          : `${p.name} set to ${on ? "automatically" : "manually"} installed.`,
      );
      packages.set(p.name, { ...s, auto: on });
    }
  }
  return 0;
};

// ---------- dpkg ----------
/** De quem é este caminho. */
export function ownerOf(c: Cmd, path: string): string[] {
  const out: string[] = [];
  const real = path.replace(/^\/(bin|sbin|lib)\//, "/usr/$1/");
  for (const [name, s] of c.k.sys.packages) {
    const p = pkgByName(name);
    if (p && !s.config && filesOf(p).includes(real)) out.push(name);
  }
  return out.sort();
}
/** Programas de um pacote que não batem com o original. */
function* altered(
  c: Cmd,
  p: Pkg,
): Generator<{ path: string; kind: "ok" | "changed" | "missing"; conf: boolean }> {
  const fs = asRoot(c);
  for (const path of filesOf(p)) {
    const conf = path.startsWith("/etc/");
    const n = fs.look(path);
    if (n?.kind === "d") continue;
    if (!n) {
      if (!path.startsWith("/usr/share/doc/")) yield { path, kind: "missing", conf };
      continue;
    }
    const want = conf
      ? EXTRA_FILES[p.name]?.[path]
      : /\/s?bin\//.test(path)
        ? elf(basename(path))
        : undefined;
    // Links (vi, editor, awk) e scripts apontam para outro lugar de propósito.
    const link = fs.look(path, false)?.kind === "l";
    yield { path, kind: want !== undefined && !link && n.data !== want ? "changed" : "ok", conf };
  }
}
const dpkg: CommandFn = function* (c: Cmd): Co {
  const query = c.name === "dpkg-query";
  const { packages } = c.k.sys;
  if (c.args[0] === "--version") {
    c.say(
      query
        ? "Debian dpkg-query package management program query tool version 1.22.6 (amd64)."
        : "Debian 'dpkg' package management program version 1.22.6 (amd64).",
    );
    return 0;
  }
  if (c.args[0] === "--print-architecture") {
    c.say("amd64");
    return 0;
  }
  const o = c.opts("lLsSprPiVWf:aCRc:I:x:", {
    list: "l",
    listfiles: "L",
    status: "s",
    search: "S",
    "print-avail": "p",
    remove: "r",
    purge: "P",
    install: "i",
    verify: "V",
    show: "W",
    "showformat:": "f",
    "get-selections": "gs",
    "set-selections": "ss",
    configure: "configure",
    pending: "a",
    audit: "C",
    unpack: "unpack",
    contents: "c",
    info: "I",
    "add-architecture": "aa",
    "print-foreign-architectures": "pf",
    "compare-versions": "cv",
    "no-pager": "np",
  });
  const names = o.rest;
  const match = (list: string[]): string[] => {
    const all = [...packages.keys()].sort();
    if (list.length === 0) return all.filter((n) => o.has("l") || !packages.get(n)?.config);
    const out: string[] = [];
    for (const n of list) {
      const re = new RegExp(
        `^${n
          .replace(/:amd64$/, "")
          .replace(/[.+^${}()|\\]/g, "\\$&")
          .replace(/\*/g, ".*")
          .replace(/\?/g, ".")}$`,
      );
      const hit = all.filter((x) => re.test(x));
      if (hit.length === 0) {
        c.err(`dpkg-query: no packages found matching ${n}\n`);
        code = 1;
      }
      out.push(...hit);
    }
    return [...new Set(out)].sort();
  };
  let code = 0;
  const none = (n: string, what = "") => {
    c.err(
      `dpkg-query: package '${n}' is not installed${what}\nUse dpkg --contents (= dpkg-deb --contents) to list archive files contents.\n`,
    );
    return 1;
  };
  if (o.has("l")) {
    const list = match(names).map((n) => ({
      n,
      s: packages.get(n) as State,
      p: pkgByName(n) as Pkg,
    }));
    if (list.length === 0) return 1;
    const wn = Math.max(14, ...list.map((x) => x.n.length));
    const wv = Math.max(12, ...list.map((x) => x.s.version.length));
    const wd = c.tty(1) ? Math.max(20, c.cols - 6 - wn - wv - 14) : 60;
    let out = `Desired=Unknown/Install/Remove/Purge/Hold\n| Status=Not/Inst/Conf-files/Unpacked/halF-conf/Half-inst/trig-aWait/Trig-pend\n|/ Err?=(none)/Reinst-required (Status,Err: uppercase=bad)\n||/ ${pad("Name", wn)} ${pad("Version", wv)} Architecture Description\n+++-${"=".repeat(wn)}-${"=".repeat(wv)}-============-${"=".repeat(wd)}\n`;
    for (const { n, s, p } of list)
      out += `${s.config ? "rc" : s.hold ? "hi" : "ii"}  ${pad(n, wn)} ${pad(s.version, wv)} ${pad(arch(p), 12)} ${p.desc.slice(0, wd)}\n`;
    c.out(out);
    return code;
  }
  if (o.has("W")) {
    const f = o.get("f") ?? ["$", "{binary:Package}\\t$", "{Version}\\n"].join("");
    for (const n of match(names)) {
      const s = packages.get(n) as State;
      const p = pkgByName(n) as Pkg;
      const v: Record<string, string> = {
        package: n,
        "binary:package": n,
        version: s.version,
        architecture: arch(p),
        status: s.config
          ? "deinstall ok config-files"
          : `${s.hold ? "hold" : "install"} ok installed`,
        "db:status-status": s.config ? "config-files" : "installed",
        "db:status-abbrev": s.config ? "rc " : "ii ",
        "installed-size": String(p.size),
        section: p.section,
        "binary:summary": p.desc,
        description: p.desc,
        maintainer: "Ubuntu Developers <ubuntu-devel-discuss@lists.ubuntu.com>",
        essential: ESSENTIAL.test(n) ? "yes" : "no",
        depends: p.deps.join(", "),
      };
      c.out(
        f
          .replace(/\$\{([^};]+)(?:;(-?\d+))?\}/g, (_, k: string, w?: string) => {
            const t = v[k.toLowerCase()] ?? "";
            return w ? (Number(w) < 0 ? pad(t, -Number(w)) : lpad(t, Number(w))) : t;
          })
          .replace(/\\n/g, "\n")
          .replace(/\\t/g, "\t"),
      );
    }
    return code;
  }
  if (o.has("gs")) {
    for (const n of match(names))
      c.say(
        `${pad(n, 47)} ${packages.get(n)?.config ? "deinstall" : packages.get(n)?.hold ? "hold" : "install"}`,
      );
    return 0;
  }
  if (o.has("L")) {
    for (const [i, n] of names.entries()) {
      const p = pkgByName(n);
      if (!p || !state(c, p.name)) {
        code = none(n);
        continue;
      }
      const all = new Set<string>(["/."]);
      for (const f of filesOf(p)) {
        const parts = f.split("/").slice(1);
        for (let j = 1; j <= parts.length; j++) all.add(`/${parts.slice(0, j).join("/")}`);
      }
      if (i > 0) c.say("");
      c.say([...all].join("\n"));
    }
    return code;
  }
  if (o.has("S")) {
    for (const n of names) {
      if (n.startsWith("/") && !/[*?[]/.test(n)) {
        const hit = ownerOf(c, n);
        const dirs =
          hit.length === 0 && c.fs.isDir(n)
            ? [...packages]
                .filter(([x]) =>
                  filesOf(pkgByName(x) as Pkg).some((f) =>
                    f.startsWith(`${n.replace(/\/$/, "")}/`),
                  ),
                )
                .map(([x]) => x)
            : [];
        if (hit.length + dirs.length === 0) {
          c.err(`dpkg-query: no path found matching pattern ${n}\n`);
          code = 1;
        } else c.say(`${[...hit, ...dirs].join(", ")}: ${n}`);
        continue;
      }
      const re = new RegExp(
        /[*?[]/.test(n)
          ? `^${n
              .replace(/[.+^${}()|\\]/g, "\\$&")
              .replace(/\*/g, ".*")
              .replace(/\?/g, ".")}$`
          : n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      );
      let any = false;
      for (const [x, s] of [...packages].sort(([a], [z]) => (a < z ? -1 : 1)))
        if (!s.config)
          for (const f of filesOf(pkgByName(x) as Pkg))
            if (re.test(f)) {
              c.say(`${x}: ${f}`);
              any = true;
            }
      if (!any) {
        c.err(`dpkg-query: no path found matching pattern *${n}*\n`);
        code = 1;
      }
    }
    return code;
  }
  if (o.has("s")) {
    for (const [i, n] of names.entries()) {
      const p = pkgByName(n);
      const s = p && packages.get(p.name);
      if (!p || !s) {
        c.err(
          `dpkg-query: package '${n}' is not installed and no information is available\nUse dpkg --info (= dpkg-deb --info) to examine archive files.\n`,
        );
        code = 1;
        continue;
      }
      if (i > 0) c.say("");
      c.say(
        `Package: ${p.name}\nStatus: ${s.config ? "deinstall ok config-files" : `${s.hold ? "hold" : "install"} ok installed`}\nPriority: ${ESSENTIAL.test(p.name) ? "required" : "optional"}\nSection: ${p.section}\nInstalled-Size: ${p.size}\nMaintainer: Ubuntu Developers <ubuntu-devel-discuss@lists.ubuntu.com>\nArchitecture: ${arch(p)}\nVersion: ${s.version}\n${p.deps.length > 0 ? `Depends: ${p.deps.join(", ")}\n` : ""}Description: ${p.desc}`,
      );
    }
    return code;
  }
  if (o.has("V")) {
    for (const n of names.length > 0
      ? names
      : [...packages].flatMap(([k, v]) => (v.config ? [] : [k])).sort()) {
      const p = pkgByName(n);
      if (!p || !state(c, p.name)) {
        c.err(`dpkg: package '${n}' is not installed\n`);
        code = 1;
        continue;
      }
      for (const x of altered(c, p)) {
        if (x.kind === "changed") c.say(`??5?????? ${x.conf ? "c" : " "} ${x.path}`);
        if (x.kind === "missing") c.say(`missing   ${x.conf ? "c" : " "} ${x.path}`);
      }
    }
    return code;
  }
  if (o.has("C") || (o.has("configure") && o.has("a"))) {
    if (o.has("configure") && !c.root) {
      c.err("dpkg: error: requested operation requires superuser privilege\n");
      return 2;
    }
    return 0;
  }
  if (o.has("aa")) {
    if (!c.root) c.err("dpkg: error: requested operation requires superuser privilege\n");
    return c.root ? 0 : 2;
  }
  if (o.has("r") || o.has("P")) {
    if (!c.root) {
      c.err("dpkg: error: requested operation requires superuser privilege\n");
      return 2;
    }
    const b = builder(c.k.fs);
    for (const n of names) {
      const p = pkgByName(n);
      const s = p && packages.get(p.name);
      if (!p || !s || (s.config && o.has("r"))) {
        c.err(`dpkg: warning: ignoring request to remove ${n} which isn't installed\n`);
        continue;
      }
      if (ESSENTIAL.test(p.name)) {
        c.err(
          `dpkg: error processing package ${p.name} (--remove):\n this is an essential package; it should not be removed\nErrors were encountered while processing:\n ${p.name}\n`,
        );
        return 1;
      }
      const user = [...packages].find(
        ([x, y]) => !y.config && pkgByName(x)?.deps.includes(p.name),
      )?.[0];
      if (user) {
        c.err(
          `dpkg: dependency problems prevent removal of ${p.name}:\n ${user} depends on ${p.name}.\n\ndpkg: error processing package ${p.name} (--${o.has("P") ? "purge" : "remove"}):\n dependency problems - not removing\nErrors were encountered while processing:\n ${p.name}\n`,
        );
        return 1;
      }
      c.say(
        `(Reading database ... ${entries(c)} files and directories currently installed.)\nRemoving ${p.name} (${s.version}) ...`,
      );
      if (p.service) c.k.systemd.stop(`${p.service}.service`);
      if (o.has("P")) c.say(`Purging configuration files for ${p.name} (${s.version}) ...`);
      removePackage(c.k, b, p.name, o.has("P"));
      dpkgLog(
        c.k,
        b,
        `${o.has("P") ? "purge" : "remove"} ${p.name}:${arch(p)} ${s.version} <none>`,
      );
      c.k.systemd.reload();
    }
    return 0;
  }
  if (o.has("i") || o.has("unpack") || o.has("c") || o.has("I") || o.has("x")) {
    const f = names[0] ?? o.get("c") ?? o.get("I");
    if (o.has("i") && !c.root) {
      c.err("dpkg: error: requested operation requires superuser privilege\n");
      return 2;
    }
    if (f && !c.fs.look(f)) {
      c.err(`dpkg: error: cannot access archive '${f}': No such file or directory\n`);
      return 2;
    }
    c.limit(
      "Esta máquina não tem arquivos `.deb` para abrir. Instale pelo catálogo: `sudo apt install nome`.",
    );
  }
  c.err(
    `${c.name}: error: need an action option\n\nType dpkg --help for help about installing and deinstalling packages [*];\nUse 'apt' or 'aptitude' for user-friendly package management;\nType dpkg -Dhelp for a list of dpkg debug flag values;\nType dpkg --force-help for a list of forcing options;\nType dpkg-deb --help for help about manipulating *.deb files;\n\nOptions marked [*] produce a lot of output - pipe it through 'less' or 'more' !\n`,
  );
  return 2;
};
const debsums: CommandFn = (c: Cmd) => {
  const o = c.opts("aecslgxr:p:", {
    all: "a",
    config: "e",
    changed: "c",
    silent: "s",
    "list-missing": "l",
  });
  const names =
    o.rest.length > 0 ? o.rest : [...c.k.sys.packages.keys()].filter((n) => state(c, n)).sort();
  let code = 0;
  for (const n of names) {
    const p = pkgByName(n);
    if (!p || !state(c, p.name)) {
      c.err(`debsums: package ${n} is not installed\n`);
      code = 1;
      continue;
    }
    for (const x of altered(c, p)) {
      if (o.has("l")) continue;
      if (x.path.startsWith("/usr/share/doc")) continue;
      if (x.conf ? !(o.has("a") || o.has("e")) : o.has("e")) continue;
      if (x.kind === "missing") {
        c.err(`debsums: missing file ${x.path} (from ${p.name} package)\n`);
        code = 2;
      } else if (x.kind === "changed") {
        code = 2;
        if (o.has("c")) c.say(x.path);
        else if (o.has("s")) c.err(`debsums: changed file ${x.path} (from ${p.name} package)\n`);
        else c.say(`${pad(x.path, 70)} FAILED`);
      } else if (!o.has("c") && !o.has("s")) c.say(`${pad(x.path, 70)}     OK`);
    }
  }
  return code;
};
const reconfigure: CommandFn = (c: Cmd) => {
  const o = c.opts("p:f:uh", { "priority:": "p", "frontend:": "f" });
  if (!c.root) {
    c.err("/usr/sbin/dpkg-reconfigure must be run as root\n");
    return 1;
  }
  const n = o.rest[0];
  if (!n) {
    c.err("Usage: dpkg-reconfigure [options] packages\n");
    return 1;
  }
  if (!state(c, n)) {
    c.err(`/usr/sbin/dpkg-reconfigure: ${n} is not installed\n`);
    return 1;
  }
  if (n === "openssh-server") {
    for (const k of regenerateHostKeys(c))
      c.say(`Creating SSH2 ${k.toUpperCase()} key; this may take some time ...`);
    return 0;
  }
  return c.unsupported(
    `\`dpkg-reconfigure ${n}\``,
    "Abre de novo as perguntas que o pacote faz na instalação.",
    n === "tzdata"
      ? "Aqui, use `sudo timedatectl set-timezone America/Sao_Paulo`."
      : n === "locales"
        ? "Aqui, edite `/etc/default/locale`."
        : n === "unattended-upgrades"
          ? "Aqui, edite `/etc/apt/apt.conf.d/20auto-upgrades`."
          : "Aqui, edite o arquivo de configuração do pacote em `/etc`.",
  );
};
const unattended: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("dvh", { debug: "d", verbose: "v", "dry-run": "n" });
  if (!c.root) {
    c.err("You need to be root to run this application\n");
    return 1;
  }
  const list = upgradable(c).filter((p) => !c.k.sys.packages.get(p.name)?.hold);
  const log = (s: string) => {
    if (o.has("d") || o.has("v")) c.say(s);
    builder(c.k.fs).files.append(
      "/var/log/unattended-upgrades/unattended-upgrades.log",
      `${strftime("%Y-%m-%d %H:%M:%S", c.now)},000 INFO ${s}\n`,
    );
  };
  asRoot(c).mkdirp("/var/log/unattended-upgrades");
  log("Starting unattended upgrades script");
  log(
    "Allowed origins are: o=Ubuntu,a=noble, o=Ubuntu,a=noble-security, o=UbuntuESMApps,a=noble-apps-security, o=UbuntuESM,a=noble-infra-security",
  );
  if (list.length === 0) {
    log("No packages found that can be upgraded unattended and no pending auto-removals");
    return 0;
  }
  log(`Packages that will be upgraded: ${list.map((p) => p.name).join(" ")}`);
  if (o.has("n")) return 0;
  const p = c.child(["apt-get", "-y", "-qq", "upgrade"]);
  if (typeof p === "number") return p;
  yield* c.wait(p);
  return p.code;
};
const repository: CommandFn = (c: Cmd) => {
  const o = c.opts("yrnLS:P:U:sc:", { yes: "y", remove: "r", "no-update": "n", list: "L" });
  if (o.has("L")) {
    c.say(
      `deb ${MIRROR}/ noble main universe restricted multiverse\ndeb ${MIRROR}/ noble-updates main universe restricted multiverse\ndeb http://security.ubuntu.com/ubuntu/ noble-security main universe restricted multiverse`,
    );
    return 0;
  }
  if (!c.root) {
    c.err("Error: must run as root\n");
    return 1;
  }
  const what = o.rest[0] ?? "";
  if (/^(universe|multiverse|restricted|main)$/.test(what)) {
    c.say(
      `Adding component(s) '${what}' to all repositories.\nThe component '${what}' is already enabled.`,
    );
    return 0;
  }
  return c.limit(
    `\`${what}\` é um repositório de terceiros, e esta máquina só tem os do Ubuntu. No servidor de verdade, confira quem publica antes de acrescentar.`,
  );
};
export const PKG: Record<string, CommandFn> = {
  apt,
  "apt-get": apt,
  "apt-cache": apt,
  "apt-mark": mark,
  dpkg,
  "dpkg-query": dpkg,
  "dpkg-reconfigure": reconfigure,
  debsums,
  "unattended-upgrade": unattended,
  "add-apt-repository": repository,
  "apt-add-repository": repository,
};
