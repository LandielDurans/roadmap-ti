import type { LessonProofs } from "../../proofs";

const PONTA = `const CONTRATO = {
  paths: {
    "/reservas": {
      get: { operationId: "listarReservas", parameters: [{ name: "dia", in: "query" }] },
      post: { operationId: "criarReserva" },
    },
    "/reservas/{id}": { delete: { operationId: "cancelarReserva", parameters: [{ name: "id", in: "path" }] } },
  },
};
function montarUrl(caminho, parametros, valores) {
  let url = caminho;
  const busca = new URLSearchParams();
  for (const p of parametros) {
    const valor = valores[p.name];
    if (p.in === "path") {
      if (valor === undefined) throw new Error("faltou " + p.name);
      url = url.replace("{" + p.name + "}", encodeURIComponent(valor));
    } else if (valor !== undefined) busca.set(p.name, valor);
  }
  const resto = busca.toString();
  return resto === "" ? url : url + "?" + resto;
}
`;

export const proofs: LessonProofs = {
  "a-rota-de-cancelar": {
    accept: [{ answer: ["delete", "parameters", "path", "responses", "204", "404"] }],
    reject: [
      {
        why: "põe o id depois do ?",
        answer: ["delete", "parameters", "query", "responses", "204", "404"],
      },
      {
        why: "promete corpo com o 200",
        answer: ["delete", "parameters", "path", "responses", "200", "404"],
      },
    ],
  },
  "monte-o-endereco": {
    accept: [
      {
        // Protege a busca com \`encodeURIComponent\`, que escreve o espaço como %20.
        answer: `function montarUrl(caminho, parametros, valores) {
  const partes = [];
  let url = caminho;
  for (const { name, in: lugar } of parametros) {
    if (lugar === "path" && !(name in valores)) throw new Error("Informe " + name);
    if (lugar === "path") url = url.split("{" + name + "}").join(encodeURIComponent(valores[name]));
    if (lugar === "query" && valores[name] !== undefined) partes.push(name + "=" + encodeURIComponent(valores[name]));
  }
  return partes.length ? url + "?" + partes.join("&") : url;
}`,
      },
      {
        answer: `const montarUrl = (caminho, parametros, valores) => {
  const url = caminho.replace(/\\{(\\w+)\\}/g, (_, nome) => {
    if (valores[nome] === undefined) throw new Error(nome + " é obrigatório");
    return encodeURIComponent(valores[nome]);
  });
  const filtros = parametros.filter((p) => p.in === "query" && valores[p.name] !== undefined).map((p) => [p.name, valores[p.name]]);
  return filtros.length === 0 ? url : \`\${url}?\${new URLSearchParams(filtros)}\`;
};`,
      },
    ],
    reject: [
      { why: "cola o valor sem proteger", swap: [["encodeURIComponent(valor)", "valor"]] },
      { why: "só conhece `id`", swap: [['"{" + p.name + "}"', '"{id}"']] },
      {
        why: "deixa o ? sozinho no fim",
        swap: [['resto === "" ? url : url + "?" + resto', 'url + "?" + resto']],
      },
      {
        why: "manda filtro que ninguém escolheu",
        swap: [["else if (valor !== undefined)", "else"]],
      },
      {
        why: "monta com undefined em vez de avisar",
        swap: [['      if (valor === undefined) throw new Error("faltou " + p.name);\n', ""]],
      },
      {
        why: "o filtro zero some",
        swap: [["else if (valor !== undefined)", "else if (valor)"]],
      },
      { why: "avisa sem dizer qual falta", swap: [['"faltou " + p.name', '"faltou um valor"']] },
      {
        why: "cola o filtro sem proteger",
        answer: `function montarUrl(caminho, parametros, valores) {
  let url = caminho; const q = [];
  for (const p of parametros) {
    const v = valores[p.name];
    if (p.in === "path") { if (v === undefined) throw new Error(p.name); url = url.replace("{" + p.name + "}", encodeURIComponent(v)); }
    else if (v !== undefined) q.push(p.name + "=" + v);
  }
  return q.length ? url + "?" + q.join("&") : url;
}`,
      },
    ],
  },
  "o-editor-recusa-tres": {
    accept: [{ answer: ["7", "9", "11"] }],
    reject: [
      { why: "não vê o id esquecido", answer: ["7", "11"] },
      { why: "acusa o DELETE certo", answer: ["7", "8", "9", "11"] },
    ],
  },
  "responda-com-o-exemplo": {
    accept: [
      {
        swap: [
          [
            `  const respostas = contrato.paths[caminho]?.[metodo.toLowerCase()]?.responses ?? {};
  const codigo = status ?? Object.keys(respostas).find((c) => c.startsWith("2"));
  const resposta = respostas[codigo];
  if (!resposta) return null;
  return {
    status: Number(codigo),
    corpo: resposta.content?.["application/json"]?.example ?? null,
  };`,
            `  const rota = contrato.paths[caminho];
  if (rota === undefined) return null;
  const operacao = rota[metodo.toLowerCase()];
  if (operacao === undefined) return null;
  for (const [codigo, r] of Object.entries(operacao.responses)) {
    const serve = status === undefined ? Number(codigo) >= 200 && Number(codigo) < 300 : Number(codigo) === status;
    if (!serve) continue;
    if (r.content === undefined) return { status: Number(codigo), corpo: null };
    return { status: Number(codigo), corpo: r.content["application/json"].example };
  }
  return null;`,
          ],
        ],
      },
    ],
    reject: [
      { why: "devolve o status em texto", swap: [["Number(codigo)", "codigo"]] },
      {
        why: "pega a primeira resposta, e não a de sucesso",
        swap: [['.find((c) => c.startsWith("2"))', "[0]"]],
      },
      {
        why: "cai sem exemplo",
        swap: [
          [
            'resposta.content?.["application/json"]?.example',
            'resposta.content["application/json"].example',
          ],
        ],
      },
      {
        why: "cai com caminho desconhecido",
        swap: [["contrato.paths[caminho]?.[metodo", "contrato.paths[caminho][metodo"]],
      },
      {
        why: "inventa resposta que o contrato não promete",
        swap: [
          ["if (!resposta) return null;", "if (!resposta) return { status: 404, corpo: null };"],
        ],
      },
      { why: "perde o exemplo que vale zero", swap: [["?.example ?? null", "?.example || null"]] },
      { why: "esquece as minúsculas do método", swap: [["metodo.toLowerCase()", "metodo"]] },
    ],
  },
  "um-cliente-para-qualquer-contrato": {
    accept: [
      {
        answer: `${PONTA}
const criarCliente = (contrato, enviar) =>
  Object.fromEntries(
    Object.keys(contrato.paths).flatMap((caminho) =>
      Object.keys(contrato.paths[caminho]).map((verbo) => {
        const { operationId, parameters = [] } = contrato.paths[caminho][verbo];
        return [operationId, async (valores, corpo) => enviar({ metodo: verbo.toUpperCase(), url: montarUrl(caminho, parameters, valores ?? {}), corpo })];
      }),
    ),
  );`.replace("async (valores", "(valores"),
      },
      {
        answer: `${PONTA}
function criarCliente(contrato, enviar) {
  const cliente = {};
  for (const caminho in contrato.paths) {
    for (const verbo in contrato.paths[caminho]) {
      const op = contrato.paths[caminho][verbo];
      cliente[op.operationId] = function (valores, corpo) {
        const url = montarUrl(caminho, op.parameters || [], valores || {});
        const pedido = { metodo: verbo.toUpperCase(), url };
        if (corpo !== undefined) pedido.corpo = corpo;
        return enviar(pedido);
      };
    }
  }
  return cliente;
}`,
      },
    ],
    reject: [
      {
        why: "escreve as três funções à mão",
        answer: `${PONTA}
function criarCliente(c, enviar) {
  return {
    listarReservas: (v = {}) => enviar({ metodo: "GET", url: "/reservas" + (v.dia ? "?dia=" + v.dia : "") }),
    criarReserva: (v, corpo) => enviar({ metodo: "POST", url: "/reservas", corpo }),
    cancelarReserva: (v) => enviar({ metodo: "DELETE", url: "/reservas/" + encodeURIComponent(v.id) }),
  };
}`,
      },
      {
        why: "não aceita operação sem parâmetros",
        swap: [["operacao.parameters ?? []", "operacao.parameters"]],
      },
      { why: "exige os valores", swap: [["(valores = {}, corpo)", "(valores, corpo)"]] },
      { why: "perde o corpo", swap: [["          corpo,\n", ""]] },
      { why: "método em minúsculas", swap: [["verbo.toUpperCase()", "verbo"]] },
      {
        why: "não devolve a resposta",
        swap: [
          [
            "(valores = {}, corpo) =>\n        enviar(",
            "(valores = {}, corpo) =>\n        void enviar(",
          ],
        ],
      },
      {
        why: "chama o caminho sem trocar o identificador",
        swap: [["montarUrl(caminho, operacao.parameters ?? [], valores)", "caminho"]],
      },
    ],
  },
};
