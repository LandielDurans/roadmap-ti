import type { Lesson } from "@/domain/lesson";

// Conferido em: tar(1) do GNU tar 1.34, cpio(1) e rsync(1) 3.2.7, a versão do Debian 12 e do Ubuntu 24.04. As saídas de
// `rsync -ani`, o `prever` e a ida e volta do `cpio` foram executados com as ferramentas reais (rsync 3.5.2, com o mesmo
// formato de `-i`), em pastas temporárias. Os compressores foram medidos com uma pasta de cabeçalhos de C de 403 MB, com
// uma thread cada. O simulador não tem `cpio`, `zstd` nem `--max-delete`: por isso eles não entram no terminal.
const PREPARO_SERVICE = `[Unit]
Description=Prepara os discos do laboratorio

[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=/usr/local/sbin/preparo.sh

[Install]
WantedBy=multi-user.target
`;

const PREPARO_FOTOS = `#!/bin/bash
set -e
parted -s /dev/sdb mklabel gpt mkpart fotos ext4 1MiB 100%
mkfs.ext4 -q -L fotos /dev/sdb1
mkdir -p /mnt/preparo
mount /dev/sdb1 /mnt/preparo
mkdir -p /mnt/preparo/2025 /mnt/preparo/2026
echo 'a praia' > /mnt/preparo/2025/praia.jpg
echo 'o bolo' > /mnt/preparo/2026/bolo.jpg
echo 'a turma' > /mnt/preparo/2026/turma.jpg
umount /mnt/preparo
rmdir /mnt/preparo
mount -a
`;

