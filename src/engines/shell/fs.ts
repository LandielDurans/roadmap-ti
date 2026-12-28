// Sistema de arquivos em memória: inodes, links, permissões POSIX, ACL, montagens.
import { byteLen } from "./bytes";

export const ERRNO = {
  ENOENT: "No such file or directory",
  EACCES: "Permission denied",
  EPERM: "Operation not permitted",
  EEXIST: "File exists",
  ENOTDIR: "Not a directory",
  EISDIR: "Is a directory",
  ENOTEMPTY: "Directory not empty",
  ELOOP: "Too many levels of symbolic links",
  EROFS: "Read-only file system",
  EBUSY: "Device or resource busy",
  EINVAL: "Invalid argument",
  ENOSPC: "No space left on device",
  EXDEV: "Invalid cross-device link",
  ETXTBSY: "Text file busy",
  ENXIO: "No such device or address",
  ENAMETOOLONG: "File name too long",
  ENOEXEC: "Exec format error",
} as const;
export type Errno = keyof typeof ERRNO;

export class FsError extends Error {
  constructor(
    readonly errno: Errno,
    readonly path = "",
  ) {
    super(ERRNO[errno]);
  }
}

export type Kind = "f" | "d" | "l" | "c" | "b" | "p" | "s";
export interface Acl {
  users: Map<number, number>;
  groups: Map<number, number>;
  /** Permissão do grupo dono; com ACL, os bits de grupo do modo guardam a máscara. */
  group: number;
}
export interface Inode {
  ino: number;
  kind: Kind;
  mode: number;
  uid: number;
  gid: number;
  atime: number;
  mtime: number;
  ctime: number;
  nlink: number;
  /** Conteúdo do arquivo ou alvo do link. */
  data: string;
  kids?: Map<string, number>;
  /** Arquivo esparso (só zeros) ou programa: tamanho declarado no lugar do conteúdo. */
  size?: number;
  /** Conteúdo gerado na leitura (/proc, /sys). */
  dyn?: string;
  /** Escrita que muda o sistema (/proc/sys). */
  rdev?: [number, number];
  acl?: Acl;
  /** ACL padrão, herdada por quem nasce na pasta. */
  dacl?: Acl & { user: number; other: number };
  caps?: string;
  /** Atributos do ext4: "i" imutável, "a" só acrescenta. */
  attrs?: string;
  /** Último caminho de um arquivo já apagado: quem o mantém aberto ainda ocupa o disco. */
  was?: string;
}

export interface Mount {
  /** Inode da pasta coberta (0 para a raiz). */
  at: number;
  root: number;
  target: string;
  source: string;
  type: string;
  opts: string;
}

/** Quem está pedindo: o processo. */
export interface Who {
  cwd: string;
  uid: number;
  gid: number;
  groups: readonly number[];
  umask: number;
}

interface Found {
  /** Caminho canônico (sem link, sem "..") do que foi pedido. */
  path: string;
  dir: Inode;
  name: string;
  node?: Inode;
}

export class Fs {
  inodes = new Map<number, Inode>();
  mounts: Mount[] = [];
  nextIno = 2;
  /** Relógio da máquina, em ms. */
  now = 0;
  /** Conteúdo e pastas geradas. */
  dynamic: (key: string, who?: Who) => string = () => "";
  onDynWrite: (key: string, data: string) => void = () => {};
  refresh: () => void = () => {};
  /** Parâmetro do kernel (`sysctl`); sem resposta, vale o de um kernel sem proteção. */
  setting: (name: string) => string | undefined = () => undefined;
  /** Bytes de `/dev/urandom`. */
  random: (n: number) => string = () => "";
  /** Arquivo alcançado só por um descritor aberto (`/dev/fd/63`). */
  opened: (key: string) => Inode | undefined = () => undefined;

  constructor() {
    const root = this.make("d", 0o755, 0, 0);
    this.mounts.push({
      at: 0,
      root: root.ino,
      target: "/",
      source: "/dev/sda2",
      type: "ext4",
      opts: "rw,relatime",
    });
  }

