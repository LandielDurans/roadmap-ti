import type { Lesson, ShellSetup } from "@/domain/lesson";

const PAGINA = "<h1>Lavanderia</h1>\n";
const PROGRAMA = 'console.log("Lavanderia no ar");\n';

const BAIXADOS: ShellSetup = {
  files: {
    "/home/ana/Downloads/servidor.js": PROGRAMA,
    "/home/ana/Downloads/index.html": PAGINA,
    "/home/ana/Downloads/boleto-do-condominio.pdf": "boleto\n",
    "/home/ana/Downloads/foto-da-secadora.jpg": "foto\n",
  },
};

/** A pasta bagunçada, com um programa dela ainda prendendo a porta 3000. */
const BAGUNCA: ShellSetup = {
  files: {
    "/home/ana/teste-velho/servidor.js": PROGRAMA,
    "/home/ana/teste-velho/index.html": PAGINA,
    "/home/ana/teste-velho/.env": "RECADO=palavra-inventada\n",
    "/home/ana/teste-velho/lavanderia.db": "dados\n",
    "/home/ana/teste-velho/node_modules/pacote/index.js": "// 400 arquivos como este\n",
    "/home/ana/caderno/servidor.js": 'console.log("Caderno no ar");\n',
  },
  processes: [
    { pid: 2101, user: "ana", command: "node /home/ana/caderno/servidor.js" },
    { pid: 2188, user: "ana", command: "node /home/ana/teste-velho/servidor.js" },
  ],
  ports: [
    { proto: "tcp", port: 4000, process: "node", pid: 2101 },
    { proto: "tcp", port: 3000, process: "node", pid: 2188 },
  ],
};
const IGNORAR = "/home/ana/lavanderia/.gitignore";

/** As três linhas saem em ordem no Git de verdade; quem trocou a ordem entendeu a mesma coisa. */
const VISTOS = ["?? .gitignore", "?? publico/", "?? servidor.js"] as const;
const [A, B, C] = VISTOS;
const ORDENS = [
  [A, B, C],
  [A, C, B],
  [B, A, C],
  [B, C, A],
  [C, A, B],
  [C, B, A],
].map((l) => l.join("\n"));

