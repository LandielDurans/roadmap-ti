// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "cs-fase-0": () => import("./cs-fase-0"),
  "cs-fase-1": () => import("./cs-fase-1"),
  "cs-fase-2": () => import("./cs-fase-2"),
  "cs-fase-3": () => import("./cs-fase-3"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "cs-como-estudar-seguranca",
  "cs-etica-lei-e-autorizacao",
  "cs-laboratorio-isolado",
  "cs-panorama-da-ciberseguranca",
  "cs-c-memoria-e-arquitetura",
  "cs-como-a-web-funciona",
  "cs-linux-para-seguranca",
  "cs-python-e-bash",
  "cs-redes-tcp-ip",
  "cs-windows-para-seguranca",
  "cs-criptografia-aplicada",
  "cs-firewall-segmentacao-e-vpn",
  "cs-hardening",
  "cs-identidade-e-acesso",
  "cs-modelagem-de-ameacas",
  "cs-vulnerabilidades-cve-e-cvss",
  "cs-ctfs-e-writeups",
  "cs-engenharia-social-e-phishing",
  "cs-escalacao-de-privilegios",
  "cs-exploracao-em-laboratorio",
  "cs-metodologia-de-pentest",
  "cs-osint-e-reconhecimento",
  "cs-varredura-e-enumeracao",
];
