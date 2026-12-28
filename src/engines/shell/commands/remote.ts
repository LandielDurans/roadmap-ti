// HTTP, SSH, chaves e certificados: curl, wget, ssh, scp, rsync, ssh-keygen, openssl, nginx, sshd.
import type { User } from "../accounts";
import { base64, byteLen, digest, fromBytes, rng, seedOf } from "../bytes";
import { type Cmd, type CommandFn, human, lpad, pad } from "../cmd";
import { basename, dirname, Files, FsError, join } from "../fs";
import { passwordHash } from "../image";
import { type Co, Quit } from "../kernel";
import {
  type Cert,
  fingerprint,
  type KeyType,
  makeCert,
  makeKey,
  makeRequest,
  makeRsa,
  publicLine,
  randomart,
  readCert,
  readPrivate,
  readPublic,
  readRsa,
  type SshKey,
} from "../keys";
import { NginxError, nginxConfig, type Req, type Res } from "../nginx";
import { sshdConfig } from "../systemd";
import { strftime } from "../time";
import { dial, http, httpPorts, isLocal, loadNginx, lookup, reason, tlsAt } from "../web";
import { asRoot } from "./files";
import { KERNEL } from "./misc";
import { outside } from "./network";
import { askTty, become, checkPassword, shellEnv } from "./sudo";

// ---------- curl ----------
interface Url {
  scheme: string;
  host: string;
  port: number;
  path: string;
  user?: string;
}
function parseUrl(s: string): Url | undefined {
  const m =
    /^(?:([a-z][a-z0-9+.-]*):\/\/)?(?:([^@/]*)@)?(\[[^\]]+\]|[^:/?#]+)(?::(\d+))?([/?][^#]*)?(?:#.*)?$/i.exec(
      s,
    );
  if (!m) return undefined;
  const scheme = (m[1] ?? "http").toLowerCase();
  const path = m[5] ?? "/";
  return {
    scheme,
    user: m[2],
    host: m[3] as string,
    port: Number(m[4] ?? (scheme === "https" ? 443 : 80)),
    path: path.startsWith("?") ? `/${path}` : path,
  };
}
type Got = { res: Res; ip: string } | { code: number; msg: string; wait?: number };
/** Conecta e pede: devolve a resposta ou o erro com o código do curl. */
function fetch(
  c: Cmd,
  u: Url,
  r: Omit<Req, "host" | "port" | "path" | "ssl" | "from">,
  o: { insecure: boolean; ca?: string; pin?: Map<string, string>; timeout: number },
): Got {
  const pinned = o.pin?.get(`${u.host}:${u.port}`);
  const to = pinned ? { ip: pinned } : lookup(c.k, u.host);
  if ("fail" in to) {
    if (to.fail === "outside") outside(c, u.host);
    return { code: 6, msg: `Could not resolve host: ${u.host}` };
  }
  const { ip } = to;
  const state = dial(c.k, ip, u.port);
  if (state === "noroute" || state === "refused")
    return {
      code: 7,
      msg: `Failed to connect to ${u.host} port ${u.port} after 0 ms: Couldn't connect to server`,
    };
  if (state === "timeout")
    return {
      code: 28,
      msg: `Failed to connect to ${u.host} port ${u.port} after ${Math.round(o.timeout)} ms: Timeout was reached`,
      wait: o.timeout,
    };
  const tls = tlsAt(c.k, ip, u.port, u.host);
  if (u.scheme === "https") {
    if (!tls)
      return { code: 35, msg: "OpenSSL/3.0.13: error:0A00010B:SSL routines::wrong version number" };
    const cert = tls.cert;
    if (cert && !o.insecure) {
      const bad = verify(c, cert, u.host, o.ca);
      if (bad) return { code: 60, msg: bad };
    }
  }
  const res = http(c.k, ip, {
    ...r,
    host: r.headers.get("host")?.replace(/:\d+$/, "") ?? u.host,
    port: u.port,
    path: u.path,
    ssl: u.scheme === "https",
    from: isLocal(c.k, ip) ? (ip.startsWith("127.") ? "127.0.0.1" : ip) : "192.168.56.10",
  });
  if (!res) return { code: 52, msg: "Empty reply from server" };
  if (u.scheme === "http" && tls)
    return {
      ip,
      res: {
        status: 400,
        headers: res.headers.filter(([k]) =>
          /^(server|date|content-type|content-length)$/i.test(k),
        ),
        body: "<html>\r\n<head><title>400 The plain HTTP request was sent to HTTPS port</title></head>\r\n<body>\r\n<center><h1>400 Bad Request</h1></center>\r\n<center>The plain HTTP request was sent to HTTPS port</center>\r\n<hr><center>nginx/1.24.0 (Ubuntu)</center>\r\n</body>\r\n</html>\r\n",
      },
    };
  return { res, ip };
}
const nameFits = (n: string, host: string) =>
  n.toLowerCase() === host.toLowerCase() ||
  (n.startsWith("*.") && host.split(".").slice(1).join(".") === n.slice(2));
function verify(c: Cmd, cert: Cert, host: string, ca?: string): string | undefined {
  const fs = asRoot(c);
  const trusted: string[] = [];
  const add = (path: string) => {
    if (!fs.look(path)) return;
    const x = readCert(fs.read(path));
    if (x) trusted.push(x.subject);
  };
  if (ca) add(ca);
  if (fs.isDir("/etc/ssl/certs"))
    for (const f of fs.readdir("/etc/ssl/certs"))
      if (f.endsWith(".pem")) add(`/etc/ssl/certs/${f}`);
  if (cert.to < c.now) return "SSL certificate problem: certificate has expired";
  if (cert.from > c.now) return "SSL certificate problem: certificate is not yet valid";
  if (!trusted.includes(cert.issuer))
    return `SSL certificate problem: ${cert.issuer === cert.subject ? "self-signed certificate" : "unable to get local issuer certificate"}`;
  const names =
    cert.names.length > 0 ? cert.names : [/CN ?= ?([^,]+)/.exec(cert.subject)?.[1] ?? ""];
  if (!names.some((n) => nameFits(n, host)))
    return `SSL: no alternative certificate subject name matches target host name '${host}'`;
  return undefined;
}
const lengthOf = (r: Res) => byteLen(r.body);
const headersOf = (r: Res): [string, string][] =>
  r.headers.map(([k, v]) => [k, v === "@" ? String(lengthOf(r)) : v]);

const curl: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("sSfLIivo:OX:H:d:u:A:kw:m:Gb:c:e:T:F:x:r:C:#4610JnRgNaE:K:t:P:y:Y:z:qlB", {
    silent: "s",
    "show-error": "S",
    fail: "f",
    location: "L",
    head: "I",
    include: "i",
    "show-headers": "i",
    verbose: "v",
    "output:": "o",
    "remote-name": "O",
    "request:": "X",
    "header:": "H",
    "data:": "d",
    "data-ascii:": "d",
    "data-raw:": "raw",
    "data-binary:": "bin",
    "data-urlencode:": "enc",
    "json:": "json",
    "user:": "u",
    "user-agent:": "A",
    insecure: "k",
    "write-out:": "w",
    "max-time:": "m",
    "connect-timeout:": "ct",
    "resolve:": "resolve",
    get: "G",
    "cookie:": "b",
    "cookie-jar:": "c",
    "referer:": "e",
    "cacert:": "cacert",
    "upload-file:": "T",
    "form:": "F",
    "proxy:": "x",
    "range:": "r",
    "max-redirs:": "maxr",
    "retry:": "retry",
    "retry-delay:": "retryd",
    "retry-connrefused": "retryc",
    "fail-with-body": "fb",
    compressed: "compressed",
    "progress-bar": "#",
    ipv4: "4",
    ipv6: "6",
    "http1.1": "h11",
    http2: "h2",
    "tlsv1.2": "tls",
    "tlsv1.3": "tls",
    "create-dirs": "mk",
    "unix-socket:": "unix",
    "dump-header:": "D",
    "output-dir:": "dir",
    "no-progress-meter": "np",
    url: "url",
  });
  if (o.has("F") || o.has("x") || o.has("unix") || o.has("K"))
    c.unsupported(
      `\`curl ${o.has("F") ? "-F" : o.has("x") ? "-x" : o.has("K") ? "-K" : "--unix-socket"}\``,
      o.has("F")
        ? "Envia um formulário com arquivos."
        : o.has("x")
          ? "Passa o pedido por um proxy."
          : "Muda de onde o curl lê ou por onde conecta.",
      "Aqui funcionam `-d`, `-H`, `-X`, `-I`, `-L`, `-o`, `-k` e `-w`.",
    );
  if (o.rest.length === 0) {
    c.err("curl: try 'curl --help' or 'curl --manual' for more information\n");
    return 2;
  }
  const quiet = o.has("s");
  const body = !quiet || o.has("S");
  const bodies: string[] = [];
  let type = "application/x-www-form-urlencoded";
  for (const { name, value = "" } of o.list) {
    if (!/^(d|raw|bin|enc|json)$/.test(name)) continue;
    let v = value;
    if (name !== "raw" && v.startsWith("@")) {
      try {
        v = v === "@-" ? yield* c.stdin() : c.fs.read(v.slice(1));
      } catch {
        c.err(
          `curl: Failed to open ${v.slice(1)}\ncurl: option ${name === "bin" ? "--data-binary" : "-d"}: error encountered when reading a file\ncurl: try 'curl --help' or 'curl --manual' for more information\n`,
        );
        return 26;
      }
      if (name === "d") v = v.replace(/[\r\n]/g, "");
    }
    if (name === "enc") {
      const i = v.indexOf("=");
      v =
        i >= 0
          ? `${i > 0 ? `${v.slice(0, i)}=` : ""}${encodeURIComponent(v.slice(i + 1))}`
          : encodeURIComponent(v);
    }
    if (name === "json") type = "application/json";
    bodies.push(v);
  }
  const data = bodies.length > 0 ? bodies.join(type === "application/json" ? "" : "&") : undefined;
  const headers = new Map<string, string>([
    ["user-agent", o.get("A") ?? "curl/8.5.0"],
    ["accept", type === "application/json" ? "application/json" : "*/*"],
  ]);
  for (const h of o.all("H")) {
    const i = h.indexOf(":");
    if (i < 0) continue;
    const [k, v] = [h.slice(0, i).trim().toLowerCase(), h.slice(i + 1).trim()];
    if (v === "") headers.delete(k);
    else headers.set(k, v);
  }
  if (o.has("u"))
    headers.set(
      "authorization",
      `Basic ${btoa(unescape(encodeURIComponent(o.get("u") as string)))}`,
    );
  if (o.has("b")) headers.set("cookie", o.get("b") as string);
  if (o.has("e")) headers.set("referer", o.get("e") as string);
  if (data !== undefined && !o.has("G")) {
    if (!headers.has("content-type")) headers.set("content-type", type);
    headers.set("content-length", String(byteLen(data)));
  }
  const pin = new Map(
    o.all("resolve").map((r) => {
      const m = /^\+?([^:]+):(\d+):(.+)$/.exec(r);
      return [`${m?.[1]}:${m?.[2]}`, m?.[3] ?? ""] as [string, string];
    }),
  );
  const limit = Number(o.get("ct") ?? o.get("m") ?? 5) * 1000;
  let code = 0;
  let nth = 0;
  for (const raw of o.rest) {
    const fail = (n: number, msg: string) => {
      if (body) c.err(`curl: (${n}) ${msg}\n`);
      code = n;
    };
    let u = parseUrl(raw);
    if (!u || /\s/.test(raw)) {
      fail(3, "URL rejected: Malformed input to a URL function");
      continue;
    }
    if (u.scheme === "file") {
      try {
        c.out(c.fs.read(u.path));
      } catch {
        fail(37, `Couldn't open file ${u.path}`);
      }
      continue;
    }
    if (u.scheme !== "http" && u.scheme !== "https") {
      if (/^(ftp|ftps|sftp|scp|smtp|imap|ldap|ws|wss|telnet|gopher)$/.test(u.scheme))
        c.unsupported(
          `\`${u.scheme}://\` no \`curl\``,
          "O curl fala muitos protocolos além de HTTP.",
          "Aqui, use `http://` e `https://`.",
        );
      fail(1, `Protocol "${u.scheme}" not supported`);
      continue;
    }
    if (data !== undefined && o.has("G")) u.path += `${u.path.includes("?") ? "&" : "?"}${data}`;
    let method =
      o.get("X") ??
      (o.has("I")
        ? "HEAD"
        : o.has("T")
          ? "PUT"
          : data !== undefined && !o.has("G")
            ? "POST"
            : "GET");
    let hops = 0;
    let got: Got;
    let text = "";
    const max = Number(o.get("maxr") ?? 50);
    for (;;) {
      got = fetch(
        c,
        u,
        { method, headers, body: o.has("G") ? undefined : data },
        { insecure: o.has("k"), ca: o.get("cacert"), pin, timeout: limit },
      );
      if ("wait" in got && got.wait) yield { t: "sleep", until: c.now + got.wait };
      if (o.has("v")) {
        if ("res" in got) {
          c.err(
            `*   Trying ${got.ip}:${u.port}...\n* Connected to ${u.host} (${got.ip}) port ${u.port}\n`,
          );
          const cert = u.scheme === "https" ? tlsAt(c.k, got.ip, u.port, u.host)?.cert : undefined;
          if (u.scheme === "https")
            c.err(
              `* ALPN: curl offers h2,http/1.1\n* TLSv1.3 (OUT), TLS handshake, Client hello (1):\n* TLSv1.3 (IN), TLS handshake, Server hello (2):\n* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384 / X25519 / RSASSA-PSS\n${cert ? `* Server certificate:\n*  subject: ${cert.subject}\n*  start date: ${strftime("%b %e %H:%M:%S %Y GMT", cert.from)}\n*  expire date: ${strftime("%b %e %H:%M:%S %Y GMT", cert.to)}\n*  issuer: ${cert.issuer}\n` : ""}`,
            );
          c.err(
            `> ${method} ${u.path} HTTP/1.1\n> Host: ${headers.get("host") ?? u.host}${u.port === 80 || u.port === 443 || headers.has("host") ? "" : `:${u.port}`}\n${[
              ...headers,
            ]
              .filter(([k]) => k !== "host")
              .map(([k, v]) => `> ${k.replace(/(^|-)(\w)/g, (x) => x.toUpperCase())}: ${v}\n`)
              .join("")}> \n< HTTP/1.1 ${got.res.status} ${reason(got.res.status)}\n${headersOf(
              got.res,
            )
              .map(([k, v]) => `< ${k}: ${v}\n`)
              .join("")}< \n`,
          );
        } else if (got.code === 7 || got.code === 28)
          c.err(
            `*   Trying ${u.host}:${u.port}...\n* connect to ${u.host} port ${u.port} failed: ${got.code === 7 ? "Connection refused" : "Connection timed out"}\n* ${got.msg}\n* Closing connection\n`,
          );
        else if (got.code === 6)
          c.err(`* Could not resolve host: ${u.host}\n* Closing connection\n`);
      }
      if (!("res" in got)) break;
      const top = `HTTP/1.1 ${got.res.status} ${reason(got.res.status)}\r\n${headersOf(got.res)
        .map(([k, v]) => `${k}: ${v}\r\n`)
        .join("")}\r\n`;
      if (o.has("i") || o.has("I")) text += top;
      if (o.has("D")) c.fs.write(o.get("D") as string, top);
      const next = got.res.headers.find(([k]) => k.toLowerCase() === "location")?.[1];
      if (!o.has("L") || !next || got.res.status < 300 || got.res.status > 399) break;
      if (++hops > max) {
        got = { code: 47, msg: `Maximum (${max}) redirects followed` };
        break;
      }
      const to: Url | undefined = parseUrl(
        /^\w+:\/\//.test(next) ? next : `${u.scheme}://${u.host}:${u.port}${next}`,
      );
      if (!to) break;
      u = to;
      if (method === "POST" && !o.has("X") && [301, 302, 303].includes(got.res.status))
        method = "GET";
    }
    const dest = o.has("O") ? basename(u.path.split("?")[0] as string) : o.all("o")[nth++];
    if (!("res" in got)) {
      fail(got.code, got.msg);
      if (got.code === 60 && body)
        c.err(
          "More details here: https://curl.se/docs/sslcerts.html\n\ncurl failed to verify the legitimacy of the server and therefore could not\nestablish a secure connection to it. To learn more about this situation and\nhow to fix it, please visit the web page mentioned above.\n",
        );
      if (o.has("w")) c.out(writeOut(o.get("w") as string, { url: raw, hops, method }));
      continue;
    }
    const bad = got.res.status >= 400;
    if (method !== "HEAD" && !(bad && o.has("f"))) text += got.res.body;
    const meter =
      !quiet && !o.has("np") && (dest !== undefined || !c.tty(1)) && !(bad && o.has("f"));
    if (meter) {
      const n = lpad(human(lengthOf(got.res)).replace(/\.0K/, "k"), 5);
      c.err(
        `  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current\n                                 Dload  Upload   Total   Spent    Left  Speed\n100 ${n}  100 ${n}    0     0   412k      0 --:--:-- --:--:-- --:--:--  412k\n`,
      );
    }
    if (dest !== undefined && dest !== "-") {
      if (o.has("O") && dest === "") {
        c.err("curl: (23) Failed to extract a filename from the URL to use for storage\n");
        code = 23;
        continue;
      }
      try {
        const path = o.has("dir") ? join(o.get("dir") as string, dest) : dest;
        if (o.has("mk")) c.fs.mkdirp(dirname(path));
        if (c.fs.look(path)?.kind !== "c") c.fs.write(path, text);
      } catch (e) {
        c.err(
          `Warning: Failed to open the file ${dest}: ${c.why(e)}\ncurl: (23) Failure writing output to destination\n`,
        );
        code = 23;
        continue;
      }
    } else c.out(text);
    if (bad && o.has("f"))
      fail(
        22,
        `The requested URL returned error: ${got.res.status}${reason(got.res.status) && !quiet ? "" : ""}`,
      );
    else if (bad && o.has("fb")) fail(22, `The requested URL returned error: ${got.res.status}`);
    if (o.has("c")) c.fs.write(o.get("c") as string, "# Netscape HTTP Cookie File\n");
    if (o.has("w"))
      c.out(
        writeOut(o.get("w") as string, {
          url: `${u.scheme}://${u.host}${u.port === (u.scheme === "https" ? 443 : 80) ? "" : `:${u.port}`}${u.path}`,
          hops,
          method,
          got,
          u,
        }),
      );
  }
  return code;
};
function writeOut(
  f: string,
  x: { url: string; hops: number; method: string; got?: { res: Res; ip: string }; u?: Url },
): string {
  const r = x.got?.res;
  const v: Record<string, string> = {
    http_code: r ? String(r.status) : "000",
    response_code: r ? String(r.status) : "000",
    http_version: r ? "1.1" : "0",
    content_type: r?.headers.find(([k]) => k.toLowerCase() === "content-type")?.[1] ?? "",
    redirect_url: r?.headers.find(([k]) => k.toLowerCase() === "location")?.[1] ?? "",
    num_redirects: String(x.hops),
    url_effective: x.url,
    url: x.url,
    method: x.method,
    scheme: x.u?.scheme.toUpperCase() ?? "",
    remote_ip: x.got?.ip ?? "",
    remote_port: x.u ? String(x.u.port) : "0",
    local_ip: "127.0.0.1",
    size_download: r ? String(byteLen(r.body)) : "0",
    size_header: "256",
    size_request: "78",
    speed_download: "412000",
    ssl_verify_result: "0",
    time_namelookup: "0.000412",
    time_connect: "0.000688",
    time_appconnect: "0.000000",
    time_pretransfer: "0.000731",
    time_starttransfer: "0.001204",
    time_redirect: "0.000000",
    time_total: "0.001266",
    exitcode: "0",
    errormsg: "",
  };
  return f
    .replace(/%\{(\w+)\}/g, (_, n: string) => v[n] ?? "")
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\r/g, "\r")
    .replace(/%%/g, "%");
}

