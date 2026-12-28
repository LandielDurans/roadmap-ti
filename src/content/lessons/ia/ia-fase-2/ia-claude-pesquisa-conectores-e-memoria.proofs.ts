import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "precisa-procurar": {
    accept: [{ answer: ["5", "3", "1"] }],
    reject: [
      { why: "manda pesquisar o que não muda", answer: ["1", "2", "3", "5"] },
      { why: "esquece a regra, que alguém pode mudar", answer: ["1", "3"] },
    ],
  },
  "o-pedido-da-bruna": {
    accept: [
      {
        answer: `Pergunta: posso fazer a trilha do Mirante sem guia em janeiro de 2027?
Decisão: se for obrigatório, fecho com o guia até dia 28; se não, vou sozinha.
Fontes aceitas: só o site oficial da unidade e a portaria em vigor.
Cada afirmação traz: endereço da página, data de publicação e a frase copiada sem mudar nada.
Se não achar: não deduza. Diga o que procurou e me dê o telefone da portaria.`,
      },
      {
        answer: `pergunta: o guia é obrigatório na trilha do mirante?

decisao: contratar até o dia 28

fontes aceitas:
- regulamento do parque
- secretaria de meio ambiente

cada afirmacao traz:
- link
- trecho literal
- data

se nao achar: escreva que não encontrou`,
      },
      {
        answer: `Pergunta: Em janeiro, a trilha do Mirante exige guia credenciado para quem vai sozinho?
Decisão: reservar o guia agora ou usar o dinheiro em mais uma diária.
Fontes aceitas: quem administra a área. Nada de blog nem de agência que vende passeio.
Cada afirmação traz: a citação exata, o link e a data em que a página foi atualizada.
Se não achar: responda "sem confirmação" e liste as páginas abertas.`,
      },
      {
        answer: `- Pergunta: precisa de guia na trilha do Mirante em janeiro?
- **Decisão:** se eu separo dinheiro para isso até dia 28
- Fontes aceitas: quem faz a regra
- Cada afirmação traz: link + data + trecho
- Se não achar: fale isso claramente, sem inventar`,
      },
    ],
    reject: [
      {
        why: "pede tudo sobre o assunto, sem a dúvida",
        answer: `Pergunta: tudo sobre a trilha do Mirante e a Serra Azul em janeiro.
Decisão: contratar ou não até o dia 28.
Fontes aceitas: a página do parque.
Cada afirmação traz: link, data e trecho.
Se não achar: escreva "não encontrei".`,
      },
      {
        why: "aceita qualquer fonte",
        answer: `Pergunta: a trilha exige guia em janeiro?
Decisão: contratar ou não até o dia 28.
Fontes aceitas: as melhores que você encontrar na internet.
Cada afirmação traz: link, data e trecho.
Se não achar: escreva "não encontrei".`,
      },
      {
        why: "não pede a data",
        answer: `Pergunta: a trilha exige guia em janeiro?
Decisão: contratar ou não até o dia 28.
Fontes aceitas: a página do parque.
Cada afirmação traz: o link e o trecho copiado.
Se não achar: escreva "não encontrei".`,
      },
      {
        why: "manda completar quando não acha",
        answer: `Pergunta: a trilha exige guia em janeiro?
Decisão: contratar ou não até o dia 28.
Fontes aceitas: a página do parque.
Cada afirmação traz: link, data e trecho.
Se não achar: responda com o que for mais provável.`,
      },
      {
        why: "não diz o que vai decidir",
        answer: `Pergunta: a trilha exige guia em janeiro?
Decisão: quero saber mais sobre o assunto.
Fontes aceitas: a página do parque.
Cada afirmação traz: link, data e trecho.
Se não achar: escreva "não encontrei".`,
      },
    ],
  },
  "quantas-fontes-de-verdade": {
    accept: [{ answer: "3" }],
    reject: [
      { why: "conta links", answer: "6" },
      { why: "conta a cópia sem crédito como fonte nova", answer: "4" },
      { why: "conta só quem foi ao local", answer: "2" },
    ],
  },
  "abra-as-paginas": {
    accept: [
      {
        swap: [
          ['sustenta = ["A", "E"]', 'sustenta = ["e", "a"]'],
          ['velha = ["D"]', 'velha = "D"'],
        ],
      },
      { swap: [['nao_diz = ["B", "C"]', 'nao_diz = "B, C"']] },
      {
        swap: [
          [
            'abrir("A")\nabrir("B")\nabrir("C")\nabrir("D")\nabrir("E")\n',
            'for x in "ABCDE":\n    abrir(x)\n',
          ],
        ],
      },
    ],
    reject: [
      {
        why: "acha o trecho e para por aí",
        swap: [
          ['sustenta = ["A", "E"]', 'sustenta = ["A", "B", "C", "D", "E"]'],
          ['nao_diz = ["B", "C"]', "nao_diz = []"],
          ['velha = ["D"]', "velha = []"],
        ],
      },
      {
        why: "não vê a segunda-feira",
        swap: [
          ['sustenta = ["A", "E"]', 'sustenta = ["A", "C", "E"]'],
          ['nao_diz = ["B", "C"]', 'nao_diz = ["B"]'],
        ],
      },
      {
        why: "não compara as datas",
        swap: [
          ['sustenta = ["A", "E"]', 'sustenta = ["A", "D", "E"]'],
          ['velha = ["D"]', "velha = []"],
        ],
      },
      {
        why: "derruba a regra dos cães por causa da exceção",
        swap: [
          ['sustenta = ["A", "E"]', 'sustenta = ["A"]'],
          ['nao_diz = ["B", "C"]', 'nao_diz = ["B", "C", "E"]'],
        ],
      },
    ],
  },
  "arrume-a-memoria": {
    accept: [
      { swap: [['"Mora em Salvador."', '"Mudou de Recife para Salvador em agosto."']] },
      {
        swap: [
          [
            '    "Mora em Salvador.",',
            '    "A irmã viaja com duas crianças pequenas.",\n    "Mora em Salvador.",',
          ],
        ],
      },
      { swap: [['"É vegetariana."', '"Não come carne: é vegetariana."']] },
      {
        swap: [
          [
            '    "Mora em Salvador.",',
            '    "Viaja sozinha, sem crianças.",\n    "Mora em Salvador.",',
          ],
        ],
      },
    ],
    reject: [
      {
        why: "corrige a cidade e deixa as crianças",
        swap: [
          [
            '    "Mora em Salvador.",',
            '    "Viaja com duas crianças pequenas.",\n    "Mora em Salvador.",',
          ],
        ],
      },
      { why: "deixa a cidade velha", swap: [["Salvador", "Recife"]] },
      { why: "apaga a cidade em vez de corrigir", swap: [['    "Mora em Salvador.",\n', ""]] },
      {
        why: "limpa tudo",
        swap: [['    "É vegetariana.",\n    "Gosta de roteiro com tarde livre.",\n', ""]],
      },
    ],
  },
  "a-permissao-de-cada-ferramenta": {
    accept: [
      {
        answer: [
          "always allow",
          "BLOCKED",
          "blocked",
          "needs approval",
          "always ask",
          "Needs Approval",
          "manual",
        ],
      },
      {
        answer: [
          "sempre permitir",
          "bloqueada",
          "bloqueado",
          "precisa de aprovação",
          "sempre perguntar",
          "precisa de aprovação",
          "Manual",
        ],
      },
    ],
    reject: [
      {
        why: "não vê que o pedido inclui o convite da irmã",
        answer: [
          "Always allow",
          "Blocked",
          "Blocked",
          "Needs approval",
          "Blocked",
          "Needs approval",
          "Manual",
        ],
      },
      {
        why: "deixa ligado o que a tarefa não usa",
        answer: [
          "Always allow",
          "Always ask",
          "Always ask",
          "Needs approval",
          "Always ask",
          "Needs approval",
          "Manual",
        ],
      },
      {
        why: "trata o convite enviado como coisa que se desfaz",
        answer: [
          "Always allow",
          "Blocked",
          "Blocked",
          "Needs approval",
          "Needs approval",
          "Needs approval",
          "Manual",
        ],
      },
      {
        why: "acha que aprovação no nome garante a pergunta",
        answer: [
          "Always allow",
          "Blocked",
          "Blocked",
          "Needs approval",
          "Always ask",
          "Always allow",
          "Manual",
        ],
      },
      {
        why: "confunde os modos",
        answer: [
          "Always allow",
          "Blocked",
          "Blocked",
          "Needs approval",
          "Always ask",
          "Needs approval",
          "Auto",
        ],
      },
    ],
  },
};
