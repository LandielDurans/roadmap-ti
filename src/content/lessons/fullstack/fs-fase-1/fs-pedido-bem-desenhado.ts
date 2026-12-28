import type { Lesson } from "@/domain/lesson";

const CASAR = `function casar(molde, caminho) {
  const doMolde = molde.split("/");
  const doCaminho = caminho.split("/");
  if (doMolde.length !== doCaminho.length) return null;

  const parametros = {};
  for (let i = 0; i < doMolde.length; i = i + 1) {
    const parte = doMolde[i];
    if (parte.startsWith(":")) {
      if (doCaminho[i] === "") return null;
      parametros[parte.slice(1)] = decodeURIComponent(doCaminho[i]);
    } else if (parte !== doCaminho[i]) {
      return null;
    }
  }
  return parametros;
}
`;

const ROTAS = `const rotas = [
  { metodo: "GET", caminho: "/reservas", acao: "listar" },
  { metodo: "POST", caminho: "/reservas", acao: "criar" },
  { metodo: "GET", caminho: "/reservas/:id", acao: "ver" },
  { metodo: "DELETE", caminho: "/reservas/:id", acao: "cancelar" },
  { metodo: "GET", caminho: "/predios/:predio/maquinas/:id", acao: "verMaquina" },
];
`;

/** A rede do elevador: engole a resposta das primeiras vezes e anota cada envio. */
const ELEVADOR = `const elevador = (quedas, status = 200) => {
  const envios = [];
  const enviar = async (pedido) => {
    envios.push(pedido);
    await null;
    if (envios.length <= quedas) throw new TypeError("Failed to fetch");
    return { status };
  };
  return { enviar, envios };
};
const viver = async (quedas, pedido, status) => {
  const rede = elevador(quedas, status);
  const r = await pedirComCalma(rede.enviar, pedido).catch((e) => ({ situacao: "caiu: " + e.message }));
  return [r?.situacao, r?.resposta?.status ?? null, rede.envios.length];
};`;

