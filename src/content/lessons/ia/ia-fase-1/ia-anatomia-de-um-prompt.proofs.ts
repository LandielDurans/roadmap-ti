import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "criterio-vira-teste": {
    accept: [
      { swap: [['"véspera"]', '"balde"]']] },
      { swap: [['"quinta", "9h", "15h", "véspera"', '"Quinta", "das 9h às 15h", "encha"']] },
    ],
    reject: [
      { why: "não cobra o que fazer antes", swap: [[', "véspera"', ""]] },
      { why: "não cobra o dia", swap: [['"quinta", ', ""]] },
      { why: "não cobra a hora em que a água para", swap: [['"9h", ', ""]] },
      { why: "não cobra a hora em que ela volta", swap: [['"15h", ', ""]] },
      { why: "deixa o limite em 500 palavras", swap: [["maximo = 60", "maximo = 500"]] },
      { why: "o limite fica uma palavra abaixo do pedido", swap: [["maximo = 60", "maximo = 59"]] },
      { why: "só muda o limite", swap: [['"quinta", "9h", "15h", "véspera"', '"água"']] },
      { why: "não aceita nem o aviso D", swap: [['"véspera"]', '"vespera"]']] },
      {
        why: "cobra uma palavra que um aviso bom pode não ter",
        swap: [['"véspera"]', '"véspera", "haverá"]']],
      },
    ],
  },
  "o-pedido-inteiro": {
    accept: [
      {
        answer: `Redija um aviso para os alunos da academia, de modo que ninguém dê com a cara na porta antiga.
O que mudou: a partir de 03/08 atendemos na Rua das Palmeiras, 210. Os planos são os mesmos.
Vaga para carro é assunto em aberto; não comente como se estivesse resolvido.
Use dois parágrafos curtos, já que boa parte do público passou dos 60 e lê no celular, com letra perfeitamente legível.
Vou aprovar se o endereço e a data aparecerem antes de qualquer outra coisa.
Caso alguma coisa esteja ambígua, pergunte antes de começar.`,
      },
      {
        answer: `Oi! Preciso de um texto de WhatsApp. Quem vai receber são os clientes da academia, muitos com mais de 60 anos, e eles têm de saber onde treinar a partir de três de agosto: Rua das Palmeiras, 210.
Nada muda nos planos. O estacionamento ainda não está confirmado, então diga que vamos avisar.
No máximo sessenta palavras, por isso vá direto ao endereço. Só serve se um aluno de 70 anos entender na primeira leitura.
Não invente telefone nem horário.`,
      },
      {
        answer: `Quero que você faça a mensagem de mudança da academia.

Leitores: alunos, a maioria acima de 60 anos, lendo no celular.
Depois de ler, a pessoa precisa saber o endereço novo e desde quando ele vale.
Dados: Rua das Palmeiras, 210; início em 3 de agosto; planos iguais.
Estacionamento: sem confirmação. Escreva "a confirmar" e não prometa que será gratuito.
Tamanho: cinco linhas, para caber na tela sem rolar.
Devolvo se houver informação que não está aqui ou se o endereço vier no fim.`,
      },
    ],
    reject: [
      {
        why: "escreve a mensagem aos alunos, com estacionamento garantido, e não o pedido",
        answer:
          "Olá, alunos! A academia mudou! A partir de 3 de agosto estamos na Rua das Palmeiras, 210, com estacionamento garantido para todos. Os planos continuam iguais, porque vocês merecem o melhor. Preparem-se para a novidade! Em três linhas: endereço novo, planos iguais e a mesma equipe. Está pronto para treinar? Se tiver dúvida, pergunte na recepção. Esperamos vocês com alegria e muita energia!",
      },
      {
        why: "elogia e pressiona em vez de dar limite e critério",
        answer:
          "Escreva uma mensagem incrível e muito profissional avisando os alunos que a academia mudou para a Rua das Palmeiras, 210 em 3 de agosto. Capriche, porque isso é muito importante para mim. Quero um texto curto, claro, moderno e envolvente, que todo mundo goste de ler e que mostre que somos a melhor academia do bairro. Fale também do estacionamento e dos planos, do jeito que achar melhor.",
      },
      {
        why: "a mensagem pronta, com as palavras do enunciado espalhadas",
        answer:
          "A academia comunica que a partir de 3 de agosto atende na Rua das Palmeiras, 210. Os planos não mudam. O estacionamento ainda não foi confirmado. Os alunos precisam chegar dez minutos antes, porque o acesso é novo. A recepção está pronta. Em caso de surgir dúvida, avise que você leu esta mensagem. São quatro frases simples, e o recado termina aqui, com um abraço da equipe inteira da academia.",
      },
      { why: "falta o endereço", swap: [["na Rua das Palmeiras, 210", "no endereço novo"]] },
      {
        why: "o limite não se mede",
        swap: [["de até 80 palavras, sem lista", "e bem curto, sem lista"]],
      },
      {
        why: "não diz como vai aceitar ou devolver",
        swap: [
          [
            `Pronto quando: a data e o endereço estão na primeira frase, a mensagem diz que os planos não mudam e não há nenhuma informação além das que estão aqui.
`,
            "",
          ],
        ],
      },
      {
        why: "promete a vaga que não foi confirmada",
        swap: [
          [
            "Não prometa vaga de estacionamento, porque ainda não temos resposta. Diga que avisaremos quando houver.",
            "Diga que o estacionamento é gratuito.",
          ],
        ],
      },
      {
        why: "não diz o que fazer quando faltar dado",
        swap: [
          [" Diga que avisaremos quando houver.", ""],
          ["\nSe algo estiver ambíguo, me pergunte antes de escrever.", ""],
        ],
      },
      {
        why: "nenhuma restrição vem com o motivo",
        answer: `Escreva a mensagem da academia aos alunos. Eles precisam saber o endereço novo: Rua das Palmeiras, 210, a partir de 3 de agosto. Os planos continuam iguais.
O estacionamento ainda não foi confirmado: avise que a resposta vem depois.
Use até 80 palavras e frases curtas, sem lista.
Pronto quando a data e o endereço estiverem na primeira frase. Se algo estiver ambíguo, me pergunte antes de escrever.`,
      },
      {
        why: "passa de 2.000 caracteres",
        swap: [
          [
            "- Os planos continuam iguais.\n",
            `- Os planos continuam iguais.
${"- Os planos continuam iguais.\n".repeat(60)}`,
          ],
        ],
      },
    ],
  },
};
