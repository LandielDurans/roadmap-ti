import type { LessonProofs } from "../../proofs";

const PODE =
  "Pode: colar o número da entrega, a data e a rota. Nome, telefone e endereço ficam fora.\n";

export const proofs: LessonProofs = {
  "as-duas-de-maior-retorno": {
    accept: [{ answer: ["4", "3"] }],
    reject: [
      { why: "escolhe a tarefa mais longa", answer: ["2", "3"] },
      { why: "delega o que não sabe conferir", answer: ["3", "6"] },
      { why: "olha só a frequência", answer: ["3", "7"] },
    ],
  },
  "a-ata-contra-a-fala": {
    accept: [{ answer: ["16", "13", "15"] }],
    reject: [
      { why: "não nota o responsável inventado", answer: ["13", "15"] },
      { why: "não nota que o Nando assumiu a ligação", answer: ["13", "16"] },
      { why: "acusa a decisão sobre a rota", answer: ["13", "14", "15", "16"] },
      { why: "aceita ideia como decisão", answer: ["15", "16"] },
    ],
  },
  "os-quatro-tempos": {
    accept: [
      { swap: [['["rastreio", "enderecos"]', '["enderecos", "Rastreio"]']] },
      {
        swap: [
          [
            '["preparar", "pedir", "conferir", "corrigir"]',
            '"pedir, preparar, corrigir, conferir"',
          ],
          ['["rastreio", "enderecos"]', '"rastreio, enderecos"'],
        ],
      },
    ],
    reject: [
      {
        why: "esquece de preparar e corrigir",
        swap: [['["preparar", "pedir", "conferir", "corrigir"]', '["pedir", "conferir"]']],
      },
      {
        why: "mantém a ata, que economiza 5",
        swap: [['["rastreio", "enderecos"]', '["rastreio", "enderecos", "ata"]']],
      },
      {
        why: "mantém o relatório pela sensação",
        swap: [['["rastreio", "enderecos"]', '["relatorio", "rastreio", "enderecos"]']],
      },
      { why: "fica só com a maior", swap: [['["rastreio", "enderecos"]', '["rastreio"]']] },
    ],
  },
  "o-acordo-em-cinco-linhas": {
    accept: [
      {
        answer: `${PODE}Revisão: ninguém manda nada antes de bater o prazo com o sistema.
Aviso: toda resposta automática da madrugada traz "escrito com IA, sem revisão".
Responde: quem assina a mensagem.
Se der errado: ligue para o cliente na mesma hora e registre o que houve.`,
      },
      {
        answer: `${PODE}- Revisão: a data e o motivo do atraso são lidos por alguém antes do envio
- Aviso: se o cliente perguntar, ou se ninguém revisou, dizemos que usamos inteligência artificial
- Responde: é sempre quem enviou, nunca a ferramenta
- Se der errado: comunicar o gestor, mandar a correção e escrever no caderno de ocorrências`,
      },
      {
        answer: `${PODE}Revisão:
Bia ou Caio olha rota e número da entrega antes de apertar enviar.
Aviso:
nos textos que saem sem leitura humana, avisar que foi o Claude.
Responde:
quem aprovou o texto responde por ele.
Se der errado:
1. avisar o Nando
2. corrigir com o cliente
3. anotar na lista de erros`,
      },
      {
        answer: `${PODE}Revisão: antes de sair, alguém confere cada promessa.
Aviso: quando a resposta sair sem revisão, dizemos que houve IA.
Responde: quem envia.
Se der errado: avisar o Nando e anotar na planilha.`,
      },
      {
        answer: `${PODE}Revisão: conferir a data antes de enviar.
Aviso: quando a resposta sair sem revisão, dizemos que houve IA.
Responde: quem lê e envia.
Se der errado: avisar o Nando e anotar na planilha.`,
      },
    ],
    reject: [
      {
        why: "revisão vaga",
        answer: `${PODE}Revisão: ler com bastante atenção e carinho.
Aviso: quando a resposta sair sem revisão, dizemos que houve IA.
Responde: quem envia.
Se der errado: avisar o Nando e anotar na planilha.`,
      },
      {
        why: "põe a culpa na ferramenta",
        answer: `${PODE}Revisão: conferir a data antes de enviar.
Aviso: quando a resposta sair sem revisão, dizemos que houve IA.
Responde: a IA, porque foi ela que escreveu.
Se der errado: avisar o Nando e anotar na planilha.`,
      },
      {
        why: "não diz o que a pessoa fez",
        answer: `${PODE}Revisão: conferir a data antes de enviar.
Aviso: quando a resposta sair sem revisão, dizemos que houve IA.
Responde: quem de direito.
Se der errado: avisar o Nando e anotar na planilha.`,
      },
      {
        why: "não diz quando avisa",
        answer: `${PODE}Revisão: conferir a data antes de enviar.
Aviso: ser transparente.
Responde: quem envia.
Se der errado: avisar o Nando e anotar na planilha.`,
      },
      {
        why: "conserta e não deixa registro",
        answer: `${PODE}Revisão: conferir a data antes de enviar.
Aviso: quando a resposta sair sem revisão, dizemos que houve IA.
Responde: quem envia.
Se der errado: avisar o Nando e pedir desculpas ao cliente.`,
      },
    ],
  },
  "manter-ou-largar": {
    accept: [
      { swap: [['["A", "B", "E"]', '["e", "b", "a"]']] },
      {
        swap: [
          ['["A", "B", "E"]', '"A, B, E"'],
          ['["C", "D"]', '("D", "C")'],
        ],
      },
    ],
    reject: [
      {
        why: "decide pelos totais",
        swap: [
          ["por_item = True", "por_item = False"],
          ['["A", "B", "E"]', '["B"]'],
          ['["C", "D"]', '["A", "C", "D", "E"]'],
        ],
      },
      {
        why: "olha só o tempo e mantém a ata",
        swap: [
          ['["A", "B", "E"]', '["A", "B", "D", "E"]'],
          ['["C", "D"]', '["C"]'],
        ],
      },
      {
        why: "trata taxa igual como piora",
        swap: [
          ['["A", "B", "E"]', '["E"]'],
          ['["C", "D"]', '["A", "B", "C", "D"]'],
        ],
      },
      {
        why: "perdoa o relatório por não ter devolução",
        swap: [
          ['["A", "B", "E"]', '["A", "B", "C", "E"]'],
          ['["C", "D"]', '["D"]'],
        ],
      },
      { why: "deixa uma tarefa sem decisão", swap: [['["C", "D"]', '["C"]']] },
      {
        why: "acerta as letras sem corrigir a comparação",
        swap: [["por_item = True", "por_item = False"]],
      },
    ],
  },
};
