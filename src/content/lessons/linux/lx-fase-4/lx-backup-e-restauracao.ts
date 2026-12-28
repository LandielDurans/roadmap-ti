import type { Lesson } from "@/domain/lesson";

// Conferido em: documentação estável do restic (forget e o modo só acréscimo, check, restore, senha perdida);
// pg_dump, pg_dumpall e "File System Level Backup" do PostgreSQL 16; mariadb-dump na documentação do MariaDB;
// systemd.timer(5) e systemd.service(5), para o ExecStartPost de um oneshot. O simulador não tem restic nem servidor de banco. O programa `estoque` faz esse papel: `despeja`
// só funciona com o serviço no ar, como o pg_dump, e deixa um arquivo pela metade quando o serviço cai.
const ESTOQUE = `#!/bin/bash
# uso: estoque despeja | carrega ARQUIVO | conta
d=/var/lib/estoque
case "$1" in
  despeja)
    echo "-- estoque, despejo"
    if ! systemctl is-active -q estoque; then
      echo "estoque: o servidor caiu no meio do despejo" >&2
      exit 3
    fi
    cat $d/itens.tsv $d/pendente.tsv
    echo "-- fim: $(cat $d/itens.tsv $d/pendente.tsv | wc -l) itens"
    ;;
  carrega)
    [ -r "$2" ] || { echo "estoque: falta o arquivo" >&2; exit 2; }
    grep -v '^--' "$2" > $d/itens.tsv || exit 1
    : > $d/pendente.tsv
    chown www-data:www-data $d/itens.tsv $d/pendente.tsv
    ;;
  conta) cat $d/itens.tsv $d/pendente.tsv | wc -l ;;
  *) echo "uso: estoque despeja | carrega ARQUIVO | conta" >&2; exit 2 ;;
esac
`;

const SERVE = `#!/bin/bash
cat /etc/estoque/estoque.conf > /dev/null || exit 1
[ -s /var/lib/estoque/itens.tsv ] || { echo "sem dados em /var/lib/estoque" >&2; exit 1; }
cd /var/lib/estoque || exit 1
exec python3 -m http.server 8090
`;

const ESTOQUE_SERVICE = `[Unit]
Description=Estoque da loja

[Service]
User=www-data
ExecStart=/opt/estoque/serve.sh

[Install]
WantedBy=multi-user.target
`;

const PROGRAMA = {
  "/usr/local/bin/estoque": { mode: "0755", content: ESTOQUE },
  "/opt/estoque/serve.sh": { mode: "0755", content: SERVE },
  "/etc/systemd/system/estoque.service": ESTOQUE_SERVICE,
};

const DO_SITE = { owner: "www-data", group: "www-data" };
const CONF = { mode: "0640", group: "www-data", content: "porta = 8090\n" };

const PREPARO_SERVICE = `[Unit]
Description=Prepara as copias do laboratorio

[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=/usr/local/sbin/preparo.sh

[Install]
WantedBy=multi-user.target
`;

const PREPARO_DIARIO = `#!/bin/bash
set -e
cd /backup/diario
head -c 400000 /dev/zero > estoque-2026-03-08.txt
head -c 410000 /dev/zero > estoque-2026-03-09.txt
head -c 200000 /dev/zero > estoque-2026-03-10.txt
touch -d '2026-03-08 02:10' estoque-2026-03-08.txt
touch -d '2026-03-09 02:10' estoque-2026-03-09.txt
touch -d '2026-03-10 02:10' estoque-2026-03-10.txt
`;

const PREPARO_COPIAS = `#!/bin/bash
set -e
cd /mnt/copias
for d in 2026-03-0*; do
  (cd "$d" && sha256sum estoque.txt etc/estoque/estoque.conf > SHA256SUMS)
done
sed -i 's/^817.*/817\\tpeca-17\\t9999/' 2026-03-08/estoque.txt
`;

/** Um despejo com `n` itens, a partir do código 801. */
const despejo = (n: number, soma: number) =>
  `-- estoque, despejo\n${Array.from(
    { length: n },
    (_, i) => `${801 + i}\tpeca-${String(i + 1).padStart(2, "0")}\t${((i * 7) % 50) + soma}\n`,
  ).join("")}-- fim: ${n} itens\n`;

const copiaDe = (data: string, n: number, soma: number) => ({
  [`/mnt/copias/${data}/estoque.txt`]: despejo(n, soma),
  [`/mnt/copias/${data}/etc/estoque/estoque.conf`]: CONF,
});

