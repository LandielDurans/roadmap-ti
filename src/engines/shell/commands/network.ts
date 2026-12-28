// Rede vista daqui de dentro: ip, ss, ping, dig, nc, ufw e companhia. Nada sai do navegador.
import { type Cmd, type CommandFn, lpad, pad } from "../cmd";
import { FW_FILES, loadUfw, saveUfw as writeUfw } from "../firewall";
import { type Co, Quit, SIG } from "../kernel";
import type { FirewallRule, Link, Port } from "../system";
import { strftime } from "../time";
import {
  alive,
  DNS,
  dial,
  dnsWorks,
  http,
  inHosts,
  isLocal,
  isPublic,
  lookup,
  online,
  reachable,
  reason,
} from "../web";
import { asRoot } from "./files";

const num = (ip: string) => ip.split(".").reduce((a, x) => a * 256 + Number(x), 0);
const dot = (n: number) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join(".");
const v4 = (ip: string) =>
  /^\d{1,3}(\.\d{1,3}){3}$/.test(ip) && ip.split(".").every((x) => Number(x) < 256);
const v6 = (ip: string) => ip.includes(":");
const broadcast = (ip: string, p: number) =>
  dot(Math.floor(num(ip) / 2 ** (32 - p)) * 2 ** (32 - p) + 2 ** (32 - p) - 1);
const network = (ip: string, p: number) => dot(Math.floor(num(ip) / 2 ** (32 - p)) * 2 ** (32 - p));

/** Nome que existe na internet, mas esta máquina não alcança: avisa em vez de inventar. */
export function outside(c: Cmd, host: string): never {
  return c.limit(
    `\`${host}\` pode existir na internet, mas esta máquina não sai para a rede de verdade. Aqui respondem \`example.com\`, \`example.org\`, \`localhost\` e os nomes do \`/etc/hosts\`.`,
  );
}

