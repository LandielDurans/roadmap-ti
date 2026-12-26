import type { Lesson } from "@/domain/lesson";

const FOTO =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 240'%3E%3Cpath fill='%23fef3c7' d='M0 0h600v240H0z'/%3E%3Cpath fill='%23dc2626' d='M40 60h520l-30 50H70z'/%3E%3Cpath fill='%2392400e' d='M90 110h12v110H90zm408 0h12v110h-12zM90 160h420v14H90z'/%3E%3Cg fill='%2316a34a'%3E%3Ccircle cx='180' cy='146' r='14'/%3E%3Ccircle cx='212' cy='146' r='14'/%3E%3C/g%3E%3C/svg%3E";

export const lesson: Lesson = {
  topicId: "fe-como-usar-este-roadmap",
  opening:
    'Você pede à IA a página de uma feira de bairro. Em vinte segundos ela aparece: foto grande, título elegante, botão colorido. Você manda o link no grupo e a primeira resposta vem do celular de uma vizinha: "não consigo ler o endereço". Onde estava esse defeito enquanto a página parecia pronta?',
  goal: "No fim você pega uma página gerada por IA, descobre por conta própria o que quebra fora do seu notebook, conserta e explica cada conserto.",
  chapters: [
    {
      id: "o-que-a-ia-nao-viu",
      title: "O que a IA não viu",
      covers: ["fe-como-usar-este-roadmap--divisao-de-trabalho"],
      blocks: [
        {
          k: "texto",
          text: "A vizinha abriu a página num celular de 320 pixels de largura. O endereço morava numa caixa de tamanho fixo, mais larga que a tela, e o fim dele ficou do lado de fora. No seu notebook sobrava espaço, então nada parecia errado.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "feira.css, do jeito que a IA entregou",
          code: ".endereco {\n  width: 480px;\n  white-space: nowrap;\n}\n\n.botao:focus {\n  outline: none;\n}",
          notes: [
            {
              from: 2,
              text: "Largura travada em 480 pixels. Numa tela de 320, pelo menos 160 ficam de fora.",
            },
            {
              from: 3,
              text: "Proíbe quebrar a linha. Mesmo que a caixa encolha, o texto continua esticado.",
            },
            {
              from: 7,
              text: "Apaga o contorno que mostra onde o teclado está. Quem navega com a tecla Tab fica sem saber qual botão vai apertar.",
            },
          ],
        },
        {
          k: "texto",
          text: "As três linhas são CSS válido. O navegador não reclama, o editor não sublinha nada e a própria IA pode garantir que está certo. O defeito só aparece quando alguém de verdade encontra a página, e essa conferência é a parte do trabalho que sobra para você.",
        },
        {
          k: "texto",
          text: "A IA montou o resultado mais provável para o seu pedido, e o pedido não falava de tela estreita nem de teclado. Algumas ferramentas já abrem um navegador e fotografam o que fizeram. Ajuda, mas elas continuam sem conhecer a vizinha. Quando a página falha, quem responde é você.",
        },
        {
          k: "comparacao",
          left: {
            title: "Peça à IA",
            verdict: "neutro",
            text: "Um rascunho para criticar. Variações da mesma tela, para escolher. A tradução de uma mensagem de erro. Uma lista de suspeitas: o que pode quebrar aqui?",
          },
          right: {
            title: "Fica com você",
            verdict: "neutro",
            text: "Dizer quem vai usar e o que essa pessoa veio fazer. Escolher a direção e saber defender a escolha. Abrir no navegador e conferir. Consertar quando alguém avisa que não funcionou.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "linhas-que-atrapalham",
            title: "Revise antes de publicar",
            level: "aquecimento",
            prompt:
              "A IA entregou o CSS do formulário de inscrição da feira. Duas linhas vão atrapalhar alguém: quem está num celular de 320 pixels e quem usa só o teclado. Marque as duas. As outras estão boas.",
            lang: "css",
            code: ".formulario {\n  padding: 16px;\n  width: 900px;\n}\n\n.formulario label {\n  color: #1f2937;\n}\n\n.formulario input:focus {\n  outline: 0;\n}",
            lines: [3, 11],
            hints: [
              "Procure uma medida maior que a tela do celular.",
              "A outra linha apaga o sinal de onde o teclado está. Desta vez ela não usa a palavra `none`.",
            ],
            explain:
              "`width: 900px` não cabe em 320. E `outline: 0` faz o mesmo que `outline: none`: some o contorno de foco. No trabalho, quem tira o contorno padrão põe outro no lugar, bem visível, em `:focus-visible`.",
          },
        },
      ],
    },
    {
      id: "bancada-que-mostra-defeito",
      title: "Uma bancada que mostra defeito",
      covers: ["fe-como-usar-este-roadmap--ambiente-minimo"],
      blocks: [
        {
          k: "texto",
          text: "Para achar esse tipo de problema você precisa de pouca coisa: um editor de código, dois navegadores, o Git e um arquivo chamado `index.html`. Empacotador e framework ficam para depois. Eles resolvem problemas que você ainda não tem, e cada um traz a própria coleção de mensagens de erro.",
        },
        {
          k: "texto",
          text: "São dois navegadores porque eles discordam. Chrome e Firefox têm motores diferentes, e uma página que só abre bem em um deles está apoiada em algum detalhe que você não percebeu. Os dois trazem o DevTools, as ferramentas do desenvolvedor. Aperte `F12` para abrir (no Mac, `Cmd+Option+I`) e faça estes quatro testes em qualquer página, sua ou da IA:",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Largura. Com o DevTools aberto, `Ctrl+Shift+M` liga o modo de dispositivo. Puxe a tela até 320 pixels.",
            "Teclado. Solte o mouse e percorra a página com `Tab`. A cada toque, você precisa enxergar onde está.",
            "Texto maior. Aperte `Ctrl` e `+` até 200%. Nada pode sumir nem ficar por cima de outra coisa.",
            "Imagem que falha. No painel de rede, bloqueie o endereço da foto e recarregue. No lugar dela aparece o texto do atributo `alt`. Se não aparece nada, ele está faltando.",
          ],
        },
        {
          k: "texto",
          text: "O quarto teste depende de um pedaço de HTML que você vai precisar ler e escrever nesta aula:",
        },
        {
          k: "codigo",
          lang: "html",
          title: "O texto que fica quando a foto falha",
          code: '<p>Barracas abertas</p>\n<img src="barraca.jpg" alt="Barraca de frutas com toldo vermelho">',
          notes: [
            {
              from: 1,
              text: "Um elemento abre com o nome entre `<` e `>` e fecha com o mesmo nome depois de uma barra. Para trocar de elemento, troque nos dois lugares.",
            },
            {
              from: 2,
              text: "`alt` é um atributo: nome, sinal de igual e valor entre aspas, dentro da abertura. É ele que aparece no lugar da foto e que o leitor de tela fala. A `<img>` não tem fechamento.",
            },
          ],
        },
        {
          k: "texto",
          text: 'Com dois cliques no `index.html`, HTML e CSS já funcionam. Repare no endereço: ele começa com `file://`, e o navegador limita mais um arquivo de disco do que um site. Um script com `type="module"`, por exemplo, nem carrega. Quando chegar a esse ponto, ou quando quiser simular uma rede lenta, sirva a pasta por um servidor local:',
        },
        {
          k: "terminal",
          title: "Na pasta do projeto",
          lines: [
            { cmd: "python3 -m http.server --bind 127.0.0.1" },
            { out: "Serving HTTP on 127.0.0.1 port 8000 (http://127.0.0.1:8000/) ..." },
          ],
        },
        {
          k: "texto",
          text: "Agora abra `127.0.0.1:8000`. O `--bind` faz o servidor atender só a sua máquina. Sem ele, quem está na mesma rede também consegue ver a pasta. No VS Code, a extensão Live Preview faz o mesmo papel com um botão.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Guarde uma versão antes de aceitar outra",
          text: "Rode `git init` na pasta e faça um commit sempre que a página estiver num estado que você entende. Se a próxima sugestão da IA bagunçar o que funcionava, você volta em segundos, e `git diff` mostra o que ela mudou sem avisar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "qual-teste-mostra",
            title: "Qual teste mostra o defeito?",
            level: "aquecimento",
            prompt:
              "Quatro defeitos chegaram na página da feira. Ligue cada um ao teste que faz ele aparecer na sua frente.",
            pairs: [
              {
                left: "O mapa de barracas aparece cortado do lado direito",
                right: "Estreitar a tela até 320 pixels",
              },
              {
                left: "Ninguém sabe qual link está escolhido sem usar o mouse",
                right: "Percorrer a página com Tab",
              },
              {
                left: "O preço fica por cima do nome do produto para quem aumenta a letra",
                right: "Ampliar a página para 200%",
              },
              {
                left: "Sobra um vazio sem explicação quando a foto não chega",
                right: "Bloquear o endereço da imagem e recarregar",
              },
            ],
            hints: [
              "Leia o defeito e pergunte o que a pessoa estava fazendo: usando uma tela pequena, o teclado, a letra grande ou uma rede ruim.",
              "O vazio no lugar da foto só existe quando a imagem falha.",
            ],
            explain:
              "Cada teste imita a situação de uma pessoa. Por isso eles valem para qualquer página, mesmo uma que você nunca viu: você não precisa ler o código para saber onde olhar primeiro.",
          },
        },
      ],
    },
    {
      id: "preveja-antes-de-ver",
      title: "Preveja antes de ver",
      covers: [
        "fe-como-usar-este-roadmap--ciclo-de-cinco-passos",
        "fe-como-usar-este-roadmap--primeiro-rascunho-humano",
      ],
      blocks: [
        {
          k: "texto",
          text: "Assistir à IA escrever dá sensação de entendimento. Existe um jeito barato de saber se a sensação é verdadeira: antes de abrir o navegador, diga o que vai aparecer. Se você acerta, entendeu. Se erra, achou o ponto exato que falta estudar.",
        },
        {
          k: "diagrama",
          caption:
            "O ciclo de cada tópico. A volta seguinte começa naquilo que você não conseguiu explicar.",
          diagram: {
            type: "ciclo",
            steps: [
              { label: "Ler", text: "Um trecho curto, da documentação ou da aula." },
              { label: "Prever", text: "No papel: o que vai aparecer na tela?" },
              { label: "Escrever", text: "Digite. Copiar e colar pula este passo." },
              { label: "Quebrar", text: "Mude um valor de propósito e veja o que cede." },
              { label: "Explicar", text: "Em voz alta, como se alguém tivesse perguntado." },
            ],
          },
        },
        {
          k: "pense",
          question:
            "A página tem `<p>Aberto das 8h às 13h</p>`. No CSS, `p { height: 10px; background: pink; }`. O que acontece com as letras?",
          answer:
            "Elas ficam do mesmo tamanho e passam para fora da faixa rosa. `height` limita a caixa, e o texto não obedece à caixa: ele transborda. É parente do endereço da vizinha, que também tinha uma medida fixa e um conteúdo que não cabia nela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "espacos-do-paragrafo",
            title: "O que a pessoa lê?",
            level: "pratica",
            prompt:
              "Sem nenhum CSS, que texto aparece na tela? Escreva exatamente como a pessoa lê, contando os espaços entre as palavras e as linhas.",
            lang: "html",
            code: "<p>\n  Feira   do\n  Bairro\n</p>",
            accept: ["Feira do Bairro"],
            hints: [
              "O arquivo tem três espaços seguidos e uma quebra de linha. Quantos deles o navegador mostra?",
              "No HTML, uma sequência de espaços e quebras de linha vira um espaço só.",
            ],
            explain:
              "O navegador junta espaços e quebras de linha num espaço só e descarta os das pontas. Por isso você pode organizar o arquivo com recuos sem mexer na página. Quando a quebra precisa aparecer, como num endereço em duas linhas, use `<br>` ou um elemento por linha.",
          },
        },
        {
          k: "texto",
          text: "Prever também vale para a tela inteira. Antes de abrir a IA, gaste 20 minutos no papel ou num `index.html` cru. Vai sair feio, e serve: agora existe uma ideia sua para comparar com a dela.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Ajustar a resposta em vez de rever o pedido",
          text: "Quem começa pela versão da IA passa a hora seguinte mexendo nela. A foto grande no topo veio pronta, então fica, e a conversa vira a cor do botão. Ninguém pergunta se a vizinha precisava de foto ou de endereço e horário. Isso se chama ancoragem: a primeira proposta puxa até quem discorda dela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "endereco-que-cabe",
            title: "O endereço que cabe",
            level: "pratica",
            prompt:
              "Conserte só o CSS. Em 320 pixels o endereço precisa aparecer inteiro, quebrando em mais de uma linha, sem rolagem para o lado. Em tela larga a caixa continua com no máximo 480 pixels. Antes de cada mudança, diga para você o que espera ver.",
            editable: ["css"],
            starter: {
              html: '<main>\n  <h1>Feira do Bairro</h1>\n  <p class="endereco">\n    Praça Coronel Antônio Figueiredo de Almeida,\n    ao lado da biblioteca municipal\n  </p>\n</main>',
              css: "body {\n  margin: 16px;\n  font-family: sans-serif;\n}\n\n.endereco {\n  box-sizing: border-box;\n  width: 480px;\n  white-space: nowrap;\n  padding: 12px;\n  background: #fde68a;\n}",
              js: "",
            },
            solution: {
              html: '<main>\n  <h1>Feira do Bairro</h1>\n  <p class="endereco">\n    Praça Coronel Antônio Figueiredo de Almeida,\n    ao lado da biblioteca municipal\n  </p>\n</main>',
              css: "body {\n  margin: 16px;\n  font-family: sans-serif;\n}\n\n.endereco {\n  box-sizing: border-box;\n  max-width: 480px;\n  padding: 12px;\n  background: #fde68a;\n}",
              js: "",
            },
            tests: [
              {
                name: "em 320 pixels não existe rolagem para o lado",
                hint: "Alguma medida continua maior que a tela, ou o texto ainda não pode quebrar.",
                check:
                  'await width(320); await wait(50); return box(".endereco").right <= window.innerWidth && document.documentElement.scrollWidth <= window.innerWidth;',
              },
              {
                name: "em 320 pixels o endereço aparece inteiro, em mais de uma linha",
                hint: "Procure a propriedade que proíbe a quebra de linha. Esconder o que sobra não conta como caber.",
                check:
                  'await width(320); await wait(50); const e = $(".endereco"); return linesOf(e).length >= 2 && e.scrollHeight <= box(e).height + 1;',
              },
              {
                name: "em tela larga a caixa não passa de 480 pixels",
                hint: "Existe uma propriedade que define só o máximo e deixa a caixa encolher.",
                check:
                  'await width(1000); await wait(50); const w = box($(".endereco")).width; return w > 300 && w <= 481;',
              },
            ],
            hints: [
              "São duas causas juntas: a caixa não encolhe e o texto não quebra. Consertar uma só ainda deixa o defeito.",
              "Troque `width` por uma propriedade que define apenas o limite de cima.",
              "Use `max-width: 480px` e apague a linha do `white-space`.",
            ],
            explain:
              "`max-width` diz até onde a caixa pode ir e deixa ela encolher quando falta espaço. Sem o `nowrap`, o texto quebra onde precisa. Medida fixa em volta de texto costuma ser suspeita: o texto muda, a letra aumenta, o idioma troca, e a caixa não sabe disso.",
          },
        },
      ],
    },
    {
      id: "o-menor-empurrao",
      title: "Peça o menor empurrão",
      covers: ["fe-como-usar-este-roadmap--degraus-de-ajuda"],
      blocks: [
        {
          k: "texto",
          text: 'Travar faz parte. O que muda o seu aprendizado é o tamanho da ajuda que você pede. Se a primeira mensagem já é "faz para mim", a página anda e você fica no mesmo lugar. A ajuda tem cinco degraus, e a regra é subir um por vez:',
        },
        {
          k: "diagrama",
          caption: "Do menor ao maior empurrão. Passe ao seguinte só quando o anterior não bastar.",
          diagram: {
            type: "camadas",
            layers: [
              {
                label: "Pergunta",
                text: "Ela aponta para onde olhar. Você faz o resto.",
                accent: true,
              },
              { label: "Dica", text: "Ela diz o nome da propriedade ou do conceito." },
              { label: "Revisão", text: "Você conserta, ela procura furos." },
              { label: "Trecho", text: "Ela escreve poucas linhas, e você encaixa." },
              { label: "Solução inteira", text: "Ela faz. Você ainda precisa refazer depois." },
            ],
          },
        },
        {
          k: "comparacao",
          left: {
            title: "Entrega o volante",
            verdict: "evite",
            text: "Só resta à IA devolver outra página pronta, e você não sabe o que mudou nem por quê.",
            code: {
              lang: "texto",
              code: "meu css quebrou, arruma aí\n[400 linhas coladas]",
            },
          },
          right: {
            title: "Pede uma pergunta",
            verdict: "prefira",
            text: "Ela sabe o objetivo, a tentativa e a previsão. Pode perguntar se alguma regra proíbe a quebra de linha, e quem acha o `nowrap` é você.",
            code: {
              lang: "texto",
              code: "Quero o endereço dentro da tela em 320 px.\nTentei max-width: 480px e o texto continua vazando.\nEu esperava que ele quebrasse em duas linhas.\nMe faça uma pergunta que ajude a achar a causa.\nNão escreva o código.",
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "subir-um-degrau",
            title: "Do menor ao maior",
            level: "aquecimento",
            prompt:
              "Cinco mensagens sobre o mesmo defeito, o endereço que vaza da tela. Ponha em ordem, da que pede menos ajuda à que pede mais.",
            items: [
              "Faça uma pergunta que me ajude a descobrir por que o texto vaza.",
              "Diga em que propriedade eu devo mexer, sem dizer o valor.",
              "Este é o meu conserto. O que ainda pode quebrar nele?",
              "Escreva só a regra `.endereco` corrigida, que eu encaixo.",
              "Me devolva a página inteira já corrigida.",
            ],
            hints: [
              "Olhe quem escreve o código em cada mensagem.",
              "Na revisão, quem escreveu o conserto foi você. No trecho, uma parte já é dela.",
            ],
            explain:
              "Quanto maior o empurrão, mais do raciocínio fica com a IA. Às vezes a solução inteira é a escolha certa, por exemplo quando o prazo acaba. Aí ela vira dívida: anote e refaça depois, sem consulta.",
          },
        },
        {
          k: "texto",
          text: 'Anote o degrau que destravou. Se nas últimas vezes foi "trecho", e sempre no mesmo assunto, você acabou de descobrir o próximo tópico a estudar.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "escreva-o-pedido",
            title: "Escreva o seu pedido",
            level: "pratica",
            prompt:
              'Outro defeito na página da feira: com o mouse, "Quero uma barraca" funciona. Com o teclado, o Tab passa direto por ele. No HTML está `<div class="botao">Quero uma barraca</div>`. Escreva a mensagem que você mandaria à IA, em até 700 caracteres:\n- conte uma tentativa sua, o que você esperava e o que aconteceu;\n- peça uma ajuda pequena: uma pergunta, uma dica ou uma revisão;\n- diga que não quer o código pronto.',
            starter: "o botão não funciona no teclado, arruma",
            rules: [
              {
                name: "Fala deste defeito, o do teclado",
                must: ["(\\btab\\b|teclad|\\bfoco\\b)"],
                fix: "A mensagem ainda não diz que o botão falha com o teclado.",
              },
              {
                name: "Conta uma tentativa sua",
                must: [
                  "(?:^|[^\\p{L}])(?!(?:achei|esperei|imaginei|pensei|sei|usarei|farei)(?!\\p{L}))(?:\\p{L}{2,}ei|fiz|pus|li|abri|vi|dei|escrevi|percorri|inseri|já tent\\p{L}+)(?!\\p{L})",
                ],
                fix: 'Diga o que você já fez, mesmo que não tenha dado certo. Comece com "tentei" ou "testei".',
              },
              {
                name: "Diz o que esperava",
                must: [
                  "(espero|esperava|esperei|esperando|previ|imagin|achei|achava|pensei|pensava|acreditava|supus|deveria|devia|era para|era pra|queria que)",
                ],
                fix: "Falta a sua previsão: o que você achava que ia acontecer?",
              },
              {
                name: "Conta o que aconteceu",
                must: [
                  "(\\bnada\\b|continu|direto|\\breto\\b|\\bpul[ao]|pulou|ignor|mesmo assim|na mesma|sem efeito|só funciona|\\bmas\\b|porém|segu(?:e|iu)|(?:não|nao) (?:mud|funcion|par|receb|adiant|deu|dá|acontec|foi|resolv|peg|ganh|entr|cheg|vai|acend|respond|fez))",
                ],
                fix: "Depois da tentativa, o que você viu na tela? Conte mesmo que seja nada.",
              },
              {
                name: "Pede um degrau baixo",
                must: [
                  "(pergunt|dica|pista|revis|aponte|onde (?:eu )?(?:devo |posso )?(?:olhar|procurar|mexer)|por onde come[çc]|que conceito|que propriedade)",
                ],
                fix: "Peça uma pergunta, uma dica ou uma revisão.",
              },
              {
                name: "Recusa a solução pronta",
                must: [
                  "(?:não|nao|sem|nem)\\s+(?:[^\\s.!?]+\\s+){0,5}(?:código|codigo|solução|solucao|resposta|html|pront[oa]|css)|(?:não|nao|nem)\\s+(?:me\\s+|precisa\\s+|quero que (?:você )?)?(?:resolv|arrum|consert|corrij|escrev|entreg|mand|faça|faca|refaça)",
                ],
                fix: 'Deixe claro o limite, por exemplo "não escreva o código".',
              },
              {
                name: "Cabe numa mensagem curta",
                maxChars: 700,
                fix: "Passou de 700 caracteres. Fique com o defeito e tire o resto da página.",
              },
            ],
            model:
              'Na minha página, "Quero uma barraca" funciona com o mouse, mas o Tab passa direto por ele.\nO HTML é <div class="botao">Quero uma barraca</div>.\nTentei mudar a cor em .botao:focus e nada aconteceu.\nEu esperava que o Tab parasse nele, como para nos links.\nMe faça uma pergunta que me leve à causa. Não escreva o código.',
            hints: [
              "Uma frase para cada item já resolve: tentativa, previsão, resultado, pedido e limite.",
              "O exemplo da comparação acima tem a mesma forma. Troque o defeito.",
            ],
            explain:
              "Com esse pedido, uma boa resposta pergunta algo como: que elementos do HTML recebem foco sozinhos? Você chega ao `<button>`, que aceita Tab, Enter e barra de espaço de fábrica. Uma `<div>` não aceita nenhum dos três.",
          },
        },
      ],
    },
    {
      id: "quem-tem-a-ultima-palavra",
      title: "Quem tem a última palavra",
      covers: ["fe-como-usar-este-roadmap--fonte-primaria-e-baseline"],
      blocks: [
        {
          k: "texto",
          text: "A IA usa o mesmo tom para o que sabe e para o que inventou. Nome de propriedade, valor aceito e suporte de navegador mudam com o tempo, e a memória dela parou em alguma data. Quando a resposta importa, vá à fonte: a MDN, documentação mantida pela Mozilla com uma comunidade de colaboradores, ou a especificação, que é o texto que os navegadores implementam.",
        },
        {
          k: "texto",
          text: "No alto das páginas da MDN aparece um selo chamado Baseline. Ele responde à pergunta que decide se você pode usar um recurso: isto já funciona nos navegadores principais?",
        },
        {
          k: "tabela",
          caption: "Os três estados do selo. Na MDN, os nomes costumam aparecer em inglês.",
          head: ["Selo", "O que significa", "Como usar"],
          rows: [
            [
              "Limitado (`Limited availability`)",
              "Falta em pelo menos um dos navegadores principais.",
              "Só como enfeite, com um caminho que funcione sem ele.",
            ],
            [
              "Recém-disponível (`Newly available`)",
              "Funciona nas versões atuais de Chrome, Edge, Firefox e Safari.",
              "Se a página continuar útil para quem não atualizou.",
            ],
            [
              "Amplamente disponível (`Widely available`)",
              "Passaram 30 meses desde que ficou recém-disponível.",
              "Pode sustentar a página, conferindo os aparelhos do seu público.",
            ],
          ],
        },
        {
          k: "texto",
          text: "Os 30 meses existem porque o recurso chega ao navegador num dia e ao aparelho das pessoas aos poucos. Um celular antigo, que parou de receber atualização, pode nunca ter o recurso. Então o selo informa, e a decisão pede mais uma pergunta: o que acontece com quem não tem?",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dois-recursos-novos",
            title: "Dois recursos novos",
            level: "pratica",
            prompt:
              "Dois recursos recém-disponíveis entraram na página da feira. O primeiro faz o cartão da barraca abrir com uma animação suave; sem ele, o cartão abre de uma vez. O segundo posiciona o menu de pagamento; sem ele, o menu cobre o total da compra. O que você faz?",
            options: [
              {
                text: "Uso os dois, porque o selo diz que já funcionam nos navegadores principais.",
                correct: false,
                feedback:
                  "Funcionam nas versões atuais. Quem está numa versão antiga não consegue ver quanto vai pagar, e o selo não avisa isso.",
              },
              {
                text: "Uso a animação e dou ao menu uma posição que funcione sem o recurso.",
                correct: true,
                feedback:
                  "A falta da animação não atrapalha ninguém. A falta do menu impede a compra, então ele ganha uma base que funciona sozinha.",
              },
              {
                text: "Espero os dois ficarem amplamente disponíveis.",
                correct: false,
                feedback:
                  "É seguro para o menu, mas você perde a animação sem proteger ninguém: sem ela, o cartão abre do mesmo jeito.",
              },
              {
                text: "Pergunto à IA se já dá para usar os dois e sigo a resposta.",
                correct: false,
                feedback:
                  "Ela pode responder com dado velho e não conhece o seu público. O selo mostra o estado atual; pesar a consequência é tarefa sua.",
              },
            ],
            hints: [
              "Imagine a página num celular que não tem nenhum dos dois recursos.",
              "Em qual dos casos a pessoa ainda consegue fazer o que veio fazer?",
            ],
            explain:
              "Pergunte se o recurso é enfeite ou se a tarefa depende dele. Construir primeiro a base que funciona e pôr a melhoria por cima se chama melhoria progressiva, e você vai usar isso em muitos tópicos daqui em diante.",
          },
        },
        {
          k: "diagrama",
          caption: "A pergunta que decide, para qualquer recurso recém-disponível.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "recurso", label: "Recurso novo", hint: "recém-disponível" },
              { id: "falta", label: "E quem não tem?", hint: "teste sem ele", accent: true },
              { id: "usa", label: "Use", hint: "a página segue útil" },
              { id: "base", label: "Faça a base", hint: "e melhore por cima" },
            ],
            edges: [
              { from: "recurso", to: "falta" },
              { from: "falta", to: "usa", label: "perde um detalhe" },
              { from: "falta", to: "base", label: "não faz a tarefa" },
            ],
          },
        },
      ],
    },
    {
      id: "faca-o-erro-render",
      title: "Faça o erro render",
      covers: [
        "fe-como-usar-este-roadmap--caderno-de-erros",
        "fe-como-usar-este-roadmap--prova-de-aprendizado",
      ],
      blocks: [
        {
          k: "texto",
          text: "Daqui a um mês você vai cometer o mesmo erro com outra cara. Um caderno de erros encurta o caminho de volta. Pode ser papel ou arquivo de texto, com quatro linhas por erro:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "caderno-de-erros.txt",
          code: "Sintoma: no celular da vizinha, o endereço aparece cortado.\nHipótese: a letra está grande demais.\nCausa real: largura fixa de 480 px e white-space: nowrap.\nPerceber antes: puxar a tela até 320 px antes de mandar o link.",
          notes: [
            {
              from: 1,
              text: "O que se vê, sem interpretar. É por aqui que você reconhece o problema quando ele volta.",
            },
            {
              from: 2,
              text: "O seu primeiro palpite, mesmo errado. A distância até a causa mostra o que você ainda não enxerga.",
            },
            { from: 4, text: "A linha que mais rende: vira um passo da sua conferência." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "anote-o-conserto",
            title: "Explique o conserto",
            level: "pratica",
            prompt:
              'A foto da feira não carregou no celular de um morador, e no lugar dela ficou um vazio. Você descobriu que a `<img>` estava sem `alt` e escreveu `alt="Barraca de frutas com toldo vermelho"`. Anote o caso no caderno, com uma linha para cada item:\n- `Sintoma:` o que se vê na tela, sem dizer a causa;\n- `Hipótese:` um primeiro palpite, mesmo errado;\n- `Causa real:` o que faltava no código;\n- `Perceber antes:` um teste que mostra o defeito antes de publicar;\n- `Conserto:` o que você mudou e por que isso resolve.',
            starter: "Sintoma:\nHipótese:\nCausa real:\nPerceber antes:\nConserto:",
            rules: [
              {
                name: "O sintoma é só o que se vê",
                must: [
                  "^[ \\t*-]*sintoma[ \\t]*:[ \\t]*\\n?[ \\t]*(?!hip[oó]tese|causa|perceber|conserto)\\S",
                ],
                mustNot: [
                  "^[ \\t*-]*sintoma[ \\t]*:[^\\n]*(\\balt\\b|atributo|código|codigo|<img)",
                ],
                fix: "No sintoma vai o que o morador viu. O que faltava no código fica para a causa real.",
              },
              {
                name: "A hipótese tem um palpite",
                must: [
                  "^[ \\t*-]*hip[oó]tese[ \\t]*:[ \\t]*\\n?[ \\t]*(?!sintoma|causa|perceber|conserto)\\S",
                ],
                fix: "Escreva o primeiro palpite que alguém teria ao ver o vazio, mesmo que esteja errado.",
              },
              {
                name: "A causa real aponta o que faltava no código",
                must: [
                  "^[ \\t*-]*causa(?: real)?[ \\t]*:\\s*[^\\n]*(\\balt\\b|texto alternativo|descri)",
                ],
                fix: "A internet falha de vez em quando, e isso você não controla. O que faltava na `<img>`?",
              },
              {
                name: "Perceber antes é um teste que dá para repetir",
                must: [
                  "^[ \\t*-]*perceber antes[ \\t]*:\\s*[^\\n]*(bloque|recarreg|test|abr|deslig|desativ|offline|sem (?:a )?(?:internet|rede|imagem|foto)|tir|apag|troc|confer|procur|busc|simul|quebr|leitor|rede|\\balt\\b)",
                ],
                fix: '"Prestar mais atenção" não é um teste. Diga o que você faz na página para o vazio aparecer.',
              },
              {
                name: "O conserto diz o que mudou",
                must: ["^[ \\t*-]*conserto[ \\t]*:[\\s\\S]*(\\balt\\b|texto alternativo|descri)"],
                fix: "Diga que parte da `<img>` você mudou.",
              },
              {
                name: "O conserto diz por que resolve",
                must: [
                  "^[ \\t*-]*conserto[ \\t]*:[\\s\\S]*(porque|por isso|pois|assim|agora|para |quando|\\bse\\b|então|já que|aparec|mostr|\\blê|\\bler|fala|no lugar|explic|sabe|entend)",
                ],
                fix: "Falta o motivo: o que acontece agora quando a foto não chega?",
              },
            ],
            model:
              "Sintoma: a foto da feira não apareceu no celular do morador e ficou um vazio no lugar.\nHipótese: a internet dele estava ruim.\nCausa real: a <img> não tinha o atributo alt, e o navegador não tinha o que mostrar.\nPerceber antes: bloquear o endereço da foto no painel de rede e recarregar.\nConserto: escrevi um alt que descreve a cena. Se a foto falhar, o navegador mostra esse texto no lugar dela.",
            hints: [
              "O exemplo do endereço cortado, logo acima, tem a mesma forma. Troque o defeito.",
              "Para o motivo, complete a frase: agora, se a foto não chegar, a pessoa...",
            ],
            explain:
              "A hipótese da internet ruim não está errada, só não é o que você controla: foto falha todo dia. A última linha é a que vai para a mensagem do commit e para a conversa com quem perguntar por que você mudou aquilo. Se ela não sai, o conserto ainda é da IA.",
          },
        },
        {
          k: "texto",
          text: "Escrever ajuda; reler no tempo certo ajuda mais. Volte ao registro em uma, três e oito semanas. Leia só o sintoma, tente dizer a causa e então confira.",
        },
        {
          k: "diagrama",
          caption: "Cada volta pede um esforço diferente.",
          diagram: {
            type: "linha-do-tempo",
            events: [
              { label: "Hoje", text: "Registre as quatro linhas, ainda com raiva do defeito." },
              {
                label: "1 semana",
                text: "Refaça a página sem consulta, com um requisito trocado.",
              },
              { label: "3 semanas", text: "Leia o sintoma e diga a causa antes de olhar." },
              { label: "8 semanas", text: "Se ainda lembra, risque. Se não, recomece a contagem." },
            ],
          },
        },
        {
          k: "texto",
          text: "O requisito trocado é o que transforma a revisão em prova. Com o mesmo enunciado você testa a memória. Com outro, testa se entendeu. Algumas trocas que funcionam para qualquer página:",
        },
        {
          k: "lista",
          items: [
            "Outro idioma: as palavras mudam de tamanho e empurram o layout.",
            "Lista vazia: o que aparece quando nenhuma barraca se inscreveu?",
            "Tela estreita primeiro: comece em 320 pixels e só depois alargue.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "de-memoria",
            title: "Refaça de memória",
            level: "pratica",
            prompt:
              "Sem voltar aos capítulos, complete o conserto da página da feira. Na primeira regra, a caixa pode encolher, mas não passa de 480 pixels. Na segunda, o contorno de foco volta a aparecer.",
            lang: "css",
            template:
              ".endereco {\n  {{1}}: 480px;\n}\n\n.botao:focus-visible {\n  {{2}}: 3px solid #111827;\n}",
            blanks: [
              { accept: ["max-width", "max-inline-size"], ignoreCase: true },
              { accept: ["outline"], ignoreCase: true },
            ],
            hints: [
              "A primeira define um limite, e não um tamanho. A segunda é a propriedade que a IA tinha zerado.",
              "As duas estão em inglês: uma começa com `max`, a outra quer dizer contorno.",
            ],
            explain:
              "Se você precisou da dica, ótimo: acabou de achar uma linha para o caderno. Reconhecer uma resposta quando ela aparece é bem mais fácil do que produzir a resposta do zero, e é a segunda situação que o trabalho pede.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "web",
    id: "pagina-da-feira",
    title: "Assine a página da feira",
    level: "desafio",
    prompt:
      'Esta é a página que a IA entregou, inteira. Ela parece pronta e tem quatro defeitos. Faça os testes da bancada, leia o código e conserte no HTML e no CSS.\n- O botão continua com `id="inscrever"`.\n- O texto que já aparece na página não muda.\n- Onde faltar um texto, escreva mais que uma palavra: diga o que a pessoa deixou de ver.',
    editable: ["html", "css"],
    starter: {
      html: `<main>\n  <h1>Feira do Bairro</h1>\n  <img src="${FOTO}">\n  <p class="endereco">Praça Coronel Antônio Figueiredo de Almeida, ao lado da biblioteca municipal</p>\n  <p>Sábado, das 8h às 13h</p>\n  <a class="botao" href="#mapa">Ver o mapa</a>\n  <div class="botao" id="inscrever">Quero uma barraca</div>\n</main>`,
      css: "body {\n  margin: 16px;\n  font-family: sans-serif;\n  color: #1f2937;\n  background: #fff;\n}\n\nimg {\n  max-width: 100%;\n}\n\n.endereco {\n  width: 480px;\n  white-space: nowrap;\n  font-weight: bold;\n}\n\n.botao {\n  display: inline-block;\n  padding: 12px 16px;\n  border: 0;\n  font: inherit;\n  color: #fff;\n  background: #b91c1c;\n}\n\n.botao:focus {\n  outline: none;\n}",
      js: "",
    },
    solution: {
      html: `<main>\n  <h1>Feira do Bairro</h1>\n  <img src="${FOTO}" alt="Barraca com toldo vermelho e frutas verdes no balcão">\n  <p class="endereco">Praça Coronel Antônio Figueiredo de Almeida, ao lado da biblioteca municipal</p>\n  <p>Sábado, das 8h às 13h</p>\n  <a class="botao" href="#mapa">Ver o mapa</a>\n  <button class="botao" id="inscrever" type="button">Quero uma barraca</button>\n</main>`,
      css: "body {\n  margin: 16px;\n  font-family: sans-serif;\n  color: #1f2937;\n  background: #fff;\n}\n\nimg {\n  max-width: 100%;\n}\n\n.endereco {\n  max-width: 480px;\n  font-weight: bold;\n}\n\n.botao {\n  display: inline-block;\n  padding: 12px 16px;\n  border: 0;\n  font: inherit;\n  color: #fff;\n  background: #b91c1c;\n}\n\n.botao:focus-visible {\n  outline: 3px solid #111827;\n  outline-offset: 2px;\n}",
      js: "",
    },
    tests: [
      {
        name: "em 320 pixels o endereço aparece inteiro, sem rolagem para o lado",
        hint: "O mesmo defeito do capítulo 3, agora no meio de outras regras.",
        check:
          'await width(320); await wait(50); const e = $(".endereco"); return !!e && linesOf(e).length >= 2 && e.scrollHeight <= box(e).height + 1 && box(e).right <= window.innerWidth && document.documentElement.scrollWidth <= window.innerWidth;',
      },
      {
        name: "a foto tem um texto alternativo que descreve a cena",
        hint: "Se a foto não chegar, o que a pessoa lê no lugar dela? Uma palavra solta diz pouco.",
        check:
          'const alt = ($("img")?.getAttribute("alt") ?? "").trim(); return alt.split(/\\s+/).length >= 2;',
      },
      {
        name: "o Tab para em Quero uma barraca",
        hint: "Que elemento do HTML já nasce recebendo foco, Enter e barra de espaço? Sem `tabindex`: ele não precisa.",
        check:
          'const b = $("#inscrever"); if (!b) return false; for (let i = 0; i < 6 && document.activeElement !== b; i++) await key(document.activeElement, "Tab"); return document.activeElement === b && b.matches("button, a[href]");',
      },
      {
        name: "com o teclado, dá para ver em qual botão você está",
        hint: "Procure `:focus` no CSS. Se tirar o contorno padrão, ponha outro sinal no lugar.",
        check:
          'const look = (e) => { const s = getComputedStyle(e); const w = parseFloat(s.borderTopWidth); return [s.boxShadow, w, w > 0 ? s.borderTopColor : "", s.backgroundColor, s.textDecorationLine].join("|"); }; const all = [...$$("a[href], button")]; for (const e of all) { e.blur(); await settle(); const before = look(e); e.focus({ focusVisible: true }); await settle(); const s = getComputedStyle(e); const ring = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 && !/, 0\\)$/.test(s.outlineColor); if (!ring && look(e) === before) return false; } return all.length > 0;',
      },
      {
        name: "o texto que já aparecia continua igual",
        hint: "O conserto não apaga, não esconde nem reescreve: título, endereço, horário e os dois botões.",
        check:
          'const flat = (t) => t.replace(/\\s+/g, ""); return flat(textOf(document.body)) === flat("Feira do Bairro Praça Coronel Antônio Figueiredo de Almeida, ao lado da biblioteca municipal Sábado, das 8h às 13h Ver o mapa Quero uma barraca");',
      },
    ],
    hints: [
      "Um defeito aparece com a tela estreita, dois com o teclado e um quando a foto falha. Dois se consertam no CSS e dois no HTML.",
      "No CSS: `.endereco` e `.botao:focus`. No HTML: a `<img>` sem `alt` e a `<div>` fingindo ser botão.",
      'Troque a `<div>` por `<button class="botao" id="inscrever" type="button">` e lembre de fechar com `</button>`.',
    ],
    explain:
      "Nenhum dos quatro defeitos aparecia no notebook de quem pediu a página. Você achou cada um imitando uma pessoa diferente, e sabe dizer por que o conserto funciona. É isso que separa assinar uma página de repassar uma página.",
  },
  recap: [
    "A IA devolve o provável para o seu pedido. Conferir na tela de quem usa é a sua parte.",
    "Largura de 320 pixels, Tab, texto a 200% e imagem bloqueada mostram o que o seu notebook esconde.",
    "Diga o que vai aparecer antes de abrir o navegador. A previsão errada aponta o que estudar.",
    "Peça primeiro uma pergunta. Suba para dica, revisão, trecho e solução só quando precisar.",
    "Para suporte de navegador, vale o selo Baseline. Para decidir, vale perguntar o que acontece com quem não tem o recurso.",
    "Quatro linhas no caderno e uma página refeita na semana que vem dizem mais que a sensação de ter entendido.",
  ],
};