export const lesson: Lesson = {
  topicId: "lx-backup-e-restauracao",
  opening:
    "O servidor se perdeu numa sexta, e o clima na sala era quase calmo: havia backup, de ontem, inteiro, noutra cidade. Baixaram o `restic`, apontaram para o repositório, e ele pediu a senha. Ela estava num arquivo, com permissão 600, tudo certo. O arquivo estava no servidor que se perdeu. O backup segue lá até hoje, íntegro e fechado.",
  goal: "No fim você calcula quanto dado um plano perde, escolhe a cópia que resolve cada desastre, monta a rotina do `restic`, escreve uma cópia de banco que falha com barulho e um alarme para quando ela não chega, e restaura um serviço a partir da cópia que presta.",
  chapters: [
    {
      id: "quanto-posso-perder",
      title: "Quanto posso perder?",
      covers: ["lx-backup-e-restauracao--rpo-rto-e-escopo"],
      blocks: [
        {
          k: "texto",
          text: "Antes da ferramenta, duas perguntas para quem depende do serviço. Se tudo sumir agora, até que hora do passado dá para voltar sem estrago sério? É o RPO, o quanto de dado se aceita perder. E em quanto tempo precisa estar no ar de novo? É o RTO. As respostas decidem a frequência da cópia e o tipo de restauração, e quase nunca são as mesmas para o site e para o caixa.",
        },
        {
          k: "tabela",
          caption: "Dois serviços da mesma loja, dois planos",
          head: ["Serviço", "Perda aceita", "Tempo para voltar", "O que isso pede"],
          rows: [
            [
              "Página com os horários",
              "Uma semana",
              "Um dia",
              "Cópia semanal, e reinstalar do zero",
            ],
            [
              "Caixa e pedidos",
              "Quinze minutos",
              "Uma hora",
              "Banco com arquivamento contínuo, e roteiro ensaiado",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantas-horas-se-foram",
            kind: "numero",
            level: "aquecimento",
            title: "Quantas horas se foram?",
            prompt:
              "A cópia começa todo dia às 2h e guarda os dados como estavam naquela hora. A de quarta falhou, e ninguém viu. Na quarta, às 17h, o servidor se perde. Quantas horas de trabalho somem?",
            answer: 39,
            tolerance: 0,
            unit: "horas",
            hints: [
              "Qual foi a última cópia que terminou bem?",
              "De terça às 2h até quarta às 2h, e daí até as 17h.",
            ],
            explain:
              "24 + 15 = 39. Com cópia diária, a perda no pior dia é de quase 24 horas, e cada falha que ninguém vê soma mais um dia. Quem promete um dia de perda precisa copiar mais de uma vez por dia ou ficar sabendo da falha de manhã.",
          },
        },
        {
          k: "texto",
          text: "O que copiar: aquilo que não se recria. Os dados, a configuração de `/etc`, as chaves, os agendamentos e a lista de pacotes instalados. O programa em si se reinstala. Faça a lista imaginando uma máquina vazia na sua frente: o que você teria de pedir a alguém? Num Debian ou Ubuntu, `apt-mark showmanual` escreve os pacotes que alguém instalou de propósito, e essa lista cabe num arquivo ao lado da cópia.",
        },
      ],
    },
    {
      id: "tres-copias",
      title: "Três cópias, dois meios, um fora",
      covers: ["lx-backup-e-restauracao--tres-copias"],
      blocks: [
        {
          k: "texto",
          text: "A regra antiga continua boa: três cópias do dado, contando o original, em dois tipos de meio, uma delas fora do prédio. Cada distância protege de uma coisa. E falta uma dimensão na regra, o tempo. Um espelho atualizado toda noite tem distância e não tem passado: o arquivo estragado hoje está estragado nele amanhã. Backup guarda várias datas.",
        },
        {
          k: "comparacao",
          left: {
            title: "Espelho",
            verdict: "neutro",
            code: { lang: "bash", code: "rsync -a --delete /srv/ vizinho:/srv/" },
            text: "Volta rápido se a máquina morrer. O engano de hoje já está lá amanhã, e o arquivo apagado sumiu dos dois.",
          },
          right: {
            title: "Backup",
            verdict: "neutro",
            code: { lang: "bash", code: "restic backup /srv" },
            text: "Guarda a versão de ontem, a da semana passada e a do mês. Leva mais tempo para virar um servidor no ar.",
          },
        },
        {
          k: "texto",
          text: "Os dois cabem no mesmo plano, com papéis diferentes. O que não vale é contar o espelho como cópia de outra data. E cuidado com o fora do prédio que é o apartamento em cima da loja: a enchente e o ladrão conhecem o endereço. Fora quer dizer que o mesmo acidente não alcança os dois.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-copia-para-que-desastre",
            kind: "associar",
            level: "pratica",
            title: "Que cópia salva?",
            prompt:
              "Ligue cada desastre à cópia mais próxima que ainda resolve. Quanto mais próxima, mais rápido se volta.",
            pairs: [
              {
                left: "Apagaram uma pasta há vinte minutos",
                right: "Snapshot local, tirado a cada hora",
              },
              {
                left: "O volume inteiro do servidor morreu, e a sala está de pé",
                right: "Repositório na máquina ao lado",
              },
              {
                left: "O prédio pegou fogo",
                right: "Repositório em outra cidade, onde o administrador pode apagar versões",
              },
              {
                left: "Um invasor virou root e destruiu tudo o que as credenciais dele alcançavam",
                right: "Armazenamento com retenção travada",
              },
              {
                left: "Uma planilha foi estragada em janeiro, e só notaram em junho",
                right: "Versão mensal, das que se guardam por um ano",
              },
            ],
            hints: [
              "Para cada desastre, risque o que ele leva junto. O que sobra mais perto?",
              "Duas respostas dependem do tempo, e não da distância: vinte minutos e cinco meses.",
            ],
            explain:
              "Nenhuma cópia sozinha cobre os cinco. É por isso que o plano se escreve por desastre, e não por ferramenta.",
          },
        },
      ],
    },
    {
      id: "o-que-ele-nao-apaga",
      title: "A cópia que o invasor não apaga",
      covers: ["lx-backup-e-restauracao--copia-que-o-invasor-nao-apaga"],
      blocks: [
        {
          k: "texto",
          text: "Se o servidor tem a chave para apagar as próprias cópias, quem toma o servidor também tem. E quem pede resgate começa pelo backup. Há quatro saídas, e todas tiram esse poder do servidor: a máquina de backup vem buscar os dados, com acesso só de leitura; o repositório aceita acréscimo e recusa exclusão; o armazenamento trava a retenção por um prazo; ou a mídia fica desligada, na gaveta.",
        },
        {
          k: "texto",
          text: "No `restic`, o acréscimo sem exclusão vem do servidor dele, o `rest-server`, no modo `append-only`. A faxina das versões antigas passa a ser feita de outra máquina, com outra credencial. Há uma armadilha ali: um invasor pode encher o repositório de cópias vazias, com datas recentes, para que a sua regra de guardar as últimas 7 jogue fora as boas. Nesse arranjo, a documentação recomenda `--keep-within`, que guarda tudo de um período.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O disco USB sempre espetado",
          text: "Ele protege de disco quebrado e de `rm`, e está montado na hora em que o programa malicioso percorre a máquina. Dois discos que se revezam, com um sempre fora da tomada e fora da sala, custam pouco e cobrem o que a nuvem mal configurada não cobre.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-servidor-e-as-proprias-copias",
            kind: "quiz",
            level: "pratica",
            title: "Qual mudança resolve?",
            prompt:
              "O servidor da loja envia as cópias toda noite para um armazenamento na nuvem, com uma credencial que lê, grava e apaga. Que mudança protege as cópias de quem tomar o servidor?",
            options: [
              {
                text: "Dar ao servidor uma credencial que só acrescenta, e fazer a faxina de outra máquina",
                correct: true,
                feedback:
                  "Quem invade ganha o mesmo poder do servidor: acrescentar. Teste isso, tentando apagar uma cópia com a credencial dele.",
              },
              {
                text: "Cifrar as cópias antes do envio, com uma senha longa que só o servidor da loja conhece",
                correct: false,
                feedback:
                  "Protege de quem ler o armazenamento. Para apagar, ninguém precisa da senha. E, se só o servidor a conhece, ela se perde com ele.",
              },
              {
                text: "Enviar também para um segundo armazenamento, usando a mesma credencial nos dois lugares",
                correct: false,
                feedback:
                  "São duas cópias ao alcance da mesma mão. O segundo comando de apagar é igual ao primeiro.",
              },
            ],
            hints: [
              "Coloque-se no lugar do invasor: o que a credencial do servidor deixa fazer?",
              "Ler e apagar são permissões diferentes.",
            ],
            explain:
              "A pergunta vale para qualquer desenho: com o que está guardado neste servidor, dá para destruir a última cópia boa? Enquanto a resposta for sim, falta uma.",
          },
        },
      ],
    },
    {
      id: "a-rotina-do-restic",
      title: "A rotina do restic, e a senha",
      covers: [
        "lx-backup-e-restauracao--restic-na-pratica",
        "lx-backup-e-restauracao--chave-e-senha",
      ],
      blocks: [
        {
          k: "texto",
          text: "`restic` e BorgBackup seguem a mesma ideia. O arquivo é cortado em pedaços, cada pedaço diferente é guardado uma vez, e tudo é cifrado antes de sair da máquina. Cada cópia, que ele chama de snapshot, parece completa, e a segunda ocupa só o que mudou. Por isso dá para guardar meses.",
        },
        {
          k: "texto",
          text: "O preço da cifragem é a senha. A documentação do `restic` é direta: perdeu a senha, os dados estão irrecuperáveis. Ela fica num arquivo com permissão 600, indicado por `RESTIC_PASSWORD_FILE`, e nunca na linha de comando, que aparece no `ps` e no histórico. E existe em outro lugar: um cofre de senhas, um envelope, com mais de uma pessoa autorizada. Um repositório aceita várias senhas, criadas com `restic key add`: dê uma ao servidor e outra às pessoas, e troque a do servidor sem mexer na delas. É a primeira linha do roteiro de restauração.",
        },
        {
          k: "texto",
          text: "`restic init` cria o repositório, uma vez só, e `latest` é o nome da cópia mais nova na hora de restaurar. Guardar várias datas exige dizer quais. `forget` tira da lista as cópias que a sua regra não segura, e `--prune` devolve o espaço delas. E, como os pedaços são compartilhados entre as cópias, um setor ruim no repositório pode atingir muitas datas de uma vez. Daí o `check`, que se roda com calma, toda semana, e não no dia do desastre.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-rotina-em-seis-linhas",
            kind: "lacunas",
            level: "pratica",
            title: "A rotina completa",
            prompt:
              "Complete a rotina, da criação do repositório à volta dos arquivos. Os comentários dizem o que cada linha precisa fazer.",
            lang: "bash",
            template:
              "export RESTIC_REPOSITORY=/mnt/copias/restic\n# onde está a senha, modo 600, com outra via fora daqui\nexport {{1}}=/root/restic.chave\n\n# uma vez só: cria o repositório\nrestic {{2}}\n\n# toda noite\nrestic backup /etc /srv /backup/estoque\n\n# ficam 7 diárias e 4 semanais, e o espaço das outras volta\nrestic {{3}} --keep-daily 7 --keep-weekly 4 {{4}}\n\n# toda semana: relê de verdade um quinto dos dados\nrestic {{5}} --read-data-subset=2/5\n\n# no ensaio: a cópia mais nova, numa pasta vazia\nrestic restore {{6}} --target /restauro",
            blanks: [
              { accept: ["RESTIC_PASSWORD_FILE"] },
              { accept: ["init"] },
              { accept: ["forget"] },
              { accept: ["--prune"] },
              { accept: ["check"] },
              { accept: ["latest"] },
            ],
            hints: [
              "Os verbos são em inglês: iniciar, esquecer, conferir. O da faxina leva uma opção que poda.",
              "Só esquecer tira a cópia da lista. Podar é o que devolve o espaço.",
              "`init`, `forget`, `--prune`, `check` e `latest`.",
            ],
            explain:
              "Sem o `--read-data-subset`, o `check` confere a estrutura e não relê os dados. O 2/5 é a segunda de cinco partes: troque o primeiro número a cada semana, e em cinco semanas tudo foi relido.",
          },
        },
      ],
    },
    {
      id: "banco-aberto",
      title: "Banco aberto não se copia",
      covers: ["lx-backup-e-restauracao--banco-de-dados"],
      blocks: [
        {
          k: "texto",
          text: "Um banco no ar tem parte da verdade no arquivo principal, parte num diário de gravações, parte na memória. O `cp` e o `restic` leem arquivo por arquivo, em momentos diferentes. O resultado pode nem abrir. Pior é quando abre, com o pedido e sem o pagamento. A documentação do PostgreSQL diz que o servidor precisa estar parado para a cópia dos arquivos servir.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Quem sabe ler o banco é o banco",
          code: "pg_dump -Fc loja > loja.dump\npg_dumpall --globals-only > papeis.sql\nmariadb-dump --single-transaction loja > loja.sql",
          notes: [
            {
              from: 1,
              to: 2,
              text: "O `pg_dump` lê um retrato coerente sem parar ninguém, um banco por vez. Os papéis, que são as contas do PostgreSQL, ficam fora dele: daí a segunda linha.",
            },
            {
              from: 3,
              text: "No MariaDB, a coerência vale para tabelas InnoDB, que são o padrão.",
            },
          ],
        },
        {
          k: "texto",
          text: "O despejo vira um arquivo comum, e esse entra na rotina. Só que ele pode parar no meio, e um arquivo pela metade tem o mesmo nome de um inteiro. Então o script confere o código de saída, escreve num lugar provisório e só no fim dá o nome definitivo. Se perder um dia é demais, o caminho no PostgreSQL é arquivar o diário, o WAL, o tempo todo.",
        },
        {
          k: "pense",
          question:
            "O despejo do banco tem 3 GB e termina toda noite com código 0. Que perguntas ele ainda não responde sobre o dia em que você precisar dele?",
          answer:
            "Se carrega. A versão do banco na máquina nova pode ser mais antiga que a do despejo, os papéis podem ter ficado de fora, e uma extensão que ninguém anotou pode faltar. Também não diz quanto tempo leva: refazer os índices de 3 GB pode passar da hora prometida. As respostas custam uma máquina de teste e uma tarde.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-copia-do-estoque",
            kind: "terminal",
            level: "desafio",
            title: "A cópia do estoque",
            prompt:
              "O estoque da loja grava em `/var/lib/estoque`, e parte dos itens fica num arquivo à parte até ser juntada. O comando `estoque despeja` escreve na tela uma cópia coerente, como faz o `pg_dump`. Escreva `~/copia.sh`, que roda com `sudo bash ~/copia.sh`.\n- Ele cria `/backup/estoque/AAAA-MM-DD`, com a data de hoje, e dentro dela `estoque.txt`, com o despejo, e `SHA256SUMS`.\n- `sha256sum -c SHA256SUMS` confere mesmo depois de a pasta ser levada para outro lugar.\n- Se o despejo falhar, o script sai com erro, e a pasta de hoje não existe.\n- A cópia de ontem continua lá.",
            setup: {
              dirs: [{ path: "/var/lib/estoque", mode: "0755", ...DO_SITE }],
              files: {
                ...PROGRAMA,
                "/etc/estoque/estoque.conf": CONF,
                "/var/lib/estoque/itens.tsv": {
                  ...DO_SITE,
                  content: "811\tmouse\t40\n812\tteclado\t12\n813\tcabo\t7\n",
                },
                "/var/lib/estoque/pendente.tsv": { ...DO_SITE, content: "814\tfonte\t3\n" },
                "/backup/estoque/2026-03-09/estoque.txt":
                  "-- estoque, despejo\n811\tmouse\t41\n812\tteclado\t12\n-- fim: 2 itens\n",
              },
              services: [{ name: "estoque", active: true, enabled: true }],
            },
            goals: [
              {
                name: "A pasta de hoje tem o despejo completo",
                check:
                  'h=/backup/estoque/$(date +%F); rm -rf $h; systemctl start estoque; timeout 30 bash /home/ana/copia.sh > /dev/null 2>&1 && [ "$(cat $h/estoque.txt)" = "$(estoque despeja)" ]',
                hint: "Compare `sudo cat` do arquivo com `estoque despeja`. Falta o item 814? Você copiou o arquivo aberto, sem o que ainda estava à parte.",
              },
              {
                name: "`SHA256SUMS` confere em qualquer lugar",
                check:
                  "h=/backup/estoque/$(date +%F); d=$(mktemp -d); rm -rf $h; systemctl start estoque; timeout 30 bash /home/ana/copia.sh > /dev/null 2>&1; grep -q estoque.txt $h/SHA256SUMS && mv $h $d/longe && (cd $d/longe && sha256sum -c SHA256SUMS > /dev/null 2>&1); r=$?; mv $d/longe $h; [ $r = 0 ]",
                hint: "Abra o `SHA256SUMS`: se há um caminho começando em `/`, ele só vale neste servidor. Entre na pasta antes de somar.",
              },
              {
                name: "Com o serviço parado, sai com erro e não deixa a pasta de hoje",
                check:
                  "h=/backup/estoque/$(date +%F); rm -rf $h; systemctl stop estoque; timeout 30 bash /home/ana/copia.sh > /dev/null 2>&1; r=$?; systemctl start estoque; [ -s /home/ana/copia.sh ] && [ $r != 0 ] && [ ! -e $h ] && grep -q '41' /backup/estoque/2026-03-09/estoque.txt",
                hint: "Teste com `sudo systemctl stop estoque`, rode o script e veja `echo $?` e `ls /backup/estoque`. O `>` cria o arquivo antes de o despejo começar.",
              },
            ],
            solution: [
              'cat > ~/copia.sh <<\'FIM\'\n#!/bin/bash\nset -euo pipefail\nhoje=/backup/estoque/$(date +%F)\n[ ! -e "$hoje" ] || { echo "$hoje já existe" >&2; exit 1; }\ntmp=$(mktemp -d /backup/estoque/.parcial-XXXXXX)\ntrap \'rm -rf "$tmp"\' EXIT\ncd "$tmp"\nestoque despeja > estoque.txt\nsha256sum estoque.txt > SHA256SUMS\ncd /\nmv "$tmp" "$hoje"\nFIM',
              "sudo bash ~/copia.sh",
              "ls /backup/estoque",
              "sudo cat /backup/estoque/$(date +%F)/estoque.txt",
            ],
            hints: [
              "`set -e` faz o script parar quando o despejo sai com erro. Falta cuidar do que já foi criado.",
              "Trabalhe numa pasta provisória, com `mktemp -d` dentro de `/backup/estoque`, e no fim use `mv` para dar o nome de hoje.",
              "`cd` na pasta provisória, `estoque despeja > estoque.txt`, `sha256sum estoque.txt > SHA256SUMS`, e só então o `mv`.",
            ],
            explain:
              "Dentro do mesmo sistema de arquivos, o `mv` é uma troca de nome: a pasta de hoje aparece inteira ou não aparece. Quem olha de fora nunca vê uma cópia pela metade com cara de pronta. A linha que recusa uma pasta já existente evita que o `mv` guarde a segunda cópia do dia dentro da primeira. A soma prova que nada mudou depois; que o conteúdo presta, só a restauração prova.",
          },
        },
      ],
    },
    {
      id: "avisar-pela-falta",
      title: "Avisar pela falta",
      covers: ["lx-backup-e-restauracao--agendar-e-avisar"],
      blocks: [
        {
          k: "texto",
          text: "Agende com um timer e `Persistent=true`, para a cópia perdida com a máquina desligada rodar na volta. O aviso de erro no próprio script é bom e não basta: servidor desligado, timer desativado e disco cheio não mandam e-mail. O alarme que funciona é o contrário. Outra máquina espera a notícia de sucesso, e grita quando ela não chega.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "As linhas que importam do timer e do serviço",
          code: "[Timer]\nOnCalendar=*-*-* 02:00\nPersistent=true\n\n[Service]\nType=oneshot\nExecStart=/usr/local/sbin/copia.sh\nExecStartPost=/usr/bin/curl -fsS https://vigia.example/estoque",
          notes: [
            {
              from: 8,
              text: "Num serviço `oneshot`, o `ExecStartPost=` só roda se o `ExecStart=` terminou bem. É a notícia de sucesso, e o silêncio passa a significar algo.",
            },
          ],
        },
        {
          k: "texto",
          text: "E olhe o tamanho. Uma cópia que terminou bem e tem um terço da de ontem está contando que uma pasta sumiu, ou que o disco dos dados não montou. Nenhum código de saída vai dizer isso. Há ainda o meio-termo: o `restic` sai com 3 quando não conseguiu ler parte dos arquivos. A cópia existe, e falta algo nela. Um script que só separa 0 do resto trata isso como falha, e faz bem.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-alarme-da-falta",
            kind: "terminal",
            level: "desafio",
            title: "O alarme da falta",
            prompt:
              "Na máquina de backup, `/backup/diario` recebe um arquivo por noite. Escreva `~/cobra.sh`, que recebe a pasta: `bash ~/cobra.sh /backup/diario`.\n- Se o arquivo mais novo tem menos de 26 horas e pelo menos metade do tamanho do anterior, o script fica calado e sai com 0.\n- Se o mais novo é mais velho que isso, ou encolheu para menos da metade, escreve uma linha e sai com 1.\n- Pasta vazia também é alarme.\nA data que vale é a de modificação do arquivo.",
            setup: {
              dirs: [{ path: "/backup/diario", mode: "0755" }],
              files: {
                "/etc/systemd/system/preparo.service": PREPARO_SERVICE,
                "/usr/local/sbin/preparo.sh": { mode: "0755", content: PREPARO_DIARIO },
              },
              services: [{ name: "preparo", active: true, enabled: true }],
            },
            goals: [
              {
                name: "Reclama da cópia de hoje, que encolheu",
                check:
                  's=$(timeout 20 bash /home/ana/cobra.sh /backup/diario 2>&1); r=$?; [ -s /home/ana/cobra.sh ] && [ $r = 1 ] && [ -n "$s" ]',
                hint: "`ls -l /backup/diario` mostra os tamanhos. `stat -c %s arquivo` dá o número para comparar.",
              },
              {
                name: "Fica calado quando a cópia é recente e tem o tamanho de sempre",
                check:
                  "d=$(mktemp -d); chmod 755 $d; head -c 5000 /dev/zero > $d/z-ontem.txt; head -c 2600 /dev/zero > $d/a-hoje.txt; touch -d '49 hours ago' $d/z-ontem.txt; touch -d '25 hours ago' $d/a-hoje.txt; s=$(timeout 20 bash /home/ana/cobra.sh $d 2>&1); r=$?; [ $r = 0 ] && [ -z \"$s\" ]",
                hint: "25 horas e pouco mais da metade ainda passam. O mais novo se escolhe pela data de modificação, como faz o `ls -t`, e não pelo nome.",
              },
              {
                name: "Reclama quando nada chegou: a última tem 27 horas, ou não há nenhuma",
                check:
                  "d=$(mktemp -d); chmod 755 $d; v=$(mktemp -d); chmod 755 $v; head -c 5000 /dev/zero > $d/um.txt; head -c 5100 /dev/zero > $d/dois.txt; touch -d '51 hours ago' $d/um.txt; touch -d '27 hours ago' $d/dois.txt; s=$(timeout 20 bash /home/ana/cobra.sh $d 2>&1); r=$?; t=$(timeout 20 bash /home/ana/cobra.sh $v 2>&1); q=$?; [ $r = 1 ] && [ -n \"$s\" ] && [ $q = 1 ] && [ -n \"$t\" ]",
                hint: "Teste com `mkdir ~/vazia` e com arquivos envelhecidos por `touch -d '30 hours ago'`. A idade é `date +%s` menos `stat -c %Y`.",
              },
            ],
            solution: [
              'cat > ~/cobra.sh <<\'FIM\'\n#!/bin/bash\nnovo=$(ls -t "$1" | sed -n 1p)\nantes=$(ls -t "$1" | sed -n 2p)\nif [ -z "$novo" ]; then\n  echo "$1: nenhuma cópia"\n  exit 1\nfi\nidade=$(( ($(date +%s) - $(stat -c %Y "$1/$novo")) / 3600 ))\nif [ "$idade" -ge 26 ]; then\n  echo "$1: a última cópia tem $idade horas"\n  exit 1\nfi\nif [ -n "$antes" ]; then\n  a=$(stat -c %s "$1/$antes")\n  n=$(stat -c %s "$1/$novo")\n  if [ $((n * 2)) -lt "$a" ]; then\n    echo "$1: $novo encolheu de $a para $n bytes"\n    exit 1\n  fi\nfi\nFIM',
              "bash ~/cobra.sh /backup/diario; echo $?",
            ],
            hints: [
              "`ls -t` põe o mais novo em primeiro. Com `sed -n 1p` e `sed -n 2p` você pega os dois que interessam.",
              "Idade em horas: `$(( ($(date +%s) - $(stat -c %Y arquivo)) / 3600 ))`.",
              "Para a metade sem fração, compare `novo * 2` com o anterior. E trate a pasta vazia antes de tudo.",
            ],
            explain:
              "26, e não 24, porque a cópia de hoje pode demorar um pouco mais que a de ontem, e alarme que toca à toa é desligado. Falta alguém vigiar este script também: por isso ele roda em outra máquina, e há serviços que só fazem isso, esperar um sinal diário.",
          },
        },
      ],
    },
    {
      id: "restaurar-com-relogio",
      title: "Restaurar, com relógio",
      covers: ["lx-backup-e-restauracao--restaurar-com-cronometro"],
      blocks: [
        {
          k: "texto",
          text: "Sucesso no relatório prova que a ferramenta terminou. Se a pasta certa foi copiada, se a senha existe fora dali e se tudo cabe no prazo, só se sabe restaurando. Numa máquina limpa, porque o servidor de verdade esconde o que falta: a pasta que ninguém copiou ainda está lá.",
        },
        {
          k: "texto",
          text: "Três conferências separam arquivo devolvido de serviço devolvido. Dono e permissão, porque um serviço que não lê a própria configuração não sobe, e a pressa responde com `chmod 777`. O serviço no ar, e habilitado para o próximo boot. E o dado, conferido por alguém que o conhece: quantos pedidos havia, qual foi o último, a soma do dia. Um sistema vazio também responde com a página inicial.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Restaurar por cima do que sobrou",
          text: "No susto, a mão vai direto para `/srv`. Se a cópia escolhida for a errada, ela apaga a única outra versão que existia. Restaure numa pasta vazia, compare, e só então ponha no lugar. O que sobrou do servidor quebrado, guarde: pode ter os pedidos da última hora.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-ensaio-do-desastre",
            kind: "ordenar",
            level: "pratica",
            title: "O ensaio do desastre",
            prompt:
              "Uma vez por trimestre, alguém que não montou o backup restaura o serviço seguindo só o que está escrito. Ponha o ensaio na ordem.",
            items: [
              "Ligar o cronômetro e subir uma máquina limpa, com o mesmo sistema",
              "Instalar nela o `restic` e buscar a senha no lugar anotado, fora do servidor",
              "`restic snapshots`, e escolher a data",
              "`restic restore`, para uma pasta vazia",
              "Pôr configuração e dados no lugar, com dono e permissão, e carregar o despejo no banco",
              "Iniciar o serviço e procurar nele um dado conhecido, como o último pedido do dia",
              "Parar o cronômetro, comparar com o RTO e corrigir o roteiro",
            ],
            hints: [
              "O relógio conta desde o começo do desastre, e não desde o primeiro comando que deu certo.",
              "Serviço no ar ainda não é o fim: ele pode estar no ar e vazio.",
            ],
            explain:
              "O produto do ensaio é o roteiro corrigido. Na primeira vez sempre falta algo: um pacote, uma chave, um agendamento, a permissão de uma pasta. Melhor que falte numa quarta à tarde. E é outra pessoa quem executa porque você completa de cabeça o que o papel não diz.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-copia-que-presta",
    kind: "terminal",
    level: "desafio",
    title: "A cópia que presta",
    prompt:
      "O servidor do estoque se perdeu. Esta é uma máquina limpa: o programa e a unidade `estoque.service` já foram instalados, sem configuração e sem dados. As cópias estão em `/mnt/copias`, uma pasta por noite, com `estoque.txt`, a configuração em `etc/estoque` e a soma em `SHA256SUMS`. A dona da loja lembra que eram 40 itens.\n- Use a cópia mais nova que esteja íntegra e completa.\n- Carregue os dados com `sudo estoque carrega ARQUIVO`.\n- Devolva a configuração a `/etc/estoque`, com o mesmo dono, grupo e permissão da cópia.\n- O serviço fica no ar, responde em `http://localhost:8090/itens.tsv` e volta sozinho no boot.\n- Escreva em `~/relato.txt` só a data da cópia usada, como `2026-01-31`.",
    setup: {
      dirs: [{ path: "/var/lib/estoque", mode: "0755", ...DO_SITE }],
      files: {
        ...PROGRAMA,
        "/etc/systemd/system/preparo.service": PREPARO_SERVICE,
        "/usr/local/sbin/preparo.sh": { mode: "0755", content: PREPARO_COPIAS },
        ...copiaDe("2026-03-06", 40, 5),
        ...copiaDe("2026-03-07", 40, 3),
        ...copiaDe("2026-03-08", 40, 2),
        ...copiaDe("2026-03-09", 3, 1),
      },
      services: [
        { name: "preparo", active: true, enabled: true },
        { name: "estoque", active: false, enabled: false },
      ],
    },
    goals: [
      {
        name: "O serviço responde com os 40 itens da cópia certa",
        check:
          's=$(curl -fs localhost:8090/itens.tsv) && [ "$(printf \'%s\\n\' "$s" | wc -l)" = 40 ] && printf \'%s\\n\' "$s" | grep -qx "$(printf \'801\\tpeca-01\\t3\')" && printf \'%s\\n\' "$s" | grep -qx "$(printf \'817\\tpeca-17\\t15\')"',
        hint: "Se nada responde, veja `systemctl status estoque` e o `journalctl -u estoque`. Se responde com outro número, compare as cópias: `sha256sum -c` dentro de cada pasta, e `tail -1` do despejo.",
      },
      {
        name: "A configuração voltou com dono, grupo e permissão",
        check:
          "[ \"$(stat -c '%U %G %a' /etc/estoque/estoque.conf)\" = 'root www-data 640' ] && grep -qx 'porta = 8090' /etc/estoque/estoque.conf",
        hint: "Compare `sudo ls -l` da cópia com o de `/etc/estoque`. O `cp` comum não leva grupo nem permissão; `cp -a` leva.",
      },
      {
        name: "O serviço volta no boot, e o relato tem a data usada",
        check:
          "systemctl is-active -q estoque && systemctl is-enabled -q estoque && [ \"$(tr -d ' \\r\\n' < /home/ana/relato.txt)\" = 2026-03-07 ]",
        hint: "Falta o `enable`, ou o `~/relato.txt` tem outra coisa além da data. Das quatro cópias, uma não confere e uma encolheu.",
      },
    ],
    solution: [
      "ls /mnt/copias",
      'for d in /mnt/copias/*; do echo "$d"; (cd $d && sudo sha256sum -c SHA256SUMS); tail -1 $d/estoque.txt; done',
      "sudo cp -a /mnt/copias/2026-03-07/etc/estoque /etc/",
      "sudo ls -l /etc/estoque",
      "sudo estoque carrega /mnt/copias/2026-03-07/estoque.txt",
      "estoque conta",
      "sudo systemctl enable --now estoque",
      "curl -s localhost:8090/itens.tsv | head -3",
      "echo 2026-03-07 > ~/relato.txt",
    ],
    hints: [
      "Antes de restaurar, examine: em cada pasta, `sudo sha256sum -c SHA256SUMS` e `tail -1 estoque.txt`.",
      "A mais nova está íntegra e tem 3 itens. A seguinte tem 40 e não confere com a soma. Continue descendo.",
      "`sudo cp -a` leva o grupo da configuração, e sem ele o serviço não consegue lê-la. Depois, `sudo systemctl enable --now estoque`.",
    ],
    explain:
      "Duas das três últimas cópias não prestavam, por motivos que nenhuma conferência sozinha pega: a soma não vê uma cópia íntegra de quase nada, e o tamanho não vê um número trocado. A perda real foi de três dias, num plano que prometia um. O alarme da aula teria tocado na manhã do dia 9.",
  },
  recap: [
    "Comece por quanto se pode perder e em quanto tempo voltar. A frequência sai daí.",
    "Três cópias, dois meios, uma fora, com várias datas. Espelho não tem passado.",
    "Se o servidor pode apagar as cópias, quem o invade também pode.",
    "A senha do repositório mora também fora do servidor.",
    "Banco se copia pelo despejo, conferido, com nome definitivo só no fim.",
    "Alarme pela falta, olho no tamanho e restauração ensaiada em máquina limpa.",
  ],
};
