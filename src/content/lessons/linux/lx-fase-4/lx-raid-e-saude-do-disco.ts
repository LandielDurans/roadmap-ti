import type { Lesson } from "@/domain/lesson";

// Conferido em: md(4), mdadm(8) e mdadm.conf(5) do mdadm 4.2 (Debian 12); smartctl(8) e smartd.conf(5) do smartmontools
// 7.3. O formato de `/proc/mdstat` saiu de md_seq_show e status_resync, em drivers/md/md.c do kernel 6.8, e o das tabelas
// do `smartctl`, de ataprint.cpp e nvmeprint.cpp do 7.4. O simulador não tem RAID, `mdadm` nem `smartctl`: os textos
// mostrados são exemplos montados nesse formato, e os dois exercícios de terminal trabalham sobre arquivos coletados. A
// cópia da tabela de partições sem os identificadores foi executada com o `sfdisk` real, em arquivos de imagem.
const MD0_OK = `md0 : active raid1 sdb1[1] sda1[0]
      1046528 blocks super 1.2 [2/2] [UU]
      
`;
const FIM = "unused devices: <none>\n";

const COLETAS: Record<string, string> = {
  "/srv/coletas/web1/mdstat": `Personalities : [raid1] \n${MD0_OK}${FIM}`,
  "/srv/coletas/web2/mdstat": `Personalities : [raid1] 
md0 : active raid1 sdc1[2] sda1[0]
      976630464 blocks super 1.2 [2/1] [U_]
      [=>...................]  recovery =  5.7% (55700480/976630464) finish=81.2min speed=189000K/sec
      
${FIM}`,
  "/srv/coletas/banco/mdstat": `Personalities : [raid1] [raid6] [raid5] [raid4] 
md1 : active raid5 sdd2[3] sdc2[1](F) sdb2[0]
      7813770240 blocks super 1.2 level 5, 512k chunk, algorithm 2 [3/2] [U_U]
      bitmap: 5/30 pages [20KB], 65536KB chunk

${MD0_OK}${FIM}`,
  "/srv/coletas/copias/mdstat": "",
  "/srv/coletas/render/mdstat": `Personalities : [raid0] 
md0 : active raid0 sdb1[1] sda1[0]
      1953257472 blocks super 1.2 512k chunks
      
${FIM}`,
};

/** Trecho de `smartctl -a`, com os valores brutos de 5, 9, 197, 198 e 199. */
const smart = (realocados: number, horas: number, pend: number, incorr: number, crc: number) => {
  const linha = (id: string, nome: string, flag: string, tipo: string, quando: string, v: number) =>
    `${id} ${nome.padEnd(24)}${flag}   100   100   000    ${tipo.padEnd(10)}${quando.padEnd(9)}-           ${v}`;
  return `SMART overall-health self-assessment test result: PASSED

ID# ATTRIBUTE_NAME          FLAG     VALUE WORST THRESH TYPE      UPDATED  WHEN_FAILED RAW_VALUE
${linha("  5", "Reallocated_Sector_Ct", "0x0033", "Pre-fail", "Always", realocados)}
${linha("  9", "Power_On_Hours", "0x0032", "Old_age", "Always", horas)}
${linha("197", "Current_Pending_Sector", "0x0032", "Old_age", "Always", pend)}
${linha("198", "Offline_Uncorrectable", "0x0030", "Old_age", "Offline", incorr)}
${linha("199", "UDMA_CRC_Error_Count", "0x0032", "Old_age", "Always", crc)}
`;
};

