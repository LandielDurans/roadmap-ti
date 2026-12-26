// Tab: comandos, caminhos, variáveis e o que certos comandos aceitam.
import { BUILTINS } from "./builtins";
import type { Files } from "./fs";
import { SIGNALS } from "./kernel";
import { MANUALS } from "./man";
import { PACKAGES } from "./packages";
import type { Shell } from "./shell";

const SUB: Record<string, string> = {
  systemctl:
    "cat daemon-reload disable edit enable get-default is-active is-enabled is-failed isolate list-dependencies list-sockets list-timers list-unit-files list-units mask reload restart reset-failed set-default show start status stop unmask",
  apt: "autoremove install list purge remove search show update upgrade",
  "apt-get": "autoremove clean install purge remove update upgrade",
  "apt-cache": "depends policy rdepends search show",
  ip: "address link neigh route",
  ufw: "allow app default delete deny disable enable limit logging reject reload reset status",
  timedatectl: "list-timezones set-ntp set-time set-timezone status",
  hostnamectl: "hostname set-hostname status",
  crontab: "-e -l -r",
  "systemd-analyze": "blame calendar critical-chain security time verify",
  resolvectl: "query status",
};
const KEYWORDS =
  "if then else elif fi for while until do done case esac function select time".split(" ");
/** Depois destas palavras vem outro comando. */
const PREFIX = new Set(
  "sudo time nohup xargs watch env exec command nice then do else if while until ! which type whatis".split(
    " ",
  ),
);

/** Escapa o que o shell interpretaria num nome de arquivo. */
const esc = (s: string) => s.replace(/([\s"'$`\\!&|;<>()*?[\]{}#])/g, "\\$1");
const unesc = (s: string) => s.replace(/\\(.)/g, "$1");

export function complete(
  sh: Shell,
  line: string,
  cursor: number,
): { start: number; options: string[] } {
  const text = line.slice(0, cursor);
  // Começo da palavra atual, respeitando aspas e escapes.
  let start = 0;
  let quote = "";
  const words: string[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i] as string;
    if (quote) {
      if (ch === quote) quote = "";
      else if (ch === "\\" && quote === '"') i++;
    } else if (ch === "\\") i++;
    else if (ch === '"' || ch === "'") quote = ch;
    else if (/[\s|;&()<>]/.test(ch)) {
      const w = text.slice(start, i);
      if (w !== "") words.push(w);
      if (/[|;&(]/.test(ch)) words.length = 0;
      start = i + 1;
      if (/[<>]/.test(ch)) words.push(ch);
    }
  }
  let skipped = false;
  while (words.length > 0) {
    const w = words[0] as string;
    if (!PREFIX.has(w) && !/^\w+=/.test(w) && !(skipped && w.startsWith("-"))) break;
    words.shift();
    skipped = true;
  }
  const raw = text.slice(start);
  const done = (list: Iterable<string>, from = start) => ({
    start: from,
    options: [...new Set(list)].sort(),
  });
  const names = () => sh.vars.scopes.flatMap((m) => [...m.keys()]);

  const v = /\$(\{?)(\w*)$/.exec(raw);
  if (v && quote !== "'") {
    const all = [...names(), "RANDOM", "SECONDS"].filter((n) => n.startsWith(v[2] as string));
    return done(
      all.map((n) => `$${v[1]}${n}${v[1] ? "}" : ""}`),
      start + v.index,
    );
  }
  const open = quote && raw.startsWith(quote) ? quote : "";
  const word = open ? raw.slice(1) : unesc(raw);
  const files = sh.proc.files;
  const wrap = (s: string) => (open ? open + s : esc(s));
  const pick = (list: Iterable<string>) => done([...list].filter((n) => n.startsWith(word)));

  const cmd = words[0];
  if (cmd === undefined && !word.includes("/")) {
    if (word === "") return { start, options: [] };
    const all = new Set([
      ...Object.keys(BUILTINS),
      ...KEYWORDS,
      ...sh.aliases.keys(),
      ...sh.funcs.keys(),
    ]);
    for (const dir of (sh.vars.get("PATH") ?? "").split(":"))
      for (const f of list(files, dir)) all.add(f);
    return pick([...all]);
  }
  if (cmd !== undefined && !word.includes("/") && !/^[<>]$/.test(words[words.length - 1] ?? "")) {
    const prev = words[words.length - 1] ?? "";
    const units = () => sh.k.systemd.files().map((u) => u.replace(/\.service$/, ""));
    const sub = SUB[cmd];
    if (sub && words.length === 1) return pick(sub.split(" "));
    if (cmd === "systemctl" || (cmd === "service" && words.length === 1)) return pick(units());
    if (cmd === "journalctl" && /^(-\w*u|--unit)$/.test(prev)) return pick(units());
    if (word !== "") {
      if (/^apt/.test(cmd) && /^(install|show|remove|purge|policy|depends)$/.test(words[1] ?? ""))
        return pick(PACKAGES.map((p) => p.name));
      if (cmd === "man") return pick(MANUALS.map(([n]) => n));
      if (/^(kill|killall|pkill)$/.test(cmd) && word.startsWith("-"))
        return pick(SIGNALS.slice(1).map((s) => `-${s}`));
      if (/^(su|passwd|userdel|usermod|id|chage)$/.test(cmd) && !word.startsWith("-"))
        return pick(sh.k.accounts.users().map((u) => u.name));
      if (cmd === "unalias") return pick(sh.aliases.keys());
      if (cmd === "unset" || cmd === "export") return pick(names());
    }
  }

  // Caminhos, com `~` mantido como a pessoa escreveu.
  if (word === "~") return { start, options: ["~/"] };
  const cut = word.lastIndexOf("/") + 1;
  const dir = word.slice(0, cut);
  const name = word.slice(cut);
  const real = dir === "" ? "." : dir.replace(/^~(?=\/)/, sh.vars.get("HOME") ?? "/");
  if (!files.isDir(real)) return { start, options: [] };
  const only = cmd === "cd" || cmd === "rmdir" || cmd === "pushd";
  const out: string[] = [];
  for (const f of list(files, real)) {
    if (!f.startsWith(name) || (name === "" && f.startsWith("."))) continue;
    const isDir = files.isDir(`${real}/${f}`);
    if (only && !isDir) continue;
    if (cmd === undefined && !isDir && !files.can(`${real}/${f}`, 1)) continue;
    const full = dir.startsWith("~/") && !open ? `~/${esc(dir.slice(2) + f)}` : wrap(dir + f);
    out.push(isDir ? `${full}/` : full);
  }
  return done(out);
}

function list(files: Files, dir: string): string[] {
  try {
    return files.isDir(dir) ? files.readdir(dir) : [];
  } catch {
    return [];
  }
}
