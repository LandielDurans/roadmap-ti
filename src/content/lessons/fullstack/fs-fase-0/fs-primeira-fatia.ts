import type { Lesson } from "@/domain/lesson";

/** Servidor de mentira, visível para a pessoa: responde ao `fetch` sem rede. */
const SERVIDOR = `<!-- Um servidor de mentira, para treinar sem rede. No seu projeto, quem responde é o servidor.js. -->
<script>
  {
    const tabela = [{ id: 1, apto: "12", inicio: "08:00", fim: "09:00" }];
    const pedidos = [];
    const demora = (ms) => new Promise((fim) => setTimeout(fim, ms));
    const responder = (status, corpo) => ({
      status,
      ok: status >= 200 && status <= 299,
      json: async () => structuredClone(corpo),
    });

    window.servidor = { tabela, pedidos, foraDoAr: false };
    window.fetch = async (endereco, opcoes = {}) => {
      const metodo = (opcoes.method ?? "GET").toUpperCase();
      pedidos.push(metodo);
      await demora(5);
      if (window.servidor.foraDoAr) throw new TypeError("Failed to fetch");
      if (endereco !== "/reservas") return responder(404, { erro: "Endereço não existe." });
      if (metodo === "GET") {
        return responder(200, tabela.toSorted((a, b) => a.inicio.localeCompare(b.inicio)));
      }
      if (metodo !== "POST") return responder(405, { erro: "Método não aceito." });

      await demora(25);
      let dados;
      try {
        dados = JSON.parse(opcoes.body);
      } catch {
        return responder(400, { erro: "O corpo não é um JSON." });
      }
      if (!dados?.apto?.trim() || !dados.inicio || !dados.fim) {
        return responder(422, { erro: "Falta um dado." });
      }
      if (dados.fim <= dados.inicio) {
        return responder(422, { erro: "O fim precisa vir depois do início." });
      }
      const choque = tabela.find((r) => dados.inicio < r.fim && dados.fim > r.inicio);
      if (choque) {
        const horario = "das " + choque.inicio + " às " + choque.fim;
        return responder(409, { erro: "Já há reserva " + horario + ". Escolha outra hora." });
      }
      const nova = {
        id: tabela.length + 1,
        apto: dados.apto.trim().toUpperCase(),
        inicio: dados.inicio,
        fim: dados.fim,
      };
      tabela.push(nova);
      return responder(201, nova);
    };
  }
</script>
`;
const FORM = `<form id="nova">
  <label>Apartamento <input name="apto" required></label>
  <label>Início <input name="inicio" type="time" required></label>
  <label>Fim <input name="fim" type="time" required></label>
  <button>Reservar</button>
</form>
<p id="aviso" role="status"></p>
`;
const TELA_ENVIO = `<h1>Lavanderia</h1>
${FORM}
${SERVIDOR}`;
const TELA_LISTA = `<h1>Reservas de hoje</h1>
<button id="atualizar">Atualizar</button>
<ul id="lista"></ul>

${SERVIDOR}`;
const TELA_TODA = `<h1>Lavanderia</h1>
${FORM}
<h2>Reservas de hoje</h2>
<ul id="lista"></ul>

${SERVIDOR}`;

const CSS = `body {
  max-width: 30rem;
  margin: 0 auto;
  padding: 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}
form {
  display: grid;
  gap: 0.75rem;
}
input,
button {
  font: inherit;
  padding: 0.6rem;
}
`;

const ENVIA = `const form = document.querySelector("#nova");
const aviso = document.querySelector("#aviso");

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const dados = Object.fromEntries(new FormData(form));

  await fetch("/reservas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
  aviso.textContent = "Reserva feita";
});
`;
const LISTA = `const lista = document.querySelector("#lista");

async function carregar() {
  const resposta = await fetch("/reservas");
  const reservas = await resposta.json();

  const itens = reservas.map((r) => {
    const item = document.createElement("li");
    item.textContent = r.inicio + ", apto " + r.apto;
    return item;
  });
  lista.replaceChildren(...itens);
}

document.querySelector("#atualizar").addEventListener("click", carregar);
carregar();
`;
const FATIA = `const form = document.querySelector("#nova");
const aviso = document.querySelector("#aviso");
const lista = document.querySelector("#lista");

async function carregar() {
  const resposta = await fetch("/reservas");
  const reservas = await resposta.json();

  const itens = reservas.map((r) => {
    const item = document.createElement("li");
    item.textContent = r.inicio + ", apto " + r.apto;
    return item;
  });
  lista.replaceChildren(...itens);
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const dados = Object.fromEntries(new FormData(form));

  try {
    const resposta = await fetch("/reservas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });

    if (!resposta.ok) {
      const recusa = await resposta.json();
      aviso.textContent = recusa.erro;
      return;
    }

    aviso.textContent = "Reserva feita";
    form.reset();
    await carregar();
  } catch {
    aviso.textContent = "Sem resposta do servidor. Confira a lista antes de tentar de novo.";
  }
});

carregar();
`;

/** Preenche os três campos e envia. */
const RESERVAR = (apto: string, inicio: string, fim: string) =>
  `await type('[name=apto]', '${apto}'); await type('[name=inicio]', '${inicio}'); await type('[name=fim]', '${fim}'); await click('#nova button'); await wait(90);`;

