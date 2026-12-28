import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "pc-fase-0",
    order: 0,
    code: "SELO 0",
    title: "Pedir, conferir e proteger",
    short: "Pedir e conferir",
    description:
      "O mínimo para usar um assistente hoje sem se enrolar: pedido completo, dado pessoal fora, resposta lida com dúvida e a tarefa certa para o modelo. Vale sozinha, mesmo para quem parar aqui.",
    outcomes: [
      "Você escreve um pedido que outra pessoa atenderia sem perguntar nada.",
      "Você tira nome, número e segredo de um texto antes de colar, sem perder o que a tarefa precisa.",
      "Você marca, numa resposta, o que veio do material e o que precisa de conferência.",
      "Você reconhece a conta, a busca e a regra fixa que não deveriam ir para o modelo.",
    ],
    milestoneProjectIds: ["pc-p01-cinco-pedidos-da-semana"],
  },
  {
    id: "pc-fase-1",
    order: 1,
    code: "SELO 1",
    title: "Escrever o pedido como especificação",
    short: "Especificação",
    description:
      "Trocar impressão por critério: quem lê, o que conta como pronto, o que fazer no caso estranho, qual regra vence e quando o modelo deve perguntar.",
    outcomes: [
      "Você troca “claro e profissional” por critérios que outra pessoa consegue conferir.",
      "Você prevê o caso vazio, o incompleto e o fora do assunto, com a resposta de cada um.",
      "Você acha duas regras que se contradizem e escreve qual delas vence.",
      "Você decide com um teste se o papel e a regra extra mudam alguma coisa.",
    ],
    milestoneProjectIds: ["pc-p02-respostas-de-atendimento"],
  },
  {
    id: "pc-fase-2",
    order: 2,
    code: "SELO 2",
    title: "Ensinar por exemplo, ordem e molde",
    short: "Exemplos e molde",
    description:
      "O que o modelo copia dos exemplos, como separar instrução de material, o que vem primeiro e como desenhar a resposta antes de pedir.",
    outcomes: [
      "Você escolhe exemplos que passam a regra sem vazar o assunto para a resposta.",
      "Você separa instrução, material e pergunta de um jeito que não se confunde.",
      "Você desenha o molde da resposta, com lugar para o que falta e para a dúvida.",
      "Você cola a resposta na planilha e confere linhas e totais.",
    ],
    milestoneProjectIds: ["pc-p02-respostas-de-atendimento"],
  },
  {
    id: "pc-fase-3",
    order: 3,
    code: "SELO 3",
    title: "Dividir a tarefa e conferir a resposta",
    short: "Dividir e conferir",
    description:
      "Cortar o trabalho onde existe algo a conferir, exigir o trecho que sustenta a frase e verificar sem perguntar ao modelo se ele tem certeza.",
    outcomes: [
      "Você divide uma tarefa grande em etapas com ponto de conferência.",
      "Você pede o trecho de cada afirmação e diz se ele sustenta mesmo a frase.",
      "Você confere uma resposta com perguntas feitas fora da conversa que a gerou.",
      "Você reescreve uma pergunta que empurrava a resposta.",
    ],
    milestoneProjectIds: ["pc-p03-checagem-de-um-texto"],
  },
  {
    id: "pc-fase-4",
    order: 4,
    code: "SELO 4",
    title: "Escolher o que cabe na janela",
    short: "Janela de contexto",
    description:
      "A janela é espaço limitado e atenção dividida: fazer a conta, testar o que se perde no meio, tirar o que atrapalha e montar uma ficha que passa numa prova.",
    outcomes: [
      "Você faz a tabela do que ocupa a janela e reserva espaço para a resposta.",
      "Você testa se o modelo encontra uma informação no começo, no meio e no fim do seu documento.",
      "Você corta contexto por peça e mostra que a resposta não piorou.",
      "Você monta a ficha de um projeto que responde dez perguntas numa conversa nova.",
    ],
    milestoneProjectIds: ["pc-p04-ficha-que-passa-na-prova"],
  },
  {
    id: "pc-fase-5",
    order: 5,
    code: "SELO 5",
    title: "Trabalhar com documento longo e busca",
    short: "Documentos e busca",
    description:
      "Preparar o arquivo, extrair sem pular linha, resumir para quem decide e transformar dúvida em consulta, com cada fonte aberta por você.",
    outcomes: [
      "Você descobre se um PDF tem texto ou só imagem e o conserta antes de usar.",
      "Você extrai uma tabela de um documento longo e prova que não falta linha.",
      "Você escreve um resumo que preserva prazo, valor e exceção.",
      "Você entrega uma pesquisa com a situação de cada fonte.",
    ],
    milestoneProjectIds: ["pc-p05-dossie-de-documento-publico"],
  },
  {
    id: "pc-fase-6",
    order: 6,
    code: "SELO 6",
    title: "Manter instrução, conversa e memória",
    short: "Conversa e memória",
    description:
      "A instrução que vale sempre, quem manda quando duas discordam, a hora de abrir conversa nova, o que passa adiante e o que merece ser lembrado.",
    outcomes: [
      "Você escreve uma instrução fixa que funciona em situação que não previu.",
      "Você percebe pelos sinais que a conversa se perdeu e recomeça sem perder o trabalho.",
      "Você escreve um resumo de passagem que passa na prova das cinco perguntas.",
      "Você monta um assistente que recusa, encaminha e diz que é IA.",
    ],
    milestoneProjectIds: ["pc-p06-assistente-de-uma-tarefa"],
  },
  {
    id: "pc-fase-7",
    order: 7,
    code: "SELO 7",
    title: "Usar imagem, áudio e arquivo",
    short: "Imagem e áudio",
    description:
      "Perguntar sobre foto, tirar dado de formulário, descrever para quem não vê, virar áudio em ata, pedir imagem e guardar a prova de como foi feita.",
    outcomes: [
      "Você sabe que tipo de pergunta sobre imagem costuma dar errado e como conferir.",
      "Você escreve descrição de imagem pela função que ela tem na página.",
      "Você entrega uma ata com decisão, responsável e prazo, sem inventar quem falou.",
      "Você pede uma imagem com finalidade e critério, e guarda a procedência.",
    ],
    milestoneProjectIds: ["pc-p07-acervo-que-todos-usam"],
  },
  {
    id: "pc-fase-8",
    order: 8,
    code: "SELO 8",
    title: "Cuidar da língua, do tom e das pessoas",
    short: "Língua, tom e pessoas",
    description:
      "Português do Brasil sem cara de tradução, linguagem simples com prova, voz de uma casa, estereótipo, direitos e a regra de cada profissão.",
    outcomes: [
      "Você reconhece português traduzido e conserta pela instrução.",
      "Você reescreve um comunicado em linguagem simples e prova que o direito não mudou.",
      "Você faz o teste de troca e aponta onde apareceu estereótipo.",
      "Você sabe o que a norma da sua profissão pede e escreve uma página de uso para a equipe.",
    ],
    milestoneProjectIds: ["pc-p08-carta-em-linguagem-simples"],
  },
  {
    id: "pc-fase-9",
    order: 9,
    code: "SELO 9",
    title: "Testar o prompt antes de confiar",
    short: "Teste do prompt",
    description:
      "Casos que cobrem o que pode falhar, ficha de nota, rodada anotada e uma conta honesta para dizer se a versão nova é melhor. Tudo em papel ou planilha.",
    outcomes: [
      "Você monta vinte casos e diz o que cada um cobre.",
      "Você cria uma ficha que duas pessoas preenchem quase igual.",
      "Você compara duas versões e sabe dizer quando a diferença pode ser sorte.",
      "Você acha a linha do prompt que causa o erro.",
    ],
    milestoneProjectIds: ["pc-p09-duas-versoes-e-um-placar"],
  },
  {
    id: "pc-fase-10",
    order: 10,
    code: "SELO 10",
    title: "Montar, conferir e comparar com Python",
    short: "Python de apoio",
    description:
      "Python do zero, só com texto: molde com campos, regras de conferência, citação verificada e placar de versões. É a única fase com código e pode ser pulada.",
    outcomes: [
      "Você monta um prompt a partir de um arquivo e para quando falta um campo.",
      "Você confere vinte respostas com regras e recebe o motivo de cada reprovação.",
      "Você descobre por código uma citação que não existe no original.",
      "Você gera um placar de versões com a lista do que piorou.",
    ],
    milestoneProjectIds: ["pc-p09-duas-versoes-e-um-placar"],
  },
  {
    id: "pc-fase-11",
    order: 11,
    code: "SELO 11",
    title: "Instruir agentes e desconfiar do que vem de fora",
    short: "Agentes e defesa",
    description:
      "Texto que faz o modelo escolher a ferramenta certa, ordem de serviço para agente, instrução escondida em conteúdo recebido e ataque ao próprio prompt.",
    outcomes: [
      "Você descreve duas ferramentas parecidas e o modelo escolhe a certa.",
      "Você escreve o briefing de um agente com estado final, parada e devolução.",
      "Você reconhece uma ordem plantada num documento e sabe o que fazer.",
      "Você ataca o próprio assistente e conserta no lugar certo.",
    ],
    milestoneProjectIds: ["pc-p10-ataque-ao-proprio-assistente"],
  },
  {
    id: "pc-fase-12",
    order: 12,
    code: "SELO 12",
    title: "Manter prompts em equipe e mostrar o trabalho",
    short: "Equipe e carreira",
    description:
      "Prompt com dono, versão e volta, revisão entre colegas, biblioteca que se acha, mudança de modelo e o caso que prova o seu trabalho.",
    outcomes: [
      "Você volta para a versão anterior de um prompt em um passo e sabe por que ela mudou.",
      "Você revisa o prompt de outra pessoa apontando trecho, problema e sugestão.",
      "Você leva um prompt para outra família de modelo com os mesmos casos e a mesma ficha.",
      "Você apresenta um caso com número, limite e o que deu errado.",
    ],
    milestoneProjectIds: ["pc-p11-mudanca-de-familia", "pc-p12-um-prompt-em-uso-por-um-mes"],
  },
];
