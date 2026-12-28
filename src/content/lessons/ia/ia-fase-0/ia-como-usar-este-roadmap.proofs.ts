import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-prazo-que-custa-multa": {
    accept: [{ answer: ["3"] }],
    reject: [
      { why: "a condição da festa está na lista, igual à ata", answer: ["4"] },
      { why: "marca uma linha certa junto", answer: ["3", "1"] },
    ],
  },
  "tres-pessoas-tres-paradas": {
    accept: [{ answer: ["2", "10", "4"] }, { answer: ["dois", "dez", "quatro"] }],
    reject: [
      { why: "manda quem só escreve relatório programar", answer: ["4", "10", "4"] },
      { why: "o sistema no ar para na busca, sem produção", answer: ["2", "6", "4"] },
      { why: "um botão de resumo não pede RAG nem agentes", answer: ["2", "10", "10"] },
    ],
  },
  "parece-prova": {
    accept: [{ answer: ["5", "2"] }],
    reject: [
      { why: "acha só a demonstração", answer: ["2"] },
      { why: "a linha 3 é medição, com tarefa e quantidade", answer: ["2", "3"] },
      { why: "quem mediu é informação, e não opinião", answer: ["2", "6"] },
    ],
  },
  "metade-de-quanto": {
    accept: [{ answer: "0,5" }, { answer: "0.5 erros" }],
    reject: [
      { why: "diferença por 100, sem o volume da pessoa", answer: "2" },
      { why: "erros que a versão anterior faria", answer: "1" },
      { why: "repete a metade do anúncio como porcentagem", answer: "50" },
    ],
  },
  "o-vencedor-da-media": {
    accept: [
      { swap: [['trocar = "não"', 'trocar = "Nao "']] },
      {
        swap: [
          [
            '{"resumo": 4, "tradução": 1, "prazos": 25}',
            '{"prazos": 25, "tradução": 1, "resumo": 4}',
          ],
        ],
      },
    ],
    reject: [
      {
        why: "decide sem pôr o próprio mês",
        swap: [
          [
            '{"resumo": 4, "tradução": 1, "prazos": 25}',
            '{"resumo": 1, "tradução": 1, "prazos": 1}',
          ],
        ],
      },
      { why: "põe os números e mantém a troca do anúncio", swap: [['"não"', '"sim"']] },
      {
        why: "troca as quantidades de lugar",
        swap: [['"resumo": 4, "tradução": 1', '"resumo": 1, "tradução": 4']],
      },
      { why: "mexe na nota medida para o novo ganhar", swap: [['"prazos": 78', '"prazos": 98']] },
    ],
  },
  "a-sua-primeira-entrada": {
    accept: [
      {
        answer: `Tarefa: somar as contas de abril, que já estavam fechadas
Pedido: some estes 14 valores e me dê o total
Modelo e data: Gemini, hoje cedo
Veredito: errado, deu 30 reais a menos que a planilha
Mudança: pedir para ele usar uma ferramenta de cálculo, ou nem usar IA nisso`,
      },
      {
        answer: `- Tarefa: reescrever o aviso da reforma
- Pedido: deixe este aviso mais curto, sem perder a data
- Modelo e data: Claude, 12/03
- Resposta: um aviso de 3 linhas
- Veredito: parcial, porque sumiu o telefone do porteiro
- Mudar: listar o que não pode sair do texto`,
      },
      {
        answer: `Tarefa: tirar os prazos da ata do condomínio
Pedido: quais são os prazos?
Modelo e data: ChatGPT no celular, segunda
Veredito: certo. Conferi os quatro com a ata aberta
Mudar no próximo: nada no pedido, testar com uma ata mais longa`,
      },
    ],
    reject: [
      {
        why: "não diz o modelo nem o dia",
        swap: [["Modelo e data: o do plano gratuito, 4 de maio\n", ""]],
      },
      {
        why: "veredito sem motivo",
        swap: [
          [
            "errado, porque mandou avisar a empresa da faxina no dia em que o contrato acaba",
            "errado",
          ],
        ],
      },
      {
        why: "falta o que mudar",
        swap: [["\nMudar: pedir que separe a data do evento da data limite para agir", ""]],
      },
      { why: "não guarda o pedido", swap: [["Pedido: liste os prazos desta ata\n", ""]] },
    ],
  },
  "em-que-confiar": {
    accept: [
      {
        swap: [
          ['"errado"', '"Errado"'],
          ['["resumo"]', '["Resumo"]'],
        ],
      },
    ],
    reject: [
      { why: "a soma trocada vira parcial", swap: [['"errado"', '"parcial"']] },
      { why: "quatro de cinco prazos vira certo", swap: [['"parcial"', '"certo"']] },
      { why: "julga a lei que ninguém conhece", swap: [['"fora"', '"certo"']] },
      { why: "libera a carta com duas provas", swap: [['["resumo"]', '["resumo", "carta"]']] },
      { why: "libera a conta, que errou uma", swap: [['["resumo"]', '["resumo", "conta"]']] },
      { why: "não libera nada", swap: [['["resumo"]', "[]"]] },
      {
        why: "apaga uma prova antiga",
        swap: [['    ("carta", "certo"),    # 12\n', ""]],
      },
    ],
  },
};
