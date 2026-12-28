import type { LessonProofs } from "../../proofs";

const LINHA = `const linha = { id: 7, morador_id: 31, apto: "31", maquina: 1, inicio: "08:00", fim: "12:00", cancelada_em: null, recado_do_sindico: "x" };
`;

export const proofs: LessonProofs = {
  "a-ficha-da-maquina": {
    accept: [
      { answer: ["number", "boolean", "?:", "Array<Maquina>", "Array<number>"] },
      { answer: ["number", "boolean", "? :", "Maquina []", "number[]"] },
    ],
    reject: [
      {
        why: "a marca não pode faltar",
        answer: ["number", "boolean", ":", "Maquina[]", "number[]"],
      },
      { why: "recebe uma máquina só", answer: ["number", "boolean", "?:", "Maquina", "number[]"] },
      { why: "devolve um número só", answer: ["number", "boolean", "?:", "Maquina[]", "number"] },
    ],
  },
  "sessenta-mais-dez": {
    accept: [{ answer: "6010\n70\nstring" }],
    reject: [
      { why: "acha que o recado converte", answer: "70\n70\nnumber" },
      { why: "acha que o Node para na linha 5", answer: "TypeError" },
    ],
  },
  "leia-a-reserva": {
    accept: [
      {
        // Monta aos poucos, com `in` e `typeof`.
        answer: `function lerReserva(b) {
  const nao = (erro) => ({ ok: false, erro });
  if (!b || typeof b !== "object" || Array.isArray(b)) return nao("isto não é uma reserva");
  if (typeof b.apto !== "string") return nao("apto");
  if (!b.apto.trim()) return nao("apto");
  if (typeof b.maquina !== "number" || b.maquina % 1 !== 0 || b.maquina < 1) return nao("maquina");
  if (typeof b.minutos !== "number" || b.minutos % 1 !== 0 || b.minutos < 0) return nao("minutos");
  const valor = { apto: b.apto, maquina: b.maquina, minutos: b.minutos };
  if ("observacao" in b && b.observacao !== undefined) {
    if (typeof b.observacao !== "string") return nao("observacao");
    valor.observacao = b.observacao;
  }
  return { ok: true, valor };
}`,
      },
      {
        // Uma lista de perguntas, e \`observacao: undefined\` no resultado.
        answer: `function lerReserva(bruto) {
  const b = Object(bruto);
  const perguntas = {
    apto: typeof b.apto === "string" && /\\S/.test(b.apto),
    maquina: Number.isInteger(b.maquina) && b.maquina >= 1,
    minutos: Number.isInteger(b.minutos) && b.minutos >= 0,
    observacao: b.observacao === undefined || typeof b.observacao === "string",
  };
  for (const [campo, passou] of Object.entries(perguntas)) if (!passou) return { ok: false, erro: campo };
  const { apto, maquina, minutos, observacao } = b;
  return { ok: true, valor: { apto, maquina, minutos, observacao } };
}`,
      },
    ],
    reject: [
      {
        why: "recusa o zero",
        swap: [
          [
            "if (!Number.isInteger(minutos) || minutos < 0)",
            "if (!minutos || !Number.isInteger(minutos))",
          ],
        ],
      },
      {
        why: "converte em vez de conferir",
        swap: [
          [
            "const { apto, maquina, minutos, observacao } = bruto;",
            "const { apto, observacao } = bruto; const maquina = Number(bruto.maquina), minutos = Number(bruto.minutos);",
          ],
        ],
      },
      {
        why: "devolve o objeto como veio",
        swap: [["valor: { apto, maquina, minutos } }", "valor: bruto }"]],
      },
      {
        why: "cai com o nulo",
        swap: [['typeof bruto !== "object" || bruto === null', 'typeof bruto !== "object"']],
      },
      { why: "aceita apartamento em branco", swap: [[' || apto.trim() === ""', ""]] },
      { why: "aceita a máquina 0", swap: [[" || maquina < 1", ""]] },
      { why: "aceita minuto negativo", swap: [[" || minutos < 0", ""]] },
      {
        why: "aceita minuto com fração",
        swap: [["!Number.isInteger(minutos)", 'typeof minutos !== "number"']],
      },
      {
        why: "trata nulo como ausente",
        swap: [["observacao === undefined", "observacao == null"]],
      },
      {
        why: "não confere a observação",
        swap: [
          ['  if (typeof observacao !== "string") return { ok: false, erro: "observacao" };\n', ""],
        ],
      },
      {
        why: "perde a observação",
        swap: [["minutos, observacao } };", "minutos } };"]],
      },
    ],
  },
  "da-tabela-para-o-contrato": {
    accept: [
      {
        answer: `${LINHA}function paraContrato({ id, apto, maquina, inicio, fim, cancelada_em }) {
  return { id, apto, maquina, inicio, fim, cancelada: Boolean(cancelada_em) };
}`,
      },
      {
        answer: `${LINHA}function paraContrato(linha) {
  const saida = {};
  for (const campo of ["id", "apto", "maquina", "inicio", "fim"]) saida[campo] = linha[campo];
  if (linha.cancelada_em) saida.cancelada = true;
  else saida.cancelada = false;
  return saida;
}`,
      },
    ],
    reject: [
      {
        why: "tira as proibidas e deixa passar a de amanhã",
        answer: `${LINHA}function paraContrato(linha) {
  const { morador_id, recado_do_sindico, cancelada_em, ...resto } = linha;
  return { ...resto, cancelada: cancelada_em !== null };
}`,
      },
      {
        why: "manda a data no lugar do sim",
        swap: [["linha.cancelada_em !== null", "linha.cancelada_em"]],
      },
      { why: "inverte a pergunta", swap: [["!== null", "=== null"]] },
      {
        why: "apaga colunas da linha recebida",
        answer: `${LINHA}function paraContrato(linha) {
  const { id, apto, maquina, inicio, fim, cancelada_em } = linha;
  delete linha.recado_do_sindico;
  return { id, apto, maquina, inicio, fim, cancelada: cancelada_em !== null };
}`,
      },
    ],
  },
  "promessas-que-ninguem-conferiu": {
    accept: [{ answer: ["24", "15", "11", "5"] }],
    reject: [
      { why: "deixa passar o recado em cima de `any`", answer: ["11", "15", "24"] },
      { why: "acusa quem usa `unknown` direito", answer: ["5", "11", "15", "19", "24"] },
    ],
  },
};
