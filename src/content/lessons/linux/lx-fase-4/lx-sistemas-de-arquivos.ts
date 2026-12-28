import type { Lesson } from "@/domain/lesson";

// Conferido em: fstab(5), mount(8) e findmnt(8) do Ubuntu 24.04 (util-linux 2.39); mke2fs(8), tune2fs(8), e2fsck(8),
// xfs_repair(8), swapon(8), mkswap(8) e systemd.mount(5) do Debian 12; systemd-system.conf(5) (espera de 90 s por
// dispositivo). O nome da unidade com `\x2d` saiu do `systemd-escape` real. O `prever` e as saídas de `umount` e
// `findmnt` foram executados no simulador. Ele não acusa buraco em arquivo de swap: por isso o desafio também olha se a
// pessoa usou `truncate`.
const RAIZ = "UUID=8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55 / ext4 defaults 0 1";

const PREPARO_SERVICE = `[Unit]
Description=Prepara os discos do laboratorio

[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=/usr/local/sbin/preparo.sh

[Install]
WantedBy=multi-user.target
`;

const GALERIA_SERVICE = `[Unit]
Description=Galeria de fotos
After=preparo.service

[Service]
User=www-data
WorkingDirectory=/srv/fotos
ExecStart=/usr/bin/python3 -m http.server 8080

[Install]
WantedBy=multi-user.target
`;

const PREPARO_FOTOS = `#!/bin/bash
set -e
parted -s /dev/sdb mklabel gpt mkpart fotos ext4 1MiB 100%
mkfs.ext4 -q -L fotos /dev/sdb1
mkdir -p /mnt/preparo
mount /dev/sdb1 /mnt/preparo
for d in 05 06 07 09; do echo "foto de 2026-03-$d" > "/mnt/preparo/2026-03-$d.jpg"; done
umount /mnt/preparo
rmdir /mnt/preparo
mount -a
`;

const PREPARO_LOJA = `#!/bin/bash
set -e
parted -s /dev/sdb mklabel gpt mkpart loja ext4 1MiB 6GiB
mkfs.ext4 -q -L loja /dev/sdb1
mkdir -p /mnt/preparo /srv/loja /srv/copias
mount /dev/sdb1 /mnt/preparo
echo '811;mouse;2' > /mnt/preparo/pedidos.csv
umount /mnt/preparo
rmdir /mnt/preparo
`;

