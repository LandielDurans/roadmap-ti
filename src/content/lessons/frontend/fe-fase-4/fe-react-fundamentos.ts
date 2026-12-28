import type { Lesson } from "@/domain/lesson";

const CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #14281d;
  background: #dcefe0;
}
main {
  max-width: 34rem;
  margin-inline: auto;
}
h1 {
  margin: 0 0 1rem;
  line-height: 1.1;
}
ul {
  display: grid;
  gap: 0.5rem;
  margin: 1rem 0;
  padding: 0;
  list-style: none;
}
li,
form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border-radius: 0.75rem;
  background: #fff;
}
li b {
  flex: 1 1 5rem;
}
label {
  font-weight: 700;
}
input {
  flex: 1 1 8rem;
  min-width: 0;
  max-width: 100%;
  min-height: 44px;
  padding: 0 0.75rem;
  border: 2px solid #3f6b4f;
  border-radius: 0.5rem;
  font: inherit;
}
button {
  min-height: 44px;
  margin: 0 0.25rem 0.25rem 0;
  padding: 0 0.9rem;
  border: 0;
  border-radius: 0.5rem;
  font: inherit;
  font-weight: 700;
  color: #fff;
  background: #1f5136;
}
:focus-visible {
  outline: 3px solid #b3261e;
  outline-offset: 2px;
}
`;

/** Só o que a aula usa: elementos, `useState`, `key` e a troca do que mudou. */
const MINI = `<script>
  // React em miniatura, feito para esta aula. O de verdade faz isto e muito mais.
  const { h, useState, mostrar } = (() => {
    const h = (tipo, props, ...filhos) => ({ tipo, props: props ?? {}, filhos, key: props?.key });
    let peca, gancho, marcado = false, redesenhar = () => {};

    function useState(inicial) {
      const vaga = (peca.estado[gancho++] ??= { novo: typeof inicial === "function" ? inicial() : inicial });
      return [vaga.novo, (p) => {
        const antes = vaga.novo;
        vaga.novo = typeof p === "function" ? p(antes) : p;
        // O mesmo objeto de antes: para o React, nada mudou.
        if (!Object.is(antes, vaga.novo)) agendar();
      }];
    }
    // Vários pedidos no mesmo clique viram um desenho só.
    let seguidas = 0;
    function agendar() {
      if (marcado) return;
      if (++seguidas === 1) setTimeout(() => { seguidas = 0; });
      if (seguidas > 50) throw new Error("Renderizações demais: algo muda o estado toda vez que a tela é desenhada.");
      marcado = true;
      queueMicrotask(() => { marcado = false; redesenhar(); });
    }
    // Mesmo tipo e mesmo lugar: é a mesma peça, com o estado que já tinha.
    function comparar(velha, novo, lugar) {
      if (typeof novo !== "object") novo = { tipo: "#texto", props: {}, filhos: [], texto: String(novo) };
      const peca = velha?.tipo === novo.tipo ? velha : criar(novo.tipo);
      peca.lugar = lugar;
      if (novo.tipo === "#texto") {
        if (peca.no.data !== novo.texto) peca.no.data = novo.texto;
      } else if (typeof novo.tipo === "function") {
        peca.pecas = filhas(peca.pecas, [chamar(peca, novo)]);
      } else {
        atributos(peca, novo.props);
        peca.pecas = filhas(peca.pecas, novo.filhos);
        encaixar(peca.no, peca.pecas.flatMap(nos));
      }
      return peca;
    }
    function criar(tipo) {
      const no = tipo === "#texto" ? document.createTextNode("")
        : typeof tipo === "string" ? document.createElement(tipo) : null;
      return { tipo, no, estado: [], pecas: [], props: {} };
    }
    function chamar(p, novo) {
      const antes = [peca, gancho];
      [peca, gancho] = [p, 0];
      const saida = novo.tipo({ ...novo.props, children: novo.filhos });
      [peca, gancho] = antes;
      return saida;
    }
    // O lugar de um item de lista é a \`key\` dele. Sem ela, é a posição.
    function filhas(velhas, novos) {
      const lista = novos.flatMap((novo, i) => Array.isArray(novo)
        ? novo.map((item, j) => {
            if (item?.tipo && item.key === undefined) console.warn("Cada item da lista precisa de uma key própria.");
            return [item, i + ":" + (item?.key ?? j)];
          })
        : [[novo, novo?.key === undefined ? String(i) : "k" + novo.key]]);
      const usadas = new Set();
      return lista.filter(([novo]) => novo != null && typeof novo !== "boolean").map(([novo, lugar]) => {
        const velha = velhas.find((v) => v.lugar === lugar && !usadas.has(v));
        usadas.add(velha);
        return comparar(velha, novo, lugar);
      });
    }
    const nos = (p) => (p.no ? [p.no] : p.pecas.flatMap(nos));
    function encaixar(pai, quero) {
      for (const no of [...pai.childNodes]) if (!quero.includes(no)) no.remove();
      quero.forEach((no, i) => { if (pai.childNodes[i] !== no) pai.insertBefore(no, pai.childNodes[i] ?? null); });
    }
    function atributos(p, props) {
      const { no } = p;
      for (const nome of new Set([...Object.keys(p.props), ...Object.keys(props)])) {
        const valor = props[nome];
        if (nome === "key" || nome === "children") continue;
        if (nome === "onChange") no.oninput = valor ? (e) => { valor(e); queueMicrotask(() => { if ("value" in p.props && no.value !== String(p.props.value ?? "")) no.value = p.props.value ?? ""; }); } : null;
        else if (nome.startsWith("on")) no[nome.toLowerCase()] = valor ?? null;
        else if (nome === "value") { if (no.value !== String(valor ?? "")) no.value = valor ?? ""; }
        else if (nome === "defaultValue") { if (!("defaultValue" in p.props)) no.value = valor; }
        else if (nome === "className") no.className = valor ?? "";
        else if (nome.startsWith("aria-") && typeof valor === "boolean") no.setAttribute(nome, valor);
        else if (valor == null || valor === false) no.removeAttribute(nome);
        else no.setAttribute(nome === "htmlFor" ? "for" : nome, valor === true ? "" : valor);
      }
      p.props = props;
    }
    function mostrar(elemento, caixa) {
      let pecas = [];
      redesenhar = () => { pecas = filhas(pecas, [elemento]); encaixar(caixa, pecas.flatMap(nos)); };
      redesenhar();
    }
    return { h, useState, mostrar };
  })();
