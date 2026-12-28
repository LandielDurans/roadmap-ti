// Estado da máquina que não é arquivo nem processo: serviços, registro, rede, discos, pacotes.
import { rng, seedOf } from "./bytes";
import { Files } from "./fs";
import type { Kernel, Proc } from "./kernel";
import { tzOffset, validZone } from "./time";

export interface LogEntry {
  at: number;
  /** Quem escreveu, como aparece no registro: "sshd", "kernel". */
  ident: string;
  pid?: number;
  unit?: string;
  msg: string;
  /** 0 emergência … 3 erro, 4 aviso, 6 informação, 7 depuração. */
  prio: number;
  uid?: number;
}
export interface UnitState {
  active: "active" | "inactive" | "failed" | "activating" | "deactivating";
  sub: string;
  since: number;
  pid?: number;
  /** Código de saída ou motivo da última falha. */
  code?: number;
  sig?: number;
  result?: string;
  restarts?: number;
  /** Quando o systemd vai tentar de novo (`Restart=`). */
  restartAt?: number;
  /** Instantes das partidas recentes, para o limite de tentativas. */
  starts?: number[];
  /** `Type=forking`: o processo principal já é o filho que ficou. */
  forked?: boolean;
}
export interface Port {
  proto: "tcp" | "udp";
  port: number;
  address: string;
  process: string;
  pid: number;
  /** Porta declarada na aula, aberta na partida deste serviço: é do programa dele que for abri-la. */
  reserved?: string;
}
export interface Link {
  name: string;
  mac: string;
  up: boolean;
  addrs: { ip: string; prefix: number; scope: string; dynamic?: boolean }[];
}
export interface Route {
  dst: string;
  via?: string;
  dev: string;
  src?: string;
  proto: string;
  metric?: number;
}
export interface Block {
  name: string;
  size: number;
  type: "disk" | "part" | "lvm" | "rom";
  parent?: string;
  major: number;
  minor: number;
  /** Sistema de arquivos (ou "LVM2_member", "swap"). */
  fs?: string;
  uuid?: string;
  label?: string;
  partuuid?: string;
  /** Primeiro setor da partição. */
  start?: number;
  partType?: string;
  /** Tabela de partições do disco. */
  table?: "gpt" | "dos";
  /** Raiz do sistema de arquivos gravado aqui. */
  root?: number;
  /** Espaço que o sistema de arquivos ocupa, menor que o dispositivo antes do resize. */
  fsSize?: number;
  /** Ocupação de partida, em kB. */
  used?: number;
  /** Última conferência completa (`e2fsck -f`). */
  checked?: number;
  /** Fração reservada ao root e limite de montagens (`tune2fs`). */
  reserved?: number;
  maxMounts?: number;
}
export interface VolumeGroup {
  name: string;
  pvs: string[];
  lvs: { name: string; extents: number }[];
  uuid: string;
}
export interface FirewallRule {
  action: "ALLOW" | "DENY" | "REJECT" | "LIMIT";
  dir: "IN" | "OUT";
  /** "22/tcp", "Nginx Full", "Anywhere" */
  to: string;
  from: string;
  comment?: string;
  v6: boolean;
}

export class System {
  hostname = "lab";
  /** Instante da partida. */
  boot = 0;
  ntp = true;
  journal: LogEntry[] = [];
  units = new Map<string, UnitState>();
  /** Arquivos de unidade como estavam no último daemon-reload. */
  loaded = new Map<string, string>();
  ports: Port[] = [];
  links: Link[] = [];
  routes: Route[] = [];
  blocks: Block[] = [];
  vgs: VolumeGroup[] = [];
  swaps: { name: string; size: number; prio: number }[] = [];
  /** Nome que o `parted` deu a cada partição GPT. */
  partNames = new Map<string, string>();
  /** nome → versão instalada e como chegou */
  packages = new Map<
    string,
    { version: string; auto?: boolean; hold?: boolean; config?: boolean }
  >();
  /** `apt update` já rodou? Sem isso, versões novas não aparecem. */
  aptFresh = false;
  ufw = {
    active: false,
    incoming: "deny",
    outgoing: "allow",
    routed: "disabled",
    logging: "low",
    rules: [] as FirewallRule[],
  };
  sysctl = new Map<string, string>();
  modules: { name: string; size: number; used: string[] }[] = [];
  logins: { user: string; tty: string; from: string; at: number; out?: number }[] = [];
  failures: { user: string; from: string; at: number }[] = [];
  target = "graphical.target";
  /** Última vez de cada trabalho do cron e dos timers. */
  lastRun = new Map<string, number>();
  /** Portas que cada serviço abre quando sobe (as que a aula declarou). */
  plans = new Map<string, Omit<Port, "pid">[]>();
  /** Registros que a aula escreveu: o rsyslog não acrescenta nada neles. */
  frozen = new Set<number>();
  /** Configuração do sshd na última partida ou `reload`. */
  sshd?: Map<string, string[]>;
  private seed: number;
  private draws = 0;
  private files: Files;

