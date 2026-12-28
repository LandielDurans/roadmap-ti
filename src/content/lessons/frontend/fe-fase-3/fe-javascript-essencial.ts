import type { Lesson } from "@/domain/lesson";

/** `Intl` separa o símbolo do número com um espaço que não quebra a linha. */
const NBSP = "\u00a0";

export const lesson: Lesson = {
  topicId: "fe-javascript-essencial",
  opening:
    "A loja do sebo de discos está no ar, e o console não mostra nenhum erro. Mesmo assim, o frete grátis aparece como `a combinar`, a lista dos mais baratos começa pelo disco de 100 e, sempre que alguém abre o relatório, o carrinho troca de ordem sozinho. Um agente escreveu esse código em dois minutos, e ele parece certo. Em que linhas você olharia primeiro?",
  goal: "No fim você prevê o que um trecho imprime antes de rodar, escolhe entre `||` e `??`, muda um item da lista sem estragar a original e escreve o fechamento do caixa só com funções que calculam e devolvem.",
  chapters: [
    {
      id: "o-que-a-variavel-guarda",
      title: "O que a variável guarda",
      covers: ["fe-javascript-essencial--valor-e-referencia"],
      blocks: [
        {
          k: "texto",
          text: "Esta aula parte de quem já escreveu um `if`, um `for...of` e uma função. Se você nunca programou, faça antes a trilha da MDN que está nos recursos do tópico.",
        },
        {
          k: "texto",
          text: "Comece pelo carrinho que muda sozinho. Uma variável de JavaScript guarda uma de duas coisas. Com texto, número, `true` e os outros valores simples, ela guarda o próprio valor, e atribuir copia. Com objeto, array e função, ela guarda uma referência: o caminho até a coisa, e não a coisa. Atribuir copia só o caminho.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Dois nomes, um array",
          code: `const carrinho = ["Samba", "Choro"];
const relatorio = carrinho;

relatorio.push("Frevo");
console.log(carrinho.length);
console.log(relatorio === carrinho);
console.log(["Samba"] === ["Samba"]);`,
          notes: [
            { from: 2, text: "Nenhum array novo nasceu aqui. O de antes ganhou um segundo nome." },
            {
              from: 7,
              text: "Dois arrays criados em separado. O conteúdo é igual, mas `===` compara o caminho, e os caminhos são dois.",
            },
          ],
          output: "3\ntrue\nfalse",
        },
        {
          k: "diagrama",
          caption: "As duas variáveis guardam o caminho para o mesmo array.",
          diagram: {
            type: "memoria",
            cells: [
              { label: "carrinho", value: "caminho" },
              { label: "relatorio", value: "caminho" },
              { label: "array", value: "Samba, Choro, Frevo", accent: true },
            ],
            pointers: [
              { from: 0, to: 2 },
              { from: 1, to: 2 },
            ],
          },
        },
        {
          k: "texto",
          text: "Por isso, passar um array para uma função é entregar o original. `const` não protege: ele impede a variável de apontar para outro lugar, e não impede o array de mudar por dentro. Os tipos simples são sete: `string`, `number`, `bigint`, `boolean`, `symbol`, `undefined` e `null`. Esses ninguém altera por dentro. `titulo.toUpperCase()` devolve outro texto, e quem não guarda o resultado continua com o antigo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "duas-etiquetas-um-disco",
            kind: "prever",
            level: "aquecimento",
            title: "Duas etiquetas, um disco",
            prompt:
              "Leia sem rodar e escreva o que aparece no console. São três linhas. Dica de método: anote num papel quantos objetos existem e quem aponta para cada um.",
            lang: "js",
            code: `let preco = 40;
let etiqueta = preco;
etiqueta = 35;

const disco = { titulo: "Samba", preco: 40 };
const vitrine = disco;
vitrine.preco = 35;

function remarcar(item) {
  item.preco = item.preco - 5;
  item = { titulo: "Outro", preco: 1 };
}
remarcar(disco);

console.log(preco);
console.log(disco.preco);
console.log(vitrine === disco);`,
            accept: ["40\n30\ntrue"],
            hints: [
              "`preco` é um número: `etiqueta` levou uma cópia dele. E `vitrine`, levou uma cópia de quê?",
              "Dentro de `remarcar`, a primeira linha mexe no disco. A segunda faz a variável `item` apontar para outro objeto, e isso não chega a quem chamou.",
            ],
            explain:
              "Só existe um disco, com dois nomes, e a função recebeu o caminho até ele: 40 virou 35 na vitrine e 30 no remarque. Já `item = {…}` troca o destino de uma variável que só vive dentro da função. A regra para revisar código: mudar um campo atravessa a função, trocar a variável não.",
          },
        },
      ],
    },
    {
      id: "faltou-ou-vale-zero",
      title: "Faltou, ou vale zero?",
      covers: ["fe-javascript-essencial--igualdade-e-ausencia"],
      blocks: [
        {
          k: "texto",
          text: 'O frete grátis virou `a combinar` por causa de dois risquinhos. `pedido.frete || "a combinar"` usa a direita sempre que a esquerda é um valor falso, e zero é falso. O `??` só troca `null` e `undefined`, os dois jeitos de dizer que não há nada ali.',
        },
        {
          k: "tabela",
          caption: 'O que sobra com `"padrão"` do outro lado',
          head: ["Valor", "Com `||`", "Com `??`"],
          rows: [
            ["`0`", "padrão", "0"],
            ['`""`', "padrão", "o texto vazio"],
            ["`false`", "padrão", "false"],
            ["`null` ou `undefined`", "padrão", "padrão"],
            ["`12`", "12", "12"],
          ],
        },
        {
          k: "texto",
          text: "Nenhum dos dois é sempre o certo. Pergunte o que a ausência quer dizer naquele campo. Nome em branco costuma ser nome que faltou, e `||` resolve. Frete zero, desconto zero e zero itens são respostas de verdade, e pedem `??`.",
        },
        {
          k: "texto",
          text: "O `?.` completa o conjunto. `pedido.entrega?.frete` devolve `undefined` quando `entrega` é `null` ou não existe, em vez de quebrar a tela. Use onde a falta é esperada. Se todo pedido tem de ter `entrega`, o `?.` só esconde o defeito que você queria ver.",
        },
        {
          k: "texto",
          text: 'Para comparar, `===`: ele não converte nada, enquanto `"1" == 1` dá `true`. E há um valor que não é igual nem a si mesmo, `NaN`, o que sobra de uma conta impossível como `Number("vinte")`. `valor === NaN` é sempre falso. Pergunte com `Number.isNaN(valor)`.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-frete-da-tela",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "O frete da tela",
            prompt:
              "Conserte `textoDaEntrega(pedido)`. Ela devolve `nome: frete`, e os dois dados ficam em `pedido.entrega`:\n- `nome` ausente ou texto vazio vira `Entrega`\n- `frete` 0 vira `grátis`\n- `frete` ausente (`null` ou `undefined`) vira `a combinar`\n- outro `frete`, em centavos, vira o valor em reais, como `Motoboy: 12,50`\n- pedido em que `entrega` falta ou é `null` devolve `Entrega: a combinar`\n\nA função `emReais(centavos)` já está pronta: `emReais(1250)` devolve `12,50`.",
            setup: `const emReais = (centavos) => (centavos / 100).toFixed(2).replace(".", ",");`,
            starter: `function textoDaEntrega(pedido) {
  const nome = pedido.entrega.nome || "Entrega";
  const frete = pedido.entrega.frete || "a combinar";
  return \`\${nome}: \${frete}\`;
}

console.log(textoDaEntrega({ entrega: { nome: "Motoboy", frete: 0 } }));
`,
            solution: `function textoDaEntrega(pedido) {
  const nome = pedido.entrega?.nome || "Entrega";
  const frete = pedido.entrega?.frete ?? null;
  if (frete === null) return \`\${nome}: a combinar\`;
  if (frete === 0) return \`\${nome}: grátis\`;
  return \`\${nome}: \${emReais(frete)}\`;
}

console.log(textoDaEntrega({ entrega: { nome: "Motoboy", frete: 0 } }));
`,
            tests: [
              {
                name: "frete zero é grátis",
                hint: "Zero é um valor falso. Em que linha ele é trocado?",
                expr: `textoDaEntrega({ entrega: { nome: "Motoboy", frete: 0 } })`,
                expect: `"Motoboy: grátis"`,
              },
              {
                name: "frete que não veio fica a combinar",
                hint: "Pode vir `null`, e o campo pode nem existir.",
                expr: `[textoDaEntrega({ entrega: { nome: "Balcão", frete: null } }), textoDaEntrega({ entrega: { nome: "Balcão" } })]`,
                expect: `["Balcão: a combinar", "Balcão: a combinar"]`,
              },
              {
                name: "outro frete aparece em reais",
                hint: "`emReais` recebe centavos e devolve o texto pronto.",
                expr: `[textoDaEntrega({ entrega: { nome: "Motoboy", frete: 1250 } }), textoDaEntrega({ entrega: { nome: "Carta", frete: 5 } })]`,
                expect: `["Motoboy: 12,50", "Carta: 0,05"]`,
              },
              {
                name: "nome vazio ou ausente vira `Entrega`",
                hint: "Aqui o texto vazio também conta como falta. Qual dos dois operadores troca texto vazio?",
                expr: `[textoDaEntrega({ entrega: { nome: "", frete: 0 } }), textoDaEntrega({ entrega: { frete: 900 } })]`,
                expect: `["Entrega: grátis", "Entrega: 9,00"]`,
              },
              {
                name: "pedido sem `entrega` não quebra",
                hint: "Ler um campo de `undefined` lança `TypeError`. O `?.` para antes.",
                expr: "[textoDaEntrega({}), textoDaEntrega({ entrega: null })]",
                expect: `["Entrega: a combinar", "Entrega: a combinar"]`,
              },
            ],
            hints: [
              "Trate os dois campos em separado: para o nome, vazio é falta; para o frete, zero é resposta.",
              "Pergunte primeiro se o frete faltou, depois se é zero, e só então formate.",
              "`const frete = pedido.entrega?.frete ?? null;` deixa um só jeito de estar ausente para comparar.",
            ],
            explain:
              "Os dois operadores apareceram na mesma função, cada um com um motivo. É essa a pergunta de revisão quando a IA escreve `||`: existe um zero, um `false` ou um texto vazio que seja resposta de verdade? Se existe, o defeito está ali, sem erro nenhum no console.",
          },
        },
      ],
    },
    {
      id: "dinheiro-data-e-plural",
      title: "Dinheiro, data e plural na tela",
      covers: ["fe-javascript-essencial--numero-data-e-moeda"],
      blocks: [
        {
          k: "texto",
          text: "Digite `0.1 + 0.2` no console e leia `0.30000000000000004`. O `number` guarda frações em base dois, e um décimo não cabe exato ali, como um terço não cabe em casas decimais. A sobra é minúscula, até uma comparação dar `false` ou um arredondamento cair para o lado errado.",
        },
        {
          k: "texto",
          text: "Dinheiro, então, anda em centavos inteiros. Some, compare e guarde em centavos. Onde a conta quebra, como num desconto, arredonde uma vez com `Math.round`. Só vire reais na hora de mostrar. E quem mostra é a família `Intl`, que já vem no navegador:",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Quatro formatadores, um idioma",
          code: `const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const dia = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "America/Sao_Paulo",
});
const quando = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
const plural = new Intl.PluralRules("pt-BR");

console.log(moeda.format(123456 / 100));
console.log(dia.format(new Date("2026-03-10T02:30:00Z")));
console.log(quando.format(-1, "day"));
console.log(plural.select(1), plural.select(2), plural.select(0));`,
          notes: [
            {
              from: 4,
              text: "O disco foi vendido às 23h30 do dia 9, e em UTC já era dia 10. Sem o fuso, cada aparelho responderia uma data.",
            },
            {
              from: 12,
              text: "`PluralRules` não escreve nada: diz em que forma o número cai, e você escolhe a frase. Em português, zero cai junto com um. `0 disco` soa mal, então escreva a frase do vazio à parte.",
            },
          ],
          output: `R$${NBSP}1.234,56\n9 de março de 2026\nontem\none other one`,
        },
        {
          k: "texto",
          text: "O idioma vai sempre declarado. Sem ele, cada navegador usa o seu, e o mesmo preço sai `1.234,56` num aparelho e `1,234.56` em outro.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-etiqueta-do-desconto",
            kind: "lacunas",
            level: "aquecimento",
            title: "A etiqueta do desconto",
            prompt:
              "Complete o trecho. Os preços estão em centavos, e a etiqueta mostra o total em reais, no formato do Brasil, depois de um desconto de 15%. A conta do desconto quebra: fique com o centavo mais próximo.",
            lang: "js",
            template: `const moeda = new Intl.NumberFormat("{{1}}", {
  style: "{{2}}",
  currency: "BRL",
});

const precos = [1999, 1999, 1003];
let total = {{3}};
for (const centavos of precos) total += centavos;

const comDesconto = Math.{{4}}(total * 0.85); // 4250.85 vira 4251
moeda.format(comDesconto / {{5}});`,
            blanks: [
              { accept: ["pt-BR"], ignoreCase: true },
              { accept: ["currency"] },
              { accept: ["0"] },
              { accept: ["round"] },
              { accept: ["100"] },
            ],
            hints: [
              "As duas primeiras estão no exemplo acima, na linha do `NumberFormat`.",
              "A soma começa do nada. E quantos centavos tem um real?",
              "`Math.round` vai ao inteiro mais próximo. `floor` sempre desce, e `ceil` sempre sobe.",
            ],
            explain:
              "Sai `42,51`, com o símbolo da moeda na frente. Repare em quantas vezes houve arredondamento: uma. Se cada disco fosse arredondado antes da soma, a etiqueta e o caixa poderiam discordar em um centavo, e alguém gastaria uma tarde procurando esse centavo.",
          },
        },
      ],
    },
    {
      id: "a-funcao-lembra",
      title: "A função lembra de onde nasceu",
      covers: [
        "fe-javascript-essencial--escopo-e-closure",
        "fe-javascript-essencial--funcoes-e-pureza",
      ],
      blocks: [
        {
          k: "texto",
          text: "Toda função carrega as variáveis do lugar onde foi criada. O nome disso é closure, e você depende dele o tempo todo: é como um clique sabe de que disco ele é.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Cada contador com a sua memória",
          code: `function criarContador() {
  let total = 0;
  return () => {
    total += 1;
    return total;
  };
}

const discos = criarContador();
const fitas = criarContador();
discos();
discos();
console.log(discos(), fitas());`,
          notes: [
            {
              from: 2,
              text: "Cada chamada de `criarContador` cria um `total` novo. De fora, ninguém alcança essa variável.",
            },
          ],
          output: "3 1",
        },
        {
          k: "pense",
          question:
            'Você tem `let loja = "fechada"`. Depois `const placa = "Loja " + loja` e `const mostrar = () => "Loja " + loja`. Por fim, `loja = "aberta"`. Quanto valem `placa` e `mostrar()`?',
          answer:
            "`placa` vale `Loja fechada`: a conta foi feita uma vez, com o valor daquele momento. `mostrar()` devolve `Loja aberta`, porque a função guardou a variável, e não uma foto dela, e lê na hora da chamada. Quando um clique mostra dado velho, procure onde o valor foi copiado cedo demais.",
        },
        {
          k: "texto",
          text: "Declare com `const` e troque por `let` só quando a variável recebe outro valor depois. `var` ficou para trás porque ignora as chaves do `if` e do `for`: num laço com `var i`, todos os cliques criados ali dividem um `i` só, e todos mostram o número com que o laço terminou.",
        },
        {
          k: "texto",
          text: "Função também é valor. Você guarda, entrega a outra função e recebe de volta. Nos parâmetros, `({ titulo, preco = 0 })` tira as partes do objeto e dá um padrão a quem vier `undefined`. A arrow function não tem `this` próprio e usa o de fora: ótima dentro de um método, errada como o próprio método.",
        },
        {
          k: "texto",
          text: "Dentre as funções, uma espécie facilita a vida: a pura. O resultado depende só do que ela recebe, e nada fora dela muda. Relógio, sorteio, tela, rede e armazenamento são efeitos. Todo programa precisa deles, mas eles podem ficar na borda: uma função pura calcula, e uma linha do lado de fora lê o relógio ou escreve na tela. Aí testar é chamar e comparar, sem navegador.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-conta-sem-relogio",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "A conta sem o relógio",
            prompt:
              "`avisoDaReserva` lê o relógio, mexe na reserva e escreve no console, então ninguém consegue testar. Reescreva como função pura, com a assinatura `avisoDaReserva(reserva, agora, limite)`. Ela só devolve um texto:\n- `vencida` a partir do instante `reserva.ate`, inclusive\n- `última chamada` quando faltam `limite` horas ou menos\n- `guardada` nos outros casos\n\n`agora` e `reserva.ate` estão em milissegundos. `limite` é opcional e vale 24, mas pode ser 0.",
            starter: `const HORA = 3_600_000; // em milissegundos

function avisoDaReserva(reserva) {
  const falta = reserva.ate - Date.now();
  reserva.aviso = falta < 24 * HORA ? "última chamada" : "guardada";
  console.log(reserva.aviso);
}

avisoDaReserva({ disco: "Samba", ate: Date.now() + 5 * HORA });
`,
            solution: `const HORA = 3_600_000; // em milissegundos

function avisoDaReserva({ ate }, agora, limite = 24) {
  if (agora >= ate) return "vencida";
  return ate - agora <= limite * HORA ? "última chamada" : "guardada";
}

console.log(avisoDaReserva({ disco: "Samba", ate: Date.now() + 5 * HORA }, Date.now()));
`,
            tests: [
              {
                name: "faltando 5 horas é última chamada, e faltando 30 está guardada",
                hint: "Os testes passam `agora`. Se a função olhar o relógio, a conta sai outra.",
                expr: `[avisoDaReserva({ disco: "Samba", ate: 36000000 }, 18000000), avisoDaReserva({ disco: "Samba", ate: 108000000 }, 0)]`,
                expect: `["última chamada", "guardada"]`,
              },
              {
                name: "no instante `ate` já está vencida",
                hint: "Inclusive: compare com `>=`.",
                expr: `[avisoDaReserva({ ate: 5000 }, 5000), avisoDaReserva({ ate: 5000 }, 9000), avisoDaReserva({ ate: 5000 }, 4999)]`,
                expect: `["vencida", "vencida", "última chamada"]`,
              },
              {
                name: "exatamente no limite é última chamada",
                hint: "`limite` horas ou menos inclui o próprio limite.",
                expr: `[avisoDaReserva({ ate: 86400000 }, 0), avisoDaReserva({ ate: 86400001 }, 0), avisoDaReserva({ ate: 7200000 }, 0, 2), avisoDaReserva({ ate: 7200001 }, 0, 2)]`,
                expect: `["última chamada", "guardada", "última chamada", "guardada"]`,
              },
              {
                name: "limite 0 é respeitado",
                hint: "Se o padrão entra com `||`, o zero vira 24.",
                expr: "avisoDaReserva({ ate: 1000 }, 0, 0)",
                expect: `"guardada"`,
              },
              {
                name: "não altera a reserva, não lê o relógio e não escreve no console",
                hint: "A função devolve o texto. Quem imprime é a linha de fora.",
                expr: `(() => { const r = { disco: "Samba", ate: 5000 }; const [relogio, escreve] = [Date.now, console.log]; let efeitos = 0; Date.now = () => { efeitos++; return 0; }; console.log = () => { efeitos++; }; try { avisoDaReserva(r, 1000); } finally { Date.now = relogio; console.log = escreve; } return [efeitos, r.disco, r.ate, Object.keys(r).join()]; })()`,
                expect: `[0, "Samba", 5000, "disco,ate"]`,
              },
            ],
            hints: [
              "Comece pela assinatura: o que a função lia de fora agora chega por parâmetro.",
              "Resolva `vencida` primeiro. Depois só restam reservas com tempo sobrando.",
              "O padrão mora na assinatura: `limite = 24` só entra quando ninguém passou nada.",
            ],
            explain:
              "Os testes acima simularam 5, 24 e 30 horas sem esperar um segundo, porque o tempo virou um argumento. O relógio continua no programa, na última linha, onde uma função pura é chamada com `Date.now()`. Essa divisão é o que deixa a conta do carrinho ser testada sem abrir a tela.",
          },
        },
      ],
    },
    {
      id: "o-verbo-certo-para-a-lista",
      title: "O verbo certo para a lista",
      covers: ["fe-javascript-essencial--percorrer-colecoes", "fe-javascript-essencial--map-e-set"],
      blocks: [
        {
          k: "texto",
          text: "Quem lê um `for` precisa simular o laço na cabeça para descobrir a intenção. Os métodos de lista dizem a intenção no nome, e o leitor descansa.",
        },
        {
          k: "tabela",
          caption: "Seis verbos e o que cada um devolve",
          head: ["Verbo", "Serve para", "Devolve"],
          rows: [
            ["`map`", "transformar cada item", "lista do mesmo tamanho"],
            ["`filter`", "escolher os que servem", "lista menor ou igual, talvez vazia"],
            ["`find`", "localizar o primeiro que serve", "o item, ou `undefined`"],
            ["`some`", "saber se algum serve", "`true` ou `false`"],
            ["`every`", "saber se todos servem", "`true` ou `false`"],
            ["`reduce`", "juntar tudo num valor só", "o acumulado"],
          ],
        },
        {
          k: "texto",
          text: "Dois detalhes derrubam gente experiente. `every` numa lista vazia responde `true`, então `todos pagos` vale também para quem não comprou nada. E `find` devolve `undefined` quando não acha: ler o preço do resultado sem conferir quebra a tela. Quanto ao `reduce`, ele vai bem numa soma. Se a função de dentro pede três linhas e um `if`, um `for...of` com nomes bons se lê mais rápido.",
        },
        {
          k: "texto",
          text: "Para lembrar do que já passou ou contar por gênero, há duas coleções próprias. `Set` guarda valores sem repetir e responde se já viu um deles. `Map` liga uma chave a um valor, aceita chave de qualquer tipo e mantém a ordem de entrada.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Já vi este? Quantos de cada?",
          code: `const lidos = ["a7", "b2", "a7", "c9"];
const unicos = new Set(lidos);
console.log(unicos.size, unicos.has("b2"));

const porGenero = new Map();
for (const genero of ["samba", "rock", "samba"]) {
  porGenero.set(genero, (porGenero.get(genero) ?? 0) + 1);
}
console.log([...porGenero]);
console.log(JSON.stringify({ porGenero }));`,
          notes: [
            { from: 7, text: "Na primeira vez `get` devolve `undefined`, e o `??` põe o zero." },
            { from: 9, text: "Espalhar um `Map` dá uma lista de pares, chave e valor." },
            {
              from: 10,
              text: "O conteúdo sumiu sem aviso. `JSON.stringify` faz isso com `Map` e com `Set`: antes de salvar ou enviar, espalhe numa lista.",
            },
          ],
          output: `3 true\n[ [ 'samba', 2 ], [ 'rock', 1 ] ]\n{"porGenero":{}}`,
        },
        {
          k: "texto",
          text: 'Não troque tudo por `Map`. Um disco com título, preço e ano tem campos conhecidos, e `disco.preco` se lê melhor que `disco.get("preco")`. O `Map` ganha quando as chaves nascem durante o uso.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-verbo-responde",
            kind: "associar",
            level: "aquecimento",
            title: "Que verbo responde?",
            prompt:
              "Cada frase é um pedido do dono do sebo. Ligue ao começo da linha de código que responde sem laço escrito à mão.",
            pairs: [
              {
                left: "Me diga um disco qualquer que custe menos de 20",
                right: "`estoque.find(…)`",
              },
              { left: "Quais custam menos de 20?", right: "`estoque.filter(…)`" },
              { left: "Só os títulos, na mesma ordem", right: "`estoque.map(…)`" },
              {
                left: "Posso fechar o dia? Nenhuma venda pode estar sem pagamento",
                right: "`vendas.every(…)`",
              },
              { left: "Tem alguma para conferir?", right: "`vendas.some(…)`" },
              {
                left: "Esse código de barras já passou pelo leitor hoje?",
                right: "`new Set(leituras).has(…)`",
              },
            ],
            hints: [
              "Olhe o que cada pedido espera de volta: um item, uma lista ou um sim e não.",
              "Nenhuma sem pagamento é o mesmo que todas pagas.",
            ],
            explain:
              "`find` e `filter` recebem o mesmo teste e devolvem coisas diferentes: um item ou uma lista. Trocar um pelo outro é defeito comum, porque uma lista vazia é um valor verdadeiro, e `if (lista)` passa mesmo sem nada dentro.",
          },
        },
      ],
    },
    {
      id: "mudar-sem-estragar",
      title: "Mudar sem estragar",
      covers: ["fe-javascript-essencial--mutacao-e-copia"],
      blocks: [
        {
          k: "texto",
          text: "Agora dá para explicar o carrinho. O relatório recebeu o array e chamou `sort()`, que ordena no lugar: altera o original e devolve ele mesmo. `reverse` e `splice` também alteram. `toSorted`, `toReversed`, `toSpliced` e `with` fazem o mesmo trabalho num array novo, e os principais navegadores os têm desde julho de 2023.",
        },
        {
          k: "texto",
          text: 'E o 100 antes do 20? Sem instrução, `sort` e `toSorted` comparam os itens como texto, e `"100"` vem antes de `"20"` porque `1` vem antes de `2`. Para número, entregue a comparação: `(a, b) => a - b`. Para texto em português, `(a, b) => a.localeCompare(b, "pt-BR")`, senão `Água` vai parar depois de `Zebra`.',
        },
        {
          k: "comparacao",
          left: {
            title: "Ordena a lista de todo mundo",
            verdict: "evite",
            code: { lang: "js", code: "const baratos = carrinho.sort();" },
            text: "Muda o carrinho e compara como texto.",
          },
          right: {
            title: "Ordena uma cópia, por preço",
            verdict: "prefira",
            code: {
              lang: "js",
              code: "const baratos = carrinho\n  .toSorted((a, b) => a.preco - b.preco);",
            },
            text: "O carrinho fica como estava.",
          },
        },
        {
          k: "texto",
          text: "Com objetos, a cópia engana. `{ ...pedido }` e `[...lista]` copiam um nível, e o que está dentro continua compartilhado. Para mudar um campo no fundo, copie cada nível do caminho até ele.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Um nível só, e o caminho inteiro",
          code: `const pedido = { id: 7, endereco: { cidade: "Santos" } };

const rasa = { ...pedido };
rasa.endereco.cidade = "Bauru";
console.log(pedido.endereco.cidade);

const certa = { ...pedido, endereco: { ...pedido.endereco, cidade: "Olinda" } };
console.log(pedido.endereco.cidade, certa.endereco.cidade);`,
          notes: [
            { from: 4, text: "Há dois pedidos, mas um endereço só. O original mudou junto." },
            { from: 7, text: "O pedido é novo e o endereço também. O resto foi reaproveitado." },
          ],
          output: "Bauru\nBauru Olinda",
        },
        {
          k: "texto",
          text: "`structuredClone(pedido)` copia tudo em profundidade, inclusive `Map`, `Set` e data, e lança erro se achar uma função no meio. Já `Object.freeze` serve para flagrar quem altera: congele a entrada no teste e, dentro de um módulo, quem tentar mudá-la lança `TypeError`. Ele também trava só o primeiro nível, então congele cada item.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-fila-antes-de-abrir",
            kind: "prever",
            level: "pratica",
            title: "A fila antes de abrir",
            prompt:
              "Aqui há cópia, ordenação e uma função que lembra. Escreva as quatro linhas que aparecem no console.",
            lang: "js",
            code: `const fila = [
  { nome: "Rui", senha: 9 },
  { nome: "Bia", senha: 10 },
];
const copia = [...fila];
copia[0].nome = "Rui Dias";
copia.push({ nome: "Lia", senha: 2 });

const senhas = fila.map((p) => p.senha);
const emOrdem = senhas.toSorted();
const quantos = () => fila.length;
fila.push({ nome: "Caio", senha: 1 });

console.log(fila[0].nome);
console.log(senhas.join(" "));
console.log(emOrdem.join(" "));
console.log(quantos());`,
            accept: ["Rui Dias\n9 10\n10 9\n3"],
            hints: [
              "A cópia tem a própria lista, mas de quem são os objetos dentro dela?",
              '`toSorted()` sem comparação trata 9 e 10 como `"9"` e `"10"`.',
              "`quantos` olha a fila quando é chamada, e não quando foi criada. A Lia entrou em qual das duas listas?",
            ],
            explain:
              "O nome mudou nas duas listas, porque a cópia rasa divide os objetos. A Lia só entrou na cópia. O 10 veio antes do 9, pela primeira letra. E `quantos()` contou o Caio, que chegou depois de a função nascer. São quatro regras diferentes em quinze linhas, sem um erro no console.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "mudar-a-quantidade",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Mudar a quantidade",
            prompt:
              "Reescreva `mudarQuantidade(carrinho, id, quantidade)` para devolver um carrinho novo:\n- o item com aquele `id` fica com a nova `quantidade` e mantém os outros campos\n- os outros itens não mudam, nem trocam de ordem\n- quantidade zero ou negativa tira o item\n- `id` que não existe devolve um carrinho com o mesmo conteúdo\n- o carrinho recebido e os itens dele ficam como estavam",
            starter: `function mudarQuantidade(carrinho, id, quantidade) {
  const item = carrinho.find((i) => i.id === id);
  item.quantidade = quantidade;
  return carrinho;
}

const carrinho = [
  { id: "a7", titulo: "Samba", quantidade: 1 },
  { id: "b2", titulo: "Choro", quantidade: 1 },
];
console.log(mudarQuantidade(carrinho, "b2", 3));
console.log(carrinho);
`,
            solution: `function mudarQuantidade(carrinho, id, quantidade) {
  if (quantidade <= 0) return carrinho.filter((item) => item.id !== id);
  return carrinho.map((item) => (item.id === id ? { ...item, quantidade } : item));
}

const carrinho = [
  { id: "a7", titulo: "Samba", quantidade: 1 },
  { id: "b2", titulo: "Choro", quantidade: 1 },
];
console.log(mudarQuantidade(carrinho, "b2", 3));
console.log(carrinho);
`,
            setup: `const __loja = () => [
  { id: "a7", titulo: "Samba", quantidade: 1 },
  { id: "b2", titulo: "Choro", quantidade: 2 },
  { id: "c9", titulo: "Frevo", quantidade: 5 },
];
const __ver = (lista) => lista.map((i) => i.id + " " + i.titulo + " " + i.quantidade);`,
            tests: [
              {
                name: "só o item pedido muda, e a ordem continua",
                hint: "Todos os campos do item precisam continuar no item novo, até um que você não conhece, como `centavos`.",
                expr: `[__ver(mudarQuantidade(__loja(), "b2", 7)), __ver(mudarQuantidade(__loja(), "a7", 2)), mudarQuantidade([{ id: "a7", centavos: 900, quantidade: 1 }], "a7", 2)[0].centavos]`,
                expect: `[["a7 Samba 1", "b2 Choro 7", "c9 Frevo 5"], ["a7 Samba 2", "b2 Choro 2", "c9 Frevo 5"], 900]`,
              },
              {
                name: "zero ou negativo tira o item",
                hint: "Tirar é escolher os outros.",
                expr: `[__ver(mudarQuantidade(__loja(), "b2", 0)), __ver(mudarQuantidade(__loja(), "c9", -1))]`,
                expect: `[["a7 Samba 1", "c9 Frevo 5"], ["a7 Samba 1", "b2 Choro 2"]]`,
              },
              {
                name: "`id` que não existe não quebra nem muda nada",
                hint: "`find` devolve `undefined`, e `findIndex` devolve -1. O que o seu código faz com isso?",
                expr: `[__ver(mudarQuantidade(__loja(), "zz", 4)), __ver(mudarQuantidade(__loja(), "zz", 0))]`,
                expect: `[["a7 Samba 1", "b2 Choro 2", "c9 Frevo 5"], ["a7 Samba 1", "b2 Choro 2", "c9 Frevo 5"]]`,
              },
              {
                name: "o carrinho recebido fica como estava",
                hint: "Se a lista é nova e mesmo assim o original mudou, o item dentro dela é o mesmo objeto.",
                expr: `[["b2", 9], ["b2", 0], ["a7", -2]].every(([id, q]) => { const c = __loja(); const antes = JSON.stringify(c); const depois = mudarQuantidade(c, id, q); return JSON.stringify(c) === antes && depois !== c; })`,
                expect: "true",
              },
            ],
            hints: [
              "São dois pedidos: tirar um item ou trocar um item. Que verbo do capítulo anterior faz cada um?",
              "Para trocar, crie um objeto com tudo do antigo e um campo diferente: `{ ...item, quantidade }`.",
              "`carrinho.map((item) => (item.id === id ? { ...item, quantidade } : item))`",
            ],
            explain:
              "O `map` cria a lista, e o `{ ...item }` cria só o item que mudou. Os outros são reaproveitados, o que é seguro justamente porque ninguém os altera. Essa forma volta em toda tela feita com React, que compara referências para saber o que redesenhar.",
          },
        },
      ],
    },
    {
      id: "falhar-dizendo-o-motivo",
      title: "Falhar dizendo o motivo",
      covers: ["fe-javascript-essencial--erros-com-contexto"],
      blocks: [
        {
          k: "texto",
          text: 'Nem toda falha merece uma exceção. Cupom vencido e disco esgotado acontecem todo dia, e a tela tem o que dizer. Devolva um valor que conte isso, como `{ ok: false, motivo: "vencido" }`. O `throw` fica para o que não devia acontecer: arquivo corrompido, resposta sem o campo combinado.',
        },
        {
          k: "texto",
          text: "Um `catch` só tem lugar onde alguém sabe o que fazer com a falha: tentar outra vez, avisar a pessoa, usar um plano B. No meio do caminho, deixe passar ou embrulhe com mais contexto, guardando o original em `cause`. O `finally` roda nos dois casos e serve para limpar.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "O erro sobe com a história completa",
          code: `function lerPreco(texto) {
  const centavos = Number(texto);
  if (Number.isNaN(centavos)) throw new Error("preço ilegível: " + texto);
  return centavos;
}

function abrirCatalogo(texto) {
  try {
    return lerPreco(texto);
  } catch (erro) {
    throw new Error("o catálogo não abriu", { cause: erro });
  } finally {
    console.log("fechou o arquivo");
  }
}

try {
  abrirCatalogo("vinte");
} catch (erro) {
  console.log(erro.message);
  console.log(erro.cause.message);
}`,
          notes: [
            {
              from: 11,
              text: "Quem está em cima lê a frase que faz sentido para ele. Quem investiga abre o `cause`.",
            },
            { from: 13, text: "Roda mesmo com o `throw` acima, e antes de o erro chegar lá fora." },
          ],
          output: "fechou o arquivo\no catálogo não abriu\npreço ilegível: vinte",
        },
        {
          k: "exercicio",
          exercise: {
            id: "os-doze-discos-sumidos",
            kind: "achar-linha",
            level: "pratica",
            title: "Os doze discos sumidos",
            prompt:
              "O dono importou 300 linhas do catálogo. Entraram 288 discos, e nenhuma mensagem apareceu na tela nem no console. Marque a linha que fez os outros doze sumirem sem deixar pista.",
            lang: "js",
            code: `function lerDisco(linha) {
  const [titulo, preco] = linha.split(";");
  const centavos = Number(preco);
  if (Number.isNaN(centavos)) throw new Error("preço ilegível: " + linha);
  return { titulo, centavos };
}

function importar(linhas) {
  const discos = [];
  for (const linha of linhas) {
    try { discos.push(lerDisco(linha)); }
    catch { /* segue para a próxima */ }
  }
  return discos;
}

try {
  mostrar(importar(arquivo));
} catch (erro) {
  avisar("O catálogo não abriu.", erro);
}`,
            lines: [12],
            hints: [
              "Siga uma linha estragada, como `Choro;vinte`. Quem percebe o problema, e quem fica sabendo?",
              "O `throw` fez a parte dele: contou o motivo. Alguém recebeu esse erro e não fez nada.",
            ],
            explain:
              "O `catch` vazio engoliu doze erros bem escritos. Continuar com as outras linhas até pode ser a decisão certa, mas ela precisa aparecer: guarde as linhas recusadas numa lista, devolva junto com os discos e mostre `12 linhas não entraram`. Todo `catch` sem corpo na revisão merece a pergunta: quem vai ficar sabendo?",
          },
        },
      ],
    },
    {
      id: "cada-arquivo-uma-porta",
      title: "Cada arquivo com a sua porta",
      covers: ["fe-javascript-essencial--modulos"],
      blocks: [
        {
          k: "texto",
          text: "Um módulo é um arquivo que decide o que sai. O que leva `export` pode ser importado, e o resto é particular. Prefira o `export` com nome: quem importa usa a mesma palavra, e uma busca acha todos os usos.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Dois arquivos e um terceiro sob demanda",
          code: `// carrinho.js
export function total(itens) {
  return itens.reduce((soma, i) => soma + i.centavos * i.quantidade, 0);
}

// pagina.js
import { total } from "./carrinho.js";

botaoDoMapa.addEventListener("click", async () => {
  const { abrirMapa } = await import("./mapa.js");
  abrirMapa();
});`,
          notes: [
            {
              from: 7,
              text: "Fixo no topo. O navegador busca `carrinho.js` antes de rodar esta página.",
            },
            {
              from: 10,
              text: "`import()` com parênteses busca na hora. O mapa, que é pesado, só baixa para quem pede. O `await` espera ele chegar; a aula de assíncrono abre essa caixa.",
            },
          ],
        },
        {
          k: "texto",
          text: "Duas regras explicam quase toda surpresa. O código do topo de um módulo roda uma vez só, na primeira importação, mesmo que dez arquivos o importem depois. E as importações fixas rodam antes do arquivo que as pede, ainda que você escreva uma linha acima delas.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Importar já fez alguma coisa",
          text: "Se o topo de `precos.js` liga um clique ou escreve no `document`, quem só queria a função de soma ganha isso junto. E o teste, que roda sem página, quebra na linha do `import`. Ponha o efeito dentro de uma função e deixe a página chamar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-fala-primeiro",
            kind: "ordenar",
            level: "pratica",
            title: "Quem fala primeiro?",
            prompt:
              "Cada arquivo escreve uma mensagem no topo. O navegador abre `pagina.js`:\n- `pagina.js` escreve `página começou` na primeira linha e, abaixo dela, importa `precos.js` e `carrinho.js`, nesta ordem\n- `carrinho.js` e `mapa.js` também importam `precos.js`\n- no clique, `pagina.js` faz `await import` do `mapa.js` e chama `abrir()`, que escreve `mapa aberto`\n\nA pessoa clica uma vez. Ponha as mensagens na ordem em que aparecem.",
            items: [
              "tabela de preços carregada",
              "carrinho pronto",
              "página começou",
              "mapa chegou",
              "mapa aberto",
            ],
            hints: [
              "Quem é importado termina antes de quem importa.",
              "`precos.js` é pedido três vezes. Quantas mensagens dele estão na lista?",
            ],
            explain:
              "A página fala em terceiro, embora a mensagem esteja na primeira linha dela. E a tabela de preços carregou uma vez para três pedidos: todos recebem o mesmo módulo, com as mesmas variáveis. Isso ajuda, quando você quer um lugar só para a verdade, e atrapalha, quando dois testes dividem uma variável sem saber.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-caixa-do-sebo",
    kind: "codigo",
    runtime: "js",
    level: "desafio",
    title: "O caixa do sebo",
    prompt:
      'Escreva `fecharCaixa(vendas, cupom, hoje)`. Cada venda tem `id`, `genero`, `centavos` e, às vezes, `quantidade`. O `cupom` tem `percentual` e `validade`, ou é `null`. As datas são textos como `2026-03-09`, que se comparam com `<`.\n1. Cupom com `validade` anterior a `hoje` não é exceção: devolva `{ ok: false, motivo: "cupom vencido" }`. No próprio dia ele ainda vale.\n2. Nos outros casos devolva `{ ok: true, total, porGenero }`.\n3. O leitor às vezes manda a mesma venda duas vezes: cada `id` conta uma vez.\n4. Venda sem `quantidade` vale 1. Quantidade 0 é uma venda cancelada e soma zero.\n5. `total` é a soma em centavos com o desconto do cupom, arredondada para o centavo mais próximo.\n6. `porGenero` é uma lista de pares `[genero, centavos]`, antes do desconto, do maior valor para o menor.\n7. Nada do que a função recebe é alterado.',
    setup: `const __trava = (v) => {
  if (v && typeof v === "object") {
    Object.values(v).forEach(__trava);
    Object.freeze(v);
  }
  return v;
};
const __caixa = (vendas, cupom = null, hoje = "2026-03-09") => {
  const r = fecharCaixa(__trava(vendas), __trava(cupom), hoje);
  return r.ok ? [r.total, r.porGenero] : r.motivo;
};`,
    starter: `function fecharCaixa(vendas, cupom, hoje) {
  let total = 0;
  for (const venda of vendas) {
    total += venda.centavos * venda.quantidade;
  }
  return { ok: true, total, porGenero: [] };
}

const vendas = [
  { id: 1, genero: "samba", centavos: 900, quantidade: 1 },
  { id: 2, genero: "rock", centavos: 10000 },
];
console.log(fecharCaixa(vendas, null, "2026-03-09"));
`,
    solution: `function fecharCaixa(vendas, cupom, hoje) {
  if (cupom && cupom.validade < hoje) {
    return { ok: false, motivo: "cupom vencido" };
  }

  const vistas = new Set();
  const porGenero = new Map();
  let bruto = 0;
  for (const { id, genero, centavos, quantidade = 1 } of vendas) {
    if (vistas.has(id)) continue;
    vistas.add(id);
    const valor = centavos * quantidade;
    bruto += valor;
    porGenero.set(genero, (porGenero.get(genero) ?? 0) + valor);
  }

  const desconto = (bruto * (cupom?.percentual ?? 0)) / 100;
  return {
    ok: true,
    total: Math.round(bruto - desconto),
    porGenero: [...porGenero].toSorted((a, b) => b[1] - a[1]),
  };
}

const vendas = [
  { id: 1, genero: "samba", centavos: 900, quantidade: 1 },
  { id: 2, genero: "rock", centavos: 10000 },
];
console.log(fecharCaixa(vendas, null, "2026-03-09"));
`,
    tests: [
      {
        name: "soma o dia e separa por gênero, do maior para o menor",
        hint: "Nove reais, cem reais e vinte reais: se a ordem sair errada, a comparação está sendo feita como texto.",
        expr: `__caixa([{ id: 1, genero: "samba", centavos: 900, quantidade: 1 }, { id: 2, genero: "rock", centavos: 5000, quantidade: 2 }, { id: 3, genero: "frevo", centavos: 2000, quantidade: 1 }, { id: 4, genero: "samba", centavos: 300, quantidade: 2 }])`,
        expect: `[13500, [["rock", 10000], ["frevo", 2000], ["samba", 1500]]]`,
      },
      {
        name: "a mesma venda lida duas vezes conta uma vez",
        hint: "Que coleção responde se você já viu aquele `id`? Vendas diferentes podem ter o mesmo gênero e o mesmo preço.",
        expr: `__caixa([{ id: 7, genero: "samba", centavos: 1000, quantidade: 1 }, { id: 8, genero: "samba", centavos: 1000, quantidade: 1 }, { id: 7, genero: "samba", centavos: 1000, quantidade: 1 }])`,
        expect: `[2000, [["samba", 2000]]]`,
      },
      {
        name: "sem `quantidade` vale 1, e quantidade 0 soma zero",
        hint: "Dá para distinguir o campo que falta do campo que vale zero?",
        expr: `[__caixa([{ id: 1, genero: "rock", centavos: 700 }])[0], __caixa([{ id: 1, genero: "rock", centavos: 700 }, { id: 2, genero: "rock", centavos: 4000, quantidade: 0 }])[0]]`,
        expect: "[700, 700]",
      },
      {
        name: "o desconto sai do total, com o centavo mais próximo",
        hint: "15% de 5001 deixa 4250,85 centavos. Arredonde uma vez, depois da soma, e não a cada venda. E `porGenero` continua sem desconto.",
        expr: `[__caixa([{ id: 1, genero: "rock", centavos: 5001, quantidade: 1 }], { percentual: 15, validade: "2026-12-31" }), __caixa([{ id: 1, genero: "rock", centavos: 999, quantidade: 1 }], { percentual: 10, validade: "2026-12-31" })[0], __caixa([{ id: 1, genero: "rock", centavos: 1004 }, { id: 2, genero: "samba", centavos: 1004 }, { id: 3, genero: "frevo", centavos: 1004 }], { percentual: 10, validade: "2026-12-31" })[0]]`,
        expect: `[[4251, [["rock", 5001]]], 899, 2711]`,
      },
      {
        name: "cupom vencido volta como valor, e no último dia ainda vale",
        hint: "Compare os textos com `<`. No dia da validade, `validade < hoje` é falso.",
        expr: `[__caixa([{ id: 1, genero: "rock", centavos: 1000, quantidade: 1 }], { percentual: 10, validade: "2026-03-08" }), __caixa([{ id: 1, genero: "rock", centavos: 1000, quantidade: 1 }], { percentual: 10, validade: "2026-03-09" })[0]]`,
        expect: `["cupom vencido", 900]`,
      },
      { name: "dia sem vendas fecha em zero", expr: "__caixa([])", expect: "[0, []]" },
      {
        name: "as vendas recebidas ficam como estavam",
        hint: "As vendas chegam congeladas. Se você preencher a `quantidade` que falta, faça isso numa variável.",
        expr: `(() => { const v = [{ id: 1, genero: "samba", centavos: 100 }, { id: 2, genero: "rock", centavos: 900 }]; const antes = JSON.stringify(v); __caixa(v); return JSON.stringify(v) === antes; })()`,
        expect: "true",
      },
    ],
    hints: [
      "Resolva o cupom vencido na primeira linha. Depois, um `for...of` só dá conta da soma, dos repetidos e dos gêneros.",
      "Um `Set` para os `id` já vistos e um `Map` para somar por gênero. No fim, espalhe o `Map` numa lista e ordene pelo segundo valor de cada par.",
      "`for (const { id, genero, centavos, quantidade = 1 } of vendas)` cuida da quantidade ausente e respeita o zero.",
    ],
    explain:
      "Você juntou a aula inteira: ausência diferente de zero, centavos inteiros com um arredondamento, `Set` e `Map` no papel de cada um, ordenação numérica numa cópia e falha esperada como valor. Peça agora a mesma função a uma IA e rode estes sete casos na versão dela. O que costuma falhar é a quantidade zero e o último dia do cupom.",
  },
  recap: [
    "Valor simples se copia. Objeto e array se compartilham, e mudar um campo atravessa a função que recebeu.",
    "`||` troca também o zero e o texto vazio. `??` só troca `null` e `undefined`.",
    "Dinheiro em centavos inteiros, um arredondamento só, e `Intl` com `pt-BR` e fuso declarados.",
    "A função guarda a variável, e não o valor daquele momento. Função pura recebe até o relógio por parâmetro.",
    "`sort` altera e compara como texto. `toSorted` com comparação devolve outra lista. Para mudar no fundo, copie cada nível do caminho.",
    "Falha esperada volta como valor, `cause` guarda a origem, e `catch` vazio some com a prova.",
  ],
};
