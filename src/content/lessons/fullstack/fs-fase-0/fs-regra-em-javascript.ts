import type { Lesson } from "@/domain/lesson";

const CRUZA = `function cruza(a, b) {
  return a.inicio < b.fim && a.fim > b.inicio;
}
`;

export const lesson: Lesson = {
  topicId: "fs-regra-em-javascript",
  opening:
    "Leo está com a máquina 1 das 8 às 12. Bia pede a mesma máquina, das 9 às 10. O programa compara os inícios, vê 8 de um lado e 9 do outro, conclui que são diferentes e responde que pode. Às 9 da manhã há dois cestos na frente de uma porta. O síndico teria visto o choque no olho. Como se escreve esse olhar?",
  goal: "No fim você escreve sozinho a função que recebe as reservas do dia e um pedido novo, vindo de um formulário, e responde se ele pode entrar e, se não pode, por causa de quem.",
  chapters: [
    {
      id: "do-bilhete-ao-dado",
      title: "Do bilhete ao dado",
      covers: [
        "fs-regra-em-javascript--valor-e-variavel",
        "fs-regra-em-javascript--objeto-e-lista",
      ],
      blocks: [
        {
          k: "texto",
          text: "Crie um arquivo `regra.js`, escreva nele e rode `node regra.js` no terminal. O Node lê de cima para baixo, uma linha por vez. `console.log(...)` escreve na tela o que estiver entre os parênteses, e é o seu jeito de perguntar ao programa o que ele sabe.",
        },
        {
          k: "texto",
          text: 'O programa trabalha com valores. `8` é um número. `"31B"` é um texto, por causa das aspas. `true` e `false` são o sim e o não. Para não repetir o valor, dê um nome a ele: `const inicio = 8`. Depois disso, escrever `inicio` é o mesmo que escrever 8. Se o nome tiver de receber outro valor mais adiante, troque `const` por `let`.',
        },
        {
          k: "codigo",
          lang: "js",
          title: "Uma reserva, depois duas",
          code: 'const leo = { apto: "31", maquina: 1, inicio: 8, fim: 12 };\nconst bia = { apto: "05", maquina: 2, inicio: 9, fim: 10 };\n\nconst reservas = [leo, bia];\n\nconsole.log(leo.fim);\nconsole.log(reservas.length);\nconsole.log(reservas[0].apto);',
          output: "12\n2\n31",
          notes: [
            {
              from: 1,
              text: "Chaves criam um objeto: uma ficha com campos. O ponto lê um campo, como em `leo.fim`.",
            },
            { from: 4, text: "Colchetes criam uma lista, em ordem." },
            {
              from: 8,
              text: "A contagem começa em zero: a primeira ficha é a `[0]`. Pedir uma posição que não existe devolve `undefined`, a palavra para nada aqui.",
            },
          ],
        },
        {
          k: "texto",
          text: "Repare que o apartamento é texto e as horas são números. Não se faz conta com apartamento, e existe o `31B`. Com hora se faz: `leo.fim - leo.inicio` dá 4.",
        },
        {
          k: "texto",
          text: "Os nomes são seus, sem espaço e, por costume, sem acento. Escolha os que contam o que há dentro: `inicio` diz mais que `x`. Se tentar dar outro valor a um `const`, o Node para e escreve `TypeError: Assignment to constant variable.` Isso protege você, porque avisa que um nome mudou de sentido sem querer. E o que vier depois de `//` é recado para gente: o programa pula.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ficha-da-nair",
            kind: "prever",
            lang: "js",
            level: "aquecimento",
            title: "A ficha da Nair",
            prompt:
              "Leia sem rodar e escreva o que aparece na tela, uma linha para cada `console.log`.",
            code: 'const hoje = [\n  { apto: "12", inicio: 8, fim: 10 },\n  { apto: "40", inicio: 14, fim: 17 },\n  { apto: "22", inicio: 19, fim: 20 },\n];\nconst escolhida = hoje[1];\n\nconsole.log(hoje.length);\nconsole.log(escolhida.apto);\nconsole.log(escolhida.fim - escolhida.inicio);',
            accept: ["3\n40\n3"],
            hints: [
              "A posição 1 não é a primeira ficha.",
              "A primeira linha conta as fichas. As outras duas falam só da ficha escolhida.",
            ],
            explain:
              "`hoje[1]` é a segunda ficha, a da Nair. Se contar do zero incomodar, leia o número como distância do começo: zero passos é a primeira, um passo é a segunda.",
          },
        },
      ],
    },
    {
      id: "uma-pergunta-com-nome",
      title: "Uma pergunta com nome",
      covers: ["fs-regra-em-javascript--condicao-e-funcao"],
      blocks: [
        {
          k: "texto",
          text: "Uma função é um pedaço de programa com nome. Você entrega valores a ela, e ela devolve um. Escrever a função não faz nada acontecer: ela só trabalha quando alguém a chama, com o nome e os parênteses.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Primeiro o caso que não faz sentido",
          code: 'function conferirHoras(inicio, fim) {\n  if (fim <= inicio) return "horário inválido";\n  return "ok";\n}\n\nconsole.log(conferirHoras(8, 10));\nconsole.log(conferirHoras(10, 8));',
          output: "ok\nhorário inválido",
          notes: [
            {
              from: 1,
              text: "`inicio` e `fim` são os lugares vazios. Na linha 6, eles valem 8 e 10. Na linha 7, valem 10 e 8.",
            },
            {
              from: 2,
              text: "`if` quer dizer se. O teste vai entre parênteses, e `<=` significa menor ou igual.",
            },
            {
              from: 3,
              text: "Só se chega aqui quando o `if` não valeu, porque `return` entrega a resposta e encerra a função.",
            },
          ],
        },
        {
          k: "texto",
          text: "Essa ordem ajuda a pensar. Tire do caminho, logo no início, o pedido que nem faz sentido. Dali para baixo você pode contar que o fim vem depois do começo, e cada linha tem uma preocupação a menos.",
        },
        {
          k: "tabela",
          caption: "Os sinais que você vai usar nesta aula",
          head: ["Sinal", "Lê-se", "Exemplo que dá `true`"],
          rows: [
            ["`===`", "é igual a", "`8 === 8`"],
            ["`!==`", "é diferente de", "`1 !== 2`"],
            ["`<` e `>`", "é menor que, é maior que", "`8 < 9`"],
            ["`<=` e `>=`", "é menor ou igual, é maior ou igual", "`9 <= 9`"],
          ],
        },
        {
          k: "texto",
          text: "Um sinal de igual sozinho não compara nada: ele guarda. `inicio = 8` põe 8 em `inicio`, e `inicio === 8` pergunta se é 8. Trocar um pelo outro dentro de um `if` é um defeito difícil de enxergar, porque os dois se parecem na leitura rápida.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quanto-tempo-de-maquina",
            kind: "lacunas",
            lang: "js",
            level: "aquecimento",
            title: "Quanto tempo de máquina?",
            prompt:
              "A função devolve quantas horas dura uma reserva. Se o fim não vier depois do começo, devolve 0. Complete.",
            template:
              "function duracao(inicio, fim) {\n  {{1}} (fim {{2}} inicio) return 0;\n  {{3}} fim - inicio;\n}\n\n{{4}} horas = duracao(8, 10);\nconsole.log(horas); // 2",
            blanks: [
              { accept: ["if"] },
              { accept: ["<=", "<"] },
              { accept: ["return"] },
              { accept: ["const", "let", "var"] },
            ],
            hints: [
              "A primeira palavra é um se. A terceira entrega a resposta.",
              "A última lacuna dá um nome ao valor que a função devolveu.",
            ],
            explain:
              "Sem o `return` da terceira lacuna, a conta seria feita e jogada fora, e `horas` valeria `undefined`. É um defeito silencioso: nada quebra, e a resposta some. Quando uma função sua devolver `undefined`, procure primeiro o `return` que faltou.",
          },
        },
      ],
    },
    {
      id: "o-desenho-dos-horarios",
      title: "O desenho dos horários",
      covers: ["fs-regra-em-javascript--dois-horarios"],
      blocks: [
        {
          k: "diagrama",
          caption:
            "Cada degrau é uma hora com a máquina ocupada. Leo engole Bia, e Rui só encosta em Leo.",
          diagram: {
            type: "onda",
            signals: [
              { name: "Leo 8-12", bits: "01111000" },
              { name: "Bia 9-10", bits: "00100000" },
              { name: "Rui 12-14", bits: "00000110" },
            ],
            ticks: ["7h", "8h", "9h", "10h", "11h", "12h", "13h", "14h"],
          },
        },
        {
          k: "texto",
          text: "Antes de escrever, desenhe. Tentar listar todos os jeitos de dois horários se chocarem cansa e deixa algum de fora: um começa no meio do outro, um termina no meio do outro, um engole o outro. É mais fácil virar a pergunta: quando eles não se chocam? Só há dois jeitos. Ou o primeiro acaba antes de o segundo começar, ou o contrário.",
        },
        {
          k: "texto",
          text: "Se nenhum dos dois jeitos acontece, há choque. Em outras palavras, cada um começa antes de o outro terminar, e as duas coisas precisam valer juntas. Juntas, em JavaScript, se escreve `&&`. Existe também `||`, que se contenta com uma das duas.",
        },
        {
          k: "pense",
          question:
            "Leo termina às 12 e Rui começa às 12. Se a regra disser que há choque, o que acontece com o dia da lavanderia?",
          answer:
            "Ninguém consegue reservar logo depois de ninguém, e sobra uma hora vazia entre todas as reservas. O combinado é que o horário inclui o começo e não inclui o fim: Leo ocupa as 11 e já saiu às 12. Por isso a comparação usa `<`, e não `<=`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "os-dois-se-cruzam",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Os dois se cruzam?",
            prompt:
              "Escreva `cruza(a, b)`. Ela recebe duas reservas, cada uma com `inicio` e `fim`, e devolve `true` se os horários se chocam e `false` se não. Encostar não é choque. As duas já chegam com o fim depois do começo, então não precisa conferir isso. Hoje ela só percebe quando os inícios são iguais.",
            starter:
              "function cruza(a, b) {\n  return a.inicio === b.inicio;\n}\n\nconst leo = { inicio: 8, fim: 12 };\nconst bia = { inicio: 9, fim: 10 };\nconsole.log(cruza(leo, bia));\n",
            solution: `${CRUZA}\nconst leo = { inicio: 8, fim: 12 };\nconst bia = { inicio: 9, fim: 10 };\nconsole.log(cruza(leo, bia));\n`,
            tests: [
              {
                name: "8 às 12 engole 9 às 10",
                hint: "É o caso do Leo e da Bia. Os inícios são diferentes, e mesmo assim há choque.",
                expr: "cruza({ inicio: 8, fim: 12 }, { inicio: 9, fim: 10 })",
                expect: "true",
              },
              {
                name: "na ordem trocada, 9 às 10 e 8 às 12 também",
                hint: "A resposta não pode depender de quem é `a` e quem é `b`.",
                expr: "cruza({ inicio: 9, fim: 10 }, { inicio: 8, fim: 12 })",
                expect: "true",
              },
              {
                name: "8 às 10 e 9 às 11 se pegam no meio, nas duas ordens",
                hint: "Um começa antes de o outro terminar. Vale para os dois lados?",
                expr: "[cruza({ inicio: 8, fim: 10 }, { inicio: 9, fim: 11 }), cruza({ inicio: 9, fim: 11 }, { inicio: 8, fim: 10 })]",
                expect: "[true,true]",
              },
              {
                name: "8 às 9 e 9 às 10 só encostam, nas duas ordens",
                hint: "Quem termina às 9 já saiu às 9. Olhe o sinal de igual na comparação.",
                expr: "[cruza({ inicio: 8, fim: 9 }, { inicio: 9, fim: 10 }), cruza({ inicio: 9, fim: 10 }, { inicio: 8, fim: 9 })]",
                expect: "[false,false]",
              },
              {
                name: "8 às 9 e 14 às 15 nem se veem, nas duas ordens",
                hint: "Se só uma das duas comparações vale, não há choque.",
                expr: "[cruza({ inicio: 8, fim: 9 }, { inicio: 14, fim: 15 }), cruza({ inicio: 14, fim: 15 }, { inicio: 8, fim: 9 })]",
                expect: "[false,false]",
              },
              {
                name: "o mesmo horário se choca",
                expr: "cruza({ inicio: 8, fim: 9 }, { inicio: 8, fim: 9 })",
                expect: "true",
              },
            ],
            hints: [
              "Leia em voz alta: cada um começa antes de o outro terminar. São duas comparações.",
              "Uma delas é `a.inicio < b.fim`. A outra é a mesma ideia, com os nomes trocados.",
              "Junte as duas com `&&` e devolva o resultado direto: `return ... && ...;`.",
            ],
            explain:
              "Uma linha cobre todos os jeitos de se chocar, porque ela nega os dois únicos jeitos de não se chocar. A mesma linha serve para sala de reunião, quadra e consulta médica. Guarde o desenho junto dela: daqui a seis meses é o desenho que explica.",
          },
        },
      ],
    },
    {
      id: "olhar-todas-antes-de-responder",
      title: "Olhar todas antes de responder",
      covers: ["fs-regra-em-javascript--percorrer-a-lista"],
      blocks: [
        {
          k: "texto",
          text: "`cruza` compara duas reservas, e o sábado tem vinte. Para passar por todas, existe o laço, um trecho que se repete. Em `for (const r of reservas) { ... }`, o que está entre as chaves roda uma vez para cada reserva, e a cada volta o nome `r` aponta para a próxima.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Somar as horas da máquina 1",
          code: "const reservas = [\n  { maquina: 1, inicio: 8, fim: 10, cancelada: false },\n  { maquina: 2, inicio: 8, fim: 12, cancelada: false },\n  { maquina: 1, inicio: 14, fim: 15, cancelada: false },\n];\n\nlet total = 0;\nfor (const r of reservas) {\n  if (r.maquina !== 1) continue;\n  total = total + (r.fim - r.inicio);\n}\nconsole.log(total);",
          output: "3",
          notes: [
            { from: 7, text: "`let`, porque este nome vai receber outro valor a cada volta." },
            {
              from: 9,
              text: "`!==` quer dizer diferente. `continue` abandona esta volta e passa para a próxima reserva.",
            },
            { from: 12, text: "Fora das chaves: só roda depois de todas as voltas." },
          ],
        },
        {
          k: "texto",
          text: "Há uma diferença entre as duas respostas possíveis. Para dizer que está ocupada, basta achar uma reserva que se choque, e dá para responder na hora. Para dizer que está livre, é preciso ter olhado todas. Então uma resposta mora dentro do laço, e a outra, depois dele.",
        },
        {
          k: "tabela",
          caption: "O mesmo laço, uma volta por linha",
          head: ["Volta", "`r` é a reserva", "`total` depois da volta"],
          rows: [
            ["1", "Máquina 1, das 8 às 10", "2"],
            ["2", "Máquina 2: pulada", "2"],
            ["3", "Máquina 1, das 14 às 15", "3"],
          ],
        },
        {
          k: "texto",
          text: "Faça essa tabela no papel sempre que um laço der uma resposta estranha. Em cinco linhas você acha o ponto em que o programa e a sua cabeça se separam, e isso costuma ser mais rápido do que mexer no código até funcionar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "respondeu-cedo-demais",
            kind: "achar-linha",
            lang: "js",
            level: "pratica",
            title: "Respondeu cedo demais",
            prompt:
              "O mural não deveria aceitar dois avisos com o mesmo título. Com três avisos na parede, esta função só reconhece o repetido quando ele é o primeiro da lista. Marque a linha que dá a resposta antes da hora.",
            code: 'function conferirAviso(avisos, titulo) {\n  if (titulo === "") return "sem título";\n  for (const aviso of avisos) {\n    if (aviso.retirado) continue;\n    if (aviso.titulo === titulo) return "repetido";\n    return "novo";\n  }\n  return "mural vazio";\n}',
            lines: [6],
            hints: [
              "Siga à mão uma lista de três avisos, com o repetido no fim. Em que linha a função termina?",
              "Depois de um `return`, não há segunda volta.",
            ],
            explain:
              'Na primeira volta, ou o aviso é o repetido, ou a função já declara que é novo, sem ter visto os outros dois. O conserto é tirar essa linha e devolver `"novo"` depois do laço. Quem testa com um aviso só na lista nunca vê o defeito. Por isso, um bom caso de teste põe o que interessa em segundo lugar.',
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "pode-reservar",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Pode reservar?",
            prompt:
              'Escreva a regra do prédio. `podeReservar(reservas, nova)` devolve um de três textos:\n- `"horário inválido"`, se o fim não vem depois do começo;\n- `"ocupada"`, se alguma reserva da mesma máquina, que não esteja cancelada, se choca com a nova;\n- `"ok"`, nos outros casos.\n\n`cruza` já está pronta. A lista recebida não pode mudar.',
            starter: `${CRUZA}\nfunction podeReservar(reservas, nova) {\n  return "ok";\n}\n\nconst reservas = [{ apto: "31", maquina: 1, inicio: 8, fim: 12, cancelada: false }];\nconsole.log(podeReservar(reservas, { apto: "05", maquina: 1, inicio: 9, fim: 10 }));\n`,
            solution: `${CRUZA}\nfunction podeReservar(reservas, nova) {\n  if (nova.fim <= nova.inicio) return "horário inválido";\n  for (const r of reservas) {\n    if (r.maquina !== nova.maquina) continue;\n    if (r.cancelada) continue;\n    if (cruza(r, nova)) return "ocupada";\n  }\n  return "ok";\n}\n\nconst reservas = [{ apto: "31", maquina: 1, inicio: 8, fim: 12, cancelada: false }];\nconsole.log(podeReservar(reservas, { apto: "05", maquina: 1, inicio: 9, fim: 10 }));\n`,
            tests: [
              {
                name: "Bia no meio do horário do Leo: ocupada",
                hint: "Percorra a lista e pergunte a `cruza` sobre cada uma.",
                expr: 'podeReservar([{ apto: "31", maquina: 1, inicio: 8, fim: 12, cancelada: false }], { apto: "05", maquina: 1, inicio: 9, fim: 10 })',
                expect: '"ocupada"',
              },
              {
                name: "sem nenhuma reserva no dia: ok",
                hint: "Com a lista vazia o laço não dá nenhuma volta. A resposta precisa estar depois dele.",
                expr: 'podeReservar([], { apto: "05", maquina: 1, inicio: 9, fim: 10 })',
                expect: '"ok"',
              },
              {
                name: "o choque está na terceira da lista: ocupada",
                hint: "A função respondeu antes de olhar todas?",
                expr: 'podeReservar([{ apto: "12", maquina: 1, inicio: 6, fim: 8, cancelada: false }, { apto: "22", maquina: 2, inicio: 9, fim: 10, cancelada: false }, { apto: "31", maquina: 1, inicio: 9, fim: 10, cancelada: false }], { apto: "05", maquina: 1, inicio: 9, fim: 10 })',
                expect: '"ocupada"',
              },
              {
                name: "mesma hora, outra máquina: ok",
                hint: "Compare também o campo `maquina` das duas.",
                expr: 'podeReservar([{ apto: "31", maquina: 2, inicio: 9, fim: 10, cancelada: false }], { apto: "05", maquina: 1, inicio: 9, fim: 10 })',
                expect: '"ok"',
              },
              {
                name: "a reserva que se chocaria foi cancelada: ok",
                hint: "Pule a reserva quando `r.cancelada` for verdadeiro.",
                expr: 'podeReservar([{ apto: "31", maquina: 1, inicio: 9, fim: 10, cancelada: true }], { apto: "05", maquina: 1, inicio: 9, fim: 10 })',
                expect: '"ok"',
              },
              {
                name: "começar quando a outra termina: ok",
                expr: 'podeReservar([{ apto: "31", maquina: 1, inicio: 8, fim: 9, cancelada: false }], { apto: "05", maquina: 1, inicio: 9, fim: 10 })',
                expect: '"ok"',
              },
              {
                name: "fim igual ao começo, ou antes dele: horário inválido",
                hint: "Resolva este caso antes do laço, com um `if`.",
                expr: '[[9, 9], [10, 9]].map(([inicio, fim]) => podeReservar([{ apto: "31", maquina: 1, inicio: 8, fim: 12, cancelada: false }], { apto: "05", maquina: 1, inicio, fim }))',
                expect: '["horário inválido","horário inválido"]',
              },
              {
                name: "a lista recebida continua inteira",
                hint: "Olhe as reservas sem tirar nenhuma: `pop`, `shift` e `splice` mexem na lista de quem chamou.",
                expr: '(() => { const l = [{ apto: "12", maquina: 1, inicio: 6, fim: 8, cancelada: false }, { apto: "31", maquina: 1, inicio: 12, fim: 13, cancelada: false }]; const antes = JSON.stringify(l); podeReservar(l, { apto: "05", maquina: 1, inicio: 9, fim: 10 }); return JSON.stringify(l) === antes; })()',
                expect: "true",
              },
            ],
            hints: [
              "São três partes, nesta ordem: o `if` do horário, o laço e o `return` do fim.",
              "Dentro do laço, use dois `continue`: um para outra máquina, outro para cancelada.",
              'A última linha do laço é `if (cruza(r, nova)) return "ocupada";`, e a última da função é `return "ok";`.',
            ],
            explain:
              "Esta é a peça que o servidor vai chamar antes de gravar. Repare no que ela não faz: não lê formulário, não fala com o banco, não desenha tela. Recebe dados e devolve um texto. Por isso deu para prová-la com sete perguntas curtas, sem abrir navegador nenhum.",
          },
        },
      ],
    },
    {
      id: "o-dez-que-e-menor-que-nove",
      title: "O dez que é menor que nove",
      covers: ["fs-regra-em-javascript--texto-ou-numero"],
      blocks: [
        {
          k: "texto",
          text: 'Na aula passada você viu que o formulário envia tudo como texto. Então `inicio` chega como `"9"`, com aspas, e a sua regra faz contas com letras. Texto se compara como em dicionário, letra por letra: `"10"` vem antes de `"9"` porque 1 vem antes de 9.',
        },
        {
          k: "tabela",
          caption: "O que `Number` faz com cada texto",
          head: ["Texto", "`Number(texto)`", "`Number.isInteger` aceita?"],
          rows: [
            ['`"9"`', "9", "Sim"],
            ['`"8.5"`', "8.5", "Não, tem fração"],
            ['`"nove"`', "`NaN`, que quer dizer não é um número", "Não"],
            ['`""`', "0", "Sim, e aqui está a armadilha"],
          ],
        },
        {
          k: "texto",
          text: 'A última linha é traiçoeira: um campo em branco vira meia-noite. Confira o vazio enquanto ainda é texto, com `texto.trim() === ""` (`trim` tira os espaços das pontas), e só depois converta.',
        },
        {
          k: "texto",
          text: 'E compare com três sinais. `"1" === 1` dá `false`, porque um é texto e o outro é número. Com dois sinais, `"1" == 1` dá `true`: o JavaScript converte por conta própria, sem avisar. Parece gentileza até o dia em que `"" == 0` também dá `true`.',
        },
        {
          k: "texto",
          text: "O melhor lugar para converter é na entrada, de uma vez só. Leia os textos do formulário, transforme em números com nomes novos e, dali para a frente, use só os números. Se a conversão ficar espalhada, um dia uma das contas fica sem ela, e `cruza` compara letra com número sem dizer nada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "contas-com-letras",
            kind: "prever",
            lang: "js",
            level: "pratica",
            title: "Contas com letras",
            prompt:
              "Os dois primeiros valores vieram do formulário. Escreva as cinco linhas que aparecem.",
            code: 'const inicio = "9";\nconst fim = "10";\n\nconsole.log(fim <= inicio);\nconsole.log(inicio + 1);\nconsole.log(Number(fim) <= Number(inicio));\nconsole.log(Number(inicio) + 1);\nconsole.log(Number("") === 0);',
            accept: ["true\n91\nfalse\n10\ntrue"],
            hints: [
              "Com texto, o sinal de mais cola um no outro.",
              "Na primeira linha, compare só o primeiro caractere de cada um: 1 e 9.",
            ],
            explain:
              'Na primeira linha, a regra diria que das 9 às 10 é um horário inválido, embora esteja certo. Das 8 às 9, ela acertaria. É o tipo de defeito que passa na demonstração e aparece às dez da manhã. Horas como `"08:00"` escapam, porque têm sempre dois dígitos.',
          },
        },
      ],
    },
    {
      id: "quatro-perguntas-prontas",
      title: "Quatro perguntas prontas",
      covers: ["fs-regra-em-javascript--map-filter-find-some"],
      blocks: [
        {
          k: "texto",
          text: "Certos laços se repetem tanto que as listas já trazem prontos. Você entrega só o teste, escrito como uma função curta: `(r) => r.maquina === 1` recebe uma reserva e responde se ela é da máquina 1. Leia a seta como devolve.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "A mesma lista, quatro perguntas",
          code: 'const reservas = [\n  { apto: "12", maquina: 1, inicio: 8 },\n  { apto: "31", maquina: 2, inicio: 8 },\n  { apto: "40", maquina: 1, inicio: 10 },\n];\n\nconst daUm = reservas.filter((r) => r.maquina === 1);\nconst aptos = reservas.map((r) => r.apto);\nconst dasDez = reservas.find((r) => r.inicio === 10);\nconst alguemAsNove = reservas.some((r) => r.inicio === 9);\n\nconsole.log(daUm.length);\nconsole.log(aptos);\nconsole.log(dasDez.apto);\nconsole.log(alguemAsNove);',
          output: "2\n[ '12', '31', '40' ]\n40\nfalse",
          notes: [
            {
              from: 7,
              text: "`filter`: quais passam no teste? Devolve outra lista, talvez vazia.",
            },
            { from: 8, text: "`map`: troque cada uma por outra coisa. Entram três, saem três." },
            {
              from: 9,
              text: "`find`: qual é a primeira que passa? Devolve a ficha, ou `undefined` se não houver.",
            },
            { from: 10, text: "`some`: alguma passa? Devolve `true` ou `false`." },
          ],
        },
        {
          k: "texto",
          text: "Cuidado com o `find` que não encontra. Ler `.apto` de `undefined` derruba o programa, então confira antes: `if (dasDez) { ... }`. Uma ficha conta como verdadeira num `if`, e `undefined` conta como falsa. Já uma lista vazia conta como verdadeira, e para ela você pergunta o `length`.",
        },
        {
          k: "texto",
          text: "Os atalhos também se encadeiam. `reservas.filter((r) => r.maquina === 1).map((r) => r.apto)` pega as da máquina 1 e, delas, só os apartamentos. Leia da esquerda para a direita, um passo por vez. Se ficar comprido demais para ler em voz alta, volte ao `for`: ele não é pior, só ocupa mais linhas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-atalho-responde",
            kind: "associar",
            level: "pratica",
            title: "Que atalho responde?",
            prompt:
              "O síndico faz quatro perguntas sobre os avisos do mural. Ligue cada uma ao atalho que responde sem trabalho extra.",
            pairs: [
              { left: "Que avisos são sobre obra?", right: "`filter`" },
              { left: "Qual é o aviso de número 7?", right: "`find`" },
              { left: "Já tem alguém falando do portão?", right: "`some`" },
              { left: "Me dá só os títulos, na mesma ordem?", right: "`map`" },
            ],
            hints: [
              "Pense no formato da resposta: uma lista menor, uma lista do mesmo tamanho, uma ficha ou um sim.",
              "Número 7 só existe um. Falar do portão pede apenas sim ou não.",
            ],
            explain:
              "Dá para responder tudo com `filter` e contar depois, e funciona. O atalho certo diz a intenção a quem lê: `some` já avisa que ninguém vai usar a lista. Os quatro deixam a lista original intacta, e por isso dá para fazer uma pergunta depois da outra.",
          },
        },
      ],
    },
    {
      id: "respostas-que-demoram",
      title: "Respostas que demoram",
      covers: ["fs-regra-em-javascript--async-e-await"],
      blocks: [
        {
          k: "texto",
          text: "Até aqui a lista estava no próprio arquivo. Logo ela virá de outro computador, e isso leva tempo. Uma função marcada com `async` não devolve a resposta: devolve uma promessa, um vale que será trocado por ela. `await` é o balcão de troca: espera e entrega o valor.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Com e sem espera",
          code: 'async function lerReservas() {\n  return [{ apto: "12", inicio: 8 }];\n}\n\nconst vale = lerReservas();\nconst lista = await lerReservas();\n\nconsole.log(vale.length);\nconsole.log(lista.length);\nif (vale) console.log("o vale conta como verdadeiro");',
          output: "undefined\n1\no vale conta como verdadeiro",
          notes: [
            { from: 5, text: "Sem `await`, o nome guarda o vale. Um vale não tem tamanho." },
            { from: 6, text: "Com `await`, guarda a lista." },
            {
              from: 10,
              text: "Aqui mora o perigo: o `if` aceita o vale, seja qual for a resposta que viria.",
            },
          ],
        },
        {
          k: "texto",
          text: "Duas regras bastam por enquanto. Se a função que você chama é `async`, ponha `await` na frente da chamada. E `await` só pode aparecer dentro de uma função que também seja `async`, ou solto no arquivo, fora de qualquer função, como acima. Na dúvida, mostre o valor com `console.log`: se o Node escrever `Promise`, faltou esperar.",
        },
        {
          k: "texto",
          text: "Esquecer o `await` numa lista tem um fim mais barulhento. O vale não é uma lista, então `vale.some(...)` derruba o programa com `TypeError: vale.some is not a function`. A mensagem engana: você olha para o `some`, que está certo, e o defeito está uma linha acima, na chamada sem espera.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-ok-apressado",
            kind: "quiz",
            level: "pratica",
            title: "O ok apressado",
            prompt:
              'No servidor há duas linhas seguidas: `gravar(nova);` e `responder("reserva feita");`. `gravar` é assíncrona, e alguém esqueceu o `await`. O que pode acontecer?',
            options: [
              {
                text: "A pessoa recebe o aviso de reserva feita, e a gravação falha logo depois.",
                correct: true,
                feedback:
                  "A segunda linha não esperou. Quando a gravação falhar, a mensagem já terá saído.",
              },
              {
                text: "O programa para nessa linha e avisa que faltou escrever o `await`.",
                correct: false,
                feedback:
                  "Chamar sem esperar é permitido, e às vezes é de propósito. O JavaScript não reclama.",
              },
              {
                text: "A gravação nunca começa, porque uma promessa só anda com o `await`.",
                correct: false,
                feedback:
                  "Ela começa assim que a função é chamada. O `await` só diz quem espera pelo fim.",
              },
              {
                text: "As duas linhas trocam de lugar, e a resposta sai antes de `gravar` ser chamada.",
                correct: false,
                feedback:
                  "A ordem das chamadas é a do arquivo. O que se solta é o fim da gravação, não o começo.",
              },
            ],
            hints: [
              "O que a segunda linha sabe sobre a primeira, se ninguém esperou?",
              "Nada para e nada avisa. Imagine que o disco está cheio.",
            ],
            explain:
              "É o pior tipo de mentira de um sistema: a que sai com boa intenção. Com `await gravar(nova);`, a linha seguinte só roda se a gravação tiver terminado bem. Você vai precisar desta regra no servidor, na tabela e na tela.",
          },
        },
      ],
    },
    {
      id: "a-trilha-do-erro",
      title: "A trilha do erro",
      covers: ["fs-regra-em-javascript--arquivos-e-pilha"],
      blocks: [
        {
          k: "texto",
          text: "A regra merece um arquivo só dela, e as provas, outro. Escreva `export` na frente do que pode ser usado de fora. Quem usa pede pelo nome, com ponto, barra e a extensão `.js`.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "provas.js, ao lado de regra.js",
          code: 'import { cruza } from "./regra.js";\n\nconst casos = [\n  { nome: "encostar", a: { inicio: 8, fim: 9 }, b: { inicio: 9, fim: 10 }, espero: false },\n  { nome: "engolir", a: { inicio: 8, fim: 12 }, b: { inicio: 9, fim: 10 }, espero: true },\n];\n\nfor (const c of casos) {\n  const veio = cruza(c.a, c.b);\n  if (veio === c.espero) console.log("passou:", c.nome);\n  else console.log("falhou:", c.nome, "esperava", c.espero, "veio", veio);\n}',
          notes: [
            {
              from: 3,
              to: 6,
              text: "Cada caso é uma ficha com a entrada e a resposta combinada. Acrescentar um caso é acrescentar uma linha.",
            },
            {
              from: 9,
              text: "`veio` é o que a função respondeu de verdade. O laço compara e conta a história.",
            },
          ],
        },
        {
          k: "texto",
          text: "Quando algo quebra, o Node escreve a pilha: o tipo do erro e, abaixo, quem chamou quem, do ponto da queda para trás. Cada linha termina com arquivo, linha e coluna. Ignore as que têm `node:`, que são de dentro do Node, e leia as que têm arquivo seu, de cima para baixo.",
        },
        {
          k: "terminal",
          title: "Uma queda, com os caminhos encurtados",
          lines: [
            { cmd: "node provas.js" },
            { out: "regra.js:2" },
            { out: "  return a.inicio < b.fim && a.fim > b.inicio;" },
            { out: "                      ^" },
            { out: "" },
            { out: "TypeError: Cannot read properties of undefined (reading 'fim')" },
            { out: "    at cruza (regra.js:2:23)" },
            { out: "    at provas.js:9:16" },
            { out: "    at #evaluateSync (node:internal/modules/esm/module_job:702:24)" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-chamou-errado",
            kind: "numero",
            level: "pratica",
            title: "Quem chamou errado?",
            prompt:
              "Releia a queda acima. A função `cruza` está certa, já provada com seis casos. Alguém mexeu em `provas.js` e passou a chamá-la com uma reserva só: `b` ficou `undefined`. Em que linha de `provas.js` está a chamada para consertar?",
            answer: 9,
            tolerance: 0,
            unit: "linha de provas.js",
            hints: [
              "A primeira linha da pilha diz onde caiu. A de baixo diz quem chamou.",
              "Depois do nome do arquivo vêm dois números: a linha e a coluna.",
            ],
            explain:
              "A queda foi na linha 2 de `regra.js`, e o conserto é na linha 9 de `provas.js`. `reading 'fim'` conta que alguém tentou ler `fim` de algo que não existe, e o código mostra que esse algo é `b`. Com o tipo, o campo e a linha de quem chamou, você acha a causa sem mudar nada às cegas.",
          },
        },
        {
          k: "texto",
          text: "As provas só valem o que conseguem pegar. Estrague a regra de propósito, um jeito por vez: troque `<` por `<=`, compare só os inícios, responda dentro do laço. Se as provas continuarem dizendo que passou, falta um caso. Com `node --watch provas.js`, o Node roda tudo outra vez a cada arquivo salvo, e você faz essa ronda sem sair do editor.",
        },
        {
          k: "texto",
          text: "O desafio põe a regra diante de um pedido de verdade. As horas e a máquina chegam em texto, como o formulário manda, e a recusa precisa dizer quem está no caminho. Você já tem todas as peças: conferir o vazio, converter, resolver primeiro o que não faz sentido e procurar na lista.",
        },
      ],
    },
  ],
  challenge: {
    id: "o-pedido-que-veio-do-formulario",
    kind: "codigo",
    runtime: "js",
    level: "desafio",
    title: "O pedido que veio do formulário",
    prompt:
      'Escreva `responder(reservas, pedido)`. Nas reservas, `maquina`, `inicio` e `fim` são números. No pedido, os três são textos, como `{ apto: "05", maquina: "1", inicio: "9", fim: "10" }`. A função devolve:\n- `"horário inválido"`, se o início ou o fim estiver em branco, não for hora inteira, ficar fora de 0 a 24, ou se o fim não vier depois do começo;\n- `"ocupada pelo 31, das 8 às 12"`, com os dados da primeira reserva da lista que se choca com o pedido;\n- `"ok"`, se nada impede.\n\nReserva cancelada ou de outra máquina não atrapalha. A máquina sempre vem preenchida, porque é uma lista de escolhas.',
    starter: `${CRUZA}\nfunction responder(reservas, pedido) {\n  const choque = reservas.find((r) => cruza(r, pedido));\n  if (choque) return "ocupada";\n  return "ok";\n}\n\nconst reservas = [{ apto: "31", maquina: 1, inicio: 8, fim: 12, cancelada: false }];\nconsole.log(responder(reservas, { apto: "05", maquina: "1", inicio: "9", fim: "10" }));\n`,
    solution: `${CRUZA}\nfunction lerHora(texto) {\n  if (texto.trim() === "") return NaN;\n  return Number(texto);\n}\n\nfunction responder(reservas, pedido) {\n  const inicio = lerHora(pedido.inicio);\n  const fim = lerHora(pedido.fim);\n  const maquina = Number(pedido.maquina);\n\n  if (!Number.isInteger(inicio) || !Number.isInteger(fim)) return "horário inválido";\n  if (inicio < 0 || fim > 24 || fim <= inicio) return "horário inválido";\n\n  const choque = reservas.find(\n    (r) => r.maquina === maquina && !r.cancelada && cruza(r, { inicio, fim }),\n  );\n  if (choque) return "ocupada pelo " + choque.apto + ", das " + choque.inicio + " às " + choque.fim;\n  return "ok";\n}\n\nconst reservas = [{ apto: "31", maquina: 1, inicio: 8, fim: 12, cancelada: false }];\nconsole.log(responder(reservas, { apto: "05", maquina: "1", inicio: "9", fim: "10" }));\n`,
    tests: [
      {
        name: "das 9 às 10 com a máquina livre: ok",
        hint: 'Com texto, `"10"` é menor que `"9"`. Converta antes de comparar.',
        expr: 'responder([], { apto: "05", maquina: "1", inicio: "9", fim: "10" })',
        expect: '"ok"',
      },
      {
        name: "Bia no meio do horário do Leo: a resposta diz quem e quando",
        hint: 'Monte o texto com o sinal de mais: `"ocupada pelo " + choque.apto + ...`. Confira a vírgula e os espaços.',
        expr: 'responder([{ apto: "31", maquina: 1, inicio: 8, fim: 12, cancelada: false }], { apto: "05", maquina: "1", inicio: "9", fim: "10" })',
        expect: '"ocupada pelo 31, das 8 às 12"',
      },
      {
        name: "o choque é o terceiro da lista, depois de outra máquina e de uma cancelada",
        hint: "`maquina` também chega em texto. E a reserva encontrada precisa passar em três condições.",
        expr: 'responder([{ apto: "12", maquina: 2, inicio: 9, fim: 10, cancelada: false }, { apto: "22", maquina: 1, inicio: 9, fim: 10, cancelada: true }, { apto: "31B", maquina: 1, inicio: 9, fim: 11, cancelada: false }], { apto: "05", maquina: "1", inicio: "10", fim: "12" })',
        expect: '"ocupada pelo 31B, das 9 às 11"',
      },
      {
        name: "só há reserva em outra máquina ou cancelada: ok",
        expr: 'responder([{ apto: "12", maquina: 2, inicio: 9, fim: 10, cancelada: false }, { apto: "22", maquina: 1, inicio: 9, fim: 10, cancelada: true }], { apto: "05", maquina: "1", inicio: "9", fim: "10" })',
        expect: '"ok"',
      },
      {
        name: "encostar dos dois lados: ok",
        expr: 'responder([{ apto: "12", maquina: 1, inicio: 8, fim: 9, cancelada: false }, { apto: "22", maquina: 1, inicio: 10, fim: 11, cancelada: false }], { apto: "05", maquina: "1", inicio: "9", fim: "10" })',
        expect: '"ok"',
      },
      {
        name: "campo em branco não vira meia-noite",
        hint: 'Confira o vazio enquanto ainda é texto. `Number("")` dá 0, e `Number(" ")` também.',
        expr: '[["", "2"], ["  ", "2"], ["9", ""]].map(([inicio, fim]) => responder([], { apto: "05", maquina: "1", inicio, fim }))',
        expect: '["horário inválido","horário inválido","horário inválido"]',
      },
      {
        name: "nove, 8.5, menos 1 e 25 não são horas",
        hint: "`Number.isInteger` recusa a palavra e a fração. Os limites 0 e 24 são por sua conta.",
        expr: '[["nove", "10"], ["8.5", "10"], ["9", "9.5"], ["-1", "2"], ["23", "25"]].map(([inicio, fim]) => responder([], { apto: "05", maquina: "1", inicio, fim }))',
        expect:
          '["horário inválido","horário inválido","horário inválido","horário inválido","horário inválido"]',
      },
      {
        name: "o dia inteiro, de 0 a 24, é um horário válido",
        hint: "Zero é uma hora de verdade. Um teste como `if (!inicio)` recusa o zero junto com o vazio.",
        expr: 'responder([], { apto: "05", maquina: "1", inicio: "0", fim: "24" })',
        expect: '"ok"',
      },
      {
        name: "fim igual ao começo, ou antes dele, não vale",
        expr: '[["9", "9"], ["10", "9"]].map(([inicio, fim]) => responder([], { apto: "05", maquina: "1", inicio, fim }))',
        expect: '["horário inválido","horário inválido"]',
      },
    ],
    hints: [
      "Comece por três nomes: `inicio`, `fim` e `maquina`, já convertidos. Dali para baixo, esqueça o `pedido`.",
      'O vazio vem antes: `if (pedido.inicio.trim() === "") return "horário inválido";`, e o mesmo para o fim. Depois, `Number.isInteger` e os limites.',
      "`const choque = reservas.find((r) => r.maquina === maquina && !r.cancelada && cruza(r, { inicio, fim }));`. O ponto de exclamação quer dizer não.",
    ],
    explain:
      "A função inteira segue um caminho só: ler, converter, recusar o que não faz sentido, procurar, responder. O servidor da próxima aula tem essa mesma forma. E uma recusa que diz quem e quando poupa a Bia de tentar às cegas, embora o prédio tenha de decidir se quer mostrar o apartamento dos outros.",
  },
  recap: [
    "Objeto é uma ficha com campos. Lista guarda fichas em ordem, contando do zero.",
    "Função recebe valores e devolve um com `return`, que também a encerra.",
    "Dois horários se chocam quando cada um começa antes de o outro terminar.",
    "Ocupada se responde dentro do laço. Livre, só depois de olhar todas.",
    "Formulário manda texto: confira o vazio, converta com `Number` e compare com `===`.",
    "Faltou `await`, você tem o vale e não a resposta. Quebrou, leia a pilha até a linha de quem chamou.",
  ],
};
