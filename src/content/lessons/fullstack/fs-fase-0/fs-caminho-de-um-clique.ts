import type { Lesson } from "@/domain/lesson";

/** Percorre a lista da pessoa como se fosse um pedido de verdade e conta onde ele parou. */
const PERCURSO = `const PASSOS = [["clicar", "navegador"], ["enviar", "navegador"], ["conferir", "servidor"], ["gravar", "banco"], ["responder", "servidor"], ["mostrar", "navegador"]];
const limpo = (t) => String(t ?? "").normalize("NFD").replace(/\\p{M}/gu, "").trim().toLowerCase();
function percorrer(caminho, falhaEm) {
  const feitos = [];
  for (const item of caminho) {
    const passo = limpo(item.passo);
    const onde = limpo(item.onde).replace(/^n?o /, "").replace(/ de dados$/, "");
    const certo = PASSOS.find(([p]) => p === passo);
    if (!certo) return "não conheço o passo «" + item.passo + "»";
    if (feitos.includes(passo)) return passo + " apareceu duas vezes";
    if (PASSOS[feitos.length][0] !== passo) return passo + " veio antes da hora: falta um passo antes dele";
    if (certo[1] !== onde) return passo + " não acontece em «" + item.onde + "»";
    feitos.push(passo);
    if (passo === falhaEm) return "a tela travou; a reserva está gravada: " + (feitos.includes("gravar") ? "sim" : "não");
  }
  return feitos.length === 6 ? "reserva na tela" : "parou depois de " + (feitos.at(-1) ?? "nada") + ", e a tela continua girando";
}`;

const caminho = (passos: readonly (readonly [string, string])[]) =>
  `const CAMINHO = [\n${passos.map(([p, o]) => `  { passo: "${p}", onde: "${o}" },`).join("\n")}\n];\n\nconsole.log(percorrer(CAMINHO));\nconsole.log(percorrer(CAMINHO, "responder"));\n`;

/** Compara o laudo com as pistas e responde em frase comum. */
const PERICIA = `const limpo = (t) => String(t === true ? "sim" : t === false ? "nao" : t ?? "").normalize("NFD").replace(/\\p{M}/gu, "").trim().toLowerCase();
const PALAVRAS = { parou: ["ida", "servidor", "volta", "tela"], gravou: ["sim", "nao"], conselho: ["repetir", "trocar", "nada"] };
const CERTO = {
  celia: { parou: "ida", gravou: "nao", conselho: "repetir" },
  leo: { parou: "volta", gravou: "sim", conselho: "nada" },
  rui: { parou: "servidor", gravou: "nao", conselho: "trocar" },
  nair: { parou: "tela", gravou: "sim", conselho: "nada" },
  bia: { parou: "servidor", gravou: "nao", conselho: "repetir" },
};
const PISTA = { parou: "releia a aba Rede e o registro do servidor", gravou: "procure na tabela a linha deste pedido, com a mesma máquina e a mesma hora", conselho: "o conselho não combina com o que está na tabela e com o código da resposta" };
function periciar(laudos, nome) {
  const laudo = laudos[nome];
  if (!laudo) return "não achei o laudo de " + nome;
  for (const campo of ["parou", "gravou", "conselho"]) {
    const dito = limpo(laudo[campo]);
    if (dito === "") return campo + " está em branco";
    if (!PALAVRAS[campo].includes(dito)) return campo + " não aceita a palavra «" + laudo[campo] + "»";
    if (dito !== CERTO[nome][campo]) return campo + " não bate: " + PISTA[campo];
  }
  return "certo";
}`;