const wget: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("qO:ScP:T:t:vU:i:brnpkmNx", {
    quiet: "q",
    "output-document:": "O",
    "server-response": "S",
    continue: "c",
    "directory-prefix:": "P",
    "timeout:": "T",
    "tries:": "t",
    "no-check-certificate": "k2",
    spider: "spider",
    "user-agent:": "U",
    "header:": "H",
    "no-verbose": "nv",
    recursive: "r",
    mirror: "m",
    "show-progress": "sp",
    "post-data:": "post",
  });
  if (o.has("r") || o.has("m") || o.has("i") || o.has("b"))
    c.unsupported(
      "`wget -r`",
      "Baixa um site inteiro, seguindo os links.",
      "Aqui, baixe um arquivo por vez.",
    );
  if (o.rest.length === 0) {
    c.err(
      "wget: missing URL\nUsage: wget [OPTION]... [URL]...\n\nTry `wget --help' for more options.\n",
    );
    return 1;
  }
  const say = (s: string) => {
    if (!o.has("q")) c.err(s);
  };
  let code = 0;
  for (const raw of o.rest) {
    let u = parseUrl(raw);
    if (!u || !/^https?$/.test(u.scheme)) {
      c.err(`${raw}: Unsupported scheme.\n`);
      code = 1;
      continue;
    }
    const full = (x: Url) =>
      `${x.scheme}://${x.host}${x.port === (x.scheme === "https" ? 443 : 80) ? "" : `:${x.port}`}${x.path}`;
    const headers = new Map<string, string>([["user-agent", o.get("U") ?? "Wget/1.21.4"]]);
    for (const h of o.all("H"))
      headers.set(
        h.slice(0, h.indexOf(":")).trim().toLowerCase(),
        h.slice(h.indexOf(":") + 1).trim(),
      );
    for (let hop = 0; hop < 20; hop++) {
      say(
        `${hop === 0 && o.has("spider") ? "Spider mode enabled. Check if remote file exists.\n" : ""}--${strftime("%Y-%m-%d %H:%M:%S", c.now, c.k.sys.timezone)}--  ${full(u)}\n`,
      );
      const got: Got = fetch(
        c,
        u,
        {
          method: o.has("spider") ? "HEAD" : o.has("post") ? "POST" : "GET",
          headers,
          body: o.get("post"),
        },
        { insecure: o.has("k2"), timeout: Number(o.get("T") ?? 5) * 1000 },
      );
      if (!("res" in got)) {
        if (got.wait) yield { t: "sleep", until: c.now + got.wait };
        if (got.code === 6) {
          say(`Resolving ${u.host} (${u.host})... failed: Name or service not known.\n`);
          if (!o.has("q")) c.err(`wget: unable to resolve host address ‘${u.host}’\n`);
          code = 4;
        } else if (got.code === 60) {
          say(
            `Resolving ${u.host} (${u.host})... 127.0.0.1\nConnecting to ${u.host} (${u.host})|127.0.0.1|:${u.port}... connected.\n`,
          );
          c.err(
            `ERROR: cannot verify ${u.host}'s certificate, issued by ‘${got.msg}’:\n  Self-signed certificate encountered.\nTo connect to ${u.host} insecurely, use \`--no-check-certificate'.\n`,
          );
          code = 5;
        } else {
          const to = lookup(c.k, u.host);
          const at = "ip" in to ? to.ip : "";
          say(
            `Resolving ${u.host} (${u.host})... ${at}\nConnecting to ${u.host} (${u.host})|${at}|:${u.port}... failed: ${got.code === 28 ? "Connection timed out" : got.code === 7 ? "Connection refused" : "No data received"}.\n`,
          );
          code = 4;
        }
        break;
      }
      const { res, ip } = got;
      say(
        `Resolving ${u.host} (${u.host})... ${ip}\nConnecting to ${u.host} (${u.host})|${ip}|:${u.port}... connected.\nHTTP request sent, awaiting response... ${
          o.has("S")
            ? `\n  HTTP/1.1 ${res.status} ${reason(res.status)}\n${headersOf(res)
                .map(([k, v]) => `  ${k}: ${v}\n`)
                .join("")}`
            : `${res.status} ${reason(res.status)}\n`
        }`,
      );
      const next = res.headers.find(([k]) => k.toLowerCase() === "location")?.[1];
      if (next && res.status >= 300 && res.status < 400) {
        const to: Url | undefined = parseUrl(
          /^\w+:\/\//.test(next) ? next : `${u.scheme}://${u.host}:${u.port}${next}`,
        );
        say(`Location: ${next} [following]\n`);
        if (!to) break;
        u = to;
        continue;
      }
      if (res.status >= 400) {
        if (!o.has("q"))
          c.err(
            `${strftime("%Y-%m-%d %H:%M:%S", c.now, c.k.sys.timezone)} ERROR ${res.status}: ${reason(res.status)}.\n\n`,
          );
        code = 8;
        break;
      }
      const size = lengthOf(res);
      const type =
        res.headers.find(([k]) => k.toLowerCase() === "content-type")?.[1] ?? "text/html";
      say(`Length: ${size}${size >= 1024 ? ` (${human(size)})` : ""} [${type.split(";")[0]}]\n`);
      if (o.has("spider")) {
        say("Remote file exists.\n\n");
        break;
      }
      let dest = o.get("O") ?? (basename(u.path.split("?")[0] as string) || "index.html");
      if (o.has("P")) {
        c.fs.mkdirp(o.get("P") as string);
        dest = join(o.get("P") as string, dest);
      }
      if (!o.has("O") && c.fs.exists(dest)) {
        let i = 1;
        while (c.fs.exists(`${dest}.${i}`)) i++;
        dest = `${dest}.${i}`;
      }
      if (dest === "-") {
        say("Saving to: ‘STDOUT’\n\n");
        c.out(res.body);
      } else {
        try {
          c.fs.write(dest, res.body);
        } catch (e) {
          c.err(`${dest}: ${c.why(e)}\n\nCannot write to ‘${dest}’ (${c.why(e)}).\n`);
          code = 3;
          break;
        }
        const label = basename(dest);
        say(
          `Saving to: ‘${dest}’\n\n${pad(label.slice(0, 19), 19)} 100%[===================>] ${lpad(size < 1024 ? String(size) : human(size), 7)}  --.-KB/s    in 0s      \n\n`,
        );
      }
      say(
        `${strftime("%Y-%m-%d %H:%M:%S", c.now, c.k.sys.timezone)} (41.2 MB/s) - ‘${dest}’ saved [${size}/${size}]\n\n`,
      );
      break;
    }
  }
  return code;
};

