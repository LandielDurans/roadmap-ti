import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "cs-fase-0",
    order: 0,
    code: "NÍVEL 0",
    title: "Recruta: ética, lei e laboratório",
    short: "Ética, lei e laboratório",
    description:
      "O que é crime, o que é autorização, como estudar e como montar um laboratório que não encosta em ninguém.",
    outcomes: [
      "Você explica por que testar sem autorização é crime, mesmo sem causar dano.",
      "Você tem um laboratório isolado que volta ao estado inicial em minutos.",
      "Você descreve ativo, ameaça, vulnerabilidade e risco com um exemplo seu.",
    ],
    milestoneProjectIds: ["cs-p01-laboratorio-em-casa"],
  },
  {
    id: "cs-fase-1",
    order: 1,
    code: "NÍVEL 1",
    title: "Base técnica",
    short: "Base técnica",
    description: "Redes e pacotes, Linux e Windows por dentro, Python e Bash, HTTP e memória.",
    outcomes: [
      "Você lê uma captura no Wireshark e conta a história da conexão.",
      "Você administra Linux e Windows pelo terminal, com permissões e serviços.",
      "Você escreve scripts que automatizam coleta e análise.",
      "Você explica pilha, heap e ponteiros com um programa pequeno.",
    ],
    milestoneProjectIds: ["cs-p01-laboratorio-em-casa"],
  },
  {
    id: "cs-fase-2",
    order: 2,
    code: "NÍVEL 2",
    title: "Fundamentos de segurança",
    short: "Fundamentos de segurança",
    description:
      "Criptografia, identidade, vulnerabilidades, hardening, segmentação e modelagem de ameaças.",
    outcomes: [
      "Você escolhe hash, cifra e assinatura certos e reconhece o uso errado.",
      "Você prioriza correções por risco real, não só pela nota CVSS.",
      "Você endurece um servidor e mostra a diferença com medida.",
      "Você modela ameaças de um sistema antes de ele existir.",
    ],
    milestoneProjectIds: ["cs-p02-servidor-endurecido"],
  },
  {
    id: "cs-fase-3",
    order: 3,
    code: "NÍVEL 3",
    title: "Hacking ético",
    short: "Hacking ético",
    description:
      "Metodologia, reconhecimento, enumeração, exploração em laboratório, escalação de privilégios, engenharia social e CTFs.",
    outcomes: [
      "Você define escopo e regras de engajamento antes do primeiro pacote.",
      "Você enumera um alvo de treino com método e registra o que não deu certo.",
      "Você explica a falha por baixo do exploit e como corrigi-la.",
      "Você publica um writeup que ensina.",
    ],
    milestoneProjectIds: ["cs-p03-pentest-de-laboratorio"],
  },
  {
    id: "cs-fase-4",
    order: 4,
    code: "NÍVEL 4",
    title: "Aplicações web e APIs",
    short: "Aplicações web e APIs",
    description:
      "OWASP, injeções, XSS, controle de acesso, SSRF, APIs, bug bounty e código seguro.",
    outcomes: [
      "Você testa uma aplicação de laboratório com roteiro, não no palpite.",
      "Você corrige injeção e controle de acesso no código e prova com teste.",
      "Você reporta uma falha pelo canal certo, com impacto e reprodução mínima.",
      "Você coloca verificação de segurança no pipeline sem travar o time.",
    ],
    milestoneProjectIds: ["cs-p04-auditoria-de-aplicacao-web"],
  },
  {
    id: "cs-fase-5",
    order: 5,
    code: "NÍVEL 5",
    title: "Defesa e resposta",
    short: "Defesa e resposta",
    description:
      "Logs e SIEM, SOC, engenharia de detecção, resposta a incidentes, forense e threat hunting.",
    outcomes: [
      "Você separa alerta real de ruído e documenta a decisão.",
      "Você escreve uma regra Sigma, testa e mede falso positivo.",
      "Você conduz um incidente simulado do alerta à lição aprendida.",
      "Você preserva evidência com cadeia de custódia.",
    ],
    milestoneProjectIds: ["cs-p05-mini-soc"],
  },
  {
    id: "cs-fase-6",
    order: 6,
    code: "NÍVEL 6",
    title: "Ambientes corporativos",
    short: "Ambientes corporativos",
    description: "Active Directory, nuvem, contêineres, redes sem fio, mobile e sistemas com IA.",
    outcomes: [
      "Você desenha os caminhos de ataque de um domínio e fecha os piores.",
      "Você encontra permissão excessiva numa conta de nuvem.",
      "Você avalia um cluster e um aplicativo móvel com checklist reconhecido.",
      "Você testa um sistema com LLM contra injeção de prompt.",
    ],
    milestoneProjectIds: ["cs-p06-dominio-atacado-e-defendido"],
  },
  {
    id: "cs-fase-7",
    order: 7,
    code: "NÍVEL 7",
    title: "Red team e purple team",
    short: "Red team e purple team",
    description:
      "Operações com objetivo, emulação com ATT&CK, red team de IA, rastros de movimento lateral, purple team e relatório.",
    outcomes: [
      "Você planeja uma operação autorizada com objetivo, limites e plano de parada.",
      "Você emula o comportamento de um grupo e mede o que a defesa enxergou.",
      "Você transforma cada técnica testada em detecção ou correção.",
      "Você testa um assistente de IA seu com plano, repetição, correção e reteste.",
      "Você escreve um relatório que a gestão entende e o time executa.",
    ],
    milestoneProjectIds: ["cs-p06-dominio-atacado-e-defendido", "cs-p10-red-team-de-assistente"],
  },
  {
    id: "cs-fase-8",
    order: 8,
    code: "NÍVEL 8",
    title: "Binários e pesquisa de vulnerabilidades",
    short: "Binários",
    description:
      "Assembly, engenharia reversa, corrupção de memória e mitigações, fuzzing, malware e kernel.",
    outcomes: [
      "Você acompanha um programa sem código-fonte num depurador.",
      "Você explica o que ASLR, DEP, canário e CFI impedem e o que não impedem.",
      "Você encontra uma falha com fuzzing num alvo seu e escreve a correção.",
      "Você analisa uma amostra em ambiente isolado e extrai indicadores.",
    ],
    milestoneProjectIds: ["cs-p09-fuzzing-em-alvo-proprio"],
  },
  {
    id: "cs-fase-9",
    order: 9,
    code: "NÍVEL 9",
    title: "Nível de Estado",
    short: "Nível de Estado",
    description:
      "APTs, inteligência e atribuição, infraestrutura crítica, cadeia de suprimentos, defesa nacional, pós-quântica e crise.",
    outcomes: [
      "Você conta como operações de Estado conhecidas aconteceram e o que as teria detido.",
      "Você produz inteligência com grau de confiança declarado.",
      "Você explica por que proteger uma usina é diferente de proteger um escritório.",
      "Você conduz um exercício de crise com papéis, decisões e registro.",
    ],
    milestoneProjectIds: ["cs-p07-relatorio-de-inteligencia"],
  },
  {
    id: "cs-fase-10",
    order: 10,
    code: "NÍVEL 10",
    title: "Governança e carreira",
    short: "Governança e carreira",
    description:
      "Normas, riscos e LGPD, certificações, portfólio, entrevistas e caminhos do SOC à defesa nacional.",
    outcomes: [
      "Você liga um controle técnico a um requisito de norma ou lei.",
      "Você escolhe a próxima certificação pelo cargo, não pela fama.",
      "Você mostra trabalho público sem expor ninguém.",
    ],
    milestoneProjectIds: ["cs-p08-exercicio-de-crise-nacional"],
  },
];