export const lesson: Lesson = {
  topicId: "fs-oficina-pronta",
  opening:
    "O Leo passou a tarde fazendo um programinha para a lavanderia e mandou a pasta para você. No computador dele funciona. No seu, a primeira tentativa diz `EADDRINUSE`, a segunda diz `Cannot find module`, e no meio dos arquivos há um chamado `.env` com a senha dele. Nenhuma linha de código está errada. O que faltou foi arrumar a oficina antes de começar o serviço.",
  goal: "No fim você monta a pasta de um projeto pelo terminal, separa o que não pode ser publicado, libera uma porta sem derrubar o programa vizinho e acha, numa mensagem de erro comprida, as duas linhas que importam.",
  chapters: [
    {
      id: "duas-janelas",
      title: "Duas janelas: uma escreve, a outra manda",
      covers: ["fs-oficina-pronta--editor-e-terminal", "fs-oficina-pronta--sem-instalar"],
      blocks: [
        {
          k: "texto",
          text: "Programar acontece em duas janelas. O editor, como o VS Code, escreve arquivos de texto, com cores que ajudam a ler código. O terminal é a janela em que você digita uma ordem, aperta Enter e lê a resposta. Tudo o que o gerenciador de arquivos faz com o mouse, ele faz com uma palavra. Vale o esforço, porque uma ordem escrita pode ser copiada, repetida e enviada a outra pessoa.",
        },
        {
          k: "texto",
          text: "Você está sempre dentro de alguma pasta, e as ordens valem a partir dela. Cinco resolvem esta fase:",
        },
        {
          k: "tabela",
          caption: "As cinco ordens desta fase",
          head: ["Ordem", "O que faz"],
          rows: [
            ["`pwd`", "Diz em que pasta você está"],
            [
              "`ls`",
              "Lista o que há nela. Com `ls -a`, mostra também os nomes que começam com ponto",
            ],
            ["`cd lavanderia`", "Entra na pasta. `cd ..` volta para a de cima"],
            [
              "`mkdir -p lavanderia/publico`",
              "Cria a pasta e a que vai dentro dela. A barra separa uma da outra",
            ],
            ["`mv origem destino`", "Muda um arquivo de lugar"],
          ],
        },
        {
          k: "terminal",
          title: "Criar uma pasta e levar um arquivo para ela",
          lines: [
            { cmd: "mkdir -p lavanderia/publico" },
            { cmd: "mv Downloads/index.html lavanderia/publico/" },
            { cmd: "ls -R lavanderia" },
            { out: "lavanderia:\npublico\n\nlavanderia/publico:\nindex.html" },
          ],
        },
        {
          k: "texto",
          text: "Repare que `mkdir` e `mv` não disseram nada. No terminal, silêncio quer dizer que deu certo. Quando algo dá errado ele fala: `No such file or directory` é o aviso de que o nome não existe ali, por erro de digitação ou porque você está em outra pasta. Nesse caso, `pwd` e `ls` esclarecem.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Windows, ou sem permissão para instalar",
          text: "No Windows, instale o Git e abra o Git Bash, que vem com ele: estas ordens funcionam iguais ali. Se o computador não é seu, o GitHub Codespaces abre editor, terminal, Node e Git dentro do navegador, num computador emprestado. Confira o `node -v` ali também: se vier o 24, `nvm install 26` traz a versão desta área. A conta gratuita tem uma cota mensal, que você confere na página de cobrança. Fechar a aba não desliga o ambiente: pare-o na lista de codespaces quando terminar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cada-arquivo-no-seu-lugar",
            kind: "terminal",
            level: "aquecimento",
            title: "Cada arquivo no seu lugar",
            prompt:
              "Os dois arquivos do Leo caíram na sua pasta `Downloads`, no meio das suas coisas. Você está na pasta de cima dela.\n- Crie a pasta `lavanderia` e, dentro dela, a pasta `publico`.\n- Leve `servidor.js` para `lavanderia`.\n- Leve `index.html` para `lavanderia/publico`.\n- O boleto e a foto continuam em `Downloads`.",
            setup: BAIXADOS,
            goals: [
              {
                name: "`servidor.js` está em `lavanderia`",
                hint: "`mv Downloads/servidor.js lavanderia/`, com o nome da pasta de origem antes da barra.",
                check: "grep -q Lavanderia /home/ana/lavanderia/servidor.js",
              },
              {
                name: "`index.html` está em `lavanderia/publico`",
                hint: "A pasta `publico` fica dentro de `lavanderia`. Confira com `ls -R lavanderia`.",
                check:
                  "grep -q Lavanderia /home/ana/lavanderia/publico/index.html && [ ! -e /home/ana/lavanderia/index.html ]",
              },
              {
                name: "o boleto e a foto não saíram de `Downloads`",
                hint: "Se você moveu tudo de uma vez, traga os dois de volta: `mv lavanderia/boleto-do-condominio.pdf Downloads/`.",
                check:
                  "[ -s /home/ana/Downloads/boleto-do-condominio.pdf ] && [ -s /home/ana/Downloads/foto-da-secadora.jpg ]",
              },
            ],
            solution: [
              "mkdir -p lavanderia/publico",
              "mv Downloads/servidor.js lavanderia/",
              "mv Downloads/index.html lavanderia/publico/",
            ],
            hints: [
              "Comece por `pwd` e `ls Downloads`, para ver onde você está e o que chegou.",
              "Uma ordem cria as duas pastas de uma vez: `mkdir -p lavanderia/publico`.",
              "Depois são dois `mv`, um para cada arquivo, com destinos diferentes.",
            ],
            explain:
              "A separação tem motivo. Tudo o que estiver em `publico` será entregue a qualquer pessoa que abrir a página. O resto da pasta é da casa: o programa, as anotações, as senhas. Decidir isso com duas pastas é mais fácil do que lembrar, arquivo por arquivo.",
          },
        },
      ],
    },
    {
      id: "a-ficha-do-projeto",
      title: "O Node e a ficha do projeto",
      covers: ["fs-oficina-pronta--node-lts", "fs-oficina-pronta--package-json"],
      blocks: [
        {
          k: "texto",
          text: "JavaScript nasceu dentro do navegador. O Node.js é o programa que executa a mesma linguagem fora dele, no seu computador ou num servidor. Baixe em nodejs.org a versão marcada como LTS, sigla de suporte longo: é a que recebe correções por anos. Depois confira no terminal com `node -v`. Esta área usa recursos do Node 26, que é LTS em dezembro de 2026. Se a sua for a 24, os tópicos avisam quando o comando muda.",
        },
        {
          k: "texto",
          text: "Todo projeto Node tem uma ficha, o arquivo `package.json`. Dentro da pasta, `npm init -y` cria uma com respostas padrão. O `npm` é o ajudante que vem junto com o Node, e o `-y` responde sim às perguntas. Dois ajustes deixam a ficha pronta para esta fase: `npm pkg set type=module`, que liga o jeito atual de dividir o código em arquivos, e um apelido para o comando que você vai repetir o dia inteiro.",
        },
        {
          k: "codigo",
          lang: "json",
          title: "package.json, só com o que interessa agora",
          code: '{\n  "name": "lavanderia",\n  "version": "1.0.0",\n  "type": "module",\n  "scripts": {\n    "dev": "node --watch servidor.js"\n  }\n}',
          notes: [
            {
              from: 4,
              text: "O `npm init` pode ter escrito `commonjs` aqui, que é o jeito antigo. Troque.",
            },
            {
              from: 6,
              text: "`dev` é o apelido, e o que vem depois é o comando inteiro. Com `--watch`, o Node reinicia o programa cada vez que você salva o arquivo.",
            },
          ],
        },
        {
          k: "texto",
          text: "Dali em diante, `npm run dev` faz o trabalho. Quem baixar o projeto não precisa adivinhar como ele começa: abre a ficha e lê os apelidos. As vírgulas e as aspas duplas são obrigatórias nesse formato, e a última linha de cada bloco fica sem vírgula. Uma vírgula sobrando ali já impede o `npm` de ler a ficha.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "preencha-a-ficha",
            kind: "lacunas",
            lang: "texto",
            level: "pratica",
            title: "Preencha a ficha",
            prompt:
              "Esta é a ficha de outro projeto, a do mural de avisos do prédio. O programa dele é `mural.js`, e quem trabalha nele quer que o Node reinicie sozinho a cada arquivo salvo. A última linha, fora das chaves, é a ordem digitada no terminal para começar.",
            template:
              '{\n  "name": "mural",\n  "{{1}}": "module",\n  "scripts": {\n    "dev": "node {{2}} {{3}}"\n  }\n}\n\nnpm {{4}} dev',
            blanks: [
              { accept: ["type", '"type"'] },
              { accept: ["--watch"] },
              { accept: ["mural.js", "./mural.js"] },
              { accept: ["run", "run-script"] },
            ],
            hints: [
              "Compare com a ficha da lavanderia. O que muda de um projeto para o outro é o nome do programa.",
              "A segunda lacuna é uma opção do Node e começa com dois traços.",
            ],
            explain:
              "O apelido `dev` é um costume, e poderia ser outro. O que ajuda é ele ser o mesmo em todos os projetos: `npm run dev` começa a lavanderia, o mural e o próximo, ainda que por trás cada um rode um comando diferente.",
          },
        },
      ],
    },
    {
      id: "o-que-se-baixa-de-novo",
      title: "O que se baixa de novo não se guarda",
      covers: ["fs-oficina-pronta--arquivo-de-trava"],
      blocks: [
        {
          k: "texto",
          text: "Biblioteca é código que outra pessoa escreveu e publicou para ser usado. `npm install nome` baixa uma para a pasta `node_modules`, junto com as que ela usa, e com facilidade são milhares de arquivos. Eles não são seus e podem ser baixados de novo, então não vão para o repositório, a pasta do projeto que o Git acompanha. Vão duas anotações, com papéis diferentes.",
        },
        {
          k: "comparacao",
          left: {
            title: "package.json",
            verdict: "neutro",
            text: "A faixa aceita. `^6.0.2` quer dizer: a 6.0.2 ou uma mais nova que ainda comece com 6. Você escreve e lê.",
          },
          right: {
            title: "package-lock.json",
            verdict: "neutro",
            text: "O arquivo de trava. Anota a versão exata de cada pacote instalado, inclusive os que você nem sabia que vieram. O `npm` escreve.",
          },
        },
        {
          k: "texto",
          text: "Para refazer a pasta a partir da trava existe `npm ci`. Ele apaga a `node_modules` que houver, instala exatamente o que está anotado e nunca altera as duas fichas. Se elas discordarem, ou se não houver trava, ele para com erro. É o comando para um computador novo e para o servidor. O `npm install` fica para quando você quer mesmo acrescentar ou atualizar uma biblioteca, e para uma vez no começo: mesmo sem biblioteca nenhuma, é ele que cria a trava.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "so-no-computador-da-bia",
            kind: "quiz",
            level: "pratica",
            title: "Só no computador da Bia",
            prompt:
              "O `package.json` do mural pede `^2.1.0` de uma biblioteca. O Leo instalou em março e veio a 2.1.0. A Bia baixou o projeto em agosto, rodou `npm install`, recebeu a 2.4.0 e a página dela quebrou. A pasta do projeto não tinha `package-lock.json`: alguém achou que era lixo. O que evita que isso se repita?",
            options: [
              {
                text: "Guardar o arquivo de trava no repositório e instalar com `npm ci`",
                correct: true,
                feedback:
                  "A trava leva a 2.1.0 anotada, e o `npm ci` instala aquilo. A atualização passa a ser uma decisão, feita num dia escolhido.",
              },
              {
                text: "Guardar a pasta `node_modules` do Leo no repositório, já que nela funciona",
                correct: false,
                feedback:
                  "Funciona por um tempo e pesa para sempre. Algumas bibliotecas ainda baixam peças próprias de cada sistema, e a cópia do Leo pode não rodar no da Bia.",
              },
              {
                text: "Pedir à Bia que apague tudo e rode `npm install` mais uma vez",
                correct: false,
                feedback:
                  "A faixa `^2.1.0` continua aceitando a 2.4.0. Ela vai receber a mesma versão, ou outra ainda mais nova.",
              },
              {
                text: "Combinar que todos instalem as bibliotecas no mesmo dia do mês",
                correct: false,
                feedback:
                  "Quem entrar na equipe amanhã já fica de fora do combinado. A anotação precisa estar no projeto, e não no calendário.",
              },
            ],
            hints: ["Onde ficaria escrito que a versão do Leo era a 2.1.0?"],
            explain:
              "O arquivo de trava é grande, feio e parece descartável, por isso some. Trate-o como parte do projeto: ele entra no repositório e muda junto com o `package.json`. Se ele mudou sem você ter instalado nada, pare e descubra por quê.",
          },
        },
      ],
    },
    {
      id: "o-que-o-git-nao-ve",
      title: "O que o Git deve fingir que não vê",
      covers: ["fs-oficina-pronta--gitignore-primeiro"],
      blocks: [
        {
          k: "texto",
          text: "O Git guarda o histórico do projeto, e esse histórico costuma ir para um site como o GitHub. Tudo o que entrar nele fica, mesmo que você apague depois. Por isso a primeira coisa a escrever é a lista do que não entra: um arquivo chamado `.gitignore`, na pasta do projeto, com um nome por linha.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: ".gitignore",
          code: "node_modules\n.env\n*.db",
          notes: [
            { from: 1, text: "As bibliotecas, que se baixam de novo." },
            {
              from: 2,
              text: "O arquivo em que vão ficar as senhas do projeto. O ponto no começo do nome faz o `ls` comum escondê-lo.",
            },
            {
              from: 3,
              text: "O asterisco vale por qualquer nome: `lavanderia.db`, `teste.db`. São os arquivos do banco de dados.",
            },
          ],
        },
        {
          k: "texto",
          text: "Dá para escrever o arquivo no editor ou no terminal. A ordem `printf 'node_modules\\n.env\\n*.db\\n' > .gitignore` faz isso: `\\n` quer dizer quebra de linha, as aspas simples protegem o asterisco, e o sinal `>` manda o texto para o arquivo em vez da tela. Para ver o resultado, `cat .gitignore`.",
        },
        {
          k: "texto",
          text: "Agora veja o efeito. `git status --short` lista o que o Git enxerga e ainda não guardou, uma linha para cada nome, com `??` na frente. Nome que termina em barra é pasta.",
        },
        {
          k: "terminal",
          title: "Antes do .gitignore",
          lines: [
            { cmd: "git status --short" },
            { out: "?? .env\n?? lavanderia.db\n?? node_modules/\n?? publico/\n?? servidor.js" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-sobra-na-lista",
            kind: "prever",
            lang: "texto",
            level: "pratica",
            title: "O que sobra na lista?",
            prompt:
              "Na mesma pasta do exemplo, você cria o `.gitignore` com as três linhas mostradas e roda `git status --short` outra vez. Escreva o que aparece agora, no mesmo formato: uma linha para cada nome, com `??` na frente.",
            code: "node_modules\n.env\n*.db",
            accept: ORDENS,
            hints: [
              "Risque da lista de antes tudo o que combina com uma das três linhas.",
              "Há um arquivo na pasta que não existia quando a primeira lista foi feita.",
            ],
            explain:
              "Sobram três, e o primeiro é o próprio `.gitignore`. Ele entra no repositório de propósito: assim a lista vale para todo mundo que baixar o projeto. Faça este teste antes da primeira foto. Se `.env` aparecer nele, você está a dois comandos de publicar uma senha.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Ele não apaga o passado",
          text: "O `.gitignore` só vale para o que o Git ainda não acompanha. Arquivo que já entrou continua sendo acompanhado, e a versão antiga continua no histórico. Se uma senha chegou a ser publicada, considere que alguém a leu e troque-a no serviço de onde veio. Apagar o arquivo não resolve.",
        },
      ],
    },
    {
      id: "fotos-do-projeto",
      title: "Fotos do projeto",
      covers: ["fs-oficina-pronta--commit-ramo-volta", "fs-oficina-pronta--juntar-e-clonar"],
      blocks: [
        {
          k: "texto",
          text: "`git init`, uma vez só, faz o Git começar a acompanhar a pasta. Dali em diante você tira fotos do projeto, chamadas de commit. Cada foto tem duas etapas: `git add` escolhe o que entra nela, e `git commit -m` a registra com uma frase sua. As duas etapas existem para você mexer em cinco arquivos e fotografar só os três que contam a mesma história.",
        },
        {
          k: "texto",
          text: "Ramo é uma linha paralela de fotos. `git switch -c formulario` abre um, e o que você fizer ali não toca no principal. Deu certo? Volte ao principal com `git switch main` e traga tudo com `git merge formulario`. Deu errado? Volte e siga a vida. O nome do ramo principal pode ser `main` ou `master`, conforme a instalação, e `git branch` mostra qual é o seu.",
        },
        {
          k: "texto",
          text: "Uma foto só ajuda se tiver tudo dentro. Para conferir, vá para a pasta de cima com `cd ..` e rode `git clone lavanderia copia`: nasce uma segunda pasta, só com o que foi registrado. Entre nela, rode `npm ci` e ligue o programa. Se faltar um arquivo, é porque ele nunca entrou numa foto.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Please tell me who you are",
          text: "O primeiro `git commit` da vida costuma parar com essa frase. O Git quer saber que nome pôr nas fotos. Ele mesmo mostra os dois comandos, `git config --global user.name` e `user.email`, cada um seguido do seu valor entre aspas. Esse e-mail fica visível para quem vir o repositório; o GitHub oferece um endereço próprio para não expor o seu.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-ordem-resolve",
            kind: "associar",
            level: "aquecimento",
            title: "Que ordem resolve?",
            prompt:
              "Cinco momentos de uma tarde de trabalho. Ligue cada ordem ao momento em que ela serve.",
            pairs: [
              {
                left: "`git status`",
                right: "Mexi em várias coisas e não lembro quais",
              },
              {
                left: "`git add servidor.js`",
                right: "Só um dos arquivos entra na próxima foto",
              },
              {
                left: '`git commit -m "Recusa horário tomado"`',
                right: "Ficou bom, quero poder voltar a este ponto",
              },
              {
                left: "`git switch -c cores`",
                right: "Vou testar uma ideia sem pôr em risco o que funciona",
              },
              {
                left: "`git restore servidor.js`",
                right: "Estraguei tudo na última meia hora, quero o de antes",
              },
            ],
            hints: [
              "Uma delas só olha e não muda nada. Comece por ela.",
              "Escolher o que entra e registrar a foto são duas ordens diferentes.",
            ],
            explain:
              "Cuidado com a última. `git restore` devolve o arquivo ao estado da última foto, e o que você escreveu depois dela some sem volta, porque nunca foi guardado. É mais um motivo para tirar fotos pequenas e frequentes.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-zero-ao-merge",
            kind: "ordenar",
            level: "pratica",
            title: "Do zero ao merge",
            prompt:
              "Você acabou de escrever o `.gitignore` e o `servidor.js` numa pasta que o Git ainda não conhece. Quer uma foto desse começo, depois outra do formulário, feita num ramo separado, e por fim o formulário no ramo principal, `main`. Ponha as ordens na sequência.",
            code: true,
            items: [
              "git init",
              "git add .gitignore servidor.js",
              'git commit -m "Começo da lavanderia"',
              "git switch -c formulario",
              "git add publico/index.html",
              'git commit -m "Página com o formulário"',
              "git switch main",
              "git merge formulario",
            ],
            hints: [
              "Antes de qualquer outra ordem, o Git precisa acompanhar a pasta.",
              "`merge` traz o outro ramo para aquele em que você está. Onde você precisa estar?",
            ],
            explain:
              "O penúltimo passo é o que mais se esquece. Quem roda `git merge formulario` ainda dentro de `formulario` lê `Already up to date` e acha que deu certo, com o principal parado no começo. Na dúvida, `git branch` marca com um asterisco o ramo em que você está.",
          },
        },
      ],
    },
    {
      id: "a-porta-ocupada",
      title: "A porta está ocupada",
      covers: ["fs-oficina-pronta--porta-ocupada"],
      blocks: [
        {
          k: "texto",
          text: "Um servidor espera pedidos numa porta, que é só um número. Dois programas não podem esperar na mesma. Quando o segundo tenta, o Node desiste e escreve `EADDRINUSE`, do inglês `address in use`, endereço em uso. O culpado costuma ser você: a mesma lavanderia, esquecida em outra janela do terminal. Procure essa janela e aperte Ctrl+C, que encerra o programa que está rodando nela.",
        },
        {
          k: "texto",
          text: "Se a janela já fechou e o programa ficou, ache o processo. Processo é um programa em execução, e o sistema dá um número a cada um, o PID. Primeiro descubra quem está na porta, depois encerre só aquele número.",
        },
        {
          k: "tabela",
          caption: "Quem está na porta, em cada sistema",
          head: ["Sistema", "Descobrir", "Encerrar"],
          rows: [
            ["Linux", "`ss -ltnp`", "`kill` e o PID"],
            ["macOS", "`lsof -i :3000 -sTCP:LISTEN`", "`kill` e o PID"],
            ["Windows, no PowerShell", "`netstat -ano`", "`taskkill /PID` e o PID, depois `/F`"],
          ],
        },
        {
          k: "terminal",
          title: "Três programas Node ao mesmo tempo, no Linux",
          lines: [
            { cmd: "ss -ltnp | grep node" },
            {
              out: 'LISTEN 0      511                *:4000             *:*    users:(("node-MainThread",pid=2102,fd=21))\nLISTEN 0      511                *:3000             *:*    users:(("node-MainThread",pid=2188,fd=21))\nLISTEN 0      511                *:3001             *:*    users:(("node-MainThread",pid=2101,fd=21))',
            },
          ],
        },
        {
          k: "texto",
          text: "O `| grep node` deixa passar só as linhas com essa palavra. O Node 26 aparece ali como `node-MainThread`; o 24, só como `MainThread`, e aí o filtro é `grep MainThread`. Em cada linha, a porta vem depois do dois-pontos do primeiro endereço, e o PID vem depois de `pid=`. Para saber que programa é, `ps -o args= -p`, com o número no fim, mostra o comando inteiro que o iniciou. No Linux do seu computador, `pwdx` com o número diz também de que pasta ele foi ligado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-numero-do-kill",
            kind: "numero",
            level: "pratica",
            title: "O número do kill",
            prompt:
              "Você quer usar a porta 3000, e ela está tomada. Pela saída do exemplo acima, que número vai depois de `kill`?",
            answer: 2188,
            tolerance: 0,
            unit: "PID",
            hints: [
              "Ache primeiro a linha que termina o endereço em `:3000`.",
              "O `kill` recebe o número do processo, e não o da porta.",
            ],
            explain:
              "`kill 3000` tentaria encerrar o processo de número 3000, que é outra coisa ou nem existe. E a dica que circula por aí, `pkill node`, derrubaria os três programas, inclusive o que estava gravando algo. Um número, um processo.",
          },
        },
      ],
    },
    {
      id: "ler-a-mensagem",
      title: "Uma mensagem de erro, três pontos",
      covers: ["fs-oficina-pronta--ler-o-erro"],
      blocks: [
        {
          k: "texto",
          text: "Mensagem de erro assusta pelo tamanho, e quase tudo nela pode ser pulado na primeira leitura. Aqui o arquivo foi digitado com duas letras trocadas:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Depois de `node servidro.js`",
          code: "node:internal/modules/cjs/loader:1607\n  throw err;\n  ^\n\nError: Cannot find module '/home/ana/lavanderia/servidro.js'\n    at Module._resolveFilename (node:internal/modules/cjs/loader:1603:15)\n    at wrapResolveFilename (node:internal/modules/cjs/loader:1145:27)\n    at defaultResolveImplForCJSLoading (node:internal/modules/cjs/loader:1169:10)\n    at node:internal/main/run_main_module:33:47 {\n  code: 'MODULE_NOT_FOUND',\n  requireStack: []\n}",
          notes: [
            {
              from: 5,
              text: "O nome e a frase. Comece por aqui: não encontrei este módulo, que é como o Node chama um arquivo de código. O nome trocado está no fim da linha.",
            },
            {
              from: 6,
              to: 9,
              text: "Linhas com `node:` são o interior do Node. Pule. Encurtamos a lista, que costuma ser maior.",
            },
            {
              from: 10,
              text: "O código do erro, bom para pesquisar: é igual em qualquer computador, sem o nome das suas pastas.",
            },
          ],
        },
        {
          k: "texto",
          text: "Quando o defeito está no seu código, aparece um terceiro ponto entre as linhas do Node: uma que cita um arquivo seu. Ela termina com dois números. Em `servidor.js:7:10`, o problema está na linha 7, coluna 10. Leia a frase, ache essa linha, abra o arquivo nela. Esse percurso resolve mais que copiar a tela inteira.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "duas-linhas-que-importam",
            kind: "achar-linha",
            lang: "texto",
            level: "pratica",
            title: "Duas linhas em meio a doze",
            prompt:
              "Um programa da lavanderia parou com esta mensagem. Marque só duas linhas: a que diz o que aconteceu e a que aponta o lugar no arquivo que você escreveu.",
            code: "node:events:505\n    throw er; // Unhandled 'error' event\n    ^\n\nError: listen EADDRINUSE: address already in use :::3000\n    at Server.setupListenHandle [as _listen2] (node:net:2391:16)\n    at listenInCluster (node:net:2505:12)\n    at Server.listen (node:net:2630:7)\n    at file:///home/ana/lavanderia/servidor.js:7:10\n    at node:internal/modules/esm/loader:383:11\nEmitted 'error' event on Server instance at:\n    at emitErrorNT (node:net:2484:8)",
            lines: [5, 9],
            hints: [
              "A primeira tem um nome de erro que você viu no capítulo anterior.",
              "Para a segunda, pule tudo o que traz `node:` e procure uma pasta sua.",
            ],
            explain:
              "Porta 3000 ocupada, e o pedido partiu da linha 7 de `servidor.js`, onde está o `listen`. O arquivo não tem defeito nenhum: o conserto é o do capítulo anterior. Saber onde o erro aconteceu e saber de quem é a culpa são perguntas diferentes, e a mensagem só responde à primeira.",
          },
        },
        {
          k: "texto",
          text: "Agora arrume a oficina inteira de uma vez. O terminal do desafio é simulado e não tem Node nem Git, então ele confere o que ficou nas pastas e nas portas. As ordens com `npm` e `git` você pratica na sua máquina, no desafio do tópico.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-pasta-que-veio-do-leo",
    kind: "terminal",
    level: "desafio",
    title: "A pasta que veio do Leo",
    prompt:
      "A pasta `teste-velho`, do Leo, tem tudo misturado, e um programa iniciado nela ainda prende a porta 3000. Monte a pasta `lavanderia` ao lado dela:\n- `servidor.js` e o arquivo `.env` ficam em `lavanderia`;\n- `index.html` fica em `lavanderia/publico`, e o `.env` não pode estar ali, porque essa pasta é entregue a qualquer visitante;\n- `lavanderia/.gitignore` manda o Git ignorar a pasta `node_modules`, o arquivo `.env` e todo arquivo terminado em `.db`, uma linha para cada;\n- a porta 3000 fica livre;\n- o programa do caderno, na porta 4000, continua no ar.\nO que sobrar em `teste-velho` pode ficar lá.",
    setup: BAGUNCA,
    goals: [
      {
        name: "`servidor.js` e `.env` estão em `lavanderia`",
        hint: "O `ls` comum não mostra o `.env`. Use `ls -a teste-velho` e mova pelo nome.",
        check:
          "grep -q Lavanderia /home/ana/lavanderia/servidor.js && grep -q palavra-inventada /home/ana/lavanderia/.env",
      },
      {
        name: "`publico` tem a página e não tem segredo",
        hint: "Em `lavanderia/publico` entra só o que o visitante pode ler.",
        check:
          "grep -q Lavanderia /home/ana/lavanderia/publico/index.html && [ ! -e /home/ana/lavanderia/index.html ] && ! grep -rq palavra-inventada /home/ana/lavanderia/publico && [ ! -e /home/ana/lavanderia/publico/servidor.js ]",
      },
      {
        name: "o `.gitignore` cobre as bibliotecas, o segredo e o banco",
        hint: "Um nome por linha, dentro da pasta `lavanderia`. Se `*.db` virou o nome de um arquivo, faltaram as aspas simples. Confira com `cat lavanderia/.gitignore`.",
        check: `f=${IGNORAR}; grep -qE '^(\\*\\*/)?/?node_modules(/\\*{0,2})?[[:space:]]*$' $f && grep -qE '^(\\*\\*/)?/?\\.env\\*?[[:space:]]*$' $f && grep -qE '^(\\*\\*/)?/?\\*\\.db[[:space:]]*$' $f && ! grep -q '^!' $f`,
      },
      {
        name: "a porta 3000 está livre",
        hint: "`ss -ltnp` mostra quem está nela. O número que interessa vem depois de `pid=`.",
        check: "! ss -Hltn 'sport = :3000' | grep -q .",
      },
      {
        name: "o caderno continua no ar, na porta 4000",
        hint: "Se ele caiu, a ordem usada encerrou mais de um programa. Recomece o exercício e encerre só um PID.",
        check: "ss -Hltn 'sport = :4000' | grep -q .",
      },
    ],
    solution: [
      "ls -a teste-velho",
      "mkdir -p lavanderia/publico",
      "mv teste-velho/servidor.js lavanderia/",
      "mv teste-velho/.env lavanderia/",
      "mv teste-velho/index.html lavanderia/publico/",
      "printf 'node_modules\\n.env\\n*.db\\n' > lavanderia/.gitignore",
      "ss -ltnp",
      "kill 2188",
    ],
    hints: [
      "Olhe antes de mexer: `ls -a teste-velho` para os arquivos, `ss -ltnp` para as portas.",
      "O `.gitignore` sai com uma ordem só: `printf 'node_modules\\n.env\\n*.db\\n' > lavanderia/.gitignore`.",
      "Na saída do `ss`, siga a linha da porta 3000 até `pid=` e use esse número no `kill`. O outro PID é o do caderno.",
    ],
    explain:
      "A pasta ficou pronta para a primeira foto, e nenhum programa caiu por engano. Repare na ordem: a lista do que não entra foi escrita antes de existir repositório. Se um dia a pasta vier com o `.git` dentro, confira o histórico, e não só os arquivos de hoje. A senha do Leo pode estar numa foto antiga.",
  },
  recap: [
    "O editor escreve arquivos, e o terminal dá ordens a partir da pasta em que você está. Perdido? `pwd` e `ls -a`.",
    "`package.json` é a ficha, `package-lock.json` guarda as versões exatas, `node_modules` se refaz com `npm ci`.",
    "Escreva o `.gitignore` antes da primeira foto: ele não apaga o que já entrou no histórico.",
    "`git add` escolhe, `git commit` registra, e o ramo protege o que funciona enquanto você tenta.",
    "Porta ocupada: descubra o PID e encerre só ele. No erro, leia a frase e ache a primeira linha com um arquivo seu.",
  ],
};
