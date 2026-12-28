import type { LessonProofs } from "../../proofs";

const V1 = `const V1 = {
  pede: { apto: { tipo: "texto", obrigatorio: true }, maquina: { tipo: "inteiro", obrigatorio: true }, observacao: { tipo: "texto", obrigatorio: false } },
  devolve: { id: "texto", maquina: "inteiro", inicio: "texto" },
};
`;
const REGISTRO = `const registro = [
  { dia: "2027-03-18", versao: "41", campos: ["apto", "maquina"] },
  { dia: "2027-03-18", versao: "42", campos: ["apto", "maquinaId"] },
  { dia: "2027-03-18", versao: "41", campos: ["apto", "maquina"] },
  { dia: "2027-03-19", versao: "42", campos: ["apto", "maquinaId"] },
];
`;

export const proofs: LessonProofs = {
  "a-aba-aberta-desde-ontem": {
    accept: [{ answer: "Reserva 7\nMáquina undefined\nDura 90 horas" }],
    reject: [
      { why: "acha que a tela conhece o nome novo", answer: "Reserva 7\nMáquina 2\nDura 90 horas" },
      {
        why: "acha que a unidade se converte",
        answer: "Reserva 7\nMáquina undefined\nDura 1.5 horas",
      },
    ],
  },
  "entenda-os-dois-nomes": {
    accept: [
      {
        answer: `function aceitar({ maquina, maquinaId = maquina, ...resto }) {
  return maquinaId === undefined ? resto : { ...resto, maquinaId };
}
const devolver = (reserva) => Object.assign({}, reserva, { maquina: reserva.maquinaId });`,
      },
      {
        answer: `function aceitar(corpo) {
  const novo = {};
  for (const campo of Object.keys(corpo)) {
    if (campo !== "maquina") novo[campo] = corpo[campo];
  }
  if (!("maquinaId" in corpo) && "maquina" in corpo) novo.maquinaId = corpo.maquina;
  return novo;
}
function devolver(reserva) {
  const copia = { ...reserva };
  copia.maquina = copia.maquinaId;
  return copia;
}`,
      },
    ],
    reject: [
      {
        why: "só entende a tela velha",
        swap: [["corpo.maquinaId ?? corpo.maquina", "corpo.maquina"]],
      },
      {
        why: "dá preferência ao antigo",
        swap: [["corpo.maquinaId ?? corpo.maquina", "corpo.maquina ?? corpo.maquinaId"]],
      },
      { why: "deixa o nome antigo entrar", swap: [["  delete limpo.maquina;\n", ""]] },
      { why: "cria o campo vazio", swap: [["  if (valor !== undefined) limpo", "  limpo"]] },
      {
        why: "mexe no pedido recebido",
        swap: [
          [
            "const limpo = { ...corpo };\n  delete limpo.maquina;\n  const valor = corpo.maquinaId ?? corpo.maquina;",
            "const limpo = corpo;\n  const valor = corpo.maquinaId ?? corpo.maquina;\n  delete limpo.maquina;",
          ],
        ],
      },
      {
        why: "devolve só o nome novo",
        swap: [["{ ...reserva, maquina: reserva.maquinaId }", "{ ...reserva }"]],
      },
      {
        why: "devolve só o antigo",
        swap: [
          [
            "return { ...reserva, maquina: reserva.maquinaId };",
            "const { maquinaId, ...r } = reserva;\n  return { ...r, maquina: maquinaId };",
          ],
        ],
      },
    ],
  },
  "quantos-ainda-usam": {
    accept: [
      {
        answer: `${REGISTRO}function usoPorDia(registro, nome) {
  const dias = [...new Set(registro.map((l) => l.dia))];
  return Object.fromEntries(dias.map((d) => [d, registro.filter((l) => l.dia === d && l.campos.some((c) => c === nome)).length]));
}`,
      },
      {
        answer: `${REGISTRO}const usoPorDia = (registro, nome) =>
  registro.reduce((conta, { dia, campos }) => ({ ...conta, [dia]: (conta[dia] || 0) + Number(campos.includes(nome)) }), {});`,
      },
    ],
    reject: [
      {
        why: "esquece o dia sem uso",
        swap: [
          [
            "    const ate = conta[linha.dia] ?? 0;",
            "    if (!linha.campos.includes(nome)) continue;\n    const ate = conta[linha.dia] ?? 0;",
          ],
        ],
      },
      {
        why: "procura pedaço de nome",
        swap: [["linha.campos.includes(nome)", "linha.campos.join().includes(nome)"]],
      },
      {
        why: "conta todos os pedidos",
        swap: [["linha.campos.includes(nome) ? ate + 1 : ate", "ate + 1"]],
      },
      { why: "só conhece `maquina`", swap: [["includes(nome)", 'includes("maquina")']] },
      { why: "não parte do zero", swap: [["conta[linha.dia] ?? 0", "conta[linha.dia]"]] },
      {
        why: "agrupa por versão",
        swap: [
          ["const ate = conta[linha.dia]", "const ate = conta[linha.versao]"],
          ["    conta[linha.dia] = ", "    conta[linha.versao] = "],
        ],
      },
    ],
  },
  "anuncie-a-saida": {
    accept: [{ answer: ["200", "Deprecation", "@1798761600", "Sunset", "Jun"] }],
    reject: [
      {
        why: "troca os dois cabeçalhos",
        answer: ["200", "Sunset", "@1798761600", "Deprecation", "Jun"],
      },
      {
        why: "esquece o sinal da data",
        answer: ["200", "Deprecation", "1798761600", "Sunset", "Jun"],
      },
    ],
  },
  "o-que-quebra-entre-dois-contratos": {
    accept: [
      {
        answer: `${V1}
function quebras(antes, depois) {
  const daResposta = Object.keys(antes.devolve)
    .filter((c) => antes.devolve[c] !== depois.devolve[c])
    .map((campo) => ({ onde: "resposta", campo, motivo: campo in depois.devolve ? "tipo" : "sumiu" }));
  const doPedido = Object.keys(depois.pede).flatMap((campo) => {
    const a = antes.pede[campo] ?? { obrigatorio: false, tipo: depois.pede[campo].tipo };
    const d = depois.pede[campo];
    const saida = [];
    if (a.tipo !== d.tipo) saida.push({ motivo: "tipo", campo, onde: "pedido" });
    if (!a.obrigatorio && d.obrigatorio) saida.push({ motivo: "exigido", campo, onde: "pedido" });
    return saida;
  });
  return [...doPedido, ...daResposta];
}`,
      },
      {
        answer: `${V1}
function quebras(antes, depois) {
  const q = [];
  for (const campo in antes.devolve) {
    const agora = depois.devolve[campo];
    if (agora === undefined) q.push({ onde: "resposta", campo, motivo: "sumiu" });
    else if (agora !== antes.devolve[campo]) q.push({ onde: "resposta", campo, motivo: "tipo" });
  }
  for (const campo in depois.pede) {
    const novo = depois.pede[campo];
    const velho = antes.pede[campo];
    if (!velho) {
      if (novo.obrigatorio) q.push({ onde: "pedido", campo, motivo: "exigido" });
      continue;
    }
    if (novo.obrigatorio && !velho.obrigatorio) q.push({ onde: "pedido", campo, motivo: "exigido" });
    if (novo.tipo !== velho.tipo) q.push({ onde: "pedido", campo, motivo: "tipo" });
  }
  return q;
}`,
      },
    ],
    reject: [
      {
        why: "só olha o que sumiu",
        answer: `${V1}
function quebras(a, d) { return Object.keys(a.devolve).filter((c) => !(c in d.devolve)).map((campo) => ({ onde: "resposta", campo, motivo: "sumiu" })); }`,
      },
      {
        why: "acusa acréscimo opcional",
        swap: [
          [
            "novo.obrigatorio && !velho?.obrigatorio",
            "!velho || (novo.obrigatorio && !velho.obrigatorio)",
          ],
        ],
      },
      {
        why: "esquece o opcional que virou obrigatório",
        swap: [["novo.obrigatorio && !velho?.obrigatorio", "novo.obrigatorio && !velho"]],
      },
      {
        why: "acusa quem deixou de ser obrigatório",
        swap: [
          [
            "novo.obrigatorio && !velho?.obrigatorio",
            "novo.obrigatorio !== Boolean(velho?.obrigatorio)",
          ],
        ],
      },
      {
        why: "para no primeiro motivo do campo",
        swap: [["    if (velho && velho.tipo", "    else if (velho && velho.tipo"]],
      },
      {
        why: "não olha o tipo na resposta",
        swap: [["else if (depois.devolve[campo] !== tipo)", "else if (false)"]],
      },
      {
        why: "acusa campo que saiu do pedido",
        swap: [
          [
            "  return lista;",
            '  for (const campo of Object.keys(antes.pede)) if (!(campo in depois.pede)) lista.push({ onde: "pedido", campo, motivo: "sumiu" });\n  return lista;',
          ],
        ],
      },
    ],
  },
};
