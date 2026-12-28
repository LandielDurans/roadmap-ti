import type { Lesson } from "@/domain/lesson";

/** A miniatura da aula de fundamentos, só com o que esta usa. */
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

const BASE = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.4;
  color: #241019;
  background: #f4ede4;
}
main {
  max-width: 46rem;
  margin-inline: auto;
}
h1 {
  margin: 0 0 1rem;
  font-size: 1.6rem;
}
h2 {
  margin: 1.5rem 0 0.5rem;
  font-size: 1rem;
}
`;

const MENU_HTML = `<main>
  <h1>Casaco de veludo, segundo ato</h1>
  <button type="button" id="acoes" aria-haspopup="menu" aria-expanded="false" aria-controls="menu">
    Ações da peça
  </button>
  <ul id="menu" role="menu" aria-labelledby="acoes" hidden>
    <li role="menuitem" tabindex="-1">Reservar para o ensaio</li>
    <li role="menuitem" tabindex="-1">Mandar para a lavanderia</li>
    <li role="menuitem" tabindex="-1" aria-disabled="true">Retirar do acervo</li>
    <li role="menuitem" tabindex="-1">Imprimir a etiqueta</li>
  </ul>
</main>

<script>
  // O comportamento pronto, como viria de uma biblioteca sem estilo: papéis, teclado e foco.
  const botao = document.querySelector("#acoes");
  const menu = document.querySelector("#menu");
  const itens = [...menu.children];

  function abrir(sim) {
    botao.setAttribute("aria-expanded", String(sim));
    menu.hidden = !sim;
    if (sim) destacar(0);
    else botao.focus();
  }
  function destacar(i) {
    for (const item of itens) item.removeAttribute("data-highlighted");
    itens[i].setAttribute("data-highlighted", "");
    itens[i].focus();
  }
  botao.addEventListener("click", () => abrir(menu.hidden));
  itens.forEach((item, i) => item.addEventListener("pointermove", () => destacar(i)));
  menu.addEventListener("click", (e) => {
    const item = e.target.closest("[role=menuitem]");
    if (item && item.getAttribute("aria-disabled") !== "true") abrir(false);
  });
  menu.addEventListener("keydown", (e) => {
    const i = itens.indexOf(document.activeElement);
    const para = { ArrowDown: (i + 1) % itens.length, ArrowUp: (i - 1 + itens.length) % itens.length, Home: 0, End: itens.length - 1 }[e.key];
    if (para !== undefined) { e.preventDefault(); destacar(para); }
    if (e.key === "Escape") abrir(false);
    if (e.key === "Enter") document.activeElement.click();
  });
</script>
`;

const MENU_CSS = `${BASE}button {
  min-height: 44px;
  padding: 0 1rem;
  border: 2px solid #6d1f3a;
  border-radius: 0.25rem;
  font: inherit;
  color: #6d1f3a;
  background: #fffaf3;
}
#menu {
  max-width: 18rem;
  margin: 0.25rem 0 0;
  padding: 0.25rem;
  border: 2px solid #6d1f3a;
  list-style: none;
  background: #fffaf3;
}
#menu li {
  padding: 0.6rem 0.75rem;
}
`;

const CATALOGO_HTML = `<main>
  <h1>Botões do acervo</h1>
  <div id="tela"></div>
</main>

${MINI}
<script>
  const cliques = {};
  let envios = 0;
  const conta = (nome) => () => { cliques[nome] = (cliques[nome] ?? 0) + 1; };
  const caso = (nome, botao) => h("div", { className: "caso", "data-caso": nome }, botao);

  // O catálogo: cada linha é um grupo de estados, e quem dá o espaço é a linha.
  function Catalogo() {
    const [aberto, setAberto] = useState(false);
    return h("div", null,
      h("h2", null, "Intenções"),
      h("div", { className: "linha" },
        caso("padrao", h(Botao, { onClick: conta("padrao") }, "Reservar")),
        caso("principal", h(Botao, { variante: "principal" }, "Reservar")),
        caso("discreto", h(Botao, { variante: "discreto" }, "Ver medidas")),
        caso("perigo", h(Botao, { variante: "perigo" }, "Retirar do acervo"))),
      h("h2", null, "Estados"),
      h("div", { className: "linha" },
        caso("ocupado", h(Botao, { ocupado: true, onClick: conta("ocupado") }, "Reservando")),
        caso("desligado", h(Botao, { disabled: true, onClick: conta("desligado") }, "Reservar")),
        caso("aberto", h(Botao, { variante: "discreto", id: "filtros", "aria-expanded": aberto ? "true" : "false", onClick: () => setAberto(!aberto) }, "Filtros")),
        caso("icone", h(Botao, { variante: "discreto", "aria-label": "Fechar a ficha" }, "×"))),
      h("h2", null, "Num formulário"),
      h("form", { className: "linha", onSubmit: (e) => { e.preventDefault(); envios++; } },
        caso("limpar", h(Botao, { variante: "discreto" }, "Limpar")),
        caso("enviar", h(Botao, { type: "submit" }, "Salvar")),
        caso("enviando", h(Botao, { type: "submit", ocupado: true }, "Salvando"))),
      h("h2", null, "Texto três vezes maior"),
      h("div", { className: "linha" },
        caso("comprido", h(Botao, null, "Reservar o casaco de veludo do segundo ato para a turnê de outono"))));
  }
  addEventListener("load", () => mostrar(h(Catalogo), document.querySelector("#tela")));
</script>
`;

const BOTAO_JS = `const VARIANTES = {
  principal: "botao principal",
  discreto: "botao discreto",
  perigo: "botao perigo",
};

