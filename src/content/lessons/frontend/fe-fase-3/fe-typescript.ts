import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "fe-typescript",
  opening:
    "O site de uma loja que imprime fotos mostrou três coisas juntas para o mesmo cliente: a barra em 100%, o aviso `Falhou, tente de novo` e o protocolo do pedido. Ele tentou de novo e recebeu duas caixas com as mesmas fotos do casamento. O código guardava o envio em três variáveis de sim ou não, e nada impedia que duas ficassem ligadas ao mesmo tempo. Dá para escrever esse código de um jeito em que a tela absurda nem compile?",
  goal: "No fim você acha num tipo a tela absurda que ele ainda aceita, faz o compilador apontar o caso esquecido, tira tipos de uma lista só e confere de verdade o dado que vem de fora.",
  chapters: [
    {
      id: "o-tipo-some-antes-de-rodar",
      title: "O tipo some antes de rodar",
      covers: ["fe-typescript--o-que-some-na-execucao"],
      blocks: [
        {
          k: "texto",
          text: 'TypeScript é JavaScript com anotações. Em `const total: number = 3`, o que vem depois dos dois pontos diz o que cabe ali. Um programa chamado `tsc` lê o projeto e confere se o resto combina com as anotações: trocar o `3` por `"3"` já dá erro, antes de abrir a página.',
        },
        {
          k: "texto",
          text: 'Você escreve menos tipos do que parece. O compilador deduz os das variáveis: `const nomes = ["praia"]` já é uma lista de textos, e pôr um número nela dá erro. Anote onde ele não tem de onde tirar: os parâmetros das funções e os dados que passam de um arquivo para outro. Anotar também o que a função devolve compensa nas que o time inteiro usa, porque o erro aparece dentro dela, e não em quem chamou.',
        },
        {
          k: "texto",
          text: "O navegador nunca vê isso. Ele só roda JavaScript, então tudo o que é tipo é apagado no caminho. Daí sai a regra que mais derruba gente: tipo não confere dado. `JSON.parse` e `resposta.json()` devolvem `any`, um tipo que aceita qualquer uso e desliga a conferência. Se você escreve `as Pedido` em cima, o compilador acredita em você. Ninguém olhou o que chegou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-promessa-do-as",
            kind: "prever",
            level: "aquecimento",
            title: "A promessa do `as`",
            prompt:
              "O `tsc` aprova este arquivo sem nenhum aviso. Depois os tipos somem, e o que sobra roda. Escreva as três linhas do console.",
            lang: "ts",
            code: `type Pedido = { numero: number; fotos: number };

const texto = '{"numero":"17"}';
const pedido = JSON.parse(texto) as Pedido;

console.log(typeof pedido.numero);
console.log(pedido.numero + 1);
console.log(pedido.fotos);`,
            accept: ["string\n171\nundefined"],
            hints: [
              "Risque a primeira linha e o `as Pedido`. O que sobra é JavaScript comum.",
              "No JSON, `17` está entre aspas. Somar 1 a um texto junta os dois.",
            ],
            explain:
              "O tipo dizia número, e chegou texto. O tipo dizia que havia `fotos`, e não havia. O `as` serve para quando você sabe algo que o compilador não tem como saber, e aqui você não sabia. Na revisão, trate cada `as` como uma pergunta: quem provou isso?",
          },
        },
      ],
    },
    {
      id: "ligar-o-rigor",
      title: "Ligar o rigor",
      covers: ["fe-typescript--rigor-da-configuracao"],
      blocks: [
        {
          k: "texto",
          text: "O quanto o `tsc` reclama depende do `tsconfig.json`. Três linhas valem mais que o resto do arquivo.",
        },
        {
          k: "codigo",
          lang: "json",
          title: "tsconfig.json, o essencial",
          code: `{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true
  },
  "include": ["src"]
}`,
          notes: [
            {
              from: 3,
              text: "Cobra o tipo de cada parâmetro e trata `null` e `undefined` como casos à parte. Vem ligado sozinho desde o TypeScript 6.0. Escreva mesmo assim: projeto antigo e versão antiga existem.",
            },
            {
              from: 4,
              text: "Lembra que `lista[0]` pode não existir. O `strict` não liga esta opção.",
            },
            { from: 5, text: "Só confere, sem gerar arquivos. Outra ferramenta monta a página." },
          ],
        },
        {
          k: "texto",
          text: "Essa outra ferramenta costuma apagar os tipos sem conferir nada. Então ponha `tsc --noEmit` entre as checagens que rodam a cada envio de código. O editor sublinha só o arquivo aberto, e a mudança que você fez num tipo pode ter quebrado outros dez.",
        },
        {
          k: "texto",
          text: "Num projeto antigo, ligar o `strict` de uma vez pode trazer centenas de erros, e a saída preguiçosa é calar cada um com `any`. Prefira ir por partes: ligue uma opção, conserte, ligue a próxima. E conte os `any` e os `as` que sobraram. Esse número só deveria descer.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-foto-que-pode-faltar",
            kind: "achar-linha",
            level: "pratica",
            title: "A foto que pode faltar",
            prompt:
              "Com a configuração acima, o `tsc` acusa uma linha só deste arquivo. Qual? Para ele, `fotos` é uma lista de textos, sem tamanho conhecido.",
            lang: "ts",
            code: `const fotos = ["praia.jpg", "bolo.jpg"];

const capa = fotos[0];
if (capa !== undefined) console.log(capa.length);

for (const foto of fotos) console.log(foto.toUpperCase());

const segunda = fotos[1];
console.log(segunda.toUpperCase());

const ultima = fotos.pop();
console.log(ultima?.length ?? 0);`,
            lines: [9],
            hints: [
              "Pegar um item pela posição é permitido. O erro aparece quando alguém usa o item sem perguntar se ele existe.",
              "Três variáveis vêm de uma posição: `capa`, `segunda` e `ultima`. Qual delas é usada sem cuidado?",
            ],
            explain:
              "A mensagem é `'segunda' is possibly 'undefined'`. Na linha 4 há uma pergunta antes, na 12 há um `?.`, e o `for...of` só entrega itens que existem. Você enxerga dois itens na linha 1, mas o tipo guardou só que é uma lista de textos, e listas mudam de tamanho.",
          },
        },
      ],
    },
    {
      id: "um-estado-por-vez",
      title: "Um estado por vez",
      covers: ["fe-typescript--uniao-discriminada"],
      blocks: [
        {
          k: "texto",
          text: "Volte à tela do casamento. `enviando`, `falhou` e `recebido` são três valores de sim ou não, e isso dá oito combinações. A tela só tem quatro situações. As outras quatro são defeitos à espera de alguém. Cada booleano novo dobra a conta: com cinco, são 32.",
        },
        {
          k: "comparacao",
          left: {
            title: "Campos soltos",
            verdict: "evite",
            text: "Aceita `falhou` com `protocolo`, e `recebido` sem protocolo nenhum.",
            code: {
              lang: "ts",
              code: `type Envio = {
  enviando: boolean;
  falhou: boolean;
  recebido: boolean;
  motivo?: string;
  protocolo?: string;
};`,
            },
          },
          right: {
            title: "União discriminada",
            verdict: "prefira",
            text: "Um caso por vez, e cada um só com os dados que fazem sentido nele.",
            code: {
              lang: "ts",
              code: `type Envio =
  | { tipo: "escolhendo" }
  | { tipo: "enviando"; feitas: number; total: number }
  | { tipo: "falhou"; motivo: string }
  | { tipo: "recebido"; protocolo: string };`,
            },
          },
        },
        {
          k: "texto",
          text: 'A barra `|` se lê ou. O campo `tipo` existe em todos os casos com um texto diferente em cada um, e é por ele que o compilador sabe em qual está. Depois de `if (envio.tipo === "recebido")`, `envio.protocolo` existe. Fora dali, não. Veja o que acontece com quem insiste no absurdo.',
        },
        {
          k: "terminal",
          title: "Um estado misturado e uma leitura sem perguntar o caso",
          lines: [
            { cmd: "sed -n '20,21p' src/envio.ts" },
            {
              out: `const absurdo: Envio = { tipo: "falhou", motivo: "sem rede", protocolo: "F-20" };
export const numero = (envio: Envio) => envio.protocolo;`,
            },
            { cmd: "npx tsc --noEmit --pretty false" },
            {
              out: `src/envio.ts(20,62): error TS2353: Object literal may only specify known properties, and 'protocolo' does not exist in type '{ tipo: "falhou"; motivo: string; }'.
src/envio.ts(21,47): error TS2339: Property 'protocolo' does not exist on type 'Envio'.
  Property 'protocolo' does not exist on type '{ tipo: "escolhendo"; }'.`,
            },
          ],
        },
        {
          k: "texto",
          text: "Para chegar a uma boa união, comece longe do código. Liste as situações em que a pessoa pode estar, com uma frase para cada: escolhendo as fotos, esperando, recebeu um não, recebeu o protocolo. Depois pergunte o que a tela precisa mostrar em cada uma. As situações viram os casos, e as respostas viram os campos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-absurdo-que-sobrou",
            kind: "quiz",
            level: "pratica",
            title: "O absurdo que sobrou",
            prompt:
              'O agente modelou a galeria assim: `{ tipo: "carregando" } | { tipo: "erro"; mensagem: string } | { tipo: "pronto"; fotos: string[]; mensagem?: string }`. Que tela sem sentido este tipo ainda aceita?',
            options: [
              {
                text: "As fotos na tela e a mensagem de erro por cima",
                correct: true,
                feedback:
                  "O `?` deixou `mensagem` entrar em `pronto`. Campo opcional num caso é o booleano solto voltando pela janela.",
              },
              {
                text: "Um erro que não diz o que aconteceu",
                correct: false,
                feedback: "`mensagem` é obrigatória em `erro`. Sem ela, não compila.",
              },
              {
                text: "A galeria pronta, mas sem lista de fotos",
                correct: false,
                feedback:
                  "`fotos` é obrigatória em `pronto`. Ela pode vir vazia, e essa é outra tela para desenhar.",
              },
              {
                text: "O erro e o carregando ligados ao mesmo tempo",
                correct: false,
                feedback: "`tipo` guarda um valor só. É isso que a união resolve.",
              },
            ],
            hints: ["Procure o que é opcional. O que o `?` permite escrever?"],
            explain:
              'Se a tela precisa mostrar fotos antigas com um aviso, isso é outro caso, com nome próprio: `desatualizado`. Um limite para conhecer: o compilador acusa campo sobrando quando você escreve o objeto na hora. Se o mesmo objeto passa antes por uma variável, com `tipo: "pronto" as const`, o campo a mais entra calado.',
          },
        },
      ],
    },
    {
      id: "o-caso-que-alguem-esqueceu",
      title: "O caso que alguém esqueceu",
      covers: ["fe-typescript--caso-esquecido-vira-erro"],
      blocks: [
        {
          k: "texto",
          text: "Meses depois, a loja quer que o envio possa ser pausado. Quantas telas precisam mudar? Procurar à mão deixa sempre uma para trás. O truque é pedir ao compilador que prove que não sobrou nenhum caso.",
        },
        {
          k: "texto",
          text: "O tipo `never` é o que não tem nenhum valor. Dentro de um `switch`, cada `case` tira um caso da união. No `default`, se todos foram tratados, o que sobra é `never`, e `const nunca: never = envio` compila. Se alguém criar `pausado` e esquecer desta tela, sobra `pausado`, e a linha deixa de compilar com o nome do que faltou.",
        },
        {
          k: "texto",
          text: "Uma função que promete devolver texto ganha um aviso mesmo sem esse truque: `Function lacks ending return statement`. Ele não diz qual caso faltou, e some quando a função não devolve nada, como a que só liga e desliga botões. A linha do `never` funciona nas duas.",
        },
        {
          k: "terminal",
          title: "O estado novo entrou na união, e o `switch` não soube",
          lines: [
            { cmd: "npx tsc --noEmit --pretty false" },
            {
              out: `src/frase.ts(16,13): error TS2322: Type '{ tipo: "pausado"; feitas: number; }' is not assignable to type 'never'.`,
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-rede-embaixo-do-switch",
            kind: "lacunas",
            level: "pratica",
            title: "A rede embaixo do `switch`",
            prompt:
              "Complete a função para que um estado novo, criado por qualquer pessoa do time, quebre a compilação aqui. Se mesmo assim um valor estranho chegar com a página rodando, ela lança um erro.",
            lang: "ts",
            template: `type Envio =
  | { tipo: "enviando"; feitas: number }
  | { tipo: "falhou"; motivo: string };

function frase(envio: Envio): string {
  switch (envio.{{1}}) {
    case "enviando":
      return \`\${envio.{{2}}} fotos enviadas\`;
    case "falhou":
      return envio.motivo;
    {{3}}: {
      const nunca: {{4}} = {{5}};
      throw new Error(\`Estado sem tela: \${JSON.stringify(nunca)}\`);
    }
  }
}`,
            blanks: [
              { accept: ["tipo"] },
              { accept: ["feitas"] },
              { accept: ["default"] },
              { accept: ["never"] },
              { accept: ["envio"] },
            ],
            hints: [
              "A primeira lacuna é o campo que existe em todos os casos.",
              "Se nada sobrou, o tipo do que sobrou não tem nenhum valor. Que palavra é essa?",
              "A última é a variável que o `switch` veio estreitando.",
            ],
            explain:
              "Um `default` que devolve texto vazio faria o contrário: esconderia o esquecimento para sempre. O `throw` cobre o que o compilador não vê, como um estado que veio do servidor. Com essa linha em cada `switch`, acrescentar um estado vira uma lista de tarefas escrita pelo `tsc`.",
          },
        },
        {
          k: "texto",
          text: "O caminho contrário também se testa. O comentário `// @ts-expect-error` diz que a linha seguinte precisa dar erro. Se um dia ela compilar, porque alguém afrouxou o tipo, o `tsc` avisa: `Unused '@ts-expect-error' directive.` É um teste para o tipo: escreva um absurdo por linha e deixe no projeto.",
        },
      ],
    },
    {
      id: "perguntar-antes-de-usar",
      title: "Perguntar antes de usar",
      covers: ["fe-typescript--estreitamento"],
      blocks: [
        {
          k: "texto",
          text: "O que o `switch` fez tem nome: estreitamento. Você faz uma pergunta em JavaScript comum, e dentro daquele `if` o tipo fica menor. Quando não sabe nada sobre um valor, o tipo honesto é `unknown`. Ele guarda qualquer coisa e não deixa usar sem perguntar. `any` também guarda qualquer coisa, e deixa usar de qualquer jeito; quem recebe o resultado herda a cegueira.",
        },
        {
          k: "tabela",
          caption: "O que cada pergunta prova sobre um `unknown`",
          head: ["Pergunta", "O que fica provado", "Cuidado"],
          rows: [
            ['`typeof v === "string"`', "é texto", "vazio também é texto"],
            [
              '`typeof v === "object"`',
              "é objeto, lista ou `null`",
              "`null` passa: pergunte `v !== null` junto",
            ],
            ["`Array.isArray(v)`", "é uma lista", "os itens viram `any`: confira um por um"],
            [
              '`"nome" in v`',
              "o campo existe",
              "só depois de provar que é objeto; o valor continua `unknown`",
            ],
            ['`v.tipo === "falhou"`', "é aquele caso da união", "só serve quando já há uma união"],
          ],
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Uma pergunta com nome",
          code: `function ehTexto(valor: unknown): valor is string {
  return typeof valor === "string";
}

const recebidos: unknown[] = ["praia.jpg", null, 3];
const nomes = recebidos.filter(ehTexto);
console.log(nomes.map((nome) => nome.toUpperCase()));`,
          notes: [
            {
              from: 1,
              text: "`valor is string` conta ao compilador o que um `true` significa. Ele não confere a sua palavra: se o corpo devolvesse sempre `true`, compilaria do mesmo jeito.",
            },
            { from: 6, text: "`nomes` passa a ser `string[]`, sem nenhum `as`." },
          ],
          output: "[ 'PRAIA.JPG' ]",
        },
        {
          k: "exercicio",
          exercise: {
            id: "de-onde-vier",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "De onde vier",
            prompt:
              "O nome da foto chega de três lugares, cada um de um jeito. Escreva `nomesDe(entrada)`, que devolve sempre uma lista de textos:\n- texto vira uma lista com ele\n- lista fica só com os itens que são texto\n- objeto com `nome` em texto vira uma lista com esse nome\n- qualquer outra coisa, inclusive `null`, vira lista vazia\n\nAqui você escreve em JavaScript: é o que roda depois que os tipos somem.",
            starter: `function nomesDe(entrada) {
  if (typeof entrada === "object") return [entrada.nome];
  return [entrada];
}

console.log(nomesDe("praia.jpg"));
console.log(nomesDe(["praia.jpg", 3, "bolo.jpg"]));
`,
            solution: `function nomesDe(entrada) {
  if (typeof entrada === "string") return [entrada];
  if (Array.isArray(entrada)) return entrada.filter((item) => typeof item === "string");
  if (typeof entrada === "object" && entrada !== null && typeof entrada.nome === "string") {
    return [entrada.nome];
  }
  return [];
}

console.log(nomesDe("praia.jpg"));
console.log(nomesDe(["praia.jpg", 3, "bolo.jpg"]));
`,
            tests: [
              {
                name: "um texto vira uma lista com ele",
                expr: `nomesDe("praia.jpg")`,
                expect: `["praia.jpg"]`,
              },
              {
                name: "da lista ficam só os textos",
                hint: "`typeof []` é `object`. Pergunte por `Array.isArray` antes.",
                expr: `[nomesDe(["a.jpg", 3, null, "b.jpg", { nome: "c.jpg" }]), nomesDe([])]`,
                expect: `[["a.jpg", "b.jpg"], []]`,
              },
              {
                name: "do objeto sai o nome",
                expr: `nomesDe({ nome: "bolo.jpg", megas: 4 })`,
                expect: `["bolo.jpg"]`,
              },
              {
                name: "objeto sem nome, ou com nome que não é texto, vira lista vazia",
                hint: "O campo existir não diz de que tipo ele é.",
                expr: `[nomesDe({}), nomesDe({ nome: 7 }), nomesDe({ nome: null })]`,
                expect: `[[], [], []]`,
              },
              {
                name: "`null`, `undefined` e número viram lista vazia",
                hint: "`typeof null` também é `object`, e ler um campo de `null` quebra.",
                expr: `[nomesDe(null), nomesDe(undefined), nomesDe(5), nomesDe(true)]`,
                expect: `[[], [], [], []]`,
              },
            ],
            hints: [
              "Uma pergunta por linha, cada uma com o seu `return`. O que não respondeu a nenhuma sobra para o fim.",
              "Texto primeiro, lista depois, objeto por último: assim a pergunta mais larga não engole as outras.",
              '`typeof entrada === "object" && entrada !== null && typeof entrada.nome === "string"`',
            ],
            explain:
              "Cada pergunta sua é código de verdade, que roda e protege. No TypeScript, com `entrada: unknown`, o compilador acompanharia as mesmas perguntas e recusaria qualquer uso feito antes delas. A primeira linha do código inicial, por exemplo, não compilaria: `entrada` poderia ser `null`.",
          },
        },
      ],
    },
    {
      id: "uma-lista-um-tipo",
      title: "Uma lista, um tipo",
      covers: ["fe-typescript--fonte-unica", "fe-typescript--opcoes-que-se-excluem"],
      blocks: [
        {
          k: "texto",
          text: "A tela tem um menu com os tamanhos, e o tipo tem os mesmos tamanhos escritos outra vez. Um dia alguém muda só um dos dois. Guarde a lista como valor, que existe na página, e tire o tipo dela.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "A lista manda, o tipo obedece",
          code: `const TAMANHOS = ["10x15", "13x18", "20x30"] as const;
type Tamanho = (typeof TAMANHOS)[number];

const LARGURA = {
  "10x15": 10,
  "13x18": 13,
  "20x30": 20,
} satisfies Record<Tamanho, number>;`,
          notes: [
            {
              from: 1,
              text: "`as const` guarda os textos exatos. Sem ele, o tipo seria uma lista de textos quaisquer.",
            },
            {
              from: 2,
              text: 'O tipo de um item da lista: `"10x15" | "13x18" | "20x30"`. Apesar do nome, este `as` não promete nada sobre dado de fora.',
            },
            {
              from: 8,
              text: "`Record` pede uma chave para cada tamanho. Tamanho novo na lista, e esta linha cobra a largura dele.",
            },
          ],
        },
        {
          k: "texto",
          text: "`satisfies` confere o formato e mantém o que o compilador já sabia. Uma anotação troca: em `const papel: Papel = { gramas: 230 }`, se `gramas` for opcional em `Papel`, quem lê precisa perguntar de novo se ela existe, mesmo com o 230 à vista. Com `satisfies Papel`, `papel.gramas` é um número. Para o resto, derive em vez de repetir: `Pick` escolhe campos de um tipo, e `Omit` tira.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-acabamento-novo",
            kind: "lacunas",
            level: "pratica",
            title: "O acabamento novo",
            prompt:
              "Complete para que acrescentar um acabamento à lista obrigue alguém a dizer em quantos dias ele fica pronto. `DIAS.canvas` continua sendo um número, e a foto do carrinho tem tudo da foto, menos o peso em megas.",
            lang: "ts",
            template: `const ACABAMENTOS = ["fosco", "brilho", "canvas"] {{1}};
type Acabamento = (typeof ACABAMENTOS)[{{2}}];

const DIAS = {
  fosco: 2,
  brilho: 2,
  canvas: 5,
} {{3}} {{4}}<Acabamento, number>;

type Foto = { arquivo: string; megas: number; acabamento: Acabamento };
type FotoNoCarrinho = {{5}}<Foto, "megas">;`,
            blanks: [
              { accept: ["as const"] },
              { accept: ["number"] },
              { accept: ["satisfies", "as const satisfies"] },
              { accept: ["Record"] },
              { accept: ["Omit"] },
            ],
            hints: [
              "As quatro primeiras têm a mesma forma do exemplo dos tamanhos.",
              "Na última, um dos dois ajudantes escolhe campos e o outro tira. O enunciado diz menos.",
            ],
            explain:
              "Sem o `as const`, `Acabamento` seria `string`, e a rede inteira sumiria sem nenhum aviso: qualquer texto serviria. É o erro mais comum neste padrão. Confira passando o cursor sobre o nome do tipo no editor.",
          },
        },
        {
          k: "texto",
          text: "A mesma ideia serve para opções que não combinam. Um botão ou leva a um endereço, ou faz uma ação. A união de `{ href: string }` com `{ onClick: () => void }` parece dizer isso, mas o TypeScript aceita os dois juntos. Diga com todas as letras que o outro campo fica de fora:",
        },
        {
          k: "terminal",
          title: "Um botão que é link e ação ao mesmo tempo",
          lines: [
            { cmd: "cat src/botao.ts" },
            {
              out: `type Botao =
  | { href: string; onClick?: never }
  | { onClick: () => void; href?: never };

const ver: Botao = { href: "/fotos", onClick: () => {} };`,
            },
            { cmd: "npx tsc --noEmit --pretty false" },
            {
              out: `src/botao.ts(5,7): error TS2322: Type '{ href: string; onClick: () => void; }' is not assignable to type 'Botao'.
  Types of property 'onClick' are incompatible.
    Type '() => void' is not assignable to type 'undefined'.`,
            },
          ],
        },
      ],
    },
    {
      id: "genericos-com-motivo",
      title: "Genéricos com motivo",
      covers: ["fe-typescript--genericos-com-motivo"],
      blocks: [
        {
          k: "texto",
          text: "Você quer uma função que ache o maior item de qualquer lista: a foto mais pesada, o pedido mais antigo. Com `any`, ela aceita tudo e esquece o que recebeu. Um genérico lembra. `Item` é um nome para o tipo que vier, e liga o que entra ao que sai.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Entra uma lista de fotos, sai uma foto",
          code: `function maior<Item>(lista: Item[], peso: (item: Item) => number) {
  return lista.reduce((a, b) => (peso(b) > peso(a) ? b : a));
}

type Foto = { nome: string; megas: number };
const fotos: Foto[] = [{ nome: "praia", megas: 4 }, { nome: "bolo", megas: 9 }];

console.log(maior(fotos, (foto) => foto.megas).nome);`,
          notes: [
            {
              from: 8,
              text: "Ninguém escreveu `Foto` nesta linha. Se você errar e digitar `foto.mega`, o `tsc` responde `Did you mean 'megas'?`. Com `any`, a resposta seria silêncio.",
            },
          ],
          output: "bolo",
        },
        {
          k: "texto",
          text: "O teste para saber se o genérico tem motivo é contar. Se o nome aparece uma vez só, ele não liga nada a nada e pode sair. E, quando a mensagem de erro fica mais difícil que o defeito que o tipo evita, recue: uma união simples que o time inteiro sabe mudar vale mais que um tipo esperto.",
        },
        {
          k: "texto",
          text: "Às vezes a função precisa de um pedaço do item. `<Item extends { id: string }>` aceita qualquer tipo que tenha um `id` em texto, e continua lembrando do resto. Peça só o que a função usa: exigir uma `Foto` inteira para ler o `id` impede de usá-la com pedidos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-generico-trabalha",
            kind: "quiz",
            level: "pratica",
            title: "Qual genérico trabalha?",
            prompt:
              "Quatro funções que um agente escreveu, todas com um parâmetro de tipo. Em qual delas ele liga a entrada à saída, e por isso merece ficar?",
            options: [
              {
                text: "`function contar<T>(lista: T[]): number`",
                correct: false,
                feedback:
                  "`T` aparece uma vez só. `lista: unknown[]` faz o mesmo e se lê de primeira.",
              },
              {
                text: "`function primeira<T>(lista: T[]): T | undefined`",
                correct: true,
                feedback:
                  "Lista de fotos entra, foto ou `undefined` sai. Sem o genérico, quem chama perderia o tipo.",
              },
              {
                text: "`function avisar<T extends string>(texto: T): void`",
                correct: false,
                feedback: "Nada sai daqui. `texto: string` diz a mesma coisa.",
              },
              {
                text: "`function ler<T>(json: string): T`",
                correct: false,
                feedback:
                  "`T` só aparece na saída, e quem chama escolhe o que quiser. É um `as` disfarçado: ninguém conferiu o JSON.",
              },
            ],
            hints: ["Em cada uma, conte quantas vezes `T` aparece depois do `<T>`, e em que lado."],
            explain:
              "A última merece atenção na revisão, porque parece segura. `ler<Pedido>(texto)` compila com qualquer texto dentro. A versão honesta devolve `unknown`, e quem chama precisa provar o formato, que é o assunto do próximo capítulo.",
          },
        },
      ],
    },
    {
      id: "a-porta-de-entrada",
      title: "A porta de entrada",
      covers: ["fe-typescript--validar-na-fronteira"],
      blocks: [
        {
          k: "texto",
          text: "Rede, endereço da página, formulário e `localStorage` têm uma coisa em comum: quem escreveu o dado foi outro. Trate tudo o que vem de lá como `unknown` e faça passar por uma porta, uma função que devolve o dado conferido ou diz o que está errado. Depois da porta, o tipo é verdade, e o resto do código não precisa duvidar.",
        },
        {
          k: "texto",
          text: "Endereço, formulário e `localStorage` têm uma armadilha a mais: neles tudo é texto ou `null`. Se você converte com `Number`, texto vazio e `null` viram 0, e a pessoa que deixou o campo em branco acaba pedindo zero cópias. Pergunte se veio algo antes de converter, e confira o número depois.",
        },
        {
          k: "diagrama",
          caption: "O tipo só vale depois que alguém conferiu.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "a", label: "Rede", hint: "unknown" },
              { id: "b", label: "Validador", hint: "roda de verdade", accent: true },
              { id: "c", label: "Tela", hint: "Pedido" },
            ],
            edges: [
              { from: "a", to: "b" },
              { from: "b", to: "c", label: "conferido" },
            ],
          },
        },
        {
          k: "texto",
          text: "Para dois ou três formatos, escreva à mão. Quando forem muitos, uma biblioteca de esquema, como Zod ou Valibot, evita repetição: você descreve o formato uma vez, e dele saem a conferência que roda e o tipo que o compilador usa.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Um esquema, duas utilidades (Zod 4)",
          code: `import { z } from "zod";

const Pedido = z.object({
  numero: z.number().int(),
  tamanho: z.enum(["10x15", "13x18", "20x30"]),
  fotos: z.array(z.string()).min(1),
});
type Pedido = z.infer<typeof Pedido>;

const corpo = '{"numero":17,"tamanho":"10x15","fotos":null}';
const lido = Pedido.safeParse(JSON.parse(corpo));

if (lido.success) console.log(lido.data.fotos.length);
else console.log(lido.error.issues.map((i) => \`\${i.path.join(".")}: \${i.message}\`));`,
          notes: [
            { from: 8, text: "O tipo sai do esquema. Não há uma segunda versão para esquecer." },
            {
              from: 11,
              text: "`safeParse` não lança erro: devolve um resultado com `success`, que é uma união discriminada.",
            },
          ],
          output: "[ 'fotos: Invalid input: expected array, received null' ]",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ler-o-pedido",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Ler o pedido",
            prompt:
              'Escreva a porta à mão. `lerPedido(dado)` devolve `{ ok: true, pedido }` ou `{ ok: false, campo }`, com o nome do campo errado:\n- `numero`: número inteiro\n- `tamanho`: um dos textos de `TAMANHOS`\n- `fotos`: lista com pelo menos um item, todos texto\n- `recado`: texto; pode faltar ou vir `null`, e aí vira `""`\n- se `dado` nem é um objeto, `campo` é `"pedido"`\n\nO `pedido` tem só esses quatro campos, mesmo que venham outros. Os testes erram um campo por vez.',
            setup: `const __bom = (mais = {}) => ({ numero: 17, tamanho: "10x15", fotos: ["praia.jpg"], recado: "sem borda", ...mais });
const __ler = (dado) => {
  const r = lerPedido(dado);
  if (r.ok !== true) return r.ok === false ? r.campo : "faltou ok";
  return Object.fromEntries(Object.entries(r.pedido).sort());
};`,
            starter: `const TAMANHOS = ["10x15", "13x18", "20x30"];

function lerPedido(dado) {
  return { ok: true, pedido: dado };
}

console.log(lerPedido({ numero: 17, tamanho: "10x15", fotos: ["praia.jpg"], recado: null }));
`,
            solution: `const TAMANHOS = ["10x15", "13x18", "20x30"];

function lerPedido(dado) {
  const falta = (campo) => ({ ok: false, campo });
  if (typeof dado !== "object" || dado === null) return falta("pedido");

  const { numero, tamanho, fotos } = dado;
  const recado = dado.recado ?? "";
  if (!Number.isInteger(numero)) return falta("numero");
  if (!TAMANHOS.includes(tamanho)) return falta("tamanho");
  const soTextos = Array.isArray(fotos) && fotos.every((foto) => typeof foto === "string");
  if (!soTextos || fotos.length === 0) return falta("fotos");
  if (typeof recado !== "string") return falta("recado");

  return { ok: true, pedido: { numero, tamanho, fotos, recado } };
}

console.log(lerPedido({ numero: 17, tamanho: "10x15", fotos: ["praia.jpg"], recado: null }));
`,
            tests: [
              {
                name: "o pedido certo passa, só com os quatro campos",
                hint: "Monte um objeto novo com os campos conferidos. Devolver o próprio `dado` deixa passar o que ninguém olhou.",
                expr: `[__ler(__bom()), __ler(__bom({ numero: 0, admin: true }))]`,
                expect: `[{"fotos":["praia.jpg"],"numero":17,"recado":"sem borda","tamanho":"10x15"},{"fotos":["praia.jpg"],"numero":0,"recado":"sem borda","tamanho":"10x15"}]`,
              },
              {
                name: '`recado` que falta ou vem `null` vira `""`',
                hint: '`dado.recado ?? ""` cobre os dois casos.',
                expr: `[__ler(__bom({ recado: null })).recado, __ler({ numero: 1, tamanho: "20x30", fotos: ["a"] }).recado]`,
                expect: `["", ""]`,
              },
              {
                name: "número em texto, quebrado ou ausente é recusado",
                hint: '`Number.isInteger("17")` é falso, e é isso que você quer.',
                expr: `[__ler(__bom({ numero: "17" })), __ler(__bom({ numero: 1.5 })), __ler(__bom({ numero: undefined }))]`,
                expect: `["numero", "numero", "numero"]`,
              },
              {
                name: "tamanho fora da lista é recusado",
                expr: `[__ler(__bom({ tamanho: "15x21" })), __ler(__bom({ tamanho: null }))]`,
                expect: `["tamanho", "tamanho"]`,
              },
              {
                name: "fotos precisa ser lista, ter item e só texto",
                hint: "Um texto também tem `length`. Pergunte por `Array.isArray`, e depois confira cada item.",
                expr: `[__ler(__bom({ fotos: null })), __ler(__bom({ fotos: "praia.jpg" })), __ler(__bom({ fotos: [] })), __ler(__bom({ fotos: ["a", 3] }))]`,
                expect: `["fotos", "fotos", "fotos", "fotos"]`,
              },
              {
                name: "recado de outro tipo é recusado",
                hint: "`0` e `false` não são ausência. `??` só troca `null` e `undefined`.",
                expr: `[__ler(__bom({ recado: 5 })), __ler(__bom({ recado: 0 })), __ler(__bom({ recado: false }))]`,
                expect: `["recado", "recado", "recado"]`,
              },
              {
                name: "o que nem é objeto é recusado sem quebrar",
                hint: "`typeof null` é `object`.",
                expr: `[__ler(null), __ler(undefined), __ler("oi"), __ler(17)]`,
                expect: `["pedido", "pedido", "pedido", "pedido"]`,
              },
            ],
            hints: [
              "Comece pelo que não é objeto. Depois, uma linha por campo, cada uma com o seu `return`.",
              "`Number.isInteger`, `TAMANHOS.includes`, `Array.isArray` com `every`: uma ferramenta para cada campo.",
              "No fim, `{ ok: true, pedido: { numero, tamanho, fotos, recado } }`, escrito campo por campo.",
            ],
            explain:
              "Se a API passar a mandar `null` em `fotos`, você fica sabendo na porta, com o nome do campo, e não três telas depois. Repare que `TAMANHOS` trabalhou duas vezes: dela saiu o tipo no capítulo 6, e aqui ela confere o dado. O retorno, `ok` com dois casos, é uma união discriminada também.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-envio-sem-absurdo",
    kind: "codigo",
    runtime: "js",
    level: "desafio",
    title: "O envio sem absurdo",
    prompt:
      'Escreva `proximo(envio, evento)`, que recebe o estado e o que aconteceu e devolve o estado seguinte. Os tipos estão no comentário do código.\n1. `enviar`, em `escolhendo`: passa a `enviando`, com 0 `feitas` e o `total` do evento.\n2. `foto-enviada`, em `enviando`: soma 1 a `feitas`, sem passar do `total`.\n3. `resposta`, em `enviando`: se `corpo` é um objeto com `protocolo` em texto não vazio, passa a `recebido`. Senão, a `falhou`, com o motivo `"resposta inesperada"`.\n4. `erro`, em `enviando`: passa a `falhou`, com o motivo do evento.\n5. `tentar-de-novo`, em `falhou`: volta a `enviando`, do zero, com o mesmo `total`.\n6. Evento que não cabe no estado atual devolve o próprio `envio`, sem cópia.\n7. Evento de tipo desconhecido lança um erro.\n\nCada estado sai só com os campos dele, e o `envio` recebido não é alterado.',
    setup: `const __dentro = { tipo: "enviando", feitas: 2, total: 5 };
const __jeito = (e) => Object.fromEntries(Object.entries(e).sort());
const __ir = (envio, evento) => __jeito(proximo(Object.freeze({ ...envio }), Object.freeze({ ...evento })));
const __fica = (envio, evento) => proximo(envio, evento) === envio;`,
    starter: `// type Envio =
//   | { tipo: "escolhendo" }
//   | { tipo: "enviando"; feitas: number; total: number }
//   | { tipo: "falhou"; motivo: string; total: number }
//   | { tipo: "recebido"; protocolo: string };
//
// type Evento =
//   | { tipo: "enviar"; total: number }
//   | { tipo: "foto-enviada" }
//   | { tipo: "resposta"; corpo: unknown }
//   | { tipo: "erro"; motivo: string }
//   | { tipo: "tentar-de-novo" };

function proximo(envio, evento) {
  if (evento.tipo === "erro") envio.falhou = true;
  if (evento.tipo === "resposta") envio.protocolo = evento.corpo.protocolo;
  return envio;
}

let envio = { tipo: "escolhendo" };
envio = proximo(envio, { tipo: "enviar", total: 2 });
envio = proximo(envio, { tipo: "erro", motivo: "sem rede" });
envio = proximo(envio, { tipo: "resposta", corpo: { protocolo: "F-20" } });
console.log(envio);
`,
    solution: `function lerProtocolo(corpo) {
  if (typeof corpo !== "object" || corpo === null) return null;
  const { protocolo } = corpo;
  return typeof protocolo === "string" && protocolo !== "" ? protocolo : null;
}

function proximo(envio, evento) {
  const enviando = envio.tipo === "enviando";
  switch (evento.tipo) {
    case "enviar":
      if (envio.tipo !== "escolhendo") return envio;
      return { tipo: "enviando", feitas: 0, total: evento.total };
    case "foto-enviada":
      if (!enviando) return envio;
      return { ...envio, feitas: Math.min(envio.feitas + 1, envio.total) };
    case "resposta": {
      if (!enviando) return envio;
      const protocolo = lerProtocolo(evento.corpo);
      if (protocolo !== null) return { tipo: "recebido", protocolo };
      return { tipo: "falhou", motivo: "resposta inesperada", total: envio.total };
    }
    case "erro":
      if (!enviando) return envio;
      return { tipo: "falhou", motivo: evento.motivo, total: envio.total };
    case "tentar-de-novo":
      if (envio.tipo !== "falhou") return envio;
      return { tipo: "enviando", feitas: 0, total: envio.total };
    default:
      // em TypeScript: const nunca: never = evento;
      throw new Error(\`Evento desconhecido: \${evento.tipo}\`);
  }
}

let envio = { tipo: "escolhendo" };
envio = proximo(envio, { tipo: "enviar", total: 2 });
envio = proximo(envio, { tipo: "erro", motivo: "sem rede" });
envio = proximo(envio, { tipo: "resposta", corpo: { protocolo: "F-20" } });
console.log(envio);
`,
    tests: [
      {
        name: "`enviar` começa do zero, com o total do evento",
        expr: `__ir({ tipo: "escolhendo" }, { tipo: "enviar", total: 5 })`,
        expect: `{"feitas":0,"tipo":"enviando","total":5}`,
      },
      {
        name: "`foto-enviada` soma uma e para no total",
        hint: "Três de três continua três, mesmo que o aviso chegue repetido. Não altere o `envio`: devolva outro objeto.",
        expr: `[__ir(__dentro, { tipo: "foto-enviada" }).feitas, __ir({ tipo: "enviando", feitas: 3, total: 3 }, { tipo: "foto-enviada" })]`,
        expect: `[3, {"feitas":3,"tipo":"enviando","total":3}]`,
      },
      {
        name: "`resposta` com protocolo vira `recebido`, só com o protocolo",
        hint: "Espalhar o `envio` traria `feitas` e `total` junto. Escreva os campos do caso novo.",
        expr: `__ir(__dentro, { tipo: "resposta", corpo: { protocolo: "F-20", extra: 1 } })`,
        expect: `{"protocolo":"F-20","tipo":"recebido"}`,
      },
      {
        name: "`resposta` fora do formato vira `falhou`",
        hint: "`corpo` é `unknown`: pode ser `null`, texto, ou ter um protocolo vazio ou em número.",
        expr: `[null, undefined, "ok", {}, { protocolo: 20 }, { protocolo: "" }].map((corpo) => { const r = __ir(__dentro, { tipo: "resposta", corpo }); return r.tipo + ": " + r.motivo + ", " + r.total + ", " + Object.keys(r).length; })`,
        expect: `["falhou: resposta inesperada, 5, 3", "falhou: resposta inesperada, 5, 3", "falhou: resposta inesperada, 5, 3", "falhou: resposta inesperada, 5, 3", "falhou: resposta inesperada, 5, 3", "falhou: resposta inesperada, 5, 3"]`,
      },
      {
        name: "`erro` vira `falhou`, com o motivo e o total",
        expr: `__ir(__dentro, { tipo: "erro", motivo: "sem rede" })`,
        expect: `{"motivo":"sem rede","tipo":"falhou","total":5}`,
      },
      {
        name: "`tentar-de-novo` volta a enviar do zero, sem o motivo antigo",
        expr: `__ir({ tipo: "falhou", motivo: "sem rede", total: 5 }, { tipo: "tentar-de-novo" })`,
        expect: `{"feitas":0,"tipo":"enviando","total":5}`,
      },
      {
        name: "a resposta atrasada não muda um envio que já falhou",
        hint: "Foi assim que o protocolo e o erro apareceram juntos. `resposta` só vale em `enviando`.",
        expr: `[__fica({ tipo: "falhou", motivo: "x", total: 2 }, { tipo: "resposta", corpo: { protocolo: "F-20" } }), __fica({ tipo: "recebido", protocolo: "F-20" }, { tipo: "erro", motivo: "x" })]`,
        expect: "[true, true]",
      },
      {
        name: "nenhum evento fora de hora muda o `envio`",
        hint: "A lista mostra cada par de estado e evento que mudou algo sem poder. Devolva `envio`, e não `{ ...envio }`.",
        expr: `[{ tipo: "escolhendo" }, __dentro, { tipo: "falhou", motivo: "x", total: 2 }, { tipo: "recebido", protocolo: "F-20" }].flatMap((envio) => [{ tipo: "enviar", total: 9 }, { tipo: "foto-enviada" }, { tipo: "resposta", corpo: { protocolo: "F-21" } }, { tipo: "erro", motivo: "y" }, { tipo: "tentar-de-novo" }].filter((e) => !["escolhendo enviar", "enviando foto-enviada", "enviando resposta", "enviando erro", "falhou tentar-de-novo"].includes(envio.tipo + " " + e.tipo) && !__fica(envio, e)).map((e) => envio.tipo + " + " + e.tipo))`,
        expect: "[]",
      },
      {
        name: "evento desconhecido lança um erro em qualquer estado",
        hint: "É a versão que roda da linha com `never`: um `default` que lança.",
        expr: `[__dentro, { tipo: "escolhendo" }, { tipo: "recebido", protocolo: "F-20" }].map((envio) => { try { proximo(envio, { tipo: "pausar" }); return "calou"; } catch (erro) { return erro instanceof Error; } })`,
        expect: "[true, true, true]",
      },
    ],
    hints: [
      "Um `switch (evento.tipo)` com um `case` por evento. Em cada um, a primeira linha pergunta se o estado atual combina e, se não combinar, devolve `envio`.",
      "Monte cada estado novo campo por campo. Só em `foto-enviada` vale espalhar o `envio`, porque o caso é o mesmo.",
      "Separe a leitura do protocolo numa função que recebe `corpo` e devolve o texto ou `null`.",
    ],
    explain:
      "Repita a história do casamento com esta função: o erro leva a `falhou`, e a resposta atrasada não encontra mais ninguém enviando. A tela não consegue mostrar os dois. Sobra uma pergunta que o front não resolve sozinho: o servidor recebeu o primeiro envio, e tentar de novo ainda cria outro. Para isso serve a chave única da aula anterior. Leve a função para um arquivo `.ts` com os tipos do comentário e veja o `tsc` cobrar cada caso.",
  },
  recap: [
    "Tipo é apagado antes de rodar. `as` é uma promessa sua, e não uma conferência.",
    "Escreva `strict`, ligue `noUncheckedIndexedAccess` e rode `tsc --noEmit` a cada envio.",
    "Um campo `tipo` e um caso por situação: o estado absurdo deixa de compilar.",
    "`const nunca: never` no `default` transforma caso esquecido em erro com nome.",
    "A lista é o valor, e o tipo sai dela com `as const` e `typeof`.",
    "O que vem de fora entra como `unknown` e só vira tipo depois de passar pela porta.",
  ],
};