// ---------- SSH ----------
interface Target {
  name: string;
  host: string;
  port: number;
  user: string;
  ids: string[];
  strict?: string;
  /** BatchMode: nunca pergunta nada. */
  batch: boolean;
  /** Jeitos de entrar que o cliente aceita tentar. */
  key: boolean;
  password: boolean;
  tries: number;
}
function sshTarget(
  c: Cmd,
  spec: string,
  o: { port?: string; user?: string; ids: string[]; opts: string[] },
): Target {
  const at = spec.lastIndexOf("@");
  const name = at < 0 ? spec : spec.slice(at + 1);
  const home = c.k.accounts.user(c.p.uid)?.home ?? "/";
  const t: Target = {
    name,
    host: name,
    port: 0,
    user: at < 0 ? "" : spec.slice(0, at),
    ids: [...o.ids],
    batch: false,
    key: true,
    password: true,
    tries: 3,
  };
  const cfg = new Map<string, string>();
  for (const x of o.opts) {
    const m = /^(\w+)\s*[= ]\s*(.*)$/.exec(x);
    if (m) cfg.set((m[1] as string).toLowerCase(), m[2] as string);
  }
  for (const f of [`${home}/.ssh/config`, "/etc/ssh/ssh_config"]) {
    if (!c.fs.can(f, 4) || c.fs.isDir(f)) continue;
    if (f.startsWith(home)) {
      if (!isSafe(c, c.fs.stat(f), c.p.uid)) {
        c.err(`Bad owner or permissions on ${f}\n`);
        throw new Quit(255);
      }
    }
    let on = true;
    for (const [i, raw] of c.fs.read(f).split("\n").entries()) {
      const l = raw.trim();
      if (l === "" || l.startsWith("#")) continue;
      const m = /^(\w+)\s*(?:=|\s)\s*(.*)$/.exec(l);
      if (!m) {
        c.err(
          `${f}: line ${i + 1}: Bad configuration option: ${l}\n${f}: terminating, 1 bad configuration options\n`,
        );
        throw new Quit(255);
      }
      const [key, value] = [
        (m[1] as string).toLowerCase(),
        (m[2] as string).replace(/^"(.*)"$/, "$1"),
      ];
      if (key === "host") {
        on = value.split(/\s+/).some((p) =>
          new RegExp(
            `^${p
              .replace(/[.+^${}()|\\]/g, "\\$&")
              .replace(/\*/g, ".*")
              .replace(/\?/g, ".")}$`,
          ).test(name),
        );
        continue;
      }
      if (key === "match" || !on) continue;
      if (key === "identityfile") t.ids.push(value);
      else if (!cfg.has(key)) cfg.set(key, value);
    }
  }
  // Mensagens e `known_hosts` usam o endereço do `HostName`, e não o apelido.
  t.host = cfg.get("hostname") ?? name;
  t.name = t.host;
  t.port = Number(o.port ?? cfg.get("port") ?? 22);
  t.user = o.user ?? (t.user || (cfg.get("user") ?? c.k.accounts.userName(c.p.uid)));
  t.strict = cfg.get("stricthostkeychecking");
  const no = (k: string) => cfg.get(k)?.toLowerCase() === "no";
  const order = cfg.get("preferredauthentications")?.split(",");
  t.batch = cfg.get("batchmode")?.toLowerCase() === "yes";
  t.key = !no("pubkeyauthentication") && (order?.includes("publickey") ?? true);
  t.password = !t.batch && !no("passwordauthentication") && (order?.includes("password") ?? true);
  t.tries = Number(cfg.get("numberofpasswordprompts") ?? 3);
  t.ids = t.ids.map((x) => x.replace(/^~(?=\/)/, home));
  if (t.ids.length === 0) t.ids = ["rsa", "ecdsa", "ed25519"].map((k) => `${home}/.ssh/id_${k}`);
  return t;
}
/** O SSH do Debian aceita `g+w` quando o grupo é só do dono, que é o caso com a umask 0002. */
function isSafe(c: Cmd, n: { mode: number; uid: number; gid: number }, uid: number): boolean {
  if ((n.uid !== uid && n.uid !== 0) || n.mode & 0o002) return false;
  if (!(n.mode & 0o020)) return true;
  const { accounts } = c.k;
  const who = [
    ...accounts.users().filter((u) => u.gid === n.gid),
    ...(accounts.group(n.gid)?.members ?? []).map((m) => accounts.user(m)),
  ];
  return who.length > 0 && who.every((u) => u?.uid === n.uid);
}
const hostKey = (c: Cmd): SshKey | undefined => {
  const f = "/etc/ssh/ssh_host_ed25519_key.pub";
  const fs = asRoot(c);
  return fs.look(f) ? readPublic(fs.read(f)) : undefined;
};
const slot = (t: { name: string; port: number }) =>
  t.port === 22 ? t.name : `[${t.name}]:${t.port}`;
