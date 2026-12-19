import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "fund",
    label: "Fundamentos científicos",
    description:
      "Matemática, física da eletricidade, estatística e método de estudo: a base que torna o resto compreensível em vez de decorado.",
    color: "#a3e635",
    icon: "sigma",
  },
  {
    id: "core",
    label: "Computação & Software",
    description:
      "Estruturas de dados, Linux, Git, Python, sistemas operacionais, redes e APIs: as ferramentas de todo engenheiro de software e de firmware.",
    color: "#38bdf8",
    icon: "terminal",
  },
  {
    id: "hw",
    label: "Hardware & Eletrônica",
    description:
      "Circuitos, eletrônica analógica e digital, fontes, instrumentação, soldagem e projeto de placas: entender o que o firmware controla.",
    color: "#fbbf24",
    icon: "cpu",
  },
  {
    id: "emb",
    label: "Sistemas Embarcados",
    description:
      "C para embarcados, microcontroladores, periféricos, protocolos, RTOS, Linux embarcado, testes e atualização de firmware.",
    color: "#34d399",
    icon: "microchip",
  },
  {
    id: "sinais",
    label: "Sinais & Controle",
    description:
      "Amostragem, DSP, controle em malha fechada e acionamento de motores: como o mundo físico vira número e volta a ser movimento.",
    color: "#fb923c",
    icon: "activity",
  },
  {
    id: "sec",
    label: "Segurança & Normas",
    description:
      "TLS, criptografia aplicada, modelagem de ameaças, segurança de firmware, padrões de código e panorama regulatório.",
    color: "#f87171",
    icon: "shield",
  },
  {
    id: "ai",
    label: "IA & Edge AI",
    description:
      "IA como ferramenta de engenharia com verificação, fundamentos de machine learning, avaliação de modelos e inferência no próprio dispositivo.",
    color: "#c084fc",
    icon: "sparkles",
  },
  {
    id: "career",
    label: "Carreira",
    description:
      "Portfólio que prova trabalho, comunicação técnica, currículo, entrevistas e o caminho até a primeira vaga no Brasil.",
    color: "#f472b6",
    icon: "briefcase",
  },
];