</script>
`;

const RECADO_HTML = `<main>
  <h1>Pátio</h1>
  <div id="tela"></div>
</main>

${MINI}
<script>
  // As duas peças já estão prontas. Cada uma guarda sozinha o que a pessoa digita.
  function Linha({ cao }) {
    return h("li", null,
      h("b", null, cao.nome),
      h("input", { "aria-label": "Recado sobre " + cao.nome, placeholder: "recado" }));
  }
  function Ficha({ cao }) {
    const [remedio, setRemedio] = useState("");
    return h("form", { id: "ficha", onSubmit: (e) => e.preventDefault() },
      h("label", { htmlFor: "remedio" }, "Remédio de " + cao.nome),
      h("input", { id: "remedio", value: remedio, onChange: (e) => setRemedio(e.target.value) }));
  }
  // Cada chegada tem id próprio, mesmo quando o nome se repete.
  let chegadas = 0;
  const novoCao = () => ({ id: "n" + ++chegadas, nome: "Bento" });
</script>
`;

const RECADO_JS = `function Patio() {
  const [caes, setCaes] = useState([
    { id: "p", nome: "Pipoca" },
    { id: "t", nome: "Tobias" },
  ]);
  const [escolhidoId, setEscolhidoId] = useState("p");
  const escolhido = caes.find((cao) => cao.id === escolhidoId);

  return h("section", null,
    h("button", { id: "chegou", onClick: () => setCaes([novoCao(), ...caes]) }, "Chegou um cão"),
    h("button", { id: "inverter", onClick: () => setCaes(caes.toReversed()) }, "Inverter"),
    h("ul", null,
      caes.map((cao, i) => h(Linha, { key: i, cao })),
    ),
    caes.map((cao) =>
      h("button", { key: cao.id, "data-ver": cao.id, onClick: () => setEscolhidoId(cao.id) },
        "Ficha de " + cao.nome),
    ),
    h(Ficha, { cao: escolhido }),
  );
}

mostrar(h(Patio), document.querySelector("#tela"));
`;

const PATIO_HTML = `<main>
  <h1>Casa do Rabo</h1>
  <div id="tela"></div>
</main>

${MINI}
<script>
  const CAES = [
    { id: "p", nome: "Pipoca" },
    { id: "t", nome: "Tobias" },
    { id: "m", nome: "Mel" },
  ];
  let chegadas = 0;
  const novoCao = () => ({ id: "n" + ++chegadas, nome: "Pitoco" });

  // Pronta. Não guarda nada: mostra o que recebe e avisa o que aconteceu.
  function Linha({ cao, recado, passeios, aoAnotar, aoPassear }) {
    return h("li", null,
      h("b", null, cao.nome),
      h("input", {
        "aria-label": "Recado sobre " + cao.nome,
        value: recado,
        onChange: (e) => aoAnotar(e.target.value),
      }),
      h("span", { className: "conta" }, passeios),
      h("button", { className: "um", onClick: () => aoPassear() }, "Passeio"),
      h("button", { className: "dois", onClick: () => { aoPassear(); aoPassear(); } }, "Passeio duplo"));
  }
</script>
`;

const PATIO_JS = `function Patio() {
  const [caes, setCaes] = useState(CAES);
  const [busca, setBusca] = useState("");
  const [recados, setRecados] = useState({});
  const [passeios, setPasseios] = useState({});

  const termo = busca.trim().toLowerCase();
  const visiveis = caes.filter((cao) => cao.nome.toLowerCase().includes(termo));
  const total = Object.values(passeios).reduce((soma, n) => soma + n, 0);

  const anotar = (id, texto) => setRecados((atual) => ({ ...atual, [id]: texto }));
  const passear = (id) => setPasseios((atual) => ({ ...atual, [id]: (atual[id] ?? 0) + 1 }));

  return h("section", null,
    h("label", { htmlFor: "busca" }, "Procurar pelo nome"),
    h("input", { id: "busca", value: busca, onChange: (e) => setBusca(e.target.value) }),
    h("button", { id: "chegou", onClick: () => setCaes([novoCao(), ...caes]) }, "Chegou um cão"),
    visiveis.length > 0
      ? h("ul", null, visiveis.map((cao) =>
          h(Linha, {
            key: cao.id,
            cao,
            recado: recados[cao.id] ?? "",
            passeios: passeios[cao.id] ?? 0,
            aoAnotar: (texto) => anotar(cao.id, texto),
            aoPassear: () => passear(cao.id),
          })))
      : h("p", { id: "ninguem" }, "Nenhum cão com esse nome."),
    total > 0 && h("p", { id: "total" }, "Passeios hoje: ", total),
  );
}

mostrar(h(Patio), document.querySelector("#tela"));
`;

export const lesson: Lesson = {
  topicId: "fe-react-fundamentos",
  opening:
    "Na Casa do Rabo, um hotel de cachorros, a Tereza escreve `manca da pata` na linha da Pipoca. Chega o Bento, que entra no alto da lista, e o recado aparece na linha dele. Quem ganha repouso é o cão errado. No mesmo dia, o botão que marca dois passeios soma um, e a lista vazia mostra um `0` solto. O console está limpo, e o código parece igual ao dos exemplos. Que ideia sobre o React explica os três?",
  goal: "No fim você prevê o que um componente mostra e quantas vezes ele é chamado, acha a linha que o torna impuro, dá a cada item uma `key` que o acompanha, soma certo no mesmo clique e escreve uma tela em que cada informação tem um dono só.",
  chapters: [
    {
      id: "uma-funcao-que-descreve-a-tela",
      title: "Uma função que descreve a tela",
      covers: ["fe-react-fundamentos--componente-puro", "fe-react-fundamentos--jsx-sem-surpresa"],
      blocks: [
        {
          k: "texto",
          text: "No DOM você dizia os passos: ache a lista, crie o item, ponha o texto. No React você escreve uma função que recebe dados e devolve como a tela deve estar. Essa função é o componente. Os dados que vêm de quem o usa são as props, e o que ele guarda entre uma chamada e outra é o estado.",
        },
        {
          k: "texto",
          text: "O React decide quando chamar a função, quantas vezes e se aproveita o resultado. Isso só funciona se ela for pura: mesmas props e mesmo estado, mesma tela, sem mexer em nada que já existia antes da chamada. Criar uma lista nova ali dentro pode. Alterar uma variável de fora, ou ordenar no lugar a lista que chegou por prop, não.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "O número sai de uma variável de fora",
          code: `let posicao = 0;