// ---------- ip ----------
const rtnl = (c: Cmd, s: string): number => {
  c.err(`RTNETLINK answers: ${s}\n`);
  return 2;
};
const OBJECTS: [string, string][] = [
  ["address", "addr"],
  ["link", "link"],
  ["route", "route"],
  ["neighbour", "neigh"],
  ["neighbor", "neigh"],
  ["rule", "rule"],
  ["netns", "netns"],
  ["maddress", "maddr"],
  ["monitor", "monitor"],
  ["tunnel", "tunnel"],
  ["xfrm", "xfrm"],
  ["vrf", "vrf"],
];
function ipLink(
  l: Link,
  i: number,
  addrs: boolean,
  fam: string | undefined,
  stats: boolean,
): string {
  const lo = l.name === "lo";
  const flags = lo ? "LOOPBACK" : "BROADCAST,MULTICAST";
  const state = lo ? "UNKNOWN" : l.up ? "UP" : "DOWN";
  const out = [
    `${i}: ${l.name}: <${flags}${l.up ? ",UP,LOWER_UP" : ""}> mtu ${lo ? 65536 : 1500} qdisc ${lo || l.name.startsWith("dummy") ? (l.up ? "noqueue" : "noop") : "fq_codel"} state ${state}${addrs ? "" : " mode DEFAULT"} group default qlen 1000`,
  ];
  if (fam === undefined || !addrs)
    out.push(
      `    link/${lo ? "loopback" : "ether"} ${l.mac} brd ${lo ? "00:00:00:00:00:00" : "ff:ff:ff:ff:ff:ff"}`,
    );
  if (stats && fam === undefined)
    out.push(
      "    RX:  bytes packets errors dropped  missed   mcast           ",
      `    ${lpad(lo ? "412880" : "48211377", 10)} ${lpad(lo ? "3921" : "61204", 7)}      0       0       0       0 `,
      "    TX:  bytes packets errors dropped carrier collsns           ",
      `    ${lpad(lo ? "412880" : "5120664", 10)} ${lpad(lo ? "3921" : "38117", 7)}      0       0       0       0 `,
    );
  if (addrs)
    for (const a of l.addrs) {
      const six = v6(a.ip);
      if (fam !== undefined && (fam === "6") !== six) continue;
      out.push(
        `    ${six ? "inet6" : "inet"} ${a.ip}/${a.prefix}${six || lo ? "" : ` brd ${broadcast(a.ip, a.prefix)}`} scope ${a.scope}${a.dynamic ? " dynamic" : ""}${six ? (lo ? " noprefixroute" : "") : ` ${l.name}`} `.trimEnd() +
          (six ? " " : ""),
        "       valid_lft forever preferred_lft forever",
      );
    }
  return out.join("\n");
}
const HELP: Record<string, string> = {
  netns: "Cria redes isoladas dentro da mesma máquina, como fazem os contêineres.",
  rule: "Escolhe a tabela de rotas por origem, porta ou marca.",
  maddr: "Mostra os grupos multicast de cada interface.",
  monitor: "Mostra mudanças de rede na hora em que acontecem.",
  tunnel: "Cria túneis IP.",
  xfrm: "Mostra as políticas do IPsec.",
  vrf: "Separa tabelas de rotas por domínio.",
};
const ip: CommandFn = (c: Cmd) => {
  const { sys } = c.k;
  const a = [...c.args];
  let fam: string | undefined;
  let brief = false;
  let stats = false;
  let one = false;
  while (a[0]?.startsWith("-")) {
    const f = (a.shift() as string).replace(/^-+/, "");
    if (f === "4" || f === "6") fam = f;
    else if (/^br(i|ie|ief)?$/.test(f)) brief = true;
    else if (/^s(tat(s|istics)?)?$/.test(f)) stats = true;
    else if (/^o(neline)?$/.test(f)) one = true;
    else if (/^c(olor)?(=.*)?$/.test(f)) continue;
    else if (/^j(son)?$|^p(retty)?$/.test(f))
      c.unsupported(
        "`ip -json`",
        "Mostra a mesma informação em JSON.",
        "Aqui, use `ip -br addr` para uma linha por interface.",
      );
    else if (f === "V" || f === "Version") {
      c.say("ip utility, iproute2-6.1.0, libbpf 1.3.0");
      return 0;
    } else if (f === "n" || f === "netns") c.unsupported("`ip -n`", HELP.netns as string);
    else if (f === "h" || f === "help" || f === "d" || f === "details" || f === "r") continue;
    else {
      c.err(`Option "-${f}" is unknown, try "ip -help".\n`);
      return 255;
    }
  }
  const what = a.shift();
  if (what === undefined || what === "help") {
    c.err(
      "Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\n       ip [ -force ] -batch filename\nwhere  OBJECT := { address | addrlabel | amt | fou | help | ila | ioam | l2tp |\n                   link | macsec | maddress | monitor | mptcp | mroute | mrule |\n                   neighbor | neighbour | netconf | netns | nexthop | ntable |\n                   ntbl | route | rule | sr | tap | tcpmetrics |\n                   token | tunnel | tuntap | vrf | xfrm }\n",
    );
    return 255;
  }
  const obj = OBJECTS.find(([n]) => n.startsWith(what))?.[1];
  if (!obj) {
    c.err(`Object "${what}" is unknown, try "ip help".\n`);
    return 1;
  }
  if (HELP[obj]) c.unsupported(`\`ip ${obj}\``, HELP[obj] as string);
  const verb = a.shift() ?? "show";
  const isShow = "show".startsWith(verb) || "list".startsWith(verb) || verb === "lst";
  const find = (name: string): Link => {
    const l = sys.links.find((x) => x.name === name);
    if (!l) {
      c.err(
        obj === "route"
          ? `Cannot find device "${name}"\n`
          : isShow
            ? `Device "${name}" does not exist.\n`
            : `Cannot find device "${name}"\n`,
      );
      throw new Quit(1);
    }
    return l;
  };
  if (obj === "addr" || obj === "link") {
    if (isShow) {
      let list = sys.links;
      while (a.length > 0) {
        const w = a.shift() as string;
        if (w === "up") list = list.filter((l) => l.up);
        else if (w === "scope") a.shift();
        else if (w === "type") {
          const t = a.shift();
          list = list.filter((l) => l.name.startsWith(t ?? ""));
        } else list = [find(w === "dev" ? (a.shift() ?? "") : w)];
      }
      for (const l of list) {
        const i = sys.links.indexOf(l) + 1;
        const st = l.name === "lo" ? "UNKNOWN" : l.up ? "UP" : "DOWN";
        if (brief)
          c.say(
            obj === "link"
              ? `${pad(l.name, 16)} ${pad(st, 14)} ${l.mac} <${l.name === "lo" ? "LOOPBACK" : "BROADCAST,MULTICAST"}${l.up ? ",UP,LOWER_UP" : ""}> `
              : `${pad(l.name, 16)} ${pad(st, 14)} ${l.addrs
                  .filter((x) => fam === undefined || (fam === "6") === v6(x.ip))
                  .map((x) => `${x.ip}/${x.prefix} `)
                  .join("")}`,
          );
        else if (one && obj === "addr") {
          for (const x of l.addrs)
            if (fam === undefined || (fam === "6") === v6(x.ip))
              c.say(
                `${i}: ${l.name}    ${v6(x.ip) ? "inet6" : "inet"} ${x.ip}/${x.prefix}${v6(x.ip) || l.name === "lo" ? "" : ` brd ${broadcast(x.ip, x.prefix)}`} scope ${x.scope} ${v6(x.ip) ? "" : l.name}\\       valid_lft forever preferred_lft forever`,
              );
        } else if (
          fam === undefined ||
          obj === "link" ||
          l.addrs.some((x) => (fam === "6") === v6(x.ip))
        )
          c.say(ipLink(l, i, obj === "addr", obj === "addr" ? fam : undefined, stats));
      }
      return 0;
    }
    if (obj === "link") {
      if (verb === "set") {
        if (a[0] === "dev") a.shift();
        const name = a.shift();
        const l = find(name ?? "");
        if (!c.root) return rtnl(c, "Operation not permitted");
        const w = a.shift();
        if (w === "up" || w === "down") {
          l.up = w === "up";
          if (l.up) {
            for (const x of l.addrs)
              if (
                !v6(x.ip) &&
                l.name !== "lo" &&
                !sys.routes.some((r) => r.dev === l.name && r.proto === "kernel" && r.src === x.ip)
              )
                sys.routes.push({
                  dst: `${network(x.ip, x.prefix)}/${x.prefix}`,
                  dev: l.name,
                  src: x.ip,
                  proto: "kernel",
                });
          } else sys.routes = sys.routes.filter((r) => r.dev !== l.name);
          return 0;
        }
        if (
          w === "mtu" ||
          w === "address" ||
          w === "name" ||
          w === "promisc" ||
          w === "master" ||
          w === "netns"
        )
          c.unsupported(
            `\`ip link set ${w}\``,
            "Muda uma propriedade da interface.",
            "Aqui funcionam `up` e `down`.",
          );
        c.err(`Error: either "dev" is duplicate, or "${w ?? ""}" is a garbage.\n`);
        return 255;
      }
      if (verb === "add") {
        const type = a[a.indexOf("type") + 1];
        const name =
          a.find(
            (x, i) => !["name", "dev", "link", "type", type].includes(x) && a[i - 1] !== "link",
          ) ?? "dummy0";
        if (!c.root) return rtnl(c, "Operation not permitted");
        if (type !== "dummy")
          c.unsupported(
            `Uma interface do tipo \`${type}\``,
            "Cria uma interface virtual (ponte, par ligado, VLAN).",
            "Aqui dá para criar o tipo `dummy`.",
          );
        if (sys.links.some((l) => l.name === name)) return rtnl(c, "File exists");
        const h = sys.uuid(name).replace(/-/g, "");
        sys.links.push({
          name,
          mac: `02:${(h.slice(0, 10).match(/../g) ?? []).join(":")}`,
          up: false,
          addrs: [],
        });
        return 0;
      }
      if (/^del(ete)?$/.test(verb)) {
        const l = find((a[0] === "dev" ? a[1] : a[0]) ?? "");
        if (!c.root) return rtnl(c, "Operation not permitted");
        if (l.name === "lo" || l.name === "eth0") return rtnl(c, "Operation not supported");
        sys.links = sys.links.filter((x) => x !== l);
        sys.routes = sys.routes.filter((r) => r.dev !== l.name);
        return 0;
      }
    } else if (/^(add|del(ete)?|flush|replace)$/.test(verb)) {
      const i = a.indexOf("dev");
      if (i < 0) {
        c.err('Not enough information: "dev" argument is required.\n');
        return 255;
      }
      const l = find(a[i + 1] ?? "");
      a.splice(i, 2);
      if (!c.root) return rtnl(c, "Operation not permitted");
      if (verb === "flush") {
        l.addrs = [];
        sys.routes = sys.routes.filter((r) => r.dev !== l.name);
        return 0;
      }
      const spec = a.find((x) => /^[\da-f.:]+(\/\d+)?$/i.test(x)) ?? "";
      const [addr = "", bits] = spec.split("/");
      const prefix = Number(bits ?? (v6(addr) ? 128 : 32));
      if (!(v4(addr) || v6(addr)) || prefix > (v6(addr) ? 128 : 32)) {
        c.err(`Error: any valid prefix is expected rather than "${a[0] ?? ""}".\n`);
        return 1;
      }
      const has = l.addrs.findIndex((x) => x.ip === addr);
      if (verb.startsWith("del")) {
        if (has < 0) return rtnl(c, "Cannot assign requested address");
        l.addrs.splice(has, 1);
        sys.routes = sys.routes.filter((r) => r.src !== addr);
        if (!l.addrs.some((x) => x.scope === "global" && !v6(x.ip)))
          sys.routes = sys.routes.filter((r) => r.dev !== l.name);
        return 0;
      }
      if (has >= 0) return verb === "replace" ? 0 : rtnl(c, "File exists");
      l.addrs.splice(l.addrs.filter((x) => !v6(x.ip)).length, 0, {
        ip: addr,
        prefix,
        scope: "global",
      });
      if (l.up && !v6(addr) && prefix < 32)
        sys.routes.push({
          dst: `${network(addr, prefix)}/${prefix}`,
          dev: l.name,
          src: addr,
          proto: "kernel",
        });
      return 0;
    }
    c.err(`Command "${verb}" is unknown, try "ip ${obj === "addr" ? "address" : "link"} help".\n`);
    return 255;
  }
  if (obj === "neigh") {
    if (!isShow && verb !== "flush")
      c.unsupported(
        `\`ip neigh ${verb}\``,
        "Muda a tabela de vizinhos à mão.",
        "Aqui, use `ip neigh` para ver a tabela.",
      );
    if (sys.links.some((l) => l.name === "eth0" && l.up))
      c.say("192.168.56.1 dev eth0 lladdr 0a:00:27:00:00:00 REACHABLE");
    return 0;
  }
  // rotas
  if (fam === "6") {
    if (isShow) c.say("fe80::/64 dev eth0 proto kernel metric 256 pref medium");
    return 0;
  }
  if (isShow) {
    for (const r of [...sys.routes].sort(
      (x, y) => (x.dst === "default" ? -1 : 0) - (y.dst === "default" ? -1 : 0),
    ))
      c.say(
        `${r.dst}${r.via ? ` via ${r.via}` : ""} dev ${r.dev}${r.proto ? ` proto ${r.proto}` : ""}${r.via ? "" : " scope link"}${r.src ? ` src ${r.src}` : ""}${r.metric ? ` metric ${r.metric}` : ""} `,
      );
    return 0;
  }
  if (verb === "get") {
    const to = a.find((x) => v4(x));
    if (!to) {
      c.err(`Error: any valid prefix is expected rather than "${a[0] ?? ""}".\n`);
      return 1;
    }
    if (isLocal(c.k, to))
      c.say(
        `local ${to} dev lo src ${to.startsWith("127.") ? "127.0.0.1" : to} uid ${c.p.uid} \n    cache <local> `,
      );
    else if (!reachable(c.k, to)) return rtnl(c, "Network is unreachable");
    else {
      const near = sys.routes.find(
        (r) =>
          r.dst !== "default" &&
          r.dst.includes("/") &&
          network(to, Number(r.dst.split("/")[1])) === r.dst.split("/")[0],
      );
      const r = near ?? sys.routes.find((x) => x.dst === "default");
      const src =
        r?.src ?? sys.links.find((l) => l.name === r?.dev)?.addrs.find((x) => !v6(x.ip))?.ip ?? "";
      c.say(
        `${to}${r?.via ? ` via ${r.via}` : ""} dev ${r?.dev} src ${src} uid ${c.p.uid} \n    cache `,
      );
    }
    return 0;
  }
  if (/^(add|append|replace|change|del(ete)?|flush)$/.test(verb)) {
    if (!c.root) return rtnl(c, "Operation not permitted");
    if (verb === "flush") {
      sys.routes = [];
      return 0;
    }
    const at = (w: string) => {
      const i = a.indexOf(w);
      return i < 0 ? undefined : a[i + 1];
    };
    let dst = (a[0] === "to" ? a[1] : a[0]) ?? "";
    if (dst === "0.0.0.0/0") dst = "default";
    if (dst !== "default" && !/^\d+(\.\d+){3}(\/\d+)?$/.test(dst)) {
      c.err(`Error: any valid prefix is expected rather than "${dst}".\n`);
      return 1;
    }
    dst = dst.replace(/\/32$/, "");
    const via = at("via");
    const dev = at("dev");
    if (dev) find(dev);
    const old = sys.routes.findIndex(
      (r) => r.dst === dst && (!via || r.via === via) && (!dev || r.dev === dev),
    );
    if (verb.startsWith("del")) {
      if (old < 0) return rtnl(c, "No such process");
      sys.routes.splice(old, 1);
      return 0;
    }
    if (
      dst.includes("/") &&
      network(dst.split("/")[0] as string, Number(dst.split("/")[1])) !== dst.split("/")[0]
    ) {
      c.err("Error: Invalid prefix for given prefix length.\n");
      return 2;
    }
    if (via) {
      const near = sys.routes.find(
        (r) =>
          !r.via &&
          r.dst.includes("/") &&
          network(via, Number(r.dst.split("/")[1])) === r.dst.split("/")[0],
      );
      if (!near) {
        c.err("Error: Nexthop has invalid gateway.\n");
        return 2;
      }
      if (sys.routes.some((r) => r.dst === dst) && verb === "add") return rtnl(c, "File exists");
      if (verb !== "add") sys.routes = sys.routes.filter((r) => r.dst !== dst);
      sys.routes.push({
        dst,
        via,
        dev: dev ?? near.dev,
        proto: "",
        metric: at("metric") ? Number(at("metric")) : undefined,
      });
      return 0;
    }
    if (!dev) {
      c.err("Error: Device for nexthop is not up.\n");
      return 2;
    }
    if (sys.routes.some((r) => r.dst === dst) && verb === "add") return rtnl(c, "File exists");
    sys.routes.push({ dst, dev, proto: "" });
    return 0;
  }
  c.err(`Command "${verb}" is unknown, try "ip route help".\n`);
  return 255;
};
const ifconfig: CommandFn = (c: Cmd) => {
  const [name, ...rest] = c.args.filter((x) => x !== "-a");
  if (rest.length > 0)
    c.unsupported(
      "Mudar interface com `ifconfig`",
      "É do pacote antigo net-tools.",
      "Aqui, use `ip addr` e `ip link set`.",
    );
  const list = c.k.sys.links.filter((l) =>
    name ? l.name === name : l.up || c.args.includes("-a"),
  );
  if (name && list.length === 0) {
    c.err(`${name}: error fetching interface information: Device not found\n`);
    return 1;
  }
  for (const l of list) {
    const lo = l.name === "lo";
    c.say(
      `${l.name}: flags=${lo ? "73<UP,LOOPBACK,RUNNING>" : l.up ? "4163<UP,BROADCAST,RUNNING,MULTICAST>" : "4098<BROADCAST,MULTICAST>"}  mtu ${lo ? 65536 : 1500}`,
    );
    for (const x of l.addrs)
      c.say(
        v6(x.ip)
          ? `        inet6 ${x.ip}  prefixlen ${x.prefix}  scopeid ${lo ? "0x10<host>" : "0x20<link>"}`
          : `        inet ${x.ip}  netmask ${dot(2 ** 32 - 2 ** (32 - x.prefix))}${lo ? "" : `  broadcast ${broadcast(x.ip, x.prefix)}`}`,
      );
    c.say(
      `${lo ? "        loop  txqueuelen 1000  (Local Loopback)" : `        ether ${l.mac}  txqueuelen 1000  (Ethernet)`}\n        RX packets ${lo ? "3921  bytes 412880 (412.8 KB)" : "61204  bytes 48211377 (48.2 MB)"}\n        RX errors 0  dropped 0  overruns 0  frame 0\n        TX packets ${lo ? "3921  bytes 412880 (412.8 KB)" : "38117  bytes 5120664 (5.1 MB)"}\n        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0\n`,
    );
  }
  return 0;
};

