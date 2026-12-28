import type { LessonProofs } from "../../proofs";

const EMAIL = "CREATE UNIQUE INDEX comprador_email ON comprador (lower(email));\n";
const ASSENTO =
  "CREATE UNIQUE INDEX ingresso_assento ON ingresso (sessao_id, assento) WHERE status <> 'cancelado';\n";
const HISTORICO = "CREATE INDEX h ON ingresso (comprador_id, criado_em);\n";
const MAPA = "CREATE INDEX m ON ingresso (sessao_id, status);\n";

export const proofs: LessonProofs = {
  "dois-indices-tres-telas": {
    accept: [
      {
        // Data em ordem decrescente e status na frente: as duas buscas continuam atendidas.
        answer:
          "CREATE INDEX a ON ingresso (comprador_id, criado_em DESC);\nCREATE INDEX b ON ingresso (status, sessao_id);\n",
      },
    ],
    reject: [
      {
        why: "a data na frente mistura as compras de todo mundo",
        answer: `CREATE INDEX h ON ingresso (criado_em, comprador_id);\n${MAPA}`,
      },
      {
        why: "o índice do histórico não ajuda a ordenar",
        answer: `CREATE INDEX h ON ingresso (comprador_id);\n${MAPA}`,
      },
      {
        why: "sobra um índice que o do histórico já atende",
        answer: `${HISTORICO}${MAPA}CREATE INDEX t ON ingresso (comprador_id);\n`,
      },
      {
        why: "leva uma coluna que a busca não usa",
        answer: `CREATE INDEX h ON ingresso (comprador_id, criado_em, assento);\n${MAPA}`,
      },
      { why: "falta o mapa da sala", answer: HISTORICO },
      {
        why: "índice único proibiria dois ingressos pagos na mesma sessão",
        answer: `${HISTORICO}CREATE UNIQUE INDEX m ON ingresso (sessao_id, status);\n`,
      },
      {
        why: "índice parcial só serve a um dos status",
        answer: `${HISTORICO}CREATE INDEX m ON ingresso (sessao_id, status) WHERE status = 'pago';\n`,
      },
    ],
  },
  "um-assento-uma-venda": {
    accept: [
      {
        answer:
          "CREATE UNIQUE INDEX e ON comprador (upper(email));\nCREATE UNIQUE INDEX a ON ingresso (assento, sessao_id) WHERE status IN ('reservado', 'pago');\n",
      },
      {
        answer:
          "CREATE UNIQUE INDEX e ON comprador (email COLLATE NOCASE);\nCREATE UNIQUE INDEX a ON ingresso (sessao_id, assento) WHERE NOT status = 'cancelado';\n",
      },
    ],
    reject: [
      {
        why: "e-mail com maiúsculas passa",
        answer: `CREATE UNIQUE INDEX e ON comprador (email);\n${ASSENTO}`,
      },
      {
        why: "o índice do e-mail não é único",
        answer: `CREATE INDEX e ON comprador (lower(email));\n${ASSENTO}`,
      },
      {
        why: "sem filtro, o lugar cancelado nunca volta à venda",
        answer: `${EMAIL}CREATE UNIQUE INDEX a ON ingresso (sessao_id, assento);\n`,
      },
      {
        why: "reserva não segura o lugar",
        answer: `${EMAIL}CREATE UNIQUE INDEX a ON ingresso (sessao_id, assento) WHERE status = 'pago';\n`,
      },
      {
        why: "com o status no índice, reservado e pago convivem no mesmo lugar",
        answer: `${EMAIL}CREATE UNIQUE INDEX a ON ingresso (sessao_id, assento, status) WHERE status <> 'cancelado';\n`,
      },
      {
        why: "sem a sessão, o F12 só se vende uma vez na vida",
        answer: `${EMAIL}CREATE UNIQUE INDEX a ON ingresso (assento) WHERE status <> 'cancelado';\n`,
      },
      {
        why: "o índice dos assentos não é único",
        answer: `${EMAIL}CREATE INDEX a ON ingresso (sessao_id, assento) WHERE status <> 'cancelado';\n`,
      },
    ],
  },
  "multiplique-pelas-voltas": {
    accept: [{ answer: "3000" }, { answer: "3.000" }],
    reject: [
      { why: "leu uma volta só", answer: "250" },
      { why: "esqueceu as que o filtro jogou fora", answer: "2892" },
      { why: "são as linhas entregues pela junção", answer: "2894" },
    ],
  },
  "filtros-que-dispensam-o-indice": {
    accept: [{ answer: ["4", "6", "7"] }],
    reject: [
      { why: "a conta está do lado do valor, e a coluna está pura", answer: ["3", "4", "6", "7"] },
      { why: "o índice de expressão serve ao filtro com a expressão", answer: ["4", "5", "7"] },
      { why: "esquece a conversão de tipo", answer: ["4", "6"] },
    ],
  },
  "a-mesma-pergunta-tres-vezes": {
    accept: [{ answer: "40\n40\n39" }, { answer: "40, 40, 39" }],
    reject: [
      { why: "é o que aconteceria em READ COMMITTED", answer: "40\n39\n39" },
      { why: "a foto não vale depois do COMMIT", answer: "40\n40\n40" },
    ],
  },
  "tres-formas-de-vender": {
    accept: [
      { answer: ["lugares>=1", "for update", "6", "versao=5"] },
      { answer: ["lugares > 0", "FOR NO KEY UPDATE", "versao + 1", "versao = 5"] },
      { answer: ["lugares <> 0", "FOR UPDATE", "6", "versao = 5"] },
      { answer: ["lugares != 0", "FOR UPDATE", "6", "versao = 5"] },
      { answer: ["(lugares > 0)", "FOR UPDATE", "6", "versao = 5"] },
    ],
    reject: [
      { why: "vende com zero lugar", answer: ["lugares >= 0", "FOR UPDATE", "6", "versao = 5"] },
      {
        why: "FOR SHARE deixa as duas lerem",
        answer: ["lugares > 0", "FOR SHARE", "6", "versao = 5"],
      },
      {
        why: "a versão não sobe, e a próxima não percebe",
        answer: ["lugares > 0", "FOR UPDATE", "versao", "versao = 5"],
      },
      {
        why: "confere a versão nova, que ainda não existe",
        answer: ["lugares > 0", "FOR UPDATE", "6", "versao = 6"],
      },
    ],
  },
  "a-proxima-pagina": {
    accept: [
      {
        answer:
          "SELECT id, criado_em FROM ingresso\nWHERE criado_em < '2026-03-10 20:00' OR (criado_em = '2026-03-10 20:00' AND id < 6)\nORDER BY criado_em DESC, id DESC\nLIMIT 3;\n",
      },
      {
        // Busca o par do último visto em vez de escrevê-lo.
        answer:
          "SELECT id, criado_em FROM ingresso\nWHERE (criado_em, id) < (SELECT criado_em, id FROM ingresso WHERE id = 6)\nORDER BY criado_em DESC, id DESC\nLIMIT 3;\n",
      },
    ],
    reject: [
      {
        why: "OFFSET repete ingresso quando chega compra nova",
        answer:
          "SELECT id, criado_em FROM ingresso ORDER BY criado_em DESC, id DESC LIMIT 3 OFFSET 3;\n",
      },
      {
        why: "só a data pula os que empataram com o último visto",
        answer:
          "SELECT id, criado_em FROM ingresso WHERE criado_em < '2026-03-10 20:00' ORDER BY criado_em DESC, id DESC LIMIT 3;\n",
      },
      {
        why: "com <= na data, o próprio ingresso 6 se repete",
        answer:
          "SELECT id, criado_em FROM ingresso WHERE criado_em <= '2026-03-10 20:00' ORDER BY criado_em DESC, id DESC LIMIT 3;\n",
      },
      {
        why: "tira só o 6, e um id maior com a mesma data volta a aparecer",
        answer:
          "SELECT id, criado_em FROM ingresso WHERE criado_em <= '2026-03-10 20:00' AND id <> 6 ORDER BY criado_em DESC, id DESC LIMIT 3;\n",
      },
      {
        why: "compara cada coluna sozinha e perde data antiga com id alto",
        answer:
          "SELECT id, criado_em FROM ingresso WHERE criado_em <= '2026-03-10 20:00' AND id < 6 ORDER BY criado_em DESC, id DESC LIMIT 3;\n",
      },
      {
        why: "no empate, o maior id não vem primeiro",
        answer:
          "SELECT id, criado_em FROM ingresso WHERE (criado_em, id) < ('2026-03-10 20:00', 6) ORDER BY criado_em DESC, id LIMIT 3;\n",
      },
      {
        why: "falta o tamanho da página",
        answer:
          "SELECT id, criado_em FROM ingresso WHERE (criado_em, id) < ('2026-03-10 20:00', 6) ORDER BY criado_em DESC, id DESC;\n",
      },
    ],
  },
  "o-relatorio-de-dezembro": {
    accept: [{ answer: ["2", "4", "5", "6"] }],
    reject: [
      { why: "o Limit entregou só 20", answer: ["1", "4", "5", "6"] },
      { why: "não achou onde a estimativa errou", answer: ["2", "4", "6"] },
      { why: "linhas descartadas são efeito, não a condição", answer: ["2", "4", "5", "7"] },
    ],
  },
};
