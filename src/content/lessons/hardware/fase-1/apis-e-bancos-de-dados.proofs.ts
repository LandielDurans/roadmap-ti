import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-que-fazer-com-a-resposta": {
    accept: [
      {
        answer: `def decide(status):
    if not status:
        return "repete"
    match status // 100:
        case 2:
            return "apaga"
        case 5:
            return "repete"
    return "repete" if status in {408, 429} else "separa"
`,
      },
    ],
    reject: [
      { why: "só aceita o 200 exato", swap: [["200 <= status < 300", "status == 200"]] },
      {
        why: "repete para sempre o pedido errado",
        swap: [['return "separa"', 'return "repete"']],
      },
      {
        why: "apaga a leitura que parou na tela de login do Wi-Fi",
        swap: [["200 <= status < 300", "status < 400"]],
      },
      {
        why: "só repete três dos erros de servidor",
        swap: [["status >= 500", "status in (500, 502, 503)"]],
      },
      { why: "esquece o 429", swap: [["(408, 429)", "(408,)"]] },
      {
        why: "quebra quando não há resposta",
        swap: [["status is None or status in", "status in"]],
      },
      {
        why: "separa a leitura quando não há resposta",
        answer: `def decide(status):
    if status is None:
        return "separa"
    if 200 <= status < 300:
        return "apaga"
    return "repete" if status in (408, 429) or status >= 500 else "separa"
`,
      },
    ],
  },
  "quanto-tempo-esperando": {
    accept: [{ answer: "242" }, { answer: "242 s" }],
    reject: [
      { why: "não aplicou o teto", answer: "510" },
      { why: "usou o teto em todas", answer: "480" },
      { why: "contou só sete esperas", answer: "182" },
      { why: "respondeu só a última espera", answer: "60" },
    ],
  },
  "assine-so-o-que-precisa": {
    accept: [{ answer: ["+", "#", "0"] }, { answer: [" + ", "#", "Nenhum"] }],
    reject: [
      { why: "trocou os dois curingas", answer: ["#", "+", "0"] },
      { why: "o `+` não alcança o estado da bomba", answer: ["+", "+", "0"] },
      { why: "achou que o `+` pula níveis", answer: ["+", "#", "1"] },
      { why: "usou o asterisco do terminal", answer: ["*", "#", "0"] },
    ],
  },
  "a-tabela-de-leituras": {
    accept: [
      // Chave primária composta e regras no fim da tabela.
      {
        answer: `CREATE TABLE leitura (
  aparelho INTEGER NOT NULL,
  numero INTEGER NOT NULL,
  quando TEXT NOT NULL,
  temp REAL NOT NULL,
  PRIMARY KEY (aparelho, numero),
  FOREIGN KEY (aparelho) REFERENCES aparelho (id),
  CHECK (quando >= '2026-01-01T00:00:00Z'),
  CHECK (temp >= -40 AND temp <= 85)
);
`,
      },
      // Com um id próprio, índice único à parte e referência sem dizer a coluna.
      {
        answer: `CREATE TABLE leitura (
  id INTEGER PRIMARY KEY,
  aparelho INTEGER NOT NULL REFERENCES aparelho,
  numero INTEGER NOT NULL,
  quando TEXT NOT NULL CHECK (substr(quando, 1, 4) >= '2026'),
  temp REAL NOT NULL CHECK (temp >= -40 AND temp <= 85)
);
CREATE UNIQUE INDEX leitura_unica ON leitura (aparelho, numero);
`,
      },
    ],
    reject: [
      {
        why: "número único na tabela toda",
        swap: [["UNIQUE (aparelho, numero)", "UNIQUE (numero)"]],
      },
      {
        why: "deixa os limites de fora",
        swap: [["temp BETWEEN -40 AND 85", "temp > -40 AND temp < 85"]],
      },
      { why: "esquece que CHECK aceita vazio", swap: [["temp REAL NOT NULL", "temp REAL"]] },
      { why: "não liga à tabela de aparelhos", swap: [[" REFERENCES aparelho(id)", ""]] },
      {
        why: "aceita as repetidas quando a hora muda",
        swap: [["UNIQUE (aparelho, numero)", "UNIQUE (aparelho, numero, quando)"]],
      },
      {
        why: "só aceita 2026, e para de gravar no ano seguinte",
        swap: [["quando >= '2026-01-01'", "quando LIKE '2026%'"]],
      },
      { why: "só recusa 1970, e não 2025", swap: [["'2026-01-01'", "'1971-01-01'"]] },
    ],
  },
  "quem-ficou-mudo": {
    accept: [
      // Quem não tem leitura nova, com subconsulta.
      {
        answer: `SELECT a.nome, (SELECT MAX(quando) FROM leitura WHERE aparelho = a.id)
FROM aparelho a
WHERE NOT EXISTS (
  SELECT 1 FROM leitura l
  WHERE l.aparelho = a.id AND l.quando >= '2026-03-10T06:00:00Z'
);
`,
      },
      {
        answer: `WITH ultima AS (SELECT aparelho, MAX(quando) AS quando FROM leitura GROUP BY aparelho)
SELECT nome, u.quando FROM aparelho LEFT JOIN ultima u ON u.aparelho = id
WHERE COALESCE(u.quando, '') < '2026-03-10T06:00:00Z';
`,
      },
    ],
    reject: [
      { why: "esconde quem nunca falou", swap: [["LEFT JOIN", "JOIN"]] },
      {
        why: "a condição no `HAVING` esquece o `NULL`",
        swap: [["MAX(l.quando) IS NULL OR ", ""]],
      },
      {
        why: "olha qualquer leitura velha, e não a última",
        swap: [["MAX(l.quando) < '", "MIN(l.quando) < '"]],
      },
      {
        why: "trata as 6h em ponto como silêncio",
        swap: [["MAX(l.quando) < '", "MAX(l.quando) <= '"]],
      },
      { why: "junta dois aparelhos de mesmo nome", swap: [["GROUP BY a.id", "GROUP BY a.nome"]] },
    ],
  },
  "a-api-que-fala-demais": {
    accept: [{ answer: ["9", "3", "7"] }],
    reject: [
      { why: "culpou a consulta do token, que usa `?`", answer: ["3", "5", "9"] },
      { why: "culpou a execução, e não a montagem do comando", answer: ["3", "7", "10"] },
      { why: "não viu o segredo no log", answer: ["7", "9"] },
    ],
  },
  "a-madrugada-por-hora": {
    accept: [
      // Agrupa duas vezes, em vez de usar DISTINCT.
      {
        answer: `SELECT nome, hora, ROUND(AVG(temp), 1), COUNT(temp)
FROM (
  SELECT a.nome, l.numero, substr(replace(MIN(l.quando), 'T', ' '), 1, 13) || ':00' AS hora, MIN(l.temp) AS temp
  FROM leitura l JOIN aparelho a ON a.id = l.aparelho
  WHERE l.quando > '2026' AND l.temp > -127
  GROUP BY l.aparelho, l.numero
)
GROUP BY nome, hora
ORDER BY nome, hora;
`,
      },
      // Numera as cópias e fica com a primeira.
      {
        answer: `WITH n AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY aparelho, numero ORDER BY quando) AS copia FROM leitura
)
SELECT a.nome, strftime('%Y-%m-%d %H', n.quando) || ':00' AS hora, ROUND(AVG(n.temp), 1), COUNT(*)
FROM n JOIN aparelho a ON a.id = n.aparelho
WHERE n.copia = 1 AND n.temp != -127.0 AND strftime('%Y', n.quando) >= '2026'
GROUP BY a.nome, hora
ORDER BY 1, 2;
`,
      },
    ],
    reject: [
      { why: "conta as repetidas", swap: [["SELECT DISTINCT", "SELECT"]] },
      {
        why: "tira repetidas pelo valor, com `AVG(DISTINCT …)`",
        swap: [
          ["SELECT DISTINCT", "SELECT"],
          ["AVG(b.temp)", "AVG(DISTINCT b.temp)"],
          ["COUNT(*)", "COUNT(DISTINCT b.temp)"],
        ],
      },
      { why: "deixa o sensor solto na média", swap: [[" AND temp <> -127", ""]] },
      {
        why: "só tira 1970, e deixa 2025",
        swap: [["quando >= '2026-01-01'", "quando NOT LIKE '1970%'"]],
      },
      {
        why: "só mostra 2026, e some com o ano seguinte",
        swap: [["quando >= '2026-01-01'", "quando LIKE '2026%'"]],
      },
      {
        why: "corta as casas em vez de arredondar",
        swap: [["ROUND(AVG(b.temp), 1)", "CAST(AVG(b.temp) * 10 AS INTEGER) / 10.0"]],
      },
      {
        why: "joga fora temperatura abaixo de zero",
        swap: [["temp <> -127", "temp >= 0"]],
      },
      {
        why: "deixa todas as casas da média",
        swap: [["ROUND(AVG(b.temp), 1)", "AVG(b.temp)"]],
      },
      { why: "não ordena", swap: [["\nORDER BY a.nome, hora", ""]] },
      { why: "mostra a hora de 1970", swap: [["quando >= '2026-01-01' AND ", ""]] },
      {
        why: "junta a mesma hora de dias diferentes",
        swap: [["GROUP BY a.id, hora", "GROUP BY a.id, strftime('%H', b.quando)"]],
      },
      {
        why: "junta os dois aparelhos na mesma conta",
        swap: [["GROUP BY a.id, hora", "GROUP BY hora"]],
      },
      {
        why: "tira repetidas sem olhar o aparelho",
        swap: [
          [
            "SELECT DISTINCT aparelho, numero, quando, temp\n  FROM leitura\n  WHERE quando >= '2026-01-01' AND temp <> -127",
            "SELECT aparelho, numero, quando, temp\n  FROM leitura\n  WHERE quando >= '2026-01-01' AND temp <> -127\n  GROUP BY numero",
          ],
        ],
      },
      { why: "não arredonda", swap: [["ROUND(AVG(b.temp), 1)", "ROUND(AVG(b.temp), 0)"]] },
    ],
  },
};
