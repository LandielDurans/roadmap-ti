import type { Lesson } from "@/domain/lesson";

const MAQUINA = `const PODE = ["nome", "centavos", "observacao", "dias"];

const secadora = {
  id: 2,
  nome: "Secadora",
  centavos: 450,
  observacao: "porta emperra",
  dias: ["sab", "dom"],
};
`;

export const lesson: Lesson = {
  topicId: "fs-dado-que-viaja",
  opening:
    "Nair reserva para sábado, 20 de março, às 14h. Na tela do Rui, que está viajando em Lisboa, a reserva aparece às 17h. No cartaz que o síndico imprimiu, ela está no dia 19. A linha na tabela é uma só, e a rede entregou cada letra intacta. Então o que se perdeu no caminho?",
  goal: "No fim você aplica uma alteração parcial sem confundir apagar com não mexer, monta na tela só o que mudou, e acha numa resposta o instante, o dinheiro, o número e o campo que não deveriam viajar daquele jeito.",
  chapters: [
    {
      id: "a-mala-de-seis-bolsos",
      title: "A mala de seis bolsos",
      covers: ["fs-dado-que-viaja--o-que-json-tem"],
      blocks: [
        {
          k: "texto",
          text: "Tudo o que vai de uma ponta a outra vira JSON, e JSON só conhece seis coisas: texto, número, `true` ou `false`, `null`, lista e objeto. Data não está na lista. Dinheiro também não, nem um jeito de dizer que a pessoa não respondeu. O que não tem bolso próprio é enfiado em outro, sem aviso.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-chega-do-outro-lado",
            kind: "prever",
            lang: "js",
            level: "aquecimento",
            title: "O que chega do outro lado?",
            prompt:
              "Uma ficha vira texto e volta, como numa viagem pela rede. `NaN` é o resultado de uma conta impossível. Escreva as cinco linhas que aparecem.",
            code: 'const saiu = {\n  apto: "31",\n  observacao: undefined,\n  minutos: NaN,\n  criada: new Date("2027-03-20T17:00:00Z"),\n};\nconst chegou = JSON.parse(JSON.stringify(saiu));\n\nconsole.log(chegou.apto);\nconsole.log("observacao" in chegou);\nconsole.log(chegou.minutos);\nconsole.log(typeof chegou.criada);\nconsole.log(JSON.stringify([1, undefined, 3]));',
            accept: ["31\nfalse\nnull\nstring\n[1,null,3]"],
            hints: [
              "Um campo com `undefined` não é escrito no texto. O nome dele nem viaja.",
              "Numa lista não dá para pular uma posição, porque as seguintes mudariam de lugar.",
            ],
            explain:
              "Três perdas, nenhuma mensagem. A observação sumiu, a conta quebrada virou um nada com cara de proposital, e a data virou texto. `JSON.parse` não a transforma de volta: `chegou.criada.getHours()` derruba a tela. Quem recebe precisa saber, pelo contrato, que aquele texto é um instante.",
          },
        },
        {
          k: "texto",
          text: "Dá vontade de escrever um conversor que procure textos com cara de data e troque todos. Não faça: um dia alguém batiza a máquina de `2027-01-01`, e o nome dela vira meia-noite. Converta pelo nome do campo, na chegada, só os que o contrato chama de instante.",
        },
        {
          k: "texto",
          text: "A lição vale para tudo o que vem a seguir. Se o JSON não sabe dizer uma coisa, as duas pontas combinam como escrevê-la com o que ele tem. O combinado não aparece no dado. Aparece no contrato, e quem o ignora lê a coisa errada sem perceber.",
        },
      ],
    },
    {
      id: "nao-mexi-apague-deixe-vazio",
      title: "Não mexi, apague, deixe vazio",
      covers: ["fs-dado-que-viaja--ausente-nulo-vazio", "fs-dado-que-viaja--aplicar-mudanca"],
      blocks: [
        {
          k: "texto",
          text: "O síndico abre a ficha da secadora, que diz porta emperra. O conserto foi feito, ele limpa o campo e salva. O que a tela deve mandar num `PATCH`? Existem três respostas, e cada uma quer dizer outra coisa.",
        },
        {
          k: "tabela",
          caption: "Três jeitos de não dizer nada",
          head: ["No corpo do pedido", "Quer dizer", "A ficha fica"],
          rows: [
            ['`{ "centavos": 500 }`', "Na observação eu não mexi", "Com a observação antiga"],
            ['`{ "observacao": null }`', "Apague a observação", "Sem observação"],
            ['`{ "observacao": "" }`', "Guarde um texto vazio", 'Com `""`'],
          ],
        },
        {
          k: "texto",
          text: "Esse combinado já existe por escrito, na RFC 7396: campo que não veio fica como está, campo com `null` sai da ficha, o resto substitui. RFC é o nome dos documentos em que as regras da internet são publicadas. Há um detalhe sobre listas: elas não se misturam. Se a secadora funciona sábado e domingo, e você quer acrescentar sexta, a lista vai inteira, com os três dias.",
        },
        {
          k: "texto",
          text: 'No servidor, a pergunta certa é se o campo veio. `Object.hasOwn(mudanca, "observacao")` responde isso, seja qual for o valor. Os atalhos conhecidos respondem outra coisa. `a ?? b` fica com `b` quando `a` é nulo ou não existe, e o pedido de apagar se perde. `a || b` fica com `b` também quando `a` é zero ou texto vazio.',
        },
        {
          k: "codigo",
          lang: "js",
          title: "O mesmo pedido, três leituras",
          code: 'const atual = { centavos: 450, observacao: "porta emperra" };\nconst mudanca = { centavos: 0, observacao: null };\n\nconsole.log(mudanca.observacao ?? atual.observacao);\nconsole.log(mudanca.centavos || atual.centavos);\nconsole.log(Object.hasOwn(mudanca, "observacao"), Object.hasOwn(mudanca, "nome"));',
          output: "porta emperra\n450\ntrue false",
          notes: [
            { from: 4, text: "O síndico mandou apagar, e o texto antigo voltou." },
            { from: 5, text: "Ele deixou a hora de graça no feriado, e o preço continuou." },
            { from: 6, text: "A observação veio. O nome, não. É só isso que você precisa saber." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "aplique-a-mudanca",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Aplique a mudança",
            prompt:
              'Escreva `aplicar(atual, mudanca)`, que devolve uma ficha nova:\n- só os campos da lista `PODE` mudam; qualquer outro que venha em `mudanca`, como `id`, é ignorado;\n- campo que não veio fica como estava;\n- campo que veio com `null` sai da ficha: o nome dele deixa de existir;\n- qualquer outro valor substitui, inclusive `0`, `""` e uma lista, que entra inteira;\n- campo de `PODE` que a ficha ainda não tinha passa a existir;\n- `atual` não muda.\n\n`delete ficha[campo]` tira um campo de um objeto.',
            starter: `${MAQUINA}
function aplicar(atual, mudanca) {
  return { ...atual, ...mudanca };
}

console.log(aplicar(secadora, { observacao: null }));
`,
            solution: `${MAQUINA}
function aplicar(atual, mudanca) {
  const nova = { ...atual };
  for (const campo of PODE) {
    if (!Object.hasOwn(mudanca, campo)) continue;
    if (mudanca[campo] === null) delete nova[campo];
    else nova[campo] = mudanca[campo];
  }
  return nova;
}

console.log(aplicar(secadora, { observacao: null }));
`,
            tests: [
              {
                name: "campo que veio muda, campo que não veio fica",
                expr: "[aplicar(secadora, { centavos: 500 })].map((f) => [f?.id, f?.nome, f?.centavos, f?.observacao])[0]",
                expect: '[2,"Secadora",500,"porta emperra"]',
              },
              {
                name: "nulo tira o campo da ficha",
                hint: "Não basta guardar `null`: o nome do campo sai. Use `delete` na ficha nova.",
                expr: '[aplicar(secadora, { observacao: null })].map((f) => [Object.hasOwn(f, "observacao"), f.nome])[0]',
                expect: '[false,"Secadora"]',
              },
              {
                name: "zero e texto vazio são valores",
                hint: "Pergunte se o campo veio, com `Object.hasOwn`, e não se ele vale algo.",
                expr: '[aplicar(secadora, { centavos: 0, observacao: "" })].map((f) => [f?.centavos, f?.observacao])[0]',
                expect: '[0,""]',
              },
              {
                name: "a lista nova substitui a antiga inteira",
                expr: 'aplicar(secadora, { dias: ["sex"] })?.dias',
                expect: '["sex"]',
              },
              {
                name: "`id` e campo desconhecido não passam",
                hint: "Percorra `PODE`, e não os campos que chegaram.",
                expr: '[aplicar(secadora, { id: 99, dono: "eu", nome: "Nova" })].map((f) => [f?.id, "dono" in f, f?.nome])[0]',
                expect: '[2,false,"Nova"]',
              },
              {
                name: "nem com nulo o `id` sai",
                expr: "aplicar(secadora, { id: null })?.id",
                expect: "2",
              },
              {
                name: "campo que faltava passa a existir, e nulo no que não existe não faz nada",
                expr: '[aplicar({ id: 3, nome: "Lavadora" }, { observacao: "nova" })?.observacao, Object.keys(aplicar({ id: 3, nome: "Lavadora" }, { observacao: null }) ?? {}).sort()]',
                expect: '["nova",["id","nome"]]',
              },
              {
                name: "mudança vazia devolve a ficha igual, e a original continua inteira",
                hint: "Copie com `{ ...atual }` antes de mexer.",
                expr: '(() => { const a = { id: 2, nome: "S", centavos: 450, observacao: "x" }; const igual = aplicar(a, {}); aplicar(a, { nome: "T", observacao: null }); return [Object.keys(igual ?? {}).length, igual?.nome, a.nome, a.observacao]; })()',
                expect: '[4,"S","S","x"]',
              },
            ],
            hints: [
              "Comece copiando: `const nova = { ...atual };`. Os três pontos espalham os campos de um objeto dentro de outro.",
              "Percorra `PODE` com um `for`. Para cada campo há três casos: não veio, veio nulo, veio outro valor.",
              "`if (!Object.hasOwn(mudanca, campo)) continue;` resolve o primeiro caso.",
            ],
            explain:
              "A versão curta, `{ ...atual, ...mudanca }`, acerta o caso comum e deixa qualquer pessoa trocar o `id` ou inventar um campo. A lista `PODE` é uma decisão sua sobre o que esta porta aceita. Quando os dados forem para a tabela, a saída do campo vira um `NULL` na coluna.",
          },
        },
        {
          k: "texto",
          text: "Repare no que a função não decide. Se chegar `nome: null`, ela apaga o nome, e uma máquina sem nome não faz sentido. Dizer quais campos podem ser apagados é outra pergunta, que se responde antes, na conferência: a observação aceita `null`, o nome não, e o pedido volta com 422. A próxima aula dá um lugar para essa regra morar.",
        },
        {
          k: "texto",
          text: "A outra metade mora na tela. O formulário sempre tem todos os campos, inclusive os que ninguém tocou. Se a tela mandar tudo, uma aba aberta desde manhã desfaz o que outra pessoa mudou à tarde. Se mandar `undefined` para o campo limpo, ele some no `JSON.stringify` e o servidor entende que ninguém mexeu. É ela que precisa comparar o que recebeu com o que está escrito agora.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-mudou-na-tela",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "O que mudou na tela?",
            prompt:
              'Escreva `oQueMudou(antes, agora)`, que monta o corpo do `PATCH`. `antes` é a ficha que veio do servidor, em que um campo pode faltar ou vir `null`. `agora` é o que está no formulário, com todos os campos dele.\n- campo com o mesmo valor não entra no resultado;\n- campo que tinha valor e agora está em branco, `""`, entra como `null`;\n- campo que faltava ou era `null` em `antes`, e continua em branco, não entra;\n- nos outros casos, entra o valor de `agora`.',
            starter: `function oQueMudou(antes, agora) {
  return agora;
}

const antes = { id: 2, nome: "Secadora", centavos: 450, observacao: "porta emperra" };
console.log(oQueMudou(antes, { nome: "Secadora", centavos: 450, observacao: "" }));
`,
            solution: `function oQueMudou(antes, agora) {
  const mudanca = {};
  for (const campo of Object.keys(agora)) {
    const havia = antes[campo] ?? "";
    if (agora[campo] === havia) continue;
    mudanca[campo] = agora[campo] === "" ? null : agora[campo];
  }
  return mudanca;
}

const antes = { id: 2, nome: "Secadora", centavos: 450, observacao: "porta emperra" };
console.log(oQueMudou(antes, { nome: "Secadora", centavos: 450, observacao: "" }));
`,
            tests: [
              {
                name: "ninguém mexeu: vai um objeto vazio",
                expr: 'JSON.stringify(oQueMudou({ id: 2, nome: "S", observacao: "x" }, { nome: "S", observacao: "x" }))',
                expect: '"{}"',
              },
              {
                name: "só o campo que mudou",
                hint: "Compare o mesmo campo nos dois objetos.",
                expr: 'JSON.stringify(oQueMudou({ id: 2, nome: "S", centavos: 450, observacao: "x" }, { nome: "S", centavos: 500, observacao: "x" }))',
                expect: '"{\\"centavos\\":500}"',
              },
              {
                name: "campo limpo vai como nulo, e chega ao outro lado",
                hint: "`undefined` some no JSON. O nulo viaja.",
                expr: 'JSON.stringify(oQueMudou({ id: 2, nome: "S", observacao: "x" }, { nome: "S", observacao: "" }))',
                expect: '"{\\"observacao\\":null}"',
              },
              {
                name: "campo que nunca existiu e continua em branco não vai",
                hint: 'Antes de comparar, trate a falta como texto vazio: `antes[campo] ?? ""`.',
                expr: '[{ id: 2, nome: "S" }, { id: 2, nome: "S", observacao: null }].map((antes) => Object.keys(oQueMudou(antes, { nome: "S", observacao: "" })).length)',
                expect: "[0,0]",
              },
              {
                name: "campo que nunca existiu e foi preenchido vai",
                expr: 'JSON.stringify(oQueMudou({ id: 2, nome: "S" }, { nome: "S", observacao: "nova" }))',
                expect: '"{\\"observacao\\":\\"nova\\"}"',
              },
              {
                name: "zero é um preço, e não um campo limpo",
                hint: 'Em branco é `=== ""`. O zero também conta como falso num `if`.',
                expr: "JSON.stringify(oQueMudou({ id: 2, centavos: 450 }, { centavos: 0 }))",
                expect: '"{\\"centavos\\":0}"',
              },
              {
                name: "o preço que já era zero: igual não vai, e limpo vai como nulo",
                hint: "Zero e texto vazio se confundem com `==` e com `||`. Use `===` e `??`.",
                expr: 'JSON.stringify([oQueMudou({ id: 2, centavos: 0 }, { centavos: 0 }), oQueMudou({ id: 2, centavos: 0 }, { centavos: "" })])',
                expect: '"[{},{\\"centavos\\":null}]"',
              },
              {
                name: "as duas fichas recebidas continuam iguais",
                expr: '(() => { const a = { id: 2, nome: "S", observacao: "x" }; const b = { nome: "T", observacao: "" }; oQueMudou(a, b); return JSON.stringify([a, b]); })()',
                expect:
                  '"[{\\"id\\":2,\\"nome\\":\\"S\\",\\"observacao\\":\\"x\\"},{\\"nome\\":\\"T\\",\\"observacao\\":\\"\\"}]"',
              },
            ],
            hints: [
              "`Object.keys(agora)` devolve a lista com os nomes dos campos do formulário. Percorra essa lista.",
              'O que faltava vale como em branco: `const havia = antes[campo] ?? "";`. Se `agora[campo] === havia`, passe para o próximo.',
              'Sobram dois casos. Se `agora[campo]` é `""`, vai o `null`. Senão, vai o valor.',
            ],
            explain:
              "Aqui o `??` é a ferramenta certa, porque faltar e ser nulo querem dizer a mesma coisa para o formulário: não havia nada. No servidor, as duas eram diferentes. Com as duas funções, a intenção atravessa inteira: a pessoa limpa o campo, a tela manda `null`, o servidor tira o campo. Se um dia a observação teimar em voltar, você já sabe onde olhar primeiro: na aba Rede, para ver se o `null` saiu, e só depois no servidor.",
          },
        },
      ],
    },
    {
      id: "um-instante-e-um-dia",
      title: "Um instante e um dia",
      covers: ["fs-dado-que-viaja--instante", "fs-dado-que-viaja--dia-sem-hora"],
      blocks: [
        {
          k: "texto",
          text: "Até aqui a reserva levava `inicio: 8`, ou `08:00`, e bastava, porque todo mundo estava no mesmo prédio. Agora há o Rui em Lisboa e um servidor num país qualquer. Oito horas de onde? A forma combinada na internet, na RFC 3339, responde junto: `2027-03-20T14:00:00-03:00`.",
        },
        {
          k: "tabela",
          caption: "Lendo 2027-03-20T14:00:00-03:00 por pedaços",
          head: ["Pedaço", "O que diz"],
          rows: [
            ["`2027-03-20`", "Ano, mês e dia"],
            ["`T`", "Daqui para a frente é hora"],
            ["`14:00:00`", "A hora no relógio da parede"],
            [
              "`-03:00`",
              "Esse relógio está três horas atrás do UTC, a hora de referência do mundo",
            ],
          ],
        },
        {
          k: "texto",
          text: "`Z` no fim quer dizer diferença zero, então `17:00:00Z` é o mesmo instante. Rui não viu nada errado: 14h em São Paulo são 17h em Lisboa. Faltou à tela dizer de que lugar é a hora, ou mostrar sempre a do prédio. O problema grave é tirar o final. Sem ele, cada computador completa com o próprio fuso, e o servidor costuma estar em outro.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Do formulário ao instante",
          code: 'const dia = "2027-03-20";\nconst hora = "14:00";\n\nconst inicio = dia + "T" + hora + ":00-03:00";\nconsole.log(inicio);\nconsole.log(new Date(inicio).toISOString());',
          output: "2027-03-20T14:00:00-03:00\n2027-03-20T17:00:00.000Z",
          notes: [
            {
              from: 1,
              to: 2,
              text: "Dois campos do formulário, que entrega dia e hora separados, em texto.",
            },
            {
              from: 4,
              text: "O `-03:00` escrito à mão serve enquanto o prédio é um só, em São Paulo. Na fase 2, cada prédio guarda o seu fuso.",
            },
            {
              from: 6,
              text: "`Date` é o tipo do JavaScript para instantes. `toISOString` escreve o mesmo momento em UTC, com os milésimos.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantos-minutos-durou",
            kind: "numero",
            level: "aquecimento",
            title: "Quantos minutos durou?",
            prompt:
              "Uma lavagem começou em `2027-03-20T14:00:00-03:00`. A máquina, que envia tudo em UTC, avisou que terminou em `2027-03-20T18:30:00Z`. Quantos minutos durou?",
            answer: 90,
            tolerance: 0,
            unit: "min",
            hints: [
              "Ponha os dois no mesmo relógio antes de subtrair.",
              "14:00 num relógio três horas atrás do UTC são 17:00 em UTC.",
            ],
            explain:
              "De 17:00 a 18:30, em UTC, são 90 minutos. Quem ignora o final faz 14:00 a 18:30 e cobra quatro horas e meia. O programa faz a conta certa sem ajuda, desde que os dois textos tragam o fuso: `Date.parse(fim) - Date.parse(inicio)`.",
          },
        },
        {
          k: "codigo",
          lang: "js",
          title: "De onde veio o dia 19",
          code: 'const noPredio = (data) =>\n  data.toLocaleString("pt-BR", {\n    timeZone: "America/Sao_Paulo",\n    dateStyle: "short",\n    timeStyle: "short",\n  });\n\nconsole.log(noPredio(new Date("2027-03-20T14:00:00-03:00")));\nconsole.log(noPredio(new Date("2027-03-20")));',
          output: "20/03/2027, 14:00\n19/03/2027, 21:00",
          notes: [
            {
              from: 3,
              text: "Diz em que relógio mostrar. Sem isso, vale o do aparelho de quem abriu a página.",
            },
            {
              from: 9,
              text: "Só o dia, sem hora: o JavaScript lê meia-noite em UTC. Em São Paulo ainda eram 21h da véspera.",
            },
          ],
        },
        {
          k: "texto",
          text: "O cartaz do síndico errou por transformar um dia num instante. Dia de calendário não tem hora nem fuso: é um quadradinho na folhinha. Quando a informação é só essa, mande `2027-03-20` e trate como texto do começo ao fim. Para mostrar 20/03, corte o texto nos traços com `split`.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Instante não se compara como texto",
          text: '`"2027-03-20T17:00:00Z"` e `"2027-03-20T14:00:00-03:00"` são o mesmo momento, e como texto o primeiro parece maior. A sua função `cruza` compara com `<`, então converta antes: `Date.parse(texto)` devolve um número, contado em milésimos de segundo, e números se comparam certo.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "fechado-no-natal",
            kind: "quiz",
            level: "pratica",
            title: "Fechado no Natal",
            prompt:
              "A lavanderia fecha no dia 25 de dezembro. A mesma administradora cuida de um prédio em São Paulo e de outro em Manaus, onde é uma hora mais cedo, e os dois fecham nesse dia. Como o contrato deve levar essa informação?",
            options: [
              {
                text: '`"fechadoEm": "2027-12-25"`, tratado como texto',
                correct: true,
                feedback:
                  "É um dia da folhinha, igual nos dois prédios. Sem hora, não há fuso para errar.",
              },
              {
                text: '`"fechadoEm": "2027-12-25T00:00:00-03:00"`',
                correct: false,
                feedback:
                  "Em Manaus, esse instante é 23h do dia 24. A lavanderia de lá fecharia na véspera.",
              },
              {
                text: '`"fechadoEm": "2027-12-25T00:00:00Z"`',
                correct: false,
                feedback:
                  "Meia-noite em UTC é 21h do dia 24 em São Paulo. Este é o defeito do cartaz.",
              },
              {
                text: '`"fechadoEm": "25/12/2027"`, como se escreve aqui',
                correct: false,
                feedback:
                  "Está certo para gente e não ordena: por texto, 25/12 vem antes de 26/01. O formato bonito é tarefa de quem mostra.",
              },
            ],
            hints: [
              "O Natal é um momento, igual no mundo todo, ou um dia no calendário de cada lugar?",
              "Imagine a tela do prédio de Manaus lendo cada opção.",
            ],
            explain:
              "Pergunte sempre: se eu estivesse em outra cidade, isso mudaria de hora? O começo da reserva muda, porque é um momento que acontece uma vez só no mundo. O feriado, o aniversário e o vencimento de uma conta não mudam.",
          },
        },
      ],
    },
    {
      id: "contas-que-nao-fecham",
      title: "Contas que não fecham",
      covers: ["fs-dado-que-viaja--centavos", "fs-dado-que-viaja--numero-grande"],
      blocks: [
        {
          k: "texto",
          text: "O número do JavaScript, e o de muitas linguagens, guarda frações numa forma aproximada, do mesmo jeito que você escreve 0,333 para um terço. Com `4.35` acontece isso. A diferença é minúscula e fica escondida até alguém fazer conta.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Quatro e trinta e cinco",
          code: "console.log(4.35 * 100);\nconsole.log(4.35 * 3);\nconsole.log(435 * 3);\nconsole.log(Math.round(4.35 * 100));",
          output: "434.99999999999994\n13.049999999999999\n1305\n435",
          notes: [
            { from: 3, text: "Em centavos inteiros não há fração, e a conta fecha." },
            { from: 4, text: "`Math.round` vai para o inteiro mais próximo." },
          ],
        },
        {
          k: "texto",
          text: 'Por isso dinheiro viaja em centavos inteiros, e o nome avisa: `centavos: 435`. Se o campo se chamasse `preco`, alguém leria quatrocentos e trinta e cinco reais. A vírgula entra só na hora de mostrar, com `new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(435 / 100)`. E, na chegada de um formulário, a pessoa digita com vírgula. Alguém precisa converter, uma vez só.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "de-reais-para-centavos",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "De reais para centavos",
            prompt:
              'Escreva `paraCentavos(texto)`, que recebe o que o síndico digitou no campo de preço e devolve um número inteiro de centavos.\n- `"4,35"` vira 435, `"4,5"` vira 450 e `"4"` vira 400;\n- espaços nas pontas não atrapalham;\n- campo em branco ou que não é número, como `"quatro"`, devolve `null`, para o servidor responder 422.\n\nOs preços chegam com vírgula, sem ponto e com no máximo duas casas. `texto.replace(",", ".")` troca a vírgula pelo ponto que o `Number` entende.',
            starter: `function paraCentavos(texto) {
  return Number(texto) * 100;
}

console.log(paraCentavos("4"));
console.log(paraCentavos("4,35"));
`,
            solution: `function paraCentavos(texto) {
  if (texto.trim() === "") return null;
  const reais = Number(texto.replace(",", "."));
  if (Number.isNaN(reais)) return null;
  return Math.round(reais * 100);
}

console.log(paraCentavos("4"));
console.log(paraCentavos("4,35"));
`,
            tests: [
              {
                name: "4,35 dá 435 exatos",
                hint: "`4.35 * 100` não é 435. Arredonde para o inteiro mais próximo.",
                expr: 'paraCentavos("4,35")',
                expect: "435",
              },
              {
                name: "1,10 dá 110, e 8,20 dá 820",
                hint: "Cortar a fração erra num, e arredondar sempre para cima erra no outro.",
                expr: '[paraCentavos("1,10"), paraCentavos("8,20"), paraCentavos("1,15")]',
                expect: "[110,820,115]",
              },
              {
                name: "uma casa e nenhuma casa",
                expr: '[paraCentavos("4,5"), paraCentavos("4"), paraCentavos("12"), paraCentavos("0,07")]',
                expect: "[450,400,1200,7]",
              },
              {
                name: "zero é um preço",
                hint: "Só o campo em branco e o que não é número viram `null`.",
                expr: '[paraCentavos("0"), paraCentavos("0,00")]',
                expect: "[0,0]",
              },
              {
                name: "espaços nas pontas não atrapalham",
                expr: 'paraCentavos(" 4,50 ")',
                expect: "450",
              },
              {
                name: "em branco e texto que não é número devolvem `null`",
                hint: '`Number("")` é 0. Pergunte pelo vazio antes de converter.',
                expr: '[paraCentavos(""), paraCentavos("  "), paraCentavos("quatro"), paraCentavos("4,x")].map((v) => v === null)',
                expect: "[true,true,true,true]",
              },
            ],
            hints: [
              "São quatro passos: o vazio, a troca da vírgula, o que não é número, a multiplicação.",
              "`Number.isNaN(valor)` pergunta se a conversão falhou.",
              "Termine com `Math.round(reais * 100)`.",
            ],
            explain:
              "Você arredondou uma vez, na porta, com um valor de no máximo duas casas. Dali para dentro só circulam inteiros, e nenhuma soma precisa de arredondamento. Se o arredondamento aparecer no meio das contas, em cada tela, cada uma vai chegar a um centavo diferente.",
          },
        },
        {
          k: "pense",
          question:
            'A tela recebe `centavos: 0` e escreve o preço com `maquina.centavos || "sem preço"`. O que a pessoa lê no feriado em que a hora é de graça?',
          answer:
            "Lê sem preço, porque o zero conta como falso. É o mesmo tropeço do servidor, agora na hora de mostrar. O dado atravessou certo as duas pontas e se perdeu na última linha. Pergunte se o campo veio, e depois formate o zero como qualquer outro valor.",
        },
        {
          k: "texto",
          text: "Do outro lado da régua há mais um limite. O maior inteiro que o JavaScript guarda com certeza é 9007199254740991, com nome próprio, `Number.MAX_SAFE_INTEGER`. Acima dele, o fim se perde: `JSON.parse('{\"id\": 9007199254740993}')` devolve um `id` terminado em 992. Outro sistema pode usar números desse tamanho para identificar registros, e aí a tela abre a ficha de outra pessoa.",
        },
        {
          k: "texto",
          text: 'A saída é perguntar se alguém faz conta com aquilo. Ninguém soma número de pedido, de apartamento ou de telefone. O que serve só para identificar viaja como texto: `"id": "9007199254740993"`. O `BigInt`, que é o tipo do JavaScript para inteiros enormes, nem embarca: `JSON.stringify` lança `Do not know how to serialize a BigInt`. Ao menos esse avisa.',
        },
      ],
    },
    {
      id: "um-nome-so",
      title: "Um nome só, e o que fica em casa",
      covers: ["fs-dado-que-viaja--nomes-iguais", "fs-dado-que-viaja--o-que-nunca-viaja"],
      blocks: [
        {
          k: "texto",
          text: "Se a tabela diz `criada_em`, o servidor `criadaEm` e a tela `dataCriacao`, cada linha de código é uma tradução, e um dia uma delas sai errada. Escolha um nome para o contrato e use-o nas duas pontas. A coluna pode ter outro, porque a troca acontece num lugar só: a função `paraContrato` da aula passada. E ponha no nome a unidade que o número não conta: `minutos`, `centavos`.",
        },
        {
          k: "texto",
          text: "Desconfie do nome que obriga a perguntar. `data` de quê: do pedido, do começo, do cancelamento? `status` quer dizer uma palavra ou um número? `ativo: false` numa máquina significa quebrada ou aposentada? Se você precisou de um comentário para explicar o campo, a explicação cabia no nome.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "nome-e-forma-de-cada-dado",
            kind: "associar",
            level: "pratica",
            title: "Nome e forma de cada dado",
            prompt:
              "O contrato da lavanderia vai ganhar campos novos. Ligue cada informação ao jeito de escrevê-la que não deixa dúvida.",
            pairs: [
              { left: "Quanto demora uma lavagem", right: '`"minutos": 45`' },
              { left: "Quanto custa a hora", right: '`"centavos": 450`' },
              {
                left: "Quando a máquina parou de funcionar",
                right: '`"quebrouEm": "2027-03-20T09:12:00-03:00"`',
              },
              { left: "A data da faxina geral", right: '`"faxina": "2027-03-25"`' },
              {
                left: "O protocolo de 18 algarismos da assistência",
                right: '`"chamado": "900719925474099301"`',
              },
              { left: "O síndico tirou o recado que havia", right: '`"observacao": null`' },
            ],
            hints: [
              "Duas informações falam de tempo. Numa, a hora exata importa. Na outra, basta o quadradinho do calendário.",
              "Um dos números está entre aspas porque ninguém vai fazer conta com ele.",
            ],
            explain:
              "Quem recebe `45` não sabe se são minutos ou reais, e quem recebe `minutos: 45` não precisa perguntar. O nome certo economiza uma linha de documentação e uma conversa. Mudar um nome depois de publicado dá trabalho, então vale pensar nele agora.",
          },
        },
        {
          k: "texto",
          text: "Falta o que não deve viajar. A resposta da lista tem o telefone de cada morador, e a tela não mostra. Parece resolvido. Abra a aba Rede: a resposta inteira está lá, para qualquer vizinho curioso. A tela escolhe o que desenhar. Quem escolhe o que a pessoa pode saber é o servidor, na hora de montar a resposta.",
        },
        {
          k: "lista",
          items: [
            "Telefone, e-mail e documento de outro morador.",
            "A senha, mesmo embaralhada, que é como ela será guardada na fase 5.",
            "Anotação interna: o recado do síndico sobre quem esquece roupa.",
            "Coluna que a tela não usa. Se ninguém lê, ela só serve para vazar.",
          ],
        },
        {
          k: "texto",
          text: "Monte a resposta escolhendo campo por campo, e nunca apagando os proibidos de uma linha inteira. A diferença aparece no dia em que alguém cria uma coluna: com a escolha, ela fica em casa até que você decida. O desafio é a conferência que você deve fazer com as suas próprias respostas, copiadas da aba Rede.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-resposta-na-alfandega",
    kind: "achar-linha",
    lang: "json",
    level: "desafio",
    title: "A resposta na alfândega",
    prompt:
      "Esta é a resposta de `GET /reservas?dia=2027-03-20`, que qualquer morador do prédio recebe. Quem lê é a tela, em JavaScript. Marque as cinco linhas em que o dado perde o sentido no caminho, ou em que não deveria ter saído do servidor.",
    code: '{\n  "dia": "2027-03-20",\n  "reservas": [\n    {\n      "id": 9007199254740993,\n      "apto": "31",\n      "maquina": 1,\n      "minutos": 60,\n      "inicio": "2027-03-20T14:00:00-03:00",\n      "fim": "2027-03-20T15:00:00",\n      "valor": 4.35,\n      "observacao": null,\n      "telefone": "(00) 90000-0000"\n    }\n  ],\n  "geradaEm": "20/03/2027 09:12"\n}',
    lines: [5, 10, 11, 13, 16],
    hints: [
      "Leia uma linha por vez e pergunte: outro computador, em outro país, entenderia o mesmo?",
      "Há três tempos escritos com hora. Só um deles diz de que relógio está falando.",
      "Dos números, um é grande demais, um tem fração e não diz a unidade, e dois estão certos.",
    ],
    explain:
      "O `id` precisa de aspas. O fim está sem o fuso, e num servidor em UTC a reserva acabaria ao meio-dia de São Paulo, antes de começar. O valor vira `centavos: 435`. O telefone fica no servidor. E a hora em que a resposta foi gerada está no formato de gente. A observação nula está certa: diz que não há nenhuma. O dia também, porque é um dia.",
  },
  recap: [
    "JSON tem texto, número, sim ou não, nulo, lista e objeto. O resto é combinado entre as pontas.",
    "Ausente é não mexi, nulo é apague, texto vazio é um valor. Pergunte se o campo veio.",
    "Instante leva o fuso. Dia de calendário é texto e não passa por `Date`.",
    "Dinheiro em centavos inteiros, com a unidade no nome; número que só identifica, em texto.",
    "Monte a resposta escolhendo os campos: o que chega à aba Rede já saiu.",
  ],
};
