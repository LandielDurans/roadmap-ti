// nginx: arquivos do pacote, leitura da configuração com os erros do `nginx -t` e a resposta HTTP.
import { type Files, FsError } from "./fs";
import type { Kernel } from "./kernel";
import { strftime } from "./time";

export const NGINX_FILES: Record<string, string> = {
  "/etc/nginx/nginx.conf": `user www-data;
worker_processes auto;
pid /run/nginx.pid;
error_log /var/log/nginx/error.log;
include /etc/nginx/modules-enabled/*.conf;

events {
	worker_connections 768;
	# multi_accept on;
}

http {

	##
	# Basic Settings
	##

	sendfile on;
	tcp_nopush on;
	types_hash_max_size 2048;
	# server_tokens off;

	include /etc/nginx/mime.types;
	default_type application/octet-stream;

	##
	# SSL Settings
	##

	ssl_protocols TLSv1 TLSv1.1 TLSv1.2 TLSv1.3; # Dropping SSLv3, ref: POODLE
	ssl_prefer_server_ciphers on;

	##
	# Logging Settings
	##

	access_log /var/log/nginx/access.log;

	##
	# Gzip Settings
	##

	gzip on;

	##
	# Virtual Host Configs
	##

	include /etc/nginx/conf.d/*.conf;
	include /etc/nginx/sites-enabled/*;
}
`,
  "/etc/nginx/mime.types": `
types {
    text/html                                        html htm shtml;
    text/css                                         css;
    text/xml                                         xml;
    image/gif                                        gif;
    image/jpeg                                       jpeg jpg;
    application/javascript                           js;
    text/plain                                       txt;
    image/png                                        png;
    image/svg+xml                                    svg svgz;
    application/json                                 json;
    application/pdf                                  pdf;
    application/zip                                  zip;
}
`,
  "/etc/nginx/proxy_params":
    "proxy_set_header Host $http_host;\nproxy_set_header X-Real-IP $remote_addr;\nproxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\nproxy_set_header X-Forwarded-Proto $scheme;\n",
  "/etc/nginx/sites-available/default": `##
# You should look at the following URL's in order to grasp a solid understanding
# of Nginx configuration files in order to fully unleash the power of Nginx.
##

# Default server configuration
#
server {
	listen 80 default_server;
	listen [::]:80 default_server;

	# SSL configuration
	#
	# listen 443 ssl default_server;
	# listen [::]:443 ssl default_server;

	root /var/www/html;

	# Add index.php to the list if you are using PHP
	index index.html index.htm index.nginx-debian.html;

	server_name _;

	location / {
		# First attempt to serve request as file, then
		# as directory, then fall back to displaying a 404.
		try_files $uri $uri/ =404;
	}
}
`,
  "/var/www/html/index.nginx-debian.html": `<!DOCTYPE html>
<html>
<head>
<title>Welcome to nginx!</title>
</head>
<body>
<h1>Welcome to nginx!</h1>
<p>If you see this page, the nginx web server is successfully installed and
working. Further configuration is required.</p>

<p><em>Thank you for using nginx.</em></p>
</body>
</html>
`,
};

export interface Dir {
  name: string;
  args: string[];
  file: string;
  line: number;
  block?: Dir[];
}
export class NginxError extends Error {}
const at = (d: { file: string; line: number }) => ` in ${d.file}:${d.line}`;

