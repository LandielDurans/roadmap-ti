import type { Lesson } from "@/domain/lesson";

const EXEMPLOS = `const CONTRATO = {
  paths: {
    "/reservas": {
      get: {
        operationId: "listarReservas",
        responses: {
          200: { description: "As do dia", content: { "application/json": { example: [{ id: "7", apto: "31" }] } } },
        },
      },
      post: {
        operationId: "criarReserva",
        responses: {
          201: { description: "Criada", content: { "application/json": { example: { id: "8", apto: "40" } } } },
          409: { description: "Ocupado", content: { "application/json": { example: { codigo: "horario-ocupado" } } } },
        },
      },
    },
    "/reservas/{id}": {
      delete: {
        operationId: "cancelarReserva",
        responses: { 204: { description: "Cancelada" }, 404: { description: "Não existe" } },
      },
    },
  },
};
`;

const MONTAR = `function montarUrl(caminho, parametros, valores) {
  let url = caminho;
  const busca = new URLSearchParams();
  for (const p of parametros) {
    const valor = valores[p.name];
    if (p.in === "path") {
      if (valor === undefined) throw new Error("faltou " + p.name);
      url = url.replace("{" + p.name + "}", encodeURIComponent(valor));
    } else if (valor !== undefined) {
      busca.set(p.name, valor);
    }
  }
  const resto = busca.toString();
  return resto === "" ? url : url + "?" + resto;
}
`;

const OPERACOES = `const CONTRATO = {
  paths: {
    "/reservas": {
      get: { operationId: "listarReservas", parameters: [{ name: "dia", in: "query" }] },
      post: { operationId: "criarReserva" },
    },
    "/reservas/{id}": {
      delete: { operationId: "cancelarReserva", parameters: [{ name: "id", in: "path" }] },
    },
  },
};
`;

