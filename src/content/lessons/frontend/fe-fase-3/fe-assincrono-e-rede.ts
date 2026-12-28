import type { Lesson } from "@/domain/lesson";

const BUSCA_CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 1.5rem 1rem 1.5rem 1.75rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #1c1917;
  background: linear-gradient(90deg, #0369a1 0 0.75rem, #fafaf9 0.75rem);
}
main {
  max-width: 30rem;
  margin-inline: auto;
}
h1 {
  margin: 0 0 1rem;
  line-height: 1.1;
}
label {
  font-weight: 700;
}
#termo {
  display: block;
  width: 100%;
  margin-top: 0.25rem;
  padding: 0.75rem;
  border: 2px solid #1c1917;
  border-radius: 0.5rem;
  font: inherit;
  background: #fff;
}
#aviso {
  min-height: 1.5rem;
  margin: 0.75rem 0;
}
ul {
  margin: 0 0 1rem;
  padding: 0;
  list-style: none;
}
li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #a8a29e;
}
button {
  min-height: 44px;
  padding: 0 1rem;
  border: 0;
  border-radius: 0.5rem;
  font: inherit;
  font-weight: 700;
  color: #fff;
  background: #0369a1;
}
.teste {
  display: block;
  margin-top: 1.5rem;
  font-weight: 400;
}
:focus-visible {
  outline: 3px solid #c2410c;
  outline-offset: 2px;
}
`;

const BUSCA_HTML = `<main>
  <h1>Casa das Tintas</h1>
  <label>O que você procura?
    <input id="termo" autocomplete="off">
  </label>
  <p id="aviso" role="status"></p>
  <ul id="lista"></ul>
  <button type="button" id="de-novo" hidden>Tentar de novo</button>
  <label class="teste"><input type="checkbox" id="queda"> Derrubar o servidor</label>
</main>

<script>
  // Servidor de mentira. \`azul\` acha muita coisa e demora; o resto volta logo.
  const servidor = {
    pedidos: 0,
    interrompidos: 0,
    nomes: [
      "Azul-celeste fosco",
      "Azul-marinho brilhante",
      "Azulejo branco",
      "Azulejo português",
      "Rejunte para azulejo",
      "Verde-musgo",
    ],
    buscar(termo, { signal } = {}) {
      servidor.pedidos++;
      return new Promise((resolver, recusar) => {
        const responder = () => {
          relogio = 0;
          if (document.querySelector("#queda").checked) {
            recusar(new TypeError("Failed to fetch"));
          } else {
            const achou = (nome) => nome.toLowerCase().includes(termo.toLowerCase());
            resolver(servidor.nomes.filter(achou));
          }
        };
        let relogio = setTimeout(responder, termo === "azul" ? 140 : 20);
        const parar = () => {
          if (relogio === 0) return; // já tinha respondido
          clearTimeout(relogio);
          servidor.interrompidos++;
          recusar(signal.reason);
        };
        if (signal?.aborted) parar();
        else signal?.addEventListener("abort", parar);
      });
    },
  };
</script>
`;

export const lesson: Lesson = {
  topicId: "fe-assincrono-e-rede",
  opening:
    "Na loja de tintas, o balconista digita `azul`, continua até `azulejo` e vende uma lata de tinta de parede. A tela mostrava `azulejo` no campo e tinta azul na lista. No computador de quem programou, isso nunca aconteceu. A busca por `azul` achou centenas de produtos e demorou; a de `azulejo` achou três e voltou antes. Que linha deixou a resposta velha ganhar da nova?",
  goal: "No fim você prevê a ordem em que o código assíncrono roda, faz pedidos ao mesmo tempo, trata 404, corpo quebrado, prazo e cancelamento como casos diferentes, lê uma resposta em pedaços e monta uma busca que nunca mostra o resultado errado.",
  chapters: [
    {
      id: "uma-tarefa-por-vez",
      title: "Uma tarefa por vez",
      covers: ["fe-assincrono-e-rede--laco-de-eventos"],
      blocks: [
        {
          k: "texto",
          text: "O JavaScript da página faz uma coisa por vez. Cada clique, cada resposta que chega e cada cronômetro vencido vira uma tarefa numa fila, e a tarefa que começou vai até o fim sem ser interrompida. O nome desse rodízio é laço de eventos. Uma conta de meio segundo ocupa a vez inteira, e o clique, a digitação e a rolagem esperam atrás dela.",
        },
        {
          k: "texto",
          text: "Uma promessa representa um valor que ainda não chegou. Quando ela se resolve, o que vem depois do `await` ou dentro do `.then` não entra no fim dessa fila: vai para uma fila expressa, a das microtarefas, que se esvazia inteira assim que a tarefa atual termina. Só então o navegador tem chance de pintar e de pegar a próxima tarefa.",
        },
        {
          k: "texto",
          text: "Por isso `async` não quer dizer em paralelo. O `await` devolve a vez enquanto você espera alguém de fora: a rede, o disco, o relógio. Uma conta sua, dentro de uma função `async`, continua ocupando a página até acabar.",
        },
        {
          k: "diagrama",
          caption: "Uma volta do laço de eventos.",
          diagram: {
            type: "ciclo",
            steps: [
              { label: "Uma tarefa", text: "um clique, um cronômetro, até o fim" },
              { label: "Todas as microtarefas", text: "o que vem depois de cada `await`" },
              { label: "Talvez pintar", text: "se a tela mudou e for hora" },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ordem-do-clique",
            kind: "prever",
            level: "aquecimento",
            title: "A ordem do clique",
            prompt:
              "Escreva as seis linhas na ordem em que aparecem. Uma função `async` roda como qualquer outra até o primeiro `await`, e ali devolve a vez.",
            lang: "js",
            code: `console.log("clique");

setTimeout(() => console.log("cronômetro"), 0);

Promise.resolve().then(() => console.log("promessa"));

async function buscar() {
  console.log("começou a busca");
  await null;
  console.log("voltou da espera");
}
buscar();

console.log("fim do clique");`,
            accept: [
              "clique\ncomeçou a busca\nfim do clique\npromessa\nvoltou da espera\ncronômetro",
            ],
            hints: [
              "Primeiro ache o que roda sem esperar nada, de cima para baixo. A chamada de `buscar()` entra nisso, até o `await`.",
              "Duas linhas foram para a fila expressa, na ordem em que pediram. Uma foi para a fila comum.",
            ],
            explain:
              "O zero do `setTimeout` quer dizer assim que houver vez: duas microtarefas passaram na frente. Uma consequência prática: escrever `Buscando…` na tela e em seguida fazer uma conta longa não mostra nada, porque a pintura só vem depois da conta. Divida o trabalho em pedaços com `setTimeout`, ou leve a conta para um Web Worker.",
          },
        },
      ],
    },
    {
      id: "esperar-junto",
      title: "Esperar em fila ou esperar junto",
      covers: ["fe-assincrono-e-rede--promessas-e-concorrencia"],
      blocks: [
        {
          k: "texto",
          text: "O painel do gerente mostra estoque, preços e pedidos do dia. Três `await`, um embaixo do outro, somam as três esperas, embora nenhum pedido dependa do anterior. O pedido parte quando você chama a função, e o `await` só espera por ele. Chame todas e espere depois.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "A mesma espera, contada de dois jeitos",
          code: `const pedir = (nome, ms) =>
  new Promise((resolver) => setTimeout(() => resolver(nome), ms));