/** diretiva → [mínimo, máximo de argumentos, onde pode aparecer] (m principal, e events, h http, s server, l location, u upstream, i if) */
const KNOWN: Record<string, [number, number, string]> = {};
for (const [names, min, max, where] of [
  ["user", 1, 2, "m"],
  ["worker_processes pid daemon master_process worker_rlimit_nofile pcre_jit", 1, 1, "m"],
  ["load_module env", 1, 2, "m"],
  ["error_log", 1, 2, "mhsl"],
  ["worker_connections multi_accept use accept_mutex", 1, 1, "e"],
  [
    "sendfile tcp_nopush tcp_nodelay keepalive_requests types_hash_max_size types_hash_bucket_size server_tokens default_type client_max_body_size client_body_timeout client_header_timeout send_timeout charset etag if_modified_since reset_timedout_connection log_not_found server_name_in_redirect port_in_redirect absolute_redirect root autoindex autoindex_exact_size autoindex_localtime open_log_file_cache",
    1,
    1,
    "hsli",
  ],
  ["keepalive_timeout client_body_buffer_size", 1, 2, "hsl"],
  [
    "server_names_hash_bucket_size server_names_hash_max_size client_header_buffer_size",
    1,
    1,
    "hs",
  ],
  ["large_client_header_buffers", 2, 2, "hs"],
  ["resolver", 1, 9, "hsl"],
  ["resolver_timeout", 1, 1, "hsl"],
  [
    "ssl_protocols ssl_ciphers ssl_certificate ssl_certificate_key ssl_prefer_server_ciphers ssl_session_timeout ssl_session_tickets ssl_dhparam ssl_stapling ssl_stapling_verify ssl_trusted_certificate ssl_ecdh_curve http2 ssl_password_file",
    1,
    9,
    "hs",
  ],
  ["ssl_session_cache", 1, 2, "hs"],
  ["access_log", 1, 6, "hsli"],
  ["log_format", 2, 20, "h"],
  [
    "gzip gzip_vary gzip_proxied gzip_comp_level gzip_http_version gzip_types gzip_min_length gzip_disable gzip_static",
    1,
    40,
    "hsli",
  ],
  ["gzip_buffers", 2, 2, "hsl"],
  ["index", 1, 20, "hsl"],
  ["listen", 1, 10, "s"],
  ["server_name", 1, 50, "s"],
  ["try_files", 2, 20, "sl"],
  ["return", 1, 2, "sli"],
  ["rewrite", 2, 3, "sli"],
  ["error_page", 2, 20, "hsli"],
  ["alias", 1, 1, "l"],
  ["internal", 0, 0, "l"],
  ["expires", 1, 2, "hsli"],
  ["add_header", 2, 3, "hsli"],
  ["set", 2, 2, "sli"],
  ["allow deny", 1, 1, "hsl"],
  ["auth_basic auth_basic_user_file satisfy auth_request", 1, 1, "hsl"],
  ["limit_req_zone", 3, 4, "h"],
  ["limit_req", 1, 3, "hsl"],
  ["limit_conn_zone", 2, 2, "h"],
  ["limit_conn", 2, 2, "hsl"],
  ["limit_req_status limit_conn_status limit_rate", 1, 1, "hsli"],
  ["limit_except", 1, 9, "l"],
  ["proxy_pass", 1, 1, "li"],
  ["proxy_set_header proxy_hide_header proxy_buffers", 1, 2, "hsl"],
  [
    "proxy_http_version proxy_read_timeout proxy_connect_timeout proxy_send_timeout proxy_buffering proxy_buffer_size proxy_redirect proxy_cache proxy_cache_bypass proxy_intercept_errors proxy_request_buffering proxy_ssl_verify proxy_cookie_path proxy_busy_buffers_size",
    1,
    3,
    "hsl",
  ],
  ["proxy_cache_path", 2, 9, "h"],
  ["proxy_cache_valid proxy_cache_use_stale", 1, 5, "hsl"],
  [
    "fastcgi_pass fastcgi_index fastcgi_read_timeout fastcgi_split_path_info uwsgi_pass",
    1,
    1,
    "hsl",
  ],
  ["fastcgi_param", 2, 3, "hsl"],
  ["server", 1, 9, "u"],
  ["least_conn ip_hash", 0, 0, "u"],
  ["keepalive", 1, 1, "u"],
  ["real_ip_header set_real_ip_from stub_status", 0, 1, "hsl"],
  ["break", 0, 0, "sli"],
  ["include", 1, 1, "mehslui"],
  ["more_set_headers", 1, 9, "hsl"],
] as [string, number, number, string][])
  for (const n of names.split(" ")) KNOWN[n] = [min, max, where];
const BLOCKS: Record<string, [string, string, number, number]> = {
  events: ["m", "e", 0, 0],
  http: ["m", "h", 0, 0],
  server: ["h", "s", 0, 0],
  location: ["sl", "l", 1, 2],
  upstream: ["h", "u", 1, 1],
  if: ["sl", "i", 1, 9],
  types: ["hsl", "t", 0, 0],
  map: ["h", "t", 2, 2],
  geo: ["h", "t", 1, 2],
  split_clients: ["h", "t", 2, 2],
  limit_except: ["l", "l", 1, 9],
  stream: ["m", "h", 0, 0],
  mail: ["m", "h", 0, 0],
};

