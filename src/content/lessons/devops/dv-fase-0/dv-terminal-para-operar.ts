import type { Lesson, ShellSetup } from "@/domain/lesson";

const CAIS: ShellSetup = {
  files: {
    "/home/ana/treino/norte/mapa-antigo.txt": "mapa de um cais que fechou\n",
    "/home/ana/treino/norte/horarios.txt": "primeira balsa 5h\núltima balsa 23h\n",
    "/home/ana/treino/sul/horarios.txt": "primeira balsa 5h30\núltima balsa 22h30\n",
    "/home/ana/treino/sul/.guardado/mapa.txt": "mapa do cais sul\n",
  },
};

/** O roteiro conta os cais abertos e escreve o ambiente que recebeu de quem o chamou. */
const ROTEIRO: ShellSetup = {
  cwd: "/home/ana/embarque",
  files: {
    "/home/ana/embarque/cais.txt": "norte aberto\nsul fechado\nponte aberto\nilha aberto\n",
    "/home/ana/embarque/conferir.sh": `#!/bin/bash
cd /home/ana/embarque || exit 1
abertos=$(grep -c 'aberto$' cais.txt)
echo "ambiente \${AMBIENTE:-desconhecido}, cais abertos: $abertos" > conferencia.txt
`,
  },
};

const PACOTE: ShellSetup = {
  files: {
    "/home/ana/embarque/app/index.html": "embarque no cais\n",
    "/home/ana/embarque/app/regras.txt": "limite 40\n",
    "/home/ana/embarque/app/.env": "CHAVE=troque-esta\n",
    "/home/ana/embarque/notas.txt": "rascunho: ligar para o cais sul\n",
    "/home/ana/embarque/registro.log":
      "INFO cais norte aberto\nERRO leitor do cais sul sem resposta\nAVISO mais um ERRO e o leitor será trocado\nINFO erro de digitação do operador, corrigido\nERRO passagem ilegível na rampa 2\nINFO turno encerrado\nERRO leitor do cais sul sem resposta\n",
  },
};

