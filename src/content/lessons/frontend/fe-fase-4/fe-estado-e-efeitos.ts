import type { Lesson } from "@/domain/lesson";

const CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #1f1235;
  background: #ece6f7;
}
main {
  max-width: 32rem;
  margin-inline: auto;
}
h1,
h2 {
  margin: 0 0 0.75rem;
  line-height: 1.1;
}
.central {
  margin: 0 0 1rem;
  padding: 0.75rem 1rem;
  border-left: 0.5rem solid #6b2fb3;
  background: #fff;
}
.conversa {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 0.75rem;
  background: #fff;
}
ul {
  margin: 0.75rem 0 0;
  padding: 0;
  list-style: none;
}
li {
  padding: 0.4rem 0;
  border-top: 1px solid #c9bbe3;
}
label {
  display: block;
  font-weight: 700;
}
input {
  width: 100%;
  min-height: 44px;
  padding: 0 0.75rem;
  border: 2px solid #6b2fb3;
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
  background: #53209a;
}
:focus-visible {
  outline: 3px solid #b4530a;
  outline-offset: 2px;
}
`;

/** A miniatura da aula anterior, com `useEffect` e `useRef`. */
const MINI = `<script>
  // React em miniatura, feito para esta aula. O de verdade faz isto e muito mais.
  const { h, useState, useRef, useEffect, mostrar } = (() => {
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
    const useRef = (inicial) => (peca.estado[gancho++] ??= { current: inicial });
    // Sem lista, roda sempre. Com lista, só quando algum item mudou.
    function useEffect(ligar, lista) {
      const vaga = (peca.estado[gancho++] ??= { efeito: true });
      const igual = lista && vaga.lista?.length === lista.length && lista.every((v, i) => Object.is(v, vaga.lista[i]));
      vaga.lista = lista;
      if (!igual) espera.push([vaga, ligar]);
    }
    let espera = [];
    const limpar = (vaga) => { const f = vaga.limpeza; vaga.limpeza = null; if (typeof f === "function") f(); };
    // Primeiro todas as limpezas, depois os efeitos. Peça nova liga, desliga e liga, como no StrictMode.
    function rodarEfeitos() {
      const lote = espera;
      espera = [];
      for (const [vaga] of lote) limpar(vaga);
      for (const [vaga, ligar] of lote) vaga.limpeza = ligar();
      const novas = lote.filter(([vaga]) => !vaga.antiga);
      for (const [vaga] of novas) limpar(vaga);
      for (const [vaga, ligar] of novas) { vaga.antiga = true; vaga.limpeza = ligar(); }
    }
    function sair(p) {
      for (const vaga of p.estado) if (vaga.efeito) limpar(vaga);
      p.pecas.forEach(sair);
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
      const novas = lista.filter(([novo]) => novo != null && typeof novo !== "boolean").map(([novo, lugar]) => {
        const velha = velhas.find((v) => v.lugar === lugar && !usadas.has(v));
        usadas.add(velha);
        return comparar(velha, novo, lugar);
      });
      for (const v of velhas) if (!novas.includes(v)) sair(v);
      return novas;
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
      redesenhar = () => { pecas = filhas(pecas, [elemento]); encaixar(caixa, pecas.flatMap(nos)); rodarEfeitos(); };
      redesenhar();
    }
    return { h, useState, useRef, useEffect, mostrar };
  })();
</script>
`;

const CONVERSA_HTML = `<main>
  <h1>Central Rota Doze</h1>
  <div class="central">
    <p>Linhas abertas agora: <b id="abertas">0</b></p>
    <button type="button" data-fala="Dinho">Dinho fala</button>
    <button type="button" data-fala="Rose">Rose fala</button>
  </div>
  <div id="tela"></div>
</main>

${MINI}
<script>
  // A central de verdade seria uma conexão com o servidor. Aqui ela conta quantas linhas abriu.
  const central = { linhas: [], ligacoes: 0 };
  function conectar(nome, aoReceber) {
    const linha = { nome, aoReceber };
    central.linhas.push(linha);
    central.ligacoes++;
    contar();
    return {
      desligar() {
        central.linhas = central.linhas.filter((l) => l !== linha);
        contar();
      },
    };
  }
  function contar() {
    document.querySelector("#abertas").textContent = central.linhas.length;
  }
  function falar(nome, texto) {
    for (const linha of central.linhas) if (linha.nome === nome) linha.aoReceber(texto);
  }
  let recados = 0;
  for (const botao of document.querySelectorAll("[data-fala]"))
    botao.addEventListener("click", () => falar(botao.dataset.fala, "recado " + ++recados));

  // Escolhe a conversa. Trocar de pessoa muda a prop \`nome\` da mesma peça.
  function App() {
    const [nome, setNome] = useState("Dinho");
    return h("section", null,
      h("button", { id: "dinho", onClick: () => setNome("Dinho") }, "Abrir Dinho"),
      h("button", { id: "rose", onClick: () => setNome("Rose") }, "Abrir Rose"),
      h("button", { id: "fechar", onClick: () => setNome(null) }, "Fechar"),
      nome !== null && h(Conversa, { nome }));
  }
  addEventListener("load", () => mostrar(h(App), document.querySelector("#tela")));
