import type { LessonProofs } from "../../proofs";

const CRUZA = `function cruza(a, b) { return a.inicio < b.fim && a.fim > b.inicio; }
`;
const LACO = `    if (cruza(r, nova)) return "ocupada";
  }
  return "ok";`;
const VAZIO = `  if (texto.trim() === "") return NaN;
`;

export const proofs: LessonProofs = {
  "a-ficha-da-nair": {
    accept: [{ answer: "3\n40\n3" }],
    reject: [{ why: "conta a partir do um", answer: "3\n12\n2" }],
  },
  "quanto-tempo-de-maquina": {
    accept: [{ answer: ["if", "<", "return", "let"] }],
    reject: [
      { why: "a comparação ao contrário", answer: ["if", ">", "return", "const"] },
      { why: "mostra em vez de devolver", answer: ["if", "<=", "console.log", "const"] },
    ],
  },
  "os-dois-se-cruzam": {
    accept: [
      // Pela negação, como no desenho.
      { answer: "function cruza(a, b) { return !(a.fim <= b.inicio || b.fim <= a.inicio); }" },
      // Com `if`, sem saber devolver a comparação direto.
      {
        answer:
          "const cruza = (a, b) => {\n  if (a.fim <= b.inicio) { return false; }\n  if (b.fim <= a.inicio) { return false; }\n  return true;\n};",
      },
      {
        answer:
          "function cruza(a, b) { return Math.max(a.inicio, b.inicio) < Math.min(a.fim, b.fim); }",
      },
    ],
    reject: [
      {
        why: "encostar conta como choque",
        swap: [["a.inicio < b.fim && a.fim > b.inicio", "a.inicio <= b.fim && a.fim >= b.inicio"]],
      },
      { why: "só uma das comparações", swap: [[" && a.fim > b.inicio", ""]] },
      { why: "basta uma das duas", swap: [["&&", "||"]] },
      {
        why: "só vê quando `a` começa no meio de `b`",
        answer: "function cruza(a, b) { return a.inicio >= b.inicio && a.inicio < b.fim; }",
      },
      { why: "mostra na tela e não devolve", swap: [["return a.inicio", "a.inicio"]] },
    ],
  },
  "respondeu-cedo-demais": {
    accept: [{ answer: ["6"] }],
    reject: [
      { why: "a resposta de repetido pode ficar no laço", answer: ["5"] },
      { why: "a última linha não é o defeito", answer: ["6", "8"] },
    ],
  },
  "pode-reservar": {
    accept: [
      {
        answer: `${CRUZA}function podeReservar(reservas, nova) {
  if (nova.inicio >= nova.fim) { return "horário inválido"; }
  const mesmas = reservas.filter((r) => r.maquina === nova.maquina && !r.cancelada);
  if (mesmas.some((r) => cruza(nova, r))) { return "ocupada"; } else { return "ok"; }
}`,
      },
      {
        // Uma variável no lugar do `return` dentro do laço, e a contagem à mão.
        answer: `${CRUZA}function podeReservar(reservas, nova) {
  let resposta = "ok";
  for (let i = 0; i < reservas.length; i++) {
    if (reservas[i].maquina === nova.maquina && reservas[i].cancelada === false && cruza(reservas[i], nova)) resposta = "ocupada";
  }
  if (nova.fim <= nova.inicio) resposta = "horário inválido";
  return resposta;
}`,
      },
    ],
    reject: [
      {
        why: "responde ok já na primeira que não se choca",
        swap: [
          [
            LACO,
            `    if (cruza(r, nova)) return "ocupada";\n    return "ok";\n  }\n  return "ok";`,
          ],
        ],
      },
      { why: "esquece a máquina", swap: [["    if (r.maquina !== nova.maquina) continue;\n", ""]] },
      { why: "esquece a cancelada", swap: [["    if (r.cancelada) continue;\n", ""]] },
      {
        why: "compara só os inícios",
        swap: [["if (cruza(r, nova))", "if (r.inicio === nova.inicio)"]],
      },
      {
        why: "confere o horário depois do laço, e a resposta já saiu",
        swap: [
          ['  if (nova.fim <= nova.inicio) return "horário inválido";\n', ""],
          [
            '  return "ok";',
            '  if (nova.fim <= nova.inicio) return "horário inválido";\n  return "ok";',
          ],
        ],
      },
      {
        why: "aceita fim igual ao começo",
        swap: [["nova.fim <= nova.inicio", "nova.fim < nova.inicio"]],
      },
      {
        why: "esvazia a lista de quem chamou",
        swap: [
          [
            "  for (const r of reservas) {",
            "  while (reservas.length > 0) {\n    const r = reservas.shift();",
          ],
        ],
      },
    ],
  },
  "contas-com-letras": {
    accept: [{ answer: "true\n91\nfalse\n10\ntrue" }],
    reject: [
      { why: "compara os textos como números", answer: "false\n10\nfalse\n10\ntrue" },
      { why: "acha que o vazio não vira zero", answer: "true\n91\nfalse\n10\nfalse" },
    ],
  },
  "quem-chamou-errado": {
    accept: [{ answer: "9" }],
    reject: [
      { why: "a linha onde caiu, em regra.js", answer: "2" },
      { why: "a coluna", answer: "16" },
    ],
  },
  "o-pedido-que-veio-do-formulario": {
    accept: [
      {
        // Laço, limites conferidos por hora e texto montado com crases.
        answer: `${CRUZA}function horaValida(t) {
  const n = Number(t);
  return t.trim() !== "" && Number.isInteger(n) && n >= 0 && n <= 24;
}
function responder(reservas, pedido) {
  if (!horaValida(pedido.inicio) || !horaValida(pedido.fim)) return "horário inválido";
  const nova = { inicio: Number(pedido.inicio), fim: Number(pedido.fim) };
  if (nova.inicio >= nova.fim) return "horário inválido";
  for (const r of reservas) {
    if (String(r.maquina) !== pedido.maquina || r.cancelada) continue;
    if (cruza(r, nova)) return \`ocupada pelo \${r.apto}, das \${r.inicio} às \${r.fim}\`;
  }
  return "ok";
}`,
      },
      {
        // Tudo com `if`, sem função extra e sem `find`.
        answer: `function responder(reservas, pedido) {
  if (pedido.inicio.trim() === "") return "horário inválido";
  if (pedido.fim.trim() === "") return "horário inválido";
  const i = Number(pedido.inicio), f = Number(pedido.fim), m = Number(pedido.maquina);
  if (!Number.isInteger(i)) return "horário inválido";
  if (!Number.isInteger(f)) return "horário inválido";
  if (i < 0 || i > 24 || f < 0 || f > 24 || f <= i) return "horário inválido";
  const choques = reservas.filter((r) => r.maquina === m && r.cancelada === false && r.inicio < f && r.fim > i);
  if (choques.length > 0) return "ocupada pelo " + choques[0].apto + ", das " + choques[0].inicio + " às " + choques[0].fim;
  return "ok";
}`,
      },
    ],
    reject: [
      { why: "campo em branco vira meia-noite", swap: [[VAZIO, ""]] },
      {
        why: "só o vazio sem espaço é recusado",
        swap: [[`texto.trim() === ""`, `texto === ""`]],
      },
      {
        why: "recusa o zero junto com o vazio",
        swap: [["  if (inicio < 0 ||", "  if (!inicio || inicio < 0 ||"]],
      },
      { why: "compara a máquina como texto", swap: [["Number(pedido.maquina)", "pedido.maquina"]] },
      {
        why: "compara as horas como texto",
        swap: [["fim <= inicio)", "pedido.fim <= pedido.inicio)"]],
      },
      {
        why: "aceita hora com fração",
        swap: [
          [
            `  if (!Number.isInteger(inicio) || !Number.isInteger(fim)) return "horário inválido";\n`,
            "",
          ],
        ],
      },
      { why: "aceita 25 horas", swap: [[" || fim > 24", ""]] },
      { why: "aceita hora negativa", swap: [["inicio < 0 || ", ""]] },
      { why: "a cancelada continua ocupando", swap: [[" && !r.cancelada", ""]] },
      { why: "não olha a máquina", swap: [["r.maquina === maquina && ", ""]] },
      {
        why: "não diz quem está no caminho",
        swap: [
          [
            `return "ocupada pelo " + choque.apto + ", das " + choque.inicio + " às " + choque.fim`,
            `return "ocupada"`,
          ],
        ],
      },
      {
        why: "mostra o horário do pedido, e não o da reserva",
        swap: [[`choque.inicio + " às " + choque.fim`, `inicio + " às " + fim`]],
      },
    ],
  },
};