function parse(files: Files, path: string, ctx: string, depth = 0): Dir[] {
  let text: string;
  try {
    text = files.read(path);
  } catch (e) {
    if (!(e instanceof FsError)) throw e;
    throw new NginxError(
      `open() "${path}" failed (${e.errno === "EACCES" ? 13 : 2}: ${e.message})`,
    );
  }
  let pos = 0;
  let line = 1;
  const token = (): { v: string; line: number; quoted: boolean } | undefined => {
    for (;;) {
      const ch = text[pos];
      if (ch === undefined) return undefined;
      if (ch === "\n") line++;
      if (/\s/.test(ch)) pos++;
      else if (ch === "#") while (pos < text.length && text[pos] !== "\n") pos++;
      else break;
    }
    const from = line;
    const ch = text[pos] as string;
    if (";{}".includes(ch)) {
      pos++;
      return { v: ch, line: from, quoted: false };
    }
    let v = "";
    if (ch === '"' || ch === "'") {
      pos++;
      while (pos < text.length && text[pos] !== ch) {
        if (text[pos] === "\\" && pos + 1 < text.length) pos++;
        if (text[pos] === "\n") line++;
        v += text[pos++];
      }
      if (pos >= text.length)
        throw new NginxError(
          `unexpected end of file, expecting ";" or "}"${at({ file: path, line })}`,
        );
      pos++;
      return { v, line: from, quoted: true };
    }
    while (pos < text.length && !/[\s;{]/.test(text[pos] as string)) {
      if (text[pos] === "$" && text[pos + 1] === "{") {
        while (text[pos] !== "}" && pos < text.length) v += text[pos++];
      }
      if (text[pos] === "\\" && pos + 1 < text.length) v += text[pos++];
      v += text[pos++];
    }
    return { v, line: from, quoted: false };
  };
  const block = (where: string, top: boolean): Dir[] => {
    const out: Dir[] = [];
    for (;;) {
      const t = token();
      if (!t) {
        if (!top)
          throw new NginxError(`unexpected end of file, expecting "}"${at({ file: path, line })}`);
        return out;
      }
      if (t.v === "}" && !t.quoted) {
        if (top) throw new NginxError(`unexpected "}"${at({ file: path, line: t.line })}`);
        return out;
      }
      if ((t.v === ";" || t.v === "{") && !t.quoted)
        throw new NginxError(`unexpected "${t.v}"${at({ file: path, line: t.line })}`);
      const d: Dir = { name: t.v, args: [], file: path, line: t.line };
      let end: string;
      for (;;) {
        const a = token();
        if (!a)
          throw new NginxError(
            `unexpected end of file, expecting ";" or "}"${at({ file: path, line })}`,
          );
        if (!a.quoted && ";{}".includes(a.v) && a.v.length === 1) {
          end = a.v;
          d.line = a.line;
          break;
        }
        d.args.push(a.v);
      }
      if (where === "t") {
        if (end === "}") throw new NginxError(`unexpected "}"${at(d)}`);
        out.push(d);
        continue;
      }
      if (end === "}")
        throw new NginxError(
          BLOCKS[d.name] || KNOWN[d.name]
            ? `directive "${d.name}" is not terminated by ";"${at(d)}`
            : `unknown directive "${d.name}"${at(d)}`,
        );
      const blk = BLOCKS[d.name];
      const known = KNOWN[d.name];
      if (!blk && !known) throw new NginxError(`unknown directive "${d.name}"${at(d)}`);
      if (end === "{") {
        if (!blk)
          throw new NginxError(
            `directive "${d.name}" has no opening "{"${at(d)}`.replace(
              /directive "(.*)" has no opening "\{"/,
              'unexpected "{"',
            ),
          );
        if (!blk[0].includes(where))
          throw new NginxError(`"${d.name}" directive is not allowed here${at(d)}`);
        if (d.args.length < blk[2] || d.args.length > blk[3])
          throw new NginxError(`invalid number of arguments in "${d.name}" directive${at(d)}`);
        d.block = block(blk[1], false);
        out.push(d);
        continue;
      }
      if (blk && !known?.[2].includes(where))
        throw new NginxError(`directive "${d.name}" has no opening "{"${at(d)}`);
      if (!known) throw new NginxError(`directive "${d.name}" has no opening "{"${at(d)}`);
      if (!known[2].includes(where))
        throw new NginxError(`"${d.name}" directive is not allowed here${at(d)}`);
      if (d.args.length < known[0] || d.args.length > known[1])
        throw new NginxError(`invalid number of arguments in "${d.name}" directive${at(d)}`);
      if (d.name === "include") {
        const target = (d.args[0] as string).startsWith("/")
          ? (d.args[0] as string)
          : `/etc/nginx/${d.args[0]}`;
        if (depth > 10) throw new NginxError(`too many includes${at(d)}`);
        const dir = target.slice(0, target.lastIndexOf("/"));
        const pat = target.slice(dir.length + 1);
        if (/[*?[]/.test(pat)) {
          const re = new RegExp(
            `^${pat
              .replace(/[.+^${}()|\\]/g, "\\$&")
              .replace(/\*/g, ".*")
              .replace(/\?/g, ".")}$`,
          );
          for (const f of files.isDir(dir) ? files.readdir(dir) : [])
            if (re.test(f) && !f.startsWith(".")) {
              if (!files.exists(`${dir}/${f}`))
                throw new NginxError(
                  `open() "${dir}/${f}" failed (2: No such file or directory)${at(d)}`,
                );
              if (!files.isDir(`${dir}/${f}`))
                out.push(...parse(files, `${dir}/${f}`, where, depth + 1));
            }
        } else {
          if (!files.exists(target))
            throw new NginxError(
              `open() "${target}" failed (2: No such file or directory)${at(d)}`,
            );
          out.push(...parse(files, target, where, depth + 1));
        }
        continue;
      }
      if (
        /^(sendfile|tcp_nopush|tcp_nodelay|gzip|autoindex|etag|ssl_prefer_server_ciphers|http2)$/.test(
          d.name,
        ) &&
        !/^(on|off|always)$/.test(d.args[0] ?? "")
      )
        throw new NginxError(
          `invalid value "${d.args[0]}" in "${d.name}" directive, it must be "on" or "off"${at(d)}`,
        );
      out.push(d);
    }
  };
  return block(ctx, true);
}

export interface Listen {
  address: string;
  port: number;
  ssl: boolean;
  def: boolean;
}
export interface Server {
  listens: Listen[];
  names: string[];
  dirs: Dir[];
  outer: Dir[];
}
export interface Nginx {
  user: string;
  servers: Server[];
  upstreams: Map<string, string[]>;
  http: Dir[];
}
const last = (list: Dir[] | undefined, name: string) => list?.filter((d) => d.name === name).pop();

/** Lê e confere a configuração inteira. Lança `NginxError` com a mensagem do nginx real. */
export function nginxConfig(files: Files, resolve?: (host: string) => boolean): Nginx {
  const top = parse(files, "/etc/nginx/nginx.conf", "m");
  if (!last(top, "events")) throw new NginxError('no "events" section in configuration');
  const http = top.filter((d) => d.name === "http").flatMap((d) => d.block ?? []);
  const user = last(top, "user")?.args[0] ?? "nobody";
  const users = files.look("/etc/passwd")?.data ?? "";
  const ud = last(top, "user");
  if (ud && !users.split("\n").some((l) => l.startsWith(`${user}:`)))
    throw new NginxError(`getpwnam("${user}") failed${at(ud)}`);
  const upstreams = new Map<string, string[]>();
  for (const u of http.filter((d) => d.name === "upstream")) {
    const list = (u.block ?? []).filter((d) => d.name === "server").map((d) => d.args[0] as string);
    if (list.length === 0) throw new NginxError(`no servers are inside upstream${at(u)}`);
    upstreams.set(u.args[0] as string, list);
  }
  const servers: Server[] = [];
  const defaults = new Set<string>();
  for (const s of http.filter((d) => d.name === "server")) {
    const dirs = s.block ?? [];
    const listens = dirs
      .filter((d) => d.name === "listen")
      .map((d): Listen => {
        const spec = d.args[0] as string;
        const m =
          /^(?:(\[[^\]]*\]|[^:\s]+):)?(\d+)$/.exec(spec) ??
          (/^(\[.*\]|[\d.]+|\*|localhost)$/.test(spec) ? [spec, spec, "80"] : null);
        if (!m || Number(m[2]) < 1 || Number(m[2]) > 65535)
          throw new NginxError(
            /^[^:]+:/.test(spec) || Number(spec)
              ? `invalid port in "${spec}" of the "listen" directive${at(d)}`
              : `host not found in "${spec}" of the "listen" directive${at(d)}`,
          );
        const bad = d.args
          .slice(1)
          .find(
            (a) =>
              !/^(default_server|default|ssl|http2|quic|reuseport|proxy_protocol|deferred|bind|ipv6only=(on|off)|backlog=\d+|fastopen=\d+|so_keepalive=.*)$/.test(
                a,
              ),
          );
        if (bad) throw new NginxError(`invalid parameter "${bad}"${at(d)}`);
        const address =
          !m[1] || m[1] === "*" ? "0.0.0.0" : m[1] === "localhost" ? "127.0.0.1" : m[1];
        const l = {
          address,
          port: Number(m[2]),
          ssl: d.args.includes("ssl"),
          def: d.args.includes("default_server") || d.args.includes("default"),
        };
        if (l.def) {
          const key = `${address}:${l.port}`;
          if (defaults.has(key))
            throw new NginxError(`a duplicate default server for ${key}${at(d)}`);
          defaults.add(key);
        }
        return l;
      });
    if (listens.length === 0)
      listens.push({ address: "0.0.0.0", port: 80, ssl: false, def: false });
    if (listens.some((l) => l.ssl)) {
      const cert = last(dirs, "ssl_certificate") ?? last(http, "ssl_certificate");
      const key = last(dirs, "ssl_certificate_key") ?? last(http, "ssl_certificate_key");
      if (!cert)
        throw new NginxError(
          `no "ssl_certificate" is defined for the "listen ... ssl" directive${at(dirs.find((d) => d.name === "listen" && d.args.includes("ssl")) ?? s)}`,
        );
      if (!key)
        throw new NginxError(
          `no "ssl_certificate_key" is defined for certificate "${cert.args[0]}"`,
        );
      for (const [d, what, kind] of [
        [cert, "cannot load certificate", "CERTIFICATE"],
        [key, "cannot load certificate key", "PRIVATE KEY"],
      ] as const) {
        const path = d.args[0] as string;
        const full = path.startsWith("/") ? path : `/etc/nginx/${path}`;
        if (!files.exists(full))
          throw new NginxError(
            `${what} "${full}": BIO_new_file() failed (SSL: error:80000002:system library::No such file or directory:calling fopen(${full}, r) error:10000080:BIO routines::no such file)`,
          );
        if (!files.read(full).includes(kind))
          throw new NginxError(
            `${what} "${full}": PEM_read_bio_X509_AUX() failed (SSL: error:0480006C:PEM routines::no start line:Expecting: ${kind})`,
          );
      }
    }
    const walk = (list: Dir[]) => {
      const seen = new Set<string>();
      for (const d of list) {
        if (d.name === "location") {
          const key = d.args.join(" ");
          if (seen.has(key))
            throw new NginxError(`duplicate location "${d.args[d.args.length - 1]}"${at(d)}`);
          seen.add(key);
          if (d.args.length === 2 && !/^(=|~|~\*|\^~)$/.test(d.args[0] as string))
            throw new NginxError(`invalid location modifier "${d.args[0]}"${at(d)}`);
        }
        if (d.name === "proxy_pass") {
          const url = d.args[0] as string;
          const m = /^https?:\/\/(\[[^\]]+\]|[^:/]+)(?::(\d+))?/.exec(url);
          if (!m) throw new NginxError(`invalid URL prefix${at(d)}`);
          const host = m[1] as string;
          if (
            !upstreams.has(host) &&
            !/^[\d.]+$/.test(host) &&
            !host.includes("$") &&
            resolve &&
            !resolve(host)
          )
            throw new NginxError(`host not found in upstream "${host}"${at(d)}`);
        }
        if (
          d.name === "return" &&
          !/^\d{3}$/.test(d.args[0] ?? "") &&
          !/^https?:|^\$scheme/.test(d.args[0] ?? "")
        )
          throw new NginxError(`invalid return code "${d.args[0]}"${at(d)}`);
        if (
          d.name === "root" &&
          last(list, "root") !== d &&
          list.filter((x) => x.name === "root").length > 1
        )
          throw new NginxError(
            `"root" directive is duplicate${at(list.filter((x) => x.name === "root")[1] as Dir)}`,
          );
        if (d.block) walk(d.block);
      }
    };
    walk(dirs);
    servers.push({
      listens,
      names: dirs.filter((d) => d.name === "server_name").flatMap((d) => d.args),
      dirs,
      outer: http,
    });
  }
  return { user, servers, upstreams, http };
}