/** Abre a conexão e autentica. Devolve a conta, ou o código de saída. */
function* connect(c: Cmd, t: Target, tool: string): Co<User | number> {
  const { sys, accounts: acc } = c.k;
  const to = lookup(c.k, t.host);
  if ("fail" in to) {
    if (to.fail === "outside") outside(c, t.host);
    c.err(
      `ssh: Could not resolve hostname ${t.host}: ${to.fail === "servfail" ? "Temporary failure in name resolution" : "Name or service not known"}\n`,
    );
    return 255;
  }
  const state = dial(c.k, to.ip, t.port);
  if (!isLocal(c.k, to.ip))
    c.limit(
      `Não existe outra máquina para o SSH alcançar em \`${t.host}\`. Aqui, conecte nesta mesma: \`localhost\`, ou um nome dela no \`/etc/hosts\`.`,
    );
  if (state !== "open") {
    c.err(`ssh: connect to host ${t.host} port ${t.port}: Connection refused\n`);
    return 255;
  }
  if (sys.ports.find((p) => p.port === t.port && p.proto === "tcp")?.process !== "sshd") {
    c.err(
      `kex_exchange_identification: Connection closed by remote host\nConnection closed by ${to.ip} port ${t.port}\n`,
    );
    return 255;
  }
  const home = acc.user(c.p.uid)?.home ?? "/";
  const known = `${home}/.ssh/known_hosts`;
  const key = hostKey(c);
  const line = c.fs.can(known, 4)
    ? c.fs
        .read(known)
        .split("\n")
        .find((l) => l.split(" ")[0]?.split(",").includes(slot(t)))
    : undefined;
  const have = line ? readPublic(line) : undefined;
  if (key && have && fingerprint(have.blob) !== fingerprint(key.blob)) {
    const bar = "@".repeat(59);
    c.err(
      `${bar}\n@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @\n${bar}\nIT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!\nSomeone could be eavesdropping on you right now (man-in-the-middle attack)!\nIt is also possible that a host key has just been changed.\nThe fingerprint for the ED25519 key sent by the remote host is\n${fingerprint(key.blob)}.\nPlease contact your system administrator.\nAdd correct host key in ${known} to get rid of this message.\nHost key for ${t.name} has changed and you have requested strict checking.\nHost key verification failed.\n`,
    );
    return 255;
  }
  if (key && !have) {
    if (t.strict === "yes") {
      c.err(
        `No ED25519 host key is known for ${t.name} and you have requested strict checking.\nHost key verification failed.\n`,
      );
      return 255;
    }
    if (t.batch && t.strict !== "no" && t.strict !== "accept-new") {
      c.err("Host key verification failed.\n");
      return 255;
    }
    if (t.strict !== "no" && t.strict !== "accept-new") {
      let a = yield* askTty(
        c,
        `The authenticity of host '${slot(t)} (${to.ip})' can't be established.\nED25519 key fingerprint is ${fingerprint(key.blob)}.\nThis key is not known by any other names.\nAre you sure you want to continue connecting (yes/no/[fingerprint])? `,
        false,
      );
      while (a !== null && !/^(yes|no)$/i.test(a.trim()) && a.trim() !== fingerprint(key.blob))
        a = yield* askTty(c, "Please type 'yes', 'no' or the fingerprint: ", false);
      if (a === null || /^no$/i.test(a.trim())) {
        c.err("Host key verification failed.\n");
        return 255;
      }
    }
    if (!c.fs.isDir(`${home}/.ssh`)) {
      c.fs.mkdir(`${home}/.ssh`);
      c.fs.chmod(`${home}/.ssh`, 0o700);
    }
    const isNew = !c.fs.look(known);
    c.fs.append(known, `${slot(t)} ${publicLine({ ...key, comment: "" })}`);
    if (isNew) c.fs.chmod(known, 0o600);
    c.err(`Warning: Permanently added '${slot(t)}' (ED25519) to the list of known hosts.\n`);
  }
  // daqui para baixo quem decide é o servidor
  const conf = sys.sshd ?? sshdConfig(asRoot(c));
  const get = (k: string, or: string) => (conf.get(k)?.[0] ?? or).toLowerCase();
  const from = to.ip.startsWith("127.") ? "127.0.0.1" : to.ip;
  const pid = c.k.nextPid++;
  const port = 40000 + (pid % 20000);
  const log = (msg: string, prio = 6) => sys.log("sshd", msg, { pid, unit: "ssh.service", prio });
  const u = acc.user(t.user);
  const groups = u
    ? acc
        .groupsOf(u)
        .concat(u.gid)
        .map((g) => acc.group(g)?.name ?? "")
    : [];
  const root = get("permitrootlogin", "prohibit-password");
  const banner = conf.get("banner")?.[0];
  const fs = asRoot(c);
  if (banner && banner !== "none" && fs.look(banner)) c.err(fs.read(banner));
  const listed = (k: string, names: string[]) =>
    conf
      .get(k)
      ?.some((p) =>
        names.some((n) =>
          new RegExp(`^${p.replace(/@.*/, "").replace(/\*/g, ".*").replace(/\?/g, ".")}$`).test(n),
        ),
      );
  let blocked: string | undefined;
  if (u) {
    if (listed("denyusers", [u.name]))
      blocked = `User ${u.name} from ${from} not allowed because listed in DenyUsers`;
    else if (conf.has("allowusers") && !listed("allowusers", [u.name]))
      blocked = `User ${u.name} from ${from} not allowed because not listed in AllowUsers`;
    else if (listed("denygroups", groups))
      blocked = `User ${u.name} from ${from} not allowed because a group is listed in DenyGroups`;
    else if (conf.has("allowgroups") && !listed("allowgroups", groups))
      blocked = `User ${u.name} from ${from} not allowed because none of user's groups are listed in AllowGroups`;
    else if (/nologin|false$/.test(u.shell) && !fs.look(u.shell))
      blocked = `User ${u.name} not allowed because shell ${u.shell} does not exist`;
  }
  // Com `UsePAM yes`, quem barra a conta vencida é o PAM, depois da chave ou da senha, e a que vence
  // hoje já não entra. Sem PAM, o próprio sshd confere, e ainda recusa a conta de senha travada.
  const pam = get("usepam", "yes") === "yes";
  const shadow = u && acc.shadows().find((s) => s.name === u.name);
  const last = shadow?.rest[5] ? Number(shadow.rest[5]) : Number.POSITIVE_INFINITY;
  const today = Math.floor(c.now / 86_400_000);
  const expired = pam ? today >= last : today > last;
  if (u && !pam && !blocked && (expired || shadow?.hash.startsWith("!"))) {
    if (expired) log(`Account ${u.name} has expired`);
    blocked = `User ${u.name} not allowed because account is locked`;
  }
  const pub = get("pubkeyauthentication", "yes") === "yes";
  const pass = get("passwordauthentication", "yes") === "yes";
  const methods = [...(pub ? ["publickey"] : []), ...(pass ? ["password"] : [])].join(",");
  const rootKeyOnly = t.user === "root" && root !== "yes";
  if (blocked) log(blocked);
  if (!u) log(`Invalid user ${t.user} from ${from} port ${port}`);
  const cut = () => {
    if (tool === "scp") c.err("scp: Connection closed\n");
    if (tool === "rsync")
      c.err(
        "rsync: connection unexpectedly closed (0 bytes received so far) [sender]\nrsync error: unexplained error (code 255) at io.c(232) [sender=3.2.7]\n",
      );
    return 255;
  };
  const open = (how: string): User | number => {
    if (pam && expired) {
      log(`pam_unix(sshd:account): account ${t.user} has expired (account expired)`, 5);
      log(`fatal: Access denied for user ${t.user} by PAM account configuration [preauth]`, 2);
      c.err(
        `Your account has expired; please contact your system administrator.\nConnection closed by ${to.ip} port ${t.port}\n`,
      );
      return cut();
    }
    log(`Accepted ${how} for ${t.user} from ${from} port ${port} ssh2`);
    log(
      `pam_unix(sshd:session): session opened for user ${t.user}(uid=${u?.uid}) by ${t.user}(uid=0)`,
    );
    return u as User;
  };
  for (const id of pub && t.key ? t.ids : []) {
    if (!c.fs.look(id)) continue;
    const n = c.fs.stat(id);
    if (!c.fs.can(id, 4)) {
      c.err(`Load key "${id}": Permission denied\n`);
      continue;
    }
    if (n.mode & 0o077) {
      const bar = "@".repeat(59);
      c.err(
        `${bar}\n@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @\n${bar}\nPermissions 0${(n.mode & 0o777).toString(8)} for '${id}' are too open.\nIt is required that your private key files are NOT accessible by others.\nThis private key will be ignored.\nLoad key "${id}": bad permissions\n`,
      );
      continue;
    }
    const k = readPrivate(c.fs.read(id));
    if (!k) {
      c.err(`Load key "${id}": error in libcrypto\n`);
      continue;
    }
    if (!u || blocked || (t.user === "root" && root === "no")) continue;
    const path = (
      conf.get("authorizedkeysfile")?.[0] ?? ".ssh/authorized_keys .ssh/authorized_keys2"
    )
      .split(/\s+/)
      .map((f) => f.replace(/^%h\//, "").replace("%u", u.name))
      .map((f) => (f.startsWith("/") ? f : `${u.home}/${f}`))
      .find((f) => {
        const n = fs.look(f);
        if (n?.kind !== "f") return false;
        // O servidor abre o arquivo como a conta que entra, e não como root: as pastas do caminho contam.
        const groups = c.k.accounts.groupsOf(u);
        const who = { cwd: "/", uid: u.uid, gid: u.gid, groups, umask: 0o022 };
        try {
          c.k.fs.find(f, who);
          c.k.fs.need(n, who, 4, f);
        } catch {
          return false;
        }
        return fs
          .read(f)
          .split("\n")
          .some((l) => {
            const a = !l.trim().startsWith("#") && readPublic(l);
            return a && fingerprint(a.blob) === fingerprint(k.key.blob);
          });
      });
    if (path === undefined) continue;
    if (get("strictmodes", "yes") === "yes") {
      const bad = [path, dirname(path), u.home].find((x) => {
        const s = fs.look(x);
        return s && !isSafe(c, s, u.uid);
      });
      if (bad) {
        log(
          `Authentication refused: bad ownership or modes for ${bad === path ? "file" : "directory"} ${bad}`,
        );
        continue;
      }
    }
    if (k.locked) {
      let ok = false;
      for (let i = 0; i < 3 && !ok && !t.batch; i++) {
        const a = yield* askTty(c, `Enter passphrase for key '${id}': `);
        if (a === null || a === "") break;
        ok = k.opens(a);
      }
      if (!ok) continue;
    }
    return open(`publickey`);
  }
  if (pass && t.password) {
    for (let i = 0; i < t.tries; i++) {
      const a = yield* askTty(c, `${t.user}@${t.name}'s password: `);
      if (a === null) break;
      if (
        u &&
        !blocked &&
        !rootKeyOnly &&
        checkPassword(c, u, a) &&
        !(a === "" && get("permitemptypasswords", "no") !== "yes")
      )
        return open("password");
      log(
        `Failed password for ${u && !blocked ? "" : "invalid user "}${t.user} from ${from} port ${port} ssh2`,
      );
      sys.failures.push({ user: t.user, from, at: c.now });
      if (i < t.tries - 1) c.err("Permission denied, please try again.\n");
    }
  }
  log(
    `Connection closed by ${u && !blocked ? "authenticating" : "invalid"} user ${t.user} ${from} port ${port} [preauth]`,
  );
  c.err(`${t.user}@${t.name}: Permission denied (${methods || "publickey"}).\n`);
  return cut();
}
const ssh: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("p:l:i:o:vqtTNfCAaXxYnF:L:R:D:J:W:46E:VgGkc:m:b:Q:S:e:w:O:B:I:P:", {}, "", {
    stop: true,
  });
  if (o.has("V")) {
    c.err("OpenSSH_9.6p1 Ubuntu-3ubuntu13, OpenSSL 3.0.13 30 Jan 2024\n");
    return 0;
  }
  if (["L", "R", "D", "J", "W", "N", "Q", "O"].some((x) => o.has(x)))
    c.unsupported(
      `\`ssh -${["L", "R", "D", "J", "W", "N", "Q", "O"].find((x) => o.has(x))}\``,
      "Redireciona portas ou passa por outra máquina.",
      "Aqui só existe uma máquina: pratique o acesso com `ssh usuario@localhost`.",
    );
  // Opções também valem depois do destino: `ssh host -p 2222`.
  const host = o.rest.shift();
  if (!host) {
    c.err(
      "usage: ssh [-46AaCfGgKkMNnqsTtVvXxYy] [-B bind_interface] [-b bind_address]\n           [-c cipher_spec] [-D [bind_address:]port] [-E log_file]\n           [-e escape_char] [-F configfile] [-I pkcs11] [-i identity_file]\n           [-J destination] [-L address] [-l login_name] [-m mac_spec]\n           [-O ctl_cmd] [-o option] [-P tag] [-p port] [-R address]\n           [-S ctl_path] [-W host:port] [-w local_tun[:remote_tun]]\n           destination [command [argument ...]]\n",
    );
    return 255;
  }
  let port = o.get("p");
  const ids = o.all("i");
  const opts = o.all("o");
  let as = o.get("l");
  for (let m = /^-(?:([piol])(.*)|[vqtT]+)$/.exec(o.rest[0] ?? ""); m; ) {
    o.rest.shift();
    const v = m[1] ? m[2] || (o.rest.shift() ?? "") : "";
    if (m[1] === "p") port = v;
    else if (m[1] === "i") ids.push(v);
    else if (m[1] === "o") opts.push(v);
    else if (m[1] === "l") as = v;
    m = /^-(?:([piol])(.*)|[vqtT]+)$/.exec(o.rest[0] ?? "");
  }
  if (port !== undefined && !(Number(port) > 0 && Number(port) < 65536)) {
    c.err(`Bad port '${port}'\n`);
    return 255;
  }
  for (const i of ids)
    if (!c.fs.look(i))
      c.err(`Warning: Identity file ${i} not accessible: No such file or directory.\n`);
  const url = /^ssh:\/\/([^:/]+)(?::(\d+))?$/.exec(host);
  const t = sshTarget(c, url ? (url[1] as string) : host, {
    port: url?.[2] ?? port,
    user: as,
    ids,
    opts,
  });
  if (o.has("G")) {
    c.say(
      `user ${t.user}\nhostname ${t.host}\nport ${t.port}\n${t.ids.map((x) => `identityfile ${x}`).join("\n")}`,
    );
    return 0;
  }
  const got = yield* connect(c, t, "ssh");
  if (typeof got === "number") return got;
  const { sys } = c.k;
  const command = o.rest.join(" ");
  const local = lookup(c.k, t.host);
  const from = "ip" in local && !local.ip.startsWith("127.") ? local.ip : "127.0.0.1";
  const interactive = command === "" || o.has("t");
  const env = new Map([
    ...shellEnv(got),
    [
      "PATH",
      "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/games:/usr/local/games",
    ] as [string, string],
    ["LANG", "C.UTF-8"] as [string, string],
    ["SSH_CLIENT", `${from} 40512 ${t.port}`] as [string, string],
    ["SSH_CONNECTION", `${from} 40512 ${from} ${t.port}`] as [string, string],
    ...(interactive
      ? ([
          ["SSH_TTY", "/dev/pts/1"],
          ["TERM", "xterm-256color"],
        ] as [string, string][])
      : []),
  ]);
  const login = {
    user: got.name,
    tty: "pts/1",
    from,
    at: c.now,
    out: undefined as number | undefined,
  };
  if (interactive) {
    const conf = sys.sshd ?? new Map<string, string[]>();
    if (
      command === "" &&
      (conf.get("printmotd")?.[0] ?? "no") !== "x" &&
      !asRoot(c).look(`${got.home}/.hushlogin`)
    )
      c.say(
        `Welcome to Ubuntu 24.04.1 LTS (GNU/Linux ${KERNEL} x86_64)\n\n * Documentation:  https://help.ubuntu.com\n * Management:     https://landscape.canonical.com\n * Support:        https://ubuntu.com/pro\n${asRoot(c).look("/etc/motd") ? `\n${asRoot(c).read("/etc/motd")}` : ""}`,
      );
    const last = sys.logins.filter((l) => l.user === got.name).sort((a, b) => b.at - a.at)[0];
    if (command === "" && last)
      c.say(
        `Last login: ${strftime("%a %b %e %H:%M:%S %Y", last.at, sys.timezone)} from ${last.from}`,
      );
    sys.logins.push(login);
  }
  const shell = got.shell || "/bin/bash";
  const argv = command ? [basename(shell), "-c", command] : [`-${basename(shell)}`];
  const p = c.k.spawn(c.p, { argv, env });
  become(c, p, got);
  p.umask = c.k.accounts.umaskOf(got);
  p.cwd = asRoot(c).isDir(got.home) ? got.home : "/";
  if (interactive) p.tty = "pts/1";
  let code = 1;
  try {
    p.task = c.k.loader(p, shell, argv);
    yield* c.wait(p);
    code = p.code;
  } catch (e) {
    if (!(e instanceof FsError)) throw e;
    c.k.exit(p, 1);
    c.k.reap(p.pid);
  }
  login.out = c.now;
  sys.log("sshd", `pam_unix(sshd:session): session closed for user ${got.name}`, {
    pid: p.pid,
    unit: "ssh.service",
  });
  if (interactive && !o.has("q")) c.err(`Connection to ${t.name} closed.\n`);
  return code;
};

/** Cópia de árvore com duas identidades: quem lê e quem grava. */
interface CopyOptions {
  recursive: boolean;
  perms: boolean;
  times: boolean;
  owner?: boolean;
  dry?: boolean;
  changed?: boolean;
  skip?: (rel: string, dir: boolean) => boolean;
  /** O que esta cópia criou: o destino pode estar dentro da origem, e copiá-lo de novo não teria fim. */
  fresh?: Set<unknown>;
  saw: (rel: string, size: number, dir: boolean, link?: string) => void;
}
function copyTree(
  c: Cmd,
  from: Files,
  src: string,
  to: Files,
  dst: string,
  rel: string,
  o: CopyOptions,
) {
  const n = from.stat(src, false);
  const dir = n.kind === "d";
  if (rel !== "" && o.skip?.(rel, dir)) return;
  if (dir) {
    if (!o.recursive) {
      c.say(`skipping directory ${rel || basename(src)}`);
      return;
    }
    const isNew = !to.isDir(dst);
    o.fresh ??= new Set();
    const { fresh } = o;
    if (isNew && !o.dry) fresh.add(to.mkdir(dst, 0o755));
    if (isNew || rel === "") o.saw(rel, 0, true);
    for (const f of from.readdir(src))
      if (!fresh.has(from.look(`${src}/${f}`, false)))
        copyTree(c, from, `${src}/${f}`, to, `${dst}/${f}`, rel ? `${rel}/${f}` : f, o);
    if (!o.dry && o.perms) to.chmod(dst, n.mode & 0o7777);
    return;
  }
  const old = to.look(dst, false);
  if (n.kind === "l") {
    if (old?.kind === "l" && old.data === n.data) return;
    o.saw(rel, 0, false, n.data);
    if (o.dry) return;
    if (old) to.unlink(dst);
    to.symlink(n.data, dst);
    o.fresh?.add(to.look(dst, false));
    return;
  }
  const data = from.read(src);
  if (
    o.changed &&
    old?.kind === "f" &&
    c.k.fs.size(old) === c.k.fs.size(n) &&
    Math.floor(old.mtime / 1000) === Math.floor(n.mtime / 1000)
  )
    return;
  o.saw(rel, c.k.fs.size(n), false);
  if (o.dry) return;
  // O rsync grava um temporário e o renomeia por cima: o arquivo é outro, com a permissão do antigo.
  const swap = o.changed && old?.kind === "f";
  if (swap) to.unlink(dst);
  const made = to.write(dst, data, old ? undefined : n.mode & 0o777);
  o.fresh?.add(made);
  if (swap) made.mode = old.mode;
  if (o.perms) made.mode = n.mode & 0o7777;
  if (o.owner && c.root) [made.uid, made.gid] = [n.uid, n.gid];
  if (o.times) made.mtime = n.mtime;
}
const filesAs = (c: Cmd, u: User) =>
  new Files(c.k.fs, () => ({
    cwd: u.home,
    uid: u.uid,
    gid: u.gid,
    groups: c.k.accounts.groupsOf(u),
    umask: c.k.accounts.umaskOf(u),
  }));
const REMOTE = /^(?:([^@/:]+)@)?([^/:]+|\[[^\]]+\]):(.*)$/;
const scp: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("rpqCvP:i:o:F:3BTO46l:J:S:c:R", {});
  const args = [...o.rest];
  const last = args.pop();
  if (!last || args.length === 0) {
    c.err(
      "usage: scp [-346ABCOpqRrsTv] [-c cipher] [-D sftp_server_path] [-F ssh_config]\n           [-i identity_file] [-J destination] [-l limit] [-o ssh_option]\n           [-P port] [-S program] [-X sftp_option] source ... target\n",
    );
    return 1;
  }
  const sides = new Map<string, { fs: Files; home: string }>();
  const open = function* (spec: string): Co<{ fs: Files; path: string } | number> {
    const m = REMOTE.exec(spec);
    if (!m) return { fs: c.fs, path: spec };
    const who = `${m[1] ? `${m[1]}@` : ""}${m[2]}`;
    let side = sides.get(who);
    if (!side) {
      const u = yield* connect(
        c,
        sshTarget(c, who, { port: o.get("P"), ids: o.all("i"), opts: o.all("o") }),
        "scp",
      );
      if (typeof u === "number") return u;
      side = { fs: filesAs(c, u), home: u.home };
      sides.set(who, side);
    }
    const rel = (m[3] || ".").replace(/^~\/?/, "") || ".";
    return {
      fs: side.fs,
      path: rel.startsWith("/") ? rel : rel === "." ? side.home : `${side.home}/${rel}`,
    };
  };
  const to = yield* open(last);
  if (typeof to === "number") return to;
  let code = 0;
  for (const s of args) {
    const from = yield* open(s);
    if (typeof from === "number") return from;
    const isRemote = REMOTE.test(s);
    try {
      const list =
        /[*?[]/.test(from.path) && isRemote
          ? from.fs
              .readdir(dirname(from.path))
              .filter((f) =>
                new RegExp(
                  `^${basename(from.path)
                    .replace(/[.+^${}()|\\]/g, "\\$&")
                    .replace(/\*/g, ".*")
                    .replace(/\?/g, ".")}$`,
                ).test(f),
              )
              .map((f) => `${dirname(from.path)}/${f}`)
          : [from.path];
      for (const src of list) {
        const n = from.fs.stat(src);
        if (n.kind === "d" && !o.has("r")) {
          c.err(
            `scp: ${isRemote ? "download " : "local "}"${src}" is not a regular file\n${isRemote ? "" : `scp: failed to upload file ${src} to ${to.path}\n`}`,
          );
          code = 1;
          continue;
        }
        const dst = to.fs.isDir(to.path) ? `${to.path}/${basename(src)}` : to.path;
        if (!to.fs.isDir(dirname(dst))) throw new FsError("ENOENT", dst);
        copyTree(c, from.fs, src, to.fs, dst, "", {
          recursive: o.has("r"),
          perms: o.has("p"),
          times: o.has("p"),
          saw: (rel, size, dir) => {
            if (!dir && !o.has("q") && c.tty(1))
              c.say(
                `${pad(basename(rel || src), 44)} 100% ${lpad(size < 1024 ? String(size) : human(size), 4)}${size < 1024 ? "" : "B"}   1.2MB/s   00:00    `,
              );
          },
        });
      }
    } catch (e) {
      const why = c.why(e);
      c.err(
        why === "No such file or directory" && !isRemote && !c.fs.look(from.path)
          ? `scp: stat local "${s}": ${why}\n`
          : `scp: ${isRemote && !from.fs.look(from.path) ? from.path : `dest open "${to.path}"`}: ${why}\n`,
      );
      code = 1;
    }
  }
  return code;
};
const rsync: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "avznrlptgoDPhqe:uHAXSWxcim",
    {
      archive: "a",
      verbose: "v",
      compress: "z",
      "dry-run": "n",
      recursive: "r",
      links: "l",
      perms: "p",
      times: "t",
      group: "g",
      owner: "o",
      progress: "progress",
      partial: "partial",
      "human-readable": "h",
      quiet: "q",
      "rsh:": "e",
      update: "u",
      "hard-links": "H",
      acls: "A",
      xattrs: "X",
      checksum: "c",
      "itemize-changes": "i",
      delete: "delete",
      "delete-after": "delete",
      "delete-excluded": "delete",
      "exclude:": "exclude",
      "exclude-from:": "xfrom",
      "include:": "include",
      stats: "stats",
      "one-file-system": "x",
      mkpath: "mkpath",
      "info:": "info",
      "numeric-ids": "num",
    },
    "--link-dest --backup --backup-dir --bwlimit --daemon --files-from --inplace --append --partial-dir --max-size --min-size --log-file --chown --chmod --rsync-path --remove-source-files --filter --suffix",
  );
  const args = [...o.rest];
  const last = args.pop();
  if (!last || args.length === 0) {
    c.err(
      'rsync  version 3.2.7  protocol version 31\nUsage: rsync [OPTION]... SRC [SRC]... DEST\n\nUse "rsync --help" to see the full list of options.\nrsync error: syntax or usage error (code 1) at main.c(1795) [client=3.2.7]\n',
    );
    return 1;
  }
  const port = /-p\s*(\d+)/.exec(o.get("e") ?? "")?.[1];
  const open = function* (spec: string): Co<{ fs: Files; path: string } | number> {
    const m = REMOTE.exec(spec);
    if (!m) return { fs: c.fs, path: spec };
    const id = /-i\s*(\S+)/.exec(o.get("e") ?? "")?.[1];
    const u = yield* connect(
      c,
      sshTarget(c, `${m[1] ? `${m[1]}@` : ""}${m[2]}`, { port, ids: id ? [id] : [], opts: [] }),
      "rsync",
    );
    if (typeof u === "number") return u;
    const rel = (m[3] || "").replace(/^~\/?/, "");
    return { fs: filesAs(c, u), path: rel.startsWith("/") ? rel : `${u.home}/${rel}` };
  };
  const to = yield* open(last);
  if (typeof to === "number") return to;
  const deep = o.has("a") || o.has("r");
  const loud = o.has("v") || o.has("i") || o.has("P") || o.has("progress");
  const globs = o.all("exclude").concat(
    o.all("xfrom").flatMap((f) =>
      c.fs
        .read(f)
        .split("\n")
        .filter((l) => l.trim() && !l.startsWith("#")),
    ),
  );
  const skip = (rel: string, dir: boolean) =>
    globs.some((g) => {
      if (g.endsWith("/") && !dir) return false;
      const p = g.replace(/\/$/, "");
      const re = p
        .replace(/[.+^${}()|\\]/g, "\\$&")
        .replace(/\*+/g, (x) => (x.length > 1 ? ".*" : "[^/]*"))
        .replace(/\?/g, "[^/]");
      return new RegExp(p.startsWith("/") ? `^${re.slice(1)}$` : `(^|/)${re}$`).test(rel);
    });
  let total = 0;
  let moved = 0;
  let count = 0;
  let code = 0;
  const lines: string[] = [];
  if (loud) lines.push("sending incremental file list");
  let made = false;
  try {
    const single =
      args.length === 1 &&
      !args[0]?.endsWith("/") &&
      c.fs.look(args[0] as string)?.kind === "f" &&
      !last.endsWith("/") &&
      !to.fs.isDir(to.path);
    if (!single && !to.fs.isDir(to.path)) {
      if (!to.fs.isDir(dirname(to.path.replace(/\/+$/, ""))) && !o.has("mkpath")) {
        c.err(
          `rsync: [Receiver] mkdir "${to.path.startsWith("/") ? to.path : join(c.p.cwd, to.path)}" failed: No such file or directory (2)\nrsync error: error in file IO (code 11) at main.c(791) [Receiver=3.2.7]\n`,
        );
        return 11;
      }
      if (!o.has("n")) to.fs.mkdirp(to.path.replace(/\/+$/, ""), 0o755);
      made = true;
      if (loud) lines.push(`created directory ${to.path.replace(/\/+$/, "")}`);
    }
    for (const s of args) {
      const from = yield* open(s);
      if (typeof from === "number") return from;
      const src = from.path;
      if (!from.fs.look(src, false)) {
        c.err(
          `rsync: [sender] link_stat "${src.startsWith("/") ? src : join(c.p.cwd, src)}" failed: No such file or directory (2)\n`,
        );
        code = 23;
        continue;
      }
      const dir = from.fs.look(src)?.kind === "d";
      const flat = src.endsWith("/") || src === "." || src.endsWith("/.");
      const base = flat && dir ? "" : basename(src);
      if (dir && !deep) {
        lines.push(`skipping directory ${flat ? "." : basename(src)}`);
        continue;
      }
      const dst = single ? to.path : base ? join(to.path, base) : to.path.replace(/(.)\/+$/, "$1");
      const root = src.replace(/(.)\/+$/, "$1");
      const seen = (rel: string) => (base ? (rel ? `${base}/${rel}` : base) : rel);
      const before = moved;
      copyTree(c, from.fs, root, to.fs, dst, "", {
        recursive: deep,
        perms: o.has("a") || o.has("p"),
        times: o.has("a") || o.has("t"),
        owner: o.has("a") || o.has("o"),
        dry: o.has("n"),
        changed: true,
        skip: (rel, d) => skip(seen(rel), d) || skip(rel, d),
        saw: (rel, size, d, link) => {
          const label = d ? `${seen(rel) || "."}/` : seen(rel);
          if (d && rel === "" && base === "" && !made && before === moved && lines.includes("./"))
            return;
          if (loud)
            lines.push(
              `${o.has("i") ? (d ? "cd+++++++++ " : link ? "cL+++++++++ " : ">f+++++++++ ") : ""}${label}${link ? ` -> ${link}` : ""}`,
            );
          if ((o.has("P") || o.has("progress")) && !d && !link)
            lines.push(
              `${lpad(size.toLocaleString("en-US"), 15)} 100%    1.21MB/s    0:00:00 (xfr#${++count}, to-chk=0/${count + 1})`,
            );
          moved += size;
        },
      });
      const walk = (p: string): number =>
        from.fs.look(p, false)?.kind === "d"
          ? from.fs.readdir(p).reduce((n, f) => n + walk(`${p}/${f}`), 0)
          : from.fs.look(p, false)
            ? c.k.fs.size(from.fs.stat(p, false))
            : 0;
      total += walk(root);
      if (o.has("delete") && dir) {
        const prune = (a: string, b: string, rel: string) => {
          if (!to.fs.isDir(b)) return;
          for (const f of to.fs.readdir(b)) {
            const r = rel ? `${rel}/${f}` : f;
            const isDir = to.fs.look(`${b}/${f}`, false)?.kind === "d";
            if (skip(r, isDir)) continue;
            if (from.fs.look(`${a}/${f}`, false)) {
              if (isDir) prune(`${a}/${f}`, `${b}/${f}`, r);
              continue;
            }
            const drop = (p: string, x: string) => {
              if (to.fs.look(p, false)?.kind === "d") {
                for (const g of to.fs.readdir(p)) drop(`${p}/${g}`, `${x}/${g}`);
                if (loud) lines.splice(1, 0, `deleting ${x}/`);
                if (!o.has("n")) to.fs.rmdir(p);
              } else {
                if (loud) lines.splice(1, 0, `deleting ${x}`);
                if (!o.has("n")) to.fs.unlink(p);
              }
            };
            drop(`${b}/${f}`, seen(r));
          }
        };
        prune(root, dst, "");
      }
    }
  } catch (e) {
    const why = c.why(e);
    c.err(`rsync: [receiver] mkstemp "${to.path}" failed: ${why} (13)\n`);
    code = 23;
  }
  if (!o.has("q")) {
    for (const l of lines) c.say(l);
    if (loud) {
      const n = (x: number) =>
        o.has("h")
          ? x < 1000
            ? String(x)
            : `${(x / 1000).toFixed(2)}K`
          : x.toLocaleString("en-US");
      const sent = moved + 100 + lines.length * 30;
      const got = 20 + lines.length * 19;
      c.say(
        `\nsent ${n(sent)} bytes  received ${n(got)} bytes  ${o.has("h") ? n((sent + got) * 2) : ((sent + got) * 2).toLocaleString("en-US", { minimumFractionDigits: 2 })} bytes/sec\ntotal size is ${n(total)}  speedup is ${(total / (sent + got)).toFixed(2)}${o.has("n") ? " (DRY RUN)" : ""}`,
      );
    }
  }
  if (code === 23)
    c.err(
      "rsync error: some files/attrs were not transferred (see previous errors) (code 23) at main.c(1338) [sender=3.2.7]\n",
    );
  return code;
};

