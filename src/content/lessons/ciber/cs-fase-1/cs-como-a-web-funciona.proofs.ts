import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "fechar-o-pedido": {
    accept: [
      // Tudo dentro do `try`, com um Map no lugar do objeto.
      {
        answer: `function fecharPedido(texto, catalogo) {
  try {
    const p = JSON.parse(texto);
    const precos = new Map(Object.entries(catalogo));
    const quantidadesValidas = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    if (!precos.has(p.item) || !quantidadesValidas.includes(p.quantidade)) throw new Error("recusado");
    return { status: 200, total: precos.get(p.item) * p.quantidade };
  } catch {
    return { status: 400, total: 0 };
  }
}
`,
      },
      // As chaves da resposta em outra ordem.
      {
        swap: [
          [
            "{ status: 200, total: catalogo[item] * quantidade }",
            "{ total: catalogo[item] * quantidade, status: 200 }",
          ],
          ["const recusa = { status: 400, total: 0 }", "const recusa = { total: 0, status: 400 }"],
        ],
      },
    ],
    reject: [
      {
        why: "cai com o corpo `null`, que é JSON válido",
        swap: [["pedido ?? {}", "pedido"]],
      },
      {
        why: "recusa e devolve o total mesmo assim",
        swap: [
          [
            "quantidade > 10) return recusa",
            "quantidade > 10) return { status: 400, total: catalogo[item] * quantidade }",
          ],
        ],
      },
      {
        why: "usa o preço que veio do navegador",
        swap: [
          [
            "total: catalogo[item] * quantidade",
            "total: (pedido.preco ?? catalogo[item]) * quantidade",
          ],
        ],
      },
      {
        why: "não limita a quantidade por baixo",
        swap: [["quantidade < 1 || ", ""]],
      },
      {
        why: "converte o texto em número em vez de recusar",
        swap: [["!Number.isInteger(quantidade)", "!Number.isInteger(Number(quantidade))"]],
      },
      {
        why: "aceita um nome que todo objeto tem",
        swap: [["!Object.hasOwn(catalogo, item)", "!catalogo[item]"]],
      },
      {
        why: "cai com um corpo que não é JSON",
        answer: `function fecharPedido(texto, catalogo) {
  const { item, quantidade } = JSON.parse(texto);
  if (!Object.hasOwn(catalogo, item)) return { status: 400, total: 0 };
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 10) return { status: 400, total: 0 };
  return { status: 200, total: catalogo[item] * quantidade };
}
`,
      },
    ],
  },
  "esse-pedido-e-seu": {
    accept: [
      {
        answer: `const banco = [
  { id: 102, conta: "bia", item: "mouse", total: 4500, custo: 2100, cartao: "final 4417" },
  { id: 103, conta: "caio", item: "notebook", total: 350000, custo: 290000, cartao: "final 9020" },
];
function verPedido(conta, id, pedidos) {
  if (conta === null) return { status: 401, corpo: null };
  for (const p of pedidos) {
    if (String(p.id) !== id) continue;
    if (p.conta !== conta) break;
    return { status: 200, corpo: { total: p.total, item: p.item, id: p.id } };
  }
  return { status: 404, corpo: null };
}
`,
      },
      // Copia o registro e tira da cópia o que não sai.
      {
        swap: [
          [
            "const { id: numero, item, total } = pedido;\n  return { status: 200, corpo: { id: numero, item, total } };",
            "const copia = { ...pedido };\n  for (const campo of Object.keys(copia)) {\n    if (!['id', 'item', 'total'].includes(campo)) delete copia[campo];\n  }\n  return { corpo: copia, status: 200 };",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "apaga os campos do registro, e a segunda consulta não acha mais o dono",
        swap: [
          [
            "const { id: numero, item, total } = pedido;\n  return { status: 200, corpo: { id: numero, item, total } };",
            "delete pedido.conta;\n  delete pedido.custo;\n  delete pedido.cartao;\n  return { status: 200, corpo: pedido };",
          ],
        ],
      },
      {
        why: "não confere de quem é o pedido",
        swap: [[" && p.conta === conta", ""]],
      },
      {
        why: "devolve 403 e confirma que o pedido existe",
        swap: [
          [
            "p.id === Number(id) && p.conta === conta);",
            "p.id === Number(id));\n  if (pedido && pedido.conta !== conta) return { status: 403, corpo: null };",
          ],
        ],
      },
      {
        why: "devolve o registro inteiro",
        swap: [["corpo: { id: numero, item, total }", "corpo: pedido"]],
      },
      {
        why: "tira o cartão e esquece o custo",
        swap: [
          [
            "corpo: { id: numero, item, total }",
            "corpo: (({ cartao, conta: _c, ...resto }) => resto)(pedido)",
          ],
        ],
      },
      {
        why: "compara texto com número e nunca acha",
        swap: [["p.id === Number(id)", "p.id === id"]],
      },
      { why: "responde 200 a quem não entrou", swap: [["status: 401", "status: 200"]] },
    ],
  },
  "a-sessao-inteira": {
    accept: [
      // Prefixo __Host-, Strict, e a troca feita movendo a sessão.
      {
        swap: [
          [
            "; Path=/; HttpOnly; Secure; SameSite=Lax",
            "; Secure; HttpOnly; SameSite=Strict; Path=/",
          ],
          ["criarCookie = (id) => `sid=", "criarCookie = (id) => `__Host-sid="],
          [
            "      sessoes.delete(sid);\n      const id = novoId();\n",
            "      const id = novoId();\n      if (sessoes.has(sid)) sessoes.delete(sid);\n",
          ],
          [
            "      const conta = sessoes.get(sid)?.conta;\n      if (!conta) return",
            "      const sessao = sessoes.get(sid);\n      const conta = sessao ? sessao.conta : null;\n      if (conta === null) return",
          ],
        ],
      },
      // O prefixo mais novo e o erro em JSON.
      {
        swap: [
          ["criarCookie = (id) => `sid=", "criarCookie = (id) => `__Host-Http-sid="],
          ['corpo: "conta ou senha incorreta"', 'corpo: { erro: "conta ou senha incorreta" }'],
        ],
      },
    ],
    reject: [
      {
        why: "põe os atributos só no cookie do login",
        swap: [
          [
            'cabecalhos: { "Set-Cookie": criarCookie(id) }, corpo: "bem-vindo"',
            'cabecalhos: { "Set-Cookie": "sid=" + id + "; Path=/" }, corpo: "bem-vindo"',
          ],
        ],
      },
      { why: "esquece o Secure", swap: [["; Secure; SameSite=Lax", "; SameSite=Lax"]] },
      {
        why: "a mensagem revela que a conta existe",
        swap: [
          [
            'corpo: "conta ou senha incorreta"',
            'corpo: _contas.has(corpo.conta) ? "senha errada" : "conta não existe"',
          ],
        ],
      },
      {
        why: "o erro em JSON repete o nome digitado",
        swap: [
          [
            'corpo: "conta ou senha incorreta"',
            'corpo: { erro: "não foi possível entrar como " + corpo.conta }',
          ],
        ],
      },
      {
        why: "sorteia um novo e deixa a sessão anterior aberta",
        swap: [
          [
            "      sessoes.delete(sid);\n      const id = novoId();\n",
            "      const id = novoId();\n",
          ],
        ],
      },
      {
        why: "reaproveita o identificador de visitante",
        swap: [
          [
            "      sessoes.delete(sid);\n      const id = novoId();\n",
            "      const id = sid ?? novoId();\n",
          ],
        ],
      },
      {
        why: "sorteia outro e marca o antigo como logado também",
        swap: [
          [
            "      sessoes.delete(sid);\n      const id = novoId();\n",
            "      const id = novoId();\n      sessoes.set(sid, { conta: corpo.conta });\n",
          ],
        ],
      },
      {
        why: "sair só apaga o cookie do navegador",
        swap: [
          [
            'if (rota === "POST /sair") {\n      sessoes.delete(sid);',
            'if (rota === "POST /sair") {',
          ],
        ],
      },
      {
        why: "sair derruba todo mundo",
        swap: [
          [
            'if (rota === "POST /sair") {\n      sessoes.delete(sid);',
            'if (rota === "POST /sair") {\n      sessoes.clear();',
          ],
        ],
      },
      {
        why: "visitante com sessão passa por logado",
        swap: [["if (!conta) return", "if (!sessoes.has(sid) && sid) return"]],
      },
    ],
  },
};
