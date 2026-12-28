import type { AreaBridge } from "@/domain/content";

export const BRIDGES: AreaBridge[] = [
  {
    from: "linux-e-terminal",
    to: "lx-terminal-e-shell",
    kind: "aprofunda",
    why: "Aqui o terminal serve à sua estação de trabalho e às placas. Lá você vê como o shell divide a linha, acha o programa e devolve o erro.",
  },
  {
    from: "redes-de-computadores",
    to: "lx-tcp-ip-para-administradores",
    kind: "prepara",
    why: "Quem já sabe sub-rede, rota e porta passa a ler essas mesmas peças numa máquina que atende outras pessoas.",
  },
  {
    from: "modelagem-de-ameacas-e-criptografia",
    to: "cs-criptografia-aplicada",
    kind: "aprofunda",
    why: "Os blocos são os mesmos; lá o treino é escolher o certo e reconhecer o uso errado num código que você não escreveu.",
  },
  {
    from: "seguranca-de-firmware",
    to: "cs-hardware-radio-e-telecom",
    kind: "aprofunda",
    why: "Você protege o dispositivo aqui e, lá, o examina pelo lado de quem procura a falha: placa, depuração e rádio.",
  },
  {
    from: "fundamentos-de-machine-learning",
    to: "ia-redes-neurais-e-treino",
    kind: "prepara",
    why: "Com perda, gradiente e sobreajuste entendidos, dá para treinar uma rede e descobrir por que ela não aprende.",
  },
  {
    from: "ci-cd-para-firmware",
    to: "dv-ordem-das-conferencias",
    kind: "aprofunda",
    why: "Com placa na fila, ordem é tudo. Aqui a mesma conta vale para qualquer projeto.",
  },
  {
    from: "apis-e-bancos-de-dados",
    to: "bd-banco-em-arquivo",
    kind: "aprofunda",
    why: "O arquivo guarda leituras. Aqui se aprende até onde ele aguenta.",
  },
  {
    from: "estatistica-e-probabilidade-aplicadas",
    to: "an-espalhamento",
    kind: "aprofunda",
    why: "A mesma medida de variação, agora para prometer prazo a pessoas.",
  },
];