export interface Req {
  method: string;
  host: string;
  port: number;
  path: string;
  ssl: boolean;
  headers: Map<string, string>;
  from: string;
  body?: string;
}
export interface Res {
  status: number;
  headers: [string, string][];
  body: string;
}
export const REASON: Record<number, string> = {
  200: "OK",
  201: "Created",
  204: "No Content",
  206: "Partial Content",
  301: "Moved Permanently",
  302: "Moved Temporarily",
  303: "See Other",
  304: "Not Modified",
  307: "Temporary Redirect",
  308: "Permanent Redirect",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  405: "Not Allowed",
  410: "Gone",
  418: "I'm a teapot",
  429: "Too Many Requests",
  444: "",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Temporarily Unavailable",
  504: "Gateway Time-out",
};
const MIME: Record<string, string> = {
  html: "text/html",
  htm: "text/html",
  css: "text/css",
  js: "application/javascript",
  txt: "text/plain",
  json: "application/json",
  png: "image/png",
  jpg: "image/jpeg",
  svg: "image/svg+xml",
  xml: "text/xml",
  pdf: "application/pdf",
};

export function serve(
  k: Kernel,
  cfg: Nginx,
  r: Req,
  files: Files,
  forward: (url: string, r: Req) => Res | undefined,
): Res {
  const on = cfg.servers.filter((s) =>
    s.listens.some((l) => l.port === r.port && !l.address.startsWith("[")),
  );
  const name = r.host.toLowerCase();
  const matches = (n: string) =>
    n.toLowerCase() === name ||
    (n.startsWith("*.") && name.endsWith(n.slice(1).toLowerCase())) ||
    (n.startsWith(".") && (name.endsWith(n.toLowerCase()) || name === n.slice(1))) ||
    (n.endsWith(".*") && name.startsWith(n.slice(0, -1))) ||
    (n.startsWith("~") && new RegExp(n.slice(1)).test(name));
  const s =
    on.find((x) => x.names.some((n) => n.toLowerCase() === name)) ??
    on.find((x) => x.names.some(matches)) ??
    on.find((x) => x.listens.some((l) => l.port === r.port && l.def)) ??
    on[0];
  const server =
    last(cfg.http, "server_tokens")?.args[0] === "off" ||
    (s && last(s.dirs, "server_tokens")?.args[0] === "off")
      ? "nginx"
      : "nginx/1.24.0 (Ubuntu)";
  const page = (status: number, extra: [string, string][] = []): Res => ({
    status,
    headers: [
      ["Server", server],
      ["Date", httpDate(k)],
      ["Content-Type", "text/html"],
      ["Content-Length", "@"],
      ["Connection", "keep-alive"],
      ...extra,
    ],
    body: `<html>\r\n<head><title>${status} ${REASON[status] ?? ""}</title></head>\r\n<body>\r\n<center><h1>${status} ${REASON[status] ?? ""}</h1></center>\r\n<hr><center>${server}</center>\r\n</body>\r\n</html>\r\n`,
  });
  if (!s) return page(404);
  const err = (msg: string, level = "error") =>
    log(
      k,
      files,
      last(s.dirs, "error_log")?.args[0] ?? "/var/log/nginx/error.log",
      `${strftime("%Y/%m/%d %H:%M:%S", k.now)} [${level}] ${pid(k)}#${pid(k)}: *${Math.max(1, k.nextPid % 100)} ${msg}, client: ${r.from}, server: ${s.names[0] ?? "_"}, request: "${r.method} ${r.path} HTTP/1.1", host: "${r.host}"\n`,
    );
  const vars = (t: string, uri: string) =>
    t.replace(
      /\$\{?(\w+)\}?/g,
      (_, v: string) =>
        ({
          uri,
          request_uri: r.path,
          host: r.host,
          http_host: r.host + (r.port === 80 || r.port === 443 ? "" : `:${r.port}`),
          scheme: r.ssl ? "https" : "http",
          args: r.path.split("?")[1] ?? "",
          is_args: r.path.includes("?") ? "?" : "",
          server_name: s.names[0] ?? "",
          remote_addr: r.from,
          request_method: r.method,
          server_port: String(r.port),
          document_root: "",
        })[v] ??
        r.headers.get(v.replace(/^http_/, "").replace(/_/g, "-")) ??
        "",
    );
  const pick = (list: Dir[], uri: string): Dir | undefined => {
    const locs = list.filter((d) => d.name === "location");
    const arg = (d: Dir) => d.args[d.args.length - 1] as string;
    const exact = locs.find((d) => d.args[0] === "=" && arg(d) === uri);
    if (exact) return exact;
    const best = locs
      .filter((d) => (d.args.length === 1 || d.args[0] === "^~") && uri.startsWith(arg(d)))
      .sort((a, b) => arg(b).length - arg(a).length)[0];
    if (best?.args[0] === "^~") return best;
    for (const d of locs)
      if (/^~\*?$/.test(d.args[0] ?? ""))
        if (new RegExp(arg(d), d.args[0] === "~*" ? "i" : "").test(uri)) return d;
    return best;
  };
  const run = (uri: string, hops: number, code?: number): Res => {
    if (hops > 10) {
      err(`rewrite or internal redirection cycle while internally redirecting to "${uri}"`);
      return page(500);
    }
    let loc = pick(s.dirs, uri);
    const chain: Dir[][] = [cfg.http, s.dirs];
    while (loc) {
      chain.push(loc.block ?? []);
      const inner = pick(loc.block ?? [], uri);
      if (!inner) break;
      loc = inner;
    }
    const get = (n: string): Dir | undefined => {
      for (let i = chain.length - 1; i >= 0; i--) {
        const d = last(chain[i], n);
        if (d) return d;
      }
      return undefined;
    };
    const extra = (): [string, string][] => {
      for (let i = chain.length - 1; i >= 0; i--) {
        const l = chain[i]?.filter((d) => d.name === "add_header") ?? [];
        if (l.length > 0)
          return l.map((d) => [d.args[0] as string, vars(d.args[1] as string, uri)]);
      }
      return [];
    };
    const fail = (status: number, h: [string, string][] = []): Res => {
      for (let i = chain.length - 1; i >= 0; i--)
        for (const d of chain[i]?.filter((x) => x.name === "error_page") ?? [])
          if (d.args.slice(0, -1).includes(String(status)) && code === undefined) {
            const to = d.args[d.args.length - 1] as string;
            if (to.startsWith("/")) return { ...run(to, hops + 1, status), status };
          }
      return page(status, h);
    };
    for (const list of [s.dirs, chain[chain.length - 1] ?? []]) {
      const ret = list === s.dirs || chain.length > 2 ? last(list, "return") : undefined;
      if (ret && code === undefined) {
        const [a, b] = ret.args;
        const status = /^\d{3}$/.test(a as string) ? Number(a) : 302;
        const text = vars((/^\d{3}$/.test(a as string) ? b : a) ?? "", uri);
        if (status >= 300 && status < 400)
          return page(status, [
            ["Location", text.startsWith("/") ? `http://${r.host}${text}` : text],
          ]);
        if (text === "" && !b) return fail(status);
        return {
          status,
          headers: [
            ["Server", server],
            ["Date", httpDate(k)],
            ["Content-Type", last(list, "default_type")?.args[0] ?? "application/octet-stream"],
            ["Content-Length", "@"],
            ["Connection", "keep-alive"],
            ...extra(),
          ],
          body: text,
        };
      }
    }
    const rules = [...chain]
      .reverse()
      .find((l) => l.some((d) => d.name === "allow" || d.name === "deny"));
    for (const d of rules?.filter((x) => x.name === "allow" || x.name === "deny") ?? []) {
      const who = d.args[0] as string;
      const hit = who === "all" || who === r.from || (who.includes("/") && inNet(r.from, who));
      if (!hit) continue;
      if (d.name === "deny") {
        err("access forbidden by rule");
        return fail(403);
      }
      break;
    }
    const realm = get("auth_basic");
    if (realm && realm.args[0] !== "off") {
      const file = get("auth_basic_user_file")?.args[0] ?? "";
      const given = /^Basic (.+)$/i.exec(r.headers.get("authorization") ?? "")?.[1];
      const [user = "", pw = ""] = given ? atob(given).split(/:(.*)/s) : [];
      const line = (files.look(file.startsWith("/") ? file : `/etc/nginx/${file}`)?.data ?? "")
        .split("\n")
        .find((l) => l.startsWith(`${user}:`));
      if (!given || !line || (!line.endsWith(`{PLAIN}${pw}`) && !line.startsWith(`${user}:$`)))
        return fail(401, [["WWW-Authenticate", `Basic realm="${realm.args[0]}"`]]);
    }
    const pass = last(chain[chain.length - 1], "proxy_pass");
    if (pass) {
      const m = /^(https?):\/\/(\[[^\]]+\]|[^:/]+)(?::(\d+))?(\/.*)?$/.exec(
        vars(pass.args[0] as string, uri),
      );
      const list = cfg.upstreams.get(m?.[2] ?? "") ?? [
        `${m?.[2]}:${m?.[3] ?? (m?.[1] === "https" ? 443 : 80)}`,
      ];
      const prefix =
        loc && !/^~/.test(loc.args[0] ?? "") ? (loc.args[loc.args.length - 1] as string) : "";
      const path = m?.[4] !== undefined ? m[4] + r.path.slice(prefix.length) : r.path;
      for (const up of list) {
        const target = up.includes(":") ? up : `${up}:80`;
        const res = forward(`${m?.[1]}://${target}${path}`, r);
        if (res)
          return {
            ...res,
            headers: [
              ["Server", server],
              ...res.headers.filter(([h]) => !/^server$/i.test(h)),
              ...extra(),
            ],
          };
        err(
          `connect() failed (111: Connection refused) while connecting to upstream, upstream: "${m?.[1]}://${target}${path}"`,
        );
      }
      return fail(502);
    }
    if (last(chain[chain.length - 1], "stub_status"))
      return {
        status: 200,
        headers: [
          ["Server", server],
          ["Content-Type", "text/plain"],
          ["Content-Length", "@"],
        ],
        body: "Active connections: 1 \nserver accepts handled requests\n 4 4 4 \nReading: 0 Writing: 1 Waiting: 0 \n",
      };
    const alias = loc && last(loc.block, "alias")?.args[0];
    const root = get("root")?.args[0] ?? "/usr/share/nginx/html";
    const map = (u: string) =>
      alias && loc
        ? alias + u.slice((loc.args[loc.args.length - 1] as string).length)
        : root.replace(/\/$/, "") + u;
    if (r.method !== "GET" && r.method !== "HEAD") return fail(405);
    const send = (u: string): Res | undefined => {
      const path = map(decodeURIComponent(u));
      let n: ReturnType<Files["look"]>;
      try {
        n = files.stat(path);
      } catch (e) {
        if (!(e instanceof FsError)) throw e;
        if (e.errno === "EACCES") {
          err(`open() "${path}" failed (13: Permission denied)`);
          return fail(403);
        }
        return undefined;
      }
      if (n.kind === "d") {
        if (!u.endsWith("/"))
          return page(301, [
            ["Location", `http://${r.host}${r.port === 80 ? "" : `:${r.port}`}${u}/`],
          ]);
        for (const i of get("index")?.args ?? ["index.html"])
          try {
            files.stat(`${path}${i}`);
            return run(`${u}${i}`, hops + 1, code);
          } catch (e) {
            if (!(e instanceof FsError)) throw e;
            if (e.errno !== "EACCES") continue;
            err(`"${path}${i}" is forbidden (13: Permission denied)`);
            return fail(403);
          }
        if (get("autoindex")?.args[0] === "on")
          return {
            ...page(200, extra()),
            body: `<html>\r\n<head><title>Index of ${u}</title></head>\r\n<body>\r\n<h1>Index of ${u}</h1><hr><pre><a href="../">../</a>\r\n${files
              .readdir(path)
              .map((f) => `<a href="${f}">${f}</a>`)
              .join("\r\n")}\r\n</pre><hr></body>\r\n</html>\r\n`,
          };
        err(`directory index of "${path}" is forbidden`);
        return fail(403);
      }
      let body: string;
      try {
        body = files.read(path);
      } catch (e) {
        if (!(e instanceof FsError)) throw e;
        err(`open() "${path}" failed (13: Permission denied)`);
        return fail(403);
      }
      const type =
        MIME[path.slice(path.lastIndexOf(".") + 1)] ??
        get("default_type")?.args[0] ??
        "application/octet-stream";
      return {
        status: code ?? 200,
        headers: [
          ["Server", server],
          ["Date", httpDate(k)],
          ["Content-Type", type],
          ["Content-Length", "@"],
          ["Last-Modified", strftime("%a, %d %b %Y %H:%M:%S GMT", n.mtime)],
          ["Connection", "keep-alive"],
          ["ETag", `"${Math.floor(n.mtime / 1000).toString(16)}-${files.fs.size(n).toString(16)}"`],
          ["Accept-Ranges", "bytes"],
          ...extra(),
        ],
        body,
      };
    };
    const tries = get("try_files");
    if (tries && code === undefined) {
      const list = tries.args;
      for (const t of list.slice(0, -1)) {
        const u = vars(t, uri);
        const n = files.look(map(u.replace(/\/$/, "") || "/"));
        if (n && (u.endsWith("/") ? n.kind === "d" : n.kind === "f")) {
          const got = send(u);
          if (got) return got;
        }
      }
      const end = list[list.length - 1] as string;
      if (end.startsWith("=")) return fail(Number(end.slice(1)));
      return run(vars(end, uri).split("?")[0] as string, hops + 1);
    }
    const got = send(uri);
    if (got) return got;
    err(`open() "${map(uri)}" failed (2: No such file or directory)`);
    return fail(404);
  };
  const res = run((r.path.split("?")[0] as string).replace(/\/{2,}/g, "/"), 0);
  const acc =
    last(s.dirs, "access_log")?.args[0] ??
    last(cfg.http, "access_log")?.args[0] ??
    "/var/log/nginx/access.log";
  if (acc !== "off")
    log(
      k,
      files,
      acc,
      `${r.from} - - [${strftime("%d/%b/%Y:%H:%M:%S %z", k.now)}] "${r.method} ${r.path} HTTP/1.1" ${res.status} ${res.body.length} "${r.headers.get("referer") ?? "-"}" "${r.headers.get("user-agent") ?? "-"}"\n`,
    );
  return res;
}
export const httpDate = (k: Kernel) => strftime("%a, %d %b %Y %H:%M:%S GMT", k.now);
const pid = (k: Kernel) =>
  [...k.procs.values()].find((p) => p.argv[0]?.startsWith("nginx: worker"))?.pid ?? 1;
/** O processo mestre (root) abriu o registro antes de trocar de usuário. */
function log(k: Kernel, files: Files, path: string, line: string) {
  try {
    const n = files.fs.find(path, { cwd: "/", uid: 0, gid: 0, groups: [], umask: 0o022 }).node;
    if (n) {
      n.data += line;
      n.mtime = n.ctime = k.now;
    }
  } catch {
    // Pasta do registro não existe: o nginx real também não gravaria.
  }
}
export function inNet(ip: string, cidr: string): boolean {
  const [net = "", bits = "32"] = cidr.split("/");
  const n = (s: string) => s.split(".").reduce((a, x) => a * 256 + Number(x), 0);
  const size = 2 ** (32 - Number(bits));
  return Math.floor(n(ip) / size) === Math.floor(n(net) / size);
}
