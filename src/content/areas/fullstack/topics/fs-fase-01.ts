import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_01: Topic[] = [
  defineTopic("fs-pedido-bem-desenhado", {
    summary:
      "Desenhar os pedidos a partir do que a pessoa faz na tela: que endereço chamar, com que método, o que pode ser repetido sem estrago e que código de resposta leva a tela a reagir direito.",
    why: "Na primeira fatia havia dois endereços e cabia tudo na cabeça. Quando entram cancelar, trocar de máquina e ver o histórico, cada nome inventado na pressa vira uma pergunta para quem escreve a tela: é `/cancelarReserva` ou `/reservas/cancelar`? Devolve o quê? Posso tentar de novo se a rede cair? Combinar verbo, endereço e código por escrito, antes do código, deixa as duas pontas trabalharem sem adivinhar.",
    subtopics: [
      {
        id: "fs-pedido-bem-desenhado--acoes-antes",
        text: "Comece pela tela, não pelos endereços: escreva o que a pessoa faz (ver o dia, reservar, trocar o horário, cancelar), o que cada ação precisa enviar e o que a tela mostra depois. Endereço que nenhuma tela chama não precisa existir ainda",
      },
      {
        id: "fs-pedido-bem-desenhado--nome-e-verbo",
        text: "Substantivo no caminho, verbo no método: `GET /reservas?dia=2027-03-20` lista, `POST /reservas` cria, `PATCH /reservas/7` altera uma parte, `DELETE /reservas/7` cancela. O que identifica a coisa vai no caminho; o que filtra ou ordena vai na busca, depois do `?`",
      },
      {
        id: "fs-pedido-bem-desenhado--rota-com-parametro",
        text: "Rota é o par de método e caminho, e `:id` marca o pedaço que varia. Para casar, divida pelas barras e compare parte por parte. Decodifique o pedaço variável com `decodeURIComponent`, porque `Bloco B` viaja como `Bloco%20B`",
      },
      {
        id: "fs-pedido-bem-desenhado--404-ou-405",
        text: "Caminho desconhecido é 404. Caminho que existe com outro método é 405, e a resposta precisa trazer o cabeçalho `Allow` com os métodos aceitos, como `Allow: DELETE, PATCH`. Essa diferença poupa uma tarde de quem trocou só o verbo",
      },
      {
        id: "fs-pedido-bem-desenhado--repetir-sem-dano",
        text: "Idempotente é a ação em que pedir duas vezes deixa o servidor no mesmo estado que pedir uma. `GET`, `PUT` e `DELETE` são definidos assim, e a tela pode repeti-los quando a rede falha. `POST` não tem essa garantia: dois envios podem ser duas reservas, e isso se resolve na fase 4",
      },
      {
        id: "fs-pedido-bem-desenhado--codigos-de-sucesso",
        text: "Sucesso também tem nuance: 200 traz o resultado; 201 criou, com o endereço do novo item em `Location`; 204 deu certo e não há corpo, então chamar `resposta.json()` ali quebra a tela; 303 manda o navegador buscar outra página com `GET`, o que evita reenviar o formulário ao recarregar",
      },
      {
        id: "fs-pedido-bem-desenhado--codigos-de-recusa",
        text: "Recusa pede reação: 400, o pedido não dá nem para ler, e é defeito do código; 422, deu para ler e um campo não serve, então marque o campo; 409, o dado está bom e conflita com o que já existe, então atualize a lista e deixe a pessoa escolher outro horário",
      },
      {
        id: "fs-pedido-bem-desenhado--metodo-query",
        text: "`QUERY`, definido na RFC 10008, é uma leitura com corpo: segura e repetível como `GET`, com o filtro fora do endereço. Serve quando a busca não cabe na linha ou não deveria aparecer em registro. Para o filtro comum, `GET` basta e ainda dá um link para compartilhar. Antes de usar, teste o caminho inteiro, do navegador ao intermediário",
      },
    ],
    tools: [
      "Papel ou planilha, para a tabela de ações",
      "Node.js, com `fetch` para testar",
      "Aba Rede do navegador",
    ],
    resources: [
      {
        kind: "norma",
        title: "RFC 9110: semântica do HTTP",
        url: "https://www.rfc-editor.org/rfc/rfc9110.html",
        free: true,
        lang: "en",
        note: "Consulte as seções 9 (métodos) e 15 (códigos) quando tiver dúvida.",
      },
      {
        kind: "norma",
        title: "RFC 10008: o método QUERY",
        url: "https://www.rfc-editor.org/rfc/rfc10008.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: visão geral do HTTP",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leve a sua tabela pronta e peça que a IA a leia como quem vai escrever a tela sem poder perguntar nada. Desconfie quando ela multiplicar endereços ou citar regra de estilo como se fosse norma: peça a seção da RFC e confira.",
      prompt:
        "Você vai escrever a tela da lavanderia e só tem esta tabela para se guiar. Não pode me fazer perguntas durante o trabalho, só agora.\n\n| ação da pessoa | método e caminho | o que envia | resposta boa | recusas possíveis |\n[cole as suas linhas]\n\n1. Para cada linha, escreva em uma frase o que a tela faria ao receber cada código. Se não souber, marque “falta combinar” em vez de supor.\n2. Simule três acidentes: a resposta do cancelamento se perde e eu clico de novo; duas pessoas pedem o mesmo horário; a lista está aberta há uma hora. Diga qual linha da tabela responde a cada um.\n3. Aponte caminho com verbo, código que esconde recusa e linha que nenhuma tela usa.\n4. Separe o que vem do HTTP, com a seção da RFC 9110, do que é só costume.\n\nNão sugira biblioteca nem endereço novo sem dizer qual ação ficou sem resposta.",
    },
    challenge:
      "Escreva a tabela de cinco ações da lavanderia: ver o dia, reservar, trocar o horário, cancelar e ver as minhas. Para cada uma, método, caminho, o que envia, a resposta boa, duas recusas e a reação da tela. Depois programe `achar(rotas, metodo, caminho)`, que devolve a rota com os parâmetros, 404 ou 405 com os métodos aceitos, e teste com `/predios/Bloco%20B`. Entregue a tabela, a função e um teste que cancela a mesma reserva duas vezes, com a explicação do código que você escolheu para a segunda.",
    mastery: [
      "Parte das ações da tela e chega a uma tabela sem endereço sobrando.",
      "Diz o que a tela faz diante de 201, 204, 409 e 422.",
      "Explica quais pedidos podem ser repetidos depois de uma queda de rede.",
      "Escolhe entre `GET` e `QUERY` com um motivo concreto.",
    ],
    selfCheck: [
      {
        question:
          "O cancelamento já tinha sido feito, a resposta se perdeu e a tela repetiu o `DELETE`. Devolver 404 fere a idempotência?",
        answer:
          "Não. Idempotência fala do estado do servidor, e ele é o mesmo depois de uma ou de duas chamadas: a reserva está cancelada. O código da resposta pode mudar. O que importa é combinar a reação: muita tela trata 204 e 404 do mesmo jeito nesse caso, porque o objetivo da pessoa foi atingido.",
      },
      {
        question: "Quando o servidor deve responder 409, e quando 422?",
        answer:
          "Olhe para onde está o problema. Se o dado, sozinho, não serve, como um fim antes do início, é 422: a pessoa corrige o campo. Se o dado é bom e o que impede é o estado atual, como outra reserva naquele horário, é 409: não há campo errado, e a mesma informação poderia ter passado um minuto antes. A tela reage diferente em cada caso.",
      },
      {
        question: "Por que não usar `POST /cancelarReserva`, se funciona?",
        answer:
          "Funciona, e deixa de aproveitar o que já está combinado. Com `DELETE /reservas/7`, quem lê sabe que repetir é seguro, o endereço é o mesmo de ler e alterar, e o 405 aparece sozinho se alguém errar o verbo. Com um nome inventado por ação, cada uma precisa de explicação. Quando a ação não é criar, ler, alterar nem apagar, um substantivo novo costuma resolver, como `POST /reservas/7/trocas`.",
      },
    ],
  }),

  defineTopic("fs-tipos-nos-dois-lados", {
    summary:
      "Usar TypeScript na tela e no servidor sabendo o limite dele: o que a anotação garante enquanto você escreve, o que some quando o programa roda e onde a conferência de verdade continua necessária.",
    why: "Trocar `inicio` por `horaInicio` no servidor e esquecer a tela é o tipo de defeito que só aparece na mão do morador. Com um tipo dividido, ele aparece no editor, sublinhado, antes de salvar. Só que o tipo é uma promessa feita ao editor: some na execução, e um pedido malfeito entra do mesmo jeito. Saber onde a promessa acaba é o que separa um código seguro de um código que parece seguro.",
    subtopics: [
      {
        id: "fs-tipos-nos-dois-lados--anotar",
        text: "Tipo é a descrição do formato: `type Reserva = { apto: string; maquina: number; minutos: number; observacao?: string }`. A interrogação marca o que pode faltar. Anote o que entra e sai das funções, `function total(lista: Reserva[]): number`, e deixe o miolo por conta da dedução do TypeScript",
      },
      {
        id: "fs-tipos-nos-dois-lados--uniao",
        text: 'União lista as possibilidades: `type Situacao = "livre" | "em-uso" | "quebrada"` recusa um valor digitado errado. Para resultado, junte um campo que distingue: `{ ok: true; valor: Reserva } | { ok: false; erro: string }`. Depois de `if (r.ok)`, o editor sabe que `valor` existe; antes, ele não deixa ler',
      },
      {
        id: "fs-tipos-nos-dois-lados--caso-esquecido",
        text: 'Faça o tipo cobrar o caso novo: num `switch` sobre `Situacao`, termine com `const resto: never = situacao`. Quando alguém acrescentar `"em-limpeza"`, essa linha fica vermelha em cada tela que ainda não sabe mostrar a novidade',
      },
      {
        id: "fs-tipos-nos-dois-lados--unknown",
        text: 'O que chega de fora é `unknown`: corpo do pedido, resposta de `fetch`, arquivo. Esse tipo obriga a conferir antes de usar, com `typeof bruto === "object"` e `bruto !== null`. O `any`, que é o que `JSON.parse` devolve, faz o contrário: desliga a conferência e espalha o silêncio',
      },
      {
        id: "fs-tipos-nos-dois-lados--as-nao-converte",
        text: '`bruto as Reserva` não confere nem converte: só manda o editor acreditar. Um corpo com `minutos: "sessenta"` passa, e a conta vira `NaN` três funções adiante. Procure `as` no projeto; cada um é um lugar em que alguém assumiu a responsabilidade no lugar do programa',
      },
      {
        id: "fs-tipos-nos-dois-lados--node-apaga",
        text: "O Node executa arquivo `.ts` direto, sem opção nenhuma desde a 22.18, apagando as anotações. Ele não confere nada: um programa com tipo errado roda até o fim. Também não lê o `tsconfig.json`, exige a extensão no `import` e recusa o que não é só anotação, como `enum`",
      },
      {
        id: "fs-tipos-nos-dois-lados--tsc-como-passo",
        text: 'Quem confere é `npx tsc --noEmit`, depois de `npm install -D typescript @types/node` e de um `tsconfig.json` com `"types": ["node"]` e `"allowImportingTsExtensions": true`, que aceita o `.ts` no `import`. É um passo à parte, no `package.json` e antes de publicar. Ligue `strict`, e também `erasableSyntaxOnly` e `verbatimModuleSyntax`, que avisam no editor o que o Node recusaria na execução, como importar um tipo sem escrever `import type`',
      },
      {
        id: "fs-tipos-nos-dois-lados--tipo-dividido",
        text: "Com tela e servidor no mesmo repositório, o contrato mora num arquivo só, como `contrato/reserva.ts`, e os dois lados fazem `import type`. Mudar um campo ali acende os erros das duas pontas juntas. O arquivo dividido não pode puxar o banco nem nada que só exista no servidor. O navegador não lê `.ts`: ao servir `tela.ts`, o seu servidor passa o arquivo por `stripTypeScriptTypes`, de `node:module` (ainda experimental, e o Node avisa isso), e responde como `text/javascript`",
      },
      {
        id: "fs-tipos-nos-dois-lados--tres-tipos",
        text: "São três tipos, e não um: a linha do banco tem `morador_id` e `cancelada_em`; o contrato tem `apto` e `inicio`; a tela tem o texto do campo ainda pela metade. Usar o do banco nos três economiza dez linhas e prende a tela à tabela, além de levar coluna que ninguém deveria ver",
      },
    ],
    tools: [
      "TypeScript, com `npx tsc --noEmit`",
      "Node.js 22.18 ou mais novo, que executa `.ts`",
      "Editor com o serviço do TypeScript ligado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Node.js: executar TypeScript",
        url: "https://nodejs.org/en/learn/typescript/run-natively",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Node.js: suporte a TypeScript, o que é apagado e o que é recusado",
        url: "https://nodejs.org/docs/latest/api/typescript.html",
        free: true,
        lang: "en",
        note: "Traz o `tsconfig.json` recomendado.",
      },
      {
        kind: "documentacao",
        title: "TypeScript: tipos do dia a dia",
        url: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "TypeScript: estreitar um tipo",
        url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA conserta erro de tipo rápido demais, com `as` ou `any`, e o vermelho some sem que o problema tenha sumido. Peça a explicação da mensagem antes do conserto e proíba as duas palavras. Se ela insistir que não há outro jeito, há um dado de fora entrando sem conferência.",
      prompt:
        "Me ajude a caçar promessas falsas neste código TypeScript. Ele roda no Node, que apaga os tipos.\n\nArquivo do contrato: [cole]\nServidor: [cole]\nTela: [cole]\nSaída de `npx tsc --noEmit`: [cole]\n\nParte 1, sem consertar nada: liste cada ponto em que o tipo afirma algo que ninguém conferiu na execução. Procure `as`, `any`, `!` depois de um nome, retorno de `JSON.parse`, de `fetch` e do banco. Para cada um, invente um dado concreto que passaria pelo editor e quebraria rodando, e diga em que linha apareceria o estrago.\n\nParte 2: ordene a lista pelo dano à pessoa que usa, não pela feiura.\n\nParte 3: para os dois primeiros, proponha o conserto com `unknown` e uma conferência escrita à mão. Sem `as`, sem `any`, sem biblioteca.\n\nSe `tsc` apontar erro e a sua proposta o fizer sumir sem mudar o comportamento, diga isso com todas as letras.",
    },
    challenge:
      "Passe a sua primeira fatia para TypeScript, com um arquivo de contrato importado pelos dois lados. Escreva `lerReserva(bruto: unknown)`, que devolve `{ ok: true, valor }` ou `{ ok: false, erro }`, sem usar `as`, e aceite `minutos` igual a zero. Entregue três provas: um tipo errado que o Node executa e o `tsc` aponta; um campo renomeado no contrato que acende erro na tela e no servidor; um corpo ruim que o tipo não segura e a sua função recusa. Junte a lista dos `as` que sobraram, com o motivo de cada um.",
    mastery: [
      "Prevê o que o Node faz ao rodar um arquivo com tipo errado.",
      "Lê um resultado em união só depois de conferir o campo que distingue.",
      "Recebe dado de fora como `unknown` e chega ao tipo sem usar `as`.",
      "Separa o tipo do banco, o do contrato e o da tela e diz por quê.",
    ],
    selfCheck: [
      {
        question:
          "O editor não mostra erro, e em produção chegou `minutos` como texto. O TypeScript falhou?",
        answer:
          "Não: ele nunca viu o dado. O tipo descreve o que o código espera, e a anotação é apagada antes de rodar. Se o corpo do pedido entrou com `as Reserva` ou veio de `JSON.parse`, que devolve `any`, ninguém conferiu. Receba como `unknown`, confira campo por campo ou com um esquema e só então trate como `Reserva`.",
      },
      {
        question: "Se o Node já executa TypeScript, para que rodar `tsc --noEmit`?",
        answer:
          "Porque são trabalhos diferentes. O Node só remove as anotações e executa o que sobrou, mesmo que a soma misture texto e número. O `tsc` lê o projeto inteiro e compara cada uso com o tipo, sem executar. Sem ele no caminho da publicação, os tipos viram comentário: ajudam quem lê e não impedem nada.",
      },
      {
        question:
          "Em `if (!bruto.minutos)`, uma reserva de zero minuto é recusada. Por que a conferência por tipo é melhor?",
        answer:
          'Porque a pergunta era “isto é um número?”, e não “isto conta como verdadeiro?”. Zero, texto vazio e `false` são valores legítimos que contam como falso. `typeof bruto.minutos === "number"` responde a pergunta certa, e a regra de negócio, se houver mínimo, fica numa linha separada, com a sua própria mensagem.',
      },
    ],
  }),

  defineTopic("fs-dado-que-viaja", {
    summary:
      "Levar data, dinheiro, número grande e ausência entre as pontas sem perder nada: JSON só conhece texto, número, sim ou não, nulo, lista e objeto, e o resto precisa ser combinado.",
    why: "A moradora apagou a observação da reserva, salvou, e ela voltou. Outro marcou para o dia 20 e a tela mostrou 19. Nos dois casos a rede entregou o texto intacto: o que se perdeu foi o significado. “Apagar”, “não mexi” e “deixei em branco” são três intenções que o JSON só diferencia se você combinar como escrever cada uma. O mesmo vale para data e dinheiro.",
    subtopics: [
      {
        id: "fs-dado-que-viaja--o-que-json-tem",
        text: "JSON tem seis coisas: texto, número, `true` e `false`, `null`, lista e objeto. Data vira texto ao passar por `JSON.stringify`, e ninguém a transforma de volta. Um campo `undefined` some do objeto; dentro de uma lista vira `null`; `NaN` também vira `null`, sem aviso",
      },
      {
        id: "fs-dado-que-viaja--ausente-nulo-vazio",
        text: 'Três estados com três sentidos: ausente quer dizer “não mexi”; `null`, “apague”; `""`, “guarde vazio”. A RFC 7396 define assim a alteração parcial em JSON: campo com nulo é removido, campo que não veio fica como está. Lista não se mistura: vem inteira e substitui a anterior',
      },
      {
        id: "fs-dado-que-viaja--aplicar-mudanca",
        text: 'Para aplicar uma alteração, pergunte se o campo veio, e não se vale algo: `Object.hasOwn(mudanca, "observacao")`. Com `mudanca.observacao ?? atual.observacao` o pedido de apagar se perde, porque `??` ignora o nulo; com `||` se perdem também o zero e o texto vazio. Devolva um objeto novo em vez de alterar o recebido',
      },
      {
        id: "fs-dado-que-viaja--instante",
        text: "Instante viaja em RFC 3339: `2027-03-20T14:00:00-03:00`, com dia, hora e a diferença para o horário de referência, o UTC; `Z` no fim quer dizer diferença zero. Sem o final, `2027-03-20T14:00:00` é lido no fuso de quem recebe, e o servidor costuma estar em outro",
      },
      {
        id: "fs-dado-que-viaja--dia-sem-hora",
        text: 'Dia de calendário não é instante. `new Date("2027-03-20")` entende meia-noite em UTC, e no horário de São Paulo isso ainda é 19 de março. Se a informação é só o dia, mande e trate como texto `AAAA-MM-DD`, sem passar por `Date`',
      },
      {
        id: "fs-dado-que-viaja--centavos",
        text: "Dinheiro viaja em centavos inteiros, `centavos: 450`, e o nome diz a unidade. Fração em ponto flutuante não fecha: em JavaScript, `4.35 * 100` dá `434.99999999999994`. A vírgula entra só na hora de mostrar, com `Intl.NumberFormat`",
      },
      {
        id: "fs-dado-que-viaja--numero-grande",
        text: "Inteiro acima de `Number.MAX_SAFE_INTEGER` perde o fim sem erro: `9007199254740993` volta de `JSON.parse` como `9007199254740992`. Id que não é contado nem somado viaja como texto. E `BigInt` nem entra: `JSON.stringify` lança erro, o que ao menos é honesto",
      },
      {
        id: "fs-dado-que-viaja--nomes-iguais",
        text: "Um nome só para cada campo, dos dois lados, com a unidade quando houver: `minutos`, `centavos`, `inicio`. Se a coluna é `criada_em` e o contrato é `criadaEm`, a troca acontece num lugar só. Traduzir em cada tela cria a que esqueceu",
      },
      {
        id: "fs-dado-que-viaja--o-que-nunca-viaja",
        text: "O que não deve sair do servidor: resumo de senha, documento e telefone de outro morador, anotação interna do síndico. Esconder na tela não resolve, porque a aba Rede mostra a resposta inteira. Monte a resposta escolhendo campo por campo, e não apagando os proibidos",
      },
    ],
    tools: [
      "Node.js, para experimentar `JSON.stringify` e `JSON.parse`",
      "Aba Rede, para ler a resposta como ela chega",
      "`Intl.NumberFormat` e `Intl.DateTimeFormat`, do próprio JavaScript",
    ],
    resources: [
      {
        kind: "norma",
        title: "RFC 8259: o formato JSON",
        url: "https://www.rfc-editor.org/rfc/rfc8259.html",
        free: true,
        lang: "en",
        note: "A seção 6 avisa sobre números que perdem precisão.",
      },
      {
        kind: "norma",
        title: "RFC 7396: alteração parcial em JSON",
        url: "https://www.rfc-editor.org/rfc/rfc7396.html",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "RFC 3339: data e hora na internet",
        url: "https://www.rfc-editor.org/rfc/rfc3339.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: JSON.stringify, o que some e o que vira nulo",
        url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que invente valores maldosos para os seus campos e preveja o que chega do outro lado; depois rode e compare. Ela erra justamente nos detalhes deste tópico, como nulo contra ausente e dia contra instante, então a execução decide.",
      prompt:
        "Vamos fazer uma alfândega de dados. Cada valor sai de um lado, vira JSON, chega ao outro e precisa ter o mesmo sentido.\n\nMeus campos e o que significam:\n[ex.: observacao, texto opcional que a pessoa pode apagar; centavos, preço da hora; dia, data sem hora; inicio, instante]\n\nCódigo que aplica uma alteração parcial:\n[cole]\n\n1. Para cada campo, dê quatro valores de fronteira. Escreva: valor antes, texto JSON exato, valor depois de `JSON.parse`, e se o sentido sobreviveu.\n2. Monte um arquivo Node só com `console.assert` que comprove a sua tabela. Vou rodar e colar o que falhar; se a sua previsão estiver errada, corrija a tabela, não o teste.\n3. Olhe a função de alteração e responda: o que acontece se eu mandar `null`, `0`, texto vazio, ou não mandar o campo?\n4. Aponte campo com unidade escondida no nome ou com dois sentidos.\n\nNão use biblioteca de data e não proponha formato próprio quando houver norma.",
    },
    challenge:
      "Escreva `aplicar(atual, mudanca)` seguindo a RFC 7396 para objeto sem aninhamento, sem alterar o original, e prove com oito casos: apagar observação, zerar `minutos`, texto vazio, campo ausente, mudança vazia, lista substituída, campo novo e nulo num campo que não existia. Depois faça uma reserva atravessar as duas pontas com `inicio` em RFC 3339, `dia` em texto e `centavos` inteiro. Entregue os testes, a resposta copiada da aba Rede e a lista dos campos que você tirou dela, com o motivo.",
    mastery: [
      "Diferencia ausente, nulo e vazio e escolhe o certo para cada intenção.",
      "Escreve um instante com fuso e um dia sem hora, e diz quando usar cada um.",
      "Leva dinheiro em centavos e id grande em texto, com a razão numérica.",
      "Monta a resposta por escolha de campos e confere na aba Rede.",
    ],
    selfCheck: [
      {
        question:
          "A pessoa apaga a observação, salva e ela reaparece. O servidor faz `nova.observacao ?? atual.observacao`. O que houve?",
        answer:
          "A tela mandou `null`, que no contrato significa “apague”. O operador `??` trata nulo e ausente do mesmo jeito e escolheu o valor antigo. É preciso perguntar se o campo veio, com `Object.hasOwn`, e só manter o antigo quando não veio. Confira também a tela: se ela manda `undefined`, o campo some do JSON e o servidor não tem como adivinhar.",
      },
      {
        question: 'Por que `new Date("2027-03-20")` aparece como dia 19 na tela de São Paulo?',
        answer:
          "Porque só o dia, nesse formato, é lido como meia-noite em UTC. São Paulo está três horas atrás, então aquele instante ainda é 21 horas do dia 19. O erro foi transformar um dia num instante. Se a informação é um dia de calendário, mantenha o texto; se for um instante, escreva hora e diferença de fuso.",
      },
      {
        question:
          "A resposta da lista inclui o telefone do morador, mas a tela não mostra. Isso é aceitável?",
        answer:
          "Não. O dado já saiu do servidor e chegou ao aparelho de outra pessoa: basta abrir a aba Rede. A tela decide o que desenhar, e quem decide o que pode ser visto é o servidor. Monte a resposta listando os campos permitidos, para que uma coluna nova na tabela não vaze sozinha no dia em que for criada.",
      },
    ],
  }),

  defineTopic("fs-esquema-na-porta", {
    summary:
      "Descrever uma vez o formato aceito e usar a mesma descrição para conferir o que entra, limpar o que veio torto, listar todos os erros e gerar o tipo que o resto do código usa.",
    why: "Conferir na mão funciona para três campos. Com dez, a regra se espalha: um `if` no servidor, outro na tela, um tipo no contrato, e os três discordam em um mês. O esquema põe a regra num lugar só, na porta, onde o dado ainda é suspeito. Do lado de dentro, o código para de se defender: o que passou tem formato conhecido, e o que não passou voltou com a lista completa do que corrigir.",
    subtopics: [
      {
        id: "fs-esquema-na-porta--uma-fonte",
        text: "Esquema é a regra em forma de valor, que existe na execução: `const NovaReserva = z.object({ apto: z.string(), maquina: z.number().int() })`, com o Zod. O tipo sai dele, `type NovaReserva = z.infer<typeof NovaReserva>`, e não o contrário, porque do tipo não sobra nada para conferir",
      },
      {
        id: "fs-esquema-na-porta--porta-e-miolo",
        text: "Confira na porta e confie no miolo: `NovaReserva.safeParse(corpo)` devolve `{ success: true, data }` ou `{ success: false, error }` sem lançar erro. Daí em diante use só o `data`. Continuar lendo o `corpo` original joga fora a limpeza e reabre o risco",
      },
      {
        id: "fs-esquema-na-porta--todas-as-portas",
        text: "Pedido não é a única porta. Variável de ambiente, confira ao ligar: faltou o endereço do banco, o programa nem sobe e diz o nome do que falta. Resposta de serviço alheio, confira ao receber: é melhor falhar ali do que gravar `undefined` e descobrir na semana seguinte",
      },
      {
        id: "fs-esquema-na-porta--todos-os-erros",
        text: "Devolva todos os erros juntos, cada um com o caminho do campo, como `quem.apto` ou `horarios.1.fim`. Parar no primeiro obriga a pessoa a enviar o formulário cinco vezes. Uma exceção para saber: no Zod, a regra que compara dois campos (`refine`) não roda se algum campo faltou ou veio no tipo errado",
      },
      {
        id: "fs-esquema-na-porta--limpar",
        text: 'Limpar faz parte: `z.string().trim().toUpperCase()` transforma ` 31b ` em `31B`. Cuidado com a conversão automática: `z.coerce.number()` faz de um texto vazio o número 0, e `z.coerce.boolean()` faz de `"false"` verdadeiro. Para sim ou não em texto existe `z.stringbool()`',
      },
      {
        id: "fs-esquema-na-porta--campo-desconhecido",
        text: 'Campo que não está no esquema fica de fora: `z.object` descarta em silêncio, `z.strictObject` recusa. Descartar evita que alguém acrescente `"papel": "sindico"` ao pedido e ele siga até o banco; recusar mostra cedo que o outro lado errou o nome. Nunca passe o corpo cru para a gravação',
      },
      {
        id: "fs-esquema-na-porta--criar-e-alterar",
        text: "Criar e alterar pedem esquemas diferentes: ao criar, `maquina` é obrigatória; ao alterar, tudo pode faltar, e `observacao` aceita `null` para apagar. `.partial()` torna os campos opcionais, mas mantém os valores padrão: uma alteração vazia sobre um campo com `.default(1)` grava 1 sem ninguém pedir",
      },
      {
        id: "fs-esquema-na-porta--o-que-nao-cabe",
        text: "Esquema confere formato, não situação. “O horário está livre?” depende do banco e muda entre a pergunta e a gravação, então fica depois da porta. Misturar as duas coisas faz o esquema consultar tabela e deixa a resposta errada: formato ruim é 422, horário tomado é 409",
      },
    ],
    tools: [
      "Zod, versão 4",
      "Alternativas que também seguem o Standard Schema: Valibot e ArkType, com outra escrita",
      "JSON Schema, para descrever o formato fora do TypeScript",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Zod: uso básico",
        url: "https://zod.dev/basics",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zod: como definir esquemas",
        url: "https://zod.dev/api",
        free: true,
        lang: "en",
        note: "Procure por strictObject, stringbool e iso.datetime.",
      },
      {
        kind: "especificacao",
        title: "Standard Schema: a interface comum entre bibliotecas de esquema",
        url: "https://standardschema.dev/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "JSON Schema: referência",
        url: "https://json-schema.org/understanding-json-schema/reference",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva a regra em português primeiro e o esquema depois; aí peça à IA dados que passam e não deveriam. Confira sempre a versão: ela mistura a sintaxe de versões antigas do Zod com a atual, e parte do que sugere ainda roda com aviso de obsoleto.",
      prompt:
        "Você é o porteiro reserva: seu trabalho é achar gente errada que o meu esquema deixaria entrar e gente certa que ele barraria.\n\nA regra em português:\n[ex.: apartamento é número com letra opcional; máquina é inteiro a partir de 1; início e fim são instantes com fuso; observação é opcional, até 200 letras, e pode ser apagada]\n\nO esquema, em Zod 4:\n[cole os esquemas de criar e de alterar]\n\n1. Escreva dez corpos JSON que passam no esquema e ferem a regra, ou que são barrados e a respeitam. Para cada um, cite a frase da regra e a linha do esquema.\n2. Inclua obrigatoriamente: campo a mais, número em texto, texto só com espaços, alteração vazia, observação nula, instante sem fuso.\n3. Diga quais frases da regra não cabem num esquema, porque dependem do que está no banco.\n4. Entregue os dez corpos como uma lista em JavaScript, com o resultado que VOCÊ espera, para eu rodar com `safeParse`.\n\nNão reescreva o esquema antes de eu trazer o resultado real. Se usar uma função do Zod, diga em que versão ela existe.",
    },
    challenge:
      "Escreva à mão `objeto(campos)`, uma mini biblioteca que recebe um conferidor por campo, aceita objeto dentro de objeto e devolve `{ ok, valor }` ou `{ ok, erros }` com o caminho completo, como `quem.apto`. Depois refaça com Zod os esquemas de criar e de alterar reserva e o da configuração do servidor. Entregue doze corpos de teste com o resultado esperado, a prova de que `papel` não chega à gravação, a mensagem do programa ao subir sem o endereço do banco e um parágrafo sobre o que a biblioteca fez melhor que a sua versão.",
    mastery: [
      "Gera o tipo a partir do esquema e usa só o dado conferido.",
      "Devolve todos os erros de uma vez, com o caminho de cada campo.",
      "Escreve esquemas separados para criar e alterar, com ausente e nulo distintos.",
      "Separa o que é formato do que depende do banco.",
    ],
    selfCheck: [
      {
        question:
          "O corpo passou no `safeParse` e mesmo assim gravou ` 31b ` com espaços. O que olhar?",
        answer:
          "Olhe qual variável foi gravada. O `safeParse` não altera o objeto que recebeu: ele devolve um novo, em `data`, já limpo. Se a gravação usa `corpo.apto` em vez de `resultado.data.apto`, a conferência serviu só de catraca. Um hábito que evita isso é não dar nome ao corpo cru fora da linha em que ele é conferido.",
      },
      {
        question:
          "A tela já usa o mesmo esquema antes de enviar. Dá para tirar a conferência do servidor?",
        answer:
          "Não. A da tela responde rápido e economiza uma viagem; a do servidor protege. Qualquer programa pode enviar um pedido sem passar pela página, e uma aba aberta desde ontem ainda usa o esquema antigo. Dividir o arquivo garante que as duas regras sejam iguais, e continua sendo preciso executar as duas.",
      },
      {
        question: "Por que gerar o tipo a partir do esquema, se eu já tinha o tipo escrito?",
        answer:
          "Porque o tipo desaparece na execução, e dele não se tira conferência nenhuma. O esquema é um valor: roda, confere e ainda descreve o tipo para o editor. Mantendo os dois à mão, um campo novo entra em um e falta no outro, e o erro só aparece com dado real. Com uma fonte só, mudar o esquema muda o tipo junto.",
      },
    ],
  }),

  defineTopic("fs-erro-que-a-tela-entende", {
    summary:
      "Dar a toda recusa o mesmo formato, para que a tela saiba qual campo marcar, que frase mostrar e que número passar ao suporte, sem expor o que aconteceu por dentro.",
    why: "“Erro interno”, “Algo deu errado”, `duplicate key value violates unique constraint`. Três frases que um morador pode acabar lendo, e nenhuma diz o que fazer. Do outro lado, quem programa a tela compara textos para descobrir o motivo, e tudo quebra quando alguém corrige uma vírgula. Um formato único, com um código que não muda e uma frase que ajuda, resolve os dois lados e ainda dá ao síndico um número para citar quando reclamar.",
    subtopics: [
      {
        id: "fs-erro-que-a-tela-entende--um-formato",
        text: "Um formato para toda recusa: `{ status, title, codigo, campos, pedido }`. Os nomes `status` e `title` vêm da RFC 9457, que padroniza corpo de erro e permite acrescentar campos próprios. Quem segue a norma por inteiro envia também o `Content-Type: application/problem+json`",
      },
      {
        id: "fs-erro-que-a-tela-entende--codigo-estavel",
        text: "Programa lê `codigo`, gente lê `title`. O código é curto, minúsculo e com hífen, como `horario-ocupado`, e não muda depois de publicado; a frase pode ser reescrita quando quiser. Tela que compara a frase quebra na primeira revisão de texto. Na norma, esse papel é do campo `type`, um endereço",
      },
      {
        id: "fs-erro-que-a-tela-entende--campos-marcados",
        text: 'Erro de campo diz qual: `campos: { "quem.apto": "use algo como 12 ou 31B" }`, com o mesmo caminho do contrato. A tela põe a frase ao lado do campo e leva o foco ao primeiro. Chave que a tela não conhece vai para o aviso geral, em vez de sumir',
      },
      {
        id: "fs-erro-que-a-tela-entende--esperado-ou-nao",
        text: "Separe dois mundos. Esperado é o que faz parte do uso: horário ocupado, dado inválido, sem permissão; vira resposta com explicação. Inesperado é defeito: banco fora do ar, variável indefinida; vira 500 com frase neutra para a pessoa e o detalhe inteiro no registro. Uma classe `ErroEsperado` marca a fronteira",
      },
      {
        id: "fs-erro-que-a-tela-entende--catalogo",
        text: "Catálogo dividido: um arquivo com cada código, o status e a frase, importado pelas duas pontas. O servidor só lança o que está nele, e a tela sabe a lista completa. Código que não estiver no catálogo cai no caso inesperado, para que um nome novo não chegue pela metade ao morador",
      },
      {
        id: "fs-erro-que-a-tela-entende--frase-que-ajuda",
        text: "A frase diz o que houve e o que fazer agora: “Este horário acabou de ser reservado. Escolha outro.” Não culpa, não pede desculpa três vezes e não inventa causa. Se não há o que a pessoa possa fazer, diga isso e quando tentar de novo",
      },
      {
        id: "fs-erro-que-a-tela-entende--numero-do-pedido",
        text: "Número do pedido: gere um com `crypto.randomUUID()` na entrada, escreva-o em cada linha do registro e devolva-o em `pedido`. O morador lê “código 7f3a…” para o síndico, e você acha a história certa sem perguntar que horas eram",
      },
      {
        id: "fs-erro-que-a-tela-entende--o-que-nao-sai",
        text: "O que nunca sai no corpo: pilha do erro, comando SQL, nome de tabela, versão de programa, caminho de arquivo e o texto de `erro.message` de um erro que você não criou. São pistas para quem ataca e ruído para quem usa. Também não confirme se um e-mail existe na base",
      },
    ],
    tools: [
      "Zod, com `issues` e o `path` de cada um (`z.flattenError` só guarda o primeiro nível)",
      "Registro do servidor, com o número do pedido",
      "Um arquivo de catálogo no contrato dividido",
    ],
    resources: [
      {
        kind: "norma",
        title: "RFC 9457: detalhes de problema em APIs HTTP",
        url: "https://www.rfc-editor.org/rfc/rfc9457.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: tratamento de erros",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html",
        free: true,
        lang: "en",
        note: "Mostra o que uma mensagem interna entrega a quem ataca.",
      },
      {
        kind: "documentacao",
        title: "Zod: formatar os erros",
        url: "https://zod.dev/error-formatting",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA em dois papéis separados: o morador irritado, que lê a frase e diz o que faria, e o curioso mal-intencionado, que lê o corpo e diz o que aprendeu. Não aceite um tratamento que apanha todos os erros e responde a mesma coisa.",
      prompt:
        "Vou colar o catálogo de erros da lavanderia e três respostas reais do meu servidor, sem dado de ninguém.\n\nCatálogo: [código, status e frase de cada um]\nRespostas: [três corpos JSON]\nTrecho que transforma erro em resposta: [cole]\n\nLeia duas vezes, com duas cabeças.\n\nPrimeiro, seja o morador do 31, com a roupa na mão. Para cada frase: o que você faz agora? Se a resposta for “não sei”, a frase falhou.\n\nDepois, seja alguém procurando uma brecha. Para cada corpo: o que ele revelou sobre banco, programa, pessoas cadastradas ou estrutura das pastas?\n\nNo fim, sem escrever código:\n1. Que erro inesperado está saindo como se fosse esperado, ou o contrário?\n2. Que código do catálogo a tela não teria como diferenciar de outro?\n3. Proponha no máximo três frases novas, com até vinte palavras, sem jargão e sem ponto de exclamação.\n\nSe faltar o número do pedido em alguma resposta, comece por aí.",
    },
    challenge:
      "Escreva o catálogo com seis códigos e `responderErro(erro, idDoPedido)`, que transforma `ErroEsperado` em resposta com o status certo e qualquer outra coisa em 500 com frase neutra. Passe por ela todas as rotas da sua fatia. Entregue quatro respostas copiadas da aba Rede (dado inválido, horário ocupado, corpo ilegível e um defeito provocado de propósito), a linha de registro do defeito achada pelo número do pedido e a tela marcando o campo certo. Depois mude uma frase do catálogo e mostre que nenhuma tela quebrou.",
    mastery: [
      "Devolve toda recusa no mesmo formato, com código estável e frase útil.",
      "Decide se um erro é esperado ou defeito e trata cada um do seu jeito.",
      "Acha no registro a história de um erro a partir do número do pedido.",
      "Revisa um corpo de erro e tira o que não deveria sair.",
    ],
    selfCheck: [
      {
        question:
          "Mandar `erro.message` para a tela durante o desenvolvimento ajuda. Por que não deixar?",
        answer:
          "Porque a mensagem é escrita por quem fez a biblioteca, para quem programa. Ela pode citar tabela, coluna, caminho de arquivo e até o valor que causou o problema, que às vezes é dado de outra pessoa. No desenvolvimento, leia no terminal, onde o erro completo já está. Assim o comportamento da tela é o mesmo que o morador verá, e não existe um interruptor para esquecer ligado.",
      },
      {
        question: "Por que não fazer a tela comparar o texto `Horário ocupado`?",
        answer:
          "Porque a frase é para gente e vai mudar: alguém corrige uma vírgula, traduz ou deixa mais clara, e a comparação falha calada. O `codigo` existe para o programa e só muda por decisão de contrato. O status também não basta: dois conflitos diferentes podem usar 409 e pedir reações diferentes da tela.",
      },
      {
        question: "O banco caiu. Isso deve sair como um erro do catálogo?",
        answer:
          "A pessoa não tem culpa nem conserto, então ela recebe uma frase neutra, com 500 ou 503 e o número do pedido. O detalhe vai para o registro, com o mesmo número. Dar um código próprio só faz sentido se a tela for reagir de outro jeito, por exemplo guardando o rascunho e tentando de novo. Sem reação diferente, `erro-interno` é suficiente.",
      },
    ],
  }),

  defineTopic("fs-contrato-escrito", {
    summary:
      "Escrever o contrato num formato que programas leem, o OpenAPI, e tirar dele os tipos, o cliente e um servidor de mentira, para que ninguém digite endereço à mão nem descubra a mudança pelo erro.",
    why: "O tipo dividido resolve enquanto tela e servidor moram no mesmo repositório e falam TypeScript. No dia em que o painel do elevador, feito por outra empresa, quiser listar as reservas, ele não vai importar o seu arquivo. Um contrato escrito num formato aberto atende os dois: descreve cada endereço, o que entra, o que sai e cada recusa. E, se ele nasce dos esquemas que você já tem, não vira mais um documento desatualizado.",
    subtopics: [
      {
        id: "fs-contrato-escrito--o-que-tem-dentro",
        text: "OpenAPI é um arquivo JSON ou YAML com três partes para começar: `paths`, os endereços e métodos; `components.schemas`, os formatos reaproveitados; e, em cada operação, `parameters`, `requestBody` e `responses`. Documente as recusas também: um contrato só com 200 promete que nada dá errado",
      },
      {
        id: "fs-contrato-escrito--operation-id",
        text: "`operationId` é o nome da operação, como `cancelarReserva`, e vira nome de função nos geradores. Cada item de `parameters` diz onde vai: `in: path` entra no caminho, `in: query` entra depois do `?`. No caminho, codifique com `encodeURIComponent`, senão uma barra no valor muda o endereço",
      },
      {
        id: "fs-contrato-escrito--nascer-dos-esquemas",
        text: 'Tire o contrato dos esquemas: `z.toJSONSchema(NovaReserva, { io: "input" })` descreve o que a tela envia. Sem o `io`, o Zod 4 descreve a saída, já com valores padrão preenchidos, e marca como obrigatório o que a pessoa pode omitir. `z.date()` não tem tradução e lança erro, e o resultado de um `.transform()` também não: descreva o texto que viaja',
      },
      {
        id: "fs-contrato-escrito--gerar-tipos",
        text: "Gere os tipos: `npx openapi-typescript openapi.json -o contrato.d.ts`. A versão 7 espera o TypeScript 5; num projeto com o 7, ela quebrou no nosso teste, e funcionou ao pedir a versão antiga só para o gerador: `npx -p typescript@5 -p openapi-typescript@7 openapi-typescript …`. Campo com valor padrão sai obrigatório até no pedido; `--default-non-nullable=false` o devolve a opcional",
      },
      {
        id: "fs-contrato-escrito--cliente-gerado",
        text: "Com os tipos, `openapi-fetch` dá um `fetch` que conhece o contrato: escrever `/reserva` no lugar de `/reservas`, esquecer o `id` ou mandar a máquina como texto vira erro no `tsc`. Ele acredita no contrato e não confere a resposta na execução; se o servidor for de outra empresa, o esquema na porta continua valendo",
      },
      {
        id: "fs-contrato-escrito--servidor-simulado",
        text: "Servidor simulado: um programa pequeno lê o contrato e devolve o `example` de cada resposta. A tela anda antes de o servidor existir, e você escolhe ver o 409 sem provocar um conflito. Exemplo que não respeita o próprio esquema ensina errado, então confira-os também",
      },
      {
        id: "fs-contrato-escrito--em-dia",
        text: "Arquivo gerado envelhece. Faça a conferência a cada commit: gere de novo e compare, com `--check`, que sai com erro quando o arquivo não está em dia, ou com `git diff --exit-code`. Ninguém edita o gerado à mão, porque a próxima geração apaga",
      },
      {
        id: "fs-contrato-escrito--ler-ou-dispensar",
        text: "Para ler um contrato alheio, comece por `servers`, `security` e as respostas de erro antes dos campos. E saiba dispensar: um time, um repositório, as duas pontas em TypeScript, o tipo dividido basta. O OpenAPI se paga quando há outra linguagem, outro time ou um terceiro do outro lado",
      },
    ],
    tools: [
      "Zod 4, com `z.toJSONSchema`",
      "openapi-typescript e openapi-fetch",
      "Editor com suporte a OpenAPI, para achar erro no arquivo",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "OpenAPI: especificação vigente",
        url: "https://spec.openapis.org/oas/latest.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenAPI: guia oficial de aprendizado",
        url: "https://learn.openapis.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zod: JSON Schema",
        url: "https://zod.dev/json-schema",
        free: true,
        lang: "en",
        note: "Leia a parte sobre `io` e sobre os tipos sem tradução.",
      },
      {
        kind: "documentacao",
        title: "openapi-typescript: introdução",
        url: "https://openapi-ts.dev/introduction",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que use o contrato, e não que o escreva: ela age como o programador da outra empresa e só pode chamar o que está ali. Onde precisar adivinhar, o contrato está incompleto. Arquivo gerado por ela tem de passar por um validador, porque inventa propriedade com naturalidade.",
      prompt:
        "Você trabalha na empresa que faz o painel do elevador e vai mostrar as próximas reservas da lavanderia. Só recebeu este contrato:\n\n[cole o OpenAPI, sem segredo nem endereço interno]\n\nEscreva em pseudocódigo as chamadas que o painel faria para: mostrar as três próximas reservas do dia, avisar que não há nenhuma e lidar com o servidor fora do ar.\n\nDurante o trabalho, anote num quadro à parte cada momento em que precisou supor algo: formato de data, fuso, ordem da lista, limite de itens, o que vem quando está vazio, código de cada recusa, quem pode chamar. Para cada suposição, aponte o lugar do contrato em que a resposta deveria estar.\n\nDepois confira só a coerência interna: todo `$ref` existe, todo parâmetro de caminho aparece no caminho, todo exemplo respeita o esquema ao lado.\n\nNão reescreva o contrato. Eu volto com as lacunas preenchidas e você repete as chamadas; terminamos quando o quadro de suposições ficar vazio.",
    },
    challenge:
      "Gere o OpenAPI das cinco ações da lavanderia a partir dos esquemas, com as recusas documentadas, e tire dele os tipos. Escreva também à mão `criarCliente(contrato, enviar)`, que monta uma função por `operationId` e põe cada valor no caminho, na busca ou no corpo, para entender o que um gerador faz. Entregue o contrato, um teste com `Bloco B/2` no caminho, a saída do `tsc` ao errar um endereço de propósito, a conferência que falha com o arquivo gerado velho e a tela rodando contra o servidor simulado.",
    mastery: [
      "Lê um contrato alheio e acha autenticação, erros e limites antes dos campos.",
      "Gera contrato e tipos a partir dos esquemas, sem edição manual.",
      "Mostra a conferência automática acusando arquivo gerado fora de dia.",
      "Decide entre tipo dividido e contrato escrito com base em quem consome.",
    ],
    selfCheck: [
      {
        question:
          "O contrato gerado diz que `minutos` é obrigatório, mas a tela pode omitir porque há um valor padrão. O que aconteceu?",
        answer:
          'O esquema tem duas faces. Quem envia pode omitir; quem recebe, depois da conferência, sempre encontra o valor preenchido. O gerador descreveu a segunda. No Zod 4, peça a de entrada para corpo de pedido, com `io: "input"`, e deixe a de saída para as respostas. Se as duas forem iguais no papel, alguém vai mandar campo à toa ou achar que o contrato mente.',
      },
      {
        question: "O cliente é gerado e tipado. A resposta ainda precisa ser conferida?",
        answer:
          "Depende de quem responde. O tipo gerado diz o que o contrato promete, e some na execução. Se o servidor é seu, publicado junto e testado contra o mesmo contrato, o risco é pequeno. Se é de outra empresa, ou se o dado vai ser gravado, passe a resposta por um esquema: é a diferença entre um erro claro na chegada e um valor vazio perdido no banco.",
      },
      {
        question: "Quando escrever OpenAPI é trabalho à toa?",
        answer:
          "Quando a única consumidora é a sua própria tela, no mesmo repositório, na mesma linguagem e publicada junto. Aí o tipo dividido dá o mesmo aviso com menos peças. O contrato escrito começa a valer quando aparece alguém que não pode importar o seu código: aplicativo em outra linguagem, outro time, parceiro. Gerado a partir dos esquemas, ele pode esperar por esse dia sem prejuízo.",
      },
    ],
  }),

  defineTopic("fs-mudar-o-contrato", {
    summary:
      "Mudar o que passa entre as pontas quando ainda há telas antigas abertas: saber o que quebra, acrescentar antes de tirar, medir quem usa o velho e anunciar a saída com data.",
    why: "Você renomeia `maquina` para `maquinaId`, publica tela e servidor no mesmo minuto e testa: perfeito. No apartamento 42, uma aba aberta desde ontem continua mandando `maquina` e recebe recusa em toda tentativa. Não existe publicação simultânea quando um dos lados roda no aparelho dos outros. A saída é um caminho de três passos em que os dois nomes convivem por um tempo, e uma forma de saber quando esse tempo acabou.",
    subtopics: [
      {
        id: "fs-mudar-o-contrato--tela-de-ontem",
        text: "Toda aba aberta é uma versão antiga em uso. Publicar não recarrega a página de ninguém: o código de ontem segue rodando no aparelho até a pessoa atualizar. Com aplicativo instalado, o prazo é ainda maior. Por isso o servidor novo precisa entender a tela velha",
      },
      {
        id: "fs-mudar-o-contrato--o-que-quebra-na-resposta",
        text: "Na resposta, quebra tirar um campo, trocar o tipo ou mudar o sentido sem mudar o nome, como passar `duracao` de horas para minutos. Acrescentar campo costuma ser seguro, desde que o outro lado ignore o que não conhece: esquema que recusa campo novo transforma acréscimo em quebra",
      },
      {
        id: "fs-mudar-o-contrato--o-que-quebra-no-pedido",
        text: "No pedido é o contrário: quebra passar a exigir. Campo novo obrigatório, faixa mais apertada, valor que deixou de ser aceito. Aceitar mais é seguro; pedir mais, não. Campo novo entra opcional, com um comportamento definido para quando não vier",
      },
      {
        id: "fs-mudar-o-contrato--lista-de-opcoes",
        text: "Valor novo numa lista de opções é uma quebra discreta: se `situacao` ganha `em-limpeza`, a tela antiga que tratava três casos pode mostrar vazio. Combine desde o início o que fazer com valor desconhecido, como um rótulo neutro, e teste com um valor que ainda não existe",
      },
      {
        id: "fs-mudar-o-contrato--tres-passos",
        text: "Mudança paralela, em três publicações: ampliar, com o servidor aceitando `maquina` e `maquinaId` e devolvendo os dois; migrar, com as telas passando para o novo; reduzir, tirando o antigo. Cada passo funciona sozinho e pode ser desfeito sem mexer nos outros",
      },
      {
        id: "fs-mudar-o-contrato--medir-antes-de-tirar",
        text: "Tire quando o uso acabar, e não quando a tarefa vencer. Conte no registro os pedidos que ainda trazem o nome antigo, por dia e por versão da tela, sem guardar dado da pessoa. Zero durante um período que cubra quem usa pouco é um motivo; “já faz tempo” não é",
      },
      {
        id: "fs-mudar-o-contrato--anunciar-a-saida",
        text: "Dois cabeçalhos anunciam a saída de um endereço: `Deprecation: @1798761600`, da RFC 9745, com a data em segundos, diz desde quando ele não é recomendado; `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`, da RFC 8594, diz quando pode parar. São avisos: nada desliga sozinho, e a data do segundo não pode ser anterior à do primeiro",
      },
      {
        id: "fs-mudar-o-contrato--comparar-contratos",
        text: "Teste que compara: guarde o contrato publicado e, a cada mudança, confronte com o novo. A função procura o que sumiu da resposta, o que mudou de tipo e o que passou a ser exigido. Achou, o commit para e a pessoa decide com consciência, em vez de descobrir pelo morador",
      },
      {
        id: "fs-mudar-o-contrato--nome-morto",
        text: "Nome que saiu não volta com outro sentido. Uma tela esquecida pode entender `tipo` do jeito de dois anos atrás e gravar bobagem sem erro nenhum. A mesma regra vale nos guias do Protocol Buffers, que mandam reservar para sempre o nome e o número de um campo apagado",
      },
    ],
    tools: [
      "Contrato publicado guardado no repositório",
      "Registro do servidor, com a versão da tela em cada pedido",
      "Node.js, para o teste que compara os contratos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Danilo Sato: Parallel Change (no site de Martin Fowler)",
        url: "https://martinfowler.com/bliki/ParallelChange.html",
        free: true,
        lang: "en",
        note: "O artigo curto que dá nome aos três passos.",
      },
      {
        kind: "norma",
        title: "RFC 9745: o cabeçalho Deprecation",
        url: "https://www.rfc-editor.org/rfc/rfc9745.html",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "RFC 8594: o cabeçalho Sunset",
        url: "https://www.rfc-editor.org/rfc/rfc8594.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Protocol Buffers: o que fazer e o que evitar",
        url: "https://protobuf.dev/best-practices/dos-donts/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê à IA os dois contratos e peça que ela seja a tela antiga, não a nova: o que ela envia, o que ela lê, onde para. Quando ela disser que a mudança é compatível, cobre a versão exata do outro lado que sustenta a afirmação.",
      prompt:
        "Finja ser uma aba de navegador aberta há três dias. Você só conhece o contrato antigo e não vai ser recarregada.\n\nContrato antigo: [cole o trecho]\nContrato novo: [cole o trecho]\nComo a tela antiga lê a resposta: [cole, inclusive o que faz com campo ou valor desconhecido]\n\nConte o seu dia, em ordem, falando com o servidor novo: abrir a lista, reservar, receber uma recusa, trocar o horário, cancelar. Em cada passo, escreva o que você enviou, o que voltou e o que apareceu para a pessoa. Se algo falhar calado, diga “ninguém percebeu”.\n\nDepois, já como quem publica:\n1. Classifique cada diferença entre os contratos: segura, quebra a resposta, quebra o pedido ou muda o sentido.\n2. Para as que quebram, escreva as três publicações, com o que cada uma aceita e devolve.\n3. Diga que contagem no registro autoriza a terceira.\n4. Aponte onde a ordem servidor-depois-tela e a ordem inversa dão resultados diferentes.\n\nNão responda “basta versionar”: se sugerir um `/v2`, diga quem mantém os dois e até quando.",
    },
    challenge:
      "Troque `maquina` por `maquinaId` na sua lavanderia sem quebrar uma aba aberta. Faça as três publicações em três commits e, em cada um, use a tela da versão anterior sem recarregar: reserve, liste e cancele. Escreva `quebras(antes, depois)`, que aponta campo que sumiu, tipo que mudou e exigência nova, e mostre o teste barrando um commit que pula o segundo passo. Entregue a contagem do nome antigo no registro, os cabeçalhos de aviso numa resposta e a frase que você colocaria no registro de mudanças.",
    mastery: [
      "Classifica uma mudança em segura ou quebra, separando pedido e resposta.",
      "Conduz uma troca de nome em três publicações reversíveis.",
      "Decide a hora de remover com uma contagem, e não com o calendário.",
      "Barra uma quebra acidental com um teste que compara contratos.",
    ],
    selfCheck: [
      {
        question:
          "Acrescentei um campo à resposta e a tela antiga parou. Acrescentar não era seguro?",
        answer:
          "É seguro quando quem lê ignora o que não conhece, e a tela antiga não ignorava: provavelmente conferia a resposta com um esquema que recusa campo a mais. Recusar o desconhecido faz sentido no pedido que o servidor recebe; na resposta que a tela lê, atrapalha a evolução. Combine isso no primeiro dia, porque depois a tela rígida já está espalhada.",
      },
      {
        question: "Tela e servidor vão no mesmo commit. Por que fazer três publicações?",
        answer:
          "Porque o commit é um só, mas o uso não. Entre a publicação e o momento em que cada pessoa recarrega, tela velha conversa com servidor novo. Durante a troca dos servidores também pode acontecer o inverso. Os três passos garantem que qualquer par de versões vizinhas se entenda, e cada passo pode voltar atrás sem arrastar o outro.",
      },
      {
        question: "Mandei o cabeçalho `Sunset`. O que ele faz na data marcada?",
        answer:
          "Nada, sozinho. É uma dica para quem lê: aquele endereço pode deixar de responder a partir da data. Quem desliga é você, e quem precisa ler é o programa do outro lado, que talvez nunca olhe cabeçalhos. Trate como parte do aviso, junto do registro de mudanças e do contato direto com quem consome, e confirme pela contagem de uso antes de desligar.",
      },
    ],
  }),
];