export const lesson: Lesson = {
  topicId: "lx-tar-compactacao-e-rsync",
  opening:
    "O espelho das 3h terminou com status 0, como em todas as noites. De manhã, a pasta das fotos estava vazia. Tudo bem, existe o espelho. Só que ele também estava vazio. O disco das fotos não tinha montado, o `rsync` viu uma pasta sem nada e, com `--delete`, deixou a cópia igual à origem. Ele fez exatamente o que estava escrito.",
  goal: "No fim você empacota uma pasta e a restaura com dono e permissão, escolhe o compressor pelos números, monta um pacote `cpio`, prevê onde o `rsync` põe cada arquivo, lê o ensaio de um `--delete` e escreve um espelho que se recusa a rodar sem o disco.",
  chapters: [
    {
      id: "criar-listar-extrair",
      title: "Criar, listar, extrair",
      covers: ["lx-tar-compactacao-e-rsync--tar-criar-listar-extrair"],
      blocks: [
        {
          k: "codigo",
          lang: "bash",
          title: "As três letras que mudam",
          code: "tar -czf copia.tar.gz -C /srv dados\ntar -tvf copia.tar.gz\nmkdir /tmp/teste && tar -xf copia.tar.gz -C /tmp/teste",
          notes: [
            {
              from: 1,
              text: "`c` cria, `z` passa pelo `gzip`, e `f` diz o arquivo, que vem logo depois dele. O `-C` entra na pasta antes de começar, e por isso os nomes no pacote começam em `dados/`.",
            },
            {
              from: 2,
              text: "`t` lista sem extrair, e o `v` mostra dono, permissão e tamanho.",
            },
            {
              from: 3,
              text: "`x` extrai, e reconhece sozinho a compressão. Numa pasta nova, sempre.",
            },
          ],
        },
        {
          k: "texto",
          text: "Listar antes de extrair evita dois sustos. Há pacote que não tem uma pasta de fora, e solta duzentos arquivos no lugar em que você está. E há pacote com um caminho igual ao de um arquivo seu: o `tar` grava por cima sem perguntar. A primeira coluna de nomes do `-t` responde às duas dúvidas.",
        },
        {
          k: "terminal",
          title: "Um pacote bem-comportado",
          lines: [
            { cmd: "tar -tvf copia.tar.gz" },
            {
              out: "drwxr-xr-x root/root         0 2026-03-10 14:32 dados/\n-rw-r----- www-data/www-data 9 2026-03-10 14:32 dados/nota-811.pdf",
            },
          ],
        },
        {
          k: "texto",
          text: "Tudo está dentro de `dados/`, então a extração cria uma pasta só. Para tirar um arquivo do meio de um pacote grande, dê o nome como ele aparece na lista: `tar -xf copia.tar.gz -C /tmp/teste dados/nota-811.pdf`. E, para deixar algo de fora na criação, `--exclude='*.tmp'`, antes do nome da pasta.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O `f` engole a palavra seguinte",
          text: "Em `tar -cfz copia.tar.gz dados`, o arquivo passa a se chamar `z`, e `copia.tar.gz` vira um dos nomes a empacotar. Pior é esquecer o nome: `tar -cf dados/*` toma o primeiro arquivo da pasta como nome do pacote e grava por cima dele. O `f` vai no fim do grupo de letras, e o nome do pacote, logo depois.",
        },
      ],
    },
    {
      id: "de-quem-e",
      title: "De quem é, na volta",
      covers: ["lx-tar-compactacao-e-rsync--dono-permissao-e-acl"],
      blocks: [
        {
          k: "texto",
          text: "O pacote guarda dono, grupo e permissão de cada arquivo. Na volta, o dono só é restaurado se quem extrai é o `root`. Com a sua conta, tudo nasce seu, e o site que gravava em `uploads` para de gravar. A mesma conta comum também não consegue ler tudo na ida: o que ela não lê fica fora do pacote, com um aviso e código de saída diferente de zero.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-site-vai-e-volta",
            kind: "terminal",
            level: "pratica",
            title: "O site vai e volta",
            prompt:
              "`/srv/site` tem arquivos de contas diferentes, e um deles só o `root` lê.\n- Empacote a pasta em `/srv/copias/site.tar.gz`, com `gzip` e com os nomes começando em `site/`.\n- Extraia numa pasta nova, de modo que a cópia fique em `/srv/restauro/site`.\n- Cada arquivo da cópia tem o mesmo dono, grupo, permissão e conteúdo do original.",
            setup: {
              dirs: [
                { path: "/srv/copias", mode: "0755" },
                { path: "/srv/site", mode: "0755" },
                {
                  path: "/srv/site/uploads",
                  mode: "2770",
                  owner: "www-data",
                  group: "www-data",
                },
              ],
              files: {
                "/srv/site/index.html": { content: "<h1>loja</h1>\n", owner: "ana", group: "ana" },
                "/srv/site/config.ini": { content: "modo = producao\n", mode: "0600" },
                "/srv/site/uploads/nota-811.pdf": {
                  content: "nota 811\n",
                  owner: "www-data",
                  group: "www-data",
                  mode: "0640",
                },
                "/srv/site/limpa.sh": { content: "#!/bin/bash\necho limpo\n", mode: "0750" },
              },
            },
            goals: [
              {
                name: "O pacote está inteiro, em `gzip`, com os nomes a partir de `site/`",
                check:
                  'p=/srv/copias/site.tar.gz; gzip -t $p 2> /dev/null && [ -z "$(tar -tzf $p | grep -v \'^site/\')" ] && for f in index.html config.ini uploads/nota-811.pdf limpa.sh; do tar -tzf $p | grep -qx "site/$f" || exit 1; done',
                hint: "Liste com `tar -tzf /srv/copias/site.tar.gz`. Se os nomes começam em `srv/`, faltou o `-C`. Se falta o `config.ini`, faltou o `sudo`.",
              },
              {
                name: "`/srv/restauro/site` tem os mesmos donos e permissões",
                check:
                  "for f in . index.html config.ini uploads uploads/nota-811.pdf limpa.sh; do [ \"$(stat -c '%U %G %a' /srv/restauro/site/$f)\" = \"$(stat -c '%U %G %a' /srv/site/$f)\" ] || exit 1; done",
                hint: "Compare `ls -lR /srv/site` com `ls -lR /srv/restauro/site`. Tudo em nome da ana? Quem extraiu não era o `root`.",
              },
              {
                name: "O conteúdo confere, e o original está como antes",
                check:
                  "diff -r /srv/site /srv/restauro/site && grep -qx 'nota 811' /srv/site/uploads/nota-811.pdf && [ \"$(stat -c '%U %a' /srv/site/config.ini)\" = 'root 600' ]",
                hint: "`sudo diff -r /srv/site /srv/restauro/site` não escreve nada quando as duas são iguais.",
              },
            ],
            solution: [
              "sudo tar -czf /srv/copias/site.tar.gz -C /srv site",
              "sudo tar -tvf /srv/copias/site.tar.gz",
              "sudo mkdir -p /srv/restauro",
              "sudo tar -xf /srv/copias/site.tar.gz -C /srv/restauro",
              "sudo diff -r /srv/site /srv/restauro/site",
              "sudo ls -lR /srv/restauro/site",
            ],
            hints: [
              "Um arquivo que só o `root` lê, e donos que só o `root` devolve: quem precisa rodar os dois comandos?",
              "Para os nomes começarem em `site/`, entre em `/srv` com `-C /srv` e peça `site`.",
              "`sudo tar -czf /srv/copias/site.tar.gz -C /srv site`, e na volta `sudo tar -xf … -C /srv/restauro`.",
            ],
            explain:
              "O `diff -r` compara conteúdo, e não dono. Por isso os dois últimos comandos se completam. Se você pedir `/srv/site`, com a barra do começo, o `tar` a retira e avisa: assim a extração nunca cai por cima do original sem querer.",
          },
        },
        {
          k: "texto",
          text: "Faltam dois detalhes. ACL e atributos estendidos só vão se você pedir, com `--acls --xattrs`, na ida e na volta. E o dono é procurado pelo nome: se `loja` tem o UID 1001 aqui e 1005 no destino, os arquivos vão para o 1005. Costuma ser o que se quer. Ao restaurar um sistema inteiro a partir de um pendrive de resgate, que tem outra lista de contas, use `--numeric-owner`.",
        },
      ],
    },
    {
      id: "apertar-quanto",
      title: "Apertar quanto?",
      covers: ["lx-tar-compactacao-e-rsync--qual-compressor"],
      blocks: [
        {
          k: "tabela",
          caption: "Uma pasta de código de 403 MB, num computador de mesa, com um núcleo",
          head: ["Compressor", "Opção do `tar`", "Tamanho", "Tempo"],
          rows: [
            ["`gzip`", "`-z`", "63 MB", "12 s"],
            ["`bzip2`", "`-j`", "48 MB", "48 s"],
            ["`zstd`", "`--zstd`", "59 MB", "2,5 s"],
            ["`xz`", "`-J`", "42 MB", "2 min"],
          ],
        },
        {
          k: "texto",
          text: "Os números são desta pasta, nesta máquina: meça com os seus dados. O padrão entre eles se repete bastante. `zstd` é rápido e aperta como o `gzip` ou mais. `xz` aperta mais e cobra em tempo. `gzip` abre em qualquer lugar, inclusive no servidor de 2012. E há o que não encolhe: 100 MB de dados sem padrão, como foto, vídeo ou arquivo cifrado, saíram do `gzip` com 100 MB.",
        },
        {
          k: "texto",
          text: "Repare numa conta que a tabela não mostra: o tempo de abrir. É ele que pesa no dia do desastre. Na mesma medição, o `bzip2` levou 7 segundos para devolver os 403 MB, e o `gzip` e o `zstd`, menos de um. Um pacote que se abre em minutos vale mais do que um que economizou dez gigabytes. Um servidor com muitos núcleos muda o quadro também: `xz -T0` e `zstd -T0` usam todos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-janela-da-madrugada",
            kind: "quiz",
            level: "pratica",
            title: "A janela da madrugada",
            prompt:
              "Toda noite, 400 GB de dados parecidos com os da tabela são empacotados no mesmo tipo de máquina, com um núcleo só. O trabalho precisa caber entre 2h e 4h. Mil vezes mais dados, mil vezes o tempo da tabela. Qual compressor você usa?",
            options: [
              {
                text: "`zstd`, que termina em menos de uma hora",
                correct: true,
                feedback:
                  "2,5 s vezes mil são 42 minutos, e o pacote ainda sai um pouco menor que o do `gzip`. Só confira se a máquina que vai restaurar tem o `zstd`.",
              },
              {
                text: "`gzip`, que fica no meio e abre em todo lugar",
                correct: false,
                feedback:
                  "12 s vezes mil são 3 horas e 20 minutos. O pacote abre em todo lugar, só que às 5h20.",
              },
              {
                text: "`xz`, porque o pacote menor sai mais depressa",
                correct: false,
                feedback:
                  "O pacote é o menor de todos, e a conta do tempo passa de um dia. Ele brilha em outro caso: compactar uma vez e guardar por anos.",
              },
            ],
            hints: [
              "A janela tem 7200 segundos.",
              "Multiplique a última coluna por mil e compare.",
            ],
            explain:
              "Três perguntas decidem: quanto tempo há para compactar, por quanto tempo o pacote fica guardado e quem vai abrir. Nenhuma delas é qual é o melhor.",
          },
        },
      ],
    },
    {
      id: "a-lista-pela-entrada",
      title: "A lista pela entrada",
      covers: ["lx-tar-compactacao-e-rsync--cpio"],
      blocks: [
        {
          k: "texto",
          text: "O `cpio` é o parente mais velho. Ele não percorre pastas: recebe a lista de arquivos pela entrada, um por linha, e escreve o pacote na saída. Quem faz a lista é o `find`. Você quase não vai criar um, e vai encontrar dois: o pacote RPM, que o `rpm2cpio` abre, e o initramfs do boot. O `cpio` lista com `-t` e extrai com `-i`, e só cria as pastas que faltam se você puser o `-d`.",
        },
        {
          k: "texto",
          text: "Por que alguém escolheria isso? Porque a lista é sua. Qualquer coisa que o `find` saiba filtrar, por data, dono ou tamanho, entra no pacote sem uma opção a mais. O `tar` do GNU aceita o mesmo truque, com `--null -T -`, e hoje é o caminho mais comum. Uma diferença na volta: o `cpio` não grava por cima de um arquivo mais novo que o do pacote, a não ser com `-u`. E, para o initramfs, há um atalho que já conhece as camadas dele: `lsinitramfs` no Debian e no Ubuntu, `lsinitrd` na família Red Hat. Os dois listam sem extrair.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-pacote-sem-instalar",
            kind: "lacunas",
            level: "pratica",
            title: "Olhar um RPM sem instalar",
            prompt:
              "Primeiro, empacote a pasta atual, com os nomes separados por caractere nulo, porque há nomes com espaço. Depois, tire os arquivos de um RPM para uma pasta vazia, sem instalar nada. Cada lacuna é uma opção ou um comando.",
            lang: "bash",
            template:
              "find . -depth {{1}} | cpio -0 -o -H newc > ../copia.cpio\n\nmkdir /tmp/olhar && cd /tmp/olhar\n{{2}} ~/loja-2.1.rpm | cpio {{3}} -d -v",
            blanks: [
              { accept: ["-print0"] },
              { accept: ["rpm2cpio"] },
              { accept: ["-i", "--extract"] },
            ],
            hints: [
              "O `-0` do `cpio` espera nomes separados por nulo. Quem os produz é uma ação do `find` que você já usou com o `xargs -0`.",
              "O programa que converte o RPM diz isso no nome.",
              "`-print0`, `rpm2cpio` e `-i`.",
            ],
            explain:
              "Sem o `-print0`, um nome com quebra de linha viraria dois. O `-depth` põe o conteúdo antes da pasta, para que uma pasta sem permissão de escrita não impeça a extração do que vai dentro. E o `newc` é o formato que o initramfs usa.",
          },
        },
      ],
    },
    {
      id: "a-barra",
      title: "A barra que muda tudo",
      covers: ["lx-tar-compactacao-e-rsync--rsync-e-a-barra"],
      blocks: [
        {
          k: "comparacao",
          left: {
            title: "Sem barra: a pasta",
            verdict: "neutro",
            code: { lang: "bash", code: "rsync -a dados /backup/" },
            text: "Leva a pasta com o nome dela. O resultado é `/backup/dados/`.",
          },
          right: {
            title: "Com barra: o conteúdo",
            verdict: "neutro",
            code: { lang: "bash", code: "rsync -a dados/ /backup/" },
            text: "Leva o que há dentro. Os arquivos caem direto em `/backup/`, ao lado do que já estava lá.",
          },
        },
        {
          k: "texto",
          text: "Vale só para a origem. Quando se copia uma pasta, a barra no destino não muda nada. Um jeito de não errar é escrever a barra sempre, dos dois lados, e dar o nome completo no destino: `rsync -a /srv/dados/ /backup/dados/`. O que está de um lado é igual ao que está do outro.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O asterisco não substitui a barra",
          text: "`rsync -a dados/* /backup/` parece a mesma coisa e tem dois furos. O asterisco é aberto pelo shell e não pega os arquivos que começam com ponto, como o `.env` do projeto. E o `--delete` não enxerga o que saiu do topo da pasta, porque o `rsync` recebeu uma lista de nomes, e não a pasta.",
        },
        {
          k: "texto",
          text: "O `-a` leva subpastas, links simbólicos, permissão, data, grupo e dono, e na segunda vez só transfere o que mudou de tamanho ou de data. Um arquivo alterado com o mesmo tamanho e a mesma data passa despercebido; para uma conferência rara e completa, `-c` compara a soma de cada um, lendo tudo dos dois lados. O nome `-a` vem de archive, e engana: três coisas ficam de fora e precisam ser pedidas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-o-a-nao-leva",
            kind: "associar",
            level: "pratica",
            title: "O que faltou pedir?",
            prompt:
              "Depois de uma cópia com `rsync -a`, algo veio diferente. Ligue o que você vê à opção que faltou.",
            pairs: [
              {
                left: "Dois nomes que eram o mesmo inode viraram dois arquivos, e a cópia ocupa o dobro",
                right: "`-H`",
              },
              {
                left: "A permissão extra que a Bia tinha, dada com `setfacl`, sumiu",
                right: "`-A`",
              },
              {
                left: "Um atributo posto com `setfattr` não aparece mais no `getfattr`",
                right: "`-X`",
              },
              {
                left: "A conexão caiu em 90% de um vídeo de 40 GB, e ele recomeçou do zero",
                right: "`--partial`",
              },
              {
                left: "O destino conhece a mesma conta com outro UID, e era para guardar o número",
                right: "`--numeric-ids`",
              },
            ],
            hints: [
              "Três das opções são letras: uma lembra hard link, outra ACL, outra atributo estendido.",
              "As duas longas dizem em inglês o que fazem: guardar o pedaço, usar o número.",
            ],
            explain:
              "Para mover um sistema inteiro, o costume é `rsync -aHAX --numeric-ids`. O `-H` não vem ligado porque precisa lembrar todos os inodes, e isso custa memória em árvore grande.",
          },
        },
      ],
    },
    {
      id: "delete-com-ensaio",
      title: "Apagar, só depois do ensaio",
      covers: ["lx-tar-compactacao-e-rsync--delete-com-ensaio"],
      blocks: [
        {
          k: "texto",
          text: "Sem `--delete`, o destino só acumula. Com ele, o que não existe na origem é apagado no destino. O ensaio é `-n`, que não mexe em nada, com `-i`, que diz o porquê de cada linha. `*deleting` é o que some. Em `>f`, um arquivo vai para o destino: `>f+++++++++` é novo, e com letras no meio, como o `s` de tamanho e o `t` de data, substitui o que estava lá. Um ponto no começo quer dizer que só muda um detalhe, como o `p` de permissão.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ler-o-ensaio",
            kind: "achar-linha",
            level: "pratica",
            title: "O que o destino perde?",
            prompt:
              "Este é o ensaio `rsync -ani --delete /srv/fotos/ /backup/fotos/`. Marque cada linha em que, sem o `-n`, o destino perderia um conteúdo que hoje só ele tem: um arquivo apagado ou uma versão antiga substituída.",
            lang: "texto",
            code: "*deleting   2025/dezembro.jpg\n*deleting   leia.txt\n.f...p..... contrato.pdf\n>f.st...... indice.txt\n>f+++++++++ 2026/marco.jpg\ncd+++++++++ 2026/abril/\n>f+++++++++ 2026/abril/feira.jpg",
            lines: [1, 2, 4],
            hints: [
              "Duas estão escritas com todas as letras. A outra parece uma cópia comum.",
              "`>f+++++++++` é um arquivo que o destino não tinha. E quando ele já tinha, com outro tamanho e outra data?",
            ],
            explain:
              "A linha 4 é a que passa batida: o `indice.txt` do backup vai ser trocado pelo de hoje. Se o de hoje foi estragado à tarde, a versão boa morre aqui. É por isso que espelho não é backup, mesmo sem `--delete`.",
          },
        },
        {
          k: "texto",
          text: "No que roda sozinho não há quem leia o ensaio, então a trava vai no script. São duas. `--max-delete=100` para de apagar no centésimo arquivo e termina com código 25, que o agendador enxerga. E, antes do `rsync`, a pergunta que faltou na abertura: o disco da origem está montado? O comando `mountpoint -q` responde com o código de saída.",
        },
        {
          k: "terminal",
          title: "Uma origem vazia por engano, com a trava em 2 (saída resumida)",
          lines: [
            { cmd: 'rsync -a --delete --max-delete=2 vazia/ copia/; echo "saída $?"' },
            {
              out: "Deletions stopped due to --max-delete limit (4 skipped)\nsaída 25",
            },
          ],
        },
        {
          k: "texto",
          text: "Repare que ela limita o estrago, e não o impede: dois itens se foram antes da parada. Escolha um número acima do que um dia normal apaga e bem abaixo do total. E cuide para que o 25 chegue a alguém: um script que engole o código de saída devolve o silêncio da abertura.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-espelho-com-trava",
            kind: "terminal",
            level: "desafio",
            title: "O espelho com trava",
            prompt:
              "Escreva `~/espelha.sh`, que recebe a origem e o destino, e roda com `sudo bash ~/espelha.sh /srv/fotos /backup/fotos`. Ele deixa o destino igual à origem, inclusive apagando o que saiu dela.\n- A origem é sempre o ponto de montagem de um disco. Se ele não estiver montado, o script termina com erro e não toca no destino.\n- A pasta que fica por baixo do disco pode não estar vazia: há um `leia-me.txt` nela.\n- Os caminhos podem vir com ou sem barra no fim, e o resultado é o mesmo.\nEste simulador não tem o `--max-delete`: deixe-o fora daqui.",
            setup: {
              dirs: [{ path: "/backup/fotos", mode: "0755" }],
              files: {
                "/etc/fstab":
                  "UUID=8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55 / ext4 defaults 0 1\nLABEL=fotos /srv/fotos ext4 defaults,nofail 0 2\n",
                "/etc/systemd/system/preparo.service": PREPARO_SERVICE,
                "/usr/local/sbin/preparo.sh": { mode: "0755", content: PREPARO_FOTOS },
                "/srv/fotos/leia-me.txt": "Aqui se monta o disco das fotos.\n",
                "/backup/fotos/2025/praia.jpg": "a praia\n",
                "/backup/fotos/2024/antiga.jpg": "saiu da origem\n",
              },
              services: [{ name: "preparo", active: true, enabled: true }],
            },
            goals: [
              {
                name: "Com o disco montado, o destino fica igual à origem",
                check:
                  "mountpoint -q /srv/fotos || mount /srv/fotos; timeout 30 bash /home/ana/espelha.sh /srv/fotos /backup/fotos > /dev/null 2>&1 && diff -r --exclude=lost+found /srv/fotos /backup/fotos && [ -f /backup/fotos/2026/bolo.jpg ] && [ ! -e /backup/fotos/2024 ]",
                hint: "Rode o script e olhe `ls -R /backup/fotos`. Apareceu uma pasta `fotos` dentro dela? É a barra da origem. Sobrou a de 2024? É o `--delete`.",
              },
              {
                name: "Barra no fim não muda o resultado",
                check:
                  "mountpoint -q /srv/fotos || mount /srv/fotos; timeout 30 bash /home/ana/espelha.sh /srv/fotos/ /backup/fotos/ > /dev/null 2>&1 && diff -r --exclude=lost+found /srv/fotos /backup/fotos && mkdir -p /tmp/outro && timeout 30 bash /home/ana/espelha.sh /srv/fotos /tmp/outro/ > /dev/null 2>&1 && diff -r --exclude=lost+found /srv/fotos /tmp/outro",
                hint: `\`"\${1%/}/"\` tira a barra, se houver, e põe uma. Use os caminhos recebidos, e não os do exemplo.`,
              },
              {
                name: "Sem o disco, termina com erro e deixa o destino como está",
                check:
                  "mountpoint -q /srv/fotos || mount /srv/fotos; timeout 30 bash /home/ana/espelha.sh /srv/fotos /backup/fotos > /dev/null 2>&1; umount /srv/fotos && ! timeout 30 bash /home/ana/espelha.sh /srv/fotos /backup/fotos > /dev/null 2>&1 && [ \"$(cat /backup/fotos/2026/bolo.jpg)\" = 'o bolo' ] && [ ! -e /backup/fotos/leia-me.txt ]",
                hint: "Teste: `sudo umount /srv/fotos`, rode o script, veja `echo $?` e o destino, e depois `sudo mount /srv/fotos`. Contar arquivos não basta, porque a pasta de baixo tem um.",
              },
            ],
            solution: [
              `cat > ~/espelha.sh <<'FIM'\n#!/bin/bash\nset -u\norigem=\${1%/}/\ndestino=\${2%/}/\nif [ "$origem" -ef / ] || [ "$destino" -ef / ]; then\n  echo "origem ou destino vazio, ou igual a /: nada foi copiado" >&2\n  exit 2\nfi\nif ! mountpoint -q "$origem"; then\n  echo "$origem não está montado, nada foi copiado" >&2\n  exit 1\nfi\nrsync -a --delete "$origem" "$destino"\nFIM`,
              "sudo rsync -ani --delete /srv/fotos/ /backup/fotos/",
              "sudo bash ~/espelha.sh /srv/fotos /backup/fotos",
              "ls -R /backup/fotos",
            ],
            hints: [
              'Comece pela trava: `mountpoint -q "$1" || exit 1`.',
              `Depois, a barra: \`origem=\${1%/}/\` garante uma no fim, venha como vier.`,
              'A última linha é `rsync -a --delete "$origem" "$destino"`. O código de saída dela é o do script.',
            ],
            explain:
              "A primeira trava do modelo é para o caminho vazio: com o segundo argumento vazio, o destino vira `/`, e o `--delete` apagaria o sistema. O `-ef` pergunta se os dois lados são a mesma pasta, e por isso pega também `//` e `/.`. Num servidor de verdade, acrescente o `--max-delete`: ele cobre o disco que montou e está quase vazio por outro motivo. O `sudo` também conta: se o `rsync` não consegue ler parte da origem, ele deixa de apagar no destino, por segurança, e termina com erro. O destino merece a mesma pergunta, se também for um disco à parte.",
          },
        },
      ],
    },
    {
      id: "deixar-de-fora-e-ir-longe",
      title: "Deixar de fora, e ir longe",
      covers: ["lx-tar-compactacao-e-rsync--exclusoes-e-rede"],
      blocks: [
        {
          k: "texto",
          text: "`--exclude=cache` deixa de fora tudo o que se chama `cache`, em qualquer nível. `--exclude=/cache/` deixa só a pasta `cache` do topo, e topo aqui é o da cópia, e não o do sistema. Em `rsync -a site/ destino/`, é a `site/cache`. Em `rsync -a site destino/`, sem a barra, o topo passa a ser a pasta que contém `site`, e aí a regra teria de ser `/site/cache/`. E o que foi excluído também não é apagado pelo `--delete`.",
        },
        {
          k: "texto",
          text: "Entre máquinas, `rsync -az --partial /srv/dados/ ana@destino:/backup/dados/` vai por SSH. O `-z` compacta no caminho, e ajuda em link lento com texto. O `--partial` guarda o pedaço que chegou, para a próxima tentativa partir dele. `--bwlimit=5M` deixa banda para os outros. A barra e o ensaio valem do mesmo jeito.",
        },
        {
          k: "texto",
          text: "Uma regra antiga vale aqui também: do outro lado, quem grava é a conta do SSH. Se ela não é `root`, os arquivos chegam todos em nome dela, e o dono original se perde. Para um espelho de pasta de projeto, tudo bem. Para o que será restaurado com dono, mande um pacote `tar`, que carrega essa informação por dentro, ou use uma ferramenta de backup.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-site-para-longe",
            kind: "lacunas",
            level: "pratica",
            title: "O site para longe",
            prompt:
              "Leve o conteúdo de `/srv/site` para dentro de `/backup/site`, em outra máquina, por um link que cai. A pasta `cache` do topo do site fica de fora, e a `app/cache`, que faz parte do programa, vai. Complete a opção que guarda o pedaço recebido, a exclusão e a origem.",
            lang: "bash",
            template: "rsync -az {{1}} --exclude={{2}} \\\n  {{3}} ana@destino:/backup/site/",
            blanks: [
              { accept: ["--partial", "-P"] },
              {
                accept: [
                  "/cache/",
                  "/cache",
                  "'/cache/'",
                  "'/cache'",
                  '"/cache/"',
                  '"/cache"',
                  "/cache/***",
                  "'/cache/***'",
                ],
              },
              { accept: ["/srv/site/", "/srv/site/."] },
            ],
            hints: [
              "Sem a barra do começo, a exclusão valeria para as duas pastas `cache`.",
              "O conteúdo vai, e não a pasta: olhe o fim da origem.",
              "`--partial`, `/cache/` e `/srv/site/`.",
            ],
            explain:
              "Escrever `/srv/site/cache/` na exclusão não daria erro e não excluiria nada: o topo da cópia é o próprio `site`. O ensaio com `-n -i` mostraria os arquivos do cache na lista, e é assim que se descobre.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-que-ficou-na-copia",
    kind: "prever",
    level: "desafio",
    title: "O que ficou na cópia?",
    prompt:
      "A pasta `site` tem três arquivos: `index.html`, `cache/c1` e `img/cache/c2`. A pasta `copia` tem só um `leia.txt`, e `vazio` não tem nada. `conta` escreve quantos arquivos há em `copia`, em qualquer nível. Escreva a saída inteira, com a lista final.",
    lang: "bash",
    code: 'conta() { echo "$1: $(find copia -type f | wc -l)"; }\n\nrsync -a site copia/\nconta 1\n\nrsync -a --exclude=/cache/ site/ copia/\nconta 2\n\nrsync -an --delete vazio/ copia/\nconta 3\n\nrsync -a --delete --exclude=/cache/ site/ copia/\nconta 4\nfind copia -type f | sort',
    accept: ["1: 4\n2: 6\n3: 6\n4: 2\ncopia/img/cache/c2\ncopia/index.html"],
    hints: [
      "Desenhe a árvore de `copia` depois de cada linha. A primeira não tem barra na origem, a segunda tem.",
      "Uma das quatro linhas não muda nada. E `/cache/` não alcança `img/cache/`.",
    ],
    explain:
      "O passo 2 soma dois arquivos no topo, ao lado da pasta `site` do passo 1. O 3 apagaria tudo, se não fosse o `n`. No 4, somem o `leia.txt` e a pasta `site` inteira, que não existem dentro da origem. É assim que some a pasta de um colega, guardada no mesmo lugar que a sua.",
  },
  recap: [
    "`tar -czf pacote -C pasta nome` cria, `-tvf` lista, `-xf` extrai. O nome do pacote vem logo depois do `f`.",
    "Dono só volta com o `root`. ACL e atributos estendidos, só se pedidos na ida e na volta.",
    "Compressor: tempo disponível, tempo guardado e quem vai abrir. Meça com os seus dados.",
    "No `rsync`, origem com barra é o conteúdo; sem barra, a pasta.",
    "`--delete`, só depois de `-n -i`. No automático, `mountpoint -q` e `--max-delete`.",
    "`/cache/` numa exclusão se refere ao topo da cópia.",
  ],
};
