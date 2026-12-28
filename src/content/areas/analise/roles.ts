import type { Role } from "@/domain/content";

// O nome do cargo varia muito entre empresas: compare o que a vaga pede para fazer, não o título.
export const ROLES: Role[] = [
  {
    id: "an-analista-junior",
    name: "Pessoa Analista de Dados Júnior",
    tag: "Porta de entrada",
    description:
      "Atende pedidos, mantém relatórios que já existem e aprende a perguntar antes de calcular. Trabalha com planilha e consultas de leitura, com alguém que revisa.",
    coreTopicIds: [
      "an-pergunta-que-se-responde",
      "an-tabela-dinamica",
      "an-fracao-em-sql",
      "an-diario-de-limpeza",
    ],
    portfolioProjectIds: ["an-p02-fechamento-do-mes", "an-p03-caderno-de-consultas"],
    entryTips: [
      "Mostre uma conta com a conferência ao lado e conte o que ela já acusou.",
      "Treine dizer, antes de calcular, o que entra em cima e embaixo de uma taxa.",
      "Pergunte na entrevista quem revisa o número e de onde vêm os pedidos.",
    ],
  },
  {
    id: "an-analista-de-dados",
    name: "Pessoa Analista de Dados",
    tag: "Papel central",
    description:
      "Responde a perguntas de uma área com conta conferida, limite dito e recomendação. Decide o que vale a pena calcular e quando um número não sustenta a conversa.",
    coreTopicIds: [
      "an-abrir-o-numero",
      "an-relatorio-que-se-refaz",
      "an-intervalo",
      "an-da-analise-a-recomendacao",
    ],
    portfolioProjectIds: ["an-p05-retrato-de-um-servico", "an-p08-relatorio-de-todo-mes"],
    entryTips: [
      "Leve um caso em que o total e as partes discordavam e explique como decidiu qual mostrar.",
      "Tenha um erro seu verdadeiro para contar, com o sintoma e a conferência que ficou.",
      "Pergunte que decisão recente saiu de uma análise da equipe.",
    ],
  },
  {
    id: "an-analista-de-bi",
    name: "Pessoa Analista de BI",
    tag: "Painel",
    description:
      "Define indicadores, modela as tabelas por trás deles e mantém painéis que alguém usa de fato, incluindo desligar os que perderam a razão de existir.",
    coreTopicIds: [
      "an-ficha-do-indicador",
      "an-modelo-do-painel",
      "an-painel-de-uma-reuniao",
      "an-painel-no-ar",
    ],
    portfolioProjectIds: ["an-p07-painel-de-uma-reuniao"],
    entryTips: [
      "Mostre uma ficha de indicador antes da tela: ela prova que você sabe o que o número conta.",
      "Se a vaga pede Power BI ou outra ferramenta, diga o que praticou e o que só leu.",
      "Pergunte quantos painéis existem e quantos alguém abriu no último mês.",
    ],
  },
  {
    id: "an-analista-de-produto",
    name: "Pessoa Analista de Produto",
    tag: "Produto",
    description:
      "Escreve o plano de medição, lê funil e turma, investiga queda e desenha experimento junto de quem faz o produto.",
    coreTopicIds: [
      "an-evento-e-plano-de-medicao",
      "an-retencao-por-turma",
      "an-o-numero-caiu-ontem",
      "an-ler-o-resultado",
    ],
    portfolioProjectIds: ["an-p10-por-que-nao-voltam", "an-p11-experimento-do-lembrete"],
    entryTips: [
      "Apresente um plano de experimento datado antes do resultado e a regra que você cumpriu.",
      "Treine em voz alta o caso de um número que caiu, começando pelo dado e pela definição.",
      "Diga sempre que o exemplo é simulado, quando for.",
    ],
  },
  {
    id: "an-analista-de-operacoes",
    name: "Pessoa Analista de Operações ou de Negócio",
    tag: "Operação",
    description:
      "Acha onde o processo trava, mede quanto demora e varia e acompanha se a mudança combinada fez diferença.",
    coreTopicIds: [
      "an-espalhamento",
      "an-meta-e-faixa-normal",
      "an-quando-nao-da-para-sortear",
      "an-receber-um-pedido",
    ],
    portfolioProjectIds: ["an-p02-fechamento-do-mes", "an-p05-retrato-de-um-servico"],
    entryTips: [
      "Conte um problema de rotina pelo tempo ou pela fila, com o percentil e não só a média.",
      "Mostre como separou variação comum de mudança antes de propor ação.",
      "Pergunte quem pode agir sobre o que a análise mostrar.",
    ],
  },
  {
    id: "an-analista-de-pesquisa",
    name: "Pessoa Analista de Pesquisa",
    tag: "Pesquisa",
    description:
      "Desenha questionário e amostra, cuida de quem não respondeu e relata o resultado com a margem e o alcance dele.",
    coreTopicIds: [
      "an-amostra-e-ausentes",
      "an-ouvir-com-questionario",
      "an-causa-sem-pressa",
      "an-relatorio-de-uma-pagina",
    ],
    portfolioProjectIds: ["an-p09-pesquisa-com-folga"],
    entryTips: [
      "Leve as duas redações de uma pergunta e explique por que descartou uma.",
      "Diga quem ficou de fora da sua amostra antes que perguntem.",
      "Pergunte como a equipe pede consentimento e por quanto tempo guarda as respostas.",
    ],
  },
  {
    id: "an-dados-no-servico-publico",
    name: "Pessoa Analista de Dados no Serviço Público ou em Organização Social",
    tag: "Dado aberto",
    description:
      "Explica um serviço à população com dado publicado, compara lugares sem enganar e cuida para que nenhum resumo exponha alguém.",
    coreTopicIds: [
      "an-dados-abertos",
      "an-comparar-tamanhos-diferentes",
      "an-mapa-sem-armadilha",
      "an-grupo-pequeno",
    ],
    portfolioProjectIds: ["an-p04-arquivo-sujo", "an-p05-retrato-de-um-servico"],
    entryTips: [
      "Publique um caso com licença citada e o que o dado não permite afirmar.",
      "Leia o edital ou o termo da vaga: a forma de entrada muda entre órgão público e organização.",
      "Mostre um texto que alguém sem formação em números entendeu, e como você testou.",
    ],
  },
];
