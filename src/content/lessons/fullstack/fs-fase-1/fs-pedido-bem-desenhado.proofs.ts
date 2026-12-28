import type { LessonProofs } from "../../proofs";

const COM_MAPA = `const rotas = [
  { metodo: "GET", caminho: "/reservas", acao: "listar" },
  { metodo: "POST", caminho: "/reservas", acao: "criar" },
  { metodo: "GET", caminho: "/reservas/:id", acao: "ver" },
  { metodo: "DELETE", caminho: "/reservas/:id", acao: "cancelar" },
  { metodo: "GET", caminho: "/predios/:predio/maquinas/:id", acao: "verMaquina" },
];
function casar(molde, caminho) {
  const m = molde.split("/"), c = caminho.split("/");
  if (m.length !== c.length) return null;
  const p = {};
  const ok = m.every((x, i) => x[0] === ":" ? ((p[x.slice(1)] = decodeURIComponent(c[i])), c[i] !== "") : x === c[i]);
  return ok ? p : null;
}
`;

export const proofs: LessonProofs = {
  "case-com-o-molde": {
    accept: [
      {
        // Expressão regular montada a partir do molde.
        answer: `function casar(molde, caminho) {
  const nomes = [];
  const texto = molde.split("/").map((p) => {
    if (!p.startsWith(":")) return p;
    nomes.push(p.slice(1));
    return "([^/]+)";
  }).join("/");
  const achou = caminho.match(new RegExp("^" + texto + "$"));
  if (!achou) return null;
  return Object.fromEntries(nomes.map((n, i) => [n, decodeURIComponent(achou[i + 1])]));
}`,
      },
      {
        // `every` e `undefined` no lugar de `null`.
        answer: `function casar(molde, caminho) {
  const a = molde.split("/");
  const b = caminho.split("/").map(decodeURIComponent);
  const saida = {};
  if (a.length === b.length && a.every((x, i) => {
    if (x[0] !== ":") return x === b[i];
    saida[x.substring(1)] = b[i];
    return b[i].length > 0;
  })) return saida;
}`,
      },
    ],
    reject: [
      { why: "não desfaz o %20", swap: [["decodeURIComponent(doCaminho[i])", "doCaminho[i]"]] },
      {
        why: "desfaz antes de cortar",
        swap: [
          ['caminho.split("/")', 'decodeURIComponent(caminho).split("/")'],
          ["decodeURIComponent(doCaminho[i])", "doCaminho[i]"],
        ],
      },
      {
        why: "aceita pedaço a mais ou a menos",
        swap: [["  if (doMolde.length !== doCaminho.length) return null;\n", ""]],
      },
      {
        why: "aceita parâmetro vazio",
        swap: [['      if (doCaminho[i] === "") return null;\n', ""]],
      },
      { why: "guarda o nome com os dois-pontos", swap: [["parte.slice(1)", "parte"]] },
      {
        why: "devolve nulo quando não há parâmetro",
        swap: [
          ["  return parametros;", "  return Object.keys(parametros).length ? parametros : null;"],
        ],
      },
      {
        why: "não compara a parte fixa",
        swap: [["} else if (parte !== doCaminho[i]) {\n      return null;\n    }", "}"]],
      },
    ],
  },
  "ache-a-rota": {
    accept: [
      {
        answer: `${COM_MAPA}function achar(rotas, metodo, caminho) {
  const servem = rotas.filter((r) => casar(r.caminho, caminho));
  if (servem.length === 0) return { status: 404 };
  const rota = servem.find((r) => r.metodo === metodo);
  if (!rota) return { status: 405, aceitos: servem.map((r) => r.metodo) };
  return { status: 200, acao: rota.acao, parametros: casar(rota.caminho, caminho) };
}`,
      },
    ],
    reject: [
      {
        why: "método errado vira 404",
        swap: [["  if (aceitos.length > 0) return { status: 405, aceitos };\n", ""]],
      },
      {
        why: "responde 405 na primeira rota com outro método",
        swap: [
          ["    aceitos.push(rota.metodo);", "    return { status: 405, aceitos: [rota.metodo] };"],
        ],
      },
      {
        why: "desiste na primeira que não serve",
        swap: [["continue;", "return { status: 404 };"]],
      },
      {
        why: "não entrega os parâmetros",
        swap: [["acao: rota.acao, parametros }", "acao: rota.acao }"]],
      },
      {
        why: "diz que há métodos aceitos onde nada existe",
        swap: [["  return { status: 404 };", "  return { status: 405, aceitos };"]],
      },
    ],
  },
  "duas-vezes-o-mesmo-pedido": {
    accept: [{ answer: "204 1\n404 1\n201 2\n201 3" }],
    reject: [
      { why: "acha que a segunda vez apaga outra", answer: "204 1\n204 0\n201 1\n201 2" },
      { why: "acha que criar de novo não muda nada", answer: "204 1\n404 1\n201 2\n201 2" },
    ],
  },
  "a-tela-do-elevador": {
    accept: [
      {
        // A função chama a si mesma, com a conta de quantas vezes faltam.
        answer: `async function pedirComCalma(enviar, pedido, faltam = 3) {
  let resposta;
  try {
    resposta = await enviar(pedido);
  } catch (e) {
    if (pedido.metodo === "POST" || pedido.metodo === "PATCH") return { situacao: "confira a lista" };
    if (faltam === 1) return { situacao: "sem rede" };
    return pedirComCalma(enviar, pedido, faltam - 1);
  }
  return { situacao: "respondeu", resposta };
}`,
      },
      {
        // Percorre uma lista de três números e decide antes do laço.
        answer: `async function pedirComCalma(enviar, pedido) {
  const repete = pedido.metodo === "GET" || pedido.metodo === "PUT" || pedido.metodo === "DELETE";
  const vezes = repete ? [1, 2, 3] : [1];
  for (const vez of vezes) {
    try { return { situacao: "respondeu", resposta: await enviar(pedido) }; } catch {}
  }
  return { situacao: repete ? "sem rede" : "confira a lista" };
}`,
      },
    ],
    reject: [
      {
        why: "repete a criação",
        swap: [
          [
            '      if (!REPETE.includes(pedido.metodo)) return { situacao: "confira a lista" };\n',
            "",
          ],
        ],
      },
      {
        why: "repete a alteração parcial",
        swap: [['["GET", "PUT", "DELETE"]', '["GET", "PUT", "DELETE", "PATCH"]']],
      },
      { why: "faz quatro envios", swap: [["vez <= 3", "vez <= 4"]] },
      { why: "faz dois envios", swap: [["vez <= 3", "vez < 3"]] },
      { why: "não repete o cancelamento", swap: [['["GET", "PUT", "DELETE"]', '["GET", "PUT"]']] },
      {
        why: "trata recusa como queda",
        swap: [
          [
            "      const resposta = await enviar(pedido);\n",
            '      const resposta = await enviar(pedido);\n      if (resposta.status >= 400) throw new Error("ruim");\n',
          ],
        ],
      },
      {
        why: "sem `await`, a queda escapa",
        swap: [["= await enviar(pedido)", "= enviar(pedido)"]],
      },
    ],
  },
  "a-linha-que-quebra-o-sim": {
    accept: [{ answer: ["3"] }],
    reject: [{ why: "a pergunta sobre o código está certa", answer: ["4"] }],
  },
  "a-tabela-combinada": {
    accept: [
      {
        answer: [
          "GET",
          "/reservas",
          "201",
          "location",
          "PATCH",
          "422",
          "409",
          "DELETE",
          "204",
          "405",
          "allow",
        ],
      },
    ],
    reject: [
      {
        why: "troca 409 por 422",
        answer: [
          "GET",
          "/reservas",
          "201",
          "Location",
          "PATCH",
          "409",
          "422",
          "DELETE",
          "204",
          "405",
          "Allow",
        ],
      },
      {
        why: "manda a ficha inteira para mudar as horas",
        answer: [
          "GET",
          "/reservas",
          "201",
          "Location",
          "PUT",
          "422",
          "409",
          "DELETE",
          "204",
          "405",
          "Allow",
        ],
      },
      {
        why: "404 para endereço que existe",
        answer: [
          "GET",
          "/reservas",
          "201",
          "Location",
          "PATCH",
          "422",
          "409",
          "DELETE",
          "204",
          "404",
          "Allow",
        ],
      },
    ],
  },
};
