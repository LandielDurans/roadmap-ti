import type { Lesson } from "@/domain/lesson";

const LISTA = `const reservas = [{ id: 1, apto: "12", inicio: 8 }];
`;
const PERGUNTA = `
console.log(atender({ metodo: "GET", caminho: "/reservas" }));
`;

/** Faz o papel do disco: guarda, dá um número e, para um certo apartamento, falha. */
const DISCO = `const guardadas = [];
async function gravar(nova) {
  await null;
  if (nova.apto === "99") throw new Error("disco cheio em dados/lavanderia.db");
  const linha = { id: guardadas.length + 1, apto: nova.apto, inicio: nova.inicio };
  guardadas.push(linha);
  return linha;
}
const pedir = async (texto) => {
  try { return (await criarReserva(texto)) ?? { status: "a função não devolveu nada" }; }
  catch (erro) { return { status: "o servidor caiu: " + erro.message }; }
};`;

export const lesson: Lesson = {
  topicId: "fs-servidor-que-responde",
  opening:
    'Domingo, 7 da manhã. Um morador do 9 usa um celular antigo, a conexão corta no meio do envio, e o seu servidor recebe `{"apto":` e mais nada. Era meia frase, de uma pessoa só. A partir dali o prédio inteiro vê a página em branco, até alguém acordar e ligar o programa de novo. Por que o pedido torto de um derrubou o sistema de todos?',
  goal: "No fim você escreve o programa que recebe pedidos, confere, guarda, responde com um código que diz a verdade e continua de pé depois de um pedido quebrado.",
  chapters: [
    {
      id: "um-programa-que-fica-esperando",
      title: "Um programa que fica esperando",
      covers: [
        "fs-servidor-que-responde--criar-e-escutar",
        "fs-servidor-que-responde--metodo-e-endereco",
      ],
      blocks: [
        {
          k: "texto",
          text: "Os programas que você escreveu até agora rodam e terminam. Um servidor faz o contrário: abre uma porta, espera, e chama a sua função uma vez para cada pedido que chega. Vinte pedidos, vinte chamadas da mesma função.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "servidor.js, o começo",
          code: 'import http from "node:http";\n\nconst servidor = http.createServer((pedido, resposta) => {\n  const endereco = new URL(pedido.url, "http://localhost").pathname;\n  console.log(pedido.method, endereco);\n\n  if (endereco === "/saude") resposta.end("de pé");\n  else {\n    resposta.statusCode = 404;\n    resposta.end("não encontrado");\n  }\n});\n\nservidor.listen(3000, () => console.log("ouvindo na porta 3000"));',
          notes: [
            {
              from: 3,
              text: "`pedido` traz o que o outro lado mandou. `resposta` é onde você escreve o que ele vai receber.",
            },
            {
              from: 4,
              text: "`pedido.url` vem com a busca grudada, como `/saude?x=1`. Esta linha fica só com `/saude`.",
            },
            {
              from: 5,
              text: "`pedido.method` é a intenção: `GET` para ler, `POST` para criar. São o `get` e o `post` do seu formulário.",
            },
            { from: 9, text: "Sem esta linha, o código seria 200, que quer dizer deu certo." },
            { from: 14, text: "Começa a escutar. O programa não termina: `Ctrl+C` o encerra." },
          ],
        },
        {
          k: "terminal",
          title: "Em outro terminal, com o servidor ligado",
          lines: [
            { cmd: "curl http://localhost:3000/saude" },
            { out: "de pé" },
            { cmd: 'curl -i "http://localhost:3000/nada?x=1"' },
            { out: "HTTP/1.1 404 Not Found" },
            { out: "..." },
            { out: "" },
            { out: "não encontrado" },
          ],
        },
        {
          k: "texto",
          text: "`curl` é um programa que faz pedidos pelo terminal, e `-i` manda mostrar também o código da resposta. Ele é útil porque tira a tela da história: se o `curl` recebe certo e a página não, o defeito está na página. E `resposta.end` é obrigatório em todo caminho. Se algum `if` terminar sem ele, o outro lado fica esperando, sem erro nenhum.",
        },
        {
          k: "texto",
          text: "Quem chama a sua função é o Node, e não você. Por isso ela não aparece com parênteses em lugar nenhum: você a entrega ao `createServer` e ele a guarda para usar quando alguém bater na porta. O `console.log` da linha 5 é o começo do registro do servidor, aquele que você leu na primeira aula para descobrir onde um pedido parou. Deixe-o ali.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "decida-pelo-pedido",
            kind: "lacunas",
            lang: "js",
            level: "aquecimento",
            title: "Decida pelo pedido",
            prompt:
              "O mural do prédio responde a dois pedidos no mesmo endereço, `/avisos`: ler e criar. Qualquer outro endereço não existe. Complete.",
            template:
              'const servidor = http.createServer((pedido, resposta) => {\n  const endereco = new URL(pedido.{{1}}, "http://localhost").pathname;\n\n  if (endereco !== "/avisos") {\n    resposta.statusCode = {{2}};\n    resposta.end("não encontrado");\n  } else if (pedido.{{3}} === "{{4}}") {\n    resposta.end("aqui estão os avisos");\n  } else if (pedido.method === "POST") {\n    resposta.end("aviso criado");\n  }\n});\nservidor.{{5}}(3000);',
            blanks: [
              { accept: ["url"] },
              { accept: ["404"] },
              { accept: ["method"] },
              { accept: ["GET"] },
              { accept: ["listen"] },
            ],
            hints: [
              "O pedido tem duas informações que decidem o caminho: o alvo e a intenção.",
              "As intenções chegam em maiúsculas. A última lacuna é o verbo escutar, em inglês.",
            ],
            explain:
              "Falta um caminho neste código: quem mandar `PUT /avisos` não cai em nenhum dos três e fica esperando para sempre. Feche a corrente com um `else` que responda 405. O código 405 diz que o endereço existe e não aceita aquele método.",
          },
        },
      ],
    },
    {
      id: "o-corpo-em-pedacos",
      title: "O corpo chega aos pedaços",
      covers: [
        "fs-servidor-que-responde--corpo-em-pedacos",
        "fs-servidor-que-responde--json-de-ida-e-volta",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando a sua função é chamada, o método e o endereço já chegaram. O corpo, não: ele ainda está vindo pela rede, em pedaços. `for await` percorre pedaços à medida que chegam, e a volta seguinte só começa quando o próximo existe. No fim, junte.",
        },
        {
          k: "comparacao",
          left: {
            title: "Transformar cada pedaço em texto",
            verdict: "evite",
            code: {
              lang: "js",
              code: 'let texto = "";\nfor await (const p of pedido) {\n  texto = texto + p.toString();\n}\n// às vezes: "s\uFFFD\uFFFDbado"',
            },
            text: "O á ocupa dois bytes, as unidades em que o dado viaja. Se o corte cair no meio, nenhuma metade é uma letra.",
          },
          right: {
            title: "Juntar tudo e só então ler",
            verdict: "prefira",
            code: {
              lang: "js",
              code: 'const pedacos = [];\nfor await (const p of pedido) {\n  pedacos.push(p);\n}\nBuffer.concat(pedacos).toString();\n// sempre: "sábado"',
            },
            text: "`push` põe no fim da lista. `Buffer` é como o Node chama uma sequência de bytes.",
          },
        },
        {
          k: "texto",
          text: "Agora você tem um texto, e quer uma ficha. O combinado entre os dois lados se chama JSON: um jeito de escrever objetos e listas como texto, com os nomes dos campos entre aspas. `JSON.stringify` transforma em texto antes de enviar, e `JSON.parse` refaz a ficha na chegada. Avise o formato numa linha à parte, o cabeçalho `Content-Type: application/json; charset=utf-8`.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Uma função só para responder",
          code: 'function responder(resposta, status, corpo) {\n  resposta.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });\n  resposta.end(JSON.stringify(corpo));\n}',
          notes: [
            {
              from: 2,
              text: "O código e o cabeçalho vão antes. Depois que o corpo começa a sair, não dá para mudá-los.",
            },
            {
              from: 3,
              text: "Todo caminho do servidor termina aqui. Assim nenhum esquece o `end` nem o formato.",
            },
          ],
        },
        {
          k: "texto",
          text: "JSON se parece com o objeto do JavaScript e é mais rígido. Só aceita aspas duplas, não aceita vírgula sobrando no fim e não aceita comentário. Um texto como `{'apto': '12'}`, com aspas simples, é recusado inteiro. Por isso ninguém monta JSON à mão, juntando pedaços: quem escreve é o `JSON.stringify`, dos dois lados.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ida-e-volta",
            kind: "prever",
            lang: "js",
            level: "pratica",
            title: "Ida e volta",
            prompt:
              "Um objeto vira texto e volta. Outro texto chega de fora. Escreva as quatro linhas que aparecem.",
            code: 'const texto = JSON.stringify({ apto: "12", inicio: 8 });\nconsole.log(texto);\n\nconst volta = JSON.parse(texto);\nconsole.log(volta.inicio + 1);\n\nconst deFora = JSON.parse(\'{"apto":"31","inicio":"8"}\');\nconsole.log(deFora.inicio + 1);\nconsole.log(deFora.maquina);',
            accept: ['{"apto":"12","inicio":8}\n9\n81\nundefined'],
            hints: [
              "Em JSON os nomes dos campos ganham aspas, e não sobra espaço entre as partes.",
              "O 8 de fora está entre aspas. E ninguém mandou o campo `maquina`.",
            ],
            explain:
              "JSON guarda a diferença entre número e texto, e quem escreve do outro lado é quem escolhe. Ele também não reclama de campo que falta. Ler sem erro quer dizer apenas que o texto estava bem escrito, e não que o pedido fazia sentido.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-pedido-a-resposta",
            kind: "ordenar",
            code: true,
            level: "pratica",
            title: "Do pedido à resposta",
            prompt:
              "Estas são as linhas que atendem `POST /reservas`. Ponha na ordem em que precisam rodar.",
            items: [
              "const pedacos = [];",
              "for await (const pedaco of pedido) pedacos.push(pedaco);",
              "const texto = Buffer.concat(pedacos).toString();",
              "const corpo = JSON.parse(texto);",
              'if (typeof corpo.apto !== "string") return responder(resposta, 422, { erro: "falta o apto" });',
              "reservas.push(corpo);",
              "responder(resposta, 201, corpo);",
            ],
            hints: [
              "Cada linha usa um nome criado por uma anterior. Siga os nomes.",
              "Conferir vem antes de guardar, e dizer que criou vem depois.",
            ],
            explain:
              "Cada linha depende da anterior, e a ordem conta a história: receber, juntar, ler, conferir, guardar, responder. Quando você entender cada passo, pode trocar os três primeiros pelo atalho `json(pedido)`, que o Node traz em `node:stream/consumers`.",
          },
        },
      ],
    },
    {
      id: "o-numero-que-diz-a-verdade",
      title: "O número que diz a verdade",
      covers: ["fs-servidor-que-responde--codigo-que-diz-a-verdade"],
      blocks: [
        {
          k: "texto",
          text: "Toda resposta começa com um número de três dígitos. Quem recebe olha para ele antes de ler o resto: a página decide por ele se limpa o formulário ou se mostra um erro. O primeiro dígito já separa os casos. Com 2, deu certo. Com 4, o pedido tem um problema, e repetir igual não costuma resolver. Com 5, o problema é do servidor.",
        },
        {
          k: "texto",
          text: "O Node não adivinha. Se você não disser nada, ele manda 200, mesmo que o corpo seja um pedido de desculpas. Então a pessoa vê a tela de sucesso, desce com o cesto e encontra a máquina ocupada.",
        },
        {
          k: "texto",
          text: "Dois números costumam confundir. 400 é para o pedido que nem dá para ler, como um JSON cortado. 422 é para o que chegou inteiro, foi lido e não serve, como uma reserva sem apartamento. Quando você juntar as peças, no fim desta fase, aparece mais um, o 409: o pedido está perfeito, e o horário já tem dono.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-numero-responde",
            kind: "associar",
            level: "pratica",
            title: "Que número responde?",
            prompt: "Seis pedidos chegaram ao servidor. Ligue cada um ao código que diz a verdade.",
            pairs: [
              { left: "`GET /reservas`, e a lista foi enviada", right: "200" },
              { left: "`POST /reservas`, e a linha foi criada", right: "201" },
              { left: "`GET /resevas`, com erro de digitação", right: "404" },
              { left: "`PUT /reservas`, que ninguém programou", right: "405" },
              { left: "`POST /reservas` sem o apartamento", right: "422" },
              { left: "`POST /reservas` certo, e o disco encheu", right: "500" },
            ],
            hints: [
              "Separe primeiro: em quais deu certo, em quais o pedido está errado e em qual a culpa é da casa?",
              "404 é endereço que não existe. 405 é endereço que existe e não aceita aquele método.",
            ],
            explain:
              "Com 422, a tela pode dizer à pessoa o que corrigir. Com 500, pode pedir que tente mais tarde, porque o pedido estava bom. Se os dois chegassem como 200, a tela não teria como escolher. O corpo explica para gente, e o número explica para o programa.",
          },
        },
        {
          k: "texto",
          text: "Escreva o código que você espera antes de rodar. Se rodar primeiro, qualquer número parece razoável. Deixe o servidor ligado num terminal e rode `node pedir.js` em outro: são as mesmas provas da aula passada, agora com uma rede no meio.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "pedir.js: as provas do servidor",
          code: 'const pedidos = [\n  { nome: "criar", metodo: "POST", caminho: "/reservas", corpo: { apto: "12", inicio: 8 }, espero: 201 },\n  { nome: "sem apto", metodo: "POST", caminho: "/reservas", corpo: { inicio: 8 }, espero: 422 },\n  { nome: "endereço errado", metodo: "GET", caminho: "/resevas", espero: 404 },\n];\n\nfor (const p of pedidos) {\n  const resposta = await fetch("http://localhost:3000" + p.caminho, {\n    method: p.metodo,\n    body: JSON.stringify(p.corpo),\n  });\n  console.log(resposta.status === p.espero ? "passou" : "falhou", p.nome, resposta.status);\n}',
          notes: [
            {
              from: 8,
              to: 11,
              text: "`fetch` faz um pedido e devolve uma promessa da resposta. É o mesmo que a sua página vai usar.",
            },
            {
              from: 12,
              text: "A interrogação com dois pontos é um `if` que devolve um valor: se for igual, o primeiro; se não, o segundo.",
            },
          ],
        },
      ],
    },
    {
      id: "conferir-antes-de-guardar",
      title: "Conferir antes de guardar",
      covers: ["fs-servidor-que-responde--conferir-antes-de-gravar"],
      blocks: [
        {
          k: "texto",
          text: "O `required` da sua página não chega até aqui. O pedido pode vir de uma versão velha da tela, do `curl` ou de alguém curioso. O servidor é o último lugar em que ainda dá para dizer não, e ele confere tudo de novo, antes de guardar qualquer coisa.",
        },
        {
          k: "tabela",
          caption: "O que cada conferência responde quando a reserva é à meia-noite",
          head: ["Conferência", "`inicio` é 0", "`inicio` não veio"],
          rows: [
            ["`if (!corpo.inicio)`", "Recusa, e está errado", "Recusa"],
            ['`if (typeof corpo.inicio !== "number")`', "Aceita", "Recusa"],
          ],
        },
        {
          k: "texto",
          text: '`typeof` diz de que tipo é o valor, em texto: `"number"`, `"string"`, `"undefined"`. Na primeira linha da tabela, o ponto de exclamação nega, e o zero conta como falso para o JavaScript, junto com o texto vazio e o nada.',
        },
        {
          k: "texto",
          text: "Há mais uma armadilha. A palavra `null`, sozinha, é um JSON correto: ela passa pelo `JSON.parse` e vira nada. Ler `corpo.apto` de nada derruba a função. Com a interrogação, `corpo?.apto` devolve `undefined` em vez de cair, e a sua conferência faz o resto.",
        },
        {
          k: "texto",
          text: "Confira na ordem do mais geral para o mais fino: o endereço existe? o método é aceito? veio uma ficha? os campos têm o tipo certo? Cada resposta negativa termina a função ali mesmo, com `return`. Quando você chega à linha que guarda, não sobra dúvida para resolver. Para caber na tela, os exemplos daqui levam só apartamento e início. No seu servidor e no `pedir.js`, `maquina`, `dia` e `fim` passam pelas mesmas perguntas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "atenda-o-predio",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Atenda o prédio",
            prompt:
              'Aqui não há rede: o pedido chega pronto, como `{ metodo, caminho, corpo }`, e a sua função devolve `{ status, corpo }`. Em toda recusa, o `corpo` é `{ erro: "..." }`, com uma frase sua. Escreva `atender`:\n- caminho diferente de `/reservas`: 404;\n- `GET`: 200 e a lista;\n- `POST` com `apto` em texto não vazio e `inicio` em número: põe na lista `{ id, apto, inicio }`, com um `id` que ninguém tenha, e devolve 201 com essa reserva;\n- `POST` com dado que não serve, ou sem corpo: 422, e a lista não muda;\n- outro método: 405.',
            starter: `${LISTA}\nfunction atender(pedido) {\n  return { status: 200, corpo: reservas };\n}\n${PERGUNTA}`,
            solution: `${LISTA}\nfunction atender({ metodo, caminho, corpo }) {\n  if (caminho !== "/reservas") return { status: 404, corpo: { erro: "endereço não existe" } };\n  if (metodo === "GET") return { status: 200, corpo: reservas };\n  if (metodo !== "POST") return { status: 405, corpo: { erro: "método não aceito" } };\n\n  if (typeof corpo?.apto !== "string" || corpo.apto.trim() === "") {\n    return { status: 422, corpo: { erro: "falta o apartamento" } };\n  }\n  if (typeof corpo.inicio !== "number") {\n    return { status: 422, corpo: { erro: "o início precisa ser um número" } };\n  }\n\n  const nova = { id: reservas.length + 1, apto: corpo.apto, inicio: corpo.inicio };\n  reservas.push(nova);\n  return { status: 201, corpo: nova };\n}\n${PERGUNTA}`,
            tests: [
              {
                name: "GET devolve a lista com 200",
                expr: 'atender({ metodo: "GET", caminho: "/reservas" })',
                expect: '{"status":200,"corpo":[{"id":1,"apto":"12","inicio":8}]}',
              },
              {
                name: "POST certo devolve 201 e a reserva, com um número próprio",
                hint: "Devolva a reserva que você pôs na lista, já com o `id`.",
                expr: '[atender({ metodo: "POST", caminho: "/reservas", corpo: { apto: "31", inicio: 10 } })].map((r) => [r.status, r.corpo?.apto, r.corpo?.inicio, r.corpo?.id !== undefined && r.corpo?.id !== 1])[0]',
                expect: '[201,"31",10,true]',
              },
              {
                name: "depois dele, a reserva está na lista, e nenhum número se repete",
                hint: "`reservas.push(nova)` põe no fim da lista.",
                expr: '[atender({ metodo: "GET", caminho: "/reservas" }).corpo].map((l) => [l.some((r) => r.apto === "31" && r.inicio === 10), l.length > 1 && new Set(l.map((r) => r.id)).size === l.length])[0]',
                expect: "[true,true]",
              },
              {
                name: "meia-noite, o início 0, é aceita",
                hint: "Pergunte o tipo do valor. O zero conta como falso num `if`.",
                expr: 'atender({ metodo: "POST", caminho: "/reservas", corpo: { apto: "7", inicio: 0 } }).status',
                expect: "201",
              },
              {
                name: "sem corpo, corpo nulo, sem apto, apto em branco ou em número, início em texto: 422",
                hint: "`corpo?.apto` lê sem cair quando não há corpo.",
                expr: '[undefined, null, { inicio: 9 }, { apto: " ", inicio: 9 }, { apto: 9, inicio: 9 }, { apto: "9" }, { apto: "9", inicio: "9" }].map((corpo) => atender({ metodo: "POST", caminho: "/reservas", corpo }).status)',
                expect: "[422,422,422,422,422,422,422]",
              },
              {
                name: "o que veio a mais não entra, e quem pede não escolhe o `id`",
                hint: "Monte a ficha nova campo por campo. Com `...corpo`, vai junto tudo o que a pessoa escreveu.",
                expr: '[atender({ metodo: "POST", caminho: "/reservas", corpo: { id: 1, apto: "8", inicio: 9, dono: "eu" } }).corpo].map((c) => [c?.apto, c?.id !== 1, "dono" in (c ?? {})])[0]',
                expect: '["8",true,false]',
              },
              {
                name: "nenhum dos recusados entrou na lista",
                hint: "A conferência precisa vir antes do `push`.",
                expr: 'atender({ metodo: "GET", caminho: "/reservas" }).corpo.every((r) => typeof r.apto === "string" && r.apto.trim() !== "" && r.apto !== "9" && typeof r.inicio === "number")',
                expect: "true",
              },
              {
                name: "endereço errado é 404, método errado é 405",
                hint: "Confira o caminho primeiro. Num endereço que não existe, o método nem importa.",
                expr: '[atender({ metodo: "GET", caminho: "/nada" }).status, atender({ metodo: "POST", caminho: "/nada", corpo: { apto: "9", inicio: 9 } }).status, atender({ metodo: "PUT", caminho: "/reservas" }).status, atender({ metodo: "DELETE", caminho: "/reservas" }).status]',
                expect: "[404,404,405,405]",
              },
              {
                name: "toda recusa traz uma frase em `erro`",
                hint: 'O corpo da recusa é `{ erro: "..." }`.',
                expr: '[{ metodo: "GET", caminho: "/nada" }, { metodo: "PUT", caminho: "/reservas" }, { metodo: "POST", caminho: "/reservas", corpo: {} }].every((p) => typeof atender(p).corpo?.erro === "string" && atender(p).corpo.erro.trim() !== "")',
                expect: "true",
              },
            ],
            hints: [
              "Uma recusa por linha, na ordem: caminho, método, dado. O que sobrar está certo.",
              'Para o apartamento: `if (typeof corpo?.apto !== "string" || corpo.apto.trim() === "")`, e devolva 422.',
              "Depois das recusas: crie `nova`, com `id: reservas.length + 1`, faça `reservas.push(nova)` e devolva `{ status: 201, corpo: nova }`.",
            ],
            explain:
              "Essa função é o miolo de um servidor. No Node, o que falta em volta é juntar os pedaços, chamar `atender` e escrever a resposta. Como ela não conhece rede, você a prova sem abrir porta nenhuma. E repare que a nova reserva copia só `apto` e `inicio`: se o pedido trouxer campos a mais, eles não entram.",
          },
        },
      ],
    },
    {
      id: "a-lista-que-some",
      title: "A lista que some",
      covers: [
        "fs-servidor-que-responde--memoria-que-some",
        "fs-servidor-que-responde--mesmo-endereco",
      ],
      blocks: [
        {
          k: "texto",
          text: "A lista `reservas` é uma variável, e variável vive na memória do programa. Enquanto ele roda, tudo parece funcionar. Faltou luz, você salvou o arquivo com `node --watch` ligado, publicou uma versão nova: o programa recomeça do início, e a lista volta ao que está escrito no código.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-volta-depois",
            kind: "quiz",
            level: "aquecimento",
            title: "O que volta depois?",
            prompt:
              "No código está `const reservas = [];`. De manhã, Célia, Leo e Nair reservaram pela página. À tarde você corrigiu uma vírgula e reiniciou o servidor. O que `GET /reservas` devolve?",
            options: [
              {
                text: "Uma lista vazia, com o código 200.",
                correct: true,
                feedback:
                  "A linha `const reservas = []` rodou de novo. Para o servidor está tudo certo, e por isso ele nem avisa.",
              },
              {
                text: "As três reservas, porque os pedidos já tinham recebido 201.",
                correct: false,
                feedback:
                  "O 201 disse a verdade na hora: a linha existia. Ele não garante onde ela foi guardada.",
              },
              {
                text: "Um erro 500, porque a lista antiga não foi encontrada.",
                correct: false,
                feedback:
                  "O programa novo não sabe que houve uma lista antiga. Nada falta para ele.",
              },
              {
                text: "Só a reserva da Nair, que foi a última a entrar.",
                correct: false,
                feedback: "A memória não apaga por ordem. O programa terminou, e ela foi inteira.",
              },
            ],
            hints: [
              "Leia o arquivo de cima para baixo, como o Node faz ao ligar.",
              "O servidor sabe que algum dia houve reservas?",
            ],
            explain:
              "Perder os dados em silêncio é pior do que quebrar, porque ninguém procura um defeito que não apareceu. Para aprender o servidor, a memória basta, e no próximo tópico a lista vai para uma tabela em disco. A mesma ideia explica outra surpresa: dois programas iguais ligados ao mesmo tempo têm duas listas diferentes.",
          },
        },
        {
          k: "texto",
          text: "O mesmo servidor também entrega a página. Em `/`, leia `publico/index.html` com `readFile`, de `node:fs/promises`, e mande com `Content-Type: text/html; charset=utf-8`. Em `/reservas`, mande JSON. Com os dois no mesmo lugar, a página pede apenas `/reservas`, sem o nome do computador, e isso continua valendo quando o endereço mudar.",
        },
        {
          k: "texto",
          text: "Só não deixe o pedido escolher o arquivo. Nos caminhos, `..` quer dizer a pasta de cima. Quem pede `/../regra.js` quer sair de `publico` e ler o seu código, ou coisa pior. Escreva uma lista curta do que pode ser entregue, com o caminho de cada arquivo escrito por você.",
        },
        {
          k: "texto",
          text: "O cabeçalho aqui faz diferença visível. Se a página sair com o aviso de JSON, o navegador acredita no aviso e mostra o código dela, com as etiquetas à vista, em vez de montar a tela. Quando isso acontecer, o HTML está bom e o `Content-Type` está trocado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-porta-dos-fundos",
            kind: "achar-linha",
            lang: "js",
            level: "pratica",
            title: "A porta dos fundos",
            prompt:
              "Este servidor entrega a página, o estilo e uma foto da lavanderia. Uma das linhas deixa qualquer pessoa ler arquivos que não são para ela. Marque essa linha.",
            code: 'const servidor = http.createServer(async (pedido, resposta) => {\n  if (pedido.url === "/") {\n    resposta.end(await readFile("publico/index.html"));\n  } else if (pedido.url === "/estilo.css") {\n    resposta.end(await readFile("publico/estilo.css"));\n  } else if (pedido.url.endsWith(".jpg")) {\n    resposta.end(await readFile("publico/lavanderia.jpg"));\n  } else {\n    resposta.end(await readFile("publico" + pedido.url));\n  }\n});',
            lines: [9],
            hints: [
              "Em três das leituras, o caminho está inteiro entre aspas.",
              "Imagine que `pedido.url` seja `/../senhas.txt`. Em que linha isso vira caminho de arquivo?",
            ],
            explain:
              "Montar um caminho com texto de fora é dar a chave da pasta a quem pede. A linha 6 também olha o endereço, mas só para escolher um arquivo que você já tinha escrito. Há mais um problema na linha 9: se o arquivo não existir, `readFile` lança um erro que ninguém segura. O próximo capítulo trata disso.",
          },
        },
      ],
    },
    {
      id: "um-pedido-nao-derruba-o-predio",
      title: "Um pedido não derruba o prédio",
      covers: ["fs-servidor-que-responde--nao-cair"],
      blocks: [
        {
          k: "terminal",
          title: "No terminal do servidor, depois do pedido cortado do morador do 9, encurtado",
          lines: [
            { cmd: "node servidor.js" },
            { out: "SyntaxError: Unexpected end of JSON input" },
            { out: "    at JSON.parse (<anonymous>)" },
            { out: "    at lerCorpo (servidor.js:14:15)" },
            { out: "    at async Server.<anonymous> (servidor.js:24:19)" },
            { out: "" },
            { out: "Node.js v26.15.0" },
          ],
        },
        {
          k: "texto",
          text: "Depois disso, o terminal volta a esperar um comando: o programa terminou. `JSON.parse` não entendeu a meia frase e lançou um erro, que é uma interrupção: a função para ali, e a de quem a chamou também, até alguém segurar. Como ninguém segurou, o Node encerrou o processo, e com ele a porta de todo mundo.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Uma rede embaixo de cada pedido",
          code: 'async function tratar(pedido, resposta) {\n  // ler, conferir, guardar, responder\n}\n\nconst servidor = http.createServer(async (pedido, resposta) => {\n  try {\n    await tratar(pedido, resposta);\n  } catch (erro) {\n    console.error(pedido.method, pedido.url, erro);\n    responder(resposta, 500, { erro: "não foi possível atender agora" });\n  }\n});',
          notes: [
            {
              from: 6,
              to: 8,
              text: "Tente. Se algo lançar um erro lá dentro, pule para o `catch`, com o erro no nome `erro`.",
            },
            { from: 7, text: "Sem o `await`, o `try` termina antes do erro e não segura nada." },
            {
              from: 9,
              to: 10,
              text: "O detalhe fica no seu registro, para você achar a linha. Quem pediu recebe uma frase neutra, sem nome de arquivo nem de tabela.",
            },
          ],
        },
        {
          k: "texto",
          text: "Essa rede geral responde 500, que diz que a culpa é da casa. Para o JSON quebrado isso seria mentira. Ponha um `try` menor só em volta do `JSON.parse` e responda 400. Existem programas que religam o servidor sozinhos depois de uma queda, e são úteis, mas não substituem isto: quem estava no meio de um envio perde o pedido, e o que só estava na memória some.",
        },
        {
          k: "texto",
          text: "Um limite completa o conjunto: some o tamanho dos pedaços enquanto chegam e pare com 413 quando passar do combinado. Sem ele, um envio gigante enche a memória.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Contar enquanto chega",
          code: "let tamanho = 0;\nfor await (const pedaco of pedido) {\n  tamanho = tamanho + pedaco.length;\n  if (tamanho > 100_000) return responder(resposta, 413, { erro: 'grande demais' });\n  pedacos.push(pedaco);\n}",
          notes: [
            {
              from: 4,
              text: "100 mil bytes sobram para uma reserva. O traço baixo só ajuda a ler o número. Conferir depois do laço seria tarde: a memória já teria enchido.",
            },
          ],
        },
        {
          k: "texto",
          text: "O desafio junta as defesas numa função. Ela recebe o corpo já em texto, porque a parte dos pedaços você já ordenou, e usa um `gravar` que, como todo disco, às vezes falha.",
        },
      ],
    },
  ],
  challenge: {
    id: "o-servidor-que-nao-cai",
    kind: "codigo",
    runtime: "js",
    level: "desafio",
    title: "O servidor que não cai",
    prompt:
      'Escreva `criarReserva(texto)`, assíncrona, que recebe o corpo do pedido e devolve `{ status, corpo }`. Em toda recusa, o corpo é `{ erro: "..." }`. Pela ordem:\n- texto com mais de 1000 letras: 413;\n- texto que não é um JSON inteiro: 400;\n- o que veio não é uma ficha com `apto` em texto não vazio e `inicio` em hora inteira de 0 a 23: 422;\n- tudo certo: chame `await gravar({ apto, inicio })`, que devolve a reserva com `id`, e responda 201 com ela;\n- `gravar` lançou um erro: 500, com uma frase que não repita o detalhe do erro.\n\n`gravar` já existe e não aparece aqui. Para o apartamento 99 ela sempre falha, para você poder testar. Nenhum pedido recusado pode ser gravado.',
    setup: DISCO,
    starter:
      'async function criarReserva(texto) {\n  const corpo = JSON.parse(texto);\n  const nova = await gravar({ apto: corpo.apto, inicio: corpo.inicio });\n  return { status: 201, corpo: nova };\n}\n\nconsole.log(await criarReserva(\'{"apto":"12","inicio":8}\'));\n',
    solution:
      'const recusa = (status, erro) => ({ status, corpo: { erro } });\n\nasync function criarReserva(texto) {\n  if (texto.length > 1000) return recusa(413, "o pedido é grande demais");\n\n  let corpo;\n  try {\n    corpo = JSON.parse(texto);\n  } catch {\n    return recusa(400, "não deu para ler o pedido");\n  }\n\n  const apto = corpo?.apto;\n  const inicio = corpo?.inicio;\n  if (typeof apto !== "string" || apto.trim() === "") return recusa(422, "falta o apartamento");\n  if (!Number.isInteger(inicio) || inicio < 0 || inicio > 23) {\n    return recusa(422, "o início precisa ser uma hora de 0 a 23");\n  }\n\n  try {\n    const nova = await gravar({ apto, inicio });\n    return { status: 201, corpo: nova };\n  } catch (erro) {\n    console.error("gravar falhou:", erro.message);\n    return recusa(500, "não foi possível gravar agora");\n  }\n}\n\nconsole.log(await criarReserva(\'{"apto":"12","inicio":8}\'));\n',
    tests: [
      {
        name: "pedido certo: 201 e a reserva que `gravar` devolveu",
        hint: "Devolva o que `gravar` entregou, que já traz o `id`.",
        expr: 'await pedir(\'{"apto":"31","inicio":10}\').then((r) => [r.status, r.corpo?.apto, r.corpo?.inicio, typeof r.corpo?.id])',
        expect: '[201,"31",10,"number"]',
      },
      {
        name: "o pedido cortado no meio responde 400",
        hint: "Ponha um `try` em volta só do `JSON.parse`.",
        expr: '[await pedir(\'{"apto":\'), await pedir(""), await pedir("oi")].map((r) => r.status)',
        expect: "[400,400,400]",
      },
      {
        name: "`null`, número, lista e ficha vazia são JSON, e não são reserva: 422",
        hint: "`corpo?.apto` lê sem cair quando `corpo` é nada.",
        expr: '[await pedir("null"), await pedir("8"), await pedir("[]"), await pedir("{}")].map((r) => r.status)',
        expect: "[422,422,422,422]",
      },
      {
        name: "apartamento em branco ou em número: 422",
        expr: '[await pedir(\'{"apto":"","inicio":9}\'), await pedir(\'{"apto":"  ","inicio":9}\'), await pedir(\'{"apto":12,"inicio":9}\')].map((r) => r.status)',
        expect: "[422,422,422]",
      },
      {
        name: "início em texto, com fração, negativo, acima de 23 ou ausente: 422",
        hint: "`Number.isInteger` recusa o texto e a fração. Os limites são outra pergunta: às 24 o dia já acabou.",
        expr: '[await pedir(\'{"apto":"9","inicio":"9"}\'), await pedir(\'{"apto":"9","inicio":8.5}\'), await pedir(\'{"apto":"9","inicio":-1}\'), await pedir(\'{"apto":"9","inicio":24}\'), await pedir(\'{"apto":"9","inicio":25}\'), await pedir(\'{"apto":"9"}\')].map((r) => r.status)',
        expect: "[422,422,422,422,422,422]",
      },
      {
        name: "meia-noite, o início 0, é aceita",
        hint: "Zero conta como falso num `if`. Pergunte se é inteiro.",
        expr: '(await pedir(\'{"apto":"7","inicio":0}\')).status',
        expect: "201",
      },
      {
        name: "a última hora do dia, 23, é aceita",
        hint: "O 23 ainda vale. Compare com `> 23`, e não com `>= 23`.",
        expr: '(await pedir(\'{"apto":"7","inicio":23}\')).status',
        expect: "201",
      },
      {
        name: "mais de 1000 letras responde 413, mesmo que seja um JSON certo, e 1000 exatas passam",
        hint: "`texto.length` diz o tamanho. Pergunte antes de ler.",
        expr: '[await pedir(JSON.stringify({ apto: "12", inicio: 9, obs: "a".repeat(1000) })), await pedir(\'{"apto":"12","inicio":9}\'.padEnd(1000))].map((r) => r.status)',
        expect: "[413,201]",
      },
      {
        name: "nenhum recusado foi gravado",
        hint: "Todas as conferências vêm antes do `gravar`.",
        expr: 'guardadas.every((r) => typeof r.apto === "string" && r.apto.trim() !== "" && r.apto !== "9" && Number.isInteger(r.inicio))',
        expect: "true",
      },
      {
        name: "o disco falhou: 500, com uma frase que não conta o segredo da casa",
        hint: "Um `try` em volta do `await gravar(...)`. O `erro.message` vai para o `console.error`, e não para a resposta.",
        expr: 'await pedir(\'{"apto":"99","inicio":9}\').then((r) => [r.status, typeof r.corpo?.erro, /disco cheio|dados\\/|\\.db/i.test(JSON.stringify(r.corpo ?? ""))])',
        expect: '[500,"string",false]',
      },
      {
        name: "e o próximo pedido bom continua funcionando",
        expr: '(await pedir(\'{"apto":"40","inicio":11}\')).status',
        expect: "201",
      },
      {
        name: "toda recusa traz uma frase em `erro`",
        expr: '[await pedir("oi"), await pedir("null"), await pedir("a".repeat(1001))].every((r) => typeof r.corpo?.erro === "string" && r.corpo.erro.trim() !== "")',
        expect: "true",
      },
    ],
    hints: [
      "São duas redes separadas: uma em volta do `JSON.parse`, outra em volta do `gravar`. Uma só não sabe dizer de quem foi a culpa.",
      "Declare `let corpo;` antes do primeiro `try`, para poder usar o nome depois dele.",
      "Dentro do segundo: `const nova = await gravar({ apto, inicio }); return { status: 201, corpo: nova };`. No `catch`, devolva 500 com uma frase sua.",
    ],
    explain:
      "O último pedido bom é a prova que importa: depois de meia frase, de um nada e de um disco cheio, a Nair do 40 consegue reservar. Um servidor não precisa acertar sempre, mas precisa errar com um número certo, um de cada vez. Falta só que a lista sobreviva à queda de luz.",
  },
  recap: [
    "Um servidor escuta uma porta e chama a sua função uma vez por pedido.",
    "O corpo chega em pedaços: guarde, junte com `Buffer.concat` e só então leia com `JSON.parse`.",
    "200 leu, 201 criou, 404 não existe, 405 não aceita o método, 422 o dado não serve, 500 a culpa é da casa.",
    "Confira o tipo antes de guardar: zero é um valor bom, e `null` é um JSON válido.",
    "Lista em variável some ao reiniciar, e ninguém avisa.",
    "Erro sem `catch` numa função `async` encerra o programa para todos.",
  ],
};