export const lesson: Lesson = {
  topicId: "lx-raid-e-saude-do-disco",
  opening:
    "Um disco do servidor morreu na terça de manhã, e o site caiu junto. Ninguém entendeu: os discos eram dois, em espelho, justamente para isso não acontecer. O log contou o resto. O primeiro tinha parado em agosto. Por sete meses o espelho trabalhou com um disco só, sem uma reclamação, e sem que ninguém recebesse um aviso. O RAID cumpriu a parte dele. Faltou a nossa.",
  goal: "No fim você calcula o espaço útil de um conjunto, acha em `/proc/mdstat` o que está degradado, escreve um script que vigia vários servidores, decide pelo SMART que disco trocar e monta os comandos da troca sem puxar a peça errada.",
  chapters: [
    {
      id: "quantos-podem-morrer",
      title: "Quantos podem morrer?",
      covers: ["lx-raid-e-saude-do-disco--niveis"],
      blocks: [
        {
          k: "texto",
          text: "RAID junta vários discos num só dispositivo e gasta parte deles com cópia, para que a morte de um não pare o serviço. O nível diz como. O espelho guarda tudo duas vezes. Os níveis 5 e 6 guardam paridade, uma conta feita com os dados dos outros discos, que permite recalcular o que se perdeu.",
        },
        {
          k: "tabela",
          caption: "Com n discos iguais",
          head: ["Nível", "Espaço útil", "Falhas que aguenta"],
          rows: [
            ["0", "n discos", "Nenhuma: um morre, tudo se perde"],
            ["1", "1 disco", "Todos menos um"],
            ["5, a partir de 3", "n menos 1", "Uma"],
            ["6, a partir de 4", "n menos 2", "Duas"],
            ["10, em pares", "Metade", "Uma com certeza; outras, só se caírem em pares diferentes"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-espaco-que-sobra",
            kind: "numero",
            level: "aquecimento",
            title: "O espaço que sobra",
            prompt:
              "Você tem cinco discos de 4 TB. Quatro formam um RAID 5, e o quinto fica como reserva, ligado e parado, para assumir sozinho quando um falhar. Quantos TB o serviço enxerga?",
            answer: 12,
            tolerance: 0,
            unit: "TB",
            hints: [
              "O reserva entra na conta do espaço?",
              "São quatro discos no conjunto, e um equivale à paridade.",
            ],
            explain:
              "(4 − 1) × 4 = 12. Os mesmos cinco discos em RAID 6 dariam os mesmos 12 TB, e aguentariam duas falhas ao mesmo tempo. O reserva só começa a ajudar depois da primeira falha, e a reconstrução leva horas.",
          },
        },
        {
          k: "texto",
          text: "Essas horas são o ponto fraco. Para refazer um disco no RAID 5, todos os outros são lidos por inteiro, no limite, e costumam ter a mesma idade e o mesmo lote do que morreu. Se um segundo falha no meio, o conjunto se perde. Com disco grande, muita gente prefere o 6 ou o 10 por isso.",
        },
        {
          k: "pense",
          question:
            "Um RAID 10 de quatro discos perdeu um. A chance de um segundo disco morto derrubar tudo é maior ou menor do que no RAID 5 de quatro?",
          answer:
            "Menor. No RAID 5, qualquer um dos três restantes derruba. No RAID 10, com o arranjo comum de pares, só um derruba: o parceiro do que morreu, que guarda a única cópia daquela parte. E a reconstrução é mais leve, porque lê só esse parceiro. O preço é o espaço: metade, contra três quartos.",
        },
      ],
    },
    {
      id: "criar-e-ler",
      title: "Criar, e ler o que está lá",
      covers: ["lx-raid-e-saude-do-disco--criar-com-mdadm"],
      blocks: [
        {
          k: "codigo",
          lang: "bash",
          title: "Um espelho com disco reserva",
          code: "lsblk -o NAME,SIZE,SERIAL,FSTYPE,MOUNTPOINTS\nsudo mdadm --create /dev/md0 --level=1 --raid-devices=2 \\\n  --spare-devices=1 /dev/sdX1 /dev/sdY1 /dev/sdZ1\ncat /proc/mdstat\nsudo mdadm --detail /dev/md0",
          notes: [
            {
              from: 1,
              text: "Confirme quais são os vazios. O `--create` escreve em todos os que você listar.",
            },
            {
              from: 2,
              to: 3,
              text: "O resultado, `/dev/md0`, é um disco como outro qualquer: recebe `mkfs`, ou `pvcreate` se houver LVM por cima.",
            },
          ],
        },
        {
          k: "texto",
          text: "Dali em diante, a leitura do dia a dia é `/proc/mdstat`. Cada conjunto começa com duas linhas. Na segunda, `[2/2]` quer dizer dois discos esperados e dois trabalhando, e em `[UU]` cada letra é um deles. Um sublinhado é um lugar vazio. Na primeira linha, o `(F)` marca o disco que falhou, e o `(S)`, o reserva.",
        },
        {
          k: "texto",
          text: "Os números entre colchetes ao lado de cada disco são a ordem em que ele entrou, e não a posição no `[UU]`. Para saber que lugar está vazio e quem ocupava, use o `mdadm --detail`: ele traz uma linha por posição, com `active sync`, `spare rebuilding`, `faulty` ou `removed`. É também onde aparece, por extenso, `State : clean, degraded`. Antes de qualquer troca, guarde essa saída num arquivo fora do servidor: ela é o mapa do conjunto.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-conjunto-degradado",
            kind: "achar-linha",
            level: "pratica",
            title: "Qual está degradado?",
            prompt:
              "Este é o `/proc/mdstat` de um servidor com quatro conjuntos. Marque a linha de estado, aquela dos colchetes, de cada conjunto que está sem algum disco.",
            lang: "texto",
            code: "md3 : active raid0 sdf1[1] sde1[0]\n      1953257472 blocks super 1.2 512k chunks\n\nmd2 : active raid6 sdf2[4](S) sde2[3] sdd2[2] sdc2[1] sdb2[0]\n      3906764800 blocks super 1.2 level 6, 512k chunk, algorithm 2 [4/4] [UUUU]\n\nmd1 : active raid5 sdd1[3] sdc1[1](F) sdb1[0]\n      7813770240 blocks super 1.2 level 5, 512k chunk, algorithm 2 [3/2] [U_U]\n\nmd0 : active raid1 sdg1[2] sda1[0]\n      976630464 blocks super 1.2 [2/1] [U_]\n      [=>...................]  recovery =  5.7% (55700480/976630464) finish=81.2min speed=189000K/sec",
            lines: [8, 11],
            hints: [
              "Conte as letras U e compare os dois números antes delas.",
              "Um conjunto em reconstrução já está completo?",
            ],
            explain:
              "O `md0` parece resolvido, porque há um disco novo recebendo os dados. Até os 100% ele continua com um só. O `md2` tem um reserva à toa, e está inteiro. E o `md3` é RAID 0: não tem colchetes porque não tem redundância para perder.",
          },
        },
      ],
    },
    {
      id: "subir-igual",
      title: "Subir igual no boot",
      covers: ["lx-raid-e-saude-do-disco--subir-no-boot"],
      blocks: [
        {
          k: "texto",
          text: "Cada disco carrega no começo uma etiqueta com o UUID do conjunto, e é por ela que o conjunto é remontado, mesmo que as letras mudem. O nome é outra história. Se o conjunto não está anotado, pode aparecer como `/dev/md127`. Anote: a saída de `sudo mdadm --detail --scan` vai para `/etc/mdadm/mdadm.conf` no Debian e no Ubuntu, ou `/etc/mdadm.conf` na família Red Hat.",
        },
        {
          k: "texto",
          text: "Só que, no começo do boot, o disco que tem o `/etc` ainda não foi montado. O que vale ali é uma cópia do arquivo guardada no initramfs, a imagem de arranque. Mudou o arquivo, refaça a imagem: `sudo update-initramfs -u`, ou `sudo dracut -f` na família Red Hat.",
        },
        {
          k: "pense",
          question:
            "O fstab de um colega monta `/dev/md0`. Depois de um reinício, a linha falhou, e o `/proc/mdstat` mostra o conjunto inteiro, `[UU]`, com o nome `md127`. Os dados se perderam? O que você muda?",
          answer:
            "Nada se perdeu, só o nome mudou. No fstab, use o UUID do sistema de arquivos, que o `blkid` mostra e que não depende do nome. Depois anote o conjunto no `mdadm.conf` e refaça o initramfs. E, se aquele disco pode faltar, `nofail`.",
        },
      ],
    },
    {
      id: "falha-e-troca",
      title: "A falha e a troca",
      covers: ["lx-raid-e-saude-do-disco--falha-e-reconstrucao"],
      blocks: [
        {
          k: "texto",
          text: "Quando o kernel não consegue gravar num disco, ele mesmo o marca como falho. Daí em diante são quatro passos: `sudo mdadm /dev/md0 --remove /dev/sdb1`, trocar a peça, repetir as partições no disco novo e `sudo mdadm /dev/md0 --add /dev/sdb1`. A reconstrução começa sozinha. Se o disco ainda não foi marcado, `--fail` vem antes do `--remove`.",
        },
        {
          k: "texto",
          text: "O erro que transforma susto em desastre é puxar o disco bom. Num conjunto degradado, é o último. As letras não ajudam: anote o número de série pelo `lsblk -o NAME,SERIAL` antes de encostar na máquina, e confira na etiqueta da peça.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Dois comandos que não entram nessa hora",
          text: "Receita de internet para conjunto que não sobe costuma trazer `--create` ou `--zero-superblock`. O primeiro escreve etiquetas novas por cima das antigas, e um disco fora de ordem basta para embaralhar os dados. O segundo apaga a etiqueta. Num conjunto que ainda guarda algo, pare, copie o que se lê e só depois mexa.",
        },
        {
          k: "texto",
          text: "Durante a reconstrução o serviço continua no ar, mais lento. O kernel cede a vez para quem está usando o disco, e por isso o `finish` do `/proc/mdstat` muda conforme o movimento. Não é hora de rodar relatório pesado nem de testar outra coisa. É hora de conferir se o backup de ontem abre.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "trocar-antes-de-morrer",
            kind: "ordenar",
            level: "pratica",
            title: "Trocar antes de morrer",
            prompt:
              "O SMART de `sdb` piorou, e ele ainda funciona no espelho `md0`. Há uma gaveta livre e um disco novo, que vai aparecer como `sdd`. Com `--replace`, o antigo continua trabalhando enquanto o novo recebe a cópia. Ponha na ordem.",
            items: [
              "Antes de encostar na máquina, anotar o número de série de `sdb` e conferir se o backup de ontem abre",
              "Ligar o disco novo e criar em `sdd` uma partição do mesmo tamanho",
              "`mdadm /dev/md0 --add /dev/sdd1`, que entra como reserva",
              "`mdadm /dev/md0 --replace /dev/sdb1 --with /dev/sdd1`",
              "Acompanhar o `/proc/mdstat` até a cópia terminar",
              "`mdadm /dev/md0 --remove /dev/sdb1`",
              "Puxar a peça com a série anotada",
            ],
            hints: [
              "O `--with` só aceita um disco que já está no conjunto como reserva.",
              "O antigo só é dispensado depois que a cópia acaba. O que você precisa saber dele antes de puxar?",
            ],
            explain:
              "Com `--fail` primeiro, o espelho passaria horas com um disco só. Com `--replace`, em nenhum momento faltou redundância, e no fim o `mdadm` marca o antigo como falho sozinho. É o prêmio de quem lê o SMART.",
          },
        },
      ],
    },
    {
      id: "o-disco-avisa",
      title: "O disco avisa",
      covers: ["lx-raid-e-saude-do-disco--smart"],
      blocks: [
        {
          k: "texto",
          text: "O disco conta os próprios defeitos, e o `smartctl` lê a conta. `sudo smartctl -H /dev/sda` dá o veredito, `PASSED` ou `FAILED!`. Só que `FAILED!` quer dizer que ele já falhou ou prevê falhar em 24 horas. Muito disco morre com `PASSED`. O que antecipa são os contadores de `sudo smartctl -a`, na última coluna, `RAW_VALUE`.",
        },
        {
          k: "lista",
          items: [
            "5, `Reallocated_Sector_Ct`: setores ruins já trocados por outros de reserva.",
            "197, `Current_Pending_Sector`: setores que não se deixam ler e esperam decisão.",
            "198, `Offline_Uncorrectable`: setores que o teste do próprio disco não conseguiu ler.",
            "199, `UDMA_CRC_Error_Count`: erros na conversa entre disco e placa. Olhe o cabo antes de culpar a peça.",
          ],
        },
        {
          k: "texto",
          text: "Um número pequeno e parado há um ano conta uma história antiga. Um número que cresce conta uma de agora. Por isso guarde uma leitura por mês. No NVMe não há essa tabela: olhe `Available Spare`, que desce, e `Media and Data Integrity Errors`, que deveria ficar em zero. E `sudo smartctl -t long /dev/sda` manda o disco ler a si mesmo inteiro, em uso; o resultado aparece horas depois, em `smartctl -l selftest`.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Um SATA e um NVMe, só as linhas que decidem",
          code: "ID# ATTRIBUTE_NAME          FLAG     VALUE WORST THRESH TYPE      UPDATED  WHEN_FAILED RAW_VALUE\n  5 Reallocated_Sector_Ct   0x0033   100   100   010    Pre-fail  Always       -           8\n197 Current_Pending_Sector  0x0032   100   100   000    Old_age   Always       -           0\n\nAvailable Spare:                    97%\nAvailable Spare Threshold:          10%\nPercentage Used:                    21%\nMedia and Data Integrity Errors:    0",
          notes: [
            {
              from: 2,
              text: "`VALUE` é uma nota dada pelo fabricante, que só reprova quando desce até o limite, `THRESH`. São oito setores realocados, e a nota nem se mexeu.",
            },
            {
              from: 5,
              to: 7,
              text: "Reserva em 97%, com aviso em 10%. `Percentage Used` é o desgaste estimado pelo fabricante.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-disco-trocar",
            kind: "terminal",
            level: "pratica",
            title: "Que disco trocar?",
            prompt:
              "Em `/srv/smart/fevereiro` e `/srv/smart/marco` há uma leitura de cada disco da empresa, um arquivo por disco. O veredito é `PASSED` em todos.\n- Escreva em `~/trocar.txt` os discos em que cresceu a conta de setores ruins, ou seja, 5, 197 ou 198. Um por linha, com o nome do arquivo.\n- Escreva em `~/cabo.txt` o disco em que só cresceu a conta de erros de transferência.",
            setup: {
              files: {
                "/srv/smart/fevereiro/web1-sda.txt": smart(0, 18210, 0, 0, 0),
                "/srv/smart/marco/web1-sda.txt": smart(0, 18882, 0, 0, 0),
                "/srv/smart/fevereiro/web1-sdb.txt": smart(40, 30112, 0, 0, 0),
                "/srv/smart/marco/web1-sdb.txt": smart(40, 30784, 0, 0, 0),
                "/srv/smart/fevereiro/banco-sda.txt": smart(0, 9120, 0, 0, 1),
                "/srv/smart/marco/banco-sda.txt": smart(0, 9792, 16, 16, 1),
                "/srv/smart/fevereiro/banco-sdb.txt": smart(0, 9120, 0, 0, 3),
                "/srv/smart/marco/banco-sdb.txt": smart(0, 9792, 0, 0, 212),
                "/srv/smart/fevereiro/copias-sda.txt": smart(8, 41007, 0, 0, 0),
                "/srv/smart/marco/copias-sda.txt": smart(32, 41679, 0, 0, 0),
                "/srv/smart/fevereiro/copias-sdb.txt": smart(0, 61440, 0, 0, 0),
                "/srv/smart/marco/copias-sdb.txt": smart(0, 62112, 0, 0, 0),
              },
            },
            goals: [
              {
                name: "`~/trocar.txt` tem os discos com setores ruins em alta, e só eles",
                check:
                  "[ \"$(grep -v '^ *$' /home/ana/trocar.txt | sed -E 's/ +$//; s|.*/||; s/\\.txt$//' | sort -u | xargs)\" = 'banco-sda copias-sda' ]",
                hint: "São dois. Compare a última coluna de cada disco nos dois meses: `diff` ou `grep` nas duas pastas ajudam. Valor alto e parado não conta.",
              },
              {
                name: "`~/cabo.txt` tem o disco com erros de transferência em alta",
                check:
                  "[ \"$(grep -v '^ *$' /home/ana/cabo.txt | sed -E 's/ +$//; s|.*/||; s/\\.txt$//' | sort -u | xargs)\" = 'banco-sdb' ]",
                hint: "É o atributo 199. Só um disco piorou nele.",
              },
            ],
            solution: [
              "cd /srv/smart",
              "grep -E '^ *(5|197|198|199) ' fevereiro/*.txt | awk '$NF > 0 {print $1, $2, $NF}'",
              "grep -E '^ *(5|197|198|199) ' marco/*.txt | awk '$NF > 0 {print $1, $2, $NF}'",
              "printf 'banco-sda\\ncopias-sda\\n' > ~/trocar.txt",
              "echo banco-sdb > ~/cabo.txt",
            ],
            hints: [
              "`diff -r /srv/smart/fevereiro /srv/smart/marco` mostra só o que mudou. As horas mudam em todos: ignore o 9.",
              "`grep Reallocated /srv/smart/*/*.txt` põe os dois meses de cada disco à vista. Repita para os outros atributos.",
            ],
            explain:
              "O disco com 40 setores realocados há dois meses segue em observação. O de 62 mil horas é velho e está limpo. Já `banco-sda` foi de 0 para 16 pendentes num mês, com o veredito ainda em `PASSED`: peça o disco novo hoje.",
          },
        },
      ],
    },
    {
      id: "um-aviso-que-chega",
      title: "Um aviso que chega",
      covers: ["lx-raid-e-saude-do-disco--vigiar"],
      blocks: [
        {
          k: "texto",
          text: "O `mdadm` tem um vigia próprio. Ele manda e-mail quando um disco falha, para o endereço da linha `MAILADDR` do `mdadm.conf`: uma linha, um endereço. O pacote do Debian e do Ubuntu já traz `MAILADDR root`, e de duas linhas só a primeira vale: apague a que veio. O `smartd` faz o mesmo pelos contadores do disco, com `DEVICESCAN -a -m plantao@example.com` no `/etc/smartd.conf`. Os dois dependem de a máquina conseguir enviar e-mail, e muita não consegue. Teste: `sudo mdadm --monitor --scan --oneshot --test` manda uma mensagem por conjunto agora.",
        },
        {
          k: "texto",
          text: "Os dois são serviços, e serviço para. `systemctl status mdmonitor smartmontools` mostra se estão de pé, com os nomes do Debian e do Ubuntu. O `smartd` também agenda os testes do disco: com `-s (S/../.././02|L/../../6/03)` na mesma linha do `DEVICESCAN`, faz o curto todo dia às 2h e o longo aos sábados, às 3h. O longo é o que lê a superfície inteira.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "anotar-e-avisar",
            kind: "lacunas",
            level: "pratica",
            title: "Anotar e avisar",
            prompt:
              "Um servidor Ubuntu acabou de ganhar um espelho. Complete o que falta para ele subir com o mesmo nome e para o plantão saber quando um disco falhar.",
            lang: "bash",
            template:
              '# anota o conjunto\nconf={{1}}\nsudo mdadm --detail --scan | sudo tee -a "$conf"\n\n# a linha do aviso, depois de apagar a que o pacote trouxe\necho \'{{2}} plantao@example.com\' | sudo tee -a "$conf"\n\n# leva o arquivo para a imagem de arranque\nsudo {{3}}\n\n# prova que o aviso chega\nsudo mdadm --monitor --scan --oneshot {{4}}',
            blanks: [
              { accept: ["/etc/mdadm/mdadm.conf"] },
              { accept: ["MAILADDR"], ignoreCase: true },
              { accept: ["update-initramfs -u", "update-initramfs -u -k all"] },
              { accept: ["--test", "-t"] },
            ],
            hints: [
              "A primeira lacuna é o arquivo em que o conjunto fica anotado, no caminho do Debian e do Ubuntu.",
              "A imagem de arranque é o initramfs, e o comando tem o nome dele.",
              "`MAILADDR`, `update-initramfs -u` e `--test`.",
            ],
            explain:
              "O último comando só está completo quando alguém confirma que a mensagem chegou. E abra o arquivo depois do `tee -a`: se o conjunto já estava anotado, ficou em dobro. Se sobrou o `MAILADDR root` do pacote, o do plantão é ignorado sem aviso.",
          },
        },
        {
          k: "texto",
          text: "Falta o defeito quieto: um setor ruim num lugar que ninguém lê. Ele só aparece na reconstrução, que é a pior hora. A verificação periódica lê o conjunto inteiro antes: `echo check | sudo tee /sys/block/md0/md/sync_action`, com o andamento no `/proc/mdstat`. No Debian ela vem agendada. E, com vários servidores, vale uma segunda opinião que não dependa do e-mail de cada um.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-vigia-dos-servidores",
            kind: "terminal",
            level: "desafio",
            title: "O vigia dos servidores",
            prompt:
              "Toda manhã, o `/proc/mdstat` de cada servidor é copiado para `/srv/coletas/SERVIDOR/mdstat`. Escreva `~/vigia.sh`, que recebe a pasta das coletas: `bash ~/vigia.sh /srv/coletas`.\n- Para cada conjunto sem algum disco, uma linha com o servidor e o conjunto, como `web9 md0`.\n- Para um arquivo vazio, uma linha como `web9 sem-dados`.\n- Sai com 1 se escreveu alguma linha, e com 0, calado, se está tudo certo.",
            setup: { files: COLETAS },
            goals: [
              {
                name: "Aponta `banco md1`, `web2 md0` e `copias sem-dados`, e sai com 1",
                check:
                  "s=$(timeout 20 bash /home/ana/vigia.sh /srv/coletas 2> /dev/null); r=$?; [ $r = 1 ] && [ \"$(printf '%s\\n' \"$s\" | sed 's/ *$//' | sort)\" = \"$(printf 'banco md1\\ncopias sem-dados\\nweb2 md0')\" ]",
                hint: "Rode `bash ~/vigia.sh /srv/coletas; echo $?`. A linha dos colchetes vem depois da que tem o nome do conjunto: guarde o nome.",
              },
              {
                name: "Fica calado e sai com 0 quando está tudo inteiro",
                check:
                  'd=$(mktemp -d); mkdir -p $d/um $d/dois; cp /srv/coletas/web1/mdstat $d/um/; cp /srv/coletas/render/mdstat $d/dois/; s=$(timeout 20 bash /home/ana/vigia.sh $d 2>&1); r=$?; [ $r = 0 ] && [ -z "$s" ]',
                hint: "Teste com uma pasta que só tem servidores bons. Use a pasta que veio no `$1`, e lembre que RAID 0 não tem colchetes com U.",
              },
              {
                name: "Acha dois conjuntos no mesmo servidor, seja qual for o lugar vazio",
                check:
                  "d=$(mktemp -d); mkdir -p $d/novo; printf 'md7 : active raid6 sdd1[3] sdc1[2]\\n      100 blocks super 1.2 level 6, 512k chunk, algorithm 2 [4/2] [__UU]\\n\\nmd8 : active raid1 sdb1[1]\\n      100 blocks super 1.2 [2/1] [_U]\\n\\nunused devices: <none>\\n' > $d/novo/mdstat; [ \"$(timeout 20 bash /home/ana/vigia.sh $d 2> /dev/null | sed 's/ *$//' | sort)\" = \"$(printf 'novo md7\\nnovo md8')\" ]",
                hint: "O sublinhado pode estar no começo, no meio ou no fim, e pode haver mais de um: `[_U]`, `[U_U]`, `[__UU]`.",
              },
            ],
            solution: [
              'cat > ~/vigia.sh <<\'FIM\'\n#!/bin/bash\nruim=0\nfor f in "$1"/*/mdstat; do\n  servidor=$(basename "$(dirname "$f")")\n  if [ ! -s "$f" ]; then\n    echo "$servidor sem-dados"\n    ruim=1\n    continue\n  fi\n  for md in $(awk \'/^md/ {m = $1; if ($3 == "inactive") print m} /\\[U*_[U_]*\\]/ {print m}\' "$f"); do\n    echo "$servidor $md"\n    ruim=1\n  done\ndone\nexit $ruim\nFIM',
              "bash ~/vigia.sh /srv/coletas; echo $?",
            ],
            hints: [
              'Um `for f in "$1"/*/mdstat` passa por todos. `[ -s "$f" ]` diz se o arquivo tem conteúdo.',
              "No `awk`, guarde o nome ao passar por ele: `/^md/ {m = $1}`. Depois, `/\\[U*_[U_]*\\]/ {print m}`.",
              "Uma variável `ruim=0` vira 1 a cada linha escrita, e o script termina com `exit $ruim`.",
            ],
            explain:
              "O `sem-dados` é a parte que mais importa. Um vigia que trata silêncio como saúde é o mesmo que falhou em agosto. Pelo mesmo motivo o modelo aponta o conjunto `inactive`, que nem subiu e aparece sem colchetes. E este tem um ponto cego: um servidor cuja pasta sumiu não aparece. Uma lista do que deveria existir resolve.",
          },
        },
      ],
    },
    {
      id: "o-que-ele-nao-faz",
      title: "O que ele não faz",
      covers: ["lx-raid-e-saude-do-disco--raid-nao-e-backup"],
      blocks: [
        {
          k: "texto",
          text: "O espelho copia tudo, na hora, inclusive o erro. Um `rm` na pasta errada, um defeito de programa, um invasor cifrando os arquivos: todos os discos recebem a mesma ordem no mesmo instante. Incêndio, roubo e raio também não escolhem um. RAID mantém o serviço de pé hoje. Voltar ao que era ontem é trabalho do backup, que a gente monta daqui a duas aulas.",
        },
        {
          k: "comparacao",
          left: {
            title: "O que o RAID responde",
            verdict: "neutro",
            text: "Um disco morreu às 3h. O serviço continua até eu chegar com a peça?",
          },
          right: {
            title: "O que o backup responde",
            verdict: "neutro",
            text: "Alguém apagou a tabela de clientes às 10h. Consigo a versão das 9h, mesmo sem este servidor?",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-disco-no-cofre",
            kind: "quiz",
            level: "pratica",
            title: "O disco no cofre",
            prompt:
              "Toda sexta, o dono da loja puxa um disco do espelho com a máquina ligada, guarda no cofre e põe outro no lugar. Diz que assim o RAID virou backup. Qual é o problema mais sério dessa rotina?",
            options: [
              {
                text: "Toda sexta a loja fica com um disco só, lido por inteiro para refazer o espelho",
                correct: true,
                feedback:
                  "É a pior combinação: sem redundância e com o único disco bom trabalhando no máximo. E o que foi para o cofre saiu com o banco gravando, sem ninguém nunca ter aberto.",
              },
              {
                text: "O disco do cofre não abre em outra máquina, porque só o conjunto completo funciona",
                correct: false,
                feedback:
                  "Num espelho, um disco basta para montar o conjunto, degradado, em outra máquina. Isso valeria para um disco solto de um RAID 5.",
              },
              {
                text: "O espelho se recusa a receber na semana seguinte um disco que já fez parte dele",
                correct: false,
                feedback:
                  "Ele aceita: o `--add` traz de volta um disco conhecido. A recusa até pouparia a loja do risco semanal.",
              },
            ],
            hints: [
              "Olhe para a máquina que ficou, e não para o cofre.",
              "O que acontece com o espelho nas horas seguintes à troca?",
            ],
            explain:
              "A vontade está certa: uma cópia fora da máquina, toda semana. O jeito é que põe a loja em risco para consegui-la. Uma cópia feita por programa de backup dá o mesmo disco no cofre, sem degradar nada.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-gaveta-certa",
    kind: "lacunas",
    level: "desafio",
    title: "A gaveta certa",
    prompt:
      "Um servidor tem dois discos e dois espelhos: `md0`, do `/boot`, e `md1`, do resto. Um disco falhou. As saídas estão no começo do roteiro.\n- Complete os comandos para retirar o disco com defeito dos dois conjuntos, puxar a peça certa e pôr a nova.\n- O disco novo, vazio, vai aparecer com a mesma letra do que saiu.",
    lang: "bash",
    template:
      "# md1 : active raid1 sdb2[1] sda2[0](F)\n#       1950653440 blocks super 1.2 [2/1] [_U]\n# md0 : active raid1 sdb1[1] sda1[0]\n#       1046528 blocks super 1.2 [2/2] [UU]\n#\n# NAME   SIZE SERIAL\n# sda    1.8T LAB-0417\n# sdb    1.8T LAB-0933\n\nsudo mdadm /dev/md1 --remove {{1}}\nsudo mdadm /dev/md0 {{2}} /dev/sda1 --remove /dev/sda1\n\n# puxar a peça com a série {{3}} e ligar a nova\n\n# repete as partições, sem repetir os identificadores\nsudo sfdisk -d {{4}} |\n  sed -E '/^label-id/d; s/, uuid=[^,]*//' |\n  sudo sfdisk {{5}}\n\nsudo mdadm /dev/md0 --add /dev/sda1\nsudo mdadm /dev/md1 {{6}} /dev/sda2\ncat {{7}}",
    blanks: [
      { accept: ["/dev/sda2", "failed"] },
      { accept: ["--fail", "-f", "--set-faulty"] },
      { accept: ["LAB-0417"] },
      { accept: ["/dev/sdb"] },
      { accept: ["/dev/sda"] },
      { accept: ["--add", "-a"] },
      { accept: ["/proc/mdstat"] },
    ],
    hints: [
      "Ache o `(F)`. As duas partições daquele disco vão sair, e no `md0` ele ainda está trabalhando.",
      "Um disco ativo precisa ser marcado como falho antes de sair. E a tabela de partições se lê do disco que ficou.",
      "`sfdisk -d` lê do bom, `/dev/sdb`, e o segundo `sfdisk` grava no novo, `/dev/sda`.",
    ],
    explain:
      "Trocar a quarta lacuna pela quinta aponta a gravação para o último disco bom. O `sfdisk` recusa um disco em uso, a não ser com `--force` ou `--no-reread`: não conte com essa rede. Por isso a série e a letra são conferidas duas vezes. Falta um passo que o RAID não faz: o carregador de boot mora fora dos conjuntos. Instale-o no disco novo, com `grub-install`, ou a máquina não sobe no dia em que o outro falhar.",
  },
  recap: [
    "RAID 5 perde um disco de espaço e aguenta uma falha; o 6, dois e duas; o 0 não aguenta nenhuma.",
    "No `/proc/mdstat`, sublinhado é lugar vazio, e conjunto em reconstrução ainda está degradado.",
    "Anote no `mdadm.conf`, refaça o initramfs e monte por UUID.",
    "Setores realocados e pendentes que crescem pedem troca, mesmo com `PASSED`.",
    "Confira a série antes de puxar. Com o disco ainda vivo, `--replace` não tira a redundância.",
    "Teste o aviso, trate silêncio como problema e tenha backup: o espelho copia o erro também.",
  ],
};
