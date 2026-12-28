import type { Lesson } from "@/domain/lesson";

// Conferido em: lvcreate(8), lvextend(8), lvreduce(8), lvconvert(8), pvmove(8), pvresize(8) e lvmthin(7) do LVM 2.03.16, a
// versão do Debian 12 e do Ubuntu 24.04; lib/config/defaults.h do mesmo LVM (extensão automática em 100, desligada);
// resize2fs(8); Documentation/admin-guide/device-mapper/snapshot.rst do kernel 6.8 (snapshot cheio é desativado). As
// saídas e o `prever` foram executados no simulador. Ele não tem snapshot, thin, `pvmove` nem `growpart`, e já aumenta o
// PV junto com a partição: essas partes são exercitadas sem terminal.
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

const PREPARO_NOTAS = `#!/bin/bash
set -e
parted -s /dev/sdc mklabel gpt mkpart notas ext4 1MiB 100%
mkfs.ext4 -q -L notas /dev/sdc1
mkdir -p /mnt/preparo
mount /dev/sdc1 /mnt/preparo
echo 'nota 4417, paga' > /mnt/preparo/2025.txt
umount /mnt/preparo
rmdir /mnt/preparo
`;

const PREPARO_LOJA = `#!/bin/bash
set -e
parted -s /dev/sdb mklabel gpt mkpart lvm 1MiB 100%
pvcreate /dev/sdb1
vgcreate vg_loja /dev/sdb1
lvcreate -n banco -L 2G vg_loja
lvcreate -n fotos -l 100%FREE vg_loja
mkfs.ext4 -q -L banco /dev/vg_loja/banco
mkfs.xfs -q -L fotos /dev/vg_loja/fotos
mkdir -p /srv/banco /srv/fotos
mount -a
fallocate -l 1750M /srv/banco/pedidos.dat
echo '811;mouse;2' > /srv/banco/ultimos.csv
echo 'a fachada nova' > /srv/fotos/fachada.jpg
`;

const BANCO_SERVICE = `[Unit]
Description=Banco da loja
After=preparo.service

[Service]
ExecStart=/opt/banco/banco.sh
Restart=always

[Install]
WantedBy=multi-user.target
`;

const BANCO_SH = `#!/bin/bash
cd /srv/banco || exit 1
echo "inicio" >> diario.txt
while true; do
  date +%T >> diario.txt
  sleep 60
done
`;

