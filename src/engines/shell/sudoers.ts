// /etc/sudoers: leitura, erros de sintaxe como os do `visudo` e a decisão de quem pode o quê.
import type { Accounts, User } from "./accounts";
import { Files, FsError } from "./fs";
import { globMatch } from "./glob";

interface Item {
  not: boolean;
  v: string;
  /** Argumentos do comando; undefined aceita qualquer um. */
  args?: string;
}
export interface Spec {
  users: Item[];
  hosts: Item[];
  runas?: { users: Item[]; groups?: Item[] };
  tags: Set<string>;
  cmnd: Item;
}
export interface SudoError {
  file: string;
  line: number;
  col: number;
  msg: string;
  /** Linha do arquivo e tamanho do trecho apontado; ausente quando o erro não aponta. */
  src?: string;
  len: number;
}
export interface Sudoers {
  specs: Spec[];
  /** Opções na ordem em que aparecem, com o alvo (`Defaults:ana`). */
  defaults: { text: string; name: string; value: string | false | true; who?: string }[];
  aliases: Map<string, { kind: string; items: Item[] }>;
  errors: SudoError[];
  files: string[];
}

const TAGS =
  /^(NOPASSWD|PASSWD|NOEXEC|EXEC|SETENV|NOSETENV|LOG_INPUT|NOLOG_INPUT|LOG_OUTPUT|NOLOG_OUTPUT|FOLLOW|NOFOLLOW|MAIL|NOMAIL|INTERCEPT|NOINTERCEPT)$/;
const NEEDS_VALUE = new Set(["secure_path", "logfile", "editor", "runas_default"]);
const NUMERIC = new Set(["timestamp_timeout", "passwd_timeout", "passwd_tries", "umask"]);
const ALIAS = /^[A-Z][A-Z0-9_]*$/;

class Bad extends Error {
  constructor(
    readonly at: number,
    readonly len: number,
    message = "syntax error",
  ) {
    super(message);
  }
}

