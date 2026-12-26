// Estado do ufw nos arquivos que ele usa de verdade: é o que sobrevive a um boot.
import type { Files } from "./fs";
import type { FirewallRule, System } from "./system";

export const FW_FILES: [boolean, string][] = [
  [false, "/etc/ufw/user.rules"],
  [true, "/etc/ufw/user6.rules"],
];
const CONF = "/etc/ufw/ufw.conf";
const DEFAULTS = "/etc/default/ufw";

const hex = (s: string) =>
  [...s].map((x) => x.charCodeAt(0).toString(16).padStart(2, "0")).join("");
const unhex = (s: string) => s.replace(/../g, (x) => String.fromCharCode(Number.parseInt(x, 16)));
const tuple = (r: FirewallRule): string => {
  const [ports, proto = "any"] = /^\d/.test(r.to)
    ? (r.to.split("/") as [string, string?])
    : ["any", "any"];
  const any = r.v6 ? "::/0" : "0.0.0.0/0";
  const app = /^(Anywhere|\d)/.test(r.to) ? "" : r.to;
  return `### tuple ### ${r.action.toLowerCase()} ${proto} ${app ? "app" : ports} ${any} any ${r.from === "Anywhere" ? any : r.from.replace(" ", "|")} ${r.dir.toLowerCase()}${app ? ` dapp=${app.replace(/ /g, "%20")}` : ""}${r.comment ? ` comment=${hex(r.comment)}` : ""}`;
};
/** Lê uma linha `### tuple ###`; undefined se não for uma regra que se saiba mostrar. */
function untuple(line: string, v6: boolean): FirewallRule | undefined {
  const [action = "", proto = "any", ports = "any", , , from = "", dir = "in", ...more] = line
    .replace(/^### tuple ###\s*/, "")
    .trim()
    .split(/\s+/);
  const act = action.replace(/_log.*$/, "").toUpperCase();
  if (!/^(ALLOW|DENY|REJECT|LIMIT)$/.test(act)) return undefined;
  const find = (k: string) => more.find((m) => m.startsWith(`${k}=`))?.slice(k.length + 1);
  const app = find("dapp")?.replace(/%20/g, " ");
  const comment = find("comment");
  return {
    action: act as FirewallRule["action"],
    dir: /^out/.test(dir) ? "OUT" : "IN",
    to: app ?? (ports === "any" ? "Anywhere" : `${ports}${proto === "any" ? "" : `/${proto}`}`),
    from: /^(0\.0\.0\.0|::)\/0$/.test(from) ? "Anywhere" : from.replace("|", " "),
    ...(comment ? { comment: unhex(comment) } : {}),
    v6,
  };
}

/** Grava as regras e os padrões do firewall. */
export function saveUfw(fs: Files, ufw: System["ufw"]) {
  for (const [six, path] of FW_FILES)
    fs.write(
      path,
      `*filter\n:ufw${six ? "6" : ""}-user-input - [0:0]\n:ufw${six ? "6" : ""}-user-output - [0:0]\n### RULES ###\n${ufw.rules
        .filter((r) => r.v6 === six)
        .map((r) => `\n${tuple(r)}\n`)
        .join("")}\n### END RULES ###\nCOMMIT\n`,
      0o640,
    );
  if (fs.look(CONF))
    fs.write(
      CONF,
      fs
        .read(CONF)
        .replace(/^ENABLED=.*$/m, `ENABLED=${ufw.active ? "yes" : "no"}`)
        .replace(/^LOGLEVEL=.*$/m, `LOGLEVEL=${ufw.logging}`),
    );
  const word = (p: string) => (p === "allow" ? "ACCEPT" : p === "reject" ? "REJECT" : "DROP");
  if (fs.look(DEFAULTS))
    fs.write(
      DEFAULTS,
      fs
        .read(DEFAULTS)
        .replace(/^DEFAULT_INPUT_POLICY=.*$/m, `DEFAULT_INPUT_POLICY="${word(ufw.incoming)}"`)
        .replace(/^DEFAULT_OUTPUT_POLICY=.*$/m, `DEFAULT_OUTPUT_POLICY="${word(ufw.outgoing)}"`),
    );
}

/** Lê os mesmos arquivos: é o que o serviço `ufw` faz na partida. */
export function loadUfw(fs: Files, ufw: System["ufw"]) {
  const text = (p: string) => (fs.look(p) ? fs.read(p) : "");
  const conf = text(CONF);
  ufw.active = /^\s*ENABLED\s*=\s*"?yes/im.test(conf);
  ufw.logging = /^\s*LOGLEVEL\s*=\s*"?(\w+)/m.exec(conf)?.[1] ?? "low";
  const policy = (k: string, or: string) => {
    const m = new RegExp(`^\\s*DEFAULT_${k}_POLICY\\s*=\\s*"?(\\w+)`, "m").exec(
      text(DEFAULTS),
    )?.[1];
    return m === "ACCEPT" ? "allow" : m === "REJECT" ? "reject" : m === "DROP" ? "deny" : or;
  };
  ufw.incoming = policy("INPUT", "deny");
  ufw.outgoing = policy("OUTPUT", "allow");
  ufw.rules = FW_FILES.flatMap(([six, path]) =>
    text(path)
      .split("\n")
      .filter((l) => l.startsWith("### tuple ###"))
      .flatMap((l) => untuple(l, six) ?? []),
  );
}
