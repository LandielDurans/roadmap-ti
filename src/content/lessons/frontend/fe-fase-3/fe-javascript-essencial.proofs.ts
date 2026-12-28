import type { LessonProofs } from "../../proofs";

const NOME = `pedido.entrega?.nome || "Entrega"`;
const FRETE = "pedido.entrega?.frete ?? null";
const VENCIDA = `if (agora >= ate) return "vencida";`;
const TIRA = "if (quantidade <= 0) return carrinho.filter((item) => item.id !== id);";
const TROCA = "(item.id === id ? { ...item, quantidade } : item)";
const VENCIDO = "cupom.validade < hoje";
const ORDENA = "[...porGenero].toSorted((a, b) => b[1] - a[1])";

export const proofs: LessonProofs = {
  "duas-etiquetas-um-disco": {
    accept: [{ answer: "40\n30\ntrue\n" }],
    reject: [
      { why: "trata o objeto como cópia", answer: "40\n40\nfalse" },
      { why: "esquece o remarque", answer: "40\n35\ntrue" },
      { why: "acha que trocar o parâmetro troca o disco", answer: "40\n1\ntrue" },
    ],
  },
  "o-frete-da-tela": {
    accept: [
      // Outros caminhos: comparação frouxa com null, desestruturação e reais feitos à mão.
      {
        answer: `function textoDaEntrega({ entrega }) {
  const { nome, frete } = entrega ?? {};
  let texto = "a combinar";
  if (frete === 0) texto = "grátis";
  else if (frete != null) texto = (frete / 100).toFixed(2).replace(".", ",");
  return (nome ? nome : "Entrega") + ": " + texto;
}`,
      },
      {
        answer: `const textoDaEntrega = (pedido) => {
  if (!pedido.entrega) return "Entrega: a combinar";
  const { nome, frete } = pedido.entrega;
  const rotulos = { 0: "grátis", null: "a combinar", undefined: "a combinar" };
  return \`\${nome || "Entrega"}: \${rotulos[frete] ?? emReais(frete)}\`;
};`,
      },
    ],
    reject: [
      { why: "zero vira `a combinar`", swap: [[FRETE, "pedido.entrega?.frete || null"]] },
      { why: "nome vazio aparece vazio", swap: [[NOME, `pedido.entrega?.nome ?? "Entrega"`]] },
      {
        why: "quebra quando falta `entrega`",
        swap: [
          [NOME, `pedido.entrega.nome || "Entrega"`],
          [FRETE, "pedido.entrega.frete ?? null"],
        ],
      },
      {
        why: "só confere `undefined`",
        swap: [
          [FRETE, "pedido.entrega?.frete"],
          ["frete === null", "frete === undefined"],
        ],
      },
      { why: "mostra centavos crus", swap: [["emReais(frete)", "frete"]] },
      {
        why: "grátis só para o caso do exemplo",
        swap: [["if (frete === 0)", `if (nome === "Motoboy")`]],
      },
    ],
  },
  "a-etiqueta-do-desconto": {
    accept: [
      { answer: ["pt-BR", "currency", "0", "round", "100"] },
      { answer: ["pt-br", "currency", "0", "round", "100"] },
    ],
    reject: [
      { why: "o idioma não é o do Brasil", answer: ["en-US", "currency", "0", "round", "100"] },
      { why: "não é formato de moeda", answer: ["pt-BR", "decimal", "0", "round", "100"] },
      { why: "arredonda sempre para baixo", answer: ["pt-BR", "currency", "0", "floor", "100"] },
      { why: "mostra centavos como reais", answer: ["pt-BR", "currency", "0", "round", "1"] },
    ],
  },
  "a-conta-sem-relogio": {
    accept: [
      {
        answer: `function avisoDaReserva(reserva, agora, limite) {
  const horas = (reserva.ate - agora) / 3600000;
  const corte = limite ?? 24;
  if (horas <= 0) return "vencida";
  if (horas > corte) return "guardada";
  return "última chamada";
}`,
      },
      {
        answer: `const avisoDaReserva = (r, agora, limite = 24) =>
  r.ate <= agora ? "vencida" : r.ate > agora + limite * 60 * 60 * 1000 ? "guardada" : "última chamada";`,
      },
    ],
    reject: [
      {
        why: "continua lendo o relógio",
        swap: [[VENCIDA, `agora = Date.now();\n  ${VENCIDA}`]],
      },
      { why: "no instante exato ainda não venceu", swap: [["agora >= ate", "agora > ate"]] },
      { why: "o limite exato ficou de fora", swap: [["<= limite", "< limite"]] },
      {
        why: "limite 0 vira 24",
        swap: [
          ["limite = 24", "limite"],
          ["limite * HORA", "(limite || 24) * HORA"],
        ],
      },
      { why: "ignora o limite", swap: [["limite * HORA", "24 * HORA"]] },
      {
        why: "escreve no console",
        swap: [[VENCIDA, `console.log("conferindo");\n  ${VENCIDA}`]],
      },
      {
        why: "muda o valor de um campo da reserva",
        swap: [
          ["{ ate }, agora", "reserva, agora"],
          [
            VENCIDA,
            `reserva.ate -= agora;\n  const { ate } = reserva;\n  agora = 0;\n  ${VENCIDA}`,
          ],
        ],
      },
      {
        why: "altera a reserva",
        swap: [
          ["{ ate }, agora", "reserva, agora"],
          [VENCIDA, `const { ate } = reserva;\n  reserva.vista = true;\n  ${VENCIDA}`],
        ],
      },
    ],
  },
  "a-fila-antes-de-abrir": {
    accept: [{ answer: "Rui Dias\n9 10\n10 9\n3" }],
    reject: [
      { why: "acha que a cópia separa os objetos", answer: "Rui\n9 10\n10 9\n3" },
      { why: "ordena como número", answer: "Rui Dias\n9 10\n9 10\n3" },
      { why: "acha que `toSorted` altera", answer: "Rui Dias\n10 9\n10 9\n3" },
      { why: "acha que a função tirou uma foto", answer: "Rui Dias\n9 10\n10 9\n2" },
    ],
  },
  "mudar-a-quantidade": {
    accept: [
      {
        answer: `function mudarQuantidade(carrinho, id, quantidade) {
  const novo = structuredClone(carrinho);
  const onde = novo.findIndex((i) => i.id === id);
  if (onde === -1) return novo;
  if (quantidade > 0) novo[onde].quantidade = quantidade;
  else novo.splice(onde, 1);
  return novo;
}`,
      },
      {
        answer: `function mudarQuantidade(carrinho, id, quantidade) {
  const novo = [];
  for (const item of carrinho) {
    if (item.id !== id) novo.push(item);
    else if (quantidade > 0) novo.push(Object.assign({}, item, { quantidade }));
  }
  return novo;
}`,
      },
      {
        answer: `const mudarQuantidade = (carrinho, id, quantidade) => {
  const i = carrinho.findIndex((x) => x.id === id);
  if (i < 0) return carrinho;
  return quantidade > 0
    ? carrinho.with(i, { ...carrinho[i], quantidade })
    : carrinho.toSpliced(i, 1);
};`,
      },
      {
        answer: `const mudarQuantidade = (carrinho, id, quantidade) =>
  carrinho
    .map((item) => (item.id === id ? { ...item, quantidade } : item))
    .filter((item) => item.quantidade > 0);`,
      },
    ],
    reject: [
      {
        why: "a lista é nova, e o item é o mesmo objeto",
        answer: `function mudarQuantidade(carrinho, id, quantidade) {
  const novo = [...carrinho];
  const item = novo.find((i) => i.id === id);
  if (item) item.quantidade = quantidade;
  return novo.filter((i) => i.quantidade > 0);
}`,
      },
      {
        why: "tira com `splice`, que altera o original",
        swap: [
          [
            TIRA,
            "const onde = carrinho.findIndex((i) => i.id === id);\n  if (quantidade <= 0) { if (onde >= 0) carrinho.splice(onde, 1); return [...carrinho]; }",
          ],
        ],
      },
      { why: "zero continua no carrinho", swap: [["quantidade <= 0", "quantidade < 0"]] },
      { why: "negativo continua no carrinho", swap: [["quantidade <= 0", "quantidade === 0"]] },
      {
        why: "perde os outros campos",
        swap: [[TROCA, "(item.id === id ? { id, quantidade } : item)"]],
      },
      {
        why: "copia só os campos que conhece",
        swap: [[TROCA, "(item.id === id ? { id, titulo: item.titulo, quantidade } : item)"]],
      },
      { why: "muda todos os itens", swap: [[TROCA, "({ ...item, quantidade })"]] },
      {
        why: "o item mudado vai para o fim",
        answer: `function mudarQuantidade(carrinho, id, quantidade) {
  const item = carrinho.find((i) => i.id === id);
  const outros = carrinho.filter((i) => i.id !== id);
  return item && quantidade > 0 ? [...outros, { ...item, quantidade }] : outros;
}`,
      },
      {
        why: "quebra quando o `id` não existe",
        answer: `function mudarQuantidade(carrinho, id, quantidade) {
  const i = carrinho.findIndex((x) => x.id === id);
  return quantidade > 0
    ? carrinho.with(i, { ...carrinho[i], quantidade })
    : carrinho.toSpliced(i, 1);
}`,
      },
    ],
  },
  "os-doze-discos-sumidos": {
    accept: [{ answer: ["12"] }],
    reject: [
      { why: "o `throw` é quem conta o motivo", answer: ["4"] },
      { why: "o `catch` de fora avisa a pessoa", answer: ["19"] },
      { why: "a linha do `try` faz a parte dela", answer: ["11", "12"] },
    ],
  },
  "o-caixa-do-sebo": {
    accept: [
      // Objeto no lugar de `Map`, lista no lugar de `Set`, desconto arredondado à parte.
      {
        answer: `function fecharCaixa(vendas, cupom, hoje) {
  if (cupom !== null && hoje > cupom.validade) return { ok: false, motivo: "cupom vencido" };
  const unicas = vendas.filter((v, i) => vendas.findIndex((x) => x.id === v.id) === i);
  const soma = {};
  for (const v of unicas) soma[v.genero] = (soma[v.genero] || 0) + v.centavos * (v.quantidade ?? 1);
  const pares = Object.entries(soma).sort((a, b) => b[1] - a[1]);
  const bruto = pares.reduce((t, [, c]) => t + c, 0);
  const percentual = cupom ? cupom.percentual : 0;
  return { ok: true, total: bruto - Math.round(bruto * percentual / 100), porGenero: pares };
}`,
      },
      {
        answer: `const fecharCaixa = (vendas, cupom, hoje) => {
  if (cupom?.validade < hoje) return { ok: false, motivo: "cupom vencido" };
  const porId = new Map(vendas.toReversed().map((v) => [v.id, v]));
  const linhas = [...porId.values()].map((v) => ({
    genero: v.genero,
    valor: v.quantidade === undefined ? v.centavos : v.centavos * v.quantidade,
  }));
  const grupos = Object.groupBy(linhas, (l) => l.genero);
  const somar = (lista) => lista.reduce((t, l) => t + l.valor, 0);
  const porGenero = Object.entries(grupos).map(([g, l]) => [g, somar(l)]);
  porGenero.sort((a, b) => b[1] - a[1]);
  const total = Math.round(somar(linhas) * (1 - (cupom?.percentual ?? 0) / 100));
  return { ok: true, total, porGenero };
};`,
      },
    ],
    reject: [
      {
        why: "cupom vencido vira exceção",
        swap: [
          [`return { ok: false, motivo: "cupom vencido" };`, `throw new Error("cupom vencido");`],
        ],
      },
      { why: "o cupom não vale no último dia", swap: [[VENCIDO, "cupom.validade <= hoje"]] },
      { why: "a validade é ignorada", swap: [[VENCIDO, "false"]] },
      { why: "a venda repetida soma duas vezes", swap: [["if (vistas.has(id)) continue;", ""]] },
      {
        why: "tira o repetido pelo preço, e não pelo `id`",
        swap: [
          ["vistas.has(id)", "vistas.has(centavos)"],
          ["vistas.add(id)", "vistas.add(centavos)"],
        ],
      },
      {
        why: "quantidade zero vira 1",
        swap: [
          ["quantidade = 1 }", "quantidade }"],
          ["centavos * quantidade", "centavos * (quantidade || 1)"],
        ],
      },
      { why: "quantidade ausente dá NaN", swap: [["quantidade = 1 }", "quantidade }"]] },
      {
        why: "desconto sem arredondar",
        swap: [["Math.round(bruto - desconto)", "bruto - desconto"]],
      },
      {
        why: "arredonda a cada venda",
        swap: [
          ["bruto += valor;", "bruto += Math.round(valor * (1 - (cupom?.percentual ?? 0) / 100));"],
          ["Math.round(bruto - desconto)", "bruto + 0 * desconto"],
        ],
      },
      { why: "arredonda para baixo", swap: [["Math.round(bruto", "Math.floor(bruto"]] },
      { why: "arredonda para cima", swap: [["Math.round(bruto", "Math.ceil(bruto"]] },
      { why: "o desconto não entra", swap: [["bruto - desconto", "bruto"]] },
      { why: "gêneros sem ordem", swap: [[ORDENA, "[...porGenero]"]] },
      {
        why: "ordena como texto",
        swap: [
          [ORDENA, "[...porGenero].toSorted((a, b) => (String(b[1]) > String(a[1]) ? 1 : -1))"],
        ],
      },
      { why: "do menor para o maior", swap: [["b[1] - a[1]", "a[1] - b[1]"]] },
      { why: "devolve um `Map`, que some no JSON", swap: [[ORDENA, "porGenero"]] },
      {
        why: "completa a quantidade na venda recebida",
        swap: [
          [
            "const { id, genero, centavos, quantidade = 1 } of vendas) {",
            "const venda of vendas) {\n    venda.quantidade ??= 1;\n    const { id, genero, centavos, quantidade } = venda;",
          ],
        ],
      },
    ],
  },
};