// ---------- ss e netstat ----------
export const SERVICE: Record<number, string> = {
  21: "ftp",
  22: "ssh",
  25: "smtp",
  53: "domain",
  80: "http",
  123: "ntp",
  443: "https",
  3306: "mysql",
  5432: "postgresql",
  6379: "redis",
  8080: "http-alt",
};
interface Sock {
  proto: string;
  state: string;
  la: string;
  lp: number;
  ra: string;
  rp: string;
  pid?: number;
  process: string;
  uid: number;
}
function sockets(c: Cmd): Sock[] {
  const { sys } = c.k;
  const out: Sock[] = sys.ports
    .filter((p) => c.k.procs.has(p.pid) || p.pid === 0)
    .map((p: Port) => ({
      proto: p.proto,
      state: p.proto === "tcp" ? "LISTEN" : "UNCONN",
      la: p.address,
      lp: p.port,
      ra: p.address.startsWith("[") ? "[::]" : p.address === "*" ? "*" : "0.0.0.0",
      rp: "*",
      pid: p.pid,
      process: p.process,
      uid: c.k.procs.get(p.pid)?.uid ?? 0,
    }));
  if (c.k.procs.get(1398) || sys.ports.some((p) => p.port === 22))
    for (const l of sys.logins.filter((x) => x.out === undefined && v4(x.from)))
      out.push({
        proto: "tcp",
        state: "ESTAB",
        la: "192.168.56.10",
        lp: 22,
        ra: l.from,
        rp: "50522",
        pid: 1398,
        process: "sshd",
        uid: 0,
      });
  return out;
}
const NAMED = (n: number, numeric: boolean) => (numeric ? String(n) : (SERVICE[n] ?? String(n)));
const canSee = (c: Cmd, s: Sock) => c.root || s.uid === c.p.uid;
const ss: CommandFn = (c: Cmd) => {
  const o = c.opts(
    "tulnpa46Heoimsr0xw",
    {
      tcp: "t",
      udp: "u",
      listening: "l",
      numeric: "n",
      processes: "p",
      all: "a",
      ipv4: "4",
      ipv6: "6",
      "no-header": "H",
      extended: "e",
      options: "o",
      info: "i",
      memory: "m",
      summary: "s",
      resolve: "r",
      unix: "x",
      raw: "w",
    },
    "-K -N -Z -b -E -O --kill --net --context --bpf --events --oneline --tos --cgroup",
  );
  const all = sockets(c);
  if (o.has("s")) {
    const tcp = all.filter((s) => s.proto === "tcp");
    const est = tcp.filter((s) => s.state === "ESTAB").length;
    const udp = all.length - tcp.length;
    const six = (l: Sock[]) => l.filter((s) => s.la.startsWith("[")).length;
    c.say(
      `Total: ${142 + all.length}\nTCP:   ${tcp.length} (estab ${est}, closed 0, orphaned 0, timewait 0)\n\nTransport Total     IP        IPv6\nRAW\t  0         0         0        \nUDP\t  ${pad(String(udp), 10)}${pad(String(udp - six(all.filter((s) => s.proto === "udp"))), 10)}${pad(String(six(all.filter((s) => s.proto === "udp"))), 9)}\nTCP\t  ${pad(String(tcp.length), 10)}${pad(String(tcp.length - six(tcp)), 10)}${pad(String(six(tcp)), 9)}\nINET\t  ${pad(String(all.length), 10)}${pad(String(all.length - six(all)), 10)}${pad(String(six(all)), 9)}\nFRAG\t  0         0         0        \n`,
    );
    return 0;
  }
  if (o.has("x") || o.has("w"))
    c.unsupported(
      "`ss -x`",
      "Mostra os sockets Unix, usados entre processos da mesma máquina.",
      "Aqui, use `ss -tulpn` para TCP e UDP.",
    );
  const both = !o.has("t") && !o.has("u");
  let list = all.filter(
    (s) =>
      (both || o.has(s.proto === "tcp" ? "t" : "u")) &&
      (!o.has("4") || !s.la.startsWith("[")) &&
      (!o.has("6") || s.la.startsWith("[")),
  );
  const rest = o.rest
    .join(" ")
    .replace(/\s*(=|==|!=)\s*/g, " $1 ")
    .trim();
  let state = o.has("l") ? "listen" : o.has("a") ? "all" : "conn";
  const words = rest.split(/\s+/).filter(Boolean);
  const tests: ((s: Sock) => boolean)[] = [];
  const bad = (): never => {
    c.err(
      `Error: an inet prefix is expected rather than "${words[0] ?? ""}".\nCannot parse dst/src address.\n`,
    );
    throw new Quit(1);
  };
  while (words.length > 0) {
    const w = (words.shift() as string).replace(/[()]/g, "");
    if (w === "" || w === "and" || w === "&&") continue;
    if (w === "state") {
      state = (words.shift() ?? "").toLowerCase();
      if (
        !/^(established|listening|listen|connected|all|syn-sent|syn-recv|time-wait|close-wait|fin-wait-1|fin-wait-2|closed|last-ack|closing|synchronized|bucket|big|unconnected)$/.test(
          state,
        )
      ) {
        c.err(`ss: wrong state name: ${state}\n`);
        return 255;
      }
    } else if (/^[sd]port$/.test(w)) {
      let op = words.shift() ?? "";
      if (/^:/.test(op)) {
        words.unshift(op);
        op = "=";
      }
      const v = (words.shift() ?? "").replace(/^.*:/, "").replace(/[()]/g, "");
      const n = Number(Object.entries(SERVICE).find(([, x]) => x === v)?.[0] ?? v);
      if (!Number.isInteger(n)) bad();
      const get = (s: Sock) => (w === "sport" ? s.lp : Number(s.rp));
      tests.push((s) =>
        /^(=|==|eq)$/.test(op)
          ? get(s) === n
          : /^(!=|ne|neq)$/.test(op)
            ? get(s) !== n
            : /^(>|gt)$/.test(op)
              ? get(s) > n
              : /^(<|lt)$/.test(op)
                ? get(s) < n
                : /^(>=|ge|geq)$/.test(op)
                  ? get(s) >= n
                  : get(s) <= n,
      );
    } else if (w === "src" || w === "dst") {
      const [h = "", p] = (words.shift() ?? "").split(/:(?=\d+$)/);
      tests.push(
        (s) =>
          (h === "" || (w === "src" ? s.la : s.ra) === h) &&
          (!p || String(w === "src" ? s.lp : s.rp) === p),
      );
    } else if (w === "or" || w === "||")
      c.unsupported(
        "`or` no filtro do `ss`",
        "Junta duas condições.",
        "Aqui, rode um filtro por vez.",
      );
    else {
      words.unshift(w);
      bad();
    }
  }
  if (/^listen/.test(state))
    list = list.filter((s) => s.state === "LISTEN" || (o.has("l") && s.state === "UNCONN"));
  else if (/^(conn|established|connected|synchronized)$/.test(state))
    list = list.filter((s) => s.state === "ESTAB");
  else if (state === "unconnected") list = list.filter((s) => s.state === "UNCONN");
  else if (state !== "all") list = [];
  list = list
    .filter((s) => tests.every((t) => t(s)))
    .sort((a, b) => (a.proto === b.proto ? 0 : a.proto === "udp" ? -1 : 1));
  const netid = both || (o.has("t") && o.has("u"));
  const withState = /^(listen|all|conn|listening)$/.test(state);
  const rows = list.map((s) => ({
    id: s.proto,
    st: s.state,
    rq: "0",
    sq: s.state === "LISTEN" ? (s.lp === 22 ? "128" : s.process === "nginx" ? "511" : "4096") : "0",
    la: s.la,
    lp: NAMED(s.lp, o.has("n")),
    ra: s.ra,
    rp: s.rp,
    who:
      o.has("p") && canSee(c, s) && s.pid
        ? `users:(("${s.process.slice(0, 15)}",pid=${s.pid},fd=${s.proto === "udp" ? 13 : s.state === "ESTAB" ? 4 : s.la.startsWith("[") ? 4 : 3}))`
        : "",
  }));
  const w = (get: (r: (typeof rows)[number]) => string, min: number) =>
    Math.max(min, ...rows.map((r) => get(r).length));
  const [wi, ws, wl, wp, wr, wq] = [
    5,
    w((r) => r.st, 6),
    w((r) => r.la, 13),
    w((r) => r.lp, 4),
    w((r) => r.ra, 12),
    w((r) => r.rp, 4),
  ];
  const line = (r: (typeof rows)[number], head = false) =>
    `${netid ? `${pad(r.id, wi)} ` : ""}${withState ? `${pad(r.st, ws)} ` : ""}${pad(r.rq, 6)} ${pad(r.sq, 6)} ${lpad(r.la, wl)}:${pad(r.lp, wp)}  ${lpad(r.ra, wr)}:${pad(r.rp, wq)} ${o.has("p") || head ? r.who : ""}`.trimEnd();
  if (!o.has("H"))
    c.say(
      line(
        {
          id: "Netid",
          st: "State",
          rq: "Recv-Q",
          sq: "Send-Q",
          la: "Local Address",
          lp: "Port",
          ra: "Peer Address",
          rp: "Port",
          who: o.has("p") ? "Process" : "",
        },
        true,
      ),
    );
  for (const r of rows) c.say(line(r));
  return 0;
};
const netstat: CommandFn = (c: Cmd) => {
  const o = c.opts("tulnpaerWi46s", {
    tcp: "t",
    udp: "u",
    listening: "l",
    numeric: "n",
    programs: "p",
    all: "a",
    route: "r",
    interfaces: "i",
    wide: "W",
  });
  if (o.has("r")) {
    c.say(
      "Kernel IP routing table\nDestination     Gateway         Genmask         Flags   MSS Window  irtt Iface",
    );
    for (const r of c.k.sys.routes) {
      const [net = "", bits] = r.dst.split("/");
      c.say(
        `${pad(r.dst === "default" ? (o.has("n") ? "0.0.0.0" : "default") : net, 15)} ${pad(r.via ?? "0.0.0.0", 15)} ${pad(r.dst === "default" ? "0.0.0.0" : dot(2 ** 32 - 2 ** (32 - Number(bits ?? 32))), 15)} ${pad(r.via ? "UG" : "U", 7)}   0 0          0 ${r.dev}`,
      );
    }
    return 0;
  }
  const both = !o.has("t") && !o.has("u");
  const list = sockets(c).filter(
    (s) =>
      (both || o.has(s.proto === "tcp" ? "t" : "u")) &&
      (o.has("a") || (o.has("l") ? s.state !== "ESTAB" : s.state === "ESTAB")),
  );
  if (o.has("p") && !c.root)
    c.err(
      "(Not all processes could be identified, non-owned process info\n will not be shown, you would have to be root to see it all.)\n",
    );
  c.say(
    `Active Internet connections (${o.has("a") ? "servers and established" : o.has("l") ? "only servers" : "w/o servers"})\nProto Recv-Q Send-Q Local Address           Foreign Address         State      ${o.has("p") ? " PID/Program name    " : ""}`,
  );
  for (const s of list) {
    const six = s.la.startsWith("[");
    const at = (h: string, p: string) => `${h.replace(/[[\]]/g, "")}:${p}`;
    c.say(
      `${pad(s.proto + (six ? "6" : ""), 5)}      0      0 ${pad(at(s.la, NAMED(s.lp, o.has("n"))), 23)} ${pad(at(s.ra, s.rp), 23)} ${pad(s.state === "LISTEN" ? "LISTEN" : s.state === "ESTAB" ? "ESTABLISHED" : "", 11)} ${o.has("p") ? `${canSee(c, s) && s.pid ? `${s.pid}/${s.process}` : "-"}` : ""}`.trimEnd(),
    );
  }
  return 0;
};