/** Cria as chaves do servidor que faltam em /etc/ssh. */
export function regenerateHostKeys(c: Cmd): KeyType[] {
  const missing = (["rsa", "ecdsa", "ed25519"] as KeyType[]).filter(
    (k) => !c.fs.look(`/etc/ssh/ssh_host_${k}_key`),
  );
  for (const k of missing) {
    const bits = k === "rsa" ? 3072 : 256;
    const made = makeKey(k, bits, `root@${c.k.sys.hostname}`, "", `host-${k}-${c.now}`);
    c.fs.write(`/etc/ssh/ssh_host_${k}_key`, made.priv, 0o600);
    c.fs.write(`/etc/ssh/ssh_host_${k}_key.pub`, publicLine(made.key), 0o644);
  }
  return missing;
}
const keygen: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("t:b:C:f:N:P:qylpR:F:E:Aa:cBeim:HoVvs:I:n:kLQ:z:D:G:M:O:r:T:w:Y:Zgh", {});
  const home = c.k.accounts.user(c.p.uid)?.home ?? "/";
  const file = o.get("f");
  const say = (s: string) => {
    if (!o.has("q")) c.say(s);
  };
  if (["s", "Y", "e", "i", "c", "k", "L", "Q", "r", "D", "M", "B", "H"].some((x) => o.has(x)))
    c.unsupported(
      "Essa opção do `ssh-keygen`",
      "Trata de certificados SSH, conversão de formato e outros usos menos comuns.",
      "Aqui funcionam `-t`, `-b`, `-C`, `-f`, `-N`, `-l`, `-y`, `-p`, `-R`, `-F` e `-A`.",
    );
  if (o.has("R") || o.has("F")) {
    const path = file ?? `${home}/.ssh/known_hosts`;
    const name = (o.get("R") ?? o.get("F")) as string;
    if (!c.fs.look(path)) {
      c.err(`Cannot stat ${path}: No such file or directory\n`);
      return 255;
    }
    const lines = c.fs.read(path).split("\n");
    const hit = (l: string) => l.split(" ")[0]?.split(",").includes(name);
    const at = lines.findIndex(hit);
    if (at < 0) {
      if (o.has("R")) c.say(`Host ${name} not found in ${path}`);
      return o.has("R") ? 0 : 1;
    }
    lines.forEach((l, i) => {
      if (hit(l)) c.say(`# Host ${name} found: line ${i + 1}${o.has("F") ? ` \n${l}` : ""}`);
    });
    if (o.has("R")) {
      c.fs.write(`${path}.old`, lines.join("\n"));
      c.fs.write(path, lines.filter((l) => !hit(l)).join("\n"));
      c.say(`${path} updated.\nOriginal contents retained as ${path}.old`);
    }
    return 0;
  }
  if (o.has("A")) {
    if (!c.root) {
      c.err("Could not save your private key in /etc/ssh/ssh_host_rsa_key: Permission denied\n");
      return 1;
    }
    const missing = regenerateHostKeys(c);
    if (missing.length > 0)
      c.say(
        `ssh-keygen: generating new host keys: ${missing.map((k) => k.toUpperCase()).join(" ")} `,
      );
    return 0;
  }
  const load = (path: string) => {
    try {
      const s = c.fs.read(path);
      return {
        pub: readPublic(s.split("\n").find((l) => readPublic(l)) ?? ""),
        priv: readPrivate(s),
        text: s,
      };
    } catch (e) {
      c.err(`${path}: ${c.why(e)}\n`);
      throw new Quit(255);
    }
  };
  const def = `${home}/.ssh/id_ed25519`;
  if (o.has("l")) {
    const path = file ?? def;
    const algo = o.get("E")?.toLowerCase() === "md5" ? "md5" : "sha256";
    const x = load(path);
    const lines = x.priv
      ? [x.priv.key]
      : x.text
          .split("\n")
          .map((l) => readPublic(l))
          .filter((k): k is SshKey => k !== undefined);
    if (lines.length === 0) {
      c.err(`${path} is not a public key file.\n`);
      return 255;
    }
    for (const k of lines) {
      const comment =
        k.comment ||
        (c.fs.look(`${path}.pub`) ? readPublic(c.fs.read(`${path}.pub`))?.comment : "") ||
        "no comment";
      c.say(`${k.bits} ${fingerprint(k.blob, algo)} ${comment} (${k.type.toUpperCase()})`);
      if (o.has("v")) c.say(randomart(k));
    }
    return 0;
  }
  if (o.has("y")) {
    const path =
      file ?? (yield* askTty(c, `Enter file in which the key is (${def}): `, false)) ?? "";
    const x = load(path || def);
    if (!x.priv) {
      c.err(`Load key "${path || def}": error in libcrypto\n`);
      return 255;
    }
    const mode = c.fs.stat(path || def).mode & 0o777;
    if (mode & 0o077) {
      const bar = "@".repeat(59);
      c.err(
        `${bar}\n@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @\n${bar}\nPermissions 0${mode.toString(8)} for '${path || def}' are too open.\nIt is required that your private key files are NOT accessible by others.\nThis private key will be ignored.\nLoad key "${path || def}": bad permissions\n`,
      );
      return 255;
    }
    if (x.priv.locked) {
      const a = o.get("P") ?? (yield* askTty(c, "Enter passphrase: ")) ?? "";
      if (!x.priv.opens(a)) {
        c.err(`Load key "${path || def}": incorrect passphrase supplied to decrypt private key\n`);
        return 255;
      }
    }
    c.out(publicLine({ ...x.priv.key, comment: x.priv.key.comment }));
    return 0;
  }
  const passphrase = function* (prompt: string): Co<string | undefined> {
    for (;;) {
      const a = yield* askTty(c, prompt);
      const b = yield* askTty(c, "Enter same passphrase again: ");
      if (a === null || b === null) return undefined;
      if (a !== b) {
        c.say("Passphrases do not match.  Try again.");
        continue;
      }
      if (a !== "" && a.length < 5) {
        c.say(`Saving key failed: passphrase is too short (minimum five characters)`);
        return undefined;
      }
      return a;
    }
  };
  if (o.has("p")) {
    const path =
      file || (yield* askTty(c, `Enter file in which the key is (${def}): `, false)) || def;
    const x = load(path);
    if (!x.priv) {
      c.err(`Failed to load key ${path}: invalid format\n`);
      return 1;
    }
    if (x.priv.locked) {
      const a = o.get("P") ?? (yield* askTty(c, "Enter old passphrase: ")) ?? "";
      if (!x.priv.opens(a)) {
        c.err(`Failed to load key ${path}: incorrect passphrase supplied to decrypt private key\n`);
        return 1;
      }
    }
    const comment = c.fs.look(`${path}.pub`)
      ? (readPublic(c.fs.read(`${path}.pub`))?.comment ?? "")
      : x.priv.key.comment;
    if (comment) c.say(`Key has comment '${comment}'`);
    const a = o.get("N") ?? (yield* passphrase("Enter new passphrase (empty for no passphrase): "));
    if (a === undefined) return 1;
    // Mesma chave, trancada de novo: a parte pública não muda.
    c.fs.write(path, relock(x.priv.key, comment, a, c));
    c.say("Your identification has been saved with the new passphrase.");
    return 0;
  }
  const t = (o.get("t") ?? "ed25519").toLowerCase();
  const type = ({ ed25519: "ed25519", rsa: "rsa", ecdsa: "ecdsa" } as Record<string, KeyType>)[t];
  if (!type) {
    if (/^(dsa|ed25519-sk|ecdsa-sk)$/.test(t))
      c.unsupported(
        `Chave do tipo \`${t}\``,
        t === "dsa" ? "O DSA é antigo e já saiu do OpenSSH." : "Guarda a chave num token físico.",
        "Aqui, use `-t ed25519`.",
      );
    c.err(`unknown key type ${t}\n`);
    return 255;
  }
  const bits = Number(o.get("b") ?? (type === "rsa" ? 3072 : 256));
  if (type === "rsa" && !(bits >= 1024 && bits <= 16384)) {
    c.err(
      bits < 1024
        ? "Invalid RSA key length: minimum is 1024 bits\n"
        : "Invalid RSA key length: maximum is 16384 bits\n",
    );
    return 255;
  }
  say(`Generating public/private ${type} key pair.`);
  let path = file;
  if (path === undefined) {
    const a = yield* askTty(
      c,
      `Enter file in which to save the key (${home}/.ssh/id_${type}): `,
      false,
    );
    path = a?.trim() || `${home}/.ssh/id_${type}`;
  }
  const dir = dirname(path);
  if (dir === `${home}/.ssh` && !c.fs.isDir(dir)) {
    c.fs.mkdir(dir);
    c.fs.chmod(dir, 0o700);
    say(`Created directory '${dir}'.`);
  }
  if (c.fs.look(path)) {
    const a = yield* askTty(c, `${path} already exists.\nOverwrite (y/n)? `, false);
    if (!/^y/i.test(a ?? "")) return 1;
  }
  const pass = o.get("N") ?? (yield* passphrase("Enter passphrase (empty for no passphrase): "));
  if (pass === undefined) return 1;
  if (pass !== "" && pass.length < 5) {
    c.err(`Saving key "${path}" failed: passphrase is too short (minimum five characters)\n`);
    return 1;
  }
  const comment = o.get("C") ?? `${c.k.accounts.userName(c.p.uid)}@${c.k.sys.hostname}`;
  const made = makeKey(
    type,
    type === "rsa" ? Math.ceil(bits / 8) * 8 : 256,
    comment,
    pass,
    `${c.k.sys.rand()}:${path}:${c.now}`,
  );
  try {
    c.fs.write(path, made.priv);
    c.fs.chmod(path, 0o600);
    c.fs.write(`${path}.pub`, publicLine(made.key));
    c.fs.chmod(`${path}.pub`, 0o644);
  } catch (e) {
    c.err(`Saving key "${path}" failed: ${c.why(e)}\n`);
    return 1;
  }
  say(
    `Your identification has been saved in ${path}\nYour public key has been saved in ${path}.pub\nThe key fingerprint is:\n${fingerprint(made.key.blob)} ${comment}\nThe key's randomart image is:\n${randomart(made.key)}`,
  );
  return 0;
};
const relock = (k: SshKey, comment: string, pass: string, c: Cmd) =>
  makeKey(k.type, k.bits, comment, pass, `${c.now}`, k.blob).priv;
