import type { Lesson, ShellSetup } from "@/domain/lesson";

const FICHA: ShellSetup = {
  files: {
    "/home/ana/mudanca-318.txt":
      "Mudança 318, do bilhete\nO que corrige: o horário da última balsa\nVersão que leva a correção: 1.4.0\n",
  },
};

/** A pasta e a configuração já dizem 2.1.0; o programa que responde na 8083 ainda é o 2.0.4. */
const AVISO: ShellSetup = {
  files: {
    "/home/ana/mudanca-322.txt":
      "Mudança 322, do aviso\nO que corrige: a mensagem de atraso saía sem o horário novo\nVersão que leva a correção: 2.1.0\n",
    "/home/ana/recado-da-bia.txt": "Ana, instalei a versão do aviso hoje cedo. Já está no ar!\n",
    "/etc/balsa/aviso.conf": "PORTA=8083\nVERSAO=2.1.0\n",
    "/srv/aviso/versoes/2.0.4/aviso.js": "// programa do aviso, 2.0.4\n",
    "/srv/aviso/versoes/2.1.0/aviso.js": "// programa do aviso, 2.1.0\n",
    "/srv/http/8083/versao": "2.0.4\n",
    "/srv/http/8083/saude": "ok\n",
  },
  ports: [{ proto: "tcp", port: 8083, process: "aviso", address: "127.0.0.1" }],
};
/** Uma linha `nome=valor` da resposta; espaço em volta e maiúscula não contam. */
const linha = (nome: string, valor: string) =>
  `grep -qiE '^[[:space:]]*${nome}[[:space:]]*=[[:space:]]*${valor}[[:space:]]*$' /home/ana/resposta.txt`;