</script>
`;

const CONVERSA_JS = `function Conversa({ nome }) {
  const [recebidas, setRecebidas] = useState([]);
  const [rascunho, setRascunho] = useState("");

  useEffect(() => {
    const linha = conectar(nome, (texto) => {
      setRecebidas((antes) => [...antes, nome + ": " + texto]);
    });
    return () => linha.desligar();
  }, [nome]);

  return h("div", { className: "conversa" },
    h("h2", null, nome),
    h("label", { htmlFor: "rascunho" }, "Sua resposta"),
    h("input", { id: "rascunho", value: rascunho, onChange: (e) => setRascunho(e.target.value) }),
    h("ul", null, recebidas.map((linha, i) => h("li", { key: i }, linha))),
  );
}
`;

/** Hooks sem tela: guarda o que cada renderização devolveu. Só existe para o desafio final. */
const HOOKS = `const { useState, useReducer, useMemo, useRef, useEffect, abrir } = (() => {
  let vagas, n, pedir;
  const iguais = (a, b) => a && b && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
  const vaga = (nova) => (vagas[n++] ??= nova());
  function useReducer(redutor, inicial, iniciar) {
    const v = vaga(() => ({ valor: iniciar ? iniciar(inicial) : inicial, fila: [] }));
    const meu = pedir;
    v.redutor = redutor;
    for (const acao of v.fila.splice(0)) v.valor = redutor(v.valor, acao);
    v.pedir ??= (acao) => {
      if (v.fila.length === 0 && Object.is(v.redutor(v.valor, acao), v.valor)) return;
      v.fila.push(acao);
      meu();
    };
    return [v.valor, v.pedir];
  }
  const aplicar = (atual, p) => (typeof p === "function" ? p(atual) : p);
  const useState = (inicial) => useReducer(aplicar, inicial, (i) => (typeof i === "function" ? i() : i));
  const useRef = (inicial) => vaga(() => ({ current: inicial }));
  function useMemo(conta, lista) {
    const v = vaga(() => ({}));
    if (!iguais(v.lista, lista)) Object.assign(v, { valor: conta(), lista });
    return v.valor;
  }
  function useEffect(ligar, lista) {
    const v = vaga(() => ({ efeito: true }));
    if (!iguais(v.lista, lista)) v.ligar = ligar;
    v.lista = lista;
  }
  const limpar = (v) => { const f = v.limpeza; v.limpeza = null; if (typeof f === "function") f(); };

  function abrir(Componente, props) {
    const tela = { fotos: [], __props: [], foto: null };
    const minhas = [];
    let sujo = false, ocupado = false, viva = true;
    const desenhar = () => {
      if (ocupado || !viva) return;
      ocupado = true;
      let voltas = 0;
      do {
        if (++voltas > 40) throw new Error("Renderizações demais: um efeito muda o estado que o dispara.");
        sujo = false;
        [vagas, n, pedir] = [minhas, 0, () => { sujo = true; desenhar(); }];
        tela.foto = Componente(props);
        tela.fotos.push(tela.foto);
        tela.__props.push(props);
        const lote = minhas.filter((v) => v.ligar);
        lote.forEach(limpar);
        for (const v of lote) {
          v.limpeza = v.ligar();
          // Efeito novo liga, desliga e liga, como no StrictMode.
          if (!v.antigo) { v.antigo = true; limpar(v); v.limpeza = v.ligar(); }
          v.ligar = null;
        }
      } while (sujo);
      ocupado = false;
    };
    tela.mudar = (novas) => { props = { ...props, ...novas }; desenhar(); };
    tela.fechar = () => { viva = false; minhas.filter((v) => v.efeito).forEach(limpar); };
    desenhar();
    return tela;
  }
  return { useState, useReducer, useMemo, useRef, useEffect, abrir };
})();

const novoRelogio = () => {
  const ouvintes = new Set();
  const relogio = {
    ligacoes: 0,
    ligar(aoPassar) {
      const eu = () => aoPassar();
      ouvintes.add(eu);
      relogio.ligacoes++;
      return () => { ouvintes.delete(eu); };
    },
    passar: () => [...ouvintes].forEach((f) => f()),
    abertos: () => ouvintes.size,
  };
  return relogio;
};
const relogio = novoRelogio();
const ENTREGAS = [
  { id: "a", cliente: "Padaria Ipê", volumes: 2 },
  { id: "b", cliente: "Ana Prado", volumes: 9 },
  { id: "c", cliente: "Banca da Ana", volumes: 4 },
];
const __base = (mais = {}) => ({ entregas: ENTREGAS, busca: "", relogio: novoRelogio(), ...mais });
const __esperada = ({ entregas, busca }) =>
  entregas.filter((e) => e.cliente.toLowerCase().includes(busca.toLowerCase())).sort((x, y) => y.volumes - x.volumes);
const __ids = (lista) => lista.map((e) => e.id).join("");
const __erradas = (tela, de = 0) => tela.fotos.slice(de).filter((f, i) => {
  const certa = __esperada(tela.__props[i + de]);
  return __ids(f.lista) !== __ids(certa) || f.total !== certa.reduce((s, e) => s + e.volumes, 0);
}).length;
`;

const PAINEL = `function Painel({ entregas, busca, relogio }) {
  const [escolhidaId, setEscolhidaId] = useState(null);
  const [minutos, setMinutos] = useState(0);

  // sincroniza com o relógio
  useEffect(() => relogio.ligar(() => setMinutos((m) => m + 1)), [relogio]);

  const termo = busca.toLowerCase();
  const lista = entregas
    .filter((entrega) => entrega.cliente.toLowerCase().includes(termo))
    .toSorted((a, b) => b.volumes - a.volumes);
  const total = lista.reduce((soma, entrega) => soma + entrega.volumes, 0);
  const escolhida = entregas.find((entrega) => entrega.id === escolhidaId) ?? null;

  return { lista, total, escolhida, minutos, escolher: setEscolhidaId };
}

const tela = abrir(Painel, { entregas: ENTREGAS, busca: "", relogio });
tela.mudar({ busca: "ana" });
console.log(tela.fotos.map((foto) => foto.lista.length + " entregas, " + foto.total + " volumes"));
`;

export const lesson: Lesson = {
  topicId: "fe-estado-e-efeitos",
  opening:
    "Na Rota Doze, a Jussara conversa com os entregadores por uma tela. Ela troca do Dinho para a Rose, e as mensagens do Dinho continuam entrando. Às cinco da tarde, cada recado apita sete vezes. A lista de entregas também pisca com a busca antiga a cada letra. O componente tem cinco `useEffect`, e um deles traz um comentário: `não mexer, sem isso roda duas vezes`. Quantos dos cinco deveriam existir?",
  goal: "No fim você escreve um redutor que se testa sem tela, liga e desliga uma conexão sem deixar sobra, reconhece o efeito que não devia existir e refaz um painel com o mínimo de estado.",
  chapters: [
    {
      id: "o-que-se-calcula-nao-se-guarda",
      title: "O que se calcula não se guarda",
      covers: ["fe-estado-e-efeitos--estado-minimo", "fe-estado-e-efeitos--guardar-o-id"],
      blocks: [
        {
          k: "texto",
          text: "Para cada `useState`, faça uma pergunta: dá para chegar a este valor a partir das props ou de outro estado? Se dá, ele é uma conta, e conta se faz na renderização. O total de volumes, a lista filtrada e o nome completo caem aqui. Guardá-los cria duas versões da mesma informação, e alguém terá de lembrar de atualizar a segunda.",
        },
        {
          k: "texto",
          text: "O jeito mais comum de lembrar é um efeito. `useEffect` roda a função que você passa depois que a tela já foi atualizada, quando algum valor da lista no fim mudou. Repare no depois: a primeira tela com a busca nova sai com a lista velha.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-lista-que-chega-atrasada",
            kind: "prever",
            level: "aquecimento",
            title: "A lista que chega atrasada",
            prompt:
              "A tela está aberta com a busca vazia e mostra as três ruas. A pessoa escreve `Ip`, e a prop `busca` muda uma vez. Escreva as linhas que o console mostra a partir daí, sem `StrictMode`.",
            lang: "ts",
            code: `// ruas é sempre a mesma lista: ["Aroeira", "Ipê", "Jatobá"]
