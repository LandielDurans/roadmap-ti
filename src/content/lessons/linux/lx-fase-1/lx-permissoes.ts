import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "lx-permissoes",
  opening:
    "O serviço da loja não sobe. O log diz `Permission denied` ao abrir `/srv/loja/config.ini`, só que o arquivo está em `644` e qualquer conta deveria conseguir ler. Alguém sugere `chmod -R 777 /srv`, e o erro some mesmo. Some junto a barreira que impedia um serviço invadido de reescrever o código do site. Onde estava o bloqueio?",
  goal: "No fim você encontra a pasta em que um acesso parou e corrige com a menor mudança, sabendo dizer quem passou a poder o quê.",
  chapters: [
    {
      id: "dez-letras",
      title: "Dez letras e uma regra",
      covers: ["lx-permissoes--ler-as-dez-letras"],
      blocks: [
        {
          k: "texto",
          text: "Todo arquivo no Linux tem um dono, um grupo e nove permissões. O `ls -l` mostra tudo isso numa linha, e o `stat` mostra a mesma coisa em número. É a primeira linha que você vai ler quando algo for negado.",
        },
        {
          k: "terminal",
          title: "A configuração da loja",
          lines: [
            { cmd: "ls -l /srv/loja/config.ini" },
            { out: "-rw-r----- 1 root loja 47 Mar  9 18:32 /srv/loja/config.ini" },
            { cmd: "stat -c '%a %U:%G %n' /srv/loja/config.ini" },
            { out: "640 root:loja /srv/loja/config.ini" },
          ],
        },
        {
          k: "tabela",
          caption: "`-rw-r-----`, da esquerda para a direita",
          head: ["Pedaço", "De quem fala", "Neste arquivo"],
          rows: [
            ["`-`", "O tipo", "Arquivo comum. Pasta seria `d`, link seria `l`"],
            ["`rw-`", "O dono, `root`", "Lê e grava"],
            ["`r--`", "Quem participa do grupo `loja`", "Só lê"],
            ["`---`", "Todos os outros", "Nada"],
          ],
        },
        {
          k: "texto",
          text: "Cada trio segue a mesma ordem: `r` de ler, `w` de gravar, `x` de executar. O traço no lugar de uma letra quer dizer que aquela permissão falta.",
        },
        {
          k: "texto",
          text: "Agora a regra que quase ninguém conta: o kernel usa um trio só, o primeiro que serve para quem pediu. Você é o dono? Vale o primeiro, e a conversa acaba ali. Não é o dono, mas está no grupo? Vale o segundo. Só quem não se encaixa em nenhum dos dois cai no terceiro. As permissões não se somam, então um trio mais generoso adiante não ajuda. O root é a exceção: ele lê e grava em qualquer arquivo comum.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "`sudo -u`: testar como outra conta",
          text: "O `sudo` tem um tópico só dele mais adiante. Por enquanto, dois usos bastam. `sudo -u bia cat notas.txt` roda o `cat` como se a bia tivesse digitado, e é assim que você confere o acesso dela sem saber a senha dela. `sudo` sem o `-u` roda como root, e você precisa dele para mexer no que não é seu.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-trio-vale",
            kind: "quiz",
            level: "aquecimento",
            title: "Qual trio vale para a ana?",
            prompt:
              "O `ls -l` mostra `-rw----r-- 1 bia equipe 812 notas.txt`. A ana participa do grupo `equipe` e não é a dona do arquivo. Ela consegue ler?",
            options: [
              {
                text: "Sim. O último trio tem `r`, então qualquer conta lê",
                correct: false,
                feedback:
                  "O último trio é para quem não é o dono e não está no grupo. A ana está no grupo, então o kernel nem chega nele.",
              },
              {
                text: "Não. Para ela vale o trio do grupo, e ele está vazio",
                correct: true,
                feedback:
                  "O primeiro trio que serve para ela é o do grupo, `---`. A busca para ali.",
              },
              {
                text: "Sim. Ela está no mesmo grupo do arquivo, e o grupo herda o que o dono pode",
                correct: false,
                feedback:
                  "Nada é herdado. O grupo tem o próprio trio, e neste arquivo ele não permite nada.",
              },
              {
                text: "Não. Só o dono lê arquivos que ele mesmo criou",
                correct: false,
                feedback:
                  "A conclusão está certa, o motivo não. Uma conta de fora do grupo leria este arquivo sem problema, pelo terceiro trio.",
              },
            ],
            hints: [
              "Percorra os trios na ordem e pare no primeiro que descreve a ana.",
              "Ela não é a dona. Ela está no grupo. O trio do grupo é o segundo: que letras ele tem?",
            ],
            explain:
              "O resultado parece absurdo, um estranho lê e a colega de equipe não, mas é a regra. Quando um acesso falha apesar de `outros` ter permissão, desconfie do trio do meio. Na prática, `chmod g+r notas.txt` resolve.",
          },
        },
      ],
    },
    {
      id: "pasta",
      title: "Em pasta, as letras mudam de sentido",
      covers: ["lx-permissoes--rwx-em-pasta"],
      blocks: [
        {
          k: "texto",
          text: "Pense na pasta como uma lista de nomes, cada um levando a um arquivo. Ler a pasta é ler essa lista. Gravar nela é mudar a lista. E executar uma pasta, que soa estranho, é atravessá-la: seguir um nome até o arquivo que está do outro lado.",
        },
        {
          k: "tabela",
          caption: "A mesma letra em arquivo e em pasta",
          head: ["Letra", "Em arquivo", "Em pasta"],
          rows: [
            ["`r`", "Ler o conteúdo", "Listar os nomes"],
            ["`w`", "Mudar o conteúdo", "Criar, renomear e apagar o que está dentro"],
            ["`x`", "Rodar como programa", "Atravessar: abrir algo lá dentro ou entrar com `cd`"],
          ],
        },
        {
          k: "pense",
          question:
            "`bilhete.txt` está em `444`: ninguém grava, nem você, que é a conta dona. A pasta onde ele está é sua, em `755`. Você consegue apagar o arquivo?",
          answer:
            "Consegue. Apagar tira um nome da lista, e quem manda na lista é o `w` da pasta. O modo do arquivo só protege o conteúdo dele. Para impedir que alguém apague, cuide da pasta.",
        },
        {
          k: "terminal",
          title: "Não edita, mas apaga",
          lines: [
            { cmd: "ls -l caixa" },
            { out: "total 4\n-r--r--r-- 1 ana ana 14 Mar  9 18:32 bilhete.txt" },
            { cmd: "echo mais >> caixa/bilhete.txt" },
            { out: "-bash: caixa/bilhete.txt: Permission denied" },
            { cmd: "rm -f caixa/bilhete.txt" },
            { cmd: "ls -l caixa" },
            { out: "total 0" },
          ],
        },
        {
          k: "texto",
          text: "A combinação que mais confunde é `r` sem `x`. Os nomes aparecem e nada abre. O `ls -l` lê a lista, tenta perguntar os detalhes de cada arquivo, não consegue atravessar e preenche a tela com interrogações. Quando você vir isto, já sabe a causa:",
        },
        {
          k: "terminal",
          title: "Pasta com `r` e sem `x`",
          lines: [
            { cmd: "chmod 644 vitrine" },
            { cmd: "ls -l vitrine" },
            {
              out: "ls: cannot access 'vitrine/banner.txt': Permission denied\ntotal 0\n-????????? ? ? ? ?            ? banner.txt",
            },
            { cmd: "cat vitrine/banner.txt" },
            { out: "cat: vitrine/banner.txt: Permission denied" },
          ],
        },
        {
          k: "texto",
          text: "O contrário também existe e tem uso. Uma pasta em `711` deixa os outros passarem sem ver a lista: quem já sabe o nome exato abre, quem não sabe não descobre.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "mural-que-lista-e-nao-abre",
            kind: "terminal",
            level: "pratica",
            title: "O mural que lista e não abre",
            prompt:
              "A pasta `/srv/mural` é sua. O caio vê os nomes dos avisos e não consegue abrir nenhum. Veja o erro com os olhos dele, `sudo -u caio cat /srv/mural/avisos.txt`, e corrija a pasta. Ele precisa ler os avisos e não pode criar nem apagar nada ali.",
            setup: {
              users: [{ name: "caio" }],
              dirs: [{ path: "/srv/mural", mode: "0744", owner: "ana", group: "ana" }],
              files: {
                "/srv/mural/avisos.txt": {
                  content: "Reunião na quinta, 10h.\nO servidor reinicia no sábado.\n",
                  mode: "0644",
                  owner: "ana",
                  group: "ana",
                },
                "/srv/mural/escala.txt": {
                  content: "seg: bia\nter: caio\nqua: ana\n",
                  mode: "0644",
                  owner: "ana",
                  group: "ana",
                },
              },
            },
            goals: [
              {
                name: "O caio lê os dois avisos",
                check:
                  "runuser -u caio -- cat /srv/mural/avisos.txt /srv/mural/escala.txt > /dev/null",
                hint: "Olhe a pasta, `ls -ld /srv/mural`. Que letra falta para o caio atravessar?",
              },
              {
                name: "O caio não cria nem apaga nada no mural",
                check: "[ -d /srv/mural ] && ! runuser -u caio -- test -w /srv/mural",
                hint: "Quem tem `w` na pasta mexe na lista de nomes.",
              },
              {
                name: "A pasta continua sua, e você grava nela",
                check:
                  '[ "$(stat -c %U /srv/mural)" = ana ] && runuser -u ana -- test -w /srv/mural',
              },
            ],
            solution: ["chmod o+x /srv/mural"],
            hints: [
              "Os arquivos estão em `644`, então o problema está antes deles. Rode `ls -ld /srv/mural`.",
              "O caio não é o dono e não está no grupo: para ele vale o último trio, `r--`. Falta o `x`.",
              "`chmod o+x /srv/mural` acrescenta só essa letra.",
            ],
            explain:
              "A pasta foi de `744` para `745`, ou `755` se você usou o número. Repare que nenhum arquivo mudou: o acesso parava antes de chegar neles. Um `chmod 777` também faria o caio ler, e de brinde qualquer conta da máquina poderia trocar os avisos.",
          },
        },
      ],
    },
    {
      id: "numeros-e-letras",
      title: "Números para definir, letras para ajustar",
      covers: ["lx-permissoes--octal-e-simbolico"],
      blocks: [
        {
          k: "texto",
          text: "Cada trio vira um algarismo. `r` vale 4, `w` vale 2, `x` vale 1, e você soma o que estiver presente: `rw-` dá 6, `r-x` dá 5, `r--` dá 4. Três trios, três algarismos. O arquivo da loja, `rw-r-----`, é `640`.",
        },
        {
          k: "tabela",
          caption: "Modos que aparecem todo dia",
          head: ["Modo", "Onde usar"],
          rows: [
            [
              "`600`",
              "Chave privada, arquivo com senha pessoal. O SSH recusa a chave se outros puderem ler",
            ],
            ["`640`", "Configuração com segredo, lida por um serviço"],
            ["`644`", "Arquivo que todos podem ler"],
            ["`750`", "Pasta ou programa de uma equipe, fechado para o resto"],
            ["`755`", "Pasta pública e programa que todos rodam"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "letras-em-numero",
            kind: "associar",
            level: "aquecimento",
            title: "Traduza sem a tabela",
            prompt:
              "Some 4, 2 e 1 em cada trio e ligue cada sequência de letras ao número que o `chmod` recebe.",
            pairs: [
              { left: "`rwxr-x---`", right: "`750`" },
              { left: "`rw-rw-r--`", right: "`664`" },
              { left: "`rwx--x--x`", right: "`711`" },
              { left: "`r-xr-x---`", right: "`550`" },
              { left: "`rw-------`", right: "`600`" },
            ],
            hints: [
              "Separe em trios antes de somar: `rwx`, `--x`, `--x`.",
              "`r-x` é 4 mais 1. `rw-` é 4 mais 2. Trio vazio é 0.",
            ],
            explain:
              "Com um pouco de uso, 7, 6, 5 e 4 viram palavras: tudo, lê e grava, lê e atravessa, só lê. Um algarismo ímpar sempre tem `x`, e isso ajuda a desconfiar de um arquivo de texto em `755`.",
          },
        },
        {
          k: "texto",
          text: "O número troca as nove letras de uma vez, então você precisa saber todas. Quando a intenção é mexer em uma só, a forma com letras é mais segura. Ela tem três partes: quem (`u` para o dono, `g` para o grupo, `o` para os outros, `a` para todos), o sinal (`+` põe, `-` tira, `=` deixa exatamente assim) e as letras.",
        },
        {
          k: "terminal",
          title: "Um pedaço de cada vez",
          lines: [
            { cmd: "stat -c '%A %a' publicar.sh" },
            { out: "-rw-r--r-- 644" },
            { cmd: "chmod u+x publicar.sh" },
            { cmd: "stat -c '%A %a' publicar.sh" },
            { out: "-rwxr--r-- 744" },
            { cmd: "chmod g=rx,o= publicar.sh" },
            { cmd: "stat -c '%A %a' publicar.sh" },
            { out: "-rwxr-x--- 750" },
          ],
        },
        {
          k: "texto",
          text: "Repare no `o=` sem nada depois: é o jeito de zerar um trio. E no `u+x`, que não tocou no resto. Em um script de instalação, onde o resultado precisa ser sempre o mesmo, prefira o número. No conserto feito à mão, prefira a letra.",
        },
      ],
    },
    {
      id: "dono-e-grupo",
      title: "Dono e grupo decidem para quem é cada trio",
      covers: ["lx-permissoes--dono-e-grupo"],
      blocks: [
        {
          k: "texto",
          text: "`640` não diz quem lê. Diz que o dono lê e grava e que o grupo lê, e quem são os dois vem do `chown`. `chown root:loja config.ini` troca dono e grupo de uma vez. `chown :loja config.ini`, com os dois-pontos na frente, troca só o grupo, igual ao `chgrp loja config.ini`.",
        },
        {
          k: "terminal",
          title: "O que uma conta comum pode mudar",
          lines: [
            { cmd: "chown caio relatorio.txt" },
            { out: "chown: changing ownership of 'relatorio.txt': Operation not permitted" },
            { cmd: "chgrp adm relatorio.txt" },
            { cmd: "ls -l relatorio.txt" },
            { out: "-rw-r--r-- 1 ana adm 7 Mar  9 18:32 relatorio.txt" },
          ],
        },
        {
          k: "texto",
          text: "Só o root troca o dono. Se qualquer pessoa pudesse dar um arquivo de presente, daria também a culpa por ele e o espaço que ele ocupa na cota. O grupo você troca, desde que o arquivo seja seu e que você participe do grupo novo. A ana está em `adm`, por isso funcionou.",
        },
        {
          k: "texto",
          text: "Serviços rodam com uma conta própria, sem senha e sem login. A tentação é fazer essa conta dona de tudo que ela usa. Pense no dia em que alguém invadir o serviço: tudo que ele pode gravar, o invasor também pode. Se a configuração for do root e o serviço entrar pelo grupo, ele lê o que precisa e não altera nada.",
        },
        {
          k: "comparacao",
          left: {
            title: "O serviço é dono da configuração",
            verdict: "evite",
            text: "Quem controlar o serviço troca o endereço do banco e grava o que quiser no arquivo.",
            code: { lang: "bash", code: "chown loja:loja config.ini\nchmod 600 config.ini" },
          },
          right: {
            title: "O root é dono, o serviço lê pelo grupo",
            verdict: "prefira",
            text: "O serviço abre o arquivo e recebe `Permission denied` se tentar mudar.",
            code: { lang: "bash", code: "chown root:loja config.ini\nchmod 640 config.ini" },
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "configuracao-com-senha",
            kind: "terminal",
            level: "pratica",
            title: "Feche a configuração com senha",
            prompt:
              "O serviço da loja roda com a conta `loja` e lê a senha do banco em `/srv/loja/config.ini`. Hoje qualquer conta lê e altera esse arquivo. Deixe assim: o root é o dono, a conta `loja` lê e não altera, e nenhuma outra conta comum abre o arquivo, nem a sua. Confira com `sudo -u loja cat /srv/loja/config.ini`.",
            setup: {
              users: [{ name: "loja", uid: 990, shell: "/usr/sbin/nologin" }, { name: "caio" }],
              dirs: [{ path: "/srv/loja", mode: "0755", owner: "root", group: "root" }],
              files: {
                "/srv/loja/config.ini": {
                  content: "[banco]\nservidor = 127.0.0.1\nsenha = trocar-na-instalacao\n",
                  mode: "0666",
                  owner: "ana",
                  group: "ana",
                },
              },
            },
            goals: [
              {
                name: "A conta `loja` lê a configuração",
                check: "runuser -u loja -- grep -q senha /srv/loja/config.ini",
                hint: "Dá para ela entrar pelo trio do grupo?",
              },
              {
                name: "A conta `loja` não altera a configuração",
                check:
                  "[ -s /srv/loja/config.ini ] && ! runuser -u loja -- test -w /srv/loja/config.ini && ! runuser -u loja -- test -w /srv/loja",
                hint: "Quem é o dono grava pelo primeiro trio, e o grupo só precisa de `r`.",
              },
              {
                name: "O dono do arquivo é o root",
                check: '[ "$(stat -c %U /srv/loja/config.ini)" = root ]',
              },
              {
                name: "Nenhuma outra conta comum lê",
                check:
                  "[ -s /srv/loja/config.ini ] && ! runuser -u caio -- test -r /srv/loja/config.ini && ! runuser -u ana -- test -r /srv/loja/config.ini",
                hint: "Quem não é o dono nem do grupo cai no último trio.",
              },
            ],
            solution: [
              "sudo chown root:loja /srv/loja/config.ini",
              "sudo chmod 640 /srv/loja/config.ini",
            ],
            hints: [
              "São duas mudanças: quem é o dono e o grupo, e que letras cada um tem.",
              "Com o root de dono, a conta `loja` só entra pelo grupo. Por padrão, a conta criada com `useradd` ganha um grupo com o mesmo nome.",
              "`sudo chown root:loja` no arquivo e depois `sudo chmod 640`. Nesta ordem ou na outra, com `sudo` nas duas.",
            ],
            explain:
              "Depois do `chown` o arquivo deixou de ser seu, e por isso o `chmod` também precisou de `sudo`. Esse trio, dono root, grupo do serviço e modo `640`, é o que os pacotes do Debian usam para arquivos como o `/etc/shadow`, que pertence a `root:shadow`.",
          },
        },
      ],
    },
    {
      id: "muitos-arquivos",
      title: "Uma árvore inteira, e o que ainda vai nascer",
      covers: ["lx-permissoes--recursivo-sem-estrago", "lx-permissoes--umask"],
      blocks: [
        {
          k: "texto",
          text: "`chmod -R` aplica o mesmo modo a tudo que está debaixo da pasta. O problema é que pasta precisa de `x` e arquivo de texto não. Com `-R 755`, toda foto e toda folha de estilo viram executáveis. Com `-R 644`, a pasta perde o `x` e tranca o próprio conteúdo. O `chmod` é a primeira vítima: muda a pasta de cima e não consegue mais entrar nela para continuar.",
        },
        {
          k: "terminal",
          title: "O estrago e o conserto",
          lines: [
            { cmd: "chmod -R 644 site" },
            {
              out: "chmod: cannot access 'site/css': Permission denied\nchmod: cannot access 'site/index.html': Permission denied",
            },
            { cmd: "cat site/index.html" },
            { out: "cat: site/index.html: Permission denied" },
            { cmd: "chmod -R u=rwX,g=rX,o= site" },
            { cmd: "find site -printf '%m %p\\n'" },
            { out: "750 site\n750 site/css\n640 site/css/loja.css\n640 site/index.html" },
          ],
        },
        {
          k: "texto",
          text: "O `X` maiúsculo é a peça que faltava. Ele põe `x` nas pastas e nos arquivos que já tinham `x` para alguém, e deixa os outros em paz. Um comando só, e cada coisa recebe o que faz sentido para ela.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Depois de um `777`, o `X` não resolve",
          text: "Se alguém já rodou `chmod -R 777`, todo arquivo tem `x`, e o `X` maiúsculo mantém. Nesse caso separe os dois tipos: `find site -type d -exec chmod 750 {} +` cuida das pastas e `find site -type f -exec chmod 640 {} +` cuida dos arquivos. O `{}` é onde o `find` escreve os caminhos que achou, e o `+` fecha o comando.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "desfaca-o-777",
            kind: "terminal",
            level: "pratica",
            title: "Desfaça o 777",
            prompt:
              "Alguém rodou `chmod -R 777 /srv/site` para calar um erro. A árvore é sua. Volte ao normal: toda pasta em `750`, todo arquivo em `640`, e `bin/publicar.sh` em `750`, porque ele é um programa. `find /srv/site -printf '%m %p\\n'` mostra tudo de uma vez.",
            setup: {
              dirs: [
                { path: "/srv/site", mode: "0777", owner: "ana", group: "www-data" },
                { path: "/srv/site/bin", mode: "0777", owner: "ana", group: "www-data" },
                { path: "/srv/site/css", mode: "0777", owner: "ana", group: "www-data" },
                { path: "/srv/site/img", mode: "0777", owner: "ana", group: "www-data" },
              ],
              files: {
                "/srv/site/index.html": {
                  content: "<h1>Loja</h1>\n",
                  mode: "0777",
                  owner: "ana",
                  group: "www-data",
                },
                "/srv/site/css/loja.css": {
                  content: "h1 { color: teal; }\n",
                  mode: "0777",
                  owner: "ana",
                  group: "www-data",
                },
                "/srv/site/img/capa de abril.svg": {
                  content: "<svg xmlns='http://www.w3.org/2000/svg'/>\n",
                  mode: "0777",
                  owner: "ana",
                  group: "www-data",
                },
                "/srv/site/bin/publicar.sh": {
                  content: "#!/bin/bash\necho publicado\n",
                  mode: "0777",
                  owner: "ana",
                  group: "www-data",
                },
              },
            },
            goals: [
              {
                name: "Toda pasta está em `750`",
                check: '[ -d /srv/site/css ] && [ -z "$(find /srv/site -type d ! -perm 750)" ]',
                hint: "`find /srv/site -type d` lista só as pastas, a própria `/srv/site` incluída.",
              },
              {
                name: "Todo arquivo comum está em `640`",
                check:
                  '[ -f /srv/site/index.html ] && [ -z "$(find /srv/site -type f ! -name publicar.sh ! -perm 640)" ]',
                hint: "Um dos nomes tem espaço. O `-exec` do `find` lida com isso, e um `for` com `$(find …)` não.",
              },
              {
                name: "`publicar.sh` está em `750` e roda",
                check:
                  '[ "$(stat -c %a /srv/site/bin/publicar.sh)" = 750 ] && runuser -u ana -- /srv/site/bin/publicar.sh > /dev/null',
              },
            ],
            solution: [
              "find /srv/site -type d -exec chmod 750 {} +",
              "find /srv/site -type f -exec chmod 640 {} +",
              "chmod 750 /srv/site/bin/publicar.sh",
            ],
            hints: [
              "Um `chmod -R` com um número só não serve: pasta e arquivo precisam de modos diferentes.",
              "Use dois `find`, um com `-type d` e outro com `-type f`. O programa você acerta por último.",
              "`find /srv/site -type d -exec chmod 750 {} +`. Troque `d` por `f` e `750` por `640` para os arquivos.",
            ],
            explain:
              "O `find` separa pela natureza do item, e não pelo modo que ele tinha, então funciona por pior que esteja o ponto de partida. Existe um caminho em uma linha: `chmod -R a-x,u=rwX,g=rX,o= /srv/site` tira o `x` de tudo e devolve às pastas. O programa também perde o dele, e você ainda precisa do último comando.",
          },
        },
        {
          k: "texto",
          text: "Falta o arquivo que ainda não existe. Quase todo programa que cria um arquivo pede `666`, e o `mkdir` pede `777`. Antes de gravar, o sistema tira desse pedido o que estiver na `umask`. É uma lista do que negar, com os mesmos números do `chmod`.",
        },
        {
          k: "tabela",
          caption: "Com que modo as coisas nascem",
          head: ["umask", "Arquivo", "Pasta", "Quem fica de fora"],
          rows: [
            ["`022`", "`644`", "`755`", "Só o dono grava"],
            ["`027`", "`640`", "`750`", "Os outros não veem nada"],
            ["`077`", "`600`", "`700`", "Só o dono entra"],
          ],
        },
        {
          k: "texto",
          text: "`umask` sozinho mostra o valor atual, e `umask 027` troca. A troca vale para aquele terminal e para o que nascer dali em diante: nada que já existe muda. Para durar, ela vai no `~/.profile` da pessoa ou na linha `UMask=` da unidade do serviço. O valor de partida varia entre distribuições, então olhe antes de supor.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "como-nascem-com-037",
            kind: "prever",
            level: "pratica",
            title: "Com que modo nascem?",
            prompt:
              "Nem o arquivo nem a pasta existem antes. O que o último comando imprime? Escreva as duas linhas.",
            lang: "bash",
            code: "umask 037\ntouch vendas.txt\nmkdir relatorios\nstat -c '%a' vendas.txt relatorios",
            accept: ["640\n740"],
            hints: [
              "Parta de `666` para o arquivo e de `777` para a pasta. O 3 tira `w` e `x` do grupo, o 7 tira tudo dos outros.",
              "No arquivo, o grupo tinha 6, `rw-`. Tirando `w` e `x`, sobra `r--`, que é 4. Não é uma subtração: o `x` já não estava lá.",
            ],
            explain:
              "Sai `640` e `740`. Quem faz a conta como subtração chega em `629`, que nem existe em octal. A umask apaga letras, e apagar uma letra que não estava lá não muda nada.",
          },
        },
      ],
    },
    {
      id: "investigar",
      title: "Onde o acesso parou",
      covers: ["lx-permissoes--investigar-o-acesso-negado"],
      blocks: [
        {
          k: "texto",
          text: "De volta à loja. O arquivo estava em `644`, e mesmo assim o serviço era barrado. Você já tem o que precisa para explicar: para abrir `/srv/loja/config.ini`, o kernel atravessa `/`, depois `srv`, depois `loja`, e cobra o `x` em cada uma. Se uma pasta do caminho negar, o modo do arquivo nem entra em jogo. O `namei -l` mostra o caminho inteiro, um degrau por linha.",
        },
        {
          k: "terminal",
          title: "O caminho, degrau por degrau",
          lines: [
            { cmd: "sudo -u loja cat /srv/loja/config.ini" },
            { out: "cat: /srv/loja/config.ini: Permission denied" },
            { cmd: "id loja" },
            { out: "uid=990(loja) gid=990(loja) groups=990(loja)" },
            { cmd: "sudo namei -l /srv/loja/config.ini" },
            {
              out: "f: /srv/loja/config.ini\ndrwxr-xr-x root root /\ndrwxr-xr-x root root srv\ndrwxr-x--- root root loja\n-rw-r--r-- root root config.ini",
            },
          ],
        },
        {
          k: "texto",
          text: "Leia de cima para baixo com uma pergunta só: que trio vale para a conta `loja` nesta linha, e ele tem `x`? Em `/` e em `srv`, ela cai nos outros, `r-x`, e passa. Na pasta `loja`, o dono e o grupo são root, então ela cai nos outros de novo, e agora o trio é `---`. Parou ali. A menor correção é entregar o grupo da pasta ao serviço: `sudo chgrp loja /srv/loja`. O `r-x` do grupo já estava pronto, esperando o grupo certo.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Quem pede. Em um serviço, a conta está na unidade ou no `ps -o user= -C nome`, e raramente é a sua. `id conta` mostra os grupos.",
            "Por onde. `sudo namei -l` com o caminho completo, a partir da raiz.",
            "O que quer fazer. Ler pede `r` no arquivo. Criar e apagar pedem `w` e `x` na pasta.",
            "Mude o degrau que barrou, e só ele. Teste com `sudo -u conta` antes de reiniciar qualquer coisa.",
            "Tudo parece certo e continua negando? Um `+` no fim do modo, em `ls -l`, indica ACL, que é uma lista extra de permissões. `findmnt` mostra partição montada com `ro` ou `noexec`. SELinux e AppArmor também barram, e deixam registro no log do sistema.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "degrau-que-barra",
            kind: "achar-linha",
            level: "pratica",
            title: "O degrau que barra",
            prompt:
              "O site roda com a conta `web`, que participa dos grupos `web`, `app` e `www-data`. Ele não consegue abrir a nota fiscal. Marque a linha do `namei -l` em que o acesso para.",
            lang: "texto",
            code: "f: /srv/app/envios/2026/nota.pdf\ndrwxr-xr-x root root     /\ndrwxr-xr-x root root     srv\ndrwxr-x--- app  app      app\ndrwxrwx--- app  www-data envios\ndrwx------ bia  bia      2026\n-rw-r--r-- bia  bia      nota.pdf",
            lines: [6],
            hints: [
              "Em cada pasta, descubra primeiro se a conta `web` é dona, do grupo ou dos outros. Depois procure o `x` nesse trio.",
              "`app` e `envios` têm trio de outros vazio, mas a conta `web` está nos dois grupos. Siga descendo.",
            ],
            explain:
              "Em `2026` a conta `web` cai nos outros, e o trio é `---`. A pasta foi criada pela bia com umask `077`, e o arquivo dentro dela, em `644`, nunca chegou a ser consultado. Trocar o grupo da pasta para `www-data` e pôr `g+rx` resolve sem abrir para o resto da máquina.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "quatro-defeitos-no-projeto",
    kind: "terminal",
    level: "desafio",
    title: "Quatro defeitos, três papéis",
    prompt:
      "Três pessoas usam `/srv/projeto/docs`, onde estão `plano.txt` e `orcamento.txt`:\n- a bia edita os dois e cria arquivos na pasta;\n- o caio só lê;\n- o davi não entra.\nBia e caio participam do grupo `projeto`, davi não. Alguém mexeu e deixou quatro defeitos entre as pastas e os arquivos. Encontre cada um com `sudo namei -l`, `sudo ls -l` e testes com `sudo -u`, e corrija sem abrir nada além disso.",
    setup: {
      users: [
        { name: "bia", groups: ["projeto"] },
        { name: "caio", groups: ["projeto"] },
        { name: "davi" },
      ],
      dirs: [
        { path: "/srv/projeto", mode: "0740", owner: "bia", group: "projeto" },
        { path: "/srv/projeto/docs", mode: "0770", owner: "bia", group: "projeto" },
      ],
      files: {
        "/srv/projeto/docs/plano.txt": {
          content: "1. Abrir a segunda loja em abril\n2. Contratar duas pessoas\n",
          mode: "0640",
          owner: "root",
          group: "projeto",
        },
        "/srv/projeto/docs/orcamento.txt": {
          content: "reforma;18000\nestoque;25000\n",
          mode: "0604",
          owner: "bia",
          group: "projeto",
        },
      },
    },
    goals: [
      {
        name: "A bia edita o plano e o orçamento",
        check:
          "runuser -u bia -- test -r /srv/projeto/docs/plano.txt -a -w /srv/projeto/docs/plano.txt && runuser -u bia -- test -r /srv/projeto/docs/orcamento.txt -a -w /srv/projeto/docs/orcamento.txt",
        hint: "Um dos arquivos não é dela. Pelo trio do grupo, ela só lê.",
      },
      {
        name: "A bia cria arquivos em `docs`",
        check: "runuser -u bia -- touch /srv/projeto/docs/ata-nova.txt",
      },
      {
        name: "O caio lê os dois documentos",
        check:
          "runuser -u caio -- cat /srv/projeto/docs/plano.txt /srv/projeto/docs/orcamento.txt > /dev/null",
        hint: "São dois bloqueios: um na primeira pasta, outro no trio do grupo de um dos arquivos.",
      },
      {
        name: "O caio não altera, não cria e não apaga",
        check:
          "[ -s /srv/projeto/docs/plano.txt ] && [ -s /srv/projeto/docs/orcamento.txt ] && ! runuser -u caio -- test -w /srv/projeto/docs/plano.txt && ! runuser -u caio -- test -w /srv/projeto/docs/orcamento.txt && ! runuser -u caio -- touch /srv/projeto/docs/teste-do-caio 2> /dev/null",
        hint: "Criar e apagar dependem da pasta. Que letra o grupo tem em `docs` e não deveria ter?",
      },
      {
        name: "O davi não entra",
        check:
          "[ -s /srv/projeto/docs/plano.txt ] && ! runuser -u davi -- test -r /srv/projeto && ! runuser -u davi -- test -x /srv/projeto && ! runuser -u davi -- cat /srv/projeto/docs/plano.txt > /dev/null 2>&1 && ! runuser -u davi -- cat /srv/projeto/docs/orcamento.txt > /dev/null 2>&1",
        hint: "Os outros não precisam de nenhuma letra na primeira pasta.",
      },
      {
        name: "Os dois documentos não viraram programas",
        check:
          '[ -s /srv/projeto/docs/plano.txt ] && [ -s /srv/projeto/docs/orcamento.txt ] && [ -z "$(find /srv/projeto -type f -perm /111)" ]',
        hint: "Um número só com `-R` serve para as pastas e põe `x` nos arquivos.",
      },
    ],
    solution: [
      "sudo namei -l /srv/projeto/docs/plano.txt",
      "sudo ls -l /srv/projeto/docs",
      "sudo chmod 750 /srv/projeto /srv/projeto/docs",
      "sudo chown bia /srv/projeto/docs/plano.txt",
      "sudo chmod 640 /srv/projeto/docs/orcamento.txt",
    ],
    hints: [
      "Monte a tabela antes: para cada pessoa, que trio vale em cada linha do `namei -l`? A bia é dona, o caio é do grupo, o davi é dos outros.",
      "Os defeitos: falta uma letra na primeira pasta, sobra uma na segunda, um arquivo está com o dono errado e o outro com o trio do grupo vazio.",
      "As duas pastas ficam em `750` e os dois arquivos em `640`, tudo de `bia:projeto`. Descubra qual comando cada um precisa.",
    ],
    explain:
      "Com três papéis, três trios bastam: dona, grupo que lê, resto de fora. Os defeitos eram `740` na primeira pasta (o grupo listava e não atravessava), `770` em `docs` (o grupo apagava arquivos), `plano.txt` do root (a bia só lia) e `604` no orçamento (o davi teria mais direito que o caio, se passasse da porta). Quando aparecer um quarto papel, os trios acabam, e é aí que entram as ACLs do próximo tópico.",
  },
  recap: [
    "O kernel usa só o primeiro trio que serve para quem pede: dono, depois grupo, depois outros.",
    "Em pasta, `r` lista, `x` atravessa e `w` cria e apaga. O modo do arquivo não impede que alguém o apague.",
    "Número troca o modo inteiro, letra ajusta um pedaço. Em árvore, use `X` maiúsculo ou separe com `find`.",
    "Serviço lê pelo grupo, com dono root e modo `640`.",
    "Umask apaga letras do que vai nascer e não toca no que existe.",
    "Acesso negado se investiga pelo caminho inteiro, com `namei -l`, e se corrige no degrau que barrou.",
  ],
};
