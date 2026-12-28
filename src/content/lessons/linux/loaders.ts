// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "lx-fase-0": () => import("./lx-fase-0"),
  "lx-fase-1": () => import("./lx-fase-1"),
  "lx-fase-2": () => import("./lx-fase-2"),
  "lx-fase-3": () => import("./lx-fase-3"),
  "lx-fase-4": () => import("./lx-fase-4"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "lx-ajuda-e-metodo",
  "lx-instalacao-e-laboratorio",
  "lx-o-que-e-linux",
  "lx-terminal-e-shell",
  "lx-arquivos-e-links",
  "lx-arvore-de-diretorios",
  "lx-editor-de-texto",
  "lx-permissoes",
  "lx-permissoes-especiais-e-acl",
  "lx-root-e-sudo",
  "lx-usuarios-e-grupos",
  "lx-ambiente-do-shell",
  "lx-busca-e-regex",
  "lx-fluxos-pipes-e-filtros",
  "lx-scripts-robustos",
  "lx-sed-awk-e-jq",
  "lx-shell-script",
  "lx-hora-certa-e-agendamento",
  "lx-pacotes",
  "lx-processos-e-sinais",
  "lx-servicos-com-systemd",
  "lx-software-de-fora",
  "lx-unidades-do-systemd",
  "lx-backup-e-restauracao",
  "lx-discos-e-particoes",
  "lx-lvm",
  "lx-raid-e-saude-do-disco",
  "lx-sistemas-de-arquivos",
  "lx-tar-compactacao-e-rsync",
];