export function parseSudoers(
  files: Files,
  path = "/etc/sudoers",
  text?: string,
  /** O `sudo` recusa arquivo que outro usuário possa mudar; o `visudo` só lê. */
  refuse?: (msg: string) => void,
): Sudoers {
  const out: Sudoers = { specs: [], defaults: [], aliases: new Map(), errors: [], files: [] };
  const used: { name: string; kind: string; file: string; line: number; col: number }[] = [];
  const read = (file: string, body: string, depth: number) => {
    out.files.push(file);
    const lines = body.split("\n");
    for (let i = 0; i < lines.length; i++) {
      const first = i;
      let s = lines[i] as string;
      while (s.endsWith("\\") && i + 1 < lines.length) s = `${s.slice(0, -1)} ${lines[++i]}`;
      const include = /^\s*[@#](includedir|include)\s+(.+?)\s*$/.exec(s);
      if (include) {
        const target = include[2] as string;
        const at = target.startsWith("/") ? target : `${file.replace(/[^/]*$/, "")}${target}`;
        if (depth > 20) continue;
        if (include[1] === "includedir") {
          if (!files.isDir(at)) continue;
          for (const n of files.readdir(at))
            if (!n.includes(".") && !n.endsWith("~")) sub(`${at}/${n}`, depth);
        } else sub(at, depth, first + 1, file);
        continue;
      }
      if (/^\s*(#(?!\d)|$)/.test(s)) continue;
      try {
        line(s, file, first + 1);
      } catch (e) {
        if (!(e instanceof Bad)) throw e;
        const src = lines[first] as string;
        out.errors.push({ file, line: first + 1, col: e.at + 1, msg: e.message, src, len: e.len });
      }
    }
  };
  const sub = (file: string, depth: number, line = 0, from = "") => {
    try {
      if (files.isDir(file)) return;
      const n = files.look(file);
      if (n && refuse) {
        const why =
          n.uid !== 0
            ? `is owned by uid ${n.uid}, should be 0`
            : n.mode & 0o002
              ? "is world writable"
              : n.mode & 0o020 && n.gid !== 0
                ? `is owned by gid ${n.gid}, should be 0`
                : "";
        if (why) {
          refuse(`${file} ${why}`);
          return;
        }
      }
      read(file, files.read(file), depth + 1);
    } catch (e) {
      if (!(e instanceof FsError)) throw e;
      out.errors.push({
        file: from || file,
        line: line || 1,
        col: 1,
        msg: `unable to open ${file}: ${e.message}`,
        len: 0,
      });
    }
  };
  const line = (s: string, file: string, no: number) => {
    // Sem aspas nem barra antes, `#` abre comentário.
    const cut = /^(?:[^#"\\]|\\.|"[^"]*"|#\d|(?<=%)#)*/.exec(s)?.[0] ?? s;
    let i = 0;
    const end = cut.replace(/\s+$/, "").length;
    const ws = () => {
      while (/\s/.test(cut[i] ?? "")) i++;
    };
    const bad = (msg?: string): never => {
      ws();
      if (i >= end) throw new Bad(end, 1, msg);
      const m = /^([A-Za-z0-9_%.\-/@#]+|.)/.exec(cut.slice(i));
      throw new Bad(i, (m?.[0] ?? " ").length, msg);
    };
    const word = (re: RegExp): string => {
      ws();
      const m = re.exec(cut.slice(i));
      if (!m || m[0] === "" || i >= end) return bad();
      i += m[0].length;
      return m[0];
    };
    const is = (ch: string) => {
      ws();
      if (cut[i] !== ch) return false;
      i++;
      return true;
    };
    const items = (kind: string, re = /^(?:"[^"]*"|\\.|[^\s,:=()!\\])+/): Item[] => {
      const list: Item[] = [];
      do {
        let not = false;
        while (is("!")) not = !not;
        ws();
        const col = i + 1;
        const v = word(re).replace(/"/g, "").replace(/\\(.)/g, "$1");
        if (ALIAS.test(v) && v !== "ALL") used.push({ name: v, kind, file, line: no, col });
        list.push({ not, v });
      } while (is(","));
      return list;
    };
    const command = (): Item => {
      let not = false;
      while (is("!")) not = !not;
      ws();
      const col = i;
      if (i >= end) bad();
      const v = word(/^(?:\\.|[^\s,:=()\\])+/);
      if (ALIAS.test(v)) {
        if (v !== "ALL") used.push({ name: v, kind: "Cmnd_Alias", file, line: no, col: col + 1 });
        return { not, v };
      }
      if (!v.startsWith("/") && v !== "sudoedit" && v !== "list")
        throw new Bad(col, v.length, "expected a fully-qualified path name");
      const m = /^(?:\\.|[^,:=\\])*/.exec(cut.slice(i, end));
      const args = (m?.[0] ?? "").trim().replace(/\\(.)/g, "$1");
      i += (m?.[0] ?? "").length;
      return { not, v: v.replace(/\\(.)/g, "$1"), args: args === "" ? undefined : args };
    };
    ws();
    const alias = /^(User|Runas|Host|Cmnd|Cmd)_Alias(?=\s)/.exec(cut.slice(i));
    if (alias) {
      i += alias[0].length;
      const kind = alias[0].replace("Cmd_", "Cmnd_");
      do {
        const name = word(/^[A-Z][A-Z0-9_]*(?![a-z])/);
        if (!is("=")) bad();
        let list: Item[] = [];
        if (kind === "Cmnd_Alias") {
          do {
            list.push(command());
          } while (is(","));
        } else list = items(kind);
        out.aliases.set(name, { kind, items: list });
      } while (is(":"));
      ws();
      if (i < end) bad();
      return;
    }
    const defaults = /^Defaults(?:([:>@!])(\S+))?(?=\s|$)/.exec(cut.slice(i));
    if (defaults) {
      i += defaults[0].length;
      do {
        let on = true;
        while (is("!")) on = !on;
        ws();
        const at = i;
        const name = word(/^[a-z_]+/);
        ws();
        const op = /^(\+=|-=|=)/.exec(cut.slice(i))?.[0];
        let value: string | boolean = on;
        if (op) {
          i += op.length;
          ws();
          const from = i;
          const raw = word(/^(?:"(?:\\.|[^"\\])*"|(?:\\.|[^\s,\\])+)/);
          value = raw.replace(/^"([\s\S]*)"$/, "$1");
          if (NUMERIC.has(name) && !/^-?\d+(\.\d+)?$/.test(value)) {
            out.errors.push({
              file,
              line: no,
              col: from + 1,
              msg: `value "${value}" is invalid for option "${name}"`,
              len: 0,
            });
            continue;
          }
        } else if (on && (NEEDS_VALUE.has(name) || NUMERIC.has(name))) {
          out.errors.push({
            file,
            line: no,
            col: i + 1,
            msg: `no value specified for "${name}"`,
            len: 0,
          });
          continue;
        }
        const text = cut.slice(at, i).trim().replace(/"/g, "").replace(/:/g, "\\:");
        out.defaults.push({
          text: `${on ? "" : "!"}${text}`,
          name,
          value,
          who: defaults[1] === ":" ? defaults[2] : undefined,
        });
      } while (is(","));
      ws();
      if (i < end) bad();
      return;
    }
    const users = items("User_Alias");
    do {
      const hosts = items("Host_Alias");
      if (!is("=")) bad();
      let runas: Spec["runas"];
      let tags = new Set<string>();
      do {
        if (is("(")) {
          runas = { users: [] };
          ws();
          if (cut[i] !== ":" && cut[i] !== ")") runas.users = items("Runas_Alias");
          if (is(":")) {
            ws();
            runas.groups = cut[i] === ")" ? [] : items("Runas_Alias");
          }
          if (!is(")")) bad();
        }
        for (;;) {
          ws();
          const tag = /^([A-Z_]+)\s*:/.exec(cut.slice(i));
          if (!tag || !TAGS.test(tag[1] as string)) break;
          i += tag[0].length;
          tags = new Set(tags);
          const name = tag[1] as string;
          tags.delete(name.startsWith("NO") ? name.slice(2) : `NO${name}`);
          tags.add(name);
        }
        out.specs.push({ users, hosts, runas, tags, cmnd: command() });
      } while (is(","));
      ws();
    } while (is(":"));
    if (i < end) bad();
  };
  if (text !== undefined) read(path, text, 0);
  else sub(path, -1);
  for (const u of used)
    if (!out.aliases.has(u.name))
      out.errors.push({
        file: u.file,
        line: u.line,
        col: u.col,
        msg: `${u.kind} "${u.name}" referenced but not defined`,
        len: -1,
      });
  return out;
}
/** O texto que o `visudo` e o `sudo` mostram para um erro. */
export function showError(e: SudoError): string {
  const head = `${e.file}:${e.line}:${e.col}: ${e.msg}`;
  if (e.src === undefined) return head;
  const pad = e.src.slice(0, e.col - 1).replace(/[^\t]/g, " ");
  return `${head}\n${e.src}\n${pad}^${"~".repeat(Math.max(0, e.len - 1))}`;
}
/** Só erro de sintaxe reprova o arquivo; apelido sem definição é aviso. */
export const fatal = (s: Sudoers) => s.errors.filter((e) => e.len >= 0);

export interface Verdict {
  allowed: boolean;
  /** Aparece em alguma regra desta máquina. */
  known: boolean;
  nopasswd: boolean;
  setenv: boolean;
  /** A regra que decidiu traz o caminho do programa, e não `ALL`. */
  byPath: boolean;
}
/** Quem decide é a última regra que casa. */
export function judge(
  s: Sudoers,
  acc: Accounts,
  who: User,
  groups: readonly number[],
  host: string,
  run?: { user: User; group?: string; path: string; args: string },
): Verdict {
  const has = (list: Item[], test: (v: string) => boolean, depth = 0): boolean | undefined => {
    let r: boolean | undefined;
    for (const it of list) {
      let hit: boolean | undefined = it.v === "ALL" || undefined;
      const a = s.aliases.get(it.v);
      if (hit === undefined && a && depth < 10) hit = has(a.items, test, depth + 1);
      else if (hit === undefined) hit = test(it.v) || undefined;
      if (hit !== undefined) r = hit !== it.not;
    }
    return r;
  };
  const isUser = (u: User, gids: readonly number[]) => (v: string) =>
    v.startsWith("%#")
      ? gids.includes(Number(v.slice(2)))
      : v.startsWith("%")
        ? gids.some((g) => acc.groupName(g) === v.slice(1))
        : v.startsWith("#")
          ? Number(v.slice(1)) === u.uid
          : v === u.name;
  const verdict: Verdict = {
    allowed: false,
    known: false,
    nopasswd: false,
    setenv: false,
    byPath: false,
  };
  for (const spec of s.specs) {
    if (!has(spec.users, isUser(who, groups))) continue;
    if (!has(spec.hosts, (v) => v === host || v === "localhost" || globMatch(v, host))) continue;
    verdict.known = true;
    if (!run) {
      if (spec.tags.has("NOPASSWD")) verdict.nopasswd = true;
      continue;
    }
    const ru = spec.runas?.users;
    const target = isUser(run.user, acc.groupsOf(run.user));
    const okUser =
      ru === undefined
        ? run.user.uid === 0
        : ru.length === 0
          ? run.user.uid === who.uid
          : has(ru, target);
    if (!okUser && !(run.group && spec.runas?.groups)) continue;
    if (run.group) {
      const g = run.group;
      const own = acc.groupsOf(run.user).some((x) => acc.groupName(x) === g);
      if (!own && !has(spec.runas?.groups ?? [], (v) => v === g)) continue;
    }
    const cmd = matchCommand(s, spec.cmnd, run.path, run.args, 0);
    if (cmd === undefined) continue;
    verdict.allowed = cmd;
    verdict.byPath = spec.cmnd.v !== "ALL";
    verdict.nopasswd = spec.tags.has("NOPASSWD");
    verdict.setenv =
      spec.tags.has("SETENV") || (spec.cmnd.v === "ALL" && !spec.tags.has("NOSETENV"));
  }
  return verdict;
}
function matchCommand(
  s: Sudoers,
  it: Item,
  path: string,
  args: string,
  depth: number,
): boolean | undefined {
  const a = s.aliases.get(it.v);
  if (it.v === "ALL") return !it.not;
  if (a && depth < 10) {
    let r: boolean | undefined;
    for (const x of a.items) r = matchCommand(s, x, path, args, depth + 1) ?? r;
    return r === undefined ? undefined : r !== it.not;
  }
  const same = (p: string) => p.replace(/^\/(s?bin)\//, "/usr/$1/");
  const pathOk = it.v.endsWith("/")
    ? same(path).startsWith(same(it.v)) && !same(path).slice(same(it.v).length).includes("/")
    : globMatch(same(it.v), same(path));
  if (!pathOk) return undefined;
  const argsOk =
    it.args === undefined || (it.args === '""' ? args === "" : globMatch(it.args, args));
  return argsOk ? !it.not : undefined;
}
const showItem = (i: Item) =>
  `${i.not ? "!" : ""}${i.v}${i.args === undefined ? "" : ` ${i.args}`}`;
/** As linhas de `sudo -l`. */
export function rulesFor(
  s: Sudoers,
  acc: Accounts,
  who: User,
  groups: readonly number[],
  host: string,
): string[] {
  const out: string[] = [];
  // O `sudo -l` mostra o que cada apelido (`Cmnd_Alias`, `Runas_Alias`) quer dizer.
  const show = (it: Item, depth = 0): string => {
    const a = s.aliases.get(it.v);
    if (!a || depth > 9) return showItem(it);
    return a.items.map((x) => show({ ...x, not: x.not !== it.not }, depth + 1)).join(", ");
  };
  const solo: Sudoers = { ...s };
  let last: Spec | undefined;
  for (const spec of s.specs) {
    solo.specs = [spec];
    if (!judge(solo, acc, who, groups, host).known) continue;
    const r = spec.runas;
    const users = r === undefined ? "root" : r.users.map((x) => show(x)).join(", ") || who.name;
    const as = `(${users}${r?.groups?.length ? ` : ${r.groups.map((x) => show(x)).join(", ")}` : ""})`;
    const cmnd = `${[...spec.tags].map((t) => `${t}: `).join("")}${show(spec.cmnd)}`;
    // Comandos da mesma regra ficam na mesma linha.
    if (
      last &&
      last.users === spec.users &&
      last.hosts === spec.hosts &&
      last.runas === spec.runas
    ) {
      const same = [...last.tags].join() === [...spec.tags].join();
      out[out.length - 1] += `, ${same ? show(spec.cmnd) : cmnd}`;
    } else out.push(`    ${as} ${cmnd}`);
    last = spec;
  }
  return out;
}
/** Valor final de uma opção `Defaults` para este usuário. */
export function setting(s: Sudoers, name: string, user: string): string | boolean | undefined {
  let v: string | boolean | undefined;
  for (const d of s.defaults) if (d.name === name && (!d.who || d.who === user)) v = d.value;
  return v;
}
export const rootFiles = (files: Files) =>
  new Files(files.fs, () => ({ cwd: "/", uid: 0, gid: 0, groups: [], umask: 0o022 }));
