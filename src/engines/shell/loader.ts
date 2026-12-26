// Coloca um programa para rodar: comando do simulador, script com `#!` ou arquivo de texto.
import { hasControl } from "./ansi";
import { Cmd } from "./cmd";
import { COMMANDS } from "./commands";
import { basename, FsError } from "./fs";
import { elfName } from "./image";
import type { Co, Kernel, Proc } from "./kernel";
import { explain } from "./known";
import { manual } from "./man";

/** Programas que ficam só como processo quando o systemd os sobe. */
const DAEMON_ONLY = new Set(["sshd", "nginx", "cron", "rsyslogd", "apache2"]);
/** O systemd deve executar de verdade, ou só manter o processo de pé? */
export const simulated = (prog: string, argv: string[]): boolean =>
  COMMANDS[prog] !== undefined &&
  !(DAEMON_ONLY.has(prog) && !argv.some((a) => /^(-t|-T|-tq|-qt|reload|quit|stop)$/.test(a)));

export function load(k: Kernel) {
  k.loader = (p, path, argv) => start(k, p, path, argv, 0);
}
const READERS = new Set(
  "cat tac head tail wc sort uniq cut tr grep egrep fgrep sed awk nl paste join comm diff cmp less more base64 sha256sum md5sum xxd od column fold rev tee openssl crontab gzip gunzip zcat patch xargs shuf".split(
    " ",
  ),
);
function start(k: Kernel, p: Proc, path: string, argv: string[], depth: number): Co {
  const n = p.files.stat(path);
  if (n.kind === "d" || !p.files.can(path, 1)) throw new FsError("EACCES", path);
  const real = p.files.find(path).path;
  if (k.fs.mountOf(real).opts.split(",").includes("noexec")) throw new FsError("EACCES", path);
  const data = p.files.content(n);
  const prog = elfName(data);
  if (prog !== undefined) {
    // SUID e SGID: o programa roda com a identidade do dono do arquivo.
    if (!k.fs.mountOf(real).opts.split(",").includes("nosuid")) {
      if (n.mode & 0o4000) p.uid = n.uid;
      if (n.mode & 0o2000 && n.mode & 0o010) p.gid = n.gid;
    }
    const fn = COMMANDS[prog];
    if (!fn) {
      return (function* (): Co {
        yield { t: "run" };
        explain(k, p, prog);
        return 127;
      })();
    }
    // Para quem lê arquivos, `/dev/stdin` como argumento é a própria entrada: o "-" de sempre.
    const args = READERS.has(prog)
      ? argv.slice(1).map((a) => (/^\/(dev\/(stdin|fd\/0)|proc\/self\/fd\/0)$/.test(a) ? "-" : a))
      : argv.slice(1);
    // Um link como `sudoedit` chega aqui com o programa de destino: quem manda é o nome digitado.
    const as = basename(argv[0] ?? prog);
    const alias = p.files.look(path, false)?.kind === "l" && COMMANDS[as] === fn && as !== prog;
    const name = /^(ba|da|r?ba)?sh$/.test(prog) ? (argv[0] ?? prog) : alias ? as : prog;
    const c = new Cmd(k, p, name, args);
    c.help = () => c.say(manual(prog) ?? `Veja: man ${prog}`);
    return (function* (): Co {
      const r = fn(c);
      const code = r && typeof r === "object" ? yield* r : r;
      return code ?? (c.failed ? 1 : 0);
    })();
  }
  const bang = /^#![ \t]*([^ \t\n]+)(?:[ \t]+([^\n]*?))?[ \t]*(?:\n|$)/.exec(data);
  if (bang) {
    if (depth > 3) throw new FsError("ELOOP", path);
    const via = bang[1] as string;
    const args = [via, ...(bang[2] ? [bang[2]] : []), path, ...argv.slice(1)];
    if (!p.files.look(via)) throw new FsError("ENOENT", `!${via}`);
    if (!p.files.can(via, 1) || p.files.isDir(via)) throw new FsError("EACCES", `!${via}`);
    p.argv = args;
    return start(k, p, via, args, depth + 1);
  }
  if (data.slice(0, 256).includes("\0") || hasControl(data.slice(0, 80)))
    throw new FsError("ENOEXEC", path);
  // Sem `#!`: o kernel recusa e o shell que chamou interpreta o texto.
  if (!p.files.can(path, 4)) {
    return (function* (): Co {
      yield { t: "run" };
      k.write(p, 2, `bash: ${path}: Permission denied\n`);
      return 126;
    })();
  }
  const c = new Cmd(k, p, "bash", [path, ...argv.slice(1)]);
  return (COMMANDS.bash as (c: Cmd) => Co)(c);
}
