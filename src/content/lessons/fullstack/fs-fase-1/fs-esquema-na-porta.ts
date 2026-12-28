import type { Lesson } from "@/domain/lesson";

/** Conferidores prontos, que aparecem no ponto de partida dos dois exercícios. */
const TEXTO = `const falha = (motivo) => ({ ok: false, erros: [{ campo: "", motivo }] });

const texto = (min) => (v) => {
  if (typeof v !== "string") return falha("precisa ser um texto");
  if (v.trim().length < min) return falha("está em branco ou curto demais");
  return { ok: true, valor: v.trim() };
};
`;
const INTEIRO = `const inteiro = (min, max) => (v) => {
  if (!Number.isInteger(v)) return falha("precisa ser um número inteiro");
  if (v < min || v > max) return falha("precisa ficar entre " + min + " e " + max);
  return { ok: true, valor: v };
};
`;
const OPCIONAL = `const opcional = (conferir) => (v) => (v === undefined ? { ok: true, valor: undefined } : conferir(v));
`;

export const lesson: Lesson = {
  topicId: "fs-esquema-na-porta",
  opening:
    "Célia preenche a reserva e envia. A tela diz: informe o apartamento. Ela informa e envia. Agora falta a máquina. Ela escolhe, envia de novo, e o fim está antes do começo. No quarto envio dá certo, e enquanto isso Nair levou o horário. O servidor sabia dos três problemas desde a primeira vez. Por que contou um de cada vez?",
  goal: "No fim você escreve a peça que confere uma ficha inteira de uma vez, com o caminho de cada erro, e usa esquemas para barrar o dado torto no pedido, na configuração e na alteração.",
  chapters: [
    {
      id: "a-regra-num-lugar-so",
      title: "A regra num lugar só",
      covers: ["fs-esquema-na-porta--uma-fonte"],
      blocks: [
        {
          k: "texto",
          text: "Até aqui a regra da reserva mora em três lugares. Há uma fila de `if` no servidor, outra na tela e um tipo no contrato. Nada obriga os três a concordarem. No dia em que o mínimo passa a ser de 30 minutos, alguém muda um deles e esquece os outros.",
        },
        {
          k: "texto",
          text: "Dá para tirar o servidor do tipo? Não: o tipo é apagado antes de rodar, e do que não existe não se faz pergunta. O caminho contrário funciona. Escreva a regra como um valor, que existe na execução e sabe conferir, e tire o tipo dela. Esse valor se chama esquema. Há bibliotecas para isso, e a mais simples de ler é o Zod, que você instala com `npm install zod`.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "contrato/reserva.ts, com o Zod 4",
          code: 'import * as z from "zod";\n\nexport const NovaReserva = z.object({\n  apto: z.string().trim().toUpperCase().min(1, "diga o apartamento"),\n  maquina: z.number("escolha a máquina").int().min(1),\n  minutos: z.number("diga quantos minutos").int().min(30, "no mínimo 30"),\n});\n\nexport type NovaReserva = z.infer<typeof NovaReserva>;',
          notes: [
            {
              from: 3,
              text: "`z.object` descreve uma ficha. Cada campo ganha o seu conferidor, montado em corrente: é texto, tire os espaços das pontas, ponha em maiúsculas, e o que sobrar precisa ter ao menos uma letra.",
            },
            {
              from: 6,
              text: "O texto entre aspas é a frase para quando aquela conferência falha.",
            },
            {
              from: 9,
              text: "`z.infer` lê o esquema e devolve o tipo. Pode ter o mesmo nome, porque um é valor e o outro some na execução.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-esquema-do-morador",
            kind: "lacunas",
            lang: "ts",
            level: "aquecimento",
            title: "O esquema do morador",
            prompt:
              "O cadastro pede o apartamento, que sai sem espaços e precisa ter ao menos uma letra, e o andar, um inteiro de 1 a 20. Complete o esquema e o tipo que nasce dele.",
            template:
              'export const NovoMorador = z.{{1}}({\n  apto: z.string().{{2}}().min(1, "diga o apartamento"),\n  andar: z.{{3}}("diga o andar").int().min(1).{{4}}(20),\n});\n\nexport type NovoMorador = z.{{5}}<typeof NovoMorador>;',
            blanks: [
              { accept: ["object", "strictObject"] },
              { accept: ["trim"] },
              { accept: ["number"] },
              { accept: ["max", "lte"] },
              { accept: ["infer", "output"] },
            ],
            hints: [
              "Compare linha por linha com o esquema da reserva, logo acima.",
              "O teto usa a palavra contrária de `min`.",
            ],
            explain:
              "A ordem da corrente importa. Com `min` antes de `trim`, três espaços contariam como três letras e passariam, para virar um texto vazio logo depois. Limpe primeiro, confira depois.",
          },
        },
        {
          k: "texto",
          text: "Mude o mínimo para 45, e a conferência muda em todo programa que importa este arquivo. O servidor já pode importar. A tela espera a fase 3, porque o navegador não acha o `zod` só pelo nome: falta a ferramenta que junta as bibliotecas ao código da página. Acrescente um campo, e o tipo ganha o campo junto. E o esquema não tem segredo: é uma função que recebe um valor e responde se serve. Nesta aula você escreve uma, para saber o que a biblioteca faz por você.",
        },
      ],
    },
    {
      id: "a-porta-e-o-miolo",
      title: "A porta e o miolo",
      covers: ["fs-esquema-na-porta--porta-e-miolo", "fs-esquema-na-porta--todas-as-portas"],
      blocks: [
        {
          k: "codigo",
          lang: "ts",
          title: "Na entrada do servidor",
          code: "const corpo: unknown = JSON.parse(texto);\nconst lido = NovaReserva.safeParse(corpo);\n\nif (!lido.success) return responder(resposta, 422, { erros: lido.error.issues });\n\nconst nova = gravar(lido.data);",
          notes: [
            {
              from: 2,
              text: "`safeParse` confere sem lançar erro. Devolve uma resposta de duas formas, como a `Leitura` que você descreveu na aula de tipos.",
            },
            {
              from: 4,
              text: "Deu errado: `issues` é a lista do que não serviu. A próxima aula arruma este corpo, que ainda fala inglês demais para sair assim.",
            },
            {
              from: 6,
              text: "Deu certo: `data` é um objeto novo, já limpo. ` 31b ` virou `31B`, e o que não estava no esquema ficou para trás.",
            },
          ],
        },
        {
          k: "texto",
          text: "Dali em diante o código não se defende mais. Quem recebe `lido.data` sabe que a máquina é um número inteiro, e não pergunta de novo. A regra vale com uma condição: ninguém usa o `corpo` cru depois da porta. O `safeParse` não mexeu nele, e quem o gravar terá conferido uma coisa e guardado outra.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "conferiu-uma-gravou-outra",
            kind: "achar-linha",
            lang: "js",
            level: "aquecimento",
            title: "Conferiu uma, gravou outra",
            prompt:
              "Nas provas deste servidor, `31b` com espaços é aceito, e deveria ser gravado como `31B`. Na tabela aparece com os espaços e em minúscula. Marque a linha com o defeito.",
            code: 'async function criar(corpo) {\n  const lido = NovaReserva.safeParse(corpo);\n  if (!lido.success) return { status: 422, corpo: { erros: lido.error.issues } };\n\n  const limpa = lido.data;\n  const choque = await buscarChoque(limpa.maquina);\n  if (choque) return { status: 409, corpo: { erro: "horário ocupado" } };\n\n  const nova = await gravar(corpo);\n  console.log("reserva criada para o", limpa.apto);\n  return { status: 201, corpo: nova };\n}',
            lines: [9],
            hints: [
              "Existem duas versões da ficha nesta função. Que nome tem cada uma?",
              "Siga a versão que ainda tem os espaços. Em que linha ela é usada pela última vez?",
            ],
            explain:
              "O registro da linha 10 mostra `31B`, limpo, e a tabela recebe o resto. Pior: um campo a mais que veio no pedido também entrou. Em TypeScript, com `corpo: unknown`, o `tsc` teria recusado a linha 9, porque o desconhecido não cabe onde se espera uma reserva.",
          },
        },
        {
          k: "pense",
          question:
            "A tela já conferiu o formulário com este mesmo esquema. O servidor pode pular a conferência?",
          answer:
            "Não. A conferência da tela roda no aparelho da pessoa, e o pedido pode sair de outro lugar: do `pedir.js`, de uma aba velha, de alguém curioso com o Console aberto. Na tela ela poupa uma viagem e ajuda quem preenche. No servidor ela protege a tabela. Dividir o arquivo tira o trabalho de escrever duas vezes, e não o de conferir duas vezes.",
        },
        {
          k: "texto",
          text: "O pedido não é a única porta. Quando você liga o servidor, ele lê a configuração: em que endereço está o banco, em que porta escutar. Isso vem de fora do código, em variáveis de ambiente, que são textos com nome que o sistema entrega ao programa. No Node elas ficam em `process.env`, e `node --env-file=.env servidor.ts` as lê do arquivo `.env`, aquele que o seu `.gitignore` deixa fora do Git.",
        },
        {
          k: "texto",
          text: "Se faltar o endereço do banco e ninguém conferir, o servidor sobe, parece bem e quebra no primeiro pedido, na mão de um morador. Confira ao ligar. Um programa que se recusa a subir e diz o nome do que falta dá trabalho a uma pessoa só, na hora certa. Vale o mesmo para a resposta de um serviço alheio, como a previsão do tempo que um dia vai sugerir secar no varal. Ele muda sem avisar. Confira quando a resposta chega, e o defeito aparece com data e lugar, em vez de virar um `undefined` guardado há três meses.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-servidor-confere-a-si-mesmo",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "O servidor confere a si mesmo",
            prompt:
              "Escreva `lerConfiguracao(variaveis)`. Ela recebe um objeto em que todo valor é texto, como o `process.env`, e nunca lança erro.\n- `BANCO` é obrigatória, e só espaços não vale;\n- `PORTA` pode faltar ou vir em branco, e aí vale 3000; se vier, precisa ser um número inteiro de 1 a 65535;\n- tudo certo: `{ ok: true, valor: { banco, porta } }`, com `banco` em texto e `porta` em número;\n- algo errado: `{ ok: false, erros }`, com um `{ campo, motivo }` para cada variável que não serve, todas de uma vez. `campo` é o nome da variável, e `motivo`, uma frase sua.",
            starter: `function lerConfiguracao(variaveis) {
  return { ok: true, valor: { banco: variaveis.BANCO, porta: Number(variaveis.PORTA) } };
}

console.log(lerConfiguracao({ BANCO: "postgres://127.0.0.1/lavanderia" }));
console.log(lerConfiguracao({ PORTA: "tres mil" }));
`,
            solution: `function lerConfiguracao(variaveis) {
  const erros = [];
  const banco = (variaveis.BANCO ?? "").trim();
  const digitada = (variaveis.PORTA ?? "").trim();

  if (banco === "") erros.push({ campo: "BANCO", motivo: "falta o endereço do banco" });

  const porta = digitada === "" ? 3000 : Number(digitada);
  if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
    erros.push({ campo: "PORTA", motivo: "precisa ser um inteiro de 1 a 65535" });
  }

  if (erros.length > 0) return { ok: false, erros };
  return { ok: true, valor: { banco, porta } };
}

console.log(lerConfiguracao({ BANCO: "postgres://127.0.0.1/lavanderia" }));
console.log(lerConfiguracao({ PORTA: "tres mil" }));
`,
            tests: [
              {
                name: "tudo certo: banco em texto e porta em número",
                hint: '`"8080"` chega como texto. Converta antes de devolver.',
                expr: '[lerConfiguracao({ BANCO: "postgres://127.0.0.1/x", PORTA: "8080" })].map((r) => [r?.ok, r?.valor?.banco, r?.valor?.porta])[0]',
                expect: '[true,"postgres://127.0.0.1/x",8080]',
              },
              {
                name: "sem porta, ou com ela em branco, vale 3000",
                hint: '`Number("")` é 0, e 0 não é a porta combinada.',
                expr: '[lerConfiguracao({ BANCO: "b" }), lerConfiguracao({ BANCO: "b", PORTA: "" })].map((r) => r?.valor?.porta)',
                expect: "[3000,3000]",
              },
              {
                name: "sem banco, ou só com espaços: recusa e diz qual falta",
                expr: '[lerConfiguracao({}), lerConfiguracao({ BANCO: "  ", PORTA: "3000" })].map((r) => [r?.ok, (r?.erros ?? []).map((e) => e.campo)])',
                expect: '[[false,["BANCO"]],[false,["BANCO"]]]',
              },
              {
                name: "porta em letras, com fração, zero ou grande demais: recusa",
                expr: '["tres mil", "80.5", "0", "65536", "-1"].map((PORTA) => (lerConfiguracao({ BANCO: "b", PORTA })?.erros ?? []).map((e) => e.campo).join())',
                expect: '["PORTA","PORTA","PORTA","PORTA","PORTA"]',
              },
              {
                name: "as portas 1 e 65535 valem",
                expr: '["1", "65535"].map((PORTA) => lerConfiguracao({ BANCO: "b", PORTA })?.valor?.porta)',
                expect: "[1,65535]",
              },
              {
                name: "duas erradas: as duas aparecem juntas, cada uma com um motivo",
                hint: "Junte os erros numa lista e só decida no fim.",
                expr: '[lerConfiguracao({ PORTA: "x" })].map((r) => [(r?.erros ?? []).map((e) => e.campo).sort(), (r?.erros ?? []).every((e) => typeof e.motivo === "string" && e.motivo.trim() !== "")])[0]',
                expect: '[["BANCO","PORTA"],true]',
              },
            ],
            hints: [
              "Crie `const erros = [];` e não use `return` nas conferências: cada uma só acrescenta à lista.",
              '`(variaveis.PORTA ?? "").trim()` trata a falta e o branco do mesmo jeito. Só converta depois de saber que há algo escrito.',
              "No fim: `if (erros.length > 0) return { ok: false, erros };`.",
            ],
            explain:
              "No seu projeto, chame isto na primeira linha do servidor. Se `ok` for falso, escreva os motivos no terminal e encerre com `process.exit(1)`, em que o 1 avisa ao sistema que deu errado. Escreva só o nome da variável, nunca o valor: o endereço do banco costuma levar uma senha.",
          },
        },
      ],
    },
    {
      id: "todos-os-erros-com-endereco",
      title: "Todos os erros, com endereço",
      covers: ["fs-esquema-na-porta--todos-os-erros"],
      blocks: [
        {
          k: "texto",
          text: "Você acabou de fazer o que faltou à Célia: juntar em vez de parar. Falta dizer onde. Numa ficha simples, o nome do campo basta. Quando há ficha dentro de ficha, ou uma lista de horários, a tela precisa do caminho inteiro para marcar o campo certo. O costume é juntar os nomes com pontos: `quem.apto`. Numa lista, entra a posição, contada do zero: `horarios.1.fim` é o fim do segundo horário.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Lendo os erros do Zod",
          code: 'const lido = NovaReserva.safeParse({ apto: "  ", maquina: "2", minutos: 10 });\n\nif (!lido.success) {\n  for (const erro of lido.error.issues) {\n    console.log(erro.path.join("."), "|", erro.message);\n  }\n}\n// apto | diga o apartamento\n// maquina | escolha a máquina\n// minutos | no mínimo 30',
          notes: [
            {
              from: 5,
              text: "`path` é uma lista com cada pedaço do caminho, e `join` cola os pedaços com o ponto no meio.",
            },
          ],
        },
        {
          k: "texto",
          text: "Escreva a frase de cada conferência. Sem ela, a biblioteca usa a própria, em inglês, feita para quem programa. A máquina que não veio dá `Invalid input: expected number, received undefined`. Célia não sabe o que é `undefined`, e nem deveria.",
        },
        {
          k: "texto",
          text: "Uma exceção pega de surpresa. A regra que compara dois campos, como o fim depois do começo, se escreve no Zod com `refine`, e não roda quando um dos campos faltou ou veio no tipo errado. Faz sentido, porque não há como comparar um fim que não chegou. Mas a pessoa pode ver um erro novo no segundo envio, e isso não é defeito seu.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Uma regra entre dois campos",
          code: 'const Periodo = z\n  .object({\n    inicio: z.iso.datetime({ offset: true, error: "diga o começo" }),\n    fim: z.iso.datetime({ offset: true, error: "diga o fim" }),\n  })\n  .refine((p) => Date.parse(p.fim) > Date.parse(p.inicio), {\n    path: ["fim"],\n    error: "o fim vem depois do começo",\n  });',
          notes: [
            {
              from: 3,
              text: "Texto no formato da aula passada. `offset: true` aceita `-03:00`; sem isso, só passa o que termina em `Z`.",
            },
            {
              from: 6,
              text: "Recebe a ficha e responde sim ou não. Ela roda também se um texto chegou com o formato errado: aí a conta não fecha, e o `fim` ganha um aviso a mais.",
            },
            {
              from: 7,
              text: "Sem o `path`, o erro fica sem dono, e a tela não sabe que campo marcar.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-lista-de-horarios",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "A lista de horários",
            prompt:
              'Um conferidor é uma função que recebe um valor e devolve `{ ok: true, valor }` ou `{ ok: false, erros }`, em que cada erro é `{ campo, motivo }`. Se o problema é o próprio valor, `campo` é `""`. Dois deles estão prontos: `texto(min)` e `horario`, que confere uma ficha com `fim`.\n\nEscreva `lista(conferir)`, que devolve um conferidor de listas:\n- se o valor não é uma lista, use `falha` com um motivo seu;\n- confira cada item e junte os erros de todos;\n- no `campo`, ponha a posição do item na frente: `"1"` quando o erro é do próprio item, `"1.fim"` quando vem de dentro dele;\n- tudo certo: `valor` é uma lista nova, com os itens já limpos.',
            starter: `${TEXTO}
const horario = (v) => {
  const r = texto(1)(v?.fim);
  if (r.ok) return { ok: true, valor: { fim: r.valor } };
  return { ok: false, erros: r.erros.map((e) => ({ ...e, campo: "fim" })) };
};

function lista(conferir) {
  return (v) => {
    for (const item of v) {
      const r = conferir(item);
      if (!r.ok) return r;
    }
    return { ok: true, valor: v };
  };
}

console.log(lista(texto(1))(["12", "", "31"]));
console.log(lista(horario)([{ fim: "09:00" }, {}]));
`,
            solution: `${TEXTO}
const horario = (v) => {
  const r = texto(1)(v?.fim);
  if (r.ok) return { ok: true, valor: { fim: r.valor } };
  return { ok: false, erros: r.erros.map((e) => ({ ...e, campo: "fim" })) };
};

function lista(conferir) {
  return (v) => {
    if (!Array.isArray(v)) return falha("precisa ser uma lista");
    const erros = [];
    const valor = [];
    for (let i = 0; i < v.length; i = i + 1) {
      const r = conferir(v[i]);
      if (r.ok) {
        valor.push(r.valor);
        continue;
      }
      for (const e of r.erros) {
        erros.push({ campo: e.campo === "" ? String(i) : i + "." + e.campo, motivo: e.motivo });
      }
    }
    return erros.length > 0 ? { ok: false, erros } : { ok: true, valor };
  };
}

console.log(lista(texto(1))(["12", "", "31"]));
console.log(lista(horario)([{ fim: "09:00" }, {}]));
`,
            tests: [
              {
                name: "lista boa sai limpa, e a vazia também passa",
                hint: "Guarde o `r.valor` de cada item, e não o item que chegou.",
                expr: '[lista(texto(1))([" 12 ", "31"]), lista(texto(1))([])].map((r) => [r?.ok, r?.valor])',
                expect: '[[true,["12","31"]],[true,[]]]',
              },
              {
                name: "o erro do próprio item leva só a posição",
                hint: "Quando `campo` é vazio, não ponha o ponto.",
                expr: '(lista(texto(1))(["12", ""])?.erros ?? []).map((e) => String(e.campo))',
                expect: '["1"]',
              },
              {
                name: "o erro de dentro leva a posição e o campo",
                expr: '(lista(horario)([{ fim: "09:00" }, {}])?.erros ?? []).map((e) => e.campo)',
                expect: '["1.fim"]',
              },
              {
                name: "três itens ruins, três erros, com o motivo de cada um",
                hint: "Não pare no primeiro. Use a lista de erros.",
                expr: '(lista(texto(2))(["1", 2, "31", null])?.erros ?? []).map((e) => e.campo + ": " + e.motivo).sort()',
                expect:
                  '["0: está em branco ou curto demais","1: precisa ser um texto","3: precisa ser um texto"]',
              },
              {
                name: "o que não é lista é recusado sem cair",
                hint: "`Array.isArray(v)` responde se é uma lista. Texto também se deixa percorrer por um `for`.",
                expr: '[null, undefined, "12", { 0: "12" }].map((v) => [lista(texto(1))(v)?.ok, lista(texto(1))(v)?.erros?.[0]?.campo])',
                expect: '[[false,""],[false,""],[false,""],[false,""]]',
              },
            ],
            hints: [
              "Use o laço que conta, `for (let i = 0; ...)`, porque você precisa da posição.",
              "São duas listas: `erros` e `valor`. Item bom vai para uma, os erros do item ruim vão para a outra.",
              'O caminho: `e.campo === "" ? String(i) : i + "." + e.campo`.',
            ],
            explain:
              "Repare que `lista` não sabe o que há dentro dela. Ela chama o conferidor que recebeu e cuida só da posição. Por isso dá para encaixar uma peça na outra: lista de textos, lista de fichas, lista de listas. O caminho se monta sozinho, um pedaço em cada camada.",
          },
        },
      ],
    },
    {
      id: "limpar-sem-inventar",
      title: "Limpar sem inventar",
      covers: ["fs-esquema-na-porta--limpar", "fs-esquema-na-porta--campo-desconhecido"],
      blocks: [
        {
          k: "texto",
          text: "Ninguém deveria ouvir uma recusa por causa de um espaço no fim. Tirar espaços e igualar maiúsculas é gentileza, e a porta é o lugar dela. Converter já é outra história: o esquema passa a adivinhar o que a pessoa quis dizer. O Zod tem conversores automáticos, em `z.coerce`, e eles usam por baixo o que o JavaScript usa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-a-conversao-inventa",
            kind: "prever",
            lang: "js",
            level: "pratica",
            title: "O que a conversão inventa",
            prompt:
              "Três campos chegaram em texto, com a duração em branco e o aviso desligado. Escreva as quatro linhas que aparecem.",
            code: 'const vindos = { minutos: "", avisar: "false", maquina: " 2 " };\n\nconsole.log(Number(vindos.minutos));\nconsole.log(Boolean(vindos.avisar));\nconsole.log(vindos.avisar === "true");\nconsole.log(Number(vindos.maquina) + 1);',
            accept: ["0\ntrue\nfalse\n3"],
            hints: [
              "`Boolean` de um texto só olha se há alguma letra. Não lê o que está escrito.",
              "`Number` ignora espaços nas pontas. E o que ele faz com nada?",
            ],
            explain:
              "`z.coerce.number()` transforma a duração em branco em 0, e `z.coerce.boolean()` liga o aviso de quem o desligou. No Zod 4 existe `z.stringbool()`, que lê `true` e `false` escritos por extenso e recusa o que não conhece. Para números, confira o vazio antes, como na configuração.",
          },
        },
        {
          k: "texto",
          text: 'Falta o que ninguém pediu. Alguém abre o Console, copia o pedido de reserva e acrescenta `"papel": "sindico"`. Se o servidor gravar o que veio, e um dia houver uma coluna `papel`, nasce um síndico. O esquema tem dois jeitos de tratar o campo a mais.',
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Quem não veio do pedido",
          text: "Há campos que a pessoa nunca deve mandar, mesmo com o nome certo: o `id`, a hora da criação, quem está fazendo o pedido. Quem os preenche é o servidor, com o que ele sabe. Deixe todos fora do esquema de entrada, e a tentativa de enviá-los morre na porta.",
        },
        {
          k: "comparacao",
          left: {
            title: "z.object: descarta",
            verdict: "neutro",
            text: "O campo a mais some de `data`, sem aviso. A tela nova pode mandar algo que o servidor antigo ainda não conhece, e nada quebra.",
          },
          right: {
            title: "z.strictObject: recusa",
            verdict: "neutro",
            text: "Responde `Unrecognized key`. Quem errou o nome do campo descobre na hora, em vez de procurar por que ele não foi gravado.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "descartar-ou-recusar",
            kind: "quiz",
            level: "pratica",
            title: "Descartar ou recusar?",
            prompt:
              "A rota de alterar aceita só `observacao`, que é opcional. Um programa do prédio vizinho manda `obs`, com o texto do recado. O esquema foi feito com `z.object`. O que acontece?",
            options: [
              {
                text: "Responde que deu certo, e o recado não é gravado.",
                correct: true,
                feedback:
                  "`obs` foi descartado, sobrou uma alteração vazia, e ela é válida. O outro lado acredita que funcionou.",
              },
              {
                text: "Responde 422 e diz que o campo `obs` não existe.",
                correct: false,
                feedback:
                  "Isso é o que `z.strictObject` faria. `z.object` não comenta o que jogou fora.",
              },
              {
                text: "Grava em `observacao`, porque o nome é parecido.",
                correct: false,
                feedback:
                  "Nenhuma conferência adivinha nomes. Para ela são dois campos sem relação.",
              },
              {
                text: "Grava uma coluna nova na tabela, chamada `obs`.",
                correct: false,
                feedback:
                  "O campo ficou na porta. Se o corpo cru fosse para a gravação, o banco é que reclamaria.",
              },
            ],
            hints: [
              "Tire do corpo tudo o que o esquema não conhece. O que sobra?",
              "O que sobrou é aceito pelo esquema?",
            ],
            explain:
              "Quando tudo é opcional, o erro de nome fica invisível. Numa rota de alteração usada por outros programas, recusar costuma ajudar mais. Entre a sua tela e o seu servidor, descartar dá folga para publicar um lado antes do outro. As duas escolhas protegem a tabela: o que não pode é o corpo cru passar.",
          },
        },
      ],
    },
    {
      id: "criar-nao-e-alterar",
      title: "Criar não é alterar",
      covers: ["fs-esquema-na-porta--criar-e-alterar"],
      blocks: [
        {
          k: "texto",
          text: "Ao criar, a máquina é obrigatória. Ao alterar, ela pode faltar, e faltar quer dizer que ninguém mexeu. A observação, que ao criar é só opcional, ao alterar aceita também `null`, o pedido de apagar da aula passada. São duas portas com regras diferentes, e um esquema só obrigaria uma delas a mentir.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "Um esquema para cada porta",
          code: 'export const NovaMaquina = z.object({\n  nome: z.string().trim().min(1, "dê um nome"),\n  centavos: z.number().int().min(0).default(450),\n  observacao: z.string().trim().max(200).optional(),\n});\n\nexport const AlterarMaquina = z.object({\n  nome: z.string().trim().min(1, "dê um nome").optional(),\n  centavos: z.number().int().min(0).optional(),\n  observacao: z.string().trim().max(200).nullable().optional(),\n});',
          notes: [
            { from: 3, text: "`default` é o valor de quem não disse nada." },
            {
              from: 10,
              text: "`optional` aceita que o campo falte. `nullable` aceita `null`. São permissões separadas, como as intenções.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O atalho que grava sozinho",
          text: "`NovaMaquina.partial()` cria o segundo esquema numa linha, com todos os campos opcionais. Só que os valores padrão continuam lá. Uma alteração vazia, `{}`, sai da conferência como `{ centavos: 450 }`, e o preço que o síndico tinha mudado volta sem ninguém pedir. Use `partial` só em esquema sem `default`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-passa-na-porta-de-alterar",
            kind: "associar",
            level: "pratica",
            title: "O que passa na porta de alterar?",
            prompt:
              "Cinco corpos chegam à rota que usa `AlterarMaquina`, como está escrito acima. Ligue cada um ao que acontece.",
            pairs: [
              { left: "`{}`", right: "Passa, e a ficha continua como estava" },
              { left: '`{ "observacao": null }`', right: "Passa, e o recado é apagado" },
              { left: '`{ "nome": null }`', right: "422: uma máquina não pode ficar sem ele" },
              {
                left: '`{ "centavos": "500" }`',
                right: "422: veio texto, e o esquema não converte",
              },
              { left: '`{ "centavos": 0, "dono": "eu" }`', right: "Passa, com um campo a menos" },
            ],
            hints: [
              "Veja, campo por campo, quem tem `nullable`. Só um tem.",
              "`z.object` não reclama do que não conhece.",
            ],
            explain:
              "O corpo vazio passar incomoda, e é coerente: ninguém pediu nada. Se quiser avisar quem mandou à toa, responda 422 por conta própria, numa linha depois do esquema. O zero passou porque `min(0)` pergunta pelo valor, e não se ele conta como verdadeiro.",
          },
        },
      ],
    },
    {
      id: "o-que-o-esquema-nao-sabe",
      title: "O que o esquema não sabe",
      covers: ["fs-esquema-na-porta--o-que-nao-cabe"],
      blocks: [
        {
          k: "texto",
          text: "O esquema olha a ficha e nada mais. Ele sabe se o texto parece um horário, e não sabe se o horário está livre. Essa resposta está na tabela, e muda: livre agora, ocupado daqui a dois segundos, quando a Nair apertar o botão. Se você ensinar o esquema a consultar o banco, ele responde sobre um instante que já passou, e a resposta sai com o código errado.",
        },
        {
          k: "texto",
          text: "A divisão é a mesma do 422 e do 409. O que dá para dizer lendo só o pedido é formato, e fica na porta. O que depende do que já aconteceu é situação, e fica junto da gravação, onde a pergunta e a resposta valem para o mesmo momento. A fase 2 mostra como o banco segura duas pessoas que chegam juntas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cabe-no-esquema",
            kind: "quiz",
            level: "pratica",
            title: "Cabe no esquema?",
            prompt:
              "O síndico ditou seis regras. Marque todas as que o esquema do pedido consegue conferir sozinho.",
            options: [
              {
                text: "A reserva dura no mínimo 30 minutos.",
                correct: true,
                feedback: "O começo e o fim estão no pedido. É só uma conta entre dois campos.",
              },
              {
                text: "O apartamento é um número, com uma letra opcional no fim.",
                correct: true,
                feedback: "É o formato do texto, e se confere lendo o texto.",
              },
              {
                text: "O recado tem no máximo 200 letras.",
                correct: true,
                feedback: "Basta contar.",
              },
              {
                text: "O apartamento existe neste prédio.",
                correct: false,
                feedback: "`99Z` tem o formato certo. Só a tabela de moradores sabe se ele existe.",
              },
              {
                text: "Cada apartamento tem no máximo duas reservas por dia.",
                correct: false,
                feedback: "Depende de quantas ele já fez hoje, e isso está no banco.",
              },
              {
                text: "Máquina em conserto não aceita reserva.",
                correct: false,
                feedback:
                  "O pedido diz só o número da máquina. A situação dela pode ter mudado há um minuto.",
              },
            ],
            hints: [
              "Imagine o pedido escrito num papel, sem acesso a mais nada. Dá para responder?",
              "São três.",
            ],
            explain:
              "As três de fora continuam sendo regras do prédio, e a tela pode até avisar antes. Quem decide é o servidor, com a tabela na frente. Se as seis morassem no esquema, você teria uma porta que faz fila no banco para recusar um campo em branco.",
          },
        },
        {
          k: "texto",
          text: "Você já fez a peça para listas. No desafio vem a que segura tudo, a das fichas. Com ela pronta, `texto`, `inteiro`, `opcional`, `lista` e `objeto` formam uma biblioteca de esquemas que cabe numa tela, e o Zod deixa de parecer mágica.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-ficha-inteira",
    kind: "codigo",
    runtime: "js",
    level: "desafio",
    title: "A ficha inteira",
    prompt:
      'Escreva `objeto(campos)`. `campos` é um objeto que tem, para cada nome, um conferidor, como `{ apto: texto(1), maquina: inteiro(1, 3) }`. Ela devolve um conferidor de fichas:\n- valor que não é uma ficha (nulo, lista, texto ou ausente): use `falha`, com um motivo seu;\n- confira todos os campos e junte os erros de todos;\n- no `campo` do erro, ponha o nome na frente: `"apto"` quando o erro é do próprio valor, `"quem.apto"` quando vem de uma ficha de dentro;\n- tudo certo: `valor` é um objeto novo, com os valores já limpos;\n- campo que não está em `campos` não passa adiante e não é erro.',
    starter: `${TEXTO}
${INTEIRO}
${OPCIONAL}
function objeto(campos) {
  return (v) => {
    for (const nome of Object.keys(campos)) {
      const r = campos[nome](v[nome]);
      if (!r.ok) return r;
    }
    return { ok: true, valor: v };
  };
}

const NovaReserva = objeto({ apto: texto(1), maquina: inteiro(1, 3), observacao: opcional(texto(1)) });
console.log(NovaReserva({ apto: " 12 ", maquina: 2 }));
console.log(NovaReserva({ apto: "", maquina: 9 }));
`,
    solution: `${TEXTO}
${INTEIRO}
${OPCIONAL}
function objeto(campos) {
  return (v) => {
    if (typeof v !== "object" || v === null || Array.isArray(v)) return falha("precisa ser uma ficha");
    const erros = [];
    const valor = {};
    for (const nome of Object.keys(campos)) {
      const r = campos[nome](v[nome]);
      if (r.ok) {
        valor[nome] = r.valor;
        continue;
      }
      for (const e of r.erros) {
        erros.push({ campo: e.campo === "" ? nome : nome + "." + e.campo, motivo: e.motivo });
      }
    }
    return erros.length > 0 ? { ok: false, erros } : { ok: true, valor };
  };
}

const NovaReserva = objeto({ apto: texto(1), maquina: inteiro(1, 3), observacao: opcional(texto(1)) });
console.log(NovaReserva({ apto: " 12 ", maquina: 2 }));
console.log(NovaReserva({ apto: "", maquina: 9 }));
`,
    tests: [
      {
        name: "ficha certa sai limpa, com e sem o opcional",
        hint: "Guarde `r.valor`, que já veio sem os espaços.",
        expr: '[{ apto: " 12 ", maquina: 2 }, { apto: "31", maquina: 1, observacao: " oi " }].map((v) => NovaReserva(v)).map((r) => [r?.ok, r?.valor?.apto, r?.valor?.maquina, r?.valor?.observacao ?? null])',
        expect: '[[true,"12",2,null],[true,"31",1,"oi"]]',
      },
      {
        name: "todos os erros de uma vez, cada um com o nome do campo e o motivo",
        hint: "O `return` dentro do laço para no primeiro. Junte numa lista.",
        expr: '(NovaReserva({ apto: "", maquina: 9, observacao: 5 })?.erros ?? []).map((e) => e.campo + ": " + e.motivo).sort()',
        expect:
          '["apto: está em branco ou curto demais","maquina: precisa ficar entre 1 e 3","observacao: precisa ser um texto"]',
      },
      {
        name: "campo ausente também é erro, se não for opcional",
        expr: "(NovaReserva({})?.erros ?? []).map((e) => e.campo).sort()",
        expect: '["apto","maquina"]',
      },
      {
        name: "campo a mais não passa adiante, nem vira erro",
        hint: "Monte um objeto novo só com os nomes de `campos`.",
        expr: '[NovaReserva({ apto: "1", maquina: 1, papel: "sindico" })].map((r) => [r?.ok, "papel" in (r?.valor ?? {})])[0]',
        expect: "[true,false]",
      },
      {
        name: "o erro de uma ficha de dentro leva o caminho inteiro",
        hint: "Se `e.campo` não é vazio, junte com um ponto.",
        expr: '[{ quem: { apto: "", contato: { ramal: 0 } } }, {}].map((v) => (objeto({ quem: objeto({ apto: texto(1), contato: objeto({ ramal: inteiro(1, 99) }) }) })(v)?.erros ?? []).map((e) => e.campo).sort())',
        expect: '[["quem.apto","quem.contato.ramal"],["quem"]]',
      },
      {
        name: "nulo, lista, texto e ausente são recusados sem cair",
        hint: "`typeof null` e `typeof []` respondem `object`.",
        expr: '[null, [], "oi", undefined].map((v) => [NovaReserva(v)?.ok, (NovaReserva(v)?.erros ?? []).map((e) => e.campo).join("|")])',
        expect: '[[false,""],[false,""],[false,""],[false,""]]',
      },
      {
        name: "a ficha recebida continua como veio",
        expr: '(() => { const v = { apto: " 12 ", maquina: 2, papel: "x" }; NovaReserva(v); return JSON.stringify(v); })()',
        expect: '"{\\"apto\\":\\" 12 \\",\\"maquina\\":2,\\"papel\\":\\"x\\"}"',
      },
    ],
    hints: [
      "É a `lista` com nomes no lugar das posições. Comece pela conferência do próprio valor.",
      "Percorra `Object.keys(campos)`, e não os campos que chegaram: assim o que faltou é conferido e o que sobrou é ignorado.",
      'O caminho: `e.campo === "" ? nome : nome + "." + e.campo`.',
    ],
    explain:
      "Vinte linhas resolvem a manhã da Célia: um envio, todos os motivos, cada um no seu campo. O Zod faz isso e mais: deduz o tipo, traz dezenas de conferidores e descreve o formato para outras linguagens. Use a biblioteca no projeto e guarde a sua versão, porque é por ela que você vai entender o que a outra responde quando recusar algo estranho.",
  },
  recap: [
    "O esquema é um valor que confere na execução; o tipo sai dele, e não o contrário.",
    "Depois da porta, use só o dado conferido. O corpo cru não vai para a gravação.",
    "Confira também a configuração, ao ligar, e a resposta de outros serviços, ao chegar.",
    "Junte todos os erros, cada um com o caminho, como `quem.apto` e `horarios.1.fim`.",
    "Criar e alterar são esquemas diferentes, e valor padrão não entra no de alterar.",
    "Formato fica na porta. O que depende da tabela fica junto da gravação.",
  ],
};
