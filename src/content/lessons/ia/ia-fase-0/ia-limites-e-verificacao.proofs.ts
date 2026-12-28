import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-preco-do-chute": {
    accept: [{ answer: "32" }],
    reject: [
      { why: "responde os acertos em vez dos erros", answer: "8" },
      { why: "conta as 40 como erradas", answer: "40" },
    ],
  },
  "a-conclusao-ja-veio": {
    accept: [{ answer: ["5", "1", "3"] }],
    reject: [
      { why: "deixa passar a encomenda da linha 5", answer: ["1", "3"] },
      { why: "acusa a pergunta que pede os dois lados", answer: ["1", "3", "5", "6"] },
      { why: "acusa a que só pergunta se a chuva existe", answer: ["1", "2", "3"] },
    ],
  },
  "o-pedido-da-placa": {
    accept: [
      {
        answer: `Baseie-se unicamente no relatório para escrever a placa.
Dado que não aparece ali vira "não consta".
Ao lado de cada fato, ponha a passagem de onde ele veio.
Afirmação sem passagem sai do texto.`,
      },
      {
        answer: `Use somente as informações do documento colado aqui embaixo para montar a placa.
Para cada fato, mostre a frase original de onde ele saiu.
Quando faltar um dado, escreva "sem informação" em vez de completar.
Frase sem comprovação deve ser removida.`,
      },
      {
        answer: `Texto de placa, 3 linhas. Tudo tem que vir do relatório, não acrescente nada de fora.
Coloque entre aspas o pedaço que prova cada data e cada nome.
Se não achar, diga que não achou.
O que ficar sem prova você corta.`,
      },
      {
        answer: `Você vai escrever a placa da estação com base no material abaixo, e em nada mais.
1. Primeiro cite os trechos que vai usar.
2. Não há problema em responder que o material não menciona o autor do projeto.
3. Só depois escreva a placa, e deixe fora dela qualquer afirmação que não esteja nos trechos.`,
      },
    ],
    reject: [
      {
        why: "não limita à fonte",
        answer: `Escreva a placa da estação com até 40 palavras.
Se não souber algo, escreva: não consta.
Copie o trecho que sustenta cada fato.
Retire a frase que não tiver apoio.`,
      },
      {
        why: "não diz o que fazer quando falta o dado",
        answer: `Escreva a placa usando só o relatório abaixo.
Copie o trecho que sustenta cada data e cada nome.
Depois releia e corte o excesso.`,
      },
      {
        why: "não pede o trecho",
        answer: `Escreva a placa usando só o relatório abaixo.
Se ele não informa algo, escreva: não consta.
Retire toda frase duvidosa.`,
      },
      {
        why: "não diz o destino da frase sem apoio",
        answer: `Escreva a placa usando só o relatório abaixo.
Se ele não informa algo, avise.
Copie entre aspas a passagem que sustenta cada fato.`,
      },
      {
        why: "só pede capricho",
        answer: "Escreva um texto muito bonito e correto para a placa da estação, sem erros.",
      },
    ],
  },
  "procure-ao-pe-da-letra": {
    accept: [
      {
        swap: [
          ['aberta ao público em 14 de março de 1909"', '14 de março de 1909"'],
          ['"doado por Ana Lacerda"', '"O relógio da fachada foi doado por Ana Lacerda."'],
          ['"galpão que pegou fogo em 1907"', '"pegou fogo em 1907"'],
        ],
      },
    ],
    reject: [
      {
        why: "copia só o ano, que não prova a abertura",
        swap: [['"aberta ao público em 14 de março de 1909"', '"1909"']],
      },
      {
        why: "inventa apoio para o engenheiro",
        swap: [
          ['"teve um engenheiro": ""', '"teve um engenheiro": "O prédio substituiu um galpão"'],
        ],
      },
      {
        why: "usa a palavra da IA em vez da palavra do relatório",
        swap: [['"galpão que pegou fogo em 1907"', '"galpão que sofreu um incêndio em 1907"']],
      },
      {
        why: "o trecho do relógio não traz quem doou",
        swap: [['"doado por Ana Lacerda"', '"O relógio da fachada foi"']],
      },
      {
        why: "marca tudo como não encontrado",
        swap: [
          ['"aberta ao público em 14 de março de 1909"', '""'],
          ['"doado por Ana Lacerda"', '""'],
          ['"galpão que pegou fogo em 1907"', '""'],
        ],
      },
      {
        why: "muda o relatório para a afirmação passar",
        swap: [
          ['"galpão que pegou fogo em 1907"', '"fogo e incêndio em 1907"'],
          ["um galpão que pegou fogo em 1907.", "um galpão com fogo e incêndio em 1907."],
        ],
      },
    ],
  },
  "a-planilha-que-concorda": {
    accept: [{ swap: [['"refutado"', '"Refutado"']] }],
    reject: [
      { why: "inventa um nome que a planilha não tem", swap: [['["passageiros"]', '["pessoas"]']] },
      { why: "continua somando a carga", swap: [['["passageiros"]', '["passageiros", "carga"]']] },
      { why: "conta só a carga", swap: [['["passageiros"]', '["carga"]']] },
      { why: "conserta a conta e mantém o veredito", swap: [['"refutado"', '"confirmado"']] },
      {
        why: "a planilha tem o dado, então há resposta",
        swap: [['"refutado"', '"não encontrado"']],
      },
      {
        why: "muda o dado para a frase ficar verdadeira",
        swap: [['(1912, "passageiros", 6240)', '(1912, "passageiros", 8320)']],
      },
    ],
  },
  "antes-de-publicar": {
    accept: [{ answer: ["2", "6", "7"] }],
    reject: [
      { why: "não nota que 15 ficou do lado errado do limite", answer: ["6", "7"] },
      { why: "reprova uma paráfrase fiel", answer: ["1", "2", "6", "7"] },
      { why: "reprova a conta certa e poupa a causa inventada", answer: ["2", "5", "7"] },
    ],
  },
};
