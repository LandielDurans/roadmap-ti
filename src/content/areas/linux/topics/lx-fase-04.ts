import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const LX_FASE_04: Topic[] = [
  defineTopic("lx-discos-e-particoes", {
    summary:
      "Reconhecer cada disco sem engano, escolher entre GPT e MBR, criar partições alinhadas e guardar uma cópia da tabela antes de mexer.",
    why: "Apagar o disco errado leva um segundo e não tem volta. O nome `/dev/sdb` de hoje pode ser `/dev/sda` depois do reinício, e a máquina nova traz `/dev/nvme0n1`. Antes de criar partição, você precisa provar qual é o disco, pelo tamanho, modelo e número de série, e saber em que momento cada ferramenta grava de verdade.",
    subtopics: [
      {
        id: "lx-discos-e-particoes--nomes-dos-discos",
        text: "Nomes: `/dev/sda` (SATA, USB), `/dev/nvme0n1` com partições `p1`, `p2`, e `/dev/vda` em máquina virtual. A letra depende da ordem em que o disco foi detectado; `/dev/disk/by-id` traz o modelo e o número de série e não muda",
      },
      {
        id: "lx-discos-e-particoes--ler-o-mapa",
        text: "Ler o mapa antes de tocar: `lsblk -f`, `lsblk -o NAME,SIZE,MODEL,SERIAL,MOUNTPOINTS` e `blkid`. UUID é do sistema de arquivos e muda se você formatar; PARTUUID identifica a partição na tabela e continua o mesmo",
      },
      {
        id: "lx-discos-e-particoes--gpt-e-mbr",
        text: "MBR e GPT: o MBR aceita quatro partições primárias (ou uma estendida com lógicas) e, com setor de 512 bytes, para em 2 TiB. O GPT não tem esse limite, guarda uma segunda cópia da tabela no fim do disco e é a escolha para disco novo",
      },
      {
        id: "lx-discos-e-particoes--fdisk-e-parted",
        text: "Criar partições: no `fdisk` nada é gravado até o `w`, e `q` sai sem mudar; o `parted` aplica cada comando na hora. `sfdisk` lê um roteiro e serve para repetir o mesmo desenho em várias máquinas",
      },
      {
        id: "lx-discos-e-particoes--particao-efi",
        text: "Partição EFI (ESP): FAT32, tipo próprio na tabela, montada em geral em `/boot/efi`, guarda o carregador de boot em máquina UEFI. Em BIOS antigo com GPT, o GRUB pede uma partição pequena do tipo BIOS boot",
      },
      {
        id: "lx-discos-e-particoes--alinhamento",
        text: "Alinhamento: começar em múltiplo de 1 MiB (o setor 2048, quando o setor tem 512 bytes) evita que uma escrita vire duas no disco físico. As ferramentas atuais já fazem isso; conferir com `parted /dev/sdX align-check optimal 1`",
      },
      {
        id: "lx-discos-e-particoes--rede-de-seguranca",
        text: "Rede de segurança: `sfdisk -d /dev/sdX > tabela.txt` salva o desenho e o mesmo arquivo o restaura; `wipefs -n` mostra assinaturas antigas sem apagar. Depois de gravar, `partprobe` faz o kernel reler a tabela. A cópia da tabela não traz os dados de volta",
      },
    ],
    tools: [
      "`lsblk`, `blkid` e `wipefs`",
      "`fdisk`, `parted` e `sfdisk`",
      "Disco virtual extra na máquina de laboratório, ou uma imagem com `truncate` e `losetup -fP`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Referência Debian: dicas do sistema (discos e partições)",
        url: "https://www.debian.org/doc/manuals/debian-reference/ch09.pt.html",
        free: true,
        lang: "pt-BR",
        note: "Texto em português de Portugal.",
      },
      {
        kind: "documentacao",
        title: "Arch Wiki: Partitioning",
        url: "https://wiki.archlinux.org/title/Partitioning",
        free: true,
        lang: "en",
        note: "Vale para qualquer distribuição; explica GPT, MBR e os desenhos comuns.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: sfdisk",
        url: "https://man7.org/linux/man-pages/man8/sfdisk.8.html",
        free: true,
        lang: "en",
        note: "Veja a seção sobre cópia da tabela de partições.",
      },
      {
        kind: "documentacao",
        title: "Red Hat Enterprise Linux: gerenciar dispositivos de armazenamento",
        url: "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html-single/managing_storage_devices/index",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA monta um roteiro de particionamento em segundos, com o nome de disco que ela imaginou. Cole a saída do `lsblk` com modelo e número de série e exija que ela repita qual disco será apagado e o que há nele. Rode primeiro numa imagem de disco, com `losetup`, e só depois no disco real.",
      prompt:
        "Vou particionar um disco num servidor Linux e quero revisar o plano antes de gravar qualquer coisa.\n\nObjetivo: [ex.: disco novo de dados, disco de sistema UEFI]. Firmware: [UEFI ou BIOS].\n\nEstado atual:\n```text\n[lsblk -o NAME,SIZE,MODEL,SERIAL,FSTYPE,LABEL,MOUNTPOINTS]\n[sfdisk -d do disco alvo, se já tiver tabela]\n[wipefs -n do disco alvo]\n```\n\nTarefa:\n1. Diga qual é o disco alvo, por tamanho, modelo e número de série, e o que há nele hoje.\n2. Diga quais partições de outros discos continuam intocadas e como conferir isso.\n3. Escreva o plano: tipo de tabela, partições, tamanhos, tipos e motivo de cada uma.\n4. Dê os comandos na ordem e marque com GRAVA AGORA cada um que altera o disco.\n5. Diga o que salvar antes e o que essa cópia não recupera.\nRegras: se a saída não deixar claro qual é o disco, pare e peça mais dados. Não use dd nem mkfs sem eu confirmar o número de série.",
    },
    challenge:
      "Crie uma imagem de 4 GB com `truncate -s 4G disco.img` e ligue-a com `sudo losetup -fP --show disco.img`. Nela, faça uma tabela GPT com uma partição EFI de 512 MiB, uma de dados e um espaço livre no fim. Confira o alinhamento, salve a tabela com `sfdisk -d`, apague uma partição de propósito e restaure a tabela pelo arquivo. Entregue o `lsblk -f` antes e depois, o arquivo da tabela comentado linha a linha, a prova de que a restauração trouxe a partição de volta e uma resposta: se você tivesse formatado a partição por engano, esse arquivo ajudaria?",
    mastery: [
      "Identifica um disco pelo número de série antes de qualquer gravação.",
      "Explica o que muda entre MBR e GPT num disco de sistema e num disco de dados.",
      "Diz em que momento o `fdisk` e o `parted` gravam e como desistir a tempo.",
      "Salva e restaura uma tabela de partições e explica o que ela não recupera.",
    ],
    selfCheck: [
      {
        question:
          "Ontem o disco de backup era `/dev/sdb`. Hoje um script formatou o disco errado. O que houve?",
        answer:
          "A letra segue a ordem de detecção, que muda com um disco novo, uma porta USB ou um reinício. Script não pode depender de `/dev/sdb`. Use `/dev/disk/by-id`, UUID ou rótulo, e faça o script conferir o número de série ou uma marca no disco antes de escrever.",
      },
      {
        question: "Um disco de 4 TB com tabela MBR mostra só cerca de 2 TB utilizáveis. Por quê?",
        answer:
          "O MBR guarda posição e tamanho em 32 bits. Com setores de 512 bytes, isso alcança 2 TiB, e o resto do disco fica fora da tabela. A saída é usar GPT. Converter pede cópia dos dados antes, porque um erro na conversão perde a referência às partições.",
      },
      {
        question:
          "Você apagou uma partição no `fdisk` e percebeu que era a errada, ainda dentro dele. E agora?",
        answer:
          "Saia com `q`. O `fdisk` só mexe na memória até você usar `w`, então o disco está igual. Se tivesse sido no `parted`, a mudança já estaria gravada, e a volta dependeria de recriar a partição com os mesmos limites, que você teria no arquivo do `sfdisk -d`.",
      },
    ],
  }),

  defineTopic("lx-sistemas-de-arquivos", {
    summary:
      "Escolher, criar, montar e reparar sistemas de arquivos, escrever um fstab que não trava o boot, criar swap e entender por que o disco diz que está cheio.",
    why: "Uma linha errada no `/etc/fstab` e o servidor remoto para no modo de emergência, esperando alguém com teclado. Disco com espaço livre recusa arquivo novo porque acabaram os inodes. Reparo rodado com o sistema montado termina de estragar. São três acidentes comuns, todos evitáveis com o teste certo antes de reiniciar.",
    subtopics: [
      {
        id: "lx-sistemas-de-arquivos--qual-escolher",
        text: "Qual escolher: ext4 é o padrão de muita instalação Debian e pode encolher desmontado; XFS é o padrão do RHEL, vai bem com arquivo grande e, na prática, só cresce; Btrfs traz subvolumes, snapshots e compressão e não vem no RHEL; FAT32 e exFAT servem para EFI e troca com outros sistemas, sem dono nem permissão",
      },
      {
        id: "lx-sistemas-de-arquivos--criar-e-rotular",
        text: "Criar e rotular: `mkfs.ext4 -L dados`, `mkfs.xfs -L dados`, `mkfs.btrfs -L dados`, `mkfs.vfat -F 32 -n DADOS`. `mkfs` apaga o que havia e gera um UUID novo. Rótulo depois de criado: `e2label` e `xfs_admin -L`",
      },
      {
        id: "lx-sistemas-de-arquivos--montar-e-opcoes",
        text: "Montar e desmontar: `mount`, `umount` e `findmnt`. Opções que valem conhecer: `ro`, `noexec`, `nosuid`, `nodev` e `noatime`. `target is busy` pede `fuser -vm /srv/dados`. Montar sobre pasta com arquivos esconde os arquivos, não apaga",
      },
      {
        id: "lx-sistemas-de-arquivos--fstab-sem-travar-o-boot",
        text: "O `/etc/fstab`: seis campos, sempre com `UUID=` ou `LABEL=`. Disco que não é essencial leva `nofail`, senão a falta dele leva ao modo de emergência. Antes de reiniciar: `findmnt --verify`, `systemctl daemon-reload`, `mount -a` e `findmnt /srv/dados`, porque com `nofail` o `mount -a` não reclama de disco ausente",
      },
      {
        id: "lx-sistemas-de-arquivos--unidade-de-montagem",
        text: "Unidade de montagem: o systemd transforma cada linha do fstab numa unidade, `/srv/dados` vira `srv-dados.mount`. Um serviço que precisa do disco usa `RequiresMountsFor=/srv/dados`, e `x-systemd.automount` deixa para montar no primeiro acesso",
      },
      {
        id: "lx-sistemas-de-arquivos--swap",
        text: "Swap em partição ou arquivo: criar com `dd`, `chmod 600`, `mkswap`, `swapon` e a linha no fstab com tipo `swap`. Arquivo com buracos é recusado, por isso o `dd`; no Btrfs, use `btrfs filesystem mkswapfile`. Conferir com `swapon --show` e `free -h`",
      },
      {
        id: "lx-sistemas-de-arquivos--espaco-e-inodes",
        text: "Disco cheio de três jeitos: blocos (`df -h` e `du -xsh`), inodes (`df -i`, comum com milhões de arquivos pequenos em ext4) e arquivo apagado que um processo ainda segura, visto com `lsof +L1`. O ext4 ainda reserva uma fração para o root, ajustável com `tune2fs -m`",
      },
      {
        id: "lx-sistemas-de-arquivos--reparar",
        text: "Reparar sempre desmontado: `e2fsck -f` no ext4 e `xfs_repair` no XFS, ambos com `-n` para só olhar. No XFS, monte e desmonte uma vez antes, para o journal ser aplicado; `xfs_repair -L` descarta esse journal e pode perder dados. Se o disco está falhando, copie primeiro",
      },
    ],
    tools: [
      "`mkfs`, `mount`, `findmnt` e `umount`",
      "`df`, `du`, `lsof` e `fuser`",
      "`e2fsck`, `xfs_repair` e `tune2fs`",
      "Um snapshot da máquina virtual antes de mexer no `fstab`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Linux man-pages: fstab",
        url: "https://man7.org/linux/man-pages/man5/fstab.5.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do systemd: systemd.mount",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.mount.html",
        free: true,
        lang: "en",
        note: "Explica `nofail` e as opções `x-systemd`.",
      },
      {
        kind: "livro-livre",
        title: "Rocky Linux: sistema de arquivos",
        url: "https://docs.rockylinux.org/books/admin_guide/07-file-systems/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Red Hat Enterprise Linux: gerenciar sistemas de arquivos",
        url: "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html-single/managing_file_systems/index",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: xfs_repair",
        url: "https://man7.org/linux/man-pages/man8/xfs_repair.8.html",
        free: true,
        lang: "en",
        note: "Leia a seção DIRTY LOGS antes de pensar em usar `-L`.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar uma linha de fstab antes do reinício: peça que ela explique os seis campos e diga o que acontece se o disco não aparecer. Em reparo, desconfie de qualquer resposta que comece por `xfs_repair -L` ou `fsck -y`. Peça primeiro o comando que só olha e a ordem para copiar os dados.",
      prompt:
        "Revise uma mudança no /etc/fstab de um servidor Linux que só acesso por SSH. Se o boot parar, não tenho teclado nele.\n\nDistribuição: [nome e versão]. O que quero montar: [disco, para quê]. O servidor pode subir sem esse disco: [sim ou não].\n\nSaídas:\n```text\n[lsblk -f]\n[conteúdo atual do /etc/fstab]\n[linha nova que pretendo acrescentar]\n[findmnt --verify --verbose]\n```\n\nTarefa:\n1. Explique os seis campos da linha nova e confira se o UUID bate com a saída.\n2. Diga o que acontece no boot se o disco sumir, se o UUID estiver errado e se o sistema de arquivos estiver sujo.\n3. Proponha as opções certas para este caso (nofail, tempo de espera, noexec, nosuid) com o motivo de cada uma.\n4. Dê a sequência de testes que faço ANTES de reiniciar e o que cada um não pega.\n5. Diga como voltar atrás se eu perder o acesso.\nRegras: não use nome como /dev/sdb no fstab. Não sugira reparo em sistema de arquivos montado.",
    },
    challenge:
      "Numa máquina virtual com snapshot, acrescente um disco, crie um sistema de arquivos com rótulo e monte por UUID com `nofail`. Crie também um arquivo de swap que volte depois do reinício. Depois provoque três falhas: um UUID errado sem `nofail` (observe o boot parar e volte pelo snapshot ou pelo modo de emergência), um diretório com arquivos pequenos até esgotar os inodes de um ext4 de 100 MB e um arquivo grande apagado que um processo segura. Entregue a linha do fstab comentada, a mensagem de cada falha, o comando que mostrou a causa e a correção.",
    mastery: [
      "Escreve uma linha de fstab, testa sem reiniciar e diz o que acontece se o disco faltar.",
      "Explica por que `df` e `du` discordam e acha o arquivo apagado que ocupa espaço.",
      "Diferencia falta de blocos de falta de inodes a partir da mesma mensagem de erro.",
      "Descreve a ordem segura de um reparo em ext4 e em XFS.",
    ],
    selfCheck: [
      {
        question:
          "`df -h` mostra espaço livre e o sistema diz `No space left on device`. O que olhar?",
        answer:
          "Os inodes, com `df -i`. No ext4 o número deles é definido na criação, e milhões de arquivos pequenos esgotam os inodes antes dos blocos. Ache a pasta culpada e apague ou empacote os arquivos. Outra causa é cota de usuário. No Btrfs o `df -i` mostra zero e não ajuda.",
      },
      {
        question: "O `mount -a` não mostrou erro nenhum. Já dá para reiniciar o servidor remoto?",
        answer:
          "Ainda não. O `mount -a` pula o que já está montado e, com `nofail`, fica calado se o disco não existe. Confirme com `findmnt /srv/dados`, desmonte e monte só aquela pasta, e rode `findmnt --verify`, que acusa UUID inexistente e pasta que não foi criada.",
      },
      {
        question: "Você apagou um log de 20 GB e o espaço não voltou. Por quê?",
        answer:
          "Um processo ainda está com o arquivo aberto. O nome sumiu da pasta, mas os blocos só são liberados quando o último descritor fecha. `lsof +L1` mostra quem é. Reinicie ou recarregue o serviço; da próxima vez, esvazie com `truncate -s 0 arquivo` ou deixe a rotação de logs cuidar disso.",
      },
    ],
  }),

  defineTopic("lx-lvm", {
    summary:
      "Juntar discos num grupo e criar volumes que crescem com o serviço no ar, tirar snapshot antes de uma mudança e trocar um disco sem parar a máquina.",
    why: "A partição do banco encheu e o espaço livre está em outra partição. Com partição fixa, isso é parada, cópia e madrugada. Com LVM (gerenciador de volumes lógicos), é um comando de segundos com o banco funcionando. Mas o LVM também deixa você entregar mais espaço do que existe e confundir snapshot com backup, e aí o estrago é maior.",
    subtopics: [
      {
        id: "lx-lvm--tres-camadas",
        text: "Três camadas: volume físico (PV, o disco ou a partição), grupo de volumes (VG, a soma) e volume lógico (LV, o que você formata). O espaço anda em extensões, de 4 MiB por padrão. Ler com `pvs`, `vgs` e `lvs -a -o +devices`",
      },
      {
        id: "lx-lvm--criar-do-zero",
        text: "Criar do zero: `pvcreate /dev/sdb1`, `vgcreate vg_dados /dev/sdb1`, `lvcreate -n banco -L 20G vg_dados`, `mkfs` e a montagem por UUID ou por `/dev/vg_dados/banco`. Deixe espaço livre no grupo: ele é a sua folga para crescer e para snapshot",
      },
      {
        id: "lx-lvm--crescer-com-o-servico-no-ar",
        text: "Crescer sem parar: `vgextend` se faltar espaço no grupo e `lvextend -r -L +5G /dev/vg_dados/banco`. O `-r` aumenta também o sistema de arquivos; sem ele, o volume cresce e o `df` continua igual. Encolher ext4 exige desmontar, e XFS não encolhe",
      },
      {
        id: "lx-lvm--quando-o-disco-virtual-cresceu",
        text: "Quando o disco virtual ou da nuvem cresceu: o espaço novo passa por cada camada, na ordem. Partição (com `growpart` ou `parted resizepart`), `pvresize`, `lvextend -r`. Confira em cada passo com `lsblk` e `vgs`",
      },
      {
        id: "lx-lvm--snapshot",
        text: "Snapshot comum: `lvcreate -s -n antes -L 2G vg_dados/banco` guarda os blocos antigos conforme o original muda. Se encher (`Data%` no `lvs`), ele se perde. `lvconvert --merge vg_dados/antes` volta ao ponto salvo; com o volume em uso, só na próxima ativação. Fica nos mesmos discos, então não é backup",
      },
      {
        id: "lx-lvm--thin",
        text: "Provisionamento fino: um `thin pool` entrega volumes com tamanho prometido e só ocupa o que foi escrito. Se o pool encher, as gravações passam a falhar em todos os volumes dele. Vigie `Data%` e `Meta%` e ative a extensão automática no `lvm.conf`, desligada por padrão",
      },
      {
        id: "lx-lvm--trocar-um-disco",
        text: "Trocar um disco com tudo montado: `pvcreate` e `vgextend` com o novo, `pvmove /dev/sdb1` para esvaziar o velho, `vgreduce` e `pvremove`. Se o `pvmove` for interrompido, rode-o de novo sem argumentos e ele continua",
      },
    ],
    tools: [
      "`pvs`, `vgs` e `lvs`",
      "`lvextend -r`, `pvresize` e `pvmove`",
      "Dois ou três discos virtuais pequenos no laboratório",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "O Manual do Administrador Debian: administração avançada (RAID e LVM)",
        url: "https://www.debian.org/doc/manuals/debian-handbook/advanced-administration.pt-br.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Red Hat Enterprise Linux: configurar volumes lógicos",
        url: "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html-single/configuring_and_managing_logical_volumes/index",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: lvm",
        url: "https://man7.org/linux/man-pages/man8/lvm.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: lvmthin",
        url: "https://man7.org/linux/man-pages/man7/lvmthin.7.html",
        free: true,
        lang: "en",
        note: "Procure por Thin Pool Data Exhaustion.",
      },
    ],
    ai: {
      strategy:
        "Dê à IA as saídas de `pvs`, `vgs`, `lvs` e `lsblk` e peça para ela desenhar as camadas antes de propor comando. Assim você vê se ela entendeu. Fique atento a dois tropeços: esquecer o `-r` no `lvextend` e tratar `lvreduce` como operação simples, quando ela pode cortar o sistema de arquivos.",
      prompt:
        "Preciso de mais espaço num volume LVM de um servidor em produção. Quero o plano revisado, sem parar o serviço se for possível.\n\nVolume cheio e serviço que usa: [ex.: /var/lib/postgresql]. Quanto preciso e para quanto tempo: [dados]. O disco virtual foi aumentado agora: [sim ou não].\n\nSaídas:\n```text\n[lsblk -f]\n[pvs]\n[vgs]\n[lvs -a -o +devices]\n[df -hT]\n```\n\nTarefa:\n1. Desenhe as camadas em texto, do disco ao ponto de montagem, e marque onde está o espaço livre.\n2. Diga em qual camada ele está preso e o que precisa crescer, na ordem.\n3. Dê os comandos, dizendo quais são feitos com o serviço no ar e quais não.\n4. Para cada passo, diga a saída esperada e o comando de conferência.\n5. Diga o que não tem volta e que cópia fazer antes.\nRegras: não proponha lvreduce em XFS. Não use 100% do espaço livre do grupo sem dizer o que se perde com isso.",
    },
    challenge:
      "Com dois discos virtuais de 5 GB, monte um grupo com o primeiro, um volume de 2 GB em uso e um programa gravando nele sem parar (um laço que escreve a data num arquivo já serve). Com o programa rodando: aumente o volume para 3 GB, tire um snapshot, faça uma mudança ruim nos arquivos e volte ao ponto salvo. Por último, traga o segundo disco para o grupo e retire o primeiro com `pvmove`. Entregue o desenho das camadas antes e depois, as saídas de `lvs` em cada passo e o arquivo de datas, mostrando em que momentos a gravação parou e por quê.",
    mastery: [
      "Desenha as camadas de um servidor a partir de `pvs`, `vgs` e `lvs`.",
      "Aumenta volume e sistema de arquivos com o serviço no ar e confere com `df`.",
      "Explica por que snapshot cheio se perde e por que snapshot não substitui backup.",
      "Retira um disco do grupo sem perder dado e sem desmontar.",
    ],
    selfCheck: [
      {
        question: "Você rodou `lvextend -L +10G` e o `df -h` continua igual. O que faltou?",
        answer:
          "Faltou aumentar o sistema de arquivos dentro do volume. Rode `resize2fs /dev/vg_dados/banco` se for ext4 ou `xfs_growfs /ponto/de/montagem` se for XFS. Da próxima vez use `lvextend -r`, que faz os dois passos e escolhe a ferramenta certa.",
      },
      {
        question: "Por que um snapshot do LVM não conta como backup?",
        answer:
          "Ele depende dos mesmos discos e do volume original: se o disco morre, os dois se vão. Além disso, enche com as mudanças e, cheio, fica inválido. Serve para voltar atrás numa atualização de minutos ou para copiar um estado parado para outro lugar, e essa cópia sim é backup.",
      },
      {
        question: "Vale a pena dar 100% do grupo ao primeiro volume, já que cresce depois?",
        answer:
          "Não. Sem espaço livre no grupo você não cria snapshot nem acode outro volume cheio sem comprar disco. E voltar atrás é difícil: XFS não encolhe e ext4 precisa ser desmontado. Comece pequeno, deixe folga e aumente quando o uso mostrar para onde.",
      },
    ],
  }),

  defineTopic("lx-raid-e-saude-do-disco", {
    summary:
      "Montar RAID por software com mdadm, trocar um disco com defeito sem parar, ler os sinais do SMART e saber o que o RAID não protege.",
    why: "Disco quebra, e o RAID existe para o serviço continuar enquanto você troca a peça. Só que muita gente descobre na hora errada que o RAID estava degradado havia meses, sem aviso, ou que o arquivo apagado sumiu dos dois discos ao mesmo tempo. O que salva é o alerta que chega, a troca já ensaiada e um backup separado.",
    subtopics: [
      {
        id: "lx-raid-e-saude-do-disco--niveis",
        text: "Níveis: 0 soma velocidade e perde tudo se um disco falha; 1 espelha; 5 aguenta uma falha com no mínimo três discos; 6 aguenta duas com no mínimo quatro; 10 junta espelho e divisão. Conta rápida: com n discos iguais, sobram n no 0, n menos 1 no 5, n menos 2 no 6 e metade no 10",
      },
      {
        id: "lx-raid-e-saude-do-disco--criar-com-mdadm",
        text: "Criar com `mdadm`: `mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb1 /dev/sdc1`, com `--spare-devices=1` para um disco reserva. Acompanhar em `/proc/mdstat`: `[UU]` está completo, `[U_]` está degradado. `mdadm --detail /dev/md0` dá o resto",
      },
      {
        id: "lx-raid-e-saude-do-disco--subir-no-boot",
        text: "Subir igual no boot: gravar a saída de `mdadm --detail --scan` em `/etc/mdadm/mdadm.conf` (Debian) ou `/etc/mdadm.conf` (Red Hat) e refazer o initramfs, com `update-initramfs -u` ou `dracut -f`. Sem isso, o conjunto pode aparecer com outro nome, como `/dev/md127`",
      },
      {
        id: "lx-raid-e-saude-do-disco--falha-e-reconstrucao",
        text: "Falha e reconstrução: `mdadm /dev/md0 --fail /dev/sdb1`, `--remove`, trocar o disco, repetir as partições e `--add`. Durante a reconstrução os discos restantes trabalham no limite: é quando o segundo costuma falhar, e no RAID 5 isso é perda total",
      },
      {
        id: "lx-raid-e-saude-do-disco--smart",
        text: "SMART: `smartctl -H` diz só se o disco já se declarou perdido. Olhe `smartctl -a`: setores realocados, pendentes e incorrigíveis que crescem pedem troca, e no NVMe, reserva disponível e erros de mídia. `smartctl -t long` roda o teste completo com o disco em uso",
      },
      {
        id: "lx-raid-e-saude-do-disco--vigiar",
        text: "Vigiar: `MAILADDR` no `mdadm.conf` com o monitor ativo, `smartd` para os discos e a verificação periódica do conjunto, que se dispara com `echo check` em `/sys/block/md0/md/sync_action`. Teste o aviso com `mdadm --monitor --scan --test --oneshot`: alerta nunca testado não conta",
      },
      {
        id: "lx-raid-e-saude-do-disco--raid-nao-e-backup",
        text: "RAID não é backup: `rm`, criptografia por invasor, defeito de programa e incêndio atingem todos os discos do conjunto na mesma hora. RAID responde pela continuidade do serviço; backup responde por voltar no tempo. Um servidor sério tem os dois",
      },
    ],
    tools: [
      "`mdadm` e `/proc/mdstat`",
      "`smartctl` e `smartd`, do smartmontools",
      "Três ou quatro discos virtuais pequenos, ou imagens ligadas com `losetup`",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "O Manual do Administrador Debian: administração avançada (RAID e LVM)",
        url: "https://www.debian.org/doc/manuals/debian-handbook/advanced-administration.pt-br.html",
        free: true,
        lang: "pt-BR",
        note: "Traz uma falha simulada com `mdadm`, passo a passo.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: md, o RAID do kernel",
        url: "https://man7.org/linux/man-pages/man4/md.4.html",
        free: true,
        lang: "en",
        note: "Veja SCRUBBING AND MISMATCHES e RAID WRITE HOLE.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: mdadm",
        url: "https://man7.org/linux/man-pages/man8/mdadm.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "smartmontools: smartctl e smartd",
        url: "https://www.smartmontools.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Com um conjunto degradado, a pressa e um comando errado destroem o que restou. Use a IA para interpretar `mdadm --detail` e o SMART e para escrever o roteiro da troca, nunca para decidir na hora. Recuse qualquer passo com `--create` ou `--zero-superblock` num conjunto que ainda tem dados.",
      prompt:
        "Um conjunto RAID do meu servidor Linux está degradado e quero trocar o disco com segurança.\n\nServiço no ar sobre ele: [nome]. Existe backup testado: [data do último teste ou não]. Tenho disco novo: [tamanho] ou não.\n\nSaídas:\n```text\n[cat /proc/mdstat]\n[mdadm --detail /dev/mdX]\n[lsblk -o NAME,SIZE,MODEL,SERIAL,TYPE,MOUNTPOINTS]\n[smartctl -a de cada disco do conjunto]\n[mensagens do kernel sobre o disco]\n```\n\nTarefa:\n1. Diga qual disco falhou, pelo número de série, para eu não puxar o errado da gaveta.\n2. Avalie a saúde dos discos que sobraram e se é prudente começar a reconstrução antes de copiar os dados.\n3. Escreva o roteiro da troca, um passo por vez, com a saída esperada de cada um.\n4. Diga o que fazer se um segundo disco falhar no meio.\n5. Liste os comandos que NÃO devo rodar neste estado e por quê.\nRegras: não use --create nem --zero-superblock em disco que ainda faz parte do conjunto. Se faltar dado, peça.",
    },
    challenge:
      "Com quatro discos virtuais de 1 GB, monte um RAID 5 de três discos com um reserva, formate, monte e grave arquivos com a soma SHA-256 anotada. Simule a falha de um disco com `--fail`, acompanhe a reconstrução no reserva e confira as somas. Depois simule outra falha e, com o conjunto degradado, reinicie a máquina e veja se ele sobe. Por fim, apague um arquivo e mostre que nenhum disco o devolve. Entregue o `/proc/mdstat` de cada fase comentado, o tempo da reconstrução, o roteiro de troca que você entregaria a um colega e a prova de que o alerta de falha chegou.",
    mastery: [
      "Calcula espaço útil e quantas falhas cada nível suporta com os discos que tem.",
      "Troca um disco no `mdadm` seguindo um roteiro escrito e confere os dados depois.",
      "Lê o SMART e decide trocar antes da falha, citando o valor que cresceu.",
      "Explica com dois exemplos por que RAID não substitui backup.",
    ],
    selfCheck: [
      {
        question: "Um invasor cifrou os arquivos de um servidor com RAID 1. O segundo disco salva?",
        answer:
          "Não. O espelho copia cada gravação na hora, inclusive a do invasor, então os dois discos têm os arquivos cifrados. O que salva é uma cópia de antes, fora da máquina e que as credenciais do servidor não conseguem apagar.",
      },
      {
        question: "O `/proc/mdstat` mostra `[3/2] [UU_]`. O que significa e qual é a urgência?",
        answer:
          "O conjunto tem três posições e só dois discos ativos: está degradado. Num RAID 5, o serviço segue no ar, mas qualquer nova falha perde tudo. Confira se o backup está em dia, identifique o disco pelo número de série e troque logo, observando o SMART dos que sobraram.",
      },
      {
        question: "`smartctl -H` respondeu `PASSED`. O disco está bom?",
        answer:
          "Não dá para afirmar. Esse resultado só muda quando um atributo passa do limite do fabricante, e muito disco falha antes. Olhe se setores realocados, pendentes ou incorrigíveis estão crescendo, rode o teste longo e compare com a leitura do mês passado. A tendência avisa mais que o resumo.",
      },
    ],
  }),

  defineTopic("lx-tar-compactacao-e-rsync", {
    summary:
      "Empacotar pastas com dono e permissão, escolher o compressor pelo custo de tempo e espaço e sincronizar com rsync sem apagar o que não devia.",
    why: "Uma barra a mais no `rsync --delete` já apagou muito backup. Um `tar` extraído no lugar errado espalha centenas de arquivos por cima dos seus, e um pacote feito sem cuidado volta com tudo pertencendo ao dono errado. São as ferramentas mais usadas para mover dados, e todas têm um modo de ensaio que mostra o que vai acontecer antes de acontecer.",
    subtopics: [
      {
        id: "lx-tar-compactacao-e-rsync--tar-criar-listar-extrair",
        text: "Criar, listar e extrair: `tar -czf copia.tar.gz -C /srv dados`, `tar -tvf copia.tar.gz` e `tar -xf copia.tar.gz -C /tmp/teste`. O nome do arquivo vem logo depois do `f`. Listar antes de extrair, numa pasta vazia, evita espalhar arquivos",
      },
      {
        id: "lx-tar-compactacao-e-rsync--dono-permissao-e-acl",
        text: "Dono e permissão: o `tar` guarda os dois, mas só o root restaura o dono. ACL e atributos estendidos pedem `--acls --xattrs` ao criar e ao extrair, e `--numeric-owner` evita troca de dono quando o mesmo nome tem outro UID na máquina de destino. A `/` inicial é retirada dos caminhos",
      },
      {
        id: "lx-tar-compactacao-e-rsync--qual-compressor",
        text: "Qual compressor: `gzip` abre em qualquer lugar, `bzip2` aparece em arquivo antigo, `xz` aperta mais e demora mais, `zstd` costuma ser muito rápido com boa taxa. No `tar`: `-z`, `-j`, `-J` e `--zstd`. Foto, vídeo e arquivo já compactado quase não encolhem. Meça com os seus dados",
      },
      {
        id: "lx-tar-compactacao-e-rsync--cpio",
        text: "`cpio` recebe a lista de arquivos pela entrada: `find . -depth -print0 | cpio -0 -o -H newc > copia.cpio`, e `cpio -itv` lista. Ele aparece por dentro do pacote RPM (`rpm2cpio`) e do initramfs, e nas provas",
      },
      {
        id: "lx-tar-compactacao-e-rsync--rsync-e-a-barra",
        text: "`rsync -a` e a barra da origem: `rsync -a dados /backup/` cria `/backup/dados`; `rsync -a dados/ /backup/` despeja o conteúdo direto em `/backup`. O `-a` não inclui links físicos, ACLs nem atributos estendidos: acrescente `-H`, `-A` e `-X`",
      },
      {
        id: "lx-tar-compactacao-e-rsync--delete-com-ensaio",
        text: "`--delete` com ensaio: ele apaga no destino o que não existe na origem. Com a barra errada, ou com a origem vazia porque o disco não montou, ele limpa o backup inteiro. Rode antes com `-n -i`, leia as linhas `*deleting` e use `--max-delete` no que for automático",
      },
      {
        id: "lx-tar-compactacao-e-rsync--exclusoes-e-rede",
        text: "Exclusões e rede: `--exclude=/cache/` com a barra inicial se refere à raiz da cópia, não à do sistema. Entre máquinas, `rsync -az --partial origem/ usuario@host:/destino/` vai por SSH e retoma o que parou, e `--bwlimit` poupa o link",
      },
    ],
    tools: [
      "GNU `tar`, `gzip`, `xz` e `zstd`",
      "`rsync` com `-n -i` para o ensaio",
      "`cpio` e `rpm2cpio`",
      "`sha256sum` para provar que a cópia é igual",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Manual do rsync",
        url: "https://download.samba.org/pub/rsync/rsync.1",
        free: true,
        lang: "en",
        note: "Leia USAGE, sobre a barra no fim, e FILTER RULES.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: tar",
        url: "https://man7.org/linux/man-pages/man1/tar.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Referência Debian: gestão de dados (arquivar e copiar)",
        url: "https://www.debian.org/doc/manuals/debian-reference/ch10.pt.html",
        free: true,
        lang: "pt-BR",
        note: "Texto em português de Portugal.",
      },
      {
        kind: "documentacao",
        title: "Arch Wiki: rsync",
        url: "https://wiki.archlinux.org/title/Rsync",
        free: true,
        lang: "en",
        note: "Tem seção própria sobre a barra no fim do caminho.",
      },
    ],
    ai: {
      strategy:
        "Antes de rodar um `rsync --delete` sugerido, faça a IA descrever a árvore do destino depois do comando e compare com o ensaio `-n -i`. Se as duas não batem, alguém errou a barra. Para compressão, não peça opinião: peça o comando que mede tempo e tamanho com os seus próprios dados.",
      prompt:
        "Revise um comando de cópia antes de eu rodar. Ele pode apagar arquivos no destino.\n\nOrigem: [caminho e o que há nela]. Destino: [caminho e o que JÁ existe nele, inclusive de outras máquinas]. Objetivo: [espelho exato, cópia acumulativa ou transferência única]. Donos, ACLs e links físicos importam: [sim ou não].\n\nComando:\n```bash\n[cole o comando de tar ou rsync]\n```\nSaída do ensaio, se já rodei:\n```text\n[rsync ... -n -i | head -40]\n```\n\nTarefa:\n1. Desenhe a árvore do destino depois do comando, com os nomes das minhas pastas.\n2. Diga o que seria apagado e o que aconteceria se a origem estivesse vazia ou não montada.\n3. Explique cada opção e o que NÃO é preservado do jeito que está.\n4. Proponha a versão corrigida e a trava de segurança para uso automático.\n5. Diga como provar que a cópia ficou igual à origem.\nRegras: não acrescente --delete se eu não pedi espelho. Mostre primeiro o comando de ensaio.",
    },
    challenge:
      "Monte uma pasta de teste com arquivos de donos diferentes, uma ACL, um link simbólico, dois links físicos e um arquivo já compactado. Empacote com `tar` e com `rsync`, restaure em outra pasta e mostre com `stat`, `getfacl` e `ls -i` o que se manteve e o que se perdeu em cada combinação de opções. Depois provoque o acidente num destino que já tem outra pasta: rode o ensaio de `rsync -a --delete` com e sem a barra e compare. Entregue a tabela do que cada opção preserva, tempo e tamanho de `gzip`, `xz` e `zstd` com os seus dados e a saída do ensaio com a linha que teria destruído o backup.",
    mastery: [
      "Prevê a árvore de destino de um `rsync` com e sem a barra, antes do ensaio.",
      "Restaura um `tar` com dono, permissão e ACL iguais aos originais.",
      "Escolhe o compressor com medida própria de tempo e tamanho.",
      "Escreve um espelho automático que não apaga tudo quando a origem está vazia.",
    ],
    selfCheck: [
      {
        question:
          "O destino `/backup/` tem as pastas `web` e `banco`. O que `rsync -a --delete /srv/web/ /backup/` faz?",
        answer:
          "Copia o conteúdo de `web` direto em `/backup` e apaga `web` e `banco`, porque esses nomes não existem dentro da origem. O certo era `rsync -a --delete /srv/web /backup/` ou `rsync -a --delete /srv/web/ /backup/web/`. Com `-n -i`, as linhas `*deleting` teriam mostrado isso.",
      },
      {
        question:
          "O disco da origem não montou e o espelho rodou às 3h. O que aconteceu com a cópia?",
        answer:
          "Para o `rsync`, a origem é uma pasta vazia, então `--delete` apaga tudo no destino, sem erro. Antes de copiar, confira a montagem com `mountpoint -q /srv/dados` ou a existência de um arquivo marcador, e use `--max-delete` para interromper quando o número de remoções for absurdo.",
      },
      {
        question:
          "Você extraiu um `tar` como usuário comum e todos os arquivos ficaram seus. Dá para corrigir?",
        answer:
          "Sim, extraindo de novo como root: só ele pode entregar arquivo a outro dono, e a informação está guardada no pacote. Se a máquina de destino tem outros UIDs para os mesmos nomes, decida entre nome e número; `--numeric-owner` usa o número gravado.",
      },
    ],
  }),

  defineTopic("lx-backup-e-restauracao", {
    summary:
      "Decidir o que copiar e com que frequência, guardar fora do alcance do servidor, cifrar, avisar quando falhar e cronometrar uma restauração de verdade.",
    why: "Todo mundo tem backup até o dia de restaurar. Aí aparece que a senha do repositório estava no servidor perdido, que o banco foi copiado aberto e veio corrompido, ou que a rotina parou em março. Backup só existe depois de restaurado. Este tópico parte dessa ponta: quanto dado posso perder, em quanto tempo preciso voltar e qual foi o resultado do último teste.",
    subtopics: [
      {
        id: "lx-backup-e-restauracao--rpo-rto-e-escopo",
        text: "Comece por duas perguntas: quanto dado se pode perder (RPO) e em quanto tempo o serviço precisa voltar (RTO). Depois liste o que não se recria: dados, configuração em `/etc`, lista de pacotes, chaves e agendamentos. Programa se reinstala",
      },
      {
        id: "lx-backup-e-restauracao--tres-copias",
        text: "Três cópias, em dois meios, uma fora do local. A cópia no mesmo disco protege de engano; a de outra máquina, de disco quebrado; a de outro lugar, de incêndio e furto. Sincronizar não basta: o espelho replica a exclusão, e você precisa de versões antigas",
      },
      {
        id: "lx-backup-e-restauracao--copia-que-o-invasor-nao-apaga",
        text: "Cópia que o invasor não apaga: se o servidor pode apagar o backup, quem o invade também pode. Opções: o servidor de backup puxa os dados, repositório que só aceita acréscimo, armazenamento com retenção travada ou mídia desligada. Teste tentando apagar com a credencial do servidor",
      },
      {
        id: "lx-backup-e-restauracao--restic-na-pratica",
        text: "Na prática com `restic`: `init`, `backup /etc /srv`, `snapshots`, `forget --keep-daily 7 --keep-weekly 4 --prune` e `check --read-data-subset=1/5`, que relê um quinto dos dados (troque o 1 por 2, 3, 4 e 5 a cada rodada). O BorgBackup segue a mesma ideia: blocos sem repetição, cifrados, com versões",
      },
      {
        id: "lx-backup-e-restauracao--banco-de-dados",
        text: "Banco de dados: copiar os arquivos com o banco no ar gera uma cópia incoerente. Use `pg_dump -Fc` e `pg_dumpall --globals-only` no PostgreSQL ou `mariadb-dump --single-transaction` no MariaDB, e inclua o resultado na rotina. Para perder menos que um dia, arquivamento contínuo do WAL",
      },
      {
        id: "lx-backup-e-restauracao--chave-e-senha",
        text: "Cifragem e chave: `restic` e Borg cifram antes de enviar, e sem a senha não há o que recuperar. Guarde-a fora do servidor, com mais de uma pessoa autorizada, e leia de arquivo com permissão 600 (`RESTIC_PASSWORD_FILE`), nunca da linha de comando",
      },
      {
        id: "lx-backup-e-restauracao--agendar-e-avisar",
        text: "Agendar e avisar: timer com `Persistent=true`, script que para no primeiro erro, código de saída conferido e alarme por ausência, que dispara quando não chega sucesso em 24 horas. Olhe também o tamanho: um backup que encolheu pela metade está avisando algo",
      },
      {
        id: "lx-backup-e-restauracao--restaurar-com-cronometro",
        text: "Restaurar com cronômetro: máquina limpa, roteiro escrito, `restic restore latest --target /restauro`, dono e permissão conferidos, serviço no ar e dado validado. Anote o tempo, compare com o RTO e corrija o roteiro. Repita em data marcada, com outra pessoa executando",
      },
    ],
    tools: [
      "`restic` ou BorgBackup",
      "`pg_dump`, `pg_restore` e `mariadb-dump`",
      "Um timer do systemd e um canal de aviso",
      "Uma segunda máquina virtual, limpa, para restaurar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "CERT.br: fascículo Backup",
        url: "https://cartilha.cert.br/fasciculos/backup/fasciculo-backup.pdf",
        free: true,
        lang: "pt-BR",
        note: "Bom para explicar o porquê a quem não é da área.",
      },
      {
        kind: "documentacao",
        title: "restic: documentação",
        url: "https://restic.readthedocs.io/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "BorgBackup: início rápido",
        url: "https://borgbackup.readthedocs.io/en/stable/quickstart.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: backup com pg_dump",
        url: "https://www.postgresql.org/docs/current/backup-dump.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: integridade de dados",
        url: "https://sre.google/sre-book/data-integrity/",
        free: true,
        lang: "en",
        note: "Defende que ninguém quer backup, todo mundo quer restauração.",
      },
    ],
    ai: {
      strategy:
        "A IA é boa em achar o que falta num plano: peça que ela faça o papel de quem vai restaurar sem você por perto. Ela não sabe se o seu backup funciona, e nenhum texto dela substitui o teste. Não cole senha, chave de repositório nem despejo de banco com dado de pessoa.",
      prompt:
        "Faça o papel de quem precisa restaurar o meu servidor às 3h da manhã, sem mim, com o servidor original destruído.\n\nServiço e quem depende dele: [descrição]. Perda de dados aceitável: [ex.: 1 dia]. Tempo máximo fora do ar: [ex.: 4 horas].\nO que copio hoje: [pastas, bancos, configuração]. Para onde: [destinos]. Com que ferramenta e agenda: [dados]. Onde ficam as senhas: [lugar, sem a senha]. Último teste de restauração: [data e resultado ou nunca].\n\nTarefa:\n1. Tente restaurar no papel, passo a passo, e pare em cada ponto em que falta informação, acesso ou arquivo.\n2. Liste os cenários que este plano não cobre: exclusão por engano, disco perdido, invasor com a senha do servidor, prédio inacessível.\n3. Compare o plano com a perda e o tempo aceitáveis e diga onde ele não fecha.\n4. Escreva o roteiro de restauração corrigido, com comandos e a conferência de cada passo.\n5. Proponha um teste de 1 hora que eu possa repetir todo mês.\nRegras: não assuma que algo existe se eu não disse. Não peça senhas. Marque o que você está supondo.",
    },
    challenge:
      "Monte a rotina completa de um servidor com arquivos e um banco PostgreSQL: despejo do banco, `restic` ou Borg para outra máquina, retenção, timer e aviso por ausência. Depois destrua a máquina de origem e restaure numa limpa, com o relógio correndo, seguindo só o que está escrito. Entregue os scripts sem segredo, o roteiro de restauração, a cronometragem de cada etapa comparada com o tempo que você prometeu, a prova de que o dado voltou (contagem de linhas e soma de arquivos), a tentativa de apagar o backup com a credencial do servidor e a lista do que o roteiro esqueceu na primeira vez.",
    mastery: [
      "Define perda e tempo aceitáveis de um serviço e escolhe a frequência a partir disso.",
      "Restaura arquivos e banco numa máquina limpa e apresenta o tempo medido.",
      "Mostra que a credencial do servidor não consegue apagar a cópia externa.",
      "Descobre em até um dia que a rotina parou, sem depender de alguém lembrar.",
    ],
    selfCheck: [
      {
        question: "Um `rsync --delete` noturno para outro servidor conta como backup?",
        answer:
          "É só um espelho. O arquivo apagado ou cifrado à tarde some da cópia à noite, sem versão anterior para voltar. Vira backup quando guarda várias datas, com `restic`, Borg ou snapshots no destino, e quando a restauração foi testada.",
      },
      {
        question: "Por que copiar `/var/lib/postgresql` com o banco ligado não é confiável?",
        answer:
          "Os arquivos mudam enquanto são lidos: uma parte sai de antes da transação e outra de depois. A cópia pode nem iniciar ou, pior, iniciar com dado incoerente. Use `pg_dump`, que lê um retrato coerente, ou a cópia física feita pelo próprio PostgreSQL com o WAL arquivado.",
      },
      {
        question: "O relatório diz sucesso todos os dias há um ano. O que ainda não se sabe?",
        answer:
          "Se dá para restaurar. O sucesso prova que a ferramenta terminou, não que copiou as pastas certas, que os dados estão íntegros, que a senha existe fora do servidor ou que o tempo cabe no prometido. Só uma restauração em máquina limpa, com o serviço funcionando no fim, responde isso.",
      },
    ],
  }),
];
