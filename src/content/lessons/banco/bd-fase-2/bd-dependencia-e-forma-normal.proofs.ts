import type { LessonProofs } from "../../proofs";

const TABELAS =
  "CREATE TABLE apicultor (cadastro TEXT PRIMARY KEY, nome TEXT, municipio TEXT); CREATE TABLE entrega (recibo INTEGER PRIMARY KEY, cadastro TEXT REFERENCES apicultor(cadastro), quilos INTEGER);";

export const proofs: LessonProofs = {
  "as-frases-do-laudo": {
    accept: [
      {
        answer:
          "Sabendo o laudo, sei o lote, a umidade e o laboratório. Sabendo o lote, sei a florada. Sabendo o laboratório, sei a cidade.",
      },
      {
        answer:
          "numero do laudo -> lote, laboratorio, umidade\nlote -> florada\nlaboratorio -> cidade",
      },
      {
        answer:
          "O número do laudo determina a umidade e o lote analisado. A florada depende do lote, e não do laudo. A cidade depende só do laboratório.",
      },
      {
        answer:
          "Conhecendo o número do laudo, conheço o lote, o laboratório e a umidade. Conhecendo o lote, conheço a florada. Conhecendo o laboratório, conheço a cidade.",
      },
      {
        answer:
          "O laudo me dá lote, laboratório e umidade. O lote me dá a florada. O laboratório me dá a cidade.",
      },
      {
        answer:
          "Sabendo o número do laudo, sei\nlote, laboratório e umidade\nlote => florada\nlaboratório => cidade",
      },
    ],
    reject: [
      {
        why: "negou as três",
        answer:
          "O laudo não determina a umidade. O lote não determina a florada. A cidade não depende do laboratório.",
      },
      {
        why: "florada e lote ao contrário",
        answer:
          "Sabendo o laudo, sei o lote e a umidade. Sabendo a florada, sei o lote. Sabendo o laboratório, sei a cidade.",
      },
      {
        why: "tudo pendurado no laudo",
        answer:
          "Sabendo o número do laudo, sei o lote, a florada, o laboratório, a cidade e a umidade.",
      },
      {
        why: "colou o enunciado",
        answer:
          "O laboratório mandou uma planilha com as colunas número do laudo, lote, florada, laboratório, cidade e umidade. Cada laudo analisa um lote. Um lote vem de uma florada só. Cada laboratório fica numa cidade, e o mesmo lote pode ter vários laudos. Escreva as dependências no formato “sabendo isto, sei aquilo”, dizendo:\n- o que o laudo determina;\n- de onde vem a florada;\n- de onde vem a cidade.",
      },
    ],
  },
  "colmeia-em-dois-lugares": {
    accept: [
      {
        answer:
          "WITH pares AS (SELECT DISTINCT colmeia, apiario FROM colheita_bruta) SELECT colmeia, count(*) AS n FROM pares GROUP BY colmeia HAVING count(*) >= 2 ORDER BY n",
      },
      {
        answer:
          "SELECT * FROM (SELECT colmeia, count(DISTINCT apiario) AS n FROM colheita_bruta GROUP BY colmeia) WHERE n > 1",
      },
    ],
    reject: [
      {
        why: "conta colheitas",
        swap: [["HAVING count(DISTINCT apiario) > 1", "HAVING count(*) > 1"]],
      },
      {
        why: "mostra a contagem errada",
        swap: [["SELECT colmeia, count(DISTINCT apiario)", "SELECT colmeia, count(*)"]],
      },
      { why: "agrupa pelo par", swap: [["GROUP BY colmeia", "GROUP BY colmeia, apiario"]] },
      { why: "não filtra", swap: [["\nHAVING count(DISTINCT apiario) > 1", ""]] },
      { why: "copiou à mão", answer: "SELECT 'C-02', 2" },
    ],
  },
  "as-colunas-de-carona": {
    accept: [{ answer: ["4", "8"] }],
    reject: [
      { why: "tirou o técnico junto", answer: ["4", "7", "8"] },
      { why: "só viu a terceira forma", answer: ["8"] },
    ],
  },
  "uma-florada-a-mais": {
    accept: [{ answer: "3" }],
    reject: [
      { why: "uma linha por fato", answer: "1" },
      { why: "deu o total", answer: "15" },
    ],
  },
  "a-juncao-que-inventa": {
    accept: [{ answer: "7" }],
    reject: [
      { why: "achou que volta uma por recibo", answer: "4" },
      { why: "multiplicou tudo", answer: "16" },
    ],
  },
  "separar-sem-perder": {
    accept: [
      {
        answer:
          "CREATE TABLE apicultor (cadastro VARCHAR(10) NOT NULL PRIMARY KEY, nome VARCHAR(80), municipio VARCHAR(80)); INSERT INTO apicultor SELECT cadastro, MAX(nome), MAX(municipio) FROM entrega_bruta GROUP BY cadastro; CREATE TABLE entrega (quilos INT, cadastro VARCHAR(10), recibo INT, PRIMARY KEY (recibo), FOREIGN KEY (cadastro) REFERENCES apicultor (cadastro)); INSERT INTO entrega SELECT quilos, cadastro, recibo FROM entrega_bruta;",
      },
      {
        answer:
          "CREATE TABLE APICULTOR (CADASTRO TEXT PRIMARY KEY, NOME TEXT, MUNICIPIO TEXT); CREATE TABLE ENTREGA (RECIBO INTEGER PRIMARY KEY, CADASTRO TEXT REFERENCES APICULTOR(CADASTRO), QUILOS INTEGER); INSERT INTO APICULTOR SELECT DISTINCT CADASTRO, NOME, MUNICIPIO FROM ENTREGA_BRUTA; INSERT INTO ENTREGA SELECT RECIBO, CADASTRO, QUILOS FROM ENTREGA_BRUTA;",
      },
      {
        answer:
          "CREATE TABLE apicultor (cadastro TEXT PRIMARY KEY, nome TEXT, municipio TEXT); CREATE TABLE entrega (recibo INTEGER PRIMARY KEY, cadastro TEXT REFERENCES apicultor, quilos INTEGER); INSERT INTO apicultor SELECT cadastro, nome, municipio FROM entrega_bruta WHERE true ON CONFLICT DO NOTHING; INSERT INTO entrega SELECT recibo, cadastro, quilos FROM entrega_bruta;",
      },
    ],
    reject: [
      {
        why: "agrupou pelo nome e perdeu uma Maria",
        answer: `${TABELAS} INSERT INTO apicultor SELECT MIN(cadastro), nome, MIN(municipio) FROM entrega_bruta GROUP BY nome; INSERT INTO entrega SELECT recibo, (SELECT a.cadastro FROM apicultor a WHERE a.nome = b.nome), quilos FROM entrega_bruta b;`,
      },
      {
        why: "`DISTINCT` nas entregas apaga recibo igual",
        answer: `${TABELAS} INSERT INTO apicultor SELECT DISTINCT cadastro, nome, municipio FROM entrega_bruta; INSERT INTO entrega (cadastro, quilos) SELECT DISTINCT cadastro, quilos FROM entrega_bruta;`,
      },
      {
        why: "dados copiados à mão",
        answer: `${TABELAS} INSERT INTO apicultor VALUES ('A-7','Maria Alves','Picos'),('A-9','Maria Alves','Crato'),('B-1','Raimundo',NULL); INSERT INTO entrega VALUES (101,'A-7',40),(102,'A-9',22),(103,'A-7',40),(104,'B-1',31);`,
      },
      {
        why: "deixou o nome na entrega",
        answer:
          "CREATE TABLE apicultor (cadastro TEXT PRIMARY KEY, nome TEXT, municipio TEXT); CREATE TABLE entrega (recibo INTEGER PRIMARY KEY, cadastro TEXT REFERENCES apicultor(cadastro), nome TEXT, quilos INTEGER); INSERT INTO apicultor SELECT DISTINCT cadastro, nome, municipio FROM entrega_bruta; INSERT INTO entrega SELECT recibo, cadastro, nome, quilos FROM entrega_bruta;",
      },
      {
        why: "levou os quilos para a pessoa também",
        answer:
          "CREATE TABLE apicultor (cadastro TEXT PRIMARY KEY, nome TEXT, municipio TEXT, quilos INTEGER); CREATE TABLE entrega (recibo INTEGER PRIMARY KEY, cadastro TEXT REFERENCES apicultor(cadastro), quilos INTEGER); INSERT INTO apicultor SELECT cadastro, nome, municipio, sum(quilos) FROM entrega_bruta GROUP BY cadastro, nome, municipio; INSERT INTO entrega SELECT recibo, cadastro, quilos FROM entrega_bruta;",
      },
      {
        why: "município vazio virou texto",
        answer: `${TABELAS} INSERT INTO apicultor SELECT DISTINCT cadastro, nome, COALESCE(municipio, '') FROM entrega_bruta; INSERT INTO entrega SELECT recibo, cadastro, quilos FROM entrega_bruta;`,
      },
      {
        why: "`apicultor` sem chave",
        answer:
          "CREATE TABLE apicultor AS SELECT DISTINCT cadastro, nome, municipio FROM entrega_bruta; CREATE UNIQUE INDEX u ON apicultor (cadastro); CREATE TABLE entrega (recibo INTEGER PRIMARY KEY, cadastro TEXT REFERENCES apicultor(cadastro), quilos INTEGER); INSERT INTO entrega SELECT recibo, cadastro, quilos FROM entrega_bruta;",
      },
    ],
  },
};