// ---------- ping e rota ----------
const rtt = (c: Cmd, ip: string, i: number): number => {
  const near = isLocal(c.k, ip) ? 0.03 : ip.startsWith("192.168.") ? 0.4 : 11;
  return near * (1 + (((num(v4(ip) ? ip : "1.1.1.1") + i * 7919) % 97) / 97) * 0.3);
};
const ms = (n: number) => (n < 1 ? n.toFixed(3) : n < 10 ? n.toFixed(2) : n.toFixed(1));
const ping: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("c:i:W:w:s:qn46t:I:DfOvM:", {}, "-R -b -A -B -L -a -d -p -P");
  const host = o.rest[o.rest.length - 1];
  if (host === undefined) {
    c.err("ping: usage error: Destination address required\n");
    return 1;
  }
  const count = o.has("c") ? Number(o.get("c")) : Number.POSITIVE_INFINITY;
  if (o.has("c") && !(Number.isInteger(count) && count > 0))
    c.fail(`invalid argument: '${o.get("c")}': out of range: 1 <= value <= 9223372036854775807`);
  if (/[/@ ]/.test(host)) c.fail(`${host}: Name or service not known`, 2);
  const to = lookup(c.k, host);
  if ("fail" in to) {
    if (to.fail === "outside") outside(c, host);
    c.fail(
      `${host}: ${to.fail === "servfail" ? "Temporary failure in name resolution" : "Name or service not known"}`,
      2,
    );
  }
  const { ip: at } = to;
  if (!reachable(c.k, at)) c.fail("connect: Network is unreachable", 2);
  const size = Number(o.get("s") ?? 56);
  const name = host === at ? at : `${isLocal(c.k, at) ? host : host} (${at})`;
  c.say(`PING ${host} (${at}) ${size}(${size + 28}) bytes of data.`);
  const every = Number(o.get("i") ?? 1);
  if (every < 0.002 || Number.isNaN(every)) c.fail(`bad timing interval: ${o.get("i")}`);
  const up = isLocal(c.k, at) || alive(at);
  const lan =
    !up &&
    c.k.sys.links.some((l) =>
      l.addrs.some(
        (a) =>
          v4(a.ip) && a.prefix < 32 && v4(at) && network(at, a.prefix) === network(a.ip, a.prefix),
      ),
    );
  const seen: number[] = [];
  let sent = 0;
  let errors = 0;
  const from = c.now;
  const end = () => {
    const loss = sent === 0 ? 0 : ((sent - seen.length) / sent) * 100;
    const time = Math.round(c.now - from);
    c.say(
      `\n--- ${host} ping statistics ---\n${sent} packets transmitted, ${seen.length} received${errors ? `, +${errors} errors` : ""}, ${Number(loss.toFixed(4))}% packet loss, time ${time}ms`,
    );
    if (seen.length > 0) {
      const avg = seen.reduce((a, b) => a + b, 0) / seen.length;
      const dev = Math.sqrt(seen.reduce((a, b) => a + (b - avg) ** 2, 0) / seen.length);
      c.say(
        `rtt min/avg/max/mdev = ${[Math.min(...seen), avg, Math.max(...seen), dev].map((x) => x.toFixed(3)).join("/")} ms`,
      );
    } else c.say("");
    return seen.length > 0 ? 0 : 1;
  };
  c.p.traps = (sig) => {
    if (sig !== SIG.INT) return false;
    c.k.exit(c.p, end());
    return true;
  };
  while (sent < count) {
    sent++;
    if (up) {
      const t = rtt(c, at, sent);
      seen.push(t);
      if (!o.has("q"))
        c.say(
          `${size + 8} bytes from ${name}: icmp_seq=${sent} ttl=${isLocal(c.k, at) || at.startsWith("192.168.") ? 64 : 56} time=${ms(t)} ms`,
        );
    } else if (lan) {
      errors++;
      if (!o.has("q"))
        c.say(
          `From ${c.k.sys.links.find((l) => l.name === "eth0")?.addrs[0]?.ip ?? "192.168.56.10"} icmp_seq=${sent} Destination Host Unreachable`,
        );
    }
    if (o.has("w") && c.now - from >= Number(o.get("w")) * 1000) break;
    if (sent < count) yield { t: "sleep", until: c.now + every * 1000 };
    else if (!up) yield { t: "sleep", until: c.now + Number(o.get("W") ?? 1) * 1000 };
  }
  return end();
};
const trace: CommandFn = (c: Cmd) => {
  const o = c.opts("nIT4m:q:w:p:b", {}, "-U -A -6 -f -g -i");
  const host = o.rest[0];
  if (!host) {
    c.err(`Usage: ${c.name} host\n`);
    return 2;
  }
  const to = lookup(c.k, host);
  if ("fail" in to) {
    if (to.fail === "outside") outside(c, host);
    c.err(
      `${host}: ${to.fail === "servfail" ? "Temporary failure in name resolution" : "Name or service not known"}\nCannot handle "host" cmdline arg \`${host}' on position 1 (argc 1)\n`,
    );
    return 2;
  }
  if (!reachable(c.k, to.ip)) c.fail("connect: Network is unreachable");
  const hops = isLocal(c.k, to.ip)
    ? []
    : to.ip === "192.168.56.1"
      ? []
      : ["192.168.56.1", "10.20.0.1", "203.0.113.9"];
  const up = isLocal(c.k, to.ip) || alive(to.ip);
  if (c.name === "tracepath") {
    c.say(" 1?: [LOCALHOST]                      pmtu 1500");
    hops.forEach((h, i) => {
      c.say(` ${i + 1}:  ${pad(h, 45)} ${ms(rtt(c, h, i))}ms`);
    });
    c.say(
      up
        ? ` ${hops.length + 1}:  ${pad(o.has("n") ? to.ip : host, 45)} ${ms(rtt(c, to.ip, 1))}ms reached\n     Resume: pmtu 1500 hops ${hops.length + 1} back ${hops.length + 1} `
        : ` ${hops.length + 1}:  no reply`,
    );
    return 0;
  }
  c.say(`traceroute to ${host} (${to.ip}), 30 hops max, 60 byte packets`);
  hops.forEach((h, i) => {
    c.say(
      `${lpad(String(i + 1), 2)}  ${h}${o.has("n") ? "" : ` (${h})`}  ${[1, 2, 3].map((x) => `${ms(rtt(c, i === 0 ? h : "1.1.1.1", x + i) * (0.5 + i / 6))} ms`).join("  ")}`,
    );
  });
  if (up)
    c.say(
      `${lpad(String(hops.length + 1), 2)}  ${o.has("n") ? to.ip : `${host} (${to.ip})`}  ${[1, 2, 3].map((x) => `${ms(rtt(c, to.ip, x))} ms`).join("  ")}`,
    );
  else
    for (let i = hops.length + 1; i <= Math.min(30, Number(o.get("m") ?? 30)); i++)
      c.say(`${lpad(String(i), 2)}  * * *`);
  return 0;
};

// ---------- DNS ----------
type Answer = {
  status: "NOERROR" | "NXDOMAIN" | "SERVFAIL";
  rows: [string, number, string, string][];
  authority?: string;
};
const TTL = 3600;
function resolve(
  c: Cmd,
  raw: string,
  type: string,
  server?: string,
): Answer | "timeout" | "outside" {
  const name = raw.replace(/\.$/, "").toLowerCase();
  const own = !server || /^127\./.test(server);
  if (own ? !dnsWorks(c.k) && !inHosts(c.k, name) : !online(c.k))
    return own && c.k.sys.ports.some((p) => p.port === 53)
      ? { status: "SERVFAIL", rows: [] }
      : "timeout";
  if (type === "PTR") {
    const back = name
      .replace(/\.in-addr\.arpa$/, "")
      .split(".")
      .reverse()
      .join(".");
    const host = Object.entries(DNS).find(([, r]) => r.a?.includes(back))?.[0];
    return host
      ? { status: "NOERROR", rows: [[`${name}.`, TTL, "PTR", `${host}.`]] }
      : { status: "NXDOMAIN", rows: [] };
  }
  // O resolvido local também responde pelo /etc/hosts.
  if (own) {
    const local =
      inHosts(c.k, name, type === "AAAA") ??
      (name === "localhost" && type === "A" ? "127.0.0.1" : undefined);
    if (local && (type === "A" || type === "AAAA"))
      return { status: "NOERROR", rows: [[`${name}.`, 0, type, local]] };
  }
  const rec = DNS[name];
  if (!rec) {
    if (isPublic(name)) return "outside";
    return {
      status: "NXDOMAIN",
      rows: [],
      authority:
        ".\t\t\t86400\tIN\tSOA\ta.root-servers.net. nstld.verisign-grs.com. 2026031001 1800 900 604800 86400",
    };
  }
  const rows: [string, number, string, string][] = [];
  let real = rec;
  let label = `${name}.`;
  if (rec.cname) {
    rows.push([label, TTL, "CNAME", rec.cname]);
    label = rec.cname;
    real = DNS[rec.cname.replace(/\.$/, "")] ?? {};
    if (type === "CNAME") return { status: "NOERROR", rows };
  }
  const add = (t: string, list: string[] | undefined) => {
    for (const v of list ?? []) rows.push([label, TTL, t, v]);
  };
  if (type === "A" || type === "ANY") add("A", real.a);
  if (type === "AAAA" || type === "ANY") add("AAAA", real.aaaa);
  if (type === "MX" || type === "ANY")
    add(
      "MX",
      real.mx?.map(([p, h]) => `${p} ${h}`),
    );
  if (type === "NS" || type === "ANY") add("NS", real.ns);
  if (type === "TXT" || type === "ANY")
    add(
      "TXT",
      real.txt?.map((t) => `"${t}"`),
    );
  if (type === "SOA" && real.ns)
    add("SOA", [`${real.ns[0]} hostmaster.${name}. 2026021001 7200 3600 1209600 3600`]);
  return { status: "NOERROR", rows };
}
/** O servidor não atende: as linhas de erro do `dig`, do `host` e do `nslookup`, uma por tentativa. */
function silent(c: Cmd, at: string, name: string, tries: number): string {
  const setup = `;; UDP setup with ${at}#53(${at}) for ${name} failed: network unreachable.\n;; no servers could be reached\n`;
  if (!reachable(c.k, at)) return setup.repeat(tries);
  const why = isLocal(c.k, at) ? "connection refused" : "timed out";
  return `;; communications error to ${at}#53: ${why}\n`.repeat(tries);
}
/** Servidores de DNS que existem nesta rede. */
const RESOLVERS = /^127\.0\.0\.53$|^8\.8\.[48]\.[48]$|^1\.[01]\.[01]\.1$|^192\.168\.56\.1$/;
/**
 * Ninguém responde DNS neste endereço: ou a máquina não o conhece, ou nela a porta 53 está fechada.
 * `asked`: a pessoa escolheu o servidor na linha de comando.
 */