  clone(): Fs {
    const f = new Fs();
    f.inodes = new Map();
    for (const [k, i] of this.inodes)
      f.inodes.set(k, i.kids ? { ...i, kids: new Map(i.kids) } : { ...i });
    f.mounts = this.mounts.map((m) => ({ ...m }));
    f.nextIno = this.nextIno;
    f.now = this.now;
    return f;
  }

  make(kind: Kind, mode: number, uid: number, gid: number, data = ""): Inode {
    const t = this.now;
    const node: Inode = {
      ino: this.nextIno++,
      kind,
      mode,
      uid,
      gid,
      atime: t,
      mtime: t,
      ctime: t,
      nlink: 1,
      data,
    };
    if (kind === "d") {
      node.kids = new Map();
      node.nlink = 2;
    }
    this.inodes.set(node.ino, node);
    return node;
  }

  get(ino: number): Inode {
    const n = this.inodes.get(ino);
    if (!n) throw new FsError("ENOENT");
    return n;
  }
  get root(): Inode {
    return this.get(this.mounts[0]?.root ?? 2);
  }

  size(n: Inode): number {
    if (n.size !== undefined) return n.size;
    if (n.kind === "c") return 0;
    if (n.kind === "d") return n.dyn ? 0 : 4096;
    if (n.dyn) return 0;
    return byteLen(n.data);
  }
  /** Espaço em disco, em KiB, contado em blocos de 4 KiB como no ext4. */
  blocks(n: Inode): number {
    if (n.dyn || n.kind === "l" || n.kind === "c" || n.kind === "b") return 0;
    return Math.ceil(this.size(n) / 4096) * 4;
  }

  /** Montagem que contém o caminho canônico. */
  mountOf(path: string): Mount {
    let best = this.mounts[0] as Mount;
    for (const m of this.mounts)
      if (
        (path === m.target || path.startsWith(m.target === "/" ? "/" : `${m.target}/`)) &&
        m.target.length >= best.target.length
      )
        best = m;
    return best;
  }

  allowed(n: Inode, who: Who, want: number): boolean {
    if (who.uid === 0) return want !== 1 || n.kind === "d" || (n.mode & 0o111) !== 0;
    const has = (bits: number) => (bits & want) === want;
    if (n.uid === who.uid) return has(n.mode >> 6);
    const inGroup = (g: number) => g === who.gid || who.groups.includes(g);
    if (n.acl) {
      const mask = (n.mode >> 3) & 7;
      const u = n.acl.users.get(who.uid);
      if (u !== undefined) return has(u & mask);
      let member = false;
      if (inGroup(n.gid)) {
        member = true;
        if (has(n.acl.group & mask)) return true;
      }
      for (const [g, bits] of n.acl.groups)
        if (inGroup(g)) {
          member = true;
          if (has(bits & mask)) return true;
        }
      return member ? false : has(n.mode);
    }
    return has(inGroup(n.gid) ? n.mode >> 3 : n.mode);
  }

  need(n: Inode, who: Who, want: number, path: string) {
    if (!this.allowed(n, who, want)) throw new FsError("EACCES", path);
  }

