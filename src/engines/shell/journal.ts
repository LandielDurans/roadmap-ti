// Formato das linhas do registro, no journalctl e nos arquivos de /var/log.
import { Files } from "./fs";
import type { Kernel } from "./kernel";
import type { LogEntry } from "./system";
import { strftime } from "./time";

export const shortLine = (e: LogEntry, host: string, tz: string, fmt = "%b %d %H:%M:%S"): string =>
  `${strftime(fmt, e.at, tz)} ${host} ${e.ident}${e.pid !== undefined ? `[${e.pid}]` : ""}: ${e.msg}`;

const AUTH =
  /^(sshd|sudo|su|login|passwd|useradd|usermod|userdel|groupadd|groupdel|groupmod|chage|chpasswd|gpasswd|systemd-logind|polkitd|newgrp|visudo)$/;
/** Arquivos em que o rsyslog grava esta mensagem, pela regra de /etc/rsyslog.d/50-default.conf. */
function targets(e: LogEntry): string[] {
  if (AUTH.test(e.ident) || e.msg.startsWith("pam_unix(")) return ["/var/log/auth.log"];
  if (e.ident === "kernel") return ["/var/log/syslog", "/var/log/kern.log"];
  return ["/var/log/syslog"];
}
/** O rsyslog copiando o registro para os arquivos. */
export function syslogTo(k: Kernel, running: () => boolean) {
  const files = new Files(k.fs, () => ({ cwd: "/", uid: 0, gid: 0, groups: [], umask: 0o022 }));
  k.sys.onLog = (e) => {
    if (!running()) return;
    const iso = !files
      .look("/etc/rsyslog.conf")
      ?.data.includes("\n$ActionFileDefaultTemplate RSYSLOG_TraditionalFileFormat");
    const text = shortLine(
      e,
      k.sys.hostname,
      k.sys.timezone,
      iso ? "%Y-%m-%dT%H:%M:%S.%6N%:z" : "%b %e %H:%M:%S",
    );
    // O relógio da máquina anda em milissegundos; os três dígitos que faltam saem do próprio texto.
    const tail = String(
      ([...text].reduce((n, x) => (n * 31 + x.charCodeAt(0)) >>> 0, 7) >>> 3) % 1000,
    );
    const line = `${text.replace(/^(\S+\.\d{3})000/, `$1${tail.padStart(3, "0")}`)}\n`;
    for (const path of targets(e)) {
      const old = files.look(path);
      const isNew = !old;
      if (old && k.sys.frozen.has(old.ino)) continue;
      if (!files.isDir("/var/log")) return;
      const n = files.append(path, line);
      if (isNew) {
        n.uid = k.accounts.user("syslog")?.uid ?? 0;
        n.gid = k.accounts.group("adm")?.gid ?? 0;
        n.mode = 0o640;
      }
    }
  };
}