export const lesson: Lesson = {
  topicId: "fs-primeira-fatia",
  opening:
    "A página está pronta, o servidor responde ao `curl` e a tabela guarda. Você junta os três e pede para o Leo reservar às 8. A tela diz que deu certo. Só que a Célia já tinha as 8, o servidor recusou com toda a educação, e ninguém contou para a tela. Cada peça fez o seu trabalho, e o Leo desceu com o cesto. Quem devia ter ouvido a resposta?",
  goal: "No fim você liga a página ao servidor: envia, ouve a recusa, mostra a lista que está gravada e abre tudo no aparelho de outra pessoa.",
  chapters: [
    {
      id: "a-pagina-ganha-ouvidos",
      title: "A página ganha ouvidos",
      covers: [
        "fs-primeira-fatia--segurar-o-envio",
        "fs-primeira-fatia--enviar-com-fetch",
        "fs-primeira-fatia--acertar-os-tipos",
      ],
      blocks: [
        {
          k: "texto",
          text: 'Até agora o seu JavaScript rodou no terminal. Ele também roda na página, num arquivo `tela.js` chamado por `<script src="tela.js" defer></script>` dentro do `<head>`. O `defer` manda esperar o HTML ficar pronto. Ali o programa ganha um nome novo, `document`, que é a página, e pode procurar nela, mudar o que está escrito e ouvir o que a pessoa faz.',
        },
        {
          k: "codigo",
          lang: "js",
          title: "tela.js, só o envio",
          code: 'const form = document.querySelector("#nova");\n\nform.addEventListener("submit", async (evento) => {\n  evento.preventDefault();\n  const dados = Object.fromEntries(new FormData(form));\n\n  const resposta = await fetch("/reservas", {\n    method: "POST",\n    headers: { "Content-Type": "application/json" },\n    body: JSON.stringify(dados),\n  });\n  console.log(resposta.status);\n});',
          notes: [
            { from: 1, text: 'Acha o elemento com `id="nova"`. O `#` quer dizer id.' },
            {
              from: 3,
              text: "Quando o formulário for enviado, chame esta função. Ela só roda nessa hora.",
            },
            {
              from: 4,
              text: "Impede o envio de fábrica, que recarregaria a página no meio do seu pedido.",
            },
            {
              from: 5,
              text: "Os pares do formulário, em ficha: a linha que você já usou no Console.",
            },
            {
              from: 7,
              to: 11,
              text: "O pedido: endereço, método, aviso do formato e o corpo em JSON. A mesma forma do seu `pedir.js`.",
            },
          ],
        },
        {
          k: "texto",
          text: "Repare em quem é ouvido: o formulário, e não o botão. O envio também acontece quando a pessoa aperta Enter num campo, e quem ouve só o clique perde esse caminho. O `required` continua valendo: se faltar um campo, o navegador reclama e o `submit` nem acontece.",
        },
        {
          k: "texto",
          text: 'Um detalhe muda em relação às aulas anteriores. O campo de hora entrega `"08:00"`, em texto, e não o número 8. Aqui a hora viaja assim, e as outras peças acompanham: na tabela, as colunas `inicio` e `fim` passam a ser `TEXT`; no servidor, `/^\\d\\d:\\d\\d$/.test(corpo.inicio)` toma o lugar do `typeof` e pergunta se o texto tem dois dígitos, dois-pontos e dois dígitos. Faça o mesmo com o `fim`. A sua regra continua valendo, porque hora com dois dígitos se compara certo como texto. Apague o `lavanderia.db` de estudo depois da troca, porque `IF NOT EXISTS` não mexe numa tabela que já existe.',
        },
        {
          k: "texto",
          text: "Não esqueça o porteiro. O seu servidor só entrega o que você escreveu na lista dele, e `/tela.js` ainda não está lá. Acrescente esse caminho ao lado do `/`, com `Content-Type: text/javascript; charset=utf-8`. Se a página sair sem as cores, falta também o `/estilo.css`, com `text/css; charset=utf-8`. Se a página abrir e nada reagir, aperte F12: um 404 na aba Rede diz que o arquivo não chegou, e uma linha vermelha no Console diz que ele chegou e quebrou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-formulario-que-fala",
            kind: "web",
            level: "pratica",
            title: "O formulário que fala",
            prompt:
              "O HTML traz um servidor de mentira que responde ao `fetch`, para você treinar sem rede. Escreva o JavaScript do envio:\n- segure o envio de fábrica;\n- mande um `POST` para `/reservas`, com `apto`, `inicio` e `fim` em JSON;\n- depois que o servidor responder, escreva `Reserva feita` no parágrafo `#aviso`.\n\nEnter dentro de um campo precisa funcionar também. A recusa fica para o próximo capítulo.",
            editable: ["js"],
            starter: {
              html: TELA_ENVIO,
              css: CSS,
              js: 'const form = document.querySelector("#nova");\nconst aviso = document.querySelector("#aviso");\n\naviso.textContent = "Reserva feita";\n',
            },
            solution: { html: TELA_ENVIO, css: CSS, js: ENVIA },
            tests: [
              {
                name: "ao abrir, nada foi enviado e não há aviso",
                hint: "O que está solto no arquivo roda ao abrir. Ponha dentro da função do `submit`.",
                check:
                  "await wait(60); return !servidor.pedidos.includes('POST') && textOf('#aviso') === ''",
              },
              {
                name: "a reserva chega à tabela do servidor",
                hint: "O corpo vai com `JSON.stringify(dados)`, e `dados` sai do `FormData` do formulário.",
                check: `${RESERVAR("31", "10:00", "11:00")} const t = servidor.tabela; return t.length === 2 && t[1].apto === '31' && t[1].inicio === '10:00' && t[1].fim === '11:00'`,
              },
              {
                name: "a página não recarrega: o envio de fábrica foi segurado",
                hint: "`evento.preventDefault()` é a primeira linha da função, antes de qualquer `await`.",
                check: `let seguro = null; document.addEventListener('submit', (e) => { seguro = e.defaultPrevented; }); ${RESERVAR("31", "10:00", "11:00")} return seguro === true`,
              },
              {
                name: "Enter no campo também envia, uma vez só",
                hint: "Ouça o `submit` do formulário, e não o clique do botão.",
                check:
                  "await type('[name=inicio]', '10:00'); await type('[name=fim]', '11:00'); await type('[name=apto]', '31'); await key('[name=apto]', 'Enter'); await wait(90); return servidor.tabela.length === 2 && servidor.pedidos.filter((p) => p === 'POST').length === 1",
              },
              {
                name: "o aviso só aparece depois da resposta",
                hint: "Há um `await` na frente do `fetch`?",
                check:
                  "await type('[name=apto]', '31'); await type('[name=inicio]', '10:00'); await type('[name=fim]', '11:00'); let cedo = false; const o = new MutationObserver(() => { if (servidor.tabela.length < 2 && /reserva feita/i.test(textOf('#aviso'))) cedo = true; }); o.observe($('#aviso'), { childList: true, characterData: true, subtree: true }); await click('#nova button'); await wait(90); return !cedo && /reserva feita/i.test(textOf('#aviso'))",
              },
            ],
            hints: [
              'Comece por `form.addEventListener("submit", async (evento) => { ... });` e ponha tudo lá dentro.',
              "Dentro: `evento.preventDefault();`, depois `const dados = Object.fromEntries(new FormData(form));`, depois o `await fetch(...)`.",
              '`await fetch("/reservas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados) });`. A linha do aviso vem depois dela.',
            ],
            explain:
              "Agora experimente reservar das 08:00 às 09:00 na prévia. A tela festeja, e a Célia já estava lá. O seu código espera a resposta e não olha o que ela diz. É o defeito da abertura desta aula, e ele cabe em três linhas.",
          },
        },
      ],
    },
    {
      id: "ouvir-o-nao",
      title: "Ouvir o não",
      covers: ["fs-primeira-fatia--ouvir-a-recusa"],
      blocks: [
        {
          k: "texto",
          text: "Horário já ocupado tem código próprio, o 409, de conflito: o pedido está bem escrito e bate com algo que já existe. Para o `fetch`, porém, uma recusa é uma resposta entregue com sucesso. Ele não lança erro nenhum. Quem separa é `resposta.ok`, verdadeiro só para os códigos de 200 a 299.",
        },
        {
          k: "tabela",
          caption: "Três finais para o mesmo envio",
          head: ["O que houve", "O que o `fetch` faz", "O que a tela deve dizer"],
          rows: [
            ["201, gravou", "Devolve a resposta, com `ok` verdadeiro", "Reserva feita"],
            [
              "409, ocupado",
              "Devolve a resposta, com `ok` falso",
              "A frase que o servidor mandou no corpo",
            ],
            [
              "A rede caiu no meio",
              "Lança um erro, e o `catch` segura",
              "Que não se sabe se gravou",
            ],
          ],
        },
        {
          k: "texto",
          text: "A terceira linha pede honestidade. O pedido pode ter chegado e a resposta, se perdido na volta. Dizer que não gravou seria chute, e a pessoa reservaria duas vezes. Peça que ela confira a lista.",
        },
        {
          k: "texto",
          text: "Nas duas recusas, não limpe o formulário. Quem digitou apartamento, dia e hora só precisa trocar a hora. Apagar tudo castiga a pessoa por um horário que ela não tinha como saber que estava tomado.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "No servidor, a pergunta vem antes da gravação",
          code: 'const nova = { ...corpo, maquina: Number(corpo.maquina) };\nconst resultado = podeReservar(listarDia(nova.dia), nova);\n\nif (resultado === "horário inválido") {\n  return { status: 422, corpo: { erro: "O fim precisa vir depois do início." } };\n}\nif (resultado === "ocupada") {\n  return { status: 409, corpo: { erro: "Esse horário já tem dono. Escolha outro." } };\n}\nreturn { status: 201, corpo: criarReserva(nova) };',
          notes: [
            {
              from: 1,
              text: "Os três pontos copiam os campos do pedido, e o que vem depois troca a máquina. O formulário mandou texto, e a coluna guarda número: sem converter, os dois nunca seriam iguais, e nenhum choque apareceria.",
            },
            {
              from: 2,
              text: "A sua regra de `regra.js`, com a lista daquele dia, que `banco.js` traz da tabela. Das 8:30 às 9:30 ela também recusa, se alguém está das 8 às 9.",
            },
            {
              from: 8,
              text: "A frase diz o que houve e o que fazer. É ela que a tela vai mostrar.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "recusado-ou-perdido",
            kind: "prever",
            lang: "js",
            level: "pratica",
            title: "Recusado ou perdido?",
            prompt:
              "`pedir` faz o papel do `fetch` em dois casos: horário ocupado e queda da rede. Escreva o que aparece, uma linha por vez.",
            code: 'async function pedir(caso) {\n  if (caso === "queda") throw new Error("sem rede");\n  return { status: 409, ok: false };\n}\n\nasync function enviar(caso) {\n  try {\n    const resposta = await pedir(caso);\n    console.log(resposta.status);\n    if (resposta.ok) console.log("feita");\n    else console.log("recusada");\n  } catch {\n    console.log("não se sabe");\n  }\n}\n\nawait enviar("ocupado");\nawait enviar("queda");',
            accept: ["409\nrecusada\nnão se sabe"],
            hints: [
              "No primeiro caso, alguma linha lança erro?",
              "No segundo, a função `pedir` não devolve nada. A linha seguinte ao `await` chega a rodar?",
            ],
            explain:
              "O `catch` não participou do primeiro caso, embora a pessoa tenha recebido um não. Quem só usa `try` e `catch` acha que tratou os erros, e tratou apenas a queda da rede. São duas perguntas diferentes, e a tela precisa fazer as duas.",
          },
        },
      ],
    },
    {
      id: "a-lista-e-do-servidor",
      title: "A lista é do servidor",
      covers: ["fs-primeira-fatia--lista-do-servidor", "fs-primeira-fatia--texto-nao-e-html"],
      blocks: [
        {
          k: "texto",
          text: "Gravou, e a lista precisa mudar. A tentação é acrescentar o que a pessoa digitou, já que está ali na mão. Mas a tela sabe só o que foi digitado. O servidor pode ter arrumado ` 31b ` para `31B`, e a Nair pode ter reservado enquanto o Leo escolhia a hora. Pergunte de novo a quem sabe, e refaça a lista inteira.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Um item da lista, criado pelo programa",
          code: 'const lista = document.querySelector("#lista");\n\nconst item = document.createElement("li");\nitem.textContent = "08:00, apto 12";\nlista.replaceChildren(item);',
          notes: [
            { from: 3, text: "Cria um `<li>` solto, que ainda não está na página." },
            { from: 4, text: "Escreve dentro dele, como texto." },
            {
              from: 5,
              text: "Troca tudo o que havia na lista pelo que você entregar. Com vários itens numa lista, espalhe com três pontos: `replaceChildren(...itens)`.",
            },
          ],
        },
        {
          k: "comparacao",
          left: {
            title: "innerHTML",
            verdict: "evite",
            text: "Lê o que recebe como página. Se alguém escrever no apartamento um pedaço de HTML com um programa dentro, ele roda no aparelho de quem abrir a lista.",
          },
          right: {
            title: "textContent",
            verdict: "prefira",
            text: "Escreve letra por letra. Um `<b>` digitado aparece como `<b>` na tela, feio e inofensivo.",
          },
        },
        {
          k: "texto",
          text: "É a mesma ideia da interrogação no SQL, agora do outro lado: o que veio de uma pessoa é dado, e nunca deve ser lido como comando. O texto gravado hoje pelo morador do 9 vai aparecer amanhã na tela de todos os outros.",
        },
        {
          k: "texto",
          text: "Buscar também demora e também falha. Enquanto a primeira lista não chega, a página mostra um espaço vazio, e vazio pode ser lido como dia livre. Uma linha com `Carregando` já desfaz a dúvida. E uma lista que chegou sem nenhuma reserva merece a sua própria frase, como `Nenhuma reserva hoje`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "mostre-o-que-esta-gravado",
            kind: "web",
            level: "pratica",
            title: "Mostre o que está gravado",
            prompt:
              "O mesmo servidor de mentira, agora para ler. Busque `/reservas` com `fetch` e mostre um `<li>` para cada reserva em `#lista`, com a hora e o apartamento, na ordem em que vierem.\n- A lista aparece sozinha ao abrir a página.\n- O botão Atualizar busca de novo e refaz a lista, sem repetir itens.\n- O que as pessoas digitaram aparece como texto, mesmo que pareça HTML.",
            editable: ["js"],
            starter: {
              html: TELA_LISTA,
              css: CSS,
              js: 'const lista = document.querySelector("#lista");\n\nlista.innerHTML = "<li>08:00, apto 12</li>";\n',
            },
            solution: { html: TELA_LISTA, css: CSS, js: LISTA },
            tests: [
              {
                name: "ao abrir, a lista vem do servidor",
                hint: "Chame a sua função uma vez, solta no fim do arquivo.",
                check:
                  "await wait(60); const i = $$('#lista li'); return servidor.pedidos.includes('GET') && i.length === 1 && /0?8(:00|h)/.test(textOf(i[0])) && /\\b12\\b/.test(textOf(i[0]))",
              },
              {
                name: "Atualizar traz o que outra pessoa reservou, na ordem do servidor",
                hint: "O botão chama a mesma função. `map` transforma cada reserva num `<li>`.",
                check:
                  "await wait(60); servidor.tabela.push({ id: 2, apto: '40', inicio: '07:00', fim: '08:00' }, { id: 3, apto: '31B', inicio: '09:00', fim: '10:00' }); await click('#atualizar'); await wait(60); const i = $$('#lista li').map((e) => textOf(e)); return i.length === 3 && i[0].includes('40') && i[1].includes('12') && i[2].includes('31B')",
              },
              {
                name: "clicar três vezes não repete nada",
                hint: "`replaceChildren` troca a lista inteira. `append` só acrescenta no fim.",
                check:
                  "await wait(60); for (let n = 0; n < 3; n++) { await click('#atualizar'); await wait(30); } await wait(30); return $$('#lista li').length === 1",
              },
              {
                name: "o que parece HTML aparece como foi escrito",
                hint: "Procure `innerHTML` no seu código.",
                check:
                  "await wait(60); servidor.tabela.push({ id: 2, apto: '<b>9</b>', inicio: '22:00', fim: '23:00' }); await click('#atualizar'); await wait(60); return $$('#lista b').length === 0 && textOf('#lista').includes('<b>9</b>')",
              },
            ],
            hints: [
              "Escreva `async function carregar()` com três passos: buscar, ler com `await resposta.json()` e desenhar.",
              "Para desenhar: `const itens = reservas.map((r) => { ... return item; });`, com `createElement` e `textContent` dentro. Depois, `lista.replaceChildren(...itens);`.",
              'No fim do arquivo: `document.querySelector("#atualizar").addEventListener("click", carregar);` e `carregar();`.',
            ],
            explain:
              "Uma função só busca e desenha, e todo mundo a chama: a abertura da página, o botão e, no desafio, o envio. Quando há dois jeitos de mudar a lista, um dia eles discordam. Refazer tudo parece desperdício, e para vinte reservas ninguém nota.",
          },
        },
      ],
    },
    {
      id: "a-lista-parada",
      title: "A lista parada",
      covers: ["fs-primeira-fatia--quando-a-lista-nao-muda"],
      blocks: [
        {
          k: "texto",
          text: "Você reserva, a tela diz que deu certo, e a lista continua igual. Aperta F5, e a reserva aparece. É um defeito de emenda: cada peça, sozinha, funciona. Antes de mexer no código, lembre do caminho da primeira aula e pergunte em ordem, do pedido para a tela.",
        },
        {
          k: "comparacao",
          left: {
            title: "A leitura sai antes",
            verdict: "evite",
            code: {
              lang: "js",
              code: 'fetch("/reservas", {\n  method: "POST",\n  body: JSON.stringify(dados),\n});\nawait carregar();',
            },
            text: "Os dois pedidos partem juntos. Se a leitura chegar primeiro, volta sem a reserva nova.",
          },
          right: {
            title: "A leitura espera",
            verdict: "prefira",
            code: {
              lang: "js",
              code: 'const resposta = await fetch("/reservas", {\n  method: "POST",\n  body: JSON.stringify(dados),\n});\nif (resposta.ok) await carregar();',
            },
            text: "A lista só é pedida depois que o servidor disse que gravou.",
          },
        },
        {
          k: "texto",
          text: "A versão da esquerda tem um disfarce: ela funciona de vez em quando. No seu computador, com o servidor ao lado, a gravação pode ganhar a corrida em todos os testes. Para forçar o defeito a aparecer, use a opção de rede lenta na aba Rede. O que depende de sorte costuma falhar primeiro no celular dos outros.",
        },
        {
          k: "texto",
          text: "Os suspeitos são três, nesta ordem. O pedido saiu e foi aceito? A linha está na tabela? A página pediu a lista outra vez, depois da resposta? Cada pergunta se responde olhando, sem mudar nada: a aba Rede para a primeira e a última, o comando que desenha a tabela para a do meio.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "siga-o-pedido",
            kind: "ordenar",
            level: "pratica",
            title: "Siga o pedido",
            prompt:
              "Célia reservou às 10, leu `Reserva feita` e não viu a reserva na lista. Ponha a investigação em ordem. Cada passo só faz sentido se o anterior deu o que diz.",
            items: [
              "Na aba Rede, ver se o `POST` saiu e com que código voltou",
              "Voltou 201: procurar a linha das 10 na tabela, sem passar pela página",
              "A linha está lá: ver na aba Rede se houve um `GET` depois do `POST`",
              "Houve, mas ele partiu antes de o `POST` terminar: procurar o `await` que falta",
              "Pôr o `await` e repetir o teste com a rede lenta ligada",
            ],
            hints: [
              "O caminho é: pedido, tabela, leitura, tela.",
              "Cada item começa repetindo o que o passo anterior descobriu.",
            ],
            explain:
              "Em cada passo você elimina metade do sistema. Se o `POST` tivesse voltado 409, o defeito seria a tela que comemora sem olhar. Se a linha não estivesse na tabela, seria o servidor que diz 201 sem gravar. Quem começa trocando código no escuro conserta às vezes, e não sabe o quê.",
          },
        },
      ],
    },
    {
      id: "no-aparelho-do-vizinho",
      title: "No aparelho do vizinho",
      covers: ["fs-primeira-fatia--abrir-no-celular", "fs-primeira-fatia--porta-encaminhada"],
      blocks: [
        {
          k: "texto",
          text: "`localhost` quer dizer este aparelho. No celular, ele procura um servidor dentro do próprio celular. Se os dois estão no mesmo Wi-Fi, use o endereço do computador na rede, algo como `192.168.0.12`, seguido de `:3000`. A página do tópico traz um comando que mostra o seu.",
        },
        {
          k: "texto",
          text: "O segundo caminho é o Codespaces, em que a porta 3000 ganha um endereço `https` próprio. Ela nasce privada. Se você a marcar como pública, entra qualquer um que tenha o endereço, então feche quando terminar. Nos dois caminhos vale o mesmo cuidado: ainda não existe login, e por isso os moradores da sua tabela são inventados.",
        },
        {
          k: "texto",
          text: "Teste por partes, como sempre. Abra primeiro no próprio computador, trocando `localhost` pelo endereço da rede. Se abrir ali e não no celular, o servidor está bom, e o obstáculo está entre os dois aparelhos. Na primeira vez, o sistema pode perguntar se o Node tem licença para receber conexões, e quem fechou essa janela sem ler pode ter respondido que não. O endereço também pode mudar quando o computador volta a se conectar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "por-que-nao-abre",
            kind: "associar",
            level: "pratica",
            title: "Por que não abre?",
            prompt:
              "Cinco vizinhos tentaram abrir a lavanderia. Ligue o que cada um contou ao primeiro suspeito.",
            pairs: [
              {
                left: "Digitei localhost:3000 no celular, e nada",
                right: "Esse nome aponta para o próprio telefone",
              },
              {
                left: "Pus os números certos, fica carregando e desiste",
                right: "O firewall do computador barra a entrada",
              },
              {
                left: "Uso o Wi-Fi de visitantes do prédio",
                right: "Essa rede isola um aparelho do outro",
              },
              {
                left: "O link do Codespaces só abre para você",
                right: "A porta continua privada",
              },
              {
                left: "Abre o título e o formulário, mas a lista fica vazia",
                right: "Um `fetch` com a máquina escrita no endereço",
              },
            ],
            hints: [
              "Em quatro casos a página nem chega. Num deles ela chega, e só um pedaço falha.",
              "Firewall é o porteiro da rede do computador: quem é barrado por ele fica esperando.",
            ],
            explain:
              "São suspeitos, e não certezas: confira um por vez, do mais simples ao mais chato. O último caso é o mais instrutivo, porque prova que a rede está boa. O defeito viajou junto com a página, dentro do seu próprio código.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-lista-vazia-da-nair",
            kind: "achar-linha",
            lang: "js",
            level: "pratica",
            title: "A lista vazia da Nair",
            prompt:
              "No seu computador, tudo funciona. No celular da Nair, a página abre, ela consegue reservar, e a lista nunca aparece. Marque a linha que só funciona no seu computador.",
            code: 'async function carregar() {\n  const resposta = await fetch("http://localhost:3000/reservas");\n  const reservas = await resposta.json();\n  desenhar(reservas);\n}\n\nasync function enviar(dados) {\n  const resposta = await fetch("/reservas", {\n    method: "POST",\n    headers: { "Content-Type": "application/json" },\n    body: JSON.stringify(dados),\n  });\n  if (resposta.ok) await carregar();\n}',
            lines: [2],
            hints: [
              "Ela consegue reservar. O que os dois `fetch` têm de diferente?",
              "Que aparelho a palavra `localhost` indica, quando quem lê o código é o celular?",
            ],
            explain:
              "O JavaScript da página roda no aparelho de quem abriu. Só com `/reservas`, o navegador completa com o endereço de onde a página veio, seja ele qual for. É o prêmio por ter servido a página e os dados do mesmo lugar, e continua valendo no dia em que o sistema tiver um endereço de verdade.",
          },
        },
      ],
    },
    {
      id: "outra-pessoa-liga",
      title: "Outra pessoa liga o seu programa",
      covers: ["fs-primeira-fatia--leia-me-e-primeiro-clone"],
      blocks: [
        {
          k: "texto",
          text: "Falta a última emenda, entre você e quem vier depois. Um sistema que só liga no seu computador ainda depende da sua memória. O arquivo `README.md`, na raiz do projeto, é a primeira coisa que o GitHub mostra, e cinco linhas bastam: o que é, a versão do Node, como instalar, como ligar e que endereço abrir.",
        },
        {
          k: "texto",
          text: "O banco não vai junto, porque `lavanderia.db` está no `.gitignore`. Tudo bem: o seu programa cria a tabela ao ligar, com `CREATE TABLE IF NOT EXISTS`, e a pessoa começa com a lista vazia. Se ela receber `no such table`, foi essa linha que não rodou.",
        },
        {
          k: "texto",
          text: "A prova final é entregar o endereço do repositório a alguém e ficar em silêncio. Cada pergunta que a pessoa fizer é uma linha que falta. Se não houver ninguém por perto, clone o projeto numa pasta nova e siga o texto ao pé da letra, sem completar de cabeça.",
        },
        {
          k: "terminal",
          title: "O que o Rui vai fazer",
          lines: [
            { cmd: "git clone endereco-do-repositorio lavanderia" },
            { cmd: "cd lavanderia" },
            { cmd: "npm ci" },
            { cmd: "npm run dev" },
          ],
        },
        {
          k: "texto",
          text: "São quatro comandos, e cada um pode esbarrar em algo que só existe na sua máquina: um pacote que você instalou e não anotou, um arquivo que ficou de fora do último commit, uma pasta que você criou à mão. O clone numa pasta nova mostra tudo isso em dois minutos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cinco-linhas-para-o-rui",
            kind: "texto",
            level: "pratica",
            title: "Cinco linhas para o Rui",
            prompt:
              "Rui nunca viu o projeto e tem o Node instalado. Escreva o `README` da lavanderia:\n- o que o programa faz, em uma frase;\n- que versão do Node usar;\n- o comando que instala o que o `package-lock.json` pede;\n- o comando que liga o servidor;\n- o endereço para abrir no navegador.\n\nA plataforma confere se as cinco informações estão ali, não o estilo. Leia o modelo depois e compare.",
            starter: "Lavanderia\n\n",
            rules: [
              {
                name: "diz o que o programa faz",
                must: [
                  "(reserv|hor[áa]rio|agend|marc)[\\s\\S]*(m[áa]quina|lavanderia|lavadora|roupa)|(m[áa]quina|lavanderia|lavadora|roupa)[\\s\\S]*(reserv|hor[áa]rio|agend|marc)",
                ],
                fix: "Falta uma frase que diga para que serve, como reservar horário nas máquinas do prédio.",
              },
              {
                name: "diz a versão do Node",
                must: [
                  "node(\\.?js)?([^\\n]{0,39}\\D)?\\d{2}(?!\\d)|(^|\\D)\\d{2}(?!\\d)[^\\n]{0,20}node",
                ],
                fix: "Escreva o número da versão perto da palavra Node, como Node 26.",
              },
              {
                name: "traz o comando que instala",
                must: ["npm (ci|clean-install)\\b"],
                fix: "O comando que segue o `package-lock.json` à risca é `npm ci`.",
              },
              {
                name: "traz o comando que liga",
                must: ["npm (run [a-z][\\w:-]*|start)\\b|node (--[\\w-]+ )*[\\w./-]+\\.m?js"],
                fix: "Escreva o comando inteiro, como `npm run dev` ou `node servidor.js`.",
              },
              {
                name: "traz o endereço para abrir",
                must: ["localhost:\\d{2,5}|127\\.0\\.0\\.1:\\d{2,5}"],
                fix: "Falta o endereço com a porta, como `http://localhost:3000`.",
              },
              {
                name: "cabe numa olhada",
                minChars: 80,
                maxChars: 900,
                fix: "Entre 80 e 900 letras. Se passou, corte a história do projeto: aqui é só para ligar.",
              },
            ],
            model:
              "Lavanderia do prédio\n\nPágina para reservar horário nas máquinas de lavar. Os dados são inventados.\n\n1. Tenha o Node 26 (confira com `node --version`).\n2. Instale: `npm ci`\n3. Ligue: `npm run dev`\n4. Abra http://localhost:3000 no navegador.\n\nA lista começa vazia: o arquivo do banco nasce sozinho na primeira vez.",
            hints: [
              "Escreva na ordem em que o Rui vai fazer: conferir a versão, instalar, ligar, abrir.",
              "Os comandos são `npm ci` e o que você usa para ligar, como `npm run dev`. O endereço leva a porta.",
            ],
            explain:
              "Dizer a versão evita a primeira meia hora perdida, porque no Node 24 a classe do SQLite tem outro nome. E a frase sobre a lista vazia responde a uma pergunta antes que ela seja feita. Um bom leia-me nasce das dúvidas de quem tentou, então atualize depois de cada pessoa.",
          },
        },
        {
          k: "texto",
          text: "Agora junte tudo. No desafio, a página inteira conversa com o servidor de mentira, que sabe recusar e sabe cair. Quando passar, leve o mesmo `tela.js` para o seu projeto. O seu servidor pede uma coisa a mais do que o de mentira: o dia.",
        },
        {
          k: "texto",
          text: 'Na sua página, ponha `id="nova"` no formulário e acrescente um parágrafo com `id="aviso"` e uma `<ul id="lista">`. O dia e a máquina vão junto sozinhos, porque o `FormData` recolhe todo campo com `name`. E a sua tabela guarda muitos dias: peça a lista de um só, como em `/reservas?dia=2027-03-20`, e leia esse dia no servidor com `new URL(pedido.url, "http://localhost").searchParams.get("dia")`. É ele que vai para `listarDia`.',
        },
        {
          k: "codigo",
          lang: "js",
          title: "O que muda no tela.js do seu projeto",
          code: 'let dia = "2027-03-20";\n\nasync function carregar() {\n  const resposta = await fetch("/reservas?dia=" + dia);\n  // o resto da função fica igual\n}\n\n// no envio, logo antes de form.reset():\ndia = dados.dia;',
          notes: [
            {
              from: 1,
              text: "O dia que a lista mostra quando a página abre. Sem ele, o banco procura por nada e devolve uma lista vazia, sem erro nenhum.",
            },
            {
              from: 9,
              text: "Mostra o dia da reserva que acabou de entrar. A ordem importa: o `form.reset()` esvazia também o campo do dia, e lê-lo depois traria um texto em branco.",
            },
          ],
        },
      ],
    },
  ],
  challenge: {
    id: "a-fatia-inteira",
    kind: "web",
    level: "desafio",
    title: "A fatia inteira",
    prompt:
      'Escreva o JavaScript que liga a página ao servidor. O de mentira grava, recusa horário ocupado com `{ erro: "..." }` e pode cair.\n- Ao abrir, mostre em `#lista` um `<li>` para cada reserva, com hora e apartamento.\n- Ao enviar, segure o envio de fábrica e mande um `POST` para `/reservas` em JSON.\n- Se gravou: escreva `Reserva feita` em `#aviso`, limpe os campos e busque a lista de novo.\n- Se foi recusado: escreva em `#aviso` a frase que veio do servidor e deixe os campos como estão.\n- Se o servidor não respondeu: avise com uma frase sua e deixe os campos como estão.\n\nO que as pessoas digitaram aparece como texto, nunca como HTML.',
    editable: ["js"],
    starter: { html: TELA_TODA, css: CSS, js: ENVIA },
    solution: { html: TELA_TODA, css: CSS, js: FATIA },
    tests: [
      {
        name: "ao abrir, a lista vem do servidor",
        hint: "Uma função `carregar`, chamada uma vez no fim do arquivo.",
        check:
          "await wait(60); const i = $$('#lista li'); return i.length === 1 && /0?8(:00|h)/.test(textOf(i[0])) && /\\b12\\b/.test(textOf(i[0]))",
      },
      {
        name: "a reserva aparece como o servidor gravou",
        hint: "Digite ` 31b ` e veja o que o servidor guarda. Peça a lista de novo em vez de usar o que foi digitado.",
        check: `await wait(60); ${RESERVAR(" 31b ", "10:00", "11:00")} return $$('#lista li').length === 2 && textOf('#lista').includes('31B') && /reserva feita/i.test(textOf('#aviso'))`,
      },
      {
        name: "a lista traz também o que outra pessoa reservou nesse meio-tempo",
        hint: "Depois de gravar, busque a lista inteira. E a busca precisa esperar a gravação terminar.",
        check: `await wait(60); servidor.tabela.push({ id: 2, apto: '40', inicio: '09:00', fim: '10:00' }); ${RESERVAR("31", "10:00", "11:00")} const t = $$('#lista li').map((e) => textOf(e)); return t.length === 3 && t[1].includes('40') && t[2].includes('31')`,
      },
      {
        name: "depois de gravar, os campos ficam limpos",
        hint: "`form.reset()` limpa todos de uma vez.",
        check: `await wait(60); ${RESERVAR("31", "10:00", "11:00")} return ['apto', 'inicio', 'fim'].every((n) => $('[name=' + n + ']').value === '')`,
      },
      {
        name: "horário ocupado: a frase do servidor aparece, e nada se perde",
        hint: "`if (!resposta.ok)`: leia o corpo com `await resposta.json()`, mostre o campo `erro` e saia com `return`.",
        check: `await wait(60); ${RESERVAR("40", "08:30", "09:30")} return textOf('#aviso').includes('Já há reserva das 08:00 às 09:00') && !/reserva feita/i.test(textOf('#aviso')) && $$('#lista li').length === 1 && $('[name=apto]').value === '40' && $('[name=inicio]').value === '08:30' && $('[name=fim]').value === '09:30'`,
      },
      {
        name: "trocar a hora depois da recusa funciona",
        check: `await wait(60); ${RESERVAR("40", "08:00", "09:00")} await type('[name=inicio]', '11:00'); await type('[name=fim]', '12:00'); await click('#nova button'); await wait(90); return $$('#lista li').length === 2 && /reserva feita/i.test(textOf('#aviso')) && !textOf('#aviso').includes('Já há')`,
      },
      {
        name: "o servidor caiu: a tela avisa, não festeja e não apaga",
        hint: "Um `try` em volta do envio. O `catch` é para quando a resposta não veio.",
        check: `await wait(60); servidor.foraDoAr = true; ${RESERVAR("31", "10:00", "11:00")} return textOf('#aviso') !== '' && !/reserva feita/i.test(textOf('#aviso')) && $('[name=apto]').value === '31'`,
      },
      {
        name: "o envio de fábrica foi segurado, e cada envio faz um `POST` só",
        check: `await wait(60); let seguro = null; document.addEventListener('submit', (e) => { seguro = e.defaultPrevented; }); ${RESERVAR("31", "10:00", "11:00")} return seguro === true && servidor.pedidos.filter((p) => p === 'POST').length === 1`,
      },
      {
        name: "o que parece HTML aparece como foi escrito",
        hint: "`textContent`, e não `innerHTML`.",
        check: `await wait(60); ${RESERVAR("<i>9</i>", "12:00", "13:00")} return $$('#lista i').length === 0 && textOf('#lista').includes('<I>9</I>')`,
      },
    ],
    hints: [
      "Traga a função `carregar` do terceiro capítulo e chame-a em dois lugares: no fim do arquivo e depois de gravar.",
      "No envio, guarde a resposta: `const resposta = await fetch(...)`. Se `!resposta.ok`, mostre `(await resposta.json()).erro` e use `return`.",
      "Ponha tudo, do `fetch` ao `await carregar()`, dentro de um `try`. No `catch`, só a frase de que não houve resposta.",
    ],
    explain:
      "Este arquivo de umas cinquenta linhas é uma fatia: atravessa tela, servidor e tabela, e conta a verdade em cada final. O que vem no resto da área engrossa cada parte, com login, regra que resiste a dois cliques juntos e publicação. O desenho continua este: pedir, ouvir, mostrar o que está gravado.",
  },
  recap: [
    "Ouça o `submit` do formulário e chame `preventDefault` antes de qualquer `await`.",
    "Para o `fetch`, um 409 é resposta entregue. Quem separa é `resposta.ok`, e o `catch` é só para a rede.",
    "Na recusa, mostre a frase do servidor e não apague o que foi digitado.",
    "A lista vem do servidor, ao abrir e depois de cada gravação, com `await` no meio.",
    "O que veio de uma pessoa vai para a tela com `textContent`.",
    "Peça `/reservas`, sem nome de máquina, e teste o README com outra pessoa.",
  ],
};