export const lesson: Lesson = {
  topicId: "fs-pedido-bem-desenhado",
  opening:
    "Leo, do 31, resolve cancelar a reserva dentro do elevador. Toca em Cancelar, o sinal some e nada acontece. No térreo ele toca de novo, e a tela responde: não encontrado. Leo vai atrás do síndico, certo de que a reserva continua lá. Ela já estava cancelada desde o primeiro toque. O servidor não mentiu em nenhum momento. O que faltou combinar?",
  goal: "No fim você transforma as ações de uma tela em pedidos com método, endereço e código de resposta, escreve a função que acha a rota de cada um e programa a tela para repetir só o que pode ser repetido.",
  chapters: [
    {
      id: "a-tela-pede-primeiro",
      title: "A tela pede primeiro",
      covers: ["fs-pedido-bem-desenhado--acoes-antes", "fs-pedido-bem-desenhado--nome-e-verbo"],
      blocks: [
        {
          k: "texto",
          text: "Na fase passada havia dois pedidos, listar e criar. Agora entram cancelar, trocar o horário, ver as minhas. Antes de inventar endereços, pegue uma folha e escreva o que a pessoa faz na tela. Para cada ação, anote duas coisas: o que o servidor precisa saber e o que a pessoa vê depois.",
        },
        {
          k: "tabela",
          caption: "A folha, antes de qualquer endereço",
          head: ["A pessoa", "O servidor precisa saber", "A tela mostra depois"],
          rows: [
            ["Abre o dia 20", "O dia", "As reservas daquele dia"],
            ["Reserva", "Apartamento, máquina, dia, começo e fim", "A lista com a dela"],
            ["Troca o horário", "Qual reserva, e as horas novas", "A linha com a hora nova"],
            ["Cancela", "Qual reserva", "A lista sem ela"],
          ],
        },
        {
          k: "texto",
          text: "A folha corta trabalho. Se nenhuma linha dela pede um endereço, ele não precisa existir ainda. E ela mostra uma repetição: quase tudo fala da mesma coisa, a reserva. O que muda é o que se faz com ela. O HTTP já separa essas duas partes, a coisa e a ação.",
        },
        {
          k: "comparacao",
          left: {
            title: "A ação escondida no nome",
            verdict: "evite",
            code: {
              lang: "http",
              code: "POST /cancelarReserva\nPOST /reservas/trocarHora\nPOST /listar_do_dia",
            },
            text: "Cada nome é uma surpresa. Quem escreve a tela precisa perguntar um por um.",
          },
          right: {
            title: "A coisa no caminho, a ação no método",
            verdict: "prefira",
            code: {
              lang: "http",
              code: "DELETE /reservas/7\nPATCH /reservas/7\nGET /reservas?dia=2027-03-20",
            },
            text: "Quem conhece um endereço adivinha os outros, e o método já conta o que vai acontecer.",
          },
        },
        {
          k: "texto",
          text: "Você conhece `GET` e `POST`. Os novos são `DELETE`, que apaga, `PATCH`, que altera só uma parte, e `PUT`, que troca a ficha inteira pela que você mandar. No caminho vai o que identifica a coisa: a reserva 7. Depois do `?` vai o que filtra ou põe em ordem, porque sem o filtro o endereço continua fazendo sentido.",
        },
        {
          k: "texto",
          text: "O método fala do que a pessoa quer, e não de como você guarda. `DELETE /reservas/7` pode virar um `UPDATE` que marca a linha como cancelada, igual ao que você fez na tabela. Quem pediu não precisa saber. E quando a ação não é criar, ler, alterar nem apagar? Procure um substantivo. Leo quer trocar de horário com a Nair, e ela ainda vai aceitar ou não: isso é uma proposta, que tem data e resposta. `POST /reservas/7/trocas` cria uma.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "da-folha-ao-pedido",
            kind: "associar",
            level: "aquecimento",
            title: "Da folha ao pedido",
            prompt:
              "O mural de avisos ganhou uma tela. Ligue o que a pessoa faz ao pedido que a tela envia.",
            pairs: [
              { left: "Abre a tela e vê o que está pregado", right: "`GET /avisos`" },
              { left: "Quer só os que falam da máquina 2", right: "`GET /avisos?maquina=2`" },
              { left: "Toca no de número 2 para ler inteiro", right: "`GET /avisos/2`" },
              { left: "Conserta uma letra no título do 2", right: "`PATCH /avisos/2`" },
              { left: "Prega um novo", right: "`POST /avisos`" },
              { left: "Arranca o 2 da parede", right: "`DELETE /avisos/2`" },
            ],
            hints: [
              "Separe primeiro: em quais ela só lê?",
              "O número 2 aparece com dois sentidos. Num, ele identifica um aviso. No outro, ele peneira a lista.",
            ],
            explain:
              "Seis ações, dois caminhos: `/avisos` e `/avisos/2`. O `2` da máquina ficou depois do `?` porque a máquina não é o aviso, é um jeito de escolher avisos. Se o conserto do título usasse `PUT`, a tela teria de mandar o aviso inteiro, senão o resto dele se perderia.",
          },
        },
      ],
    },
    {
      id: "o-pedaco-que-varia",
      title: "O pedaço que varia",
      covers: ["fs-pedido-bem-desenhado--rota-com-parametro"],
      blocks: [
        {
          k: "texto",
          text: "O seu servidor compara o endereço inteiro com `===`. Isso não serve para `/reservas/7`, porque o 7 muda a cada pedido e ninguém escreve um `if` por reserva. A saída é guardar um molde, `/reservas/:id`, em que os dois-pontos marcam o pedaço que varia. O par formado pelo método e pelo molde se chama rota, e o pedaço que varia, parâmetro.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "As ferramentas para casar um molde com um caminho",
          code: 'const molde = "/predios/:predio".split("/");\nconst caminho = "/predios/Bloco%20B".split("/");\nconsole.log(molde, caminho);\n\nconst parametros = {};\nfor (let i = 0; i < molde.length; i = i + 1) {\n  if (molde[i].startsWith(":")) {\n    const nome = molde[i].slice(1);\n    parametros[nome] = decodeURIComponent(caminho[i]);\n  }\n}\nconsole.log(parametros);',
          output:
            "[ '', 'predios', ':predio' ] [ '', 'predios', 'Bloco%20B' ]\n{ predio: 'Bloco B' }",
          notes: [
            {
              from: 1,
              text: "`split` corta o texto em cada barra e devolve uma lista. Antes da primeira barra não há nada, e por isso o primeiro pedaço é um texto vazio.",
            },
            {
              from: 6,
              text: "Um laço que conta. `i` começa em 0 e sobe de um em um enquanto for menor que o tamanho. Com ele você olha a mesma posição nas duas listas.",
            },
            {
              from: 7,
              to: 8,
              text: "`startsWith` pergunta se o texto começa assim. `slice(1)` devolve o texto sem o primeiro caractere: `:predio` vira `predio`.",
            },
            {
              from: 9,
              text: "Colchetes com um nome dentro criam o campo que tem aquele nome. É como `parametros.predio`, quando o nome só se conhece na hora.",
            },
          ],
        },
        {
          k: "texto",
          text: "Repare no `%20`. Um endereço não pode levar espaço, então quem envia troca o espaço por esse código, e a barra por `%2F`. `decodeURIComponent` desfaz a troca. A ordem importa: corte primeiro e desfaça depois, pedaço por pedaço. Se desfizer antes, a barra que fazia parte de um nome vira divisória, e o caminho ganha um pedaço que não existia.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "case-com-o-molde",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Case com o molde",
            prompt:
              'Escreva `casar(molde, caminho)`. Se o caminho cabe no molde, ela devolve um objeto com os parâmetros, em texto. Se não cabe, devolve `null`.\n- `casar("/reservas/:id", "/reservas/7")` devolve `{ id: "7" }`;\n- `casar("/reservas", "/reservas")` cabe e não tem parâmetro: devolve `{}`;\n- as partes fixas precisam ser iguais, e a quantidade de pedaços também;\n- parâmetro vazio não vale: `/reservas/` não cabe em `/reservas/:id`;\n- `%20` volta a ser espaço, e um `%2F` dentro de um nome volta a ser barra sem criar outro pedaço.',
            starter: `function casar(molde, caminho) {
  if (caminho.startsWith(molde)) return {};
  return null;
}

console.log(casar("/reservas/:id", "/reservas/7"));
console.log(casar("/reservas", "/reservas-antigas"));
`,
            solution: `${CASAR}
console.log(casar("/reservas/:id", "/reservas/7"));
console.log(casar("/reservas", "/reservas-antigas"));
`,
            tests: [
              {
                name: "o número da reserva sai com o nome do molde",
                hint: "Tire os dois-pontos com `slice(1)` e use o que sobra como nome do campo.",
                expr: '[casar("/reservas/:id", "/reservas/7")?.id, casar("/avisos/:numero", "/avisos/12")?.numero]',
                expect: '["7","12"]',
              },
              {
                name: "sem parâmetro, o objeto vem vazio",
                hint: "Caber sem parâmetro é diferente de não caber: `{}` e `null`.",
                expr: 'JSON.stringify(casar("/reservas", "/reservas") ?? null)',
                expect: '"{}"',
              },
              {
                name: "dois parâmetros, e o %20 vira espaço",
                hint: "`decodeURIComponent` em cada pedaço que varia.",
                expr: '[casar("/predios/:predio/maquinas/:id", "/predios/Bloco%20B/maquinas/3")].map((p) => [p?.predio, p?.id])[0]',
                expect: '["Bloco B","3"]',
              },
              {
                name: "a barra dentro de um nome não vira divisória",
                hint: "Corte pelas barras antes de desfazer os códigos.",
                expr: 'casar("/predios/:predio", "/predios/B%2F2")?.predio ?? null',
                expect: '"B/2"',
              },
              {
                name: "só começar igual não basta, nem ter pedaço a mais ou a menos",
                hint: "Compare a quantidade de pedaços logo no início.",
                expr: '[casar("/reservas", "/reservas-antigas"), casar("/reservas/:id", "/reservas/7/extra"), casar("/reservas/:id", "/reservas"), casar("/reservas", "/reservas/7")].map((r) => r ?? null)',
                expect: "[null,null,null,null]",
              },
              {
                name: "parte fixa diferente não cabe",
                hint: "Pedaço sem dois-pontos no molde precisa ser igual ao do caminho.",
                expr: '[casar("/reservas/:id", "/avisos/7"), casar("/reservas/:id/trocas", "/reservas/7/avisos")].map((r) => r ?? null)',
                expect: "[null,null]",
              },
              {
                name: "parâmetro vazio não cabe",
                hint: 'O último pedaço de `/reservas/` é `""`.',
                expr: 'casar("/reservas/:id", "/reservas/") ?? null',
                expect: "null",
              },
            ],
            hints: [
              "Comece cortando os dois com `split` e comparando os tamanhos.",
              "Dentro do laço há dois casos: o pedaço do molde começa com dois-pontos, ou não.",
              "Pedaço variável: `parametros[parte.slice(1)] = decodeURIComponent(doCaminho[i])`. Pedaço fixo diferente: `return null`.",
            ],
            explain:
              "Os servidores prontos que você vai usar mais tarde fazem isto por baixo, com mais opções. Um cuidado fica para o seu projeto: um código pela metade, como `%E0%A4%A`, faz `decodeURIComponent` lançar um erro. O pedido é que está torto, então segure o erro ali e responda 400.",
          },
        },
        {
          k: "pense",
          question:
            "Alguém acrescenta a rota `/reservas/minhas` depois de `/reservas/:id`. O que acontece com quem pede `/reservas/minhas`?",
          answer:
            "`minhas` cabe no molde `:id`, e o programa procura a reserva de número minhas. Vence a primeira rota da lista que servir, então a mais específica vem antes. Há uma saída mais simples: `GET /reservas?apto=31`, que é um filtro e não cria rota nenhuma.",
        },
      ],
    },
    {
      id: "nao-existe-ou-nao-assim",
      title: "Não existe, ou não assim",
      covers: ["fs-pedido-bem-desenhado--404-ou-405"],
      blocks: [
        {
          k: "terminal",
          title: "Dois erros de quem escreve a tela",
          lines: [
            { cmd: "curl -i -X DELETE http://localhost:3000/reserva/7" },
            { out: "HTTP/1.1 404 Not Found" },
            { out: "..." },
            { cmd: "curl -i -X PUT http://localhost:3000/reservas/7" },
            { out: "HTTP/1.1 405 Method Not Allowed" },
            { out: "Allow: GET, PATCH, DELETE" },
            { out: "..." },
          ],
        },
        {
          k: "texto",
          text: "`-X` escolhe o método no `curl`. No primeiro pedido falta uma letra: esse endereço não existe para ninguém. No segundo o endereço está certo e o verbo, não. A norma do HTTP obriga o 405 a trazer o cabeçalho `Allow` com os métodos aceitos ali, e a resposta vira uma instrução.",
        },
        {
          k: "texto",
          text: "Se o servidor respondesse 404 nos dois, a pessoa procuraria erro de digitação num endereço perfeito. Para saber a diferença, ele não pode parar na primeira rota que não combina. Precisa passar por todas, anotando os métodos daquelas em que o caminho serviu. Só no fim da lista dá para dizer que não existe.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ache-a-rota",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Ache a rota",
            prompt:
              "`casar` já está pronta. Escreva `achar(rotas, metodo, caminho)`, que devolve:\n- `{ status: 200, acao, parametros }`, se uma rota serve no método e no caminho;\n- `{ status: 405, aceitos }`, se o caminho serve e o método não; `aceitos` é a lista de métodos daquele caminho, em qualquer ordem;\n- `{ status: 404 }`, se nenhum caminho serve.",
            starter: `${CASAR}
${ROTAS}
function achar(rotas, metodo, caminho) {
  for (const rota of rotas) {
    const parametros = casar(rota.caminho, caminho);
    if (parametros === null) return { status: 404 };
    return { status: 200, acao: rota.acao, parametros };
  }
}

console.log(achar(rotas, "GET", "/reservas"));
console.log(achar(rotas, "DELETE", "/reservas/12"));
`,
            solution: `${CASAR}
${ROTAS}
function achar(rotas, metodo, caminho) {
  const aceitos = [];
  for (const rota of rotas) {
    const parametros = casar(rota.caminho, caminho);
    if (parametros === null) continue;
    if (rota.metodo === metodo) return { status: 200, acao: rota.acao, parametros };
    aceitos.push(rota.metodo);
  }
  if (aceitos.length > 0) return { status: 405, aceitos };
  return { status: 404 };
}

console.log(achar(rotas, "GET", "/reservas"));
console.log(achar(rotas, "DELETE", "/reservas/12"));
`,
            tests: [
              {
                name: "acha a ação e os parâmetros, mesmo no fim da lista",
                hint: "Rota que não serve pede `continue`, e não `return`.",
                expr: '[achar(rotas, "DELETE", "/reservas/12"), achar(rotas, "GET", "/predios/Bloco%20B/maquinas/3")].map((r) => [r?.status, r?.acao, r?.parametros?.id, r?.parametros?.predio ?? null])',
                expect: '[[200,"cancelar","12",null],[200,"verMaquina","3","Bloco B"]]',
              },
              {
                name: "no mesmo endereço, o método decide a ação",
                expr: '[achar(rotas, "GET", "/reservas")?.acao, achar(rotas, "POST", "/reservas")?.acao]',
                expect: '["listar","criar"]',
              },
              {
                name: "método errado em endereço conhecido: 405, com todos os aceitos",
                hint: "Antes de responder 405, é preciso ter visto a lista inteira.",
                expr: '[achar(rotas, "PUT", "/reservas/12"), achar(rotas, "DELETE", "/reservas")].map((r) => [r?.status, [...(r?.aceitos ?? [])].sort()])',
                expect: '[[405,["DELETE","GET"]],[405,["GET","POST"]]]',
              },
              {
                name: "endereço que ninguém escreveu é 404, com qualquer método",
                expr: '[achar(rotas, "GET", "/reserva/7"), achar(rotas, "PUT", "/reservas/7/extra"), achar(rotas, "GET", "/")].map((r) => r?.status)',
                expect: "[404,404,404]",
              },
              {
                name: "funciona com outra lista de rotas, e com nenhuma",
                hint: "Use a lista que chegou como parâmetro. Com ela vazia, o laço não dá nenhuma volta.",
                expr: '[achar([{ metodo: "PATCH", caminho: "/avisos/:n", acao: "consertar" }], "PATCH", "/avisos/9")?.acao, achar([], "GET", "/reservas")?.status]',
                expect: '["consertar",404]',
              },
            ],
            hints: [
              "Cada rota cai num de três casos: o caminho não serve, serve com outro método, serve inteira.",
              "Crie `const aceitos = [];` antes do laço e guarde ali o método de quem só errou o verbo.",
              "Depois do laço: se `aceitos` tem alguém, 405. Senão, 404.",
            ],
            explain:
              "No seu `servidor.js`, a corrente de `if` com endereços dá lugar a uma lista de rotas e a uma chamada desta função. Lembre de tirar a busca antes, com `new URL(...).pathname`. No 405, transforme a lista no cabeçalho: `Allow: DELETE, GET`.",
          },
        },
      ],
    },
    {
      id: "pedir-de-novo",
      title: "Pedir de novo",
      covers: ["fs-pedido-bem-desenhado--repetir-sem-dano"],
      blocks: [
        {
          k: "diagrama",
          caption:
            "O que aconteceu com o Leo. A tela não viu a segunda seta, e só ela sabe que não viu.",
          diagram: {
            type: "sequencia",
            actors: ["Tela do Leo", "Servidor"],
            messages: [
              { from: 0, to: 1, label: "DELETE /reservas/7" },
              { from: 1, to: 0, label: "204, perdida no elevador", dashed: true },
              { from: 0, to: 1, label: "DELETE /reservas/7, de novo" },
              { from: 1, to: 0, label: "404, não há reserva 7 ativa" },
            ],
          },
        },
        {
          k: "texto",
          text: "Volte ao elevador. O primeiro pedido do Leo chegou, a reserva foi cancelada, e a resposta se perdeu na volta. Para a tela dele, isso é igual a um pedido que nem saiu. A pergunta útil é outra: se ela pedir de novo, estraga alguma coisa?",
        },
        {
          k: "exercicio",
          exercise: {
            id: "duas-vezes-o-mesmo-pedido",
            kind: "prever",
            lang: "js",
            level: "pratica",
            title: "Duas vezes o mesmo pedido",
            prompt:
              "O servidor recebe o mesmo cancelamento duas vezes e, depois, a mesma criação duas vezes. Escreva as quatro linhas que aparecem.",
            code: 'let reservas = [{ id: 7, apto: "31" }, { id: 8, apto: "40" }];\n\nfunction cancelar(id) {\n  const existia = reservas.some((r) => r.id === id);\n  reservas = reservas.filter((r) => r.id !== id);\n  return existia ? 204 : 404;\n}\nfunction criar(apto) {\n  reservas.push({ id: 100 + reservas.length, apto });\n  return 201;\n}\n\nconsole.log(cancelar(7), reservas.length);\nconsole.log(cancelar(7), reservas.length);\nconsole.log(criar("05"), reservas.length);\nconsole.log(criar("05"), reservas.length);',
            accept: ["204 1\n404 1\n201 2\n201 3"],
            hints: [
              "Cada linha tem dois números: o código e quantas reservas sobraram.",
              "Na segunda vez, o cancelamento não encontra a 7, e o `filter` não tira ninguém.",
            ],
            explain:
              "No cancelamento, a resposta mudou de 204 para 404 e a lista ficou igual: uma reserva. Na criação, a resposta foi a mesma nas duas vezes, e a lista cresceu. O código sozinho não conta se houve estrago. Quem conta é o estado do servidor.",
          },
        },
        {
          k: "texto",
          text: "Ação assim, em que pedir duas vezes deixa o servidor como se fosse uma, se chama idempotente. O HTTP define desse jeito o `GET`, o `PUT` e o `DELETE`, e a tela pode repeti-los sozinha quando a rede falha. `POST` não tem essa promessa: dois envios podem ser duas reservas. `PATCH` também não, porque depende do que ele pede. Pôr o fim às 11 dá no mesmo; somar uma hora, não.",
        },
        {
          k: "texto",
          text: "A promessa é do método, e quem a cumpre é o seu código. Um `GET /reservas/7/cancelar` que apaga funciona até o dia em que algum programa abre os endereços da página para adiantar o carregamento. Ler não muda nada: essa é a parte que você não pode quebrar.",
        },
        {
          k: "texto",
          text: "Na segunda vez, o servidor também poderia responder 204, já que a reserva está mesmo cancelada. As duas escolhas respeitam a promessa. Escolha uma, escreva na tabela e ponha a prova no seu `pedir.js`: cancele a mesma reserva duas vezes e confira os dois códigos. O que não pode é a tela descobrir a escolha na mão do morador.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-tela-do-elevador",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "A tela do elevador",
            prompt:
              'Escreva `pedirComCalma(enviar, pedido)`, assíncrona. `enviar(pedido)` já existe: devolve a resposta, ou lança um erro quando a rede cai. O pedido tem `metodo` e `caminho`.\n- Chegou resposta, com qualquer código: devolva `{ situacao: "respondeu", resposta }`.\n- A rede caiu, e o método é `GET`, `PUT` ou `DELETE`: envie de novo, até 3 envios no total.\n- Os 3 falharam: devolva `{ situacao: "sem rede" }`.\n- A rede caiu com qualquer outro método: não envie de novo e devolva `{ situacao: "confira a lista" }`.',
            setup: ELEVADOR,
            starter: `async function pedirComCalma(enviar, pedido) {
  const resposta = await enviar(pedido);
  return { situacao: "respondeu", resposta };
}
`,
            solution: `const REPETE = ["GET", "PUT", "DELETE"];

async function pedirComCalma(enviar, pedido) {
  for (let vez = 1; vez <= 3; vez = vez + 1) {
    try {
      const resposta = await enviar(pedido);
      return { situacao: "respondeu", resposta };
    } catch {
      if (!REPETE.includes(pedido.metodo)) return { situacao: "confira a lista" };
    }
  }
  return { situacao: "sem rede" };
}
`,
            tests: [
              {
                name: "rede boa: um envio e a resposta",
                expr: 'await viver(0, { metodo: "GET", caminho: "/reservas" })',
                expect: '["respondeu",200,1]',
              },
              {
                name: "o cancelamento do Leo: caiu uma vez, repetiu e ouviu 404",
                hint: "O 404 é uma resposta. A tela a recebe e não insiste mais.",
                expr: 'await viver(1, { metodo: "DELETE", caminho: "/reservas/7" }, 404)',
                expect: '["respondeu",404,2]',
              },
              {
                name: "caiu duas vezes: o terceiro envio ainda vale",
                hint: "São 3 envios no total, contando o primeiro.",
                expr: 'await viver(2, { metodo: "PUT", caminho: "/maquinas/2" })',
                expect: '["respondeu",200,3]',
              },
              {
                name: "caiu sempre: para no terceiro envio",
                hint: "O que a função devolve depois do laço?",
                expr: 'await viver(99, { metodo: "GET", caminho: "/reservas" })',
                expect: '["sem rede",null,3]',
              },
              {
                name: "criação e alteração parcial não são repetidas",
                hint: "Quem não está entre os três métodos vai embora na primeira queda.",
                expr: '[await viver(1, { metodo: "POST", caminho: "/reservas" }), await viver(1, { metodo: "PATCH", caminho: "/reservas/7" })]',
                expect: '[["confira a lista",null,1],["confira a lista",null,1]]',
              },
              {
                name: "erro do servidor também é resposta: 500 e 409 não são queda",
                hint: "O `catch` só roda quando a rede cai. Não olhe o código da resposta.",
                expr: '[await viver(0, { metodo: "GET", caminho: "/reservas" }, 500), await viver(0, { metodo: "POST", caminho: "/reservas" }, 409)]',
                expect: '[["respondeu",500,1],["respondeu",409,1]]',
              },
            ],
            hints: [
              "Um laço de três voltas, com o `try` dentro. Deu certo, `return`.",
              'O `catch` decide: se o método não está na lista dos repetíveis, devolva `"confira a lista"` ali mesmo.',
              '`["GET", "PUT", "DELETE"].includes(pedido.metodo)` pergunta se o método está na lista.',
            ],
            explain:
              "O Leo teria visto o cancelamento terminar sozinho. Falta uma decisão, que é da tela: diante de um 404 num `DELETE` repetido, ela pode dizer que a reserva está cancelada, porque era isso que ele queria. No `POST`, a frase honesta é pedir que a pessoa confira a lista. Repetir uma criação sem medo é possível, e você faz isso na fase 4.",
          },
        },
      ],
    },
    {
      id: "o-sim-tem-quatro-formas",
      title: "O sim tem quatro formas",
      covers: ["fs-pedido-bem-desenhado--codigos-de-sucesso"],
      blocks: [
        {
          k: "tabela",
          caption: "Quatro jeitos de dar certo",
          head: ["Código", "O que traz", "O que a tela faz"],
          rows: [
            ["200", "O resultado, no corpo", "Mostra o que veio"],
            ["201", "A reserva criada e, em `Location`, o endereço dela", "Leva a pessoa até ela"],
            ["204", "Nada: a resposta termina nos cabeçalhos", "Tira a linha e avisa"],
            ["303", "Só um `Location`, para outra página", "O navegador busca essa página"],
          ],
        },
        {
          k: "texto",
          text: "`Location: /reservas/81` poupa a tela de montar o endereço sozinha. O 303 serve ao formulário sem JavaScript, aquele que o navegador envia por conta própria. Se o servidor devolvesse a página direto, recarregar a tela enviaria a reserva outra vez. Com o 303, o navegador faz um `GET` em outro endereço, e é esse `GET` que o F5 repete.",
        },
        {
          k: "texto",
          text: "E entre 200 e 204, num `PATCH`? Pergunte o que a tela vai mostrar. Se o servidor arrumou o que recebeu, ou calculou algo, mande a reserva pronta com 200 e a tela desenha o que está gravado. Se não há novidade para contar, 204.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-linha-que-quebra-o-sim",
            kind: "achar-linha",
            lang: "js",
            level: "pratica",
            title: "A linha que quebra o sim",
            prompt:
              "O servidor cancela e responde 204. A reserva some da tabela, mas a tela não avisa nada, e no Console aparece `SyntaxError: Unexpected end of JSON input`. Marque a linha que causa o erro.",
            code: 'async function cancelar(id) {\n  const resposta = await fetch("/reservas/" + id, { method: "DELETE" });\n  const corpo = await resposta.json();\n  if (resposta.status === 204) {\n    avisar("Reserva cancelada.");\n    await mostrarLista();\n  } else {\n    avisar(corpo.erro);\n  }\n}',
            lines: [3],
            hints: [
              "O que existe no corpo de um 204?",
              "O erro acontece antes de a tela olhar o código da resposta.",
            ],
            explain:
              "Um 204 não tem corpo, e ler JSON de nada dá o mesmo erro da meia frase que derrubava o seu servidor. Leia o código primeiro e chame `json()` só no ramo em que há corpo. Aqui, a linha 3 desce para dentro do `else`.",
          },
        },
      ],
    },
    {
      id: "cada-nao-pede-uma-reacao",
      title: "Cada não pede uma reação",
      covers: ["fs-pedido-bem-desenhado--codigos-de-recusa"],
      blocks: [
        {
          k: "texto",
          text: "Para escolher o código de uma recusa, não pense no que o servidor sente. Pense em quem vai consertar. Se o corpo é um JSON cortado, a pessoa não tem o que corrigir: o defeito é do programa que enviou, e isso é 400. Se o fim vem antes do começo, há um campo para marcar em vermelho, e isso é 422.",
        },
        {
          k: "texto",
          text: "O 409 é o mais fácil de confundir. O pedido da Bia está perfeito, e um minuto antes teria passado. O que o impede é o que já existe: a Nair reservou primeiro. Marcar um campo seria injusto, porque nenhum está errado. A tela atualiza a lista, mostra a hora ocupada e deixa a Bia escolher outra, sem apagar o resto.",
        },
        {
          k: "texto",
          text: "Um teste rápido separa os dois: imagine a lavanderia vazia, sem nenhuma reserva. Se o mesmo pedido passaria, é 409. Se continuaria errado, é 422.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "como-a-tela-reage",
            kind: "associar",
            level: "pratica",
            title: "Como a tela reage?",
            prompt:
              "A tela da lavanderia recebeu estes códigos. Ligue cada um à reação que ajuda quem está com o cesto na mão.",
            pairs: [
              {
                left: "201, ao reservar",
                right: "Busca a lista de novo e mostra a linha recém-gravada",
              },
              { left: "422, ao reservar", right: "Marca o campo Fim e leva o cursor até ele" },
              {
                left: "409, ao reservar",
                right: "Renova os horários e deixa escolher outro, com o resto preenchido",
              },
              {
                left: "400, ao reservar",
                right: "Pede desculpa e avisa quem programa, porque o envio saiu torto",
              },
              {
                left: "404, ao repetir um cancelamento",
                right: "Tira a linha: o que a pessoa queria já aconteceu",
              },
            ],
            hints: [
              "Pergunte de cada código: há algo que a pessoa possa corrigir? O quê?",
              "Dois deles falam de um pedido bem escrito. Num, o problema está dentro do que foi digitado. No outro, está na agenda.",
            ],
            explain:
              "Se o 409 e o 422 chegassem com o mesmo número, a tela marcaria de vermelho um horário bem preenchido, ou renovaria a lista sem dizer que o fim está errado. Escolher o código é escolher a reação do outro lado. Por isso a última coluna da sua tabela é o que a tela faz.",
          },
        },
      ],
    },
    {
      id: "a-pergunta-que-nao-cabe",
      title: "A pergunta que não cabe",
      covers: ["fs-pedido-bem-desenhado--metodo-query"],
      blocks: [
        {
          k: "texto",
          text: "O filtro depois do `?` tem dois limites. Um é o tamanho: cada programa no caminho aceita endereços até certo comprimento, e você não conhece todos. O outro é a discrição: o endereço fica no histórico do navegador e nos registros do servidor, e às vezes o que se procura não deveria ficar. Por falta de opção, muita busca virou `POST`, e aí ninguém mais sabe, olhando de fora, se é seguro repetir.",
        },
        {
          k: "codigo",
          lang: "http",
          title: "Uma leitura com corpo",
          code: 'QUERY /reservas HTTP/1.1\nContent-Type: application/json\n\n{ "aptos": ["05", "12", "31"], "de": "2027-03-01", "ate": "2027-03-31" }',
          notes: [
            {
              from: 1,
              text: "O método `QUERY` está na RFC 10008, de junho de 2026. Ele só lê, e pode ser repetido como um `GET`.",
            },
            {
              from: 2,
              text: "Aqui o aviso do formato é obrigatório: sem ele, o servidor deve recusar.",
            },
          ],
        },
        {
          k: "texto",
          text: "É um método novo, e entre a tela e o seu programa pode haver outros no caminho que não o conhecem. O Node 26 envia e recebe `QUERY`, como conferimos ao escrever esta aula. Antes de usar no produto, teste o percurso inteiro. E para o filtro comum fique com o `GET`: `/reservas?dia=2027-03-20` pode ser salvo nos favoritos e mandado no grupo do prédio.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "get-query-ou-post",
            kind: "quiz",
            level: "aquecimento",
            title: "GET, QUERY ou POST?",
            prompt:
              "O síndico quer uma tela que mostra as reservas de um dia. Os moradores vão trocar o endereço dela pelo grupo do prédio. Que pedido a tela faz?",
            options: [
              {
                text: "`GET /reservas?dia=2027-03-20`",
                correct: true,
                feedback:
                  "O filtro é curto e nada nele é reservado. O endereço carrega a pergunta inteira, e quem o recebe vê a mesma lista.",
              },
              {
                text: "`QUERY /reservas`, com o dia no corpo",
                correct: false,
                feedback:
                  "Funciona, e o endereço vira só `/reservas`: quem abrir o link não saberá de que dia se falava.",
              },
              {
                text: "`POST /reservas/buscar`, com o dia no corpo",
                correct: false,
                feedback:
                  "O método diz que algo pode ser criado. A tela perde a licença para repetir, por causa de uma leitura.",
              },
              {
                text: "`GET /reservas/2027-03-20`",
                correct: false,
                feedback:
                  "Ali o molde `/reservas/:id` espera um número de reserva. O dia não é uma reserva, é um jeito de escolher várias.",
              },
            ],
            hints: [
              "O que o morador cola no grupo é o endereço, e só ele.",
              "O dia identifica uma reserva ou escolhe algumas?",
            ],
            explain:
              "`GET` é a escolha de partida para ler. Troque quando houver um motivo que dê para dizer em voz alta: a busca não cabe na linha, ou o que se busca não deveria aparecer em registro.",
          },
        },
        {
          k: "texto",
          text: "No desafio, a sua folha do começo volta com as colunas que faltavam. É esse documento que as duas pontas leem antes de alguém escrever código. Quando ele estiver pronto, quem faz a tela trabalha sem perguntar nada, e quem faz o servidor sabe quando terminou.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-tabela-combinada",
    kind: "lacunas",
    lang: "http",
    level: "desafio",
    title: "A tabela combinada",
    prompt:
      "Esta é a conversa inteira entre a tela e o servidor da lavanderia. Complete cada lacuna com um método, um caminho, um código de resposta ou um nome de cabeçalho. A linha com `->` é a resposta.",
    template: `# Leo abre o dia 20
{{1}} /reservas?dia=2027-03-20
-> 200, com a lista

# Leo reserva
POST {{2}}
{ "apto": "31", "maquina": 1, "dia": "2027-03-20", "inicio": "08:00", "fim": "09:00" }
-> {{3}}
   {{4}}: /reservas/81

# Leo muda só as horas da 81
{{5}} /reservas/81
{ "inicio": "10:00", "fim": "11:00" }
-> 200, com a reserva alterada

# Leo pede das 14:00 às 13:00
-> {{6}}, e a tela marca o campo Fim

# Leo pede das 14:00 às 15:00, que é da Nair
-> {{7}}, e a tela renova os horários

# Leo desiste da 81, e a resposta vem sem corpo
{{8}} /reservas/81
-> {{9}}

# A tela, por engano, usa PUT em /reservas/81
-> {{10}}
   {{11}}: GET, PATCH, DELETE`,
    blanks: [
      { accept: ["GET"] },
      { accept: ["/reservas"] },
      { accept: ["201"] },
      { accept: ["Location"], ignoreCase: true },
      { accept: ["PATCH"] },
      { accept: ["422"] },
      { accept: ["409"] },
      { accept: ["DELETE"] },
      { accept: ["204"] },
      { accept: ["405"] },
      { accept: ["Allow"], ignoreCase: true },
    ],
    hints: [
      "Comece pelos métodos. Só as horas mudam: a ficha não vai inteira.",
      "Nas duas recusas do Leo, pergunte: o que ele digitou serve sozinho? Se serve, o problema é a agenda.",
      "Os dois cabeçalhos respondem a perguntas diferentes: onde está a nova, e que métodos valem aqui.",
    ],
    explain:
      "São cinco ações, dois caminhos e nenhum verbo inventado. Repare no que ficou de fora: a tabela não diz como o servidor guarda nem como a tela desenha. Ela diz só o que passa entre os dois. No seu projeto, acrescente a coluna da reação da tela e deixe a folha no repositório, ao lado do código.",
  },
  recap: [
    "Liste as ações da tela antes de criar endereços.",
    "A coisa vai no caminho, a ação no método e o filtro depois do `?`.",
    "404: o endereço não existe. 405: existe, com outro método, e `Allow` diz quais.",
    "`GET`, `PUT` e `DELETE` podem ser repetidos depois de uma queda; `POST` e `PATCH`, não por conta própria.",
    "422 marca um campo, 409 renova a lista, e 204 não tem corpo para ler.",
  ],
};
