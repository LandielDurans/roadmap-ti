import type { LessonProofs } from "../../proofs";

const MAQUINA = `const PODE = ["nome", "centavos", "observacao", "dias"];
const secadora = { id: 2, nome: "Secadora", centavos: 450, observacao: "porta emperra", dias: ["sab", "dom"] };
`;

export const proofs: LessonProofs = {
  "o-que-chega-do-outro-lado": {
    accept: [{ answer: "31\nfalse\nnull\nstring\n[1, null, 3]".replace(/, /g, ",") }],
    reject: [
      { why: "acha que `undefined` viaja", answer: "31\ntrue\nnull\nstring\n[1,null,3]" },
      { why: "acha que a data volta a ser data", answer: "31\nfalse\nnull\nobject\n[1,null,3]" },
    ],
  },
  "aplique-a-mudanca": {
    accept: [
      {
        // Percorre o que chegou e monta sem \`delete\`.
        answer: `${MAQUINA}function aplicar(atual, mudanca) {
  const pares = Object.entries({ ...atual, ...Object.fromEntries(Object.entries(mudanca).filter(([c]) => PODE.includes(c))) });
  return Object.fromEntries(pares.filter(([c, v]) => !(PODE.includes(c) && v === null)));
}`,
      },
      {
        answer: `${MAQUINA}function aplicar(atual, mudanca) {
  const nova = Object.assign({}, atual);
  PODE.forEach((campo) => {
    if (campo in mudanca) {
      if (mudanca[campo] === null) { delete nova[campo]; }
      else { nova[campo] = mudanca[campo]; }
    }
  });
  return nova;
}`,
      },
    ],
    reject: [
      {
        why: "espalha tudo por cima",
        answer: `${MAQUINA}function aplicar(atual, mudanca) { return { ...atual, ...mudanca }; }`,
      },
      {
        why: "guarda o nulo em vez de tirar o campo",
        swap: [["    if (mudanca[campo] === null) delete nova[campo];\n    else nova", "    nova"]],
      },
      {
        why: "usa ?? e perde o pedido de apagar",
        answer: `${MAQUINA}function aplicar(atual, mudanca) {
  const nova = { ...atual };
  for (const campo of PODE) { const v = mudanca[campo] ?? atual[campo]; if (v !== undefined) nova[campo] = v; }
  return nova;
}`,
      },
      {
        why: "usa || e perde o zero",
        swap: [
          [
            "else nova[campo] = mudanca[campo];",
            "else nova[campo] = mudanca[campo] || atual[campo];",
          ],
        ],
      },
      {
        why: "pergunta se vale algo, e não se veio",
        swap: [["!Object.hasOwn(mudanca, campo)", "!mudanca[campo] && mudanca[campo] !== null"]],
      },
      {
        why: "altera a ficha recebida",
        swap: [["const nova = { ...atual };", "const nova = atual;"]],
      },
      {
        why: "junta as listas",
        swap: [
          [
            "else nova[campo] = mudanca[campo];",
            "else nova[campo] = Array.isArray(mudanca[campo]) ? [...(atual[campo] ?? []), ...mudanca[campo]] : mudanca[campo];",
          ],
        ],
      },
      { why: "deixa mexer em qualquer campo", swap: [["of PODE)", "of Object.keys(mudanca))"]] },
    ],
  },
  "o-que-mudou-na-tela": {
    accept: [
      {
        answer: `function oQueMudou(antes, agora) {
  const saida = {};
  for (const [campo, valor] of Object.entries(agora)) {
    const velho = antes[campo] ?? "";
    if (valor !== velho) saida[campo] = valor === "" ? null : valor;
  }
  return saida;
}`,
      },
      {
        answer: `function oQueMudou(antes, agora) {
  return Object.keys(agora)
    .filter((c) => agora[c] !== (antes[c] === undefined || antes[c] === null ? "" : antes[c]))
    .reduce((m, c) => ({ ...m, [c]: agora[c] === "" ? null : agora[c] }), {});
}`,
      },
    ],
    reject: [
      {
        why: "manda tudo",
        answer: "function oQueMudou(antes, agora) { return agora; }",
      },
      {
        why: "manda texto vazio no lugar do nulo",
        swap: [['agora[campo] === "" ? null : agora[campo]', "agora[campo]"]],
      },
      { why: "manda `undefined`, que some", swap: [["? null :", "? undefined :"]] },
      {
        why: "manda nulo para o que nunca existiu",
        swap: [['antes[campo] ?? ""', "antes[campo]"]],
      },
      {
        why: "confunde zero com campo limpo",
        swap: [['agora[campo] === "" ? null : agora[campo]', "agora[campo] || null"]],
      },
      {
        why: "compara com ==, e zero vira vazio",
        swap: [["agora[campo] === havia", "agora[campo] == havia"]],
      },
      {
        why: "usa || e manda o zero que não mudou",
        swap: [['antes[campo] ?? ""', 'antes[campo] || ""']],
      },
      { why: "manda o que não mudou", swap: [["    if (agora[campo] === havia) continue;\n", ""]] },
      {
        why: "altera o formulário",
        answer: `function oQueMudou(antes, agora) {
  for (const c of Object.keys(agora)) {
    if (agora[c] === (antes[c] ?? "")) delete agora[c];
    else if (agora[c] === "") agora[c] = null;
  }
  return agora;
}`,
      },
    ],
  },
  "de-reais-para-centavos": {
    accept: [
      {
        // Sem ponto flutuante: junta os algarismos.
        answer: `function paraCentavos(texto) {
  const t = texto.trim();
  if (!/^\\d+(,\\d{1,2})?$/.test(t)) return null;
  const [reais, centavos = ""] = t.split(",");
  return Number(reais) * 100 + Number(centavos.padEnd(2, "0"));
}`,
      },
      {
        answer: `function paraCentavos(texto) {
  const n = texto.trim() ? Number(texto.trim().replace(",", ".")) : NaN;
  return Number.isNaN(n) ? null : Number((n * 100).toFixed(0));
}`,
      },
    ],
    reject: [
      { why: "não arredonda", swap: [["Math.round(reais * 100)", "reais * 100"]] },
      { why: "corta a fração", swap: [["Math.round", "Math.floor"]] },
      { why: "arredonda sempre para cima", swap: [["Math.round", "Math.ceil"]] },
      {
        why: "campo em branco vira zero",
        swap: [['  if (texto.trim() === "") return null;\n', ""]],
      },
      { why: "esquece a vírgula", swap: [['texto.replace(",", ".")', "texto"]] },
      { why: "devolve NaN", swap: [["  if (Number.isNaN(reais)) return null;\n", ""]] },
      { why: "trata o zero como vazio", swap: [["if (Number.isNaN(reais))", "if (!reais)"]] },
      {
        why: "só tira a vírgula",
        swap: [["Math.round(reais * 100)", 'Number(texto.replace(",", ""))']],
      },
    ],
  },
  "a-resposta-na-alfandega": {
    accept: [{ answer: ["5", "10", "11", "13", "16"] }],
    reject: [
      { why: "acusa a observação nula", answer: ["5", "10", "11", "12", "13", "16"] },
      { why: "não vê o número grande", answer: ["10", "11", "13", "16"] },
    ],
  },
};
