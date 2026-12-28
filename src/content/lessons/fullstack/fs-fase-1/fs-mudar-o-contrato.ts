import type { Lesson } from "@/domain/lesson";

const V1 = `const V1 = {
  pede: {
    apto: { tipo: "texto", obrigatorio: true },
    maquina: { tipo: "inteiro", obrigatorio: true },
    observacao: { tipo: "texto", obrigatorio: false },
  },
  devolve: { id: "texto", maquina: "inteiro", inicio: "texto" },
};
`;

const REGISTRO = `const registro = [
  { dia: "2027-03-18", versao: "41", campos: ["apto", "maquina"] },
  { dia: "2027-03-18", versao: "42", campos: ["apto", "maquinaId"] },
  { dia: "2027-03-18", versao: "41", campos: ["apto", "maquina"] },
  { dia: "2027-03-19", versao: "42", campos: ["apto", "maquinaId"] },
];
`;

export const lesson: Lesson = {
  topicId: "fs-mudar-o-contrato",
  opening:
    "Você troca `maquina` por `maquinaId`, porque agora a máquina tem uma ficha própria. Muda a tela e o servidor no mesmo commit, publica os dois juntos, testa: perfeito. À noite, a moradora do 42 reclama que não consegue reservar. No seu computador funciona, no do síndico também. A página dela está aberta desde ontem. O que está rodando no aparelho dela?",
  goal: "No fim você troca um nome no contrato sem derrubar nenhuma aba aberta, sabe por uma contagem quando tirar o antigo, e tem uma função que barra a quebra antes de ela ser publicada.",
  chapters: [
    {
      id: "a-tela-de-ontem",
      title: "A tela de ontem",
      covers: ["fs-mudar-o-contrato--tela-de-ontem"],
      blocks: [
        {
          k: "texto",
          text: "No aparelho dela está rodando o seu código de ontem. Publicar põe arquivos novos no servidor e não recarrega a página de ninguém. A aba aberta segue com o JavaScript que recebeu, e vai mandar `maquina` até que alguém aperte o botão de atualizar. Num aplicativo instalado, isso pode levar meses.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-aba-aberta-desde-ontem",
            kind: "prever",
            lang: "js",
            level: "aquecimento",
            title: "A aba aberta desde ontem",
            prompt:
              "O servidor de hoje trocou um nome e passou a contar a duração em minutos, e não mais em horas. A tela é a de ontem. Escreva as três linhas que a moradora vê.",
            code: '// resposta do servidor de hoje\nconst reserva = { id: "7", maquinaId: 2, duracao: 90 };\n\n// código da tela de ontem\nconsole.log("Reserva " + reserva.id);\nconsole.log("Máquina " + reserva.maquina);\nconsole.log("Dura " + reserva.duracao + " horas");',
            accept: ["Reserva 7\nMáquina undefined\nDura 90 horas"],
            hints: [
              "Ler um campo que não existe não dá erro em JavaScript. O que devolve?",
              "A tela de ontem não sabe que a unidade mudou.",
            ],
            explain:
              "Nenhum erro no console, nenhum 500 no registro. A linha da máquina ao menos parece quebrada. A da duração é pior, porque está escrita com toda a confiança: o nome continuou, o tipo continuou, e o sentido mudou. É a quebra que nenhum programa acha sozinho.",
          },
        },
        {
          k: "diagrama",
          caption: "A aba guarda o programa de ontem. O servidor mudou no meio da conversa.",
          diagram: {
            type: "sequencia",
            actors: ["Aba do 42", "Servidor"],
            messages: [
              { from: 0, to: 1, label: "ontem: abre a página" },
              { from: 1, to: 0, label: "tela que usa maquina" },
              { from: 0, to: 1, label: "hoje: reserva com maquina" },
              { from: 1, to: 0, label: "422: falta maquinaId", dashed: true },
            ],
          },
        },
        {
          k: "texto",
          text: "O contrário também acontece. Se você tem dois servidores e publica num de cada vez, por alguns minutos a tela nova conversa com o servidor velho. Então a regra não é publicar tudo junto. É garantir que versões vizinhas se entendam, em qualquer combinação.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Peça para atualizar a página",
          text: "Resolve para quem pergunta. Os outros tentam três vezes, desistem e lavam a roupa em outro lugar. E quem estava no meio de um formulário perde o que digitou. O servidor novo entender a tela velha custa a você algumas linhas, por alguns dias.",
        },
      ],
    },
    {
      id: "o-que-quebra-e-para-quem",
      title: "O que quebra, e para quem",
      covers: [
        "fs-mudar-o-contrato--o-que-quebra-na-resposta",
        "fs-mudar-o-contrato--o-que-quebra-no-pedido",
      ],
      blocks: [
        {
          k: "texto",
          text: "Nem toda mudança quebra. Para saber, pergunte quem está desatualizado: é sempre a tela velha. Na resposta, ela lê. Se algo que ela lia sumiu, mudou de tipo ou de sentido, quebrou. Se apareceu um campo a mais, ela nem percebe.",
        },
        {
          k: "texto",
          text: "No pedido, ela escreve, e a conta se inverte. O servidor pode aceitar mais do que aceitava, porque ela continua mandando o de sempre. O que ele não pode é exigir mais: um campo novo obrigatório, uma faixa mais apertada, um valor que deixou de valer. Ela não tem como saber.",
        },
        {
          k: "tabela",
          caption: "A mesma mudança, dos dois lados",
          head: ["O que mudou", "Na resposta, que a tela lê", "No pedido, que a tela escreve"],
          rows: [
            ["Campo novo", "Seguro", "Seguro só se for opcional"],
            ["Campo que saiu", "Quebra", "Seguro, se o servidor ignorar o que sobrar"],
            ["Outro tipo", "Quebra", "Quebra"],
            ["Mesmo nome, outro sentido", "Quebra sem avisar", "Quebra sem avisar"],
          ],
        },
        {
          k: "texto",
          text: "Falta na tabela um caso discreto: o campo que sempre vinha e agora pode faltar. `observacao` era sempre um texto, e passa a vir `null` quando não há recado. O nome é o mesmo, e a tela que chamava `trim()` nela cai na primeira reserva sem recado. Para quem lê, poder faltar é quase o mesmo que sumir.",
        },
        {
          k: "texto",
          text: "O primeiro quadradinho tem uma condição: a tela precisa ignorar o que não conhece. Se ela confere a resposta com `z.strictObject`, o seu acréscimo inocente derruba a página. Recusar o desconhecido faz sentido no pedido que o servidor recebe. Na resposta que a tela lê, use `z.object`, que descarta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-deixa-a-tela-velha-na-mao",
            kind: "quiz",
            level: "pratica",
            title: "Quem deixa a tela velha na mão?",
            prompt:
              "Sete mudanças esperam na fila para o sábado. A tela de ontem continua aberta em vários apartamentos. Marque todas as que quebram para ela.",
            options: [
              {
                text: "A resposta ganha `fim`, ao lado de `inicio`.",
                correct: false,
                feedback: "Ela lê o que conhece e segue.",
              },
              {
                text: "O pedido passa a exigir `bloco`, porque o prédio ganhou uma segunda torre.",
                correct: true,
                feedback: "Ela não manda, e toda reserva volta com 422.",
              },
              {
                text: "`id` passa de número para texto na resposta.",
                correct: true,
                feedback: "Se ela procura com `r.id === 7`, nunca mais acha.",
              },
              {
                text: "`observacao`, no pedido, deixa de ser obrigatória.",
                correct: false,
                feedback: "Pedir menos é seguro. Ela continua mandando.",
              },
              {
                text: "A reserva mínima, que era de 30 minutos, passa a ser de 60.",
                correct: true,
                feedback:
                  "O formato é igual, e a tela ainda oferece meia hora. A faixa apertou, e ela não sabe.",
              },
              {
                text: "`centavos` passa a trazer o preço da lavagem inteira, e não o da hora.",
                correct: true,
                feedback:
                  "Mudou o sentido com o mesmo nome. A tela multiplica pelas horas, e uma lavagem de duas horas aparece pelo dobro.",
              },
              {
                text: "O servidor passa a aceitar reserva também aos domingos.",
                correct: false,
                feedback: "Aceita mais do que antes. A tela velha só não oferece.",
              },
            ],
            hints: [
              "Separe as que mexem na resposta das que mexem no pedido, e use a tabela.",
              "São quatro. Duas delas não mudam nome nem tipo de nada.",
            ],
            explain:
              "Para o preço, a saída é um nome novo, como `centavosTotal`, ao lado do antigo. Para a reserva mínima, não há nome que resolva: aceite os 30 minutos das telas velhas por uns dias, ou recuse com uma frase que explique. As duas são decisões, e o que não vale é descobrir depois.",
          },
        },
      ],
    },
    {
      id: "o-valor-que-ainda-nao-existe",
      title: "O valor que ainda não existe",
      covers: ["fs-mudar-o-contrato--lista-de-opcoes", "fs-mudar-o-contrato--nome-morto"],
      blocks: [
        {
          k: "texto",
          text: "Há um acréscimo que quebra. A situação da máquina podia ser `livre`, `em-uso` ou `quebrada`. O síndico inventa `em-limpeza`. O campo é o mesmo, o tipo é o mesmo, e a tela antiga recebe uma palavra que nunca viu.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Duas telas diante de uma palavra nova",
          code: 'const rotulos = { livre: "Livre", "em-uso": "Em uso", quebrada: "Em conserto" };\n\nconst apressada = (s) => rotulos[s];\nconst prudente = (s) => rotulos[s] ?? "Indisponível agora";\n\nconsole.log(apressada("em-limpeza"));\nconsole.log(prudente("em-limpeza"));',
          output: "undefined\nIndisponível agora",
          notes: [
            { from: 3, text: "Funciona com os três valores que existem hoje." },
            {
              from: 4,
              text: "Tem resposta para o que ainda vai ser inventado. O rótulo não diz tudo, e não mente.",
            },
          ],
        },
        {
          k: "texto",
          text: "Combine isso no primeiro dia, e escreva no contrato: valor desconhecido se mostra com um rótulo neutro. Depois teste com uma palavra absurda. Quem deixa para o dia da mudança descobre que as telas rígidas já estão espalhadas, e que o conserto delas também depende de alguém recarregar a página.",
        },
        {
          k: "texto",
          text: "O outro lado dessa moeda são os nomes que saem. Tirado do contrato, o nome parece livre para um uso novo. Só que ninguém recolheu os programas que o liam. Eles continuam por aí, com a ideia antiga, e vão encontrar a palavra que conhecem.",
        },
        {
          k: "pense",
          question:
            "Há dois anos a resposta tinha `tipo`, que dizia lavadora ou secadora. O campo foi tirado. Hoje você quer guardar se a reserva é avulsa ou semanal. `tipo` está livre. Dá para usar?",
          answer:
            "Não. Uma tela esquecida, ou um programa que alguém fez e abandonou, ainda pode ler `tipo` do jeito antigo e tratar uma reserva semanal como secadora, sem erro nenhum. Nome que saiu fica morto. Escolha outro, como `repeticao`. Quem projeta formatos leva isso a sério: o guia do Protocol Buffers, usado para trocar dados entre servidores, manda reservar o número de um campo apagado, e permite reservar também o nome.",
        },
      ],
    },
    {
      id: "tres-publicacoes",
      title: "Três publicações",
      covers: ["fs-mudar-o-contrato--tres-passos"],
      blocks: [
        {
          k: "texto",
          text: "Voltemos a `maquina` e `maquinaId`. A troca segura tem três passos, e cada um vai ao ar sozinho. Ampliar: o servidor entende os dois nomes e devolve os dois. Migrar: as telas passam a usar o novo. Reduzir: o servidor esquece o antigo. No site de Martin Fowler, um artigo curto descreve esse caminho com o nome de mudança paralela.",
        },
        {
          k: "diagrama",
          caption:
            "Em cada momento, a tela velha e a nova funcionam. Só o último passo fecha a porta.",
          diagram: {
            type: "linha-do-tempo",
            events: [
              { label: "Hoje", text: "O servidor só conhece `maquina`. As telas também." },
              {
                label: "Ampliar",
                text: "O servidor aceita e devolve os dois. Nenhuma tela mudou.",
              },
              {
                label: "Migrar",
                text: "A tela nova usa `maquinaId`. As abas velhas seguem com `maquina`.",
              },
              { label: "Reduzir", text: "Ninguém mais usa `maquina`. O servidor esquece o nome." },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "entenda-os-dois-nomes",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Entenda os dois nomes",
            prompt:
              "Escreva o passo de ampliar. Por dentro, o servidor já usa só `maquinaId`.\n\n`aceitar(corpo)` recebe o pedido e devolve um objeto novo para o miolo:\n- a máquina sai em `maquinaId`, tenha chegado com um nome ou com o outro;\n- se vierem os dois, vale `maquinaId`;\n- `maquina` não segue adiante;\n- se nenhum veio, `maquinaId` não aparece, e a conferência seguinte recusa;\n- os outros campos passam sem mudança.\n\n`devolver(reserva)` recebe a reserva de dentro, com `maquinaId`, e devolve um objeto novo para a tela, com o mesmo valor nos dois nomes e o resto igual.\n\nNenhuma das duas altera o que recebeu.",
            starter: `function aceitar(corpo) {
  return { ...corpo, maquinaId: corpo.maquina };
}

function devolver(reserva) {
  return reserva;
}

console.log(aceitar({ apto: "42", maquina: 2 }));
console.log(aceitar({ apto: "31", maquinaId: 1 }));
console.log(devolver({ id: "7", apto: "42", maquinaId: 2 }));
`,
            solution: `function aceitar(corpo) {
  const limpo = { ...corpo };
  delete limpo.maquina;
  const valor = corpo.maquinaId ?? corpo.maquina;
  if (valor !== undefined) limpo.maquinaId = valor;
  return limpo;
}

function devolver(reserva) {
  return { ...reserva, maquina: reserva.maquinaId };
}

console.log(aceitar({ apto: "42", maquina: 2 }));
console.log(aceitar({ apto: "31", maquinaId: 1 }));
console.log(devolver({ id: "7", apto: "42", maquinaId: 2 }));
`,
            tests: [
              {
                name: "a tela velha é entendida",
                expr: '[aceitar({ apto: "42", maquina: 2 })].map((r) => [r?.apto, r?.maquinaId])[0]',
                expect: '["42",2]',
              },
              {
                name: "a tela nova também",
                hint: "Procure `maquinaId` primeiro. `??` passa para o outro quando ele não veio.",
                expr: '[aceitar({ apto: "31", maquinaId: 1 })].map((r) => [r?.apto, r?.maquinaId])[0]',
                expect: '["31",1]',
              },
              {
                name: "com os dois, vale o novo",
                expr: "aceitar({ maquina: 3, maquinaId: 1 })?.maquinaId",
                expect: "1",
              },
              {
                name: "o nome antigo não chega ao miolo",
                hint: "`delete limpo.maquina`, na cópia.",
                expr: '[aceitar({ apto: "42", maquina: 2 }), aceitar({ maquina: 3, maquinaId: 1 })].map((r) => "maquina" in r)',
                expect: "[false,false]",
              },
              {
                name: "sem nenhum dos dois, o campo não aparece",
                hint: "Só crie `maquinaId` se houver um valor para ele.",
                expr: '[aceitar({ apto: "42" })].map((r) => ["maquinaId" in r, r.apto])[0]',
                expect: '[false,"42"]',
              },
              {
                name: "a resposta traz os dois nomes, e o resto igual",
                expr: '[devolver({ id: "7", apto: "42", maquinaId: 2, inicio: "x" })].map((r) => [r?.id, r?.apto, r?.maquina, r?.maquinaId, r?.inicio])[0]',
                expect: '["7","42",2,2,"x"]',
              },
              {
                name: "o que as duas receberam continua igual",
                hint: "Copie com `{ ...corpo }` antes de mexer.",
                expr: '(() => { const a = { apto: "42", maquina: 2 }; const b = { id: "7", maquinaId: 2 }; aceitar(a); devolver(b); return [Object.keys(a).sort(), Object.keys(b).sort()]; })()',
                expect: '[["apto","maquina"],["id","maquinaId"]]',
              },
            ],
            hints: [
              "`devolver` cabe numa linha: espalhe a reserva e acrescente `maquina`.",
              "Em `aceitar`, comece por uma cópia, tire dela o nome antigo e decida o valor com `corpo.maquinaId ?? corpo.maquina`.",
              "`undefined` guardado num campo ainda faz o campo existir. Ponha um `if` antes.",
            ],
            explain:
              "Repare em como é pequeno. A convivência mora em duas funções, na porta de entrada e na de saída, e o miolo só conhece um nome. No dia de reduzir, você apaga as duas, e nada mais no servidor precisa mudar.",
          },
        },
        {
          k: "texto",
          text: "No contrato, enquanto os dois convivem, nenhum pode ser obrigatório: cada tela manda só um. Quem garante que um deles veio é uma regra do servidor, um `refine`, como a do fim depois do começo. E cada passo se desfaz sozinho. Se a tela nova der problema, volte só a tela, porque o servidor continua entendendo a velha.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "O esquema durante a convivência",
          code: 'const NovaReserva = z\n  .object({\n    apto: z.string().trim().min(1, "diga o apartamento"),\n    maquina: z.number().int().optional(),\n    maquinaId: z.number().int().optional(),\n  })\n  .refine((r) => r.maquinaId !== undefined || r.maquina !== undefined, {\n    path: ["maquinaId"],\n    error: "escolha a máquina",\n  });',
          notes: [
            { from: 4, to: 5, text: "Os dois opcionais, porque cada tela manda um." },
            {
              from: 7,
              text: "Sem nenhum dos dois, a recusa sai no nome novo. A tela velha não conhece essa chave, e por isso a frase dela vai para o aviso geral, como você combinou na aula dos erros.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Guarde uma aba velha",
          text: "Antes de publicar, abra a sua página numa aba e deixe lá. Publique. Volte a ela sem recarregar e faça o dia inteiro de um morador: ver a lista, reservar, levar uma recusa, cancelar. São dois minutos, e nenhum outro ensaio se parece tanto com o que vai acontecer.",
        },
        {
          k: "texto",
          text: "Você vai ouvir uma alternativa: criar `/v2/reservas` e deixar o endereço antigo como está. Serve para uma mudança grande, em que quase nada se aproveita. O preço é manter dois sistemas, com dois conjuntos de testes, e corrigir cada defeito duas vezes, até alguém desligar o primeiro. Para trocar um nome, as duas funções pequenas saem mais em conta. E o dia de desligar chega do mesmo jeito.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-troca-inteira-em-ordem",
            kind: "ordenar",
            level: "pratica",
            title: "A troca inteira, em ordem",
            prompt:
              "Ponha em ordem o que você faz, da primeira publicação à última, sem que nenhuma aba aberta pare de funcionar.",
            items: [
              "Publicar o servidor que aceita e devolve os dois nomes",
              "Publicar a tela que manda e lê só `maquinaId`",
              "Acompanhar no registro os pedidos que ainda trazem `maquina`",
              "Ver a contagem ficar em zero durante um período combinado",
              "Publicar o servidor sem o nome antigo",
              "Anotar `maquina` na lista de nomes que não voltam",
            ],
            hints: [
              "Se a tela nova for ao ar primeiro, quem vai entender o `maquinaId` dela?",
              "A contagem só começa a cair depois que existe uma tela que não usa o nome antigo.",
            ],
            explain:
              "Entre o segundo passo e o quinto podem passar dias ou meses, e tudo bem: a convivência custa duas funções pequenas. O perigo é o outro, o de nunca chegar ao quinto e acumular nomes velhos que ninguém tem coragem de tirar. Para isso serve a contagem.",
          },
        },
      ],
    },
    {
      id: "contar-antes-de-tirar",
      title: "Contar antes de tirar",
      covers: [
        "fs-mudar-o-contrato--medir-antes-de-tirar",
        "fs-mudar-o-contrato--anunciar-a-saida",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando dá para tirar? Já faz tempo não é uma resposta. A resposta está no registro: em cada pedido, anote que nomes vieram e qual é a versão da tela, que ela pode informar num cabeçalho seu. Só os nomes dos campos, nunca os valores, porque a contagem não precisa saber quem reservou o quê.",
        },
        {
          k: "texto",
          text: "A versão da tela é um número que você grava no código a cada publicação e que segue em todo pedido. Com ela, a contagem conta uma história: ontem, quarenta pedidos da 41 e dez da 42; hoje, três da 41. As abas velhas estão se fechando sozinhas, e você vê o fim chegar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantos-ainda-usam",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Quantos ainda usam?",
            prompt:
              "Escreva `usoPorDia(registro, nome)`. Cada linha do registro tem `dia`, `versao` e `campos`, a lista de nomes que vieram no pedido. Ela devolve um objeto com uma entrada para cada dia que aparece no registro, e nela quantos pedidos daquele dia trouxeram o campo `nome`.\n\nDia que teve pedidos, e nenhum com o nome, aparece com 0. Assim você distingue ninguém usou de ninguém apareceu. Registro vazio devolve `{}`.",
            starter: `${REGISTRO}
function usoPorDia(registro, nome) {
  return registro.length;
}

console.log(usoPorDia(registro, "maquina"));
`,
            solution: `${REGISTRO}
function usoPorDia(registro, nome) {
  const conta = {};
  for (const linha of registro) {
    const ate = conta[linha.dia] ?? 0;
    conta[linha.dia] = linha.campos.includes(nome) ? ate + 1 : ate;
  }
  return conta;
}

console.log(usoPorDia(registro, "maquina"));
`,
            tests: [
              {
                name: "conta por dia, e o dia sem uso aparece com 0",
                hint: "Crie a entrada do dia mesmo quando o nome não veio.",
                expr: 'Object.entries(usoPorDia(registro, "maquina")).sort()',
                expect: '[["2027-03-18",2],["2027-03-19",0]]',
              },
              {
                name: "serve para outro nome",
                hint: "Use o `nome` que a função recebeu.",
                expr: 'Object.entries(usoPorDia(registro, "maquinaId")).sort()',
                expect: '[["2027-03-18",1],["2027-03-19",1]]',
              },
              {
                name: "`maquinaId` não conta como `maquina`",
                hint: "`campos` é uma lista. `includes` numa lista compara o nome inteiro; num texto, acha pedaços.",
                expr: 'Object.values(usoPorDia([{ dia: "d", versao: "42", campos: ["maquinaId", "outraMaquina"] }], "maquina"))',
                expect: "[0]",
              },
              {
                name: "um pedido com os dois nomes conta uma vez para cada",
                expr: '["maquina", "maquinaId"].map((n) => usoPorDia([{ dia: "d", versao: "42", campos: ["maquina", "maquinaId"] }], n)?.d)',
                expect: "[1,1]",
              },
              {
                name: "registro vazio devolve um objeto vazio",
                expr: 'Object.keys(usoPorDia([], "maquina") ?? { x: 1 })',
                expect: "[]",
              },
            ],
            hints: [
              "Comece com `const conta = {};` e use `conta[linha.dia]` para ler e escrever a entrada do dia.",
              "Na primeira vez que um dia aparece, ainda não há número: `conta[linha.dia] ?? 0`.",
              "`linha.campos.includes(nome)` responde se o pedido trouxe o nome.",
            ],
            explain:
              "Agrupe também por `versao` e você descobre se são muitas abas velhas ou um programa só, que ninguém atualizou. No segundo caso, a solução não é esperar: é achar o dono e conversar.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "ja-da-para-tirar",
            kind: "quiz",
            level: "pratica",
            title: "Já dá para tirar?",
            prompt:
              "Há dez dias a contagem de `maquina` está em zero. O zelador tem um programa antigo que fecha as contas da lavanderia no último dia de cada mês, e hoje é dia 20. O que você faz?",
            options: [
              {
                text: "Espera passar o fechamento do mês e olha a contagem de novo.",
                correct: true,
                feedback:
                  "O período precisa cobrir quem usa pouco. Um programa mensal só aparece no registro uma vez por mês.",
              },
              {
                text: "Tira hoje, porque dez dias de zero são mais que suficientes.",
                correct: false,
                feedback:
                  "São, para as abas dos moradores. No dia 31 o fechamento falha, e quem descobre é o síndico.",
              },
              {
                text: "Tira hoje e deixa o servidor pronto para voltar atrás.",
                correct: false,
                feedback:
                  "Voltar atrás é bom de ter. Mas o defeito só apareceria daqui a onze dias, longe da mudança que o causou.",
              },
              {
                text: "Não tira nunca, já que manter os dois nomes não custa nada.",
                correct: false,
                feedback:
                  "Custa um pouco em cada mudança seguinte, e alguém novo vai usar o nome errado.",
              },
            ],
            hints: [
              "Quem usa o nome antigo com menos frequência?",
              "O que a contagem de dez dias não teve chance de ver?",
            ],
            explain:
              "Zero é um bom motivo quando o período é maior que o intervalo do usuário mais raro. E, já que você sabe que o programa do zelador existe, não dependa do registro: avise. A contagem mostra os que você não conhece.",
          },
        },
        {
          k: "texto",
          text: "Quando sai um endereço inteiro, e há programas de outras pessoas do outro lado, existem dois cabeçalhos para anunciar. `Deprecation`, da RFC 9745, diz desde quando o endereço não é mais recomendado. A data vai em segundos contados desde 1970, com um `@` na frente. `Sunset`, da RFC 8594, diz a partir de quando ele pode parar de responder, com a data por extenso. A segunda não pode ser anterior à primeira.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "anuncie-a-saida",
            kind: "lacunas",
            lang: "http",
            level: "pratica",
            title: "Anuncie a saída",
            prompt:
              "`GET /agenda` vai dar lugar a `GET /reservas`. Ele deixa de ser recomendado em 1º de janeiro de 2027, à meia-noite em UTC, que são 1798761600 segundos desde 1970. Pode ser desligado no fim de 30 de junho de 2027. Complete a resposta, que continua funcionando até lá.",
            template:
              'HTTP/1.1 {{1}} OK\nContent-Type: application/json\n{{2}}: {{3}}\n{{4}}: Wed, 30 {{5}} 2027 23:59:59 GMT\n\n[{ "id": "7", "apto": "31" }]',
            blanks: [
              { accept: ["200"] },
              { accept: ["Deprecation"], ignoreCase: true },
              { accept: ["@1798761600"] },
              { accept: ["Sunset"], ignoreCase: true },
              { accept: ["Jun"] },
            ],
            hints: [
              "O endereço ainda responde como sempre. O código da resposta não muda.",
              "O primeiro cabeçalho é o que leva a data em segundos, com o sinal na frente.",
              "O mês vai em inglês, com três letras.",
            ],
            explain:
              "São avisos, e nada desliga sozinho na data. Quem desliga é você, e o programa do outro lado talvez nunca olhe cabeçalhos. Mande também uma mensagem para quem cuida dele, escreva no registro de mudanças, e confira a contagem antes de apertar o botão.",
          },
        },
      ],
    },
    {
      id: "o-teste-que-segura-a-mao",
      title: "O teste que segura a mão",
      covers: ["fs-mudar-o-contrato--comparar-contratos"],
      blocks: [
        {
          k: "texto",
          text: "Tudo isso depende de alguém lembrar, numa sexta à tarde, que tirar um campo quebra. Melhor não depender. Guarde no repositório o contrato que está publicado. A cada commit, um teste compara o novo com ele e lista as quebras: o que sumiu da resposta, o que mudou de tipo, o que passou a ser exigido.",
        },
        {
          k: "texto",
          text: "Compare com o que está no ar, e não com o commit anterior. Se três commits pequenos tiram um campo aos poucos, cada um parece inocente perto do vizinho. O morador vai sentir a soma. Por isso o arquivo guardado só é trocado no momento da publicação.",
        },
        {
          k: "texto",
          text: "O teste não proíbe. Reduzir é uma quebra, e uma quebra desejada. Ele para o commit e obriga alguém a escrever que sabe o que está fazendo, com a contagem em zero ao lado. A diferença entre a decisão e o acidente é essa pausa.",
        },
        {
          k: "texto",
          text: "Ele também não vê tudo. A duração que trocou horas por minutos tem o mesmo nome e o mesmo tipo, e passa. Contra essa só há o costume: sentido novo pede nome novo, e a unidade vai no nome, como `minutos`. No desafio, os contratos estão num formato resumido, para você cuidar só da comparação.",
        },
      ],
    },
  ],
  challenge: {
    id: "o-que-quebra-entre-dois-contratos",
    kind: "codigo",
    runtime: "js",
    level: "desafio",
    title: "O que quebra entre dois contratos",
    prompt:
      'Escreva `quebras(antes, depois)`. Um contrato tem `pede`, com `{ tipo, obrigatorio }` para cada campo do pedido, e `devolve`, com o tipo de cada campo da resposta. Ela devolve uma lista de `{ onde, campo, motivo }`, em qualquer ordem:\n- `onde: "resposta"`: motivo `"sumiu"` para o campo que saiu, e `"tipo"` para o que mudou de tipo;\n- `onde: "pedido"`: motivo `"exigido"` para o campo que passou a ser obrigatório, seja novo ou antigo, e `"tipo"` para o que mudou de tipo;\n- o mesmo campo pode ter dois motivos, um em cada item da lista;\n- o que não quebra a tela velha fica de fora, inclusive campo que saiu do pedido.\n\nSem quebra nenhuma, devolve `[]`.',
    starter: `${V1}
function quebras(antes, depois) {
  if (JSON.stringify(antes) === JSON.stringify(depois)) return [];
  return [{ onde: "resposta", campo: "?", motivo: "mudou" }];
}

const semMaquina = { ...V1, devolve: { id: "texto", inicio: "texto" } };
console.log(quebras(V1, V1));
console.log(quebras(V1, semMaquina));
`,
    solution: `${V1}
function quebras(antes, depois) {
  const lista = [];

  for (const [campo, tipo] of Object.entries(antes.devolve)) {
    if (!Object.hasOwn(depois.devolve, campo)) {
      lista.push({ onde: "resposta", campo, motivo: "sumiu" });
    } else if (depois.devolve[campo] !== tipo) {
      lista.push({ onde: "resposta", campo, motivo: "tipo" });
    }
  }

  for (const [campo, novo] of Object.entries(depois.pede)) {
    const velho = antes.pede[campo];
    if (novo.obrigatorio && !velho?.obrigatorio) {
      lista.push({ onde: "pedido", campo, motivo: "exigido" });
    }
    if (velho && velho.tipo !== novo.tipo) {
      lista.push({ onde: "pedido", campo, motivo: "tipo" });
    }
  }

  return lista;
}

const semMaquina = { ...V1, devolve: { id: "texto", inicio: "texto" } };
console.log(quebras(V1, V1));
console.log(quebras(V1, semMaquina));
`,
    tests: [
      {
        name: "contrato igual, ou só com acréscimos, não quebra",
        hint: "Campo novo na resposta e campo novo opcional no pedido são seguros.",
        expr: 'JSON.stringify([quebras(V1, V1), quebras(V1, { pede: { ...V1.pede, cor: { tipo: "texto", obrigatorio: false } }, devolve: { ...V1.devolve, fim: "texto" } })])',
        expect: '"[[],[]]"',
      },
      {
        name: "campo que sumiu da resposta",
        hint: "Percorra o `devolve` de antes e procure cada campo no de depois.",
        expr: 'quebras(V1, { ...V1, devolve: { id: "texto" } }).map((q) => [q.onde, q.campo, q.motivo].join(" ")).sort()',
        expect: '["resposta inicio sumiu","resposta maquina sumiu"]',
      },
      {
        name: "campo novo e obrigatório no pedido",
        hint: "Aqui o laço é ao contrário: percorra o `pede` de depois.",
        expr: 'quebras(V1, { ...V1, pede: { ...V1.pede, bloco: { tipo: "texto", obrigatorio: true } } }).map((q) => [q.onde, q.campo, q.motivo].join(" "))',
        expect: '["pedido bloco exigido"]',
      },
      {
        name: "opcional que virou obrigatório quebra, e o contrário não",
        hint: "Compare o `obrigatorio` de antes com o de depois. Só um dos sentidos quebra.",
        expr: '[{ observacao: { tipo: "texto", obrigatorio: true } }, { apto: { tipo: "texto", obrigatorio: false } }].map((p) => quebras(V1, { ...V1, pede: { ...V1.pede, ...p } }).map((q) => [q.onde, q.campo, q.motivo].join(" ")))',
        expect: '[["pedido observacao exigido"],[]]',
      },
      {
        name: "tipo trocado dos dois lados",
        expr: 'quebras(V1, { pede: { ...V1.pede, maquina: { tipo: "texto", obrigatorio: true } }, devolve: { ...V1.devolve, id: "inteiro" } }).map((q) => [q.onde, q.campo, q.motivo].join(" ")).sort()',
        expect: '["pedido maquina tipo","resposta id tipo"]',
      },
      {
        name: "um campo pode quebrar por dois motivos",
        hint: "São duas perguntas separadas. Um `else` entre elas esconde a segunda.",
        expr: 'quebras(V1, { ...V1, pede: { ...V1.pede, observacao: { tipo: "inteiro", obrigatorio: true } } }).map((q) => [q.onde, q.campo, q.motivo].join(" ")).sort()',
        expect: '["pedido observacao exigido","pedido observacao tipo"]',
      },
      {
        name: "campo que saiu do pedido não conta",
        expr: 'JSON.stringify(quebras(V1, { ...V1, pede: { apto: { tipo: "texto", obrigatorio: true } } }))',
        expect: '"[]"',
      },
      {
        name: "ampliar passa, e pular direto para o fim é barrado",
        expr: '(() => { const m = { tipo: "inteiro", obrigatorio: false }; const ampliado = { pede: { ...V1.pede, maquina: m, maquinaId: m }, devolve: { ...V1.devolve, maquinaId: "inteiro" } }; const direto = { pede: { apto: V1.pede.apto, maquinaId: { tipo: "inteiro", obrigatorio: true } }, devolve: { id: "texto", maquinaId: "inteiro", inicio: "texto" } }; return [ampliado, direto].map((d) => quebras(V1, d).map((q) => q.campo + " " + q.motivo).sort()); })()',
        expect: '[[],["maquina sumiu","maquinaId exigido"]]',
      },
    ],
    hints: [
      "São dois laços independentes. No da resposta, quem manda é o contrato de antes. No do pedido, o de depois.",
      "Num campo novo do pedido, `antes.pede[campo]` não existe. `velho?.obrigatorio` lê sem cair.",
      "Para o tipo no pedido, pergunte primeiro se o campo existia: `if (velho && velho.tipo !== novo.tipo)`.",
    ],
    explain:
      "O último teste conta a história da aula. Ampliar passa sem uma reclamação, e o commit da abertura, que trocou tudo de uma vez, volta com dois motivos. A moradora do 42 não precisaria telefonar. No seu projeto, a função lê o `openapi.json` publicado e o recém-gerado. E, quando a quebra for de propósito, deixe escrito no commit quanto deu a contagem.",
  },
  recap: [
    "Publicar não recarrega a página de ninguém: há sempre uma tela de ontem em uso.",
    "Na resposta, quebra tirar ou mudar. No pedido, quebra exigir mais.",
    "Valor desconhecido ganha rótulo neutro, e nome aposentado não volta.",
    "Ampliar, migrar, reduzir: três publicações, cada uma reversível.",
    "Tire quando a contagem ficar em zero por um período que cubra quem usa pouco.",
    "Um teste que compara os contratos transforma acidente em decisão.",
  ],
};
