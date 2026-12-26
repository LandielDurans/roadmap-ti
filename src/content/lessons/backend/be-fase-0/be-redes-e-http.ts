import type { Lesson } from "@/domain/lesson";

const NGINX = `server {
  listen 80;
  server_name api.ingressos.test;

  location = /eventos {
    default_type application/json;
    return 200 '[{"id":7,"nome":"Samba de Roda"}]
';
  }
  location /pagamentos {
    proxy_pass http://127.0.0.1:9090/;
  }
  location / {
    default_type application/json;
    return 404 '{"erro":"rota inexistente"}
';
  }
}
`;

const ENDERECOS = `A http://api.ingresos.test/eventos
B http://api.ingressos.test/evento
C http://api.ingressos.test:8081/eventos
D http://api.ingressos.test/pagamentos
E https://api.ingressos.test:80/eventos
`;

/** A letra aparece uma vez só, com a camada certa. */
const camada = (letra: string, nomes: string) =>
  `f=/home/ana/diagnostico.txt; [ "$(grep -ciE '^[[:space:]]*${letra}([^[:alnum:]]|$)' $f)" = 1 ] && grep -qiE '^[[:space:]]*${letra}[^[:alnum:]]+(${nomes})[^[:alnum:]]*$' $f`;

export const lesson: Lesson = {
  topicId: "be-redes-e-http",
  opening:
    "Uma cliente pagou duas vezes o mesmo ingresso. No registro do servidor há dois pedidos de pagamento iguais, com trinta segundos entre eles. Ela jura que clicou uma vez, e é verdade. A resposta do primeiro se perdeu no caminho, e o seu programa, educado, tentou de novo. O que ele deveria ter sabido antes de repetir?",
  goal: "No fim você diz em que camada uma requisição falhou lendo a saída do `curl`, escolhe o método e o código de status pelo que eles prometem e conserta um cliente para que ele tente de novo sem cobrar duas vezes.",
  chapters: [
    {
      id: "do-nome-ao-endereco",
      title: "Do nome ao endereço",
      covers: ["be-redes-e-http--dns-e-ip"],
      blocks: [
        {
          k: "texto",
          text: "Uma máquina na rede atende por um endereço IP, como `203.0.113.10`, e cada programa dela atende numa porta. Pessoas usam nomes. Quem traduz é o DNS, e essa tradução é a primeira coisa que acontece quando você chama `https://api.ingressos.example`. Se ela falha, nada mais começa: não há servidor, nem código de status, nem log do seu lado.",
        },
        {
          k: "terminal",
          title: "O `dig` pergunta e mostra a resposta",
          lines: [
            { cmd: "dig +noall +answer api.ingressos.example" },
            {
              out: "api.ingressos.example.\t3600\tIN\tCNAME\tentrada.nuvem.example.\nentrada.nuvem.example.\t60\tIN\tA\t203.0.113.10",
            },
          ],
        },
        {
          k: "texto",
          text: "Leia da esquerda para a direita: nome, tempo de vida, tipo e valor. O registro `A` dá um endereço IPv4, o `AAAA` dá um IPv6, e o `CNAME` diz que este nome é apelido de outro, então a busca continua. O número é o TTL, em segundos: por quanto tempo quem recebeu a resposta pode guardá-la sem perguntar outra vez.",
        },
        {
          k: "texto",
          text: "Esse cache existe no seu computador, no roteador, no provedor. Ele deixa tudo rápido e faz com que uma troca de endereço chegue a cada pessoa numa hora diferente. Por isso, antes de mudar um servidor de lugar, baixa-se o TTL com um dia de antecedência, e a máquina antiga continua ligada por um tempo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "a-troca-de-servidor",
            title: "Quem ainda vai ao endereço antigo?",
            level: "aquecimento",
            prompt:
              "O registro `A` da API tem TTL de 3600 segundos. Às 14:00 você troca o endereço. O computador de um cliente tinha feito a consulta às 13:59 e guardou a resposta. Por quantos minutos depois das 14:00 ele ainda pode ir ao servidor antigo?",
            answer: 59,
            tolerance: 0,
            unit: "minutos",
            hints: [
              "Quantos minutos são 3600 segundos? A contagem começa na hora da consulta.",
              "A resposta guardada às 13:59 vale até 14:59.",
            ],
            explain:
              "Desligar o servidor antigo às 14:05 derrubaria esse cliente, e só ele e alguns outros. É o tipo de defeito que ninguém reproduz no escritório. Com o TTL em 60 segundos desde a véspera, a espera cairia para um minuto.",
          },
        },
      ],
    },
    {
      id: "a-conversa-antes-da-conversa",
      title: "A conversa antes da conversa",
      covers: ["be-redes-e-http--tcp-udp-e-latencia"],
      blocks: [
        {
          k: "texto",
          text: "Com o endereço na mão, o cliente abre uma conexão TCP. São três mensagens: quero falar, pode falar, então vamos. Só aí os dados passam. Em troca dessa cerimônia, o TCP entrega tudo na ordem e reenvia o que se perde. O UDP dispensa a cerimônia e as garantias, e serve a quem prefere perder um pedaço a esperar por ele, como uma chamada de voz.",
        },
        {
          k: "texto",
          text: "A cerimônia custa uma ida e volta. Esse tempo se chama latência, e depende da distância: contratar um link maior não muda a velocidade da luz. O que o link aumenta é a vazão, quantos bytes passam por segundo. Uma API que troca respostas pequenas sofre com latência. Um download de vídeo sofre com vazão.",
        },
        {
          k: "terminal",
          title: "Onde o tempo foi parar: os números são acumulados, em segundos",
          lines: [
            {
              cmd: "curl -s -o /dev/null -w 'dns %{time_namelookup}\\ntcp %{time_connect}\\ntls %{time_appconnect}\\nprimeiro byte %{time_starttransfer}\\n' https://api.ingressos.example/eventos",
            },
            { out: "dns 0.012\ntcp 0.063\ntls 0.115\nprimeiro byte 0.205" },
          ],
        },
        {
          k: "texto",
          text: "Subtraia para ler. O TCP levou 51 milissegundos, e isso é uma ida e volta até lá. O TLS levou outra. Do pedido ao primeiro byte foram 90: uma ida e volta de 50, mais uns 40 da aplicação pensando. Otimizar o código aqui mexeria nos 40. Os outros 165 são estrada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "vinte-apertos-de-mao",
            title: "Vinte apertos de mão",
            level: "pratica",
            prompt:
              "Um relatório chama a API 20 vezes, uma depois da outra. A ida e volta leva 50 ms, e o tempo da aplicação é desprezível. Conexão nova custa uma ida e volta para o TCP e outra para o TLS, e cada chamada custa mais uma. Hoje o programa abre uma conexão por chamada. Quantos milissegundos ele economiza se abrir só uma e reaproveitá-la?",
            answer: 1900,
            tolerance: 0,
            unit: "ms",
            hints: [
              "Hoje são três idas e voltas por chamada. Com reaproveitamento, a abertura acontece uma vez só.",
              "Hoje: 20 vezes 150 ms. Depois: 100 ms de abertura mais 20 vezes 50 ms.",
            ],
            explain:
              "De 3000 para 1100 ms, sem tocar na regra de negócio. O nome disso é keep-alive, e o HTTP/1.1 já mantém a conexão aberta por padrão. Quem costuma estragar é o código que cria um cliente HTTP novo a cada chamada. Em Java, crie um e use o mesmo na aplicação inteira.",
          },
        },
      ],
    },
    {
      id: "quem-esta-do-outro-lado",
      title: "Quem está do outro lado?",
      covers: ["be-redes-e-http--tls-e-certificados"],
      blocks: [
        {
          k: "texto",
          text: "O TLS, o S do HTTPS, faz duas coisas. Embaralha a conversa, para que ninguém no caminho leia ou altere. E confere com quem você está falando. Para isso o servidor apresenta um certificado: um documento com o nome dele, um prazo de validade e a assinatura de uma autoridade. O seu sistema já vem com a lista das autoridades em que confia, e segue as assinaturas até chegar a uma delas. É a cadeia de confiança.",
        },
        {
          k: "terminal",
          title: "Um certificado vencido",
          lines: [
            { cmd: "curl https://api.ingressos.example/eventos" },
            {
              out: "curl: (60) SSL certificate problem: certificate has expired\nMore details here: https://curl.se/docs/sslcerts.html",
            },
            {
              cmd: "echo | openssl s_client -connect api.ingressos.example:443 2>/dev/null | openssl x509 -noout -dates",
            },
            { out: "notBefore=Mar  5 00:00:00 2025 GMT\nnotAfter=Mar  5 23:59:59 2026 GMT" },
          ],
        },
        {
          k: "texto",
          text: "A internet vai sugerir `curl -k`, ou o equivalente na sua linguagem, que desliga a conferência. O erro some, e a conversa continua embaralhada. Só que agora você aceita qualquer certificado, inclusive o de alguém que se pôs no meio do caminho e lê tudo antes de repassar. O conserto está do lado do servidor: renovar, usar o nome certo ou enviar a cadeia completa. Se a autoridade é interna da empresa, acrescente-a à lista de confiança com `--cacert`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            lang: "bash",
            id: "quem-le-a-credencial",
            title: "Quem consegue ler a credencial?",
            level: "pratica",
            prompt:
              "Este script roda toda madrugada. A variável `token` dá acesso à API inteira. Marque as duas linhas em que alguém no meio do caminho conseguiria ler essa credencial.",
            code: '#!/bin/bash\nset -euo pipefail\napi=https://api.ingressos.example\ntoken=$(cat /run/segredos/token)\n\ncurl -fsS --max-time 5 "$api/saude"\ncurl -fsSk --max-time 10 -H "Authorization: Bearer $token" "$api/eventos"\ncurl -fsS -H "Authorization: Bearer $token" -o vendas.csv "$api/vendas"\ncurl -fsS --max-time 5 -H "Authorization: Bearer $token" "http://api.ingressos.example/cupons"',
            lines: [7, 9],
            hints: [
              "Só interessam as linhas que enviam o `token`. Em cada uma, a conversa é embaralhada? E o outro lado é conferido?",
              "Opções de uma letra podem vir grudadas. Procure um `k` escondido, e um endereço que não começa como os outros.",
            ],
            explain:
              "A linha 7 tem o `-k` no meio de `-fsSk`, então aceita qualquer certificado. A linha 9 usa `http`, e o token viaja aberto. A linha 8 está segura, mas não tem tempo limite, e pode ficar parada até de manhã. O último capítulo trata disso. Nos dois primeiros casos, depois de corrigir, troque a credencial: ela pode já ter sido lida.",
          },
        },
      ],
    },
    {
      id: "uma-carta-com-envelope",
      title: "Uma carta com envelope",
      covers: ["be-redes-e-http--mensagem-http"],
      blocks: [
        {
          k: "texto",
          text: "Aberta a conexão segura, começa o HTTP. Na versão 1.1, a mensagem é texto que dá para ler. A primeira linha do pedido traz o método, o caminho e a versão. A da resposta traz a versão e o código de status. Depois vêm os cabeçalhos, um por linha, com nome, dois pontos e valor. Uma linha vazia avisa que eles acabaram, e o resto é o corpo.",
        },
        {
          k: "tabela",
          caption: "Cabeçalhos que você vai ver todo dia",
          head: ["Cabeçalho", "Quem manda", "O que diz"],
          rows: [
            ["`Host`", "Cliente", "Com qual dos sites desta máquina quero falar"],
            ["`Content-Type`", "Os dois", "O formato do corpo que estou enviando"],
            ["`Accept`", "Cliente", "Os formatos que aceito receber"],
            ["`Authorization`", "Cliente", "A minha credencial"],
            ["`Location`", "Servidor", "O endereço do que foi criado, ou para onde ir"],
          ],
        },
        {
          k: "texto",
          text: "A confusão clássica é entre `Content-Type` e `Accept`. O primeiro descreve o que vai neste envelope, e o segundo, o que você quer na volta. Mande JSON sem o `Content-Type` certo e o servidor vai recusar ou, pior, ler errado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            lang: "http",
            id: "a-reserva-por-escrito",
            title: "A reserva por escrito",
            level: "pratica",
            prompt:
              "O pedido cria uma reserva: envia os campos no formato de formulário e quer a resposta em JSON. A resposta confirma que algo foi criado e diz onde encontrá-lo. Complete as duas mensagens.",
            template:
              '{{1}} /ingressos HTTP/1.1\nHost: api.ingressos.example\n{{2}}: application/x-www-form-urlencoded\n{{3}}: application/json\n\nevento=7&assento=F12\n\n\nHTTP/1.1 {{4}} Created\nContent-Type: application/json\n{{5}}: /ingressos/901\n\n{"id": 901, "assento": "F12", "situacao": "reservado"}',
            blanks: [
              { accept: ["POST"] },
              { accept: ["Content-Type"], ignoreCase: true },
              { accept: ["Accept"], ignoreCase: true },
              { accept: ["201"] },
              { accept: ["Location"], ignoreCase: true },
            ],
            hints: [
              "O corpo do pedido é `evento=7&assento=F12`. Qual dos dois formatos descreve esse texto?",
              "Criar é `POST`, e o código de criado fica na casa dos 200. O endereço do que nasceu vai num cabeçalho da tabela.",
            ],
            explain:
              "Com o `Location`, o cliente sabe onde consultar a reserva sem montar o endereço na mão. O nome do cabeçalho não diferencia maiúsculas, e o método diferencia: `post` não é `POST`. Rode `curl -v` em qualquer site e você verá estas mesmas peças, com `>` no que saiu e `<` no que voltou. Se o site falar HTTP/2, a primeira linha da resposta é só `HTTP/2 200`, sem a palavra depois do número.",
          },
        },
      ],
    },
    {
      id: "promessas-e-respostas",
      title: "Promessas e respostas",
      covers: ["be-redes-e-http--metodos-e-idempotencia", "be-redes-e-http--codigos-de-status"],
      blocks: [
        {
          k: "texto",
          text: "O método é uma promessa sobre o que vai acontecer. Quem cumpre é o seu código, e todo mundo no caminho conta com isso: navegador, proxy, buscador. Um `GET` que apaga coisas funciona até o dia em que um robô de busca visita todos os links.",
        },
        {
          k: "tabela",
          caption: "O que cada método promete",
          head: ["Método", "Para quê", "Muda o servidor?", "Repetir dá no mesmo?"],
          rows: [
            ["`GET`", "Ler", "Não", "Sim"],
            ["`PUT`", "Deixar exatamente assim", "Sim", "Sim"],
            ["`DELETE`", "Remover", "Sim", "Sim"],
            ["`PATCH`", "Mudar um pedaço", "Sim", "Sem garantia"],
            ["`POST`", "Criar, processar", "Sim", "Sem garantia"],
          ],
        },
        {
          k: "texto",
          text: "Quando repetir dá no mesmo, o método é idempotente. O que conta é o efeito no servidor. Apagar um ingresso duas vezes pode responder 204 na primeira e 404 na segunda, e ainda assim ele está apagado do mesmo jeito. Já dois `POST` de pagamento são dois pagamentos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "pode-repetir",
            title: "Pode repetir?",
            level: "pratica",
            prompt:
              "A conexão caiu, e você não sabe se o servidor chegou a executar o pedido. Só pelo que o método promete, quais destes podem ser repetidos sem risco? Marque todos.",
            options: [
              {
                text: "`GET /eventos/7`",
                correct: true,
                feedback: "Ler não muda nada. Pode repetir quantas vezes quiser.",
              },
              {
                text: "`PUT /eventos/7` com o evento completo",
                correct: true,
                feedback: "O estado final é o que está no corpo, uma ou cinco vezes.",
              },
              {
                text: "`DELETE /ingressos/901`",
                correct: true,
                feedback:
                  "Na segunda vez pode vir 404, e o ingresso continua apagado. O efeito é o mesmo.",
              },
              {
                text: "`POST /ingressos` com o assento F12",
                correct: false,
                feedback:
                  "Se o primeiro chegou, você pode criar outra reserva. É o caso da cobrança dupla do começo.",
              },
              {
                text: "`PATCH /eventos/7` que soma 1 às vagas",
                correct: false,
                feedback:
                  "Duas execuções somam 2. Um `PATCH` que fixasse o valor daria no mesmo, mas o método não garante isso.",
              },
            ],
            hints: [
              "Imagine que o servidor executou os dois pedidos. O estado final é igual ao de um só?",
              "São três. Veja a última coluna da tabela.",
            ],
            explain:
              "Clientes e proxies usam essa regra para repetir sozinhos. Se o seu `GET` grava um registro de compra, ele será gravado de novo sem que ninguém tenha escrito isso no código.",
          },
        },
        {
          k: "texto",
          text: "A resposta começa por um número, e o primeiro algarismo já diz de quem é a vez. Na casa dos 200, deu certo: 200 com corpo, 201 criado, 204 sem nada a dizer. Nos 300, vá a outro lugar (301) ou use a cópia que você já tem (304). Nos 400, repetir igual não adianta: algo precisa mudar no pedido. Nos 500, o pedido estava bom e o problema é aqui dentro.",
        },
        {
          k: "texto",
          text: "Escolher bem ajuda quem está do outro lado a decidir o que fazer. Pedido malformado é 400. Limite de uso estourado é 429, a exceção da casa: o pedido está certo, e basta esperar. Os que mais se confundem são estes:",
        },
        {
          k: "tabela",
          caption: "Seis códigos, e o próximo passo de quem recebe",
          head: ["Código", "O que aconteceu", "O que fazer"],
          rows: [
            ["401", "Faltou provar quem está pedindo", "Fazer login e repetir"],
            [
              "403",
              "Identidade aceita, permissão negada",
              "Pedir a permissão. Repetir não muda nada",
            ],
            ["409", "O pedido bate de frente com o estado atual", "Consultar de novo e decidir"],
            ["422", "O formato está certo, e o conteúdo não faz sentido", "Corrigir o dado"],
            ["503", "O serviço não atende por enquanto", "Esperar e repetir"],
            [
              "504",
              "Um intermediário ficou sem resposta a tempo",
              "Conferir se foi executado antes de repetir",
            ],
          ],
        },
        {
          k: "texto",
          text: "E nunca devolva 200 com `erro` no corpo: o monitoramento vai mostrar tudo verde enquanto ninguém consegue comprar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-numero-conta-isso",
            title: "Que número conta isso?",
            level: "pratica",
            prompt: "Ligue cada código à situação da bilheteria que ele descreve.",
            pairs: [
              { left: "401", right: "O pedido veio sem crachá, ou com um crachá vencido" },
              { left: "403", right: "Sei quem é você, e só gerentes podem cancelar shows" },
              { left: "409", right: "A poltrona F12 foi vendida a outra pessoa um segundo antes" },
              { left: "422", right: "O JSON está bem escrito, mas a data pedida é do ano passado" },
              { left: "503", right: "Em manutenção: volte daqui a dez minutos" },
              { left: "504", right: "A aplicação levou 90 segundos, e o limite do nginx era 60" },
            ],
            hints: [
              "Separe primeiro por casa: em quais a culpa é do pedido, e em quais é do lado de cá?",
              "Entrar de novo resolve o 401 e não resolve o 403. Conflito com o estado atual é 409.",
            ],
            explain:
              "Repare em quem fala. O 504 e o 502 são escritos por um intermediário sobre a aplicação que está atrás dele. O 503 pode vir com o cabeçalho `Retry-After`, que diz quanto esperar. E o nome oficial do 401 é Unauthorized, uma pegadinha antiga: ele trata de identidade, e quem trata de permissão é o 403.",
          },
        },
      ],
    },
    {
      id: "o-navegador-tem-regras",
      title: "O navegador tem regras próprias",
      covers: ["be-redes-e-http--cache-cookies-e-cors"],
      blocks: [
        {
          k: "texto",
          text: "A resposta mais rápida é a que não viaja. Com `Cache-Control: max-age=60`, quem recebeu pode reusar por um minuto sem perguntar. Com `no-cache`, pode guardar, mas precisa confirmar antes de usar. Para dado pessoal, `no-store`: não guarde. A confirmação usa o `ETag`, uma etiqueta da versão. O cliente devolve a etiqueta em `If-None-Match` e, se nada mudou, recebe um 304 sem corpo.",
        },
        {
          k: "codigo",
          lang: "http",
          title: "O cookie de quem acabou de entrar",
          code: "HTTP/1.1 204 No Content\nSet-Cookie: sessao=9f2c71; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600",
          notes: [
            {
              from: 2,
              text: "`HttpOnly` esconde o cookie do JavaScript da página. `Secure` só o envia por HTTPS. `SameSite=Lax` o segura quando outro site dispara um `POST` para o seu.",
            },
          ],
        },
        {
          k: "texto",
          text: "O HTTP não lembra de ninguém entre um pedido e outro. O cookie resolve: o servidor manda um valor, e o navegador o devolve sozinho em cada pedido àquele site. Esse sozinho é o perigo, e os três atributos existem para limitá-lo.",
        },
        {
          k: "texto",
          text: "Falta o CORS. Uma página só pode ler respostas da própria origem, que é o conjunto de esquema, domínio e porta. Para abrir exceção, a API responde com `Access-Control-Allow-Origin` e o nome da origem permitida. Em pedidos fora do comum, como um `PUT` ou um corpo JSON, o navegador pergunta antes, com um `OPTIONS`. Quem aplica tudo isso é o navegador. Um script, um aplicativo ou o `curl` nem olham para esse cabeçalho.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "bloqueado-por-quem",
            title: "Bloqueado por quem?",
            level: "pratica",
            prompt:
              "A página `https://painel.example` faz um `GET` simples em `https://api.ingressos.example/vendas`. O console mostra erro de CORS. O mesmo endereço no `curl` devolve 200 e a lista de vendas, sem pedir login. O que está acontecendo?",
            options: [
              {
                text: "A API reconheceu uma origem estranha e recusou o pedido, então as vendas estão protegidas",
                correct: false,
                feedback:
                  "O `curl` recebeu a lista sem credencial nenhuma. Qualquer pessoa com um terminal também recebe.",
              },
              {
                text: "A API respondeu, e o navegador não entregou a resposta à página",
                correct: true,
                feedback:
                  "O pedido chegou e foi atendido. Falta a API dizer que aquela origem pode ler, e falta exigir login, que é o problema mais grave.",
              },
              {
                text: "A página precisa enviar `Access-Control-Allow-Origin` no pedido",
                correct: false,
                feedback:
                  "Esse cabeçalho é da resposta. Se quem pede pudesse se autorizar, a regra não serviria para nada.",
              },
              {
                text: "O certificado da API não vale para o domínio do painel",
                correct: false,
                feedback:
                  "O certificado precisa valer só para o nome da API, e o `curl` acabou de conferir que vale.",
              },
            ],
            hints: [
              "O `curl` funcionou. Então o servidor está de pé e responde. Quem sobra?",
              "O CORS protege o usuário do navegador contra páginas curiosas. Ele não sabe nada sobre quem usa um terminal.",
            ],
            explain:
              "Há dois consertos. A API devolve `Access-Control-Allow-Origin: https://painel.example`, e `/vendas` passa a exigir autenticação e permissão. Tratar o CORS como proteção da API deixa a porta aberta para todo o resto do mundo.",
          },
        },
      ],
    },
    {
      id: "quem-mora-no-caminho",
      title: "Quem mora no caminho",
      covers: ["be-redes-e-http--versoes-e-intermediarios"],
      blocks: [
        {
          k: "diagrama",
          caption: "Entre o cliente e o seu código há mais gente",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "cliente", label: "Cliente" },
              { id: "cdn", label: "CDN", hint: "cópias perto da pessoa" },
              { id: "balanceador", label: "Balanceador", hint: "escolhe uma máquina" },
              { id: "proxy", label: "Proxy reverso", hint: "TLS, rotas, limites" },
              { id: "app", label: "Aplicação", hint: "o seu código", accent: true },
            ],
            edges: [
              { from: "cliente", to: "cdn" },
              { from: "cdn", to: "balanceador" },
              { from: "balanceador", to: "proxy" },
              { from: "proxy", to: "app" },
            ],
          },
        },
        {
          k: "texto",
          text: "Cada um deles recebe o pedido e abre outro, em nome próprio. Consequência: para a sua aplicação, todo mundo parece vir do endereço do proxy. O endereço original chega num cabeçalho, em geral `X-Forwarded-For`, e só merece confiança a parte escrita por um proxy seu. O resto qualquer cliente inventa. E a resposta também pode nascer no meio: um 502 diz que o proxy procurou a aplicação e não recebeu dela uma resposta que servisse. Ela pode estar parada, caso em que o log dela não terá nada, ou ter caído no meio do pedido. Leia primeiro o log do proxy, depois o da aplicação.",
        },
        {
          k: "texto",
          text: "As versões do HTTP mudam o jeito de transportar a mensagem. Na 1.1, cada conexão atende um pedido por vez. A 2 troca o texto por blocos binários e mistura vários pedidos na mesma conexão TCP, mas um pacote perdido faz todos esperarem. A 3 troca o TCP pelo QUIC, que roda sobre UDP, e aí a perda atrasa só o pedido dono do pacote. Método, status e cabeçalho são os mesmos, e o seu código quase nunca percebe.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "onde-foi-que-parou",
            title: "Onde foi que parou?",
            level: "pratica",
            prompt:
              "`~/enderecos.txt` tem cinco endereços que não funcionam. Rode `curl -v` em cada um e crie `~/diagnostico.txt` com uma linha por endereço: a letra, um espaço e a camada em que ele parou.\n- `dns`: o nome não virou endereço\n- `conexao`: ninguém atende naquela porta\n- `tls`: a conversa segura não começou\n- `rota`: o servidor atendeu, e o caminho não existe\n- `proxy`: o proxy atendeu, e a aplicação atrás dele não\nDepois conserte o D: a aplicação dele é o serviço `pagamentos`, e ele precisa voltar a rodar.",
            setup: {
              cwd: "/home/ana",
              files: {
                "/etc/nginx/conf.d/api.conf": NGINX,
                "/etc/hosts": "127.0.0.1 localhost\n127.0.1.1 lab\n127.0.0.1 api.ingressos.test\n",
                "/home/ana/enderecos.txt": ENDERECOS,
                "/srv/http/9090/index.html": '{"pagamentos":"no ar"}\n',
              },
              services: [
                { name: "nginx", active: true, enabled: true },
                { name: "pagamentos", active: false, enabled: true },
              ],
              ports: [
                {
                  proto: "tcp",
                  port: 9090,
                  address: "127.0.0.1",
                  process: "pagamentos",
                  pid: 2400,
                },
              ],
            },
            goals: [
              {
                name: "A: camada certa",
                check: camada("A", "dns"),
                hint: "Leia o erro do `curl` e compare, letra por letra, o nome do A com o do B.",
              },
              {
                name: "B: camada certa",
                check: camada("B", "rota"),
                hint: "Houve resposta HTTP? Então as camadas de baixo estão boas. Que número veio?",
              },
              {
                name: "C: camada certa",
                check: camada("C", "conex[aã]o|tcp"),
                hint: "O nome resolveu. Veja o número da porta e o que `ss -ltn` mostra.",
              },
              {
                name: "D: camada certa",
                check: camada("D", "proxy"),
                hint: "A resposta veio do nginx, na linha `Server`. Ele está falando de quem?",
              },
              {
                name: "E: camada certa",
                check: camada("E", "tls"),
                hint: "O endereço começa com `https`, e a porta 80 atende HTTP puro. Quem reclama no erro?",
              },
              {
                name: "O serviço `pagamentos` voltou, e o D responde 200",
                check:
                  "systemctl is-active -q pagamentos && [ \"$(curl -s -o /dev/null -w '%{http_code}' http://api.ingressos.test/pagamentos)\" = 200 ]",
                hint: "`systemctl status pagamentos` mostra como ele está. O `start` precisa de `sudo`. Outro programa na porta 9090 não conta.",
              },
            ],
            solution: [
              "curl -v http://api.ingresos.test/eventos",
              "curl -v http://api.ingressos.test/evento",
              "curl -v http://api.ingressos.test:8081/eventos",
              "curl -v http://api.ingressos.test/pagamentos",
              "curl -v https://api.ingressos.test:80/eventos",
              "printf 'A dns\\nB rota\\nC conexao\\nD proxy\\nE tls\\n' > ~/diagnostico.txt",
              "sudo systemctl start pagamentos",
              "curl -v http://api.ingressos.test/pagamentos",
            ],
            hints: [
              "Se aparece uma linha com `< HTTP/1.1`, o servidor falou HTTP com você. Sem ela, o problema está mais embaixo.",
              "Erro 6 do `curl` é nome, 7 é conexão, 35 é TLS. Com resposta, 404 e 502 contam histórias diferentes.",
              "Para gravar: `printf 'A dns\\nB rota\\n' > ~/diagnostico.txt`, com as cinco linhas. Para o D: `sudo systemctl start pagamentos`.",
            ],
            explain:
              "A ordem é sempre a mesma: nome, conexão, TLS, HTTP, aplicação. A primeira camada que falha impede as seguintes, então pare nela. Quem chega ao trabalho dizendo que o DNS está bom, a porta abre e o proxy devolve 502 já resolveu metade do incidente.",
          },
        },
      ],
    },
    {
      id: "quando-ninguem-responde",
      title: "Quando ninguém responde",
      covers: ["be-redes-e-http--timeout-e-nova-tentativa"],
      blocks: [
        {
          k: "texto",
          text: "O pior servidor é o que aceita a conexão e se cala. Sem limite, o seu programa espera junto. O cliente HTTP que vem com o Java espera para sempre se você não disser o contrário. Cada pedido parado prende um pedaço da sua aplicação, e em poucos minutos ela também para de responder, por um defeito que era do vizinho.",
        },
        {
          k: "texto",
          text: "Todo cliente precisa de dois limites. O de conexão é curto, um ou dois segundos: se a porta não abriu nesse tempo, dificilmente abrirá. O de leitura depende do que se pede: meio segundo para consultar um preço, talvez dez para um pagamento. No `curl` são `--connect-timeout 2` e `--max-time 10`, que vale para a operação toda.",
        },
        {
          k: "texto",
          text: "Os dois limites contam coisas diferentes. Se a conexão nem abriu, o pedido não saiu, e repetir é seguro. Se a leitura estourou, você ficou sem saber. O servidor pode não ter recebido, pode estar trabalhando agora, pode ter terminado e a resposta se perdeu.",
        },
        {
          k: "tabela",
          caption: "O Python que falta para este capítulo",
          head: ["Você vê", "Leia assim"],
          rows: [
            ["`cobrancas.append(71)`", "Ponha 71 no fim da lista"],
            ["`resposta is None`", "Pergunta: não veio resposta nenhuma?"],
            ["`is not None`", "Pergunta: veio alguma resposta?"],
            ['`f"pagamento-{pedido}"`', "Um texto com o valor de `pedido` dentro: `pagamento-71`"],
            [
              "`def cobrar(pedido, enviar):`",
              "`enviar` pode ser uma função. Dentro de `cobrar`, `enviar(pedido)` chama a que veio",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            lang: "python",
            id: "quantas-cobrancas",
            title: "Quantas cobranças?",
            level: "aquecimento",
            prompt:
              "Este servidor de mentira cobra e perde a resposta no caminho, o que aparece para o cliente como `None`. Escreva o que o programa imprime.",
            code: "cobrancas = []\n\ndef servidor(pedido):\n    cobrancas.append(pedido)\n    return None\n\nresposta = servidor(71)\nif resposta is None:\n    resposta = servidor(71)\n\nprint(len(cobrancas))\nprint(resposta)",
            accept: ["2\nNone"],
            hints: [
              "`append` acontece antes do `return`. A lista não sabe se a resposta chegou.",
              "O servidor foi chamado duas vezes, e as duas respostas se perderam.",
            ],
            explain:
              "Do lado do cliente, parece que nada funcionou. No extrato, há duas cobranças. Nenhum aumento de tempo limite elimina essa dúvida, só a torna mais rara.",
          },
        },
        {
          k: "texto",
          text: "A saída é dar nome à operação. O cliente cria uma chave única para aquele pagamento e a envia em todas as tentativas, em geral no cabeçalho `Idempotency-Key`. O servidor guarda a chave junto com o resultado. Se ela aparecer de novo, ele devolve o resultado guardado e não cobra outra vez. A chave pertence ao pagamento. Uma chave nova a cada tentativa não protege nada.",
        },
        {
          k: "texto",
          text: "E tente com modéstia. Poucas vezes, com espera que dobra: 1 segundo, 2, 4. Mil clientes repetindo sem parar derrubam de vez um servidor que estava só cansado. Resposta definitiva, como um 422, não melhora na segunda vez.",
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "a-cobranca-que-nao-se-repete",
    title: "A cobrança que não se repete",
    level: "desafio",
    prompt:
      "Este é o código que cobrou a cliente duas vezes. `enviar(pedido, chave)` devolve o código de status, ou `None` se a resposta não chegou a tempo. O servidor só reconhece uma repetição se a chave for a mesma. Conserte `cobrar`:\n- a chave é a mesma em todas as tentativas de um pedido, e diferente entre pedidos;\n- tenta de novo só com `None`, 429, 502, 503 ou 504, e devolve na hora qualquer outra resposta;\n- faz no máximo 4 tentativas, e entre elas chama `esperar(1)`, `esperar(2)` e `esperar(4)`;\n- se nenhuma der certo, devolve a última resposta, sem esperar depois dela.",
    starter:
      'def cobrar(pedido, enviar, esperar):\n    for tentativa in range(4):\n        chave = f"pagamento-{pedido}-{tentativa}"\n        status = enviar(pedido, chave)\n        if status == 201:\n            return status\n    return status\n',
    solution:
      'def cobrar(pedido, enviar, esperar):\n    chave = f"pagamento-{pedido}"\n    espera = 1\n    for tentativa in range(4):\n        status = enviar(pedido, chave)\n        if status is not None and status not in [429, 502, 503, 504]:\n            return status\n        if tentativa < 3:\n            esperar(espera)\n            espera = espera * 2\n    return status\n',
    setup:
      'def cena(respostas, pedidos=(71,)):\n    fila = list(respostas)\n    cobrados = {}\n    esperas = []\n    saida = []\n\n    def enviar(pedido, chave):\n        r = fila.pop(0) if fila else "ok"\n        if r in ("ok", "perdida"):\n            nome = str(chave) if chave else ("sem chave", len(fila), len(cobrados))\n            cobrados.setdefault(nome, pedido)\n        if r == "ok":\n            return 201\n        return None if r in ("perdida", "nao chegou") else r\n\n    for pedido in pedidos:\n        saida.append(cobrar(pedido, enviar, lambda s: esperas.append(int(s))))\n    return saida, len(cobrados), esperas\n',
    tests: [
      {
        name: "Deu certo de primeira: uma cobrança e nenhuma espera",
        expr: 'cena(["ok"])',
        expect: "([201], 1, [])",
        hint: "O resultado mostra as respostas, o número de cobranças e as esperas, nesta ordem.",
      },
      {
        name: "Cobrou e a resposta se perdeu: tenta de novo e a cliente paga uma vez",
        expr: 'cena(["perdida", "ok"])',
        expect: "([201], 1, [1])",
        hint: "Duas cobranças aqui querem dizer que a chave mudou de uma tentativa para a outra.",
      },
      {
        name: "Duas falhas passageiras: espera 1, depois 2, e consegue",
        expr: 'cena([503, "nao chegou", "ok"])',
        expect: "([201], 1, [1, 2])",
        hint: "`esperar` é chamada entre uma tentativa e a próxima, com o dobro da vez anterior.",
      },
      {
        name: "Cartão recusado com 422: devolve na hora, sem insistir",
        expr: 'cena([422, "ok"])',
        expect: "([422], 0, [])",
        hint: "Insistir aqui acabaria cobrando um pedido que já foi recusado.",
      },
      {
        name: "Erro 500 também é definitivo por esta regra",
        expr: 'cena([500, "ok"])',
        expect: "([500], 0, [])",
        hint: "Compare com a lista do enunciado, código por código, em vez de testar se é maior que 499.",
      },
      {
        name: "Fora do ar o tempo todo: 4 tentativas, 3 esperas, e devolve a última resposta",
        expr: "cena([503, 429, 502, 504, 503])",
        expect: "([504], 0, [1, 2, 4])",
        hint: "Depois da quarta tentativa não há próxima, então não há o que esperar.",
      },
      {
        name: "Silêncio nas quatro: devolve `None`",
        expr: 'cena(["perdida"] * 4)',
        expect: "([None], 1, [1, 2, 4])",
        hint: "Quem chamou precisa saber que o resultado é desconhecido.",
      },
      {
        name: "Dois pedidos diferentes são duas cobranças",
        expr: 'cena(["perdida", "ok", "ok"], (71, 72))',
        expect: "([201, 201], 2, [1])",
        hint: "A chave precisa ter algo do pedido. Se for fixa, o segundo cliente nunca é cobrado.",
      },
    ],
    hints: [
      "Comece pela chave. Ela é criada dentro do laço e leva o número da tentativa. O que acontece se subir uma linha e perder esse número?",
      "Escreva a condição de parada primeiro: a resposta chegou, e não está em `[429, 502, 503, 504]`. Nesse caso, `return status`.",
      "Depois da condição: `if tentativa < 3:` e dentro dele `esperar(2 ** tentativa)`. `2 ** tentativa` dá 1, 2 e 4.",
    ],
    explain:
      "Quando as quatro tentativas dão em silêncio, a resposta honesta é `não sei`, e a tela deve dizer que o pagamento está em verificação. Num sistema real, a chave é gravada junto com o pedido antes da primeira tentativa, para sobreviver a uma queda do seu programa. A espera ganha um pouco de acaso, para os clientes não voltarem todos no mesmo segundo, e respeita o `Retry-After` quando ele vem.",
  },
  recap: [
    "Uma requisição passa por nome, conexão, TLS, HTTP e aplicação. A primeira camada que falha é onde você investiga.",
    "Latência é tempo de viagem. Reaproveitar conexões economiza viagens.",
    "Certificado com problema se conserta no servidor. Desligar a conferência aceita qualquer um no meio.",
    "`GET`, `PUT` e `DELETE` podem ser repetidos. `POST` e `PATCH` não prometem isso.",
    "400 pede que o pedido mude, 429 pede que espere, 500 é problema de quem respondeu, e 502 e 504 falam da aplicação atrás do proxy.",
    "Todo cliente tem limite de conexão e de leitura. Tempo esgotado quer dizer `não sei`, e quem repete leva a mesma chave.",
  ],
};