const deaf = (c: Cmd, at: string, asked: boolean): boolean =>
  (asked && !RESOLVERS.test(at)) ||
  (isLocal(c.k, at) &&
    !c.k.sys.ports.some(
      (p) => p.port === 53 && [at, "0.0.0.0", "*"].includes(p.address.replace(/%.*/, "")),
    ));
/** Endereço do servidor escolhido na linha de comando, que pode ser um nome. */
const chosen = (c: Cmd, server: string): string => {
  const to = lookup(c.k, server);
  return "fail" in to ? server : to.ip;
};
/** Servidor que o `/etc/resolv.conf` manda perguntar. */
const nameserver = (c: Cmd): string =>
  /^\s*nameserver\s+(\S+)/m.exec(asRoot(c).look("/etc/resolv.conf")?.data ?? "")?.[1] ??
  "127.0.0.1";
const TYPES = "A AAAA MX NS TXT CNAME SOA PTR ANY SRV CAA DNSKEY DS".split(" ");
const dig: CommandFn = (c: Cmd) => {
  let server: string | undefined;
  let name: string | undefined;
  let type = "A";
  const plus = new Set<string>();
  let tries = 3;
  const args = [...c.args];
  while (args.length > 0) {
    const a = args.shift() as string;
    if (a.startsWith("@")) server = a.slice(1);
    else if (a.startsWith("+")) {
      plus.add(a.slice(1).replace(/=.*/, ""));
      const n = /^\+(tries|retry)=(\d+)$/.exec(a);
      if (n) tries = Math.max(1, Number(n[2]) + (n[1] === "retry" ? 1 : 0));
    } else if (a === "-x") {
      const ipx = args.shift() ?? "";
      name = `${ipx.split(".").reverse().join(".")}.in-addr.arpa`;
      type = "PTR";
    } else if (a === "-t") type = (args.shift() ?? "A").toUpperCase();
    else if (a === "-p" || a === "-q" || a === "-b" || a === "-c") {
      const v = args.shift();
      if (a === "-q") name = v;
    } else if (a === "-4" || a === "-6" || a === "IN") continue;
    else if (a === "-v") {
      c.err("DiG 9.18.24-0ubuntu5-Ubuntu\n");
      return 0;
    } else if (a.startsWith("-")) {
      c.err(
        `Invalid option: ${a}\nUsage:  dig [@global-server] [domain] [q-type] [q-class] {q-opt}\n            {global-d-opt} host [@local-server] {local-d-opt}\n            [ host [@local-server] {local-d-opt} [...]]\n\nUse "dig -h" (or "dig -h | more") for complete list of options\n`,
      );
      return 1;
    } else if (TYPES.includes(a.toUpperCase()) && (name !== undefined || !a.includes(".")))
      type = a.toUpperCase();
    else name = a;
  }
  if (plus.has("trace"))
    c.unsupported(
      "`dig +trace`",
      "Refaz a consulta desde os servidores raiz, passo a passo.",
      "Aqui, use `dig NS example.com` para ver quem responde pelo domínio.",
    );
  if (name === undefined)
    c.unsupported(
      "`dig` sem nome",
      "Pergunta pelos servidores raiz do DNS.",
      "Aqui, diga um nome: `dig example.com`.",
    );
  let at = "127.0.0.53";
  if (server !== undefined) {
    const to = lookup(c.k, server);
    if ("fail" in to) {
      c.err(`dig: couldn't get address for '${server}': not found\n`);
      return 9;
    }
    at = to.ip;
  } else at = nameserver(c);
  const r = deaf(c, at, server !== undefined)
    ? "timeout"
    : resolve(c, name, type, server === undefined ? undefined : at);
  if (r === "outside") return outside(c, name);
  const banner = `\n; <<>> DiG 9.18.24-0ubuntu5-Ubuntu <<>> ${c.args.join(" ")}\n;; global options: +cmd`;
  if (r === "timeout") {
    const errors = silent(c, at, name, tries);
    const quiet = plus.has("short") || plus.has("noall");
    if (!reachable(c.k, at)) c.out(errors);
    else c.say(`${errors}${quiet ? "" : `${banner}\n`};; no servers could be reached`);
    return 9;
  }
  if (plus.has("short")) {
    for (const x of r.rows) c.say(x[3]);
    return 0;
  }
  const tabs = (s: string, w: number) =>
    s + "\t".repeat(Math.max(1, Math.ceil((w - s.length) / 8)));
  const row = ([n, ttl, t, v]: [string, number, string, string]) =>
    `${tabs(n, 24)}${ttl}\tIN\t${t}\t${v}`;
  const none = plus.has("noall");
  const show = (k: string) => (none ? plus.has(k) : !plus.has(`no${k}`));
  if (show("cmd") && !none) c.say(banner);
  if (show("comments"))
    c.say(
      `;; Got answer:\n;; ->>HEADER<<- opcode: QUERY, status: ${r.status}, id: ${10000 + ((num("0.0.0.0") + name.length * 3571 + type.length * 97) % 50000)}\n;; flags: qr rd ra; QUERY: 1, ANSWER: ${r.rows.length}, AUTHORITY: ${r.authority ? 1 : 0}, ADDITIONAL: 1\n\n;; OPT PSEUDOSECTION:\n; EDNS: version: 0, flags:; udp: ${isLocal(c.k, at) ? 65494 : 512}`,
    );
  if (show("question"))
    c.say(`;; QUESTION SECTION:\n;${tabs(`${name.replace(/\.$/, "")}.`, 31)}IN\t${type}\n`);
  if (show("answer") && r.rows.length > 0)
    c.say(`${none ? "" : ";; ANSWER SECTION:\n"}${r.rows.map(row).join("\n")}${none ? "" : "\n"}`);
  if (show("authority") && r.authority)
    c.say(`${none ? "" : ";; AUTHORITY SECTION:\n"}${r.authority}${none ? "" : "\n"}`);
  if (show("stats"))
    c.say(
      `;; Query time: ${isLocal(c.k, at) ? 2 : 14} msec\n;; SERVER: ${at}#53(${at}) (UDP)\n;; WHEN: ${strftime("%a %b %d %H:%M:%S %Z %Y", c.now, c.k.sys.timezone)}\n;; MSG SIZE  rcvd: ${40 + name.length + r.rows.length * 16}\n`,
    );
  return 0;
};
const host: CommandFn = (c: Cmd) => {
  const o = c.opts("t:av", {}, "-C -l -T -W -4 -6");
  const name = o.rest[0];
  if (!name) {
    c.err(
      "Usage: host [-aCdilrTvVw] [-c class] [-N ndots] [-t type] [-W time]\n            [-R number] [-m flag] [-p port] hostname [server]\n",
    );
    return 1;
  }
  const back = v4(name);
  const q = back ? `${name.split(".").reverse().join(".")}.in-addr.arpa` : name;
  const types = back
    ? ["PTR"]
    : o.has("t")
      ? [(o.get("t") as string).toUpperCase()]
      : ["A", "AAAA", "MX"];
  let any = false;
  let first: Answer | undefined;
  for (const t of types) {
    const at = o.rest[1] ? chosen(c, o.rest[1]) : nameserver(c);
    const r = deaf(c, at, o.rest[1] !== undefined) ? "timeout" : resolve(c, q, t, o.rest[1]);
    if (r === "outside") return outside(c, name);
    if (r === "timeout") {
      c.out(silent(c, at, q, 2));
      if (reachable(c.k, at)) c.say(";; no servers could be reached");
      return 1;
    }
    first ??= r;
    if (r.status !== "NOERROR") break;
    for (const [n, , k, v] of r.rows) {
      if (k === "CNAME" && any) continue;
      any = true;
      const l = n.replace(/\.$/, "");
      c.say(
        k === "A"
          ? `${l} has address ${v}`
          : k === "AAAA"
            ? `${l} has IPv6 address ${v}`
            : k === "MX"
              ? `${l} mail is handled by ${v}`
              : k === "CNAME"
                ? `${l} is an alias for ${v}`
                : k === "NS"
                  ? `${l} name server ${v}`
                  : k === "TXT"
                    ? `${l} descriptive text ${v}`
                    : k === "PTR"
                      ? `${l} domain name pointer ${v}`
                      : `${l} has ${k} record ${v}`,
      );
    }
  }
  if (first && first.status !== "NOERROR") {
    c.say(`Host ${q} not found: ${first.status === "NXDOMAIN" ? "3(NXDOMAIN)" : "2(SERVFAIL)"}`);
    return 1;
  }
  if (!any) c.say(`${name} has no ${types[0]} record`);
  return 0;
};
const nslookup: CommandFn = (c: Cmd) => {
  let type = "A";
  const rest = c.args.filter((a) => {
    const m = /^-(?:type|query|q)=(\w+)$/i.exec(a);
    if (m) type = (m[1] as string).toUpperCase();
    return !m;
  });
  const name = rest[0];
  if (!name)
    c.unsupported(
      "`nslookup` sem nome",
      "Abre um modo interativo.",
      "Aqui, use `nslookup example.com`.",
    );
  const back = v4(name);
  const at = rest[1] ? chosen(c, rest[1]) : nameserver(c);
  const asked = back ? `${name.split(".").reverse().join(".")}.in-addr.arpa` : name;
  const r = deaf(c, at, rest[1] !== undefined)
    ? "timeout"
    : resolve(c, asked, back ? "PTR" : type, rest[1]);
  if (r === "outside") return outside(c, name);
  if (r === "timeout") {
    c.out(silent(c, at, asked, 3));
    c.say(reachable(c.k, at) ? ";; no servers could be reached\n" : "");
    return 1;
  }
  c.say(`Server:\t\t${rest[1] ?? at}\nAddress:\t${at}#53\n`);
  if (r.status !== "NOERROR") {
    c.say(`** server can't find ${name}: ${r.status}\n`);
    return 1;
  }
  if (r.rows.length > 0) c.say("Non-authoritative answer:");
  for (const [n, , k, v] of r.rows) {
    const l = n.replace(/\.$/, "");
    c.say(
      k === "A" || k === "AAAA"
        ? `Name:\t${l}\nAddress: ${v}`
        : k === "MX"
          ? `${l}\tmail exchanger = ${v}`
          : k === "CNAME"
            ? `${l}\tcanonical name = ${v}`
            : k === "NS"
              ? `${l}\tnameserver = ${v}`
              : k === "TXT"
                ? `${l}\ttext = ${v}`
                : k === "PTR"
                  ? `${l}\tname = ${v}`
                  : `${l}\t${k} = ${v}`,
    );
  }
  if (r.rows.length === 0) c.say(`*** Can't find ${name}: No answer`);
  c.say("");
  return 0;
};
const resolvectl: CommandFn = (c: Cmd) => {
  const [verb = "status", ...rest] = c.args.filter((a) => !a.startsWith("--"));
  if (!c.k.systemd.isActive("systemd-resolved")) {
    c.err("Failed to get global data: Unit dbus-org.freedesktop.resolve1.service not found.\n");
    return 1;
  }
  if (verb === "status") {
    c.say(
      "Global\n         Protocols: -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported\n  resolv.conf mode: stub\n\nLink 2 (eth0)\n    Current Scopes: DNS\n         Protocols: +DefaultRoute -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported\nCurrent DNS Server: 192.168.56.1\n       DNS Servers: 192.168.56.1",
    );
    return 0;
  }
  if (verb === "query") {
    let code = 0;
    for (const n of rest) {
      const r = resolve(c, n, "A");
      if (r === "outside") return outside(c, n);
      if (r === "timeout" || r.rows.length === 0) {
        c.err(
          `${n}: resolve call failed: ${r === "timeout" ? "No appropriate name servers or networks for name found" : r.status === "NXDOMAIN" ? `'${n}' not found` : "Name does not have any RR of the requested type"}\n`,
        );
        code = 1;
        continue;
      }
      c.say(
        `${r.rows
          .filter((x) => x[2] === "A")
          .map((x, i) => `${i === 0 ? `${n}: ` : " ".repeat(n.length + 2)}${x[3]}`)
          .join(
            "\n",
          )}\n\n-- Information acquired via protocol DNS in 2.1ms.\n-- Data is authenticated: no; Data was acquired via local or encrypted transport: no\n-- Data from: ${inHosts(c.k, n) ? "synthetic" : "cache network"}`,
      );
    }
    return code;
  }
  if (verb === "flush-caches" || verb === "reset-statistics") return 0;
  if (verb === "dns" && rest.length === 0) {
    c.say("Global:\nLink 2 (eth0): 192.168.56.1");
    return 0;
  }
  if (verb === "statistics") {
    c.say(
      "Transactions:\n                       Current Transactions: 0\n                         Total Transactions: 214\nCache:\n                         Current Cache Size: 6\n                                 Cache Hits: 118\n                               Cache Misses: 96",
    );
    return 0;
  }
  return c.unsupported(
    `\`resolvectl ${verb}\``,
    "É um subcomando do systemd-resolved.",
    "Aqui há `status`, `query`, `dns` e `flush-caches`.",
  );
};
const networkctl: CommandFn = (c: Cmd) => {
  const [verb = "list"] = c.args.filter((a) => !a.startsWith("-"));
  if (verb === "list") {
    const rows = c.k.sys.links.map(
      (l, i) =>
        `${lpad(String(i + 1), 3)} ${pad(l.name, 4)} ${pad(l.name === "lo" ? "loopback" : "ether", 8)} ${pad(l.name === "lo" ? "carrier" : l.up ? "routable" : "off", 11)} ${l.name === "lo" ? "unmanaged" : "configured"}`,
    );
    c.say(
      `IDX LINK TYPE     OPERATIONAL SETUP     \n${rows.join("\n")}\n\n${rows.length} links listed.`,
    );
    return 0;
  }
  if (verb === "status") {
    c.say(
      `●        State: ${online(c.k) ? "routable" : "off"}\n  Online state: ${online(c.k) ? "online" : "offline"}\n       Address: 192.168.56.10 on eth0\n       Gateway: 192.168.56.1 on eth0\n           DNS: 192.168.56.1`,
    );
    return 0;
  }
  return c.unsupported(
    `\`networkctl ${verb}\``,
    "É um subcomando do systemd-networkd.",
    "Aqui há `list` e `status`.",
  );
};
const hostname: CommandFn = (c: Cmd) => {
  const { sys } = c.k;
  const o = c.opts("Ifsidb:F:A", {
    "all-ip-addresses": "I",
    fqdn: "f",
    long: "f",
    short: "s",
    "ip-address": "i",
    domain: "d",
  });
  const ips = () =>
    sys.links
      .filter((l) => l.name !== "lo" && l.up)
      .flatMap((l) => l.addrs.filter((a) => a.scope === "global").map((a) => a.ip));
  if (o.has("I")) c.say(`${ips().join(" ")} `);
  else if (o.has("i")) c.say(inHosts(c.k, sys.hostname) ?? "127.0.1.1");
  else if (o.has("f") || o.has("s") || o.has("A"))
    c.say(o.has("s") ? (sys.hostname.split(".")[0] as string) : sys.hostname);
  else if (o.has("d")) c.say(sys.hostname.split(".").slice(1).join("."));
  else {
    const name =
      o.rest[0] ?? o.get("b") ?? (o.has("F") ? c.fs.read(o.get("F") as string).trim() : undefined);
    if (name === undefined) c.say(sys.hostname);
    else {
      if (!c.root) c.fail("you must be root to change the host name");
      sys.hostname = name;
      sys.sysctl.set("kernel.hostname", name);
    }
  }
  return 0;
};

