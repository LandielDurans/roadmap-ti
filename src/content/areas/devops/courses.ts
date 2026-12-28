import type { Course } from "@/domain/content";

/** Sites de quem oferece os cursos: valem só para cursos (ADR 0010). Todos já estão na lista geral. */
export const COURSE_DOMAINS: readonly string[] = [];

// Páginas abertas em 28/12/2026. Custo e prazo de acesso mudam: confira na matrícula.
export const COURSES: Course[] = [
  {
    id: "dv-curso-missing-semester",
    kind: "curso",
    title: "The Missing Semester of Your CS Education",
    provider: "MIT",
    url: "https://missing.csail.mit.edu/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Terminal, ambiente de linha de comando, depuração, Git, empacotamento de código e qualidade, em aulas com texto e gravação.",
    bestFor:
      "Quem sabe um pouco de programação e trava fora do editor. Acompanha bem as etapas 0 a 2.",
    caveat:
      "Vai depressa e não publica as respostas dos exercícios. A tradução para o português é da comunidade e não foi revisada pelo curso.",
    topicIds: ["dv-terminal-para-operar", "dv-historico-da-mudanca", "dv-script-de-publicacao"],
  },
  {
    id: "dv-curso-pro-git",
    kind: "curso",
    title: "Pro Git",
    provider: "Projeto Git",
    url: "https://git-scm.com/book/pt-br/v2",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Livro aberto sobre Git, do primeiro commit aos ramos, ao trabalho em equipe e ao funcionamento interno.",
    bestFor:
      "Quem decorou comandos e se perde quando algo sai diferente. Os três primeiros capítulos bastam para começar.",
    caveat:
      "É leitura, sem exercício corrigido, e a edição é antiga: a parte sobre o site do GitHub mostra telas que já mudaram.",
    topicIds: ["dv-historico-da-mudanca", "dv-tronco-publicavel", "dv-versao-e-notas"],
  },
  {
    id: "dv-curso-tutorial-do-python",
    kind: "curso",
    title: "O tutorial do Python",
    provider: "Python Software Foundation",
    url: "https://docs.python.org/pt-br/3/tutorial/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "A linguagem na ordem certa: tipos, controle de fluxo, estruturas de dados, módulos, arquivos, erros e biblioteca padrão.",
    bestFor:
      "Quem já escreveu algum código e quer base firme para a etapa 1. Até o capítulo de erros já serve para operar.",
    caveat:
      "O próprio texto avisa que é para quem já programa. Se este é o seu primeiro contato, faça antes o tópico de Python daqui.",
    topicIds: ["dv-python-para-operar", "dv-registro-vira-numero", "dv-ferramenta-da-equipe"],
  },
  {
    id: "dv-curso-hello-github-actions",
    kind: "curso",
    title: "GitHub Skills: Hello GitHub Actions",
    provider: "GitHub",
    url: "https://github.com/skills/hello-github-actions",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Exercício guiado dentro de um repositório seu: criar um fluxo, acrescentar um trabalho, ver a execução e juntar a mudança.",
    bestFor: "Quem nunca viu um pipeline rodar e quer o primeiro resultado em menos de meia hora.",
    caveat:
      "O fluxo só comenta num pedido de mudança: não testa, não empacota e não trata de permissão. É aquecimento para a etapa 3.",
    topicIds: ["dv-primeiro-pipeline"],
  },
  {
    id: "dv-curso-learn-github-actions",
    kind: "curso",
    title: "Automatizar seu fluxo de trabalho com o GitHub Actions, parte 1",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/training/paths/github-actions/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Quatro módulos: automatizar tarefas, integração contínua, publicação de aplicativo e uso da API do GitHub dentro do fluxo.",
    bestFor:
      "Quem prefere ler em português e quer ver um pipeline que constrói e publica, depois do primeiro exercício.",
    caveat:
      "O módulo de publicação usa o Azure e pede conta lá; pule ou só leia. A tradução tem trechos duros, então compare com o original na dúvida.",
    topicIds: ["dv-primeiro-pipeline", "dv-pipeline-rapido"],
  },
  {
    id: "dv-curso-devops-e-sre-lfs162",
    kind: "curso",
    title: "Introduction to DevOps and Site Reliability Engineering (LFS162)",
    provider: "Linux Foundation",
    url: "https://training.linuxfoundation.org/training/introduction-to-devops-and-site-reliability-engineering-lfs162/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Panorama em oito capítulos: nuvem, contêineres, infraestrutura como código, integração e entrega contínuas, observabilidade e SRE.",
    bestFor:
      "Quem quer ver o mapa inteiro antes de entrar em cada assunto, ou precisa explicá-lo a quem decide.",
    caveat:
      "O acesso dura 90 dias e a página pede base de Linux e rede. Mostra o que existe; não deixa você pronto para operar.",
    topicIds: ["dv-caminho-da-mudanca", "dv-infra-em-arquivo", "dv-meta-e-orcamento"],
  },
  {
    id: "dv-curso-tutoriais-do-kubernetes",
    kind: "curso",
    title: "Tutoriais do Kubernetes",
    provider: "Projeto Kubernetes",
    url: "https://kubernetes.io/pt-br/docs/tutorials/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Criar um cluster local, publicar, examinar, expor e escalar um aplicativo; depois, configuração, segurança e carga com estado.",
    bestFor:
      "Quem vai entrar na etapa 7 e quer repetir os primeiros comandos com a página oficial ao lado.",
    caveat:
      "Só os primeiros estão em português; os demais abrem em inglês. Cada um mostra um objeto isolado, sem dizer quando não usar.",
    topicIds: ["dv-cluster-por-dentro", "dv-servico-no-cluster"],
  },
  {
    id: "dv-curso-kubernetes-lfs158",
    kind: "curso",
    title: "Introduction to Kubernetes (LFS158)",
    provider: "Linux Foundation",
    url: "https://training.linuxfoundation.org/training/introduction-to-kubernetes/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Dezessete capítulos com laboratório local: arquitetura, objetos, autenticação, serviços, volumes, configuração e entrada.",
    bestFor:
      "Quem quer um percurso contínuo em vez de páginas soltas, junto das etapas 7 e 8 ou antes da prova KCNA.",
    caveat:
      "O acesso dura 90 dias. Ensina entrada por Ingress; para projeto novo, estude também a Gateway API, que está nesta área.",
    topicIds: ["dv-cluster-por-dentro", "dv-servico-no-cluster", "dv-espaco-para-todos"],
  },
  {
    id: "dv-curso-sigstore-lfs182",
    kind: "curso",
    title: "Securing Your Software Supply Chain with Sigstore (LFS182)",
    provider: "Linux Foundation",
    url: "https://training.linuxfoundation.org/training/securing-your-software-supply-chain-with-sigstore-lfs182/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Assinar e conferir contêineres e commits com o Sigstore, entender certificado curto e registro público, e barrar no cluster o que não confere.",
    bestFor: "Quem terminou a etapa 5 e quer mais prática de assinatura sem chave guardada.",
    caveat:
      "O acesso dura 90 dias e a página cita ferramentas de 2024: um comando pode ter mudado de opção, então confira na documentação do Cosign.",
    topicIds: ["dv-origem-provada", "dv-cluster-cercado"],
  },
  {
    id: "dv-curso-prometheus-primeiros-passos",
    kind: "curso",
    title: "First steps with Prometheus",
    provider: "Projeto Prometheus",
    url: "https://prometheus.io/docs/introduction/first_steps/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Baixar e conferir o programa, configurar a primeira coleta, consultar, desenhar um gráfico e acrescentar um segundo alvo.",
    bestFor:
      "Quem quer ver uma métrica de verdade chegando antes de ligar os quatro serviços da etapa 9.",
    caveat:
      "Para antes das regras de alerta, da retenção e do cuidado com rótulos, que são a parte difícil do dia a dia.",
    topicIds: ["dv-metricas-de-muitos"],
  },
  {
    id: "dv-curso-opentelemetry-lfs148",
    kind: "curso",
    title: "Getting Started with OpenTelemetry (LFS148)",
    provider: "Linux Foundation",
    url: "https://training.linuxfoundation.org/training/getting-started-with-opentelemetry-lfs148/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Instrumentação automática e manual de rastro, métrica e registro, com laboratórios, e o Collector no meio do caminho.",
    bestFor:
      "Quem programa um pouco em Python ou Java e quer produzir os sinais, não só ler painel pronto.",
    caveat:
      "O acesso dura 90 dias. Os laboratórios pedem Docker, uns 4 GB de memória e 5 GB de disco; pare o cluster antes.",
    topicIds: ["dv-coletor-no-meio", "dv-rastro-entre-servicos"],
  },
  {
    id: "dv-curso-livros-de-sre",
    kind: "curso",
    title: "Livros de SRE do Google",
    provider: "Google",
    url: "https://sre.google/books/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Três livros abertos na página. O Workbook é o mais prático: metas, alertas por consumo, plantão, incidente, análise e canário.",
    bestFor:
      "Quem está nas etapas 11 e 12. Comece pelos capítulos de metas e de alertas do Workbook.",
    caveat:
      "Descreve uma empresa enorme: copie o raciocínio, não o tamanho das equipes. A segunda edição do primeiro livro só aparece à venda.",
    topicIds: [
      "dv-meta-e-orcamento",
      "dv-alerta-que-acorda",
      "dv-plantao-que-se-sustenta",
      "dv-analise-sem-culpa",
    ],
  },
  {
    id: "dv-curso-sre-classroom",
    kind: "curso",
    title: "SRE Classroom",
    provider: "Google",
    url: "https://sre.google/classroom/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Material de oficina para fazer em grupo: uma sobre indicadores e metas, duas sobre desenhar sistema grande com conta de capacidade.",
    bestFor:
      "Quem tem colegas para estudar junto ou vai enfrentar entrevista com desenho de sistema no quadro.",
    caveat:
      "Foi feito para ter alguém conduzindo. Sozinho, resolva no papel antes de abrir a solução, ou vira só leitura.",
    topicIds: [
      "dv-indicador-do-usuario",
      "dv-disponibilidade-em-cadeia",
      "dv-entrevista-de-devops",
    ],
  },
  {
    id: "dv-curso-kcna",
    kind: "certificacao",
    title: "Kubernetes and Cloud Native Associate (KCNA)",
    provider: "CNCF e Linux Foundation",
    url: "https://training.linuxfoundation.org/certification/kubernetes-cloud-native-associate/",
    lang: "en",
    cost: "pago",
    level: "base",
    focus:
      "Prova de múltipla escolha, em 90 minutos e com fiscal remoto, sobre fundamentos de Kubernetes, orquestração, entrega e arquitetura.",
    bestFor:
      "Quem procura a primeira vaga e quer um sinal de vocabulário comum, depois da etapa 7.",
    caveat:
      "Vale por dois anos e não prova que você conserta nada. Um laboratório que liga e volta mostra mais; se for escolher um, faça o laboratório.",
    topicIds: ["dv-quando-usar-cluster", "dv-cluster-por-dentro"],
  },
  {
    id: "dv-curso-cka",
    kind: "certificacao",
    title: "Certified Kubernetes Administrator (CKA)",
    provider: "CNCF e Linux Foundation",
    url: "https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Prova prática de duas horas na linha de comando. Diagnóstico é o maior peso, seguido de arquitetura e instalação do cluster.",
    bestFor:
      "Quem vai cuidar de cluster no trabalho e já resolve defeito plantado sem consultar resposta pronta.",
    caveat:
      "Vale por dois anos, e a versão cobrada acompanha as novas do Kubernetes: confira a página antes de marcar. Cobra velocidade, que só vem com treino.",
    topicIds: ["dv-investigar-no-cluster", "dv-atualizar-o-cluster", "dv-cluster-cercado"],
  },
  {
    id: "dv-curso-cgoa",
    kind: "certificacao",
    title: "Certified GitOps Associate (CGOA)",
    provider: "CNCF e Linux Foundation",
    url: "https://training.linuxfoundation.org/certification/certified-gitops-associate-cgoa/",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Prova de múltipla escolha, em 90 minutos, sobre princípios, termos, padrões e ferramentas de entrega por Git.",
    bestFor: "Quem já entrega por Git e trabalha em empresa que pede certificação por assunto.",
    caveat:
      "Vale por dois anos e cobra conceito, não operação. Antes de pagar, veja se as vagas que você quer citam esse nome.",
    topicIds: ["dv-entregar-por-git", "dv-voltar-em-minutos"],
  },
];
