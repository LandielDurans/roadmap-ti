import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "recorte-em-volta": {
    accept: [
      {
        answer: `margem_documento, margem_horario = 2, 3

mostrar("Horário", recortar("portões", margem_horario))
mostrar("Documento", recortar("documento digital", margem_documento))
`,
      },
    ],
    reject: [
      {
        why: "o recorte do documento para antes da exceção",
        swap: [["margem_documento = 2", "margem_documento = 1"]],
      },
      {
        why: "o recorte do documento não para quando a exceção aparece",
        swap: [["margem_documento = 2", "margem_documento = 3"]],
      },
      {
        why: "o recorte do horário para antes da linha do relógio",
        swap: [["margem_horario = 3", "margem_horario = 2"]],
      },
      {
        why: "o recorte do horário leva uma linha a mais",
        swap: [["margem_horario = 3", "margem_horario = 4"]],
      },
      {
        why: "a preguiça de pedir o edital inteiro",
        swap: [
          ["margem_documento = 2", "margem_documento = 9"],
          ["margem_horario = 3", "margem_horario = 9"],
        ],
      },
    ],
  },
  "escreva-a-passagem": {
    accept: [
      {
        answer: `Meta: acabar a cozinha.
Piso: cinza. O branco encarde.
Bancada: 2,40 m (trena).
Fogão: uns 76 cm, é palpite meu.
Fio pela laje: tentamos, impossível.
Ainda em aberto: a torneira. Sugira só o que cabe nisso e me pergunte o resto.
Não reabrir a conversa sobre o piso.`,
      },
      {
        answer: `Quero finalizar a reforma da cozinha nesta conversa.
- Piso cinza já decidido, por causa das manchas no branco
- Bancada medida: 2,40 m
- Fogão com 76 cm? Medir antes de comprar qualquer coisa
- A ideia de levar o fio pela laje foi descartada depois de tentarmos
- O próximo passo é a torneira`,
      },
      {
        answer: `Estamos na reta final da cozinha e precisamos escolher a torneira.
Decisão tomada: piso na cor cinza, já que o branco mancha.
Medida conferida: bancada de 2,40 m.
Estimativa: fogão de 76 cm, valor incerto, acho que é isso.
Laje: o eletricista tentou passar o fio e não conseguiu.`,
      },
    ],
    reject: [
      {
        why: "os 76 cm viraram medida, e a dúvida foi parar em outra linha",
        answer: `Objetivo: terminar a cozinha.
Decidido: piso cinza, porque o branco mancha.
Fato: a bancada tem 2,40 m, medida com trena.
Fato: o fogão tem 76 cm, medido.
Tentado: fio pela laje, não deu.
A confirmar: o modelo da torneira.
Tudo certo para continuar a conversa nova a partir daqui.`,
      },
      {
        why: "motivo inventado, medida arredondada e a laje como se tivesse dado certo",
        answer: `Objetivo: escolher a torneira da cozinha e fechar a reforma, que está quase pronta.
Piso cinza decidido porque é mais bonito.
A bancada tem uns 2 metros e meio, medida com trena.
O fogão talvez tenha 76 cm, não medi.
A laje está boa e o fio passa por ela sem problema nenhum, segundo o vizinho.`,
      },
      {
        why: "não começa pelo objetivo",
        swap: [["Objetivo: terminar as escolhas da reforma da cozinha.\n", ""]],
      },
      { why: "a decisão está sem o motivo", swap: [["cinza, porque o branco mancha", "cinza"]] },
      {
        why: "arredonda a medida da bancada",
        swap: [["2,40 m, medida com trena", "uns 2,5 m, medida com trena"]],
      },
      { why: "não diz de onde veio a medida", swap: [["2,40 m, medida com trena", "2,40 m"]] },
      {
        why: "os 76 cm aparecem como certeza",
        swap: [
          [
            "A confirmar: o fogão teria 76 cm. Ninguém mediu ainda, então nada depende desse número.",
            "Fato: o fogão tem 76 cm.",
          ],
        ],
      },
      {
        why: "esquece a tentativa da laje",
        swap: [
          [
            `Tentado sem sucesso: passar o fio pela laje. Não sugerir de novo.
`,
            "",
          ],
        ],
      },
      {
        why: "esquece a torneira",
        swap: [
          [
            "Pendente: escolher a torneira. É o próximo passo, junto com medir o fogão.",
            "Próximo passo: medir o fogão com calma no sábado.",
          ],
        ],
      },
      {
        why: "passa de meia página",
        swap: [
          ["Não sugerir de novo.", `Não sugerir de novo.${" Não sugerir de novo.".repeat(50)}`],
        ],
      },
    ],
  },
};