let inicio = Date.now();
await pedir("estoque", 300);
await pedir("preços", 200);
console.log("em fila:", Date.now() - inicio);

inicio = Date.now();
const juntos = await Promise.all([pedir("estoque", 300), pedir("preços", 200)]);
console.log("juntos:", Date.now() - inicio, juntos);`,
          notes: [
            {
              from: 10,
              text: "Os dois já saíram quando o `await` começa. A espera é a do mais lento.",
            },
            {
              from: 11,
              text: "A lista vem na ordem em que você pediu, mesmo que as respostas cheguem em outra. No navegador, some um ou dois milissegundos.",
            },
          ],
          output: "em fila: 500\njuntos: 300 [ 'estoque', 'preços' ]",
        },
        {
          k: "tabela",
          caption: "Quatro jeitos de juntar promessas",
          head: ["Função", "Termina quando", "Se uma falha"],
          rows: [
            ["`Promise.all`", "todas deram certo", "falha na hora, e você perde as outras"],
            [
              "`Promise.allSettled`",
              "todas terminaram",
              "conta quem deu certo e quem falhou, uma por uma",
            ],
            ["`Promise.any`", "a primeira deu certo", "continua, até todas falharem"],
            ["`Promise.race`", "a primeira terminou, bem ou mal", "falha, se ela foi a primeira"],
          ],
        },
        {
          k: "texto",
          text: "`all` serve quando faltar um pedaço inutiliza o resto. Num painel, preço fora do ar não deveria esconder o estoque: é caso de `allSettled`. Nenhuma dessas funções cancela as outras promessas. Elas param de olhar, e os pedidos continuam correndo.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O `await` que faltou",
          text: 'Com `try { salvar(); avisar("Salvo!"); }`, sem `await`, a tela diz `Salvo!` antes de qualquer resposta. E, se `salvar` falhar, o `catch` logo abaixo não vê: a promessa foi rejeitada depois que o `try` já tinha acabado. O erro só aparece no console, como rejeição sem tratamento. Toda promessa precisa de alguém que espere por ela ou de um `.catch`.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-painel-do-gerente",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "O painel do gerente",
            prompt:
              "`carregarPainel(buscas)` recebe uma lista de funções. Cada uma, quando chamada, faz um pedido e devolve uma promessa. Reescreva para que:\n- todos os pedidos saiam ao mesmo tempo\n- o resultado seja uma lista, na ordem de `buscas`\n- quem deu certo vire `{ ok: true, dado }`\n- quem falhou vire `{ ok: false, motivo }`, com a mensagem do erro, sem derrubar os outros\n\nO relógio daqui é acelerado: um segundo de espera passa na hora.",
            setup: `const __busca = (ms, valor) => () => new Promise((ok, falha) =>
  setTimeout(() => (valor instanceof Error ? falha(valor) : ok(valor)), ms));
const __ver = (lista) => lista.map((r) => (r.ok === true ? r.dado : r.ok === false ? "falhou: " + r.motivo : "?"));`,
            starter: `async function carregarPainel(buscas) {
  const partes = [];
  for (const buscar of buscas) {
    const dado = await buscar();
    partes.push({ ok: true, dado });
  }
  return partes;
}

const demora = (ms, dado) => () =>
  new Promise((resolver) => setTimeout(() => resolver(dado), ms));

console.log(await carregarPainel([demora(300, "estoque"), demora(200, "preços")]));
`,
            solution: `async function carregarPainel(buscas) {
  const fins = await Promise.allSettled(buscas.map((buscar) => buscar()));
  return fins.map((fim) =>
    fim.status === "fulfilled"
      ? { ok: true, dado: fim.value }
      : { ok: false, motivo: fim.reason.message },
  );
}

const demora = (ms, dado) => () =>
  new Promise((resolver) => setTimeout(() => resolver(dado), ms));

