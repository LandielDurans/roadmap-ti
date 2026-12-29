// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "rd-fase-0": () => import("./rd-fase-0"),
  "rd-fase-1": () => import("./rd-fase-1"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "rd-binario-hex-e-unidades",
  "rd-cabo-fibra-e-sinal",
  "rd-camadas-e-encapsulamento",
  "rd-caminho-do-pacote",
  "rd-laboratorio-de-redes",
  "rd-terminal-de-rede",
  "rd-arp-e-vizinhanca",
  "rd-cidr-e-mascaras",
  "rd-decisao-de-encaminhamento",
  "rd-ethernet-e-mac",
  "rd-icmp-ping-e-traceroute",
  "rd-ipv4-cabecalho-e-enderecos",
  "rd-vlsm-e-plano-de-enderecos",
];