  constructor(
    private k: Kernel,
    seed: number,
  ) {
    this.seed = seed;
    this.files = new Files(k.fs, () => ({ cwd: "/", uid: 0, gid: 0, groups: [], umask: 0o022 }));
    this.next = rng(seed);
  }
  private next: () => number;
  /** Acaso reproduzível. */
  rand(): number {
    this.draws++;
    return this.next();
  }

  clone(k: Kernel): System {
    const s = new System(k, this.seed + this.draws);
    const { hostname, boot, ntp, aptFresh, target } = this;
    Object.assign(s, { hostname, boot, ntp, aptFresh, target });
    for (const key of [
      "journal",
      "units",
      "loaded",
      "ports",
      "links",
      "routes",
      "blocks",
      "partNames",
      "vgs",
      "swaps",
      "packages",
      "ufw",
      "sysctl",
      "modules",
      "logins",
      "failures",
      "lastRun",
      "plans",
      "frozen",
      "sshd",
    ] as const)
      (s as unknown as Record<string, unknown>)[key] = structuredClone(this[key]);
    return s;
  }

  /** Fuso que o `/etc/localtime` escolhe pelo nome do alvo, como o `timedatectl` lê. */
  get zoneLink(): string | undefined {
    const n = this.files.look("/etc/localtime", false);
    const at = n?.kind === "l" ? n.data : "";
    const name = /^(?:\/|\.\.\/)usr\/share\/zoneinfo\/(.+)$/.exec(at)?.[1];
    return name && validZone(name) ? name : undefined;
  }
  /** Fuso de quem não definiu `TZ`: sai do `/etc/localtime`, seja link ou cópia. Sem ele, UTC. */
  get timezone(): string {
    const data = this.files.look("/etc/localtime")?.data ?? "";
    const name = /^TZif\d\0+(\S+)\n$/.exec(data)?.[1] ?? this.zoneLink ?? "UTC";
    return name === "Etc/UTC" ? "UTC" : name;
  }

  tzOffset(tz?: string): number {
    return tzOffset(tz ?? this.timezone, this.k.now);
  }

  /** Um serviço perdeu o processo principal: o systemd reage. */
  onExit: (p: Proc) => void = () => {};
  exited(p: Proc) {
    this.onExit(p);
  }

  log(ident: string, msg: string, o: Partial<LogEntry> = {}) {
    this.journal.push({ at: this.k.now, ident, msg, prio: 6, ...o });
    if (this.journal.length > 5000) this.journal.splice(0, 1000);
    this.onLog(this.journal[this.journal.length - 1] as LogEntry);
  }
  /** O rsyslog copia o registro para /var/log. */
  onLog: (e: LogEntry) => void = () => {};

  /** Alguém escuta nesta porta, e o firewall deixa? */
  portOpen(host: string, port: number, proto = "tcp"): boolean {
    const local = [
      "localhost",
      "127.0.0.1",
      "::1",
      "0.0.0.0",
      this.hostname,
      ...this.links.flatMap((l) => l.addrs.map((a) => a.ip)),
    ];
    if (!local.includes(host)) return false;
    const outside = this.links.some((l) => l.name !== "lo" && l.addrs.some((a) => a.ip === host));
    return this.ports.some(
      (p) =>
        p.port === port && p.proto === proto && (!outside || !/^(127\.|\[?::1)/.test(p.address)),
    );
  }

  /** Abre uma porta. `false`: já tem dono. A reservada para o serviço passa para o programa dele. */
  bind(x: Port, service?: string): boolean {
    const held = this.ports.find((p) => p.port === x.port && p.proto === x.proto);
    if (!held) this.ports.push({ ...x });
    else if (held.reserved === undefined || held.reserved !== service) return false;
    else Object.assign(held, { reserved: undefined }, x);
    return true;
  }

  uuid(name: string): string {
    const r = rng(seedOf(name));
    const h = Array.from({ length: 32 }, () => Math.floor(r() * 16).toString(16)).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${"89ab"[Math.floor(r() * 4)]}${h.slice(17, 20)}-${h.slice(20)}`;
  }
  block(name: string): Block | undefined {
    const n = name.replace(/^\/dev\//, "").replace(/^mapper\//, "");
    return this.blocks.find(
      (b) => b.name === n || (b.type === "lvm" && b.name.replace("-", "/") === n),
    );
  }
}