console.log(await carregarPainel([demora(300, "estoque"), demora(200, "preços")]));
`,
            tests: [
              {
                name: "a lista sai na ordem dos pedidos, e não na de chegada",
                hint: "Quem termina primeiro não pode entrar primeiro na lista.",
                expr: `__ver(await carregarPainel([__busca(300, "estoque"), __busca(50, "preços"), __busca(200, "pedidos")]))`,
                expect: `["estoque", "preços", "pedidos"]`,
              },
              {
                name: "a espera total é a do pedido mais lento",
                hint: "300, 200 e 250 em fila dão 750. Chame todas as funções antes do primeiro `await`.",
                expr: `await (async () => { const inicio = Date.now(); await carregarPainel([__busca(300, 1), __busca(200, 2), __busca(250, 3)]); return Date.now() - inicio; })()`,
                expect: "300",
              },
              {
                name: "uma falha não derruba as outras",
                hint: "`allSettled` devolve um objeto para cada promessa, com `status` e `value` ou `reason`. Se apareceu só a mensagem do erro, uma promessa falhou enquanto o seu laço esperava outra, sem ninguém cuidando dela.",
                expr: `__ver(await carregarPainel([__busca(300, "estoque"), __busca(20, new Error("preços fora do ar")), __busca(100, "pedidos")]))`,
                expect: `["estoque", "falhou: preços fora do ar", "pedidos"]`,
              },
              {
                name: "todas falhando, ainda volta uma lista",
                expr: `__ver(await carregarPainel([__busca(10, new Error("um")), __busca(5, new Error("dois"))]))`,
                expect: `["falhou: um", "falhou: dois"]`,
              },
              {
                name: "zero e texto vazio também são dados",
                hint: "Decida pelo `status`: o valor pode ser zero.",
                expr: `__ver(await carregarPainel([__busca(10, 0), __busca(10, "")]))`,
                expect: `[0, ""]`,
              },
            ],
            hints: [
              "`buscas.map((buscar) => buscar())` faz todos os pedidos partirem e dá uma lista de promessas.",
              "Que função da tabela espera todas e não perde nenhuma?",
              "Cada item do `allSettled` tem `status`: com `fulfilled`, o dado está em `value`; com `rejected`, o erro está em `reason`.",
            ],
            explain:
              "O painel abre no tempo do mais lento, e cada quadro decide o que mostrar. Dava para fazer com `Promise.all`, tratando a falha dentro de cada promessa antes de juntar. Juntar muitos pedidos tem limite: cinquenta de uma vez disputam a mesma rede, e aí um pedido só que traga tudo costuma ser melhor.",
          },
        },
      ],
    },
    {
      id: "fetch-sem-ilusao",
      title: "O `fetch` só falha sem resposta",
      covers: [
        "fe-assincrono-e-rede--fetch-sem-ilusao",
        "fe-assincrono-e-rede--origem-e-credencial",
      ],
      blocks: [
        {
          k: "texto",
          text: "A tela diz que salvou, e o servidor respondeu 500. Para o `fetch`, qualquer resposta é sucesso: ele perguntou, alguém respondeu. A promessa só é rejeitada quando ninguém responde, quando o navegador bloqueia ou quando você cancela. O resto é você quem confere, em três perguntas: veio resposta? Ela é boa? O que há dentro é o que combinamos?",
        },
        {
          k: "tabela",
          caption: "O que chega para você em cada caso",
          head: ["O que houve", "A promessa do `fetch`", "Onde você percebe"],
          rows: [
            ["404 ou 500", "se resolve", "`resposta.ok` é `false`"],
            [
              "200 com uma página HTML no lugar do dado",
              "se resolve",
              "`resposta.json()` falha com `SyntaxError`",
            ],
            ["200 com um campo a menos", "se resolve", "em lugar nenhum, até a tela quebrar"],
            ["Sem rede, ou barrado por CORS", "é rejeitada com `TypeError`", "no `catch`"],
          ],
        },
        {
          k: "texto",
          text: 'A última linha confunde, porque o console fala da sua página e a culpa parece sua. CORS é uma trava do navegador: uma página só lê a resposta de outra origem se aquele servidor autorizar, com um cabeçalho. Nada que você escreva no front libera. `mode: "no-cors"` só cala o erro: a resposta volta com status 0 e sem corpo para ler.',
        },
        {
          k: "texto",
          text: "Dois detalhes poupam uma tarde. O corpo só se lê uma vez: quem chama `resposta.json()` e depois `resposta.text()`, para ver o que veio, recebe um `TypeError`. E um JSON válido ainda pode ser o dado errado. Confira os campos que a tela usa antes de desenhar, porque o erro que estoura aqui diz o que faltou, e o que estoura lá na tela só diz que algo era `undefined`.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Chave no front é chave pública",
          text: "Tudo o que o navegador recebe a pessoa pode ler, inclusive o cabeçalho com a sua chave de API, no painel Network. Chamada com chave secreta passa por um servidor seu, que guarda a chave, confere quem pede e repassa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cinco-fins-para-um-pedido",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Cinco fins para um pedido",
            prompt:
              'Escreva `buscarTinta(id)`, que pede `/tintas/` mais o `id` com `fetch` e devolve um destes objetos:\n- `{ tipo: "pronta", tinta }` quando o corpo é um JSON com `nome` em texto e `centavos` em número\n- `{ tipo: "nao-existe" }` no 404\n- `{ tipo: "servidor", status }` em outra resposta ruim\n- `{ tipo: "formato" }` quando a resposta é boa e o corpo não é o combinado\n- `{ tipo: "sem-conexao" }` quando ninguém respondeu\n\nAqui o `fetch` fala com um servidor de mentira. Experimente os ids `a1`, `b2`, `c3`, `d4`, `e5` e `queda`.',
            setup: `const __rotas = {
  "/tintas/a1": [200, '{"nome":"Azul-mar","centavos":8990}'],
  "/tintas/a2": [200, '{"nome":"Amostra","centavos":0}'],
  "/tintas/c3": [500, "<h1>Erro interno</h1>"],
  "/tintas/c4": [503, '{"nome":"Azul-mar","centavos":8990}'],
  "/tintas/d4": [200, "<!doctype html><title>Entre na sua conta</title>"],
  "/tintas/e5": [200, '{"nome":"Cinza"}'],
  "/tintas/e6": [200, '{"nome":"Cinza","centavos":"8990"}'],
  "/tintas/e7": [200, "null"],
  "/tintas/e8": [200, '{"nome":7,"centavos":8990}'],
  "/tintas/e9": [200, '{"centavos":8990}'],
};
const fetch = async (url) => {
  await new Promise((ok) => setTimeout(ok, 40));
  if (String(url) === "/tintas/queda") throw new TypeError("Failed to fetch");
  const [status, corpo] = __rotas[String(url)] ?? [404, "Não achei"];
  let lido = false;
  const text = async () => {
    if (lido) throw new TypeError("body stream already read");
    lido = true;
    return corpo;
  };
  const tipo = /^[{n]/.test(corpo) ? "application/json" : "text/html";
  const headers = { get: (nome) => (String(nome).toLowerCase() === "content-type" ? tipo : null) };
  return { status, ok: status >= 200 && status < 300, headers, text, json: async () => JSON.parse(await text()) };
};
const __fim = async (id) => {
  const r = await buscarTinta(id);
  return [r.tipo, r.tinta ? r.tinta.nome + " " + r.tinta.centavos : (r.status ?? null)];
};`,
            starter: `async function buscarTinta(id) {
  const resposta = await fetch("/tintas/" + id);
  const tinta = await resposta.json();
  return { tipo: "pronta", tinta };
}

console.log(await buscarTinta("a1"));
`,
            solution: `async function buscarTinta(id) {
  let resposta;
  try {
    resposta = await fetch("/tintas/" + id);
  } catch {
    return { tipo: "sem-conexao" };
  }

  if (resposta.status === 404) return { tipo: "nao-existe" };
  if (!resposta.ok) return { tipo: "servidor", status: resposta.status };

  let tinta = null;
  try {
    tinta = await resposta.json();
  } catch {
    return { tipo: "formato" };
  }
  const serve = typeof tinta?.nome === "string" && typeof tinta.centavos === "number";
  return serve ? { tipo: "pronta", tinta } : { tipo: "formato" };
}

console.log(await buscarTinta("a1"));
`,
            tests: [
              {
                name: "a tinta que existe volta pronta, mesmo custando zero",
                hint: "A amostra custa 0 centavos. Zero é número.",
                expr: `[await __fim("a1"), await __fim("a2")]`,
                expect: `[["pronta", "Azul-mar 8990"], ["pronta", "Amostra 0"]]`,
              },
              {
                name: "404 é `nao-existe`",
                hint: "O `fetch` não falhou. Olhe `resposta.status` antes de ler o corpo.",
                expr: `await __fim("b2")`,
                expect: `["nao-existe", null]`,
              },
              {
                name: "500 e 503 são problema do servidor, com o status junto",
                hint: "Confira `resposta.ok` antes do corpo: uma resposta 503 também pode trazer um JSON bonito.",
                expr: `[await __fim("c3"), await __fim("c4")]`,
                expect: `[["servidor", 500], ["servidor", 503]]`,
              },
              {
                name: "uma página HTML no lugar do JSON é problema de formato",
                hint: "`resposta.json()` é rejeitada. Isso não é falta de conexão.",
                expr: `await __fim("d4")`,
                expect: `["formato", null]`,
              },
              {
                name: "campo que falta ou de outro tipo e `null` são problema de formato",
                hint: "Confira o tipo de cada campo. `null` também é um JSON válido, e ler um campo dele quebra.",
                expr: `[await __fim("e5"), await __fim("e6"), await __fim("e7"), await __fim("e8"), await __fim("e9")]`,
                expect: `[["formato", null], ["formato", null], ["formato", null], ["formato", null], ["formato", null]]`,
              },
              {
                name: "ninguém respondeu é `sem-conexao`",
                hint: "É o único caso em que a promessa do `fetch` é rejeitada. Deixe só ele dentro desse `try`.",
                expr: `await __fim("queda")`,
                expect: `["sem-conexao", null]`,
              },
            ],
            hints: [
              "Siga as três perguntas na ordem: veio resposta, ela é boa, o conteúdo é o combinado.",
              "Um `try` só em volta de tudo mistura falta de rede com JSON quebrado. São dois `try`, cada um em volta de um `await`.",
              '`typeof tinta?.nome === "string" && typeof tinta.centavos === "number"` recusa `null`, campo ausente e preço em texto.',
            ],
            explain:
              "São cinco telas diferentes: a tinta, o não achei, o tente mais tarde, o defeito que você precisa conhecer e o confira a conexão. Com um `catch` só, todas virariam `ocorreu um erro`. O caso do formato é o que mais escapa: o login vence, o servidor devolve a página de entrar com status 200, e o código tenta ler HTML como dado.",
          },
        },
      ],
    },
    {
      id: "desistir-e-ter-prazo",
      title: "Desistir e ter prazo",
      covers: ["fe-assincrono-e-rede--cancelamento-e-prazo"],
      blocks: [
        {
          k: "texto",
          text: "O `fetch` não promete terminar em um tempo que sirva para alguém. Dois recursos dão limite a ele. O `AbortController` é um botão de desistir: você entrega o `signal` ao pedido, e um `abort()` interrompe. O `AbortSignal.timeout(ms)` é o mesmo sinal com relógio. `AbortSignal.any([a, b])` junta os dois, e vale o que acontecer primeiro.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Um pedido com botão de parar e com prazo",
          code: `const desistir = new AbortController();
botaoParar.addEventListener("click", () => desistir.abort());

const signal = AbortSignal.any([desistir.signal, AbortSignal.timeout(8000)]);

try {
  const resposta = await fetch("/relatorio", { signal });
  if (!resposta.ok) throw new Error("status " + resposta.status);
  mostrar(await resposta.json());
} catch (erro) {
  if (erro.name === "TimeoutError") avisar("O relatório demorou demais.");
  else if (erro.name !== "AbortError") avisar("Não deu para buscar o relatório.");
}`,
          notes: [
            {
              from: 9,
              text: "O sinal continua valendo aqui: interrompe também a leitura do corpo.",
            },
            {
              from: 11,
              text: "`TimeoutError` é o relógio. A pessoa está esperando e precisa saber.",
            },
            {
              from: 12,
              text: "`AbortError` é o botão. Quem pediu para parar não quer ler que deu erro.",
            },
          ],
        },
        {
          k: "texto",
          text: "Interromper no navegador não desfaz nada no servidor. Se o pedido era criar uma compra, ela pode ter sido criada antes de você desistir. Cancelamento é ótimo para leitura e enganoso para escrita.",
        },
        {
          k: "texto",
          text: 'Um detalhe da API pega quem compara nomes. `abort()` sozinho rejeita com `AbortError`, mas `abort(motivo)` rejeita com o motivo que você passou. Se alguém do time escreveu `abort(new Error("trocou de tela"))`, o teste pelo nome falha, e o cancelamento vira mensagem de erro. Perguntar `desistir.signal.aborted` no `catch` funciona nos dois casos.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "cinco-segundos-e-nada-mais",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Cinco segundos e nada mais",
            prompt:
              'Escreva `consultar(termo, sinal)`. Ela faz `fetch("/busca?q=" + termo, { signal })` e devolve o que a tela deve mostrar:\n- `{ tela: "resultado", itens }`, com o JSON da resposta. O servidor daqui sempre responde 200\n- `{ tela: "demorou" }` quando passam 5 segundos sem resposta\n- `{ tela: "nada" }` quando `sinal` é cancelado, antes ou durante o pedido, com qualquer motivo\n- `{ tela: "erro" }` em qualquer outra falha\n\nNo prazo e no cancelamento, o pedido precisa ser interrompido de verdade: o servidor de mentira anota. Experimente os termos `azul`, `raro` e `queda`.',
            setup: `const __Falha = (() => { const c = new AbortController(); c.abort(); return c.signal.reason.constructor; })();
AbortSignal.timeout = (ms) => {
  const c = new AbortController();
  setTimeout(() => c.abort(new __Falha("The operation timed out.", "TimeoutError")), ms);
  return c.signal;
};
const __rede = { abertos: 0, interrompidos: 0 };
const fetch = (url, { signal } = {}) => new Promise((ok, falha) => {
  if (signal?.aborted) return falha(signal.reason);
  const termo = decodeURIComponent(String(url).split("q=")[1] ?? "");
  __rede.abertos++;
  const demora = { raro: 60000, quase: 4900, queda: 200 }[termo] ?? 900;
  let chegou = false;
  const relogio = setTimeout(() => {
    chegou = true;
    __rede.abertos--;
    if (termo === "queda") falha(new TypeError("Failed to fetch"));
    else ok({ ok: true, status: 200, json: async () => [termo + " fosco", termo + " brilhante"] });
  }, demora);
  signal?.addEventListener("abort", () => {
    if (chegou) return;
    clearTimeout(relogio);
    __rede.abertos--;
    __rede.interrompidos++;
    falha(signal.reason);
  }, { once: true });
});
const __medir = async (termo, sinal = new AbortController().signal) => {
  const [inicio, antes] = [Date.now(), __rede.interrompidos];
  const r = await consultar(termo, sinal);
  return [r.tela, Date.now() - inicio, __rede.interrompidos - antes];
};`,
            starter: `async function consultar(termo, sinal) {
  const resposta = await fetch("/busca?q=" + termo, { signal: sinal });
  return { tela: "resultado", itens: await resposta.json() };
}

const pessoa = new AbortController();
console.log(await consultar("azul", pessoa.signal));
`,
            solution: `const PRAZO = 5000;

async function consultar(termo, sinal) {
  const signal = AbortSignal.any([sinal, AbortSignal.timeout(PRAZO)]);
  try {
    const resposta = await fetch("/busca?q=" + termo, { signal });
    return { tela: "resultado", itens: await resposta.json() };
  } catch (erro) {
    if (sinal.aborted) return { tela: "nada" };
    if (erro.name === "TimeoutError") return { tela: "demorou" };
    return { tela: "erro" };
  }
}

const pessoa = new AbortController();
console.log(await consultar("azul", pessoa.signal));
`,
            tests: [
              {
                name: "resposta a tempo vira resultado, mesmo chegando no fim do prazo",
                hint: "A segunda resposta leva 4,9 segundos.",
                expr: `[(await consultar("azul", new AbortController().signal)).itens, (await __medir("quase"))[0]]`,
                expect: `[["azul fosco", "azul brilhante"], "resultado"]`,
              },
              {
                name: "aos 5 segundos o pedido é interrompido e a tela diz que demorou",
                hint: "Os três valores são a tela, o tempo gasto e quantos pedidos foram interrompidos. Parar de esperar não é interromper: o `signal` precisa chegar ao `fetch`.",
                expr: `await __medir("raro")`,
                expect: `["demorou", 5000, 1]`,
              },
              {
                name: "cancelar durante o pedido interrompe na hora, sem mensagem",
                hint: "O sinal da pessoa e o do prazo precisam valer ao mesmo tempo.",
                expr: `await (async () => { const c = new AbortController(); setTimeout(() => c.abort(), 300); return __medir("raro", c.signal); })()`,
                expect: `["nada", 300, 1]`,
              },
              {
                name: "cancelar com um motivo próprio também não mostra nada",
                hint: "Com `abort(motivo)`, o `name` do erro é o do motivo. Pergunte a `sinal.aborted`.",
                expr: `await (async () => { const c = new AbortController(); setTimeout(() => c.abort(new Error("trocou de tela")), 300); return (await consultar("raro", c.signal)).tela; })()`,
                expect: `"nada"`,
              },
              {
                name: "sinal já cancelado também não mostra nada",
                hint: "Um sinal que já foi cancelado não dispara o evento `abort` outra vez.",
                expr: `await (async () => { const c = new AbortController(); c.abort(); const r = await consultar("azul", c.signal); return [r.tela, __rede.abertos]; })()`,
                expect: `["nada", 0]`,
              },
              {
                name: "queda de rede é erro, e não demora",
                hint: "Se `sinal` não foi cancelado, o `name` do erro separa o prazo do resto.",
                expr: `await __medir("queda")`,
                expect: `["erro", 200, 0]`,
              },
            ],
            hints: [
              "O exemplo acima junta os dois sinais numa linha. Aqui, um deles já chega pronto.",
              "Tudo o que pode falhar vai dentro do `try`. No `catch`, pergunte primeiro a `sinal.aborted`, e só depois compare `erro.name`.",
              "`const signal = AbortSignal.any([sinal, AbortSignal.timeout(5000)]);`",
            ],
            explain:
              "Três fins parecidos, três telas. Uma solução com `Promise.race` contra um cronômetro também para de esperar aos 5 segundos, mas sozinha ela deixa o pedido correndo: é preciso chamar o `abort()` junto. Escolha o prazo pensando em quem espera, e deixe na tela um jeito de desistir antes dele.",
          },
        },
      ],
    },
    {
      id: "a-resposta-atrasada",
      title: "A resposta que chega atrasada",
      covers: ["fe-assincrono-e-rede--respostas-fora-de-ordem"],
      blocks: [
        {
          k: "texto",
          text: "Você já tem tudo para explicar a lata errada. Cada letra digitada abriu um pedido, e nada garante que as respostas voltem na ordem em que os pedidos saíram. Quem escreve por último na tela ganha, e o último foi o mais lento.",
        },
        {
          k: "diagrama",
          caption: "A pergunta velha é respondida depois da nova.",
          diagram: {
            type: "sequencia",
            actors: ["Tela", "Servidor"],
            messages: [
              { from: 0, to: 1, label: "azul" },
              { from: 0, to: 1, label: "azulejo" },
              { from: 1, to: 0, label: "3 azulejos", dashed: true },
              { from: 1, to: 0, label: "240 tintas azuis", dashed: true },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "provoque-o-defeito",
            kind: "numero",
            level: "aquecimento",
            title: "Provoque o defeito",
            prompt:
              "Para consertar, primeiro reproduza. No seu servidor de teste, a resposta de `azul` leva 900 ms. A pessoa termina de digitar `azulejo` 250 ms depois de `azul`, e cada busca parte na hora. A resposta de `azulejo` precisa levar menos de quantos milissegundos para a lista errada ficar na tela?",
            answer: 650,
            tolerance: 0,
            unit: "ms",
            hints: [
              "Ponha as duas respostas na mesma linha do tempo, contando a partir da tecla que completou `azul`.",
              "A resposta velha chega aos 900. A nova saiu aos 250.",
            ],
            explain:
              "Abaixo de 650 ms, a nova chega antes e é atropelada. Aí está o segredo do defeito que não aparece no seu computador: com tudo respondendo em 5 ms, a ordem se mantém. Um servidor de teste que atrasa de propósito a primeira resposta mostra o problema em toda execução, em vez de uma vez por semana.",
          },
        },
        {
          k: "texto",
          text: "Esperar a pessoa parar de digitar por uns 300 ms diminui os pedidos sem resolver: quem digita devagar ainda deixa dois no ar. Dois consertos resolvem. Um é cancelar o pedido anterior ao fazer o novo, com um `AbortController` por busca. O outro é numerar: cada busca pega uma senha antes de sair e, na volta, só desenha se a senha ainda for a última.",
        },
        {
          k: "texto",
          text: "Cancelar também poupa a rede, então comece por ele. A senha serve quando a função que você chama não aceita `signal`, e as duas podem conviver. O defeito não mora só em buscas. Clicar no cliente A e logo no B, trocar de aba, mudar um filtro: toda tela em que uma escolha nova substitui a anterior tem a mesma corrida. Ao revisar, procure um `await` seguido de uma escrita na tela e pergunte se aquela resposta ainda interessa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-senha-na-hora-errada",
            kind: "achar-linha",
            level: "pratica",
            title: "A senha na hora errada",
            prompt:
              "O agente aplicou a técnica da senha, os testes rápidos passaram, e a tinta azul continua aparecendo no lugar do azulejo. Uma linha roda tarde demais. Qual?",
            lang: "js",
            code: `let ultima = 0;

campo.addEventListener("input", async () => {
  const termo = campo.value.trim();
  if (termo === "") return limpar();

  const itens = await buscar(termo);
  const senha = ++ultima;
  if (senha !== ultima) return;

  desenhar(itens);
});`,
            lines: [8],
            hints: [
              "Siga duas buscas ao mesmo tempo. Quanto vale `senha` para cada uma, no momento da comparação?",
              "Entre pegar a senha e conferir, precisa existir uma espera. Existe?",
            ],
            explain:
              "Pegar e conferir a senha acontecem na mesma tarefa, sem nenhum `await` no meio, então a comparação dá sempre igual e o `return` nunca roda. A linha 8 precisa vir antes da 5: ali ela sai antes da espera e, quando a pessoa apaga o campo, a resposta que ainda vem também é descartada. A pergunta que acha esse tipo de coisa: o que pode ter mudado entre esta linha e a de cima? Só um `await` abre essa brecha.",
          },
        },
      ],
    },
    {
      id: "tentar-de-novo",
      title: "Tentar de novo e contar o que houve",
      covers: [
        "fe-assincrono-e-rede--repetir-com-criterio",
        "fe-assincrono-e-rede--estados-da-espera",
      ],
      blocks: [
        {
          k: "texto",
          text: "Muita falha de rede passa em um segundo, e repetir sozinho poupa a pessoa. Mas repetir é seguro só quando fazer duas vezes dá no mesmo que fazer uma. Buscar, sim. Criar um pedido, não: se a resposta se perdeu na volta, o pedido já existe, e a repetição cria outro. Nesse caso, gere uma chave única para aquela compra e mande a mesma chave em toda tentativa. Se o servidor a reconhecer, ele devolve o resultado da primeira vez. Isso é combinado entre os dois lados: chave que o servidor ignora não protege ninguém.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Quanto esperar antes da próxima tentativa",
          code: `function espera(tentativa, retryAfter, sorteio = Math.random()) {
  if (retryAfter) return Number(retryAfter) * 1000;
  const teto = 1000 * 2 ** (tentativa - 1);
  return Math.round(teto / 2 + (teto / 2) * sorteio);
}

console.log(espera(1, null, 0), espera(1, null, 1));
console.log(espera(3, null, 0), espera(3, null, 1));
console.log(espera(1, "30"));`,
          notes: [
            {
              from: 2,
              text: "`Retry-After` é o servidor dizendo quando voltar, comum no 429 e no 503. Aqui em segundos; ele também pode vir como data.",
            },
            { from: 3, text: "Dobra a cada tentativa: 1, 2, 4 segundos." },
            {
              from: 4,
              text: "O acaso espalha as repetições. Sem ele, todos os navegadores que caíram juntos voltam juntos e derrubam o servidor outra vez.",
            },
          ],
          output: "500 1000\n2000 4000\n30000",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-pode-repetir",
            kind: "quiz",
            level: "pratica",
            title: "O que o código pode repetir sozinho?",
            prompt:
              "A loja quer que o código tente de novo sem perguntar. Marque todos os casos em que isso é seguro e tem chance de adiantar.",
            options: [
              {
                text: "A busca por `azulejo` passou do prazo",
                correct: true,
                feedback: "É leitura. Fazer duas vezes não muda nada no servidor.",
              },
              {
                text: "A criação de um pedido de 12 latas ficou sem resposta, e não há chave nenhuma",
                correct: false,
                feedback:
                  "Sem resposta não quer dizer sem efeito. Podem sair 24 latas. Pergunte ao servidor se o pedido existe, ou deixe a pessoa decidir.",
              },
              {
                text: "A mesma criação, com uma chave que o servidor reconhece",
                correct: true,
                feedback:
                  "Com a mesma chave em todas as tentativas, o servidor percebe que é o mesmo pedido.",
              },
              {
                text: "A lista de cores respondeu 503 com `Retry-After: 30`",
                correct: true,
                feedback: "O servidor avisou que volta. Espere os 30 segundos que ele pediu.",
              },
              {
                text: "A página de uma cor respondeu 404",
                correct: false,
                feedback:
                  "É seguro, só que não adianta: a resposta será a mesma. Mostre o que houve.",
              },
            ],
            hints: [
              "Faça duas perguntas a cada caso: se acontecer duas vezes, alguém é prejudicado? E a segunda resposta pode ser diferente?",
            ],
            explain:
              "Leitura que falhou por rede ou por servidor ocupado se repete, umas poucas vezes. Escrita só com chave. Erro que diz que o pedido está errado, como 400, 404 e 422, não se repete. E ponha um limite: depois da terceira, quem decide é a pessoa, com um botão.",
          },
        },
        {
          k: "texto",
          text: "Toda espera tem mais telas do que o desenho mostra: carregando, vazio, erro, parcial (o painel sem os preços), desatualizado (o dado de ontem, com a hora) e sem conexão. Desenhe cada uma antes de escrever o `catch`. Para a última, `navigator.onLine` serve só de palpite, porque erra para os dois lados. Quem confirma é o pedido.",
        },
        {
          k: "texto",
          text: 'Quem usa leitor de tela não vê o carregando sumir. O critério 4.1.3 da WCAG pede que a mudança seja anunciada sem tirar o foco do lugar, e um elemento com `role="status"` faz isso: já na página, vazio, à espera do texto. Anuncie o que importa, como `3 resultados`, e poupe a pessoa de cada letra digitada.',
        },
      ],
    },
    {
      id: "a-resposta-em-pedacos",
      title: "A resposta em pedaços",
      covers: ["fe-assincrono-e-rede--resposta-em-pedacos"],
      blocks: [
        {
          k: "texto",
          text: "`resposta.json()` espera o corpo inteiro. Para um relatório longo ou para o texto que uma IA vai escrevendo, dá para mostrar o que já chegou: `resposta.body` é um fluxo, e `getReader().read()` devolve um pedaço por vez, com `value` e `done`. O pedaço vem em bytes e corta onde a rede quis, até no meio de uma letra. Em UTF-8, `ã` ocupa dois bytes.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Metade de um til",
          code: `const bytes = new TextEncoder().encode("pão");
const [antes, depois] = [bytes.slice(0, 2), bytes.slice(2)];

const cego = new TextDecoder();
console.log(cego.decode(antes) + cego.decode(depois));

const atento = new TextDecoder();
console.log(atento.decode(antes, { stream: true }) + atento.decode(depois));`,
          notes: [
            {
              from: 5,
              text: "Cada metade, sozinha, não é letra nenhuma. Viram dois sinais de erro.",
            },
            {
              from: 8,
              text: "`stream: true` avisa que vem mais: o byte solto fica guardado até a outra metade chegar.",
            },
          ],
          output: "p\ufffd\ufffdo\npão",
        },
        {
          k: "texto",
          text: "A linha tem o mesmo problema. Se o servidor manda um item por linha, um pedaço pode trazer duas linhas e meia. Guarde a sobra, junte com o próximo pedaço e só entregue o que terminou em quebra de linha. No navegador, `resposta.body.pipeThrough(new TextDecoderStream())` cuida das letras para você. Das linhas, não.",
        },
        {
          k: "texto",
          text: "Ler aos poucos traz uma falha nova: a resposta começa bem, com `ok` verdadeiro, e a conexão cai no meio. Aí quem rejeita é o `read()`, com metade do texto já na tela. Decida o que fazer com essa metade e diga que ela está incompleta. E, se a pessoa fechar o painel, o mesmo `signal` do `fetch` interrompe a leitura.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "linha-por-linha",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Linha por linha",
            prompt:
              "Escreva `lerLinhas(leitor, aoLinha)`. `await leitor.read()` devolve `{ done, value }`, como no `getReader()`, e `value` são bytes em UTF-8.\n- chame `aoLinha(texto)` para cada linha, sem o `\\n`, assim que ela estiver completa\n- o que sobrar no fim, sem `\\n`, também é uma linha\n- linha vazia é ignorada\n- nenhuma letra acentuada pode sair quebrada\n\nUse `TextDecoder`. A função termina quando `done` for verdadeiro.",
            setup: `const __bytes = (t) => new TextEncoder().encode(t);
const __fluxo = (pedacos) => {
  let i = 0;
  return {
    async read() {
      await new Promise((ok) => setTimeout(ok, 100));
      return i < pedacos.length ? { done: false, value: pedacos[i++] } : { done: true, value: undefined };
    },
  };
};
const __ler = async (pedacos) => {
  const linhas = [];
  await lerLinhas(__fluxo(pedacos), (l) => linhas.push(l));
  return linhas;
};
const __umPorUm = (t) => [...__bytes(t)].map((b) => new Uint8Array([b]));`,
            starter: `async function lerLinhas(leitor, aoLinha) {
  const { value } = await leitor.read();
  const texto = new TextDecoder().decode(value);
  for (const linha of texto.split("\\n")) aoLinha(linha);
}

// Um leitor de mentira, com a resposta cortada no meio do til.
const bytes = new TextEncoder().encode("pão francês\\nmaçã\\n");
const pedacos = [bytes.slice(0, 2), bytes.slice(2, 16), bytes.slice(16)];
const leitor = {
  async read() {
    return pedacos.length > 0 ? { done: false, value: pedacos.shift() } : { done: true };
  },
};
await lerLinhas(leitor, (linha) => console.log("linha:", linha));
`,
            solution: `async function lerLinhas(leitor, aoLinha) {
  const decodificador = new TextDecoder();
  let sobra = "";
  let fim = false;

  while (!fim) {
    const { done, value } = await leitor.read();
    fim = done;
    sobra += decodificador.decode(value, { stream: !done });
    const linhas = sobra.split("\\n");
    sobra = done ? "" : linhas.pop();
    for (const linha of linhas) if (linha !== "") aoLinha(linha);
  }
}

// Um leitor de mentira, com a resposta cortada no meio do til.
const bytes = new TextEncoder().encode("pão francês\\nmaçã\\n");
const pedacos = [bytes.slice(0, 2), bytes.slice(2, 16), bytes.slice(16)];
const leitor = {
  async read() {
    return pedacos.length > 0 ? { done: false, value: pedacos.shift() } : { done: true };
  },
};
await lerLinhas(leitor, (linha) => console.log("linha:", linha));
`,
            tests: [
              {
                name: "letra cortada ao meio sai inteira",
                hint: "Aqui chega um byte por vez. O mesmo `TextDecoder` precisa durar a leitura toda, com `{ stream: true }`.",
                expr: `await __ler(__umPorUm("pão\\nmaçã\\ncafé\\n"))`,
                expect: `["pão", "maçã", "café"]`,
              },
              {
                name: "um pedaço com duas linhas e meia",
                hint: "`split` dá os trechos. O último ainda não terminou: guarde para o próximo pedaço.",
                expr: `await __ler([__bytes("azul\\nverde\\nama"), __bytes("relo\\ncinza\\n")])`,
                expect: `["azul", "verde", "amarelo", "cinza"]`,
              },
              {
                name: "a última linha vale mesmo sem quebra no fim",
                hint: "Quando `done` chega, pode haver sobra guardada.",
                expr: `await __ler([__bytes("azul\\nver"), __bytes("de")])`,
                expect: `["azul", "verde"]`,
              },
              {
                name: "linhas vazias são ignoradas, e resposta vazia não chama ninguém",
                expr: `[await __ler([__bytes("azul\\n\\nverde\\n"), __bytes("\\n")]), await __ler([])]`,
                expect: `[["azul", "verde"], []]`,
              },
              {
                name: "cada linha é entregue assim que fica completa",
                hint: "Juntar tudo e dividir no fim dá a resposta certa tarde demais. Os números são os milissegundos de cada entrega.",
                expr: `await (async () => { const inicio = Date.now(); const quando = []; await lerLinhas(__fluxo([__bytes("a\\nb"), __bytes("\\nc\\n"), __bytes("d")]), (l) => quando.push(l + (Date.now() - inicio))); return quando; })()`,
                expect: `["a100", "b200", "c200", "d400"]`,
              },
            ],
            hints: [
              "Um laço que lê até `done`. Fora dele moram duas coisas que precisam durar: o `TextDecoder` e a sobra.",
              "A cada pedaço: some o texto à sobra, divida por `\\n`, guarde o último trecho com `pop()` e entregue os outros.",
              "No fim, chame `decode()` sem nada para soltar o que ficou guardado e entregue a sobra, se houver.",
            ],
            explain:
              "Esta função serve para log, exportação grande e resposta de IA. As telas com IA da fase 6 usam a mesma ideia num formato um pouco maior. Para testar de verdade, faça o servidor mandar um byte por vez: se o seu código aguenta o pior corte possível, aguenta qualquer rede.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-busca-que-nao-erra",
    kind: "web",
    level: "desafio",
    title: "A busca que não erra de lata",
    prompt:
      "Digite `azulejo` na prévia, letra por letra, e veja a lista terminar errada. Reescreva a busca. `servidor.buscar(termo, { signal })` já existe e devolve uma promessa com uma lista de nomes.\n1. A cada mudança em `#termo`, pesquise na hora, sem esperar a pessoa parar, o texto sem os espaços das pontas.\n2. Durante a espera, `#aviso` diz `Buscando…`.\n3. Com resultado, cada nome vira um `li` de `#lista`, e o `#aviso` diz quantos são, em algarismos.\n4. Sem resultado, a lista fica vazia, e o `#aviso` repete o termo procurado.\n5. Na falha, a lista fica vazia, o `#aviso` diz que a busca falhou, com outra frase que não a de lista vazia, e o botão `#de-novo` aparece. Clicar nele repete a busca, e ele some.\n6. A busca nova interrompe a anterior. A resposta velha nunca aparece, e o cancelamento não vira mensagem de erro.\n7. Campo vazio interrompe a busca e deixa a lista e o aviso vazios.",
    editable: ["js"],
    starter: {
      html: BUSCA_HTML,
      css: BUSCA_CSS,
      js: `const campo = document.querySelector("#termo");
const lista = document.querySelector("#lista");

campo.addEventListener("input", async () => {
  const nomes = await servidor.buscar(campo.value);
  lista.replaceChildren();
  for (const nome of nomes) {
    const li = document.createElement("li");
    li.textContent = nome;
    lista.append(li);
  }
});
`,
    },
    solution: {
      html: BUSCA_HTML,
      css: BUSCA_CSS,
      js: `const campo = document.querySelector("#termo");
const lista = document.querySelector("#lista");
const aviso = document.querySelector("#aviso");
const deNovo = document.querySelector("#de-novo");
let atual = new AbortController();

function mostrar(texto, nomes = [], falhou = false) {
  aviso.textContent = texto;
  deNovo.hidden = !falhou;
  const itens = nomes.map((nome) => {
    const li = document.createElement("li");
    li.textContent = nome;
    return li;
  });
  lista.replaceChildren(...itens);
}

async function pesquisar() {
  atual.abort();
  atual = new AbortController();
  const { signal } = atual;

  const termo = campo.value.trim();
  if (termo === "") return mostrar("");

  mostrar("Buscando…");
  try {
    const nomes = await servidor.buscar(termo, { signal });
    if (signal.aborted) return;
    const total = nomes.length;
    if (total === 0) mostrar(\`Nada encontrado para "\${termo}".\`);
    else mostrar(total === 1 ? "1 resultado" : \`\${total} resultados\`, nomes);
  } catch {
    if (signal.aborted) return;
    mostrar("A busca não chegou. Confira a conexão e tente de novo.", [], true);
  }
}

campo.addEventListener("input", pesquisar);
deNovo.addEventListener("click", () => {
  campo.focus(); // o botão vai sumir: o foco não pode sumir com ele
  pesquisar();
});
`,
    },
    tests: [
      {
        name: "digitando `azulejo` letra por letra, a lista final é a do azulejo",
        hint: "A resposta de `azul` chega 140 ms depois. Interrompa o pedido anterior, ou confira se a resposta ainda interessa.",
        check:
          "await type('#termo', 'azulejo'); await wait(190); const n = $$('#lista li').map((l) => textOf(l)); return n.length === 3 && n.every((t) => /azulejo/i.test(t))",
      },
      {
        name: "a busca nova interrompe a anterior, sem mensagem de erro",
        hint: "Entregue o `signal` ao servidor e chame `abort()` antes da busca nova. No `catch`, o cancelamento passa calado.",
        check:
          "await type('#termo', 'azul'); await type('#termo', 'azulejo'); await wait(60); return servidor.interrompidos >= 4 && servidor.pedidos - servidor.interrompidos === 1 && textOf('#de-novo') === '' && /\\b3\\b/.test(textOf('#aviso'))",
      },
      {
        name: "durante a espera, o aviso diz `Buscando…`",
        hint: "Escreva o aviso antes do `await`.",
        check:
          "await type('#termo', 'azul'); return /buscando/i.test(textOf('#aviso')) && textOf('#de-novo') === ''",
      },
      {
        name: "com resultado, o aviso traz a quantidade, e o espaço das pontas não atrapalha",
        hint: "Use `trim()` no que a pessoa digitou. O número vem do tamanho da lista.",
        check:
          "await type('#termo', '  verde '); await wait(60); const um = $$('#lista li').length === 1 && textOf('#lista li') === 'Verde-musgo' && /\\b1\\b/.test(textOf('#aviso')); await type('#termo', 'fosco'); await wait(60); return um && $$('#lista li').length === 1 && textOf('#lista li') === 'Azul-celeste fosco' && !/buscando/i.test(textOf('#aviso'))",
      },
      {
        name: "sem resultado, a lista esvazia e o aviso repete o termo",
        hint: "Uma lista vazia calada parece defeito. Diga o que foi procurado.",
        check:
          "await type('#termo', 'verde'); await wait(60); await type('#termo', 'roxo'); await wait(60); return $$('#lista li').length === 0 && /roxo/i.test(textOf('#aviso')) && !/buscando/i.test(textOf('#aviso')) && textOf('#de-novo') === ''",
      },
      {
        name: "na falha, a lista esvazia, o aviso explica e o botão aparece",
        hint: "O `catch` precisa trocar o `Buscando…` por uma frase e mostrar `#de-novo`. Falhar não é o mesmo que achar zero: as duas frases precisam ser diferentes.",
        check:
          "await type('#termo', 'roxo'); await wait(60); const vazio = textOf('#aviso').replace('roxo', ''); await type('#termo', 'verde'); await wait(60); $('#queda').checked = true; await type('#termo', 'azulejo'); await wait(60); const falha = textOf('#aviso').replace('azulejo', ''); return $$('#lista li').length === 0 && textOf('#de-novo') !== '' && falha !== '' && falha !== vazio && !/buscando|\\b0\\b/i.test(falha)",
      },
      {
        name: "tentar de novo repete a busca, e o botão some",
        hint: "O clique chama a mesma função da digitação. Esconda o botão assim que a busca recomeça ou quando ela dá certo.",
        check:
          "$('#queda').checked = true; await type('#termo', 'azulejo'); await wait(60); $('#queda').checked = false; await click('#de-novo'); await wait(60); return $$('#lista li').length === 3 && textOf('#de-novo') === '' && /\\b3\\b/.test(textOf('#aviso'))",
      },
      {
        name: "campo vazio interrompe a busca e limpa a tela",
        hint: "Interrompa antes de olhar se o campo está vazio. Senão a resposta de antes ainda chega.",
        check:
          "await type('#termo', 'verde'); await wait(60); await type('#termo', 'azul'); await type('#termo', ''); await wait(190); return $$('#lista li').length === 0 && textOf('#aviso') === '' && servidor.pedidos === servidor.interrompidos + 1 && textOf('#de-novo') === ''",
      },
    ],
    hints: [
      "Faça uma função `mostrar(texto, nomes, falhou)` que cuida do aviso, da lista e do botão de uma vez. Assim nenhum estado esquece um pedaço do anterior.",
      "Guarde o controlador da busca atual fora da função. A primeira coisa que `pesquisar` faz é chamar `abort()` nele e criar outro.",
      "Depois do `await` e no `catch`, a primeira pergunta é a mesma: `if (signal.aborted) return;`.",
    ],
    explain:
      "A busca agora tem um dono por vez, e todo caminho termina numa tela desenhada. Repare no `campo.focus()` do gabarito: o botão some no clique, e o foco precisa de um destino. Na vida real faltam o prazo do capítulo 4 e uma espera curta depois da última tecla, que poupa pedidos. Eles se somam a isto sem substituir nada.",
  },
  recap: [
    "A tarefa roda até o fim, depois todas as microtarefas, e só então a tela pinta.",
    "O pedido parte na chamada, e o `await` só espera. Use `allSettled` quando uma parte pode faltar.",
    "Para o `fetch`, 404 e 500 são respostas. Confira `ok`, depois o corpo, depois os campos.",
    "`TimeoutError` pede mensagem. `AbortError` foi escolha da pessoa e passa calado.",
    "Resposta velha se cancela ou se descarta. Esperar a digitação parar só diminui o volume.",
    "Repita leitura; escrita, só com uma chave que o servidor reconheça. Em pedaços, guarde a letra e a linha pela metade.",
  ],
};
