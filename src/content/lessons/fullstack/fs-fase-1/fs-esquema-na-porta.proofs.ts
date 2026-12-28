import type { LessonProofs } from "../../proofs";

const PECAS = `const falha = (motivo) => ({ ok: false, erros: [{ campo: "", motivo }] });
const texto = (min) => (v) => {
  if (typeof v !== "string") return falha("precisa ser um texto");
  if (v.trim().length < min) return falha("está em branco ou curto demais");
  return { ok: true, valor: v.trim() };
};
const inteiro = (min, max) => (v) => {
  if (!Number.isInteger(v)) return falha("precisa ser um número inteiro");
  if (v < min || v > max) return falha("precisa ficar entre " + min + " e " + max);
  return { ok: true, valor: v };
};
const opcional = (conferir) => (v) => (v === undefined ? { ok: true, valor: undefined } : conferir(v));
const horario = (v) => {
  const r = texto(1)(v?.fim);
  if (r.ok) return { ok: true, valor: { fim: r.valor } };
  return { ok: false, erros: r.erros.map((e) => ({ ...e, campo: "fim" })) };
};
`;
const NOVA = `
const NovaReserva = objeto({ apto: texto(1), maquina: inteiro(1, 3), observacao: opcional(texto(1)) });
`;

export const proofs: LessonProofs = {
  "o-esquema-do-morador": {
    accept: [{ answer: ["object", "trim", "number", "max", "infer"] }],
    reject: [
      {
        why: "usa o esquema como se fosse o tipo",
        answer: ["object", "trim", "number", "max", "type"],
      },
      {
        why: "repete o piso no lugar do teto",
        answer: ["object", "trim", "number", "min", "infer"],
      },
    ],
  },
  "conferiu-uma-gravou-outra": {
    accept: [{ answer: ["9"] }],
    reject: [
      { why: "a conferência recebe mesmo o corpo cru", answer: ["2"] },
      { why: "o registro usa o apartamento limpo", answer: ["9", "10"] },
    ],
  },
  "o-servidor-confere-a-si-mesmo": {
    accept: [
      {
        answer: `function lerConfiguracao(v) {
  const erros = [];
  if (!v.BANCO || !v.BANCO.trim()) erros.push({ campo: "BANCO", motivo: "vazio" });
  let porta = 3000;
  if (v.PORTA !== undefined && v.PORTA.trim() !== "") {
    if (/^\\d+$/.test(v.PORTA.trim()) && Number(v.PORTA) > 0 && Number(v.PORTA) <= 65535) porta = Number(v.PORTA);
    else erros.push({ motivo: "número ruim", campo: "PORTA" });
  }
  return erros.length ? { ok: false, erros } : { ok: true, valor: { porta, banco: v.BANCO } };
}`,
      },
      {
        answer: `const lerConfiguracao = ({ BANCO, PORTA }) => {
  const porta = Number(PORTA || 3000);
  const erros = [
    { campo: "BANCO", motivo: "obrigatória", bom: Boolean(BANCO?.trim()) },
    { campo: "PORTA", motivo: "fora da faixa", bom: porta % 1 === 0 && porta >= 1 && porta <= 65535 },
  ].filter((e) => !e.bom);
  if (erros.length === 0) return { ok: true, valor: { banco: BANCO, porta } };
  return { ok: false, erros };
};`,
      },
    ],
    reject: [
      {
        why: "para no primeiro erro",
        swap: [
          [
            'erros.push({ campo: "BANCO", motivo: "falta o endereço do banco" });',
            'return { ok: false, erros: [{ campo: "BANCO", motivo: "falta" }] };',
          ],
        ],
      },
      {
        why: "porta em branco vira zero",
        swap: [['digitada === "" ? 3000 : Number(digitada)', "Number(digitada)"]],
      },
      {
        why: "deixa a porta em texto",
        swap: [["valor: { banco, porta }", "valor: { banco, porta: digitada || 3000 }"]],
      },
      {
        why: "aceita banco só com espaços",
        swap: [['(variaveis.BANCO ?? "").trim()', 'variaveis.BANCO ?? ""']],
      },
      {
        why: "aceita porta com fração",
        swap: [["!Number.isInteger(porta)", "Number.isNaN(porta)"]],
      },
      { why: "aceita porta acima do teto", swap: [[" || porta > 65535", ""]] },
      { why: "recusa a última porta", swap: [["porta > 65535", "porta >= 65535"]] },
      { why: "aceita a porta zero", swap: [["porta < 1", "porta < 0"]] },
      {
        why: "não diz o motivo",
        swap: [['motivo: "precisa ser um inteiro de 1 a 65535"', 'motivo: ""']],
      },
    ],
  },
  "a-lista-de-horarios": {
    accept: [
      {
        answer: `${PECAS}
function lista(conferir) {
  return (v) => {
    if (!Array.isArray(v)) return falha("isto não é lista");
    const lidos = v.map((item) => conferir(item));
    const erros = lidos.flatMap((r, i) => (r.ok ? [] : r.erros.map((e) => ({ motivo: e.motivo, campo: [i, e.campo].filter((p) => p !== "").join(".") }))));
    if (erros.length) return { ok: false, erros };
    return { ok: true, valor: lidos.map((r) => r.valor) };
  };
}`,
      },
      {
        // A posição sai em número quando o erro é do próprio item.
        answer: `${PECAS}
const lista = (conferir) => (v) => {
  if (!Array.isArray(v)) return falha("lista?");
  const erros = [], valor = [];
  v.forEach((item, i) => {
    const r = conferir(item);
    if (r.ok) valor.push(r.valor);
    else r.erros.forEach((e) => erros.push({ ...e, campo: e.campo ? i + "." + e.campo : i }));
  });
  return erros.length ? { ok: false, erros } : { ok: true, valor };
};`,
      },
    ],
    reject: [
      {
        why: "para no primeiro item ruim",
        swap: [
          [
            "      for (const e of r.erros) {",
            "      if (erros.length > 0) break;\n      for (const e of r.erros) {",
          ],
        ],
      },
      { why: "conta a partir do um", swap: [["? String(i) : i +", "? String(i + 1) : (i + 1) +"]] },
      {
        why: "perde o caminho de dentro",
        swap: [['e.campo === "" ? String(i) : i + "." + e.campo', "String(i)"]],
      },
      {
        why: "deixa um ponto solto",
        swap: [['e.campo === "" ? String(i) : i + "." + e.campo', 'i + "." + e.campo']],
      },
      { why: "devolve os itens sem limpar", swap: [["valor.push(r.valor)", "valor.push(v[i])"]] },
      {
        why: "aceita um texto como lista",
        swap: [["!Array.isArray(v)", "v === null || v === undefined || v.length === undefined"]],
      },
    ],
  },
  "o-que-a-conversao-inventa": {
    accept: [{ answer: "0\ntrue\nfalse\n3" }],
    reject: [
      { why: "acha que `Boolean` lê a palavra", answer: "0\nfalse\nfalse\n3" },
      { why: "acha que o vazio vira NaN", answer: "NaN\ntrue\nfalse\n3" },
    ],
  },
  "a-ficha-inteira": {
    accept: [
      {
        answer: `${PECAS}
function objeto(campos) {
  return (v) => {
    if (!v || Array.isArray(v) || typeof v !== "object") return falha("não é ficha");
    const saida = {}, erros = [];
    for (const [nome, conferir] of Object.entries(campos)) {
      const r = conferir(v[nome]);
      if (r.ok) { if (r.valor !== undefined) saida[nome] = r.valor; }
      else erros.push(...r.erros.map((e) => ({ campo: e.campo ? \`\${nome}.\${e.campo}\` : nome, motivo: e.motivo })));
    }
    if (erros.length) return { ok: false, erros };
    return { ok: true, valor: saida };
  };
}${NOVA}`,
      },
      {
        answer: `${PECAS}
const objeto = (campos) => (v) => {
  if (Object.prototype.toString.call(v) !== "[object Object]") return falha("esperava uma ficha");
  const lidos = Object.keys(campos).map((nome) => ({ nome, r: campos[nome](v[nome]) }));
  const ruins = lidos.filter((l) => !l.r.ok);
  if (ruins.length === 0) return { ok: true, valor: Object.fromEntries(lidos.map((l) => [l.nome, l.r.valor])) };
  return { ok: false, erros: ruins.flatMap((l) => l.r.erros.map((e) => ({ ...e, campo: [l.nome, e.campo].filter(Boolean).join(".") }))) };
};${NOVA}`,
      },
    ],
    reject: [
      {
        why: "para no primeiro erro",
        swap: [
          [
            "      for (const e of r.erros) {",
            "      if (erros.length > 0) break;\n      for (const e of r.erros) {",
          ],
        ],
      },
      {
        why: "deixa passar o campo a mais",
        swap: [["const valor = {};", "const valor = { ...v };"]],
      },
      {
        why: "perde o caminho de dentro",
        swap: [['e.campo === "" ? nome : nome + "." + e.campo', "nome"]],
      },
      {
        why: "deixa um ponto solto",
        swap: [['e.campo === "" ? nome : nome + "." + e.campo', 'nome + "." + e.campo']],
      },
      { why: "não limpa", swap: [["valor[nome] = r.valor;", "valor[nome] = v[nome];"]] },
      { why: "aceita lista como ficha", swap: [[" || Array.isArray(v)", ""]] },
      { why: "cai com o nulo", swap: [[" || v === null", ""]] },
      {
        why: "só confere o que chegou",
        swap: [["of Object.keys(campos))", "of Object.keys(campos).filter((n) => n in v))"]],
      },
      {
        why: "limpa a ficha recebida",
        swap: [["valor[nome] = r.valor;", "valor[nome] = v[nome] = r.valor;"]],
      },
    ],
  },
};