const copyId: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("i:p:o:fnsx", {});
  const home = c.k.accounts.user(c.p.uid)?.home ?? "/";
  const spec = o.rest[0];
  if (!spec) {
    c.err(
      "Usage: /usr/bin/ssh-copy-id [-h|-?|-f|-n|-s] [-i [identity_file]] [-p port] [-F alternative ssh_config file] [[-o <ssh -o options>] ...] [user@]hostname\n",
    );
    return 1;
  }
  let id = o.get("i");
  if (id === undefined)
    id = ["ed25519", "ecdsa", "rsa"]
      .map((k) => `${home}/.ssh/id_${k}.pub`)
      .find((f) => c.fs.look(f));
  else if (!id.endsWith(".pub")) id = `${id}.pub`;
  if (!id || !c.fs.look(id)) {
    c.err(
      `/usr/bin/ssh-copy-id: ERROR: ${id ? `failed to open ID file '${id.replace(/\.pub$/, "")}': No such file` : "No identities found"}\n`,
    );
    return 1;
  }
  const line = c.fs.read(id).trim();
  const key = readPublic(line);
  c.err(
    `/usr/bin/ssh-copy-id: INFO: Source of key(s) to be installed: "${id}"\n/usr/bin/ssh-copy-id: INFO: attempting to log in with the new key(s), to filter out any that are already installed\n`,
  );
  const t = sshTarget(c, spec, { port: o.get("p"), ids: [], opts: o.all("o") });
  const u0 = c.k.accounts.user(t.user);
  const auth = `${u0?.home}/.ssh/authorized_keys`;
  const fs0 = asRoot(c);
  if (
    u0 &&
    key &&
    fs0.look(auth) &&
    fs0
      .read(auth)
      .split("\n")
      .some(
        (l) =>
          readPublic(l) && fingerprint((readPublic(l) as SshKey).blob) === fingerprint(key.blob),
      )
  ) {
    c.err(
      "\n/usr/bin/ssh-copy-id: WARNING: All keys were skipped because they already exist on the remote system.\n\t\t(if you think this is a mistake, you may want to use -f option)\n\n",
    );
    return 0;
  }
  c.err(
    "/usr/bin/ssh-copy-id: INFO: 1 key(s) remain to be installed -- if you are prompted now it is to install the new keys\n",
  );
  const u = yield* connect(
    c,
    { ...t, ids: t.ids.filter((x) => x !== id?.replace(/\.pub$/, "")) },
    "ssh",
  );
  if (typeof u === "number") return 1;
  const fs = filesAs(c, u);
  const dir = `${u.home}/.ssh`;
  if (!fs.isDir(dir)) fs.mkdir(dir);
  fs.chmod(dir, 0o700);
  const old = fs.look(auth) ? fs.read(auth) : "";
  fs.write(auth, `${old}${old && !old.endsWith("\n") ? "\n" : ""}${line}\n`);
  fs.chmod(auth, 0o600);
  c.say(
    `\nNumber of key(s) added: 1\n\nNow try logging into the machine, with:   "ssh ${o.has("p") ? `-p ${o.get("p")} ` : ""}'${spec}'"\nand check to make sure that only the key(s) you wanted were added.\n`,
  );
  return 0;
};
const keyscan: CommandFn = (c: Cmd) => {
  const o = c.opts("t:p:HT:f:", {});
  const port = Number(o.get("p") ?? 22);
  for (const h of o.rest) {
    const to = lookup(c.k, h);
    if ("fail" in to) {
      if (to.fail === "outside") outside(c, h);
      c.err(`getaddrinfo ${h}: Name or service not known\n`);
      return 1;
    }
    if (!isLocal(c.k, to.ip) || dial(c.k, to.ip, port) !== "open") {
      c.err(`${h}: Connection ${isLocal(c.k, to.ip) ? "refused" : "timed out"}\n`);
      return 1;
    }
    for (const k of (o.get("t") ?? "rsa,ecdsa,ed25519").split(",")) {
      const f = `/etc/ssh/ssh_host_${k}_key.pub`;
      const fs = asRoot(c);
      const key = fs.look(f) ? readPublic(fs.read(f)) : undefined;
      if (!key) continue;
      c.err(`# ${h}:${port} SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13\n`);
      c.out(`${port === 22 ? h : `[${h}]:${port}`} ${publicLine({ ...key, comment: "" })}`);
    }
  }
  return 0;
};
const sshd: CommandFn = (c: Cmd) => {
  const o = c.opts("tTf:C:Ddeqo:E:p:46iu:h:g:G", {});
  if (!o.has("t") && !o.has("T") && !o.has("G"))
    c.unsupported(
      "`sshd` direto",
      "Sobe o servidor SSH à mão.",
      "Aqui, use `sudo systemctl restart ssh`. Para conferir a configuração, `sudo sshd -t`.",
    );
  const file = o.get("f") ?? "/etc/ssh/sshd_config";
  try {
    c.fs.read(file);
  } catch (e) {
    c.err(`${file}: ${c.why(e)}\n`);
    return 1;
  }
  const errors: string[] = [];
  const conf = sshdConfig(c.fs, file, errors);
  if (errors.length > 0) {
    const bad = errors.filter((e) => e.includes("Bad configuration option"));
    c.err(
      `${errors.join("\n")}\n${bad.length > 0 ? `${file}: terminating, ${bad.length} bad configuration options\n` : ""}`,
    );
    return 255;
  }
  if (!c.root) {
    c.err("sshd: no hostkeys available -- exiting.\n");
    return 1;
  }
  const keys =
    conf.get("hostkey") ?? ["rsa", "ecdsa", "ed25519"].map((k) => `/etc/ssh/ssh_host_${k}_key`);
  if (!keys.some((k) => c.fs.look(k))) {
    c.err("sshd: no hostkeys available -- exiting.\n");
    return 1;
  }
  if (o.has("t")) return 0;
  const all: [string, string][] = [
    ["port", "22"],
    ["addressfamily", "any"],
    ["listenaddress", ""],
    ["usepam", "yes"],
    ["logingracetime", "120"],
    ["x11displayoffset", "10"],
    ["maxauthtries", "6"],
    ["maxsessions", "10"],
    ["clientaliveinterval", "0"],
    ["clientalivecountmax", "3"],
    ["permitrootlogin", "without-password"],
    ["ignorerhosts", "yes"],
    ["hostbasedauthentication", "no"],
    ["pubkeyauthentication", "yes"],
    ["kerberosauthentication", "no"],
    ["gssapiauthentication", "no"],
    ["passwordauthentication", "yes"],
    ["kbdinteractiveauthentication", "no"],
    ["printmotd", "no"],
    ["printlastlog", "yes"],
    ["x11forwarding", "no"],
    ["permittty", "yes"],
    ["strictmodes", "yes"],
    ["tcpkeepalive", "yes"],
    ["permitemptypasswords", "no"],
    ["compression", "yes"],
    ["gatewayports", "no"],
    ["allowtcpforwarding", "yes"],
    ["allowagentforwarding", "yes"],
    ["loglevel", "INFO"],
    ["syslogfacility", "AUTH"],
    ["authorizedkeysfile", ".ssh/authorized_keys .ssh/authorized_keys2"],
    ["maxstartups", "10:30:100"],
    ["banner", "none"],
    ["allowusers", ""],
    ["denyusers", ""],
    ["allowgroups", ""],
    ["denygroups", ""],
  ];
  const seen = new Set(all.map(([k]) => k));
  for (const [k, def] of [
    ...all,
    ...[...conf.keys()].filter((k) => !seen.has(k)).map((k): [string, string] => [k, ""]),
  ]) {
    const v = conf.get(k);
    if (k === "listenaddress")
      for (const a of v ?? ["[::]", "0.0.0.0"])
        c.say(
          `listenaddress ${/:\d+$/.test(a) && !a.endsWith("]") ? a : `${a}:${conf.get("port")?.[0] ?? 22}`}`,
        );
    else if (v)
      for (const x of v) c.say(`${k} ${x === "prohibit-password" ? "without-password" : x}`);
    else if (def !== "") c.say(`${k} ${def}`);
  }
  return 0;
};

