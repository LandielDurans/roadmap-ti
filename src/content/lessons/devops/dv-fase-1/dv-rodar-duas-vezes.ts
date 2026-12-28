import type { Lesson, ShellSetup } from "@/domain/lesson";

const CONF = "/etc/balsa/embarque.conf";
const FERRAMENTAS = "/home/ana/balsa/ferramentas";
const ORIGINAL = "# mantido pela equipe do cais\nCAIS=norte\nSEM_LIMITE=nao\nLIMITE=40\n";

const PASTA_ABERTA: ShellSetup = {
  cwd: FERRAMENTAS,
  users: [{ name: "embarque", uid: 991, shell: "/usr/sbin/nologin" }],
  dirs: [{ path: "/srv/embarque", mode: "0777", owner: "embarque", group: "embarque" }],
  files: {
    "/srv/embarque/vagas.txt": "40\n",
    [`${FERRAMENTAS}/pasta.sh`]: `#!/bin/bash
set -euo pipefail
[ -d /srv/embarque ] || sudo mkdir /srv/embarque
`,
  },
};

const AVISOS: ShellSetup = {
  cwd: "/home/ana/balsa/avisos",
  dirs: [{ path: "/home/ana/balsa/avisos/enviados", owner: "ana", group: "ana" }],
  files: {
    "/home/ana/balsa/avisos/enviar.sh": {
      mode: "0755",
      content: `#!/bin/bash
# finge o envio: cada mensagem que sai vira uma linha em saiu.txt
echo "$1" >> /home/ana/balsa/avisos/saiu.txt
`,
    },
    "/home/ana/balsa/avisos/avisar.sh": {
      mode: "0755",
      content: `#!/bin/bash
# uso: ./avisar.sh NOME
set -euo pipefail
cd /home/ana/balsa/avisos || exit 1

./enviar.sh "$1"
`,
    },
  },
};

const SERVIDOR: ShellSetup = {
  cwd: FERRAMENTAS,
  files: {
    [CONF]: ORIGINAL,
    [`${FERRAMENTAS}/preparar.sh`]: `#!/bin/bash
# Garante, quantas vezes for preciso:
# - a conta embarque existe e não abre terminal
# - /srv/embarque é dela, com permissão 750
# - ${CONF} tem uma linha LIMITE=60, e as outras ficam como estão
set -euo pipefail
conf=${CONF}

`,
  },
};

/** Roda o script da pessoa, calado. */
const RODA = `bash ${FERRAMENTAS}/preparar.sh >/dev/null 2>&1`;
/** Volta ao servidor novo, seja lá o que a pessoa já fez à mão. */
const NOVO = `userdel embarque 2>/dev/null; rm -rf /srv/embarque; printf '${ORIGINAL.replaceAll("\n", "\\n")}' > ${CONF}`;
const UMA_SO = `[ "$(grep -c '^LIMITE=' ${CONF})" = 1 ] && grep -qx 'LIMITE=60' ${CONF}`;
const OUTRAS = `[ "$(grep -v '^LIMITE=' ${CONF} | tr '\\n' '|')" = '# mantido pela equipe do cais|CAIS=norte|SEM_LIMITE=nao|' ]`;
const PASTA_CERTA = `[ "$(stat -c %U:%G:%a /srv/embarque)" = embarque:embarque:750 ]`;

