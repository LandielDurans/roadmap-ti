// Rede vista daqui de dentro: nomes, portas e respostas HTTP. Nada sai do navegador.
import { Files } from "./fs";
import type { Kernel } from "./kernel";
import { type Cert, readCert } from "./keys";
import {
  httpDate,
  type Nginx,
  NginxError,
  nginxConfig,
  REASON,
  type Req,
  type Res,
  serve,
} from "./nginx";
import { strftime } from "./time";

/** Nomes que existem fora da máquina, com endereços reservados para documentação. */
export const DNS: Record<
  string,
  {
    a?: string[];
    aaaa?: string[];
    mx?: [number, string][];
    ns?: string[];
    txt?: string[];
    cname?: string;
  }
> = {
  "example.com": {
    a: ["192.0.2.80"],
    aaaa: ["2001:db8::80"],
    mx: [[10, "mail.example.com."]],
    ns: ["ns1.example.com.", "ns2.example.com."],
    txt: ["v=spf1 -all"],
  },
  "www.example.com": { cname: "example.com." },
  "mail.example.com": { a: ["192.0.2.25"] },
  "example.org": {
    a: ["198.51.100.80"],
    aaaa: ["2001:db8:1::80"],
    ns: ["ns1.example.org."],
    txt: ["v=spf1 -all"],
  },
  "www.example.org": { cname: "example.org." },
  "example.net": { a: ["203.0.113.80"], ns: ["ns1.example.net."] },
  "archive.ubuntu.com": { a: ["198.51.100.36"] },
  "security.ubuntu.com": { a: ["198.51.100.37"] },
  "dns.google": { a: ["8.8.8.8", "8.8.4.4"] },
  "one.one.one.one": { a: ["1.1.1.1", "1.0.0.1"] },
};
const root = (k: Kernel) =>
  new Files(k.fs, () => ({ cwd: "/", uid: 0, gid: 0, groups: [], umask: 0o022 }));
const isIp = (h: string) =>
  /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || /^\[?[0-9a-f:]*:[0-9a-f:]+\]?$/i.test(h);

