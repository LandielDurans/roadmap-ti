import type { Topic } from "@/domain/content";

// Esqueleto: os textos entram na próxima onda, com `defineTopic` de "../blueprint", nesta ordem.
// Escopo combinado de cada tópico; os códigos são os objetivos oficiais que ele precisa cobrir.
// - lx-processos-e-sinais: `ps`, `top`, `pgrep`, `kill`, estados, zumbi e órfão, `jobs`, `nohup`,
//   `tmux`, `nice`, `renice`, `ulimit`. LPIC 103.5 e 103.6; RHCSA: escalonamento de processos.
// - lx-servicos-com-systemd: `systemctl`, ativo contra habilitado, dependência, alvo padrão,
//   `mask`, ler `status` e `journalctl -u` para achar a causa. RHCSA: serviços no boot.
// - lx-unidades-do-systemd: `[Unit]`, `[Service]`, `[Install]`, tipos, `Restart`, usuário
//   próprio, variáveis, `systemctl edit`, limite de memória e CPU, ativação por socket.
// - lx-hora-certa-e-agendamento: `timedatectl`, fuso, `chrony`, relógio de hardware; `crontab`,
//   `/etc/cron.d`, `at`, timers e `systemd-run`; ambiente mínimo do cron. LPIC 107.2, 107.3 e
//   108.1; RHCSA: at, cron, timers e cliente de hora.
// - lx-pacotes: buscar, instalar, remover, de quem é o arquivo, chaves e repositórios, travar
//   versão, desfazer, atualização automática; `apt`, `dpkg`, `dnf`, `rpm` e o equivalente no
//   `zypper`. LPIC 102.4 e 102.5; RHCSA: repositórios RPM.
// - lx-software-de-fora: `ldd`, `ldconfig`, `LD_LIBRARY_PATH`; Flatpak; compilar em `/usr/local`;
//   assinatura e checksum; por que `curl | sh` é risco. LPIC 102.3; RHCSA: Flatpak.
export const LX_FASE_03: Topic[] = [];
