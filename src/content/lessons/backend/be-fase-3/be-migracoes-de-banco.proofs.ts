import type { LessonProofs } from "../../proofs";

const DESFAZ_EDICAO = "cp producao/V1__cria_cliente.sql migration/V1__cria_cliente.sql";
const TELEFONE =
  "echo 'ALTER TABLE cliente ADD COLUMN telefone text;' > migration/V7__telefone_do_cliente.sql";
const COLUNA = [
  "echo 'ALTER TABLE encomenda ADD COLUMN destino text;' > migration/V5__coluna_destino.sql",
  "rm migration/V4__coluna_destino.sql",
];
const INDICE = "mv migration/V5_indice_destino.sql migration/V6__indice_destino.sql";

export const proofs: LessonProofs = {
  "um-changeset": {
    accept: [{ answer: ["runInTransaction", "rollback", "0", "drop"] }],
    reject: [
      {
        why: "espera que a coluna já exista",
        answer: ["runInTransaction", "rollback", "1", "DROP"],
      },
      {
        why: "undo não é a palavra do Liquibase",
        answer: ["runInTransaction", "undo", "0", "DROP"],
      },
    ],
  },
  "a-migracao-que-expande": {
    accept: [
      {
        answer:
          "ALTER TABLE encomenda ADD prioridade INT DEFAULT 0 NOT NULL;\nALTER TABLE encomenda ADD COLUMN destino VARCHAR(200) DEFAULT NULL;\n",
      },
    ],
    reject: [
      {
        why: "renomeia, e a versão antiga perde a coluna",
        swap: [["ADD COLUMN destino TEXT", "RENAME COLUMN endereco TO destino"]],
      },
      {
        why: "prioridade aceita nulo",
        swap: [["INTEGER NOT NULL DEFAULT 0", "INTEGER DEFAULT 0"]],
      },
      {
        why: "valor padrão errado",
        swap: [["DEFAULT 0", "DEFAULT 1"]],
      },
      {
        why: "destino obrigatório com texto inventado",
        swap: [["destino TEXT", "destino TEXT NOT NULL DEFAULT ''"]],
      },
      {
        why: "apaga a tabela e cria outra",
        answer:
          "DROP TABLE encomenda;\nCREATE TABLE encomenda (id INTEGER PRIMARY KEY, endereco TEXT, destino TEXT, prioridade INTEGER NOT NULL DEFAULT 0);\n",
      },
      {
        why: "falta a segunda coluna",
        answer: "ALTER TABLE encomenda ADD COLUMN destino TEXT;\n",
      },
      { why: "destino é texto", swap: [["destino TEXT", "destino INTEGER"]] },
    ],
  },
  "o-que-para-a-gravacao": {
    accept: [{ answer: ["2", "6"] }],
    reject: [
      { why: "NOT VALID não percorre a tabela", answer: ["2", "4", "6"] },
      { why: "VALIDATE deixa gravar", answer: ["2", "5", "6"] },
      { why: "a coluna com DEFAULT constante é imediata", answer: ["1", "2", "6"] },
      { why: "esquece a mudança de tipo", answer: ["2"] },
    ],
  },
  "um-lote-por-vez": {
    accept: [
      {
        answer: `WITH lote AS (
  SELECT id FROM encomenda
  WHERE endereco IS NOT NULL AND destino IS NULL
  ORDER BY id ASC LIMIT 5
)
UPDATE encomenda SET destino = endereco WHERE id IN (SELECT id FROM lote);
`,
      },
    ],
    reject: [
      { why: "copia tudo de uma vez", answer: "UPDATE encomenda SET destino = endereco;\n" },
      {
        why: "gasta vaga com linha já copiada",
        swap: [["destino IS NULL\n    AND endereco IS NOT NULL", "endereco IS NOT NULL"]],
      },
      {
        why: "gasta vaga com linha sem endereço",
        swap: [["\n    AND endereco IS NOT NULL", ""]],
      },
      {
        why: "usa uma faixa fixa de ids",
        answer:
          "UPDATE encomenda SET destino = endereco WHERE id BETWEEN 4 AND 8 AND destino IS NULL;\n",
      },
      { why: "começa pelo fim", swap: [["ORDER BY id", "ORDER BY id DESC"]] },
      { why: "sem limite", swap: [["\n  LIMIT 5", ""]] },
      { why: "não escolhe as de menor id", swap: [["\n  ORDER BY id", ""]] },
      { why: "escolhe pelo endereço, e não pelo id", swap: [["ORDER BY id", "ORDER BY endereco"]] },
    ],
  },
  "revise-a-pasta": {
    accept: [
      { answer: [DESFAZ_EDICAO, TELEFONE, ...COLUNA, INDICE] },
      {
        // Coluna na 4, motorista na 4.1, telefone junto da coluna e versão com data.
        answer: [
          DESFAZ_EDICAO,
          "cd migration",
          "mv V4__cria_motorista.sql V4_1__cria_motorista.sql",
          "printf 'alter table encomenda\\n  add destino varchar(200);\\n-- estava na V1\\nalter table cliente add column if not exists telefone text;\\n' > V4__coluna_destino.sql",
          "mv V5_indice_destino.sql V20260310.1432__indice_destino.sql",
        ],
      },
      {
        answer: [
          DESFAZ_EDICAO,
          "sed -i 's/RENAME COLUMN endereco TO destino/ADD COLUMN destino text/' migration/V4__coluna_destino.sql",
          "mv migration/V4__cria_motorista.sql migration/V10__cria_motorista.sql",
          "mv migration/V5_indice_destino.sql migration/V9__indice_destino.sql",
          TELEFONE,
        ],
      },
      {
        // O comentário cita o comando que saiu.
        answer: [
          DESFAZ_EDICAO,
          TELEFONE,
          "echo '/* no lugar de RENAME COLUMN endereco TO destino */ ALTER TABLE encomenda ADD COLUMN destino text;' > migration/V5__coluna_destino.sql",
          "rm migration/V4__coluna_destino.sql",
          INDICE,
        ],
      },
    ],
    reject: [
      {
        why: "muda a cópia da produção para combinar com a edição",
        answer: [
          "cp migration/V1__cria_cliente.sql producao/V1__cria_cliente.sql",
          TELEFONE,
          ...COLUNA,
          INDICE,
        ],
      },
      { why: "perde o telefone", answer: [DESFAZ_EDICAO, ...COLUNA, INDICE] },
      {
        why: "apaga o motorista para resolver a versão repetida",
        answer: [
          DESFAZ_EDICAO,
          TELEFONE,
          "rm migration/V4__cria_motorista.sql",
          "sed -i 's/RENAME COLUMN endereco TO destino/ADD COLUMN destino text/' migration/V4__coluna_destino.sql",
          INDICE,
        ],
      },
      {
        why: "só arruma os nomes e mantém o RENAME",
        answer: [
          DESFAZ_EDICAO,
          TELEFONE,
          "mv migration/V4__coluna_destino.sql migration/V5__coluna_destino.sql",
          INDICE,
        ],
      },
      {
        why: "o índice roda antes da coluna",
        answer: [
          DESFAZ_EDICAO,
          TELEFONE,
          "rm migration/V4__coluna_destino.sql",
          "echo 'ALTER TABLE encomenda ADD COLUMN destino text;' > migration/V8__coluna_destino.sql",
          INDICE,
        ],
      },
      {
        why: "o índice divide o arquivo com a coluna",
        answer: [
          DESFAZ_EDICAO,
          TELEFONE,
          ...COLUNA,
          "cat migration/V5_indice_destino.sql >> migration/V5__coluna_destino.sql",
          "rm migration/V5_indice_destino.sql",
        ],
      },
      {
        why: "o arquivo com um sublinhado só continua ignorado",
        answer: [
          DESFAZ_EDICAO,
          TELEFONE,
          ...COLUNA,
          "mv migration/V5_indice_destino.sql migration/V6_indice_destino.sql",
        ],
      },
      {
        why: "a coluna nova é obrigatória, e a versão antiga não a preenche",
        answer: [
          DESFAZ_EDICAO,
          TELEFONE,
          "echo 'ALTER TABLE encomenda ADD COLUMN destino text NOT NULL;' > migration/V5__coluna_destino.sql",
          "rm migration/V4__coluna_destino.sql",
          INDICE,
        ],
      },
      {
        why: "duas migrações na versão 6",
        answer: [
          DESFAZ_EDICAO,
          "echo 'ALTER TABLE cliente ADD COLUMN telefone text;' > migration/V6__telefone_do_cliente.sql",
          ...COLUNA,
          INDICE,
        ],
      },
      {
        why: "telefone obrigatório para na primeira linha que já existe na produção",
        answer: [
          DESFAZ_EDICAO,
          "echo 'ALTER TABLE cliente ADD COLUMN telefone text NOT NULL;' > migration/V7__telefone_do_cliente.sql",
          ...COLUNA,
          INDICE,
        ],
      },
      {
        why: "R__ não tem versão própria",
        answer: [
          DESFAZ_EDICAO,
          "echo 'ALTER TABLE cliente ADD COLUMN telefone text;' > migration/R__telefone_do_cliente.sql",
          ...COLUNA,
          INDICE,
        ],
      },
      {
        why: "V04 e V4 são a mesma versão",
        answer: [
          DESFAZ_EDICAO,
          TELEFONE,
          "echo 'ALTER TABLE encomenda ADD COLUMN destino text;' > migration/V04__coluna_destino.sql",
          "rm migration/V4__coluna_destino.sql",
          INDICE,
        ],
      },
      {
        why: "a cópia dos dados não é o primeiro passo",
        answer: [
          DESFAZ_EDICAO,
          TELEFONE,
          "echo 'ALTER TABLE encomenda ADD COLUMN destino text; UPDATE encomenda SET destino = endereco;' > migration/V5__coluna_destino.sql",
          "rm migration/V4__coluna_destino.sql",
          INDICE,
        ],
      },
    ],
  },
};
