// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "fase-0": () => import("./fase-0"),
  "fase-1": () => import("./fase-1"),
  "fase-2": () => import("./fase-2"),
  "fase-3": () => import("./fase-3"),
  "fase-4": () => import("./fase-4"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "como-estudar-engenharia",
  "estatistica-e-probabilidade-aplicadas",
  "fisica-da-eletricidade",
  "kit-de-bancada-e-simuladores",
  "matematica-para-engenharia",
  "seguranca-de-bancada",
  "apis-e-bancos-de-dados",
  "estruturas-de-dados-e-memoria",
  "git-e-github",
  "ingles-tecnico-e-datasheets",
  "linux-e-terminal",
  "python-para-engenharia",
  "redes-de-computadores",
  "sistemas-operacionais-e-concorrencia",
  "amplificadores-operacionais-e-condicionamento",
  "analise-de-circuitos",
  "eletronica-essencial-para-firmware",
  "fontes-de-alimentacao-e-potencia",
  "instrumentacao-e-diagnostico",
  "logica-digital",
  "soldagem-e-montagem",
  "arm-cortex-m-em-profundidade",
  "arquitetura-de-computadores-e-mcus",
  "c-para-embarcados",
  "cpp-embarcado-e-rust",
  "risc-v-e-outras-arquiteturas",
  "toolchain-build-e-linker",
  "arquitetura-de-firmware",
  "baixo-consumo-de-energia",
  "barramentos-industriais-e-automotivos",
  "memoria-flash-e-armazenamento",
  "microcontroladores-na-pratica",
  "protocolos-de-comunicacao-embarcada",
  "sensores-e-atuadores",
  "usb-essencial",
];
