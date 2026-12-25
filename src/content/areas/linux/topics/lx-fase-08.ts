import type { Topic } from "@/domain/content";

// Esqueleto: os textos entram na próxima onda, com `defineTopic` de "../blueprint", nesta ordem.
// Escopo combinado de cada tópico; os códigos são os objetivos oficiais que ele precisa cobrir.
// - lx-logs-e-journal: `journalctl` com filtros, journal persistente e tamanho, prioridade e
//   facilidade, rsyslog, envio remoto, `logger`, logrotate. LPIC 108.2; RHCSA: preservar o
//   journal.
// - lx-desempenho: método USE, `vmstat`, `iostat`, `pidstat`, `free` lido direito, carga média,
//   PSI, OOM killer, `sar`, `tuned`. RHCSA: perfis de ajuste.
// - lx-metricas-e-alertas: node_exporter, consulta em PromQL, painel, regra de alerta, sintoma
//   contra causa, SLI e SLO, Alertmanager, ruído.
// - lx-strace-perf-e-ebpf: `strace`, `ltrace`, `lsof`, `/proc/PID`, `perf` e gráfico de chama,
//   `bpftrace`, custo em produção. Hardware vê isso em C e tempo real: aqui é o servidor.
// - lx-boot-e-grub: UEFI e BIOS, GRUB, parâmetros do kernel, initramfs, targets,
//   `systemd-analyze`, desligar e avisar usuários. LPIC 101.2, 101.3 e 102.2; RHCSA: targets e
//   carregador.
// - lx-kernel-e-hardware: versão e troca de kernel, `lsmod`, `modprobe`, DKMS, `sysctl`
//   persistente, `lspci`, `lsusb`, udev, `dmesg`. LPIC 101.1. Escrever driver fica em Hardware.
// - lx-recuperacao-de-desastre: modo de emergência, `rd.break`, senha de root perdida, `fstab`
//   errado, `chroot` com mídia, reinstalar GRUB, disco cheio, contexto do SELinux depois da
//   recuperação. RHCSA: interromper o boot.
export const LX_FASE_08: Topic[] = [];
