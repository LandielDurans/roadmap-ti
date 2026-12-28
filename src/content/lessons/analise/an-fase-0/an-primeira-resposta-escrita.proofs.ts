import type { LessonProofs } from "../../proofs";
import { formulas } from "../planilha";

export const proofs: LessonProofs = {
  "um-em-cada-quantos": {
    accept: [{ answer: "5" }, { answer: "5,0" }],
    reject: [
      { why: "cortou em vez de arredondar", answer: "4" },
      { why: "deu a porcentagem", answer: "20" },
      { why: "não arredondou", answer: "4,94" },
    ],
  },
  "o-que-sai-da-mensagem": {
    accept: [{ answer: ["7", "6", "4", "2"] }],
    reject: [
      { why: "deixou a decimal", answer: ["2", "4", "6"] },
      { why: "cortou a comparação", answer: ["2", "3", "4", "6", "7"] },
      { why: "cortou o que entrou na conta", answer: ["2", "4", "5", "6", "7"] },
    ],
  },
  "cole-o-numero": {
    accept: [
      { answer: formulas('B4: =CONCATENAR("Foram ";C2;" recusas em ";B2;" pedidos de ";A2;".")') },
      { answer: formulas('b4: = "Foram " & c2 & " recusas em " & b2 & " pedidos de " & a2') },
      { answer: formulas('B4: =A2&": "&C2&" recusas em "&B2&" pedidos"') },
      { answer: formulas('B4: ="De "&$B$2&" pedidos de "&$A$2&", "&$C$2&" recusados."') },
    ],
    reject: [
      {
        why: "trocou recusas e pedidos",
        answer: formulas(`B4: ="Foram "&B2&" recusas em "&C2&" pedidos de "&A2&"."`),
      },
      {
        why: "digitou a frase",
        answer: formulas("B4: Foram 9 recusas em 60 pedidos de extensão."),
      },
      {
        why: "deixou o nome da ferramenta fixo",
        answer: formulas('B4: ="Foram "&C2&" recusas em "&B2&" pedidos de extensão."'),
      },
      {
        why: "esqueceu os espaços",
        answer: formulas('B4: ="Foram"&C2&"recusas em"&B2&"pedidos de"&A2&"."'),
      },
      {
        why: "deixou um endereço entre aspas",
        answer: formulas('B4: ="Foram "&C2&" recusas em B2 pedidos de "&A2&"."'),
      },
      {
        why: "esqueceu o `&`",
        answer: formulas('B4: ="Foram "C2" recusas em "B2" pedidos de "A2'),
      },
    ],
  },
  "a-mensagem-do-mirante": {
    accept: [
      {
        swap: [
          [
            "O Centro tem uma lixadeira parada: sugiro trazê-la na primeira semana de abril e contar de novo no fim do mês.",
            "Sugiro pedir a lixadeira parada do Centro e rever em maio.",
          ],
        ],
      },
      {
        swap: [
          [
            "O Centro tem uma lixadeira parada: sugiro trazê-la na primeira semana de abril e contar de novo no fim do mês.",
            "Vamos trocar com o Centro e ver o número de abril.",
          ],
        ],
      },
      {
        swap: [
          [
            "O Centro tem uma lixadeira parada: sugiro trazê-la na primeira semana de abril e contar de novo no fim do mês.",
            "Que tal dividir a do Centro com o Mirante até maio e contar de novo?",
          ],
        ],
      },
      {
        swap: [
          [
            "O Centro tem uma lixadeira parada: sugiro trazê-la na primeira semana de abril e contar de novo no fim do mês.",
            "Peço que o Centro envie a dele; voltamos a contar no próximo mês.",
          ],
        ],
      },
      {
        swap: [
          [
            "Quem nem chegou a pedir não aparece, então a falta real pode ser maior.",
            "Esse número só conta quem pediu.",
          ],
        ],
      },
      {
        swap: [
          [
            "Quem nem chegou a pedir não aparece, então a falta real pode ser maior.",
            "Quem já sabia da falta e não fez pedido fica fora da conta.",
          ],
        ],
      },
      {
        swap: [
          [
            "Quem nem chegou a pedir não aparece, então a falta real pode ser maior.",
            "Falta contar quem foi embora sem perguntar.",
          ],
        ],
      },
      {
        answer:
          "Mirante: três em cada dez pedidos de lixadeira ficaram sem em março. Em fevereiro eram dois em cada dez. Quem desistiu antes de pedir não entra na conta. Dá para buscar a que está sem uso no Centro esta semana e olhar o caderno de novo em maio.",
      },
      {
        answer:
          "Bom dia! Dos 40 pedidos de lixadeira de março, 12 não foram atendidos (no mês passado, 7 de 35). Só contamos o que foi anotado; as pessoas que não pediram porque sabiam da falta ficaram de fora. Proposta: usar a lixadeira do Centro em abril. Dia 30 a gente conta outra vez.",
      },
      {
        answer:
          "A falta de lixadeira no Mirante subiu de 20% para 30% dos pedidos entre fevereiro e março (12 de 40). O caderno não mostra quem deixou de pedir. Se a direção concordar, o Centro empresta a dele, e em junho voltamos a contar.",
      },
      {
        answer:
          "Oi, tudo bem? Faltou lixadeira no Mirante em 12 pedidos de 40, em março. Em fevereiro, de 35 pedidos, 7 ficaram sem. Não temos registro de quem nem tentou. Sugiro passar a lixadeira parada do Centro para aí e rever o número daqui a um mês.",
      },
      {
        // As frases das próprias correções, coladas.
        answer:
          "Ficaram sem 12 de 40 pedidos. É de março, e em fevereiro foram 7 de 35. Quem nem chegou a pedir não está anotado. O passo é trazer a lixadeira que está sem uso no Centro e contar de novo em abril.",
      },
      {
        swap: [
          [
            "Quem nem chegou a pedir não aparece, então a falta real pode ser maior.",
            "Não sabemos quantos viram a prateleira vazia e foram embora.",
          ],
        ],
      },
      {
        swap: [
          [
            "sugiro trazê-la na primeira semana de abril e contar de novo no fim do mês.",
            "vamos levá-la ao Mirante e olhar de novo no fim do mês.",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "contou quem saiu, sem dizer o que não se sabe",
        swap: [
          [
            "Quem nem chegou a pedir não aparece, então a falta real pode ser maior.",
            "Os 12 foram embora sem lixadeira.",
          ],
        ],
      },
      {
        why: "não disse o limite",
        swap: [
          ["ficaram sem", "não foram atendidos"],
          ["Quem nem chegou a pedir não aparece, então a falta real pode ser maior. ", ""],
        ],
      },
      {
        why: "narrou, sem propor nada",
        swap: [
          [
            "O Centro tem uma lixadeira parada: sugiro trazê-la na primeira semana de abril e contar de novo no fim do mês.",
            "Os 12 não pegaram a ferramenta nem no dia 31.",
          ],
        ],
      },
      {
        why: "colou as anotações",
        answer:
          "- pedidos de lixadeira em março: 40\n- ficaram sem: 12\n- em fevereiro: 7 de 35\n- quem nem chegou a pedir não está anotado\n- o Centro tem uma lixadeira que ninguém usa",
      },
      {
        why: "contou o que fez antes de dar o número",
        swap: [["Em março, 12 dos 40", "Analisei o caderno inteiro. Em março, 12 dos 40"]],
      },
      {
        why: "não comparou",
        swap: [[", contra 7 de 35 em fevereiro", ""]],
      },
      {
        why: "citou fevereiro sem o número",
        swap: [["contra 7 de 35 em fevereiro", "bem pior que fevereiro"]],
      },
      {
        why: "trocou o limite por desculpa",
        swap: [
          [
            "Quem nem chegou a pedir não aparece, então a falta real pode ser maior.",
            "São dados preliminares, posso ter errado.",
          ],
        ],
      },
      {
        why: "parou no diagnóstico",
        swap: [
          [
            "O Centro tem uma lixadeira parada: sugiro trazê-la na primeira semana de abril e contar de novo no fim do mês.",
            "É uma situação que merece atenção.",
          ],
        ],
      },
      {
        why: "deu a parte sem o número",
        swap: [["12 dos 40 pedidos", "muitos pedidos"]],
      },
    ],
  },
  "frase-que-se-refaz": {
    accept: [
      {
        answer: formulas(
          'B5: ="A taxa de atraso foi de "&ARRED(100*B2/C2;1)&"% em "&A2&" para "&ARRED(100*B3/C3;1)&"% em "&A3&", com "&B3&" atrasos em "&C3&" devoluções."',
        ),
      },
      {
        answer: formulas(
          'D2 até D3: =ARRED(B2/C2*100;1)\nB5: =A3&": "&D3&"% ("&B3&"/"&C3&"). "&A2&": "&D2&"%."',
        ),
      },
      {
        answer: formulas(
          'B5: =CONCATENAR("Em ";A3;" atrasaram ";TEXTO(B3/C3;"0,0%");", ou ";B3;" de ";C3;". Em ";A2;", ";TEXTO(B2/C2;"0,0%");".")',
        ),
      },
      {
        answer: formulas(
          'b5: = "Em " & a3 & ", " & round(b3/c3*100;1) & " por cento (" & b3 & " em " & c3 & "), contra " & round(b2/c2*100;1) & " por cento em " & a2',
        ),
      },
      {
        answer: formulas(
          'B5: ="Em "&A3&", "&ARRED(B3/C3;3)*100&"% ("&B3&" de "&C3&"); em "&A2&", "&ARRED(B2/C2;3)*100&"%."',
        ),
      },
    ],
    reject: [
      {
        why: "digitou a frase",
        answer: formulas(
          "B5: Em março, 10% das devoluções atrasaram (30 de 300); em fevereiro foram 8%.",
        ),
      },
      {
        why: "não deu a base",
        answer: formulas(
          'B5: ="Em "&A3&", "&ARRED(B3/C3*100;1)&"% atrasaram; em "&A2&", "&ARRED(B2/C2*100;1)&"%."',
        ),
      },
      {
        why: "não comparou",
        answer: formulas('B5: ="Em "&A3&", "&ARRED(B3/C3*100;1)&"% atrasaram ("&B3&" de "&C3&")."'),
      },
      {
        why: "não arredondou",
        answer: formulas(
          'B5: ="Em "&A3&", "&B3/C3*100&"% ("&B3&" de "&C3&"); em "&A2&" "&B2/C2*100&"%."',
        ),
      },
      {
        why: "deixou os meses fixos",
        answer: formulas(
          'B5: ="Em março, "&ARRED(B3/C3*100;1)&"% ("&B3&" de "&C3&"); em fevereiro "&ARRED(B2/C2*100;1)&"%."',
        ),
      },
      {
        why: "deu a taxa como fração",
        answer: formulas(
          'B5: ="Em "&A3&", "&ARRED(B3/C3;1)&" ("&B3&" de "&C3&"); em "&A2&" "&ARRED(B2/C2;1)&"."',
        ),
      },
      {
        why: "arredondou sem casa decimal",
        answer: formulas(
          'B5: ="Em "&A3&", "&ARRED(B3/C3*100;0)&"% ("&B3&" de "&C3&"); em "&A2&" "&ARRED(B2/C2*100;0)&"%."',
        ),
      },
    ],
  },
};