  find(path: string, who: Who, follow = true): Found {
    if (path === "") throw new FsError("ENOENT", path);
    if (path.length > 4096) throw new FsError("ENAMETOOLONG", path);
    const stack: { node: Inode; name: string }[] = [{ node: this.root, name: "" }];
    // A pasta atual já está aberta: não confere permissão de novo nos ancestrais dela.
    const base = path.startsWith("/") ? [] : who.cwd.split("/").filter(Boolean);
    let free = base.length;
    const todo = [...base, ...path.split("/")];
    const slash = path.endsWith("/");
    let links = 0;
    while (todo.length > 0) {
      const name = todo.shift() as string;
      const trusted = free > 0;
      if (trusted) free--;
      const top = stack[stack.length - 1] as { node: Inode; name: string };
      if (top.node.kind !== "d") throw new FsError("ENOTDIR", path);
      if (name === "" || name === ".") continue;
      if (!trusted) this.need(top.node, who, 1, path);
      if (name === "..") {
        if (stack.length > 1) stack.pop();
        continue;
      }
      if (name.length > 255) throw new FsError("ENAMETOOLONG", path);
      if (top.node.dyn) this.refresh();
      const last = !todo.some((p) => p !== "");
      const ino = top.node.kids?.get(name);
      const at = `${stack.map((s) => s.name).join("/")}/${name}`;
      if (ino === undefined) {
        if (last && !todo.includes(".")) return { path: at, dir: top.node, name };
        throw new FsError("ENOENT", path);
      }
      let node = this.get(ino);
      if (node.kind === "l" && (!last || follow || slash)) {
        if (++links > 40) throw new FsError("ELOOP", path);
        const open = node.dyn ? this.opened(node.dyn) : undefined;
        if (open) {
          stack.push({ node: open, name });
          continue;
        }
        const target = node.dyn ? this.dynamic(node.dyn, who) : node.data;
        if (target.startsWith("/")) stack.length = 1;
        todo.unshift(...target.split("/"));
        continue;
      }
      const mount = this.mounts.find((m) => m.at === ino);
      if (mount) node = this.get(mount.root);
      stack.push({ node, name });
    }
    const top = stack[stack.length - 1] as { node: Inode; name: string };
    if (slash && top.node.kind !== "d") throw new FsError("ENOTDIR", path);
    const parent = stack[stack.length - 2]?.node ?? top.node;
    return {
      path: stack.map((s) => s.name).join("/") || "/",
      dir: parent,
      name: top.name,
      node: top.node,
    };
  }
}

/** O `chattr` travou: `i` não muda nem sai do lugar; `a` só cresce. */
const frozen = (n: Inode, by = "i"): boolean => [...by].some((x) => n.attrs?.includes(x));

/** Operações de um processo sobre os arquivos, com a permissão dele. */
export class Files {
  constructor(
    readonly fs: Fs,
    readonly who: () => Who,
  ) {}

  find(path: string, follow = true) {
    return this.fs.find(path, this.who(), follow);
  }
  stat(path: string, follow = true): Inode {
    const f = this.find(path, follow);
    if (!f.node) throw new FsError("ENOENT", path);
    return f.node;
  }
  /** undefined se não existe ou não dá para chegar lá. */
  look(path: string, follow = true): Inode | undefined {
    try {
      return this.find(path, follow).node;
    } catch (e) {
      if (e instanceof FsError) return undefined;
      throw e;
    }
  }
  /** `link/`: a barra entra na pasta, mas o nome continua sendo o do link. */
  linkSlash = (path: string): boolean =>
    /[^/]\/+$/.test(path) && this.look(path.replace(/\/+$/, ""), false)?.kind === "l";
  exists = (path: string) => this.look(path) !== undefined;
  isDir = (path: string) => this.look(path)?.kind === "d";
  can(path: string, want: number): boolean {
    const n = this.look(path);
    return !!n && this.fs.allowed(n, this.who(), want) && !(want & 2 && this.readOnly(path));
  }
  private readOnly(path: string): boolean {
    try {
      return this.fs.mountOf(this.find(path).path).opts.split(",").includes("ro");
    } catch {
      return false;
    }
  }
  private writable(path: string, canonical: string) {
    if (this.fs.mountOf(canonical).opts.split(",").includes("ro")) throw new FsError("EROFS", path);
  }

