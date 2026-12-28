import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "quantas-vao-mudar": {
    accept: [{ answer: "3" }, { answer: "3 linhas" }],
    reject: [
      { why: "deixou o 1000 de fora", answer: "2" },
      { why: "esqueceu o dia", answer: "4" },
      { why: "esqueceu o dia e a balança", answer: "5" },
      { why: "esqueceu o limite de peso", answer: "6" },
    ],
  },
  "o-que-sobra-da-divisao": {
    accept: [{ answer: "25\n0\n6\n" }],
    reject: [
      { why: "arredondou", answer: "26\n1\n7" },
      { why: "manteve as casas", answer: "25.999\n0.95\n7" },
      { why: "achou que multiplicar devolve o resto", answer: "25\n0\n7" },
    ],
  },
  "so-o-que-veio-em-gramas": {
    accept: [
      {
        answer:
          "UPDATE leitura_balanca SET quilos = quilos * 0.001 WHERE id IN (SELECT id FROM leitura_balanca WHERE balanca = 'B2' AND dia = '2026-04-10' AND quilos > 400)",
      },
      {
        // Dentro de transação, com CASE no lugar do limite no filtro.
        answer:
          "BEGIN; UPDATE leitura_balanca SET quilos = CASE WHEN quilos > 400 THEN CAST(quilos AS REAL) / 1000 ELSE quilos END WHERE balanca = 'B2' AND dia = '2026-04-10'; COMMIT;",
      },
      {
        answer:
          "BEGIN; UPDATE leitura_balanca SET quilos = quilos / 1000.0 WHERE balanca = 'B2' AND dia = '2026-04-10' AND quilos > 400 RETURNING id, quilos; COMMIT;",
      },
    ],
    reject: [
      { why: "divisão inteira", swap: [["1000.0", "1000"]] },
      { why: "esqueceu o limite", swap: [["\n  AND quilos > 400;", ";"]] },
      { why: "esqueceu o dia", swap: [["\n  AND dia = '2026-04-10'\n", "\n"]] },
      {
        why: "esqueceu a balança",
        answer:
          "UPDATE leitura_balanca SET quilos = quilos / 1000.0 WHERE dia = '2026-04-10' AND quilos > 400",
      },
      { why: "400 exatos entraram", swap: [["\n  AND quilos > 400;", "\n  AND quilos >= 400;"]] },
      {
        why: "ids escritos à mão",
        answer: "UPDATE leitura_balanca SET quilos = quilos / 1000.0 WHERE id IN (2, 3)",
      },
      {
        why: "abriu a transação e não confirmou",
        answer:
          "BEGIN; UPDATE leitura_balanca SET quilos = quilos / 1000.0 WHERE balanca = 'B2' AND dia = '2026-04-10' AND quilos > 400;",
      },
      {
        why: "desfez no fim",
        answer:
          "BEGIN; UPDATE leitura_balanca SET quilos = quilos / 1000.0 WHERE balanca = 'B2' AND dia = '2026-04-10' AND quilos > 400; ROLLBACK;",
      },
      {
        why: "rodou duas vezes sem limite, e a leitura 2 foi dividida de novo",
        answer:
          "UPDATE leitura_balanca SET quilos = quilos / 1000.0 WHERE balanca = 'B2' AND dia = '2026-04-10' AND quilos > 400; UPDATE leitura_balanca SET quilos = quilos / 1000.0 WHERE id = 2;",
      },
    ],
  },
  "apague-o-lixo-marque-o-erro": {
    accept: [
      {
        answer:
          "BEGIN; UPDATE entrega SET cancelado_em = '2026-04-12' WHERE id = 6 AND cancelado_em IS NULL; DELETE FROM entrega WHERE apicultor LIKE 'TESTE' RETURNING id; COMMIT;",
      },
    ],
    reject: [
      {
        why: "apagou a entrega em dobro em vez de guardar",
        answer: "DELETE FROM entrega WHERE apicultor = 'TESTE' OR id = 6",
      },
      { why: "marcou também a entrega verdadeira", swap: [["id = 6", "apicultor = 'Dito'"]] },
      { why: "marcou a tabela inteira", swap: [["\nWHERE id = 6", ""]] },
      { why: "apagou os testes pelo número", swap: [["apicultor = 'TESTE'", "id IN (2, 4)"]] },
      {
        why: "marcou o teste em vez de remover",
        answer:
          "UPDATE entrega SET cancelado_em = '2026-04-12' WHERE id = 6 OR apicultor = 'TESTE'",
      },
      { why: "esvaziou a tabela", swap: [["\nWHERE apicultor = 'TESTE'", ""]] },
      {
        why: "abriu a transação e não confirmou",
        swap: [["DELETE FROM entrega", "BEGIN;\nDELETE FROM entrega"]],
      },
      { why: "gravou o dia no formato brasileiro", swap: [["2026-04-12", "12/04/2026"]] },
    ],
  },
  "o-aviso-das-14h20": {
    accept: [
      {
        answer:
          "Às 14h20 rodei UPDATE entrega SET quilos = 0 WHERE florada = 'angico'; e o banco respondeu UPDATE 37. Eu queria mudar só a entrega 12. Por favor, não utilizem esses números até a conferência.",
      },
      {
        answer:
          "Às 14 horas e vinte rodei UPDATE entrega SET quilos = 0 WHERE florada = 'angico'; e mudaram 37 linhas, quando devia mudar só a 12. Interrompam os pagamentos e os lançamentos.",
      },
      {
        answer:
          "Pessoal, às 14:20 eu errei. O comando foi: update entrega set quilos = 0 where florada = 'angico'. Era só a entrega doze, mas trinta e sete linhas mudaram. Aguardem antes de pagar ou lançar qualquer coisa de angico.",
      },
      {
        answer:
          "URGENTE. Parem de gravar em entrega.\nHora: 14h20\nComando: UPDATE entrega SET quilos=0 WHERE florada='angico';\nAtingiu 37 entregas; eu queria a 12.",
      },
      {
        answer:
          "Por favor, ninguém usa os pesos de angico hoje. Às 14 horas e 20 rodei UPDATE entrega SET quilos = 0\nWHERE florada = 'angico'; e o banco disse UPDATE 37. O certo seria WHERE id = 12.",
      },
      {
        answer:
          "Às 14 e 20 rodei UPDATE entrega SET quilos = 0 WHERE florada = 'angico'; e mudaram 37 entregas. Era para mudar a 12. Congelem os pagamentos, por favor.",
      },
      {
        answer:
          "Às 14:20 executei UPDATE entrega SET quilos = 0 WHERE florada = 'angico'; O banco respondeu UPDATE 37, mas o alvo era só a entrega nº 12. Favor manter tudo parado por enquanto.",
      },
    ],
    reject: [
      {
        why: "disse que não era para mudar, e não pediu para parar",
        answer:
          "Às 14h20 rodei UPDATE entrega SET quilos = 0 WHERE florada = 'angico'; e o banco respondeu UPDATE 37. Eu queria a entrega 12, não era para mudar as outras. Vou consertar agora.",
      },
      {
        why: "esqueceu a hora",
        swap: [
          ["às 14h20 de hoje", "hoje"],
          ["antes das 14h20", "antes disso"],
        ],
      },
      {
        why: "descreveu o comando de memória",
        swap: [
          [
            "UPDATE entrega SET quilos = 0 WHERE florada = 'angico';",
            "um update que zerava os quilos do angico",
          ],
        ],
      },
      { why: "não disse quantas linhas", swap: [["O banco respondeu UPDATE 37: todas", "Todas"]] },
      { why: "não disse qual era o alvo", swap: [[" Eu queria zerar só a entrega 12.", ""]] },
      {
        why: "não pediu para parar",
        answer:
          "Às 14h20 rodei UPDATE entrega SET quilos = 0 WHERE florada = 'angico'; e o banco respondeu UPDATE 37. Eu queria a entrega 12. Já estou consertando com outro comando.",
      },
      {
        why: "negou outra coisa, e não pediu para parar",
        answer:
          "Às 14h20 rodei UPDATE entrega SET quilos = 0 WHERE florada = 'angico'; e o banco respondeu UPDATE 37. Não era isso: eu esperava mudar só a entrega 12. Parei e já estou consertando.",
      },
      {
        why: "colou o enunciado",
        answer:
          "Às 14h20 você quis zerar os quilos da entrega 12 e rodou, sem transação, `UPDATE entrega SET quilos = 0 WHERE florada = 'angico';`. O banco respondeu `UPDATE 37`. Escreva a mensagem para quem cuida do banco e para o caixa, com:\n- a hora;\n- o comando, como foi digitado;\n- quantas linhas mudaram;\n- o que você queria ter mudado;\n- um pedido para que ninguém mexa nem use esses números por enquanto.",
      },
    ],
  },
  "revise-o-conserto": {
    accept: [{ answer: ["11", "7", "9"] }],
    reject: [
      { why: "não viu que ainda dava para desfazer", answer: ["7", "11"] },
      { why: "marcou o começo do primeiro `UPDATE`, que está certo", answer: ["6", "9", "11"] },
      { why: "implicou com o ensaio", answer: ["4", "7", "11"] },
    ],
  },
};