function Lista({ ruas, busca }: { ruas: string[]; busca: string }) {
  const [visiveis, setVisiveis] = useState(ruas);

  useEffect(() => {
    setVisiveis(ruas.filter((rua) => rua.includes(busca)));
  }, [ruas, busca]);

  console.log(busca, visiveis.length);
  return <p>{visiveis.join(", ")}</p>;
}`,
            accept: ["Ip 3\nIp 1"],
            hints: [
              "Na primeira chamada com a busca nova, quem mexeu em `visiveis`? Ninguém ainda.",
              "O efeito roda depois dessa chamada, pede outro estado, e o componente é chamado de novo.",
            ],
            explain:
              "Durante um instante, a tela diz `Ip` e mostra as três ruas. Com `const visiveis = ruas.filter(...)` no corpo do componente, sairia só `Ip 1`: uma chamada e nenhuma tela errada. Se um dia a conta pesar, o compilador ou o `useMemo` guardam o resultado, e ela continua sendo conta.",
          },
        },
        {
          k: "texto",
          text: "A cópia mais traiçoeira é a do item escolhido. `const [escolhida, setEscolhida] = useState(entrega)` guarda uma foto da entrega naquela hora. Quando a lista chega atualizada, com o endereço corrigido, o detalhe continua mostrando o antigo. Guarde só o id e procure na lista a cada renderização: `entregas.find((e) => e.id === escolhidaId)`. Se a entrega sumir, o resultado é `undefined`, e a tela tem de dizer algo sobre isso.",
        },
        {
          k: "texto",
          text: "Desconfie também de estados que só andam juntos. `carregando`, `erro` e `entregas` em três `useState` aceitam os três ligados. A união discriminada da aula de TypeScript cabe num estado só. E `temEntregas` ao lado de `entregas` é uma pergunta disfarçada: `entregas.length > 0` responde sempre certo.",
        },
      ],
    },
    {
      id: "cada-informacao-tem-endereco",
      title: "Cada informação tem endereço",
      covers: ["fe-estado-e-efeitos--mapa-dos-lugares"],
      blocks: [
        {
          k: "texto",
          text: "O que sobrou depois da limpeza ainda precisa de um lugar, e `useState` é só um deles. Pergunte o que a pessoa espera. Se ela recarrega a página, volta ou manda o link para um colega e quer encontrar a mesma coisa, o lugar é a URL. Filtro, aba e página da lista moram ali, e o servidor também consegue ler.",
        },
        {
          k: "texto",
          text: "Dado que veio do servidor é outra história: o dono é o servidor, e você tem uma cópia com prazo. Ela fica num cache que sabe buscar de novo, assunto da aula de dados. Já o contexto leva um valor a componentes distantes sem passar prop por prop. Serve para tema, idioma e pessoa logada, que mudam pouco: quando o valor muda, todos os que o leem são chamados de novo. E o que precisa durar sem aparecer na tela vai numa ref, criada com `useRef`: mudar uma ref não redesenha nada.",
        },
        {
          k: "pense",
          question:
            "A Jussara filtra as atrasadas e recarrega a página. O filtro estava num `useState` da lista. O que ela encontra?",
          answer:
            "A lista inteira. Recarregar joga fora o que estava na memória, e o estado começa do zero. Com o filtro na URL, o endereço já dizia `?so=atrasadas`, e a lista nasce filtrada. De quebra, ela pode mandar esse endereço ao gerente. Não teste isso com o botão de voltar: o Next.js 16 com `cacheComponents`, opção que os projetos novos trazem ligada, guarda algumas das últimas páginas visitadas e pode devolver o filtro.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-isso-mora",
            kind: "associar",
            level: "aquecimento",
            title: "Onde isso mora?",
            prompt:
              "Seis informações da tela da Jussara. Ligue cada uma ao lugar em que ela dá menos trabalho.",
            pairs: [
              {
                left: "O filtro `só atrasadas`, que ela manda por mensagem ao gerente",
                right: "Na URL",
              },
              {
                left: "A resposta que ela ainda está escrevendo",
                right: "Em `useState`, na conversa",
              },
              {
                left: "As entregas do dia, que o servidor também altera",
                right: "Num cache com prazo",
              },
              {
                left: "O tema escuro, lido por quarenta componentes",
                right: "Num contexto, perto da raiz",
              },
              {
                left: "Quantos volumes há na lista filtrada",
                right: "Em lugar nenhum: é uma conta",
              },
              {
                left: "O número do cronômetro que vai ser cancelado",
                right: "Em `useRef`: a tela não o mostra",
              },
            ],
            hints: [
              "Comece pelo que se perde ao recarregar a página. O que ela ficaria brava de perder?",
              "Duas não são estado: uma se calcula, e a outra muda sem que nada na tela dependa dela.",
            ],
            explain:
              "O filtro e a resposta em rascunho são os que mais se confundem. O filtro descreve a tela que a pessoa quer reencontrar, e o rascunho é um trabalho pela metade. Se perder o rascunho doer, guarde-o também no `localStorage`. O texto de uma busca pode ficar em estado local enquanto é digitado e ir para a URL quando se firma.",
          },
        },
      ],
    },
    {
      id: "um-redutor-para-as-mudancas",
      title: "Um redutor para as mudanças",
      covers: ["fe-estado-e-efeitos--reducer-para-transicoes"],
      blocks: [
        {
          k: "texto",
          text: 'Quando cinco botões mexem no mesmo conjunto de dados, as regras ficam espalhadas por cinco cliques. O `useReducer` junta tudo numa função pura: ela recebe o estado e uma ação, que diz o que aconteceu, e devolve o estado seguinte. O componente só envia ações, com `despachar({ tipo: "sair" })`.',
        },
        {
          k: "codigo",
          lang: "ts",
          title: "A rota do dia, com as ações numa união",
          code: `type Rota = { fila: string[]; naRua: string[] };
type Acao = { tipo: "sair" } | { tipo: "entregue"; rua: string };

function rota(estado: Rota, acao: Acao): Rota {
  switch (acao.tipo) {
    case "sair": {
      const [proxima, ...fila] = estado.fila;
      if (!proxima) return estado;
      return { fila, naRua: [...estado.naRua, proxima] };
    }
    case "entregue":
      return { ...estado, naRua: estado.naRua.filter((rua) => rua !== acao.rua) };
  }
}

