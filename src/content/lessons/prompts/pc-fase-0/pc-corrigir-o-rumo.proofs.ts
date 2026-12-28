import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "conserte-uma-frase": {
    accept: [
      {
        answer:
          'CORRECAO = {\n    "lugar": "a frase 2",\n    "defeito": "garante um dia que não temos",\n    "destino": "O cliente recebe o dia por email",\n    "fica": "não mexa em mais nada",\n}\n\ncorrigir(CORRECAO)\n',
      },
      {
        answer:
          'CORRECAO = {"lugar": "onde fala da entrega na sexta", "defeito": "é uma promessa falsa", "destino": "avisaremos a data por e-mail", "fica": "as frases 1, 3, 4 e 5"}\ncorrigir(CORRECAO)\n',
      },
      // O número da frase vale mais que o assunto citado ao lado dele.
      {
        swap: [
          ["na segunda frase", "frase 2 (sobre a chegada do armário)"],
          ["ela promete a entrega na sexta, e ninguém sabe o dia", "não temos como cumprir"],
          ["mantenha o resto palavra por palavra", "todas menos a frase 2"],
        ],
      },
      {
        swap: [
          ["na segunda frase", "frase dois"],
          ["por e-mail", "por e mail"],
          ["mantenha o resto palavra por palavra", "só troque essa frase"],
        ],
      },
    ],
    reject: [
      {
        why: "liberou o resto do texto",
        swap: [["mantenha o resto palavra por palavra", "pode mudar o resto à vontade"]],
      },
      {
        why: "pediu para mexer nas outras",
        swap: [["mantenha o resto palavra por palavra", "deixe as outras mais simpáticas"]],
      },
      { why: "sem lugar, ele mexe na última", swap: [["na segunda frase", ""]] },
      { why: "lugar errado", swap: [["na segunda frase", "na terceira frase"]] },
      {
        why: "defeito vago: a promessa fica ao lado da frase nova",
        swap: [["ela promete a entrega na sexta, e ninguém sabe o dia", "não ficou bom"]],
      },
      {
        why: "sem destino, ele inventa outro dia",
        swap: [["diga que o dia será informado por e-mail", ""]],
      },
      {
        why: "destino sem dizer por onde o cliente fica sabendo",
        swap: [["diga que o dia será informado por e-mail", "diga que avisaremos depois"]],
      },
      {
        why: "sem dizer o que fica, a frase do jurídico muda",
        swap: [["mantenha o resto palavra por palavra", ""]],
      },
      {
        why: "o último espaço liberou tudo",
        swap: [["mantenha o resto palavra por palavra", "pode mudar o que quiser"]],
      },
    ],
  },
  "o-tamanho-da-pilha": {
    accept: [{ answer: "2300" }],
    reject: [
      { why: "esqueceu a resposta ao primeiro pedido", answer: "2100" },
      { why: "contou uma resposta que ainda não existe", answer: "2500" },
      { why: "contou só o que a pessoa escreveu", answer: "300" },
    ],
  },
  "cinco-recados-um-pedido": {
    accept: [
      // Outra ordem, com um emoji proibido a mais e o material primeiro.
      {
        answer:
          'PEDIDO = """\n<material>\nA biblioteca abre às 9h a partir de 6/4.\nContinuamos fechando às 18h.\n</material>\nTarefa: avisar\nLeitor: público\nTom: próximo\nUso: celular\nFormato: texto corrido\nTamanho: 30 palavras\nNão inclua: telefone, emoji\n"""\n\nmostrar(PEDIDO)\n',
      },
      // Os mesmos fatos, com o dia e a hora escritos de outro jeito.
      {
        answer:
          'PEDIDO = """\nTarefa: avisar\nLeitor: público\nTom: próximo\nUso: celular\nFormato: texto corrido\nTamanho: 30 palavras\nNão inclua: telefone\n<material>\nA partir de 6 de abril, a biblioteca abre às 9:00.\nO horário de fechar continua às 18h.\n</material>\n"""\n\nmostrar(PEDIDO)\n',
      },
    ],
    reject: [
      {
        why: "ficou a primeira versão do tom",
        swap: [["Tom: próximo", "Tom: formal"]],
      },
      { why: "as duas versões do uso", swap: [["Uso: celular", "Uso: cartaz\nUso: celular"]] },
      { why: "o tamanho antigo", swap: [["até 30", "até 60"]] },
      {
        why: "o fato do último recado se perdeu",
        swap: [["O horário de fechar continua às 18h.\n", ""]],
      },
      { why: "o telefone foi esquecido", swap: [["Não inclua: telefone\n", ""]] },
      {
        why: "a bronca ficou no pedido",
        swap: [["Tarefa: avisar", "Ficou duro demais, refaça.\nTarefa: avisar"]],
      },
      { why: "o formato, que nunca mudou, sumiu", swap: [["Formato: texto corrido\n", ""]] },
    ],
  },
  "a-mensagem-que-resolve": {
    accept: [
      {
        answer:
          "A frase 3 está errada: não existe multa na biblioteca. No lugar dela, escreva que o prazo de devolução continua o mesmo. Não mexa em mais nada.",
      },
      {
        answer:
          "Oi! No trecho que fala de multa você inventou uma coisa que ninguém disse.\nQuero ali uma frase curta avisando que o dia de devolver o livro não muda.\nAs frases 1, 2 e 4 ficam exatamente como estão.",
      },
      {
        answer:
          "A 3 está errada: a multa foi inventada. Ponha ali que a data de entrega do livro continua a mesma. Mexa apenas nela e não refaça o texto.",
      },
      {
        answer:
          "Corrija só a linha 3.\nProblema: ela promete perdão de multa, e a biblioteca nunca cobrou multa.\nTroque por: a data de devolução permanece igual.\nMe devolva apenas a linha corrigida.",
      },
    ],
    reject: [
      {
        why: "troca a frase sem dizer o que há de errado nela",
        answer: "Troque a frase 3, da multa, por: a data de devolução não muda. Mantenha o resto.",
      },
      { why: "só reclama", answer: "Não gostei da multa. Refaça melhor." },
      {
        why: "não diz em que frase mexer",
        swap: [
          ["Na terceira frase, você diz que não haverá multa.", "Você diz que não haverá multa."],
        ],
      },
      {
        why: "manda trocar sem dizer o que está errado",
        swap: [
          [
            "Na terceira frase, você diz que não haverá multa. Isso foi inventado: a biblioteca não cobra multa, e ninguém tratou do assunto.",
            "Mexa na terceira frase.",
          ],
        ],
      },
      {
        why: "tira a multa e não diz o que entra",
        swap: [
          [
            "Troque essa frase por uma que diga que a data de devolução não muda.",
            "Tire essa frase.",
          ],
        ],
      },
      {
        why: "não protege as frases aprovadas",
        swap: [
          [
            "Mantenha as outras três palavra por palavra. A segunda e a quarta já foram aprovadas. Devolva só a frase corrigida, que eu colo no aviso.",
            "Obrigado!",
          ],
        ],
      },
      {
        why: "as quatro partes e, no fim, um pedido que libera tudo",
        swap: [
          ["que eu colo no aviso.", "que eu colo no aviso. Se quiser, melhore o resto também."],
        ],
      },
    ],
  },
};