// ---------- nginx ----------
const nginx: CommandFn = (c: Cmd) => {
  const o = c.opts("tTqvVs:c:p:g:e:h?", {});
  if (o.has("v") || o.has("V")) {
    c.err(
      `nginx version: nginx/1.24.0 (Ubuntu)\n${o.has("V") ? "built with OpenSSL 3.0.13 30 Jan 2024\nTLS SNI support enabled\nconfigure arguments: --prefix=/usr/share/nginx --conf-path=/etc/nginx/nginx.conf --with-http_ssl_module --with-http_v2_module\n" : ""}`,
    );
    return 0;
  }
  if (o.has("c") && o.get("c") !== "/etc/nginx/nginx.conf")
    c.unsupported(
      "`nginx -c`",
      "Usa outro arquivo de configuração.",
      "Aqui, edite `/etc/nginx/nginx.conf` ou os arquivos de `/etc/nginx/sites-available`.",
    );
  if (!c.root) {
    c.err(
      'nginx: [alert] could not open error log file: open() "/var/log/nginx/error.log" failed (13: Permission denied)\n',
    );
    c.err(
      `${strftime("%Y/%m/%d %H:%M:%S", c.now, c.k.sys.timezone)} [warn] ${c.p.pid}#${c.p.pid}: the "user" directive makes sense only if the master process runs with super-user privileges, ignored in /etc/nginx/nginx.conf:1\n`,
    );
  }
  let conf: ReturnType<typeof nginxConfig>;
  try {
    conf = nginxConfig(c.fs, (h) => "ip" in lookup(c.k, h));
  } catch (e) {
    if (!(e instanceof NginxError) && !(e instanceof FsError)) throw e;
    c.err(
      `nginx: [emerg] ${e.message}\n${o.has("t") || o.has("T") ? "nginx: configuration file /etc/nginx/nginx.conf test failed\n" : ""}`,
    );
    return 1;
  }
  // Mesmo nome na mesma porta em dois `server`: vale o primeiro.
  const seen = new Set<string>();
  for (const s of conf.servers)
    for (const l of s.listens)
      for (const n of s.names.length > 0 ? s.names : []) {
        const key = `"${n}" on ${l.address}:${l.port}`;
        if (seen.has(key) && !o.has("q"))
          c.err(`nginx: [warn] conflicting server name ${key}, ignored\n`);
        seen.add(key);
      }
  if (o.has("t") || o.has("T")) {
    if (!c.root) {
      c.err(
        'nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: [emerg] open() "/run/nginx.pid" failed (13: Permission denied)\nnginx: configuration file /etc/nginx/nginx.conf test failed\n',
      );
      return 1;
    }
    if (!o.has("q"))
      c.err(
        "nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful\n",
      );
    if (o.has("T")) {
      const show = (f: string) => {
        c.say(`# configuration file ${f}:\n${c.fs.read(f)}`);
      };
      show("/etc/nginx/nginx.conf");
      for (const d of ["conf.d", "sites-enabled"])
        if (c.fs.isDir(`/etc/nginx/${d}`))
          for (const f of c.fs.readdir(`/etc/nginx/${d}`)) show(`/etc/nginx/${d}/${f}`);
    }
    return 0;
  }
  const pid = c.fs.look("/run/nginx.pid") ? Number(c.fs.read("/run/nginx.pid")) : undefined;
  const sig = o.get("s");
  if (sig !== undefined) {
    if (!/^(reload|stop|quit|reopen)$/.test(sig)) {
      c.err(`nginx: invalid option: "-s ${sig}"\n`);
      return 1;
    }
    if (pid === undefined || !c.k.procs.has(pid)) {
      c.err('nginx: [error] open() "/run/nginx.pid" failed (2: No such file or directory)\n');
      return 1;
    }
    if (!c.root) {
      c.err(`nginx: [alert] kill(${pid}, 1) failed (1: Operation not permitted)\n`);
      return 1;
    }
    if (sig === "reload") c.k.systemd.refresh("nginx.service");
    else if (sig !== "reopen") c.k.systemd.stop("nginx.service");
    return 0;
  }
  if (!c.root) {
    c.err("nginx: [emerg] bind() to 0.0.0.0:80 failed (13: Permission denied)\n");
    return 1;
  }
  const taken = httpPorts(c.fs).find((p) =>
    c.k.sys.ports.some((x) => x.port === p.port && x.proto === "tcp"),
  );
  if (taken) {
    c.err(
      `${`nginx: [emerg] bind() to ${taken.address}:${taken.port} failed (98: Address already in use)\n`.repeat(5)}nginx: [emerg] still could not bind()\n`,
    );
    return 1;
  }
  const p = c.k.spawn(c.k.procs.get(1), { argv: ["nginx"], env: new Map() });
  p.tty = "?";
  p.pgid = p.pid;
  c.k.systemd.daemonize("nginx.service", "nginx", p);
  loadNginx(c.k);
  return 0;
};

