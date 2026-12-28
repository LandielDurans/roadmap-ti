import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-gesto-no-lugar": {
    accept: [
      { answer: ["aponte", "corte", "compare", "reescreva", "liste"] },
      { answer: ["LISTE", "corte", "Compare", "reescreva", "aponte"] },
    ],
    reject: [
      {
        why: "cortar e reescrever trocados: um muda o tamanho, o outro as palavras",
        answer: ["liste", "reescreva", "compare", "corte", "aponte"],
      },
    ],
  },
  "zere-os-chutes": {
    accept: [
      // Outra ordem, outras palavras da tabela, marcador de lista e mais itens proibidos.
      {
        answer: `PEDIDO = """
- Leitor: pais e mães das crianças
- Uso: mensagem no celular
- TOM: Próximo
- Formato: texto corrido, sem lista
- Tamanho: 40 palavras
- Não inclua: emoji, telefone nem desculpas
- Tarefa: escrever um aviso
<material>
A roda de leitura é no sábado, 14/3, às 10h.
Cada criança traz um livro para trocar.
</material>
"""

mostrar(PEDIDO)
`,
      },
      // As linhas novas depois do material.
      {
        swap: [
          ["Não inclua: emoji\n<material>", "<material>"],
          ["</material>\n", "</material>\nNão inclua: emoji\n"],
        ],
      },
    ],
    reject: [
      { why: "não diz quem lê", swap: [["Leitor: responsáveis\n", ""]] },
      { why: "o leitor é outro", swap: [["Leitor: responsáveis", "Leitor: público"]] },
      { why: "não diz onde será lido", swap: [["Uso: celular\n", ""]] },
      { why: "o tom não é o pedido", swap: [["Tom: próximo", "Tom: neutro"]] },
      { why: "tamanho sem número", swap: [["até 40 palavras", "curto"]] },
      { why: "o limite é outro", swap: [["até 40 palavras", "até 100 palavras"]] },
      { why: "o formato é lista", swap: [["Formato: texto corrido", "Formato: lista"]] },
      { why: "o emoji continua a critério dele", swap: [["Não inclua: emoji\n", ""]] },
      { why: "pede emoji no lugar de proibir", swap: [["Não inclua: emoji", "Inclua: emoji"]] },
      {
        why: "apagou um fato do material",
        swap: [["Cada criança traz um livro para trocar.\n", ""]],
      },
      {
        why: "duas linhas de tom que brigam",
        swap: [["Tom: próximo", "Tom: próximo\nTom: formal"]],
      },
      {
        why: "a instrução foi escrita dentro do material, onde não vale",
        swap: [
          ["Tom: próximo\n", ""],
          ["</material>", "Tom: próximo\n</material>"],
        ],
      },
    ],
  },
  "cerque-o-cartaz": {
    accept: [
      { swap: [["até 25 palavras", "no máximo 20 palavras"]] },
      { swap: [["até 25 palavras", "30 palavras"]] },
      {
        swap: [
          [
            "Não inclua: telefone, desculpas, emoji",
            "Não inclua: emoji\nNão inclua: telefone nem pedido de desculpas",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "a linha que aponta para fora continua",
        swap: [["Formato: lista\n", "Formato: lista\nCapricha, do jeito de sempre.\n"]],
      },
      { why: "não há limite de tamanho", swap: [["Tamanho: até 25 palavras\n", ""]] },
      { why: "31 palavras passam do combinado", swap: [["até 25 palavras", "até 31 palavras"]] },
      {
        why: "19 palavras não cabem: a chamada some",
        swap: [["até 25 palavras", "até 19 palavras"]],
      },
      {
        why: "aperto de 10 palavras corta um fato",
        swap: [["até 25 palavras", "até 10 palavras"]],
      },
      {
        why: "só um dos três está proibido",
        swap: [["telefone, desculpas, emoji", "emoji"]],
      },
      {
        why: "para caber em menos, apagou um fato",
        swap: [
          ["até 25 palavras", "até 15 palavras"],
          ["Devoluções continuam na caixa da entrada.\n", ""],
        ],
      },
      {
        why: "mudou o leitor, que era para ficar",
        swap: [["Leitor: público", "Leitor: equipe"]],
      },
    ],
  },
  "o-bilhete-inteiro": {
    accept: [
      {
        answer:
          "Preciso de um recado para as famílias do clube de leitura infantil, que será lido no WhatsApp no meio do expediente. A família vai decidir na hora se dá para ir.\nReunião: 14 de março, sábado, às dez da manhã, sala infantil da biblioteca. É para levar a autorização já assinada.\nO horário de funcionamento pode mudar, mas isso fica fora do recado.\nQuero só o recado, com no máximo quarenta palavras.",
      },
      {
        answer:
          "Escreva um aviso curto.\n- Quem lê: mães e pais de crianças do clube de leitura\n- Onde: mensagem no telefone\n- Para quê: saber se conseguem ir\n- Dados: sábado 14/03, 10:00, sala infantil, com autorização assinada\n- Deixe de fora qualquer mudança da biblioteca\n- Tamanho: 40 palavras, texto pronto para colar",
      },
      {
        answer:
          "Redija a mensagem que os responsáveis pelas crianças do clube de leitura vão receber no celular. Com ela, cada um decide se consegue aparecer. O encontro é dia 14, sábado, 10h, na sala das crianças; peça a autorização assinada. Evite comentar que a biblioteca pode mudar de horário. Entregue até 40 palavras e nada além da mensagem.",
      },
      {
        answer:
          "Para os pais das crianças do clube, que leem no celular durante o trabalho e querem saber se dá tempo de ir: escreva um aviso da reunião de 14.3, às 10 horas, sala infantil. Lembre a autorização, que vem assinada de casa. Quanto ao horário novo da biblioteca, não diga nada. Em palavras: 40, no máximo, prontas para copiar.",
      },
    ],
    reject: [
      {
        why: "não diz quem lê nem onde",
        swap: [
          [
            "Escreva uma mensagem para os pais das crianças que participam do clube de leitura de uma biblioteca de bairro. Eles vão ler no celular, no meio do dia, e decidir se conseguem ir.",
            "Escreva um aviso sobre a reunião do clube de leitura de uma biblioteca de bairro.",
          ],
          ["Cada família precisa", "É preciso"],
        ],
      },
      {
        why: "faltam a hora e a sala",
        swap: [["às 10h, na sala infantil", "de manhã"]],
      },
      {
        why: "a autorização, que era o motivo do pedido, sumiu",
        swap: [[" Cada família precisa levar a autorização assinada.", ""]],
      },
      {
        why: "não avisa que a mudança de horário fica de fora",
        swap: [
          [
            "Fale só da reunião. Não diga nada sobre mudança no horário da biblioteca, porque isso ainda não foi decidido.\n\n",
            "",
          ],
        ],
      },
      {
        why: "não diz o tamanho do que volta",
        swap: [["de até 40 palavras", "bem curto"]],
      },
      {
        why: "continua apontando para fora do papel",
        swap: [
          ["Devolva um texto corrido", "Siga o aviso da outra vez e devolva um texto corrido"],
        ],
      },
      {
        why: "colou a lista da coordenadora, sem pedir nada",
        answer:
          "- É para os pais das crianças do clube de leitura.\n- Eles vão ler no celular, no meio do dia, e decidir se conseguem ir.\n- A reunião é no sábado, 14/3, às 10h, na sala infantil. Cada família leva a autorização assinada.\n- O horário da biblioteca talvez mude. Isso ainda não foi decidido e não pode aparecer.\n- O texto volta pronto para copiar, com até 40 palavras.",
      },
      {
        why: "não diz para que serve o aviso",
        swap: [[", no meio do dia, e decidir se conseguem ir.", "."]],
      },
      {
        why: "escreveu o aviso no lugar do pedido",
        answer:
          "Oi, famílias! A reunião do clube de leitura é no sábado, 14/3, às 10h, na sala infantil. Não esqueçam a autorização assinada. Esperamos vocês!",
      },
    ],
  },
};