// no componente:
// const [estado, despachar] = useReducer(rota, { fila: ruas, naRua: [] });`,
          notes: [
            {
              from: 8,
              text: "Nada mudou: devolva o mesmo objeto, e o React pode dispensar o trabalho.",
            },
          ],
        },
        {
          k: "texto",
          text: "Se alguém trocar o `case` de sair por `estado.naRua.push(estado.fila.shift()); return { ...estado }`, a versão publicada parece certa. Na sua máquina, um clique manda duas ruas de uma vez: o `StrictMode` chama o redutor duas vezes, e a segunda pega uma lista que a primeira já estragou. É um aviso, e o conserto é devolver listas novas.",
        },
        {
          k: "texto",
          text: "Função pura tem uma vantagem prática: você testa a rota inteira sem abrir a tela. E, como cada estado é um objeto que ninguém altera, guardar os anteriores custa pouco. Dá para desfazer.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-redutor-que-volta-atras",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Um redutor que volta atrás",
            prompt:
              'A Jussara clicou em `sair` cedo demais. Escreva `comDesfazer(redutor)`, que recebe um redutor qualquer e devolve outro. O estado do novo tem a forma `{ agora, antes }`, em que `antes` é a lista dos estados anteriores, do mais antigo ao mais recente.\n- a ação `{ tipo: "desfazer" }` traz de volta o último de `antes` e o tira da lista\n- sem nada para desfazer, devolve o próprio estado, sem cópia\n- qualquer outra ação vai para o `redutor`, com `agora`. O resultado vira `agora`, e o antigo vai para o fim de `antes`\n- se o `redutor` devolve o mesmo objeto, nada aconteceu: devolva o próprio estado\n- nada do que foi recebido é alterado',
            setup: `const __ficar = (o) => { Object.freeze(o); for (const v of Object.values(o)) if (v && typeof v === "object") __ficar(v); return o; };
const __somar = (n, a) => (a.tipo === "somar" ? { valor: n.valor + a.quanto } : n);`,
            starter: `function rota(estado, acao) {
  switch (acao.tipo) {
    case "sair": {
      const [proxima, ...fila] = estado.fila;
      if (!proxima) return estado;
      return { fila, naRua: [...estado.naRua, proxima] };
    }
    default:
      return estado;
  }
}

function comDesfazer(redutor) {
  return (estado, acao) => {
    return { ...estado, agora: redutor(estado.agora, acao) };
  };
}

const passo = comDesfazer(rota);
let estado = { agora: { fila: ["Aroeira", "Ipê"], naRua: [] }, antes: [] };
estado = passo(estado, { tipo: "sair" });
estado = passo(estado, { tipo: "desfazer" });
console.log(estado);
`,
            solution: `function rota(estado, acao) {
  switch (acao.tipo) {
    case "sair": {
      const [proxima, ...fila] = estado.fila;
      if (!proxima) return estado;
      return { fila, naRua: [...estado.naRua, proxima] };
    }
    default:
      return estado;
  }
}

function comDesfazer(redutor) {
  return (estado, acao) => {
    const { agora, antes } = estado;
    if (acao.tipo === "desfazer") {
      if (antes.length === 0) return estado;
      return { agora: antes.at(-1), antes: antes.slice(0, -1) };
    }
    const depois = redutor(agora, acao);
    if (depois === agora) return estado;
    return { agora: depois, antes: [...antes, agora] };
  };
}

const passo = comDesfazer(rota);
let estado = { agora: { fila: ["Aroeira", "Ipê"], naRua: [] }, antes: [] };
estado = passo(estado, { tipo: "sair" });
estado = passo(estado, { tipo: "desfazer" });
console.log(estado);
`,
            tests: [
              {
                name: "uma ação muda `agora` e guarda o anterior",
                hint: "O estado que acabou de sair de cena vai para o fim de `antes`.",
                expr: `(() => { const p = comDesfazer(__somar); let e = { agora: { valor: 1 }, antes: [] }; e = p(e, { tipo: "somar", quanto: 4 }); e = p(e, { tipo: "somar", quanto: 10 }); return [e.agora.valor, e.antes.map((x) => x.valor)]; })()`,
                expect: "[15, [1, 5]]",
              },
              {
                name: "desfazer volta um passo por vez, do mais recente ao mais antigo",
                hint: "O último de `antes` volta a ser `agora` e sai da lista.",
                expr: `(() => { const p = comDesfazer(__somar); let e = { agora: { valor: 1 }, antes: [] }; const v = []; for (const quanto of [4, 10]) e = p(e, { tipo: "somar", quanto }); for (let i = 0; i < 2; i++) { e = p(e, { tipo: "desfazer" }); v.push([e.agora.valor, e.antes.length]); } return v; })()`,
                expect: "[[5, 1], [1, 0]]",
              },
              {
                name: "depois de desfazer, uma ação nova continua do ponto certo",
                expr: `(() => { const p = comDesfazer(__somar); let e = { agora: { valor: 1 }, antes: [] }; for (const a of [{ tipo: "somar", quanto: 4 }, { tipo: "desfazer" }, { tipo: "somar", quanto: 2 }]) e = p(e, a); return [e.agora.valor, e.antes.map((x) => x.valor)]; })()`,
                expect: "[3, [1]]",
              },
              {
                name: "sem nada para desfazer, volta o próprio estado",
                hint: "Confira o tamanho de `antes`. `[].at(-1)` é `undefined`.",
                expr: `(() => { const p = comDesfazer(__somar); const e = { agora: { valor: 1 }, antes: [] }; return p(e, { tipo: "desfazer" }) === e; })()`,
                expect: "true",
              },
              {
                name: "só fica fora da história a ação que devolve o mesmo objeto",
                hint: "Compare o que o `redutor` devolveu com `agora`, usando `===`.",
                expr: `(() => { const p = comDesfazer(__somar); const e = { agora: { valor: 1 }, antes: [{ valor: 0 }] }; return [p(e, { tipo: "outra" }) === e, p(e, { tipo: "somar", quanto: 0 }).antes.length]; })()`,
                expect: "[true, 2]",
              },
              {
                name: "nada é alterado: a mesma chamada, duas vezes, dá o mesmo resultado",
                hint: "`push` e `pop` mexem na lista de quem chamou. `slice` e `[...lista]` copiam.",
                expr: `(() => { const p = comDesfazer(__somar); const e = __ficar({ agora: { valor: 5 }, antes: [{ valor: 1 }] }); const s = { tipo: "somar", quanto: 2 }; const d = { tipo: "desfazer" }; return [p(e, s), p(e, s), p(e, d), p(e, d)].map((x) => [x.agora.valor, x.antes.length]); })()`,
                expect: "[[7, 2], [7, 2], [1, 0], [1, 0]]",
              },
            ],
            hints: [
              "São três saídas: desfazer com história, desfazer sem história e o resto.",
              "Para desfazer: `{ agora: antes.at(-1), antes: antes.slice(0, -1) }`.",
              "No resto, guarde `const depois = redutor(agora, acao)`, compare com `agora` e, se mudou, devolva `{ agora: depois, antes: [...antes, agora] }`.",
            ],
            explain:
              "O `comDesfazer` não sabe nada sobre ruas, e serve para qualquer redutor puro. Com `useReducer(comDesfazer(rota), …)` definido fora do componente, o botão `Desfazer` sai de graça. Um limite honesto: isso volta o que está na tela. Se a saída já foi avisada ao servidor, desfazer precisa de um pedido também.",
          },
        },
      ],
    },
    {
      id: "ligar-e-desligar",
      title: "Ligar e desligar",
      covers: ["fe-estado-e-efeitos--efeito-sincroniza"],
      blocks: [
        {
          k: "texto",
          text: "O efeito existe para uma coisa: manter algo de fora do React em dia com o que está na tela. Uma conexão, um cronômetro, um mapa, um ouvinte na janela. Se você não consegue completar a frase `sincroniza com…`, desconfie.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Um cronômetro que não fica para trás",
          code: `function Espera({ desde }: { desde: number }) {
  const [agora, setAgora] = useState(desde);

  // sincroniza com o relógio do navegador
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>Esperando há {Math.round((agora - desde) / 1000)} s</p>;
}`,
          notes: [
            {
              from: 7,
              text: "Sem esta linha, o intervalo continua vivo depois que a tela some. Abra a conversa sete vezes, e são sete relógios batendo.",
            },
            {
              from: 10,
              text: "O tempo de espera é uma conta. O estado guarda só a hora, que vem de fora.",
            },
          ],
        },
        {
          k: "texto",
          text: "Tudo o que liga precisa desligar. A função que o efeito devolve é a limpeza, e o React a chama antes de rodar o efeito outra vez e quando a peça sai da tela. A limpeza enxerga os valores da renderização em que nasceu: depois de trocar para a Rose, a que roda ainda sabe que a linha era do Dinho.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-dinho-para-a-rose",
            kind: "ordenar",
            level: "pratica",
            title: "Do Dinho para a Rose",
            prompt:
              "A conversa com o Dinho está aberta. O efeito dela liga a linha, devolve a função que desliga e tem `[nome]` na lista. Ponha em ordem o que acontece quando a Jussara escolhe a Rose.",
            items: [
              "O clique pede um estado novo, com o nome da Rose",
              "O React chama `Conversa` com a prop nova",
              "O título da conversa muda no DOM",
              "A limpeza desliga a linha do Dinho",
              "O efeito liga a linha da Rose",
            ],
            hints: [
              "Efeito vem depois da tela, e a limpeza faz parte do efeito.",
              "Antes de ligar a nova, a antiga precisa sair.",
            ],
            explain:
              "Rodei esta troca no React 19.3 com uma anotação em cada etapa, e a ordem foi esta. Quando a limpeza roda, o título já diz Rose, mas a variável `nome` dentro dela ainda é Dinho. Por isso ela desliga a linha certa.",
          },
        },
        {
          k: "texto",
          text: "No desenvolvimento, o `StrictMode` faz mais uma coisa: ao montar um componente, ele liga, desliga e liga de novo. Está perguntando se a sua limpeza funciona. Se sobram duas conexões, falta desligar. O truque do comentário `não mexer` é uma variável que barra a segunda vez. Ele cala a pergunta, e a conexão sobra do mesmo jeito quando a Jussara troca de conversa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "uma-linha-por-vez",
            kind: "web",
            level: "pratica",
            title: "Uma linha por vez",
            prompt:
              "`conectar(nome, aoReceber)` abre uma linha e devolve um objeto com `desligar()`. Troque de conversa na prévia e olhe `Linhas abertas agora`. Conserte o efeito de `Conversa`:\n- a linha aberta é sempre a da pessoa que está na tela, e só ela\n- ao fechar a conversa, não sobra nenhuma\n- escrever a resposta não desliga nem liga nada\n- todo recado que chega entra no fim da lista, sem apagar os outros\n\nEsta miniatura também liga, desliga e liga quando a conversa abre, como o `StrictMode`.",
            editable: ["js"],
            starter: {
              html: CONVERSA_HTML,
              css: CSS,
              js: CONVERSA_JS.replace(
                `    const linha = conectar(nome, (texto) => {
      setRecebidas((antes) => [...antes, nome + ": " + texto]);
    });
    return () => linha.desligar();
  }, [nome]);`,
                `    conectar(nome, (texto) => {
      setRecebidas([...recebidas, nome + ": " + texto]);
    });
  });`,
              ),
            },
            solution: { html: CONVERSA_HTML, css: CSS, js: CONVERSA_JS },
            tests: [
              {
                name: "ao abrir, uma linha só, a do Dinho",
                hint: "A miniatura liga, desliga e liga. O que o efeito devolve para desligar?",
                check:
                  "await wait(20); return central.linhas.length === 1 && central.linhas[0].nome === 'Dinho'",
              },
              {
                name: "trocar de conversa troca a linha",
                hint: "O efeito precisa rodar de novo quando `nome` muda.",
                check:
                  "await wait(20); await click('#rose'); await wait(20); const a = central.linhas.map((l) => l.nome).join(); await click('#dinho'); await wait(20); return a === 'Rose' && central.linhas.map((l) => l.nome).join() === 'Dinho'",
              },
              {
                name: "fechar não deixa linha aberta, e abrir de novo funciona",
                hint: "A função devolvida pelo efeito também roda quando a conversa sai da tela.",
                check:
                  "await wait(20); await click('#fechar'); await wait(20); const a = central.linhas.length; await click('#rose'); await wait(20); return a === 0 && central.linhas.map((l) => l.nome).join() === 'Rose'",
              },
              {
                name: "escrever a resposta não mexe na linha",
                hint: "Sem a lista de dependências, o efeito roda a cada renderização.",
                check:
                  "await wait(20); const antes = central.ligacoes; await type('#rascunho', 'já estou indo'); await wait(20); return central.ligacoes === antes && $('#rascunho').value === 'já estou indo'",
              },
              {
                name: "todos os recados aparecem, na ordem, sem apagar os anteriores",
                hint: "O efeito nasceu quando a lista estava vazia, e a fotografia dele não muda. Some à lista atual com a forma de função.",
                check:
                  "await wait(20); falar('Dinho', 'cheguei'); falar('Dinho', 'ninguém atende'); await wait(20); falar('Dinho', 'deixei na portaria'); await wait(20); return $$('li').map(textOf).join('|') === 'Dinho: cheguei|Dinho: ninguém atende|Dinho: deixei na portaria'",
              },
              {
                name: "depois da troca, só a Rose entra, e o que já tinha chegado fica",
                check:
                  "await wait(20); falar('Dinho', 'cheguei'); await wait(20); await click('#rose'); await wait(20); falar('Dinho', 'alô?'); falar('Rose', 'pneu furou'); await wait(20); return $$('li').map(textOf).join('|') === 'Dinho: cheguei|Rose: pneu furou'",
              },
            ],
            hints: [
              "São três consertos: guardar o que `conectar` devolve, devolver a limpeza e preencher a lista no fim.",
              "Limpeza: `return () => linha.desligar();`. Lista: só o que muda e o efeito usa.",
              "Dentro do aviso, `setRecebidas((antes) => [...antes, …])`. Assim `recebidas` sai do efeito e não precisa entrar na lista.",
            ],
            explain:
              "Se `recebidas` entrasse na lista de dependências, os recados apareceriam, e cada um deles desligaria e ligaria a linha. A forma de função tira o valor de dentro do efeito, e sobra o que de fato decide a conexão: com quem ela fala.",
          },
        },
      ],
    },
    {
      id: "quase-sempre-e-outra-coisa",
      title: "Quase sempre é outra coisa",
      covers: ["fe-estado-e-efeitos--quando-nao-e-efeito"],
      blocks: [
        {
          k: "texto",
          text: "A maior parte dos efeitos que sobram em código gerado faz um trabalho que tem lugar melhor. A pergunta que separa os casos é por que aquele código roda. Porque a pessoa clicou? Porque um valor mudou? Ou porque a tela está aberta?",
        },
        {
          k: "tabela",
          caption: "O que o efeito faz e para onde ele vai",
          head: ["O efeito…", "O lugar dele"],
          rows: [
            ["calcula um valor a partir de outros", "no corpo do componente, como conta"],
            ["envia algo porque a pessoa clicou", "na função do clique"],
            [
              "avisa o pai que o estado mudou",
              "na mesma função que mudou o estado, ou o estado sobe para o pai",
            ],
            ["apaga os campos quando troca o cliente", "numa `key` com o id do cliente"],
            [
              "muda um estado que dispara outro efeito",
              "numa função só, que calcula tudo de uma vez",
            ],
          ],
        },
        {
          k: "comparacao",
          left: {
            title: "Uma corrente de efeitos",
            verdict: "evite",
            text: "Um clique vira três renderizações, e só quem lê tudo descobre a ordem.",
            code: {
              lang: "ts",
              code: `useEffect(() => {
  if (entregue) setFeitas((n) => n + 1);
}, [entregue]);

useEffect(() => {
  if (feitas === rota.length) setTela("fim");
}, [feitas, rota.length]);`,
            },
          },
          right: {
            title: "Uma função só",
            verdict: "prefira",
            text: "O clique conta a história inteira, de cima para baixo, e a tela muda uma vez.",
            code: {
              lang: "ts",
              code: `function aoEntregar() {
  const novas = feitas + 1;
  setFeitas(novas);
  if (novas === rota.length) setTela("fim");
}`,
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-efeitos-a-mais",
            kind: "achar-linha",
            level: "pratica",
            title: "Três efeitos a mais",
            prompt:
              "Estes são os cinco efeitos da tela da Jussara. Dois sincronizam com algo de fora e ficam. Marque as três linhas em que começa um efeito que deveria sair.",
            lang: "ts",
            code: `function Central({ entregas, conversa, busca, aoMudarTotal }: Props) {
  const [visiveis, setVisiveis] = useState(entregas);
  const [pedida, setPedida] = useState<string | null>(null);
  const campo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setVisiveis(entregas.filter((entrega) => entrega.rua.includes(busca)));
  }, [entregas, busca]);

  useEffect(() => {
    const linha = conectar(conversa.nome);
    return () => linha.desligar();
  }, [conversa.nome]);

  useEffect(() => {
    if (pedida !== null) registrarSaida(pedida);
  }, [pedida]);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "/") campo.current?.focus();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, []);

  useEffect(() => {
    aoMudarTotal(visiveis.length);
  }, [visiveis, aoMudarTotal]);

  return <Lista itens={visiveis} campo={campo} aoSair={setPedida} />;
}`,
            lines: [6, 15, 27],
            hints: [
              "Complete a frase `sincroniza com…` para cada um. A resposta precisa ser algo que o React não controla.",
              "Dois têm limpeza, e desligam o que ligaram. Olhe para os outros.",
            ],
            explain:
              "O primeiro é uma conta. O terceiro manda um pedido porque alguém clicou: ponha `registrarSaida(id)` em `aoSair`, e some um defeito escondido: dois pedidos seguidos para a mesma entrega não mudam `pedida`, e o segundo nunca sairia. O último avisa o pai de algo que o pai consegue calcular, já que é dele que vêm `entregas` e `busca`. A resposta da abertura é dois.",
          },
        },
      ],
    },
    {
      id: "dependencias-honestas",
      title: "Dependências honestas",
      covers: ["fe-estado-e-efeitos--dependencias-honestas"],
      blocks: [
        {
          k: "texto",
          text: "A lista no fim do efeito não é um controle de quando rodar. Ela declara o que o efeito lê: props, estado e o que foi criado no corpo do componente. O React compara item por item com `Object.is`. Se falta um, o efeito segue com o valor velho, e a regra de lint avisa. Um cronômetro que soma `segundos + 1` com a lista vazia para no 1: a função foi criada quando `segundos` era 0, e repete essa conta para sempre. Desligar a regra guarda o defeito e joga fora o aviso.",
        },
        {
          k: "texto",
          text: "Quando a lista incomoda, mude o código, e não a lista. Um objeto criado a cada renderização é sempre novo: crie-o dentro do efeito ou dependa dos campos dele. Um estado lido só para somar sai com a forma de função. E às vezes o efeito precisa ler algo que não deve religar nada.",
        },
        {
          k: "texto",
          text: "É o caso do modo silencioso. O recado que chega toca um som, a menos que ela tenha silenciado. Se `silencioso` entra na lista, cada toque no botão derruba a conexão. Para isso existe o `useEffectEvent`, desde o React 19.2: a função que ele devolve enxerga sempre o valor atual e fica fora da lista. Ela só pode ser chamada de dentro de um efeito, e não serve para esconder uma dependência que deveria religar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-som-e-a-linha",
            kind: "lacunas",
            level: "pratica",
            title: "O som e a linha",
            prompt:
              "Complete a conversa. Trocar de pessoa desliga uma linha e liga a outra. Ligar o modo silencioso não mexe na linha, e o próximo recado já respeita a escolha.",
            lang: "ts",
            template: `function Conversa({ nome, silencioso }: { nome: string; silencioso: boolean }) {
  const aoReceber = {{1}}((texto: string) => {
    mostrarAviso(texto);
    if (!{{2}}) tocarSom();
  });

  useEffect(() => {
    const linha = conectar(nome, (texto) => {{3}}(texto));
    {{4}} () => linha.desligar();
  }, [{{5}}]);

  return <h2>{nome}</h2>;
}`,
            blanks: [
              { accept: ["useEffectEvent", "React.useEffectEvent"] },
              { accept: ["silencioso"] },
              { accept: ["aoReceber"] },
              { accept: ["return"] },
              { accept: ["nome"] },
            ],
            hints: [
              "A primeira é o hook que separa o trecho que lê o valor mais recente.",
              "A quarta entrega a limpeza ao React.",
              "Na lista entra só o que, ao mudar, deve trocar de linha.",
            ],
            explain:
              "`aoReceber` ficou fora da lista porque a documentação manda: a identidade dela muda a cada renderização, de propósito. A pergunta que decide é a mesma de antes: se este valor mudar, a conexão precisa ser refeita? Nome, sim. Som, não.",
          },
        },
      ],
    },
    {
      id: "buscar-lembrar-e-escutar",
      title: "Buscar, lembrar e escutar",
      covers: [
        "fe-estado-e-efeitos--buscar-dentro-do-efeito",
        "fe-estado-e-efeitos--ref-e-fonte-externa",
      ],
      blocks: [
        {
          k: "texto",
          text: "Buscar dados num efeito funciona, e a documentação do React lista o preço. O efeito não roda no servidor, então o primeiro HTML chega sem dado nenhum. Um componente só começa a buscar depois que o de cima terminou. Nada fica guardado para a volta. E as respostas fora de ordem, que você tratou na busca da loja de tintas, voltam a ser problema seu.",
        },
        {
          k: "texto",
          text: "Por isso ele é o último da fila. Primeiro, o servidor: na próxima aula, a página busca o dado e entrega pronto, ou entrega a promessa, e o componente a lê com `use` dentro de um `<Suspense>`, que mostra um aviso enquanto ela não chega. Depois, uma biblioteca de cache. Se nenhum couber, busque no efeito e cancele o pedido na limpeza com o `AbortController`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ficha-do-cliente",
            kind: "quiz",
            level: "pratica",
            title: "A ficha do cliente",
            prompt:
              "O projeto não tem servidor próprio nem biblioteca de dados. A ficha busca o cliente num efeito com `[clienteId]` na lista. Quem passa rápido por três clientes às vezes vê o nome do segundo na ficha do terceiro. O que conserta a causa?",
            options: [
              {
                text: "Devolver do efeito uma função que cancela o pedido daquele cliente",
                correct: true,
                feedback:
                  "A limpeza roda antes do próximo efeito. O pedido do segundo cliente é interrompido, e a resposta dele não chega ao estado.",
              },
              {
                text: "Esvaziar a lista de dependências, para o efeito rodar uma vez só na vida",
                correct: false,
                feedback:
                  "Aí a ficha fica presa no primeiro cliente, e o lint avisa que falta `clienteId`.",
              },
              {
                text: "Guardar numa ref que o efeito já rodou e sair cedo na segunda vez",
                correct: false,
                feedback:
                  "Barra também o terceiro cliente. É o truque que esconde o `StrictMode` e quebra a troca.",
              },
              {
                text: "Mostrar `Carregando…` sempre que `clienteId` mudar, até vir resposta",
                correct: false,
                feedback:
                  "Ajuda quem espera, mas a primeira resposta a chegar pode ser a errada, e ela substitui o aviso.",
              },
            ],
            hints: [
              "O defeito precisa de duas respostas vivas ao mesmo tempo. Qual opção deixa só uma?",
            ],
            explain:
              "O cancelamento na limpeza resolve a corrida. A tela vazia no começo, a espera em cascata e a falta de cache continuam lá. Se aparecer uma segunda tela com o mesmo cliente, é hora de uma biblioteca de dados.",
          },
        },
        {
          k: "texto",
          text: "Sobram duas ferramentas. `useRef` guarda algo entre renderizações sem pedir outra: o número de um cronômetro ou um elemento do DOM para receber foco. Leia e escreva `ref.current` em cliques e efeitos. Durante a renderização, não: a tela passaria a depender de um valor que muda sem avisar ninguém.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Escutar uma fonte de fora: a conexão do navegador",
          code: `function assinar(avisar: () => void) {
  window.addEventListener("online", avisar);
  window.addEventListener("offline", avisar);
  return () => {
    window.removeEventListener("online", avisar);
    window.removeEventListener("offline", avisar);
  };
}

function useConectado() {
  return useSyncExternalStore(
    assinar,
    () => navigator.onLine,
    () => true,
  );
}`,
          notes: [
            {
              from: 1,
              text: "Fora do componente, para ser sempre a mesma função. Senão o React assina de novo a cada renderização.",
            },
            { from: 13, text: "O valor de agora. Enquanto nada muda, precisa ser o mesmo." },
            {
              from: 14,
              text: "O valor usado no HTML do servidor, onde `navigator.onLine` não vale.",
            },
          ],
        },
        {
          k: "texto",
          text: "Um hook seu é uma função cujo nome começa com `use` e que chama outros hooks. `useConectado` faz o que um efeito com `useState` faria, com uma garantia a mais: numa mesma tela, todos os componentes que o usam veem o mesmo valor.",
        },
      ],
    },
  ],
  challenge: {
    id: "o-painel-enxuto",
    kind: "codigo",
    runtime: "js",
    level: "desafio",
    title: "O painel enxuto",
    prompt:
      "Reescreva `Painel` com o mínimo de estado e de efeitos. Aqui não há tela: em vez de JSX, ele devolve um objeto, e `abrir(Painel, props)` guarda em `tela.fotos` o que cada renderização devolveu. `tela.mudar(props)` troca as props. A `busca` vem da URL, por prop.\n1. `lista` traz as entregas cujo `cliente` contém a `busca`, sem diferenciar maiúscula, da que tem mais `volumes` para a que tem menos.\n2. `total` é a soma dos `volumes` da `lista`.\n3. `escolher(id)` marca uma entrega, e `escolhida` é ela como está agora em `entregas`, mesmo que a busca a esconda. Sem escolha, ou se ela sumiu, é `null`.\n4. Nenhuma foto mostra `lista` ou `total` de uma busca ou de entregas antigas, e mudar uma prop rende uma foto só.\n5. `minutos` começa em 0 e soma 1 a cada aviso do relógio. `relogio.ligar(aoPassar)` devolve a função que desliga.\n6. Há sempre um relógio ligado enquanto o painel está aberto e nenhum depois. Só a chegada de outro `relogio` faz religar.\n7. A lista `entregas` recebida não muda de ordem.",
    setup: HOOKS,
    starter: `function Painel({ entregas, busca, relogio }) {
  const [lista, setLista] = useState([]);
  const [total, setTotal] = useState(0);
  const [escolhida, setEscolhida] = useState(null);
  const [minutos, setMinutos] = useState(0);

  useEffect(() => {
    setLista(entregas.filter((entrega) => entrega.cliente.includes(busca)));
  }, [entregas, busca]);

  useEffect(() => {
    setTotal(lista.reduce((soma, entrega) => soma + entrega.volumes, 0));
  }, [lista]);

  useEffect(() => {
    relogio.ligar(() => setMinutos(minutos + 1));
  }, []);

  const escolher = (id) => setEscolhida(entregas.find((entrega) => entrega.id === id));
  return { lista, total, escolhida, minutos, escolher };
}

const tela = abrir(Painel, { entregas: ENTREGAS, busca: "", relogio });
tela.mudar({ busca: "ana" });
console.log(tela.fotos.map((foto) => foto.lista.length + " entregas, " + foto.total + " volumes"));
`,
    solution: PAINEL,
    tests: [
      {
        name: "filtra sem olhar maiúsculas, ordena por volumes e soma o que ficou",
        hint: "Compare os dois textos em minúsculas. O total é da lista filtrada.",
        expr: `(() => { const t = abrir(Painel, __base({ busca: "ANA" })); const a = [__ids(t.foto.lista), t.foto.total]; t.mudar({ busca: "" }); const b = [__ids(t.foto.lista), t.foto.total]; t.mudar({ busca: "zz" }); return [a, b, [__ids(t.foto.lista), t.foto.total]]; })()`,
        expect: `[["bc", 13], ["bca", 15], ["", 0]]`,
      },
      {
        name: "nenhuma foto mostra lista ou total antigos",
        hint: "Um estado preenchido por efeito chega uma renderização atrasado. Calcule no corpo do componente.",
        expr: `(() => { const t = abrir(Painel, __base()); t.mudar({ busca: "ana" }); t.mudar({ entregas: [{ id: "z", cliente: "Diana", volumes: 1 }, ...ENTREGAS] }); return __erradas(t); })()`,
        expect: "0",
      },
      {
        name: "cada mudança de prop rende uma foto só",
        hint: "Se há uma segunda, algum efeito está pedindo outro estado.",
        expr: `(() => { const t = abrir(Painel, __base()); const n = [t.fotos.length]; for (const busca of ["a", "an", "ana"]) { t.mudar({ busca }); n.push(t.fotos.length); } return n.map((x) => x - n[0]); })()`,
        expect: "[0, 1, 2, 3]",
      },
      {
        name: "a escolhida acompanha a lista, mesmo escondida pela busca",
        hint: "Guarde o id e procure em `entregas` a cada renderização.",
        expr: `(() => { const t = abrir(Painel, __base()); const a = t.foto.escolhida; t.foto.escolher("b"); const b = t.foto.escolhida?.volumes; t.mudar({ busca: "padaria" }); const c = t.foto.escolhida?.id; t.mudar({ entregas: ENTREGAS.map((e) => (e.id === "b" ? { ...e, volumes: 1 } : e)) }); const d = t.foto.escolhida?.volumes; t.foto.escolher("c"); return [a, b, c, d, t.foto.escolhida?.id]; })()`,
        expect: `[null, 9, "b", 1, "c"]`,
      },
      {
        name: "se a escolhida sai da lista, vira `null`",
        hint: "`find` devolve `undefined` quando não acha.",
        expr: `(() => { const t = abrir(Painel, __base()); t.foto.escolher("b"); t.mudar({ entregas: ENTREGAS.filter((e) => e.id !== "b") }); const a = t.foto.escolhida; t.mudar({ entregas: ENTREGAS }); return a; })()`,
        expect: "null",
      },
      {
        name: "os minutos contam um por aviso",
        hint: "O aviso nasceu quando `minutos` era 0, e a fotografia dele não muda. Some com a forma de função.",
        expr: `(() => { const r = novoRelogio(); const t = abrir(Painel, __base({ relogio: r })); const v = [t.foto.minutos]; for (let i = 0; i < 3; i++) { r.passar(); v.push(t.foto.minutos); } return v; })()`,
        expect: "[0, 1, 2, 3]",
      },
      {
        name: "um relógio ligado enquanto aberto, nenhum depois",
        hint: "O efeito devolve a função que desliga. Ao abrir, ele liga, desliga e liga, como no `StrictMode`.",
        expr: `(() => { const r = novoRelogio(); const t = abrir(Painel, __base({ relogio: r })); const a = r.abertos(); t.fechar(); return [a, r.abertos()]; })()`,
        expect: "[1, 0]",
      },
      {
        name: "busca, escolha e minuto não religam; outro relógio, sim",
        hint: "Na lista do efeito entra só o que, ao mudar, pede outra ligação.",
        expr: `(() => { const r = novoRelogio(), s = novoRelogio(); const t = abrir(Painel, __base({ relogio: r })); const antes = r.ligacoes; t.mudar({ busca: "ana" }); t.foto.escolher("b"); r.passar(); const igual = r.ligacoes === antes; t.mudar({ relogio: s }); s.passar(); r.passar(); return [igual, r.abertos(), s.abertos(), t.foto.minutos]; })()`,
        expect: "[true, 0, 1, 2]",
      },
      {
        name: "a lista recebida não muda de ordem",
        hint: "`sort` ordena no lugar. `toSorted` devolve uma cópia.",
        expr: `(() => { const entregas = [...ENTREGAS]; abrir(Painel, __base({ entregas })); return __ids(entregas); })()`,
        expect: `"abc"`,
      },
    ],
    hints: [
      "Risque o que é conta: `lista`, `total` e `escolhida`. Sobram dois estados: o id escolhido e os minutos.",
      "O único efeito que sincroniza com algo de fora é o do relógio: `useEffect(() => relogio.ligar(…), [relogio])`. Como `ligar` devolve a função que desliga, a seta já entrega a limpeza.",
      "`entregas.find((e) => e.id === escolhidaId) ?? null`, `toSorted((a, b) => b.volumes - a.volumes)` e `setMinutos((m) => m + 1)`.",
    ],
    explain:
      "De quatro estados e três efeitos sobraram dois e um. O que mais mudou foi a quantidade de telas erradas que a pessoa pode ver: zero, porque não existe mais uma segunda cópia para ficar atrasada. No seu projeto, faça a mesma conta com o Profiler aberto: grave a digitação de uma palavra antes e depois, e compare quantas renderizações cada letra provoca.",
  },
  recap: [
    "Se dá para calcular, não é estado. Da escolha, guarde o id.",
    "Filtro na URL, rascunho no componente, dado do servidor num cache, tema em contexto.",
    "Redutor é uma função pura: dá para testar sem tela e até para desfazer.",
    "Efeito sincroniza com algo de fora do React, e o que ele liga ele desliga.",
    "Consequência de clique vai no clique. Zerar campos se faz com `key`.",
    "A lista de dependências diz o que o efeito lê. Se ela incomoda, mude o código.",
  ],
};