export const lesson: Lesson = {
  topicId: "lx-lvm",
  opening:
    "Quatro da tarde, e o disco do banco chega a 98%. Na mesma máquina, no mesmo disco, a partição ao lado tem 300 GB que ninguém usa. Só que ela começa exatamente onde a do banco termina. Dar esse espaço ao banco significa parar tudo, copiar, apagar e refazer. Com uma camada no meio, seria um comando de segundos, com as vendas correndo.",
  goal: "No fim você lê as camadas do LVM e descobre em qual o espaço parou, cria um volume do zero com folga, aumenta um volume cheio com o serviço no ar, monta os comandos de um snapshot e diz a ordem de trocar um disco sem desmontar nada.",
  chapters: [
    {
      id: "tres-camadas",
      title: "Três camadas",
      covers: ["lx-lvm--tres-camadas"],
      blocks: [
        {
          k: "texto",
          text: "Com partição, o sistema de arquivos fica preso a um pedaço contínuo de um disco. O LVM, gerenciador de volumes lógicos, desfaz esse laço. Você entrega discos ou partições a ele, ele junta tudo num monte só, e desse monte saem volumes do tamanho que você quiser, que não precisam ser contínuos nem caber num disco.",
        },
        {
          k: "tabela",
          caption: "De baixo para cima",
          head: ["Camada", "O que é", "Quem mostra"],
          rows: [
            ["PV, volume físico", "O disco ou a partição entregue ao LVM", "`pvs`"],
            ["VG, grupo de volumes", "A soma dos volumes físicos", "`vgs`"],
            ["LV, volume lógico", "A fatia que você formata e monta", "`lvs`"],
          ],
        },
        {
          k: "terminal",
          title: "Um servidor pequeno, camada por camada",
          lines: [
            { cmd: "sudo pvs" },
            {
              out: "  PV        VG       Fmt  Attr PSize   PFree \n  /dev/sdb1 vg_dados lvm2 a--  <10.00g <7.00g",
            },
            { cmd: "sudo vgs" },
            {
              out: "  VG       #PV #LV #SN Attr   VSize   VFree \n  vg_dados   1   1   0 wz--n- <10.00g <7.00g",
            },
            { cmd: "sudo lvs" },
            {
              out: "  LV      VG       Attr       LSize Pool Origin Data%  Meta%  Move Log Cpy%Sync Convert\n  arquivo vg_dados -wi-a----- 3.00g",
            },
          ],
        },
        {
          k: "texto",
          text: "A coluna que decide o seu dia é `VFree`: o espaço que o grupo tem e nenhum volume usa. O sinal `<` avisa que o valor foi arredondado para cima. Para saber em que disco cada volume mora, `sudo lvs -a -o +devices`. O volume aparece em dois caminhos equivalentes, `/dev/vg_dados/arquivo` e `/dev/mapper/vg_dados-arquivo`, e é um desses que você formata.",
        },
        {
          k: "pense",
          question:
            "Você herdou um Ubuntu Server com disco de 500 GB. O `df -h /` mostra 98 GB, quase cheios, e a origem é `/dev/mapper/ubuntu--vg-ubuntu--lv`. Onde estão os outros 400?",
          answer:
            "No grupo, livres. O nome já conta que há LVM ali: grupo `ubuntu-vg`, volume `ubuntu-lv`, com o hífen dobrado. O instalador, quando usa LVM, por padrão para a raiz em 100 GiB num disco desse tamanho e deixa o resto para snapshot e crescimento. `sudo vgs` mostra. Muita gente compra disco sem ter olhado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quanto-sao-as-extensoes",
            kind: "numero",
            level: "aquecimento",
            title: "Quanto dá em gibibytes?",
            prompt:
              "O LVM reparte o espaço em blocos chamados extensões, de 4 MiB cada por padrão. As mensagens dele contam nessa unidade: `Insufficient free space: 2560 extents needed, but only 1280 available`. Num grupo com o padrão, quantos GiB estão livres?",
            answer: 5,
            tolerance: 0,
            unit: "GiB",
            hints: [
              "A mensagem traz dois números: o que foi pedido e o que existe.",
              "São 1280 blocos de 4 MiB. Divida o total por 1024.",
            ],
            explain:
              "1280 × 4 = 5120 MiB, ou 5 GiB. Foram pedidos 10. Um volume tem sempre um número inteiro de extensões, então um pedido de 10 MiB vira 12. Com `-l`, minúsculo, você pede em extensões ou em porcentagem, como `-l 50%FREE`; com `-L`, em tamanho.",
          },
        },
      ],
    },
    {
      id: "do-zero-com-folga",
      title: "Do zero, com folga",
      covers: ["lx-lvm--criar-do-zero"],
      blocks: [
        {
          k: "codigo",
          lang: "bash",
          title: "Da partição vazia ao volume formatado",
          code: "lsblk -f /dev/sdX\nsudo pvcreate /dev/sdX1\nsudo vgcreate vg_dados /dev/sdX1\nsudo lvcreate -n banco -L 20G vg_dados\nsudo mkfs.ext4 -L banco /dev/vg_dados/banco",
          notes: [
            {
              from: 1,
              text: "O X está aí de propósito: descubra a letra e confirme que o disco está vazio. O `pvcreate` escreve no começo dele.",
            },
            {
              from: 2,
              to: 4,
              text: "Uma camada por comando. O LVM aceita o disco inteiro também, mas uma partição do tipo LVM deixa claro, para outra pessoa e outro sistema, que o disco está ocupado.",
            },
            {
              from: 5,
              text: "Daqui em diante é um disco comum: formata, monta e vai para o fstab, por UUID, por rótulo ou por `/dev/vg_dados/banco`, que não muda de letra.",
            },
          ],
        },
        {
          k: "pense",
          question:
            "Se o volume cresce depois num instante, por que alguém deixaria metade do grupo sem dono, em vez de já dar tudo ao banco?",
          answer:
            "Porque crescer é fácil e voltar não é. O ext4 encolhe só desmontado, e o XFS, na prática, não encolhe. Com folga no grupo, o próximo volume que encher recebe espaço na hora, seja ele qual for, e ainda há lugar para um snapshot. Sem folga, você volta ao problema da partição.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Quando o `pvcreate` faz uma pergunta",
          text: "Se ele acha a marca de um sistema de arquivos no disco, pergunta se pode apagá-la. Num disco que você jurava vazio, essa pergunta é a notícia de que não é. Responda `n` e volte ao `lsblk -f`. Pelo mesmo motivo, deixe o `-y` fora do que você digita à mão: ele responde sim antes de você ler.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-volume-do-zero",
            kind: "terminal",
            level: "pratica",
            title: "Um volume do zero",
            prompt:
              "Chegou um disco vazio para o arquivo da empresa. Na máquina há outro, com notas fiscais, que não pode ser tocado e não está montado.\n- Crie o grupo `vg_dados` no disco vazio, inteiro ou numa partição que o ocupe.\n- Dentro dele, um volume `arquivo` de 3 GiB, com XFS.\n- O volume fica montado em `/srv/arquivo` e volta sozinho no boot.\n- Pelo menos 5 GiB do grupo continuam sem dono.",
            setup: {
              files: {
                "/etc/fstab": `${RAIZ}\n`,
                "/etc/systemd/system/preparo.service": PREPARO_SERVICE,
                "/usr/local/sbin/preparo.sh": { mode: "0755", content: PREPARO_NOTAS },
              },
              services: [{ name: "preparo", active: true, enabled: true }],
            },
            goals: [
              {
                name: "`vg_dados/arquivo` tem 3 GiB e está em XFS",
                check:
                  '[ "$(lvs --noheadings --nosuffix --units m -o lv_size vg_dados/arquivo 2> /dev/null | tr -d " " | cut -d. -f1)" = 3072 ] && [ "$(blkid -s TYPE -o value /dev/vg_dados/arquivo)" = xfs ]',
                hint: "`sudo lvs` mostra o tamanho, e `lsblk -f`, o que há dentro do volume. Formate o volume, e não a partição de baixo.",
              },
              {
                name: "Está montado em `/srv/arquivo` e volta no boot",
                check:
                  '[ "$(readlink -f "$(findmnt -no SOURCE /srv/arquivo)")" = "$(readlink -f /dev/vg_dados/arquivo)" ] && umount /srv/arquivo && mount -a && [ "$(readlink -f "$(findmnt -no SOURCE /srv/arquivo)")" = "$(readlink -f /dev/vg_dados/arquivo)" ]',
                hint: "Falta a pasta, a linha no `/etc/fstab` ou o `sudo mount -a`.",
              },
              {
                name: "Sobram 5 GiB no grupo, e as notas estão a salvo",
                check:
                  'v=$(vgs --noheadings --nosuffix --units m -o vg_free vg_dados 2> /dev/null | tr -d " " | cut -d. -f1) && [ -n "$v" ] && [ "$v" -ge 5120 ] && mkdir -p /tmp/confere && mount LABEL=notas /tmp/confere && grep -qx "nota 4417, paga" /tmp/confere/2025.txt',
                hint: "Olhe a coluna `VFree` do `sudo vgs`. Se o disco das notas entrou no grupo, recomece o exercício: `lsblk -f` mostra qual dos dois já tem dono.",
              },
            ],
            solution: [
              "lsblk -f",
              "sudo parted -s /dev/sdb mklabel gpt mkpart lvm 1MiB 100% set 1 lvm on",
              "sudo pvcreate /dev/sdb1",
              "sudo vgcreate vg_dados /dev/sdb1",
              "sudo lvcreate -n arquivo -L 3G vg_dados",
              "sudo mkfs.xfs -L arquivo /dev/vg_dados/arquivo",
              "sudo mkdir -p /srv/arquivo",
              "echo 'LABEL=arquivo /srv/arquivo xfs defaults,nofail 0 0' | sudo tee -a /etc/fstab",
              "sudo mount -a",
              "findmnt /srv/arquivo",
              "sudo vgs",
            ],
            hints: [
              "Comece por `lsblk -f`. Um dos discos tem rótulo; o outro não tem nada.",
              "De baixo para cima: `pvcreate`, `vgcreate`, `lvcreate`, `mkfs.xfs`, pasta, fstab, `mount -a`.",
              "O volume é `sudo lvcreate -n arquivo -L 3G vg_dados`, e aparece em `/dev/vg_dados/arquivo`.",
            ],
            explain:
              "O disco tem 10 GiB e o volume, 3. Os 7 que sobraram não são desperdício: são a resposta pronta para as quatro da tarde de algum dia.",
          },
        },
      ],
    },
    {
      id: "crescer-no-ar",
      title: "Crescer com o serviço no ar",
      covers: ["lx-lvm--crescer-com-o-servico-no-ar"],
      blocks: [
        {
          k: "texto",
          text: "O volume é uma caixa, e o sistema de arquivos é o que está dentro. Aumentar a caixa não estica o conteúdo. Quem mostra a caixa é o `lvs`; quem mostra o conteúdo é o `df`. Quando os dois discordam, faltou o segundo passo, que é `resize2fs` no ext4 e `xfs_growfs` no XFS.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-caixa-e-o-conteudo",
            kind: "prever",
            level: "pratica",
            title: "A caixa e o conteúdo",
            prompt:
              "`/srv/banco` é um ext4 montado no volume `vg_dados/banco`, de 2 GiB, num grupo com 7 GiB livres. O `root` roda o roteiro. `tam` devolve o tamanho que o `df` vê. Escreva as quatro linhas da saída.",
            lang: "bash",
            code: 'tam() { df --output=size -B1 /srv/banco | tail -1; }\na=$(tam)\n\nlvextend -L 3G vg_dados/banco > /dev/null\nb=$(tam)\n[ "$b" -gt "$a" ] && echo "1: cresceu" || echo "1: igual"\n\nresize2fs /dev/vg_dados/banco > /dev/null 2>&1\nc=$(tam)\n[ "$c" -gt "$b" ] && echo "2: cresceu" || echo "2: igual"\n\nlvextend -r -L +3G vg_dados/banco > /dev/null 2>&1\necho "3: $(lvs --noheadings -o lv_size vg_dados/banco | tr -d \' \')"\n\nlvextend -r -L 4G vg_dados/banco > /dev/null 2>&1 && echo "4: certo" || echo "4: recusado"',
            accept: ["1: igual\n2: cresceu\n3: 6.00g\n4: recusado"],
            hints: [
              "O primeiro `lvextend` não tem `-r`. O que o `df` mede?",
              "`-L 3G` é o tamanho final. `-L +3G` é o quanto somar.",
            ],
            explain:
              "Na 4, o volume já tem 6 GiB, e `lvextend` não diminui. Essa recusa é uma rede: quem quis dizer `+4G` e esqueceu o sinal não perde nada. Já o `lvresize`, que faz os dois sentidos, entenderia como encolher.",
          },
        },
        {
          k: "texto",
          text: "No dia a dia, `sudo lvextend -r -L +5G vg_dados/banco` faz os dois passos e escolhe a ferramenta certa, com o volume montado e em uso. Se `VFree` está em zero, traga outro disco antes, com `sudo vgextend vg_dados /dev/sdX1`. Um grupo em vários discos soma também os riscos: a perda de um leva os volumes que tinham pedaço nele.",
        },
        {
          k: "comparacao",
          left: {
            title: "Só a caixa",
            verdict: "evite",
            code: { lang: "bash", code: "lvextend -L +5G vg_dados/banco" },
            text: "O comando termina bem, o `lvs` confirma, e o serviço para por falta de espaço uma hora depois. Se já fez assim, complete com `resize2fs` ou `xfs_growfs`.",
          },
          right: {
            title: "Caixa e conteúdo",
            verdict: "prefira",
            code: { lang: "bash", code: "lvextend -r -L +5G vg_dados/banco\ndf -h /srv/banco" },
            text: "Os dois passos juntos, e a conferência no lugar que importa: o `df`, que é o que o serviço enxerga.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-roteiro-do-remanejo",
            kind: "achar-linha",
            level: "pratica",
            title: "O roteiro do remanejo",
            prompt:
              "`vg_dados` está sem espaço livre. O plano é tirar 20 GiB do volume `arquivo`, um ext4 de 40 GiB com 6 ocupados, e dar ao `banco`, um XFS montado. Marque as linhas que estragam dados ou deixam o serviço sem o espaço.",
            lang: "bash",
            code: "set -e\nsystemctl stop arquivo\numount /srv/arquivo\nlvreduce -y -L 20G vg_dados/arquivo\nmount /srv/arquivo\nsystemctl start arquivo\nlvextend -L +20G vg_dados/banco\nlvs vg_dados",
            lines: [4, 7],
            hints: [
              "Nas duas direções, alguém precisa cuidar do sistema de arquivos.",
              "Quem mexe só na caixa? Falta a mesma letra nas duas linhas.",
            ],
            explain:
              "Na 4, a caixa foi cortada com o conteúdo ainda em 40 GiB: o final do ext4 deixou de existir, e o `-y` respondeu à pergunta que avisava. Com `-r`, o LVM encolhe primeiro o sistema de arquivos. Na 7, sem `-r`, o `lvs` fica bonito e o banco continua cheio. E antes de qualquer `lvreduce`, cópia conferida.",
          },
        },
      ],
    },
    {
      id: "o-disco-da-nuvem-cresceu",
      title: "O disco da nuvem cresceu",
      covers: ["lx-lvm--quando-o-disco-virtual-cresceu"],
      blocks: [
        {
          k: "texto",
          text: "No painel do provedor, você muda o disco de 50 para 100 GB. No servidor, o `df` não muda nada. O espaço novo entrou por baixo e está parado na primeira camada que ainda não sabe dele. Suba uma por vez: `sudo growpart /dev/vdb 1` estica a partição (disco e número separados por espaço), `sudo pvresize /dev/vdb1` avisa o LVM, e `lvextend -r` entrega ao volume. Depois de cada passo, `lsblk` e `sudo vgs` dizem até onde chegou.",
        },
        {
          k: "texto",
          text: "O `growpart` só alcança o espaço vazio logo depois da partição. Se há outra no caminho, ele para nela, e a saída é criar uma partição nova no fim do disco e juntá-la ao grupo com `vgextend`. Sem `growpart` na máquina, o `parted` faz o mesmo com `resizepart`. É mexer na tabela de um disco em uso: guarde antes o `sfdisk -d` dele.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-o-espaco-parou",
            kind: "associar",
            level: "pratica",
            title: "Onde o espaço parou?",
            prompt:
              "Cinco servidores, cinco lugares onde o espaço ficou preso. Ligue o que você lê ao próximo comando.",
            pairs: [
              {
                left: "O disco mede 100 GiB, e a única partição dele, 50",
                right: "`growpart /dev/vdb 1`",
              },
              {
                left: "A partição mede 100 GiB, e o `pvs` ainda diz 50",
                right: "`pvresize /dev/vdb1`",
              },
              {
                left: "Sobram 50 GiB em `VFree`, e a pasta está com 98% de uso",
                right: "`lvextend -r -L +20G vg_dados/banco`",
              },
              {
                left: "O `lvs` diz 40 GiB, e o `df` do XFS diz 20",
                right: "`xfs_growfs /srv/videos`",
              },
              {
                left: "`VFree` em zero, e uma segunda unidade acabou de ser ligada",
                right: "`vgextend vg_dados /dev/vdc1`",
              },
            ],
            hints: [
              "Ponha as camadas em ordem: disco, partição, PV, grupo, volume, sistema de arquivos.",
              "O comando é o da primeira camada que ainda mostra o número antigo.",
            ],
            explain:
              "Vale para qualquer queixa de espaço: ache as duas camadas vizinhas que discordam, e o comando é o que leva o espaço de uma para a outra. O `vgextend` já prepara o disco novo, sem `pvcreate` antes.",
          },
        },
      ],
    },
    {
      id: "o-ponto-de-volta",
      title: "O ponto de volta",
      covers: ["lx-lvm--snapshot"],
      blocks: [
        {
          k: "texto",
          text: "`sudo lvcreate -s -n antes -L 2G vg_dados/banco` tira um snapshot: um volume novo que mostra o `banco` como ele era naquele instante. Nasce na hora, porque não copia nada. A partir dali, cada bloco do original que for mudar tem a versão antiga guardada nesses 2 GiB.",
        },
        {
          k: "texto",
          text: "Os 2 GiB são, portanto, a quantidade de mudança que ele aguenta. A coluna `Data%` do `lvs` mostra quanto já foi. Em 100%, o snapshot é desativado e o ponto de volta se perde; o original segue intacto. Dá para aumentá-lo antes, com `lvextend`. Enquanto existe, ele também deixa as gravações mais lentas. É coisa para uma tarde, e sai com `lvremove`. O tamanho depende de quanto o serviço escreve: 20% do original costuma bastar, segundo o manual do `lvcreate`.",
        },
        {
          k: "texto",
          text: "Para voltar, `sudo lvconvert --merge vg_dados/antes`. Se o volume está montado, a volta fica agendada para a próxima ativação, que no volume da raiz é o próximo boot. Pare o serviço e desmonte antes, e ela começa na hora. Tudo o que foi gravado depois do snapshot se perde, inclusive as vendas da última hora.",
        },
        {
          k: "texto",
          text: "Um cuidado com banco de dados: o snapshot pega o volume como ele estaria se a energia caísse naquele instante. Um banco sério sabe se recuperar disso, desde que os dados e o journal dele estejam no mesmo volume. Com os dois separados, cada snapshot é de um momento diferente. Na dúvida, pare o serviço pelos segundos que o comando leva.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "antes-da-atualizacao",
            kind: "lacunas",
            level: "pratica",
            title: "Antes da atualização",
            prompt:
              "Você vai atualizar o banco, que mora em `vg_dados/banco`, e quer um ponto de volta chamado `antes`. Complete o começo e os dois finais possíveis.",
            lang: "bash",
            template:
              "sudo lvcreate {{1}} -n antes -L 5G {{2}}\n\n# deu certo: o ponto de volta sai\nsudo {{3}} vg_dados/antes\n\n# deu errado: o volume volta ao que era\nsudo systemctl stop banco\nsudo umount /srv/banco\nsudo lvconvert {{4}} vg_dados/antes",
            blanks: [
              { accept: ["-s", "--snapshot"] },
              {
                accept: ["vg_dados/banco", "/dev/vg_dados/banco", "/dev/mapper/vg_dados-banco"],
              },
              { accept: ["lvremove", "lvremove -y"] },
              { accept: ["--merge", "--mergesnapshot"] },
            ],
            hints: [
              "A opção de uma letra pede um snapshot, e o último argumento diz de quem.",
              "O snapshot é um volume como os outros: apaga-se com o comando de apagar volume.",
              "`-s`, `vg_dados/banco`, `lvremove` e `--merge`.",
            ],
            explain:
              "Sem o `-s`, o mesmo comando criaria um volume vazio de 5 GiB. Há um terceiro final fora do roteiro: esquecer. Ele termina com o snapshot cheio e perdido, dias depois. Ponha um lembrete na agenda.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Snapshot não é backup",
          text: "Ele guarda só o que mudou; o resto lê do próprio original, no mesmo disco. Morreu o disco, morreram os dois. O bom uso em backup é outro: tirar o snapshot, copiar dele para outra máquina enquanto o serviço continua gravando, e apagá-lo.",
        },
      ],
    },
    {
      id: "prometer-mais",
      title: "Prometer mais do que existe",
      covers: ["lx-lvm--thin"],
      blocks: [
        {
          k: "texto",
          text: "No provisionamento fino, você cria um pool e dele tira volumes com tamanho prometido. Dez máquinas virtuais de 50 GiB cabem num pool de 200, porque cada uma só ocupa o que já escreveu. É uma aposta de que elas não vão encher juntas. Quando a aposta falha, o pool chega a 100%, e as gravações que pedem espaço novo, de qualquer volume dele, esperam até 60 segundos e passam a dar erro. O `df` de cada máquina ainda mostra espaço livre.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Um pool e dois volumes que, somados, passam dele",
          code: "sudo lvcreate --type thin-pool -n pool0 -L 200G vg_vms\nsudo lvcreate -n vm1 -V 150G --thinpool pool0 vg_vms\nsudo lvcreate -n vm2 -V 150G --thinpool pool0 vg_vms",
          notes: [
            {
              from: 2,
              to: 3,
              text: "`-V` é o tamanho prometido, e `-L`, o que existe. Prometidos 300, existem 200.",
            },
          ],
        },
        {
          k: "texto",
          text: "Por isso se vigiam, no `lvs`, `Data%` e `Meta%`. O segundo é o índice do pool, que também enche. No `/etc/lvm/lvm.conf`, `thin_pool_autoextend_threshold` diz com que porcentagem de uso o pool cresce sozinho, e `thin_pool_autoextend_percent`, quanto. O limite vem em 100, que significa desligado. E a extensão só acontece se o grupo tem espaço livre e o serviço que vigia os volumes, o `dmeventd`, está funcionando.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-segunda-extensao",
            kind: "numero",
            level: "desafio",
            title: "A segunda extensão",
            prompt:
              "Um pool de 200 GiB está com `threshold = 80` e `percent = 20`, num grupo com bastante espaço. O uso sobe devagar, dia após dia, e o pool cresce sozinho uma vez. Passando de quantos GiB ocupados ele cresce pela segunda?",
            answer: 192,
            tolerance: 0,
            unit: "GiB",
            hints: [
              "A primeira acontece ao passar de 160. Que tamanho o pool tem depois dela?",
              "Os 20% são sobre o tamanho do pool. O limite de 80% é sobre o tamanho novo.",
            ],
            explain:
              "Ele vai a 240 GiB, e 80% disso são 192. Entre um aviso e outro passaram 32 GiB: é o tempo que você tem para decidir se compra disco. A extensão automática compra esse tempo, e o alerta para uma pessoa continua necessário.",
          },
        },
      ],
    },
    {
      id: "trocar-o-disco",
      title: "Trocar o disco sem desmontar",
      covers: ["lx-lvm--trocar-um-disco"],
      blocks: [
        {
          k: "texto",
          text: "Como o volume é feito de extensões, dá para mudá-las de disco com o sistema montado. `sudo pvmove /dev/sdb1` leva tudo o que está ali para o espaço livre dos outros discos do grupo. Pode levar horas. Se a máquina cair no meio, rode `sudo pvmove` sem argumento, e ele retoma de onde anotou.",
        },
        {
          k: "texto",
          text: "O espaço livre dos outros discos precisa comportar tudo o que sai; se for pouco, o comando recusa antes de começar. E há uma escolha para os dias longos. Se você desistir no meio com `sudo pvmove --abort`, o que já foi mudado fica no disco novo e o resto, no velho. Com `--atomic` desde o começo, a desistência devolve tudo ao ponto de partida.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "aposentar-um-disco",
            kind: "ordenar",
            level: "pratica",
            title: "Aposentar um disco",
            prompt:
              "`/dev/sdb1` é o único disco do grupo `vg_dados` e vai ser aposentado. O substituto, maior, já está ligado e particionado em `/dev/sdd1`. Ponha a troca na ordem, com os serviços no ar.",
            items: [
              "`lsblk -f`, para confirmar que `sdd1` é o novo e está vazio",
              "`pvcreate /dev/sdd1`",
              "`vgextend vg_dados /dev/sdd1`",
              "`pvmove /dev/sdb1`",
              "`pvs -o +pv_used`, para ver zero ocupado no `sdb1`",
              "`vgreduce vg_dados /dev/sdb1`",
              "`pvremove /dev/sdb1`, e só então retirar a peça",
            ],
            hints: [
              "O `pvmove` precisa de um lugar para onde levar. Quem dá esse lugar?",
              "`vgreduce` tira do grupo, e `pvremove` apaga a etiqueta do LVM. Um PV que ainda está num grupo não aceita o segundo.",
            ],
            explain:
              "O `vgreduce` se recusa a tirar um disco com extensões em uso, e isso protege você. O `pvmove` lê o disco inteiro: se ele está com defeito, a cópia de segurança vem antes, porque essa leitura pode ser a última.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "quatro-da-tarde",
    kind: "terminal",
    level: "desafio",
    title: "Quatro da tarde",
    prompt:
      "`/srv/banco` passou de 90%, e a loja está vendendo. O serviço `banco` grava ali sem parar, e o grupo `vg_loja` não tem espaço livre. Um disco novo, vazio, foi ligado há pouco.\n- O `df` de `/srv/banco` deve mostrar pelo menos 3,5 GiB de tamanho.\n- O serviço não pode parar nem reiniciar: cada início deixa uma linha `inicio` em `/srv/banco/diario.txt`.\n- Nada do banco nem de `/srv/fotos` se perde.\n- Sobra pelo menos 1 GiB livre no grupo, para a próxima vez.",
    setup: {
      files: {
        "/etc/fstab": `${RAIZ}\n/dev/vg_loja/banco /srv/banco ext4 defaults,nofail 0 2\n/dev/vg_loja/fotos /srv/fotos xfs defaults,nofail 0 0\n`,
        "/etc/systemd/system/preparo.service": PREPARO_SERVICE,
        "/etc/systemd/system/banco.service": BANCO_SERVICE,
        "/usr/local/sbin/preparo.sh": { mode: "0755", content: PREPARO_LOJA },
        "/opt/banco/banco.sh": { mode: "0755", content: BANCO_SH },
      },
      services: [
        { name: "preparo", active: true, enabled: true },
        { name: "banco", active: true, enabled: true },
      ],
    },
    goals: [
      {
        name: "O `df` mostra pelo menos 3,5 GiB em `/srv/banco`",
        check:
          '[ "$(readlink -f "$(findmnt -no SOURCE /srv/banco)")" = "$(readlink -f /dev/vg_loja/banco)" ] && [ "$(df --output=size -B1M /srv/banco | tail -1 | tr -d " ")" -ge 3584 ]',
        hint: "Compare `sudo lvs` com `df -h /srv/banco`. Se só o primeiro cresceu, falta o sistema de arquivos.",
      },
      {
        name: "O banco cresceu sem parar nem uma vez, com os dados dentro",
        check:
          '[ "$(lvs --noheadings --nosuffix --units m -o lv_size vg_loja/banco | tr -d " " | cut -d. -f1)" -gt 2048 ] && systemctl is-active -q banco && [ "$(grep -cx inicio /srv/banco/diario.txt)" = 1 ] && grep -qx "811;mouse;2" /srv/banco/ultimos.csv && [ "$(stat -c %s /srv/banco/pedidos.dat)" = 1835008000 ]',
        hint: "Se há duas linhas `inicio` no `diario.txt`, o serviço reiniciou: recomece o exercício. Nada aqui pede `umount`.",
      },
      {
        name: "Sobra 1 GiB no grupo, e as fotos continuam lá",
        check:
          'v=$(vgs --noheadings --nosuffix --units m -o vg_free vg_loja | tr -d " " | cut -d. -f1) && [ "$v" -ge 1024 ] && [ "$(lvs --noheadings --nosuffix --units m -o lv_size vg_loja/fotos | tr -d " " | cut -d. -f1)" -ge 8000 ] && grep -qx "a fachada nova" /srv/fotos/fachada.jpg',
        hint: "`sudo vgs` mostra `VFree`. Traga o disco novo para o grupo e não gaste tudo. O volume das fotos é XFS: ele não encolhe.",
      },
    ],
    solution: [
      "df -hT /srv/banco /srv/fotos",
      "sudo vgs",
      "lsblk -f",
      "sudo parted -s /dev/sdc mklabel gpt mkpart lvm 1MiB 100% set 1 lvm on",
      "sudo vgextend vg_loja /dev/sdc1",
      "sudo lvextend -r -L +2G vg_loja/banco",
      "df -h /srv/banco",
      "sudo vgs",
    ],
    hints: [
      "Leia as camadas: `df -hT`, `sudo lvs`, `sudo vgs`, `lsblk -f`. Em qual delas falta espaço?",
      "O grupo precisa do disco novo antes de o volume crescer. Confirme no `lsblk -f` qual é o vazio.",
      "`sudo vgextend vg_loja /dev/sdc` e depois `sudo lvextend -r -L +2G vg_loja/banco`.",
    ],
    explain:
      "Dois comandos, nenhuma parada. O preço ficou escondido: o `vg_loja` agora depende de dois discos, e a perda de qualquer um atinge a loja. O RAID, que vem a seguir, cuida disso, e fica por baixo do LVM.",
  },
  recap: [
    "PV é o disco, VG é a soma, LV é a fatia. Leia com `pvs`, `vgs` e `lvs`, e olhe `VFree`.",
    "`lvextend -r` aumenta a caixa e o conteúdo, com tudo montado. Sem `-r`, o `df` não muda.",
    "Disco virtual cresceu: partição, `pvresize`, `lvextend -r`, nessa ordem.",
    "Snapshot aguenta a mudança que couber nele. Cheio, se perde, e não é backup.",
    "Pool fino cheio derruba as gravações de todos os volumes: vigie `Data%` e `Meta%`.",
    "Trocar disco: `vgextend`, `pvmove`, conferir, `vgreduce`, `pvremove`.",
  ],
};
