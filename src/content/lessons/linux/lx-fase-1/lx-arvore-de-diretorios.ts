import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "lx-arvore-de-diretorios",
  opening:
    "Você herda um servidor que ninguém documentou. O site está no ar, e às 16h chega o pedido: trocar o endereço do banco. Em que arquivo? Uma busca por `.conf` na máquina inteira devolve centenas de nomes. Um colega olha por cima do seu ombro, abre duas pastas e aponta o arquivo certo, sem buscar nada. O que ele sabe que a busca não sabe?",
  goal: "No fim você diz em que pasta procurar a configuração, o log e os dados de um serviço, acha o que encheu o disco e separa o que pode ser apagado do que derrubaria a máquina.",
  chapters: [
    {
      id: "onde-voce-esta",
      title: "Uma árvore só, dois jeitos de dizer o caminho",
      covers: ["lx-arvore-de-diretorios--caminhos-e-cd"],
      blocks: [
        {
          k: "texto",
          text: "No Linux não existe `C:` nem `D:`. Tudo pendura de uma pasta só, a raiz, escrita `/`. Um segundo disco ou um pendrive entra como mais uma pasta em algum ponto dessa árvore. Por isso todo arquivo tem um endereço completo que começa na raiz, como `/var/log/syslog`. Esse é o caminho absoluto, e ele vale de qualquer lugar.",
        },
        {
          k: "texto",
          text: "O shell sempre está parado em alguma pasta, e o `pwd` diz qual. Um caminho que não começa com `/` parte dali: é o relativo. `log/syslog` só chega ao arquivo se você estiver em `/var`.",
        },
        {
          k: "terminal",
          title: "Andando pela árvore",
          lines: [
            { cmd: "cd /var/log" },
            { cmd: "cd apt" },
            { cmd: "pwd" },
            { out: "/var/log/apt" },
            { cmd: "cd ../.." },
            { cmd: "pwd" },
            { out: "/var" },
            { cmd: "cd -" },
            { out: "/var/log/apt" },
            { cmd: "cd" },
            { cmd: "cd var/log" },
            { out: "-bash: cd: var/log: No such file or directory" },
          ],
        },
        {
          k: "tabela",
          caption: "Atalhos que valem em qualquer comando",
          head: ["Escrito assim", "Quer dizer"],
          rows: [
            ["`.`", "A pasta em que você está"],
            ["`..`", "A pasta de cima. `../..` sobe duas"],
            ["`~`", "A sua casa, como `/home/ana`. `cd` sozinho leva para lá"],
            ["`cd -`", "Volta à pasta anterior e mostra qual era"],
          ],
        },
        {
          k: "texto",
          text: "Olhe o último erro. Faltou uma barra no começo, então o shell procurou `/home/ana/var/log`. A mensagem repete só o que você digitou, e o engano passa batido. Quando um caminho que você tem certeza que existe não é encontrado, confira a barra inicial e rode `pwd`.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Em script, prefira o absoluto",
          text: "Um script que grava em `logs/hoje.txt` funciona na pasta em que você testou. Quando outro programa o chama, a pasta de partida é outra, e o arquivo aparece num lugar estranho ou não aparece.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-voce-foi-parar",
            kind: "prever",
            level: "aquecimento",
            title: "Onde você foi parar?",
            prompt:
              "Siga os passos de cabeça, a partir de qualquer pasta. O que os dois `pwd` imprimem? Escreva uma linha para cada um.",
            lang: "bash",
            code: "cd /var/log\ncd ../lib/dpkg\npwd\ncd ../../../etc/ssh\ncd ..\npwd",
            accept: ["/var/lib/dpkg\n/etc"],
            hints: [
              "Cada `..` corta o último nome do caminho. De `/var/log`, sobra `/var`.",
              "De `/var/lib/dpkg`, três `..` levam até a raiz. Dali você desce para `etc/ssh` e sobe um.",
            ],
            explain:
              "Em `..` o caminho encolhe, e o resto é colado no fim. Na raiz, `cd ..` não sai do lugar: acima dela não há nada. O mesmo destino poderia ser escrito de uma vez, `cd /etc`, e num servidor em que você está com pressa isso é mais seguro que contar pontos.",
          },
        },
      ],
    },
    {
      id: "ler-a-lista",
      title: "Leia a lista antes de mexer",
      covers: ["lx-arvore-de-diretorios--listar-com-ls"],
      blocks: [
        {
          k: "texto",
          text: "Ao chegar numa pasta desconhecida, `ls -lh` conta mais que o nome dos arquivos. O `-l` abre uma linha por item e o `-h` escreve o tamanho em K, M e G.",
        },
        {
          k: "terminal",
          title: "A pasta da loja",
          lines: [
            { cmd: "ls -lh /srv/loja" },
            {
              out: "total 2.1M\ndrwxr-xr-x 2 ana www-data 4.0K Mar  9 18:32 fotos\n-rw-r--r-- 1 ana www-data   14 Mar  9 18:32 index.html\n-rw-r--r-- 1 ana www-data 2.0M Mar 10 08:05 precos.csv",
            },
          ],
        },
        {
          k: "tabela",
          caption: "A linha de `precos.csv`, da esquerda para a direita",
          head: ["Pedaço", "O que é"],
          rows: [
            [
              "`-rw-r--r--`",
              "Tipo e permissões. A primeira letra é `-` em arquivo, `d` em pasta e `l` em atalho",
            ],
            ["`1`", "Quantos nomes esse arquivo tem. A próxima aula explica"],
            ["`ana`", "A conta dona"],
            ["`www-data`", "O grupo"],
            ["`2.0M`", "O tamanho"],
            ["`Mar 10 08:05`", "Quando o conteúdo mudou pela última vez"],
          ],
        },
        {
          k: "lista",
          items: [
            "`-a` inclui os nomes que começam com ponto. Eles ficam escondidos por costume, e muita configuração pessoal mora neles.",
            "`-t` põe o que mudou por último no topo. Num servidor que quebrou hoje, `ls -lt /etc` é uma das primeiras coisas a olhar.",
            "`-S` põe o maior no topo.",
            "`-d` mostra a própria pasta em vez de abrir o conteúdo. Sem ele você nunca vê o dono e a permissão da pasta.",
          ],
        },
        {
          k: "texto",
          text: "Se o pacote `tree` estiver instalado, `tree -L 2 /srv` desenha dois níveis de uma vez, com as linhas ligando cada item à pasta dele.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "`4.0K` não é o tamanho da pasta",
          text: "A pasta `fotos` aparece com `4.0K`, e dentro dela há mais de um giga. O `ls` mostra quanto ocupa a lista de nomes da pasta, sem somar os arquivos. Quem soma é o `du`: `du -sh /srv/loja/fotos` responde `1.2G`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "uma-letra-para-cada-pergunta",
            kind: "lacunas",
            level: "aquecimento",
            title: "Uma letra para cada pergunta",
            prompt:
              "Cada comentário diz o que você quer saber. Complete com uma letra só em cada lacuna. Maiúscula e minúscula são opções diferentes.",
            lang: "bash",
            template:
              "# o que mudou por último em /etc, do mais novo para o mais antigo\nls -l{{1}} /etc\n\n# dono e permissão da pasta /srv/loja, sem abrir o conteúdo\nls -l{{2}} /srv/loja\n\n# tudo o que há na sua casa, inclusive os nomes que começam com ponto\nls -l{{3}} ~\n\n# os itens de /var/log, do maior para o menor\nls -l{{4}} /var/log",
            blanks: [
              { accept: ["t"] },
              { accept: ["d"] },
              { accept: ["a", "A"] },
              { accept: ["S"] },
            ],
            hints: [
              "Pense em inglês: time, directory, all, size.",
              "A de tamanho é a única maiúscula. `-s` minúsculo existe e faz outra coisa: mostra os blocos ocupados.",
            ],
            explain:
              "As letras se juntam: `ls -lhS` lista, humaniza e ordena por tamanho. Em `ls -la` aparecem também `.` e `..`, e o `-A` maiúsculo mostra os ocultos sem esses dois.",
          },
        },
      ],
    },
    {
      id: "o-mapa",
      title: "O mapa que o seu colega tem na cabeça",
      covers: ["lx-arvore-de-diretorios--mapa-do-fhs", "lx-arvore-de-diretorios--usr-e-usr-local"],
      blocks: [
        {
          k: "texto",
          text: "As pastas da raiz seguem um padrão escrito, o FHS (Filesystem Hierarchy Standard), que as distribuições adotam com poucas diferenças. Cada pasta responde a uma pergunta: isto é configuração, programa, dado ou informação da hora?",
        },
        {
          k: "diagrama",
          caption: "As pastas que resolvem quase toda procura. `man hier` traz a lista completa",
          diagram: {
            type: "arvore",
            root: {
              label: "/",
              children: [
                { label: "etc", hint: "configuração da máquina" },
                { label: "home", hint: "a casa de cada pessoa; a do root é /root" },
                {
                  label: "usr",
                  hint: "programas instalados por pacote",
                  children: [{ label: "local", hint: "o que você instala à mão" }],
                },
                {
                  label: "var",
                  hint: "o que cresce com o uso",
                  accent: true,
                  children: [
                    { label: "lib", hint: "dados dos serviços" },
                    { label: "log", hint: "registros" },
                    { label: "cache", hint: "dá para refazer" },
                  ],
                },
                { label: "opt", hint: "programa de terceiros, em bloco" },
                { label: "srv", hint: "o que a máquina entrega a quem visita" },
                { label: "boot", hint: "o kernel e o carregador" },
              ],
            },
          },
        },
        {
          k: "texto",
          text: "Um serviço não mora numa pasta só. Ele se espalha por função, e é isso que o seu colega sabe. Veja o PostgreSQL, um banco de dados, instalado por pacote no Debian ou no Ubuntu:",
        },
        {
          k: "tabela",
          caption: "Um serviço, quatro endereços",
          head: ["O quê", "Onde", "Quando você vai lá"],
          rows: [
            ["Configuração", "`/etc/postgresql`", "Para mudar porta, memória ou quem conecta"],
            ["Dados", "`/var/lib/postgresql`", "Para medir o tamanho. Nunca para editar à mão"],
            ["Registros", "`/var/log/postgresql`", "Quando algo falhou e você quer o motivo"],
            ["Programa", "`/usr/lib/postgresql`", "Quase nunca: o pacote cuida dele"],
          ],
        },
        {
          k: "texto",
          text: "A diferença entre famílias aparece aqui. Na família Red Hat, a configuração desse banco fica junto com os dados, em `/var/lib/pgsql/data`. O mapa diz onde olhar primeiro. Se não estiver lá, a documentação do pacote diz a exceção.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-voce-procura-primeiro",
            kind: "associar",
            level: "pratica",
            title: "Onde você procura primeiro?",
            prompt:
              "Ligue cada coisa à pasta em que ela deveria estar. Dois pares se parecem: pense em quem lê aquele dado, o programa ou o visitante.",
            pairs: [
              { left: "A lista de contas e o nome de rede da máquina", right: "`/etc`" },
              { left: "As tabelas que o banco grava e só ele abre", right: "`/var/lib`" },
              { left: "As fotos que o site entrega a quem visita", right: "`/srv`" },
              {
                left: "Um programa comprado, que vem com a própria pasta inteira",
                right: "`/opt`",
              },
              { left: "O kernel que sobe quando a máquina liga", right: "`/boot`" },
              { left: "As configurações pessoais do administrador", right: "`/root`" },
            ],
            hints: [
              "Descarte pelo tipo: configuração, dado de serviço, dado servido, programa, partida.",
              "Tabela de banco ninguém de fora abre: é estado do serviço, em `/var/lib`. Foto que vai para o visitante é dado servido.",
            ],
            explain:
              "Nem todo servidor obedece. No Debian, o Apache vem configurado para servir `/var/www/html`, e não `/srv`. O mapa continua útil: ele diz qual é o lugar esperado, e o que foge dele merece uma linha na documentação que você vai escrever.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "em-que-arquivo",
            kind: "terminal",
            level: "pratica",
            title: "Em que arquivo?",
            prompt:
              "Este é o servidor da abertura, com um serviço chamado `loja` e nenhuma documentação. Anote em `~/mapa.txt` três linhas, sem espaço em volta do `=`:\n- `config=`, o caminho completo do arquivo em que se troca o endereço do banco;\n- `log=`, o caminho completo do registro em que a loja anota os erros;\n- `dados=`, o caminho completo da pasta em que ela guarda os pedidos.\nHá um exemplo e uma cópia antiga com o mesmo nome, e mudar esses não muda nada. `ls pasta` lista, `cat arquivo` mostra o conteúdo, e `echo cor=azul >> ~/mapa.txt` acrescenta uma linha.",
            setup: {
              files: {
                "/etc/loja/loja.conf": "porta = 8080\nbanco = 10.0.0.31\n",
                "/usr/share/doc/loja/loja.conf":
                  "# exemplo que vem com o pacote\nporta = 8080\nbanco = 127.0.0.1\n",
                "/var/backups/loja.conf": "porta = 8080\nbanco = 10.0.0.9\n",
                "/var/log/loja/acesso.log": "2026-03-10 14:20:07 GET /ofertas 200\n",
                "/var/log/loja/erro.log":
                  "2026-03-10 14:21:40 sem resposta do banco em 10.0.0.31\n",
                "/var/lib/loja/pedidos.db": { content: "@tamanho:40M" },
                "/var/cache/loja/oferta-1.jpg": { content: "@tamanho:90K" },
                "/srv/loja/index.html": "<h1>Loja</h1>\n",
              },
            },
            goals: [
              {
                name: "`config` aponta o arquivo que o serviço lê",
                check:
                  '[ "$(grep "^config=" /home/ana/mapa.txt | tr -d " ")" = config=/etc/loja/loja.conf ]',
                hint: "Configuração da máquina mora em `/etc`, quase sempre numa pasta com o nome do serviço. O que está em `/usr/share/doc` é documentação.",
              },
              {
                name: "`log` aponta o registro de erros",
                check:
                  '[ "$(grep "^log=" /home/ana/mapa.txt | tr -d " ")" = log=/var/log/loja/erro.log ]',
                hint: "`ls /var/log/loja` mostra dois arquivos. `cat` diz qual deles guarda erros.",
              },
              {
                name: "`dados` aponta a pasta dos pedidos",
                check:
                  '[ "$(grep -c "^dados=" /home/ana/mapa.txt)" = 1 ] && grep -Eqx "dados=/var/lib/loja/? *" /home/ana/mapa.txt',
                hint: "É a pasta, e não o arquivo. Pedido ninguém refaz, então não está no cache. Também não é página que o visitante recebe.",
              },
            ],
            solution: [
              "ls /etc/loja",
              "cat /etc/loja/loja.conf",
              "echo config=/etc/loja/loja.conf >> ~/mapa.txt",
              "cat /var/log/loja/erro.log",
              "echo log=/var/log/loja/erro.log >> ~/mapa.txt",
              "ls /var/lib/loja",
              "echo dados=/var/lib/loja >> ~/mapa.txt",
            ],
            hints: [
              "São as três primeiras linhas da tabela do PostgreSQL, com outro nome de serviço.",
              "Comece por `ls /etc/loja`. Depois troque o começo do caminho: `/var/log/loja` e `/var/lib/loja`.",
              "Errou uma linha? `rm ~/mapa.txt` recomeça do zero, e `cat ~/mapa.txt` mostra o que já tem.",
            ],
            explain:
              "Foi o que o seu colega fez em duas pastas: a função diz o endereço, e o nome do serviço completa. Uma busca por `loja.conf` traria três arquivos com o mesmo nome e nenhuma pista de qual vale. No trabalho, confirme antes de mudar: a documentação do serviço diz qual arquivo ele lê.",
          },
        },
        {
          k: "texto",
          text: "Dentro de `/usr` há uma fronteira que evita muito retrabalho. `/usr/bin` e `/usr/lib` pertencem ao gerenciador de pacotes: ele grava, substitui e remove ali sem perguntar. `/usr/local` é seu. O padrão exige que uma atualização do sistema não sobrescreva o que está nela. Script da equipe vai para `/usr/local/bin`, que já está no `PATH`.",
        },
        {
          k: "terminal",
          title: "`/bin` virou atalho",
          lines: [
            { cmd: "ls -ld /bin /sbin /lib" },
            {
              out: "lrwxrwxrwx 1 root root 7 Feb  3 11:04 /bin -> usr/bin\nlrwxrwxrwx 1 root root 7 Feb  3 11:04 /lib -> usr/lib\nlrwxrwxrwx 1 root root 8 Feb  3 11:04 /sbin -> usr/sbin",
            },
            { cmd: "readlink -f /bin/ls" },
            { out: "/usr/bin/ls" },
          ],
        },
        {
          k: "texto",
          text: "O `l` no começo e a seta dizem que `/bin` é só outro nome para `/usr/bin`. As distribuições atuais juntaram as duas, e o atalho ficou para que os caminhos antigos continuem valendo. Há um conteúdo só, visto por duas portas.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "`sudo`, por enquanto",
          text: "Fora da sua casa, quase tudo pertence ao administrador, o `root`. Pôr `sudo` na frente roda aquele comando, e só ele, como `root`. O assunto tem uma aula própria no fim desta fase. Até lá, leia o comando de novo antes de apertar Enter: o `root` não recebe aviso.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-script-na-pasta-dos-pacotes",
            kind: "terminal",
            level: "pratica",
            title: "O script na pasta dos pacotes",
            prompt:
              "Um colega instalou o script da equipe em `/usr/bin/etiqueta`, território do gerenciador de pacotes. Tire dali e ponha na pasta que é sua. No fim:\n- qualquer conta da máquina roda `etiqueta 482`, de qualquer pasta, sem escrever o caminho;\n- não sobra cópia nem atalho no lugar antigo.\nO `mv origem destino` muda um arquivo de lugar, e as duas pastas pertencem ao `root`.",
            setup: {
              users: [{ name: "bia" }],
              files: {
                "/usr/bin/etiqueta": {
                  content: '#!/bin/bash\necho "etiqueta do pedido $1"\n',
                  mode: "0755",
                },
              },
            },
            goals: [
              {
                name: "O script está em `/usr/local/bin`",
                check: "[ -f /usr/local/bin/etiqueta ]",
                hint: "`/usr/local` tem as mesmas divisões de `/usr`. Qual delas guarda programas que todos usam?",
              },
              {
                name: "Outra conta roda `etiqueta 482` de qualquer pasta",
                check:
                  "runuser -l bia -c 'cd /tmp && etiqueta 482' 2>/dev/null | grep -qx 'etiqueta do pedido 482'",
                hint: "`type etiqueta` mostra de onde o shell está tirando o comando.",
              },
              {
                name: "`/usr/bin` ficou só com o que é dos pacotes",
                check: "[ ! -e /usr/bin/etiqueta ] && [ ! -L /usr/bin/etiqueta ]",
                hint: "Copiar deixa o original para trás. Confira com `ls -l /usr/bin/etiqueta`.",
              },
            ],
            solution: ["sudo mv /usr/bin/etiqueta /usr/local/bin/", "etiqueta 482"],
            hints: [
              "O destino é a pasta de programas dentro de `/usr/local`.",
              "`sudo mv /usr/bin/etiqueta /usr/local/bin/`. A barra no fim diz que o destino é uma pasta.",
            ],
            explain:
              "Se um pacote futuro trouxer um programa chamado `etiqueta`, ele vai para `/usr/bin` e o seu continua onde está. O `PATH` procura em `/usr/local/bin` antes, então o da equipe ainda ganha. Para um script só seu, `~/.local/bin` ou `~/bin` bastaria.",
          },
        },
      ],
    },
    {
      id: "onde-o-disco-enche",
      title: "Onde o disco enche",
      covers: ["lx-arvore-de-diretorios--var-e-temporarios"],
      blocks: [
        {
          k: "texto",
          text: "Programa instalado não cresce sozinho. O que cresce é `/var`: registros, pacotes baixados, bancos. Quando chega o alarme de disco cheio, a procura começa ali, e a pasta em que você acha o culpado já diz se dá para apagar.",
        },
        {
          k: "tabela",
          caption: "O que cada pasta promete",
          head: ["Pasta", "O que guarda", "Dá para apagar?"],
          rows: [
            [
              "`/var/cache`",
              "O que o programa consegue refazer",
              "Sim. De preferência pelo dono, como `apt clean`",
            ],
            [
              "`/var/log`",
              "O que aconteceu",
              "O antigo, depois de decidir por quanto tempo guardar",
            ],
            ["`/var/lib`", "O estado dos serviços: bancos, lista de pacotes", "Não"],
            [
              "`/var/spool`",
              "Filas: e-mail por sair, tarefas agendadas",
              "Não. É trabalho por fazer",
            ],
            ["`/tmp`", "Rascunho de curta duração", "Pode sumir no reinício"],
            [
              "`/var/tmp`",
              "Rascunho que precisa atravessar o reinício",
              "Uma limpeza periódica passa",
            ],
          ],
        },
        {
          k: "texto",
          text: "O `df -h /` mostra quanto resta no disco. O `du -sh pasta` soma o que há dentro de uma pasta. Com os dois você desce um andar por vez, sempre na maior:",
        },
        {
          k: "terminal",
          title: "Seguindo o maior número",
          lines: [
            { cmd: "sudo du -sh /var/cache /var/lib /var/log /var/spool" },
            { out: "8.1G\t/var/cache\n12G\t/var/lib\n3.1G\t/var/log\n16K\t/var/spool" },
            { cmd: "sudo du -sh /var/cache/*" },
            { out: "12K\t/var/cache/apt\n4.0K\t/var/cache/man\n8.1G\t/var/cache/miniaturas" },
          ],
        },
        {
          k: "texto",
          text: "O asterisco vira a lista de tudo o que há na pasta. O `sudo` entra porque o `du` precisa abrir pastas de outras contas. Sem ele, saem linhas de `Permission denied` e o total fica menor do que é.",
        },
        {
          k: "pense",
          question:
            "`/var/lib` é a maior, com 12 GB. Um colega sugere apagar tudo ali porque `lib` lembra biblioteca, e biblioteca se reinstala. O que se perde?",
          answer:
            "Os bancos de dados e a lista de pacotes instalados, em `/var/lib/dpkg`, entre outros. Biblioteca de programa fica em `/usr/lib`. Aqui o nome engana: `/var/lib` guarda o que os serviços gravaram enquanto trabalhavam, e nenhum pacote devolve isso.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "disco-cheio-sem-perder-dado",
            kind: "terminal",
            level: "pratica",
            title: "O disco encheu na hora do almoço",
            prompt:
              "O `df -h /` mostra 100%. Ache o que cresceu em `/var` e libere pelo menos 12 GB, com estas condições:\n- o banco fica inteiro;\n- o log da loja fica como está, porque você precisa achar nele a compra 4821;\n- a pasta que você limpar continua existindo, e o site ainda grava nela.\nPara apagar arquivos, use `rm caminho`. Não há lixeira.",
            setup: {
              dirs: [
                {
                  path: "/var/cache/miniaturas",
                  mode: "0755",
                  owner: "www-data",
                  group: "www-data",
                },
              ],
              files: {
                "/var/cache/miniaturas/lote-01.bin": {
                  content: "@tamanho:8G",
                  owner: "www-data",
                  group: "www-data",
                },
                "/var/cache/miniaturas/lote-02.bin": {
                  content: "@tamanho:6G",
                  owner: "www-data",
                  group: "www-data",
                },
                "/var/lib/postgresql/16/main/base/16384/24601": { content: "@tamanho:12G" },
                "/var/log/loja/acesso.log": {
                  content:
                    "@tamanho:8G\n2026-03-10 09:12:40 compra 4820 aprovada\n2026-03-10 09:13:02 compra 4821 recusada pelo banco\n",
                },
              },
            },
            goals: [
              {
                name: "Há pelo menos 12 GB livres em `/`",
                check: '[ "$(df --output=avail -BG / | tail -n 1 | tr -dc 0-9)" -ge 12 ]',
                hint: "`sudo du -sh /var/*` e desça na maior que pode ser refeita. `df -h /` mostra quanto você já liberou.",
              },
              {
                name: "O banco está inteiro",
                check:
                  '[ "$(stat -c %s /var/lib/postgresql/16/main/base/16384/24601)" -ge 12884901888 ]',
                hint: "O que está em `/var/lib` ninguém refaz.",
              },
              {
                name: "O log ainda responde sobre a compra 4821",
                check:
                  'grep -q "compra 4821" /var/log/loja/acesso.log && [ "$(stat -c %s /var/log/loja/acesso.log)" -ge 8000000000 ]',
                hint: "Neste caso o log é prova. O espaço tem que sair de outro lugar.",
              },
              {
                name: "O site ainda grava na pasta das miniaturas",
                check: "runuser -u www-data -- test -w /var/cache/miniaturas",
                hint: "Apague os arquivos de dentro, e deixe a pasta. Se ela já se foi, o dono da nova precisa ser `www-data`.",
              },
            ],
            solution: [
              "sudo du -sh /var/*",
              "sudo du -sh /var/cache/*",
              "ls -lh /var/cache/miniaturas",
              "sudo rm /var/cache/miniaturas/*",
              "df -h /",
            ],
            hints: [
              "Três pastas passam de 8 GB. Classifique cada uma antes de tocar: cache, estado ou registro?",
              "O nome conta: `miniaturas` está em `/var/cache`, e miniatura se gera de novo a partir da foto.",
              "`sudo rm /var/cache/miniaturas/*` apaga o conteúdo e deixa a pasta.",
            ],
            explain:
              "A pasta decidiu por você: cache se refaz, estado não. No trabalho real, avise antes, porque o site vai ficar mais lento enquanto recria as miniaturas. E anote a causa: se o cache encheu uma vez sem limite, vai encher de novo.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-cada-programa-grava",
            kind: "associar",
            level: "pratica",
            title: "Onde cada programa deveria gravar?",
            prompt:
              "Você vai escrever um serviço que grava cinco coisas. Escolha a pasta de cada uma pelo tempo que ela precisa durar.",
            pairs: [
              { left: "Um cálculo intermediário, usado por alguns segundos", right: "`/tmp`" },
              {
                left: "Um download de 6 GB que continua amanhã, mesmo se a máquina reiniciar",
                right: "`/var/tmp`",
              },
              { left: "Os pedidos que o serviço não pode perder", right: "`/var/lib`" },
              { left: "As miniaturas feitas a partir das fotos", right: "`/var/cache`" },
              { left: "As mensagens de erro de cada dia", right: "`/var/log`" },
            ],
            hints: [
              "Pergunte duas coisas: alguém consegue refazer? E precisa sobreviver ao reinício?",
              "Só dois são rascunho. O que passa do reinício vai para `/var/tmp`.",
            ],
            explain:
              "O `/tmp` engana quem testa numa máquina só: em várias distribuições ele fica na memória e some ao desligar; em outras fica no disco e dura até uma limpeza. Programa que conta com ele para guardar algo funciona até o primeiro reinício.",
          },
        },
      ],
    },
    {
      id: "o-que-nao-esta-no-disco",
      title: "Pastas que não estão no disco",
      covers: ["lx-arvore-de-diretorios--proc-e-sys", "lx-arvore-de-diretorios--dev-e-run"],
      blocks: [
        {
          k: "texto",
          text: "Algumas pastas da raiz não guardam nada. `/proc` e `/sys` são janelas para o kernel: você lê um arquivo, e o kernel escreve a resposta naquele instante. Leia de novo e o número muda.",
        },
        {
          k: "terminal",
          title: "Zero bytes, e mesmo assim há texto",
          lines: [
            { cmd: "ls -l /proc/meminfo" },
            { out: "-r--r--r-- 1 root root 0 Mar  7 09:14 /proc/meminfo" },
            { cmd: "head -n 2 /proc/meminfo" },
            { out: "MemTotal:        2014336 kB\nMemFree:          850884 kB" },
          ],
        },
        {
          k: "texto",
          text: "O tamanho é zero porque nada está guardado. O `ls` pergunta quanto o arquivo ocupa; o `head` manda o kernel produzir. É por isso que limpar `/proc` não libera espaço nenhum.",
        },
        {
          k: "tabela",
          caption: "Perguntas que o kernel responde",
          head: ["Caminho", "Responde"],
          rows: [
            ["`/proc/meminfo`", "Memória total, livre e disponível"],
            ["`/proc/cpuinfo`", "Uma ficha por processador, numeradas a partir do 0"],
            [
              "`/proc/2310/`",
              "Tudo sobre o processo 2310: `exe` aponta o programa e `cwd`, a pasta em que ele está",
            ],
            ["`/sys/block`", "Os discos que o kernel enxerga"],
            ["`/sys/class/net/eth0/address`", "O endereço físico da placa de rede"],
          ],
        },
        {
          k: "texto",
          text: "`/dev` traz os dispositivos com cara de arquivo. No `ls -l`, a primeira letra é `b` nos discos, lidos em blocos, e `c` nos que entregam um caractere por vez, como o terminal. Dois não são aparelho nenhum: `/dev/null` engole tudo o que você manda, e `/dev/zero` entrega zeros sem parar.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Gravar em `/dev/sda` é gravar no disco",
          text: "Mandar texto para `/dev/null` não faz nada. Mandar para `/dev/sda`, como `root`, escreve por cima do começo do disco, onde estão as partições. Não aparece pergunta nem aviso.",
        },
        {
          k: "texto",
          text: "Falta `/run`. Ele vive na memória e recomeça vazio a cada partida. Ali ficam o número do processo de cada serviço e os sockets, os pontos de conversa entre programas. Você vai topar com `/var/run` em textos antigos: hoje é um atalho para `/run`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tamanho-e-linhas-de-um-arquivo-do-proc",
            kind: "prever",
            level: "aquecimento",
            title: "Quanto mede, quanto traz?",
            prompt:
              "O `/proc/version` responde com uma linha: a versão do kernel. O `stat -c %s` imprime o tamanho em bytes, e o `wc -l` conta as linhas e repete o nome do arquivo. O que sai?",
            lang: "bash",
            code: "stat -c %s /proc/version\nwc -l /proc/version",
            accept: ["0\n1 /proc/version"],
            hints: [
              "O `stat` pergunta o tamanho sem ler o conteúdo, igual ao `ls`.",
              "O `wc` abre e lê. Aí o kernel responde de verdade.",
            ],
            explain:
              "Saem `0` e `1 /proc/version`. A diferença pega programas também: ferramenta que decide pelo tamanho acha que o arquivo está vazio. Uma cópia feita com `cp` para a sua casa sai com o texto, porque o `cp` lê até o fim.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "ficha-do-servidor",
            kind: "terminal",
            level: "pratica",
            title: "Interrogue o kernel",
            prompt:
              "O inventário da empresa quer quatro fatos desta máquina, sem instalar nada. Grave em `~/ficha.txt`, uma linha por fato, sem espaço em volta do `=`:\n- `memoria_kb=`, o `MemTotal` de `/proc/meminfo`, só o número;\n- `cpus=`, quantos processadores há em `/proc/cpuinfo`;\n- `mac=`, o endereço físico da placa `eth0`, lido em `/sys`;\n- `programa=`, o caminho do programa que roda no processo 2310.\n`echo cor=azul >> ~/ficha.txt` acrescenta uma linha ao arquivo.",
            setup: {
              files: {
                "/opt/coletor/bin/coletor": { content: "@tamanho:3M", mode: "0755" },
              },
              processes: [
                { pid: 2310, user: "ana", command: "/opt/coletor/bin/coletor --porta 9100" },
              ],
            },
            goals: [
              {
                name: "`memoria_kb` tem o total de memória",
                check:
                  '[ "$(grep "^memoria_kb=" /home/ana/ficha.txt)" = "memoria_kb=$(awk \'/^MemTotal/ {print $2}\' /proc/meminfo)" ]',
                hint: "`head -n 1 /proc/meminfo`. Copie só o número, sem o `kB`.",
              },
              {
                name: "`cpus` conta os processadores",
                check: '[ "$(grep \'^cpus=\' /home/ana/ficha.txt)" = "cpus=$(nproc)" ]',
                hint: "As fichas começam no processador 0. O maior número não é a quantidade.",
              },
              {
                name: "`mac` tem o endereço da `eth0`",
                check:
                  '[ "$(grep \'^mac=\' /home/ana/ficha.txt)" = "mac=$(cat /sys/class/net/eth0/address)" ]',
                hint: "`cat /sys/class/net/eth0/address`.",
              },
              {
                name: "`programa` diz de onde o processo 2310 veio",
                check:
                  '[ "$(grep "^programa=" /home/ana/ficha.txt)" = "programa=/opt/coletor/bin/coletor" ]',
                hint: "`ls -l /proc/2310/exe` mostra uma seta. O que vem depois dela é o programa em execução.",
              },
            ],
            solution: [
              "head -n 1 /proc/meminfo",
              "echo memoria_kb=2014336 >> ~/ficha.txt",
              "cat /proc/cpuinfo",
              "echo cpus=2 >> ~/ficha.txt",
              "cat /sys/class/net/eth0/address",
              "echo mac=52:54:00:8a:4c:10 >> ~/ficha.txt",
              "ls -l /proc/2310/exe",
              "echo programa=/opt/coletor/bin/coletor >> ~/ficha.txt",
            ],
            hints: [
              "Leia uma fonte por vez e grave a linha antes de passar à próxima. `cat ~/ficha.txt` mostra o que já tem.",
              "Errou uma linha? `rm ~/ficha.txt` recomeça do zero.",
              "Processadores: conte as linhas que começam com `processor`. Programa: `ls -l /proc/2310/exe`.",
            ],
            explain:
              "Ferramentas como `free`, `ps` e `lscpu` leem esses mesmos arquivos e arrumam a saída. Quando você entra num contêiner mínimo, em que elas não existem, `/proc` e `/sys` continuam respondendo.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-plano-de-limpeza",
    kind: "achar-linha",
    level: "desafio",
    title: "O plano de limpeza",
    prompt:
      "Um colega escreveu este plano para liberar espaço e pediu a sua revisão antes de rodar como `root`. Cada linha traz o motivo dele, e o motivo nem sempre basta. Marque todas as linhas que destroem algo de que a máquina ou a loja precisa e que ela não consegue recuperar sozinha.",
    lang: "bash",
    code: "apt clean                           # pacotes que já foram instalados\nrm /var/cache/miniaturas/*          # o site gera de novo\nrm -r /var/lib/postgresql/16/main   # 12 GB, e não é programa\nrm /var/log/loja/acesso.log.4.gz    # fevereiro, já copiado no backup\nrm -r /var/lib/dpkg/info            # milhares de arquivos miúdos\nrm -r /lib/x86_64-linux-gnu         # repetida: já existe em /usr/lib\nrm /home/ana/ubuntu.iso             # imagem pública, dá para baixar\nrm -r /srv/loja/fotos               # 6 GB, não é configuração\nrm /var/tmp/importacao-2025.csv     # sobra de uma importação concluída",
    lines: [3, 5, 6, 8],
    hints: [
      "Confira se o caminho sustenta o comentário. Quem gravou aquilo, e de onde volta se fizer falta? Backup e download têm de onde voltar. Ser grande, miúdo ou parecer repetido não é motivo.",
      "São quatro. Duas ficam em `/var/lib`, e uma é dado que o site entrega aos visitantes.",
      "`ls -ld /lib` mostra uma seta. Se `/lib` é só outra porta para `/usr/lib`, o que some quando você apaga por ela?",
    ],
    explain:
      "A linha 3 é o banco. A 5 apaga o registro de quais arquivos cada pacote instalou, e o `dpkg` deixa de funcionar direito. A 6 é a mais traiçoeira: `/lib` é um atalho, não uma cópia, então ela remove as bibliotecas de que quase todo programa precisa, inclusive os que você usaria para consertar. A 8 são as fotos da loja. As outras cinco apagam cache, registro já guardado e arquivos que se baixam ou que já cumpriram a função.",
  },
  recap: [
    "Caminho com `/` no começo vale de qualquer lugar; sem ela, parte de onde o `pwd` diz que você está.",
    "Configuração em `/etc`, dado de serviço em `/var/lib`, registro em `/var/log`, dado servido em `/srv`.",
    "`/usr` é do gerenciador de pacotes, `/usr/local` é seu, e `/bin` e `/lib` são atalhos para dentro de `/usr`.",
    "Disco cheio: `df` mostra quanto falta, `du -sh` desce até a maior pasta, e o lugar dela diz se dá para apagar.",
    "`/proc` e `/sys` respondem na hora da leitura. O tamanho é zero e não há o que limpar.",
  ],
};