export const lesson: Lesson = {
  topicId: "dv-caminho-da-mudanca",
  opening:
    "Sexta-feira, 14h. Um passageiro liga reclamando que o site mostra a última balsa às 23h30, e ela sai às 23h. A Bia estranha: corrigiu isso na segunda. O Leo confirma que instalou a correção no servidor de manhã, abre a pasta e lá está ela, versão 1.4.0. Os dois dizem a verdade, e o passageiro também. Onde está a correção?",
  goal: "No fim você separa trabalho de espera na linha do tempo de uma mudança, pergunta a um serviço que versão ele está rodando e descobre em que parada uma correção ficou.",
  chapters: [
    {
      id: "quatro-programas-e-uma-travessia",
      title: "Quatro programas e uma travessia",
      covers: ["dv-caminho-da-mudanca--empresa-de-balsas", "dv-caminho-da-mudanca--quem-faz-o-que"],
      blocks: [
        {
          k: "texto",
          text: "A Bia e o Leo trabalham numa empresa de balsas que inventamos para esta área. Ela leva carros e gente de uma margem à outra, e lota na véspera de feriado. Todos os nomes, horários e números dela são inventados. O que não é inventado é o tipo de problema.",
        },
        {
          k: "texto",
          text: "A travessia depende de quatro programas. Cada um é um serviço: um programa que fica ligado o tempo todo, esperando que alguém peça alguma coisa. Eles moram num servidor, que é um computador como o seu, só que ligado dia e noite para atender o público.",
        },
        {
          k: "tabela",
          caption: "Os quatro serviços da empresa de balsas",
          head: ["Serviço", "O que faz", "Quem percebe quando ele falha"],
          rows: [
            ["`bilhete`", "Vende a passagem", "Quem está comprando"],
            [
              "`fila`",
              "Organiza a espera virtual quando há gente demais",
              "Todo mundo, na véspera de feriado",
            ],
            ["`embarque`", "Confere a passagem no cais", "O motorista parado na rampa"],
            ["`aviso`", "Manda mensagem quando a balsa atrasa", "Quem saiu de casa à toa"],
          ],
        },
        {
          k: "texto",
          text: "Manter isso funcionando divide o trabalho em partes. Desenvolvimento escreve o que o programa faz. Administração de sistemas cuida da máquina: atualizações, espaço em disco, contas de acesso. Redes cuida do caminho até ela. DevOps é o modo de juntar essas partes para que a mudança ande e o serviço aguente: automatizar a passagem de uma etapa à outra, combinar metas, preparar a volta para o caso de dar errado.",
        },
        {
          k: "texto",
          text: "Numa empresa pequena, uma pessoa faz os quatro papéis. Os nomes continuam úteis, porque mostram qual deles ninguém está fazendo. Se todos sabem escrever programa e ninguém sabe voltar uma versão, o papel em falta aparece no pior dia.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-papel-esta-em-falta",
            kind: "associar",
            level: "aquecimento",
            title: "Que papel está em falta?",
            prompt:
              "Quatro situações na empresa de balsas. Ligue cada uma ao papel que ninguém está cumprindo.",
            pairs: [
              {
                left: "O desconto de estudante é calculado errado desde que foi criado",
                right: "Desenvolvimento",
              },
              {
                left: "O disco do servidor encheu e ninguém tinha olhado",
                right: "Administração de sistemas",
              },
              {
                left: "O servidor está bem, mas do cais não se chega até ele",
                right: "Redes",
              },
              {
                left: "Há correção pronta toda semana, e ela só vale para o público no fim do mês",
                right: "DevOps",
              },
            ],
            hints: [
              "Pergunte onde está o defeito: no cálculo, na máquina, no caminho até ela ou na passagem de uma etapa à outra.",
              "Uma das situações não tem nada quebrado. Só demora.",
            ],
            explain:
              "A última é a mais fácil de aceitar como normal, porque nenhum alarme toca. Só que o passageiro convive com o defeito por semanas depois de ele estar corrigido. É desse atraso que o resto da aula trata.",
          },
        },
      ],
    },
    {
      id: "seis-paradas",
      title: "Seis paradas",
      covers: ["dv-caminho-da-mudanca--seis-paradas"],
      blocks: [
        {
          k: "texto",
          text: "Uma mudança de programa viaja como uma balsa que para em vários cais. São seis paradas, e ela só sai de uma quando certa coisa já é verdade.",
        },
        {
          k: "diagrama",
          caption: "O caminho completo. Só na última parada a mudança terminou",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "escrita", label: "Escrita" },
              { id: "conferida", label: "Conferida" },
              { id: "empacotada", label: "Empacotada" },
              { id: "guardada", label: "Guardada" },
              { id: "no-ar", label: "Posta no ar" },
              { id: "observada", label: "Observada", accent: true },
            ],
            edges: [
              { from: "escrita", to: "conferida" },
              { from: "conferida", to: "empacotada" },
              { from: "empacotada", to: "guardada" },
              { from: "guardada", to: "no-ar" },
              { from: "no-ar", to: "observada" },
            ],
          },
        },
        {
          k: "tabela",
          caption: "O que precisa ser verdade para sair de cada parada",
          head: ["Parada", "Já dá para sair quando…"],
          rows: [
            ["Escrita", "alguém alterou o arquivo, e a alteração está salva"],
            ["Conferida", "outra pessoa, ou uma máquina com testes, olhou e aprovou"],
            ["Empacotada", "os arquivos viraram um pacote só, com um número de versão, como 1.4.0"],
            ["Guardada", "o pacote está num lugar comum, de onde qualquer um da equipe o pega"],
            ["Posta no ar", "o pacote foi instalado no servidor e o programa novo foi ligado"],
            ["Observada", "alguém confirmou que quem usa recebeu a mudança"],
          ],
        },
        {
          k: "texto",
          text: "O número de versão existe para que duas pessoas falem da mesma coisa. “A última” muda de sentido a cada dia; “a 1.4.0” não muda. Se a correção do horário entrou no pacote 1.4.0, quem tiver esse número em execução tem a correção, e quem tiver 1.3.2 não tem.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-viagem-da-319",
            kind: "ordenar",
            level: "aquecimento",
            title: "A viagem da mudança 319",
            prompt:
              "A mudança 319 acrescenta o nome do cais à passagem impressa. Estas frases saíram das conversas da equipe, fora de ordem. Ponha-as na sequência em que aconteceram.",
            items: [
              "“Troquei o texto da passagem e salvei o arquivo”",
              "“Li a alteração do Leo e está certa, pode seguir”",
              "“Fechei tudo num arquivo só, com o número 1.4.1”",
              "“O 1.4.1 está na pasta comum, junto dos outros”",
              "“Instalei o 1.4.1 no servidor e liguei o programa”",
              "“Comprei uma passagem de teste e o nome do cais apareceu”",
            ],
            hints: [
              "Uma frase por parada: escrita, conferida, empacotada, guardada, posta no ar, observada.",
              "Só dá para guardar um pacote que já foi fechado, e só dá para instalar o que está guardado.",
            ],
            explain:
              "Repare na última frase. Quem comprou a passagem de teste olhou para o mesmo lugar que o passageiro olha. Ler a pasta do servidor teria confirmado a quinta parada, e não a sexta.",
          },
        },
      ],
    },
    {
      id: "trabalho-e-espera",
      title: "Duas horas de trabalho, cinco dias de caminho",
      covers: ["dv-caminho-da-mudanca--trabalho-e-espera"],
      blocks: [
        {
          k: "texto",
          text: "Para saber por que uma mudança demora, anote a hora em que ela entrou e a hora em que saiu de cada parada. O tempo entre entrar e sair é trabalho. O tempo entre sair de uma e entrar na seguinte é espera: ninguém está fazendo nada com ela.",
        },
        {
          k: "tabela",
          caption: "Mudança 315, as duas primeiras paradas",
          head: ["Parada", "Entrou", "Saiu", "Trabalho", "Espera até a próxima"],
          rows: [
            ["Escrita", "segunda, 9h", "segunda, 10h", "60 minutos", "4 horas"],
            ["Conferida", "segunda, 14h", "segunda, 14h30", "30 minutos", "a contar"],
          ],
        },
        {
          k: "texto",
          text: "Some as duas colunas separadas. Trabalho mais espera tem de dar o tempo total, da primeira entrada à última saída. Se não der, falta um horário ou uma conta está errada. Essa conferência vale mais que a calculadora, porque conta com dias e horas engana fácil: de terça às 9h até quarta às 9h são 24 horas, e a noite entra na conta, já que o passageiro também espera durante a noite.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quanto-ela-esperou",
            kind: "numero",
            level: "pratica",
            title: "Quanto ela esperou?",
            prompt:
              "Mudança 321, que corrige o texto do comprovante. As horas são estas:\n- Escrita na terça, das 9h às 9h40.\n- Conferida na quarta, das 14h às 14h20.\n- Empacotada e guardada na quarta, das 14h20 às 14h30.\n- Posta no ar na sexta, das 8h30 às 8h50.\n- Observada na sexta, das 8h50 às 9h.\nQuantos minutos ela passou esperando, somando todas as esperas?",
            answer: 4220,
            tolerance: 0,
            unit: "minutos",
            hints: [
              "Só há dois intervalos sem ninguém trabalhando: de terça às 9h40 até quarta às 14h, e de quarta às 14h30 até sexta às 8h30.",
              "O primeiro tem 28 horas e 20 minutos. O segundo tem 42 horas. Uma hora são 60 minutos.",
              "Confira pelo total: de terça às 9h até sexta às 9h são 72 horas, ou 4.320 minutos. Tire os minutos de trabalho.",
            ],
            explain:
              "O trabalho somou 40 + 20 + 10 + 20 + 10 = 100 minutos. As esperas somaram 1.700 + 2.520 = 4.220. Juntas dão 4.320 minutos, as 72 horas do começo ao fim, e por isso a conta fecha. Para cada minuto de trabalho houve 42 de espera.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-mexer-primeiro",
            kind: "quiz",
            level: "pratica",
            title: "Onde mexer primeiro?",
            prompt:
              "Com a linha do tempo da 321 na mesa, a equipe quer que a próxima correção chegue antes. Só dá para tentar uma ideia este mês. Qual tem chance de tirar mais tempo do caminho?",
            options: [
              {
                text: "Dar ao Leo um computador mais rápido, para ele escrever na metade do tempo",
                correct: false,
                feedback:
                  "A escrita levou 40 minutos. Na metade do tempo, a mudança chegaria 20 minutos antes, num caminho de três dias.",
              },
              {
                text: "Publicar todo dia, em vez de só às sextas",
                correct: true,
                feedback:
                  "O pacote ficou 42 horas pronto esperando a sexta. É a maior espera da linha do tempo, e essa ideia ataca justamente ela.",
              },
              {
                text: "Marcar uma reunião semanal para cobrar quem está atrasado",
                correct: false,
                feedback:
                  "Ninguém estava atrasado no próprio trabalho. A demora mora entre uma parada e outra, e a reunião só cria mais um dia a esperar.",
              },
              {
                text: "Pular a conferência nas mudanças de texto, que são simples",
                correct: false,
                feedback:
                  "Tiraria a espera de 28 horas, que é menor, e junto com ela a única pessoa que leria a mudança antes do público.",
              },
            ],
            hints: ["Ache a maior espera e pergunte qual das ideias mexe nela."],
            explain:
              "Sem as horas anotadas, a conversa vai para a parada que mais incomoda, que costuma ser a revisão ou quem escreve. Com elas, dá para apontar a fila maior. Uma mudança só não prova um padrão: repita a anotação em cinco ou seis antes de reorganizar a equipe.",
          },
        },
      ],
    },
    {
      id: "a-pasta-e-o-programa",
      title: "A pasta diz uma coisa, o programa responde outra",
      covers: ["dv-caminho-da-mudanca--pasta-e-programa"],
      blocks: [
        {
          k: "texto",
          text: "Volte à sexta-feira. O Leo abriu a pasta do servidor e viu 1.4.0, e o passageiro continuou vendo o horário velho. Isso acontece porque um programa costuma ler a configuração uma vez, quando começa, e guardar na memória o que leu. A configuração é o arquivo com os ajustes dele, e entre eles está o número da versão a usar. O Leo trocou o número no arquivo. O programa estava ligado desde antes e não foi avisado.",
        },
        {
          k: "comparacao",
          left: {
            title: "O arquivo",
            verdict: "neutro",
            text: "Conta o que deveria valer. Quem o escreveu tinha uma intenção: que a 1.4.0 entrasse no ar.",
          },
          right: {
            title: "O programa em execução",
            verdict: "neutro",
            text: "Conta o que está valendo. Ele foi ligado quando o arquivo dizia 1.3.2, e é a 1.3.2 que responde aos passageiros.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "antes-e-depois-de-reiniciar",
            kind: "prever",
            lang: "texto",
            level: "pratica",
            title: "Antes e depois de reiniciar",
            prompt:
              "Reiniciar é desligar o programa e ligar de novo. Este programa só lê o arquivo quando é ligado. Leia o que aconteceu, em ordem, e escreva a versão que ele responde em cada uma das três perguntas, uma por linha.",
            code: "09:00  o arquivo diz 1.3.2 e o programa é ligado\n10:30  o Leo troca o arquivo para 1.4.0\n10:31  primeira pergunta: que versão você é?\n14:05  o programa é reiniciado\n14:06  segunda pergunta: que versão você é?\n15:00  a Bia troca o arquivo para 1.3.2, sem querer\n15:01  terceira pergunta: que versão você é?",
            accept: ["1.3.2\n1.4.0\n1.4.0"],
            hints: [
              "O programa só olha para o arquivo em dois momentos deste dia. Quais?",
              "Às 15h o arquivo mudou. O programa foi reiniciado depois disso?",
            ],
            explain:
              "A terceira resposta é a perigosa. Às 15h01 está tudo certo para quem usa, e o arquivo já guarda um engano. Ele só vai aparecer no próximo reinício, talvez semanas depois, quando ninguém lembrar que mexeu ali.",
          },
        },
        {
          k: "texto",
          text: "Para fazer a pergunta ao programa, você vai usar um terminal: uma janela só de texto em que se digita uma ordem, aperta Enter e lê a resposta. A próxima aula ensina isso com calma. Hoje bastam quatro ordens, e aqui no site a máquina é simulada, então nada do que você fizer estraga o seu computador.",
        },
        {
          k: "terminal",
          title: "Quatro ordens e o que cada uma responde",
          lines: [
            { cmd: "cat /etc/balsa/bilhete.conf" },
            { out: "PORTA=8080\nVERSAO=1.4.0" },
            { cmd: "curl -s http://127.0.0.1:8080/versao" },
            { out: "1.3.2" },
            { cmd: "echo no-ar=1.3.2 > anotacao.txt" },
            { cmd: "echo esperada=1.4.0 >> anotacao.txt" },
            { cmd: "cat anotacao.txt" },
            { out: "no-ar=1.3.2\nesperada=1.4.0" },
            { cmd: "ls /srv/bilhete/versoes" },
            { out: "1.3.2  1.4.0" },
          ],
        },
        {
          k: "lista",
          items: [
            "`cat` mostra o conteúdo de um arquivo. `/etc/balsa/bilhete.conf` é o endereço dele: as barras separam uma pasta da outra, e o último nome é o arquivo.",
            "`curl` faz um pedido a um serviço e mostra a resposta. `127.0.0.1` quer dizer “esta mesma máquina”, `8080` é a porta, o número que separa um serviço do outro, e `/versao` é o que você está pedindo. O `-s` esconde a contagem de progresso.",
            "`echo` repete o texto que você der, e o sinal `>` manda esse texto para um arquivo em vez da tela, apagando o que havia nele. Com `>>`, a linha entra no fim e o resto fica.",
            "`ls` lista o que há dentro de uma pasta.",
          ],
        },
        {
          k: "texto",
          text: "Aí está a sexta-feira inteira em duas linhas. O arquivo diz 1.4.0 e o serviço responde 1.3.2. Quando os dois discordam, quem conta o que o passageiro vê é o serviço.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "leia-a-ficha",
            kind: "terminal",
            level: "aquecimento",
            title: "Leia a ficha, anote um número",
            prompt:
              "Seu primeiro terminal. Clique nele, digite uma ordem por vez e aperte Enter.\n- Leia o arquivo `mudanca-318.txt`, que está na pasta em que você começa.\n- Grave num arquivo novo, chamado `esperada.txt`, só o número da versão que leva a correção.\n- Não altere a ficha.",
            setup: FICHA,
            goals: [
              {
                name: "`esperada.txt` tem só o número da versão",
                hint: "`echo`, o número, o sinal `>` e o nome do arquivo novo. Confira com `cat esperada.txt`.",
                check: "[ \"$(tr -d ' \\t\\r' < /home/ana/esperada.txt)\" = 1.4.0 ]",
              },
              {
                name: "a ficha da mudança continua como estava",
                hint: "O sinal `>` apaga o arquivo que vem depois dele. Se foi a ficha, recomece o exercício.",
                check:
                  "f=/home/ana/mudanca-318.txt; [ \"$(wc -l < $f)\" = 3 ] && grep -q '^Mudança 318' $f && grep -q 'correção: 1.4.0$' $f",
              },
            ],
            solution: ["cat mudanca-318.txt", "echo 1.4.0 > esperada.txt", "cat esperada.txt"],
            hints: [
              "Comece por `cat mudanca-318.txt` e procure a última linha.",
              "Depois, `echo 1.4.0 > esperada.txt`. Se nada aparecer na tela, deu certo: o texto foi para o arquivo.",
            ],
            explain:
              "Duas coisas para levar. Uma ordem que dá certo costuma ficar calada, e por isso você confere com outra ordem, o `cat`. E o sinal `>` não pergunta antes de apagar: o nome que vem depois dele merece uma segunda olhada.",
          },
        },
      ],
    },
    {
      id: "uma-de-cada-vez",
      title: "Trinta de uma vez, trinta suspeitas",
      covers: ["dv-caminho-da-mudanca--lote-grande", "dv-caminho-da-mudanca--observada-e-parte"],
      blocks: [
        {
          k: "texto",
          text: "Se publicar dá trabalho, a tentação é juntar. Lote é o conjunto de mudanças que vai junto numa publicação. Um lote de trinta parece econômico, até o serviço quebrar logo depois. Agora há trinta suspeitas, e voltar à versão anterior tira do ar as vinte e nove boas, inclusive a correção que alguém esperava. Além disso, a primeira mudança do lote ficou parada até a última ficar pronta.",
        },
        {
          k: "texto",
          text: "Publicar uma por vez reduz a investigação a uma suspeita e faz da volta um passo pequeno. O preço é publicar mais vezes, e ele só compensa se publicar for barato e seguro. É isso que o restante desta fase constrói, primeiro à mão e depois com um roteiro automático.",
        },
        {
          k: "texto",
          text: "Mudança pequena também se observa melhor. Antes de publicar, combine que sinal olhar e por quanto tempo. Para a correção do horário: o serviço responde 1.4.0, a página mostra 23h e nenhum erro novo aparece em quinze minutos. São três coisas que qualquer um da equipe consegue verificar. “Publiquei e fui embora” entrega essa verificação ao passageiro, que foi quem ligou na sexta.",
        },
        {
          k: "pense",
          question:
            "Uma publicação leva um lote de oito mudanças, e as vendas caem. Você tem a lista das oito e pode testar metade de cada vez. Quantos testes, no máximo, até sobrar uma suspeita? E se o lote tivesse uma mudança só?",
          answer:
            "Três: de oito para quatro, de quatro para duas, de duas para uma. Cada teste pede montar um pacote com metade das mudanças e instalar em algum lugar, com as vendas em queda enquanto isso. Com uma mudança no lote são zero testes, e você já volta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quando-acabou",
            kind: "quiz",
            level: "pratica",
            title: "Quando ela acabou?",
            prompt:
              "A mudança 320 conserta o cálculo da meia-passagem, que cobrava um valor errado. O que permite dizer que ela terminou?",
            options: [
              {
                text: "O pacote foi instalado no servidor e nenhuma mensagem de erro apareceu",
                correct: false,
                feedback:
                  "Instalar sem erro prova que os arquivos chegaram. O programa pode ainda estar rodando a versão de antes.",
              },
              {
                text: "O serviço responde a versão nova quando alguém pergunta",
                correct: false,
                feedback:
                  "É necessário, e ainda falta metade. A versão certa está no ar, mas ninguém viu se ela cobra o valor certo.",
              },
              {
                text: "O serviço responde a versão nova e uma compra de meia sai pelo valor certo",
                correct: true,
                feedback:
                  "São duas confirmações: a versão no ar é a esperada, e o defeito que motivou o pedido sumiu.",
              },
              {
                text: "Passou uma semana e nenhum passageiro ligou para reclamar do preço da meia",
                correct: false,
                feedback:
                  "Silêncio de passageiro prova pouco. Muita gente paga errado sem notar, ou desiste sem avisar.",
              },
            ],
            hints: ["Qual opção olha para o motivo do pedido, e não só para a instalação?"],
            explain:
              "Vale escrever o sinal junto do pedido, antes de começar: “pronto quando uma meia custar metade”. Quem publica não precisa adivinhar o que conferir, e quem pediu sabe quando pode avisar os passageiros.",
          },
        },
      ],
    },
    {
      id: "de-tras-para-a-frente",
      title: "Procure de trás para a frente",
      covers: ["dv-caminho-da-mudanca--achar-onde-parou"],
      blocks: [
        {
          k: "texto",
          text: "Uma correção sumiu no caminho. Começar pelo editor de quem escreveu é o mais natural e o mais lento, porque tudo ali parece certo. Comece pelo fim, onde o passageiro está, e recue uma pergunta de cada vez. Pare no primeiro “sim”: ele marca a última parada vencida, e o defeito está logo depois dela.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "O serviço responde a versão esperada? Pergunte com `curl`.",
            "O arquivo de configuração aponta para ela? Leia com `cat`. Se sim, falta reiniciar.",
            "Ela está instalada numa pasta do servidor? Liste com `ls`. Se sim, falta apontar.",
            "Existe um pacote desse número, feito com a alteração dentro? Se sim, falta instalar.",
            "A alteração foi aprovada? Se sim, falta empacotar. Se não, ela ainda espera a conferência.",
          ],
        },
        {
          k: "texto",
          text: "A quarta pergunta tem duas metades, e a segunda é fácil de esquecer. Um pacote pode ter o número certo e ter sido fechado antes de a alteração ficar pronta. Compare as horas: a do pacote precisa ser depois da hora em que a alteração foi aprovada.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "“Já está no ar” é uma opinião até alguém perguntar ao serviço",
          text: "Quem diz isso costuma estar contando o que fez, e não o que conferiu. Não é preciso desconfiar da pessoa. Faça a pergunta ao serviço e mostre a resposta: ela encerra a conversa em segundos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-versao-esta-no-ar",
            kind: "terminal",
            level: "pratica",
            title: "Que versão está no ar?",
            prompt:
              "Os passageiros dizem que a mensagem de atraso continua saindo sem o horário novo. A ficha da correção é `mudanca-322.txt`, e a Bia deixou `recado-da-bia.txt`. O serviço `aviso` atende em `http://127.0.0.1:8083`, a configuração dele é `/etc/balsa/aviso.conf` e as versões instaladas ficam em `/srv/aviso/versoes`. Investigue de trás para a frente e grave em `resposta.txt` exatamente três linhas:\n- `no-ar=` com a versão que o serviço está rodando.\n- `esperada=` com a versão que leva a correção.\n- `falta=` com uma destas palavras: `instalar`, `apontar` ou `reiniciar`.\nNão conserte nada: aqui você só investiga.",
            setup: AVISO,
            goals: [
              {
                name: "`no-ar=` traz a versão que o serviço responde",
                hint: "Nem a pasta nem o recado sabem disso. Pergunte: `curl -s http://127.0.0.1:8083/versao`.",
                check: linha("no-ar", "2\\.0\\.4"),
              },
              {
                name: "`esperada=` traz a versão que leva a correção",
                hint: "Está escrita na ficha da mudança.",
                check: linha("esperada", "2\\.1\\.0"),
              },
              {
                name: "`falta=` diz o passo que ninguém deu",
                hint: "A pasta da versão existe? O arquivo de configuração aponta para ela? O primeiro sim, vindo do fim, mostra o que falta.",
                check: linha("falta", "reiniciar"),
              },
              {
                name: "a resposta tem só as três linhas",
                hint: "Veja com `cat resposta.txt`. Para recomeçar o arquivo, use `>` na primeira linha e `>>` nas outras duas.",
                check: '[ "$(grep -c . /home/ana/resposta.txt)" = 3 ]',
              },
            ],
            solution: [
              "cat mudanca-322.txt",
              "cat recado-da-bia.txt",
              "curl -s http://127.0.0.1:8083/versao",
              "cat /etc/balsa/aviso.conf",
              "ls /srv/aviso/versoes",
              "echo no-ar=2.0.4 > resposta.txt",
              "echo esperada=2.1.0 >> resposta.txt",
              "echo falta=reiniciar >> resposta.txt",
              "cat resposta.txt",
            ],
            hints: [
              "Leia primeiro a ficha, para saber que número procurar. Depois pergunte ao serviço.",
              "O serviço não responde a esperada. O arquivo `/etc/balsa/aviso.conf` aponta para ela?",
              "Três ordens `echo` escrevem a resposta. A primeira com `>`, as outras com `>>`.",
            ],
            explain:
              "A Bia instalou, apontou e parou um passo antes do fim. O recado dela conta a parada em que achou que tinha terminado. Escrever a evidência ao lado da conclusão, como você fez, poupa a próxima pessoa de refazer a investigação.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-laudo-da-325",
    kind: "lacunas",
    lang: "texto",
    level: "desafio",
    title: "O laudo da mudança 325",
    prompt:
      "No cais, o `embarque` continua recusando passagem de criança de colo. A mudança 325 corrige isso. Você juntou estas evidências:\n- A ficha diz que a correção vai na versão 3.2.0. Foi escrita na quarta, das 14h às 15h, e aprovada às 16h.\n- O serviço, perguntado agora, responde 3.1.0.\n- O arquivo de configuração do servidor diz `VERSAO=3.1.0`.\n- A pasta do servidor tem as versões 3.0.2 e 3.1.0.\n- Na pasta comum há três pacotes: 3.0.2, 3.1.0 e 3.2.0. O último foi fechado na quarta, às 11h.\nComplete o laudo. Nas perguntas, responda sim ou não. Na última parada, use uma das seis palavras da aula: escrita, conferida, empacotada, guardada, posta no ar ou observada. No próximo passo, use um destes verbos: conferir, empacotar, instalar, apontar ou reiniciar.",
    template:
      "MUDANÇA 325\nVersão esperada: {{1}}\nVersão no ar: {{2}}\n\nO serviço responde a esperada? {{3}}\nA configuração aponta para ela? {{4}}\nEla está instalada no servidor? {{5}}\nHá pacote dela com a alteração dentro? {{6}}\nA alteração foi aprovada? {{7}}\n\nÚltima parada vencida: {{8}}\nPróximo passo: {{9}}",
    blanks: [
      { accept: ["3.2.0"] },
      { accept: ["3.1.0"] },
      { accept: ["não", "nao"], ignoreCase: true },
      { accept: ["não", "nao"], ignoreCase: true },
      { accept: ["não", "nao"], ignoreCase: true },
      { accept: ["não", "nao"], ignoreCase: true },
      { accept: ["sim"], ignoreCase: true },
      { accept: ["conferida"], ignoreCase: true },
      { accept: ["empacotar"], ignoreCase: true },
    ],
    hints: [
      "Responda as cinco perguntas na ordem em que aparecem e pare de procurar no primeiro sim.",
      "Existe um pacote chamado 3.2.0. A que horas ele foi fechado, e a que horas a correção ficou pronta?",
      "O pacote das 11h não pode ter dentro uma alteração escrita às 14h. Então a última parada vencida é anterior a ele.",
    ],
    explain:
      "Instalar aquele 3.2.0 teria sido pior que não fazer nada: o serviço passaria a responder o número certo sem a correção dentro, e a próxima investigação começaria enganada. O número da versão só ajuda quando quem fecha o pacote garante o conteúdo. Por isso, mais adiante, quem fecha pacotes é uma máquina, sempre a partir do que foi aprovado.",
  },
  recap: [
    "Uma mudança passa por seis paradas: escrita, conferida, empacotada, guardada, posta no ar e observada. Ela só termina na última.",
    "Trabalho mais espera dá o tempo total. O ganho grande costuma estar na maior espera, e só as horas anotadas mostram qual é.",
    "O arquivo conta o que deveria valer; o serviço em execução conta o que está valendo. Na dúvida, pergunte ao serviço.",
    "Lote pequeno deixa uma suspeita só e uma volta curta, e em troca pede publicar mais vezes.",
    "Correção perdida se procura do fim para o começo: o primeiro sim mostra a última parada vencida.",
  ],
};