export const lesson: Lesson = {
  topicId: "lx-sistemas-de-arquivos",
  opening:
    "Às 3h o servidor reiniciou para trocar o kernel, e o SSH não voltou. Ninguém mudava nada nele havia semanas. Na tela do provedor, uma linha: `You are in emergency mode`. O sistema está inteiro e o disco principal também. O que falta é um disco USB de cópias, que alguém levou embora em fevereiro. Por que um disco que ninguém usa segura o servidor inteiro?",
  goal: "No fim você escolhe o sistema de arquivos pelo uso, monta um disco e recupera o que ficou escondido debaixo dele, escreve um fstab que sobrevive à falta de um disco, cria swap que volta no boot e diz a ordem segura de um reparo.",
  chapters: [
    {
      id: "formatar-e-escolher",
      title: "Formatar é escolher",
      covers: [
        "lx-sistemas-de-arquivos--qual-escolher",
        "lx-sistemas-de-arquivos--criar-e-rotular",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma partição é só um intervalo de blocos. O sistema de arquivos é a contabilidade que se escreve nela: que blocos são de quem, com que nome, dono e data. Trocar depois significa copiar tudo para outro lugar e formatar, então a escolha vale um minuto de atenção.",
        },
        {
          k: "tabela",
          caption: "O que cada um faz, e o que não faz",
          head: ["Sistema", "Onde aparece", "Limite que decide"],
          rows: [
            ["ext4", "Padrão de muita instalação Debian e Ubuntu", "Encolhe, mas só desmontado"],
            ["XFS", "Padrão da família Red Hat; bom com arquivo grande", "Na prática, só cresce"],
            ["Btrfs", "Tem snapshot, compressão e subvolumes", "Fora do Red Hat Enterprise Linux"],
            [
              "FAT32",
              "Partição EFI e pendrive que passa por tudo",
              "Sem dono nem permissão, e nenhum arquivo chega a 4 GiB",
            ],
            ["exFAT", "Pendrive com arquivo grande", "Também sem dono nem permissão"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-sistema-para-que-uso",
            kind: "associar",
            level: "aquecimento",
            title: "Que sistema para que uso?",
            prompt: "Ligue cada necessidade ao sistema de arquivos que a atende.",
            pairs: [
              {
                left: "Servidor Debian: talvez seja preciso tirar espaço desse volume no ano que vem",
                right: "ext4",
              },
              {
                left: "Rocky Linux, vídeos de 40 GB, volume que só vai aumentar",
                right: "XFS",
              },
              {
                left: "Voltar a pasta ao estado de ontem sem nenhuma camada por baixo",
                right: "Btrfs",
              },
              { left: "A partição que o firmware UEFI lê no boot", right: "FAT32" },
              {
                left: "Pendrive com um filme de 9 GB, para usar no Windows e no Mac",
                right: "exFAT",
              },
            ],
            hints: [
              "Separe primeiro o que precisa ser lido por outro sistema.",
              "Entre os dois últimos, o tamanho do arquivo decide. Entre os dois primeiros, a palavra é encolher.",
            ],
            explain:
              "Repare que nenhuma resposta foi pela velocidade. Para uso comum, ext4 e XFS dão conta, e o padrão da sua distribuição é a escolha com mais gente testando. O limite que não se contorna depois é que merece a decisão.",
          },
        },
        {
          k: "texto",
          text: "`sudo mkfs.ext4 -L fotos /dev/sdb1` cria o ext4 com o rótulo `fotos`. Existem `mkfs.xfs -L`, `mkfs.btrfs -L` e `mkfs.vfat -F 32 -n`. O que havia ali se perde, e nasce um UUID novo. O rótulo é o nome que você dá, e pode ser posto depois, com `e2label` ou, com o XFS desmontado, `xfs_admin -L`. Dê nome de função, `fotos`, e nunca de lugar, `disco2`.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O `mkfs` pergunta pouco",
          text: "Ele se recusa a formatar o que está montado e avisa se achar algo dentro. Só que um disco de dados guardado está desmontado, e a pergunta se responde com uma letra. Rode `lsblk -f` com o nome exato que você vai usar, leia tamanho e rótulo, e só então troque `lsblk -f` por `mkfs.ext4` na mesma linha. Opção de forçar, `-F` ou `-f`, não entra em script de formatação.",
        },
      ],
    },
    {
      id: "pendurar-na-arvore",
      title: "Pendurar na árvore",
      covers: ["lx-sistemas-de-arquivos--montar-e-opcoes"],
      blocks: [
        {
          k: "texto",
          text: "Montar é dizer que, daquela pasta para baixo, quem responde é outro disco. `sudo mount /dev/sdb1 /srv/fotos` pendura, `sudo umount /srv/fotos` solta. `findmnt` mostra a árvore inteira, e `findmnt /srv/fotos`, só aquele ponto: a origem, o tipo e as opções.",
        },
        {
          k: "texto",
          text: "Se a pasta já tinha arquivos, eles somem da vista sem sair do lugar. Continuam no disco de baixo, ocupando espaço, e voltam a aparecer quando você desmonta. É assim que nasce este mistério: o disco não montou numa noite, o programa gravou na pasta vazia, e de manhã alguém montou o disco por cima.",
        },
        {
          k: "texto",
          text: "Para desmontar, ninguém pode estar usando. `umount: /srv/fotos: target is busy.` quer dizer que há um arquivo aberto ali, ou um processo cuja pasta atual é aquela, e pode ser o seu próprio shell. `sudo fuser -vm /srv/fotos` diz quem é. Encerre pelo caminho certo, como `systemctl stop`, e tente de novo.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "`umount -l` tira da vista, e não do uso",
          text: "O `-l` solta a pasta na hora e deixa a desmontagem para quando o último programa largar. Até lá, quem estava dentro continua gravando no disco que você já não vê. Se a ideia era desligar o disco ou reparar, o `-l` engana: parece solto e não está.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "as-fotos-debaixo-do-disco",
            kind: "terminal",
            level: "pratica",
            title: "As fotos debaixo do disco",
            prompt:
              "A galeria, em `http://localhost:8080`, mostra as fotos de `/srv/fotos`, que é um disco à parte. No dia 8 de março o disco passou a noite sem montar, e as fotos daquele dia, `2026-03-08-a.jpg` e `2026-03-08-b.jpg`, sumiram da galeria.\n- Ache as duas e ponha no disco das fotos, junto com as outras.\n- Não deixe cópia delas escondida debaixo do ponto de montagem.\n- No fim, o disco está montado em `/srv/fotos` e a galeria responde, com as fotos dos outros dias também.",
            setup: {
              files: {
                "/etc/fstab": `${RAIZ}\nLABEL=fotos /srv/fotos ext4 defaults,nofail 0 2\n`,
                "/etc/systemd/system/preparo.service": PREPARO_SERVICE,
                "/etc/systemd/system/galeria.service": GALERIA_SERVICE,
                "/usr/local/sbin/preparo.sh": { mode: "0755", content: PREPARO_FOTOS },
                "/srv/fotos/2026-03-08-a.jpg": "o bolo da festa\n",
                "/srv/fotos/2026-03-08-b.jpg": "a turma toda\n",
              },
              services: [
                { name: "preparo", active: true, enabled: true },
                { name: "galeria", active: true, enabled: true },
              ],
            },
            goals: [
              {
                name: "A galeria mostra as duas fotos do dia 8",
                check:
                  "curl -fs localhost:8080/2026-03-08-a.jpg | grep -qx 'o bolo da festa' && curl -fs localhost:8080/2026-03-08-b.jpg | grep -qx 'a turma toda'",
                hint: "Desmonte o disco e olhe a pasta de novo com `ls /srv/fotos`. Se a galeria não responde, ela ainda está parada.",
              },
              {
                name: "As fotos dos outros dias continuam no ar",
                check:
                  'for d in 05 06 07 09; do curl -fs localhost:8080/2026-03-$d.jpg | grep -qx "foto de 2026-03-$d" || exit 1; done',
                hint: "Elas moram no disco. `findmnt /srv/fotos` mostra se ele está montado, e a galeria só o enxerga se foi iniciada depois.",
              },
              {
                name: "As seis fotos estão no disco, e nada sobrou debaixo dele",
                check:
                  '[ "$(findmnt -no SOURCE /srv/fotos)" = /dev/sdb1 ] && [ "$(ls /srv/fotos/*.jpg | wc -l)" = 6 ] && systemctl stop galeria && umount /srv/fotos && [ -z "$(find /srv/fotos -type f)" ]',
                hint: "Com o disco desmontado, tire as fotos da pasta: uma terceira pasta serve de parada no caminho. Depois monte e leve as duas para dentro.",
              },
            ],
            solution: [
              "findmnt /srv/fotos",
              "sudo fuser -vm /srv/fotos",
              "sudo systemctl stop galeria",
              "sudo umount /srv/fotos",
              "ls -l /srv/fotos",
              "mkdir ~/resgate",
              "sudo mv /srv/fotos/*.jpg ~/resgate/",
              "sudo mount /srv/fotos",
              "sudo mv ~/resgate/*.jpg /srv/fotos/",
              "sudo systemctl start galeria",
              "curl localhost:8080/2026-03-08-a.jpg",
            ],
            hints: [
              "As fotos foram gravadas na pasta quando não havia disco montado nela. O que está por cima agora?",
              "`umount` vai dizer que o alvo está ocupado. Quem ocupa é um serviço: pare, desmonte, e olhe a pasta.",
              "Leve as duas para `~/resgate`, rode `sudo mount /srv/fotos`, mova para dentro e inicie a galeria.",
            ],
            explain:
              "Como o ponto de montagem está no fstab, `mount /srv/fotos` achou o resto sozinho. Num servidor de verdade há um jeito de olhar sem desmontar, que este simulador não reproduz: `sudo mount --bind / /mnt` mostra a raiz sem o que está pendurado nela, e as fotos aparecem em `/mnt/srv/fotos`. E falta a causa: nada impediu o programa de gravar com o disco fora. É o assunto daqui a dois capítulos.",
          },
        },
        {
          k: "texto",
          text: "As opções mudam o que aquele pedaço da árvore aceita. `ro` monta só para leitura. `noexec` impede executar programa dali, `nosuid` ignora o bit SUID e `nodev`, arquivos de dispositivo. As três juntas cabem bem em pasta de upload e disco de dados. `noatime` deixa de gravar a data de cada leitura.",
        },
      ],
    },
    {
      id: "seis-campos",
      title: "Seis campos e um boot",
      covers: ["lx-sistemas-de-arquivos--fstab-sem-travar-o-boot"],
      blocks: [
        {
          k: "texto",
          text: "O que você monta na mão some no reinício. O que deve voltar fica no `/etc/fstab`, uma linha por sistema de arquivos, seis campos separados por espaço ou tab. Nas opções não pode haver espaço: elas vão coladas, com vírgula.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "/etc/fstab",
          code: "UUID=8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55 /           ext4 defaults                0 1\nLABEL=copias                              /srv/copias ext4 defaults,nofail,noexec  0 2\n/swap.img                                 none        swap sw                      0 0",
          notes: [
            {
              from: 1,
              text: "O que montar, onde, o tipo e as opções. O quinto campo é do antigo programa `dump`, e fica em 0. O sexto é a ordem da conferência no boot: 1 para a raiz, 2 para os outros, 0 para não conferir.",
            },
            {
              from: 2,
              text: "Rótulo ou UUID, e nunca `/dev/sdb1`: a letra muda. Com `nofail`, a falta deste disco não segura o boot.",
            },
          ],
        },
        {
          k: "texto",
          text: "Agora a abertura se explica. Sem `nofail`, a linha diz que a máquina precisa daquele disco. O systemd espera por ele, 90 segundos por padrão, desiste, e considera que o conjunto de discos locais falhou. Tudo o que vem depois, inclusive o SSH, dependia desse conjunto. Sobra o modo de emergência, com um pedido de senha no teclado de uma máquina a mil quilômetros.",
        },
        {
          k: "texto",
          text: "Se você chegou nele, a saída é curta. Pela tela do provedor, entre com a senha do `root`; se ele não tem senha, use o sistema de resgate que o provedor oferece e monte o disco por ali. `journalctl -b -p err` diz qual montagem falhou. Deixe a raiz gravável com `mount -o remount,rw /`, ponha um `#` na frente da linha culpada ou acrescente `nofail`, e reinicie. Depois, com calma e por SSH, resolva a linha de verdade.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-linha-do-disco-de-copias",
            kind: "lacunas",
            level: "aquecimento",
            title: "A linha do disco de cópias",
            prompt:
              "O disco tem o rótulo `arquivo`, é XFS e vai em `/srv/arquivo`. O servidor precisa subir mesmo sem ele, e nada deve ser executado dali. O XFS não usa a conferência do boot. Complete a linha: o primeiro campo inteiro, o tipo, as duas opções que faltam e o sexto campo.",
            lang: "texto",
            template: "{{1}} /srv/arquivo {{2}} defaults,{{3}} 0 {{4}}",
            blanks: [
              { accept: ["LABEL=arquivo", 'LABEL="arquivo"', "/dev/disk/by-label/arquivo"] },
              { accept: ["xfs"] },
              { accept: ["nofail,noexec", "noexec,nofail"] },
              { accept: ["0", "2"] },
            ],
            hints: [
              "O primeiro campo segue o molde `NOME=valor`, com o rótulo do disco.",
              "As duas opções vão juntas, sem espaço: uma fala da falta do disco, a outra de execução.",
              "`LABEL=arquivo`, `xfs`, `nofail,noexec` e `0`.",
            ],
            explain:
              "O programa que o boot chama para conferir XFS não faz nada, então 2 também não atrapalha. Já um espaço depois da vírgula das opções desloca os campos seguintes, e a linha passa a dizer outra coisa.",
          },
        },
        {
          k: "texto",
          text: "Nunca descubra o erro no boot. São quatro conferências, e cada uma pega o que a outra não vê. `sudo findmnt --verify` lê o arquivo e acusa origem que não existe e pasta que ninguém criou. `sudo systemctl daemon-reload` faz o systemd reler o fstab. `sudo mount -a` monta o que falta. E `findmnt /srv/copias` prova que montou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-silencio-do-mount-a",
            kind: "prever",
            level: "pratica",
            title: "O silêncio do `mount -a`",
            prompt:
              "O disco `copias` não está na máquina, e a pasta `/srv/copias` existe, vazia, no disco principal. O fstab tem a linha `LABEL=copias /srv/copias ext4 defaults,nofail 0 2`. O `root` roda os comandos abaixo. `findmnt -no TARGET -T caminho` escreve em que ponto de montagem aquele caminho está. Escreva as quatro linhas da saída.",
            lang: "bash",
            code: 'mount -a && echo "1: certo" || echo "1: falhou"\nfindmnt /srv/copias > /dev/null && echo "2: montado" || echo "2: nada montado"\necho pedido > /srv/copias/dia.txt && echo "3: gravou em $(findmnt -no TARGET -T /srv/copias)"\nsed -i \'s/,nofail//\' /etc/fstab\nmount -a 2> /dev/null && echo "4: certo" || echo "4: falhou"',
            accept: ["1: certo\n2: nada montado\n3: gravou em /\n4: falhou"],
            hints: [
              "Com `nofail`, disco ausente não é erro. Isso vale também para o `mount -a`.",
              "Sem disco montado, `/srv/copias` é uma pasta comum. De que disco ela é?",
            ],
            explain:
              "`mount -a` calado e com sucesso, e nada montado: por isso a quarta conferência existe. A linha 3 é a madrugada das fotos, vista de dentro: a gravação deu certo no lugar errado.",
          },
        },
      ],
    },
    {
      id: "a-linha-vira-unidade",
      title: "A linha vira unidade",
      covers: ["lx-sistemas-de-arquivos--unidade-de-montagem"],
      blocks: [
        {
          k: "texto",
          text: "O systemd não monta o fstab diretamente. No boot e a cada `daemon-reload`, ele transforma cada linha numa unidade, com nome tirado do caminho: `/srv/fotos` vira `srv-fotos.mount`. Um hífen que já estava no nome vira `\\x2d`, para não se confundir com a barra: `/srv/copias-antigas` é `srv-copias\\x2dantigas.mount`. Você consulta com `systemctl status srv-fotos.mount`, e o motivo de uma montagem que falhou fica no `journalctl -u`.",
        },
        {
          k: "texto",
          text: "Se é unidade, outra unidade pode depender dela. `RequiresMountsFor=/srv/fotos`, na seção `[Unit]` de um serviço, faz o systemd montar o que aquele caminho precisa antes de iniciar. Se a montagem falha, o serviço não inicia. É a trava que faltou no dia 8: melhor uma galeria fora do ar do que foto gravada no disco errado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-trava-da-galeria",
            kind: "lacunas",
            level: "pratica",
            title: "A trava que faltou",
            prompt:
              "Um serviço grava em `/srv/videos`, que é um disco à parte, com `nofail` no fstab. Ele não pode iniciar se o disco não estiver montado. Complete o complemento da unidade, o comando que faz o systemd reler tudo e o que mostra o estado da montagem.",
            lang: "texto",
            template:
              "# /etc/systemd/system/gravador.service.d/disco.conf\n[{{1}}]\n{{2}}=/srv/videos\n\n$ sudo systemctl {{3}}\n$ systemctl status {{4}}",
            blanks: [
              { accept: ["Unit"] },
              { accept: ["RequiresMountsFor"] },
              { accept: ["daemon-reload"] },
              { accept: ["srv-videos.mount", "/srv/videos"] },
            ],
            hints: [
              "A dependência entre unidades se declara na primeira seção, a mesma de `After=`.",
              "O nome da montagem é o caminho sem a primeira barra, com as outras trocadas por hífen.",
              "`Unit`, `RequiresMountsFor`, `daemon-reload` e `srv-videos.mount`.",
            ],
            explain:
              "`nofail` e `RequiresMountsFor=` se completam: a máquina sobe sem o disco, e só o serviço que precisa dele fica parado. O `systemctl status` aceita também o próprio caminho no lugar do nome da unidade.",
          },
        },
        {
          k: "texto",
          text: "Para disco de uso raro ou pasta de rede, há `x-systemd.automount` nas opções: nada é montado no boot, e o primeiro acesso à pasta dispara a montagem. Quem acessa espera por ela.",
        },
      ],
    },
    {
      id: "memoria-emprestada",
      title: "Memória emprestada do disco",
      covers: ["lx-sistemas-de-arquivos--swap"],
      blocks: [
        {
          k: "texto",
          text: "Swap é um espaço de disco para onde o kernel leva páginas de memória pouco usadas. Pode ser uma partição ou um arquivo. São cinco passos: criar com `dd`, fechar com `chmod 600`, preparar com `mkswap`, ligar com `swapon` e escrever a linha no fstab.",
        },
        {
          k: "texto",
          text: "O `dd` parece lento de propósito, e é: ele escreve cada bloco. `truncate` faz um arquivo do mesmo tamanho num instante, sem reservar bloco nenhum, e o kernel recusa swap com buracos. O modo 600 também importa. Ali dentro cai memória de qualquer programa, inclusive senha. No Btrfs o caminho é outro, `btrfs filesystem mkswapfile`.",
        },
        {
          k: "texto",
          text: "Confira com `swapon --show` e `free -h`. Um pouco de swap usado é normal: são páginas que ninguém pediu de volta. O mau sinal é o vaivém. Se as colunas `si` e `so` do `vmstat 1` ficam sempre acima de zero, a máquina passa o tempo trocando memória com o disco, e a resposta é menos programa ou mais memória. Aumentar o swap só alonga a lentidão.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-swap-do-colega",
            kind: "achar-linha",
            level: "pratica",
            title: "O swap do colega",
            prompt:
              "Um colega escreveu este roteiro, para rodar como `root` num servidor com ext4, e quer um swap de 2 GiB que volte no boot. Marque as linhas que impedem o swap de funcionar, expõem o que há nele ou estragam a máquina.",
            lang: "bash",
            code: "free -h\ntruncate -s 2G /swap.img\nchmod 644 /swap.img\nmkswap /swap.img\nswapon /swap.img\necho '/swap.img none swap sw 0 0' > /etc/fstab\nfindmnt --verify\nswapon --show",
            lines: [2, 3, 6],
            hints: [
              "Como o arquivo foi criado, e quem consegue ler?",
              "Um sinal da linha do fstab faz a diferença entre acrescentar e apagar.",
            ],
            explain:
              "A linha 6 é a pior: o `>` deixa o fstab só com o swap, sem a raiz, e o problema aparece no próximo boot. Era `>>`, e antes dele uma cópia do arquivo. Na 2, `dd if=/dev/zero of=/swap.img bs=1M count=2048`. Na 3, `600`.",
          },
        },
      ],
    },
    {
      id: "cheio-de-tres-jeitos",
      title: "Cheio de três jeitos",
      covers: ["lx-sistemas-de-arquivos--espaco-e-inodes"],
      blocks: [
        {
          k: "texto",
          text: "`No space left on device` tem três causas, e você já viu duas de perto. Acabaram os blocos: `df -h` mostra, e `du -xsh` acha a pasta, sem atravessar para outro disco por causa do `-x`. Um arquivo apagado continua aberto: `sudo lsof +L1`. A terceira é a falta de inodes, com `df -i` em 100% e gigabytes livres. No ext4 a proporção de inodes é decidida no `mkfs` e não muda depois; se o disco vai guardar milhões de arquivos pequenos, a hora de pedir mais é aquela, com `-i`.",
        },
        {
          k: "pense",
          question:
            "Num disco ext4 de dados, o `df -h` mostra `Size 100G`, `Used 95G`, `Avail 0`. O serviço não grava mais nada, e o `root` ainda consegue. Onde estão os 5 GB?",
          answer:
            "Reservados. O ext4 guarda 5% dos blocos para processos privilegiados, para que o sistema consiga gravar log e o administrador consiga entrar num disco cheio. No disco da raiz isso salva a noite. Num disco só de dados, é espaço parado, e `sudo tune2fs -m 1 /dev/sdb1` reduz para 1% com ele montado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-espaco-que-volta",
            kind: "numero",
            level: "pratica",
            title: "O espaço que volta",
            prompt:
              "Um volume ext4 de 800 GiB só guarda vídeos e foi formatado com a reserva de fábrica. Quantos GiB o serviço ganha se você rodar `tune2fs -m 1` nele?",
            answer: 32,
            tolerance: 0,
            unit: "GiB",
            hints: [
              "Calcule a reserva de antes e a de depois.",
              "Eram 5% e passam a ser 1%. A diferença é o que volta.",
            ],
            explain:
              "São 40 GiB antes e 8 depois. É a folga que resolve a noite sem apagar nada, e por isso vale uma vez só: depois dela, ou você apaga, ou aumenta o volume.",
          },
        },
      ],
    },
    {
      id: "reparar-desmontado",
      title: "Reparar, só desmontado",
      covers: ["lx-sistemas-de-arquivos--reparar"],
      blocks: [
        {
          k: "texto",
          text: "Um programa de reparo reescreve a contabilidade do disco. Se o kernel está com aquele sistema montado, os dois escrevem, cada um com a sua versão, e o que era um defeito vira muitos. Por isso o `e2fsck` se recusa a mexer num sistema montado. O primeiro passo é outro: se há sinal de disco falhando, copie o que ainda se lê. Reparo faz o disco trabalhar mais.",
        },
        {
          k: "texto",
          text: "No ext4, `sudo e2fsck -fn /dev/sdb1` confere e não muda nada; sem o `-n`, conserta. No XFS é `xfs_repair`, com o mesmo `-n`. Ele tem uma etapa a mais. O journal, a lista de operações começadas antes da queda, só o kernel sabe aplicar: monte e desmonte uma vez, e aí repare. Quando a montagem falha, a mensagem sugere `xfs_repair -L`, que joga esse journal fora e pode levar arquivos junto. É o último recurso, depois da cópia.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-reparo-do-xfs",
            kind: "ordenar",
            level: "pratica",
            title: "O reparo do XFS",
            prompt:
              "O servidor perdeu a energia, e uma pasta de `/srv/videos`, um XFS em `/dev/sdb1`, dá erro ao abrir. O disco está saudável e já existe cópia dos dados. Ponha o reparo na ordem segura.",
            items: [
              "`systemctl stop gravador`, o serviço que escreve ali",
              "`umount /srv/videos`",
              "`mount /srv/videos` e `umount /srv/videos`, para o kernel aplicar o journal",
              "`xfs_repair -n /dev/sdb1`, e ler o que ele faria",
              "`xfs_repair /dev/sdb1`",
              "`mount /srv/videos`, e procurar arquivos soltos em `lost+found`",
              "`systemctl start gravador`",
            ],
            hints: [
              "Ninguém pode escrever enquanto você mexe: o que sai primeiro e o que volta por último?",
              "Olhar vem antes de consertar, e o journal vem antes dos dois.",
            ],
            explain:
              "`lost+found` recebe os arquivos que ficaram sem pasta, com um número no lugar do nome. Compare com a cópia antes de apagar qualquer um. No ext4 a ordem é a mesma, sem a terceira etapa: o próprio `e2fsck` aplica o journal.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "antes-de-reiniciar",
    kind: "terminal",
    level: "desafio",
    title: "Antes de reiniciar",
    prompt:
      "O servidor vai reiniciar hoje à noite, e você só tem SSH. O `/etc/fstab` foi escrito antes de trocarem os discos de lugar. Deixe a máquina pronta.\n- A partição de rótulo `loja` monta em `/srv/loja` por UUID ou por rótulo, e está montada agora, com o `pedidos.csv` dentro.\n- Nada pode ser executado a partir de `/srv/loja`, e o bit SUID não vale ali.\n- O disco `usb-copias` saiu em fevereiro e volta mês que vem: a linha dele fica, e a falta dele não segura o boot.\n- Um swap de 512 MiB em `/swap.img`, fechado para as outras contas, ligado agora e no próximo boot. O arquivo não pode ter buracos, e este simulador não os acusa.\n- `findmnt --verify` não aponta erro, `mount -a` termina bem e a linha da raiz fica como está.",
    setup: {
      files: {
        "/etc/fstab": `${RAIZ}\nLABEL=usb-copias /srv/copias ext4 defaults 0 2\n/dev/sdc1 /srv/loja ext4 defaults 0 2\n`,
        "/etc/systemd/system/preparo.service": PREPARO_SERVICE,
        "/usr/local/sbin/preparo.sh": { mode: "0755", content: PREPARO_LOJA },
      },
      services: [{ name: "preparo", active: true, enabled: true }],
    },
    goals: [
      {
        name: "A loja está montada, por UUID ou rótulo, com os pedidos dentro",
        check:
          "mountpoint -q /srv/loja && awk '$1 !~ /^#/ && $2 ~ \"^/srv/loja/?$\" && ($4 !~ /(^|,)noauto(,|$)/ || $4 ~ /x-systemd.automount/) {print $1}' /etc/fstab | grep -Eq '^((UUID|LABEL|PARTUUID|PARTLABEL)=|/dev/disk/by-)' && [ \"$(awk '$1 !~ /^#/ && $2 ~ \"^/srv/loja/?$\"' /etc/fstab | wc -l)\" = 1 ] && umount /srv/loja && { mount -a; mountpoint -q /srv/loja || mount /srv/loja; } && grep -qx '811;mouse;2' /srv/loja/pedidos.csv",
        hint: "`lsblk -f` mostra em que disco o rótulo `loja` está hoje. O fstab ainda aponta para uma letra que não existe. E `noauto` deixa a loja de fora no boot.",
      },
      {
        name: "Nada executa a partir de `/srv/loja`, e o SUID não vale",
        check:
          "umount /srv/loja 2> /dev/null; mount -a; mountpoint -q /srv/loja || mount /srv/loja; findmnt -no OPTIONS /srv/loja | grep -qw noexec && findmnt -no OPTIONS /srv/loja | grep -qw nosuid",
        hint: "São duas opções, na mesma palavra do `defaults`, separadas por vírgula. Mudou a linha, desmonte e monte de novo.",
      },
      {
        name: "A linha do `usb-copias` continua, e a falta dele não segura o boot",
        check:
          "awk '$1 !~ /^#/ && $2 ~ \"^/srv/copias/?$\" && $1 ~ /^LABEL=\"?usb-copias\"?$/ {print $4}' /etc/fstab | grep -Eq '(^|,)(nofail|noauto)(,|$)'",
        hint: "Não apague nem comente a linha. Falta uma opção nela.",
      },
      {
        name: "O swap de 512 MiB está ligado, fechado, e volta no boot",
        check:
          'f=/swap.img; [ "$(stat -c %U:%a $f)" = root:600 ] && [ "$(stat -c %s $f)" -ge 536870912 ] && [ "$(stat -c %s $f)" -le 540000000 ] && ! lab ran \'(^|[|;&] *|sudo +)truncate \' && swapon --show --noheadings | grep -q "^$f " && swapoff -a && swapon -a && swapon --show --noheadings | grep -q "^$f "',
        hint: "Cinco passos: `dd`, `chmod 600`, `mkswap`, `swapon` e a linha no fstab. Se você usou `truncate`, apague o arquivo e recomece o exercício: num Linux de verdade ele seria recusado.",
      },
      {
        name: "`findmnt --verify` sem erro, `mount -a` certo e a raiz intacta",
        check: `findmnt --verify > /dev/null 2>&1 && mount -a && [ "$(grep -v '^#' /etc/fstab | awk '$2 == "/" {print $1, $3, $6}')" = "UUID=8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55 ext4 1" ]`,
        hint: "Rode `sudo findmnt --verify`: `[E]` é erro, `[W]` é aviso. A linha da raiz já estava certa.",
      },
    ],
    solution: [
      "sudo cp -a /etc/fstab /root/fstab.antes",
      "lsblk -f",
      "sudo sed -i -e 's|^/dev/sdc1 /srv/loja ext4 defaults|LABEL=loja /srv/loja ext4 defaults,noexec,nosuid|' -e '/usb-copias/s/defaults/defaults,nofail/' /etc/fstab",
      "sudo dd if=/dev/zero of=/swap.img bs=1M count=512 status=none",
      "sudo chmod 600 /swap.img",
      "sudo mkswap /swap.img",
      "sudo swapon /swap.img",
      "echo '/swap.img none swap sw 0 0' | sudo tee -a /etc/fstab",
      "sudo findmnt --verify",
      "sudo systemctl daemon-reload",
      "sudo mount -a",
      "findmnt /srv/loja",
      "swapon --show",
    ],
    hints: [
      "Guarde uma cópia do fstab e rode `sudo findmnt --verify`. Ele já aponta as duas linhas velhas.",
      "Edite com `sudo nano /etc/fstab`: `LABEL=loja` com `defaults,noexec,nosuid`, e `defaults,nofail` na do `usb-copias`.",
      "O swap: `sudo dd if=/dev/zero of=/swap.img bs=1M count=512`, `chmod 600`, `mkswap`, `swapon` e a linha `/swap.img none swap sw 0 0`.",
    ],
    explain:
      "Sobrou um `[W]` para o `usb-copias`, e é o certo: aviso de que ele falta, sem impedir nada. Falta decidir sobre a loja. Sem `nofail`, a máquina não sobe se aquele disco morrer. Com `nofail` e `RequiresMountsFor=` no serviço, ela sobe, você entra por SSH e só a loja fica parada. Num servidor sem teclado por perto, a segunda costuma ser a melhor.",
  },
  recap: [
    "Escolha pelo limite que não se contorna: ext4 encolhe desmontado, XFS só cresce, FAT32 não tem dono.",
    "Montar por cima esconde os arquivos da pasta. `target is busy`: pergunte ao `fuser -vm`.",
    "No fstab, `UUID=` ou `LABEL=`, e `nofail` no que a máquina pode dispensar.",
    "Antes de reiniciar: `findmnt --verify`, `daemon-reload`, `mount -a` e `findmnt` no ponto de montagem.",
    "Swap em arquivo: `dd`, `chmod 600`, `mkswap`, `swapon` e a linha no fstab.",
    "Reparo só desmontado, olhando com `-n` antes, e com cópia do que importa.",
  ],
};