function Botao({ variante = "principal", ocupado = false, onClick, children, ...resto }) {
  return h("button", {
    type: "button",
    ...resto,
    className: VARIANTES[variante],
    "aria-disabled": ocupado ? "true" : undefined,
    onClick: ocupado ? (e) => e.preventDefault() : onClick,
  }, children);
}
`;

const BOTAO_CSS = `${BASE}.linha {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.caso {
  min-width: 0;
}
.botao {
  min-height: 44px;
  max-width: 100%;
  padding: 0.5rem 1rem;
  border: 2px solid #6d1f3a;
  border-radius: 0.25rem;
  font: inherit;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.principal {
  color: #fff;
  background: #6d1f3a;
}
.discreto {
  color: #6d1f3a;
  background: #fffaf3;
}
.perigo {
  border-color: #a11212;
  color: #fff;
  background: #a11212;
}
.botao[aria-expanded="true"] {
  background: #ecd5dc;
}
.botao[aria-disabled="true"] {
  border-style: dashed;
}
.botao:disabled {
  border-color: #6b5f63;
  color: #4c4246;
  background: #ddd4cc;
}
.botao:focus-visible {
  outline: 3px solid #1b4f9c;
  outline-offset: 2px;
}
`;

const ACHA = `const b = (n) => $('[data-caso="' + n + '"] > *'); const cara = (e) => ['color', 'background-color', 'background-image', 'border-top-color', 'border-top-style', 'border-top-width', 'box-shadow', 'opacity', 'text-decoration-line', 'font-weight', 'filter', 'outline-style'].map((p) => css(e, p)).join('|'); await settle();`;

export const lesson: Lesson = {
  topicId: "fe-componentes-e-estilo",
  opening:
    'O Teatro Boca de Cena tem um sistema para o acervo de figurinos, com 14 botões diferentes. Ninguém planejou isso: cada tela nasceu com o seu. Hoje a Zuleica pediu a um agente uma página de empréstimos, e ele criou o décimo quinto. O botão novo recebe `cor="veludo"`, monta a classe juntando `bg-` com a cor, e aparece sem cor nenhuma. O nome está certo, a cor existe no tema, e o build não reclamou. O que faltou?',
  goal: "No fim você escreve um componente que recusa uso sem sentido, prevê que classes o Tailwind gera, veste um primitivo pronto sem perder o teclado e acerta um botão em todos os casos de um catálogo.",
  chapters: [
    {
      id: "um-componente-que-diz-nao",
      title: "Um componente que diz não",
      covers: ["fe-componentes-e-estilo--api-que-impede-erro"],
      blocks: [
        {
          k: "texto",
          text: "As props são a parte do componente que os outros veem. Cada uma é uma promessa, e toda combinação que o tipo aceita alguém vai usar. Um botão com `primary`, `danger`, `big`, `href`, `onClick` e `color` tem dezenas de combinações, e quase nenhuma foi desenhada. O que acontece se alguém passar tudo junto? Se a resposta é `depende da ordem no CSS`, há props demais.",
        },
        {
          k: "lista",
          items: [
            "Poucas props, com nomes do assunto: `variante`, `ocupado`. A tela diz o que quer, e o componente decide como fica.",
            "Todo atributo nativo passa adiante: `id`, `type`, `aria-label`. Sem isso, a primeira necessidade nova vira uma prop nova.",
            "Combinação sem sentido não compila. A união discriminada da aula de TypeScript serve aqui, e também o `?: never`, que proíbe um campo.",
          ],
        },
        {
          k: "codigo",
          lang: "ts",
          title: "O repasse, numa forma que cabe em qualquer componente",
          code: `type Props = React.ComponentProps<"button"> & {
  variante?: "principal" | "discreto" | "perigo";
};

export function Botao({ variante = "principal", ...resto }: Props) {
  return <button type="button" {...resto} className={VARIANTES[variante]} />;
}`,
          notes: [
            {
              from: 1,
              text: "Tudo o que um `<button>` aceita, com os tipos do próprio React: `disabled`, `aria-label`, `ref` e até `children`.",
            },
            {
              from: 6,
              text: "A ordem decide quem vence. O que vem antes de `{...resto}` é sugestão, e o que vem depois é lei. Aqui, quem usa pode trocar o `type`, mas não a aparência.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "ou-vai-ou-faz",
            kind: "lacunas",
            level: "pratica",
            title: "Ou vai, ou faz",
            prompt:
              "Um botão que executa algo recebe `onClick`. Um que leva a outra página recebe `href`. Os dois juntos não fazem sentido. Complete os tipos para a última linha ser recusada, e a marca que prova isso: ela faz o TypeScript reclamar se um dia a linha errada passar a ser aceita.",
            lang: "ts",
            template: `type Acao = { onClick: () => void; href?: {{1}} };
type Ligacao = { {{2}}: string; onClick?: never };
type Props = { children: string } & (Acao {{3}} Ligacao);

function Botao(props: Props) {
  if (props.href !== undefined) return <a href={props.href}>{props.children}</a>;
  return <button type="button" onClick={props.onClick}>{props.children}</button>;
}

const certo = <Botao href="/acervo">Ver o acervo</Botao>;
// {{4}}
const errado = <Botao href="/acervo" onClick={abrir}>Ver o acervo</Botao>;`,
            blanks: [
              { accept: ["never", "undefined"] },
              { accept: ["href"] },
              { accept: ["|"] },
              { accept: ["@ts-expect-error"] },
            ],
            hints: [
              "A linha de baixo já mostra como se proíbe um campo.",
              "`Props` é uma coisa ou a outra. Que sinal une dois tipos assim?",
              "A última começa com arroba e diz, em inglês, que se espera um erro do TypeScript.",
            ],
            explain:
              "Repare que o componente escolhe o elemento certo: `<a>` para ir, `<button>` para fazer. Quem usa não precisa lembrar dessa regra. A marca `@ts-expect-error` é um teste de tipo: se alguém afrouxar as props, a linha para de dar erro, e o TypeScript acusa a marca sobrando.",
          },
        },
      ],
    },
    {
      id: "intencao-em-vez-de-aparencia",
      title: "Intenção em vez de aparência",
      covers: ["fe-componentes-e-estilo--variantes-com-limite"],
      blocks: [
        {
          k: "texto",
          text: '`variante="azul"` conta como o botão é hoje. No dia em que a marca trocar de cor, haverá um botão `azul` pintado de verde em quarenta telas. `variante="principal"` conta para que ele serve, e atravessa a mudança. Teste o nome assim: ele ainda faria sentido se tudo mudasse de cor?',
        },
        {
          k: "tabela",
          caption: "O guia do Teatro Boca de Cena, inteiro",
          head: ["Variante", "Use para", "Evite quando"],
          rows: [
            ["`principal`", "a ação que a tela existe para fazer", "já há outro principal à vista"],
            [
              "`discreto`",
              "ações de apoio, como filtrar e cancelar",
              "a pessoa pode não notar que é botão",
            ],
            ["`perigo`", "o que apaga ou não tem volta", "dá para desfazer: use `discreto`"],
          ],
        },
        {
          k: "texto",
          text: "A coluna da direita é a que segura o crescimento. Uma variante entra com dois usos reais, em telas que existem, e com a própria linha nessa tabela. Quem a propõe procura antes se uma das três resolve. Quase sempre resolve.",
        },
        {
          k: "pense",
          question:
            "O botão tem `variante`, `tamanho`, `cor`, `arredondado` e `sombra`, com três opções cada. Quantos botões diferentes existem, e quantos alguém já olhou?",
          answer:
            "São 243, e ninguém olhou nem vinte. Cada prop de aparência multiplica o que precisa ser conferido em contraste, foco e texto longo. Com três intenções e um tamanho por contexto, cabe tudo numa página, e a página cabe numa revisão.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-variante-da-estreia",
            kind: "quiz",
            level: "aquecimento",
            title: "A variante da estreia",
            prompt:
              'A produção quer que o botão `Reservar` da página da estreia seja dourado e maior, só naquela semana. O agente sugere `variante="dourado-grande"`. Qual resposta cuida do pedido e do conjunto?',
            options: [
              {
                text: "Criar a variante e apagá-la depois da estreia",
                correct: false,
                feedback:
                  "Ela terá um uso só e um nome de aparência. E ninguém lembra de apagar depois.",
              },
              {
                text: "Passar `className` com o dourado, só naquela página",
                correct: false,
                feedback:
                  "Vira o décimo sexto botão, escondido. Ninguém confere o contraste nem os estados dele.",
              },
              {
                text: "Manter `principal` e dar destaque à área em volta dele",
                correct: true,
                feedback:
                  "O dourado vai para o fundo da seção, com título grande e espaço. O botão continua reconhecível, com todos os estados prontos.",
              },
              {
                text: "Mudar a cor de `principal` no tema até a estreia passar",
                correct: false,
                feedback: "Muda o botão de todas as telas, inclusive a da lavanderia.",
              },
            ],
            hints: [
              "Quantos usos reais essa variante teria? O que mais na página pode chamar atenção?",
            ],
            explain:
              "Dizer não à variante não é dizer não ao pedido. A produção quer destaque, e destaque se faz com espaço, posição e contraste do que está em volta. Se a segunda tela com a mesma necessidade aparecer, a conversa muda.",
          },
        },
      ],
    },
    {
      id: "o-tailwind-le-texto",
      title: "O Tailwind lê texto",
      covers: [
        "fe-componentes-e-estilo--tailwind-com-os-seus-tokens",
        "fe-componentes-e-estilo--classe-inteira-no-codigo",
      ],
      blocks: [
        {
          k: "texto",
          text: "O Tailwind 4 se configura no próprio CSS. Cada linha de `@theme` cria duas coisas: uma variável CSS e as classes que a usam. `--color-veludo` dá `bg-veludo`, `text-veludo` e `border-veludo`. A linha `--color-*: initial` apaga a paleta de fábrica, e `bg-purple-500` deixa de existir para você, para a equipe e para a IA.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "app/globals.css",
          code: `@import "tailwindcss";

@theme {
  --color-*: initial;
  --color-veludo: #6d1f3a;
  --color-palco: #16302d;
  --color-papel: #fffaf3;
  --radius-peca: 0.25rem;
}`,
        },
        {
          k: "texto",
          text: "Vale o mesmo para raio, letra e tamanhos de tela: `--radius-peca` cria `rounded-peca`. Comece com poucos nomes, tirados do assunto do projeto, e deixe a paleta de fábrica apagada desde o primeiro dia. Apagar depois quebra as telas que já se apoiaram nela, e aí ninguém apaga.",
        },
        {
          k: "texto",
          text: "Para saber o que gerar, ele lê os seus arquivos como texto puro e procura palavras que pareçam classes. Não roda o JavaScript. Se a classe só fica completa durante a execução, ela nunca esteve escrita em lugar nenhum. É o botão da Zuleica.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quais-cores-viram-estilo",
            kind: "prever",
            level: "pratica",
            title: "Quais cores viram estilo?",
            prompt:
              "O tema é o do trecho acima, e este é o único arquivo que o Tailwind lê. Escreva as classes de cor que ganham estilo no CSS final, uma por linha, na ordem em que aparecem no arquivo.",
            lang: "ts",
            code: `const cores = { epoca: "bg-veludo", moderno: "bg-palco" };

export function Etiqueta({ tipo, cor }: Props) {
  return (
    <p className={\`rounded-full px-3 \${cores[tipo]}\`}>
      <i className={\`text-\${cor}\`} />
      <b className="text-red-600">novo</b>
      <s className="bg-[#7c3aed]">antigo</s>
    </p>
  );
}`,
            accept: ["bg-veludo\nbg-palco\nbg-[#7c3aed]"],
            hints: [
              "Procure no arquivo cada classe inteira, letra por letra, como faria com Ctrl+F.",
              "A paleta de fábrica foi apagada. O valor entre colchetes depende dela?",
            ],
            explain:
              "Passei este arquivo pelo Tailwind 4.3, e saíram essas três. O mapa `cores` funciona porque os dois nomes estão inteiros. A classe do `<i>`, montada com pedaços, não existe como palavra, e `text-red-600` perdeu a cor de que dependia. Já o roxo entre colchetes passou: ele traz o próprio valor e fura o tema.",
          },
        },
        {
          k: "comparacao",
          left: {
            title: "Classe em pedaços",
            verdict: "evite",
            text: "Funciona na sua máquina se outro arquivo, por acaso, tiver a classe inteira. Quando esse arquivo sai, a cor some.",
            code: { lang: "ts", code: '<p className={"bg-" + cor}>' },
          },
          right: {
            title: "Mapa de nomes inteiros",
            verdict: "prefira",
            text: "Cada opção aponta para as próprias classes, e o TypeScript acusa a opção que faltar.",
            code: {
              lang: "ts",
              code: `const FUNDO: Record<Tipo, string> = {
  epoca: "bg-veludo",
  moderno: "bg-palco",
};`,
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-guarda-dos-colchetes",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "O guarda dos colchetes",
            prompt:
              "Escreva `coresSoltas(arquivos)`, para rodar no CI e barrar cor fora do tema. `arquivos` é uma lista de `{ nome, texto }`. Devolva uma lista com um texto por achado, no formato `nome:linha classe`, na ordem em que aparecem. A primeira linha é a 1.\n- uma classe vai até o próximo espaço, quebra de linha, aspa simples, aspa dupla ou crase\n- é cor solta a classe que tem `[` seguido de `#`, `rgb`, `hsl` ou `oklch`\n- a classe sai inteira, com `hover:` na frente ou `/50` atrás\n- medida entre colchetes, como `w-[280px]`, pode",
            setup: "const __um = (texto) => coresSoltas([{ nome: 'a', texto }]);",
            starter: `function coresSoltas(arquivos) {
  const achados = [];
  for (const { nome, texto } of arquivos) {
    if (texto.includes("[#")) achados.push(nome);
  }
  return achados;
}

const arquivos = [
  {
    nome: "Etiqueta.tsx",
    texto: '<p className="w-[280px] bg-veludo">\\n  <s className="px-2 hover:bg-[#7c3aed]">antigo</s>\\n</p>',
  },
];
console.log(coresSoltas(arquivos));
`,
            solution: `function coresSoltas(arquivos) {
  const achados = [];
  for (const { nome, texto } of arquivos) {
    texto.split("\\n").forEach((linha, i) => {
      for (const classe of linha.split(/[\\s"'\`]+/)) {
        if (/\\[(#|rgb|hsl|oklch)/.test(classe)) achados.push(\`\${nome}:\${i + 1} \${classe}\`);
      }
    });
  }
  return achados;
}

const arquivos = [
  {
    nome: "Etiqueta.tsx",
    texto: '<p className="w-[280px] bg-veludo">\\n  <s className="px-2 hover:bg-[#7c3aed]">antigo</s>\\n</p>',
  },
];
console.log(coresSoltas(arquivos));
`,
            tests: [
              {
                name: "aponta arquivo, linha e a classe inteira",
                hint: "Separe o texto em linhas. A posição na lista começa em 0, e a linha começa em 1.",
                expr: `coresSoltas([{ nome: "b.tsx", texto: 'um\\ndois\\n<s className="px-2 hover:bg-[#7c3aed]/50 flex">' }, { nome: "a.tsx", texto: '"text-[#fff]"' }])`,
                expect: `["b.tsx:3 hover:bg-[#7c3aed]/50", "a.tsx:1 text-[#fff]"]`,
              },
              {
                name: "acha duas na mesma linha",
                hint: "Olhe classe por classe, e não só se a linha tem alguma.",
                expr: `__um('"text-[#fff] p-2 bg-[#000] text-[#fff]"')`,
                expect: `["a:1 text-[#fff]", "a:1 bg-[#000]", "a:1 text-[#fff]"]`,
              },
              {
                name: "reconhece os quatro jeitos de escrever cor",
                expr: `__um('"bg-[rgb(1,2,3)] bg-[rgba(1,2,3,.5)] border-[hsl(9,9%,9%)] text-[oklch(0.5_0.1_20)]"').length`,
                expect: "4",
              },
              {
                name: "medida, grade e cor do tema passam",
                hint: "Colchete sozinho não é problema. Olhe o que vem logo depois dele.",
                expr: `__um('"w-[280px] grid-cols-[1fr_auto] bg-veludo/50 text-[1.1rem] #fff" lista[0] [1]')`,
                expect: "[]",
              },
              {
                name: "aspas simples e crase também terminam a classe",
                expr: "__um(\"{ a: 'bg-[#111]', b: `m-2 bg-[#222]` }\")",
                expect: `["a:1 bg-[#111]", "a:1 bg-[#222]"]`,
              },
              {
                name: "sem arquivo e sem achado, lista vazia",
                expr: `[coresSoltas([]), __um("")]`,
                expect: "[[], []]",
              },
            ],
            hints: [
              'Dois laços: um pelas linhas, com `texto.split("\\n")`, e um pelas classes de cada linha.',
              "Para separar as classes, `split` aceita uma expressão regular com um conjunto: o espaço, que é `\\s`, e os três sinais que fecham um texto.",
              "Para saber se é cor: `/\\[(#|rgb|hsl|oklch)/.test(classe)`.",
            ],
            explain:
              "O tema tira o atalho do caminho, e esta busca fecha o desvio mais comum. Num projeto, ela roda antes de cada junção e devolve erro se a lista não vier vazia. Quando a cor é mesmo necessária, a conversa certa é dar um nome a ela no `@theme`.",
          },
        },
      ],
    },
    {
      id: "o-dificil-ja-vem-pronto",
      title: "O difícil já vem pronto",
      covers: [
        "fe-componentes-e-estilo--primitivos-sem-estilo",
        "fe-componentes-e-estilo--componente-copiado-e-seu",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um menu parece simples até alguém usá-lo sem mouse. Setas movem, Home e End saltam, Esc fecha, e o foco volta ao botão. Um primitivo sem estilo traz esse comportamento pronto e nenhuma aparência. Base UI, Radix UI e React Aria são os mais conhecidos. As listas de peças diferem: se você precisa de um combobox, o campo que filtra uma lista enquanto se digita, confira se ele existe antes de escolher.",
        },
        {
          k: "texto",
          text: "Antes do primitivo, veja se o HTML já resolve. `<dialog>` aberto com `showModal()` prende o foco e fecha com Esc, `<details>` abre e fecha, e `popover` some ao clicar fora. Menu com setas, combobox e seleção de data ainda pedem ajuda. Escrever esses três do zero é trabalho de semanas, e a versão que o agente faz em um minuto costuma esquecer o teclado.",
        },
        {
          k: "texto",
          text: "A documentação do Base UI diz com clareza o que sobra para você: mostrar onde está o foco, garantir o contraste e dar nome a cada controle. Teste também com um leitor de tela. O primitivo acerta os papéis, mas não sabe se a frase faz sentido.",
        },
        {
          k: "texto",
          text: "A ligação entre os dois são os atributos. O primitivo escreve `aria-expanded` ou um `data-…` no elemento, e o seu CSS olha para eles. Assim o visual não tem como mentir: se o menu fechou por qualquer caminho, o atributo mudou, e a aparência foi junto.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "vista-o-menu",
            kind: "web",
            level: "pratica",
            title: "Vista o menu",
            prompt:
              "O comportamento deste menu está pronto: abra com o botão e ande com as setas. Falta a aparência, e você só mexe no CSS. O script escreve `aria-expanded` no botão, `data-highlighted` na opção da vez e `aria-disabled` na que não pode ser usada.\n- enquanto o menu está aberto, o botão tem outra cor de fundo\n- a opção da vez tem cor de fundo diferente das outras, com contraste de texto de 4,5 ou mais\n- a opção que não pode ser usada tem outra cor de texto ou outra opacidade\n- o botão mostra um contorno ou uma sombra quando recebe foco pelo teclado",
            editable: ["css"],
            starter: {
              html: MENU_HTML,
              css: `${MENU_CSS}
button.aberto {
  background: #ecd5dc;
}
#menu li:hover {
  color: #fff;
  background: #6d1f3a;
}
#menu li.desligado {
  color: #6b5f63;
}
:focus {
  outline: none;
}
`,
              js: "",
            },
            solution: {
              html: MENU_HTML,
              css: `${MENU_CSS}
button[aria-expanded="true"] {
  background: #ecd5dc;
}
#menu li[data-highlighted] {
  color: #fff;
  background: #6d1f3a;
}
#menu li[aria-disabled="true"] {
  color: #6b5f63;
}
#menu li[aria-disabled="true"][data-highlighted] {
  color: #4c4246;
  background: #ddd4cc;
}
#menu li:focus {
  outline: none;
}
button:focus-visible {
  outline: 3px solid #1b4f9c;
  outline-offset: 2px;
}
`,
              js: "",
            },
            tests: [
              {
                name: "o botão muda de fundo aberto e volta ao fechar com Esc",
                hint: 'Nenhum script põe a classe `aberto`. Use o atributo no seletor: `button[aria-expanded="true"]`.',
                check:
                  "await settle(); const a = css('#acoes', 'background-color'); await click('#acoes'); await settle(); const d = css('#acoes', 'background-color'); await key(document.activeElement, 'Escape'); await settle(); return a !== d && css('#acoes', 'background-color') === a",
              },
              {
                name: "a opção da vez se destaca quando se anda com as setas",
                hint: "`:hover` só vê o mouse. A opção da vez tem o atributo `data-highlighted`.",
                check:
                  "await click('#acoes'); await key(document.activeElement, 'ArrowDown'); await settle(); const f = $$('#menu li').map((e) => css(e, 'background-color')); return f[1] !== f[0] && f[1] !== f[3] && f[0] === f[3]",
              },
              {
                name: "o texto da opção da vez tem contraste de 4,5 ou mais",
                check:
                  "await click('#acoes'); const v = []; for (const i of [0, 1, 3]) { await settle(); v.push(contrast($$('#menu li')[i])); await key(document.activeElement, 'ArrowDown'); if (i === 1) await key(document.activeElement, 'ArrowDown'); } return v.every((c) => c >= 4.5)",
              },
              {
                name: "a opção que não pode ser usada parece diferente, parada ou na vez",
                hint: 'O atributo dela é `aria-disabled="true"`. Confira também quando ela é a da vez: qual regra vence?',
                check:
                  "const cara = (e) => css(e, 'color') + css(e, 'opacity'); await click('#acoes'); await settle(); const li = $$('#menu li'); const parada = cara(li[2]) !== cara(li[1]); await key(document.activeElement, 'ArrowDown'); await settle(); const vez = cara(li[1]); await key(document.activeElement, 'ArrowDown'); await settle(); return parada && cara(li[2]) !== vez",
              },
              {
                name: "o foco do teclado aparece no botão",
                hint: "`:focus { outline: none }` apaga o contorno de tudo. Escreva uma regra para `button:focus-visible`.",
                check:
                  "await settle(); const s = () => css('#acoes', 'box-shadow'); const antes = s(); $('#acoes').focus(); await settle(); return (css('#acoes', 'outline-style') !== 'none' && parseFloat(css('#acoes', 'outline-width')) >= 1) || s() !== antes",
              },
            ],
            hints: [
              "Troque cada classe pelo atributo que o script escreve, entre colchetes, no lugar de `.aberto`, `:hover` e `.desligado`.",
              "Quando a opção proibida é a da vez, duas regras combinam. Escreva uma terceira com os dois atributos.",
              "Para o foco: `button:focus-visible { outline: 3px solid #1b4f9c; }`, depois da regra que apaga.",
            ],
            explain:
              "Você não escreveu uma linha de comportamento, e o menu ficou seu. A opção proibida continua recebendo foco de propósito: quem usa leitor de tela descobre que ela existe e que está indisponível. No Tailwind, as mesmas regras se escrevem com `aria-expanded:` e `data-highlighted:` na frente da classe.",
          },
        },
        {
          k: "texto",
          text: "O shadcn/ui segue outro caminho: em vez de instalar, você copia o código do componente para o projeto. Daí em diante ele é seu, inclusive o conserto. Quando o original recebe uma correção de teclado, ela não chega sozinha: alguém compara e traz. Copie só o que vai usar, um por vez, e leia antes de aceitar. E troque raio, sombra, densidade e letra antes de publicar, porque o visual de partida é conhecido e denuncia o molde.",
        },
      ],
    },
    {
      id: "todos-os-dias-ruins-do-botao",
      title: "Todos os dias ruins do botão",
      covers: ["fe-componentes-e-estilo--todos-os-estados"],
      blocks: [
        {
          k: "texto",
          text: "O botão da captura de tela está sempre descansado, com um texto curto. O de verdade passa por ponteiro em cima, foco, pressionado, ocupado, desligado, erro, e um texto alemão três vezes maior. Estado que ninguém desenhou também aparece na tela. Só que aparece do jeito que o navegador quiser.",
        },
        {
          k: "tabela",
          caption: "O que conferir em cada estado do botão",
          head: ["Estado", "O que a pessoa precisa entender"],
          rows: [
            [
              "Ponteiro em cima",
              "dá para clicar; e nada importante depende disso, porque no toque não existe",
            ],
            ["Foco", "é aqui que o Enter vai agir, com contorno que se vê sobre qualquer fundo"],
            ["Pressionado", "o aperto foi sentido, antes mesmo de a resposta chegar"],
            ["Ocupado", "já pedi, estou esperando, e apertar de novo não ajuda"],
            ["Desligado", "agora não dá, com o motivo escrito por perto"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-segura-o-visual",
            kind: "associar",
            level: "aquecimento",
            title: "Em que o visual se apoia?",
            prompt:
              "Para o visual não mentir, cada estado se apoia em algo real no elemento. Ligue o que a pessoa percebe ao seletor que o CSS deve usar.",
            pairs: [
              { left: "O painel dos filtros está à mostra", right: '`[aria-expanded="true"]`' },
              {
                left: "O campo da medida foi recusado pelo servidor",
                right: '`[aria-invalid="true"]`',
              },
              { left: "A pessoa chegou ao botão com Tab", right: "`:focus-visible`" },
              { left: "O dedo ainda está em cima, apertando", right: "`:active`" },
              {
                left: "Um filtro do tipo liga e desliga ficou ligado",
                right: '`[aria-pressed="true"]`',
              },
              { left: "O botão saiu do ar e não aceita nem foco", right: "`:disabled`" },
            ],
            hints: [
              "Três são pseudoclasses, que o navegador liga sozinho. As outras três alguém precisa escrever no elemento.",
              "Mostrar um painel e ficar ligado são coisas diferentes para um leitor de tela.",
            ],
            explain:
              "Com uma classe `.aberto`, são duas informações para manter em dia, e um dia uma atrasa. Com o atributo, o leitor de tela e o CSS leem a mesma. De quebra, esquecer o atributo passa a ser visível: o estilo não aparece.",
          },
        },
        {
          k: "texto",
          text: 'O ocupado merece uma decisão. Com `disabled`, o botão some da navegação por teclado, e quem acabou de apertar Enter perde o lugar. Com `aria-disabled="true"`, ele continua com foco, mas o navegador segue aceitando o clique: é o seu código que ignora. Nos dois casos, mantenha o texto. Um botão que vira só uma rodinha perde o nome e muda de largura.',
        },
        {
          k: "pense",
          question:
            "Um agente entregou um cartão de figurino lindo, com foto, nome de uma palavra e tamanho `M`. O que você pede antes de aceitar?",
          answer:
            "O mesmo cartão com os dados que doem: sem foto, com um nome de quarenta letras, sem tamanho, emprestado e atrasado, e numa coluna de 280 px. Peça tudo na mesma página. É mais rápido olhar oito cartões de uma vez do que descobrir um por semana.",
        },
      ],
    },
    {
      id: "a-peca-e-o-lugar-dela",
      title: "A peça e o lugar dela",
      covers: [
        "fe-componentes-e-estilo--margem-e-de-quem-usa",
        "fe-componentes-e-estilo--catalogo-vivo",
      ],
      blocks: [
        {
          k: "texto",
          text: "O componente cuida do lado de dentro: respiro, borda, alinhamento. O espaço entre ele e o vizinho é de quem monta a tela, com `gap` no pai. Um cartão que traz a própria margem funciona na primeira tela e atrapalha na segunda, e a correção costuma ser uma prop `semMargem`. Aí já são dois problemas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-cartao-que-manda-na-tela",
            kind: "achar-linha",
            level: "pratica",
            title: "O cartão que manda na tela",
            prompt:
              "Este cartão vai aparecer na lista larga do acervo e na coluna estreita do empréstimo. Marque as três linhas em que ele decide algo que depende do lugar onde foi posto.",
            lang: "css",
            code: `.cartao {
  display: grid;
  gap: 0.75rem;
  width: 340px;
  margin-bottom: 24px;
  padding: 1rem;
  border: 1px solid var(--color-veludo);
  border-radius: var(--radius-peca);
}
.cartao img {
  width: 100%;
  height: auto;
}
@media (min-width: 900px) {
  .cartao { grid-template-columns: 8rem 1fr; }
}`,
            lines: [4, 5, 14],
            hints: [
              "Imagine o cartão na coluna de 280 px, dentro de um monitor largo. Que linhas erram?",
              "`gap` e `padding` ficam do lado de dentro. Deixe-os em paz.",
            ],
            explain:
              "A largura fixa vaza da coluna, e a margem é de quem monta a tela. A media query pergunta pelo tamanho da janela, quando o que importa é o do lugar: numa janela de 1.200 px, a coluna estreita ganharia duas colunas espremidas. Troque por `@container (min-width: 30rem)`, com `container-type: inline-size` no pai.",
          },
        },
        {
          k: "texto",
          text: "E se o cartão precisar de um ajuste só naquela tela? Primeiro pergunte se o ajuste é do cartão ou do lugar. Se é do lugar, resolva no pai. Se é do cartão, mude o cartão para todos e confira o catálogo. Uma prop `className` aberta parece a saída fácil, e é por ela que voltam os catorze botões.",
        },
        {
          k: "texto",
          text: "Falta um lugar onde ver tudo junto. O catálogo é uma página, no Storybook ou numa rota interna, com cada componente em cada estado. Ele serve a três leitores. A pessoa que revisa enxerga a diferença de relance. O teste por imagem compara a página de hoje com a de ontem. E o agente lê a lista antes de criar qualquer coisa.",
        },
        {
          k: "texto",
          text: "Para o último, escreva a regra no `AGENTS.md`: `Antes de criar um componente, abra o catálogo. Se nada servir, proponha a mudança e espere`. O décimo quinto botão da Zuleica nasceu porque ninguém contou ao agente que já havia catorze.",
        },
        {
          k: "pense",
          question: "Catorze botões viram três. Por onde você começa sem parar o teatro?",
          answer:
            "Pelo catálogo: ponha os catorze numa página só e agrupe por intenção. Escreva o componente novo com as três variantes e troque uma tela por vez, da menos usada para a mais usada. Quando o último uso de um botão antigo sumir, apague o arquivo dele no mesmo commit. O guarda dos colchetes impede que a contagem volte a subir.",
        },
      ],
    },
  ],
  challenge: {
    id: "o-botao-que-fica",
    kind: "web",
    level: "desafio",
    title: "O botão que fica",
    prompt:
      'Este catálogo mostra o botão do agente em todos os casos. Reescreva `Botao` e o CSS dele até o catálogo inteiro ficar certo. A miniatura usa `h(tipo, props, filhos)` no lugar do JSX.\n1. Ele é um `<button>`, com `type="button"` quando ninguém diz outro. Os demais atributos, como `id`, `aria-label` e `aria-expanded`, chegam ao elemento.\n2. `principal`, `discreto` e `perigo` se distinguem entre si. Sem `variante`, vale `principal`.\n3. Com `ocupado`, o botão tem `aria-disabled="true"`, mantém o texto, aceita foco, não chama `onClick` e não envia o formulário.\n4. Ocupado, desligado (`disabled`) e aberto (`aria-expanded="true"`) têm aparência diferente do mesmo botão em repouso.\n5. O texto tem contraste de 4,5 ou mais em todos os casos, menos no desligado, e o foco do teclado aparece.\n6. Todo botão tem pelo menos 44 px de altura e nenhuma margem própria. A classe `linha`, no CSS, deixa pelo menos 8 px entre vizinhos.\n7. Em 280 px de largura, o texto comprido quebra em linhas, nenhuma palavra se parte ao meio e nada passa da borda.',
    editable: ["js", "css"],
    starter: {
      html: CATALOGO_HTML,
      css: `${BASE}.linha {
  display: flex;
}
.caso {
  min-width: 0;
}
.botao {
  display: inline-block;
  height: 36px;
  margin: 8px;
  padding: 0 16px;
  border-radius: 9999px;
  line-height: 36px;
  white-space: nowrap;
  cursor: pointer;
  outline: none;
}
.botao-principal {
  color: #fff;
  background: #d58aa3;
}
.botao-discreto {
  color: #b59aa4;
}
.botao-perigo {
  color: #fff;
  background: #a11212;
}
.aberto {
  background: #ecd5dc;
}
`,
      js: `function Botao({ variante, ocupado, onClick, children }) {
  return h("div", {
    className: "botao botao-" + variante,
    onClick,
  }, ocupado ? "..." : children);
}
`,
    },
    solution: { html: CATALOGO_HTML, css: BOTAO_CSS, js: BOTAO_JS },
    tests: [
      {
        name: "todo caso é um `<button>`, e só o de salvar envia o formulário",
        hint: 'Ponha `type: "button"` antes de `...resto`: quem passa outro `type` vence.',
        check: `${ACHA} const todos = $$('[data-caso] > *'); if (!todos.length || !todos.every((e) => e.tagName === 'BUTTON')) return false; await click(b('limpar')); const a = envios; await click(b('enviar')); return a === 0 && envios === 1 && b('padrao').type === 'button'`,
      },
      {
        name: "os atributos nativos chegam ao elemento",
        hint: "Recolha o que sobrou das props com `...resto` e repasse a `h`.",
        check: `${ACHA} return b('aberto').id === 'filtros' && b('aberto').getAttribute('aria-expanded') === 'false' && nameOf(b('icone')) === 'Fechar a ficha' && b('desligado').disabled === true && !b('principal').disabled`,
      },
      {
        name: "as três variantes se distinguem, e a padrão é `principal`",
        hint: 'Dê um valor de partida na lista de props: `variante = "principal"`.',
        check: `${ACHA} const [p, d, x] = ['principal', 'discreto', 'perigo'].map((n) => cara(b(n))); return p !== d && d !== x && p !== x && cara(b('padrao')) === p`,
      },
      {
        name: "o clique chega ao `onClick`",
        check: `${ACHA} await click(b('padrao')); await click(b('padrao')); return cliques.padrao === 2`,
      },
      {
        name: "ocupado mantém o texto e o foco, e não faz nada ao clique",
        hint: "Com `disabled` ele perderia o foco. Use `aria-disabled` e ignore o clique no código.",
        check: `${ACHA} const o = b('ocupado'); await click(o); o.focus(); return o.getAttribute('aria-disabled') === 'true' && textOf(o).includes('Reservando') && document.activeElement === o && !cliques.ocupado && b('principal').getAttribute('aria-disabled') !== 'true'`,
      },
      {
        name: "ocupado dentro do formulário não envia",
        hint: 'Um `<button type="submit">` com `aria-disabled` ainda envia. Chame `e.preventDefault()` no clique.',
        check: `${ACHA} await click(b('enviando')); return b('enviando').type === 'submit' && envios === 0`,
      },
      {
        name: "ocupado, desligado e aberto têm a própria aparência",
        hint: 'Ligue o estilo ao que existe no elemento: `[aria-disabled="true"]`, `:disabled` e `[aria-expanded="true"]`.',
        check: `${ACHA} const p = cara(b('principal')); const fechado = cara(b('aberto')); await click(b('aberto')); document.activeElement?.blur(); await wait(20); await settle(); const aberto = cara(b('aberto')); return b('aberto').getAttribute('aria-expanded') === 'true' && aberto !== fechado && cara(b('ocupado')) !== p && cara(b('desligado')) !== p`,
      },
      {
        name: "o texto tem contraste de 4,5 ou mais",
        hint: "Escureça o fundo do principal e o texto do discreto. O aberto e o ocupado também contam.",
        check: `${ACHA} await click(b('aberto')); await wait(20); await settle(); return ['padrao', 'principal', 'discreto', 'perigo', 'ocupado', 'aberto', 'icone', 'enviando', 'comprido'].every((n) => contrast(b(n)) >= 4.5)`,
      },
      {
        name: "o foco do teclado aparece",
        hint: "Tire o `outline: none` e escreva uma regra para `:focus-visible`.",
        check: `${ACHA} const ok = []; for (const n of ['principal', 'discreto', 'perigo', 'ocupado']) { const e = b(n); const antes = css(e, 'box-shadow'); e.focus(); await settle(); ok.push(document.activeElement === e && ((css(e, 'outline-style') !== 'none' && parseFloat(css(e, 'outline-width')) >= 1) || css(e, 'box-shadow') !== antes)); } return ok.every(Boolean)`,
      },
      {
        name: "44 px de altura, sem margem própria, e a linha dá o espaço",
        hint: "`min-height` no botão, `margin` fora dele e `gap` em `.linha`.",
        check: `${ACHA} await width(1000); const todos = $$('[data-caso] > *'); const sem = todos.every((e) => ['top', 'right', 'bottom', 'left'].every((l) => parseFloat(css(e, 'margin-' + l)) === 0) && box(e).height >= 43.5); const x = box(b('principal')), y = box(b('discreto')); return sem && y.left - x.right >= 7.5`,
      },
      {
        name: "em 280 px, nada vaza, o comprido quebra e as palavras ficam inteiras",
        hint: "Tire `white-space: nowrap` e a altura fixa, e deixe `.linha` quebrar com `flex-wrap: wrap`. Sem isso, os botões se espremem e partem as palavras.",
        check: `${ACHA} await width(280); await settle(); const todos = $$('[data-caso] > *'); const c = b('comprido'); const inteiras = (e) => { const p = textOf(e).split(/\\s+/); return linesOf(e).every((l) => l.trim().split(/\\s+/).every((w) => p.includes(w))); }; return todos.every(inteiras) && document.documentElement.scrollWidth <= 281 && todos.every((e) => box(e).right <= 281 && e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1) && linesOf(c).length >= 2 && textOf(c).includes('turnê de outono')`,
      },
    ],
    hints: [
      'Comece pelo JavaScript: `h("button", { type: "button", ...resto, className: …, onClick: … }, children)`, com `...resto` na lista de props.',
      'Ocupado: `"aria-disabled": ocupado ? "true" : undefined` e `onClick: ocupado ? (e) => e.preventDefault() : onClick`.',
      "No CSS, troque `height` por `min-height: 44px`, apague `margin`, `nowrap` e `outline: none`, e dê a `.linha` `flex-wrap: wrap` e `gap: 0.75rem`.",
    ],
    explain:
      "O catálogo fez o trabalho de uma semana de uso: mostrou de uma vez o texto que vaza, o botão ocupado que envia de novo e o foco invisível. As variantes ficaram num mapa de nomes inteiros, que funciona igual com classes do Tailwind. No seu projeto, faça esta página antes do segundo componente, e mande o agente abri-la antes de propor o terceiro.",
  },
  recap: [
    "Poucas props, e as combinações sem sentido não compilam.",
    "Variante diz a intenção. Uma nova precisa de dois usos reais.",
    "O tema apaga a paleta de fábrica, e a classe precisa estar inteira no código.",
    "Primitivo traz teclado, foco e papéis. Nome, contraste e foco visível são seus.",
    "O estilo segue o atributo real do elemento.",
    "O componente cuida de dentro, o pai cuida do espaço, e o catálogo mostra tudo.",
  ],
};