export const lesson: Lesson = {
  topicId: "dv-rodar-duas-vezes",
  opening:
    "Dez da noite, servidor novo do `embarque`. O script de preparação criou a conta, começou a pasta, e a conexão caiu. Você volta, aperta a seta para cima e o comando está ali, pronto para rodar de novo. O dedo para em cima do Enter. O que acontece com a conta que já existe? E com a linha que ele acrescenta na configuração da equipe do cais?",
  goal: "No fim você escreve um script que descreve como o servidor deve ficar, conserta só o que está fora do lugar, não muda nada na segunda rodada e marca o que não pode ser repetido.",
  chapters: [
    {
      id: "um-passo-ou-um-estado",
      title: "Um passo ou um estado",
      covers: ["dv-rodar-duas-vezes--passo-ou-estado"],
      blocks: [
        {
          k: "texto",
          text: "“Acrescente `LIMITE=60` ao arquivo” é um passo. “O arquivo tem uma linha `LIMITE=60`” é um estado. Na primeira rodada os dois dão no mesmo, e é por isso que a diferença passa despercebida até o dia em que alguém repete.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-vezes-o-mesmo-passo",
            kind: "prever",
            lang: "bash",
            level: "aquecimento",
            title: "Três vezes o mesmo passo",
            prompt:
              "`embarque.conf` tem duas linhas: `CAIS=norte` e `LIMITE=40`. Este script roda três vezes seguidas. O que `cat embarque.conf` mostra depois?",
            code: '#!/bin/bash\nmkdir -p dados\necho "LIMITE=60" >> embarque.conf',
            accept: ["CAIS=norte\nLIMITE=40\nLIMITE=60\nLIMITE=60\nLIMITE=60"],
            hints: ["`>>` põe no fim do arquivo e não olha o que já está lá."],
            explain:
              "Quatro linhas `LIMITE=`, e o serviço ainda funciona, porque para muitos programas vale a última. O estrago vem depois: a equipe do cais acha a primeira, troca para 50 e não entende por que nada mudou. O `mkdir -p`, ao lado, rodou três vezes sem deixar rastro.",
          },
        },
        {
          k: "texto",
          text: "Quando uma operação pode ser repetida e o resultado é o mesmo de uma vez só, ela se chama idempotente. A palavra é feia e aparece em toda documentação daqui em diante. Um bom hábito é escrever a frase do estado antes do comando, em português, como comentário no topo do script. A frase diz o que tem de ser verdade no fim, e cada linha abaixo existe para garantir uma delas.",
        },
        {
          k: "tabela",
          caption: "A mesma intenção, nas duas formas",
          head: ["Passo", "Estado"],
          rows: [
            ["Crie a conta `embarque`", "A conta `embarque` existe e não abre terminal"],
            ["Crie a pasta `/srv/embarque`", "A pasta é da conta `embarque`, com permissão 750"],
            ["Acrescente `LIMITE=60`", "Há uma linha `LIMITE=`, e ela diz 60"],
          ],
        },
        {
          k: "texto",
          text: "Repare que as frases da direita dizem mais. A do meio fala de dono e permissão, coisas que o passo da esquerda nem menciona. É nesse pedaço a mais que moram os problemas que o script deveria consertar.",
        },
        {
          k: "texto",
          text: "E você vai repetir, mesmo sem planejar. A conexão cai no meio. O segundo servidor precisa ficar igual ao primeiro. Um colega não sabe se o script já rodou e roda para garantir. Alguém muda uma permissão às três da manhã para apagar um incêndio e esquece de voltar. Nos quatro casos, a resposta que você quer dar é a mesma: rode de novo.",
        },
      ],
    },
    {
      id: "confira-e-so-entao-mexa",
      title: "Confira, e só então mexa",
      covers: ["dv-rodar-duas-vezes--conferir-antes", "dv-rodar-duas-vezes--corrigir-o-que-saiu"],
      blocks: [
        {
          k: "texto",
          text: "A forma é sempre a mesma: já está certo? Então não mexa. Para a conta, `id embarque` responde 0 se ela existe. O `||` só chama o `useradd` quando a resposta é outra.",
        },
        {
          k: "codigo",
          lang: "bash",
          code: "id embarque > /dev/null 2>&1 ||\n  sudo useradd --system --shell /usr/sbin/nologin embarque",
          notes: [
            { from: 1, text: "Pergunta e joga fora o que apareceria na tela." },
            { from: 2, text: "Conta de programa, sem terminal. Só roda se a pergunta falhou." },
          ],
        },
        {
          k: "texto",
          text: "Alguns comandos já trazem a conferência dentro. `mkdir -p` não reclama da pasta que existe, e `systemctl enable` aceita repetição. `useradd` termina com erro na segunda vez, e com `set -e` o script para ali.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Calar o erro com `|| true`",
          text: "`sudo useradd embarque || true` faz a segunda rodada passar, e faz passar também tudo o que der errado de verdade: nome inválido, disco cheio, falta de permissão. O script segue sem a conta e quebra três linhas depois, num lugar que não tem nada a ver. Pergunte antes, em vez de ignorar depois.",
        },
        {
          k: "terminal",
          title: "Existir não é estar certo",
          lines: [
            { cmd: "sudo mkdir -p /srv/embarque" },
            { cmd: "sudo chmod 777 /srv/embarque" },
            { cmd: "sudo mkdir -p /srv/embarque" },
            { cmd: "stat -c '%U %a' /srv/embarque" },
            { out: "root 777" },
          ],
        },
        {
          k: "texto",
          text: "No `stat`, `%U` mostra o dono, `%G` o grupo e `%a` a permissão em números. Alguém abriu a pasta para todos, o script rodou de novo, terminou bem e deixou tudo como estava. “Se não existe, cria” cobre um caso de três: não existe, existe certo e existe errado. `sudo install -d` cobre os três quando você diz dono, grupo e permissão: cria se faltar, conserta se estiver torto e, se já estiver certo, não muda nada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-pasta-que-abriram",
            kind: "terminal",
            level: "pratica",
            title: "A pasta que abriram",
            prompt:
              "`/srv/embarque` existe, com um arquivo do serviço dentro, e alguém deixou a permissão em 777. O script `pasta.sh`, nesta pasta, não conserta. Edite-o com `nano pasta.sh` para garantir: a pasta existe, é da conta e do grupo `embarque`, e tem permissão 750. A conta já foi criada. Depois rode `bash pasta.sh`. Os testes também rodam o seu script num servidor sem a pasta.",
            setup: PASTA_ABERTA,
            goals: [
              {
                name: "a pasta está certa agora: de `embarque`, com 750",
                hint: "Editou? Falta rodar: `bash pasta.sh`. Veja com `ls -ld /srv/embarque`.",
                check: PASTA_CERTA,
              },
              {
                name: "o arquivo que estava dentro continua lá",
                hint: "Apagar e criar de novo deixa a pasta certa e o serviço sem os dados. Use Recomeçar.",
                check: `grep -qx 40 /srv/embarque/vagas.txt && bash ${FERRAMENTAS}/pasta.sh >/dev/null 2>&1; grep -qx 40 /srv/embarque/vagas.txt`,
              },
              {
                name: "o script conserta dono e permissão quando alguém mexe",
                hint: "O conserto precisa estar no arquivo, e não só no que você digitou.",
                check: `chown root:root /srv/embarque; chmod 777 /srv/embarque; bash ${FERRAMENTAS}/pasta.sh >/dev/null 2>&1 && ${PASTA_CERTA}`,
              },
              {
                name: "num servidor sem a pasta, o script a cria do mesmo jeito",
                check: `rm -r /srv/embarque; bash ${FERRAMENTAS}/pasta.sh >/dev/null 2>&1 && ${PASTA_CERTA}`,
              },
              {
                name: "a segunda rodada termina bem",
                check: `bash ${FERRAMENTAS}/pasta.sh >/dev/null 2>&1; bash ${FERRAMENTAS}/pasta.sh >/dev/null 2>&1 && ${PASTA_CERTA}`,
              },
            ],
            solution: [
              "cat > pasta.sh <<'FIM'\n#!/bin/bash\nset -euo pipefail\nsudo install -d -o embarque -g embarque -m 750 /srv/embarque\nFIM",
              "bash pasta.sh",
              "ls -ld /srv/embarque",
            ],
            hints: [
              "Uma linha basta, no lugar da que testa com `[ -d ... ]`.",
              "`install -d` cria pasta. As opções são `-o` para o dono, `-g` para o grupo e `-m` para a permissão.",
              "`sudo install -d -o embarque -g embarque -m 750 /srv/embarque`.",
            ],
            explain:
              "Os testes estragaram a pasta de propósito e rodaram o seu script outra vez. Faça o mesmo com os seus: a primeira rodada prova que ele cria, e só estragar prova que ele conserta.",
          },
        },
      ],
    },
    {
      id: "uma-linha-em-arquivo-de-dois-donos",
      title: "Uma linha num arquivo de dois donos",
      covers: ["dv-rodar-duas-vezes--uma-linha-so", "dv-rodar-duas-vezes--troca-inteira"],
      blocks: [
        {
          k: "texto",
          text: "Se `/etc/balsa/embarque.conf` fosse só seu, escrever o arquivo inteiro a cada rodada seria até melhor: não sobraria linha velha. Mas a equipe do cais também mora ali. Gravar por cima apagaria o que ela mudou ontem, e a sua automação repetiria isso toda noite. Cuide só da sua linha.",
        },
        {
          k: "lista",
          items: [
            "A linha `LIMITE=60` já está lá, uma vez: não mexa.",
            "Existe com outro valor: `sudo sed -i 's/^LIMITE=.*/LIMITE=60/'` troca só ela. O `^` quer dizer começo da linha. Sem ele, `SEM_LIMITE=nao` também seria trocada.",
            "Não existe: ela entra no fim, com `sudo tee -a`.",
          ],
        },
        {
          k: "texto",
          text: "Dois acidentes escapam dessa lista. Um: a última linha do arquivo foi salva sem a quebra no fim, e o `tee -a` cola a sua nela, produzindo `CAIS=norteLIMITE=60`. Rode antes `sudo sed -i '$a\\' arquivo`, que acrescenta a quebra só se ela faltar. Outro: já existem duas linhas `LIMITE=`. Conte com `grep -c '^LIMITE='` e, se houver mais de uma, apague todas com `sed -i '/^LIMITE=/d'` e escreva uma. Faça a conta dentro do teste, como em `if [ \"$(grep -c '^LIMITE=' \"$conf\")\" -ne 1 ]`. Guardada antes, com `n=$(grep -c ...)`, a conta que dá zero encerra o script, calado: o `grep` sai com 1 quando não acha nada, e o `set -e` obedece.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "so-a-minha-linha",
            kind: "lacunas",
            lang: "bash",
            level: "pratica",
            title: "Só a minha linha",
            prompt:
              "Complete os comandos que cuidam da linha `VAGAS=` num arquivo que tem também `SEM_VAGAS=`, de outra equipe. O comentário acima de cada um diz o que ele precisa fazer.",
            template:
              "# quantas linhas começam com VAGAS=\ngrep {{1}} '{{2}}VAGAS=' cais.conf\n\n# troca o valor, qualquer que seja ele\nsudo sed -i 's/^VAGAS={{3}}/VAGAS=40/' cais.conf\n\n# acrescenta no fim, sem apagar o resto\necho \"VAGAS=40\" | sudo tee {{4}} cais.conf",
            blanks: [
              { accept: ["-c", "--count"] },
              { accept: ["^"] },
              { accept: [".*", ".*$"] },
              { accept: ["-a", "--append"] },
            ],
            hints: [
              "Contar em inglês é `count`, e acrescentar é `append`. As opções são as iniciais.",
              "Um sinal prende o molde ao começo da linha. Outros dois, juntos, valem por qualquer texto até o fim.",
            ],
            explain:
              "Esqueça o `-a` do `tee` e o arquivo inteiro vira uma linha só. É o erro mais caro desta aula, e ele não avisa. Antes de testar no arquivo verdadeiro, faça uma cópia e teste nela.",
          },
        },
        {
          k: "texto",
          text: "Resta um instante perigoso. Se o serviço ler o arquivo enquanto você escreve, pode pegar metade. A saída é preparar um arquivo novo ao lado e trocar com `mv`. Dentro do mesmo disco, a troca é um ato só: quem lê encontra o antigo ou o novo, nunca o meio. O `sed -i` já faz isso por baixo. Quando você mesmo montar o arquivo, copie antes o dono e a permissão, porque o novo nasce com os seus.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "trocar-de-uma-vez",
            kind: "ordenar",
            level: "pratica",
            title: "Trocar de uma vez",
            prompt:
              "Você vai mudar três linhas do `embarque.conf`, e o serviço não pode ler um arquivo pela metade nem perder o direito de lê-lo. Ponha os comandos na ordem. Todos rodam dentro de `/etc/balsa`.",
            code: true,
            items: [
              "sudo cp -p embarque.conf novo.conf",
              "sudo nano novo.conf",
              "diff embarque.conf novo.conf",
              "sudo mv novo.conf embarque.conf",
              "sudo systemctl restart embarque",
            ],
            hints: [
              "`cp -p` leva junto dono, permissão e hora. A edição acontece na cópia.",
              "O `diff` mostra o que vai mudar. Depois da troca, ele não teria com o que comparar.",
            ],
            explain:
              "Se algo der errado até o `diff`, o serviço nem ficou sabendo. A cópia fica na mesma pasta de propósito: entre discos diferentes, o `mv` vira uma cópia seguida de apagar, e o meio volta a existir.",
          },
        },
        {
          k: "texto",
          text: "Uma pergunta que evita muita briga: de quem é este arquivo? Se é do seu script, escreva inteiro e avise no topo que mudanças à mão serão perdidas. Se é de duas equipes, cada uma cuida das suas linhas, e o comentário do topo diz quem é quem. O que não funciona é cada lado achar que é o único dono.",
        },
      ],
    },
    {
      id: "a-segunda-rodada-fica-calada",
      title: "A segunda rodada fica calada",
      covers: [
        "dv-rodar-duas-vezes--segunda-rodada-vazia",
        "dv-rodar-duas-vezes--a-ideia-das-proximas-fases",
      ],
      blocks: [
        {
          k: "texto",
          text: "A prova é barata: rode duas vezes seguidas. A segunda não pode mudar nada. Para enxergar isso, faça o script escrever `mudou:` só quando mexer, e compare a hora do arquivo, em segundos, antes e depois.",
        },
        {
          k: "terminal",
          lines: [
            { cmd: "bash preparar.sh" },
            { out: "mudou: conta embarque\nmudou: pasta\nmudou: limite" },
            { cmd: "stat -c %Y /etc/balsa/embarque.conf" },
            { out: "1773153158" },
            { cmd: "bash preparar.sh" },
            { cmd: "stat -c %Y /etc/balsa/embarque.conf" },
            { out: "1773153158" },
          ],
        },
        {
          k: "texto",
          text: "O silêncio tem uso prático. Se a configuração não mudou, o serviço não precisa ser reiniciado, e ninguém perde a conexão às oito da manhã por causa de uma rodada de rotina. E, no dia em que aparecer um `mudou: pasta` sem que você tenha pedido nada, isso é notícia: alguém mexeu no servidor.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "mudou-outra-vez",
            kind: "quiz",
            level: "pratica",
            title: "Mudou, outra vez",
            prompt:
              "O script roda toda madrugada e há um mês escreve `mudou: limite`, sempre. O arquivo está certo: uma linha, `LIMITE=60`. Ninguém mais mexe nele. O que isso diz do script?",
            options: [
              {
                text: "Que ele grava sem comparar antes, e uma mudança de verdade passaria despercebida",
                correct: true,
                feedback:
                  "O aviso virou papel de parede. No dia em que alguém trocar o limite, a mensagem será igual à de ontem.",
              },
              {
                text: "Que está funcionando, porque o arquivo termina certo e é isso que importa no fim",
                correct: false,
                feedback:
                  "O fim está certo, e o caminho custa: o arquivo é regravado à toa e, se o reinício depender do aviso, o serviço cai toda noite.",
              },
              {
                text: "Que outra pessoa desfaz a linha todo dia, e o script a repõe durante a madrugada",
                correct: false,
                feedback:
                  "Seria uma ótima hipótese se o enunciado não dissesse que ninguém mexe. E repare: com este script você não teria como distinguir os dois casos.",
              },
            ],
            hints: ["Se ninguém mexe no arquivo, quantas vezes o aviso deveria aparecer?"],
            explain:
              "Um script assim não está errado no resultado, está errado no que conta. A correção é pôr o `echo` e a gravação dentro do mesmo `if`, que só entra quando a linha está diferente do que deveria.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-a-segunda-estraga",
            kind: "achar-linha",
            lang: "bash",
            level: "pratica",
            title: "O que a segunda rodada estraga",
            prompt:
              "Este script preparou o servidor sem problema na primeira vez. Marque as três linhas que atrapalham a segunda: uma faz o script parar com erro, uma suja a configuração e uma derruba quem está usando o serviço sem necessidade.",
            code: '#!/bin/bash\nset -euo pipefail\nsudo mkdir -p /srv/embarque\nsudo useradd --system embarque\nsudo chown embarque:embarque /srv/embarque\necho "PORTA=8082" | sudo tee -a /etc/balsa/embarque.conf > /dev/null\nsudo systemctl enable embarque\nsudo systemctl restart embarque',
            lines: [4, 6, 8],
            hints: [
              "Leia cada linha perguntando: e se isto já estiver feito?",
              "`enable` só garante que o serviço começa junto com a máquina. `restart` faz outra coisa.",
            ],
            explain:
              "O curioso é que a linha 4, ao parar tudo, esconde as outras duas. Quem a conserta com `|| true` ganha a linha repetida e o reinício à toa. O reinício certo mora dentro do `if` que mudou a configuração.",
          },
        },
        {
          k: "texto",
          text: "Você acabou de ver, em miniatura, a ideia das ferramentas das próximas fases. Entrega-se a elas um arquivo com o estado desejado; elas comparam com o que existe e fazem só a diferença. Umas fazem isso quando você manda. O Kubernetes repete a comparação o tempo todo, e é por isso que, lá, um ajuste feito à mão desaparece sozinho: ele não estava na frase.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "na-segunda-vez",
            kind: "associar",
            level: "pratica",
            title: "E na segunda vez?",
            prompt: "Ligue cada comando ao que acontece quando ele é repetido no mesmo servidor.",
            pairs: [
              { left: "`sudo useradd --system cais`", right: "Termina com erro, sem mudar nada" },
              {
                left: "`sudo mkdir -p /srv/cais`",
                right: "Termina bem, mesmo que a permissão esteja errada",
              },
              {
                left: "`sudo install -d -o cais -m 750 /srv/cais`",
                right: "Termina bem e repõe dono e permissão",
              },
              {
                left: "`echo PORTA=8084 >> cais.conf`",
                right: "Deixa uma linha a mais no arquivo",
              },
              {
                left: "`sudo systemctl restart cais`",
                right: "O serviço para e volta, precisando ou não",
              },
            ],
            hints: [
              "Dois terminam bem e parecem iguais. A diferença aparece quando alguém mexeu na pasta.",
              "Só um deles reclama.",
            ],
            explain:
              "O comando que reclama é o menos perigoso da lista: ele avisa. Os que terminam bem sem ter garantido nada, ou garantindo em dobro, são os que você só descobre semanas depois.",
          },
        },
      ],
    },
    {
      id: "o-que-nao-tem-volta",
      title: "O que não pode sair duas vezes",
      covers: ["dv-rodar-duas-vezes--o-que-nao-repete"],
      blocks: [
        {
          k: "texto",
          text: "Mandar o aviso de atraso ou cobrar uma passagem não deixa um estado para conferir. Repetir é mandar outra vez. O jeito é criar você mesmo o estado: uma marca com nome único para cada envio. `mkdir enviados/atraso-0603` serve bem para isso, porque criar pasta funciona para um só. Se dois scripts tentarem no mesmo instante, um consegue, o outro recebe erro.",
        },
        {
          k: "texto",
          text: "Só que `mkdir` também falha por outros motivos: a pasta `enviados` sumiu, o disco encheu. Se você tratar toda falha como “já foi enviado”, um disco cheio cala todos os avisos. Depois da falha, pergunte se a marca existe, com `[ -d enviados/atraso-0603 ]`. Se não existe, é problema de verdade, e o script sai com erro.",
        },
        {
          k: "texto",
          text: "O nome da marca é uma decisão, e não um detalhe. `atraso` sozinho calaria o atraso de amanhã. `atraso-0603-1`, com um número que cresce a cada tentativa, não impediria nada. O nome precisa ser igual quando é o mesmo aviso e diferente quando é outro: o motivo e a data costumam bastar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-aviso-so",
            kind: "terminal",
            level: "pratica",
            title: "Um aviso só",
            prompt:
              "`./avisar.sh atraso-0603` manda o aviso toda vez que roda. Edite-o com `nano avisar.sh`, no lugar da linha que chama `./enviar.sh`:\n- cada nome é enviado uma vez, com uma marca em `enviados/`, criada antes do envio;\n- repetido, não envia e termina com 0;\n- se a marca não pôde ser criada por outro motivo, não envia e termina com 1.\n`enviar.sh` finge o envio: cada mensagem vira uma linha em `saiu.txt`. Não mexa nele. Teste à vontade.",
            setup: AVISOS,
            goals: [
              {
                name: "o mesmo nome, três vezes: sai uma mensagem, e as repetidas terminam com 0",
                hint: "A marca precisa ter o nome que veio em `$1`.",
                check:
                  'cd /home/ana/balsa/avisos; rm -rf enviados saiu.txt; mkdir enviados; ./avisar.sh cais-fechado >/dev/null 2>&1; ./avisar.sh cais-fechado >/dev/null 2>&1 && ./avisar.sh cais-fechado >/dev/null 2>&1 && [ "$(cat saiu.txt)" = cais-fechado ]',
              },
              {
                name: "nomes diferentes são avisos diferentes",
                hint: "Uma marca fixa, igual para todos, cala o segundo aviso do dia.",
                check:
                  "cd /home/ana/balsa/avisos; rm -rf enviados saiu.txt; mkdir enviados; for n in atraso-0604 volta-0604 atraso-0605; do ./avisar.sh $n >/dev/null 2>&1 || exit 1; done; [ \"$(tr '\\n' ' ' < saiu.txt)\" = 'atraso-0604 volta-0604 atraso-0605 ' ]",
              },
              {
                name: "a marca fica em `enviados/`, com o nome do aviso, e já existe na hora do envio",
                hint: "Crie a marca e só depois chame `./enviar.sh`.",
                check:
                  "cd /home/ana/balsa/avisos; rm -rf enviados saiu.txt; mkdir enviados; printf '#!/bin/bash\\nls /home/ana/balsa/avisos/enviados > /home/ana/balsa/avisos/saiu.txt\\n' > enviar.sh; ./avisar.sh vento-0607 >/dev/null 2>&1; [ -e enviados/vento-0607 ] && grep -qx vento-0607 saiu.txt",
              },
              {
                name: "sem a pasta `enviados`, não envia e sai com 1",
                hint: "O `mkdir` falhou, e a marca não existe. `mkdir -p` esconderia o problema.",
                check:
                  "cd /home/ana/balsa/avisos; rm -rf enviados saiu.txt; ./avisar.sh atraso-0606 >/dev/null 2>&1; [ $? -eq 1 ] && [ ! -e saiu.txt ]",
              },
            ],
            solution: [
              'cat > avisar.sh <<\'FIM\'\n#!/bin/bash\n# uso: ./avisar.sh NOME\nset -euo pipefail\ncd /home/ana/balsa/avisos || exit 1\n\nmarca="enviados/$1"\nif mkdir "$marca" 2> /dev/null; then\n  ./enviar.sh "$1"\nelif [ -d "$marca" ]; then\n  echo "já enviado: $1"\nelse\n  echo "não consegui marcar $1; nada foi enviado" >&2\n  exit 1\nfi\nFIM',
              "./avisar.sh atraso-0603",
              "./avisar.sh atraso-0603",
              "cat saiu.txt",
            ],
            hints: [
              "São três caminhos: a marca foi criada agora; ela já existia; nenhum dos dois.",
              '`if mkdir "enviados/$1" 2> /dev/null; then` envia. `elif [ -d "enviados/$1" ]; then` avisa que já foi.',
              "No `else`, uma mensagem em `>&2` e `exit 1`.",
            ],
            explain:
              "Marcar antes tem um preço: se o script cair entre a marca e o envio, ninguém recebe aquele aviso e a próxima rodada acha que já foi. Marcar depois troca o erro: na queda, sai em dobro. Não há como zerar os dois só com o script. Para atraso de balsa, avisar duas vezes incomoda menos que não avisar; para cobrança, é o contrário. Escolha e escreva o motivo ao lado da linha.",
          },
        },
        {
          k: "pense",
          question:
            "Um aviso vai para 200 passageiros, um por um, e o script cai no número 120. Que marca deixaria você continuar do 121?",
          answer:
            "Uma por passageiro, e não uma pelo aviso inteiro: `enviados/atraso-0603/passageiro-120`. Com uma marca só, feita antes, os 80 últimos ficam sem aviso; feita no fim, os 120 primeiros recebem de novo. O tamanho da marca decide o tamanho do estrago quando algo cai no meio.",
        },
      ],
    },
  ],
  challenge: {
    id: "preparar-duas-vezes",
    kind: "terminal",
    level: "desafio",
    title: "Preparar, e preparar de novo",
    prompt:
      "Complete `preparar.sh`, nesta pasta, com `nano`. As frases do topo dizem como o servidor deve ficar:\n- a conta `embarque` existe e não abre terminal;\n- `/srv/embarque` é da conta e do grupo `embarque`, com permissão 750;\n- `/etc/balsa/embarque.conf` tem uma linha `LIMITE=60`, uma só, e as outras linhas ficam como estão, inclusive `SEM_LIMITE=nao`.\n\nPara cada coisa que mudar, ele escreve uma linha que começa com `mudou:`. Se nada mudou, não escreve nada. Termina sempre com 0 quando o servidor ficou certo.\n\nOs testes devolvem o servidor ao começo, rodam o seu script várias vezes e o estragam entre uma e outra, com o arquivo sem a linha, com duas e sem a quebra no fim. Rode-o quantas vezes quiser: `bash preparar.sh`.",
    setup: SERVIDOR,
    goals: [
      {
        name: "num servidor novo, cria a conta sem terminal e a pasta certa",
        hint: "`useradd` com `--system` e `--shell /usr/sbin/nologin`; `install -d` com dono, grupo e permissão.",
        check: `${NOVO}; ${RODA} && getent passwd embarque | grep -qE '(nologin|false)$' && ${PASTA_CERTA}`,
      },
      {
        name: "troca o limite por 60 e deixa as outras linhas e a permissão do arquivo como estavam",
        hint: "Confira `cat /etc/balsa/embarque.conf`: o comentário, `CAIS=norte` e `SEM_LIMITE=nao` continuam lá?",
        check: `${NOVO}; ${RODA}; ${UMA_SO} && ${OUTRAS} && [ "$(stat -c %U:%a ${CONF})" = root:644 ]`,
      },
      {
        name: "se a conexão caiu depois de criar a conta, a rodada seguinte completa o resto",
        hint: "Com `set -e`, um `useradd` de conta que existe encerra o script. Pergunte com `id` antes.",
        check: `${NOVO}; useradd --system --shell /usr/sbin/nologin embarque; ${RODA} && ${PASTA_CERTA} && ${UMA_SO}`,
      },
      {
        name: "a segunda rodada não escreve nada, não toca no arquivo e sai com 0",
        hint: "`sed -i` regrava o arquivo mesmo sem ter o que trocar. Só o chame se a linha estiver errada.",
        check: `${NOVO}; ${RODA}; a=$(stat -c %Y ${CONF}); sleep 3; s=$(bash ${FERRAMENTAS}/preparar.sh 2>&1) && [ -z "$s" ] && [ "$(stat -c %Y ${CONF})" = "$a" ] && ${UMA_SO}`,
      },
      {
        name: "conserta a permissão, o dono e o valor que alguém mudou, até `LIMITE=600`",
        hint: "`grep LIMITE=60` também acha `LIMITE=600`. Com `-x`, a linha inteira precisa ser igual.",
        check: `${NOVO}; ${RODA}; chmod 777 /srv/embarque; sed -i 's/^LIMITE=.*/LIMITE=600/' ${CONF}; ${RODA} && ${PASTA_CERTA} && ${UMA_SO} && ${OUTRAS} && chown root /srv/embarque && ${RODA} && ${PASTA_CERTA}`,
      },
      {
        name: "sem a linha `LIMITE=` e sem a quebra no fim do arquivo, acrescenta sem colar",
        hint: "`sudo sed -i '$a\\' \"$conf\"` põe a quebra que falta. Rode antes do `tee -a`. Se o script parou calado, olhe o `grep -c`: com zero linhas ele sai com 1.",
        check: `${NOVO}; printf '# mantido pela equipe do cais\\nCAIS=norte\\nSEM_LIMITE=nao' > ${CONF}; ${RODA}; ${UMA_SO} && ${OUTRAS}`,
      },
      {
        name: "com duas linhas `LIMITE=`, fica uma, mesmo que uma delas já esteja certa",
        hint: "Conte com `grep -c '^LIMITE='`. Se não for uma só, apague todas e escreva uma.",
        check: `${NOVO}; echo LIMITE=60 >> ${CONF}; ${RODA}; ${UMA_SO} && ${OUTRAS} || exit 1; printf 'LIMITE=60\\n# mantido pela equipe do cais\\nCAIS=norte\\nSEM_LIMITE=nao\\nLIMITE=50\\n' > ${CONF}; ${RODA}; ${UMA_SO} && ${OUTRAS}`,
      },
      {
        name: "avisa com `mudou:` só o que mudou",
        hint: "O `echo` mora dentro do mesmo `if` que faz a mudança.",
        check: `${NOVO}; ${RODA}; chmod 700 /srv/embarque; [ "$(bash ${FERRAMENTAS}/preparar.sh 2>/dev/null | grep -c '^mudou:')" = 1 ] || exit 1; ${NOVO}; [ "$(bash ${FERRAMENTAS}/preparar.sh 2>/dev/null | grep -c '^mudou:')" -ge 3 ]`,
      },
    ],
    solution: [
      'cat > preparar.sh <<\'FIM\'\n#!/bin/bash\n# Garante, quantas vezes for preciso:\n# - a conta embarque existe e não abre terminal\n# - /srv/embarque é dela, com permissão 750\n# - /etc/balsa/embarque.conf tem uma linha LIMITE=60, e as outras ficam como estão\nset -euo pipefail\nconf=/etc/balsa/embarque.conf\n\nif ! id embarque > /dev/null 2>&1; then\n  sudo useradd --system --shell /usr/sbin/nologin embarque\n  echo "mudou: conta embarque"\nfi\n\nif [ "$(stat -c %U:%G:%a /srv/embarque 2> /dev/null)" != embarque:embarque:750 ]; then\n  sudo install -d -o embarque -g embarque -m 750 /srv/embarque\n  echo "mudou: pasta"\nfi\n\nif [ "$(grep \'^LIMITE=\' "$conf")" != LIMITE=60 ]; then\n  sudo sed -i \'/^LIMITE=/d\' "$conf"\n  sudo sed -i \'$a\\\' "$conf"\n  echo "LIMITE=60" | sudo tee -a "$conf" > /dev/null\n  echo "mudou: limite"\nfi\nFIM',
      "bash preparar.sh",
      "bash preparar.sh",
      "cat /etc/balsa/embarque.conf",
      "ls -ld /srv/embarque",
    ],
    hints: [
      "São três blocos com a mesma forma: `if` está errado, `then` conserta e avisa, `fi`. Escreva e teste um por vez.",
      'Para a pasta, compare numa linha só: `[ "$(stat -c %U:%G:%a /srv/embarque 2> /dev/null)" != embarque:embarque:750 ]`. O `2> /dev/null` cala o erro quando ela não existe.',
      "Para o limite, `$(grep '^LIMITE=' \"$conf\")` traz todas as linhas suas. Se isso não for exatamente `LIMITE=60`, apague as que houver, garanta a quebra no fim e acrescente uma. Um caminho só resolve o valor errado, a falta e a repetição.",
    ],
    explain:
      "Agora o Enter das dez da noite não assusta. O script serve para montar o servidor, para terminar o que ficou pela metade e para descobrir se alguém mexeu nele. Ele não garante tudo, e vale escrever isso no topo: se a conta já existir com terminal aberto, ele não a conserta; se o arquivo inteiro sumir, ele para com erro, e as linhas da equipe do cais não voltam. O que não está numa frase, ninguém está cuidando.",
  },
  recap: [
    "Escreva a frase do estado antes do comando. Idempotente é o que dá no mesmo, uma ou dez vezes.",
    "Cada frase tem três situações: não existe, existe certo, existe errado. “Se não existe, cria” esquece a terceira.",
    "Em arquivo dividido, cuide só da sua linha, com `^` na frente, uma vez só, e com a quebra no fim conferida.",
    "Troque o arquivo inteiro de uma vez, com `mv` na mesma pasta e as permissões já certas.",
    "A segunda rodada não escreve nem muda nada. Reinício só quando a configuração mudou.",
    "O que não pode sair duas vezes ganha uma marca, e você escolhe se prefere repetir ou faltar.",
  ],
};
