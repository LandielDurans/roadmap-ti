import type { Lesson } from "@/domain/lesson";

// Conferido em: lsblk(8), blkid(8), mount(8) e parted(8) do Ubuntu 24.04; fdisk(8), sfdisk(8) e wipefs(8) do
// Debian 12; manual do GNU Parted; regras 60-persistent-storage do udev no systemd 255 (nomes em by-id);
// grub-core/partmap/gpt.c do GRUB 2.12 (partição BIOS boot). As saídas de `wipefs`, `sfdisk` e a do `prever`
// foram executadas em arquivos de imagem com util-linux 2.42 e parted 3.7. No simulador o disco não tem número de
// série nem `/dev/disk/by-id`, e recriar a partição não traz o conteúdo de volta: por isso essas partes não rodam nele.

/** Prepara os discos antes de a pessoa entrar: o de 10 GB tem dados e está desmontado. */
const PREPARO_SH = `#!/bin/bash
set -e
parted -s /dev/sdb mklabel gpt mkpart contratos ext4 1MiB 100%
mkfs.ext4 -q -L contratos /dev/sdb1
mkdir -p /mnt/preparo
mount /dev/sdb1 /mnt/preparo
mkdir /mnt/preparo/2019
echo 'contrato 118, assinado' > /mnt/preparo/2019/118.txt
umount /mnt/preparo
rmdir /mnt/preparo
`;

const PREPARO_SERVICE = `[Unit]
Description=Prepara os discos do laboratorio

[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=/usr/local/sbin/preparo.sh

[Install]
WantedBy=multi-user.target
`;

const SCRIPT_FINAL = `#!/bin/bash
# uso: prepara-disco.sh ID     (o nome que aparece em /dev/disk/by-id)
set -euo pipefail
# acha o disco pelo número de série, e para se ele não existir
disco=$(readlink -f "/dev/disk/by-id/$1")
[ -b "$disco" ] || { echo "não achei $1" >&2; exit 2; }
# para se o disco ou alguma partição dele estiver em uso
mountpoint -q "$disco" && exit 3
# lista as assinaturas antigas, para a pessoa decidir se segue
wipefs -a "$disco"
read -rp "Escreva o nome do disco para seguir: " resposta
[ "$resposta" = "$1" ] || exit 4
# guarda a tabela que existir, para poder voltar
sfdisk -d "$disco" > "/root/tabela-$1.txt" || true
# tabela nova; os discos destes servidores têm 8 TB
parted -s "$disco" mklabel msdos
# uma partição alinhada, com 10% livres no fim
parted -s "$disco" mkpart primary ext4 63s 90%
# mostra como ficou
lsblk -o NAME,SIZE,TYPE,MOUNTPOINTS "$disco"
`;