// ---------- openssl ----------
const openssl: CommandFn = function* (c: Cmd): Co {
  const [verb, ...rest] = c.args;
  const at = (n: string) => {
    const i = rest.indexOf(n);
    return i < 0 ? undefined : rest[i + 1];
  };
  const has = (n: string) => rest.includes(n);
  const die = (s: string): never => {
    c.err(`${s}\n`);
    throw new Quit(1);
  };
  const VALUE =
    /^-(in|out|key|keyout|days|subj|newkey|inkey|CA|CAkey|checkend|addext|connect|servername|salt|CAfile|extfile|set_serial|noout_|nameopt|config|extensions|name|rand|algorithm|pkeyopt|passout|passin|sigopt|port|host|starttls)$/;
  const free = () => {
    const out: string[] = [];
    for (let i = 0; i < rest.length; i++) {
      if (VALUE.test(rest[i] as string)) i++;
      else if (!(rest[i] as string).startsWith("-")) out.push(rest[i] as string);
    }
    return out;
  };
  const read = (f: string | undefined, what: string): string => {
    if (!f) return die(`Could not open file or uri for loading ${what}`);
    try {
      return c.fs.read(f);
    } catch (e) {
      return die(
        `Could not open file or uri for loading ${what} from ${f}\n${c.p.pid.toString(16).toUpperCase().padStart(16, "0")}:error:80000002:system library:file_open:${c.why(e)}:../providers/implementations/storemgmt/file_store.c:267:calling stat(${f})\nUnable to load ${what}`,
      );
    }
  };
  const write = (f: string | undefined, s: string, mode?: number) => {
    if (!f) c.out(s);
    else {
      try {
        const isNew = !c.fs.look(f);
        c.fs.write(f, s);
        if (mode && isNew) c.fs.chmod(f, mode);
      } catch (e) {
        die(`Can't open "${f}" for writing, ${c.why(e)}`);
      }
    }
  };
  if (verb === "version") {
    c.say(
      `OpenSSL 3.0.13 30 Jan 2024 (Library: OpenSSL 3.0.13 30 Jan 2024)${has("-a") ? '\nOPENSSLDIR: "/usr/lib/ssl"' : ""}`,
    );
    return 0;
  }
  if (verb === "rand") {
    const n = Number(free()[0] ?? die("Extra arguments given."));
    const b = new Uint8Array(Array.from({ length: n }, () => Math.floor(c.k.sys.rand() * 256)));
    if (has("-hex"))
      c.say(
        Array.from(b)
          .map((x) => x.toString(16).padStart(2, "0"))
          .join(""),
      );
    else if (has("-base64")) c.say(base64(b).replace(/(.{64})(?=.)/g, "$1\n"));
    else c.out(fromBytes(b));
    return 0;
  }
  const algo =
    verb === "dgst"
      ? ((["md5", "sha1", "sha256", "sha512"] as const).find((a) => has(`-${a}`)) ?? "sha256")
      : (["md5", "sha1", "sha256", "sha512"] as const).find((a) => a === verb);
  if (algo) {
    if (has("-sign") || has("-verify") || has("-hmac"))
      c.unsupported(
        "`openssl dgst` com chave",
        "Assina e confere arquivos.",
        "Aqui, use `openssl dgst -sha256 arquivo`.",
      );
    const files = free();
    for (const f of files.length > 0 ? files : ["-"]) {
      const s = f === "-" ? yield* c.stdin() : read(f, "file");
      const h = digest(algo, s);
      c.say(
        has("-r")
          ? `${h} *${f === "-" ? "stdin" : f}`
          : `${algo.toUpperCase()}(${f === "-" ? "stdin" : f})= ${h}`,
      );
    }
    return 0;
  }
  if (verb === "passwd") {
    const salt =
      at("-salt") ??
      Array.from(
        { length: 12 },
        () =>
          "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[
            Math.floor(c.k.sys.rand() * 62)
          ],
      ).join("");
    const kind = has("-1") ? "1" : has("-apr1") ? "apr1" : has("-5") ? "5" : "6";
    let pw = has("-stdin") ? ((yield* c.line()) ?? "").replace(/\n$/, "") : free()[0];
    if (pw === undefined) {
      pw = (yield* askTty(c, "Password: ")) ?? "";
      const b = yield* askTty(c, "Verifying - Password: ");
      if (b !== pw) return die("Verify failure");
    }
    const h = passwordHash(pw, salt).replace(/^\$y\$j9T\$[^$]*\$/, "");
    c.say(`$${kind}$${salt}$${h}${kind === "6" ? h.slice(0, Math.max(0, 86 - h.length)) : ""}`);
    return 0;
  }
  const bitsFrom = (s: string | undefined) => Number(/(\d{3,5})/.exec(s ?? "")?.[1] ?? 2048);
  const noise = () => `${c.k.sys.rand()}`;
  if (verb === "genrsa" || verb === "genpkey") {
    const bits = verb === "genrsa" ? Number(free()[0] ?? 2048) : bitsFrom(at("-pkeyopt"));
    write(at("-out"), makeRsa(bits, noise()).pem, 0o600);
    return 0;
  }
  if (verb === "req") {
    const isX = has("-x509");
    if (has("-text") || (has("-in") && !isX)) {
      const r = readCert(read(at("-in"), "certificate request"), true);
      if (!r) return die("Unable to load X509 request");
      if (!has("-noout") || has("-subject") || has("-text"))
        c.say(
          has("-text")
            ? `Certificate Request:\n    Data:\n        Version: 1 (0x0)\n        Subject: ${r.subject}\n        Subject Public Key Info:\n            Public Key Algorithm: rsaEncryption\n                Public-Key: (${r.bits} bit)`
            : `subject=${r.subject}`,
        );
      return 0;
    }
    let key = at("-key") ? readRsa(read(at("-key"), "private key")) : undefined;
    if (at("-key") && !key) return die(`Could not read private key from ${at("-key")}`);
    if (!key) {
      const spec = at("-newkey") ?? "rsa:2048";
      if (!/^rsa/.test(spec))
        c.unsupported(
          `\`-newkey ${spec}\``,
          "Gera uma chave de outro tipo.",
          "Aqui, use `rsa:2048` ou `rsa:4096`.",
        );
      const made = makeRsa(bitsFrom(spec), noise());
      key = { bits: bitsFrom(spec), id: made.id };
      c.err(`${".".repeat(13)}+${"+".repeat(39)}*\n${".".repeat(8)}+${"+".repeat(39)}*\n`);
      if (!has("-nodes") && !has("-noenc")) {
        const a = yield* askTty(c, "Enter PEM pass phrase:");
        const b = yield* askTty(c, "Verifying - Enter PEM pass phrase:");
        if (a === null || a !== b || a.length < 4)
          return die("Verify failure\nError generating or writing the key");
      }
      write(at("-keyout") ?? "privkey.pem", made.pem, 0o600);
      c.err("-----\n");
    }
    let subject = at("-subj");
    if (subject === undefined) {
      c.err(
        "You are about to be asked to enter information that will be incorporated\ninto your certificate request.\nWhat you are about to enter is what is called a Distinguished Name or a DN.\nThere are quite a few fields but you can leave some blank\nFor some fields there will be a default value,\nIf you enter '.', the field will be left blank.\n-----\n",
      );
      const out: string[] = [];
      for (const [k, q1, d] of [
        ["C", "Country Name (2 letter code) [AU]:", "AU"],
        ["ST", "State or Province Name (full name) [Some-State]:", "Some-State"],
        ["L", "Locality Name (eg, city) []:", ""],
        [
          "O",
          "Organization Name (eg, company) [Internet Widgits Pty Ltd]:",
          "Internet Widgits Pty Ltd",
        ],
        ["OU", "Organizational Unit Name (eg, section) []:", ""],
        ["CN", "Common Name (e.g. server FQDN or YOUR name) []:", ""],
        ["emailAddress", "Email Address []:", ""],
      ] as const) {
        const a = (yield* askTty(c, q1, false)) ?? "";
        const v = a === "." ? "" : a || d;
        if (v) out.push(`${k} = ${v}`);
      }
      subject = out.join(", ");
    } else {
      if (!subject.startsWith("/"))
        return die(
          `req: subject name is expected to be in the format /type0=value0/type1=value1/type2=... where characters may be escaped by \\. This name is not in that format: '${subject}'`,
        );
      subject = subject
        .split("/")
        .filter(Boolean)
        .map((p) => p.replace(/=/, " = "))
        .join(", ");
    }
    const days = Number(at("-days") ?? 30);
    const cert: Cert = {
      subject,
      issuer: subject,
      from: Math.floor(c.now / 1000) * 1000,
      to: Math.floor(c.now / 1000) * 1000 + days * 86_400_000,
      names: [...(at("-addext") ?? "").matchAll(/(?:DNS|IP):([^,\s]+)/g)].map(
        (m) => m[1] as string,
      ),
      serial: digest("sha1", noise() + subject).slice(0, 40),
      bits: key.bits,
      ca: isX,
      key: key.id,
    };
    write(at("-out"), isX ? makeCert(cert) : makeRequest(cert));
    return 0;
  }
  const gmt = (t: number) => `${strftime("%b %e %H:%M:%S %Y", t)} GMT`;
  if (verb === "x509") {
    let cert: Cert | undefined;
    if (has("-req")) {
      const r = readCert(read(at("-in"), "certificate request"), true);
      if (!r) return die("Unable to load X509 request");
      const ca = at("-CA") ? readCert(read(at("-CA"), "CA certificate")) : undefined;
      const from = Math.floor(c.now / 1000) * 1000;
      cert = {
        ...r,
        issuer: ca?.subject ?? r.subject,
        from,
        to: from + Number(at("-days") ?? 30) * 86_400_000,
        ca: false,
      };
      if (at("-extfile"))
        cert.names = [
          ...read(at("-extfile"), "extensions").matchAll(
            /(?:DNS|IP)(?:\.\d+)?\s*[:=]\s*([^,\s]+)/g,
          ),
        ].map((m) => m[1] as string);
      c.err(`Certificate request self-signature ok\nsubject=${r.subject}\n`);
      write(at("-out"), makeCert(cert));
      return 0;
    }
    const src = at("-in") ? read(at("-in"), "certificate") : yield* c.stdin();
    cert = readCert(src);
    if (!cert)
      return die(
        `Could not read certificate from ${at("-in") ?? "<stdin>"}\nUnable to load certificate`,
      );
    const print = (h: string) => (h.match(/../g) ?? []).join(":").toUpperCase();
    for (const a of rest) {
      if (a === "-subject") c.say(`subject=${cert.subject}`);
      else if (a === "-issuer") c.say(`issuer=${cert.issuer}`);
      else if (a === "-dates") c.say(`notBefore=${gmt(cert.from)}\nnotAfter=${gmt(cert.to)}`);
      else if (a === "-startdate") c.say(`notBefore=${gmt(cert.from)}`);
      else if (a === "-enddate") c.say(`notAfter=${gmt(cert.to)}`);
      else if (a === "-serial") c.say(`serial=${cert.serial.toUpperCase()}`);
      else if (a === "-fingerprint")
        c.say(
          `${has("-sha256") ? "sha256" : "SHA1"} Fingerprint=${print(digest(has("-sha256") ? "sha256" : "sha1", src))}`,
        );
      else if (a === "-ext" && at("-ext") === "subjectAltName")
        c.say(
          `X509v3 Subject Alternative Name: \n    ${cert.names.map((n) => (/^[\d.]+$/.test(n) ? `IP Address:${n}` : `DNS:${n}`)).join(", ")}`,
        );
      else if (a === "-modulus") c.say(`Modulus=${cert.key.toUpperCase().repeat(8)}`);
      else if (a === "-text")
        c.say(
          `Certificate:\n    Data:\n        Version: 3 (0x2)\n        Serial Number:\n            ${print(cert.serial).toLowerCase()}\n        Signature Algorithm: sha256WithRSAEncryption\n        Issuer: ${cert.issuer}\n        Validity\n            Not Before: ${gmt(cert.from)}\n            Not After : ${gmt(cert.to)}\n        Subject: ${cert.subject}\n        Subject Public Key Info:\n            Public Key Algorithm: rsaEncryption\n                Public-Key: (${cert.bits} bit)\n                Exponent: 65537 (0x10001)\n        X509v3 extensions:\n            X509v3 Subject Key Identifier: \n                ${print(cert.key.slice(0, 40))}\n            X509v3 Basic Constraints: critical\n                CA:${cert.ca ? "TRUE" : "FALSE"}${cert.names.length > 0 ? `\n            X509v3 Subject Alternative Name: \n                ${cert.names.map((n) => (/^[\d.]+$/.test(n) ? `IP Address:${n}` : `DNS:${n}`)).join(", ")}` : ""}\n    Signature Algorithm: sha256WithRSAEncryption`,
        );
    }
    if (has("-checkend")) {
      const ok = cert.to - c.now > Number(at("-checkend")) * 1000;
      c.say(`Certificate will ${ok ? "not " : ""}expire`);
      return ok ? 0 : 1;
    }
    if (!has("-noout")) c.out(src);
    return 0;
  }
  if (verb === "rsa" || verb === "pkey") {
    const k = readRsa(read(at("-in"), "private key"));
    if (!k) return die(`Could not read private key from ${at("-in")}`);
    if (has("-check")) c.say(verb === "rsa" ? "RSA key ok" : "Key is valid");
    if (has("-modulus")) c.say(`Modulus=${k.id.toUpperCase().repeat(8)}`);
    if (has("-text")) c.say(`Private-Key: (${k.bits} bit, 2 primes)`);
    if (has("-pubout"))
      write(
        at("-out"),
        `-----BEGIN PUBLIC KEY-----\n${base64(new Uint8Array(Array.from({ length: 294 }, (_, i) => Math.floor(rng(seedOf(k.id + i))() * 256)))).replace(/(.{64})/g, "$1\n")}\n-----END PUBLIC KEY-----\n`,
      );
    else if (!has("-noout")) write(at("-out"), read(at("-in"), "private key"));
    return 0;
  }
  if (verb === "verify") {
    const ca = at("-CAfile") ? readCert(read(at("-CAfile"), "CA file")) : undefined;
    let code = 0;
    for (const f of free()) {
      const x = readCert(read(f, "certificate"));
      if (!x) return die(`Could not read certificate file from ${f}`);
      if (ca && x.issuer === ca.subject && x.to > c.now) c.say(`${f}: OK`);
      else {
        c.err(
          `${x.subject}\nerror ${x.to < c.now ? "10 at 0 depth lookup: certificate has expired" : x.subject === x.issuer ? "18 at 0 depth lookup: self-signed certificate" : "20 at 0 depth lookup: unable to get local issuer certificate"}\nerror ${f}: verification failed\n`,
        );
        code = 2;
      }
    }
    return code;
  }
  if (verb === "s_client") {
    const [h = "", p = "443"] = (at("-connect") ?? "").split(":");
    const to = lookup(c.k, h);
    if ("fail" in to) {
      if (to.fail === "outside") outside(c, h);
      return die(`BIO_lookup_ex:Name or service not known\nconnect:errno=0`);
    }
    if (dial(c.k, to.ip, Number(p)) !== "open")
      return die(`connect:Connection refused\nconnect:errno=111`);
    const tls = tlsAt(c.k, to.ip, Number(p), at("-servername") ?? h);
    c.say("CONNECTED(00000003)");
    if (!tls)
      return die(
        "error:0A00010B:SSL routines:ssl3_get_record:wrong version number:../ssl/record/ssl3_record.c:354:\n---\nno peer certificate available",
      );
    const x = tls.cert;
    if (x)
      c.say(
        `${x.subject === x.issuer ? "depth=0 ".concat(x.subject, "\nverify error:num=18:self-signed certificate\nverify return:1\n") : ""}---\nCertificate chain\n 0 s:${x.subject}\n   i:${x.issuer}\n   a:PKEY: rsaEncryption, ${x.bits} (bit); sigalg: RSA-SHA256\n   v:NotBefore: ${gmt(x.from)}; NotAfter: ${gmt(x.to)}\n---\nServer certificate\n${makeCert(x)}subject=${x.subject}\nissuer=${x.issuer}\n---\nNew, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384\nServer public key is ${x.bits} bit\nVerify return code: ${x.subject === x.issuer ? "18 (self-signed certificate)" : "0 (ok)"}\n---`,
      );
    yield* c.stdin();
    return 0;
  }
  if (
    !verb ||
    /^(enc|cms|smime|ca|ocsp|speed|ciphers|dhparam|ecparam|ec|pkcs12|pkeyutl|s_server|asn1parse|crl|help|list|prime|rehash|ts)$/.test(
      verb,
    )
  )
    c.unsupported(
      `\`openssl${verb ? ` ${verb}` : ""}\``,
      "É outro uso do OpenSSL.",
      "Aqui há `req`, `x509`, `genrsa`, `verify`, `s_client`, `dgst`, `rand` e `passwd`.",
    );
  c.err(`Invalid command '${verb}'; type "help" for a list.\n`);
  return 1;
};

const python: CommandFn = function* (c: Cmd): Co {
  if (c.args[0] === "--version" || c.args[0] === "-V") {
    c.say("Python 3.12.3");
    return 0;
  }
  if (c.args[0] === "-m" && c.args[1] === "http.server") {
    const rest = c.args.slice(2);
    let bind = "0.0.0.0";
    let port = 8000;
    const wrong = (s: string): never => {
      c.err(
        `usage: server.py [-h] [--cgi] [-b ADDRESS] [-d DIRECTORY] [-p VERSION] [port]\nserver.py: error: ${s}\n`,
      );
      throw new Quit(2);
    };
    while (rest.length > 0) {
      const a = rest.shift() as string;
      const [, flag, glued] = /^(--\w+|-[bdp])(?:=?(.+))?$/.exec(a) ?? [];
      const value = (names: string) =>
        glued ?? rest.shift() ?? wrong(`argument ${names}: expected one argument`);
      if (flag === "-b" || flag === "--bind") {
        const name = value("-b/--bind");
        const to = lookup(c.k, name);
        if ("fail" in to) {
          c.err("socket.gaierror: [Errno -2] Name or service not known\n");
          return 1;
        }
        bind = to.ip;
      } else if (flag === "-d" || flag === "--directory")
        c.p.cwd = c.fs.real(value("-d/--directory"));
      else if (flag === "-p" || flag === "--protocol") value("-p/--protocol");
      else if (/^\d+$/.test(a)) port = Number(a);
      else if (a.startsWith("-")) wrong(`unrecognized arguments: ${a}`);
      else wrong(`argument port: invalid int value: '${a}'`);
    }
    if (bind !== "::" && !isLocal(c.k, bind)) {
      c.err("OSError: [Errno 99] Cannot assign requested address\n");
      return 1;
    }
    if (port < 1024 && !c.root) {
      c.err("PermissionError: [Errno 13] Permission denied\n");
      return 1;
    }
    const mine = { proto: "tcp", port, address: bind, process: "python3", pid: c.p.pid } as const;
    if (!c.k.sys.bind(mine, c.p.service)) {
      c.err("OSError: [Errno 98] Address already in use\n");
      return 1;
    }
    const url = bind.includes(":") ? `[${bind}]` : bind;
    c.say(`Serving HTTP on ${bind} port ${port} (http://${url}:${port}/) ...`);
    for (;;) yield { t: "sleep", until: c.now + 3600_000 };
  }
  const file = c.args.find((a) => !a.startsWith("-"));
  if (file !== undefined && c.args[0] !== "-c" && c.args[0] !== "-m") {
    const why = !c.fs.look(file) ? 2 : c.fs.can(file, 4) ? 0 : 13;
    if (why) {
      c.err(
        `python3: can't open file '${file.startsWith("/") ? file : join(c.p.cwd, file)}': [Errno ${why}] ${why === 2 ? "No such file or directory" : "Permission denied"}\n`,
      );
      return 2;
    }
    // Serviço escrito em Python: o programa não é executado, mas fica de pé e abre as portas dele.
    if (c.p.service) {
      for (const x of c.k.sys.plans.get(c.p.service) ?? [])
        if (!c.k.sys.bind({ ...x, process: "python3", pid: c.p.pid }, c.p.service)) {
          c.err("OSError: [Errno 98] Address already in use\n");
          return 1;
        }
      for (;;) yield { t: "sleep", until: c.now + 3600_000 };
    }
  }
  return c.unsupported(
    "Rodar programas em Python",
    "O `python3` interpreta a linguagem Python.",
    "Aqui só `python3 -m http.server PORTA` funciona, para subir um servidor web de teste.",
  );
};
const certs: CommandFn = (c: Cmd) => {
  if (!c.root) c.fail("must be run as root", 1);
  const dir = "/usr/local/share/ca-certificates";
  let n = 0;
  if (c.fs.isDir(dir))
    for (const f of c.fs.readdir(dir).filter((x) => x.endsWith(".crt"))) {
      const to = `/etc/ssl/certs/${f.replace(/\.crt$/, ".pem")}`;
      if (c.fs.look(to, false)) continue;
      c.fs.symlink(`${dir}/${f}`, to);
      n++;
    }
  c.say(
    `Updating certificates in /etc/ssl/certs...\n${n} added, 0 removed; done.\nRunning hooks in /etc/ca-certificates/update.d...\ndone.`,
  );
  return 0;
};
export const REMOTE_TOOLS: Record<string, CommandFn> = {
  curl,
  wget,
  ssh,
  scp,
  rsync,
  "ssh-keygen": keygen,
  "ssh-copy-id": copyId,
  "ssh-keyscan": keyscan,
  sshd,
  nginx,
  openssl,
  python3: python,
  "update-ca-certificates": certs,
};
