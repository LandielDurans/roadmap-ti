import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "lx-terminal", label: "Terminal e arquivos" },
  { id: "lx-acesso", label: "Usuários e permissões" },
  { id: "lx-scripts", label: "Texto e shell script" },
  { id: "lx-servicos", label: "Processos, systemd e pacotes" },
  { id: "lx-discos", label: "Discos e backup" },
  { id: "lx-redes", label: "Redes e SSH" },
  { id: "lx-servidores", label: "Web, TLS e banco" },
  { id: "lx-seguranca", label: "Segurança e SELinux" },
  { id: "lx-diagnostico", label: "Logs e desempenho" },
  { id: "lx-boot", label: "Boot, kernel e recuperação" },
  { id: "lx-automacao", label: "Contêineres, Ansible e nuvem" },
  { id: "lx-comportamental", label: "Comportamental" },
];