/** Endereço em /etc/hosts. */
export function inHosts(k: Kernel, host: string, v6 = false): string | undefined {
  for (const l of (root(k).look("/etc/hosts")?.data ?? "").split("\n")) {
    const [ip, ...names] = l.replace(/#.*/, "").trim().split(/\s+/);
    if (ip && names.some((n) => n.toLowerCase() === host.toLowerCase()) && ip.includes(":") === v6)
      return ip;
  }
  return undefined;
}
export type Lookup = { ip: string } | { fail: "nxdomain" | "servfail" | "outside" };
/** Resolve como o `getaddrinfo`: arquivo hosts, depois DNS. "outside" = nome real que esta máquina não alcança. */
export function lookup(k: Kernel, host: string): Lookup {
  const h = host.replace(/\.$/, "").toLowerCase();
  if (isIp(h)) return { ip: h.replace(/[[\]]/g, "") };
  if (h === "localhost" || h.endsWith(".localhost")) return { ip: "127.0.0.1" };
  const local = inHosts(k, h) ?? inHosts(k, h, true);
  if (local) return { ip: local };
  if (h === k.sys.hostname) return { ip: "127.0.1.1" };
  if (!dnsWorks(k)) return { fail: "servfail" };
  const rec = DNS[h];
  const a = rec?.a?.[0] ?? (rec?.cname ? DNS[rec.cname.replace(/\.$/, "")]?.a?.[0] : undefined);
  if (a) return { ip: a };
  return { fail: isPublic(h) ? "outside" : "nxdomain" };
}
export const isPublic = (h: string) =>
  /^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(h) &&
  !/\.(test|invalid|local|lan|internal|intranet|localdomain|home|corp|example)$/i.test(h) &&
  !/(^|\.)example\.(com|org|net)$/i.test(h);
/** O DNS responde? Precisa de `nameserver` e de rede. */
export function dnsWorks(k: Kernel): boolean {
  const conf = root(k).look("/etc/resolv.conf")?.data ?? "";
  const ns = /^\s*nameserver\s+(\S+)/m.exec(conf)?.[1];
  if (!ns) return false;
  if (ns.startsWith("127.") && !k.sys.ports.some((p) => p.port === 53)) return false;
  return online(k);
}
export const online = (k: Kernel) =>
  k.sys.links.some(
    (l) =>
      l.name !== "lo" && l.up && l.addrs.some((a) => a.scope === "global" && !a.ip.includes(":")),
  ) && k.sys.routes.some((r) => r.dst === "default");
export const ownIps = (k: Kernel) => [
  "127.0.0.1",
  "127.0.1.1",
  "0.0.0.0",
  "::1",
  ...k.sys.links.filter((l) => l.up).flatMap((l) => l.addrs.map((a) => a.ip)),
];
export const isLocal = (k: Kernel, ip: string) => ip.startsWith("127.") || ownIps(k).includes(ip);
/** Rota até o endereço existe? */
export function reachable(k: Kernel, ip: string): boolean {
  if (isLocal(k, ip)) return true;
  const n = (s: string) => s.split(".").reduce((a, x) => a * 256 + Number(x), 0);
  return k.sys.routes.some((r) => {
    if (!k.sys.links.find((l) => l.name === r.dev)?.up) return false;
    if (r.dst === "default") return true;
    const [net = "", bits = "32"] = r.dst.split("/");
    const size = 2 ** (32 - Number(bits));
    return Math.floor(n(ip) / size) === Math.floor(n(net) / size);
  });
}
/** Hosts de fora que respondem a ping. */
export const alive = (ip: string) =>
  ip === "192.168.56.1" || Object.values(DNS).some((r) => r.a?.includes(ip));

export type Dial = "open" | "refused" | "timeout" | "noroute";
/** Tenta abrir uma conexão TCP. */
export function dial(k: Kernel, ip: string, port: number): Dial {
  if (!reachable(k, ip)) return "noroute";
  if (isLocal(k, ip)) {
    const host = ip === "127.0.1.1" ? "127.0.0.1" : ip;
    const hit = k.sys.ports.some(
      (p) =>
        p.proto === "tcp" &&
        p.port === port &&
        (p.address === host ||
          /^(0\.0\.0\.0|\*|\[::\]|::)$/.test(p.address) ||
          p.address.replace(/%.*/, "") === host),
    );
    return hit ? "open" : "refused";
  }
  if (ip === "192.168.56.1") return port === 53 ? "open" : "refused";
  if (
    DNS["example.com"]?.a?.includes(ip) ||
    DNS["example.org"]?.a?.includes(ip) ||
    DNS["example.net"]?.a?.includes(ip)
  )
    return port === 80 || port === 443 ? "open" : "timeout";
  if (DNS["archive.ubuntu.com"]?.a?.includes(ip) || DNS["security.ubuntu.com"]?.a?.includes(ip))
    return port === 80 ? "open" : "timeout";
  return "timeout";
}

/** nginx com a configuração lida na última partida ou `reload`. */
const running = new WeakMap<Kernel, Nginx>();
export function httpPorts(files: Files): { proto: "tcp"; port: number; address: string }[] {
  try {
    const seen = new Set<string>();
    return nginxConfig(files).servers.flatMap((s) =>
      s.listens.flatMap((l) => {
        const key = `${l.address}:${l.port}`;
        if (seen.has(key)) return [];
        seen.add(key);
        return [{ proto: "tcp" as const, port: l.port, address: l.address }];
      }),
    );
  } catch (e) {
    if (e instanceof NginxError) return [];
    throw e;
  }
}
/** Há TLS nesta porta? Com o certificado do `server` que atende este nome. */
export function tlsAt(
  k: Kernel,
  ip: string,
  port: number,
  host: string,
): { cert?: Cert } | undefined {
  if (!isLocal(k, ip)) return port === 443 ? {} : undefined;
  if (k.sys.ports.find((p) => p.port === port && p.proto === "tcp")?.process !== "nginx")
    return undefined;
  const on = (running.get(k)?.servers ?? []).filter((s) =>
    s.listens.some((l) => l.port === port && l.ssl),
  );
  const s = on.find((x) => x.names.includes(host)) ?? on[0];
  if (!s) return undefined;
  const path = [...s.outer, ...s.dirs].filter((d) => d.name === "ssl_certificate").pop()?.args[0];
  const text = path && root(k).look(path.startsWith("/") ? path : `/etc/nginx/${path}`)?.data;
  return { cert: text ? readCert(text) : undefined };
}
export function loadNginx(k: Kernel) {
  try {
    running.set(k, nginxConfig(root(k)));
  } catch (e) {
    if (!(e instanceof NginxError)) throw e;
  }
}
export const shareNginx = (from: Kernel, to: Kernel) => {
  const c = running.get(from);
  if (c) running.set(to, c);
};

const EXAMPLE =
  '<!doctype html><html lang="en"><head><title>Example Domain</title><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div><h1>Example Domain</h1><p>This domain is for use in documentation examples without needing permission.</p></div></body></html>\n';

/** Resposta HTTP de quem escuta em ip:porta; undefined se ninguém atende. */
export function http(k: Kernel, ip: string, r: Req, depth = 0): Res | undefined {
  if (dial(k, ip, r.port) !== "open") return undefined;
  const plain = (body: string, type: string, status = 200, more: [string, string][] = []): Res => ({
    status,
    headers: [["Date", httpDate(k)], ["Content-Type", type], ["Content-Length", "@"], ...more],
    body,
  });
  if (!isLocal(k, ip)) return plain(EXAMPLE, "text/html", 200, [["Server", "example"]]);
  const port = k.sys.ports.find((p) => p.proto === "tcp" && p.port === r.port);
  const proc = k.procs.get(port?.pid ?? -1);
  const forward = (url: string, q: Req): Res | undefined => {
    const m = /^(https?):\/\/([^:/]+):(\d+)(\/.*)?$/.exec(url);
    if (!m || depth > 5) return undefined;
    const to = lookup(k, m[2] as string);
    return "ip" in to
      ? http(
          k,
          to.ip,
          { ...q, port: Number(m[3]), path: m[4] ?? "/", ssl: m[1] === "https" },
          depth + 1,
        )
      : undefined;
  };
  if (port?.process === "nginx") {
    if (!running.has(k)) loadNginx(k);
    const cfg = running.get(k);
    if (!cfg) return undefined;
    const u = k.accounts.user(cfg.user);
    const files = new Files(k.fs, () => ({
      cwd: "/",
      uid: u?.uid ?? 65534,
      gid: u?.gid ?? 65534,
      groups: u ? k.accounts.groupsOf(u) : [],
      umask: 0o022,
    }));
    return serve(k, cfg, r, files, forward);
  }
  // Servidor de arquivos: o Apache, o `python3 -m http.server` ou uma pasta que a aula preparou.
  const all = root(k);
  const site = all.isDir(`/srv/http/${r.port}`)
    ? `/srv/http/${r.port}`
    : port?.process.startsWith("apache")
      ? "/var/www/html"
      : proc?.argv.join(" ").includes("http.server")
        ? proc.cwd
        : undefined;
  const path = decodeURIComponent(r.path.split("?")[0] as string);
  const python = proc?.argv.includes("http.server") ? proc : undefined;
  const note = (status: number) => {
    if (python)
      k.write(
        python,
        2,
        `${r.from} - - [${strftime("%d/%b/%Y %H:%M:%S", k.now)}] "${r.method} ${r.path} HTTP/1.1" ${status} -\n`,
      );
  };
  if (site) {
    for (const f of [
      path,
      `${path.replace(/\/$/, "")}/index.html`,
      `${path.replace(/\/$/, "")}.json`,
    ]) {
      const n = all.look(site + f);
      if (n?.kind !== "f") continue;
      note(200);
      return plain(
        n.data,
        f.endsWith(".json") || /^\s*[[{]/.test(n.data)
          ? "application/json"
          : /<html|<!doctype/i.test(n.data)
            ? "text/html"
            : "text/plain",
      );
    }
    if (python && all.isDir(site + path)) {
      note(200);
      const title = `Directory listing for ${path}`;
      const items = all
        .readdir(site + path)
        .map((f) => f + (all.isDir(`${site}${path}/${f}`) ? "/" : ""))
        .map((f) => `<li><a href="${f}">${f}</a></li>\n`);
      return plain(
        `<!DOCTYPE HTML>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${title}</title>\n</head>\n<body>\n<h1>${title}</h1>\n<hr>\n<ul>\n${items.join("")}</ul>\n<hr>\n</body>\n</html>\n`,
        "text/html; charset=utf-8",
      );
    }
    note(404);
    return plain("Not Found\n", "text/plain", 404);
  }
  if (/sshd|postgres|mysql|redis/.test(port?.process ?? "")) return undefined;
  return plain("ok\n", "text/plain");
}
export const reason = (status: number) => (status === 302 ? "Found" : (REASON[status] ?? ""));
