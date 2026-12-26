// Usuários e grupos. A verdade está em /etc/passwd, /etc/shadow e /etc/group, como no Linux:
// editar o arquivo muda a máquina.
import type { Fs, Inode, Who } from "./fs";

export interface User {
  name: string;
  uid: number;
  gid: number;
  gecos: string;
  home: string;
  shell: string;
}
export interface Group {
  name: string;
  gid: number;
  members: string[];
}
export interface Shadow {
  name: string;
  hash: string;
  /** Dias desde 1970 da última troca, mínimo, máximo, aviso, inatividade, expiração. */
  rest: string[];
}
const ROOT: Who = { cwd: "/", uid: 0, gid: 0, groups: [], umask: 0o022 };

export class Accounts {
  private seen = new Map<string, { data: string; parsed: unknown }>();
  constructor(private fs: Fs) {}

  private file(path: string): Inode | undefined {
    try {
      return this.fs.find(path, ROOT).node;
    } catch {
      return undefined;
    }
  }
  private parse<T>(path: string, make: (cols: string[]) => T | null): T[] {
    const data = this.file(path)?.data ?? "";
    const old = this.seen.get(path);
    if (old && old.data === data) return old.parsed as T[];
    const out: T[] = [];
    for (const line of data.split("\n")) {
      if (line.trim() === "" || line.startsWith("#")) continue;
      const v = make(line.split(":"));
      if (v) out.push(v);
    }
    this.seen.set(path, { data, parsed: out });
    return out;
  }
  users(): User[] {
    return this.parse("/etc/passwd", (c) =>
      c.length < 7
        ? null
        : {
            name: c[0] ?? "",
            uid: Number(c[2]),
            gid: Number(c[3]),
            gecos: c[4] ?? "",
            home: c[5] ?? "/",
            shell: c[6] ?? "",
          },
    );
  }
  groups(): Group[] {
    return this.parse("/etc/group", (c) =>
      c.length < 3
        ? null
        : { name: c[0] ?? "", gid: Number(c[2]), members: (c[3] ?? "").split(",").filter(Boolean) },
    );
  }
  shadows(): Shadow[] {
    return this.parse("/etc/shadow", (c) => ({
      name: c[0] ?? "",
      hash: c[1] ?? "",
      rest: c.slice(2),
    }));
  }
  user(who: string | number): User | undefined {
    return this.users().find((u) => (typeof who === "number" ? u.uid === who : u.name === who));
  }
  group(who: string | number): Group | undefined {
    return this.groups().find((g) => (typeof who === "number" ? g.gid === who : g.name === who));
  }
  userName = (uid: number): string => this.user(uid)?.name ?? String(uid);
  groupName = (gid: number): string => this.group(gid)?.name ?? String(gid);
  /** Grupos do usuário: o primário primeiro. */
  groupsOf(u: User): number[] {
    const extra = this.groups()
      .filter((g) => g.members.includes(u.name) && g.gid !== u.gid)
      .map((g) => g.gid);
    return [u.gid, ...extra];
  }
  /** O `pam_umask`: quem tem grupo próprio cria arquivo que o grupo pode mudar. */
  umaskOf(u: User): number {
    return u.uid !== 0 && this.groupName(u.gid) === u.name ? 0o002 : 0o022;
  }
  /** Reescreve um dos arquivos de conta, linha a linha. */
  edit(path: string, change: (lines: string[]) => string[]) {
    const n = this.file(path);
    if (!n) return;
    const lines = n.data.split("\n").filter((l) => l !== "");
    n.data = change(lines)
      .map((l) => `${l}\n`)
      .join("");
    n.mtime = n.ctime = this.fs.now;
  }
  saveUser(u: User, old = u.name) {
    const line = `${u.name}:x:${u.uid}:${u.gid}:${u.gecos}:${u.home}:${u.shell}`;
    this.edit("/etc/passwd", (l) => upsert(l, old, line));
  }
  saveGroup(g: Group, old = g.name) {
    const line = `${g.name}:x:${g.gid}:${g.members.join(",")}`;
    this.edit("/etc/group", (l) => upsert(l, old, line));
    this.edit("/etc/gshadow", (l) => upsert(l, old, `${g.name}:!::${g.members.join(",")}`));
  }
  saveShadow(s: Shadow, old = s.name) {
    this.edit("/etc/shadow", (l) => upsert(l, old, [s.name, s.hash, ...s.rest].join(":")));
  }
  remove(path: string, name: string) {
    this.edit(path, (l) => l.filter((x) => !x.startsWith(`${name}:`)));
  }
}

function upsert(lines: string[], name: string, line: string): string[] {
  const i = lines.findIndex((l) => l.startsWith(`${name}:`));
  if (i < 0) return [...lines, line];
  return lines.map((l, j) => (j === i ? line : l));
}

/** "Resumo" da senha guardado em /etc/shadow: formato real, conta simplificada e fixa. */
export function hashPassword(password: string, salt: string, mix: (s: string) => string): string {
  return `$y$j9T$${salt}$${mix(`${salt}:${password}`).slice(0, 43)}`;
}
