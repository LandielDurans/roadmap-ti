import type { LessonProofs } from "../../proofs";

const BASE =
  "CREATE TABLE apicultor (id INTEGER PRIMARY KEY, nome TEXT NOT NULL); CREATE TABLE apiario (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);";

export const proofs: LessonProofs = {
  "a-frase-que-desmente": {
    accept: [{ answer: ["4", "7"] }],
    reject: [
      { why: "a pessoa com dois apiários não contraria a regra", answer: ["3", "4", "7"] },
      { why: "esqueceu o apiário sem ninguém", answer: ["4"] },
    ],
  },
  "da-conversa-as-tabelas": {
    accept: [
      {
        answer:
          "CREATE TABLE apiario (id INT PRIMARY KEY, nome VARCHAR(60) NOT NULL); CREATE TABLE apicultor (id INT PRIMARY KEY, nome VARCHAR(60) NOT NULL); CREATE TABLE cuidado (id INTEGER PRIMARY KEY, apicultor_id INT NOT NULL, apiario_id INT NOT NULL, parte NUMERIC NOT NULL CHECK (parte > 0 AND parte <= 100), desde DATE NOT NULL, FOREIGN KEY (apicultor_id) REFERENCES apicultor(id), FOREIGN KEY (apiario_id) REFERENCES apiario(id)); CREATE UNIQUE INDEX um_por_apiario ON cuidado (apicultor_id, apiario_id);",
      },
      {
        answer: `${BASE} CREATE TABLE cuidado (apiario_id INTEGER NOT NULL REFERENCES apiario ON DELETE CASCADE, apicultor_id INTEGER NOT NULL REFERENCES apicultor ON DELETE RESTRICT, parte REAL NOT NULL, desde TEXT NOT NULL, UNIQUE (apicultor_id, apiario_id));`,
      },
      {
        answer:
          // Para o banco, `Apiario`, `APIARIO` e `apiario` são o mesmo nome.
          "CREATE TABLE APICULTOR (ID INTEGER PRIMARY KEY, NOME TEXT NOT NULL); CREATE TABLE Apiario (id INTEGER PRIMARY KEY, nome TEXT NOT NULL); CREATE TABLE CUIDADO (APIARIO_ID INTEGER NOT NULL REFERENCES Apiario(id), APICULTOR_ID INTEGER NOT NULL REFERENCES APICULTOR(ID), PARTE INTEGER NOT NULL, DESDE DATE NOT NULL, PRIMARY KEY (APIARIO_ID, APICULTOR_ID));",
      },
      {
        answer:
          "CREATE TABLE apicultor (nome TEXT NOT NULL, id INTEGER NOT NULL, CONSTRAINT quem PRIMARY KEY (id)); CREATE TABLE apiario (id INTEGER PRIMARY KEY, nome TEXT NOT NULL); CREATE TABLE cuidado (desde DATE NOT NULL, parte SMALLINT NOT NULL, apiario_id INTEGER NOT NULL, apicultor_id INTEGER NOT NULL, CONSTRAINT dupla PRIMARY KEY (apicultor_id, apiario_id), CONSTRAINT lugar FOREIGN KEY (apiario_id) REFERENCES apiario (id), CONSTRAINT gente FOREIGN KEY (apicultor_id) REFERENCES apicultor (id));",
      },
    ],
    reject: [
      {
        why: "um cuidador só por apiário",
        answer: `${BASE} CREATE TABLE cuidado (apiario_id INTEGER PRIMARY KEY NOT NULL REFERENCES apiario(id), apicultor_id INTEGER NOT NULL REFERENCES apicultor(id), parte INTEGER NOT NULL, desde TEXT NOT NULL);`,
      },
      {
        why: "a mesma dupla entra duas vezes",
        swap: [
          ["desde DATE NOT NULL,\n  PRIMARY KEY (apiario_id, apicultor_id)", "desde DATE NOT NULL"],
        ],
      },
      {
        why: "com a data na chave, a dupla se repete",
        swap: [["(apiario_id, apicultor_id)", "(apiario_id, apicultor_id, desde)"]],
      },
      {
        why: "a ponta aceita vazio",
        swap: [["apicultor_id INTEGER NOT NULL", "apicultor_id INTEGER"]],
      },
      { why: "a parte aceita vazio", swap: [["parte INTEGER NOT NULL", "parte INTEGER"]] },
      { why: "a data aceita vazio", swap: [["desde DATE NOT NULL", "desde DATE"]] },
      {
        why: "aponta para gente que não existe",
        swap: [["NOT NULL REFERENCES apicultor(id)", "NOT NULL"]],
      },
      {
        why: "apiário sem nome",
        swap: [
          [
            "apiario (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)",
            "apiario (id INTEGER PRIMARY KEY, nome TEXT)",
          ],
        ],
      },
    ],
  },
  "o-lote-de-dois-dias": {
    accept: [
      {
        answer:
          "CREATE TABLE colheita (id INTEGER PRIMARY KEY, dia TEXT NOT NULL, lote_id INT NOT NULL REFERENCES lote, quilos NUMERIC(6,1) NOT NULL, UNIQUE (dia, lote_id)); INSERT INTO colheita (lote_id, dia, quilos) VALUES (7, '2026-03-03', 22); INSERT INTO colheita (lote_id, dia, quilos) VALUES (7, '2026-03-02', 30);",
      },
      {
        answer:
          "CREATE TABLE COLHEITA (LOTE_ID INTEGER NOT NULL REFERENCES LOTE(ID), DIA DATE NOT NULL, QUILOS REAL NOT NULL, PRIMARY KEY (LOTE_ID, DIA)); INSERT INTO COLHEITA VALUES (7, '2026-03-02', 30), (7, '2026-03-03', 22);",
      },
      {
        answer:
          "CREATE TABLE colheita (lote_id INT NOT NULL, dia DATE NOT NULL, quilos INT NOT NULL CHECK (quilos > 0), CONSTRAINT um_por_dia PRIMARY KEY (dia, lote_id), FOREIGN KEY (lote_id) REFERENCES lote (id)); INSERT INTO colheita VALUES (7, '2026-03-02', 30), (7, '2026-03-03', 22);",
      },
    ],
    reject: [
      {
        why: "o mesmo lote entra duas vezes no dia",
        swap: [[",\n  PRIMARY KEY (lote_id, dia)", ""]],
      },
      { why: "um lote por dia no mundo inteiro", swap: [["(lote_id, dia)\n)", "(dia)\n)"]] },
      { why: "o dia aceita vazio", swap: [["dia DATE NOT NULL", "dia DATE"]] },
      { why: "aceita lote inexistente", swap: [[" REFERENCES lote(id)", ""]] },
      { why: "não gravou o segundo dia", swap: [[",\n  (7, '2026-03-03', 22)", ""]] },
      { why: "somou os dois dias numa linha", swap: [["30),\n  (7, '2026-03-03', 22)", "52)"]] },
    ],
  },
  "as-perguntas-que-faltam": {
    accept: [
      {
        answer:
          "Uma entrega pode ir para mais de um tambor?\nAlguma entrega pode ficar de fora?\nCada tambor tem mel de uma pessoa só?",
      },
      {
        answer:
          "Quantos tambores cada entrega ocupa? Tem mel que fica sem tambor? De quantas entregas pode vir o mel de um tambor?",
      },
      {
        answer:
          "Se o mel da Zefa não couber num tambor, vocês dividem em dois? Tem mel que é vendido direto, sem entrar em tambor? Vocês já misturaram o mel de duas pessoas no mesmo tambor?",
      },
      {
        answer:
          "Já aconteceu de uma entrega encher um tambor e continuar em outro?\nTodo mel que chega vai para tambor, ou algum fica em balde esperando?\nUm tambor recebe mel de quantas entregas, só uma ou várias?",
      },
      {
        answer:
          "Pode uma carga ocupar vários tambores? E pode não ir para nenhum, quando é recusada? O mesmo tambor junta cargas de gente diferente?",
      },
      {
        answer:
          "Uma entrega sempre cabe num tambor só?\nToda entrega vai para tambor?\nDá para um tambor receber mel de mais de uma entrega?",
      },
      {
        answer:
          "Já precisou usar mais tambores para a mesma entrega? Já teve entrega que voltou para casa? Já puseram duas entregas no mesmo tambor?",
      },
      {
        answer:
          "O mel de uma entrega pode ficar em tambores diferentes? Existe entrega que nunca chega a um tambor? Num tambor entra mel de quantas pessoas?",
      },
    ],
    reject: [
      {
        why: "não pergunta sobre a mistura",
        answer:
          "Uma entrega pode ir para mais de um tambor? Já teve entrega que não foi para tambor nenhum? Uma entrega vai sempre para um tambor só?",
      },
      {
        why: "não pergunta pela mistura",
        answer:
          "Uma entrega grande pode ocupar mais de um barril? Tem mel que não entra em barril nenhum?",
      },
      {
        why: "não pergunta pelo que fica de fora",
        answer:
          "Uma entrega pode ir para dois tambores? O mesmo tambor recebe mel de várias pessoas?",
      },
      {
        why: "não pergunta se a entrega se espalha",
        answer:
          "Tem mel que chega e não entra em tambor nenhum? O mesmo tambor recebe mel de duas pessoas?",
      },
      {
        why: "colou o enunciado",
        answer:
          "O mel de cada entrega vai para um tambor. O lado da entrega, perguntando se ela pode se espalhar; o lado da entrega, perguntando se ela pode ficar de fora; o lado do tambor, perguntando sobre a mistura.",
      },
      {
        why: "afirma em vez de perguntar",
        answer:
          "Uma entrega vai para mais de um tambor. Pode não ir para nenhum. O tambor mistura várias entregas.",
      },
    ],
  },
  "a-horta-do-bairro": {
    accept: [
      {
        answer: [
          "o{",
          "o{",
          "canteiro",
          "tarefa",
          "vizinho_id,canteiro_id",
          "canteiro_id",
          "not null",
        ],
      },
    ],
    reject: [
      {
        why: "todo canteiro teria colheita",
        answer: [
          "|{",
          "o{",
          "canteiro",
          "tarefa",
          "canteiro_id, vizinho_id",
          "canteiro_id",
          "NOT NULL",
        ],
      },
      {
        why: "um vizinho por canteiro",
        answer: ["o{", "o{", "canteiro", "tarefa", "canteiro_id", "canteiro_id", "NOT NULL"],
      },
      {
        why: "a tarefa na chave deixa a pessoa repetir",
        answer: [
          "o{",
          "o{",
          "canteiro",
          "tarefa",
          "canteiro_id, vizinho_id, tarefa",
          "canteiro_id",
          "NOT NULL",
        ],
      },
      {
        why: "colheita sem canteiro",
        answer: [
          "o{",
          "o{",
          "canteiro",
          "tarefa",
          "canteiro_id, vizinho_id",
          "canteiro_id",
          "NULL",
        ],
      },
    ],
  },
};
