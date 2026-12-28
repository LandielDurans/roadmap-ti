import type { Lesson } from "@/domain/lesson";

/** Uma linha da tabela, com colunas que a tela não deveria receber. */
const LINHA = `const linha = {
  id: 7,
  morador_id: 31,
  apto: "31",
  maquina: 1,
  inicio: "08:00",
  fim: "12:00",
  cancelada_em: null,
  recado_do_sindico: "já esqueceu roupa duas vezes",
};
`;

export const lesson: Lesson = {
  topicId: "fs-tipos-nos-dois-lados",
  opening:
    "Na sexta à noite você troca `apto` por `apartamento` no servidor. As provas passam, e você vai dormir. No sábado, a lista da lavanderia amanhece assim: undefined, das 8 às 9; undefined, das 9 às 11. Quem escreveu a tela não mudou uma linha, e nenhuma mensagem de erro apareceu em lugar nenhum. Dá para o programa contar isso a você na sexta, antes de salvar?",
  goal: "No fim você descreve os seus dados com tipos, prevê o que o Node ignora e o `tsc` acusa, e escreve a função que recebe um dado de fora e devolve uma reserva conferida ou o motivo da recusa.",
  chapters: [
    {
      id: "um-recado-para-o-editor",
      title: "Um recado para o editor",
      covers: ["fs-tipos-nos-dois-lados--anotar"],
      blocks: [
        {
          k: "texto",
          text: "TypeScript é JavaScript com recados. Um recado desses, chamado tipo, diz que formato um valor tem: isto é texto, isto é número, esta ficha tem estes campos. O programa faz o mesmo que faria sem eles. Quem lê os recados é o editor, enquanto você digita, e ele sublinha a linha que não combina. O arquivo ganha a extensão `.ts`.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "contrato/reserva.ts, e uma função que o usa",
          code: "export type Reserva = {\n  apto: string;\n  maquina: number;\n  minutos: number;\n  observacao?: string;\n};\n\nfunction total(lista: Reserva[]): number {\n  let soma = 0;\n  for (const r of lista) soma = soma + r.minutos;\n  return soma;\n}",
          notes: [
            {
              from: 1,
              text: "`type` dá um nome a um formato. `string` é texto, `number` é número e `boolean` é o `true` ou `false`.",
            },
            {
              from: 5,
              text: "A interrogação depois do nome diz que o campo pode faltar. Sem ela, faltar é erro.",
            },
            {
              from: 8,
              text: "Depois dos dois-pontos, o que entra: uma lista de `Reserva`. Depois do parêntese, o que sai: um número.",
            },
            {
              from: 9,
              text: "Aqui não há recado. O TypeScript vê o zero e deduz que `soma` é número.",
            },
          ],
        },
        {
          k: "texto",
          text: "Essa é a medida: anote o que entra e o que sai das funções, e deixe o miolo por conta da dedução. O recado na entrada vale ouro porque fica na fronteira entre quem escreveu a função e quem a chama. Se você digitar `r.minuto`, sem o s, a linha fica vermelha na hora, com a sugestão do nome certo. E pare o mouse em cima de qualquer nome: o editor mostra o tipo que ele deduziu. Quando a dedução surpreende você, o defeito costuma estar logo acima.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ficha-da-maquina",
            kind: "lacunas",
            lang: "ts",
            level: "aquecimento",
            title: "A ficha da máquina",
            prompt:
              "Descreva a máquina e a função que diz os números das que estão funcionando. A marca pode faltar, os outros campos não. A função recebe uma lista de máquinas e devolve uma lista de números.",
            template:
              "type Maquina = {\n  numero: {{1}};\n  funciona: {{2}};\n  marca{{3}} string;\n};\n\nfunction emOrdem(lista: {{4}}): {{5}} {\n  return lista.filter((m) => m.funciona).map((m) => m.numero);\n}",
            blanks: [
              { accept: ["number"] },
              { accept: ["boolean"] },
              { accept: ["?:"] },
              { accept: ["Maquina[]", "Array<Maquina>"] },
              { accept: ["number[]", "Array<number>"] },
            ],
            hints: [
              "Na terceira lacuna faltam dois sinais: o que diz que o campo pode faltar e o que separa o nome do tipo.",
              "Lista de textos se escreve `string[]`. Siga o mesmo jeito.",
            ],
            explain:
              "O `map` no fim devolve um número por máquina, e a última lacuna confere isso: se alguém trocar `m.numero` por `m.marca`, a linha do `return` fica vermelha. O recado da saída vigia o miolo da função.",
          },
        },
      ],
    },
    {
      id: "so-estes-valores",
      title: "Só estes valores",
      covers: ["fs-tipos-nos-dois-lados--uniao", "fs-tipos-nos-dois-lados--caso-esquecido"],
      blocks: [
        {
          k: "texto",
          text: 'Dizer que a situação da máquina é um texto deixa passar `"em uso"`, `"Em-uso"` e `"ocupda"`. Liste o que vale, com uma barra em pé entre as opções: `type Situacao = "livre" | "em-uso" | "quebrada"`. A barra se lê ou, e o conjunto se chama união. Um valor com erro de digitação deixa de caber.',
        },
        {
          k: "texto",
          text: "A união também resolve a resposta que tem duas formas. Conferir uma reserva dá certo ou dá errado, e em cada caso há um campo diferente para ler. Ponha nas duas formas um campo que as distingue, aqui o `ok`:",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Uma resposta com duas formas",
          code: 'type Leitura = { ok: true; valor: Reserva } | { ok: false; erro: string };\n\nfunction dizer(r: Leitura): string {\n  if (r.ok) return "Reserva do " + r.valor.apto;\n  return "Não deu: " + r.erro;\n}',
          notes: [
            {
              from: 4,
              text: "Dentro do `if`, o editor já sabe que é a primeira forma, e deixa ler `valor`.",
            },
            {
              from: 5,
              text: "Aqui só sobrou a segunda. Ler `r.valor` nesta linha dá erro: `Property 'valor' does not exist`.",
            },
          ],
        },
        {
          k: "texto",
          text: "O ganho aparece quando a lista cresce. O síndico cria a situação `em-limpeza`, e há cinco telas que escolhem um rótulo para cada situação. `switch` é um `if` em corrente, que compara o mesmo valor com cada `case`; o `default` pega o que sobrar. Ponha nele uma cobrança: `never` é o tipo em que nada cabe.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "rotulo.ts, depois que a lista ganhou em-limpeza",
          code: 'type Situacao = "livre" | "em-uso" | "quebrada" | "em-limpeza";\n\nexport function rotulo(situacao: Situacao): string {\n  switch (situacao) {\n    case "livre":\n      return "Pode usar";\n    case "em-uso":\n      return "Ocupada";\n    case "quebrada":\n      return "Em conserto";\n    default: {\n      const resto: never = situacao;\n      return resto;\n    }\n  }\n}',
          notes: [
            {
              from: 12,
              text: "Com os casos todos tratados, não sobra valor nenhum, e a linha passa. Sobrou um: `Type '\"em-limpeza\"' is not assignable to type 'never'`.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-avisa-as-cinco-telas",
            kind: "quiz",
            level: "pratica",
            title: "Quem avisa as cinco telas?",
            prompt:
              'Uma das telas, em vez da cobrança, termina o `switch` com `default: return "Ocupada";`. O tipo `Situacao` ganha `"em-limpeza"`. O que acontece com essa tela?',
            options: [
              {
                text: "Nada fica vermelho, e a máquina em limpeza aparece como ocupada.",
                correct: true,
                feedback:
                  "O `default` aceita qualquer sobra, inclusive a que você ainda não conhecia. O texto na tela está errado e ninguém é avisado.",
              },
              {
                text: "O editor sublinha o `switch`, porque falta um `case` para a situação nova.",
                correct: false,
                feedback:
                  "Para ele não falta nada: o `default` cobre o resto. A cobrança só existe se você a escrever, com `never`.",
              },
              {
                text: "O programa para com um erro quando encontra a primeira máquina em limpeza.",
                correct: false,
                feedback:
                  "Um `switch` com `default` sempre tem para onde ir. Ele responde, e a resposta está errada.",
              },
              {
                text: "A tela mostra `undefined` no lugar do rótulo da máquina em limpeza.",
                correct: false,
                feedback: "Isso aconteceria sem o `default`. Com ele, a função devolve um texto.",
              },
            ],
            hints: [
              "Siga o valor `em-limpeza` pelo `switch`. Em que linha ele sai?",
              "O editor reclama do que não cabe. Alguma coisa aqui deixou de caber?",
            ],
            explain:
              "Um `default` com resposta pronta serve para dado que vem de fora e pode mudar sem você. Para uma lista que é sua, prefira a cobrança. A diferença é entre descobrir o caso novo no editor ou na reclamação de quem encontrou a máquina molhada.",
          },
        },
      ],
    },
    {
      id: "o-node-apaga-os-recados",
      title: "O Node apaga os recados",
      covers: ["fs-tipos-nos-dois-lados--node-apaga", "fs-tipos-nos-dois-lados--tsc-como-passo"],
      blocks: [
        {
          k: "texto",
          text: "O Node executa um arquivo `.ts` direto, sem opção nenhuma, desde a versão 22.18. O jeito dele é simples: apaga os recados, põe espaços no lugar e roda o que sobrou. Ele não lê os tipos nem compara nada.",
        },
        {
          k: "comparacao",
          left: {
            title: "O que você escreveu",
            verdict: "neutro",
            code: {
              lang: "ts",
              code: "function total(lista: Reserva[]): number {\n  return lista.length;\n}",
            },
          },
          right: {
            title: "O que o Node executa",
            verdict: "neutro",
            code: {
              lang: "js",
              code: "function total(lista           )         {\n  return lista.length;\n}",
            },
            text: "Os espaços ficam para que linha e coluna de um erro continuem batendo com o seu arquivo.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "sessenta-mais-dez",
            kind: "prever",
            lang: "ts",
            level: "pratica",
            title: "Sessenta mais dez",
            prompt:
              "O editor sublinha a linha 5, e alguém roda o arquivo mesmo assim, com `node conta.ts`. Escreva as três linhas que aparecem.",
            code: 'function comFolga(minutos: number): number {\n  return minutos + 10;\n}\n\nconst doCampo: number = "60";\nconst daTabela: number = 60;\n\nconsole.log(comFolga(doCampo));\nconsole.log(comFolga(daTabela));\nconsole.log(typeof doCampo);',
            accept: ["6010\n70\nstring"],
            hints: [
              "Risque do código tudo o que é recado: cada `: number`. O que sobra é o que roda.",
              "Texto com sinal de mais cola. O recado não converteu nada.",
            ],
            explain:
              "O recado diz número, o valor é texto, e vence o valor. O programa termina sem reclamar, com uma lavagem de 6010 minutos. Um tipo errado não para o Node. Só para você, se você olhar.",
          },
        },
        {
          k: "texto",
          text: "Quem olha pelo projeto inteiro é outro programa, o `tsc`. Ele compara cada uso com o tipo e não executa nada. Instale com `npm install -D typescript @types/node`: o `-D` anota que a biblioteca é só do desenvolvimento. O `@types/node` ensina ao `tsc` o que existe no Node.",
        },
        {
          k: "codigo",
          lang: "json",
          title: "tsconfig.json, na raiz do projeto",
          code: '{\n  "compilerOptions": {\n    "strict": true,\n    "module": "nodenext",\n    "types": ["node"],\n    "allowImportingTsExtensions": true,\n    "erasableSyntaxOnly": true,\n    "verbatimModuleSyntax": true,\n    "noEmit": true\n  }\n}',
          notes: [
            {
              from: 3,
              text: "Liga as conferências mais úteis. Sem ela, um recado esquecido passa calado.",
            },
            { from: 6, text: "Aceita o `.ts` no fim do `import`, que o Node exige." },
            {
              from: 7,
              text: "Acusa no editor o que o Node não sabe apagar. Alguns recursos do TypeScript, como o `enum`, viram código de verdade, e o Node se recusa a abrir o arquivo.",
            },
            {
              from: 8,
              text: "Cobra `import type` quando o que se importa é só um tipo. Sem a palavra, o Node procura um valor com aquele nome e não acha.",
            },
            {
              from: 9,
              text: "Só confere, sem gerar arquivo. A linha 6 depende desta: sem ela, o próprio `tsconfig.json` aparece com erro.",
            },
          ],
        },
        {
          k: "terminal",
          title: "O mesmo tipo de erro, visto pelos dois",
          lines: [
            { cmd: "node conta.ts" },
            { out: "6010\n70\nstring" },
            { cmd: "npx tsc --noEmit" },
            {
              out: "conta.ts(5,7): error TS2322: Type 'string' is not assignable to type 'number'.",
            },
          ],
        },
        {
          k: "texto",
          text: 'Leia a linha do `tsc` como a do Node: arquivo, linha, coluna e a frase. `--noEmit` pede só a conferência, sem gerar arquivo. O Node não lê o `tsconfig.json` e não chama o `tsc`, então esse passo só acontece se você o pedir. Ponha `"tipos": "tsc --noEmit"` nos apelidos do `package.json` e rode antes de cada publicação.',
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "does not provide an export named 'Reserva'",
          text: "O Node dá essa mensagem quando você escreve `import { Reserva }` para um tipo. O recado foi apagado do outro arquivo, então não há nada com esse nome para trazer. Escreva `import type { Reserva }`, e a linha inteira some na execução. Com `verbatimModuleSyntax`, o `tsc` avisa antes: `must be imported using a type-only import`.",
        },
        {
          k: "texto",
          text: "Para trazer a sua fatia, não troque tudo de uma vez. Renomeie um arquivo por vez, de `.js` para `.ts`, acerte a extensão nos `import` de quem o usa e rode o programa: ele precisa continuar igual. Só depois rode o `tsc` e comece a anotar pelas funções que os outros arquivos chamam.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-percebe-primeiro",
            kind: "associar",
            level: "pratica",
            title: "Quem percebe primeiro?",
            prompt:
              "Quatro defeitos do mesmo projeto. Ligue cada um a quem o percebe primeiro. No segundo caso, alguém pulou o `tsc` e foi direto para o `node servidor.ts`.",
            pairs: [
              {
                left: 'No código está escrito `const minutos: number = "60"`',
                right: "O `tsc`, antes de o programa rodar",
              },
              {
                left: "Há um `enum` no arquivo, e o passo de conferir tipos foi pulado",
                right: "O Node, que se recusa a abrir",
              },
              {
                left: 'Chegou um pedido com `"minutos": "sessenta"`',
                right: "Só um `if` seu, escrito para isso",
              },
              {
                left: "O desconto foi calculado sobre o valor errado, número com número",
                right: "Nenhum deles: só uma prova com o resultado esperado",
              },
            ],
            hints: [
              "O `tsc` lê o que está escrito no projeto. Quais destes defeitos estão escritos ali?",
              "O Node só reclama do que não consegue apagar.",
            ],
            explain:
              "Cada defesa enxerga uma parte. O `tsc` vê o seu código e nunca vê um pedido. A conferência vê o pedido. E as contas certas continuam dependendo das provas que você escreve desde a fase passada.",
          },
        },
      ],
    },
    {
      id: "o-que-chega-de-fora",
      title: "O que chega de fora",
      covers: ["fs-tipos-nos-dois-lados--unknown", "fs-tipos-nos-dois-lados--as-nao-converte"],
      blocks: [
        {
          k: "texto",
          text: "O corpo de um pedido, a resposta de um `fetch`, um arquivo lido do disco: nada disso estava no projeto quando o `tsc` olhou. O nome honesto desse tipo é `unknown`, desconhecido. Com ele o editor não deixa fazer nada: `bruto.apto` fica vermelho até você perguntar o que `bruto` é. Cada pergunta estreita a dúvida.",
        },
        {
          k: "comparacao",
          left: {
            title: "Mandar acreditar",
            verdict: "evite",
            code: {
              lang: "ts",
              code: 'const r = JSON.parse(texto) as Reserva;\nconst dobro = r.minutos * 2;\n// chegou "sessenta": dobro vale NaN',
            },
            text: "`as` quer dizer trate como. Não olha o valor nem converte: só cala o editor.",
          },
          right: {
            title: "Perguntar",
            verdict: "prefira",
            code: {
              lang: "ts",
              code: 'const bruto: unknown = JSON.parse(texto);\nif (typeof bruto === "object" && bruto !== null) {\n  // daqui para dentro, é uma ficha\n}',
            },
            text: "Cada `if` é uma conferência que roda de verdade, com o pedido na mão.",
          },
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Do desconhecido ao apartamento, uma pergunta por vez",
          code: 'function lerApto(bruto: unknown): string | null {\n  if (typeof bruto !== "object" || bruto === null) return null;\n  if (!("apto" in bruto)) return null;\n  if (typeof bruto.apto !== "string") return null;\n  return bruto.apto;\n}',
          notes: [
            {
              from: 1,
              text: "Entra qualquer coisa. Sai um texto ou `null`, e quem chama é obrigado a tratar os dois.",
            },
            {
              from: 3,
              text: '`"apto" in bruto` pergunta se a ficha tem esse campo. Antes desta linha, o editor não deixa nem escrever `bruto.apto`.',
            },
            {
              from: 5,
              text: "Aqui ele já sabe que é texto. Nenhum `as` foi preciso: as perguntas provaram.",
            },
          ],
        },
        {
          k: "texto",
          text: 'A pergunta sobre `null` está ali por causa de uma esquisitice antiga do JavaScript: `typeof null` responde `"object"`. E existe um tipo que é o contrário do `unknown`. Com `any`, tudo é permitido, e o silêncio se espalha para cada variável que encosta nele. `JSON.parse` devolve `any`. Por isso o recado `: unknown` na chegada é tão útil: ele religa a conferência.',
        },
        {
          k: "texto",
          text: "Há uma terceira forma de calar o editor: um ponto de exclamação no fim, como em `lista.find(...)!`. Ele jura que ali nunca vem nada. O `find` devolve `undefined` quando não acha, e a jura não muda isso. Procure no projeto por `as`, `any` e essa exclamação. Cada um marca um lugar em que alguém assumiu a responsabilidade no lugar do programa.",
        },
        {
          k: "texto",
          text: "Repare no que muda depois das perguntas. Do lado de fora, tudo é suspeito e cada campo pede um `if`. Do lado de dentro, quem recebe uma `Reserva` conferida não pergunta mais nada, e o recado diz a verdade. Se você encontrar o mesmo `typeof` repetido em quatro funções, é sinal de que ninguém conferiu na entrada, e cada uma se defende sozinha.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "leia-a-reserva",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Leia a reserva",
            prompt:
              "Aqui você escreve em JavaScript, que é o que sobra depois de apagar os tipos. `lerReserva(bruto)` recebe qualquer coisa e nunca pode cair. Se tudo serve, devolve `{ ok: true, valor }`, com um objeto novo que tem só os campos abaixo. Se não, `{ ok: false, erro }`, em que `erro` é o nome do primeiro campo que não serve, nesta ordem:\n- `apto`: texto, e não só espaços;\n- `maquina`: número inteiro, a partir de 1;\n- `minutos`: número inteiro, a partir de 0;\n- `observacao`: pode faltar; se vier, é texto.\n\nQuando `bruto` nem é uma ficha, `erro` é uma frase sua. Número escrito como texto não serve, e nada é convertido.",
            starter: `function lerReserva(bruto) {
  return { ok: true, valor: bruto };
}

console.log(lerReserva({ apto: "12", maquina: 1, minutos: 60 }));
console.log(lerReserva({ apto: "12", maquina: 1, minutos: "sessenta" }));
`,
            solution: `function lerReserva(bruto) {
  if (typeof bruto !== "object" || bruto === null) return { ok: false, erro: "não é uma ficha" };

  const { apto, maquina, minutos, observacao } = bruto;
  if (typeof apto !== "string" || apto.trim() === "") return { ok: false, erro: "apto" };
  if (!Number.isInteger(maquina) || maquina < 1) return { ok: false, erro: "maquina" };
  if (!Number.isInteger(minutos) || minutos < 0) return { ok: false, erro: "minutos" };
  if (observacao === undefined) return { ok: true, valor: { apto, maquina, minutos } };
  if (typeof observacao !== "string") return { ok: false, erro: "observacao" };
  return { ok: true, valor: { apto, maquina, minutos, observacao } };
}

console.log(lerReserva({ apto: "12", maquina: 1, minutos: 60 }));
console.log(lerReserva({ apto: "12", maquina: 1, minutos: "sessenta" }));
`,
            tests: [
              {
                name: "reserva certa passa, com e sem observação",
                hint: "A observação só entra no resultado quando veio.",
                expr: '[lerReserva({ apto: "12", maquina: 1, minutos: 60 }), lerReserva({ apto: "31B", maquina: 2, minutos: 30, observacao: "" })].map((r) => [r?.ok, r?.valor?.apto, r?.valor?.maquina, r?.valor?.minutos, r?.valor?.observacao ?? null])',
                expect: '[[true,"12",1,60,null],[true,"31B",2,30,""]]',
              },
              {
                name: "zero minuto é um número, e passa",
                hint: "`!minutos` é verdadeiro para o zero. Pergunte se é inteiro.",
                expr: 'lerReserva({ apto: "12", maquina: 1, minutos: 0 })?.ok',
                expect: "true",
              },
              {
                name: "número escrito como texto é recusado, e não convertido",
                hint: '`Number.isInteger("60")` é falso. Não passe pelo `Number` antes.',
                expr: '[lerReserva({ apto: "12", maquina: 1, minutos: "60" }), lerReserva({ apto: "12", maquina: "1", minutos: 60 })].map((r) => [r?.ok, r?.erro])',
                expect: '[[false,"minutos"],[false,"maquina"]]',
              },
              {
                name: "apto em número, vazio, só espaços ou ausente é recusado",
                expr: '[12, "", "  ", undefined, null].map((apto) => lerReserva({ apto, maquina: 1, minutos: 60 })?.erro)',
                expect: '["apto","apto","apto","apto","apto"]',
              },
              {
                name: "máquina 0, fração e minuto negativo são recusados",
                expr: '[lerReserva({ apto: "1", maquina: 0, minutos: 5 }), lerReserva({ apto: "1", maquina: 1, minutos: 1.5 }), lerReserva({ apto: "1", maquina: 1, minutos: -1 }), lerReserva({ apto: "1", maquina: 1 })].map((r) => r?.erro)',
                expect: '["maquina","minutos","minutos","minutos"]',
              },
              {
                name: "observação que veio e não é texto é recusada",
                hint: "Faltar é `undefined`. `null` é um valor que veio.",
                expr: '[7, null].map((observacao) => lerReserva({ apto: "1", maquina: 1, minutos: 5, observacao })?.erro)',
                expect: '["observacao","observacao"]',
              },
              {
                name: "dois campos ruins: conta o primeiro da ordem",
                expr: 'lerReserva({ apto: "", maquina: 0, minutos: "x" })?.erro',
                expect: '"apto"',
              },
              {
                name: "nada, número, texto e lista não são reserva, e nada quebra",
                hint: "Antes de ler um campo, pergunte se é um objeto e se não é `null`.",
                expr: '[null, undefined, 8, "oi", []].map((b) => [lerReserva(b)?.ok, typeof lerReserva(b)?.erro])',
                expect:
                  '[[false,"string"],[false,"string"],[false,"string"],[false,"string"],[false,"string"]]',
              },
              {
                name: "campo que ninguém pediu não atravessa",
                hint: "Monte um objeto novo com os campos conferidos, em vez de devolver `bruto`.",
                expr: 'Object.keys(lerReserva({ apto: "1", maquina: 1, minutos: 5, papel: "sindico" })?.valor ?? {}).filter((c) => c !== "observacao").sort()',
                expect: '["apto","maquina","minutos"]',
              },
            ],
            hints: [
              "Uma recusa por linha, na ordem do enunciado. A primeira é sobre `bruto` inteiro.",
              "Para os números, `Number.isInteger(valor)` recusa texto, fração e ausência de uma vez.",
              "No fim, devolva `{ ok: true, valor: { apto, maquina, minutos } }`, e acrescente `observacao` só quando ela veio.",
            ],
            explain:
              "Em TypeScript, a primeira linha seria `function lerReserva(bruto: unknown): Leitura`, e o editor cobraria essas mesmas perguntas uma a uma, porque sem elas não há como chegar a uma `Reserva` sem usar `as`. Há uma limitação de propósito: a função para no primeiro erro. Com um formulário de seis campos isso irrita, e a aula do esquema resolve.",
          },
        },
      ],
    },
    {
      id: "um-arquivo-duas-pontas",
      title: "Um arquivo, duas pontas",
      covers: ["fs-tipos-nos-dois-lados--tipo-dividido"],
      blocks: [
        {
          k: "texto",
          text: 'Agora o defeito da sexta à noite. O tipo `Reserva` mora num arquivo só, `contrato/reserva.ts`, e as duas pontas o buscam com `import type { Reserva } from`, seguido do caminho: `"./contrato/reserva.ts"` no `servidor.ts`, que está na raiz, e `"../contrato/reserva.ts"` no `publico/tela.ts`, que precisa subir uma pasta. Troque o nome de um campo ali e rode o `tsc`:',
        },
        {
          k: "terminal",
          title: "Depois de trocar apto por apartamento no contrato",
          lines: [
            { cmd: "npx tsc --noEmit" },
            {
              out: "publico/tela.ts(3,41): error TS2339: Property 'apto' does not exist on type 'Reserva'.",
            },
            {
              out: "servidor.ts(15,30): error TS2339: Property 'apto' does not exist on type 'Reserva'.",
            },
          ],
        },
        {
          k: "texto",
          text: "A tela que ninguém ia lembrar de mexer aparece na lista, com linha e coluna. Duas condições fazem isso funcionar. O arquivo do contrato só descreve formato: se ele importar `banco.ts`, a tela arrasta o banco junto. E as duas pontas precisam estar no mesmo repositório, senão cada uma lê uma cópia.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "servidor.ts: o navegador não lê .ts",
          code: 'import { readFile } from "node:fs/promises";\nimport { stripTypeScriptTypes } from "node:module";\n\n// dentro da função que atende, no caminho /tela.ts\nconst fonte = await readFile("publico/tela.ts", "utf8");\nresposta.setHeader("Content-Type", "text/javascript; charset=utf-8");\nresposta.end(stripTypeScriptTypes(fonte));',
          notes: [
            {
              from: 7,
              text: "A mesma borracha que o Node usa, agora chamada por você. No Node 26 ela ainda é experimental, e um aviso no terminal diz isso. Na página, o `src` do `<script>` passa a ser `tela.ts`.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "trocar-o-nome-de-um-campo",
            kind: "ordenar",
            level: "pratica",
            title: "Trocar o nome de um campo",
            prompt:
              "Desta vez você vai trocar `apto` por `apartamento` sem estragar o sábado de ninguém. Ponha os passos na ordem.",
            items: [
              "Mudar o nome do campo em `contrato/reserva.ts`",
              "Rodar `npx tsc --noEmit` e ler as linhas acusadas na tela e no servidor",
              "Consertar cada linha acusada, sem escrever `as`",
              "Rodar o `tsc` de novo e ver que ele não acusa mais nada",
              "Ligar o servidor e rodar as provas de `pedir.ts`, com pedidos de verdade",
              "Registrar tudo num commit só",
            ],
            hints: [
              "A lista de linhas para consertar só existe depois que alguma coisa mudou.",
              "O silêncio do `tsc` não diz que o programa funciona. O que falta fazer depois dele?",
            ],
            explain:
              "O contrato muda primeiro, de propósito: a lista de erros vira a lista de tarefas. As provas continuam necessárias, porque o `tsc` não sabe se o banco também mudou o nome da coluna. E quem está com a página aberta desde ontem ainda usa o nome antigo. Isso é assunto da última aula desta fase.",
          },
        },
      ],
    },
    {
      id: "tres-fichas-e-nao-uma",
      title: "Três fichas, e não uma",
      covers: ["fs-tipos-nos-dois-lados--tres-tipos"],
      blocks: [
        {
          k: "texto",
          text: "Com o tipo dividido na mão, vem a vontade de usar um só para tudo. São três, porque respondem a três perguntas: o que a tabela guarda, o que viaja e o que está no formulário neste instante.",
        },
        {
          k: "tabela",
          caption: "A mesma reserva, vista de três lugares",
          head: ["Pergunta", "No banco", "No contrato", "No formulário"],
          rows: [
            ["Quem", "`morador_id: 31`", '`apto: "31"`', '`apto: "3"`, ainda digitando'],
            ["Desistiu?", "`cancelada_em`: hora ou nada", "`cancelada`: sim ou não", "Não existe"],
            ["Início", '`inicio: "08:00"`', '`inicio: "08:00"`', '`inicio: ""`, em branco'],
            ["Recado do síndico", "Existe", "Não sai daqui", "Não existe"],
          ],
        },
        {
          k: "texto",
          text: "Usar a ficha do banco nas três poupa dez linhas hoje. Em troca, a tela passa a depender do nome de cada coluna, e uma coluna nova viaja até o aparelho de todo mundo sem que ninguém decida isso. No servidor, uma função pequena faz a passagem e fica sendo o único lugar que conhece os dois lados.",
        },
        {
          k: "texto",
          text: "Na outra ponta acontece parecido. No formulário tudo é texto, inclusive a máquina, e um campo pela metade é normal: a pessoa ainda está digitando. Descreva essa ficha com `string` em todos os campos e converta uma vez só, na hora de enviar. Se o tipo da tela disser que `maquina` é número, você vai escrever `as` no primeiro dia para guardar um campo vazio.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "da-tabela-para-o-contrato",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Da tabela para o contrato",
            prompt:
              "Escreva `paraContrato(linha)`. Ela recebe uma linha da tabela e devolve um objeto novo com exatamente estes campos: `id`, `apto`, `maquina`, `inicio`, `fim` e `cancelada`.\n- `cancelada` é `true` quando `cancelada_em` tem uma data, e `false` quando é `null`;\n- nenhuma outra coluna sai, nem as que forem criadas depois;\n- a linha recebida não muda.",
            starter: `${LINHA}
function paraContrato(linha) {
  return linha;
}

console.log(paraContrato(linha));
`,
            solution: `${LINHA}
function paraContrato(linha) {
  return {
    id: linha.id,
    apto: linha.apto,
    maquina: linha.maquina,
    inicio: linha.inicio,
    fim: linha.fim,
    cancelada: linha.cancelada_em !== null,
  };
}

console.log(paraContrato(linha));
`,
            tests: [
              {
                name: "a reserva ativa sai com os seis campos",
                expr: "[paraContrato(linha)].map((c) => [c?.id, c?.apto, c?.maquina, c?.inicio, c?.fim, c?.cancelada])[0]",
                expect: '[7,"31",1,"08:00","12:00",false]',
              },
              {
                name: "a cancelada sai com `true`, e não com a data",
                hint: "`cancelada` é uma pergunta: a data existe?",
                expr: 'paraContrato({ ...linha, id: 8, cancelada_em: "2027-03-19 21:04" })?.cancelada',
                expect: "true",
              },
              {
                name: "nenhuma outra coluna sai, nem uma criada amanhã",
                hint: "Escolha os campos que saem. Uma lista do que é proibido não conhece a coluna de amanhã.",
                expr: 'Object.keys(paraContrato({ ...linha, telefone: "não é da sua conta" }) ?? {}).sort()',
                expect: '["apto","cancelada","fim","id","inicio","maquina"]',
              },
              {
                name: "a linha da tabela continua inteira",
                hint: "Crie um objeto novo. `delete linha.campo` mexe no original.",
                expr: "(() => { const copia = { ...linha }; paraContrato(copia); return Object.keys(copia).length === Object.keys(linha).length && copia.cancelada_em === null && Object.keys(linha).length === 8; })()",
                expect: "true",
              },
            ],
            hints: [
              "Devolva um objeto escrito por você, campo por campo.",
              "Para `cancelada`, use uma comparação: `linha.cancelada_em !== null` já dá `true` ou `false`.",
            ],
            explain:
              "A função parece burocracia até o dia em que alguém cria a coluna `telefone`. Com `{ ...linha }`, ela sairia na resposta na mesma hora. Aqui, para sair, alguém precisa escrever o nome dela. O caminho fechado é o de partida, e abrir é uma decisão.",
          },
        },
        {
          k: "texto",
          text: "O desafio não pede código novo. É o trabalho que você vai fazer toda vez que receber um arquivo `.ts` de outra pessoa, ou de um assistente de IA: ler com desconfiança e achar onde o editor foi calado.",
        },
      ],
    },
  ],
  challenge: {
    id: "promessas-que-ninguem-conferiu",
    kind: "achar-linha",
    lang: "ts",
    level: "desafio",
    title: "Promessas que ninguém conferiu",
    prompt:
      "O `tsc` não acusa nada neste arquivo, e a tela já quebrou duas vezes por causa dele. Marque as quatro linhas em que se afirma o formato de um valor que ninguém conferiu, ou em que a conferência foi desligada. Há um lugar em que o dado de fora é tratado do jeito certo: não o marque.",
    code: 'import type { Reserva } from "./contrato/reserva.ts";\n\nexport async function buscarDia(dia: string) {\n  const resposta = await fetch("/reservas?dia=" + dia);\n  const lista: Reserva[] = await resposta.json();\n  return lista;\n}\n\nexport function receber(texto: string) {\n  const corpo: unknown = JSON.parse(texto);\n  return corpo as Reserva;\n}\n\nexport function primeiraDo(apto: string, lista: Reserva[]) {\n  return lista.find((r) => r.apto === apto)!;\n}\n\nexport function motivo(texto: string) {\n  const lido: unknown = JSON.parse(texto);\n  if (typeof lido === "object" && lido !== null && "erro" in lido) return String(lido.erro);\n  return "sem explicação";\n}\n\nexport function minutosDoDia(lista: any) {\n  return lista.length * 60;\n}',
    lines: [5, 11, 15, 24],
    hints: [
      "Procure as três formas de calar o editor que a aula mostrou. Cada uma aparece uma vez.",
      "A quarta não usa nenhuma palavra suspeita. No navegador, `resposta.json()` devolve `any`, e um recado em cima de `any` passa sem pergunta.",
      "`unknown` é o começo certo. Veja o que acontece com ele na linha seguinte, em cada uma das duas funções.",
    ],
    explain:
      "Na linha 5, o recado `Reserva[]` parece cuidado e é um palpite: se o servidor mandar uma recusa, `lista` será `{ erro: ... }`. Na 11, o `unknown` da linha de cima foi jogado fora. Na 15, um apartamento sem reserva derruba quem chamar. Na 24, `any` aceita até um número, e a conta dá `NaN`. A função `motivo` recebe o mesmo tipo de texto e pergunta antes de ler. Conserte as outras com ela como modelo.",
  },
  recap: [
    "Tipo é um recado para o editor e para o `tsc`. O Node apaga e executa.",
    "Anote o que entra e o que sai das funções, e liste os valores que valem com `|`.",
    "`npx tsc --noEmit` é um passo à parte, e só acontece se alguém o rodar.",
    "O que vem de fora é `unknown` até você perguntar; `as`, `any` e `!` só calam a pergunta.",
    "Um arquivo de contrato para as duas pontas, e três fichas: banco, contrato e tela.",
  ],
};