const PISTAS: readonly (readonly [string, string, string, string, string, string])[] = [
  [
    "celia",
    "Célia, apto 12, máquina 1 às 8h",
    "o pedido aparece, sem resposta",
    "nenhuma linha do apto 12 hoje",
    "apto 12, máquina 2, 15h",
    'parou: "", gravou: "", conselho: ""',
  ],
  [
    "leo",
    "Leo, apto 31, máquina 2 às 9h",
    "o pedido aparece, sem resposta",
    "chegou: apto 31, máquina 2, 9h. gravada",
    "apto 31, máquina 2, 9h",
    'parou: "", gravou: "", conselho: ""',
  ],
  [
    "rui",
    "Rui, apto 22, máquina 1 às 10h",
    "409",
    "chegou: apto 22, máquina 1, 10h. ocupada",
    "apto 07, máquina 1, 10h",
    'parou: "", gravou: "", conselho: ""',
  ],
  [
    "nair",
    "Nair, apto 40, máquina 3 às 8h",
    "201",
    "chegou: apto 40, máquina 3, 8h. gravada",
    "apto 40, máquina 3, 8h",
    'parou: "", gravou: "", conselho: ""',
  ],
  [
    "bia",
    "Bia, apto 05, máquina 2 às 11h",
    "500",
    "chegou: apto 05, máquina 2, 11h. erro ao conferir",
    "nenhuma linha às 11h",
    'parou: "", gravou: "", conselho: ""',
  ],
];
const laudos = (valores: Readonly<Record<string, string>>) =>
  `const LAUDOS = {\n${PISTAS.map(
    ([id, quem, rede, registro, tabela, vazio]) =>
      `  // ${quem}\n  //   aba Rede: ${rede}\n  //   registro: ${registro}\n  //   tabela:   ${tabela}\n  ${id}: { ${valores[id] ?? vazio} },\n`,
  ).join(
    "\n",
  )}};\n\nfor (const nome in LAUDOS) console.log(nome + ": " + periciar(LAUDOS, nome));\n`;

export const lesson: Lesson = {
  topicId: "fs-caminho-de-um-clique",
  opening:
    "Dez para as dez da noite. A Célia, do 12, abre no celular a página da lavanderia do prédio e toca em Reservar: máquina 1, amanhã às 8h. A bolinha gira, a tela congela, ela toca de novo. Depois escreve para o síndico: `reservei ou não reservei?`. Ele olha para o próprio celular e também não sabe. A resposta existe, está gravada ou não está. Onde se olha?",
  goal: "No fim você põe em ordem os seis passos de uma reserva, diz em que lugar cada um acontece e, com as pistas certas na mão, descobre onde um pedido parou e se ele foi gravado.",
  chapters: [
    {
      id: "tres-lugares-duas-viagens",
      title: "Três lugares, duas viagens",
      covers: ["fs-caminho-de-um-clique--tres-lugares", "fs-caminho-de-um-clique--duas-viagens"],
      blocks: [
        {
          k: "texto",
          text: "A página parece uma coisa só, e são três programas conversando. O primeiro você conhece: o navegador, como o Chrome ou o Safari, que mostra a página e recolhe o que a pessoa digita e toca. O segundo é o servidor, um programa que fica ligado em outro computador, esperando pedidos. O terceiro é o banco de dados, o programa que guarda a informação e a devolve quando alguém pergunta.",
        },
        {
          k: "tabela",
          caption: "Quem faz o quê na lavanderia",
          head: ["Lugar", "O que faz", "O que sabe"],
          rows: [
            ["Navegador", "Mostra os horários e recolhe o toque", "Só o que recebeu da última vez"],
            [
              "Servidor",
              "Recebe os pedidos do prédio inteiro e decide",
              "As regras: um horário, uma pessoa",
            ],
            ["Banco de dados", "Guarda cada reserva numa linha", "Tudo o que já foi gravado"],
          ],
        },
        {
          k: "texto",
          text: "Quando a Célia toca em Reservar, uma mensagem sai do celular e vai até o servidor. É o pedido. O servidor pensa, conversa com o banco e manda outra mensagem de volta, a resposta. São duas viagens separadas, e cada uma pode dar errado sozinha.",
        },
        {
          k: "diagrama",
          caption: "Uma reserva que deu certo. A linha tracejada é a volta",
          diagram: {
            type: "sequencia",
            actors: ["Navegador", "Servidor", "Banco de dados"],
            messages: [
              { from: 0, to: 1, label: "pedido: máquina 1, 8h, apto 12" },
              { from: 1, to: 2, label: "está livre? então grave" },
              { from: 2, to: 1, label: "gravada", dashed: true },
              { from: 1, to: 0, label: "resposta: reserva feita", dashed: true },
            ],
          },
        },
        {
          k: "texto",
          text: "Repare em quem começa. Neste modelo o servidor nunca procura o navegador: ele espera. Se o Leo cancelar o horário dele agora, a tela da Célia continua mostrando ocupado até que ela peça a lista outra vez. Sem pedido, não há resposta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quando-um-deles-para",
            kind: "associar",
            level: "aquecimento",
            title: "Quando um deles para",
            prompt:
              "Quatro problemas na mesma noite. Ligue cada um ao que o prédio vai perceber. Pense em qual dos três lugares parou, e no que os outros dois continuam sabendo.",
            pairs: [
              {
                left: "A bateria da Célia acabou antes do toque no botão",
                right: "Tudo igual: nenhum pedido chegou a sair",
              },
              {
                left: "O sinal do Leo caiu logo depois do toque",
                right: "Uma pessoa só fica na dúvida, e as outras usam sem problema",
              },
              {
                left: "O programa do servidor travou",
                right: "Ninguém reserva nem consulta, e o que estava guardado continua lá",
              },
              {
                left: "Alguém apagou por engano as linhas do banco",
                right: "O sistema abre, e a lista de todos aparece vazia",
              },
            ],
            hints: [
              "Dois casos atingem o prédio inteiro, e dois atingem uma pessoa só.",
              "Nos dois que atingem todos, pergunte: a informação sumiu ou só ficou sem quem a buscasse?",
            ],
            explain:
              "Servidor parado e banco apagado parecem iguais para quem olha o celular, e são muito diferentes para quem conserta. No primeiro, religar o programa resolve. No segundo, só uma cópia de segurança. Saber qual dos três lugares falhou é metade do conserto.",
          },
        },
      ],
    },
    {
      id: "seis-passos-em-ordem",
      title: "Seis passos, nesta ordem",
      covers: ["fs-caminho-de-um-clique--seis-passos"],
      blocks: [
        {
          k: "texto",
          text: "Olhando mais de perto, uma reserva tem seis passos. No navegador: a pessoa clica e a página envia o pedido. No servidor: ele confere se o horário está livre. No banco: a reserva é gravada. De volta ao servidor: ele responde. No navegador outra vez: a página mostra o resultado.",
        },
        {
          k: "texto",
          text: "A ordem carrega promessas. Conferir vem antes de gravar, senão duas pessoas ficam com a mesma máquina. Gravar vem antes de responder, senão o servidor diz `feito` para algo que ainda pode falhar. E mostrar vem por último: uma tela que comemora antes da resposta promete uma reserva que talvez não exista.",
        },
        {
          k: "texto",
          text: "No próximo exercício você escreve esse caminho num formato que o computador lê. Cada passo é uma linha entre chaves, com o nome do passo e o lugar em que ele acontece:",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Como se escreve um passo",
          code: '{ passo: "clicar", onde: "navegador" },',
          notes: [
            {
              from: 1,
              text: "As palavras ficam entre aspas retas, e a linha termina em vírgula. Para acrescentar um passo, copie uma linha inteira e troque o que está entre as aspas.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-caminho-da-reserva",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "O caminho da reserva",
            prompt:
              "Alguém escreveu o caminho pela metade e pôs tudo no navegador. Conserte a lista `CAMINHO` para que ela tenha os seis passos, na ordem certa e cada um no seu lugar.\n- Os passos: `clicar`, `enviar`, `conferir`, `gravar`, `responder`, `mostrar`.\n- Os lugares: `navegador`, `servidor`, `banco`.\n- As duas linhas de baixo já estão prontas: a primeira percorre o caminho, e a segunda repete o percurso com a resposta perdida na volta.\nUse `Executar` à vontade: a mensagem diz onde o caminho parou.",
            setup: PERCURSO,
            starter: caminho([
              ["clicar", "navegador"],
              ["mostrar", "navegador"],
              ["gravar", "navegador"],
            ]),
            solution: caminho([
              ["clicar", "navegador"],
              ["enviar", "navegador"],
              ["conferir", "servidor"],
              ["gravar", "banco"],
              ["responder", "servidor"],
              ["mostrar", "navegador"],
            ]),
            tests: [
              {
                name: "o caminho inteiro termina com a reserva na tela",
                hint: "Leia a mensagem: ela diz qual passo está fora de ordem ou no lugar errado.",
                expr: "percorrer(CAMINHO)",
                expect: '"reserva na tela"',
              },
              {
                name: "se a resposta se perde na volta, a reserva já está gravada",
                hint: "O percurso precisa passar por `gravar` antes de chegar a `responder`.",
                expr: 'percorrer(CAMINHO, "responder")',
                expect: '"a tela travou; a reserva está gravada: sim"',
              },
            ],
            hints: [
              "Entre clicar e mostrar cabem quatro passos. Releia os dois primeiros parágrafos deste capítulo.",
              "Só um passo acontece no `banco`, e dois acontecem no `servidor`.",
              "A ordem é `clicar`, `enviar`, `conferir`, `gravar`, `responder`, `mostrar`. Os dois primeiros e o último são do `navegador`.",
            ],
            explain:
              'A segunda mensagem é a noite da Célia: a tela travou, e a reserva está gravada. Você acabou de ver que as duas coisas cabem na mesma história. Se quiser, troque `"responder"` por `"enviar"` na última linha e compare: o pedido para antes de gravar, e a tela trava do mesmo jeito.',
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "agora-cancelar",
            kind: "ordenar",
            level: "pratica",
            title: "Agora, cancelar",
            prompt:
              "O caminho serve para qualquer ação que grava. A Célia quer cancelar a reserva das 8h. Ponha os passos na ordem.",
            items: [
              "A Célia toca em Cancelar",
              "A página manda ao servidor o número da reserva",
              "O servidor confere se essa reserva é mesmo do 12",
              "O banco marca a linha como cancelada",
              "O servidor avisa que deu certo",
              "A reserva some da lista no celular",
            ],
            hints: [
              "São os mesmos seis passos da reserva, com outra pergunta no meio.",
              "A tela só muda depois do aviso, e o aviso só sai depois que o banco marcou.",
            ],
            explain:
              "Mudou a pergunta do terceiro passo, e o resto ficou igual. Ao desenhar uma ação nova, procure primeiro essa pergunta: o que o servidor precisa conferir antes de mexer no banco? Sem ela, o Leo poderia cancelar a reserva da Célia mandando o número da linha dela.",
          },
        },
      ],
    },
    {
      id: "quem-confere-de-verdade",
      title: "Quem confere de verdade",
      covers: ["fs-caminho-de-um-clique--quem-confere"],
      blocks: [
        {
          k: "texto",
          text: "A página pode pintar de cinza os horários ocupados e travar o botão. Ajuda bastante, e não protege nada. Tudo o que a tela sabe é uma foto, tirada quando a lista chegou. Às 21h48 a máquina 1 estava livre. Às 21h50, quando a Célia toca, talvez o Leo já tenha pegado o horário no celular dele, e a tela dela não tem como saber.",
        },
        {
          k: "texto",
          text: "Há outro motivo. A página roda no aparelho da pessoa, e quem tem o aparelho manda nele. Os navegadores de computador têm ferramentas que deixam mudar um botão travado, e dá para enviar um pedido sem abrir página nenhuma. O servidor recebe o pedido e não vê por onde ele passou. Por isso o aviso da tela é uma gentileza, e a conferência do servidor é a regra.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-botao-destravado",
            kind: "quiz",
            level: "aquecimento",
            title: "O botão destravado",
            prompt:
              "O horário das 8h aparece cinza na tela do Leo, com o botão travado. Ele usa as ferramentas do navegador, destrava o botão e toca. O pedido chega ao servidor. O que impede duas pessoas na mesma máquina?",
            options: [
              {
                text: "O botão, que volta a travar quando a página percebe a mudança",
                correct: false,
                feedback:
                  "A página não se vigia. O que o Leo mudou no aparelho dele fica mudado até ele recarregar.",
              },
              {
                text: "O navegador, que recusa pedido feito com botão alterado",
                correct: false,
                feedback:
                  "O navegador entrega o pedido sem comentar nada. Para ele, foi um toque como outro qualquer.",
              },
              {
                text: "O servidor, que confere o horário a cada pedido que chega",
                correct: true,
                feedback:
                  "É o único lugar por onde todos os pedidos passam, no momento em que chegam. Se ele não conferir, ninguém confere.",
              },
              {
                text: "Nada: depois de destravado, o horário passa a ser dele",
                correct: false,
                feedback:
                  "Seria verdade se só a tela conferisse. É justamente por isso que a regra mora no servidor.",
              },
            ],
            hints: ["Qual dos três lugares o Leo não consegue alterar do celular dele?"],
            explain:
              "Vale a pena manter as duas conferências. A da tela evita uma viagem perdida e avisa na hora. A do servidor vale para todo mundo, inclusive para quem não usou a sua tela. Quando só der tempo de fazer uma, faça a do servidor.",
          },
        },
      ],
    },
    {
      id: "a-tela-travou",
      title: "A tela travou. E agora?",
      covers: ["fs-caminho-de-um-clique--tela-travada"],
      blocks: [
        {
          k: "texto",
          text: "Uma tela girando diz uma coisa só: a resposta não chegou. Ela não diz em qual das duas viagens a mensagem se perdeu, e as duas perdas são idênticas para quem olha.",
        },
        {
          k: "comparacao",
          left: {
            title: "Perdeu-se na ida",
            verdict: "neutro",
            text: "O pedido nunca chegou ao servidor. Nada foi conferido nem gravado. O horário continua livre.",
          },
          right: {
            title: "Perdeu-se na volta",
            verdict: "neutro",
            text: "O servidor conferiu, o banco gravou, e só o aviso não voltou. O horário está tomado pela própria pessoa.",
          },
        },
        {
          k: "pense",
          question:
            "A resposta da Célia se perdeu na volta. Ela toca em Reservar de novo, e agora a internet funciona. O servidor confere o horário. O que ela lê na tela?",
          answer:
            "Que o horário está ocupado. E está mesmo: por ela, desde o primeiro toque. A Célia vai achar que alguém passou na frente e escolher outra hora, ficando com duas reservas. O servidor fez tudo certo, e ainda assim ela saiu enganada.",
        },
        {
          k: "texto",
          text: "Por isso, antes de tocar outra vez, consulte. Abra a lista de reservas e procure a sua. Ler a lista não muda nada, então pode ser repetido sem medo. Enviar de novo pode gravar de novo, principalmente quando não há uma regra como a do horário para barrar o segundo. Mais adiante, na área, você vai aprender a fazer o servidor reconhecer que os dois toques eram o mesmo pedido.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantas-meias-no-mural",
            kind: "numero",
            level: "pratica",
            title: "Quantas meias no mural?",
            prompt:
              "O mural de avisos do prédio não confere nada: cada pedido que chega vira uma linha. A Nair escreveu `achei um pé de meia` e tocou em Publicar quatro vezes, porque a tela travava.\n1. No primeiro toque, o celular estava sem internet e o pedido se perdeu na ida.\n2. No segundo, o aviso foi gravado e a resposta se perdeu na volta.\n3. No terceiro, aconteceu a mesma coisa que no segundo.\n4. No quarto, tudo funcionou, e a tela mostrou `publicado`.\nQuantas linhas com a meia existem agora no banco?",
            answer: 3,
            tolerance: 0,
            unit: "linhas",
            hints: [
              "Para cada toque, faça uma pergunta só: o pedido chegou ao servidor?",
              "Resposta perdida não desfaz o que já foi gravado.",
            ],
            explain:
              "Três linhas para uma meia, e a Nair só viu uma confirmação. Quem conta pelas confirmações da tela chega a 1, e quem conta pelos toques chega a 4. O número certo está no banco, e é por isso que a investigação termina lá.",
          },
        },
      ],
    },
    {
      id: "onde-olhar-primeiro",
      title: "Onde olhar, e em que ordem",
      covers: ["fs-caminho-de-um-clique--palavras", "fs-caminho-de-um-clique--onde-olhar"],
      blocks: [
        {
          k: "texto",
          text: "Para investigar você precisa de seis palavras, que voltam na área inteira. O endereço diz para onde o pedido vai, como `/reservas`. Pedido e resposta você já conhece. O código de resposta é um número que resume o resultado. A tabela é onde o banco guarda as linhas. E o registro é o diário do servidor: as frases que o programa vai escrevendo enquanto trabalha.",
        },
        {
          k: "tabela",
          caption: "Quatro códigos de resposta que bastam por enquanto",
          head: ["Código", "O que quer dizer"],
          rows: [
            ["200", "Deu certo, aqui está o que você pediu"],
            ["201", "Deu certo, e algo novo foi criado"],
            ["409", "Bateu de frente com o que já existe, como um horário tomado"],
            ["500", "O programa do servidor falhou no meio do trabalho"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "seis-palavras",
            kind: "associar",
            level: "aquecimento",
            title: "Seis palavras em uso",
            prompt:
              "Seis pedaços de uma mesma noite na lavanderia. Ligue cada palavra ao pedaço que ela nomeia.",
            pairs: [
              { left: "Endereço", right: "`/reservas`" },
              { left: "Pedido", right: "`quero a máquina 1 às 8h, sou do 12`" },
              { left: "Resposta", right: "`feito, o seu número é 87`" },
              { left: "Código", right: "`201`" },
              { left: "Tabela", right: "Todos os horários marcados, um embaixo do outro" },
              {
                left: "Registro",
                right: "`21:50 chegou o apto 12`, `21:50 gravei`, `21:51 chegou o apto 31`",
              },
            ],
            hints: [
              "Duas são listas. Uma guarda o que está valendo, e a outra conta o que foi acontecendo, com a hora.",
              "Das duas mensagens, uma pede e a outra confirma.",
            ],
            explain:
              "Tabela e registro são as que mais se confundem. A tabela diz como as coisas estão agora: se a reserva for cancelada, a linha muda. O registro diz o que aconteceu, e o passado não muda. Para saber se a Célia tem reserva, tabela. Para saber se o pedido dela chegou, registro.",
          },
        },
        {
          k: "texto",
          text: "Agora a ordem. Comece pelo lugar mais perto de você, o navegador. No computador, aperte F12, ou clique na página com o botão direito e escolha Inspecionar, e abra a aba Rede. Ela lista os pedidos que a página faz enquanto está aberta, então abra antes de repetir a ação. Cada linha mostra o tipo do pedido, o endereço e o código. `GET` é pedido de leitura, e `POST` é pedido que manda dados para gravar.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Aba Rede: o pedido saiu? Voltou alguma resposta, e com que código?",
            "Registro do servidor: o pedido chegou lá? O que o programa disse que fez com ele?",
            "Tabela: a linha está gravada, com os dados certos?",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-pedido-que-gravou",
            kind: "achar-linha",
            lang: "texto",
            level: "pratica",
            title: "O pedido que gravou",
            prompt:
              "Esta é a aba Rede depois de o Rui reservar. Ele tentou um horário, foi recusado, escolheu outro e conseguiu. Marque a única linha do pedido que gravou a reserva.",
            code: "GET   /                200\nGET   /estilo.css      200\nGET   /reservas        200\nPOST  /reservas        409\nGET   /reservas        200\nPOST  /reservas        201\nGET   /reservas        200\nGET   /foto.png        404",
            lines: [6],
            hints: [
              "Só um dos dois tipos de pedido manda dados para gravar.",
              "Há duas linhas com `POST`. O código conta qual delas foi aceita.",
            ],
            explain:
              "Dá para ler a história inteira: a página abriu, buscou a lista, o primeiro `POST` bateu num horário tomado, a lista foi pedida de novo e o segundo `POST` criou a reserva. O último endereço, com 404, é de uma foto que não existe. Ele chama a atenção e não tem nada com o caso.",
          },
        },
      ],
    },
    {
      id: "da-tela-a-tabela",
      title: "Da tela à tabela: o trabalho",
      covers: ["fs-caminho-de-um-clique--trabalho-full-stack"],
      blocks: [
        {
          k: "texto",
          text: "Há quem passe a carreira inteira num só desses lugares: cuida de telas, ou de servidores, ou de bancos. A pessoa full stack trabalha no sentido do caminho. Ela pega uma funcionalidade pequena, como cancelar uma reserva, e a leva da tela à tabela e de volta, até que alguém consiga usar. E responde por ela funcionando.",
        },
        {
          k: "texto",
          text: "Isso não exige saber tudo de cada camada. Exige saber onde uma encosta na outra, porque é nesse encontro que nascem defeitos que ninguém reconhece como seus: a tela que comemora antes da hora, o servidor que responde certo e ninguém ouve, a linha gravada que não aparece. Esta fase inteira constrói um caminho desses, um trecho por tópico.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-entrega-e-uma-fatia",
            kind: "quiz",
            level: "pratica",
            title: "O que mostrar na sexta?",
            prompt:
              "O prédio quer cancelar reservas pelo celular, e você tem uma semana. Qual entrega segue o jeito full stack de trabalhar?",
            options: [
              {
                text: "Todas as telas do sistema desenhadas, com os botões ainda sem função",
                correct: false,
                feedback:
                  "Dá para mostrar, e ninguém cancela nada. Os encontros entre as camadas, onde o risco mora, nem foram testados.",
              },
              {
                text: "O cancelamento simples funcionando, da tela à tabela, com aviso quando falha",
                correct: true,
                feedback:
                  "É pequeno e atravessa os três lugares. Um morador usa na sexta, e o que quebrar aparece agora.",
              },
              {
                text: "Um banco preparado para tudo o que o prédio possa querer nos próximos anos",
                correct: false,
                feedback:
                  "É um palpite caro. Sem ninguém usando, não há como saber que colunas fazem falta.",
              },
              {
                text: "O servidor completo, à espera de alguém que ligue a tela no mês que vem",
                correct: false,
                feedback:
                  "Metade do caminho. Quando a tela chegar, vai descobrir que o servidor espera os dados de outro jeito.",
              },
            ],
            hints: ["Qual delas um morador conseguiria usar na própria sexta-feira?"],
            explain:
              "Uma entrega fina que atravessa tudo costuma ser chamada de fatia vertical, como a fatia de um bolo que traz um pouco de cada camada. A última aula desta fase é a sua primeira: página, servidor e tabela ligados, abertos no celular de outra pessoa.",
          },
        },
        {
          k: "texto",
          text: "Falta juntar tudo. No desafio você recebe cinco casos com as três pistas de cada um, na ordem em que se deve olhar. Há dois detalhes que pegam: um código de recusa é uma resposta que chegou, e uma linha na tabela só serve de prova se for daquele pedido.",
        },
      ],
    },
  ],
  challenge: {
    id: "cinco-telas-travadas",
    kind: "codigo",
    runtime: "js",
    level: "desafio",
    title: "Cinco telas, cinco laudos",
    prompt:
      "Cinco moradores escreveram que `não funcionou`. Você já juntou as pistas: elas estão nas linhas que começam com `//`, que o computador ignora. Preencha o laudo de cada um, entre as aspas:\n- `parou` diz onde o caminho se interrompeu: `ida` (o pedido não chegou ao servidor), `servidor` (chegou, e ele não aceitou ou falhou), `volta` (gravou, e a resposta se perdeu) ou `tela` (a resposta chegou, e a página não a mostrou).\n- `gravou` responde se a reserva pedida está no banco: `sim` ou `não`.\n- `conselho` diz o que a pessoa faz agora: `repetir` o mesmo pedido, `trocar` de horário ou `nada`, porque a reserva já é dela.",
    setup: PERICIA,
    starter: laudos({}),
    solution: laudos({
      celia: 'parou: "ida", gravou: "não", conselho: "repetir"',
      leo: 'parou: "volta", gravou: "sim", conselho: "nada"',
      rui: 'parou: "servidor", gravou: "não", conselho: "trocar"',
      nair: 'parou: "tela", gravou: "sim", conselho: "nada"',
      bia: 'parou: "servidor", gravou: "não", conselho: "repetir"',
    }),
    tests: [
      {
        name: "Célia: há uma linha do 12 na tabela, e é de outro horário",
        hint: "Compare a máquina e a hora da tabela com as do pedido. Depois veja se o servidor chegou a escrever algo sobre ele.",
        expr: 'periciar(LAUDOS, "celia")',
        expect: '"certo"',
      },
      {
        name: "Leo: a mesma tela da Célia, com outro final",
        hint: "Na aba Rede os dois casos são iguais. A diferença está nas outras duas pistas.",
        expr: 'periciar(LAUDOS, "leo")',
        expect: '"certo"',
      },
      {
        name: "Rui: o código 409 conta o que houve",
        hint: "O servidor respondeu. De quem é a linha que está na tabela?",
        expr: 'periciar(LAUDOS, "rui")',
        expect: '"certo"',
      },
      {
        name: "Nair: as três pistas dizem que deu certo",
        hint: "Se rede, registro e tabela estão em ordem, só sobra um dos seis passos.",
        expr: 'periciar(LAUDOS, "nair")',
        expect: '"certo"',
      },
      {
        name: "Bia: o que o código 500 deixou para trás",
        hint: "O horário dela continua livre. O que impede de pedir o mesmo de novo?",
        expr: 'periciar(LAUDOS, "bia")',
        expect: '"certo"',
      },
    ],
    hints: [
      "Resolva `gravou` primeiro, olhando só a tabela. Depois procure o último lugar em que o pedido deu sinal de vida.",
      "Sem resposta na aba Rede: se o registro não sabe do pedido, foi na ida; se o registro diz que gravou, foi na volta. Com código, a resposta chegou.",
      "Célia: ida, não, repetir. Leo: volta, sim, nada. Os outros três seguem o mesmo raciocínio.",
    ],
    explain:
      "A Célia e o Leo viram exatamente a mesma tela e receberam conselhos opostos. Rui e Bia pararam no mesmo lugar, e um precisa de outro horário enquanto a outra só precisa insistir. Nenhum desses casos se resolve olhando o celular. No desafio do tópico você vai fazer o mesmo com um site de verdade, pela aba Rede.",
  },
  recap: [
    "O navegador mostra e recolhe, o servidor confere e decide, o banco guarda.",
    "Uma ação são duas viagens: o pedido vai, a resposta volta, e cada uma pode se perder sozinha.",
    "Os seis passos: clicar, enviar, conferir, gravar, responder, mostrar. Mostrar só depois da resposta.",
    "Tela travada não prova que nada foi gravado. Consulte a lista antes de tocar de novo.",
    "Investigue nesta ordem: aba Rede, registro do servidor, tabela.",
  ],
};
