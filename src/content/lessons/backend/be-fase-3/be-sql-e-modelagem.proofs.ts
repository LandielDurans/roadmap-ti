import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "pagamento-que-se-defende": {
    accept: [
      {
        answer: `CREATE TABLE pagamento (
  id INTEGER PRIMARY KEY,
  ordem_id INTEGER NOT NULL,
  valor INTEGER NOT NULL,
  comprovante TEXT,
  FOREIGN KEY (ordem_id) REFERENCES ordem (id),
  UNIQUE (comprovante),
  CHECK (valor >= 1)
);
`,
      },
      { swap: [["REFERENCES ordem(id)", "REFERENCES ordem"]] },
    ],
    reject: [
      { why: "aceita linha sem ordem", swap: [["ordem_id INTEGER NOT NULL", "ordem_id INTEGER"]] },
      { why: "aceita linha sem valor", swap: [["valor INTEGER NOT NULL", "valor INTEGER"]] },
      { why: "a ordem pode não existir", swap: [[" REFERENCES ordem(id)", ""]] },
      {
        why: "a ordem aponta para a coluna errada",
        swap: [["REFERENCES ordem(id)", "REFERENCES ordem(cliente_id)"]],
      },
      {
        why: "aponta para a tabela de clientes",
        swap: [["REFERENCES ordem(id)", "REFERENCES cliente(id)"]],
      },
      { why: "aceita qualquer valor", swap: [[" CHECK (valor > 0)", ""]] },
      { why: "aceita valor zero", swap: [["valor > 0", "valor >= 0"]] },
      { why: "aceita negativo, só recusa zero", swap: [["valor > 0", "valor <> 0"]] },
      { why: "recusa o valor 1, que é maior que zero", swap: [["valor > 0", "valor > 1"]] },
      { why: "aceita comprovante repetido", swap: [["TEXT UNIQUE", "TEXT"]] },
      {
        why: "comprovante deixou de ser opcional",
        swap: [["TEXT UNIQUE", "TEXT NOT NULL UNIQUE"]],
      },
      {
        why: "só um pagamento por ordem",
        swap: [["ordem_id INTEGER NOT NULL", "ordem_id INTEGER NOT NULL UNIQUE"]],
      },
    ],
  },
  "todos-os-clientes": {
    accept: [
      {
        answer: `SELECT c.nome,
  (SELECT COUNT(*) FROM ordem o WHERE o.cliente_id = c.id AND o.status = 'concluida') AS concluidas
FROM cliente c
ORDER BY c.nome;
`,
      },
      {
        answer: `SELECT c.nome, COUNT(*) FILTER (WHERE o.status = 'concluida') AS concluidas
FROM cliente c
LEFT JOIN ordem o ON o.cliente_id = c.id
GROUP BY c.id, c.nome
ORDER BY c.nome;
`,
      },
    ],
    reject: [
      { why: "quem não tem ordem some", swap: [["LEFT JOIN", "JOIN"]] },
      {
        why: "o filtro no `WHERE` tira quem não tem concluída",
        swap: [["  AND o.status = 'concluida'", "WHERE o.status = 'concluida'"]],
      },
      { why: "conta 1 para quem não tem nenhuma", swap: [["COUNT(o.id)", "COUNT(*)"]] },
      {
        why: "conta todas as ordens, e não só as concluídas",
        swap: [["\n  AND o.status = 'concluida'", ""]],
      },
      {
        why: "agrupa pelo nome e junta dois clientes",
        swap: [["GROUP BY c.id", "GROUP BY c.nome"]],
      },
      { why: "não ordena por nome", swap: [["\nORDER BY c.nome", ""]] },
      { why: "ordena pela quantidade", swap: [["ORDER BY c.nome", "ORDER BY concluidas DESC"]] },
      {
        why: "colunas trocadas de lugar",
        swap: [["c.nome, COUNT(o.id) AS concluidas", "COUNT(o.id) AS concluidas, c.nome"]],
      },
    ],
  },
  "ordens-que-nao-fecham": {
    accept: [
      {
        answer: `SELECT * FROM (
  SELECT o.id AS ordem_id,
    (SELECT SUM(valor) FROM item WHERE ordem_id = o.id) AS cobrado,
    COALESCE((SELECT SUM(valor) FROM pagamento WHERE ordem_id = o.id), 0) AS pago
  FROM ordem o
)
WHERE cobrado != pago
ORDER BY ordem_id DESC;
`,
      },
    ],
    reject: [
      {
        why: "junta itens e pagamentos sem resumir antes, e só troca a junção",
        answer: `SELECT i.ordem_id, SUM(i.valor) AS cobrado, COALESCE(SUM(p.valor), 0) AS pago
FROM item i
LEFT JOIN pagamento p ON p.ordem_id = i.ordem_id
GROUP BY i.ordem_id
HAVING SUM(i.valor) <> COALESCE(SUM(p.valor), 0)
ORDER BY i.ordem_id DESC;
`,
      },
      {
        why: "usa `DISTINCT` para esconder a multiplicação",
        answer: `SELECT i.ordem_id, SUM(DISTINCT i.valor) AS cobrado, COALESCE(SUM(DISTINCT p.valor), 0) AS pago
FROM item i
LEFT JOIN pagamento p ON p.ordem_id = i.ordem_id
GROUP BY i.ordem_id
HAVING SUM(DISTINCT i.valor) <> COALESCE(SUM(DISTINCT p.valor), 0)
ORDER BY i.ordem_id DESC;
`,
      },
      { why: "esquece a ordem sem pagamento", swap: [["LEFT JOIN", "JOIN"]] },
      {
        why: "compara com `NULL`, e a ordem sem pagamento some",
        swap: [["c.total <> COALESCE(p.total, 0)", "c.total <> p.total"]],
      },
      {
        why: "mostra vazio no lugar de 0",
        swap: [["COALESCE(p.total, 0) AS pago", "p.total AS pago"]],
      },
      {
        why: "só lista quem pagou a menos",
        swap: [["c.total <> COALESCE", "c.total > COALESCE"]],
      },
      {
        why: "lista também as ordens que fecham",
        swap: [["\nWHERE c.total <> COALESCE(p.total, 0)", ""]],
      },
      { why: "começa pelo menor número", swap: [["c.ordem_id DESC", "c.ordem_id"]] },
      { why: "não ordena", swap: [["\nORDER BY c.ordem_id DESC", ""]] },
    ],
  },
  "ultima-ordem": {
    accept: [
      {
        answer: `SELECT o.cliente_id, o.id, o.aberta_em
FROM ordem o
JOIN (SELECT cliente_id, MAX(aberta_em) AS ultima FROM ordem GROUP BY cliente_id) u
  ON u.cliente_id = o.cliente_id AND u.ultima = o.aberta_em
ORDER BY o.cliente_id;
`,
      },
      {
        answer: `SELECT cliente_id, id, aberta_em
FROM ordem o
WHERE NOT EXISTS (
  SELECT 1 FROM ordem n WHERE n.cliente_id = o.cliente_id AND n.aberta_em > o.aberta_em
)
ORDER BY cliente_id;
`,
      },
    ],
    reject: [
      {
        why: "uma numeração só para todos os clientes",
        swap: [["PARTITION BY cliente_id ORDER BY aberta_em DESC", "ORDER BY aberta_em DESC"]],
      },
      { why: "pega a mais antiga", swap: [["aberta_em DESC)", "aberta_em)"]] },
      { why: "não filtra a posição", swap: [["\nWHERE posicao = 1", ""]] },
      { why: "pega as duas últimas", swap: [["posicao = 1", "posicao <= 2"]] },
      {
        why: "supõe que o maior `id` é o mais recente",
        swap: [["ORDER BY aberta_em DESC)", "ORDER BY id DESC)"]],
      },
      {
        why: "só considera as concluídas",
        swap: [["  FROM ordem\n)", "  FROM ordem\n  WHERE status = 'concluida'\n)"]],
      },
      {
        why: "ordena pela data, e não pelo cliente",
        swap: [["\nORDER BY cliente_id;", "\nORDER BY aberta_em;"]],
      },
    ],
  },
  "relatorio-da-oficina": {
    accept: [
      {
        answer: `WITH validos AS (
  SELECT o.cliente_id, substr(p.pago_em, 1, 7) AS mes, p.valor
  FROM pagamento p
  JOIN ordem o ON o.id = p.ordem_id AND o.status != 'cancelada'
)
SELECT c.nome, v.mes, SUM(v.valor) AS recebido,
  (SELECT SUM(a.valor) FROM validos a WHERE a.cliente_id = v.cliente_id AND a.mes <= v.mes) AS acumulado
FROM validos v
JOIN cliente c ON c.id = v.cliente_id
GROUP BY v.cliente_id, v.mes
ORDER BY c.nome, v.mes;
`,
      },
      {
        answer: `SELECT c.nome, strftime('%Y-%m', p.pago_em) AS mes, SUM(p.valor) AS recebido,
  SUM(SUM(p.valor)) OVER (PARTITION BY c.id ORDER BY strftime('%Y-%m', p.pago_em)) AS acumulado
FROM cliente c
JOIN ordem o ON o.cliente_id = c.id
JOIN pagamento p ON p.ordem_id = o.id
WHERE o.status IN ('aberta', 'concluida')
GROUP BY c.id, mes
ORDER BY c.nome, mes;
`,
      },
    ],
    reject: [
      {
        why: "conta o pagamento da ordem cancelada",
        swap: [["\n  WHERE o.status <> 'cancelada'", ""]],
      },
      {
        why: "só conta ordem concluída, e perde a aberta que já pagou",
        swap: [["o.status <> 'cancelada'", "o.status = 'concluida'"]],
      },
      {
        why: "uma linha por pagamento, sem agrupar o mês",
        swap: [
          ["SUM(p.valor) AS recebido", "p.valor AS recebido"],
          ["\n  GROUP BY o.cliente_id, substr(p.pago_em, 1, 7)", ""],
        ],
      },
      {
        why: "acumula todos os clientes juntos",
        swap: [["PARTITION BY m.cliente_id ORDER BY m.mes", "ORDER BY m.mes"]],
      },
      {
        why: "mostra o total do cliente em toda linha, sem acumular",
        swap: [["PARTITION BY m.cliente_id ORDER BY m.mes", "PARTITION BY m.cliente_id"]],
      },
      {
        why: "o acumulado repete o recebido",
        swap: [
          ["SUM(m.recebido) OVER (PARTITION BY m.cliente_id ORDER BY m.mes) AS", "m.recebido AS"],
        ],
      },
      {
        why: "junta dois clientes de mesmo nome",
        swap: [["PARTITION BY m.cliente_id", "PARTITION BY c.nome"]],
      },
      {
        why: "o acumulado deixa de fora o próprio mês",
        swap: [
          [
            "ORDER BY m.mes) AS acumulado",
            "ORDER BY m.mes ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS acumulado",
          ],
        ],
      },
      {
        why: "agrupa por dia, e não por mês",
        swap: [
          ["substr(p.pago_em, 1, 7) AS mes", "p.pago_em AS mes"],
          ["GROUP BY o.cliente_id, substr(p.pago_em, 1, 7)", "GROUP BY o.cliente_id, p.pago_em"],
        ],
      },
      {
        why: "mostra só o mês, sem o ano",
        swap: [["substr(p.pago_em, 1, 7) AS mes", "substr(p.pago_em, 6, 2) AS mes"]],
      },
      {
        why: "usa o mês em que a ordem abriu, e não o do pagamento",
        swap: [
          ["substr(p.pago_em, 1, 7) AS mes", "substr(o.aberta_em, 1, 7) AS mes"],
          ["GROUP BY o.cliente_id, substr(p.pago_em, 1, 7)", "GROUP BY o.cliente_id, mes"],
        ],
      },
      { why: "não ordena", swap: [["\nORDER BY c.nome, m.mes;", ";"]] },
      {
        why: "ordena só pelo mês",
        swap: [["\nORDER BY c.nome, m.mes;", "\nORDER BY m.mes, c.nome;"]],
      },
      {
        why: "traz também quem não pagou nada",
        swap: [
          [
            "FROM por_mes m\nJOIN cliente c ON c.id = m.cliente_id",
            "FROM cliente c\nLEFT JOIN por_mes m ON c.id = m.cliente_id",
          ],
        ],
      },
    ],
  },
};
