import type { LessonProofs } from "../../proofs";

const LISTA = `const reservas = [{ id: 1, apto: "12", inicio: 8 }];
`;
const CONFERE_INICIO = `  if (!Number.isInteger(inicio) || inicio < 0 || inicio > 23) {`;

export const proofs: LessonProofs = {
  "decida-pelo-pedido": {
    accept: [{ answer: ["url", "404", "method", "GET", "listen"] }],
    reject: [
      { why: "a intenção em minúsculas", answer: ["url", "404", "method", "get", "listen"] },
      {
        why: "o método errado para endereço que não existe",
        answer: ["url", "405", "method", "GET", "listen"],
      },
    ],
  },
  "ida-e-volta": {
    accept: [{ answer: '{"apto":"12","inicio":8}\n9\n81\nundefined' }],
    reject: [
      { why: "soma o texto como número", answer: '{"apto":"12","inicio":8}\n9\n9\nundefined' },
      { why: "esquece as aspas dos campos", answer: '{apto:"12",inicio:8}\n9\n81\nundefined' },
    ],
  },
  "atenda-o-predio": {
    accept: [
      {
        // `switch`, número contado à parte e sem interrogação.
        answer: `${LISTA}let proximo = 2;
function atender(pedido) {
  if (pedido.caminho !== "/reservas") { return { status: 404, corpo: { erro: "não achei" } }; }
  switch (pedido.metodo) {
    case "GET":
      return { status: 200, corpo: reservas };
    case "POST": {
      const c = pedido.corpo;
      if (!c || typeof c.apto !== "string" || c.apto.trim() === "" || typeof c.inicio !== "number") {
        return { status: 422, corpo: { erro: "dados incompletos" } };
      }
      const nova = { apto: c.apto, inicio: c.inicio, id: proximo };
      proximo = proximo + 1;
      reservas.push(nova);
      return { status: 201, corpo: nova };
    }
    default:
      return { status: 405, corpo: { erro: "não aceito" } };
  }
}`,
      },
      {
        // \`if\` dentro de \`if\`, com o identificador em texto.
        answer: `${LISTA}function atender({ metodo, caminho, corpo }) {
  if (caminho === "/reservas") {
    if (metodo === "POST") {
      if (corpo && typeof corpo.apto === "string" && corpo.apto.trim() && Number.isInteger(corpo.inicio)) {
        const nova = { id: "r" + reservas.length, apto: corpo.apto, inicio: corpo.inicio };
        reservas.push(nova);
        return { status: 201, corpo: nova };
      }
      return { status: 422, corpo: { erro: "confira os dados" } };
    }
    if (metodo === "GET") return { status: 200, corpo: reservas };
    return { status: 405, corpo: { erro: "método" } };
  }
  return { status: 404, corpo: { erro: "endereço" } };
}`,
      },
    ],
    reject: [
      {
        why: "recusa a meia-noite",
        swap: [['if (typeof corpo.inicio !== "number")', "if (!corpo.inicio)"]],
      },
      { why: "cai quando não há corpo", swap: [["corpo?.apto", "corpo.apto"]] },
      { why: "responde 200 ao criar", swap: [["status: 201", "status: 200"]] },
      { why: "método errado vira 404", swap: [["status: 405", "status: 404"]] },
      { why: "o mesmo número para todas", swap: [["id: reservas.length + 1", "id: 1"]] },
      { why: "não guarda", swap: [["  reservas.push(nova);\n", ""]] },
      {
        why: "guarda antes de conferir",
        swap: [
          ["  reservas.push(nova);\n", ""],
          [
            '  if (typeof corpo?.apto !== "string"',
            '  reservas.push({ id: reservas.length + 1, ...corpo });\n  if (typeof corpo?.apto !== "string"',
          ],
        ],
      },
      { why: "aceita apartamento em branco", swap: [[' || corpo.apto.trim() === ""', ""]] },
      {
        why: "aceita apartamento em número",
        swap: [
          [
            'typeof corpo?.apto !== "string" || corpo.apto.trim() === ""',
            'String(corpo?.apto ?? "").trim() === ""',
          ],
        ],
      },
      {
        why: "guarda tudo o que veio, até o `id`",
        swap: [
          [
            "id: reservas.length + 1, apto: corpo.apto, inicio: corpo.inicio",
            "id: reservas.length + 1, ...corpo",
          ],
        ],
      },
      { why: "recusa sem dizer o motivo", swap: [['{ erro: "método não aceito" }', "{}"]] },
    ],
  },
  "a-porta-dos-fundos": {
    accept: [{ answer: ["9"] }],
    reject: [{ why: "a foto tem caminho fixo", answer: ["7", "9"] }],
  },
  "o-servidor-que-nao-cai": {
    accept: [
      {
        // Ordem trocada nas conferências e a leitura numa função à parte.
        answer: `function ler(texto) {
  try { return { ok: true, valor: JSON.parse(texto) }; } catch (e) { return { ok: false }; }
}
async function criarReserva(texto) {
  if (texto.length > 1000) return { status: 413, corpo: { erro: "grande" } };
  const lido = ler(texto);
  if (!lido.ok) return { status: 400, corpo: { erro: "ilegível" } };
  const c = lido.valor;
  if (c === null || typeof c !== "object" || Array.isArray(c)) return { status: 422, corpo: { erro: "não é uma reserva" } };
  if (typeof c.inicio !== "number" || c.inicio % 1 !== 0 || c.inicio < 0 || c.inicio > 23) return { status: 422, corpo: { erro: "hora" } };
  if (typeof c.apto !== "string" || !c.apto.trim()) return { status: 422, corpo: { erro: "apto" } };
  try {
    return { status: 201, corpo: await gravar({ apto: c.apto, inicio: c.inicio }) };
  } catch (e) {
    return { status: 500, corpo: { erro: "tente mais tarde" } };
  }
}`,
      },
      {
        // Uma rede só, com uma variável que diz em que etapa estava.
        answer: `async function criarReserva(texto) {
  let lendo = true;
  try {
    if (texto.length > 1000) return { status: 413, corpo: { erro: "muito longo" } };
    const corpo = JSON.parse(texto);
    lendo = false;
    if (typeof corpo?.apto !== "string" || corpo.apto.trim() === "" || !Number.isInteger(corpo.inicio) || corpo.inicio < 0 || corpo.inicio > 23) {
      return { status: 422, corpo: { erro: "dados inválidos" } };
    }
    const nova = await gravar(corpo);
    return { status: 201, corpo: nova };
  } catch {
    if (lendo) return { status: 400, corpo: { erro: "não entendi" } };
    return { status: 500, corpo: { erro: "erro interno" } };
  }
}`,
      },
      // A palavra `dados` numa frase comum não é o detalhe do erro.
      {
        swap: [
          ["não foi possível gravar agora", "o banco de dados não respondeu, tente mais tarde"],
        ],
      },
    ],
    reject: [
      {
        why: "sem `await`, o segundo `try` não segura nada",
        swap: [["const nova = await gravar", "const nova = gravar"]],
      },
      {
        why: "conta o detalhe do erro a quem pediu",
        swap: [['recusa(500, "não foi possível gravar agora")', "recusa(500, erro.message)"]],
      },
      { why: "o corpo nulo derruba", swap: [["corpo?.apto", "corpo.apto"]] },
      {
        why: "recusa a meia-noite",
        swap: [
          [
            CONFERE_INICIO,
            "  if (!inicio || !Number.isInteger(inicio) || inicio < 0 || inicio > 23) {",
          ],
        ],
      },
      {
        why: "aceita início em texto",
        swap: [
          [
            CONFERE_INICIO,
            "  if (inicio === undefined || inicio < 0 || inicio > 23 || inicio % 1 !== 0) {",
          ],
        ],
      },
      {
        why: "aceita hora com fração",
        swap: [["!Number.isInteger(inicio)", 'typeof inicio !== "number"']],
      },
      {
        why: "não limita o tamanho",
        swap: [
          ['  if (texto.length > 1000) return recusa(413, "o pedido é grande demais");\n', ""],
        ],
      },
      { why: "recusa mil letras exatas", swap: [["texto.length > 1000", "texto.length >= 1000"]] },
      { why: "aceita 25 horas", swap: [[" || inicio > 23", ""]] },
      { why: "aceita começar às 24", swap: [["inicio > 23", "inicio > 24"]] },
      { why: "recusa as 23 horas", swap: [["inicio > 23", "inicio >= 23"]] },
      { why: "JSON quebrado vira 500", swap: [["recusa(400,", "recusa(500,"]] },
      {
        why: "uma rede só, e tudo é culpa do pedido",
        answer: `async function criarReserva(texto) {
  if (texto.length > 1000) return { status: 413, corpo: { erro: "grande" } };
  try {
    const { apto, inicio } = JSON.parse(texto);
    if (typeof apto !== "string" || !apto.trim() || !Number.isInteger(inicio) || inicio < 0 || inicio > 23) return { status: 422, corpo: { erro: "dados" } };
    return { status: 201, corpo: await gravar({ apto, inicio }) };
  } catch {
    return { status: 400, corpo: { erro: "pedido ruim" } };
  }
}`,
      },
    ],
  },
};
