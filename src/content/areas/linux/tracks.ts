import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "lx-term",
    label: "Terminal & Texto",
    description:
      "O shell, a árvore de arquivos, o editor, os pipes e a busca: a língua do sistema.",
    color: "#fde047",
    icon: "terminalBox",
  },
  {
    id: "lx-shell",
    label: "Scripts & Automação",
    description: "Do primeiro script ao Ansible: o que se repete vira código que roda sozinho.",
    color: "#fdba74",
    icon: "pipeline",
  },
  {
    id: "lx-admin",
    label: "Administração do sistema",
    description: "Contas, permissões, processos, pacotes, boot e kernel: manter a máquina de pé.",
    color: "#a5b4fc",
    icon: "wrench",
  },
  {
    id: "lx-serv",
    label: "Serviços & Servidores",
    description: "systemd, site, proxy, HTTPS, banco de dados, DNS e e-mail no ar.",
    color: "#86efac",
    icon: "server",
  },
  {
    id: "lx-disco",
    label: "Discos & Backup",
    description: "Partições, sistemas de arquivos, LVM, RAID, compartilhamento e cópia restaurada.",
    color: "#f0abfc",
    icon: "data",
  },
  {
    id: "lx-rede",
    label: "Redes",
    description: "Endereços, rotas, nomes, SSH, NAT e VPN, do conceito ao arquivo de configuração.",
    color: "#7dd3fc",
    icon: "network",
  },
  {
    id: "lx-seg",
    label: "Segurança",
    description: "sudo, firewall, endurecimento, SELinux, AppArmor, cifragem e auditoria.",
    color: "#fda4af",
    icon: "shield",
  },
  {
    id: "lx-diag",
    label: "Diagnóstico & Recuperação",
    description: "Rede, logs, desempenho, métricas e a volta de um sistema que não sobe.",
    color: "#5eead4",
    icon: "activity",
  },
  {
    id: "lx-nuvem",
    label: "Contêineres & Nuvem",
    description: "Podman, namespaces, cgroups, máquinas virtuais, cloud-init e provedores.",
    color: "#c4b5fd",
    icon: "cloud",
  },
  {
    id: "lx-carreira",
    label: "Operação & Carreira",
    description: "Mudança, plantão, incidente, LPIC-1, RHCSA, portfólio e entrevista.",
    color: "#cbd5e1",
    icon: "briefcase",
  },
];