// ---------- nc ----------
const nc: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("zvnulw:kNq:p:s:46tCd", {}, "-e -c -X -x -U -b -D -i -I -O -P -S -T -V -W -Z");
  const verbose = o.has("v");
  if (o.has("l")) {
    const port = Number(o.get("p") ?? o.rest[o.rest.length - 1]);
    if (!(port > 0 && port < 65536)) c.fail("missing port with option -l");
    if (port < 1024 && !c.root) c.fail("Permission denied");
    const proto = o.has("u") ? "udp" : "tcp";
    const mine = { proto, port, address: "0.0.0.0", process: "nc", pid: c.p.pid } as const;
    if (!c.k.sys.bind(mine, c.p.service)) c.fail("Address already in use");
    if (verbose) c.err(`Listening on 0.0.0.0 ${port}\n`);
    for (;;) yield { t: "sleep", until: c.now + 3600_000 };
  }
  const [name, spec] = o.rest;
  if (!name || !spec) {
    c.err(
      "usage: nc [-46CDdFhklNnrStUuvZz] [-I length] [-i interval] [-M ttl]\n\t  [-m minttl] [-O length] [-P proxy_username] [-p source_port]\n\t  [-q seconds] [-s sourceaddr] [-T keyword] [-V rtable] [-W recvlimit]\n\t  [-w timeout] [-X proxy_protocol] [-x proxy_address[:port]]\n\t  [destination] [port]\n",
    );
    return 1;
  }
  const to = lookup(c.k, name);
  if ("fail" in to) {
    if (to.fail === "outside") outside(c, name);
    c.fail(
      `getaddrinfo for host "${name}" port ${spec}: ${to.fail === "servfail" ? "Temporary failure in name resolution" : "Name or service not known"}`,
    );
  }
  const range = /^(\d+)-(\d+)$/.exec(spec);
  const named = Object.entries(SERVICE).find(([, n]) => n === spec)?.[0];
  const [lo, hi] = range
    ? [Number(range[1]), Number(range[2])]
    : [Number(named ?? spec), Number(named ?? spec)];
  if (!(lo > 0 && hi < 65536))
    c.fail(`port number ${/^\d+$/.test(spec) ? "too large" : "invalid"}: ${spec}`);
  let code = 1;
  const shown = name === to.ip ? `${name}` : `${name} (${to.ip})`;
  for (let port = lo; port <= Math.min(hi, lo + 2000); port++) {
    if (o.has("u")) {
      const on = isLocal(c.k, to.ip)
        ? c.k.sys.ports.some((p) => p.proto === "udp" && p.port === port)
        : true;
      if (on) {
        code = 0;
        if (verbose)
          c.err(`Connection to ${shown} ${port} port [udp/${SERVICE[port] ?? "*"}] succeeded!\n`);
      }
      continue;
    }
    const r = dial(c.k, to.ip, port);
    if (r === "timeout") yield { t: "sleep", until: c.now + Number(o.get("w") ?? 3) * 1000 };
    if (r !== "open") {
      if (verbose)
        c.err(
          `nc: connect to ${shown} port ${port} (tcp) ${r === "timeout" ? "timed out: Operation now in progress" : `failed: ${r === "refused" ? "Connection refused" : "Network is unreachable"}`}\n`,
        );
      continue;
    }
    code = 0;
    if (verbose)
      c.err(`Connection to ${shown} ${port} port [tcp/${SERVICE[port] ?? "*"}] succeeded!\n`);
    if (o.has("z")) continue;
    const proc = c.k.sys.ports.find((p) => p.port === port)?.process ?? "";
    if (proc === "sshd") {
      c.say("SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13");
      if (c.tty(0)) yield* c.stdin();
      return 0;
    }
    const req = yield* c.stdin();
    const m = /^([A-Z]+) (\S+) HTTP\/([\d.]+)\r?\n([\s\S]*?)(?:\r?\n\r?\n|$)([\s\S]*)$/.exec(req);
    if (!m) {
      if (/nginx|apache/.test(proc))
        c.out(
          "HTTP/1.1 400 Bad Request\r\nServer: nginx/1.24.0 (Ubuntu)\r\nContent-Length: 0\r\nConnection: close\r\n\r\n",
        );
      return 0;
    }
    const headers = new Map(
      (m[4] as string)
        .split(/\r?\n/)
        .filter(Boolean)
        .map(
          (l) =>
            [l.split(":")[0]?.toLowerCase() ?? "", l.slice(l.indexOf(":") + 1).trim()] as [
              string,
              string,
            ],
        ),
    );
    const res = http(c.k, to.ip, {
      method: m[1] as string,
      path: m[2] as string,
      port,
      ssl: false,
      headers,
      host: (headers.get("host") ?? name).replace(/:\d+$/, ""),
      from: "127.0.0.1",
      body: m[5],
    });
    if (res)
      c.out(
        `HTTP/1.1 ${res.status} ${reason(res.status)}\r\n${res.headers.map(([k, v]) => `${k}: ${v === "@" ? res.body.length : v}\r\n`).join("")}\r\n${m[1] === "HEAD" ? "" : res.body}`,
      );
    return 0;
  }
  return code;
};

