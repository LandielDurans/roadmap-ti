import type { LessonProofs } from "../../proofs";

const RECEBIDO = `if (protocolo !== null) return { tipo: "recebido", protocolo };`;
const ENVIAR = 'return { tipo: "enviando", feitas: 0, total: evento.total };';

export const proofs: LessonProofs = {
  "a-promessa-do-as": {
    accept: [{ answer: "string\n171\nundefined" }],
    reject: [
      { why: "acha que o `as` converte", answer: "number\n18\nundefined" },
      { why: "acha que o campo que falta quebra", answer: "string\n171\nnull" },
    ],
  },
  "a-foto-que-pode-faltar": {
    accept: [{ answer: ["9"] }],
    reject: [
      { why: "pegar o item não é o erro", answer: ["8"] },
      { why: "ali há uma pergunta antes", answer: ["4"] },
    ],
  },
  "a-rede-embaixo-do-switch": {
    accept: [{ answer: ["tipo", "feitas", "default", "never", "envio"] }],
    reject: [
      {
        why: "`unknown` aceita qualquer sobra e nunca reclama",
        answer: ["tipo", "feitas", "default", "unknown", "envio"],
      },
      {
        why: "o campo já não existe no que sobrou",
        answer: ["tipo", "feitas", "default", "never", "envio.tipo"],
      },
    ],
  },
  "de-onde-vier": {
    accept: [
      // Tudo vira lista, e um filtro só decide.
      {
        answer: `const nomesDe = (entrada) => {
  const itens = Array.isArray(entrada) ? entrada : [entrada?.nome ?? entrada];
  return itens.filter((i) => typeof i === "string");
};`,
      },
      {
        answer: `function nomesDe(entrada) {
  switch (true) {
    case Array.isArray(entrada): {
      const nomes = [];
      for (const i of entrada) if (typeof i === "string") nomes.push(i);
      return nomes;
    }
    case typeof entrada === "string":
      return [entrada];
    case entrada instanceof Object && "nome" in entrada && typeof entrada.nome === "string":
      return [entrada.nome];
    default:
      return [];
  }
}`,
      },
    ],
    reject: [
      {
        why: "quebra com `null`",
        swap: [[" && entrada !== null", ""]],
      },
      {
        why: "a lista cai na pergunta do objeto",
        swap: [
          [
            `  if (Array.isArray(entrada)) return entrada.filter((item) => typeof item === "string");\n`,
            "",
          ],
        ],
      },
      {
        why: "a lista passa sem conferir os itens",
        swap: [[`entrada.filter((item) => typeof item === "string")`, "entrada"]],
      },
      {
        why: "só confere se o campo existe",
        swap: [[`typeof entrada.nome === "string"`, `"nome" in entrada`]],
      },
      { why: "devolve `undefined` no fim", swap: [["  return [];\n", ""]] },
    ],
  },
  "o-acabamento-novo": {
    accept: [
      { answer: ["as const", "number", "satisfies", "Record", "Omit"] },
      { answer: ["as const", "number", "as const satisfies", "Record", "Omit"] },
    ],
    reject: [
      {
        why: "`as` não cobra a chave que falta do mesmo jeito",
        answer: ["as const", "number", "as", "Record", "Omit"],
      },
      {
        why: "`Pick` deixaria só o peso",
        answer: ["as const", "number", "satisfies", "Record", "Pick"],
      },
      {
        why: "`Partial` aceita acabamento sem prazo",
        answer: ["as const", "number", "satisfies", "Partial", "Omit"],
      },
    ],
  },
  "ler-o-pedido": {
    accept: [
      // Uma tabela de regras, percorrida na ordem.
      {
        answer: `const TAMANHOS = ["10x15", "13x18", "20x30"];
const REGRAS = {
  numero: (v) => typeof v === "number" && v % 1 === 0,
  tamanho: (v) => TAMANHOS.some((t) => t === v),
  fotos: (v) => Array.isArray(v) && v.length > 0 && !v.some((f) => typeof f !== "string"),
  recado: (v) => v == null || typeof v === "string",
};
const lerPedido = (dado) => {
  if (!(dado instanceof Object)) return { ok: false, campo: "pedido" };
  const pedido = {};
  for (const [campo, serve] of Object.entries(REGRAS)) {
    if (!serve(dado[campo])) return { campo, ok: false };
    pedido[campo] = dado[campo] ?? "";
  }
  return { pedido, ok: true };
};`,
      },
      // Com `try` e `throw`.
      {
        answer: `const TAMANHOS = ["10x15", "13x18", "20x30"];
function lerPedido(dado) {
  const exigir = (condicao, campo) => { if (!condicao) throw campo; };
  try {
    exigir(dado !== null && typeof dado === "object", "pedido");
    exigir(Number.isSafeInteger(dado.numero), "numero");
    exigir(TAMANHOS.indexOf(dado.tamanho) >= 0, "tamanho");
    exigir(Array.isArray(dado.fotos) && dado.fotos.length >= 1, "fotos");
    for (const f of dado.fotos) exigir(typeof f === "string", "fotos");
    let recado = dado.recado;
    if (recado === null || recado === undefined) recado = "";
    exigir(typeof recado === "string", "recado");
    return { ok: true, pedido: { recado, fotos: [...dado.fotos], numero: dado.numero, tamanho: dado.tamanho } };
  } catch (campo) {
    return { ok: false, campo };
  }
}`,
      },
    ],
    reject: [
      {
        why: "deixa passar campo que ninguém conferiu",
        swap: [["{ numero, tamanho, fotos, recado } };\n}", "{ ...dado, recado } };\n}"]],
      },
      {
        why: "aceita número em texto",
        swap: [["!Number.isInteger(numero)", "!Number.isInteger(Number(numero ?? NaN))"]],
      },
      {
        why: "recusa o número zero",
        swap: [["!Number.isInteger(numero)", "!numero || !Number.isInteger(numero)"]],
      },
      {
        why: "não olha os itens",
        swap: [[` && fotos.every((foto) => typeof foto === "string")`, ""]],
      },
      { why: "aceita lista vazia", swap: [[" || fotos.length === 0", ""]] },
      { why: "quebra com `null`", swap: [[" || dado === null", ""]] },
      {
        why: "troca `false` e 0 por texto vazio",
        swap: [[`dado.recado ?? ""`, `dado.recado || ""`]],
      },
      { why: "exige o recado", swap: [[`dado.recado ?? ""`, "dado.recado"]] },
      {
        why: "aceita qualquer tamanho em texto",
        swap: [["!TAMANHOS.includes(tamanho)", `typeof tamanho !== "string"`]],
      },
      { why: "não diz o campo", swap: [["({ ok: false, campo })", "({ ok: false })"]] },
    ],
  },
  "o-envio-sem-absurdo": {
    accept: [
      // Uma tabela por estado.
      {
        answer: `const lido = (c) => (typeof c?.protocolo === "string" && c.protocolo.length > 0 ? c.protocolo : undefined);
const EVENTOS = ["enviar", "foto-enviada", "resposta", "erro", "tentar-de-novo"];
const falhou = (motivo, { total }) => ({ total, motivo, tipo: "falhou" });
const comecar = (total) => ({ tipo: "enviando", total, feitas: 0 });
const PASSOS = {
  escolhendo: { enviar: (_, e) => comecar(e.total) },
  enviando: {
    "foto-enviada": (s) => ({ tipo: "enviando", total: s.total, feitas: s.feitas < s.total ? s.feitas + 1 : s.feitas }),
    resposta: (s, e) => (lido(e.corpo) ? { tipo: "recebido", protocolo: lido(e.corpo) } : falhou("resposta inesperada", s)),
    erro: (s, e) => falhou(e.motivo, s),
  },
  falhou: { "tentar-de-novo": (s) => comecar(s.total) },
  recebido: {},
};
const proximo = (envio, evento) => {
  if (!EVENTOS.includes(evento.tipo)) throw new TypeError("evento?");
  return PASSOS[envio.tipo][evento.tipo]?.(envio, evento) ?? envio;
};`,
      },
      // Só com `if`.
      {
        answer: `function proximo(envio, evento) {
  const par = envio.tipo + "/" + evento.tipo;
  if (par === "escolhendo/enviar") return { tipo: "enviando", feitas: 0, total: evento.total };
  if (par === "falhou/tentar-de-novo") return { tipo: "enviando", feitas: 0, total: envio.total };
  if (par === "enviando/erro") return { tipo: "falhou", motivo: evento.motivo, total: envio.total };
  if (par === "enviando/foto-enviada") {
    const feitas = envio.feitas + 1;
    return { tipo: "enviando", feitas: feitas > envio.total ? envio.total : feitas, total: envio.total };
  }
  if (par === "enviando/resposta") {
    const { corpo } = evento;
    if (corpo && typeof corpo === "object" && typeof corpo.protocolo === "string" && corpo.protocolo) {
      return { tipo: "recebido", protocolo: corpo.protocolo };
    }
    return { tipo: "falhou", motivo: "resposta inesperada", total: envio.total };
  }
  if (!["enviar", "foto-enviada", "resposta", "erro", "tentar-de-novo"].includes(evento.tipo)) throw new Error("não conheço " + evento.tipo);
  return envio;
}`,
      },
    ],
    reject: [
      {
        why: "a resposta atrasada vira recebido",
        swap: [
          [
            `    case "resposta": {\n      if (!enviando) return envio;\n`,
            `    case "resposta": {\n`,
          ],
        ],
      },
      {
        why: "pedir para enviar duas vezes recomeça",
        swap: [[`      if (envio.tipo !== "escolhendo") return envio;\n`, ""]],
      },
      {
        why: "enviar recomeça um pedido que já foi recebido",
        swap: [[`if (envio.tipo !== "escolhendo") return envio;`, "if (enviando) return envio;"]],
      },
      {
        why: "um erro novo troca o motivo de quem já falhou",
        swap: [
          [
            `    case "erro":\n      if (!enviando) return envio;`,
            `    case "erro":\n      if (!enviando && envio.tipo !== "falhou") return envio;`,
          ],
        ],
      },
      {
        why: "tentar de novo funciona antes do primeiro envio",
        swap: [
          [
            `if (envio.tipo !== "falhou") return envio;`,
            `if (enviando || envio.tipo === "recebido") return envio;`,
          ],
        ],
      },
      {
        why: "o estado novo carrega campos do antigo",
        swap: [[RECEBIDO, RECEBIDO.replace("{ tipo", "{ ...envio, tipo")]],
      },
      {
        why: "o motivo antigo volta junto",
        swap: [
          [
            `      return { tipo: "enviando", feitas: 0, total: envio.total };`,
            `      return { ...envio, tipo: "enviando", feitas: 0 };`,
          ],
        ],
      },
      {
        why: "passa do total",
        swap: [["Math.min(envio.feitas + 1, envio.total)", "envio.feitas + 1"]],
      },
      {
        why: "altera o estado recebido",
        swap: [
          [
            "return { ...envio, feitas: Math.min(envio.feitas + 1, envio.total) };",
            "envio.feitas = Math.min(envio.feitas + 1, envio.total);\n      return envio;",
          ],
        ],
      },
      {
        why: "confia no corpo da resposta",
        swap: [
          [
            `typeof protocolo === "string" && protocolo !== "" ? protocolo : null`,
            "protocolo ?? null",
          ],
        ],
      },
      { why: "quebra com corpo `null`", swap: [[" || corpo === null", ""]] },
      {
        why: "devolve cópia quando nada mudou",
        swap: [
          [
            '      if (envio.tipo !== "falhou") return envio;',
            '      if (envio.tipo !== "falhou") return { ...envio };',
          ],
        ],
      },
      {
        why: "engole evento desconhecido",
        swap: [["throw new Error(", "return envio; void ("]],
      },
      {
        why: "esquece o total ao falhar",
        swap: [["motivo: evento.motivo, total: envio.total", "motivo: evento.motivo"]],
      },
      {
        why: "começa em uma foto feita",
        swap: [[ENVIAR, ENVIAR.replace("feitas: 0", "feitas: 1")]],
      },
    ],
  },
};
