import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "cs-como-a-web-funciona",
  opening:
    "Uma loja vendeu um notebook por 1 real. Ninguém invadiu servidor nenhum: o preço ia num campo escondido da página, o comprador abriu as ferramentas do navegador, trocou o número e clicou em comprar. O servidor recebeu, agradeceu e mandou a nota.",
  goal: "No fim você lê uma requisição crua e diz quem controla cada valor, escreve um servidor que não acredita no navegador e monta uma sessão que resiste a cookie roubado, escolhido ou esquecido.",
  chapters: [
    {
      id: "o-pedido-por-dentro",
      title: "O pedido por dentro",
      covers: [
        "cs-como-a-web-funciona--requisicao-e-resposta",
        "cs-como-a-web-funciona--observar-com-devtools-e-proxy",
      ],
      blocks: [
        {
          k: "texto",
          text: "Tire o navegador da frente e sobra texto. Uma requisição tem uma linha com método e caminho, cabeçalhos, uma linha em branco e, às vezes, um corpo. Esta é a compra da abertura.",
        },
        {
          k: "codigo",
          lang: "http",
          title: "O que chegou ao servidor",
          code: 'POST /pedidos HTTP/1.1\nHost: loja.example\nCookie: sid=8f1c0a7e42\nReferer: https://loja.example/carrinho\nUser-Agent: Mozilla/5.0 (X11; Linux x86_64)\nContent-Type: application/json\n\n{"item":"notebook","quantidade":1,"preco":1}',
          notes: [
            {
              from: 3,
              text: "O navegador anexou o cookie sozinho. A pessoa também pode trocá-lo.",
            },
            {
              from: 8,
              text: "O `preco` veio da página, a página estava no computador do comprador.",
            },
          ],
        },
        {
          k: "texto",
          text: "Quem controla cada linha? O comprador, todas. O `Referer` diz de que página ele veio, e pode dizer qualquer coisa. O `User-Agent` diz que é um Firefox, e pode ser um script. Só o endereço IP de origem e o horário o servidor sabe por conta própria. Para qualquer outro valor, a pergunta é o que você confere antes de usar.",
        },
        {
          k: "texto",
          text: "Para ver isso ao vivo, abra as ferramentas do navegador, aba de rede, e clique numa requisição: cabeçalhos, corpo e resposta estão lá, e o menu dela copia tudo como um comando `curl` que você altera e repete. O próximo passo é um proxy local, como ZAP ou Burp Suite. Ele fica entre o navegador e o site, segura a requisição e deixa você editar antes de seguir.",
        },
        {
          k: "codigo",
          lang: "http",
          title: "O que o servidor respondeu",
          code: 'HTTP/1.1 201 Created\nLocation: /pedidos/103\nContent-Type: application/json\nCache-Control: no-store\nServer: Apache/2.4.58 (Ubuntu)\n\n{"id":103,"item":"notebook","total":1}',
          notes: [
            {
              from: 1,
              text: "2xx deu certo, 3xx mande para outro lugar, 4xx erro de quem pediu, 5xx erro meu.",
            },
            {
              from: 2,
              text: "O número do pedido aparece no endereço. Guarde isso para o último capítulo.",
            },
            { from: 4, text: "Resposta com dado pessoal não deve ficar em cache nenhum." },
            {
              from: 5,
              text: "Nome e versão do servidor não ajudam o cliente. Ajudam quem procura falha conhecida.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Onde praticar",
          text: "Alterar requisição em site dos outros é ataque, mesmo por curiosidade. Suba a OWASP Juice Shop, uma loja cheia de falhas de propósito, só na sua máquina: `docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop`. O `127.0.0.1` na frente impede que a rede do café acesse a sua loja furada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-codigo-certo",
            title: "O código certo para cada caso",
            level: "aquecimento",
            prompt:
              "A resposta começa com um número. Ligue cada situação ao código que o servidor deveria devolver.",
            pairs: [
              {
                left: "Pediu a página da conta sem ter entrado",
                right: "401, falta se identificar",
              },
              {
                left: "Entrou como cliente e abriu a tela do gerente",
                right: "403, sei quem é e não deixo",
              },
              { left: "Mandou quantidade igual a banana", right: "400, não entendi o envio" },
              { left: "A página mudou de endereço para sempre", right: "301, vá para lá" },
              { left: "O banco de dados caiu no meio da compra", right: "500, o erro é meu" },
            ],
            hints: [
              "A família 4xx culpa quem pediu e a 5xx, o servidor.",
              "401 e 403 se confundem. Num deles, entrar com uma conta resolve.",
            ],
            explain:
              'Código errado cega quem vigia. Uma API que devolve 200 com "não autorizado" no corpo parece saudável em todos os gráficos, e a tentativa de acesso nunca vira alerta.',
          },
        },
      ],
    },
    {
      id: "o-servidor-refaz-a-conta",
      title: "O servidor refaz a conta",
      covers: ["cs-como-a-web-funciona--cliente-nunca-e-confiavel"],
      blocks: [
        {
          k: "texto",
          text: "Campo escondido, botão desabilitado, `maxlength`, validação em JavaScript: tudo isso ajuda quem usa a página direito. Quem não usa a página nem vê. A regra que importa mora no servidor, e o melhor jeito de não acreditar num valor é não pedir. O navegador diz qual item e quantos. O preço, o servidor já sabe. Se ainda assim chegar um preço no corpo, ignore o valor e registre: é alguém testando.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "O que atravessa sem conferência",
          code: `const corpo = JSON.parse('{"item":"notebook","quantidade":-3,"preco":350000}');

console.log(corpo.preco * corpo.quantidade);
console.log(typeof JSON.parse('{"quantidade":"2"}').quantidade);
console.log("constructor" in {});`,
          output: "-1050000\nstring\ntrue",
          notes: [
            {
              from: 3,
              text: "Três notebooks negativos: a loja deve dinheiro ao comprador.",
            },
            { from: 4, text: 'Veio texto, e `"2" + 1` seria `"21"`.' },
            {
              from: 5,
              text: "Todo objeto de JavaScript já nasce com nomes que você não pôs lá.",
            },
          ],
        },
        {
          k: "tabela",
          caption: "A compra, campo por campo",
          head: ["O que chega", "O servidor confere", "Se não conferir"],
          rows: [
            [
              "`Cookie: sid=…`",
              "Se existe uma sessão com esse valor",
              "Qualquer um diz que é a bia",
            ],
            ["`item`", "Se está no catálogo e à venda", "Vende o que não existe"],
            ["`quantidade`", "Se é um inteiro numa faixa razoável", "Total negativo ou absurdo"],
            ["`preco`", "Nada: descarta e usa o do catálogo", "Notebook por 1 real"],
            ["`Referer`", "Nada que valha dinheiro ou acesso", "Uma linha de texto vira senha"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "fechar-o-pedido",
            runtime: "js",
            title: "Fechar o pedido",
            level: "pratica",
            prompt:
              "Reescreva `fecharPedido(texto, catalogo)`. O `texto` é o corpo cru da requisição, e `catalogo` guarda o preço em centavos de cada item, como `{ notebook: 350000 }`. Ela devolve `{ status, total }`:\n- 200 e o total em centavos, calculado com o preço do catálogo, mesmo que o corpo traga outro;\n- 400 e total 0 se o texto não é um JSON com um pedido dentro, se o item não está no catálogo ou se a quantidade não é um número inteiro de 1 a 10.",
            setup: `const _r = (r) => [r?.status, r?.total];
`,
            starter: `function fecharPedido(texto, catalogo) {
  const pedido = JSON.parse(texto);
  return { status: 200, total: pedido.preco * pedido.quantidade };
}

const catalogo = { notebook: 350000, mouse: 4500 };
console.log(fecharPedido('{"item":"notebook","quantidade":1,"preco":1}', catalogo));
`,
            solution: `function fecharPedido(texto, catalogo) {
  const recusa = { status: 400, total: 0 };
  let pedido;
  try {
    pedido = JSON.parse(texto);
  } catch {
    return recusa;
  }
  const { item, quantidade } = pedido ?? {};
  if (!Object.hasOwn(catalogo, item)) return recusa;
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 10) return recusa;
  return { status: 200, total: catalogo[item] * quantidade };
}

const catalogo = { notebook: 350000, mouse: 4500 };
console.log(fecharPedido('{"item":"notebook","quantidade":1,"preco":1}', catalogo));
`,
            tests: [
              {
                name: "o preço vem do catálogo",
                hint: "Ignore `pedido.preco`. O servidor já tem esse valor.",
                expr: `_r(fecharPedido('{"item":"notebook","quantidade":2,"preco":1}', { notebook: 350000 }))`,
                expect: "[200,700000]",
              },
              {
                name: "quantidade fora de 1 a 10 é recusada, com total 0",
                hint: "Teste os dois lados: zero, negativo e maior que dez.",
                expr: `[0, -3, 11].map((q) => _r(fecharPedido(JSON.stringify({ item: "mouse", quantidade: q }), { mouse: 4500 })))`,
                expect: "[[400,0],[400,0],[400,0]]",
              },
              {
                name: "as pontas 1 e 10 são aceitas",
                expr: `[1, 10].map((q) => fecharPedido(JSON.stringify({ item: "mouse", quantidade: q }), { mouse: 4500 }).total)`,
                expect: "[4500,45000]",
              },
              {
                name: "quantidade quebrada ou em texto é recusada",
                hint: '`Number.isInteger` recusa `1.5` e também `"2"`.',
                expr: `[1.5, "2", null, [3]].map((q) => _r(fecharPedido(JSON.stringify({ item: "mouse", quantidade: q }), { mouse: 4500 })))`,
                expect: "[[400,0],[400,0],[400,0],[400,0]]",
              },
              {
                name: "item que não está no catálogo é recusado",
                hint: '`catalogo["constructor"]` existe em todo objeto. `Object.hasOwn(catalogo, item)` pergunta só pelo que você pôs lá.',
                expr: `["tablet", "constructor", undefined].map((i) => _r(fecharPedido(JSON.stringify({ item: i, quantidade: 1 }), { mouse: 4500 })))`,
                expect: "[[400,0],[400,0],[400,0]]",
              },
              {
                name: "texto que não é JSON é recusado, sem derrubar o servidor",
                hint: "`JSON.parse` lança erro. Cerque com `try` e `catch`.",
                expr: `["", "item=mouse", "{"].map((t) => _r(fecharPedido(t, { mouse: 4500 })))`,
                expect: "[[400,0],[400,0],[400,0]]",
              },
              {
                name: "JSON válido que não é um objeto também é recusado",
                hint: "O corpo `null` é JSON válido, e ler `null.item` derruba a função. `pedido ?? {}` ou `pedido?.item` resolvem.",
                expr: `["null", "5", "[]"].map((t) => _r(fecharPedido(t, { mouse: 4500 })))`,
                expect: "[[400,0],[400,0],[400,0]]",
              },
            ],
            hints: [
              "Siga a ordem: ler o JSON, conferir o item, conferir a quantidade, calcular.",
              "Cada conferência que falha devolve `{ status: 400, total: 0 }` na hora.",
            ],
            explain:
              "O preço de 1 real continua chegando, e agora não serve para nada. Repare que você não procurou valores maus. Descreveu o que é aceitável e recusou o resto, que é uma lista bem mais curta.",
          },
        },
      ],
    },
    {
      id: "o-link-que-apaga",
      title: "O link que apaga",
      covers: ["cs-como-a-web-funciona--metodos-e-seguranca"],
      blocks: [
        {
          k: "texto",
          text: "O padrão HTTP chama `GET` de método seguro: serve para ler, e repetir não muda nada. O mundo inteiro conta com isso. O navegador busca páginas antes do clique, o antivírus do e-mail abre links para examinar, o buscador segue todos, o cache responde sem falar com você. Se um `GET` apaga alguma coisa, um deles vai apagar.",
        },
        {
          k: "tabela",
          caption: "O que cada método promete",
          head: ["Método", "Para quê", "Repetir muda algo?"],
          rows: [
            ["`GET`", "Ler", "Não"],
            ["`POST`", "Criar, enviar", "Sim, pode criar dois"],
            ["`PUT`", "Pôr este conteúdo aqui", "Não, fica igual"],
            ["`PATCH`", "Alterar um pedaço", "Depende"],
            ["`DELETE`", "Apagar", "Não, já foi apagado"],
          ],
        },
        {
          k: "texto",
          text: "O endereço também fica guardado em lugares que você não controla: histórico do navegador, log do servidor, log do proxy da empresa, mensagem copiada para um colega. Senha, token e número de documento não vão no caminho nem depois do `?`. Vão no corpo ou num cabeçalho. E a repetição importa fora do laboratório: quem clica duas vezes em comprar manda dois `POST`, e é o servidor que precisa notar que são o mesmo pedido.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "apagou-sem-clicar",
            title: "Apagou sem clicar",
            level: "pratica",
            prompt:
              'O painel interno apaga avisos por `GET /avisos/12/apagar`, só para quem entrou. Um colega cola num fórum da empresa a imagem `<img src="https://painel.example/avisos/12/apagar">`. A ana, que está com o painel aberto em outra aba, abre o fórum. O que acontece?',
            options: [
              {
                text: "Nada: a imagem não carrega, porque a resposta não é uma imagem de verdade",
                correct: false,
                feedback:
                  "A figura aparece quebrada, e tarde demais. Para descobrir que não era imagem, o navegador precisou fazer o pedido.",
              },
              {
                text: "Nada: a mesma origem impede uma página de fazer pedidos a outro endereço",
                correct: false,
                feedback:
                  "Ela impede de ler a resposta. Imagem, link e formulário de um site para outro sempre puderam ser enviados.",
              },
              {
                text: "O aviso 12 é apagado se o cookie do painel for junto com o pedido",
                correct: true,
                feedback:
                  "O navegador fez um `GET` no nome dela. Se o cookie acompanha esse tipo de pedido, depende do `SameSite`.",
              },
              {
                text: "O navegador pergunta à ana se ela autoriza o fórum a acessar o painel",
                correct: false,
                feedback: "Não existe essa pergunta para uma imagem.",
              },
            ],
            hints: [
              "O navegador só descobre o que há num endereço depois de pedir.",
              "A ana não clicou em nada. Quem fez o pedido, e com que cookie?",
            ],
            explain:
              "Isso se chama requisição forjada, ou CSRF. Trocar para `POST` tira a imagem e o buscador da jogada, e ainda sobra um formulário escondido em outro site. A defesa completa junta `SameSite`, um valor secreto no formulário e a conferência do cabeçalho `Origin`.",
          },
        },
      ],
    },
    {
      id: "o-cookie-e-seus-avisos",
      title: "O cookie e seus avisos",
      covers: ["cs-como-a-web-funciona--cookies-e-atributos"],
      blocks: [
        {
          k: "texto",
          text: "O HTTP não lembra de você entre um pedido e outro. O cookie resolve: o servidor manda um valor em `Set-Cookie`, e o navegador devolve esse valor em todo pedido àquele endereço. Quem tem o valor é você, para o servidor. Por isso ele vem com instruções.",
        },
        {
          k: "tabela",
          caption: "O que cada atributo impede, e o que não",
          head: ["Atributo", "Impede", "Não impede"],
          rows: [
            [
              "`HttpOnly`",
              "JavaScript ler o cookie",
              "Um script da página fazer pedidos que levam o cookie",
            ],
            ["`Secure`", "O envio por HTTP aberto", "A pessoa ver e copiar o próprio cookie"],
            [
              "`SameSite=Lax`",
              "O envio em formulário e imagem de outro site",
              "O envio quando alguém clica num link para você",
            ],
            ["sem `Domain`", "O envio a subdomínios", "Nada mais. É o padrão, e é o que você quer"],
          ],
        },
        {
          k: "texto",
          text: "O último pega muita gente. Escrever `Domain=loja.example` parece mais preciso e abre o cookie para todos os subdomínios, inclusive aquele `promo` esquecido numa plataforma de terceiros. Para travar de vez, dê ao cookie um nome que começa com `__Host-`: o navegador só o aceita com `Secure`, com `Path=/` e sem `Domain`.",
        },
        {
          k: "texto",
          text: "Escreva o `SameSite` sempre. Alguns navegadores aplicam `Lax` quando ele falta, com uma tolerância: um cookie criado há menos de dois minutos ainda vai em `POST` vindo de outro site. Outros navegadores não aplicam nada. O que você não escreveu fica por conta de cada um.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "o-cookie-da-sessao",
            title: "O cookie da sessão",
            level: "pratica",
            prompt:
              "Complete o cabeçalho que cria o cookie de sessão da loja. Ele não pode ser lido por JavaScript, só anda por HTTPS, não vai em formulário de outro site, mas vai quando a pessoa chega por um link do e-mail. Só este host o recebe, e o navegador deve garantir isso pelo nome.",
            lang: "http",
            template:
              "HTTP/1.1 200 OK\nSet-Cookie: {{1}}sid=8f1c0a7e42; Path={{2}}; {{3}}; Secure; SameSite={{4}}",
            blanks: [
              { accept: ["__Host-", "__Host-Http-"] },
              { accept: ["/"] },
              { accept: ["HttpOnly"], ignoreCase: true },
              { accept: ["Lax"], ignoreCase: true },
            ],
            hints: [
              "O prefixo do nome está no parágrafo acima, com dois sublinhados.",
              "`Strict` seguraria o cookie até no clique vindo do e-mail, e a pessoa chegaria deslogada.",
            ],
            explain:
              "Cada pedaço fecha uma porta diferente, e nenhum fecha a do vizinho. Um script injetado na página não lê este cookie, mas consegue comprar em nome da pessoa: quem impede isso é não ter script injetado.",
          },
        },
      ],
    },
    {
      id: "cracha-ou-carta-assinada",
      title: "Crachá na portaria ou carta assinada",
      covers: ["cs-como-a-web-funciona--sessao-e-token"],
      blocks: [
        {
          k: "comparacao",
          left: {
            title: "Sessão no servidor",
            verdict: "neutro",
            text: "O cookie leva um número sorteado, sem significado. Quem a pessoa é fica numa tabela no servidor. Para expulsar alguém, apague a linha. O custo é consultar a tabela a cada pedido.",
          },
          right: {
            title: "Token assinado",
            verdict: "neutro",
            text: "O próprio texto diz quem é a pessoa e até quando vale, com uma assinatura. O servidor confere a conta e não guarda nada. Para expulsar alguém antes da hora, você precisa de uma lista de revogados, e aí voltou a guardar.",
          },
        },
        {
          k: "codigo",
          lang: "js",
          title: "Token assinado não é token secreto",
          code: `const token = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJiaWEiLCJwYXBlbCI6ImNsaWVudGUifQ.x7Qk";
const [, dados] = token.split(".");

console.log(atob(dados));`,
          output: '{"sub":"bia","papel":"cliente"}',
          notes: [
            {
              from: 4,
              text: "Base64 é só outro jeito de escrever. Qualquer pessoa lê, e só quem tem a chave consegue assinar uma versão alterada.",
            },
          ],
        },
        {
          k: "texto",
          text: "Se o valor vaza, os dois abrem a porta. A diferença é quanto tempo ela fica aberta: a sessão você apaga na hora, o token vale até vencer. Por isso token de acesso dura minutos. E os dois exigem conferência no servidor: ler o `papel` sem checar a assinatura é acreditar no cliente com mais passos.",
        },
        {
          k: "texto",
          text: "Há um ataque que não rouba nada. O invasor abre o site, ganha a sessão `abc` e dá um jeito de a vítima usar esse mesmo valor. Ela entra com a senha dela. Se o servidor só marca a sessão `abc` como logada, o invasor, que já conhecia o número, está logado como ela. A cura é uma linha: na hora do login, sorteie um número novo e jogue o antigo fora.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "do-clique-ao-cookie",
            title: "Do clique ao cookie",
            level: "pratica",
            prompt:
              "Ponha em ordem o caminho de um login feito direito, do clique até a primeira página da conta.",
            items: [
              "O navegador envia conta e senha por HTTPS, com o cookie de visitante",
              "O servidor confere a senha com o hash guardado",
              "O servidor sorteia um identificador novo e grava quem é a pessoa",
              "O servidor apaga a sessão de visitante",
              "A resposta traz o identificador novo em `Set-Cookie`",
              "O navegador guarda o cookie e o envia no pedido seguinte",
              "O servidor acha a sessão na tabela e mostra a conta certa",
            ],
            hints: [
              "Nada é sorteado antes de a senha ser conferida.",
              "O identificador precisa existir na tabela antes de sair na resposta.",
            ],
            explain:
              "O invasor da história acima fica com um número que não existe mais. Vale a mesma troca em outros momentos em que o poder muda, como abrir a área de administração ou trocar a senha.",
          },
        },
      ],
    },
    {
      id: "quem-pode-ler-a-resposta",
      title: "Quem pode ler a resposta",
      covers: ["cs-como-a-web-funciona--origem-e-cors"],
      blocks: [
        {
          k: "texto",
          text: "Origem é a soma de três coisas: esquema, host e porta. `https://loja.example` e `http://loja.example` são origens diferentes, e `https://api.loja.example` é uma terceira. Quando a porta não aparece, vale a padrão, 443 para HTTPS. O caminho e o que vem depois não contam.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantas-sao-a-mesma",
            title: "Quantas são a mesma origem?",
            level: "aquecimento",
            prompt:
              "Uma página em `https://loja.example/conta` faz seis pedidos. Quantos vão para a mesma origem dela?\n- `https://loja.example/ajuda?x=1`\n- `http://loja.example/conta`\n- `https://loja.example:8443/`\n- `https://api.loja.example/pedidos`\n- `https://loja.example:443/foto.png`\n- `https://www.loja.example/conta`",
            answer: 2,
            tolerance: 0,
            unit: "pedidos",
            hints: [
              "Compare só esquema, host e porta. Corte tudo depois da terceira barra.",
              "Uma delas escreve a porta padrão por extenso.",
            ],
            explain:
              "São a primeira e a quinta. `www` e `api` parecem da casa e, para o navegador, são outros endereços. O cookie usa outra régua: o `SameSite` olha o site, e nele `api.loja.example` e `loja.example` contam como o mesmo.",
          },
        },
        {
          k: "texto",
          text: "A política de mesma origem impede que o JavaScript de um site leia a resposta de outro. Ler, e não enviar: um formulário de qualquer lugar chega ao seu servidor. CORS é a exceção que o seu servidor concede, com um cabeçalho que diz ao navegador que tal origem pode ler. Para pedidos fora do comum, como um `DELETE` ou um corpo em JSON, o navegador pergunta antes com `OPTIONS`.",
        },
        {
          k: "codigo",
          lang: "http",
          title: "A pergunta do navegador e a licença do servidor",
          code: "OPTIONS /clientes/12 HTTP/1.1\nHost: api.example\nOrigin: https://painel.example\nAccess-Control-Request-Method: DELETE\n\nHTTP/1.1 204 No Content\nAccess-Control-Allow-Origin: https://painel.example\nAccess-Control-Allow-Methods: GET, DELETE\nAccess-Control-Allow-Credentials: true",
          notes: [
            {
              from: 3,
              text: "Quem escreve o `Origin` é o navegador, e a página não consegue mudar.",
            },
            { from: 7, text: "Uma origem, por extenso. Só ela lê a resposta." },
            { from: 9, text: "Sem esta linha, um pedido com cookie não tem a resposta liberada." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-erro-de-cors",
            title: "O erro de CORS",
            level: "pratica",
            prompt:
              "O painel em `https://painel.example` chama `https://api.example/clientes` com o cookie da pessoa, e o navegador mostra erro de CORS. Marque o que é verdade.",
            options: [
              {
                text: "A API deve responder com a origem exata do painel e `Access-Control-Allow-Credentials: true`",
                correct: true,
                feedback:
                  "Com cookie, o asterisco não vale. O navegador exige a origem por extenso.",
              },
              {
                text: "Devolver no cabeçalho qualquer origem que chegar resolve sem risco, porque o cookie já protege",
                correct: false,
                feedback:
                  "Resolve para todos, inclusive para um site malicioso aberto pela mesma pessoa, que passa a ler os clientes dela.",
              },
              {
                text: "Um script em Python, com o mesmo cookie, recebe a resposta sem erro nenhum",
                correct: true,
                feedback:
                  "Quem aplica a regra é o navegador. CORS não é firewall e não substitui autorização na API.",
              },
              {
                text: "O erro prova que a API recusou o pedido e que nada foi executado no servidor",
                correct: false,
                feedback:
                  "Num pedido simples, a API recebeu, executou e respondeu. O navegador é que escondeu a resposta da página.",
              },
            ],
            hints: [
              "Quem mostra o erro: o navegador ou a API?",
              "Pense em quem se beneficia se a API aceitar qualquer origem com cookie.",
            ],
            explain:
              "Erro de CORS é proteção quando a origem é estranha e configuração faltando quando é a sua. Antes de copiar um `Access-Control-Allow-Origin: *` de um fórum, pergunte quem deveria poder ler aquilo.",
          },
        },
      ],
    },
    {
      id: "a-api-que-fala-demais",
      title: "A API que fala demais",
      covers: ["cs-como-a-web-funciona--apis-e-json"],
      blocks: [
        {
          k: "texto",
          text: 'Numa API, a tela é só um dos clientes. Se o botão "ver como gerente" some para a bia, o endereço que ele chamava continua no ar. E identificador no caminho é convite: quem vê `/pedidos/102` experimenta `/pedidos/103`. Estar logada responde quem ela é. Falta responder se este pedido é dela.',
        },
        {
          k: "texto",
          text: "A resposta também conta coisas. Devolver o registro inteiro do banco e deixar a tela mostrar só três campos entrega os outros a quem abre a aba de rede. Erro com rastro de código, versão e nome de tabela é um mapa. E, no pedido de outra pessoa, um 403 confirma que ele existe. O padrão HTTP permite responder 404 quando nem isso deve ser revelado.",
        },
        {
          k: "texto",
          text: 'O caminho inverso também engana. A tela de perfil manda `{"nome":"Bia"}`, e o servidor grava o corpo inteiro no banco. Alguém acrescenta `"papel":"gerente"` ao JSON e vira gerente. Escolha pelo nome os campos que entram, do mesmo jeito que escolhe os que saem.',
        },
        {
          k: "texto",
          text: "Muitas APIs trocam o cookie por um token no cabeçalho `Authorization`. O navegador não anexa esse cabeçalho sozinho, então a requisição forjada perde a força. Em troca, o JavaScript da página precisa guardar o token em algum lugar que ele consiga ler, e um script injetado lê também. Não há lugar perfeito, há escolha consciente.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "esse-pedido-e-seu",
            runtime: "js",
            title: "Esse pedido é seu?",
            level: "pratica",
            prompt:
              "Conserte `verPedido(conta, id, pedidos)`, que atende `GET /pedidos/:id`. `conta` é quem está logado, ou `null`, e `pedidos` é a lista do banco. Devolva `{ status, corpo }`:\n- 401 e corpo `null` para quem não entrou;\n- 404 e corpo `null` quando o pedido não existe e também quando é de outra pessoa;\n- 200 e um corpo com só três campos, `id`, `item` e `total`, quando o pedido é dela.\nO `id` vem do endereço, então chega como texto. No banco ele é número.",
            setup: `const _r = (r) => [r?.status, r?.corpo];
`,
            starter: `const banco = [
  { id: 102, conta: "bia", item: "mouse", total: 4500, custo: 2100, cartao: "final 4417" },
  { id: 103, conta: "caio", item: "notebook", total: 350000, custo: 290000, cartao: "final 9020" },
];

function verPedido(conta, id, pedidos) {
  const pedido = pedidos.find((p) => p.id == id);
  if (!conta) return { status: 200, corpo: "não autorizado" };
  return { status: 200, corpo: pedido };
}

console.log(verPedido("bia", "103", banco));
`,
            solution: `const banco = [
  { id: 102, conta: "bia", item: "mouse", total: 4500, custo: 2100, cartao: "final 4417" },
  { id: 103, conta: "caio", item: "notebook", total: 350000, custo: 290000, cartao: "final 9020" },
];

function verPedido(conta, id, pedidos) {
  if (!conta) return { status: 401, corpo: null };
  const pedido = pedidos.find((p) => p.id === Number(id) && p.conta === conta);
  if (!pedido) return { status: 404, corpo: null };
  const { id: numero, item, total } = pedido;
  return { status: 200, corpo: { id: numero, item, total } };
}

console.log(verPedido("bia", "103", banco));
`,
            tests: [
              {
                name: "quem não entrou recebe 401",
                hint: 'O corpo diz "não autorizado" e o código diz sucesso. Quem vigia lê o código.',
                expr: `[_r(verPedido(null, "102", banco)), _r(verPedido(null, "999", banco))]`,
                expect: "[[401,null],[401,null]]",
              },
              {
                name: "pedido de outra pessoa parece não existir",
                hint: "Compare o dono do pedido com `conta`. Pedido alheio e pedido inexistente dão a mesma resposta.",
                expr: `[_r(verPedido("bia", "103", banco)), _r(verPedido("bia", "999", banco))]`,
                expect: "[[404,null],[404,null]]",
              },
              {
                name: "o dono vê o pedido dele",
                hint: "O `id` chega como texto. `Number(id)` antes de comparar.",
                expr: `(({ status, corpo }) => [status, corpo?.id, corpo?.item, corpo?.total])(verPedido("caio", "103", banco))`,
                expect: '[200,103,"notebook",350000]',
              },
              {
                name: "custo e cartão não saem na resposta",
                hint: "Monte um objeto novo com os três campos, em vez de devolver o registro.",
                expr: `Object.keys(verPedido("bia", "102", banco).corpo ?? {}).sort()`,
                expect: '["id","item","total"]',
              },
              {
                name: "ver o pedido não estraga o registro do banco",
                hint: "`delete pedido.cartao` apaga do banco, e a próxima consulta já não acha o dono. Monte um objeto novo.",
                expr: `(() => { const b = banco.map((p) => ({ ...p })); verPedido("bia", "102", b); return [verPedido("bia", "102", b).status, Object.keys(b[0]).length]; })()`,
                expect: "[200,6]",
              },
            ],
            hints: [
              "Três perguntas, nesta ordem: entrou? o pedido existe e é dela? que campos ela precisa ver?",
              "Escolha os campos que saem. Apagar os que não deveriam sair falha no dia em que alguém criar mais uma coluna.",
            ],
            explain:
              "Essa falha tem nome, IDOR, e é das mais comuns em APIs, porque tudo funciona nos testes: cada pessoa vê o seu. Só aparece quando alguém pede o do vizinho. Faça esse teste em toda rota que recebe um identificador.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    id: "a-sessao-inteira",
    runtime: "js",
    title: "A sessão, do visitante ao sair",
    level: "desafio",
    prompt:
      "`criarServidor()` devolve uma função que atende pedidos no formato `{ metodo, caminho, sid, corpo }`, em que `sid` é o valor do cookie. Ela já funciona e tem cinco falhas. A resposta é `{ status, cabecalhos, corpo }`. Deixe assim:\n1. Todo cookie criado leva `HttpOnly`, `Secure` e `SameSite=Lax` ou `Strict`.\n2. Senha errada e conta inexistente recebem 401, com o mesmo corpo e sem repetir o nome digitado.\n3. O login certo sorteia um identificador novo com `novoId()`, e o antigo deixa de valer.\n4. `GET /minha-conta` sem alguém logado responde 401.\n5. `POST /sair` encerra a sessão no servidor, não só no navegador.\n`novoId()` e `senhaConfere(conta, senha)` já existem. As contas de teste são `bia` com a senha `girafa` e `caio` com `navio`.",
    setup: `let _n = 0;
const novoId = () => "id" + ++_n;
const _contas = new Map([["bia", "girafa"], ["caio", "navio"]]);
const senhaConfere = (conta, senha) => _contas.has(conta) && _contas.get(conta) === senha;

const _cookie = (r) => String(r?.cabecalhos?.["Set-Cookie"] ?? "");
const _sid = (r) => /(?:^|;\\s*)(?:__[A-Za-z-]+-)?sid=([^;]*)/.exec(_cookie(r))?.[1] ?? null;
const _attrs = (r) => _cookie(r).split(";").slice(1).map((a) => a.trim().toLowerCase());
const _seguro = (r) =>
  _attrs(r).includes("httponly") &&
  _attrs(r).includes("secure") &&
  (_attrs(r).includes("samesite=lax") || _attrs(r).includes("samesite=strict"));
const _entrar = (s, conta, senha, sid) =>
  s({ metodo: "POST", caminho: "/entrar", sid, corpo: { conta, senha } });
const _conta = (s, sid) => s({ metodo: "GET", caminho: "/minha-conta", sid });
`,
    starter: `function criarServidor() {
  const sessoes = new Map(); // identificador -> { conta }

  const criarCookie = (id) => \`sid=\${id}; Path=/\`;

  return function atender({ metodo, caminho, sid, corpo = {} }) {
    const rota = metodo + " " + caminho;

    if (rota === "GET /") {
      const id = novoId();
      sessoes.set(id, { conta: null });
      return { status: 200, cabecalhos: { "Set-Cookie": criarCookie(id) }, corpo: "bem-vindo" };
    }

    if (rota === "POST /entrar") {
      if (!senhaConfere(corpo.conta, corpo.senha)) {
        return { status: 200, cabecalhos: {}, corpo: "senha errada para " + corpo.conta };
      }
      const id = sid ?? novoId();
      sessoes.set(id, { conta: corpo.conta });
      return { status: 200, cabecalhos: { "Set-Cookie": criarCookie(id) }, corpo: "ok" };
    }

    if (rota === "GET /minha-conta") {
      return { status: 200, cabecalhos: {}, corpo: sessoes.get(sid)?.conta };
    }

    if (rota === "POST /sair") {
      return { status: 204, cabecalhos: { "Set-Cookie": "sid=; Path=/; Max-Age=0" }, corpo: "" };
    }

    return { status: 404, cabecalhos: {}, corpo: "" };
  };
}

const atender = criarServidor();
const visita = atender({ metodo: "GET", caminho: "/" });
console.log(visita.cabecalhos["Set-Cookie"]);
const login = atender({
  metodo: "POST",
  caminho: "/entrar",
  sid: "id1",
  corpo: { conta: "bia", senha: "girafa" },
});
console.log(login.status, login.cabecalhos["Set-Cookie"]);
`,
    solution: `function criarServidor() {
  const sessoes = new Map(); // identificador -> { conta }

  const criarCookie = (id) => \`sid=\${id}; Path=/; HttpOnly; Secure; SameSite=Lax\`;

  return function atender({ metodo, caminho, sid, corpo = {} }) {
    const rota = metodo + " " + caminho;

    if (rota === "GET /") {
      const id = novoId();
      sessoes.set(id, { conta: null });
      return { status: 200, cabecalhos: { "Set-Cookie": criarCookie(id) }, corpo: "bem-vindo" };
    }

    if (rota === "POST /entrar") {
      if (!senhaConfere(corpo.conta, corpo.senha)) {
        return { status: 401, cabecalhos: {}, corpo: "conta ou senha incorreta" };
      }
      sessoes.delete(sid);
      const id = novoId();
      sessoes.set(id, { conta: corpo.conta });
      return { status: 200, cabecalhos: { "Set-Cookie": criarCookie(id) }, corpo: "ok" };
    }

    if (rota === "GET /minha-conta") {
      const conta = sessoes.get(sid)?.conta;
      if (!conta) return { status: 401, cabecalhos: {}, corpo: "entre primeiro" };
      return { status: 200, cabecalhos: {}, corpo: conta };
    }

    if (rota === "POST /sair") {
      sessoes.delete(sid);
      return { status: 204, cabecalhos: { "Set-Cookie": "sid=; Path=/; Max-Age=0" }, corpo: "" };
    }

    return { status: 404, cabecalhos: {}, corpo: "" };
  };
}

const atender = criarServidor();
const visita = atender({ metodo: "GET", caminho: "/" });
console.log(visita.cabecalhos["Set-Cookie"]);
const login = atender({
  metodo: "POST",
  caminho: "/entrar",
  sid: "id1",
  corpo: { conta: "bia", senha: "girafa" },
});
console.log(login.status, login.cabecalhos["Set-Cookie"]);
`,
    tests: [
      {
        name: "o cookie do visitante e o do login têm os três atributos",
        hint: "Separe por ponto e vírgula: `HttpOnly; Secure; SameSite=Lax`.",
        expr: `(() => { const s = criarServidor(); return [_seguro(s({ metodo: "GET", caminho: "/" })), _seguro(_entrar(s, "bia", "girafa"))]; })()`,
        expect: "[true,true]",
      },
      {
        name: "senha errada e conta inexistente dão o mesmo 401",
        hint: "Resposta diferente para cada caso conta ao curioso quais contas existem.",
        expr: `(() => { const s = criarServidor(); const a = _entrar(s, "bia", "x"); const b = _entrar(s, "zeca", "x"); const t = (r) => JSON.stringify(r.corpo); return [a.status, b.status, t(a) === t(b), String(t(b)).includes("zeca")]; })()`,
        expect: "[401,401,true,false]",
      },
      {
        name: "login errado não entra",
        expr: `(() => { const s = criarServidor(); const v = _sid(s({ metodo: "GET", caminho: "/" })); _entrar(s, "bia", "x", v); return _conta(s, v).status; })()`,
        expect: "401",
      },
      {
        name: "login certo entra, com identificador novo",
        hint: "`sid ?? novoId()` reaproveita o identificador de visitante. Sorteie sempre.",
        expr: `(() => { const s = criarServidor(); const v = _sid(s({ metodo: "GET", caminho: "/" })); const n = _sid(_entrar(s, "bia", "girafa", v)); const r = _conta(s, n); return [n !== v, r.status, r.corpo]; })()`,
        expect: '[true,200,"bia"]',
      },
      {
        name: "o identificador de antes do login não vale depois",
        hint: "Quem conhecia o número antigo não pode herdar a conta. Apague a sessão de visitante.",
        expr: `(() => { const s = criarServidor(); const v = _sid(s({ metodo: "GET", caminho: "/" })); _entrar(s, "bia", "girafa", v); return _conta(s, v).status; })()`,
        expect: "401",
      },
      {
        name: "entrar de novo encerra a sessão que estava aberta",
        hint: "Antes de sortear o novo, apague a sessão do `sid` que chegou, tenha ela dono ou não.",
        expr: `(() => { const s = criarServidor(); const a = _sid(_entrar(s, "bia", "girafa")); const b = _sid(_entrar(s, "caio", "navio", a)); return [_conta(s, a).status, _conta(s, b).corpo]; })()`,
        expect: '[401,"caio"]',
      },
      {
        name: "identificador inventado pelo cliente nunca é aceito",
        hint: "O valor do cookie veio de fora. Ele serve para procurar uma sessão, nunca para criar uma.",
        expr: `(() => { const s = criarServidor(); const n = _sid(_entrar(s, "caio", "navio", "escolhido")); return [n !== "escolhido", _conta(s, "escolhido").status, _conta(s, n).corpo]; })()`,
        expect: '[true,401,"caio"]',
      },
      {
        name: "sem cookie, a conta responde 401",
        hint: "Hoje ela responde 200 com o corpo vazio.",
        expr: `(() => { const s = criarServidor(); return _conta(s, undefined).status; })()`,
        expect: "401",
      },
      {
        name: "sair encerra a sessão no servidor",
        hint: "`Max-Age=0` apaga a cópia do navegador. Quem copiou o cookie antes continua com ele.",
        expr: `(() => { const s = criarServidor(); const n = _sid(_entrar(s, "bia", "girafa")); const antes = _conta(s, n).status; s({ metodo: "POST", caminho: "/sair", sid: n }); return [antes, _conta(s, n).status]; })()`,
        expect: "[200,401]",
      },
      {
        name: "sair de uma sessão não derruba as outras",
        hint: "Apague só a sessão deste `sid`.",
        expr: `(() => { const s = criarServidor(); const a = _sid(_entrar(s, "bia", "girafa")); const b = _sid(_entrar(s, "caio", "navio")); s({ metodo: "POST", caminho: "/sair", sid: a }); return _conta(s, b).corpo; })()`,
        expect: '"caio"',
      },
    ],
    hints: [
      "Comece pelo cookie, que é uma linha, e rode os testes. Depois siga a lista do enunciado de cima para baixo.",
      "No login: `sessoes.delete(sid)`, `const id = novoId()` e só então `sessoes.set`.",
      "Em `/minha-conta`, um visitante tem sessão com `conta: null`. Ter sessão e estar logado são coisas diferentes.",
    ],
    explain:
      "Cada teste é um ataque pequeno: ler o cookie, descobrir contas, fixar um número, reusar um cookie depois do sair. Num servidor de verdade, `novoId` usa o sorteio criptográfico, `senhaConfere` compara com um hash lento, e a sessão tem prazo. A estrutura é esta. Leve estes dez testes para o servidor que você escrever no laboratório.",
  },
  recap: [
    "Tudo o que vem na requisição é controlado por quem a enviou, inclusive cabeçalho e cookie.",
    "O servidor pede o mínimo ao navegador e refaz a conta com o que ele mesmo sabe.",
    "`GET` só lê. Se muda alguma coisa, um robô ou uma imagem vai acabar disparando.",
    "`HttpOnly`, `Secure` e `SameSite` fecham portas diferentes. Sem `Domain`, o cookie fica em casa.",
    "Identificador novo no login, sessão apagada no servidor ao sair.",
    "CORS diz ao navegador quem pode ler. Quem pode fazer, a API confere em toda rota.",
  ],
};