// ---------- ufw ----------
const saveUfw = (c: Cmd) => writeUfw(asRoot(c), c.k.sys.ufw);
/** Aplicativos em /etc/ufw/applications.d. */
function apps(c: Cmd): Map<string, { title: string; desc: string; ports: string }> {
  const fs = asRoot(c);
  const out = new Map<string, { title: string; desc: string; ports: string }>();
  const dir = "/etc/ufw/applications.d";
  if (!fs.isDir(dir)) return out;
  for (const f of fs.readdir(dir)) {
    let cur = { title: "", desc: "", ports: "" };
    for (const l of fs.read(`${dir}/${f}`).split("\n")) {
      const h = /^\[(.+)\]$/.exec(l.trim());
      if (h) {
        cur = { title: "", desc: "", ports: "" };
        out.set(h[1] as string, cur);
      } else if (l.startsWith("title=")) cur.title = l.slice(6);
      else if (l.startsWith("description=")) cur.desc = l.slice(12);
      else if (l.startsWith("ports=")) cur.ports = l.slice(6);
    }
  }
  return out;
}
const ACTIONS = /^(allow|deny|reject|limit)$/;
const ufw: CommandFn = function* (c: Cmd): Co {
  const fw = c.k.sys.ufw;
  const args = [...c.args];
  const die = (s: string): never => {
    c.err(`ERROR: ${s}\n`);
    throw new Quit(1);
  };
  let force = false;
  let dry = false;
  while (args[0]?.startsWith("--")) {
    const f = args.shift();
    if (f === "--force") force = true;
    else if (f === "--dry-run") dry = true;
    else if (f === "--version") {
      c.say("ufw 0.36.2\nCopyright 2008-2023 Canonical Ltd.");
      return 0;
    } else if (f === "--help") {
      c.help();
      return 0;
    } else die("Invalid syntax");
  }
  const verb = args.shift();
  if (verb === undefined) return die("not enough args");
  if (verb === "help") {
    c.help();
    return 0;
  }
  if (!c.root) die("You need to be root to run this script");
  if (dry)
    c.unsupported(
      "`ufw --dry-run`",
      "Mostra as regras do iptables sem aplicar nada.",
      "Aqui, confira com `ufw status numbered`.",
    );
  const yes = function* (q: string): Co<boolean> {
    if (force) return true;
    c.out(q);
    const a = yield* c.line();
    const ok = /^y(es)?\s*$/i.test((a ?? "").trim());
    if (!ok) c.say("Aborted");
    return ok;
  };
  const table = (mode: string) => {
    const wide = mode !== "";
    const line = (a: string, b: string, d: string) => `${pad(a, 26)} ${pad(b, 11)} ${pad(d, 26)}`;
    const row = (r: FirewallRule, i: number) => {
      const six = r.v6 ? " (v6)" : "";
      const text = line(
        `${r.to}${six}`,
        `${r.action}${wide || r.dir === "OUT" ? ` ${r.dir}` : ""}`,
        `${r.from}${six}`,
      );
      return `${mode === "numbered" ? `[${lpad(String(i + 1), 2)}] ` : ""}${text}${mode === "numbered" && r.dir === "OUT" ? " (out)" : ""}${r.comment ? ` # ${r.comment}` : ""}`;
    };
    // Só a lista numerada segue a ordem das regras: nas outras, as de saída vêm num bloco à parte.
    const text = (out: boolean) => fw.rules.filter((r) => (r.dir === "OUT") === out).map(row);
    const rows =
      mode === "numbered"
        ? fw.rules.map(row)
        : [text(false).join("\n"), text(true).join("\n")].filter(Boolean).join("\n\n").split("\n");
    const gap = mode === "numbered" ? "     " : "";
    if (fw.rules.length > 0)
      c.say(
        `\n${gap}${line("To", "Action", "From").trimEnd()}\n${gap}${line("--", "------", "----").trimEnd()}\n${rows.join("\n")}\n`,
      );
  };
  switch (verb) {
    case "enable": {
      if (
        !fw.active &&
        !(yield* yes(
          "Command may disrupt existing ssh connections. Proceed with operation (y|n)? ",
        ))
      )
        return 0;
      fw.active = true;
      saveUfw(c);
      c.say("Firewall is active and enabled on system startup");
      return 0;
    }
    case "enable-if-configured":
      loadUfw(asRoot(c), fw);
      return 0;
    case "disable":
      fw.active = false;
      saveUfw(c);
      c.say("Firewall stopped and disabled on system startup");
      return 0;
    case "reload":
      loadUfw(asRoot(c), fw);
      c.say(fw.active ? "Firewall reloaded" : "Firewall not enabled (skipping reload)");
      return 0;
    case "reset": {
      if (
        !(yield* yes(
          "Resetting all rules to installed defaults. This may disrupt existing ssh\nconnections. Proceed with operation (y|n)? ",
        ))
      )
        return 0;
      Object.assign(fw, {
        active: false,
        rules: [],
        incoming: "deny",
        outgoing: "allow",
        logging: "low",
      });
      saveUfw(c);
      c.say(
        FW_FILES.map(
          ([, p]) =>
            `Backing up '${p.replace(/^.*\//, "")}' to '${p}.${strftime("%Y%m%d_%H%M%S", c.now)}'`,
        ).join("\n"),
      );
      return 0;
    }
    case "logging": {
      const l = args[0] ?? die("Invalid syntax");
      if (!/^(on|off|low|medium|high|full)$/.test(l)) die(`Invalid log level '${l}'`);
      fw.logging = l === "on" ? "low" : l;
      saveUfw(c);
      c.say(l === "off" ? "Logging disabled" : "Logging enabled");
      return 0;
    }
    case "default": {
      const [p = "", dir = "incoming"] = args;
      const d = {
        in: "incoming",
        incoming: "incoming",
        input: "incoming",
        out: "outgoing",
        outgoing: "outgoing",
        output: "outgoing",
        routed: "routed",
        forward: "routed",
      }[dir];
      if (!/^(allow|deny|reject)$/.test(p) || !d) die("Invalid syntax");
      if (d === "incoming") fw.incoming = p;
      else if (d === "outgoing") fw.outgoing = p;
      else fw.routed = p;
      saveUfw(c);
      c.say(`Default ${d} policy changed to '${p}'\n(be sure to update your rules accordingly)`);
      return 0;
    }
    case "status": {
      const mode = args[0] ?? "";
      if (!/^(verbose|numbered)?$/.test(mode)) die("Invalid syntax");
      if (!fw.active) {
        c.say("Status: inactive");
        return 0;
      }
      c.say("Status: active");
      if (mode === "verbose")
        c.say(
          `Logging: ${fw.logging === "off" ? "off" : `on (${fw.logging})`}\nDefault: ${fw.incoming} (incoming), ${fw.outgoing} (outgoing), ${fw.routed} (routed)\nNew profiles: skip`,
        );
      table(mode);
      return 0;
    }
    case "app": {
      const list = apps(c);
      if (args[0] === "list") {
        c.say(
          `Available applications:\n${[...list.keys()]
            .sort()
            .map((x) => `  ${x}`)
            .join("\n")}`,
        );
        return 0;
      }
      if (args[0] === "info") {
        const a = list.get(args[1] ?? "");
        if (!a) die(`Could not find profile '${args[1]}'`);
        else {
          const ports = a.ports.split("|");
          c.say(
            `Profile: ${args[1]}\nTitle: ${a.title}\nDescription: ${a.desc}\n\nPort${ports.length > 1 || /[,]/.test(a.ports) ? "s" : ""}:\n${ports.map((x) => `  ${x}`).join("\n")}`,
          );
        }
        return 0;
      }
      return c.unsupported(
        `\`ufw app ${args[0] ?? ""}\``,
        "Mexe nos perfis de aplicativo.",
        "Aqui há `ufw app list` e `ufw app info NOME`.",
      );
    }
    case "show":
      if (args[0] === "added") {
        c.say(
          `Added user rules (see 'ufw status' for running firewall):\n${
            fw.rules
              .filter((r) => !r.v6)
              .map(
                (r) =>
                  `ufw ${r.action.toLowerCase()}${r.dir === "OUT" ? " out" : ""} ${r.from === "Anywhere" ? r.to : `from ${r.from} to any${/^\d/.test(r.to) ? ` port ${r.to.replace("/", " proto ")}` : ""}`}`,
              )
              .join("\n") || "(None)"
          }`,
        );
        return 0;
      }
      return c.unsupported(
        `\`ufw show ${args[0] ?? ""}\``,
        "Mostra as regras em formato do iptables.",
        "Aqui, use `ufw status verbose` ou `ufw show added`.",
      );
    case "route":
      return c.unsupported(
        "`ufw route`",
        "Define regras para pacotes que só atravessam a máquina.",
        "Aqui, pratique com regras de entrada e saída.",
      );
    case "version":
      c.say("ufw 0.36.2\nCopyright 2008-2023 Canonical Ltd.");
      return 0;
  }
  // regras: [delete|insert N] ação [in|out] ...
  let remove = false;
  let at: number | undefined;
  let word = verb;
  if (verb === "delete") {
    if (/^\d+$/.test(args[0] ?? "")) {
      const n = Number(args[0]);
      const r = fw.rules[n - 1];
      if (!r) return die(`Could not find rule '${n}'`);
      const what = `${r.action.toLowerCase()}${r.dir === "OUT" ? " out" : ""} ${r.from === "Anywhere" ? r.to : `from ${r.from}${/^\d/.test(r.to) ? ` to any port ${r.to.replace("/", " proto ")}` : ""}`}`;
      if (!(yield* yes(`Deleting:\n ${what}\nProceed with operation (y|n)? `))) return 0;
      fw.rules.splice(n - 1, 1);
      saveUfw(c);
      c.say(`Rule deleted${r.v6 ? " (v6)" : ""}`);
      return 0;
    }
    remove = true;
    word = args.shift() ?? "";
  } else if (verb === "insert" || verb === "prepend") {
    at = verb === "prepend" ? 1 : Number(args.shift());
    if (!(at >= 1)) die("Invalid position ''");
    if (at > Math.max(1, fw.rules.filter((r) => !r.v6).length)) die(`Invalid position '${at}'`);
    word = args.shift() ?? "";
  } else if (verb === "rule") word = args.shift() ?? "";
  if (!ACTIONS.test(word)) return die("Invalid syntax");
  const action = word.toUpperCase() as FirewallRule["action"];
  let dir: "IN" | "OUT" = "IN";
  let from = "Anywhere";
  let to = "Anywhere";
  let port: string | undefined;
  let sport: string | undefined;
  let proto: string | undefined;
  let app: string | undefined;
  let comment: string | undefined;
  let iface = "";
  const known = apps(c);
  // O `ufw` guarda o endereço da rede: `10.0.0.7/24` vira `10.0.0.0/24`.
  const netOf = (v: string) => {
    const [ip, bits] = v.split("/") as [string, string?];
    if (bits === undefined || bits === "32" || (bits === "128" && ip.includes(":"))) return ip;
    return ip.includes(":") ? v : `${network(ip, Number(bits))}/${bits}`;
  };
  const NET = /^(\d{1,3}(\.\d{1,3}){3}|[\da-f:]*:[\da-f:]*)(\/\d+)?$/i;
  const setPort = (s: string): string => {
    const m = /^([\d,:]+|\w[\w-]*)(?:\/(tcp|udp))?$/.exec(s);
    if (!m) return die(`Bad port '${s}'`);
    let p = m[1] as string;
    if (/^[a-z]/i.test(p)) {
      const n = Object.entries({ ...SERVICE, 80: "http", 53: "domain" }).find(
        ([, x]) => x === p,
      )?.[0];
      if (!n) return die(`Could not find a profile matching '${p}'`);
      p = n;
      proto ??= m[2] ?? (n === "53" ? undefined : "tcp");
    }
    if (m[2]) proto = m[2];
    if (p.split(/[,:]/).some((x) => !(Number(x) > 0 && Number(x) < 65536))) return die("Bad port");
    return p;
  };
  if (args.length === 0) die("Invalid syntax");
  while (args.length > 0) {
    const a = args.shift() as string;
    const next = (): string => args.shift() ?? die("Invalid syntax");
    if (a === "in" || a === "out") dir = a === "in" ? "IN" : "OUT";
    else if (a === "on") iface = ` on ${next()}`;
    else if (a === "log" || a === "log-all") continue;
    else if (a === "comment") comment = next();
    else if (a === "proto") {
      proto = next();
      if (!/^(tcp|udp|any|ah|esp|gre|ipv6|igmp|vrrp)$/.test(proto))
        die(`Unsupported protocol '${proto}'`);
    } else if (a === "from" || a === "to") {
      const v = next();
      if (v !== "any" && !NET.test(v))
        die(`Bad ${a === "from" ? "source" : "destination"} address`);
      const place = v === "any" ? "Anywhere" : netOf(v);
      if (a === "from") from = place;
      else to = place;
      if (args[0] === "port") {
        args.shift();
        if (a === "from") sport = setPort(next());
        else port = setPort(next());
      } else if (args[0] === "app") {
        args.shift();
        app = next();
      }
    } else if (known.has(a)) app = a;
    else if (/^[A-Z]/.test(a)) die(`Could not find a profile matching '${a}'`);
    else port = setPort(a);
  }
  if (app && !known.has(app)) die(`Could not find a profile matching '${app}'`);
  // O `proto` pode vir depois da lista de portas: só no fim dá para cobrar.
  if (/[,:]/.test(`${port ?? ""}${sport ?? ""}`) && !/^(tcp|udp)$/.test(proto ?? ""))
    die("Must specify 'tcp' or 'udp' with multiple ports");
  const target =
    app ??
    (port
      ? `${to === "Anywhere" ? "" : `${to} `}${port}${proto && proto !== "any" ? `/${proto}` : ""}`
      : `${to}${proto && proto !== "any" ? `/${proto}` : ""}`);
  const source = `${from}${sport ? ` ${sport}` : ""}`;
  const six = (from === "Anywhere" || v6(from)) && (to === "Anywhere" || v6(to));
  const four = !v6(from) && !v6(to);
  const make = (v: boolean): FirewallRule => ({
    action,
    dir,
    to: target + (dir === "IN" ? iface : ""),
    from: source + (dir === "OUT" ? iface : ""),
    v6: v,
    ...(comment ? { comment } : {}),
  });
  const same = (a: FirewallRule, b: FirewallRule) =>
    a.dir === b.dir && a.to === b.to && a.from === b.from && a.v6 === b.v6;
  const out: string[] = [];
  for (const v of [false, true]) {
    if (v ? !six : !four) continue;
    const r = make(v);
    const tail = v ? " (v6)" : "";
    const i = fw.rules.findIndex((x) => same(x, r) && (!remove || x.action === r.action));
    if (remove) {
      if (i < 0) out.push(`Could not delete non-existent rule${tail}`);
      else {
        fw.rules.splice(i, 1);
        out.push(`${fw.active ? "Rule deleted" : "Rules updated"}${tail}`);
      }
      continue;
    }
    if (i >= 0 && fw.rules[i]?.action === r.action && fw.rules[i]?.comment === r.comment) {
      out.push(`Skipping adding existing rule${tail}`);
      continue;
    }
    const first6 = fw.rules.findIndex((x) => x.v6);
    if (i >= 0) {
      fw.rules[i] = r;
      out.push(`${fw.active ? "Rule updated" : "Rules updated"}${tail}`);
      continue;
    }
    if (at !== undefined)
      fw.rules.splice(v ? (first6 < 0 ? fw.rules.length : first6) + at - 1 : at - 1, 0, r);
    else if (v || first6 < 0) fw.rules.push(r);
    else fw.rules.splice(first6, 0, r);
    out.push(
      fw.active ? `Rule ${at !== undefined ? "inserted" : "added"}${tail}` : `Rules updated${tail}`,
    );
  }
  saveUfw(c);
  c.say(out.join("\n"));
  return 0;
};