export const lesson: Lesson = {
  topicId: "fs-contrato-escrito",
  opening:
    "A empresa que cuida do painel do elevador quer mostrar as próximas reservas da lavanderia. Eles programam em outra linguagem e não têm acesso ao seu repositório. Pedem uma coisa só: o que eu chamo, o que eu mando e o que volta? A sua resposta honesta seria abrir o código e ler em voz alta. O que você poderia mandar no lugar?",
  goal: "No fim você lê e escreve um contrato em OpenAPI, tira dele os tipos da sua tela e um servidor de mentira, e constrói a função que transforma um contrato qualquer num cliente pronto.",
  chapters: [
    {
      id: "um-contrato-que-qualquer-um-le",
      title: "Um contrato que qualquer um lê",
      covers: ["fs-contrato-escrito--o-que-tem-dentro"],
      blocks: [
        {
          k: "texto",
          text: "O tipo dividido resolveu enquanto as duas pontas eram suas. Quem está fora precisa do mesmo combinado num formato que qualquer programa leia. Um formato aberto para isso é o OpenAPI: um arquivo, em JSON ou em YAML, que descreve cada endereço, o que entra e o que sai. YAML é outro jeito de escrever os mesmos dados, com recuo no lugar das chaves.",
        },
        {
          k: "codigo",
          lang: "json",
          title: "openapi.json, só com a rota de reservar",
          code: '{\n  "openapi": "3.1.1",\n  "info": { "title": "Lavanderia", "version": "1.0.0" },\n  "paths": {\n    "/reservas": {\n      "post": {\n        "operationId": "criarReserva",\n        "requestBody": {\n          "content": { "application/json": {\n            "schema": { "$ref": "#/components/schemas/NovaReserva" }\n          } }\n        },\n        "responses": {\n          "201": { "description": "Reserva criada" },\n          "409": { "description": "Horário ocupado" },\n          "422": { "description": "Dado inválido" }\n        }\n      }\n    }\n  },\n  "components": { "schemas": { "NovaReserva": { "type": "object" } } }\n}',
          notes: [
            { from: 2, text: "A versão do formato, e não a do seu sistema. A sua fica em `info`." },
            {
              from: 5,
              to: 6,
              text: "Dentro de `paths`, o endereço. Dentro dele, o verbo, em minúsculas.",
            },
            { from: 8, text: "`requestBody` é o que a tela manda." },
            {
              from: 10,
              text: "`$ref` aponta para outro lugar do mesmo arquivo. A ficha é descrita uma vez, lá embaixo, e usada em várias rotas.",
            },
            { from: 13, text: "`responses` tem uma entrada para cada código que pode voltar." },
          ],
        },
        {
          k: "texto",
          text: "Cada parte responde a uma pergunta de quem está fora: o que chamo, o que mando, o que volta. Repare que as recusas estão lá. Um contrato que só traz o 200 promete que nada dá errado, e quem o lê vai descobrir o 409 num sábado, com o painel mostrando uma tela branca. Escreva cada recusa que a rota pode dar, com o formato único da aula passada.",
        },
        {
          k: "texto",
          text: "O que não cabe em tipo se escreve em palavras. Cada rota, resposta e campo aceita um `description`, e é ali que ficam as respostas às perguntas que a empresa do painel vai fazer de qualquer jeito.",
        },
        {
          k: "lista",
          items: [
            "Em que ordem vem a lista: pelo horário de começo ou pela ordem em que foram feitas?",
            "Quando não há reserva, volta uma lista vazia ou um 404?",
            "Há um teto de itens por resposta?",
            "Os horários estão no fuso do prédio ou em UTC?",
            "Quem pode chamar, e quantas vezes por minuto?",
          ],
        },
        {
          k: "texto",
          text: "Um bom teste é entregar o arquivo a alguém que nunca viu o sistema e contar quantas perguntas voltam. Cada pergunta é uma linha que faltou.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O contrato vai para fora",
          text: "Ele será lido por gente que não trabalha com você. Nada de senha, de endereço interno ou de nome de morador nos exemplos. E deixe fora as rotas que só o síndico usa, se o painel não precisa delas: descrever uma porta é o primeiro passo para alguém experimentar a maçaneta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-rota-de-cancelar",
            kind: "lacunas",
            lang: "json",
            level: "aquecimento",
            title: "A rota de cancelar",
            prompt:
              "Descreva `DELETE /reservas/{id}`. O `id` vai no caminho e é obrigatório. Se der certo, a resposta não tem corpo. Se a reserva não existir, há um código próprio para isso.",
            template:
              '{\n  "/reservas/{id}": {\n    "{{1}}": {\n      "operationId": "cancelarReserva",\n      "{{2}}": [\n        { "name": "id", "in": "{{3}}", "required": true }\n      ],\n      "{{4}}": {\n        "{{5}}": { "description": "Cancelada" },\n        "{{6}}": { "description": "Esta reserva não existe" }\n      }\n    }\n  }\n}',
            blanks: [
              { accept: ["delete"] },
              { accept: ["parameters"] },
              { accept: ["path"] },
              { accept: ["responses"] },
              { accept: ["204"] },
              { accept: ["404"] },
            ],
            hints: [
              "As partes de cada operação têm nome em inglês, no plural: os parâmetros e as respostas.",
              "`in` diz em que parte do pedido o valor viaja. Caminho, em inglês, é a palavra que falta.",
              "Os dois códigos estão na sua tabela da primeira aula desta fase.",
            ],
            explain:
              "Quem só tem este arquivo já consegue escrever o cancelamento, em qualquer linguagem, e sabe que o 404 não é defeito. Faltou dizer que `id` é um texto, com `schema`. Sem isso, o outro lado chuta que é número, e um dia ele deixa de ser.",
          },
        },
      ],
    },
    {
      id: "cada-valor-no-seu-lugar",
      title: "Cada valor no seu lugar",
      covers: ["fs-contrato-escrito--operation-id"],
      blocks: [
        {
          k: "texto",
          text: "`operationId` é o nome da ação, e os programas que leem o contrato fazem dele um nome de função. Escolha como escolheria o de uma função sua: `cancelarReserva`. Ele não se repete no arquivo inteiro e, depois de publicado, não muda, porque já é nome de função no programa dos outros. E cada item de `parameters` diz onde o valor viaja. Com `in: path`, entra no caminho. Com `in: query`, vai depois do `?`.",
        },
        {
          k: "texto",
          text: "No caminho mora uma armadilha. A barra separa pedaços do endereço. Se o identificador for `Bloco B/2` e você colar o texto, o servidor lê três pedaços e não acha a rota. `encodeURIComponent` troca os sinais que têm papel no endereço por códigos que não têm.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "O mesmo valor, colado e protegido",
          code: 'const lugar = "Bloco B/2";\nconsole.log("/salas/" + lugar);\nconsole.log("/salas/" + encodeURIComponent(lugar));\n\nconst busca = new URLSearchParams();\nbusca.set("dia", "2027-03-20");\nbusca.set("nome", "Nair & Rui");\nconsole.log(busca.toString());',
          output: "/salas/Bloco B/2\n/salas/Bloco%20B%2F2\ndia=2027-03-20&nome=Nair+%26+Rui",
          notes: [
            { from: 3, text: "O espaço virou `%20`, e a barra, `%2F`. O servidor desfaz a troca." },
            {
              from: 5,
              text: "`URLSearchParams` monta a parte depois do `?`. Ela junta com `&` e protege cada valor. Aqui o espaço vira `+`.",
            },
          ],
        },
        {
          k: "pense",
          question:
            "A tela cola o identificador no endereço sem proteger, e alguém manda `x/../9`. Que reserva o `DELETE` cancela?",
          answer:
            "A de número 9. No endereço, dois pontos seguidos querem dizer volte um pedaço, então `/reservas/x/../9` vira `/reservas/9` antes de sair do navegador. Protegido, o valor chega inteiro ao servidor, que procura uma reserva com esse nome esquisito e responde 404.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "monte-o-endereco",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Monte o endereço",
            prompt:
              'Escreva `montarUrl(caminho, parametros, valores)`. `parametros` é a lista do contrato, com `name` e `in`. `valores` é um objeto com o que a pessoa escolheu.\n- valor de `in: "path"` troca o trecho `{nome}` do caminho, protegido;\n- se faltar um valor do caminho, lance um erro cuja mensagem traga o nome dele;\n- valor de `in: "query"` vai depois do `?`, protegido, e some quando não foi dado;\n- sem nenhum filtro, não sobra `?` no fim.\n\n`texto.replace("{id}", novo)` troca um trecho por outro.',
            starter: `function montarUrl(caminho, parametros, valores) {
  return caminho.replace("{id}", valores.id);
}

const id = { name: "id", in: "path" };
const dia = { name: "dia", in: "query" };

console.log(montarUrl("/reservas/{id}", [id], { id: "7" }));
console.log(montarUrl("/reservas", [dia], { dia: "2027-03-20" }));
`,
            solution: `${MONTAR}
const id = { name: "id", in: "path" };
const dia = { name: "dia", in: "query" };

console.log(montarUrl("/reservas/{id}", [id], { id: "7" }));
console.log(montarUrl("/reservas", [dia], { dia: "2027-03-20" }));
`,
            tests: [
              {
                name: "o valor entra no caminho",
                expr: 'montarUrl("/reservas/{id}", [{ name: "id", in: "path" }], { id: "7" })',
                expect: '"/reservas/7"',
              },
              {
                name: "uma barra no valor não muda o endereço",
                hint: "Passe o valor por `encodeURIComponent` antes de trocar.",
                expr: 'montarUrl("/salas/{nome}/avisos", [{ name: "nome", in: "path" }], { nome: "Bloco B/2" })',
                expect: '"/salas/Bloco%20B%2F2/avisos"',
              },
              {
                name: "dois valores no mesmo caminho",
                hint: "O nome do trecho vem de `p.name`, e não é sempre `id`.",
                expr: 'montarUrl("/maquinas/{maquina}/dias/{dia}", [{ name: "dia", in: "path" }, { name: "maquina", in: "path" }], { maquina: 2, dia: "2027-03-20" })',
                expect: '"/maquinas/2/dias/2027-03-20"',
              },
              {
                name: "o filtro vai depois do `?`",
                expr: 'montarUrl("/reservas", [{ name: "dia", in: "query" }], { dia: "2027-03-20" })',
                expect: '"/reservas?dia=2027-03-20"',
              },
              {
                name: "um `&` dentro do filtro continua sendo parte do valor",
                hint: "`URLSearchParams` protege cada valor. Colar com `+` não protege.",
                expr: '(() => { const u = String(montarUrl("/reservas", [{ name: "nome", in: "query" }, { name: "dia", in: "query" }], { nome: "Nair & Rui", dia: "2027-03-20" })); const b = new URLSearchParams(u.split("?")[1]); return [u.split("?")[0], b.get("nome"), b.get("dia")]; })()',
                expect: '["/reservas","Nair & Rui","2027-03-20"]',
              },
              {
                name: "filtro que não foi dado some, e não sobra o `?`",
                expr: '[montarUrl("/reservas", [{ name: "dia", in: "query" }], {}), montarUrl("/reservas", [], {})]',
                expect: '["/reservas","/reservas"]',
              },
              {
                name: "zero é um valor, no filtro e no caminho",
                hint: "Pergunte se o valor é `undefined`. Num `if`, o zero conta como falso.",
                expr: '[montarUrl("/reservas", [{ name: "inicio", in: "query" }], { inicio: 0 }), montarUrl("/andares/{andar}", [{ name: "andar", in: "path" }], { andar: 0 })]',
                expect: '["/reservas?inicio=0","/andares/0"]',
              },
              {
                name: "sem o valor do caminho, avisa qual falta em vez de montar",
                hint: '`throw new Error("faltou " + p.name)`, antes da troca.',
                expr: '(() => { try { return montarUrl("/reservas/{chave}", [{ name: "chave", in: "path" }], {}); } catch (e) { return e.message.includes("chave"); } })()',
                expect: "true",
              },
            ],
            hints: [
              "Guarde o endereço numa variável com `let` e percorra `parametros`, trocando um por vez.",
              'O trecho a trocar é `"{" + p.name + "}"`.',
              "Junte os filtros num `URLSearchParams`. No fim, só ponha o `?` se `busca.toString()` não for vazio.",
            ],
            explain:
              "Lançar antes de enviar poupa um pedido para `/reservas/undefined`, que o servidor responderia com 404. A pessoa leria que a reserva não existe, e você procuraria no banco um defeito que está na tela.",
          },
        },
      ],
    },
    {
      id: "o-contrato-sai-do-esquema",
      title: "O contrato sai do esquema",
      covers: ["fs-contrato-escrito--nascer-dos-esquemas"],
      blocks: [
        {
          k: "texto",
          text: "Escrever tudo isso à mão seria a quarta cópia da mesma regra. Você já tem o esquema que confere na porta. O Zod o traduz para JSON Schema, o formato que o OpenAPI usa em `components.schemas`.",
        },
        {
          k: "diagrama",
          caption:
            "Uma fonte, e o resto é gerado. Se o começo muda, o editor acusa na outra ponta.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "esquema", label: "Esquema", hint: "escrito por você", accent: true },
              { id: "contrato", label: "openapi.json", hint: "gerado" },
              { id: "tipos", label: "contrato.d.ts", hint: "gerado" },
              { id: "tela", label: "Tela", hint: "usa os tipos" },
            ],
            edges: [
              { from: "esquema", to: "contrato", label: "Zod" },
              { from: "contrato", to: "tipos", label: "openapi-typescript" },
              { from: "tipos", to: "tela", label: "tsc" },
            ],
          },
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Do esquema para o contrato",
          code: 'const NovaReserva = z.object({\n  apto: z.string().min(1),\n  maquina: z.number().int().min(1).max(3),\n  minutos: z.number().int().min(30).default(60),\n});\n\nconst entrada = z.toJSONSchema(NovaReserva, { io: "input" });\nconst saida = z.toJSONSchema(NovaReserva);\n\nconsole.log(entrada.required); // [ "apto", "maquina" ]\nconsole.log(saida.required); // [ "apto", "maquina", "minutos" ]',
          notes: [
            { from: 4, text: "Quem não disser quanto tempo ganha uma hora." },
            {
              from: 7,
              text: '`io: "input"` descreve o que entra na porta. `required` lista os campos obrigatórios.',
            },
            {
              from: 8,
              text: "Sem o `io`, descreve o que sai dela, já com o valor padrão preenchido.",
            },
          ],
        },
        {
          k: "texto",
          text: "O que o Zod gera são as fichas. Os endereços, os verbos e as recusas você monta num programa pequeno, `gerar-contrato.ts`: um objeto com `paths` e `components`, em que cada ficha entra pela função acima. No fim, ele escreve tudo em `openapi.json`. Esse arquivo vai para o Git, e assim a mudança no contrato aparece na revisão, linha por linha, para quem vai aprovar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "obrigatorio-para-quem",
            kind: "quiz",
            level: "pratica",
            title: "Obrigatório para quem?",
            prompt:
              "O contrato da rota de criar foi gerado sem o `io`. A empresa do painel lê que `minutos` é obrigatório. O seu servidor aceita o pedido sem ele. Qual é o conserto?",
            options: [
              {
                text: 'Gerar o corpo do pedido com `io: "input"` e deixar as respostas como estão.',
                correct: true,
                feedback:
                  "Quem envia pode omitir. Quem recebe a reserva pronta sempre encontra o valor. São duas faces, e o contrato descreve cada uma no seu lugar.",
              },
              {
                text: "Tirar o valor padrão do esquema, para que os dois lados fiquem iguais.",
                correct: false,
                feedback:
                  "Aí todo mundo passa a ser obrigado a mandar. O contrato mudou para esconder o engano.",
              },
              {
                text: "Apagar `minutos` da lista `required` no arquivo gerado.",
                correct: false,
                feedback: "Dura até a próxima geração, que escreve tudo de novo.",
              },
              {
                text: "Nada: mandar um campo a mais não faz mal a ninguém.",
                correct: false,
                feedback:
                  "Eles vão inventar um valor, porque o contrato exige um. Daqui a um mês todas as reservas do painel terão 30 minutos.",
              },
            ],
            hints: [
              "O defeito está na descrição ou no comportamento do servidor?",
              "Se o arquivo é gerado, onde se conserta para o conserto durar?",
            ],
            explain:
              "Regra de bolso: corpo de pedido, entrada; corpo de resposta, saída. E há esquemas sem tradução. `z.date()` faz o Zod lançar um erro, porque JSON não tem data, e o resultado de um `.transform()` também. Nesses casos, descreva o texto que viaja, como na aula do dado.",
          },
        },
      ],
    },
    {
      id: "tipos-que-saem-do-arquivo",
      title: "Tipos que saem do arquivo",
      covers: [
        "fs-contrato-escrito--gerar-tipos",
        "fs-contrato-escrito--cliente-gerado",
        "fs-contrato-escrito--em-dia",
      ],
      blocks: [
        {
          k: "texto",
          text: "Agora o caminho de volta. Um gerador lê o contrato e escreve os tipos. Com eles, um `fetch` tipado sabe que endereços existem. Escrever `/reserva` no lugar de `/reservas` deixa de ser um 404 no navegador e vira uma linha vermelha no editor.",
        },
        {
          k: "terminal",
          lines: [
            {
              cmd: "npx -p typescript@5 -p openapi-typescript@7 openapi-typescript openapi.json -o contrato.d.ts",
            },
            { out: "openapi-typescript 7.13.0\nopenapi.json → contrato.d.ts [97.8ms]" },
          ],
        },
        {
          k: "texto",
          text: "O comando é comprido por um motivo. A versão 7 do gerador espera o TypeScript 5, e quebrou no nosso teste num projeto com o 7. O `-p` empresta a versão antiga só para esta execução, e o seu projeto continua como estava. A saída vem com uns desenhos na frente, que tiramos daqui.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "contrato.d.ts, um pedaço encurtado do que saiu",
          code: '/**\n * This file was auto-generated by openapi-typescript.\n * Do not make direct changes to the file.\n */\n\nexport interface paths {\n    "/reservas": {\n        get: operations["listarReservas"];\n        put?: never;\n        post: operations["criarReserva"];\n    };\n}',
          notes: [
            { from: 2, to: 3, text: "O recado do topo é sério: não mexa aqui." },
            {
              from: 6,
              text: "`interface` é outro jeito de dar nome ao formato de um objeto. Para ler, trate como um `type`.",
            },
            {
              from: 9,
              text: "`never` é o tipo que não aceita valor nenhum: esta rota não tem `PUT`, e tentar usá-lo é erro.",
            },
          ],
        },
        {
          k: "texto",
          text: "O arquivo só tem tipos, que somem na execução. Quem faz o pedido é um pacote pequeno, o `openapi-fetch`. Por enquanto, use-o em programas que rodam no Node: para a página, ele espera a mesma ferramenta da fase 3 que o `zod`. Ele devolve um objeto com `data`, se deu certo, ou `error`, se foi recusado, e o editor sabe o formato de cada um: em `error.codigo` ele completa sozinho.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Uma reserva, com o cliente tipado",
          code: 'const { data, error } = await api.POST("/reservas", {\n  body: { apto: "31", maquina: 2 },\n});\n\nif (error) mostrarRecusa(error.codigo);\nelse mostrarReserva(data.id);',
          notes: [
            {
              from: 1,
              text: "O endereço parece texto comum, e o `tsc` o compara com os do contrato, letra por letra.",
            },
            {
              from: 5,
              to: 6,
              text: "Só um dos dois vem preenchido. Se você ler `data.id` sem olhar o `error` antes, o editor reclama que `data` pode não existir.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-editor-recusa-tres",
            kind: "achar-linha",
            lang: "ts",
            level: "pratica",
            title: "O editor recusa três",
            prompt:
              "`api` é o cliente do pacote `openapi-fetch`, com os tipos do contrato: `GET` e `POST` em `/reservas`, `DELETE` em `/reservas/{id}`, `apto` em texto e `maquina` em número. Marque as três linhas que o `tsc` recusa.",
            code: 'import createClient from "openapi-fetch";\nimport type { paths } from "./contrato.d.ts";\n\nconst api = createClient<paths>({ baseUrl: "http://localhost:3000" });\n\nawait api.GET("/reservas", { params: { query: { dia: "2027-03-20" } } });\nawait api.GET("/reserva", {});\nawait api.DELETE("/reservas/{id}", { params: { path: { id: "7" } } });\nawait api.DELETE("/reservas/{id}", {});\n\nawait api.POST("/reservas", { body: { apto: "31", maquina: "2" } });\nawait api.POST("/reservas", { body: { apto: "31", maquina: 2 } });',
            lines: [7, 9, 11],
            hints: [
              "Uma linha erra o endereço, outra esquece algo, outra troca o tipo.",
              "Compare as linhas duas a duas: 6 com 7, 8 com 9, 11 com 12.",
            ],
            explain:
              "Os três erros existiriam de qualquer jeito. A diferença é onde aparecem: aqui, antes de salvar, ou no celular da Célia. Um aviso: o cliente acredita no contrato e não confere a resposta quando ela chega. Se o servidor é de outra empresa, o esquema na porta continua valendo.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O valor padrão, outra vez",
          text: "Por conta própria, o gerador trata como sempre presente todo campo que tem valor padrão, mesmo que o contrato não o exija. Se o editor cobrar `minutos` no `POST`, acrescente `--default-non-nullable=false` ao comando.",
        },
        {
          k: "texto",
          text: "Arquivo gerado envelhece no minuto em que alguém muda o esquema e esquece de rodar o comando. Por isso ele vem com uma conferência: com `--check`, o gerador não escreve nada, só compara. Se estiver velho, sai com um código de erro, e a esteira que confere cada commit para ali.",
        },
        {
          k: "terminal",
          lines: [
            {
              cmd: "npx -p typescript@5 -p openapi-typescript@7 openapi-typescript openapi.json -o contrato.d.ts --check",
            },
            {
              out: "openapi-typescript 7.13.0\nGenerated types are not up-to-date!",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-esquema-a-tela-em-ordem",
            kind: "ordenar",
            level: "pratica",
            title: "Do esquema à tela, em ordem",
            prompt:
              "O campo `apto` vai passar a se chamar `unidade`. Ponha em ordem os passos no seu projeto, até ter certeza de que nenhuma tela ficou para trás.",
            items: [
              "Trocar o nome no esquema, que é a fonte de tudo",
              "Gerar o `openapi.json` a partir do esquema",
              "Gerar o `contrato.d.ts` a partir do `openapi.json`",
              "Rodar o `tsc`, que aponta cada tela com o nome antigo",
              "Arrumar as telas apontadas",
              "Rodar o `tsc` de novo, agora sem erro, e fazer o commit",
            ],
            hints: [
              "Cada arquivo gerado depende do anterior.",
              "O `tsc` só enxerga a mudança depois que os tipos foram gerados.",
            ],
            explain:
              "Se você começasse pelas telas, não teria nada que dissesse quais são. E ninguém edita o arquivo do meio à mão, porque a próxima geração apaga. Atenção: isso arruma as telas do seu repositório. A do elevador e as abas abertas são assunto da próxima aula.",
          },
        },
      ],
    },
    {
      id: "um-servidor-de-mentira",
      title: "Um servidor de mentira",
      covers: ["fs-contrato-escrito--servidor-simulado"],
      blocks: [
        {
          k: "texto",
          text: "O contrato aceita um `example` em cada resposta. Parece enfeite para quem lê, e serve para mais: um programa pequeno abre o contrato e devolve os exemplos. A empresa do painel começa hoje, antes de o seu servidor ficar pronto. E você vê a tela do 409 sem precisar reservar duas vezes o mesmo horário.",
        },
        {
          k: "texto",
          text: "Ele também serve para ver o que é difícil de provocar. Como fica a tela com a lista vazia? Com um 500? Com um nome de quarenta letras? No servidor de verdade você teria de quebrar algo para descobrir. No de mentira, basta escolher a resposta. A tela aponta para um ou para outro mudando só o começo do endereço, que é uma configuração.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "responda-com-o-exemplo",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Responda com o exemplo",
            prompt:
              "Escreva `simular(contrato, metodo, caminho, status)`. `metodo` chega em maiúsculas, `caminho` como está no contrato, e `status` é um número que pode faltar. Ela devolve `{ status, corpo }`, com `status` em número:\n- com `status`, usa aquela resposta; sem ele, usa a que tiver código de sucesso, o que começa com 2;\n- `corpo` é o `example` do conteúdo `application/json`, ou `null` se a resposta não tem um;\n- se o caminho, o método ou o status não estão no contrato, devolve `null`.",
            starter: `${EXEMPLOS}
function simular(contrato, metodo, caminho, status) {
  const resposta = contrato.paths[caminho][metodo.toLowerCase()].responses[status];
  return { status, corpo: resposta.content["application/json"].example };
}

console.log(simular(CONTRATO, "POST", "/reservas", 409));
console.log(simular(CONTRATO, "GET", "/reservas"));
`,
            solution: `${EXEMPLOS}
function simular(contrato, metodo, caminho, status) {
  const respostas = contrato.paths[caminho]?.[metodo.toLowerCase()]?.responses ?? {};
  const codigo = status ?? Object.keys(respostas).find((c) => c.startsWith("2"));
  const resposta = respostas[codigo];
  if (!resposta) return null;
  return {
    status: Number(codigo),
    corpo: resposta.content?.["application/json"]?.example ?? null,
  };
}

console.log(simular(CONTRATO, "POST", "/reservas", 409));
console.log(simular(CONTRATO, "GET", "/reservas"));
`,
            tests: [
              {
                name: "o status pedido, com o exemplo dele",
                expr: 'simular(CONTRATO, "POST", "/reservas", 409)',
                expect: '{"status":409,"corpo":{"codigo":"horario-ocupado"}}',
              },
              {
                name: "sem status, a resposta de sucesso, com o código em número",
                hint: "`Object.keys(respostas)` traz os códigos em texto. Ache o que começa com `2` e converta no fim.",
                expr: '[simular(CONTRATO, "POST", "/reservas"), simular(CONTRATO, "GET", "/reservas")].map((r) => [r?.status, r?.corpo])',
                expect: '[[201,{"id":"8","apto":"40"}],[200,[{"id":"7","apto":"31"}]]]',
              },
              {
                name: "resposta sem exemplo tem corpo nulo",
                hint: 'Nem toda resposta tem `content`. `resposta.content?.["application/json"]` não cai.',
                expr: '[simular(CONTRATO, "DELETE", "/reservas/{id}"), simular(CONTRATO, "DELETE", "/reservas/{id}", 404)]',
                expect: '[{"status":204,"corpo":null},{"status":404,"corpo":null}]',
              },
              {
                name: "o que o contrato não promete devolve nulo",
                hint: "`?.` para a leitura no primeiro pedaço que não existe.",
                expr: '[simular(CONTRATO, "GET", "/avisos"), simular(CONTRATO, "PATCH", "/reservas"), simular(CONTRATO, "GET", "/reservas", 500)]',
                expect: "[null,null,null]",
              },
              {
                name: "serve para outro contrato",
                expr: 'simular({ paths: { "/avisos": { get: { responses: { 103: { description: "x" }, 206: { description: "y", content: { "application/json": { example: 0 } } } } } } } }, "GET", "/avisos")',
                expect: '{"status":206,"corpo":0}',
              },
            ],
            hints: [
              "Vá por partes: caminho, método, respostas. Em cada passo, o próximo pode não existir.",
              '`Object.keys(respostas).find((c) => c.startsWith("2"))` acha o código de sucesso.',
              "Use `??` para o corpo, e não `||`, porque um exemplo pode ser zero ou texto vazio.",
            ],
            explain:
              "Ponha isso atrás de um `http.createServer` e a tela nem percebe a troca. Só lembre que exemplo também é promessa: se o seu diz `maquina` em texto e o esquema pede número, quem copiar vai errar com a sua ajuda. Passe cada exemplo pelo esquema, num teste.",
          },
        },
      ],
    },
    {
      id: "ler-o-dos-outros",
      title: "Ler o dos outros, ou não escrever o seu",
      covers: ["fs-contrato-escrito--ler-ou-dispensar"],
      blocks: [
        {
          k: "texto",
          text: "Um dia o contrato alheio será o seu problema, com duzentas rotas. Não comece pelos campos. Comece pelo que decide se dá para usar: onde fica, como entra, como diz não. Os nomes das partes são sempre os mesmos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-esta-escrito",
            kind: "associar",
            level: "pratica",
            title: "Onde está escrito?",
            prompt:
              "Você recebeu o contrato da assistência técnica das máquinas. Ligue cada pergunta à parte do arquivo que a responde.",
            pairs: [
              { left: "Existe um endereço só para testes?", right: "`servers`" },
              { left: "Preciso de uma chave para chamar?", right: "`security`" },
              {
                left: "O que volta quando o chamado não existe?",
                right: "`responses`, na entrada 404",
              },
              { left: "Que campos eu mando para abrir um chamado?", right: "`requestBody`" },
              { left: "Dá para filtrar por data?", right: "`parameters`, com `in: query`" },
              { left: "Como é a ficha de um técnico?", right: "`components.schemas`" },
            ],
            hints: [
              "Três das respostas ficam dentro de cada operação, e três valem para o arquivo inteiro.",
              "Filtro vai depois do `?`. Corpo é o que se manda junto.",
            ],
            explain:
              "Se `security` e as recusas não estiverem lá, pergunte antes de programar. O que o contrato calou você vai descobrir de um jeito ou de outro, e por escrito sai mais barato.",
          },
        },
        {
          k: "comparacao",
          left: {
            title: "Só o tipo dividido",
            verdict: "neutro",
            text: "Um time, um repositório, as duas pontas em TypeScript. O editor já avisa quando um campo muda, sem gerador, sem arquivo a mais e sem conferência no commit.",
          },
          right: {
            title: "O contrato escrito",
            verdict: "neutro",
            text: "Alguém do outro lado não pode importar o seu arquivo: usa outra linguagem, é de outro time ou de outra empresa. Aí ele poupa reunião e adivinhação.",
          },
        },
        {
          k: "texto",
          text: "Saiba dispensar, então. Se hoje só a sua página usa o servidor, o tipo dividido da segunda aula basta. O contrato nasce dos esquemas, que você já tem, e pode esperar pelo dia em que o elevador telefonar.",
        },
        {
          k: "texto",
          text: "No desafio você escreve o miolo de um gerador. Ele recebe um contrato que nunca viu e devolve um objeto com uma função para cada operação. O seu `montarUrl` já vem pronto.",
        },
      ],
    },
  ],
  challenge: {
    id: "um-cliente-para-qualquer-contrato",
    kind: "codigo",
    runtime: "js",
    level: "desafio",
    title: "Um cliente para qualquer contrato",
    prompt:
      "Escreva `criarCliente(contrato, enviar)`. Ela devolve um objeto com uma função para cada operação do contrato, e o nome da função é o `operationId`.\n- cada função recebe `(valores, corpo)`, e os dois podem faltar;\n- ela chama `enviar({ metodo, url, corpo })`, com o método em maiúsculas e o endereço feito por `montarUrl`;\n- ela devolve o que `enviar` devolver;\n- operação sem `parameters` também funciona;\n- nada pode depender dos nomes da lavanderia: um contrato novo dá um cliente novo.",
    starter: `${MONTAR}
${OPERACOES}
function criarCliente(contrato, enviar) {
  return {
    listarReservas: () => enviar({ metodo: "GET", url: "/reservas" }),
  };
}

const cliente = criarCliente(CONTRATO, (pedido) => pedido);
console.log(Object.keys(cliente));
console.log(cliente.listarReservas({ dia: "2027-03-20" }));
`,
    solution: `${MONTAR}
${OPERACOES}
function criarCliente(contrato, enviar) {
  const cliente = {};
  for (const [caminho, verbos] of Object.entries(contrato.paths)) {
    for (const [verbo, operacao] of Object.entries(verbos)) {
      cliente[operacao.operationId] = (valores = {}, corpo) =>
        enviar({
          metodo: verbo.toUpperCase(),
          url: montarUrl(caminho, operacao.parameters ?? [], valores),
          corpo,
        });
    }
  }
  return cliente;
}

const cliente = criarCliente(CONTRATO, (pedido) => pedido);
console.log(Object.keys(cliente));
console.log(cliente.listarReservas({ dia: "2027-03-20" }));
`,
    tests: [
      {
        name: "uma função para cada operação",
        hint: "São dois laços: um nos caminhos, outro nos verbos de cada caminho.",
        expr: "Object.keys(criarCliente(CONTRATO, (p) => p)).sort()",
        expect: '["cancelarReserva","criarReserva","listarReservas"]',
      },
      {
        name: "o filtro vai no endereço, e some quando não é usado",
        hint: "Os valores podem faltar: `(valores = {}, corpo) => ...`.",
        expr: '[criarCliente(CONTRATO, (p) => p)].map((c) => [c.listarReservas({ dia: "2027-03-20" }), c.listarReservas()].map((p) => [p?.metodo, p?.url]))[0]',
        expect: '[["GET","/reservas?dia=2027-03-20"],["GET","/reservas"]]',
      },
      {
        name: "o identificador vai no caminho, protegido",
        expr: '[criarCliente(CONTRATO, (p) => p).cancelarReserva({ id: "Bloco B/2" })].map((p) => [p?.metodo, p?.url])[0]',
        expect: '["DELETE","/reservas/Bloco%20B%2F2"]',
      },
      {
        name: "o corpo segue junto, sem mudar",
        hint: "`criarReserva` não tem `parameters`. Use `operacao.parameters ?? []`.",
        expr: '[criarCliente(CONTRATO, (p) => p).criarReserva({}, { apto: "12", maquina: 2 })].map((p) => [p?.metodo, p?.url, p?.corpo])[0]',
        expect: '["POST","/reservas",{"apto":"12","maquina":2}]',
      },
      {
        name: "devolve o que `enviar` devolveu",
        expr: 'await criarCliente(CONTRATO, async () => ({ status: 201 })).criarReserva({}, { apto: "1" })',
        expect: '{"status":201}',
      },
      {
        name: "criar o cliente não envia nada",
        hint: "Guarde a função no objeto. Quem a chama é a tela.",
        expr: "(() => { let n = 0; const c = criarCliente(CONTRATO, () => { n = n + 1; }); const antes = n; c.listarReservas(); return [antes, n]; })()",
        expect: "[0,1]",
      },
      {
        name: "contrato que você nunca viu",
        hint: "Se aparece `reservas` dentro da sua função, ela só serve para a lavanderia.",
        expr: '[criarCliente({ paths: { "/avisos/{n}": { get: { operationId: "verAviso", parameters: [{ name: "n", in: "path" }] }, put: { operationId: "trocarAviso", parameters: [{ name: "n", in: "path" }] } } } }, (p) => p)].map((c) => [Object.keys(c).sort(), c.verAviso({ n: 7 })?.url, c.trocarAviso({ n: 8 }, "oi")?.metodo])[0]',
        expect: '[["trocarAviso","verAviso"],"/avisos/7","PUT"]',
      },
      {
        name: "sem o identificador, avisa antes de enviar",
        expr: '(() => { let enviou = false; try { criarCliente(CONTRATO, () => { enviou = true; }).cancelarReserva(); return "montou"; } catch { return enviou; } })()',
        expect: "false",
      },
    ],
    hints: [
      "Comece com `const cliente = {};` e termine com `return cliente;`. No meio, dois `for` com `Object.entries`.",
      "`cliente[operacao.operationId] = (valores = {}, corpo) => { ... };` cria a função e lhe dá o nome.",
      "Dentro da função: `return enviar({ metodo: verbo.toUpperCase(), url: montarUrl(...), corpo });`.",
    ],
    explain:
      "Este é o truque inteiro de um gerador de cliente: o endereço deixa de estar no seu código e passa a estar no contrato. O que os pacotes prontos acrescentam são os tipos, que você viu recusar três linhas. A partir daqui, quando uma rota mudar, a pergunta deixa de ser onde procurar e passa a ser quem ainda usa a antiga. É por ela que começa a próxima aula.",
  },
  recap: [
    "OpenAPI descreve endereços, entradas, saídas e recusas num arquivo que qualquer linguagem lê.",
    "`operationId` vira nome de função; `in` diz se o valor vai no caminho ou depois do `?`.",
    "Gere o contrato do esquema: entrada para o pedido, saída para a resposta.",
    "Gere os tipos do contrato e confira a cada commit se estão em dia. Ninguém edita o gerado.",
    "Os exemplos do contrato bastam para um servidor de mentira.",
    "Com um time e uma linguagem só, o tipo dividido basta.",
  ],
};