  content(n: Inode): string {
    // Quem lê por aqui quer o arquivo inteiro: de um dispositivo sem fim vai um pedaço, e `/dev/null` é vazio.
    if (n.kind === "c") {
      if (n.data === "random") return this.fs.random(4096);
      return n.data === "zero" || n.data === "full" ? "\0".repeat(4096) : "";
    }
    if (n.dyn) return this.fs.dynamic(n.dyn, this.who());
    if (n.size !== undefined && n.data === "") return "\0".repeat(Math.min(n.size, 1 << 20));
    return n.data;
  }
  read(path: string): string {
    const n = this.stat(path);
    if (n.kind === "d") throw new FsError("EISDIR", path);
    this.fs.need(n, this.who(), 4, path);
    n.atime = this.fs.now;
    return this.content(n);
  }
  private touchDir(d: Inode) {
    d.mtime = d.ctime = this.fs.now;
  }
  /** Coloca um inode novo na pasta, com dono, grupo e ACL herdados como manda o POSIX. */
  private place(target: string, make: (who: Who) => Inode, path = target): Inode {
    const who = this.who();
    const f = this.find(target, false);
    if (f.node) throw new FsError("EEXIST", path);
    if (target.endsWith("/")) throw new FsError("ENOENT", path);
    this.writable(path, f.path);
    this.fs.need(f.dir, who, 3, path);
    if (frozen(f.dir)) throw new FsError("EPERM", path);
    if (f.dir.dyn) throw new FsError(who.uid === 0 ? "EPERM" : "EACCES", path);
    const n = make(who);
    if (f.dir.mode & 0o2000) {
      n.gid = f.dir.gid;
      if (n.kind === "d") n.mode |= 0o2000;
    }
    const d = f.dir.dacl;
    if (d && n.kind !== "l") {
      n.acl = { users: new Map(d.users), groups: new Map(d.groups), group: d.group };
      const max = n.kind === "d" ? 0o777 : 0o666;
      const all = [...d.users.values(), ...d.groups.values(), d.group].reduce((a, b) => a | b, 0);
      n.mode = (n.mode & 0o7000) | (((d.user << 6) | (all << 3) | d.other) & max);
      if (n.kind === "d") n.dacl = { ...d, users: new Map(d.users), groups: new Map(d.groups) };
    }
    f.dir.kids?.set(f.name, n.ino);
    if (n.kind === "d") f.dir.nlink++;
    this.touchDir(f.dir);
    return n;
  }
  /**
   * `fs.protected_regular`: quem abre com `O_CREAT` (o `>` do bash, o `tee`) não escreve em arquivo
   * de outra pessoa dentro de pasta com sticky, nem sendo root. 1 vale para pasta aberta a todos;
   * 2, o padrão do Ubuntu, também para pasta aberta ao grupo.
   */
  private guarded(f: Found, path: string) {
    const { node: n, dir } = f;
    if (n?.kind !== "f" || n.dyn || !(dir.mode & 0o1000)) return;
    if (n.uid === dir.uid || n.uid === this.who().uid) return;
    const level = Number(this.fs.setting("fs.protected_regular") ?? 0);
    if ((dir.mode & 0o002 && level >= 1) || (dir.mode & 0o020 && level >= 2))
      throw new FsError("EACCES", path);
  }
  /** Dá para criar um arquivo nesta pasta? Lança o erro de quem não consegue. */
  enterable(dir: string, path = dir) {
    const f = this.find(dir);
    if (!f.node) throw new FsError("ENOENT", path);
    this.writable(path, f.path);
    this.fs.need(f.node, this.who(), 3, path);
    if (frozen(f.node)) throw new FsError("EPERM", path);
  }
  /** Abre para escrita, criando se preciso. Devolve o inode. */
  open(
    path: string,
    opts: { append?: boolean; truncate?: boolean; create?: boolean; mode?: number } = {},
  ): Inode {
    const who = this.who();
    const f = this.find(path);
    if (!f.node) {
      if (opts.create === false) throw new FsError("ENOENT", path);
      if (path.endsWith("/")) throw new FsError("EISDIR", path);
      return this.place(
        f.path,
        (w) => this.fs.make("f", (opts.mode ?? 0o666) & ~w.umask, w.uid, w.gid),
        path,
      );
    }
    const n = f.node;
    if (n.kind === "d") throw new FsError("EISDIR", path);
    this.writable(path, f.path);
    if (opts.create !== false) this.guarded(f, path);
    this.fs.need(n, who, 2, path);
    if (n.attrs?.includes("i")) throw new FsError("EPERM", path);
    if (n.attrs?.includes("a") && !opts.append) throw new FsError("EPERM", path);
    // Link simbólico que aponta para o próprio programa em uso não acontece aqui.
    if (opts.truncate && n.kind === "f" && !n.dyn) {
      n.data = "";
      n.size = undefined;
      this.stamp(n);
    }
    return n;
  }
  stamp(n: Inode) {
    n.mtime = n.ctime = this.fs.now;
  }
  store(n: Inode, data: string) {
    if (n.dyn) {
      this.fs.onDynWrite(n.dyn, data);
      return;
    }
    if (n.kind !== "f") return;
    n.data = data;
    n.size = undefined;
    // Escrever num programa com SUID tira o bit, como no Linux.
    if (this.who().uid !== 0) n.mode &= ~0o6000;
    this.stamp(n);
  }
  write(path: string, data: string, mode?: number): Inode {
    const n = this.open(path, { truncate: true, mode });
    this.store(n, data);
    return n;
  }
  append(path: string, data: string): Inode {
    const n = this.open(path, { append: true });
    this.grow(n, data);
    return n;
  }
  /** Acrescenta no fim. Arquivo de tamanho declarado continua declarado, e maior. */
  grow(n: Inode, data: string) {
    const size = n.dyn || n.size === undefined ? undefined : n.size + byteLen(data);
    this.store(n, (n.dyn || (size !== undefined && n.data === "") ? "" : n.data) + data);
    n.size = size;
  }
  mkdir(path: string, mode = 0o777): Inode {
    return this.place(
      path.replace(/(.)\/+$/, "$1"),
      (w) => this.fs.make("d", mode & ~w.umask, w.uid, w.gid),
      path,
    );
  }
  /** `mkdir -p`: cria o que falta no caminho. */
  mkdirp(path: string, mode = 0o777) {
    let at = path.startsWith("/") ? "" : ".";
    for (const part of path.split("/").filter(Boolean)) {
      at += `/${part}`;
      if (!this.isDir(at)) this.mkdir(at, mode);
    }
  }
  symlink(target: string, path: string): Inode {
    return this.place(path, (w) => this.fs.make("l", 0o777, w.uid, w.gid, target));
  }
  node(path: string, kind: Kind, mode: number, rdev?: [number, number]): Inode {
    return this.place(path, (w) => {
      const n = this.fs.make(kind, mode & ~w.umask, w.uid, w.gid);
      n.rdev = rdev;
      return n;
    });
  }
  link(from: string, to: string) {
    const f = this.find(from, false);
    if (!f.node) throw new FsError("ENOENT", from);
    if (f.node.kind === "d") throw new FsError("EPERM", from);
    const t = this.find(to, false);
    if (this.fs.mountOf(f.path).target !== this.fs.mountOf(t.path).target)
      throw new FsError("EXDEV", to);
    const src = f.node;
    if (t.node) throw new FsError("EEXIST", to);
    if (to.endsWith("/")) throw new FsError("ENOENT", to);
    this.writable(to, t.path);
    this.fs.need(t.dir, this.who(), 3, to);
    if (frozen(t.dir) || frozen(src, "ia") || !this.linkable(src)) throw new FsError("EPERM", to);
    t.dir.kids?.set(t.name, src.ino);
    src.nlink++;
    src.ctime = this.fs.now;
    this.touchDir(t.dir);
  }
  /** `fs.protected_hardlinks`: conta comum só liga arquivo que é dela, ou que ela lê e escreve. */
  private linkable(n: Inode): boolean {
    const who = this.who();
    if (who.uid === 0 || n.uid === who.uid || this.fs.setting("fs.protected_hardlinks") !== "1")
      return true;
    const special = (n.mode & 0o4000) !== 0 || (n.mode & 0o2010) === 0o2010;
    return n.kind === "f" && !special && this.fs.allowed(n, who, 6);
  }
  readdir(path: string): string[] {
    const n = this.stat(path);
    if (n.kind !== "d") throw new FsError("ENOTDIR", path);
    this.fs.need(n, this.who(), 4, path);
    if (n.dyn) this.fs.refresh();
    return [...(n.kids ?? new Map<string, number>()).keys()].sort(byCode);
  }
  /** Regras para tirar um nome da pasta: escrita e busca na pasta, e o sticky bit. */
  private removable(f: Found, path: string) {
    const who = this.who();
    this.writable(path, f.path);
    this.fs.need(f.dir, who, 3, path);
    if (f.dir.mode & 0o1000 && who.uid !== 0 && f.node?.uid !== who.uid && f.dir.uid !== who.uid)
      throw new FsError("EPERM", path);
    if (f.dir.dyn || frozen(f.dir, "ia") || (f.node && frozen(f.node, "ia")))
      throw new FsError("EPERM", path);
  }
  drop(n: Inode) {
    n.nlink--;
    n.ctime = this.fs.now;
    if (n.nlink <= 0) this.fs.inodes.delete(n.ino);
  }
  unlink(path: string) {
    const f = this.find(path, false);
    if (!f.node) throw new FsError("ENOENT", path);
    if (f.node.kind === "d") throw new FsError("EISDIR", path);
    this.removable(f, path);
    f.dir.kids?.delete(f.name);
    this.touchDir(f.dir);
    f.node.was = f.path;
    this.drop(f.node);
  }
  /**
   * Troca o arquivo por outro com o conteúdo novo, como o `sed -i`: escreve um temporário na mesma
   * pasta e o renomeia por cima. O inode muda, e quem não é root fica dono. Com `backup`, o
   * original fica com esse nome.
   */
  replace(path: string, data: string, backup?: string): Inode {
    const f = this.find(path, false);
    const old = this.stat(path);
    if (!f.node) throw new FsError("ENOENT", path);
    this.removable(f, path);
    const who = this.who();
    const mine = who.uid !== 0;
    const gid = mine && old.gid !== who.gid && !who.groups.includes(old.gid) ? who.gid : old.gid;
    const n = this.fs.make("f", old.mode & 0o7777, mine ? who.uid : old.uid, gid, data);
    if (old.acl)
      n.acl = { ...old.acl, users: new Map(old.acl.users), groups: new Map(old.acl.groups) };
    if (backup) this.rename(path, backup);
    f.dir.kids?.set(f.name, n.ino);
    if (!backup) {
      f.node.was = f.path;
      this.drop(f.node);
    }
    this.touchDir(f.dir);
    return n;
  }
  rmdir(path: string) {
    const f = this.find(path, false);
    if (!f.node) throw new FsError("ENOENT", path);
    if (f.node.kind !== "d") throw new FsError("ENOTDIR", path);
    if (this.linkSlash(path)) throw new FsError("ENOTDIR", path);
    if (this.fs.mounts.some((m) => m.root === f.node?.ino)) throw new FsError("EBUSY", path);
    this.removable(f, path);
    if ((f.node.kids?.size ?? 0) > 0) throw new FsError("ENOTEMPTY", path);
    f.dir.kids?.delete(f.name);
    f.dir.nlink--;
    this.touchDir(f.dir);
    this.fs.inodes.delete(f.node.ino);
  }
  rename(from: string, to: string) {
    const a = this.find(from.replace(/(.)\/+$/, "$1"), false);
    if (!a.node) throw new FsError("ENOENT", from);
    const b = this.find(to.replace(/(.)\/+$/, "$1"), false);
    if (a.node === b.node) return;
    if (a.node.kind !== "d" && (from.endsWith("/") || to.endsWith("/")))
      throw new FsError("ENOTDIR", from);
    if (a.node.kind === "d" && `${b.path}/`.startsWith(`${a.path}/`))
      throw new FsError("EINVAL", from);
    if (this.fs.mounts.some((m) => m.root === a.node?.ino)) throw new FsError("EBUSY", from);
    if (this.fs.mountOf(a.path).target !== this.fs.mountOf(b.path).target)
      throw new FsError("EXDEV", from);
    this.removable(a, from);
    if (b.node) {
      if (b.node.kind === "d" && a.node.kind !== "d") throw new FsError("EISDIR", to);
      if (b.node.kind !== "d" && a.node.kind === "d") throw new FsError("ENOTDIR", to);
      if (b.node.kind === "d" && (b.node.kids?.size ?? 0) > 0) throw new FsError("ENOTEMPTY", to);
      this.removable(b, to);
    } else {
      this.writable(to, b.path);
      this.fs.need(b.dir, this.who(), 3, to);
      if (frozen(b.dir)) throw new FsError("EPERM", to);
    }
    a.dir.kids?.delete(a.name);
    b.dir.kids?.set(b.name, a.node.ino);
    if (a.node.kind === "d") {
      a.dir.nlink--;
      if (!b.node) b.dir.nlink++;
    }
    if (b.node) {
      if (b.node.kind === "d") this.fs.inodes.delete(b.node.ino);
      else {
        b.node.was = b.path;
        this.drop(b.node);
      }
    }
    a.node.ctime = this.fs.now;
    this.touchDir(a.dir);
    this.touchDir(b.dir);
  }
  private owned(n: Inode, path: string) {
    const who = this.who();
    if (who.uid !== 0 && who.uid !== n.uid) throw new FsError("EPERM", path);
    if (frozen(n, "ia")) throw new FsError("EPERM", path);
  }
  chmod(path: string, mode: number) {
    const n = this.stat(path);
    this.owned(n, path);
    this.writable(path, this.find(path).path);
    const who = this.who();
    // Quem não é do grupo do arquivo não consegue ligar o SGID nele.
    if (who.uid !== 0 && n.kind === "f" && n.gid !== who.gid && !who.groups.includes(n.gid))
      mode &= ~0o2000;
    n.mode = mode & 0o7777;
    n.ctime = this.fs.now;
  }
  chown(path: string, uid: number | undefined, gid: number | undefined, follow = true) {
    const n = this.stat(path, follow);
    const who = this.who();
    if (who.uid !== 0) {
      const mine = n.uid === who.uid;
      const groupOk = gid === undefined || gid === who.gid || who.groups.includes(gid);
      if (!mine || (uid !== undefined && uid !== n.uid) || !groupOk)
        throw new FsError("EPERM", path);
    }
    if (frozen(n, "ia")) throw new FsError("EPERM", path);
    this.writable(path, this.find(path, follow).path);
    if (uid !== undefined) n.uid = uid;
    if (gid !== undefined) n.gid = gid;
    if (n.kind === "f") {
      n.mode &= ~0o4000;
      if (n.mode & 0o010) n.mode &= ~0o2000;
      n.caps = undefined;
    }
    n.ctime = this.fs.now;
  }
  owner(path: string) {
    this.owned(this.stat(path), path);
  }
  utime(path: string, atime: number | undefined, mtime: number | undefined, follow = true) {
    const n = this.stat(path, follow);
    const who = this.who();
    if (who.uid !== 0 && who.uid !== n.uid && !this.fs.allowed(n, who, 2))
      throw new FsError("EACCES", path);
    if (frozen(n)) throw new FsError("EPERM", path);
    this.writable(path, this.find(path, follow).path);
    if (atime !== undefined) n.atime = atime;
    if (mtime !== undefined) n.mtime = mtime;
    n.ctime = this.fs.now;
  }
  real(path: string): string {
    const f = this.find(path);
    if (!f.node) throw new FsError("ENOENT", path);
    return f.path;
  }
  target(n: Inode): string {
    return n.dyn ? this.fs.dynamic(n.dyn, this.who()) : n.data;
  }
}

/** Ordem de `C.UTF-8`: por código do caractere. */
export const byCode = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

export const dirname = (p: string): string => {
  const t = p.replace(/\/+$/, "");
  if (t === "") return p.startsWith("/") ? "/" : ".";
  const i = t.lastIndexOf("/");
  return i < 0 ? "." : t.slice(0, i).replace(/\/+$/, "") || "/";
};
export const basename = (p: string): string => {
  const t = p.replace(/\/+$/, "");
  return t === "" ? (p.startsWith("/") ? "/" : "") : t.slice(t.lastIndexOf("/") + 1);
};
export const join = (dir: string, name: string): string =>
  dir === "" ? name : dir.endsWith("/") ? dir + name : `${dir}/${name}`;