const netplan: CommandFn = (c: Cmd) => {
  const [verb] = c.args.filter((a) => !a.startsWith("-"));
  const fs = asRoot(c);
  if (!c.root) {
    c.err(verb === "status" ? "" : "ERROR: Permission denied: this command needs root\n");
    if (verb !== "status") return 1;
  }
  const files = fs.isDir("/etc/netplan")
    ? fs.readdir("/etc/netplan").filter((f) => f.endsWith(".yaml"))
    : [];
  if (verb === "status") {
    c.say(
      `     Online state: ${online(c.k) ? "online" : "offline"}\n    DNS Addresses: 127.0.0.53 (stub)\n       DNS Search: .\n\n●  2: eth0 ethernet ${c.k.sys.links.find((l) => l.name === "eth0")?.up ? "UP" : "DOWN"} (networkd: eth0)\n      MAC Address: 52:54:00:8a:4c:10\n        Addresses: 192.168.56.10/24\n    DNS Addresses: 192.168.56.1\n           Routes: default via 192.168.56.1 (static)`,
    );
    return 0;
  }
  if (verb === "get") {
    for (const f of files) c.out(fs.read(`/etc/netplan/${f}`));
    return 0;
  }
  if (!verb || !/^(try|apply|generate)$/.test(verb))
    return c.unsupported(
      `\`netplan ${verb ?? ""}\``,
      "É um subcomando do Netplan.",
      "Aqui há `get`, `status`, `generate`, `try` e `apply`.",
    );
  let eth: { addrs: string[]; via?: string; dhcp: boolean } | undefined;
  for (const f of files) {
    const path = `/etc/netplan/${f}`;
    const n = fs.stat(path);
    if (n.mode & 0o077)
      c.err(
        `\n** (generate:${c.p.pid}): WARNING **: ${strftime("%H:%M:%S.000", c.now)}: Permissions for ${path} are too open. Netplan configuration should NOT be accessible by others.\n`,
      );
    const lines = fs.read(path).split("\n");
    for (const [i, l] of lines.entries()) {
      if (/^ *\t/.test(l)) {
        c.err(
          `${path}:${i + 1}:${l.indexOf("\t") + 1}: Invalid YAML: tabs are not allowed for indent:\n${l}\n${" ".repeat(l.indexOf("\t"))}^\n`,
        );
        return 1;
      }
      const key = /^\s*([\w-]+):/.exec(l)?.[1];
      if (
        key &&
        /^\s{6}/.test(l) &&
        /^(adresses|address|dhcp|gateway|route|nameserver)$/.test(key)
      ) {
        c.err(
          `${path}:${i + 1}:${l.search(/\S/) + 1}: Error in network definition: unknown key '${key}'\n${l}\n${" ".repeat(l.search(/\S/))}^\n`,
        );
        return 1;
      }
    }
    // No YAML, `#` abre comentário no começo da linha ou depois de espaço.
    const text = lines.map((l) => l.replace(/(^|\s)#.*$/, "")).join("\n");
    const block = /^\s*addresses:\s*(\[[^\]]*\]|(?:\n\s*-\s*\S+)+)/m.exec(
      text.replace(/nameservers:[\s\S]*?(?=\n {0,6}\S|$)/, ""),
    );
    const addrs = [...(block?.[1] ?? "").matchAll(/(\d+(?:\.\d+){3}\/\d+)/g)].map(
      (m) => m[1] as string,
    );
    const plain = [...(block?.[1] ?? "").matchAll(/(\d+(?:\.\d+){3})(?![\d/])/g)].map(
      (m) => m[1] as string,
    );
    if (plain.length > 0) {
      const i = lines.findIndex((l) => l.includes(plain[0] as string));
      c.err(
        `${path}:${i + 1}:${(lines[i] ?? "").indexOf(plain[0] as string) + 1}: Error in network definition: address '${plain[0]}' is missing /prefixlength\n${lines[i]}\n${" ".repeat((lines[i] ?? "").indexOf(plain[0] as string))}^\n`,
      );
      return 1;
    }
    eth = {
      addrs,
      via: /via:\s*(\d+(?:\.\d+){3})/.exec(text)?.[1],
      dhcp: /dhcp4:\s*(true|yes)/.test(text),
    };
  }
  if (verb !== "generate" && eth) {
    const l = c.k.sys.links.find((x) => x.name === "eth0");
    if (l && (eth.addrs.length > 0 || eth.dhcp)) {
      const list = eth.addrs.length > 0 ? eth.addrs : ["192.168.56.10/24"];
      l.up = true;
      l.addrs = [
        ...list.map((x) => ({
          ip: x.split("/")[0] as string,
          prefix: Number(x.split("/")[1]),
          scope: "global",
          dynamic: eth?.dhcp,
        })),
        ...l.addrs.filter((x) => v6(x.ip)),
      ];
      const via = eth.via ?? (eth.dhcp ? "192.168.56.1" : undefined);
      c.k.sys.routes = [
        ...(via ? [{ dst: "default", via, dev: "eth0", proto: eth.dhcp ? "dhcp" : "static" }] : []),
        ...list.map((x) => ({
          dst: `${network(x.split("/")[0] as string, Number(x.split("/")[1]))}/${x.split("/")[1]}`,
          dev: "eth0",
          src: x.split("/")[0],
          proto: "kernel",
        })),
        ...c.k.sys.routes.filter((r) => r.dev !== "eth0"),
      ];
    }
  }
  if (verb === "try")
    c.say(
      "Do you want to keep these settings?\n\n\nPress ENTER before the timeout to accept the new configuration\n\n\nConfiguration accepted.",
    );
  return 0;
};
export const NETWORK: Record<string, CommandFn> = {
  ip,
  ifconfig,
  ss,
  netstat,
  ping,
  ping4: ping,
  traceroute: trace,
  tracepath: trace,
  dig,
  host,
  nslookup,
  resolvectl,
  networkctl,
  hostname,
  nc,
  netcat: nc,
  ufw,
  netplan,
};