function Item({ nome }: { nome: string }) {
  posicao++;
  return <li>{posicao}. {nome}</li>;
}

// <StrictMode><Item nome="Pipoca" /><Item nome="Tobias" /></StrictMode>`,
          notes: [
            {
              from: 4,
              text: "Cada chamada muda a próxima. Sem o `StrictMode`, sairia `1. Pipoca` e `2. Tobias`, e ninguém perceberia até a segunda renderização.",
            },
          ],
          output: "2. Pipoca\n4. Tobias",
        },
        {
          k: "texto",
          text: "`StrictMode` é um componente que você põe em volta da aplicação. Durante o desenvolvimento, ele chama cada componente duas vezes, de propósito. Função pura não sente. A impura mostra números estranhos na sua máquina, em vez de na da Tereza. Em produção a chamada extra não acontece.",
        },
        {
          k: "texto",
          text: "O que parece HTML ali dentro é JSX, uma forma curta de escrever chamadas de função. O navegador não o conhece, e uma ferramenta traduz antes. `React.createElement` recebe o tipo, as props e os filhos, e devolve um objeto que descreve o elemento. Nada foi para a tela ainda.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "O que sobra de uma linha de JSX (tradução clássica do `tsc`)",
          code: `// antes: <li key={cao.id} className="cao">{cao.nome}</li>
React.createElement("li", { key: cao.id, className: "cao" }, cao.nome);`,
          notes: [
            {
              from: 2,
              text: "`class` vira `className`, porque `class` é palavra do JavaScript. Os projetos atuais usam outra função com o mesmo papel, importada sozinha.",
            },
          ],
        },
        {
          k: "texto",
          text: "Entre chaves cabe qualquer expressão: uma conta, um `map`, uma escolha com `? :`. Não cabe `if` nem `for`, que são comandos. `null`, `undefined`, `true` e `false` não desenham nada, e é por isso que `aberto && <Menu />` funciona. O número zero desenha. E `&&` devolve o valor da esquerda quando ele é falso, seja `false` ou `0`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-lista-vazia-fala",
            kind: "prever",
            level: "aquecimento",
            title: "A lista vazia fala",
            prompt:
              "`renderToStaticMarkup` transforma o elemento em HTML. Escreva as duas linhas que o console mostra, com as etiquetas `<p>`.",
            lang: "ts",
            code: `import { renderToStaticMarkup } from "react-dom/server";

function Aviso({ caes }: { caes: string[] }) {
  return (
    <p>
      {caes.length && "No pátio: "}
      {caes.length === 1 ? caes[0] : null}
      {caes.length > 1 && "vários"}
    </p>
  );
}

console.log(renderToStaticMarkup(<Aviso caes={[]} />));
console.log(renderToStaticMarkup(<Aviso caes={["Pipoca"]} />));`,
            accept: ["<p>0</p>\n<p>No pátio: Pipoca</p>", "<p>0</p>\n<p>No patio: Pipoca</p>"],
            hints: [
              "Troque `caes.length` por 0 em cada par de chaves e veja o que sobra de cada expressão.",
              "`0 && qualquer coisa` dá `0`. Já `0 > 1` dá `false`, e `false` não desenha.",
            ],
            explain:
              "A primeira chave devolveu o próprio zero. Escreva a pergunta inteira, `caes.length > 0 &&`, e o lado esquerdo passa a ser sempre verdadeiro ou falso. O mesmo vale para contas que podem dar `NaN`, que também aparece na tela.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-suja-a-renderizacao",
            kind: "achar-linha",
            level: "pratica",
            title: "O que suja a renderização",
            prompt:
              "Este componente mostra os cães por idade. Marque as duas linhas que mexem, durante a renderização, em algo que já existia antes da chamada.",
            lang: "ts",
            code: `let vistos = 0;

function Patio({ caes }: { caes: Cao[] }) {
  const porIdade = caes.sort((a, b) => a.idade - b.idade);
  const nomes: string[] = [];
  for (const cao of porIdade) nomes.push(cao.nome);
  vistos = vistos + caes.length;

  return (
    <section>
      <h2>{nomes.join(", ")}</h2>
      <button onClick={() => { vistos = 0; }}>Zerar</button>
    </section>
  );
}`,
            lines: [4, 7],
            hints: [
              "Alterar é permitido quando a coisa nasceu dentro desta chamada. O que nasceu fora?",
              "Uma das linhas usa um verbo de lista que muda a original. A outra soma numa variável do arquivo.",
            ],
            explain:
              "`sort` reordena a lista de quem passou a prop, e outra tela que a use muda junto: `toSorted` devolve uma cópia. `vistos` cresce a cada chamada, inclusive nas que o React descarta. O `push` da linha 6 mexe numa lista criada ali mesmo, e o clique da linha 12 roda depois, fora da renderização. Ele não quebra a pureza, mas também não atualiza a tela: `vistos` não é estado.",
          },
        },
      ],
    },
    {
      id: "pecas-que-se-encaixam",
      title: "Peças que se encaixam",
      covers: ["fe-react-fundamentos--composicao-antes-de-opcao"],
      blocks: [
        {
          k: "texto",
          text: "O cartão do cão começou simples. Uma tela pediu um botão, e nasceu `mostrarBotao`. Outra quis o texto diferente, e veio `textoDoBotao`. Em seis meses são vinte props, metade só faz sentido junto com outra, e ninguém sabe que combinações funcionam.",
        },
        {
          k: "texto",
          text: "A saída é deixar um espaço em vez de uma opção. O que você escreve entre a abertura e o fechamento de um componente chega a ele na prop `children`. Se há dois lugares para encaixar coisas, dê nome a cada um: um elemento é um valor como outro qualquer e pode ir em qualquer prop.",
        },
        {
          k: "comparacao",
          left: {
            title: "Uma opção para cada tela",
            verdict: "evite",
            text: "O cartão precisa conhecer todas as telas que o usam.",
            code: {
              lang: "ts",
              code: `<Cartao
  cao={pipoca}
  mostrarBotaoNoRodape
  textoDoBotao="Dar alta"
  aoClicarNoBotao={darAlta}
/>`,
            },
          },
          right: {
            title: "Um espaço para quem usa",
            verdict: "prefira",
            text: "O cartão cuida da moldura. A tela decide o que entra.",
            code: {
              lang: "ts",
              code: `<Cartao
  titulo={pipoca.nome}
  rodape={
    <button onClick={darAlta}>Dar alta</button>
  }
>
  <Vacinas cao={pipoca} />
</Cartao>`,
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-selo-do-veterinario",
            kind: "quiz",
            level: "aquecimento",
            title: "O selo do veterinário",
            prompt:
              "Só na tela do veterinário, o cartão do cão precisa de um selo ao lado do nome. Cinco outras telas usam o mesmo `Cartao`. Que mudança dá menos trabalho quando a sexta tela pedir outra coisa no mesmo lugar?",
            options: [
              {
                text: "Criar a prop `mostrarSeloDoVeterinario`, desligada por padrão",
                correct: false,
                feedback:
                  "Resolve hoje. A sexta tela vai pedir a prop dela, e o cartão acumula opções que só uma tela usa.",
              },
              {
                text: "Dar ao `Cartao` um espaço `aoLadoDoNome` e passar o selo por ele",
                correct: true,
                feedback:
                  "O cartão ganha um lugar, e cada tela põe ali o que quiser, sem mexer nele de novo.",
              },
              {
                text: "Copiar o arquivo para `CartaoDoVeterinario` e acrescentar o selo",
                correct: false,
                feedback:
                  "A partir de agora, todo conserto no cartão precisa ser feito duas vezes, e alguém vai esquecer de um.",
              },
              {
                text: "Fazer o `Cartao` descobrir em que tela está pelo endereço da página",
                correct: false,
                feedback:
                  "A dependência ficou escondida. Quem lê a tela não vê de onde vem o selo, e o cartão não pode mais ser usado fora daquele endereço.",
              },
            ],
            hints: [
              "Imagine o pedido da sexta tela: um relógio no mesmo lugar. Em qual das quatro o arquivo do `Cartao` não muda?",
            ],
            explain:
              "Opção continua servindo para o que é do próprio componente, como `ocupado` num botão. Desconfie quando o nome da prop fala de uma tela, de um lugar ou de um conteúdo: `mostrarX`, `textoDoY`, `iconeDaEsquerda`. Isso costuma ser conteúdo, e conteúdo quem passa é quem usa.",
          },
        },
      ],
    },
    {
      id: "o-estado-e-uma-fotografia",
      title: "O estado é uma fotografia",
      covers: ["fe-react-fundamentos--estado-e-fotografia"],
      blocks: [
        {
          k: "texto",
          text: "`useState(0)` devolve um par: o valor de agora e uma função para pedir outro. O valor é uma `const` da chamada em curso, uma fotografia. Pedir outro não altera a fotografia, só marca uma nova chamada do componente, e é ela que traz o número novo.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Um clique, dois passeios, e o contador soma um",
          code: `const [passeios, setPasseios] = useState(0);

function passeioDuplo() {
  setPasseios(passeios + 1);
  setPasseios(passeios + 1);
  console.log("no clique:", passeios);
}

console.log("na tela:", passeios);`,
          notes: [
            {
              from: 4,
              to: 5,
              text: "`passeios` vale 0 nesta fotografia. As duas linhas pedem a mesma coisa: ponha 1.",
            },
            {
              from: 6,
              text: "Continua 0. Quem quer o número novo aqui guarda a conta numa variável antes de pedir.",
            },
          ],
          output: "na tela: 0\nno clique: 0\nna tela: 1",
        },
        {
          k: "texto",
          text: "Repare que `na tela` apareceu uma vez só depois do clique. O React espera o seu código terminar, junta os pedidos do mesmo evento e chama o componente uma vez. Os pedidos ficam numa fila, na ordem em que foram feitos.",
        },
        {
          k: "texto",
          text: "Para somar em cima do pedido anterior, mande uma receita em vez de um resultado: `setPasseios((atual) => atual + 1)`. Ao percorrer a fila, o React entrega a cada função o valor que saiu da anterior. A função precisa ser pura também, porque o `StrictMode` a chama duas vezes. Se o estado é uma lista ou um objeto, entregue sempre um novo, como `[...atual, item]`: quando volta o mesmo, alterado por dentro, o React entende que nada mudou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-fila-do-clique",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "A fila do clique",
            prompt:
              "Escreva a conta que o React faz antes de chamar o componente de novo. `proximaFoto(atual, pedidos)` recebe o valor da fotografia e a lista do que foi passado a `setPasseios` durante o clique, na ordem. Ela devolve o valor da próxima fotografia:\n- um pedido que é função recebe o valor acumulado até ali e devolve o novo\n- qualquer outro pedido substitui o acumulado, até zero, `null` e texto vazio\n- sem pedidos, o valor não muda\n- a lista `pedidos` fica como chegou",
            starter: `function proximaFoto(atual, pedidos) {
  return pedidos[0];
}

const maisUm = (n) => n + 1;
console.log(proximaFoto(0, [1, 1]));
console.log(proximaFoto(0, [maisUm, maisUm]));
`,
            solution: `function proximaFoto(atual, pedidos) {
  let valor = atual;
  for (const pedido of pedidos) {
    valor = typeof pedido === "function" ? pedido(valor) : pedido;
  }
  return valor;
}

const maisUm = (n) => n + 1;
console.log(proximaFoto(0, [1, 1]));
console.log(proximaFoto(0, [maisUm, maisUm]));
`,
            tests: [
              {
                name: "três vezes o mesmo valor dá esse valor",
                expr: "proximaFoto(0, [1, 1, 1])",
                expect: "1",
              },
              {
                name: "três funções somam três",
                hint: "Cada função recebe o que a anterior devolveu, e não o `atual`.",
                expr: "proximaFoto(0, [(n) => n + 1, (n) => n + 1, (n) => n + 1])",
                expect: "3",
              },
              {
                name: "a ordem dos pedidos conta",
                hint: "Percorra do primeiro ao último: dobrar e somar 1 não é somar 1 e dobrar.",
                expr: "[proximaFoto(5, [(n) => n * 2, (n) => n + 1]), proximaFoto(5, [(n) => n + 1, (n) => n * 2])]",
                expect: "[11, 12]",
              },
              {
                name: "valor e função se misturam na mesma fila",
                hint: "Um valor apaga o que veio antes dele e vale para o que vem depois.",
                expr: "[proximaFoto(0, [10, (n) => n + 1]), proximaFoto(0, [(n) => n + 1, 10])]",
                expect: "[11, 10]",
              },
              {
                name: "zero, `null` e texto vazio também substituem",
                hint: "Pergunte se o pedido é função, e não se ele é verdadeiro.",
                expr: '[proximaFoto(7, [0]), proximaFoto(7, [null]), proximaFoto("oi", [""])]',
                expect: '[0, null, ""]',
              },
              {
                name: "sem pedidos, o valor não muda",
                expr: "proximaFoto(7, [])",
                expect: "7",
              },
              {
                name: "a lista de pedidos fica como chegou",
                hint: "`shift` e `splice` tiram itens da lista de quem chamou.",
                expr: "(() => { const p = [1, (n) => n + 1]; const a = proximaFoto(0, p); return [a, proximaFoto(0, p), p.length]; })()",
                expect: "[2, 2, 2]",
              },
            ],
            hints: [
              "Guarde o valor acumulado numa variável que começa em `atual` e percorra a fila.",
              '`typeof pedido === "function"` separa os dois casos.',
              'Dentro do laço: `valor = typeof pedido === "function" ? pedido(valor) : pedido`.',
            ],
            explain:
              "Agora os dois cliques da Tereza têm explicação: `[1, 1]` termina em 1, e `[maisUm, maisUm]` termina em 2. A regra prática: se o novo valor depende do anterior, mande a função. Se não depende, como o texto de um campo, mande o valor.",
          },
        },
      ],
    },
    {
      id: "chamar-nao-e-pintar",
      title: "Chamar não é pintar",
      covers: ["fe-react-fundamentos--renderizar-nao-e-pintar"],
      blocks: [
        {
          k: "texto",
          text: "Renderizar, no React, quer dizer chamar o componente para saber como a tela deveria estar. O que vai para o DOM é outra etapa, e pode ser nada.",
        },
        {
          k: "diagrama",
          caption: "Do clique ao pixel. Só a terceira etapa toca no DOM.",
          diagram: {
            type: "fluxo",
            direction: "vertical",
            nodes: [
              { id: "a", label: "Disparo", hint: "primeira tela ou mudança de estado" },
              { id: "b", label: "Renderizar", hint: "chamar os componentes e comparar" },
              { id: "c", label: "Aplicar", hint: "mudar no DOM só a diferença", accent: true },
              { id: "d", label: "Pintar", hint: "trabalho do navegador" },
            ],
            edges: [
              { from: "a", to: "b" },
              { from: "b", to: "c" },
              { from: "c", to: "d" },
            ],
          },
        },
        {
          k: "texto",
          text: "Quando um componente muda de estado, o React chama esse componente e os que ele cria, e assim por diante até as folhas, mesmo que as props não tenham mudado. Quem está acima ou ao lado não é chamado. Se a comparação não acha diferença, o DOM fica quieto: cem funções rápidas a mais costumam passar sem ninguém notar.",
        },
        {
          k: "texto",
          text: "Há uma exceção útil. O que chega por `children` foi criado por quem está acima. Como quem está acima não foi chamado, o elemento é o mesmo objeto de antes, e o React pula. Passar a parte pesada por `children` é um jeito de tirá-la do caminho sem nenhuma ferramenta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantas-chamadas",
            kind: "numero",
            level: "pratica",
            title: "Quantas chamadas?",
            prompt:
              "A tela já está aberta. `App` devolve `<><Topo /><Patio><Mapa /></Patio></>`, e só `Patio` guarda estado. `Patio` devolve um botão, três `<Linha />` e, no fim, `{children}`. O clique no botão chama `setN` duas vezes. Sem `StrictMode` e sem o compilador do React, quantas chamadas de componente esse clique provoca, somando todos?",
            answer: 4,
            tolerance: 0,
            unit: "chamadas",
            hints: [
              "Dois pedidos no mesmo clique valem uma renderização. Comece em `Patio` e desça.",
              "`Mapa` aparece dentro de `Patio`, mas quem o criou foi `App`, e `App` não foi chamado.",
            ],
            explain:
              "`Patio` uma vez e `Linha` três. `App`, `Topo` e `Mapa` ficam de fora. Rodei esta árvore no React 19.3 com um contador em cada função, e deu isso. Para conferir na sua tela, abra o Profiler do React DevTools, grave, clique e pare. Só procure economia se ele mostrar uma renderização lenta. Aí tente, nesta ordem: levar o estado para mais perto de quem usa, passar a parte pesada por `children` e só depois memorizar.",
          },
        },
      ],
    },
    {
      id: "quem-e-quem-na-lista",
      title: "Quem é quem na lista",
      covers: ["fe-react-fundamentos--listas-e-key"],
      blocks: [
        {
          k: "texto",
          text: "Para aplicar só a diferença, o React precisa saber quem é quem entre uma tela e a próxima. Fora de listas, ele se guia pelo tipo e pelo lugar: o `<input>` que continua na mesma posição é o mesmo `<input>`, com o texto que a pessoa digitou. Numa lista os lugares mudam, e quem identifica cada item é a `key`.",
        },
        {
          k: "texto",
          text: "Com `key={i}`, a chave 0 quer dizer a primeira linha. O Bento entrou no alto e virou a chave 0. O React concluiu que a primeira linha continua ali e só mudou de nome: trocou `Pipoca` por `Bento` e manteve o campo, com o recado dentro. Sem `key`, ele usa a posição do mesmo jeito e avisa no console. Com o índice, você calou o aviso e ficou com o defeito.",
        },
        {
          k: "tabela",
          caption: "O que serve de `key`",
          head: ["Chave", "O que acontece"],
          rows: [
            ["O id que veio com o dado", "Acompanha o item em qualquer ordem"],
            [
              "O índice",
              "Só serve se a lista nunca muda de ordem, não perde nem ganha item no meio",
            ],
            ["O nome", "Funciona até chegar o segundo Bento"],
            [
              "`Math.random()`",
              "Muda a cada renderização: tudo é destruído e refeito, e o texto digitado some",
            ],
          ],
        },
        {
          k: "texto",
          text: "O contrário também é útil. Se mudar a `key` faz o React tratar a peça como outra, você pode mudá-la de propósito para começar do zero. `<Ficha key={cao.id} cao={cao} />` descarta tudo o que estava na ficha anterior, até o campo que alguém criar no mês que vem.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O React desta aula é uma miniatura",
          text: "O React de verdade não roda aqui. Nos exercícios com tela, umas cem linhas de JavaScript fazem o papel dele: `useState`, `key` e a troca do que mudou. Elas estão no fim do HTML. No lugar do JSX, você escreve `h(tipo, props, ...filhos)`, com os mesmos argumentos de `React.createElement`. Na sua máquina, o mesmo componente vai em JSX.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-recado-no-cao-errado",
            kind: "web",
            level: "pratica",
            title: "O recado no cão errado",
            prompt:
              "Na prévia, escreva um recado para a Pipoca e toque em `Chegou um cão`. Depois escreva um remédio e abra a ficha do Tobias. Conserte `Patio`:\n- o recado acompanha o cão quando chega outro, quando a ordem se inverte e quando há dois com o mesmo nome\n- ao trocar de cão, a ficha começa em branco\n- a chegada de um cão não apaga o que está sendo escrito na ficha\n\nBastam as `key`. `Linha` e `Ficha` continuam como estão.",
            editable: ["js"],
            starter: { html: RECADO_HTML, css: CSS, js: RECADO_JS },
            solution: {
              html: RECADO_HTML,
              css: CSS,
              js: RECADO_JS.replace(
                "caes.map((cao, i) => h(Linha, { key: i, cao }))",
                "caes.map((cao) => h(Linha, { key: cao.id, cao }))",
              ).replace(
                "h(Ficha, { cao: escolhido })",
                "h(Ficha, { key: escolhido.id, cao: escolhido })",
              ),
            },
            tests: [
              {
                name: "o recado fica com a Pipoca quando chega outro cão",
                hint: "A `key` da linha precisa dizer quem é o cão, e não em que posição ele está.",
                check:
                  "await type($$('li input')[0], 'manca da pata'); await click('#chegou'); await wait(20); const l = $$('li'); return l.length === 3 && l.map((x) => textOf(x.querySelector('b')) + ':' + x.querySelector('input').value).join('|') === 'Bento:|Pipoca:manca da pata|Tobias:'",
              },
              {
                name: "o recado acompanha o cão quando a ordem se inverte",
                check:
                  "await type($$('li input')[0], 'manca'); await click('#inverter'); await wait(20); return $$('li').map((x) => textOf(x.querySelector('b')) + ':' + x.querySelector('input').value).join('|') === 'Tobias:|Pipoca:manca'",
              },
              {
                name: "dois cães com o mesmo nome não trocam de recado",
                hint: "O segundo Bento tem outro id.",
                check:
                  "await click('#chegou'); await wait(20); await type($$('li input')[0], 'primeiro'); await click('#chegou'); await wait(20); await type($$('li input')[0], 'segundo'); await click('#inverter'); await wait(20); return $$('li').map((x) => x.querySelector('input').value).join('|') === '||primeiro|segundo'",
              },
              {
                name: "trocar de cão começa a ficha em branco, inclusive na volta",
                hint: "Mudar a `key` de uma peça faz o estado dela começar de novo.",
                check:
                  "await type('#remedio', 'colírio'); await click('[data-ver=t]'); await wait(20); const a = $('#remedio').value === '' && textOf('#ficha label').includes('Tobias'); await type('#remedio', 'vermífugo'); await click('[data-ver=p]'); await wait(20); const b = $('#remedio').value === '' && textOf('#ficha label').includes('Pipoca'); await click('#chegou'); await click('#chegou'); await wait(20); await click('[data-ver=n1]'); await wait(20); await type('#remedio', 'pomada'); await click('[data-ver=n2]'); await wait(20); return a && b && $('#remedio').value === '' && textOf('#ficha label').includes('Bento')",
              },
              {
                name: "a chegada de um cão não apaga a ficha aberta",
                hint: "A `key` da ficha muda só quando o cão escolhido muda.",
                check:
                  "await type('#remedio', 'colírio'); await click('#chegou'); await click('#inverter'); await wait(20); return $('#remedio').value === 'colírio' && $$('li').length === 3",
              },
            ],
            hints: [
              "São duas mudanças: a `key` que já existe na lista e uma que falta na ficha.",
              "O que cada cão tem de só seu, que não muda com a ordem nem com o nome?",
              "`h(Linha, { key: cao.id, cao })` na lista e `h(Ficha, { key: escolhido.id, cao: escolhido })` embaixo.",
            ],
            explain:
              "A `key` só é comparada entre irmãos, e por isso a ficha e a linha da Pipoca podem usar o mesmo id. Repeti este caso no React 19.3: com o índice, o recado foi para o Bento, e com o id ficou onde devia. Ao revisar código, procure `key={i}` e `key={index}` e pergunte se a lista pode mudar de ordem.",
          },
        },
      ],
    },
    {
      id: "o-dono-de-cada-informacao",
      title: "O dono de cada informação",
      covers: ["fe-react-fundamentos--onde-o-estado-mora"],
      blocks: [
        {
          k: "texto",
          text: "Props só descem. Se a busca e a lista precisam do mesmo texto, ele não pode morar dentro da busca, porque a lista não o alcança. Ele sobe para o pai mais próximo que cobre os dois e volta a descer como prop. Quem está embaixo não altera nada: recebe também uma função e avisa por ela o que aconteceu.",
        },
        {
          k: "texto",
          text: "Subir demais tem custo: um estado no topo da página chama a página inteira a cada letra. Procure o componente mais baixo que cobre todos os que leem ou alteram aquele dado. E lembre que o estado vive com a peça: quando ela sai da tela, o que ela guardava se perde.",
        },
        {
          k: "texto",
          text: "Para campos há duas escolhas. Com `value` e `onChange`, o campo é controlado: o estado manda no texto, e a tela pode reagir a cada letra. Com `defaultValue`, o próprio campo guarda o que foi digitado, e você lê tudo no envio. A partir do React 19, `<form action={funcao}>` chama a sua função com os dados do formulário e depois limpa os campos não controlados.",
        },
        {
          k: "pense",
          question:
            "Cada linha da lista guarda o próprio recado com `useState`. A Tereza escreve o da Pipoca, busca por `Tobias` e limpa a busca. O recado ainda está lá?",
          answer:
            "Não. A busca tirou a linha da Pipoca da tela, e o estado dela foi junto. Quando a linha volta, é uma peça nova, com o valor inicial. Se o recado precisa sobreviver ao filtro, o dono tem de ser alguém que não sai: o componente da lista inteira, com um recado por id.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "dois-campos-dois-donos",
            kind: "lacunas",
            level: "pratica",
            title: "Dois campos, dois donos",
            prompt:
              "Complete os dois componentes. O campo de busca é controlado: a lista reage a cada letra. O do cadastro não é: começa com `Sem nome`, a pessoa pode mudar, e o valor só interessa no envio. A lista filtrada não é um estado novo.",
            lang: "ts",
            template: `function Patio({ caes }: { caes: Cao[] }) {
  const [busca, setBusca] = useState("");
  const visiveis = caes.{{1}}((cao) => cao.nome.includes(busca));

  return (
    <>
      <input {{2}}={busca} onChange={(e) => {{3}}(e.target.value)} />
      <ul>
        {visiveis.map((cao) => (
          <li {{4}}={cao.id}>{cao.nome}</li>
        ))}
      </ul>
    </>
  );
}

function NovoCao({ aoCadastrar }: { aoCadastrar: (nome: string) => void }) {
  return (
    <form action={(dados: FormData) => aoCadastrar(String(dados.get("nome")))}>
      <input name="nome" {{5}}="Sem nome" />
      <button>Cadastrar</button>
    </form>
  );
}`,
            blanks: [
              { accept: ["filter"] },
              { accept: ["value"] },
              { accept: ["setBusca"] },
              { accept: ["key"] },
              { accept: ["defaultValue"] },
            ],
            hints: [
              "A primeira é um verbo de lista que devolve só os itens que passam numa pergunta.",
              "O campo controlado recebe o texto do estado. O outro só recebe um texto de partida.",
              "Se a última fosse `value`, ninguém conseguiria mudar o campo: não há estado para acompanhar a digitação.",
            ],
            explain:
              "`visiveis` sai de uma conta feita a cada renderização, e por isso nunca fica atrasada em relação à busca. Guardá-la em outro `useState` criaria duas versões da mesma verdade. A próxima aula parte daí.",
          },
        },
      ],
    },
    {
      id: "a-ordem-dos-hooks",
      title: "A ordem dos hooks, e o compilador",
      covers: ["fe-react-fundamentos--regras-dos-hooks", "fe-react-fundamentos--compilador"],
      blocks: [
        {
          k: "texto",
          text: "`useState` não recebe nome nenhum. Como o React sabe qual valor devolver? Pela ordem: a primeira chamada pega a primeira vaga, a segunda pega a segunda. É assim na miniatura, e procure lá o `gancho++`. Se um `if` pula uma chamada, todas as seguintes trocam de vaga.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O erro quando um `return` antecipado pula um hook",
          code: "Rendered fewer hooks than expected. This may be caused by an accidental early return statement.",
        },
        {
          k: "texto",
          text: "Daí a regra: hooks no topo do componente, ou de outro hook, antes de qualquer `return`. Nada de `if`, laço ou função interna. Precisa de um estado por item da lista? Faça do item um componente e ponha o hook nele. O `use`, que lê contexto ou promessa, é a exceção prevista na documentação: pode ficar dentro de um `if`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "hooks-fora-do-lugar",
            kind: "achar-linha",
            level: "pratica",
            title: "Hooks fora do lugar",
            prompt:
              "Um agente escreveu a ficha do cão. Marque as duas linhas em que um hook é chamado onde a ordem pode mudar.",
            lang: "ts",
            code: `export function Ficha({ cao, detalhada }: Props) {
  const [aberta, setAberta] = useState(false);
  if (!cao) return <p>Escolha um cão.</p>;

  const [nota, setNota] = useState("");
  const cor = detalhada ? use(Tema) : "cinza";

  const doses = cao.remedios.map((remedio) => {
    const [dada, setDada] = useState(false);
    return <Dose key={remedio} dada={dada} aoDar={() => setDada(true)} />;
  });

  return (
    <article className={cor}>
      <button onClick={() => setAberta(!aberta)}>{cao.nome}</button>
      {aberta && <input value={nota} onChange={(e) => setNota(e.target.value)} />}
      {doses}
    </article>
  );
}`,
            lines: [5, 9],
            hints: [
              "Primeiro ache o `return` que sai antes do fim. O que vem depois dele nem sempre é chamado.",
              "A outra está dentro de uma função que roda uma vez por remédio, e a lista de remédios muda.",
            ],
            explain:
              "O `useState` da nota sobe para cima do `if`, e o das doses vai para dentro de `Dose`. O `use(Tema)` condicional é permitido. A regra de lint do Biome para isso, `useHookAtTopLevel`, aponta exatamente estas duas linhas; no ESLint, quem cobra é o `eslint-plugin-react-hooks`.",
          },
        },
        {
          k: "texto",
          text: "Seguir as regras rende outra coisa. O React Compiler é uma ferramenta que entra no build e reescreve os componentes para guardar resultados entre renderizações. Assim, muito do que se fazia à mão com `useMemo`, `useCallback` e `memo` fica dispensável. Ele depende da pureza para saber o que pode guardar, e pula o componente em que percebe uma regra quebrada.",
        },
        {
          k: "texto",
          text: "É uma opção, e nem todo projeto liga. No Next.js, procure `reactCompiler` no `next.config`. Com o Vite, procure o preset do compilador no `vite.config`. No React DevTools, os componentes otimizados trazem o selo `Memo`. Com ele ligado, a documentação recomenda confiar nele no código novo e deixar `useMemo` para quando você precisa de controle fino, como um valor usado na dependência de um efeito. No código antigo, deixe o que existe, ou teste bem antes de tirar.",
        },
      ],
    },
  ],
  challenge: {
    id: "o-patio-inteiro",
    kind: "web",
    level: "desafio",
    title: "O pátio inteiro",
    prompt:
      'Escreva `Patio`. `Linha` está pronta no HTML: mostra o que recebe e avisa por `aoAnotar(texto)` e `aoPassear()`. Os cães de partida estão em `CAES`, e `novoCao()` devolve mais um.\n1. O campo `#busca` filtra pelo nome a cada letra, sem diferenciar maiúscula de minúscula. A lista mantém a ordem.\n2. Cada linha recebe `recado` em texto e `passeios` em número. Sem nada anotado, valem `""` e `0`.\n3. Recado e passeios continuam com o cão depois de filtrar, limpar a busca e chegar outro.\n4. O botão `Passeio duplo` chama `aoPassear` duas vezes no mesmo clique, e a conta sobe dois.\n5. O botão `#chegou` põe um cão novo no alto da lista.\n6. Sem ninguém para mostrar, a lista dá lugar ao parágrafo `#ninguem`, com uma frase.\n7. O parágrafo `#total` diz `Passeios hoje: ` e a soma de todos os cães, até dos que a busca escondeu. Enquanto a soma é zero, ele não existe, e nenhum `0` aparece no lugar.',
    editable: ["js"],
    starter: {
      html: PATIO_HTML,
      css: CSS,
      js: `function Patio() {
  return h("section", null,
    h("label", { htmlFor: "busca" }, "Procurar pelo nome"),
    h("input", { id: "busca" }),
    h("button", { id: "chegou" }, "Chegou um cão"),
    h("ul", null, CAES.map((cao, i) =>
      h(Linha, { key: i, cao, recado: "", passeios: 0, aoAnotar: () => {}, aoPassear: () => {} }))),
  );
}

mostrar(h(Patio), document.querySelector("#tela"));
`,
    },
    solution: { html: PATIO_HTML, css: CSS, js: PATIO_JS },
    tests: [
      {
        name: "a busca filtra a cada letra, sem olhar maiúsculas, e mantém a ordem",
        hint: "Compare os dois lados em minúsculas. O texto do campo é estado, e a lista visível é uma conta.",
        check:
          "const nomes = () => $$('li b').map(textOf).join(); const a = nomes(); await type('#busca', 'PI'); await wait(20); const b = nomes(); await type('#busca', 'E'); await wait(20); const c = nomes(); await type('#busca', ''); await wait(20); return a === 'Pipoca,Tobias,Mel' && b === 'Pipoca' && c === 'Mel' && nomes() === a && $('#busca').value === ''",
      },
      {
        name: "o recado e os passeios sobrevivem à busca",
        hint: "Quando a linha sai da tela, o estado dela se perde. Guarde os recados em `Patio`, um por id.",
        check:
          "await type($$('li input')[0], 'manca'); await click($$('li .um')[0]); await wait(20); await type('#busca', 'mel'); await wait(20); const so = $$('li').length === 1 && $('li input').value === '' && textOf('li .conta') === '0'; await type('#busca', ''); await wait(20); return so && $$('li input').map((i) => i.value).join('|') === 'manca||' && $$('li .conta').map(textOf).join() === '1,0,0'",
      },
      {
        name: "o recado e os passeios acompanham o cão quando chega outro",
        hint: "Guarde pelo id do cão, e não pela posição.",
        check:
          "await type($$('li input')[0], 'manca'); await click($$('li .um')[1]); await wait(20); await click('#chegou'); await wait(20); return $$('li').map((l) => [textOf(l.querySelector('b')), l.querySelector('input').value, textOf(l.querySelector('.conta'))].join(':')).join('|') === 'Pitoco::0|Pipoca:manca:0|Tobias::1|Mel::0'",
      },
      {
        name: "dois cães com o mesmo nome têm contas separadas",
        hint: "`novoCao()` repete o nome, e cada um vem com o seu id.",
        check:
          "await click('#chegou'); await wait(20); await click('#chegou'); await wait(20); await type($$('li input')[0], 'dorme cedo'); await click($$('li .um')[1]); await wait(20); return $$('li').length === 5 && $$('li input').map((i) => i.value).join('|') === 'dorme cedo||||' && $$('li .conta').map(textOf).join() === '0,1,0,0,0'",
      },
      {
        name: "escrever para um cão não apaga o recado do outro",
        hint: "Entregue ao estado um objeto novo, que traga junto o que já estava no antigo.",
        check:
          "await type($$('li input')[0], 'manca'); await wait(20); await type($$('li input')[2], 'late à noite'); await wait(20); if ($$('li input').map((i) => i.value).join('|') !== 'manca||late à noite') return false; await click($$('li .um')[0]); await wait(20); await click($$('li .um')[2]); await wait(20); return $$('li input').map((i) => i.value).join('|') === 'manca||late à noite' && $$('li .conta').map(textOf).join() === '1,0,1'",
      },
      {
        name: "o passeio duplo soma dois",
        hint: "As duas chamadas acontecem na mesma fotografia. Mande a receita em vez do resultado.",
        check:
          "await click($$('li .dois')[1]); await wait(20); await click($$('li .dois')[1]); await wait(20); return textOf($$('li .conta')[1]) === '4'",
      },
      {
        name: "sem ninguém para mostrar, uma frase no lugar da lista",
        hint: "Pergunte pelo tamanho da lista visível.",
        check:
          "const antes = !$('#ninguem'); await type('#busca', 'rex'); await wait(20); const n = $('#ninguem'); return antes && n && textOf(n).trim().length > 5 && $$('li').length === 0 && !$$('#tela *').some((e) => [...e.childNodes].some((x) => x.nodeType === 3 && x.data.trim() === '0'))",
      },
      {
        name: "o total soma todos, mesmo os escondidos, e some quando é zero",
        hint: "`total && …` mostraria o próprio zero. Some os passeios de todos, e não só dos visíveis.",
        check:
          "const solto = [...$('#tela').querySelectorAll('*')].some((e) => !e.closest('li') && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim() === '0')); const antes = !$('#total') && !solto; await click($$('li .um')[0]); await wait(20); await click($$('li .dois')[2]); await wait(20); await type('#busca', 'tobias'); await wait(20); return antes && textOf('#total').replace(/\\s+/g, ' ').trim() === 'Passeios hoje: 3'",
      },
    ],
    hints: [
      "Quatro estados bastam: os cães, a busca, os recados e os passeios. A lista visível e o total são contas feitas na renderização.",
      'Guarde recados e passeios em objetos com o id como chave: `recados[cao.id] ?? ""` e `passeios[cao.id] ?? 0`.',
      'Para somar: `setPasseios((atual) => ({ ...atual, [id]: (atual[id] ?? 0) + 1 }))`. Para o total: `total > 0 && h("p", { id: "total" }, …)`.',
    ],
    explain:
      "Os três defeitos da abertura cabiam em três linhas: a `key` pelo índice, a soma a partir da fotografia e o `&&` com um número. Troque cada `h(...)` por JSX e este componente roda num projeto Vite com o modelo `react-ts`. Faça isso, abra o Profiler e confira quantas linhas são chamadas a cada letra da busca.",
  },
  recap: [
    "Componente é uma função pura: mesmos dados, mesma tela, e nada de fora alterado no caminho.",
    "`0 && algo` mostra o zero. Escreva a pergunta inteira: `lista.length > 0 &&`.",
    "O valor do estado não muda no meio do clique. Se o novo depende do anterior, mande uma função.",
    "Renderizar é chamar e comparar. O DOM só recebe a diferença.",
    "A `key` diz quem é o item. Use o id do dado, e troque a `key` quando quiser começar do zero.",
    "O estado mora no componente mais baixo que cobre quem usa, e some quando ele sai da tela.",
  ],
};
