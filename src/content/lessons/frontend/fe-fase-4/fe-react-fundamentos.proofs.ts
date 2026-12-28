import type { LessonProofs } from "../../proofs";

const MONTA = `mostrar(h(Patio), document.querySelector("#tela"));\n`;

export const proofs: LessonProofs = {
  "a-lista-vazia-fala": {
    accept: [{ answer: "<p>0</p>\n<p>No pátio: Pipoca</p>" }],
    reject: [
      { why: "acha que o zero não aparece", answer: "<p></p>\n<p>No pátio: Pipoca</p>" },
      { why: "acha que `false` vira texto", answer: "<p>0false</p>\n<p>No pátio: Pipocafalse</p>" },
      { why: "mostra o tamanho junto", answer: "<p>0</p>\n<p>1No pátio: Pipoca</p>" },
    ],
  },
  "o-que-suja-a-renderizacao": {
    accept: [{ answer: ["4", "7"] }, { answer: ["7", "4"] }],
    reject: [
      { why: "esquece que `sort` muda a lista de quem passou", answer: ["7"] },
      { why: "a lista `nomes` nasceu nesta chamada", answer: ["4", "6", "7"] },
      { why: "o clique roda fora da renderização", answer: ["4", "7", "12"] },
    ],
  },
  "a-fila-do-clique": {
    accept: [
      {
        answer: `const proximaFoto = (atual, pedidos) =>
  pedidos.reduce((valor, p) => (p instanceof Function ? p(valor) : p), atual);`,
      },
      {
        answer: `function proximaFoto(atual, pedidos) {
  const [primeiro, ...resto] = pedidos;
  if (pedidos.length === 0) return atual;
  return proximaFoto(typeof primeiro === "function" ? primeiro(atual) : primeiro, resto);
}`,
      },
    ],
    reject: [
      {
        why: "olha só o último pedido",
        answer: `const proximaFoto = (atual, pedidos) => {
  const p = pedidos.at(-1);
  return typeof p === "function" ? p(atual) : pedidos.length ? p : atual;
};`,
      },
      {
        why: "cada função recebe a fotografia, e não o acumulado",
        swap: [["pedido(valor)", "pedido(atual)"]],
      },
      {
        why: "ignora zero, `null` e texto vazio",
        swap: [["? pedido(valor) : pedido;", "? pedido(valor) : pedido || valor;"]],
      },
      {
        why: "ignora só `null`",
        swap: [["? pedido(valor) : pedido;", "? pedido(valor) : pedido ?? valor;"]],
      },
      {
        why: "esvazia a lista de quem chamou",
        swap: [
          [
            "for (const pedido of pedidos) {",
            "while (pedidos.length) {\n    const pedido = pedidos.shift();",
          ],
        ],
      },
      {
        why: "percorre de trás para a frente",
        swap: [["of pedidos)", "of pedidos.toReversed())"]],
      },
      {
        why: "aplica primeiro os valores e depois as funções",
        swap: [
          [
            "of pedidos)",
            'of pedidos.toSorted((a, b) => (typeof a === "function") - (typeof b === "function")))',
          ],
        ],
      },
      { why: "sem pedidos devolve `undefined`", swap: [["let valor = atual;", "let valor;"]] },
    ],
  },
  "quantas-chamadas": {
    accept: [{ answer: "4" }],
    reject: [
      { why: "conta o `Mapa`, que veio de `App`", answer: "5" },
      { why: "conta a árvore inteira", answer: "7" },
      { why: "conta uma renderização por pedido", answer: "8" },
      { why: "conta só o dono do estado", answer: "1" },
    ],
  },
  "o-recado-no-cao-errado": {
    accept: [
      // Chave em texto, e a ficha com um prefixo.
      {
        swap: [
          ["key: cao.id, cao }", 'key: "linha-" + cao.id, cao }'],
          ["key: escolhido.id", 'key: "ficha-" + escolhidoId'],
        ],
      },
      // Uma lista com um item só também dá identidade à ficha.
      {
        swap: [
          [
            "h(Ficha, { key: escolhido.id, cao: escolhido })",
            "[escolhido].map((cao) => h(Ficha, { key: cao.id, cao }))",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "esquece a seta, e a tela muda o estado toda vez que é desenhada",
        swap: [["onClick: () => setEscolhidoId(cao.id)", "onClick: setEscolhidoId(cao.id)"]],
      },
      {
        why: "a chave da linha ainda é a posição",
        swap: [["(cao) => h(Linha, { key: cao.id", "(cao, i) => h(Linha, { key: i"]],
      },
      {
        why: "tirar a chave não resolve",
        swap: [["h(Linha, { key: cao.id, cao }", "h(Linha, { cao }"]],
      },
      { why: "o nome se repete", swap: [["h(Linha, { key: cao.id", "h(Linha, { key: cao.nome"]] },
      {
        why: "chave nova a cada vez apaga o recado",
        swap: [["h(Linha, { key: cao.id", "h(Linha, { key: Math.random()"]],
      },
      { why: "a ficha guarda o remédio do cão anterior", swap: [["key: escolhido.id, ", ""]] },
      {
        why: "a ficha com o nome como chave confunde os dois Bentos",
        swap: [["key: escolhido.id", "key: escolhido.nome"]],
      },
      {
        why: "a ficha perde o texto a cada renderização",
        swap: [["key: escolhido.id", "key: Math.random()"]],
      },
      {
        why: "a ficha perde o texto quando chega um cão",
        swap: [["key: escolhido.id", "key: escolhido.id + caes.length"]],
      },
    ],
  },
  "dois-campos-dois-donos": {
    accept: [{ answer: ["filter", "value", "setBusca", "key", "defaultValue"] }],
    reject: [
      {
        why: "`value` fixo não deixa mudar o campo",
        answer: ["filter", "value", "setBusca", "key", "value"],
      },
      {
        why: "sem `value`, o campo não é controlado",
        answer: ["filter", "defaultValue", "setBusca", "key", "defaultValue"],
      },
      {
        why: "`map` devolveria verdadeiro e falso",
        answer: ["map", "value", "setBusca", "key", "defaultValue"],
      },
      {
        why: "`id` não identifica o item para o React",
        answer: ["filter", "value", "setBusca", "id", "defaultValue"],
      },
    ],
  },
  "hooks-fora-do-lugar": {
    accept: [{ answer: ["5", "9"] }],
    reject: [
      { why: "`use` pode ficar em condição", answer: ["5", "6", "9"] },
      { why: "esquece o hook depois do `return`", answer: ["9"] },
      { why: "esquece o hook dentro do `map`", answer: ["5"] },
      { why: "o primeiro está no topo", answer: ["2", "5", "9"] },
    ],
  },
  "o-patio-inteiro": {
    accept: [
      // Tudo dentro de cada cão, numa lista só.
      {
        answer: {
          js: `function Patio() {
  const [caes, setCaes] = useState(CAES.map((c) => ({ ...c, recado: "", passeios: 0 })));
  const [busca, setBusca] = useState("");
  const mudar = (id, f) => setCaes((lista) => lista.map((c) => (c.id === id ? { ...c, ...f(c) } : c)));
  const linhas = caes
    .filter((c) => c.nome.toUpperCase().includes(busca.toUpperCase()))
    .map((c) => h(Linha, {
      key: c.id, cao: c, recado: c.recado, passeios: c.passeios,
      aoAnotar: (recado) => mudar(c.id, () => ({ recado })),
      aoPassear: () => mudar(c.id, (x) => ({ passeios: x.passeios + 1 })),
    }));
  let total = 0;
  for (const c of caes) total += c.passeios;
  const receber = () => setCaes((l) => [{ ...novoCao(), recado: "", passeios: 0 }, ...l]);
  return h("div", null,
    h("label", null, "Busca ", h("input", { id: "busca", value: busca, onChange: (e) => setBusca(e.target.value) })),
    h("button", { id: "chegou", onClick: receber }, "Chegou"),
    total ? h("p", { id: "total" }, \`Passeios hoje: \${total}\`) : null,
    linhas.length ? h("ul", null, linhas) : h("p", { id: "ninguem" }, "Não há cão com esse nome"));
}
${MONTA}`,
        },
      },
      // Valor inicial em função.
      { swap: [["useState(CAES)", "useState(() => CAES.slice())"]] },
      // Um objeto de fichas por id.
      {
        swap: [
          [
            "  const [recados, setRecados] = useState({});\n  const [passeios, setPasseios] = useState({});",
            `  const [fichas, setFichas] = useState({});
  const recados = Object.fromEntries(Object.entries(fichas).map(([id, f]) => [id, f.recado]));
  const passeios = Object.fromEntries(Object.entries(fichas).map(([id, f]) => [id, f.passeios ?? 0]));`,
          ],
          [
            "setRecados((atual) => ({ ...atual, [id]: texto }))",
            "setFichas((a) => ({ ...a, [id]: { ...a[id], recado: texto } }))",
          ],
          [
            "setPasseios((atual) => ({ ...atual, [id]: (atual[id] ?? 0) + 1 }))",
            "setFichas((a) => ({ ...a, [id]: { ...a[id], passeios: (a[id]?.passeios ?? 0) + 1 } }))",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "altera a conta no lugar, e o React não vê mudança",
        swap: [
          [
            "setPasseios((atual) => ({ ...atual, [id]: (atual[id] ?? 0) + 1 }))",
            "{ passeios[id] = (passeios[id] ?? 0) + 1; setPasseios(passeios); }",
          ],
        ],
      },
      {
        why: "altera os recados no lugar",
        swap: [
          [
            "setRecados((atual) => ({ ...atual, [id]: texto }))",
            "{ recados[id] = texto; setRecados(recados); }",
          ],
        ],
      },
      {
        why: "altera a lista de cães no lugar",
        swap: [["setCaes([novoCao(), ...caes])", "{ caes.unshift(novoCao()); setCaes(caes); }"]],
      },
      {
        why: "guarda os recados fora do componente, sem estado",
        swap: [
          ["function Patio() {", "const anotados = {};\nfunction Patio() {"],
          ["const [recados, setRecados] = useState({});", "const recados = anotados;"],
          ["setRecados((atual) => ({ ...atual, [id]: texto }))", "{ anotados[id] = texto; }"],
        ],
      },
      { why: "a busca diferencia maiúsculas", swap: [["cao.nome.toLowerCase()", "cao.nome"]] },
      { why: "a busca não esconde ninguém", swap: [[".includes(termo)", '.includes("")']] },
      {
        why: "a lista perde a ordem",
        swap: [
          [
            "includes(termo));",
            "includes(termo)).toSorted((a, b) => a.nome.localeCompare(b.nome));",
          ],
        ],
      },
      {
        why: "o recado é guardado pela posição",
        swap: [
          ["visiveis.map((cao) =>", "visiveis.map((cao, i) =>"],
          ["recados[cao.id]", "recados[i]"],
          ["anotar(cao.id", "anotar(i"],
        ],
      },
      {
        why: "a conta é guardada pelo nome",
        swap: [
          ["passeios[cao.id]", "passeios[cao.nome]"],
          ["passear(cao.id)", "passear(cao.nome)"],
        ],
      },
      {
        why: "anotar um apaga os outros",
        swap: [["{ ...atual, [id]: texto }", "{ [id]: texto }"]],
      },
      {
        why: "passear com um zera os outros",
        swap: [["{ ...atual, [id]: (atual[id]", "{ [id]: (atual[id]"]],
      },
      {
        why: "o passeio duplo soma um",
        swap: [
          [
            "setPasseios((atual) => ({ ...atual, [id]: (atual[id] ?? 0) + 1 }))",
            "setPasseios({ ...passeios, [id]: (passeios[id] ?? 0) + 1 })",
          ],
        ],
      },
      {
        why: "todo passeio vai para a mesma linha",
        swap: [["passear(cao.id)", 'passear("p")']],
      },
      { why: "o cão novo entra no fim", swap: [["[novoCao(), ...caes]", "[...caes, novoCao()]"]] },
      { why: "lista vazia sem frase", swap: [['"Nenhum cão com esse nome."', '""']] },
      {
        why: "o zero aparece solto na lista vazia",
        swap: [
          ["visiveis.length > 0\n      ?", "visiveis.length &&"],
          [
            '      : h("p", { id: "ninguem" }, "Nenhum cão com esse nome."),',
            '      , visiveis.length === 0 && h("p", { id: "ninguem" }, "Nenhum cão com esse nome."),',
          ],
        ],
      },
      { why: "o total mostra um zero solto", swap: [["total > 0 &&", "total &&"]] },
      { why: "o total existe com zero", swap: [["total > 0 &&", "total >= 0 &&"]] },
      {
        why: "o total só conta quem está na tela",
        swap: [
          [
            "Object.values(passeios).reduce((soma, n) => soma + n, 0)",
            "visiveis.reduce((soma, c) => soma + (passeios[c.id] ?? 0), 0)",
          ],
        ],
      },
    ],
  },
};
