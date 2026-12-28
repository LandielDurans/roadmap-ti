import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "que-linha-nao-faz-falta": {
    accept: [{ answer: ["6", "2", "4"] }],
    reject: [
      { why: "deixa o recado de um cliente só", answer: ["2", "6"] },
      { why: "deixa uma frase genérica", answer: ["2", "4"] },
      { why: "tira a regra que pede para perguntar", answer: ["2", "4", "6", "7"] },
      { why: "tira a descrição do leitor", answer: ["1", "2", "4", "6"] },
    ],
  },
  "arrume-a-base": {
    accept: [
      { swap: [["[3, 4, 5, 6]", "[6, 5, 4, 3]"]] },
      {
        swap: [
          ["[3, 4, 5, 6]", "(3, 4, 5, 6)"],
          ["garantia-ferragem-2026-11", "Ferragem-garantia-2026-11"],
        ],
      },
      { swap: [["garantia-ferragem-2026-11.pdf", "garantia-da-ferragem-2026-11.pdf"]] },
    ],
    reject: [
      { why: "deixa a exceção da Célia", swap: [["[3, 4, 5, 6]", "[3, 4, 5, 6, 7]"]] },
      { why: "fica com a versão velha", swap: [["[3, 4, 5, 6]", "[2, 4, 5, 6]"]] },
      { why: "limpa demais, só para esta pergunta", swap: [["[3, 4, 5, 6]", "[3, 4]"]] },
      { why: "esvazia a base", swap: [["[3, 4, 5, 6]", "[]"]] },
      { why: "nome sem data", swap: [["-2026-11.pdf", ".pdf"]] },
      { why: "nome sem o assunto", swap: [["garantia-ferragem", "documento"]] },
      { why: "mantém o FINAL no nome", swap: [["2026-11.pdf", "2026-11-FINAL.pdf"]] },
    ],
  },
  "onde-guardar": {
    accept: [
      { answer: ["Conta", "Projeto", "Skill", "Mensagem"] },
      { answer: ["instruções da conta", "instruções do Projeto", "uma skill", "na mensagem"] },
    ],
    reject: [
      { why: "põe a carta no Projeto", answer: ["conta", "skill", "projeto", "mensagem"] },
      {
        why: "põe a tabela da marcenaria em tudo",
        answer: ["projeto", "conta", "skill", "mensagem"],
      },
      {
        why: "guarda para sempre o pedido de hoje",
        answer: ["conta", "projeto", "mensagem", "skill"],
      },
    ],
  },
  "o-que-mudou-sem-pedir": {
    accept: [{ answer: ["12", "11"] }],
    reject: [
      { why: "não vê a palavra que sumiu do material", answer: ["12"] },
      { why: "acusa a garantia, que foi pedida", answer: ["11", "12", "13"] },
      { why: "marca as linhas na versão 1", answer: ["3", "4"] },
    ],
  },
  "derrube-a-calculadora": {
    accept: [
      { swap: [["(60, 210, 3, 3.78)", "(45, 230, 2, 2.07)"]] },
      {
        swap: [
          ["(100, 100, 1, 1.0),\n", ""],
          ["(60, 210, 3, 3.78)", "(60, 210, 3, 60 * 210 * 3 / 10000)"],
        ],
      },
      {
        swap: [
          ["(60, 210, 3, 3.78)", "(50, 100, 3, 1.5),\n    (100, 250, 1, 2.5)"],
          ['certa = "C"', 'certa = "c"'],
        ],
      },
    ],
    reject: [
      { why: "fica no caso redondo", swap: [["    (60, 210, 3, 3.78),\n", ""]] },
      {
        why: "testa a quantidade, e não a altura",
        swap: [["(60, 210, 3, 3.78)", "(60, 150, 3, 2.7)"]],
      },
      { why: "copia a resposta da calculadora errada", swap: [["3.78", "3.6"]] },
      { why: "escolhe a letra sem ler a saída", swap: [['certa = "C"', 'certa = "D"']] },
      {
        why: "uma porta só não pega a versão A",
        swap: [["(60, 210, 3, 3.78)", "(60, 210, 1, 1.26)"]],
      },
    ],
  },
  "as-instrucoes-do-projeto": {
    accept: [
      {
        answer: `Leitor: ciclista comum. Não sabe o nome das peças, então diga para que serve cada uma.
Sempre: use os preços de pecas-2026-12.pdf.
Nunca: falar em data de entrega sem ter feito a revisão da bicicleta.
Pergunte antes: tamanho do aro e se a bicicleta tem marcha, quando isso não vier no pedido.
Pronto quando: todo preço tem ao lado a página do arquivo em que está.`,
      },
      {
        answer: `Leitor: o ciclista, que nunca viu uma peça pelo nome técnico.

Sempre:
- preço de peça vem do pecas-2026-12.pdf;
- se a peça não estiver lá, escreva "não consta".

Nunca: dar prazo ou data antes de revisar a bicicleta, mesmo que a pessoa insista.

Pergunte antes:
se não souber o aro, pare e pergunte. Não calcule com um palpite.

Pronto quando: consigo achar cada preço no PDF em menos de um minuto.`,
      },
      {
        answer: `leitor: o dono da bicicleta, leigo, lê no celular
sempre: copie o preço da tabela pecas-2026-12.pdf e diga o que cada peça faz
nunca: a data de entrega só aparece depois da revisão, nunca antes dela
pergunte antes: aro, quantidade de marchas e se o freio é a disco
pronto quando: os preços batem com a tabela e o total foi somado duas vezes`,
      },
      {
        answer: `Leitor: o ciclista, que nunca viu uma peça pelo nome técnico.
- Sempre: consulte pecas-2026-12.pdf para o preço.
- **Nunca:** prometa data antes da revisão.
- Pergunte antes: o tamanho do aro.
- Pronto quando: todos os preços foram checados no arquivo.`,
      },
    ],
    reject: [
      {
        why: "frases de parede em todas as linhas",
        answer: `Leitor: o cliente da oficina, que merece todo o nosso respeito e atenção.
Sempre: seja profissional e claro, com alta qualidade em cada orçamento enviado.
Nunca: deixe o cliente esperando por uma resposta da oficina.
Pergunte antes: tudo o que for importante para o orçamento.
Pronto quando: o orçamento estiver completo, bonito e bem escrito.`,
      },
      {
        why: "leva o recado do Davi para as instruções",
        answer: `Leitor: o ciclista, que nunca viu uma peça pelo nome técnico.
Sempre: tire o preço das peças do arquivo pecas-2026-12.pdf. A bicicleta do Davi sai até sexta.
Nunca: prometa data de entrega antes da revisão com a bicicleta aberta.
Pergunte antes: qual é o tamanho do aro, se o pedido não disser.
Pronto quando: cada preço vem com o código da peça no arquivo.`,
      },
      {
        why: "não liga a data à revisão",
        answer: `Leitor: o ciclista, que nunca viu uma peça pelo nome técnico.
Sempre: tire o preço das peças do arquivo pecas-2026-12.pdf.
Nunca: erre a data de entrega que foi combinada com o cliente.
Pergunte antes: qual é o tamanho do aro, se o pedido não disser.
Pronto quando: cada preço vem com o código da peça no arquivo.`,
      },
      {
        why: "pronto quando estiver bom",
        answer: `Leitor: o ciclista, que nunca viu uma peça pelo nome técnico.
Sempre: tire o preço das peças do arquivo pecas-2026-12.pdf.
Nunca: prometa data de entrega antes da revisão com a bicicleta aberta.
Pergunte antes: qual é o tamanho do aro, se o pedido não disser.
Pronto quando: o orçamento estiver bom para mandar ao cliente.`,
      },
      {
        why: "esquece o aro, que foi a queixa",
        answer: `Leitor: o ciclista, que nunca viu uma peça pelo nome técnico.
Sempre: tire o preço das peças do arquivo pecas-2026-12.pdf.
Nunca: prometa data de entrega antes da revisão com a bicicleta aberta.
Pergunte antes: qualquer informação que esteja faltando no pedido.
Pronto quando: cada preço vem com o código da peça no arquivo.`,
      },
    ],
  },
};
