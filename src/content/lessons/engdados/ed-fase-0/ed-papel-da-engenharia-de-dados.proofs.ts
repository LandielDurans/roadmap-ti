import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed01-sql-duplicatas": {
    accept: [
      {
        answer: `SELECT manifesto_id, COUNT(manifesto_id)
FROM despachos_publicados
GROUP BY manifesto_id
HAVING COUNT(manifesto_id) >= 2
ORDER BY manifesto_id ASC;`,
      },
      {
        answer: `SELECT manifesto_id, qtd FROM (
  SELECT manifesto_id, COUNT(*) AS qtd
  FROM despachos_publicados
  GROUP BY manifesto_id
)
WHERE qtd > 1
ORDER BY 1;`,
      },
    ],
    reject: [
      {
        why: "não filtra apenas os repetidos (esqueceu HAVING)",
        swap: [["HAVING COUNT(*) > 1\n", ""]],
      },
      {
        why: "usa limite errado (>= 3 perde quem repetiu 2 vezes)",
        swap: [["HAVING COUNT(*) > 1", "HAVING COUNT(*) > 2"]],
      },
      {
        why: "ordena em ordem decrescente em vez de crescente",
        swap: [["ORDER BY manifesto_id;", "ORDER BY manifesto_id DESC;"]],
      },
      {
        why: "solução preguiçosa com valores fixos do setup",
        answer: "SELECT 'M-102', 2 UNION ALL SELECT 'M-104', 3;",
      },
    ],
  },
  "ed01-achar-erro-reconciliacao": {
    accept: [{ answer: ["3", "5"] }, { answer: ["5", "3"] }],
    reject: [
      {
        why: "marcou apenas o porto vazio e ignorou a soma gravada maior que a lida",
        answer: ["3"],
      },
      { why: "marcou a linha de saída zero como se fosse o único erro", answer: ["6"] },
    ],
  },
  "ed01-sql-conciliacao": {
    accept: [
      {
        answer: `SELECT
  b.porto_id,
  COUNT(DISTINCT b.manifesto_id) AS qtd_bruta,
  (SELECT COUNT(*) FROM despachos_publicados p WHERE p.porto_id = b.porto_id) AS qtd_publicada
FROM despachos_brutos b
GROUP BY b.porto_id
HAVING COUNT(DISTINCT b.manifesto_id) != (
  SELECT COUNT(*) FROM despachos_publicados p WHERE p.porto_id = b.porto_id
)
ORDER BY b.porto_id ASC;`,
      },
    ],
    reject: [
      {
        why: "não conta manifestos distintos na bruta (conta envio duplicado da bruta como válido)",
        swap: [["COUNT(DISTINCT manifesto_id)", "COUNT(manifesto_id)"]],
      },
      {
        why: "usa INNER JOIN em vez de LEFT JOIN e perde porto ausente na publicada",
        swap: [["LEFT JOIN pub p", "INNER JOIN pub p"]],
      },
      {
        why: "não filtra apenas os divergentes (retorna também PRT-BEL)",
        swap: [["WHERE b.qtd_bruta <> COALESCE(p.qtd_publicada, 0)\n", ""]],
      },
      {
        why: "solução preguiçosa com valores fixos",
        answer: "SELECT 'PRT-MAN', 2, 3 UNION ALL SELECT 'PRT-SAN', 2, 0;",
      },
    ],
  },
  "ed01-calculo-completude": {
    accept: [{ answer: "94" }, { answer: "94,0" }, { answer: "94%" }],
    reject: [
      { why: "respondeu o percentual de erro em vez de completude", answer: "6" },
      { why: "respondeu a quantidade absoluta de válidos", answer: "235" },
    ],
  },
  "ed01-ficha-sla-despachos": {
    accept: [
      {
        answer:
          "Tabela: despachos_publicados (uma linha por manifesto confirmado)\nDono: Time de Plataforma de Dados\nFrescor: disponível até 06:15 diariamente\nCompletude: mínimo de 99% dos manifestos esperados\nAtraso: notificar no canal #dados-operacao e manter a versão anterior",
      },
      {
        answer:
          "1. Tabela: despachos_publicados, cada linha representa um despacho único por porto\n2. Dono: Engenharia de Dados\n3. Frescor: carga concluída até 6h20 antes do fechamento\n4. Completude: todos os portos obrigatórios presentes e sem duplicatas\n5. Atraso: alertar a operação e bloquear a atualização parcial do painel",
      },
      {
        answer:
          "Tabela: despachos_publicados com grão de manifesto único\nDono: Responsável pela engenharia de dados da cooperativa\nFrescor: atualizado até 06 horas com os embarques da véspera\nCompletude: 98 por cento de registros válidos incluindo PRT-MAN e PRT-SAN\nAtraso: avisar a diretoria no grupo de plantão e iniciar reprocessamento",
      },
    ],
    reject: [
      {
        why: "não informa horário verificável no Frescor",
        swap: [
          [
            "dados do dia anterior publicados até 06h30 no horário de Brasília",
            "dados publicados toda manhã cedo",
          ],
        ],
      },
      {
        why: "não define critério objetivo de Completude",
        swap: [
          [
            "100% dos portos ativos (incluindo PRT-MAN e PRT-SAN) presentes e 0 duplicatas de manifesto",
            "dados bons e conferidos pela equipe",
          ],
        ],
      },
      {
        why: "não informa ação ou aviso em Atraso",
        swap: [
          [
            "reter a publicação parcial, avisar no canal de operações até 06h40 e reprocessar após corrigir a origem",
            "esperar o dia seguinte",
          ],
        ],
      },
      {
        why: "não declara o grão na linha Tabela",
        swap: [
          [
            "despachos_publicados, grão de uma linha por manifesto único de despacho fluvial",
            "despachos_publicados",
          ],
        ],
      },
    ],
  },
};