export const lesson: Lesson = {
  topicId: "dv-terminal-para-operar",
  opening:
    "O Leo precisava esvaziar uma pasta velha do servidor. Digitou `cd /srv/velho`, Enter, e `rm -r *`, Enter. A primeira ordem respondeu alguma coisa em inglês que ele não leu. A segunda ficou calada, como quem fez o que foi pedido. E fez: apagou tudo na pasta em que ele estava, que não era `/srv/velho`. Que duas perguntas, feitas antes, teriam evitado isso?",
  goal: "No fim você se localiza em qualquer terminal, conta falhas num registro sem contar o que não é falha, lê o código de saída de uma ordem e monta um pacote sem levar junto o arquivo de segredos.",
  chapters: [
    {
      id: "uma-maquina-para-errar",
      title: "Uma máquina para errar",
      covers: [
        "dv-terminal-para-operar--uma-maquina-para-errar",
        "dv-terminal-para-operar--onde-estou",
      ],
      blocks: [
        {
          k: "texto",
          text: "Servidor costuma não ter tela nem mouse. Quem cuida dele escreve ordens num terminal e lê as respostas. O sistema mais comum ali é o Linux, e você precisa de um para treinar sem medo. Os exercícios daqui rodam numa máquina simulada; para o desafio do tópico, monte a sua:",
        },
        {
          k: "tabela",
          caption: "Um Ubuntu de treino, conforme o computador que você tem",
          head: ["Você usa", "O que fazer"],
          rows: [
            [
              "Windows",
              "Abra o PowerShell como administrador, rode `wsl --install`, reinicie e abra o Ubuntu. Ele pede um nome de usuário e uma senha novos, só desse Linux: anote os dois",
            ],
            [
              "macOS",
              "Instale o Multipass e rode `multipass launch --name balsa`, depois `multipass shell balsa`",
            ],
            ["Linux", "Use o próprio sistema, ou uma máquina virtual se tiver receio"],
          ],
        },
        {
          k: "texto",
          text: "Com o terminal aberto, um texto espera por você. É o prompt. Em `ana@balsa:~$` ele diz três coisas: quem você é (`ana`), em que máquina está (`balsa`) e em que pasta (`~`, o apelido da sua pasta pessoal). Aqui no site a máquina se chama `lab`. O terminal está sempre em alguma pasta, e é dela que partem os nomes que você digita.",
        },
        {
          k: "terminal",
          title: "Onde estou e o que há em volta",
          lines: [
            { cmd: "pwd" },
            { out: "/home/ana" },
            { cmd: "ls" },
            { out: "treino" },
            { cmd: "cd treino/sul" },
            { cmd: "ls" },
            { out: "horarios.txt" },
            { cmd: "ls -A" },
            { out: ".guardado  horarios.txt" },
            { cmd: "cd .." },
            { cmd: "pwd" },
            { out: "/home/ana/treino" },
          ],
        },
        {
          k: "lista",
          items: [
            "`pwd` escreve a pasta em que você está, com o endereço completo.",
            "`ls` lista o que há nela. Nome que começa com ponto fica escondido: `ls -A` mostra também esses.",
            "`cd sul` entra numa pasta, `cd ..` sobe um nível e `cd` sozinho volta para casa.",
            "A tecla Tab completa o nome que você começou a digitar. Se ela não completa, o nome não existe ali, ou há mais de um que começa igual: aperte Tab duas vezes para ver a lista.",
          ],
        },
        {
          k: "texto",
          text: "Repare no `cd treino/sul`: nenhuma resposta. O sucesso no terminal costuma ser silencioso, e quem está começando estranha. Quem avisa que você mudou de lugar é o prompt, que passa a mostrar `~/treino/sul`. Um endereço que começa com barra, como `/srv/fila`, vale a partir da raiz da máquina e funciona de qualquer lugar. Sem a barra, ele é lido a partir da pasta em que você está.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-mora-o-mapa",
            kind: "terminal",
            level: "aquecimento",
            title: "Onde mora o mapa?",
            prompt:
              "Dentro de `treino` há um arquivo chamado `mapa.txt`. Ele não aparece de primeira.\n- Ache a pasta em que ele está.\n- Grave o endereço completo dessa pasta, como o `pwd` escreve, no arquivo `onde.txt` da sua pasta pessoal.\nDe qualquer lugar, `~/onde.txt` aponta para a sua pasta pessoal.",
            setup: CAIS,
            goals: [
              {
                name: "`onde.txt` traz o endereço completo da pasta do mapa",
                hint: "Entre na pasta com `cd` e rode `pwd > ~/onde.txt`. O endereço começa com `/home`, e o nome do arquivo não entra nele.",
                check:
                  '[ "$(sed "s:/*[[:space:]]*$::" /home/ana/onde.txt)" = /home/ana/treino/sul/.guardado ]',
              },
              {
                name: "o mapa continua onde estava",
                hint: "É só para achar, sem mover. Traga o arquivo de volta com `mv`, ou recomece.",
                check: "grep -q 'cais sul' /home/ana/treino/sul/.guardado/mapa.txt",
              },
            ],
            solution: [
              "ls treino",
              "ls -A treino/norte",
              "cd treino/sul",
              "ls -A",
              "cd .guardado",
              "ls",
              "pwd > ~/onde.txt",
              "cat ~/onde.txt",
            ],
            hints: [
              "Olhe uma pasta por vez com `ls -A`. O `ls` comum esconde o que você procura.",
              "A pasta escondida fica dentro de `treino/sul`. Entre nela com `cd`.",
              "Já dentro dela: `pwd > ~/onde.txt`.",
            ],
            explain:
              "`mapa-antigo.txt` estava ali para confundir: nome parecido não é o mesmo arquivo. E nomes com ponto na frente não são secretos, só ficam fora da lista comum. É assim que um arquivo de senhas passa despercebido, e isso volta no fim da aula.",
          },
        },
      ],
    },
    {
      id: "ler-e-escrever",
      title: "Ler não muda nada, escrever muda",
      covers: [
        "dv-terminal-para-operar--ler-sem-alterar",
        "dv-terminal-para-operar--criar-e-editar",
      ],
      blocks: [
        {
          k: "texto",
          text: "Ler nunca estraga, então leia antes de mexer. `cat arquivo` despeja o conteúdo inteiro, o que serve para arquivo curto. `less arquivo` abre em páginas: barra de espaço avança, `/` busca uma palavra e `q` sai. `tail -n 20 arquivo` mostra as vinte últimas linhas. Com `tail -f` ele fica parado esperando linhas novas, e parece travado. Ctrl+C interrompe esse e qualquer outro comando que não devolve o prompt.",
        },
        {
          k: "texto",
          text: "Para criar, comece pela pasta: `mkdir -p treino/app` faz `treino` e `app` de uma vez, e não reclama do que já existir. Para escrever um arquivo, há dois caminhos. O `nano nota.txt` abre um editor dentro do próprio terminal: digite, salve com Ctrl+O e Enter, saia com Ctrl+X. O outro é o `echo` com um sinal de maior.",
        },
        {
          k: "comparacao",
          left: {
            title: "Um sinal: começa de novo",
            verdict: "neutro",
            text: "Apaga o que havia e grava só esta linha.",
            code: { lang: "bash", code: "echo 'limite 40' > regras.txt" },
          },
          right: {
            title: "Dois sinais: continua",
            verdict: "neutro",
            text: "Põe a linha no fim e preserva o resto.",
            code: { lang: "bash", code: "echo 'limite 60' >> regras.txt" },
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-ficou-no-arquivo",
            kind: "prever",
            lang: "bash",
            level: "aquecimento",
            title: "O que ficou no arquivo?",
            prompt:
              "O arquivo `cais.txt` não existia. Estas cinco ordens foram digitadas em sequência. Escreva o que a última mostra na tela.",
            code: "echo 'cais norte' > cais.txt\necho 'cais sul' >> cais.txt\necho 'cais novo' > cais.txt\necho 'cais da ponte' >> cais.txt\ncat cais.txt",
            accept: ["cais novo\ncais da ponte"],
            hints: [
              "Anote o conteúdo do arquivo depois de cada linha.",
              "A terceira ordem tem um sinal só. O que acontece com as duas linhas que estavam lá?",
            ],
            explain:
              "Norte e sul sumiram sem aviso na terceira ordem. Num arquivo de configuração com trinta linhas o estrago é o mesmo, e não há lixeira. Na dúvida, abra com o `nano`: nele você vê o que está lá antes de salvar.",
          },
        },
      ],
    },
    {
      id: "ensaie-antes-de-apagar",
      title: "Ensaie antes de apagar",
      covers: ["dv-terminal-para-operar--copiar-mover-apagar"],
      blocks: [
        {
          k: "texto",
          text: "`cp -r app copia` copia a pasta `app` com tudo dentro; o `-r` é o que faz o `cp` aceitar pasta. `mv antigo novo` renomeia, ou move se o segundo nome for uma pasta. `rm arquivo` apaga, e apagado aqui é apagado: não existe lixeira. Em `cp` e `mv`, a opção `-i` pergunta antes de gravar por cima de algo.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O destino já existe?",
          text: "Se a pasta `pacote` não existe, `cp -r app pacote` cria `pacote` com o conteúdo de `app`. Se ela já existe, o mesmo comando põe `app` dentro dela, e o resultado é `pacote/app`. Uma ordem, dois resultados. Olhe com `ls` antes e depois.",
        },
        {
          k: "texto",
          text: "O asterisco vale por qualquer pedaço de nome. Quem o troca pelos nomes é o terminal, antes de chamar o comando. Então dá para ensaiar: rode `ls *.txt`, leia a lista e só depois rode `rm *.txt`. O que o `ls` mostrou é o que o `rm` vai apagar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-asterisco-vira-lista",
            kind: "prever",
            lang: "bash",
            level: "pratica",
            title: "O asterisco vira lista",
            prompt:
              "Este é o conteúdo da pasta. Você quer apagar com `rm *.txt` e ensaia antes. O que a segunda ordem mostra? Escreva os nomes na mesma linha, separados por espaço.",
            code: "$ ls\nnotas.txt  notas.txt.bak  regras.txt  registro.log  txt-velho\n$ ls *.txt",
            accept: ["notas.txt  regras.txt", "notas.txt regras.txt", "notas.txt\nregras.txt"],
            hints: [
              "O asterisco cobre qualquer começo. O que vem depois dele precisa ser o final do nome.",
              "`notas.txt.bak` termina com `.txt`?",
            ],
            explain:
              "O ensaio também mostra o que vai sobrar: a cópia `.bak` continua na pasta depois do `rm`. Se o asterisco estiver sozinho, em `rm *`, a lista é a pasta inteira, e aí o ensaio vale em dobro.",
          },
        },
      ],
    },
    {
      id: "procurar-no-registro",
      title: "Procurar no registro",
      covers: [
        "dv-terminal-para-operar--buscar-no-registro",
        "dv-terminal-para-operar--encadear-e-guardar",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um serviço anota o que acontece com ele num arquivo chamado registro, ou log, uma linha por fato. `grep 'ERRO' registro.log` mostra só as linhas que têm essa palavra. Três opções ajudam: `-c` conta em vez de mostrar, `-n` numera e `-i` ignora a diferença entre maiúscula e minúscula.",
        },
        {
          k: "terminal",
          title: "Duas falhas, e o grep conta quatro",
          lines: [
            { cmd: "cat registro.log" },
            {
              out: "INFO cais norte aberto\nERRO sem vaga no convés\nINFO erro de digitação do operador, corrigido\nERRO cais sul fechado\nINFO nenhum ERRO na conferência das 9h",
            },
            { cmd: "grep -ci 'erro' registro.log" },
            { out: "4" },
            { cmd: "grep -c '^ERRO' registro.log" },
            { out: "2" },
          ],
        },
        {
          k: "texto",
          text: "A palavra solta aparece até na linha que diz que não houve erro. Neste registro, a falha é a linha que começa com `ERRO`. O sinal `^` quer dizer “no começo da linha”, e com ele a conta sai certa. Antes de contar qualquer coisa num registro novo, leia umas dez linhas para saber como aquele programa escreve as falhas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-contas-do-mesmo-registro",
            kind: "prever",
            lang: "bash",
            level: "pratica",
            title: "Três contas do mesmo registro",
            prompt:
              "Leia o registro e escreva o que cada uma das três ordens responde, um número por linha.",
            code: "$ cat fila.log\nERRO tempo esgotado ao chamar o bilhete\nINFO pessoa 81 liberada\nAVISO dois ERRO seguidos, vou esperar\nERRO tempo esgotado ao chamar o bilhete\nINFO erro 0 na última hora\nINFO pessoa 82 liberada\n\n$ grep -c 'ERRO' fila.log\n$ grep -ci 'erro' fila.log\n$ grep -c '^ERRO' fila.log",
            accept: ["3\n4\n2"],
            hints: [
              "A primeira conta linhas com `ERRO` em maiúsculas, em qualquer lugar da linha.",
              "A segunda aceita também minúsculas. A terceira só aceita a palavra no começo.",
            ],
            explain:
              "Três números para o mesmo dia, e só o último responde quantas falhas houve. Quem levar o 4 para a reunião vai dizer que a `fila` falhou o dobro do que falhou.",
          },
        },
        {
          k: "texto",
          text: "Comandos se encaixam. A barra em pé, `|`, passa a resposta de um para o seguinte: em `ls | wc -l`, o `wc -l` conta as linhas que o `ls` escreveu. E o sinal `>` você já conhece. Falta um detalhe: a resposta e a reclamação saem por canais diferentes. `ls nada > lista.txt` ainda mostra o erro na tela, porque o `>` só pega a resposta. Para guardar as reclamações, `2>`: `ls nada > lista.txt 2> falhas.txt`.",
        },
        {
          k: "diagrama",
          caption: "Um comando tem duas saídas. Sem `>` nem `2>`, as duas vão para a tela",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "comando", label: "ls app nada", accent: true },
              { id: "resposta", label: "resposta", hint: ">" },
              { id: "erro", label: "reclamação", hint: "2>" },
              { id: "lista", label: "lista.txt" },
              { id: "falhas", label: "falhas.txt" },
            ],
            edges: [
              { from: "comando", to: "resposta" },
              { from: "comando", to: "erro" },
              { from: "resposta", to: "lista" },
              { from: "erro", to: "falhas" },
            ],
          },
        },
        {
          k: "texto",
          text: "Separar os canais evita um defeito chato: uma reclamação no meio de um arquivo que outro programa vai ler como se fosse dado. Se a lista de versões ganhar uma linha `ls: cannot access`, quem conta linhas vai achar que há uma versão a mais.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cada-coisa-no-seu-canal",
            kind: "lacunas",
            lang: "bash",
            level: "pratica",
            title: "Cada coisa no seu canal",
            prompt:
              "Complete com o sinal que falta em cada linha. `date` é um comando que escreve a data e a hora.",
            template:
              "# quantos itens há em pacotes?\nls pacotes {{1}} wc -l\n\n# a lista vai para um arquivo novo; as reclamações, para outro\nls pacotes extras {{2}} lista.txt {{3}} reclamacoes.txt\n\n# a data entra no fim da lista, sem apagar o que já está lá\ndate {{4}} lista.txt",
            blanks: [
              { accept: ["|"] },
              { accept: [">", "1>"] },
              { accept: ["2>", "2>>"] },
              { accept: [">>", "1>>"] },
            ],
            hints: [
              "A primeira liga dois comandos. As outras mandam texto para um arquivo.",
              "O canal das reclamações leva um número antes do sinal.",
            ],
            explain:
              "Com um sinal só na última linha, a data teria apagado a lista inteira, e nenhum aviso apareceria. Dá para confiar no `>>` quando o arquivo cresce ao longo do dia, como um registro.",
          },
        },
      ],
    },
    {
      id: "o-numero-que-fica-calado",
      title: "O número que fica calado",
      covers: [
        "dv-terminal-para-operar--codigo-de-saida",
        "dv-terminal-para-operar--parar-se-falhou",
      ],
      blocks: [
        {
          k: "texto",
          text: "Todo comando termina devolvendo um número, o código de saída. Zero quer dizer que deu certo. Qualquer outro, que não. Ele não aparece sozinho: leia com `echo $?` logo em seguida, porque o próximo comando já o troca pelo dele.",
        },
        {
          k: "terminal",
          title: "Três finais diferentes",
          lines: [
            { cmd: "grep -c '^ERRO' registro.log" },
            { out: "2" },
            { cmd: "echo $?" },
            { out: "0" },
            { cmd: "gerp ERRO registro.log" },
            { out: "-bash: gerp: command not found" },
            { cmd: "echo $?" },
            { out: "127" },
            { cmd: "grep 'INCENDIO' registro.log" },
            { cmd: "echo $?" },
            { out: "1" },
          ],
        },
        {
          k: "texto",
          text: "O 127 vem do próprio terminal e quer dizer “não achei esse comando”: costuma ser letra trocada. Os outros números quem define é cada programa. No `grep`, 1 quer dizer que nenhuma linha combinou e 2, que houve problema de verdade, como um arquivo que não existe. Se você procurava incêndio, 1 é a melhor resposta do dia.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-um-do-grep",
            kind: "quiz",
            level: "aquecimento",
            title: "O um do grep",
            prompt:
              "Você roda `grep '^ERRO' /var/log/embarque.log`. Nada aparece na tela, e `echo $?` responde 2. O que dá para afirmar?",
            options: [
              {
                text: "O `embarque` não teve falha nenhuma, porque nenhuma linha apareceu",
                correct: false,
                feedback:
                  "Essa seria a leitura do 1, linha não encontrada. O 2 diz que o `grep` nem conseguiu procurar direito.",
              },
              {
                text: "A procura não aconteceu como devia; falta descobrir por quê",
                correct: true,
                feedback:
                  "No `grep`, 2 é problema na leitura: arquivo que não existe ou sem permissão. Sobre as falhas do `embarque` você ainda não sabe nada.",
              },
              {
                text: "Houve duas falhas no registro, e o número é a quantidade delas",
                correct: false,
                feedback:
                  "O código de saída não conta linhas. Quem conta é o `grep -c`, e a conta aparece na tela.",
              },
              {
                text: "O `grep` não está instalado nesta máquina, e por isso ficou calado",
                correct: false,
                feedback: "Comando que não existe devolve 127 e uma mensagem, `command not found`.",
              },
            ],
            hints: ["Compare o 1 e o 2 na explicação do `grep`, logo acima."],
            explain:
              "A tela vazia engana porque é igual nos dois casos. Faltou a mensagem, que pode ter ido para um arquivo com `2>`. O número desfaz a dúvida, e é por ele que um roteiro automático decide se segue ou para.",
          },
        },
        {
          k: "texto",
          text: "Dá para usar o código sem olhar para ele. Entre dois comandos, `&&` só roda o segundo se o primeiro deu certo. `||` faz o contrário: só roda se falhou. É a proteção que faltou ao Leo.",
        },
        {
          k: "terminal",
          title: "A pasta não existe, e desta vez nada se perde",
          lines: [
            { cmd: "cd /srv/velho && ls" },
            { out: "-bash: cd: /srv/velho: No such file or directory" },
            { cmd: "cd /srv/velho || echo 'pare: a pasta não existe'" },
            {
              out: "-bash: cd: /srv/velho: No such file or directory\npare: a pasta não existe",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-linha-que-apaga-demais",
            kind: "achar-linha",
            lang: "bash",
            level: "pratica",
            title: "A linha que apaga demais",
            prompt:
              "Este roteiro limpa registros antigos toda noite. As ordens rodam uma depois da outra, mesmo que alguma falhe. Do `aviso` só podem sair os `.tmp`. Um dia renomearam `/srv/fila/registros`, e na manhã seguinte tinham sumido os `.antigo` do `aviso`. Marque a única linha que apagou o que não devia.",
            code: "cd /srv/bilhete/registros && rm ./*.antigo\ncd /srv/embarque/registros && rm ./*.antigo\ncd /srv/aviso/registros || exit 1\nrm ./*.tmp\ncd /srv/fila/registros\nrm ./*.antigo\necho 'limpeza terminada'",
            lines: [6],
            hints: [
              "Em cada par de ordens, pergunte: se o `cd` falhar, a seguinte ainda roda?",
              "`exit 1` encerra o roteiro ali mesmo. Que par não tem `&&` nem essa saída?",
            ],
            explain:
              "Quando o `cd` da linha 5 falhou, o roteiro continuou dentro de `/srv/aviso/registros`, e a linha 6 apagou ali o que era para apagar na `fila`. As linhas 3 e 4 têm o mesmo formato e são seguras, por causa do `|| exit 1`. Repare também no fim: “limpeza terminada” saiu do mesmo jeito.",
          },
        },
      ],
    },
    {
      id: "quem-pode-o-que",
      title: "Quem pode o quê",
      covers: [
        "dv-terminal-para-operar--permissao-e-sudo",
        "dv-terminal-para-operar--variavel-de-ambiente",
      ],
      blocks: [
        {
          k: "texto",
          text: "`ls -l` mostra a ficha de cada arquivo. Começa com dez sinais, como em `-rw-r--r--`. O primeiro diz o tipo. Depois vêm três trios: o do dono, o do grupo dele e o de todos os outros. `r` é ler, `w` é gravar, `x` é executar, e traço é “não pode”. Quando aparece `Permission denied`, falta uma dessas letras para você.",
        },
        {
          k: "tabela",
          caption: "Como ler `-rwxr-x---`, de um arquivo da `ana` e do grupo `cais`",
          head: ["Pedaço", "De quem fala", "O que permite"],
          rows: [
            ["`-`", "Do tipo", "É um arquivo. Uma pasta teria `d` ali"],
            ["`rwx`", "Da `ana`, a dona", "Ler, gravar e executar"],
            ["`r-x`", "De quem é do grupo `cais`", "Ler e executar, sem gravar"],
            ["`---`", "De todos os outros", "Nada"],
          ],
        },
        {
          k: "terminal",
          title: "Um roteiro que ainda não pode ser executado",
          lines: [
            { cmd: "ls -l roteiro.sh" },
            { out: "-rw-r--r-- 1 ana ana 20 Mar  9 18:32 roteiro.sh" },
            { cmd: "./roteiro.sh" },
            { out: "-bash: ./roteiro.sh: Permission denied" },
            { cmd: "echo $?" },
            { out: "126" },
            { cmd: "chmod u+x roteiro.sh" },
            { cmd: "./roteiro.sh" },
            { out: "oi" },
          ],
        },
        {
          k: "texto",
          text: "`chmod u+x` dá ao dono (`u`) a letra `x`. O `./` na frente quer dizer “o que está nesta pasta”. Sem ele, o terminal procura só entre os comandos instalados e responde `command not found`, com o arquivo bem à sua frente. Assim os dois códigos contam histórias diferentes: 127, não achei; 126, achei e não posso executar.",
        },
        {
          k: "texto",
          text: "`sudo comando` roda aquela ordem como administrador, que pode tudo. Se ele pedir a sua senha, a tela mostra asteriscos ou nada enquanto você digita, e isso é normal. Use quando o passo precisa, como gravar em `/etc`. Para calar um erro que você não entendeu, ele só faz o engano atingir a máquina inteira.",
        },
        {
          k: "texto",
          text: 'Um programa também pode se comportar diferente por causa de uma variável de ambiente: um valor com nome que o terminal entrega aos programas que inicia. `export AMBIENTE=teste` cria, e `echo "$AMBIENTE"` mostra. Sem o `export`, o valor fica só no terminal, e o programa que você chamar não o recebe. Fechou a janela, ela some. “Na minha máquina funciona” às vezes é uma variável que ninguém anotou.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-roteiro-que-nao-roda",
            kind: "terminal",
            level: "pratica",
            title: "O roteiro que não roda",
            prompt:
              "Você está em `~/embarque`. O roteiro `conferir.sh` conta os cais abertos e grava o resultado em `conferencia.txt`, junto do nome do ambiente que recebeu. Hoje ele responde `Permission denied`.\n- Dê a você, a dona do arquivo, a permissão de executar. Ninguém além de você pode ganhar a de gravar.\n- Crie a variável `AMBIENTE` com o valor `teste`, de um jeito que qualquer programa aberto depois a receba.\n- Execute o roteiro.\nNão mude o conteúdo dele.",
            setup: ROTEIRO,
            goals: [
              {
                name: "você pode executar o roteiro, e só você pode gravar nele",
                hint: "`chmod u+x conferir.sh`. Se você usou `777`, qualquer conta da máquina pode trocar o roteiro: volte com `chmod 744 conferir.sh`.",
                check:
                  "f=/home/ana/embarque/conferir.sh; runuser -u ana -- test -x $f && stat -c %A $f | grep -qE '^-..x.-..-.$'",
              },
              {
                name: "`AMBIENTE` vale `teste` e é entregue aos programas",
                hint: '`echo "$AMBIENTE"` mostra o valor, mas não diz se ele é entregue. Quem faz a entrega é o `export`.',
                check: 'lab exported AMBIENTE && [ "$(lab var AMBIENTE)" = teste ]',
              },
              {
                name: "`conferencia.txt` foi escrito pelo roteiro, no ambiente `teste`",
                hint: "Veja com `cat conferencia.txt`. Se diz `desconhecido`, o roteiro rodou antes do `export`: execute de novo.",
                check:
                  "cd /home/ana/embarque && f=$(cat conferencia.txt) && [ \"$f\" = 'ambiente teste, cais abertos: 3' ]",
              },
              {
                name: "o conteúdo do roteiro não mudou",
                hint: "Recomece o exercício: o conserto está na permissão e na variável.",
                check:
                  "f=/home/ana/embarque/conferir.sh; [ \"$(wc -l < $f)\" = 4 ] && grep -q 'AMBIENTE:-desconhecido' $f && grep -q '^abertos=.*grep -c' $f",
              },
            ],
            solution: [
              "ls -l conferir.sh",
              "chmod u+x conferir.sh",
              "export AMBIENTE=teste",
              "./conferir.sh",
              "cat conferencia.txt",
            ],
            hints: [
              "São três passos: a permissão, a variável e a execução com `./`.",
              "`chmod u+x conferir.sh`, depois `export AMBIENTE=teste`.",
              "Por fim, `./conferir.sh`. Ele fica calado: o resultado foi para o arquivo.",
            ],
            explain:
              "Com `sudo ./conferir.sh` o roteiro rodaria até sem variável, e escreveria `desconhecido`: o `sudo` entrega um ambiente limpo ao programa. É uma surpresa comum em publicação, e ela volta quando você escrever o seu próprio roteiro.",
          },
        },
      ],
    },
    {
      id: "outra-maquina",
      title: "Em outra máquina, e com outra pergunta",
      covers: ["dv-terminal-para-operar--outra-maquina", "dv-terminal-para-operar--pedir-ajuda"],
      blocks: [
        {
          k: "texto",
          text: "O servidor fica longe. `ssh ana@endereco` abre um terminal nele, com a conversa cifrada, e `exit` traz você de volta. Na primeira visita ele mostra a impressão digital do servidor, um código que identifica aquela máquina, e pergunta se você confia. Confira esse código com quem cuida do servidor: responder “sim” por hábito é confiar em quem quer que tenha atendido.",
        },
        {
          k: "pense",
          question:
            "Você está com duas janelas do mesmo tamanho e da mesma cor. Numa delas digitou `rm ./*.log` e já está com o dedo no Enter quando o telefone toca. Cinco minutos depois, o que você faz antes de apertar?",
          answer:
            "Apaga a linha com Ctrl+C e recomeça pelas perguntas: `hostname`, `pwd` e `ls ./*.log`. Leva dez segundos. Confiar na lembrança de cinco minutos atrás é o caminho mais curto para limpar o servidor errado. Muita gente dá cores diferentes às janelas, e ainda assim pergunta.",
        },
        {
          k: "texto",
          text: "Duas janelas abertas, uma na máquina de teste e outra no servidor de verdade, são iguais. Por isso, antes de qualquer ordem que altere algo, rode `hostname`, que diz o nome da máquina, e `pwd`. São as duas perguntas da abertura: em que máquina estou, em que pasta estou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "faxina-no-servidor-certo",
            kind: "ordenar",
            level: "pratica",
            title: "Faxina no servidor certo",
            prompt:
              "Você vai apagar os arquivos `.antigo` de `/srv/fila/registros` no servidor `cais-2`. A primeira coisa a fazer ao chegar é confirmar a máquina, e nada se apaga sem ensaio. Arrume as ordens, da primeira à última.",
            code: true,
            items: [
              "ssh ana@cais-2",
              "hostname",
              "cd /srv/fila/registros && pwd",
              "ls ./*.antigo",
              "rm ./*.antigo",
              "echo $?",
              "exit",
            ],
            hints: [
              "Primeiro entrar, depois confirmar onde está: a máquina e, em seguida, a pasta.",
              "O `ls` com o mesmo asterisco é o ensaio do `rm`. O `echo $?` só fala do comando imediatamente anterior.",
            ],
            explain:
              "Metade das ordens só lê. Parece lento até o dia em que o `hostname` responde o nome errado. O `echo $?` vem colado no `rm` porque qualquer comando no meio já trocaria o número.",
          },
        },
        {
          k: "texto",
          text: "Ninguém decora as opções. `grep --help` resume, e `man grep` abre o manual completo, que se lê com as teclas do `less`. `cd` é diferente: ele faz parte do shell, o programa que lê o que você digita, e responde a `help cd`. Achou na internet uma linha com uma opção que você não conhece? Procure a opção no manual antes de colar, principalmente se a linha começa com `sudo`.",
        },
      ],
    },
  ],
  challenge: {
    id: "so-o-que-viaja",
    kind: "terminal",
    level: "desafio",
    title: "Só o que viaja",
    prompt:
      "Em `~/embarque` está o programa que o Leo quer levar para o servidor, na pasta `app`. Em volta dele há coisas que não podem viajar: o rascunho `notas.txt`, o registro e um arquivo `.env`, que guarda uma chave.\n- Monte `~/pacote` com a pasta `app` dentro, e nela só os dois arquivos do programa, `index.html` e `regras.txt`.\n- Grave em `~/falhas.txt` só o número de falhas do `registro.log`. Falha é a linha que começa com `ERRO`.\n- A pasta `~/embarque` termina exatamente como começou.",
    setup: PACOTE,
    goals: [
      {
        name: "o pacote leva só os dois arquivos do programa",
        hint: "Liste com `ls -A pacote` e com `ls -A pacote/app`. O `ls` comum esconde justamente o que não podia ir.",
        check:
          "cd /home/ana/pacote && [ \"$(find . -type f | sort | tr '\\n' ' ')\" = './app/index.html ./app/regras.txt ' ] && grep -q 'embarque no cais' app/index.html && grep -q 'limite 40' app/regras.txt",
      },
      {
        name: "`falhas.txt` conta só as falhas de verdade",
        hint: "Leia o registro com `cat`. Há linhas com a palavra que não são falha: o que as diferencia é o lugar da palavra na linha.",
        check: '[ "$(tr -d " \\t\\r" < /home/ana/falhas.txt)" = 3 ]',
      },
      {
        name: "a pasta original está inteira",
        hint: "Copie com `cp`, sem mover com `mv`, e confira em qual das duas pastas você está apagando. Se algo sumiu do original, recomece.",
        check:
          "cd /home/ana/embarque && [ \"$(find . -type f | sort | tr '\\n' ' ')\" = './app/.env ./app/index.html ./app/regras.txt ./notas.txt ./registro.log ' ] && grep -q CHAVE app/.env && [ \"$(wc -l < registro.log)\" = 7 ]",
      },
    ],
    solution: [
      "ls -A embarque",
      "ls -A embarque/app",
      "mkdir pacote",
      "cp -r embarque/app pacote/",
      "ls -A pacote/app",
      "rm pacote/app/.env",
      "ls -A pacote/app",
      "grep -c '^ERRO' embarque/registro.log > falhas.txt",
      "cat falhas.txt",
    ],
    hints: [
      "Antes de copiar, olhe a pasta `app` com `ls -A`. O `.env` está dentro dela.",
      "Copie a pasta inteira e retire o que sobrou da cópia, ou copie só os dois arquivos.",
      "Para a contagem: `grep -c '^ERRO' embarque/registro.log > falhas.txt`.",
    ],
    explain:
      "O `cp -r` levou o `.env` sem dizer nada, e o `ls` comum confirmaria que estava tudo certo. É um jeito comum de uma chave chegar aonde não devia. Escolher o que entra é mais seguro que lembrar do que tirar: no próximo pacote, copie arquivo por arquivo do que o programa precisa.",
  },
  recap: [
    "Antes de alterar qualquer coisa, duas perguntas: em que máquina (`hostname`) e em que pasta (`pwd`).",
    "Um sinal `>` apaga e recomeça o arquivo; dois, `>>`, acrescentam no fim.",
    "Ensaie com `ls` o que vai para o `rm`: a lista que aparece é a que será apagada.",
    "Código de saída 0 é sucesso, 127 é comando não achado e 126 é arquivo sem permissão de executar. O resto depende do programa.",
    "`cd pasta && comando` impede o segundo de rodar no lugar errado quando o primeiro falha.",
    "`ls -A` mostra os nomes que começam com ponto, e é entre eles que moram os arquivos de segredo.",
  ],
};
