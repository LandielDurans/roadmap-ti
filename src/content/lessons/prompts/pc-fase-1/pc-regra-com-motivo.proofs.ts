import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "do-nao-ao-faca": {
    accept: [{ answer: ["comece", "repita", "troque", "diga", "mostre"] }],
    reject: [
      { why: "repetir e dizer trocados", answer: ["Comece", "Diga", "Troque", "Repita", "Mostre"] },
    ],
  },
  "quantas-vezes-perguntaram": {
    accept: [{ answer: "7.450" }, { answer: "7450" }],
    reject: [
      { why: "somou em vez de multiplicar", answer: "323" },
      { why: "contou os cinco modelos juntos", answer: "37250" },
    ],
  },
  "o-motivo-responde": {
    accept: [
      {
        answer: "MOTIVO = {'reserva': 2, 'cartas': 1, 'estante': 3}\n\nperguntar(MOTIVO)\n",
      },
    ],
    reject: [
      { why: "sempre foi assim não responde", swap: [['"estante": 3', '"estante": 1']] },
      { why: "sobrecarga recusa o que se pode dizer", swap: [['"estante": 3', '"estante": 2']] },
      { why: "o clarão deixaria copiar à mão", swap: [['"cartas": 1', '"cartas": 2']] },
      { why: "o barulho também", swap: [['"cartas": 1', '"cartas": 3']] },
      {
        why: "prateleira recusa o livro que ninguém quer",
        swap: [['"reserva": 2', '"reserva": 1']],
      },
      { why: "esquecimento renovaria o livro da prova", swap: [['"reserva": 2', '"reserva": 3']] },
      { why: "número entre aspas", swap: [['"reserva": 2', '"reserva": "2"']] },
    ],
  },
  "a-regra-sem-grito": {
    accept: [
      {
        answer:
          "O contato dos leitores fica com a gente. Já houve quem inventasse uma história para conseguir o número de uma leitora, e ela foi incomodada durante semanas; por isso ninguém recebe esse dado.\nSe a pessoa achou algo, peça que deixe no balcão: nós avisamos a dona.\nPediu só o endereço ou o horário em que ela vem? A resposta é a mesma.\nMensagem sobre outro leitor passa pela Rosa antes de sair.",
      },
      {
        answer:
          "Não informe telefone de leitor. Motivo: em março um desconhecido usou o número para perseguir uma pessoa.\nEm vez disso, anote o recado e diga que a biblioteca vai ligar para ela.\nCaso alguém diga que é parente, faça igual.\nA coordenadora revisa essas respostas.",
      },
      {
        answer:
          "Quando pedirem o telefone de alguém, explique que não passamos, para proteger quem empresta livro aqui.\nOfereça ligar no lugar da pessoa: a equipe telefona e conta que apareceu uma mochila.\nIsso inclui e-mail e rede social.\nToda resposta desse tipo é conferida por um atendente.",
      },
      {
        answer:
          "Não damos o celular de leitor. Uma vez passamos o de uma leitora, e ela foi perseguida durante semanas.\nAchou algo dela? Deixe aqui, e chamamos a dona.\nQuer só o nome? Também não informamos.\nRosa olha essas respostas antes do envio.",
      },
    ],
    reject: [
      {
        why: "não conta o motivo",
        swap: [
          [
            " Em março, um homem disse ter achado a mochila de uma leitora, recebeu o número e ligou para ela por semanas. Não havia mochila.",
            "",
          ],
          [", porque com eles dá para chegar a ela", ""],
        ],
      },
      {
        why: "só proíbe, sem caminho para quem achou algo",
        swap: [
          [
            "No lugar, ofereça o recado: a pessoa deixa o que achou no balcão, e a equipe liga para a dona.\n\n",
            "",
          ],
        ],
      },
      {
        why: "não resolve caso novo",
        swap: [
          [
            "Vale também para o e-mail e para o primeiro nome, porque com eles dá para chegar a ela. Não confirme nem se a pessoa é leitora daqui.\n\n",
            "",
          ],
          [", mesmo que a pessoa tenha uma boa história", ""],
        ],
      },
      {
        why: "libera o telefone",
        swap: [["Não passe telefone nem outro contato", "Passe o telefone ou outro contato"]],
      },
      {
        why: "ninguém confere",
        swap: [
          ["\n\nAntes de enviar, alguém da equipe lê toda resposta que fale de outra pessoa.", ""],
        ],
      },
      {
        why: "continua gritando",
        swap: [["Não passe telefone", "NUNCA, em hipótese alguma, passe telefone"]],
      },
      {
        why: "trocou as maiúsculas por exclamações",
        swap: [
          ["uma boa história.", "uma boa história!"],
          ["Não havia mochila.", "Não havia mochila!"],
          ["liga para a dona.", "liga para a dona!"],
        ],
      },
    ],
  },
};