export const lesson: Lesson = {
  topicId: "lx-discos-e-particoes",
  opening:
    "O chamado é curto: disco novo instalado, é o `/dev/sdb`, pode particionar. Quem escreveu conferiu na tela, e naquela hora era verdade. Depois a máquina reiniciou para atualizar o kernel. Agora o `/dev/sdb` tem 10 GB, uma partição e o rótulo `contratos`. O técnico não mentiu. O que mudou de lugar?",
  goal: "No fim você prova qual é o disco certo antes de gravar, escolhe a tabela pelo tamanho do disco, cria partições alinhadas, guarda a cópia da tabela e acha, num roteiro pronto, as linhas que destruiriam um disco.",
  chapters: [
    {
      id: "a-letra-e-uma-senha-de-fila",
      title: "A letra é uma senha de fila",
      covers: ["lx-discos-e-particoes--nomes-dos-discos"],
      blocks: [
        {
          k: "texto",
          text: "O kernel dá letra aos discos na ordem em que eles aparecem: `/dev/sda`, `/dev/sdb`, `/dev/sdc`. É uma senha de fila. Um disco a mais, um pendrive esquecido na porta ou uma controladora que respondeu antes, e a fila anda. O número no fim, como em `/dev/sdb1`, é a partição dentro do disco.",
        },
        {
          k: "tabela",
          caption: "O nome diz a família, e não qual peça é",
          head: ["Nome", "O que é", "Primeira partição"],
          rows: [
            ["`/dev/sda`", "SATA, SAS ou USB", "`/dev/sda1`"],
            ["`/dev/nvme0n1`", "NVMe: controladora 0, espaço 1", "`/dev/nvme0n1p1`, com `p`"],
            ["`/dev/vda`", "Disco virtual do tipo virtio", "`/dev/vda1`"],
          ],
        },
        {
          k: "texto",
          text: "O que não entra na fila é o número de série, gravado na peça. O udev, programa que cria os nomes em `/dev`, monta com ele a pasta `/dev/disk/by-id`: um link por disco, com modelo e série no nome, apontando para a letra de hoje. É esse caminho que um script deve receber. Há duas ressalvas. Disco virtual sem série configurada não aparece ali. E alguns adaptadores USB mostram a série do adaptador, no lugar da do disco.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Exemplo de `ls -l /dev/disk/by-id`, resumido",
          code: "ata-DISCO-A-2TB_S1XK0042      -> ../../sda\nata-DISCO-A-2TB_S1XK0042-part1 -> ../../sda1\nata-DISCO-B-2TB_W7TT9310      -> ../../sdb",
          notes: [
            {
              from: 1,
              to: 2,
              text: "O disco inteiro e, com `-part1` no fim, a primeira partição dele. Amanhã a seta pode apontar para `sdb`; o nome da esquerda continua.",
            },
          ],
        },
        {
          k: "texto",
          text: "Disco que acabou de entrar numa máquina ligada deixa rastro. `sudo dmesg | tail` mostra o kernel anunciando a peça, com fabricante, tamanho e a letra que ela recebeu. Rode `lsblk` antes de encaixar, rode de novo depois, e a diferença é o disco novo. Anote a série ali, e não a letra: é ela que ainda vai valer amanhã.",
        },
        {
          k: "pense",
          question:
            "Alguém roda `mkfs.ext4 /dev/sdb`, sem número no fim, num disco que já tem três partições. O programa diz que achou uma tabela `gpt` ali e pergunta se segue. A pessoa responde `y` sem ler. O que acontece com as três?",
          answer:
            "O alvo foi o disco inteiro, e não uma partição dele. O sistema de arquivos novo começa no início do disco, onde ficava a tabela, e as três partições saem do mapa. `sdb` é a peça, `sdb1` é um pedaço dela. Antes de todo comando que grava, leia o alvo até o último caractere.",
        },
      ],
    },
    {
      id: "leia-o-mapa",
      title: "Leia o mapa antes de tocar",
      covers: ["lx-discos-e-particoes--ler-o-mapa"],
      blocks: [
        {
          k: "texto",
          text: "Nenhum destes comandos grava nada. `lsblk -o NAME,SIZE,MODEL,SERIAL,MOUNTPOINTS` responde qual peça é qual e o que está em uso. `lsblk -f` responde o que há dentro: sistema de arquivos, rótulo e UUID. Partição sem ponto de montagem não quer dizer vazia. Um disco com `FSTYPE` preenchido tem dados até alguém provar o contrário.",
        },
        {
          k: "tabela",
          caption: "Sem montagem, e mesmo assim em uso ou com dono",
          head: ["`FSTYPE`", "Quem usa"],
          rows: [
            ["`ext4`, `xfs`", "Pode ser um disco guardado, com arquivos dentro"],
            ["`swap`", "O kernel, quando falta memória"],
            ["`LVM2_member`", "O LVM: os dados aparecem um nível abaixo, em outro nome"],
            ["`linux_raid_member`", "Um conjunto RAID, do qual este disco é uma parte"],
            ["`crypto_LUKS`", "Uma partição cifrada, que só abre com a senha"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-deles-e-o-novo",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Qual deles é o novo?",
            prompt:
              "A nota fiscal do disco novo diz: 2 TB, série `W7TT9310`. O chamado diz que ele é o `/dev/sda`. Marque a linha do disco que você vai particionar.",
            lang: "texto",
            code: "NAME    SIZE MODEL        SERIAL   FSTYPE LABEL     MOUNTPOINTS\nsda     1.8T DISCO-A-2TB  S1XK0042\n└─sda1  1.8T                       ext4   contratos\nsdb     1.8T DISCO-A-2TB  W7TT9310\nnvme0n1 465G DISCO-N-500  N5C88120\n└─nvme0n1p1 465G                   ext4             /",
            lines: [4],
            hints: [
              "Tamanho e modelo empatam em duas linhas. Que coluna desempata?",
              "Procure a série da nota fiscal.",
            ],
            explain:
              "O `sda` do chamado guarda os contratos e está desmontado, o que o faz parecer livre. Repare no tamanho: 2 TB na etiqueta viram 1.8T na tela, porque o fabricante conta de mil em mil e o `lsblk`, de 1024 em 1024.",
          },
        },
        {
          k: "texto",
          text: "Há dois números compridos parecidos, e eles vivem em lugares diferentes. O UUID fica dentro do sistema de arquivos e nasce quando você formata. O PARTUUID fica na tabela de partições e nasce quando você cria a partição. `sudo blkid` mostra os dois. Formate a mesma partição de novo e só o primeiro troca.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-numero-que-sobrevive",
            kind: "quiz",
            level: "pratica",
            title: "O número que sobrevive",
            prompt:
              "Todo mês, um script formata a partição de cópias do zero, sem mexer na tabela, e guarda nela as cópias novas. Ele precisa reconhecer a partição certa mesmo que um disco a mais mude a ordem. Que identificação ele deve usar para achar o alvo?",
            options: [
              {
                text: "O UUID, porque não há dois iguais no mundo",
                correct: false,
                feedback:
                  "Ele é único e é trocado a cada formatação. No segundo mês o script procura um UUID que não existe mais.",
              },
              {
                text: "O PARTUUID, que está na tabela",
                correct: true,
                feedback:
                  "Formatar não encosta na tabela, e a ordem dos discos também não. Ele só muda se alguém recriar a partição.",
              },
              {
                text: "O `/dev/sdc1`, já que a tabela não muda",
                correct: false,
                feedback:
                  "A tabela não muda, mas a letra sim. É o disco a mais do enunciado que faz o script formatar o vizinho.",
              },
              {
                text: "O tamanho, porque só ela tem 4 TB",
                correct: false,
                feedback:
                  "Funciona até alguém comprar outro disco de 4 TB, e é um script que apaga: ele não pode errar uma vez.",
              },
            ],
            hints: [
              "Qual deles fica guardado fora da partição?",
              "Formatar apaga o que está dentro da partição, inclusive a identificação que mora ali.",
            ],
            explain:
              "Para montar um disco de dados, que não é formatado todo mês, o UUID é a escolha comum. A pergunta que resolve é sempre a mesma: quem escreve este número, e quando ele é reescrito?",
          },
        },
      ],
    },
    {
      id: "duas-tabelas",
      title: "Duas tabelas, um limite",
      covers: ["lx-discos-e-particoes--gpt-e-mbr"],
      blocks: [
        {
          k: "texto",
          text: "A tabela de partições é uma lista no começo do disco: onde cada uma começa e quanto mede. O formato antigo é o MBR, que as ferramentas chamam de `dos` ou `msdos`. Ele tem quatro vagas, as partições primárias; quem precisa de mais transforma uma delas em estendida e cria as lógicas dentro. E guarda posição e tamanho em 32 bits. Com setor de 512 bytes, a conta para em 2 TiB.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-o-mbr-nao-alcanca",
            kind: "numero",
            level: "pratica",
            title: "O que o MBR não alcança",
            prompt:
              "Alguém pôs uma tabela MBR num disco vendido como 4 TB, que são 4.000.000.000.000 de bytes, com setor de 512 bytes. Quantos TiB ficam fora do alcance da tabela? Um TiB tem 1.099.511.627.776 bytes. Escreva com duas casas.",
            answer: 1.64,
            tolerance: 0.01,
            unit: "TiB",
            hints: [
              "Primeiro passe o disco para TiB: divida os bytes pelo tamanho de um TiB.",
              "São cerca de 3,64 TiB, e o MBR vai até 2.",
            ],
            explain:
              "O disco funciona, e quase metade dele some sem defeito nenhum. O `fdisk` e o `sfdisk` avisam na hora de criar a tabela. O aviso se perde quando a ferramenta roda dentro de um script calado.",
          },
        },
        {
          k: "texto",
          text: "O GPT usa 64 bits, não tem primárias nem lógicas (as ferramentas costumam oferecer 128 vagas), dá nome a cada partição e guarda uma segunda cópia da tabela no fim do disco. No primeiro setor ele deixa um MBR de fachada, para que uma ferramenta antiga veja o disco ocupado. É a escolha para disco novo. MBR fica para máquina que só inicia assim.",
        },
        {
          k: "terminal",
          title: "As três marcas de um disco GPT, num arquivo de 4 GiB",
          lines: [
            { cmd: "wipefs disco.img" },
            {
              out: "DEVICE    OFFSET     TYPE UUID LABEL\ndisco.img 0x200      gpt\ndisco.img 0xfffffe00 gpt\ndisco.img 0x1fe      PMBR",
            },
          ],
        },
        {
          k: "texto",
          text: "Sem opção, ou com `-n`, o `wipefs` só lista as assinaturas que acha. `0xfffffe00` é quase o fim dos 4 GiB: a cópia de reserva. Com `-a` ele apaga todas. Uma letra separa olhar de destruir.",
        },
      ],
    },
    {
      id: "quando-grava-de-verdade",
      title: "Quando grava de verdade",
      covers: ["lx-discos-e-particoes--fdisk-e-parted"],
      blocks: [
        {
          k: "texto",
          text: "O `fdisk` conversa com você e mexe num rascunho na memória. `g` cria uma tabela GPT, `n` uma partição, `d` apaga, `t` troca o tipo, `p` mostra o rascunho. Só o `w` grava. O `q` joga tudo fora e o disco fica como estava. O `parted` não tem rascunho: cada comando altera o disco quando você aperta Enter. Num disco que já tem tabela, o `mklabel` avisa que tudo se perde e pergunta se segue. Com `-s`, de script, ele não pergunta nada: use só depois de provar o alvo.",
        },
        {
          k: "comparacao",
          left: {
            title: "Com o `parted`, direto",
            verdict: "neutro",
            code: {
              lang: "bash",
              code: "sudo parted -s /dev/sdX mklabel gpt\nsudo parted -s /dev/sdX mkpart dados ext4 1MiB 3GiB",
            },
            text: "Duas gravações. O `ext4` ali é só uma etiqueta: ele não formata. Os dois números são começo e fim, e não tamanho.",
          },
          right: {
            title: "Com o `sfdisk`, por roteiro",
            verdict: "neutro",
            code: {
              lang: "bash",
              code: "printf 'label: gpt\\nsize=3G, name=dados\\n' |\n  sudo sfdisk /dev/sdX",
            },
            text: "Uma gravação só, a partir de um texto. O mesmo arquivo repete o desenho em doze servidores. Sem a linha `label: gpt`, num disco vazio ele cria MBR.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantas-ficaram-no-disco",
            kind: "prever",
            level: "pratica",
            title: "Quantas ficaram no disco?",
            prompt:
              "Os discos aqui são dois arquivos, e `conta` imprime quantas partições estão gravadas. Escreva as cinco linhas que aparecem na tela.",
            lang: "bash",
            code: 'truncate -s 1G a.img b.img\nconta() { sfdisk -d "$1" 2> /dev/null | grep -c \'start=\'; }\n\n# as letras chegam ao fdisk como se alguém digitasse\nprintf \'g\\nn\\n\\n\\n+200M\\nq\\n\' | fdisk a.img > /dev/null\necho "a: $(conta a.img)"\n\nparted -s b.img mklabel gpt mkpart um 1MiB 201MiB mkpart dois 201MiB 401MiB\necho "b: $(conta b.img)"\n\nprintf \'d\\n1\\nq\\n\' | fdisk b.img > /dev/null\necho "b: $(conta b.img)"\n\nprintf \'d\\n1\\nw\\n\' | fdisk b.img > /dev/null\necho "b: $(conta b.img)"\n\nparted -s b.img rm 2\necho "b: $(conta b.img)"',
            accept: ["a: 0\nb: 2\nb: 2\nb: 1\nb: 0"],
            hints: [
              "Nas linhas do `fdisk`, olhe a última letra antes de mais nada.",
              "O `parted` não espera confirmação: o que ele criou ou apagou já vale na linha seguinte.",
            ],
            explain:
              "Percebeu no meio do `fdisk` que o disco era o errado? `q`, e nada aconteceu. No `parted` a volta depende de recriar a partição com os mesmos limites. Repare também que tudo isso rodou em arquivos comuns, sem `sudo`: é o melhor lugar para treinar.",
          },
        },
        {
          k: "texto",
          text: "Seja qual for a ferramenta, a ordem que evita acidente é a mesma. As três primeiras etapas só leem.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Ache o disco pela série ou, em máquina virtual, por tamanho e conteúdo. Repita com `lsblk` na hora de gravar, e não com a tela de ontem.",
            "Olhe o que já existe nele: `lsblk -f` e `sudo wipefs -n`. Nada de montado, nada de `FSTYPE` sem explicação.",
            "Se houver tabela, guarde uma cópia dela em outro disco.",
            "Crie a tabela e as partições, com folga no fim. Espaço livre vira partição nova em segundos; tirar espaço de uma partição cheia dá trabalho e risco.",
            "Confira o resultado com `lsblk` e `sudo fdisk -l`, e olhe também os outros discos: eles precisam estar iguais.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-chamado-diz-sdb",
            kind: "terminal",
            level: "pratica",
            title: "O chamado diz `sdb`",
            prompt:
              "Leia `~/chamado.txt`, descubra qual é o disco novo de verdade e prepare só ele.\n- Tabela GPT, com uma única partição de cerca de 3 GiB.\n- Ela começa em múltiplo de 1 MiB, e o resto do disco fica livre.\n- O outro disco sai desta exatamente como entrou, com os arquivos dentro.\nEstes discos virtuais não têm número de série: use tamanho e conteúdo. Não formate nada.",
            setup: {
              files: {
                "/home/ana/chamado.txt":
                  "De: campo\nInstalei o disco novo na baia 3: 5 GB, veio vazio.\nAqui na tela ele subiu como /dev/sdb. Pode particionar.\nDepois disso reiniciei a maquina, por causa do kernel.\n",
                "/usr/local/sbin/preparo.sh": { mode: "0755", content: PREPARO_SH },
                "/etc/systemd/system/preparo.service": PREPARO_SERVICE,
              },
              services: [{ name: "preparo", active: true, enabled: true }],
            },
            goals: [
              {
                name: "O disco novo tem GPT e uma partição de cerca de 3 GiB, sem formatar",
                check:
                  'sfdisk -d /dev/sdc | grep -qx \'label: gpt\' && [ "$(sfdisk -d /dev/sdc | grep -c \'start=\')" = 1 ] && s=$(sfdisk -d /dev/sdc | grep -oE \'size= *[0-9]+\' | tr -dc 0-9) && [ "$s" -ge 5700000 ] && [ "$s" -le 6600000 ] && [ -z "$(blkid -s TYPE -o value /dev/sdc1)" ]',
                hint: "`lsblk -f` mostra qual disco está vazio e qual tem 5G. No `parted`, o segundo número do `mkpart` é o fim, e não o tamanho.",
              },
              {
                name: "A partição começa em múltiplo de 1 MiB",
                check:
                  "s=$(sfdisk -d /dev/sdc | grep -oE 'start= *[0-9]+' | head -1 | tr -dc 0-9) && [ -n \"$s\" ] && [ $((s % 2048)) = 0 ]",
                hint: "Com setor de 512 bytes, 1 MiB são 2048 setores. No `parted`, comece em `1MiB`.",
              },
              {
                name: "O disco dos contratos está intacto",
                check:
                  "[ \"$(sfdisk -d /dev/sdb | grep -c 'start=')\" = 1 ] && [ \"$(blkid -s LABEL -o value /dev/sdb1)\" = contratos ] && mkdir -p /tmp/confere && mount /dev/sdb1 /tmp/confere && grep -qx 'contrato 118, assinado' /tmp/confere/2019/118.txt",
                hint: "O disco de 10 GB tinha uma partição com rótulo `contratos`. Se ela sumiu, recomece o exercício: na vida real, seria a hora de procurar o backup.",
              },
            ],
            solution: [
              "cat ~/chamado.txt",
              "lsblk -f",
              "sudo wipefs -n /dev/sdc",
              "sudo parted -s /dev/sdc mklabel gpt",
              "sudo parted -s /dev/sdc mkpart copias ext4 1MiB 3GiB",
              "lsblk /dev/sdc",
            ],
            hints: [
              "O chamado traz três pistas: a letra, o tamanho e o estado. Uma delas venceu no reinício.",
              "`lsblk -f` e `sudo wipefs -n /dev/sdc`. Vazio e com 5G só há um.",
              "`sudo parted -s /dev/sdc mklabel gpt` e depois `sudo parted -s /dev/sdc mkpart copias ext4 1MiB 3GiB`.",
            ],
            explain:
              "Duas pistas que não dependem da ordem venceram uma que depende. Responda ao chamado com a prova: tamanho, série e a saída do `lsblk` antes e depois. Quem pedir da próxima vez vai mandar a série.",
          },
        },
      ],
    },
    {
      id: "as-pequenas-do-boot",
      title: "As partições pequenas do boot",
      covers: ["lx-discos-e-particoes--particao-efi", "lx-discos-e-particoes--alinhamento"],
      blocks: [
        {
          k: "texto",
          text: "Um disco de sistema tem uma partição a mais, para quem chega antes do Linux. No firmware UEFI é a partição EFI, a ESP: formatada em FAT32, porque é o que o firmware sabe ler, com um tipo próprio na tabela e montada em geral em `/boot/efi`. Ali mora o carregador de boot. Sem o tipo certo, o firmware pode não procurar nela.",
        },
        {
          k: "texto",
          text: "Em máquina com BIOS antigo e disco GPT, o GRUB precisa de outra: a BIOS boot, de 1 MiB, sem sistema de arquivos e sem montagem. O GRUB grava um pedaço dele direto nela. Disco só de dados não leva nenhuma das duas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-particao-de-um-mega",
            kind: "quiz",
            level: "pratica",
            title: "A partição de 1 MiB",
            prompt:
              "Num servidor, `lsblk` mostra `sda1` com 1M, sem sistema de arquivos e sem montagem, e `sda2` com 40G em `/`. O `fdisk -l` dá a `sda1` o tipo `BIOS boot`. Um colega quer apagá-la, porque está vazia e sem uso. O que você responde?",
            options: [
              {
                text: "Pode apagar: sem montagem nem sistema de arquivos, nada depende dela",
                correct: false,
                feedback:
                  "Essa regra vale para partição de dados. Aqui o conteúdo é código do GRUB, gravado sem sistema de arquivos.",
              },
              {
                text: "Fica: o GRUB guarda ali uma parte do carregador de boot",
                correct: true,
                feedback:
                  "Sem ela, o próximo boot pode parar. O estrago ficaria escondido até lá, porque o sistema que já está rodando não usa a partição.",
              },
              {
                text: "Fica, mas formatada em FAT32 e montada em `/boot/efi`",
                correct: false,
                feedback:
                  "Isso é a ESP, das máquinas UEFI. Formatar a BIOS boot apagaria justamente o que ela guarda.",
              },
              {
                text: "Pode apagar, desde que se guarde antes a tabela com `sfdisk -d`",
                correct: false,
                feedback:
                  "A cópia da tabela lembra os limites. Se algo gravar naquele espaço nesse meio-tempo, o carregador não volta com ela.",
              },
            ],
            hints: [
              "O tipo na tabela diz para quem a partição existe.",
              "Quem lê essa partição, e em que momento?",
            ],
            explain:
              "O nome do tipo é a resposta mais rápida para uma partição estranha. A mensagem do GRUB quando ela falta é `this GPT partition label contains no BIOS Boot Partition; embedding won't be possible`.",
          },
        },
        {
          k: "texto",
          text: "Falta o começo da partição. Muitos discos dizem ter setor de 512 bytes e por dentro gravam em blocos de 4096. O `fdisk -l` mostra os dois números em `Sector size (logical/physical)`. Se a partição começa no meio de um bloco, cada escrita de 4 KiB cai em dois, e o disco precisa ler, juntar e gravar os dois. Nada quebra: ele só fica mais lento para gravar, e ninguém descobre o motivo. Começar em múltiplo de 1 MiB, o setor 2048, evita isso com qualquer tamanho comum de bloco.",
        },
        {
          k: "terminal",
          title: "Uma partição que começa no setor 63, como era antigamente",
          lines: [
            { cmd: "parted -s c.img mkpart dados ext4 63s 90%" },
            {
              out: "Warning: The resulting partition is not properly aligned for best performance: 63s % 2048s != 0s",
            },
          ],
        },
        {
          k: "texto",
          text: "Foi um aviso, e a partição foi criada assim mesmo. As ferramentas de hoje já alinham quando você aceita o começo sugerido; o desvio vem de número digitado na mão e de roteiro velho. Para conferir uma que já existe, `sudo parted /dev/sdX align-check optimal 1` responde `1 aligned` ou `1 not aligned`.",
        },
      ],
    },
    {
      id: "a-rede-embaixo",
      title: "A rede embaixo",
      covers: ["lx-discos-e-particoes--rede-de-seguranca"],
      blocks: [
        {
          k: "texto",
          text: "`sudo sfdisk -d /dev/sdX > tabela.txt` escreve o desenho num texto. O mesmo texto, devolvido pela entrada, recria a tabela. Guarde esse arquivo fora do disco que ele descreve. Depois de gravar, `sudo partprobe /dev/sdX` pede ao kernel que releia a tabela. Se alguma partição do disco estiver em uso, ele pode seguir com a antiga até um reinício. O próprio `sfdisk` recusa a gravação nesse caso, e a tabela não volta: desmonte o que estiver em uso antes. `--no-reread` e `--force` passam por cima da recusa.",
        },
        {
          k: "texto",
          text: "O `wipefs` também tem uma volta. Com `-a -b`, ele grava em `~/wipefs-sdX-….bak` os bytes que vai apagar, e o manual mostra como devolvê-los com `dd`. São poucos bytes: a assinatura, e não os arquivos. Use quando um disco velho insiste em aparecer com um sistema de arquivos que já não existe.",
        },
        {
          k: "terminal",
          title: "Apagada e devolvida, num disco de treino",
          lines: [
            { cmd: "sfdisk -d disco.img > tabela.txt" },
            { cmd: "sfdisk -q --delete disco.img 2" },
            { cmd: "sfdisk -l disco.img | tail -2" },
            {
              out: "Device     Start     End Sectors Size Type\ndisco.img1  2048 1050623 1048576 512M EFI System",
            },
            { cmd: "sfdisk -q disco.img < tabela.txt" },
            { out: "Partition #2 contains a ext4 signature." },
            { cmd: "sfdisk -l disco.img | tail -2" },
            {
              out: "disco.img1    2048 1050623 1048576 512M EFI System\ndisco.img2 1050624 5244927 4194304   2G Linux filesystem",
            },
          ],
        },
        {
          k: "pense",
          question:
            "A partição voltou com o ext4 dentro. Se em vez de apagá-la alguém tivesse formatado a partição errada, o `tabela.txt` ajudaria?",
          answer:
            "Não. Apagar a partição tira uma linha da tabela, e os blocos dela ficam onde estavam: devolver a linha devolve o acesso, se nada tiver gravado por cima. Formatar deixa a tabela igual e escreve estruturas novas dentro da partição. Aí só um backup dos dados resolve.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "antes-e-depois-do-susto",
            kind: "lacunas",
            level: "pratica",
            title: "Antes e depois do susto",
            prompt:
              "O disco é o `/dev/sdd`. Complete na ordem: olhar as assinaturas sem apagar nada, guardar a tabela, devolver a tabela depois que alguém apagou uma partição, e pedir ao kernel que releia. Cada lacuna é uma opção, um sinal ou o nome de um programa.",
            lang: "bash",
            template:
              "sudo wipefs {{1}} /dev/sdd\nsudo sfdisk {{2}} /dev/sdd > ~/sdd.txt\n\n# alguém apagou a partição 2\nsudo sfdisk /dev/sdd {{3}} ~/sdd.txt\nsudo {{4}} /dev/sdd",
            blanks: [
              { accept: ["-n", "--no-act"] },
              { accept: ["-d", "--dump"] },
              { accept: ["<"] },
              { accept: ["partprobe", "blockdev --rereadpt", "partx -u"] },
            ],
            hints: [
              "O `wipefs` tem uma opção para agir e outra para não agir. Aqui é a segunda.",
              "Na devolução, o arquivo entra no programa. O sinal é o contrário do que guardou.",
              "O último programa junta partição e sonda, em inglês: `part` e `probe`.",
            ],
            explain:
              "Trocar `<` por `>` na terceira linha esvaziaria o `sdd.txt`, a única cópia, antes de o `sfdisk` começar. Faça uma segunda cópia do arquivo antes de usar a primeira.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-desenho-para-doze",
            kind: "terminal",
            level: "pratica",
            title: "O desenho para doze servidores",
            prompt:
              "Doze servidores UEFI vão receber o mesmo desenho, e você monta o primeiro em `/dev/sdb`, que está vazio.\n- Tabela GPT.\n- Partição 1: 512 MiB, com o tipo de partição EFI.\n- Partição 2: 4 GiB, tipo comum do Linux. O resto do disco fica livre.\n- As duas começam em múltiplo de 1 MiB.\n- Em `~/tabela.txt`, a tabela como ficou, no formato que o `sfdisk` sabe ler de volta.\nNo `sfdisk`, o tipo EFI é `type=U`. No `fdisk`, `t` e o número 1. No `parted`, `set 1 esp on`.",
            setup: {},
            goals: [
              {
                name: "A partição 1 tem 512 MiB e o tipo EFI, numa tabela GPT",
                check:
                  "sfdisk -d /dev/sdb | grep -qx 'label: gpt' && fdisk -l /dev/sdb | grep -Eq '^/dev/sdb1 .* EFI System$' && s=$(sfdisk -d /dev/sdb | grep '^/dev/sdb1 ' | grep -oE 'size= *[0-9]+' | tr -dc 0-9) && [ \"$s\" -ge 1000000 ] && [ \"$s\" -le 1060000 ]",
                hint: "`sudo fdisk -l /dev/sdb` mostra tamanho e tipo. `Linux filesystem` na primeira linha quer dizer que faltou trocar o tipo.",
              },
              {
                name: "A partição 2 tem 4 GiB, tipo do Linux, e sobra espaço",
                check:
                  "[ \"$(sfdisk -d /dev/sdb | grep -c 'start=')\" = 2 ] && fdisk -l /dev/sdb | grep -Eq '^/dev/sdb2 .* Linux filesystem$' && s=$(sfdisk -d /dev/sdb | grep '^/dev/sdb2 ' | grep -oE 'size= *[0-9]+' | tr -dc 0-9) && [ \"$s\" -ge 7700000 ] && [ \"$s\" -le 8500000 ]",
                hint: "No `parted`, some o começo: se ela começa em 513 MiB, 4 GiB depois é 4609 MiB.",
              },
              {
                name: "As duas estão alinhadas",
                check:
                  "[ \"$(sfdisk -d /dev/sdb | grep -oE 'start= *[0-9]+' | tr -dc '0-9\\n' | awk '$1 % 2048 == 0' | wc -l)\" = 2 ]",
                hint: "O começo de cada uma, em setores, precisa ser múltiplo de 2048.",
              },
              {
                name: "O `~/tabela.txt` descreve o disco como ele está agora",
                check:
                  "[ -s /home/ana/tabela.txt ] && [ \"$(sfdisk -d /dev/sdb | grep -c 'start=')\" = 2 ] && [ \"$(grep 'start=' /home/ana/tabela.txt | tr -d ' ')\" = \"$(sfdisk -d /dev/sdb | grep 'start=' | tr -d ' ')\" ] && grep -qx 'label: gpt' /home/ana/tabela.txt",
                hint: "`sudo sfdisk -d /dev/sdb > ~/tabela.txt`, depois de terminar. Se você mudou o disco, gere de novo.",
              },
            ],
            solution: [
              "lsblk -f /dev/sdb",
              "printf 'label: gpt\\nsize=512M, type=U\\nsize=4G, type=L\\n' | sudo sfdisk /dev/sdb",
              "sudo fdisk -l /dev/sdb",
              "sudo sfdisk -d /dev/sdb > ~/tabela.txt",
              "cat ~/tabela.txt",
            ],
            hints: [
              "Escolha uma ferramenta e vá até o fim com ela. O roteiro do `sfdisk` tem uma linha por partição.",
              "Três linhas: `label: gpt`, `size=512M, type=U` e `size=4G, type=L`, entregues por `printf` e um pipe.",
              "Se preferir o `parted`: `mklabel gpt`, `mkpart EFI fat32 1MiB 513MiB`, `set 1 esp on`, `mkpart dados ext4 513MiB 4609MiB`.",
            ],
            explain:
              "Para os outros onze, o roteiro de três linhas serve melhor que o `tabela.txt`: a cópia traz também os identificadores deste disco, e clonar identificador confunde quem monta por eles. O `tabela.txt` é a volta deste servidor aqui.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-roteiro-que-ia-rodar-hoje",
    kind: "achar-linha",
    level: "desafio",
    title: "O roteiro que ia rodar hoje",
    prompt:
      "Este script vai preparar um disco de dados novo em cada um dos doze servidores. Cada comentário diz a intenção do que vem logo abaixo dele. Marque as linhas de comando que não cumprem o que o comentário promete, ou que destroem algo antes da hora.",
    lang: "bash",
    code: SCRIPT_FINAL.trimEnd(),
    lines: [8, 10, 16, 18],
    hints: [
      "Leia um comentário por vez e pergunte: o comando olha ou grava? Olha o disco inteiro ou só um pedaço?",
      "O que está montado, o disco ou a partição dele? E o que o comentário da 9 promete, listar ou apagar?",
      "São quatro. As duas últimas são números: o tamanho do disco e o setor de início.",
    ],
    explain:
      'Na 8, quem se monta é a partição, então a resposta é sempre que está livre: use `lsblk -no MOUNTPOINTS "$disco" | grep -q .`. Na 10, `-a` apaga antes de a pessoa ser consultada; era `-n`. Na 16, MBR num disco de 8 TB perde quase tudo acima de 2 TiB; com `mklabel gpt`, o `primary` da linha 18 vira o nome da partição. Na 18, `63s` nasce desalinhada; era `1MiB`. O `|| true` da 14 está certo: `sfdisk -d` falha em disco sem tabela, e o `set -e` pararia o script num disco novo.',
  },
  recap: [
    "A letra do disco é ordem de chegada. Prove o alvo por série, tamanho e conteúdo, e em script receba o caminho de `/dev/disk/by-id`.",
    "UUID nasce ao formatar; PARTUUID nasce ao criar a partição.",
    "GPT para disco novo. MBR com setor de 512 bytes para em 2 TiB.",
    "No `fdisk` só o `w` grava. No `parted`, todo comando grava.",
    "Comece em múltiplo de 1 MiB e confira com `align-check optimal`.",
    "`sfdisk -d` devolve uma partição apagada, e nunca uma partição formatada.",
  ],
};
