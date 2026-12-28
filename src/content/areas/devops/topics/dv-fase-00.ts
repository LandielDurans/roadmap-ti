import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DV_FASE_00: Topic[] = [
  defineTopic("dv-caminho-da-mudanca", {
    summary:
      "O percurso de uma correção desde o arquivo de quem escreveu até o celular de quem compra passagem: as paradas, quem espera quem e por que a pasta do servidor pode mostrar uma versão enquanto o programa responde outra.",
    why: "“Já corrigi” e “já está valendo” são frases diferentes, e muita confusão nasce entre as duas. A correção pode estar pronta e parada: esperando revisão, dentro de um pacote que ninguém instalou, ou numa pasta do servidor que o programa ainda não leu. Quem conhece as paradas pergunta “onde ela está agora?” e acha a resposta em minutos. O trabalho de DevOps é encurtar esse caminho e torná-lo confiável, sem depender da memória de uma pessoa.",
    subtopics: [
      {
        id: "dv-caminho-da-mudanca--empresa-de-balsas",
        text: "O caso que acompanha a área toda é uma empresa de balsas inventada, com números inventados. Ela tem quatro programas: `bilhete` vende a passagem, `fila` organiza a espera virtual quando há gente demais, `embarque` confere a passagem no cais e `aviso` manda mensagem de atraso. Cada um é um serviço: um programa que fica ligado esperando pedidos",
      },
      {
        id: "dv-caminho-da-mudanca--seis-paradas",
        text: "Uma mudança passa por seis paradas: escrita (alguém altera um arquivo), conferida (outra pessoa ou uma máquina olha), empacotada (os arquivos viram um pacote com número de versão), guardada (o pacote fica num lugar comum), posta no ar (instalada no servidor, o computador que atende o público, e ligada) e observada (alguém confirma que quem usa recebeu)",
      },
      {
        id: "dv-caminho-da-mudanca--trabalho-e-espera",
        text: "Marque a hora de entrada e de saída de cada parada e separe trabalho de espera. Uma correção de duas horas pode levar cinco dias, e então escrever mais depressa não muda nada: o ganho está em tirar a fila da revisão ou da publicação. Sem as horas anotadas, a equipe costuma culpar a parada que mais incomoda, e não a que mais demora",
      },
      {
        id: "dv-caminho-da-mudanca--pasta-e-programa",
        text: "A pasta e o programa podem discordar. Um programa costuma ler a configuração quando começa e guardar na memória o que leu. Se alguém troca o número da versão no arquivo e não reinicia, a pasta diz 1.4.0 e o serviço segue respondendo 1.3.2. Para saber o que está valendo, pergunte ao serviço em execução; o arquivo só conta o que deveria valer",
      },
      {
        id: "dv-caminho-da-mudanca--lote-grande",
        text: "Lote é o conjunto de mudanças que vai junto. Publicar trinta de uma vez parece econômico, mas, se algo quebra, há trinta suspeitas, e voltar tira as vinte e nove boas do ar. Publicar uma por vez reduz a investigação a uma suspeita e faz da volta um passo pequeno. O preço é publicar mais vezes, e por isso o caminho precisa ficar barato antes",
      },
      {
        id: "dv-caminho-da-mudanca--observada-e-parte",
        text: "A mudança só termina quando alguém confere o efeito: o serviço responde a versão nova, o erro que motivou o pedido sumiu e nenhum outro apareceu. Combine antes o sinal a olhar e por quanto tempo. “Publiquei e fui embora” deixa para o cliente a tarefa de avisar",
      },
      {
        id: "dv-caminho-da-mudanca--quem-faz-o-que",
        text: "Desenvolvimento escreve o que o programa faz. Administração de sistemas cuida da máquina: atualização, disco, contas. Redes cuida do caminho até ela. DevOps é o modo de juntar essas partes para a mudança andar e o serviço aguentar: automatizar a passagem, combinar metas, preparar a volta. Em equipe pequena uma pessoa faz os quatro papéis; ainda assim, vale saber qual deles está em falta",
      },
      {
        id: "dv-caminho-da-mudanca--achar-onde-parou",
        text: "Para achar uma mudança perdida, ande de trás para a frente: o serviço responde a versão esperada? O arquivo do servidor aponta para ela? O pacote dessa versão existe, e foi feito com a alteração dentro? A alteração foi aprovada? A primeira resposta “sim” mostra a última parada vencida, e o defeito está logo depois dela",
      },
    ],
    tools: [
      "Uma folha de papel ou planilha com seis colunas, uma por parada",
      "Um relógio: a hora de entrada e de saída de cada parada",
      "Um editor de texto simples para guardar as anotações",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "12-Factor: construa, lance, execute",
        url: "https://12factor.net/pt_br/build-release-run",
        free: true,
        lang: "pt-BR",
        note: "Uma página: separa construir o pacote, juntar com a configuração e rodar.",
      },
      {
        kind: "documentacao",
        title: "DORA: trabalhar em lotes pequenos",
        url: "https://dora.dev/capabilities/working-in-small-batches/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DORA: entrega contínua",
        url: "https://dora.dev/capabilities/continuous-delivery/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: engenharia de lançamento",
        url: "https://sre.google/sre-book/release-engineering/",
        free: true,
        lang: "en",
        note: "Leia só os princípios; as ferramentas citadas são internas do Google.",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para fazer perguntas sobre o seu caminho, e não para inventar um caminho ideal. Entregue os horários que você anotou e peça que ele separe espera de trabalho; depois refaça a soma à mão, porque conta com dias e horas é onde ele escorrega.",
      prompt:
        "Quero entender por onde passou uma mudança de software e onde ela esperou.\n\nHorários que eu anotei (sem nome de pessoa nem dado de cliente):\n[escrita: de … até …]\n[conferida: de … até …]\n[empacotada: de … até …]\n[posta no ar: de … até …]\n[confirmada por alguém: de … até …]\n\nFaça nesta ordem:\n1. Uma tabela com parada, início, fim, minutos de trabalho e minutos de espera até a parada seguinte. Mostre a conta de cada linha.\n2. A soma do trabalho, a soma da espera e o total. As duas somas precisam dar o total; se não derem, diga qual horário está faltando.\n3. A parada com a maior espera e três perguntas que eu deveria fazer a quem trabalha nela. Perguntas, não soluções.\n4. O que esses horários não permitem concluir, já que é uma mudança só.\n\nNão invente horário ausente: escreva “não informado”. Não compare com outras empresas.",
    },
    challenge:
      "Mudança 318, com horas inventadas: corrige o horário da última balsa. Escrita na segunda, das 10h às 11h. Revisada na terça, das 15h às 15h30. Empacotada como 1.4.0 na quarta, das 9h às 9h10. Instalada na máquina de teste na quinta, das 17h às 17h20. Instalada no servidor na sexta, das 10h às 10h30. Às 14h de sexta um cliente reclama do horário antigo: o serviço ainda respondia 1.3.2, e reiniciá-lo levou 5 minutos. Entregue uma página com a linha do tempo, os minutos de trabalho, os de espera e a parada que mais demorou. Depois responda: em que parada a equipe achou que tinha terminado, em que parada terminou de verdade e que pergunta teria mostrado o problema às 10h31.",
    mastery: [
      "Diz as seis paradas de uma mudança e o que precisa ser verdade para sair de cada uma.",
      "Separa minutos de trabalho e de espera numa linha do tempo, com a soma fechando.",
      "Explica por que a pasta do servidor e o serviço podem indicar versões diferentes.",
      "Acha onde uma mudança parou perguntando do fim para o começo.",
    ],
    selfCheck: [
      {
        question: "Na mudança 318 do desafio, quanto foi trabalho e quanto foi espera?",
        answer:
          "Trabalho: 60 minutos escrevendo, 30 revisando, 10 empacotando, 20 no teste, 30 no servidor e 5 reiniciando, que somam 155 minutos, ou 2 horas e 35 minutos. De segunda às 10h até sexta às 14h05 passaram 100 horas e 5 minutos. A espera foi de 97 horas e 30 minutos. Escrever o código na metade do tempo economizaria meia hora de cem.",
      },
      {
        question:
          "O arquivo no servidor diz 1.4.0 e o cliente ainda vê o defeito que a 1.4.0 corrige. O que você verifica primeiro?",
        answer:
          "Qual versão o serviço em execução responde. O arquivo mostra a intenção de quem instalou. Se o programa leu a configuração antiga ao começar e não foi reiniciado, ele continua com a versão de antes. Só depois de o serviço confirmar 1.4.0 vale desconfiar da correção em si, ou de uma cópia antiga guardada no navegador do cliente.",
      },
      {
        question: "Por que juntar mudanças para publicar menos vezes pode sair mais caro?",
        answer:
          "Porque o custo aparece no dia em que algo quebra. Com muitas mudanças juntas ninguém sabe qual foi, e voltar tira todas do ar, inclusive a correção que alguém esperava. Além disso, a primeira mudança do lote ficou parada até a última ficar pronta. Lotes pequenos só compensam se publicar for barato e seguro, e é isso que os próximos tópicos constroem.",
      },
    ],
  }),

  defineTopic("dv-terminal-para-operar", {
    summary:
      "O terminal desde a primeira vez que se abre: saber onde está, ler arquivo sem estragar, editar, buscar num registro, copiar e apagar com ensaio, e conferir depois de cada comando se ele funcionou.",
    why: "Servidor costuma não ter janela nem mouse: você escreve um comando e lê a resposta. O susto do começo não está na quantidade de comandos, que aqui são cerca de vinte. Está em não saber em que pasta você está, em que máquina entrou e se o último comando deu certo, porque o sucesso costuma ser silencioso. Com essas três respostas sempre à mão, publicar um programa vira uma sequência de passos que se confere, e não uma aposta.",
    subtopics: [
      {
        id: "dv-terminal-para-operar--uma-maquina-para-errar",
        text: "Monte uma máquina Linux para errar à vontade. No Windows, abra o PowerShell como administrador, rode `wsl --install`, reinicie e abra o Ubuntu, que pede um nome de usuário e uma senha novos, só desse Linux: anote os dois. Isso é o WSL, um Linux dentro do Windows. No macOS, instale o Multipass e rode `multipass launch --name balsa` e `multipass shell balsa`. Em Linux, use o próprio ou uma máquina virtual. Daqui em diante, todo comando é digitado nesse Ubuntu",
      },
      {
        id: "dv-terminal-para-operar--onde-estou",
        text: "O texto que espera por você é o prompt; em `ana@balsa:~$` ele diz usuária, máquina e pasta, e `~` é a sua pasta pessoal. `pwd` escreve a pasta completa, `ls` lista o que há nela, `ls -A` mostra também os nomes que começam com ponto, que ficam escondidos, e `cd pacotes` entra numa pasta. `cd ..` sobe um nível e `cd` sozinho volta para casa. A tecla Tab completa o nome e evita erro de digitação",
      },
      {
        id: "dv-terminal-para-operar--ler-sem-alterar",
        text: "Ler não muda nada, então leia antes de mexer: `cat arquivo` despeja o conteúdo inteiro, `less arquivo` abre em páginas (barra de espaço avança, `/` busca, `q` sai) e `tail -n 20 arquivo` mostra as vinte últimas linhas, que num registro são as mais novas. `tail -f` fica esperando linhas novas; Ctrl+C interrompe esse e qualquer comando que não devolve o prompt",
      },
      {
        id: "dv-terminal-para-operar--criar-e-editar",
        text: "`mkdir -p treino/app` cria a pasta e as que faltarem no caminho. `nano nota.txt` abre um editor na própria tela: digite, salve com Ctrl+O e Enter, saia com Ctrl+X. `echo 'limite 40' > regras.txt` grava uma linha, apagando o que havia; com `>>` a linha entra no fim. Trocar `>>` por `>` é um jeito rápido de perder um arquivo",
      },
      {
        id: "dv-terminal-para-operar--copiar-mover-apagar",
        text: "`cp -r app copia` copia uma pasta, `mv antigo novo` renomeia ou move, `rm arquivo` apaga sem lixeira. Ensaie o que usa `*`, o sinal que vale por qualquer nome: rode `ls *.txt` antes de `rm *.txt` e leia a lista. Em `mv` e `cp`, `-i` pergunta antes de gravar por cima. Nunca apague com um caminho que você não leu em voz alta",
      },
      {
        id: "dv-terminal-para-operar--buscar-no-registro",
        text: "Registro, ou log, é o arquivo em que o programa anota o que acontece, uma linha por fato. `grep 'ERRO' registro.log` mostra as linhas com a palavra, `-c` conta, `-n` numera e `-i` ignora maiúsculas. Contar com `-i` a palavra solta soma “erro de digitação do operador”, que não é falha. `grep -c '^ERRO' registro.log` conta só as linhas que começam assim: o `^` marca o começo",
      },
      {
        id: "dv-terminal-para-operar--encadear-e-guardar",
        text: "A barra `|` passa a saída de um comando para o seguinte: `ls | wc -l` conta itens. `>` guarda a saída num arquivo. As mensagens de erro saem por outro canal: `comando > saida.txt 2> falhas.txt` separa os dois, e assim o arquivo de resultado não recebe uma reclamação no meio",
      },
      {
        id: "dv-terminal-para-operar--codigo-de-saida",
        text: "Todo comando termina com um número, o código de saída: 0 quer dizer que deu certo, qualquer outro que não. Leia com `echo $?` logo depois, porque o próximo comando já o troca. `127` é comando não encontrado e `126` é arquivo sem permissão de executar. O sentido dos demais é de cada programa: `grep` devolve 1 quando não acha nada, o que pode ser boa notícia",
      },
      {
        id: "dv-terminal-para-operar--parar-se-falhou",
        text: "`&&` só roda o segundo comando se o primeiro deu certo, e isso é proteção. Em duas linhas soltas, se `cd /srv/velho` falha, o `rm -r *` seguinte apaga a pasta em que você já estava. Em `cd /srv/velho && rm -r ./*` ele nem começa. `||` é o contrário: roda quando falhou, como em `cd /srv/velho || echo 'pasta não existe'`",
      },
      {
        id: "dv-terminal-para-operar--variavel-de-ambiente",
        text: 'Variável de ambiente é um valor com nome que o terminal entrega aos programas que inicia. `export AMBIENTE=teste` cria, `echo "$AMBIENTE"` mostra. Sem `export`, o programa filho não a recebe. Ela some ao fechar a janela, e por isso “na minha máquina funciona” às vezes é só uma variável que ninguém anotou',
      },
      {
        id: "dv-terminal-para-operar--permissao-e-sudo",
        text: "`ls -l` mostra o dono e três trios de letras: o que o dono, o grupo e os demais podem ler (`r`), gravar (`w`) e executar (`x`). “Permission denied” quer dizer que falta uma dessas. `chmod u+x roteiro.sh` deixa você executar um arquivo seu. Para rodar um arquivo da pasta em que você está, escreva `./roteiro.sh`: sem o `./`, o terminal procura só entre os comandos instalados e responde “command not found”. `sudo comando` roda como administrador; se ele pedir a sua senha, a tela mostra asteriscos ou nada enquanto você digita. Use para o passo que precisa, e não para fazer calar um erro que você não entendeu",
      },
      {
        id: "dv-terminal-para-operar--outra-maquina",
        text: "`ssh ana@endereco` abre um terminal em outra máquina, com a conversa cifrada, e `exit` volta. Na primeira vez ele mostra a impressão digital do servidor e pergunta se confia: confira com quem cuida dele. Antes de qualquer comando que altere algo, rode `hostname`. Duas janelas iguais, uma de teste e outra do servidor de verdade, pedem essa pergunta",
      },
      {
        id: "dv-terminal-para-operar--pedir-ajuda",
        text: "`grep --help` resume as opções e `man grep` abre o manual, com a mesma navegação do `less`. Comando embutido no shell, que é o programa que lê o que você digita, responde a `help cd`. Se o texto achado na internet traz uma opção que você não conhece, procure-a no manual antes de colar, principalmente quando a linha começa com `sudo`",
      },
    ],
    tools: [
      "Ubuntu pelo WSL (Windows), pelo Multipass (macOS) ou em máquina virtual",
      "`ls`, `cat`, `less`, `tail`, `grep` e `wc` para ler",
      "`nano` para editar dentro do terminal",
      "`man` e a opção `--help` de cada comando",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Microsoft Learn: instalar o Linux no Windows com o WSL",
        url: "https://learn.microsoft.com/pt-br/windows/wsl/install",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Multipass: um Ubuntu em máquina virtual no macOS, Windows e Linux",
        url: "https://canonical.com/multipass/docs/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Ubuntu: a linha de comando para iniciantes",
        url: "https://ubuntu.com/tutorials/command-line-for-beginners",
        free: true,
        lang: "en",
        note: "Roteiro curto, com exercício em cada passo.",
      },
      {
        kind: "curso",
        title: "MIT: The Missing Semester, sobre terminal e ferramentas",
        url: "https://missing.csail.mit.edu/",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "Manual do bash: código de saída, variáveis e redirecionamento",
        url: "https://man7.org/linux/man-pages/man1/bash.1.html",
        free: true,
        lang: "en",
        note: "É consulta, não leitura corrida: abra e busque por EXIT STATUS.",
      },
    ],
    ai: {
      strategy:
        "Peça explicação de uma linha que você já tem, e não a linha pronta. Antes de rodar qualquer comando sugerido, diga você mesmo o que ele lê e o que ele muda; se não souber, pergunte só sobre a parte que falta. Rode primeiro na sua máquina de estudo e em pasta de treino.",
      prompt:
        "Estou começando no terminal do Ubuntu e quero entender um comando antes de rodar.\n\nPasta em que estou (saída de `pwd`): [cole]\nO que quero que aconteça: [descreva em uma frase]\nComando que encontrei: [cole a linha]\n\nResponda nesta ordem, sem pular:\n1. Quebre a linha em pedaços e diga o que cada um faz, inclusive cada letra depois de `-`.\n2. Marque com LÊ ou MUDA cada pedaço. Se algum MUDA apagar ou gravar por cima, diga exatamente quais arquivos seriam atingidos a partir da pasta em que estou.\n3. Escreva um ensaio: um comando que só mostra o que seria atingido.\n4. Diga o que devo ver na tela se deu certo, o que `echo $?` deve mostrar e como desfazer. Se não houver como desfazer, escreva isso em primeiro lugar.\n5. Faça uma pergunta para testar se eu entendi e espere a minha resposta antes de continuar.\n\nSe a linha usar `sudo` ou `rm`, explique por que ela precisa disso ou proponha uma versão que não precise.",
    },
    challenge:
      "Crie `~/treino/embarque` com uma pasta `app` (dois arquivos dentro), um `notas.txt`, um `.env` com `CHAVE=troque-esta` e um `registro.log` de cinco linhas: duas começando com `ERRO`, duas com `INFO` e uma dizendo “erro de digitação do operador”. Monte ao lado `~/treino/pacote` só com a pasta `app`, provando com `ls -A` que o `.env` não foi junto e que o original continua inteiro. Grave em `falhas.txt` quantas falhas houve de verdade. Por fim, provoque três erros de propósito (comando inexistente, arquivo sem permissão de execução, pasta que não existe). Entregue uma nota com cada comando, o que `echo $?` mostrou e o que isso quer dizer.",
    mastery: [
      "Diz em que máquina e em que pasta está antes de alterar qualquer coisa.",
      "Ensaia com `ls` um comando que apaga vários arquivos e lê a lista antes de seguir.",
      "Conta falhas num registro sem somar a palavra que aparece por outro motivo.",
      "Lê o código de saída e explica por que `cd pasta && comando` protege mais que duas linhas.",
    ],
    selfCheck: [
      {
        question: "Você rodou `cp -r app pacote` e nada apareceu na tela. Funcionou?",
        answer:
          "Provavelmente sim: comando de terminal costuma ficar calado quando dá certo. Mas não adivinhe. `echo $?` logo em seguida precisa mostrar 0, e `ls -A pacote` precisa mostrar os arquivos. Um detalhe engana: se a pasta `pacote` já existia, o `cp` pôs `app` dentro dela; se não existia, criou `pacote` com o conteúdo de `app`.",
      },
      {
        question: "O que há de perigoso em `cd /srv/velho` numa linha e `rm -r *` na outra?",
        answer:
          "As duas linhas são independentes. Se a pasta não existe ou você não tem acesso, o `cd` avisa e você continua onde estava, com o `rm` pronto para apagar essa outra pasta. Ligar as duas com `&&` faz o `rm` depender do sucesso do `cd`. Ainda assim, rode `ls` antes: ele mostra a lista que o `*` vai virar.",
      },
      {
        question: "O `grep` devolveu 1. Isso é um erro?",
        answer:
          "Não necessariamente. No `grep`, 0 quer dizer que achou, 1 que não achou e 2 que houve problema, como arquivo inexistente. Se você procurava falhas, 1 é a resposta que queria. Por isso o código de saída se lê junto com o manual do programa: só o zero tem sentido comum a todos.",
      },
    ],
  }),

  defineTopic("dv-programa-no-ar", {
    summary:
      "Transformar um programa que você roda à mão num serviço que sobe sozinho: processo, porta, conta com pouco poder, cartão do systemd, registro e um sinal simples de que ele está bem.",
    why: "Rodar um programa na sua janela é fácil; mantê-lo de pé depois que você fecha a janela, a máquina reinicia ou outro programa ocupa o lugar dele é outro problema. Quando um serviço “não sobe”, a pressa leva a trocar a porta, rodar como administrador ou deixar aberto num terminal esquecido, e cada atalho desses cria a próxima pane. Aqui você põe no ar, do zero, o `bilhete` que os tópicos seguintes vão atualizar e fazer voltar.",
    subtopics: [
      {
        id: "dv-programa-no-ar--termina-ou-fica",
        text: "`ls` faz o trabalho e termina; um serviço fica rodando à espera de pedidos. Programa em execução se chama processo e tem um número, o PID. `ps aux | grep http.server` mostra dono, PID e comando de quem combina, e `kill PID` pede que o processo encerre. Um serviço iniciado à mão morre com a janela ou, pior, sobra esquecido depois dela",
      },
      {
        id: "dv-programa-no-ar--arquivos-do-bilhete",
        text: "O `bilhete` de estudo é uma pasta servida por um programa pronto do Python. Crie com `sudo mkdir -p /srv/bilhete/versoes/1.4.0 /etc/balsa /opt/balsa`. Na pasta 1.4.0 ponha três arquivos com `sudo nano`: `index.html` com `bilhete 1.4.0`, `versao` com `1.4.0` e `saude` com `ok`. Em `/etc/balsa/bilhete.conf`, duas linhas: `PORTA=8080` e `VERSAO=1.4.0`",
      },
      {
        id: "dv-programa-no-ar--roteiro-de-partida",
        text: 'O arquivo `/opt/balsa/bilhete.sh` diz como começar, em quatro linhas: `#!/bin/bash`, `source /etc/balsa/bilhete.conf`, `cd "/srv/bilhete/versoes/$VERSAO" || exit 1` e `exec python3 -m http.server "$PORTA" --bind 127.0.0.1`. O `|| exit 1` importa: sem ele, uma versão inexistente faria o programa servir a pasta raiz da máquina. Dê a permissão com `sudo chmod 755 /opt/balsa/bilhete.sh`. Esse servidor do Python é só para estudo',
      },
      {
        id: "dv-programa-no-ar--conta-propria",
        text: "Cada serviço ganha uma conta só dele: `sudo useradd --system --shell /usr/sbin/nologin bilhete`. Ela não abre terminal e não é dona dos arquivos do programa, só os lê. Se alguém explorar uma falha no `bilhete`, alcança o que essa conta alcança. Rodar como administrador (`root`) troca esse limite por acesso à máquina inteira",
      },
      {
        id: "dv-programa-no-ar--cartao-do-servico",
        text: "O systemd é o programa que liga e vigia os serviços. Ele lê um cartão, `/etc/systemd/system/bilhete.service`, com uma linha para cada item: `[Unit]`, `Description=Venda de bilhete`, `[Service]`, `User=bilhete`, `ExecStart=/opt/balsa/bilhete.sh`, `Restart=on-failure`, `RestartSec=2`, `[Install]` e `WantedBy=multi-user.target`. Criou ou mudou o cartão, rode `sudo systemctl daemon-reload`",
      },
      {
        id: "dv-programa-no-ar--agora-e-depois-do-reinicio",
        text: "São dois pedidos distintos. `sudo systemctl start bilhete` sobe agora; `sudo systemctl enable bilhete` marca para subir quando a máquina ligar; `enable --now` faz os dois. `sudo systemctl stop bilhete` para, e `sudo systemctl restart bilhete` para e sobe de novo; `start` num serviço que já está no ar não faz nada. Muitas partidas em poucos segundos são recusadas com `start of the service was attempted too often`: espere dez segundos. Esquecer o `enable` só aparece semanas depois, no primeiro reinício. Confira com `systemctl is-active bilhete` e `systemctl is-enabled bilhete`, e depois reinicie a máquina de estudo de verdade (no WSL, `wsl --shutdown` pelo PowerShell; ali o serviço só fica de pé enquanto houver uma janela do Ubuntu aberta)",
      },
      {
        id: "dv-programa-no-ar--start-que-nao-prova",
        text: "`systemctl start` pode devolver 0 e o serviço cair um segundo depois: nesse tipo de cartão, o systemd só confirma que lançou o programa. Espere um instante, rode `systemctl status bilhete` e leia a linha `Active`. `active (running)` é bom; `activating (auto-restart)` quer dizer que ele cai e tenta de novo a cada dois segundos",
      },
      {
        id: "dv-programa-no-ar--registro-de-baixo-para-cima",
        text: "`sudo journalctl -u bilhete -n 30` traz as últimas trinta linhas do registro desse serviço; tecla `q` para sair. Leia de baixo para cima até a primeira que diz a causa: `status=1/FAILURE` é só a consequência, e a explicação costuma estar logo acima, como `Address already in use`. `status=203/EXEC` pede outra leitura: o roteiro não foi achado ou está sem permissão de executar",
      },
      {
        id: "dv-programa-no-ar--porta-e-endereco",
        text: "Porta é o número que separa os serviços de uma máquina; dois programas não escutam na mesma porta e no mesmo endereço. `127.0.0.1` atende só quem está na própria máquina e `0.0.0.0` atende por todas as redes dela. `sudo ss -ltnp` lista quem escuta, com o PID. Porta ocupada: descubra o dono com `ps -o user,lstart,args -p PID` e só então decida encerrar. Trocar a porta do `bilhete` esconde o intruso e quebra quem o chama",
      },
      {
        id: "dv-programa-no-ar--pedido-e-resposta",
        text: "Navegador e serviço conversam em HTTP: um pedido com método e caminho, uma resposta com código e conteúdo. `curl -i http://127.0.0.1:8080/versao` mostra tudo. Os códigos de 200 a 299 dizem que deu certo, de 300 a 399 mandam para outro endereço, de 400 a 499 apontam problema no pedido e de 500 a 599, falha no serviço. “Connection refused” não é código: ninguém escuta naquela porta",
      },
      {
        id: "dv-programa-no-ar--sinal-de-saude",
        text: "Sinal de saúde é um endereço que o serviço responde só para dizer que está bem: aqui, `/saude` com `ok`. `curl -fsS http://127.0.0.1:8080/saude` devolve código de saída diferente de 0 quando a resposta é de erro, o que um roteiro consegue ler. Ele prova que o programa atende, e não que a venda funciona; por isso convém perguntar também `/versao`",
      },
    ],
    tools: [
      "`systemctl` e `journalctl`, do systemd",
      "`ss`, `ps` e `kill` para achar e encerrar um processo",
      "`curl` para fazer um pedido HTTP pelo terminal",
      "`python3 -m http.server`, só para estudo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: uma visão geral do HTTP",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Guides/Overview",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Microsoft Learn: systemd no WSL",
        url: "https://learn.microsoft.com/pt-br/windows/wsl/systemd",
        free: true,
        lang: "pt-BR",
        note: "Como conferir se está ligado e o que mudar se não estiver.",
      },
      {
        kind: "datasheet-manual",
        title: "systemctl: iniciar, habilitar e consultar serviços",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemctl.html",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "systemd.service: o que cada linha do cartão quer dizer",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html",
        free: true,
        lang: "en",
        note: "Procure por Restart= e por Type=simple.",
      },
      {
        kind: "datasheet-manual",
        title: "ss: quem escuta em que porta",
        url: "https://man7.org/linux/man-pages/man8/ss.8.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leve ao assistente a saída completa de `systemctl status` e do registro, e a sua hipótese. Peça que ele diga qual linha sustenta ou derruba a hipótese. Desconfie de conserto que troca a porta, roda como administrador ou afrouxa permissão: some o sintoma e fica o problema.",
      prompt:
        "Um serviço meu não sobe e quero achar a causa sem sair trocando coisas.\n\nMinha hipótese: [uma frase]\n\nCartão do serviço:\n```\n[cole o arquivo .service]\n```\n`systemctl status`:\n```\n[cole]\n```\nÚltimas 30 linhas do registro:\n```\n[cole, sem dado pessoal nem senha]\n```\nQuem escuta nas portas (`sudo ss -ltnp`):\n```\n[cole]\n```\n\nO que eu quero:\n1. A primeira linha do registro que aponta causa, copiada como está, e por que as linhas abaixo dela são consequência.\n2. Se a minha hipótese se sustenta, com a linha que prova ou derruba.\n3. Um único comando de leitura para confirmar, antes de qualquer mudança.\n4. O menor conserto. Estão proibidos: mudar a porta, usar `User=root`, `chmod 777` e desligar a reinicialização automática.\n5. Como provar que ficou bom agora e que continuará bom depois de reiniciar a máquina.\n\nSe faltar informação, peça uma saída específica em vez de supor.",
    },
    challenge:
      "Com os arquivos deste tópico, ponha o `bilhete` 1.4.0 no ar na sua máquina de estudo e deixe-o pronto para voltar sozinho. Depois quebre de três jeitos, um por vez, e conserte lendo o registro (pare o serviço com `sudo systemctl stop bilhete` antes de cada quebra e suba depois dela): tire a permissão de execução do roteiro de partida; escreva uma versão que não existe em `bilhete.conf`; ocupe a porta antes, com `python3 -m http.server 8080 --bind 127.0.0.1` em outra janela, com o serviço parado, e só então suba. Para cada quebra anote o que `systemctl start` devolveu, o que `status` mostrou e a linha do registro que apontou a causa. Termine reiniciando a máquina e entregue a saída de `is-active`, `is-enabled` e de `curl` em `/saude` e `/versao`.",
    mastery: [
      "Põe um programa no ar como serviço, com conta própria, e prova que ele volta depois do reinício.",
      "Descobre que processo ocupa uma porta e de quem ele é antes de encerrá-lo.",
      "Aponta no registro a linha da causa e a separa das consequências.",
      "Distingue resposta de erro do serviço de porta sem ninguém escutando.",
    ],
    selfCheck: [
      {
        question: "`sudo systemctl start bilhete` não mostrou nada e devolveu 0. Pode ir embora?",
        answer:
          "Ainda não. Nesse tipo de serviço o comando termina quando o programa é lançado, sem esperar que ele funcione. Se a porta estiver ocupada, o `bilhete` cai logo depois e o systemd fica tentando de novo. Espere um ou dois segundos, confira `systemctl is-active bilhete` e faça um pedido real a `/saude`. Só a resposta do serviço encerra a tarefa.",
      },
      {
        question: "Qual é a diferença entre `curl` mostrar 404, 503 e “Connection refused”?",
        answer:
          "Com 404, o serviço está de pé e diz que aquele caminho não existe: confira o endereço ou o conteúdo da versão instalada. Com 503, algo respondeu que não consegue atender agora. Com “Connection refused”, nada escuta naquela porta: o serviço caiu, está em outra porta ou nunca subiu. São três investigações diferentes, e só a primeira começa pelo pedido.",
      },
      {
        question: "O `bilhete` não sobe porque a porta 8080 está ocupada. Por que não usar a 8081?",
        answer:
          "Porque quem compra passagem continua chamando a 8080, onde agora responde um programa esquecido, talvez com uma versão velha. A troca também cria uma diferença que só você conhece. Descubra o dono da porta com `sudo ss -ltnp`, veja de quem é o processo e há quanto tempo roda, encerre-o se for mesmo sobra e deixe o serviço na porta combinada.",
      },
    ],
  }),

  defineTopic("dv-historico-da-mudanca", {
    summary:
      "Git visto por quem publica: guardar cada mudança com o motivo, comparar dois momentos, separar o que entrou misturado e desfazer uma alteração ruim sem perder as boas que vieram depois.",
    why: "Duas tarifas mudaram no mesmo dia e só uma estava errada. Sem histórico, sobram uma cópia chamada `tarifas-final-2.conf` e a memória de alguém. Com ele, você vê a linha que mudou, quem mudou e por quê, e desfaz só aquela. Para quem opera, o histórico vale ainda mais em configuração e roteiro de publicação do que em programa: é ali que uma linha trocada derruba o serviço, e é ali que as pessoas costumam editar sem deixar rastro.",
    subtopics: [
      {
        id: "dv-historico-da-mudanca--diferenca",
        text: "Diferença é o que separa dois estados de um arquivo. Em `diff -u antes.conf depois.conf`, a linha com `-` saiu, a com `+` entrou e as outras são vizinhança, para você achar o lugar. Uma troca aparece como uma saída e uma entrada. O Git mostra as mudanças nesse formato, e por isso vale aprender a lê-lo antes dos comandos",
      },
      {
        id: "dv-historico-da-mudanca--comecar-o-repositorio",
        text: "Repositório é uma pasta com histórico. Uma vez por máquina, diga quem você é: `git config --global user.name 'Ana'` e `git config --global user.email ana@example.com` (use o seu; ele fica gravado em cada mudança e aparece se o repositório for público). Depois, `mkdir ~/balsa`, `cd ~/balsa` e `git init -b main`. O histórico mora na pasta escondida `.git`: apagá-la é apagar o passado",
      },
      {
        id: "dv-historico-da-mudanca--escolher-e-guardar",
        text: "Guardar tem dois tempos. `git add tarifas.conf` escolhe o que entra na próxima foto e `git commit -m 'mensagem'` tira a foto, chamada commit. `git status` diz o que mudou e o que está escolhido. Antes de confirmar, leia `git diff --staged`: é a última chance de ver uma linha que não era para ir",
      },
      {
        id: "dv-historico-da-mudanca--mensagem-com-motivo",
        text: "A diferença já mostra o que mudou; a mensagem existe para dizer por quê. “Atualiza tarifas” não ajuda ninguém daqui a seis meses. “Reajusta a passagem de adulto para 14”, com uma segunda linha dizendo que a tarifa antiga vencia no dia 1 e o número do pedido, permite decidir se dá para desfazer. Um commit por motivo: se a mensagem precisa de “e”, talvez sejam dois",
      },
      {
        id: "dv-historico-da-mudanca--procurar-no-passado",
        text: "`git log --oneline` lista as mudanças com um apelido curto; `git show APELIDO` abre uma; `git log -p tarifas.conf` conta a vida de um arquivo; `git blame tarifas.conf` diz em que mudança cada linha entrou; `git log -S'bicicleta=0'` acha quando esse texto apareceu ou sumiu. Tecla `q` para sair da lista. O `blame` serve para achar o contexto, não o culpado",
      },
      {
        id: "dv-historico-da-mudanca--separar-misturadas",
        text: "O arquivo tem duas mudanças e só uma está pronta: `git add -p tarifas.conf` mostra um trecho por vez e pergunta. `y` escolhe, `n` deixa de fora e `s` divide o trecho em dois quando há pelo menos uma linha igual entre as mudanças. Confirme a primeira, depois a segunda. O trabalho de separar agora é o que permite desfazer uma só depois",
      },
      {
        id: "dv-historico-da-mudanca--reverter-publicado",
        text: "Para desfazer o que outras pessoas já receberam, `git revert APELIDO` cria uma mudança nova que é o contrário daquela. As boas que vieram depois ficam, e o histórico conta que houve erro e conserto. Se uma mudança posterior mexeu na mesma linha ou na vizinha, ele para com um conflito e escreve no arquivo os dois lados, separados por `=======`, entre `<<<<<<<` e `>>>>>>>`. O certo pode ser uma linha de cada lado: apague as três marcas, deixe o conteúdo que deve valer, rode `git add` e `git revert --continue`, ou desista com `git revert --abort`. O Git abre o `nano` com a mensagem pronta: Ctrl+X aceita",
      },
      {
        id: "dv-historico-da-mudanca--desfazer-so-aqui",
        text: "O que ainda não saiu da sua máquina pode ser refeito. `git restore tarifas.conf` joga fora a edição não guardada, e ela não volta. `git commit --amend` corrige o último commit. `git reset --soft HEAD~1` desfaz o último commit e mantém a alteração escolhida. Os dois últimos reescrevem o passado: nunca use em mudança que você já enviou para os outros",
      },
      {
        id: "dv-historico-da-mudanca--ramo-e-juncao",
        text: "Ramo é uma linha de trabalho separada, barata e com nome: `git switch -c tarifa-moto` cria e entra, `git switch main` volta, `git merge tarifa-moto` traz as mudanças e `git branch -d tarifa-moto` apaga o nome depois de juntar. Trocar de ramo muda os arquivos da pasta: guarde o que está pela metade antes",
      },
      {
        id: "dv-historico-da-mudanca--o-que-entra",
        text: "Entram a configuração sem segredo, o roteiro de publicação e o passo a passo escrito. Não entram senha, chave, pacote pronto, registro nem arquivo pessoal: liste os nomes em `.gitignore`. Ele não vale para o que já foi guardado antes. Se um segredo entrou, apagá-lo num commit novo não resolve, porque ele continua no passado: troque o segredo primeiro e limpe depois",
      },
    ],
    tools: [
      "Git (`git --version`; se faltar, `sudo apt install git`)",
      "`diff -u` para comparar dois arquivos fora do repositório",
      "`git add -p` para escolher trecho por trecho",
      "Um arquivo `.gitignore` por repositório",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Pro Git, em português",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
        note: "Capítulos 2 e 3 bastam para começar.",
      },
      {
        kind: "documentacao",
        title: "git revert: desfazer com uma mudança nova",
        url: "https://git-scm.com/docs/git-revert",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "git add: o modo que pergunta trecho por trecho",
        url: "https://git-scm.com/docs/git-add",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "diff: comparar arquivos linha a linha",
        url: "https://man7.org/linux/man-pages/man1/diff.1.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ajuda para escrever o motivo e para prever o efeito de um comando, sempre com `git status` e `git log --oneline` colados. Antes de aceitar comando que reescreve o passado, pergunte se aquela mudança já saiu da sua máquina: o assistente não tem como saber.",
      prompt:
        "Preciso desfazer uma mudança no Git sem levar junto as que estavam certas.\n\n`git log --oneline -10`:\n```\n[cole]\n```\n`git status`:\n```\n[cole]\n```\nA mudança ruim é: [apelido e uma frase]\nEla já foi enviada para outras pessoas ou para o servidor? [sim / não / não sei]\n\nAntes de propor comando:\n1. Se a resposta foi “não sei”, trate como enviada e diga como eu descubro.\n2. Aponte se alguma mudança posterior mexeu nas mesmas linhas ou nas vizinhas e, nesse caso, o que o Git vai me perguntar.\n\nDepois:\n3. Escreva os comandos, um por linha, dizendo ao lado se cada um altera arquivos, altera o histórico ou só mostra.\n4. Diga o que `git log --oneline` deve mostrar no fim e quais linhas do arquivo devem voltar.\n5. Dê o caminho de volta se eu me arrepender.\n\nNão use `push --force`, `reset --hard` nem `clean`. Se achar que um deles é necessário, explique o que eu perderia e pare.",
    },
    challenge:
      "Em `~/balsa`, guarde um `tarifas.conf` com `adulto=12`, `meia=6`, `bicicleta=4` e `moto=15`, uma linha cada. Edite de uma vez `adulto` para 14 e `bicicleta` para 0, como se duas pessoas tivessem pedido no mesmo dia. Separe em dois commits com `git add -p`, cada um com o motivo escrito. Faça ainda um terceiro, mudando `moto` para 16 num ramo que você junta depois. Agora descubra que a bicicleta de graça foi engano e desfaça só ela com `git revert`. O Git vai parar, porque a linha da moto é vizinha: resolva e continue. No fim o arquivo precisa ter 14, 6, 4 e 16. Entregue `git log --oneline`, o arquivo final e duas frases: por que não copiar o arquivo antigo por cima, e o que alguém entenderá lendo as mensagens daqui a seis meses.",
    mastery: [
      "Lê uma diferença e diz o que saiu, o que entrou e o que é só vizinhança.",
      "Separa duas alterações do mesmo arquivo em commits com motivos próprios.",
      "Escolhe entre reverter e reescrever conforme a mudança já tenha saído da máquina ou não.",
      "Acha em que mudança uma linha entrou e recupera a razão dela.",
    ],
    selfCheck: [
      {
        question:
          "Por que não restaurar o arquivo de ontem quando só uma linha de hoje está errada?",
        answer:
          "Porque o arquivo de ontem não tem nenhuma das mudanças de hoje, nem as certas. Copiá-lo por cima desfaz o reajuste de adulto junto com o engano da bicicleta, e ninguém percebe até a cobrança sair errada. `git revert` da mudança da bicicleta aplica o contrário só daquelas linhas e deixa um registro do que aconteceu.",
      },
      {
        question: "Quando `git commit --amend` é seguro e quando atrapalha os outros?",
        answer:
          "É seguro enquanto o commit só existe na sua máquina: você troca a foto por outra melhor e ninguém tinha a antiga. Depois de enviado, as outras pessoas têm a versão anterior; a sua passa a ser outra mudança com outro apelido, e os históricos divergem. Aí se corrige com um commit novo ou com `git revert`.",
      },
      {
        question:
          "Você guardou uma chave por engano e a apagou no commit seguinte. Está resolvido?",
        answer:
          "Não. A chave continua no commit anterior, e qualquer pessoa com o repositório a lê com `git show`. O primeiro passo é trocar a chave no sistema que a aceita, para que a antiga não abra mais nada. Limpar o histórico vem depois e não alcança cópias que já foram feitas. O `.gitignore` evita a próxima, mas não desfaz esta.",
      },
    ],
  }),

  defineTopic("dv-publicar-a-mao", {
    summary:
      "Uma publicação completa feita passo a passo: montar o pacote, conferir a soma, instalar numa pasta nova, trocar o ponteiro, reiniciar, perguntar ao serviço e voltar pelo mesmo caminho.",
    why: "Copiar os arquivos novos por cima dos antigos funciona até o dia em que a versão nova está quebrada: aí não há para onde voltar, e a pasta vira uma mistura das duas. Publicar com cuidado não é lento. É deixar a versão antiga inteira ao lado, mudar um único ponto e saber de antemão como desfazer. Fazer isso à mão algumas vezes, anotando cada resultado, é o que dá sentido ao roteiro automático do próximo tópico.",
    subtopics: [
      {
        id: "dv-publicar-a-mao--montar-o-pacote",
        text: "Pacote é um arquivo só, com tudo o que a versão precisa. Monte a 1.5.0 em `~/obra/1.5.0` com `index.html` (`bilhete 1.5.0`), `versao` (`1.5.0`) e `saude` (`ok`). Crie `~/pacotes` e feche com `tar -czf ~/pacotes/bilhete-1.5.0.tar.gz -C ~/obra/1.5.0 .`, em que o ponto final quer dizer “tudo desta pasta”. Faça também o da 1.4.0: sem ele, a volta depende de sorte",
      },
      {
        id: "dv-publicar-a-mao--conferir-a-soma",
        text: "A soma, ou resumo, é um texto de 64 caracteres calculado a partir do conteúdo: mudou uma letra do arquivo, muda a soma. Quem monta roda `sha256sum bilhete-*.tar.gz > SOMAS` dentro de `~/pacotes`; quem instala roda `sha256sum -c SOMAS` e espera `OK`. Ela acusa cópia cortada e arquivo trocado por engano. Se veio do mesmo lugar que o pacote, não prova quem o fez",
      },
      {
        id: "dv-publicar-a-mao--olhar-antes-de-abrir",
        text: "`tar -tzf bilhete-1.5.0.tar.gz` lista o conteúdo sem extrair. Procure o que não devia viajar (`.env`, registro, rascunho) e veja se os arquivos estão na raiz ou dentro de uma pasta a mais, engano que faz o serviço responder 404 para tudo",
      },
      {
        id: "dv-publicar-a-mao--uma-pasta-por-versao",
        text: "Instale ao lado, nunca por cima: `sudo mkdir /srv/bilhete/versoes/1.5.0` e, de dentro de `~/pacotes`, `sudo tar -xzf bilhete-1.5.0.tar.gz --no-same-owner --no-same-permissions -C /srv/bilhete/versoes/1.5.0`. Sem `-p`, o `mkdir` reclama se a pasta já existir, e é isso que se quer. `--no-same-owner` deixa os arquivos com o administrador, e não com quem montou o pacote; `--no-same-permissions` tira a marca que faria um programa do pacote rodar como administrador. Até aqui nada mudou para o cliente: dá para parar e pensar",
      },
      {
        id: "dv-publicar-a-mao--configuracao-fora",
        text: "Porta, endereço e limites ficam em `/etc/balsa/bilhete.conf`, fora do pacote. Assim o mesmo pacote serve para a máquina de teste e para a de verdade, e instalar uma versão não apaga ajuste nenhum. Se a versão nova precisa de uma linha nova na configuração, acrescente-a antes de trocar, e confira que a versão antiga ignora o que não conhece",
      },
      {
        id: "dv-publicar-a-mao--trocar-o-ponteiro",
        text: "Ponteiro é o único lugar que diz qual versão vale: aqui, a linha `VERSAO=` do arquivo de configuração. Guarde o valor antigo, edite com `sudo nano` e rode `sudo systemctl restart bilhete`. Muita equipe usa um link, um atalho chamado `atual` que aponta para a pasta da versão; a ideia é a mesma. Trocar sem reiniciar é a falha clássica: o programa segue na pasta em que começou",
      },
      {
        id: "dv-publicar-a-mao--perguntar-ao-servico",
        text: "Confira perguntando, não olhando a pasta: `curl -fsS http://127.0.0.1:8080/versao` precisa responder 1.5.0 e `/saude` precisa responder `ok`. Logo após o reinício o pedido pode ser recusado por um instante, porque o programa ainda está subindo: espere um segundo e repita. Recusa que continua não é demora, é defeito",
      },
      {
        id: "dv-publicar-a-mao--voltar",
        text: "Voltar é publicar a versão anterior: ponteiro para 1.4.0, reinício, `curl`. Leva o mesmo tempo que ir, porque a pasta antiga está inteira. Ensaie a volta antes de precisar e decida o limite de antemão: “se `/saude` não responder em dez segundos, volto”. Consertar no servidor, com o cliente esperando, costuma virar uma segunda pane",
      },
      {
        id: "dv-publicar-a-mao--quanto-ficou-fora",
        text: "Meça a parada. Numa segunda janela, deixe rodando `while true; do curl -s -m 1 -o /dev/null -w '%{http_code} ' http://127.0.0.1:8080/saude; sleep 0.1; done` e publique na primeira. Cada `000` é um pedido que ninguém atendeu. Essa parada curta existe porque a versão antiga sai antes de a nova entrar; publicar sem ela é assunto de uma fase adiante",
      },
      {
        id: "dv-publicar-a-mao--anotar-e-guardar",
        text: "Escreva cada passo com o comando, o resultado esperado e o que fazer se vier outro. Quem segue a folha não precisa adivinhar se `000` era previsto. Guarde a versão no ar, a anterior e mais uma ou duas; o disco enche se ninguém apaga. Antes de remover uma pasta, compare o nome com o que `/versao` responde",
      },
    ],
    tools: [
      "`tar` para fechar, listar e abrir o pacote",
      "`sha256sum` para calcular e conferir a soma",
      "`curl` para perguntar a versão ao serviço",
      "Uma folha de publicação com passo, resultado esperado e resultado visto",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "12-Factor: construir, lançar e executar separados",
        url: "https://12factor.net/pt_br/build-release-run",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "12-Factor: configuração fora do código",
        url: "https://12factor.net/pt_br/config",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "datasheet-manual",
        title: "sha256sum: calcular e conferir somas",
        url: "https://man7.org/linux/man-pages/man1/sha256sum.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "tar: criar, listar e extrair pacotes",
        url: "https://man7.org/linux/man-pages/man1/tar.1.html",
        free: true,
        lang: "en",
        note: "Procure por --no-same-owner, --no-same-permissions e -C.",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a sua folha de publicação e peça que ele procure o passo sem volta e o passo sem conferência. Não peça a folha pronta: ela só vale se descrever os caminhos e os nomes da sua máquina. Cada sugestão aceita é ensaiada na máquina de estudo antes de entrar.",
      prompt:
        "Esta é a folha que eu sigo para publicar uma versão à mão. Ajude a achar onde ela falha.\n\nServiço: [nome]. Versão no ar: [x]. Versão nova: [y].\nOnde ficam as versões: [caminho]. O que diz qual vale: [arquivo e linha, ou link].\n\nFolha:\n```\n[passo | comando | resultado esperado | o que fazer se vier outro]\n```\n\nPara cada passo, responda em uma linha:\n- o cliente percebe algo neste passo? (sim ou não)\n- se eu parar aqui e for embora, o que fica no ar?\n- o resultado esperado permite distinguir sucesso de silêncio?\n\nDepois:\n1. Aponte o primeiro passo que não tem volta e como dar uma volta a ele.\n2. Aponte resultado esperado vago (“deve funcionar”) e proponha um que se possa comparar letra por letra.\n3. Simule dois acidentes, um por vez: o pacote chegou cortado; a versão nova sobe mas responde 404 em `/saude`. Diga em que linha da folha cada um seria notado.\n\nNão acrescente ferramenta nova. Não automatize: quero a folha correta primeiro.",
    },
    challenge:
      "Monte os pacotes 1.4.0, 1.5.0 e 1.6.0 do `bilhete`, deixando a 1.6.0 sem o arquivo `saude`, e gere o `SOMAS`. Escreva a folha de publicação antes de tocar no servidor. Seguindo só a folha: publique a 1.5.0 e confirme; volte para a 1.4.0; publique a 1.6.0, perceba pela conferência que ela está doente e volte. Em seguida estrague uma cópia da 1.5.0 com `echo x >> bilhete-1.5.0.tar.gz`, veja a soma recusar e refaça o pacote e o `SOMAS`. Entregue a folha preenchida, a contagem de pedidos `000` em cada troca e o que você mudou na folha depois de usá-la.",
    mastery: [
      "Publica uma versão sem alterar nenhum arquivo da versão que estava no ar.",
      "Recusa um pacote cuja soma não confere e explica o que a soma não prova.",
      "Volta para a versão anterior em um passo e confirma perguntando ao serviço.",
      "Mede quanto tempo o serviço ficou sem responder durante a troca.",
    ],
    selfCheck: [
      {
        question: "A soma do pacote confere. Isso garante que ele é bom e que veio de quem diz?",
        answer:
          "Garante só que o arquivo é igual ao que foi somado. Um pacote com defeito, somado depois de pronto, confere do mesmo jeito. E, se alguém trocou o pacote e também o arquivo `SOMAS`, os dois combinam. Para a origem é preciso assinatura, que aparece mais adiante; para a qualidade, testar. A soma resolve um problema menor e frequente: cópia cortada ou arquivo errado.",
      },
      {
        question:
          "Você trocou a linha `VERSAO=` para 1.5.0 e `/versao` ainda diz 1.4.0. O que houve?",
        answer:
          "O programa leu a configuração quando começou e entrou na pasta da 1.4.0. Mudar o arquivo não avisa quem já está rodando. Falta `sudo systemctl restart bilhete`. Se depois do reinício a resposta continuar 1.4.0, confira se você editou o arquivo que o roteiro de partida lê e se quem responde na porta é mesmo o serviço, e não um processo esquecido.",
      },
      {
        question: "Por que guardar o pacote da versão antiga, se a pasta dela ainda está lá?",
        answer:
          "Porque a pasta pode ser apagada por uma faxina, alterada por alguém ou não existir na máquina nova que você vai montar às pressas. Com o pacote e a soma, a versão anterior pode ser instalada de novo, igual. Sem ele, seria preciso construir outra vez, e construir de novo nem sempre dá o mesmo resultado.",
      },
    ],
  }),

  defineTopic("dv-script-de-publicacao", {
    summary:
      "A folha de publicação vira `publicar.sh`: recebe a versão, confere o pacote, troca, pergunta ao serviço e volta sozinho quando a resposta não vem, dizendo pelo código de saída o que aconteceu.",
    why: "Seguir a folha à mão dá certo na terceira vez com calma, e falha na véspera de feriado, com três pessoas perguntando se já foi. Um roteiro faz os mesmos passos na mesma ordem e não pula a conferência. Mas automatizar também acelera o erro: um script que ignora uma falha no meio derruba o serviço em um segundo e ainda escreve “pronto”. Por isso este tópico gasta mais tempo no que acontece quando dá errado do que no caminho feliz.",
    subtopics: [
      {
        id: "dv-script-de-publicacao--do-papel-ao-arquivo",
        text: "Script é um arquivo de texto com os comandos na ordem. A primeira linha, `#!/bin/bash`, diz quem o interpreta; `chmod u+x publicar.sh` permite rodá-lo. Guarde-o em `~/balsa`, no Git. Nome para o que se repete: `conf=/etc/balsa/bilhete.conf`, `versoes=/srv/bilhete/versoes`, `url=http://127.0.0.1:8080` e `pacotes=/home/ana/pacotes`, com o seu usuário no lugar de `ana`. Comece com cinco linhas que só mostram a versão no ar, rode, e acrescente uma parte por vez",
      },
      {
        id: "dv-script-de-publicacao--quatro-formas",
        text: 'Quatro formas montam o resto; experimente cada uma no terminal. `versao=$(curl -s http://127.0.0.1:8080/versao)` guarda o que o comando escreveu. `if [ "$versao" = 1.4.0 ]; then echo antiga; else echo outra; fi` escolhe pelo código de saída: `[ ]` é um comando que compara, com `=` para texto e `-eq` ou `-ne` (diferente) para número, e os espaços por dentro são obrigatórios. `for n in {1..3}; do echo "pergunta $n"; sleep 1; done` repete. `avisar() { echo "vou para $1"; }` cria uma função, chamada com `avisar 1.5.0`; dentro dela, `return 0` termina com sucesso e `return 1`, com falha. No arquivo, cada `;` pode virar uma quebra de linha',
      },
      {
        id: "dv-script-de-publicacao--versao-como-argumento",
        text: "O que vem depois do nome do script chega em `$1`, e `$#` conta quantos vieram. Recuse cedo: sem exatamente um argumento, escreva o modo de usar e saia com 2. Confira a forma com `[[ $1 =~ ^[0-9]+\\.[0-9]+\\.[0-9]+$ ]]`, que aceita três números separados por ponto. Sem isso, `../../etc` viraria pedaço de um caminho que você vai apagar",
      },
      {
        id: "dv-script-de-publicacao--onde-ele-mora",
        text: 'Publicar altera o servidor, então o script inteiro roda com `sudo`, e quem puder editá-lo manda na máquina. Escreva em `~/balsa` e instale a cópia que roda numa pasta em que só o administrador grava: `sudo install -m 755 publicar.sh /opt/balsa/`, de novo a cada mudança. Rode com `sudo /opt/balsa/publicar.sh 1.5.0`. No começo dele, saia com 2 se `[ "$(id -u)" -ne 0 ]`, que quer dizer “não sou o administrador”. Com `sudo`, `~` passa a ser a pasta do administrador: por isso o caminho dos pacotes vai inteiro',
      },
      {
        id: "dv-script-de-publicacao--parar-no-primeiro-erro",
        text: "`set -euo pipefail`, na segunda linha, faz o script parar quando um comando falha, quando se usa uma variável que não existe e quando falha qualquer parte de uma sequência com `|`. Há buracos: comando dentro de `if`, ou antes de `&&` e `||`, pode falhar sem parar nada, e isso vale para tudo o que estiver dentro de uma função chamada ali. Trate como rede de segurança, não como conferência",
      },
      {
        id: "dv-script-de-publicacao--uma-por-vez",
        text: 'Duas pessoas publicando juntas trocam o ponteiro uma da outra. `exec 9< /srv/bilhete/versoes` abre a pasta e `flock -n 9 || { echo "já há uma publicação em andamento" >&2; exit 1; }` pega a trava dela; quem chegar depois sai com aviso. A trava some quando o script termina, mesmo que ele caia. Não trave o arquivo de configuração: `sed -i` o substitui por outro, e a segunda pessoa travaria o novo sem esperar a primeira',
      },
      {
        id: "dv-script-de-publicacao--conferir-antes",
        text: 'Tudo o que puder dar errado sem afetar o cliente vem antes da troca: o pacote existe? a soma confere? `grep -F "  $pacote" SOMAS | sha256sum --check --status` confere só o que será instalado e falha se ele não estiver na lista. Compare também o ponteiro com o que `/versao` responde, com `|| true` depois do `curl`, dentro dos parênteses: sem isso, um serviço parado encerra o script calado. Se discordam, uma publicação caiu no meio ou o serviço está fora do ar. Saia com 3, mostre os dois números e peça que alguém confira à mão. Depois, extraia com o `tar` da folha numa pasta nova, limpando sobra de tentativa anterior, e trate a falha dele com `|| { echo "não consegui abrir o pacote" >&2; exit 1; }`: sozinho, ele sai com 2, que aqui quer dizer chamada errada. Versão igual à que está no ar não é reinstalada: apagar a pasta dela derrubaria o serviço',
      },
      {
        id: "dv-script-de-publicacao--trocar",
        text: 'Antes de mudar, guarde a versão atual: `antes=$(sed -n \'s/^VERSAO=//p\' "$conf")`. A troca é uma função, para servir na ida e na volta: `sed -i "s/^VERSAO=.*/VERSAO=$1/" "$conf"`, depois `systemctl reset-failed bilhete || true` e `systemctl restart bilhete`. A linha do meio zera a contagem: o systemd recusa a sexta partida em dez segundos, e a recusa poderia cair justo na volta. Dentro de uma função, `$1` é o que ela recebeu, e não o argumento do script. Chame com `trocar "$nova" || true`: um reinício que falha não pode encerrar o script antes da volta',
      },
      {
        id: "dv-script-de-publicacao--conferir-depois",
        text: "Pergunte ao serviço até dez vezes, com um segundo entre elas, em vez de um `sleep` fixo: rápido quando ele sobe logo, paciente quando demora. Exija as duas respostas: `/saude` igual a `ok` e `/versao` igual à que você pediu. Só `/saude` deixaria passar um pacote 1.7.0 com os arquivos da 1.5.0 dentro. Use `curl -fs -m 2`, com prazo, para uma resposta presa não segurar tudo: com o serviço travado, a espera vai a uns trinta segundos",
      },
      {
        id: "dv-script-de-publicacao--voltar-e-avisar",
        text: "Se a resposta não vier, troque para `$antes`, confira de novo e saia com 1: voltar não é sucesso, e quem chamou precisa saber. Se nem a antiga responder, saia com 3 e escreva “chame alguém”. `trap voltar INT TERM HUP`, logo antes da troca, faz a volta acontecer também quando alguém aperta Ctrl+C, encerra o script com `kill` ou fecha a janela no meio. Comece a função `voltar` com `set +e` e `trap '' INT TERM HUP PIPE`, que desligam a parada no erro e esses avisos: sem janela, até um `echo` falha, e o script morreria antes de voltar. É também por isso que o `sudo` fica do lado de fora: sem janela, ele não tem onde pedir a senha",
      },
      {
        id: "dv-script-de-publicacao--para-as-tres-da-manha",
        text: "Quem lerá a saída pode ter acabado de acordar. Escreva mensagens com nome e valor (`voltando para 1.4.0`), mande erro para o canal de erro com `>&2` e termine com uma linha que resuma o estado. No topo do arquivo, um comentário diz o uso e o que cada código de saída significa. Truque curto que exige explicação custa mais caro do que duas linhas claras",
      },
      {
        id: "dv-script-de-publicacao--quebrar-de-proposito",
        text: "Teste o que dói, não só o que funciona: sem argumento, versão que não existe, pacote com soma errada, versão doente, a mesma versão duas vezes, dois scripts juntos, Ctrl+C no meio e janela fechada no meio (use a 1.6.0, que dá uns dez segundos para agir). Depois de cada um, três perguntas: qual foi o código de saída, para onde o ponteiro aponta e o que `/versao` responde. Passe antes o `shellcheck publicar.sh`, que acha aspas faltando e condição escrita errada",
      },
    ],
    tools: [
      "`bash`, com `set -euo pipefail` e `trap`",
      "ShellCheck (`sudo apt install shellcheck`)",
      "`flock` para uma publicação por vez",
      "O repositório `~/balsa`, com o script no histórico",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "ShellCheck: acha erro em script de shell",
        url: "https://www.shellcheck.net/",
        free: true,
        lang: "en",
        note: "Cada aviso tem um código com página própria e exemplo.",
      },
      {
        kind: "documentacao",
        title: "Google: guia de estilo para shell",
        url: "https://google.github.io/styleguide/shellguide.html",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "bash: set, trap e os casos em que -e não para",
        url: "https://man7.org/linux/man-pages/man1/bash.1.html",
        free: true,
        lang: "en",
        note: "Busque por “trap” e pela descrição da opção -e do comando set.",
      },
      {
        kind: "datasheet-manual",
        title: "flock: trava entre processos",
        url: "https://man7.org/linux/man-pages/man1/flock.1.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva a primeira versão a partir da sua folha e use o assistente como quem tenta quebrar. Peça casos em que o script termina dizendo que deu certo com o serviço fora do ar. Rode cada caso na máquina de estudo: explicação convincente sobre `set -e` ainda pode estar errada.",
      prompt:
        "Tente quebrar o meu script de publicação. Não o reescreva.\n\nO que ele promete:\n- sai com 0 só se a versão pedida estiver respondendo;\n- sai com 1 se não publicou e a versão antiga continua no ar;\n- sai com 2 se foi chamado do jeito errado;\n- sai com 3 se nem a antiga responde, ou se o ponteiro e o serviço já discordavam.\n\nScript:\n```bash\n[cole o publicar.sh, sem senha nem endereço real]\n```\n\nProcure situações em que a promessa é quebrada. Para cada uma, escreva:\n1. o passo a passo para eu provocar na minha máquina, com comandos;\n2. a linha exata onde o script se engana e por quê;\n3. o código de saída que ele daria e o que deveria dar;\n4. o menor conserto, em até três linhas.\n\nOlhe pelo menos: falha dentro de função chamada em `if` ou com `||`; variável vazia num caminho que será apagado; processo antigo que continua respondendo na porta; interrupção entre trocar o ponteiro e conferir; duas execuções ao mesmo tempo.\n\nSe não tiver certeza do comportamento do bash em algum ponto, diga isso e me dê um teste de duas linhas para descobrir.",
    },
    challenge:
      "Transforme a folha do tópico anterior em `~/balsa/publicar.sh`, com as recusas, a trava, a conferência antes e depois, e a volta automática, e instale-o em `/opt/balsa`. Use os pacotes que você já tem (1.4.0, 1.5.0 e a 1.6.0 doente). Peça a alguém, ou a um assistente, um pacote de número que você não conheça: o script não pode ter versão escrita dentro. Rode os oito testes do último ponto e monte uma tabela com comando, código de saída, valor de `VERSAO=` e resposta de `/versao` depois de cada um. Faça um commit a cada defeito corrigido, com o motivo na mensagem. Entregue o script sem aviso do ShellCheck, a tabela e o `git log --oneline`.",
    mastery: [
      "Publica uma versão que nunca viu, sem editar o script.",
      "Mostra o script voltando sozinho e saindo com erro diante de uma versão doente.",
      "Dá um exemplo em que `set -e` não para o script e corrige o caso.",
      "Explica por que conferir `/versao`, além de `/saude`, muda o resultado.",
    ],
    selfCheck: [
      {
        question: "A versão nova falhou, o script voltou para a antiga e tudo responde. Sai com 0?",
        answer:
          "Não. O pedido era pôr a versão nova no ar, e ela não está. Se o script sai com 0, quem o chamou (uma pessoa, um agendador ou o pipeline das próximas fases) registra a publicação como feita e segue adiante. O serviço estar de pé é bom, mas é outra informação: por isso há um código para “voltei” e outro para “nem a antiga responde”.",
      },
      {
        question:
          'Com `set -e`, por que `trocar "$nova"` pode ser pior que `trocar "$nova" || true`?',
        answer:
          "Se o reinício falhar, o `set -e` encerra o script ali mesmo. O ponteiro já foi mudado, o serviço está caído e o trecho que volta nunca é executado. Com `|| true`, a falha não encerra nada: a conferência seguinte percebe que o serviço não responde e chama a volta. É um caso em que ignorar o código de saída está certo, porque logo depois há uma prova melhor.",
      },
      {
        question: "Por que não basta esperar cinco segundos e testar `/saude` uma vez?",
        answer:
          "Cinco segundos sobram quando o serviço sobe em um e faltam no dia em que a máquina está lenta, e aí o script desfaz uma publicação boa. Perguntar várias vezes até um limite resolve os dois casos. E `/saude` sozinho não diz quem respondeu: pode ser um pacote com o conteúdo errado. Comparar `/versao` com o número pedido fecha essa brecha.",
      },
    ],
  }),
];
