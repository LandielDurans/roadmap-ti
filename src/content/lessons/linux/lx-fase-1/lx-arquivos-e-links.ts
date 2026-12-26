import type { Lesson } from "@/domain/lesson";

const arquivo = (content: string, owner = "ana") => ({ content, owner, group: owner });

export const lesson: Lesson = {
  topicId: "lx-arquivos-e-links",
  opening:
    "Você apaga um log de 20 GB para salvar um servidor de disco cheio. O `rm` não reclama. O `ls` confirma que o arquivo sumiu. O `df` continua mostrando 100%, e o `du`, que soma pasta por pasta, jura que não há nada grande ali. Os 20 GB existem ou não?",
  goal: "No fim você copia, move e apaga sabendo antes o que vai restar, troca a versão de um site com um atalho e devolve o espaço de um arquivo que já foi apagado.",
  chapters: [
    {
      id: "o-destino-decide",
      title: "Copiar e mover: o destino decide",
      covers: ["lx-arquivos-e-links--criar-e-copiar", "lx-arquivos-e-links--mover-e-renomear"],
      blocks: [
        {
          k: "texto",
          text: "`mkdir -p loja/fotos/2026` cria a pasta e as que faltarem no caminho. `touch lista.txt` cria um arquivo vazio, ou só atualiza a data se ele já existir. Para copiar, `cp origem destino`. Com pasta, o `cp` para e avisa:",
        },
        {
          k: "terminal",
          title: "O `cp` não entra em pasta sem você pedir",
          lines: [
            { cmd: "cp site copia" },
            { out: "cp: -r not specified; omitting directory 'site'" },
            { cmd: "cp -r site copia" },
            { cmd: "ls copia" },
            { out: "index.html" },
          ],
        },
        {
          k: "texto",
          text: "Com `-r` ele desce, mas os arquivos novos nascem com a data de agora e com você como dono. O `-a` faz a mesma descida e mantém data, permissões e atalhos como estavam; o dono, só quando quem roda é o `root`. Para cópia de segurança, use `-a`.",
        },
        {
          k: "texto",
          text: "A parte que pega todo mundo é o destino. Se `copia` não existe, vira o nome novo. Se `copia` já é uma pasta, a origem entra dentro dela. O comando é idêntico nos dois casos, e quem decide é o que já estava no disco.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-mesma-copia-duas-vezes",
            kind: "prever",
            level: "aquecimento",
            title: "A mesma cópia, duas vezes",
            prompt:
              "A pasta `copia` não existe no começo. O que o `echo` imprime? O asterisco vira a lista de nomes que há em `copia`, em ordem alfabética.",
            lang: "bash",
            code: "mkdir site\ntouch site/index.html\ncp -r site copia\ncp -r site copia\necho copia/*",
            accept: ["copia/index.html copia/site"],
            hints: [
              "Na primeira vez `copia` não existe. E na segunda?",
              "Na segunda, `copia` já é uma pasta, então `site` inteiro entra nela.",
            ],
            explain:
              "É assim que nasce a pasta `backup/site/site`. Um script de cópia que roda todo dia cai nisso no segundo dia. `cp -rT site copia` diz ao `cp` que `copia` é o nome final, exista ou não.",
          },
        },
        {
          k: "texto",
          text: "O `mv` segue a mesma regra e serve para duas coisas: renomear e mudar de pasta. Dentro do mesmo sistema de arquivos ele só troca o nome, e um arquivo de 40 GB muda de pasta na hora. Entre dois discos o nome não basta: o `mv` copia tudo e depois apaga a origem, o que demora e precisa de espaço dos dois lados.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "A barra no fim é um seguro",
          text: "`mv relatorio.csv arquivo` com a pasta `arquivo` faltando renomeia o relatório para `arquivo`, sem avisar. `mv relatorio.csv arquivo/` exige uma pasta e responde `cannot move 'relatorio.csv' to 'arquivo/': Not a directory`. Quando o destino é uma pasta, escreva a barra.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "`cp` e `mv` sobrescrevem calados",
          text: "Se já existe um arquivo com o nome do destino, ele some sem pergunta. `-i` pergunta antes de cada um. No `mv`, `-n` nunca sobrescreve: se o destino existe, a origem fica onde está.",
        },
      ],
    },
    {
      id: "o-curinga",
      title: "O asterisco some antes de o programa começar",
      covers: ["lx-arquivos-e-links--curingas", "lx-arquivos-e-links--apagar-com-seguranca"],
      blocks: [
        {
          k: "texto",
          text: "Em `rm *.csv`, o `rm` nunca vê o asterisco. O shell procura os nomes que combinam, escreve a lista no lugar e só então chama o programa. Trocar o `rm` por `echo` mostra exatamente o que ele receberia:",
        },
        {
          k: "terminal",
          title: "O que o `rm` receberia",
          lines: [
            { cmd: "ls -A" },
            { out: ".mar.csv  fev.csv  jan.csv  notas.txt" },
            { cmd: "echo rm *.csv" },
            { out: "rm fev.csv jan.csv" },
            { cmd: "echo rm *.log" },
            { out: "rm *.log" },
          ],
        },
        {
          k: "texto",
          text: "Duas surpresas. O `.mar.csv` ficou de fora: curinga ignora nome que começa com ponto. E quando nada combina, o Bash entrega o texto como você digitou. Daí vem a mensagem `cannot remove '*.log'`, que parece dizer que existe um arquivo com asterisco no nome.",
        },
        {
          k: "tabela",
          caption: "Os curingas do dia a dia",
          head: ["Escrito", "Combina com", "Exemplo"],
          rows: [
            ["`*`", "Qualquer trecho, até vazio", "`vendas-2025-*.csv`"],
            ["`?`", "Um caractere, qualquer um", "`foto-??.jpg`"],
            ["`[0-9]`", "Um caractere da lista", "`lote-[0-9].bin`"],
            [
              "`{jan,fev}`",
              "Gera os nomes, existam ou não",
              "`touch vendas-{jan,fev}.csv` cria dois arquivos",
            ],
          ],
        },
        {
          k: "texto",
          text: "O `rm` não tem lixeira nem volta. `rm arquivo` apaga arquivo, `rm -r pasta` apaga a pasta com tudo dentro, e `rmdir` só aceita pasta vazia, o que faz dele uma boa conferência. Antes de um `rm` com curinga, rode a mesma linha com `ls`. Com muitos arquivos, `rm -I` pergunta uma vez para o lote inteiro.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Um espaço a mais",
          text: "`rm -r antigos /` tem um espaço antes da barra, e para o shell são dois alvos: a pasta `antigos` e a raiz. O `rm` do GNU recusa a raiz escrita assim. Ele não recusa `/*`, porque o shell já trocou o asterisco por `/bin`, `/etc` e o resto. É também o que acontece com `rm -r $PASTA/*` quando a variável está vazia.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "linhas-que-apagam-demais",
            kind: "achar-linha",
            level: "pratica",
            title: "As linhas que apagam demais",
            prompt:
              "Estas linhas vieram de scripts de limpeza e rodam como `root`. A primeira guarda um caminho em `PASTA`, e `$PASTA` lê esse valor; variável que ninguém definiu vale vazio. Marque as linhas que, se algo der errado, apagam o que não deviam.",
            lang: "bash",
            code: 'PASTA=/srv/loja/rascunho\nls -A "$PASTA"\ncd "$PASTA"; rm -r *\nrm -I "$PASTA"/*.tmp\nrm -r $PASTAS/*\nrmdir "$PASTA"/vazia',
            lines: [3, 5],
            hints: [
              "Em cada `rm`, pergunte de que pasta sai a lista que o asterisco monta.",
              "Se o `cd` falhar, o `;` segue assim mesmo. E confira letra por letra o nome da variável nas outras linhas.",
            ],
            explain:
              "Na linha 3, se a pasta não existir, o `rm -r *` roda onde o script estava. Troque o `;` por `&&`. Na linha 5 há um `S` a mais: `$PASTAS` está vazia, sobra `/*`, e a proteção do `rm` contra a raiz não se aplica. Uma linha `set -u` no começo do script faz o Bash parar quando encontra uma variável que ninguém definiu.",
          },
        },
        {
          k: "texto",
          text: "Dois nomes difíceis. Com espaço, use aspas: `rm 'nota fiscal.pdf'`. Com traço no começo, o programa confunde com uma opção: `rm -- -teste.csv` encerra as opções, e `rm ./-teste.csv` faz o nome deixar de começar com traço.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "arrume-a-pasta-de-entrada",
            kind: "terminal",
            level: "pratica",
            title: "Arrume a pasta de entrada",
            prompt:
              "A pasta `~/entrada` juntou arquivos do ano inteiro. Rode `ls -A ~/entrada` e deixe assim:\n- os CSV de vendas de 2025 em `~/arquivo/2025`, pasta que ainda não existe;\n- nenhum arquivo `.tmp`, e sem o `-teste.csv`;\n- `nota fiscal 88.pdf` com o nome `nota-88.pdf`, na mesma pasta;\n- todo o resto onde está.",
            setup: {
              files: {
                "/home/ana/entrada/vendas-2025-01.csv": "2025-01;1840\n",
                "/home/ana/entrada/vendas-2025-02.csv": "2025-02;2210\n",
                "/home/ana/entrada/vendas-2025-11.csv": "2025-11;5075\n",
                "/home/ana/entrada/vendas-2025-resumo.txt": "Novembro foi o melhor mês.\n",
                "/home/ana/entrada/vendas-2026-01.csv": "2026-01;1990\n",
                "/home/ana/entrada/vendas-2026-02.csv": "2026-02;2305\n",
                "/home/ana/entrada/-teste.csv": "teste\n",
                "/home/ana/entrada/importacao-1.tmp": "",
                "/home/ana/entrada/importacao-2.tmp": "",
                "/home/ana/entrada/.importado": "2026-03-09\n",
                "/home/ana/entrada/nota fiscal 88.pdf": "%PDF-1.4 nota 88\n",
              },
            },
            goals: [
              {
                name: "Só os três CSV de 2025 estão em `~/arquivo/2025`",
                check:
                  '[ "$(cat /home/ana/arquivo/2025/vendas-2025-{01,02,11}.csv)" = "$(printf "2025-01;1840\\n2025-02;2210\\n2025-11;5075")" ] && [ "$(ls -A /home/ana/arquivo/2025 | wc -l)" = 3 ] && [ -z "$(ls /home/ana/entrada | grep "2025.*csv")" ]',
                hint: "`mkdir -p` cria as duas pastas de uma vez. Confira o curinga com `ls` antes do `mv`: ele pega só os CSV?",
              },
              {
                name: "Não sobrou `.tmp` nem `-teste.csv`",
                check:
                  "[ -d /home/ana/entrada ] && [ -z \"$(find /home/ana/entrada /home/ana/arquivo -name '*.tmp' -o -name '-teste.csv')\" ]",
                hint: "`ls -A ~/entrada` mostra o que sobrou. Se o `rm` respondeu `invalid option`, o nome com traço foi lido como opção.",
              },
              {
                name: "A nota se chama `nota-88.pdf` e tem o mesmo conteúdo",
                check:
                  "grep -q 'nota 88' /home/ana/entrada/nota-88.pdf && [ ! -e '/home/ana/entrada/nota fiscal 88.pdf' ]",
                hint: "Sem aspas, `nota fiscal 88.pdf` são três nomes para o shell.",
              },
              {
                name: "O resto continua na pasta de entrada",
                check:
                  "cd /home/ana/entrada && grep -q 1990 vendas-2026-01.csv && grep -q 2305 vendas-2026-02.csv && grep -q Novembro vendas-2025-resumo.txt && [ -s .importado ]",
                hint: "Quatro arquivos não entram em nenhum pedido: os dois CSV de 2026, o resumo de 2025 e um oculto.",
              },
            ],
            solution: [
              "mkdir -p ~/arquivo/2025",
              "cd ~/entrada",
              "ls vendas-2025-*.csv",
              "mv vendas-2025-*.csv ~/arquivo/2025/",
              "rm *.tmp ./-teste.csv",
              "mv 'nota fiscal 88.pdf' nota-88.pdf",
            ],
            hints: [
              "Entre na pasta com `cd ~/entrada` e teste cada curinga com `ls` antes de usar com `mv` ou `rm`.",
              "`vendas-2025-*` pega também o resumo. Termine o curinga em `.csv`.",
              "Para o nome com traço, `./-teste.csv`. Para o nome com espaço, aspas.",
            ],
            explain:
              "O `ls` com o mesmo curinga custa dois segundos e mostra a lista exata que o `rm` ou o `mv` vai receber. Num servidor de verdade, essa é a única conferência que existe entre você e a perda.",
          },
        },
      ],
    },
    {
      id: "nome-inode-blocos",
      title: "Nome, inode e blocos",
      covers: ["lx-arquivos-e-links--inodes", "lx-arquivos-e-links--tipo-e-datas"],
      blocks: [
        {
          k: "texto",
          text: "O que você chama de arquivo são três peças. Os blocos guardam o conteúdo. O inode é a ficha: dono, permissões, tamanho, datas e onde estão os blocos. E o nome mora na pasta, que é só uma tabela ligando cada nome ao número de um inode. A ficha não sabe como o arquivo se chama.",
        },
        {
          k: "terminal",
          title: "A ficha de um arquivo",
          lines: [
            { cmd: "ls -i precos.csv" },
            { out: "993 precos.csv" },
            { cmd: "stat precos.csv" },
            {
              out: "  File: precos.csv\n  Size: 19        \tBlocks: 8          IO Block: 4096   regular file\nDevice: 8,2\tInode: 993         Links: 1\nAccess: (0664/-rw-rw-r--)  Uid: ( 1000/     ana)   Gid: ( 1000/     ana)\nAccess: 2026-03-10 14:32:17.464000000 +0000\nModify: 2026-03-10 14:32:14.391000000 +0000\nChange: 2026-03-10 14:32:16.360000000 +0000\n Birth: 2026-03-10 14:32:14.391000000 +0000",
            },
          ],
        },
        {
          k: "tabela",
          caption: "As três datas que se confundem",
          head: ["No `stat`", "Muda quando", "Dá para escolher?"],
          rows: [
            [
              "`Access` (atime)",
              "Alguém lê o conteúdo, embora nem toda leitura seja anotada",
              "Sim, com `touch -d`",
            ],
            ["`Modify` (mtime)", "O conteúdo muda. É a data do `ls -l`", "Sim, com `touch -d`"],
            [
              "`Change` (ctime)",
              "A ficha muda: conteúdo, dono, permissão, nome a mais",
              "Não. Fica sempre a hora real",
            ],
          ],
        },
        {
          k: "texto",
          text: "Essa última linha ajuda em investigação. Um arquivo com `Modify` de 2019 e `Change` de ontem foi copiado com `cp -a`, teve a data ajustada ou mudou de dono ontem.",
        },
        {
          k: "texto",
          text: "A ficha também não diz que tipo de conteúdo há nos blocos, e a extensão é só parte do nome. O `file` abre o começo do arquivo e responde pelo conteúdo: `file relatorio.txt` pode dizer `PNG image data`.",
        },
        {
          k: "texto",
          text: "O disco pode acabar de dois jeitos. Faltam blocos, que o `df -h` mostra, ou faltam fichas, que o `df -i` mostra. No ext4 a quantidade de inodes é decidida quando o sistema de arquivos é criado. Uma pasta com milhões de arquivinhos de sessão gasta todas, e aí criar um arquivo vazio responde `No space left on device` com 40 GB livres.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-comando-responde",
            kind: "associar",
            level: "aquecimento",
            title: "Que comando responde?",
            prompt:
              "Ligue cada situação ao primeiro comando que você rodaria para entender o que houve.",
            pairs: [
              {
                left: "`No space left on device`, mas o `df -h` mostra 40 GB livres",
                right: "`df -i`",
              },
              {
                left: "O `foto.jpg` que chegou por e-mail não abre em programa nenhum",
                right: "`file foto.jpg`",
              },
              {
                left: "Você quer saber se o dono do arquivo foi trocado hoje",
                right: "`stat foto.jpg`",
              },
              {
                left: "Dois nomes na pasta, e a suspeita de que são o mesmo arquivo",
                right: "`ls -i`",
              },
              { left: "O alarme avisou que o disco passou de 90%", right: "`df -h`" },
            ],
            hints: [
              "Um dos comandos conta blocos, outro conta fichas.",
              "Trocar o dono muda a ficha, e só um comando mostra a data dessa mudança.",
            ],
            explain:
              "Se dois nomes têm o mesmo número no `ls -i`, no mesmo sistema de arquivos, são o mesmo arquivo. É o assunto do próximo capítulo.",
          },
        },
      ],
    },
    {
      id: "outro-nome",
      title: "Dois jeitos de ter outro nome",
      covers: ["lx-arquivos-e-links--link-fisico-e-simbolico"],
      blocks: [
        {
          k: "texto",
          text: "Se o nome é só uma linha na tabela da pasta, nada impede duas linhas com o mesmo inode. `ln` cria a segunda: é o link físico. Já `ln -s` cria um arquivo pequeno, com inode próprio, que guarda um caminho escrito: é o link simbólico.",
        },
        {
          k: "terminal",
          title: "Três nomes, dois inodes",
          lines: [
            { cmd: "ln precos.csv ofertas.csv" },
            { cmd: "ln -s precos.csv atalho.csv" },
            { cmd: "ls -li *.csv" },
            {
              out: "994 lrwxrwxrwx 1 ana ana 10 Mar 10 14:32 atalho.csv -> precos.csv\n993 -rw-rw-r-- 2 ana ana 19 Mar 10 14:32 ofertas.csv\n993 -rw-rw-r-- 2 ana ana 19 Mar 10 14:32 precos.csv",
            },
          ],
        },
        {
          k: "diagrama",
          caption: "O físico leva ao inode; o simbólico leva a um nome",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "atalho", label: "atalho.csv", hint: "simbólico" },
              { id: "precos", label: "precos.csv", hint: "nome" },
              { id: "ofertas", label: "ofertas.csv", hint: "nome" },
              { id: "inode", label: "inode 993", hint: "2 nomes", accent: true },
              { id: "blocos", label: "blocos", hint: "o conteúdo" },
            ],
            edges: [
              { from: "atalho", to: "precos", label: "caminho" },
              { from: "precos", to: "inode" },
              { from: "ofertas", to: "inode" },
              { from: "inode", to: "blocos" },
            ],
          },
        },
        {
          k: "pense",
          question:
            "Você roda `rm precos.csv`. O que respondem `cat ofertas.csv` e `cat atalho.csv`?",
          answer:
            "`ofertas.csv` mostra o conteúdo inteiro: o `rm` tirou um nome, e o inode ainda tem outro. `atalho.csv` responde `No such file or directory`, porque o caminho que ele guarda não leva a lugar nenhum. Se alguém criar outro `precos.csv`, o atalho volta a abrir, com o conteúdo novo.",
        },
        {
          k: "tabela",
          caption: "Qual usar",
          head: ["A diferença", "Físico, `ln`", "Simbólico, `ln -s`"],
          rows: [
            ["Apagar o original", "O conteúdo fica", "O atalho quebra"],
            ["Outro disco", "Não: `Invalid cross-device link`", "Sim"],
            ["Pasta", "Não: `hard link not allowed for directory`", "Sim"],
            ["Aparece no `ls -l`", "Só pelo número maior que 1", "Com a seta e o destino"],
          ],
        },
        {
          k: "texto",
          text: "O físico compensa em cópias diárias. `cp -al ontem hoje` cria a pasta de hoje inteira só com nomes novos para os mesmos inodes. Um arquivo que não mudou em um mês aparece em trinta pastas e ocupa espaço uma vez. Ferramentas de backup fazem isso para você, e agora você sabe por que apagar a pasta mais antiga não estraga as outras.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "antes-de-editar",
            kind: "quiz",
            level: "aquecimento",
            title: "Antes de editar",
            prompt:
              "O site lê `precos.csv` o tempo todo. Você vai editar esse arquivo e quer poder voltar ao que estava. Qual comando, rodado antes, garante isso?",
            options: [
              {
                text: "`ln precos.csv precos.antes`",
                correct: false,
                feedback:
                  "São dois nomes do mesmo inode. Quando um programa grava no arquivo, `precos.antes` muda junto.",
              },
              {
                text: "`ln -s precos.csv precos.antes`",
                correct: false,
                feedback:
                  "O atalho só guarda o caminho. Ele mostra o arquivo como está agora, e não como era.",
              },
              {
                text: "`cp -a precos.csv precos.antes`",
                correct: true,
                feedback:
                  "Inode novo e blocos novos, com data e permissões iguais às do original. Para voltar, copie de novo no sentido contrário.",
              },
              {
                text: "`mv precos.csv precos.antes`",
                correct: false,
                feedback:
                  "O conteúdo antigo está salvo, mas o nome que o site procura deixou de existir. Ele falha até você terminar.",
              },
            ],
            hints: [
              "Para voltar no tempo, os bytes antigos precisam existir em outro lugar do disco.",
              "Conte os inodes depois de cada comando. Só um deles cria uma segunda cópia do conteúdo e mantém o nome original.",
            ],
            explain:
              "Link não é cópia de segurança. Ele economiza espaço justamente porque não duplica nada, então também não guarda nada do passado.",
          },
        },
        {
          k: "texto",
          text: "O simbólico brilha ao trocar de versão. O site lê sempre `atual`, que é um atalho para `versoes/2.3`. Publicar a 2.4 é trocar o atalho, e voltar é trocar de novo. Dois tropeços esperam aqui.",
        },
        {
          k: "lista",
          items: [
            "O caminho guardado conta a partir da pasta do atalho, e não de onde você está. De dentro de `versoes/2.4`, a pasta `comum` fica em `../../comum`. Na dúvida, escreva o caminho absoluto.",
            "Se `atual` já existe e leva a uma pasta, `ln -s versoes/2.4 atual` cria o atalho novo dentro dela, sem aviso. `ln -sfn versoes/2.4 atual` substitui: `-f` tira o que havia e `-n` trata o atalho como atalho.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "publique-a-versao-nova",
            kind: "terminal",
            level: "pratica",
            title: "Publique a 2.4 com dois atalhos",
            prompt:
              "O site é servido de `/srv/loja/atual`, que hoje é uma pasta copiada da 2.3. Troque a cópia por atalhos:\n- `atual` vira um link simbólico para `/srv/loja/versoes/2.4`;\n- dentro da 2.4, `config.ini` é um link simbólico para `/srv/loja/comum/config.ini`, o mesmo arquivo para todas as versões;\n- `versoes/2.3` fica como está, para você poder voltar.\nA pasta `atual` de hoje pode ser apagada: a 2.3 tem tudo o que há nela. No fim, `cat /srv/loja/atual/config.ini` prova que a corrente inteira funciona.",
            setup: {
              cwd: "/srv/loja",
              dirs: [
                { path: "/srv/loja", owner: "ana", group: "ana" },
                { path: "/srv/loja/comum", owner: "ana", group: "ana" },
                { path: "/srv/loja/versoes", owner: "ana", group: "ana" },
                { path: "/srv/loja/versoes/2.3", owner: "ana", group: "ana" },
                { path: "/srv/loja/versoes/2.4", owner: "ana", group: "ana" },
                { path: "/srv/loja/atual", owner: "ana", group: "ana" },
              ],
              files: {
                "/srv/loja/comum/config.ini": arquivo("[banco]\nservidor = 127.0.0.1\n"),
                "/srv/loja/versoes/2.3/index.html": arquivo("<h1>Loja 2.3</h1>\n"),
                "/srv/loja/versoes/2.4/index.html": arquivo("<h1>Loja 2.4</h1>\n"),
                "/srv/loja/atual/index.html": arquivo("<h1>Loja 2.3</h1>\n"),
              },
            },
            goals: [
              {
                name: "`atual` é um atalho para a 2.4",
                check:
                  '[ -L /srv/loja/atual ] && [ "$(readlink -f /srv/loja/atual)" = /srv/loja/versoes/2.4 ] && grep -q "Loja 2.4" /srv/loja/atual/index.html',
                hint: "`ls -l /srv/loja` mostra uma seta em `atual`? Se ela ainda for uma pasta, o atalho novo foi parar dentro dela.",
              },
              {
                name: "A 2.4 usa a configuração comum por um atalho",
                check:
                  '[ -L /srv/loja/versoes/2.4/config.ini ] && [ "$(readlink -f /srv/loja/versoes/2.4/config.ini)" = /srv/loja/comum/config.ini ] && grep -q servidor /srv/loja/versoes/2.4/config.ini',
                hint: "`cat /srv/loja/versoes/2.4/config.ini` abre? O caminho guardado conta a partir de `versoes/2.4`.",
              },
              {
                name: "A 2.3 continua intacta",
                check:
                  '[ "$(ls -A /srv/loja/versoes/2.3)" = index.html ] && grep -q "Loja 2.3" /srv/loja/versoes/2.3/index.html',
                hint: "`ls -A versoes/2.3` deve mostrar só `index.html`.",
              },
            ],
            solution: [
              "rm -r atual",
              "ln -s versoes/2.4 atual",
              "ln -s ../../comum/config.ini versoes/2.4/config.ini",
              "cat atual/config.ini",
            ],
            hints: [
              "Tire a pasta `atual` do caminho antes de criar o atalho com esse nome.",
              "`ln -s destino nome`: primeiro para onde vai, depois como se chama.",
              "Com caminho absoluto não há conta a fazer: `ln -s /srv/loja/comum/config.ini versoes/2.4/config.ini`.",
            ],
            explain:
              "Daqui para a frente, voltar para a 2.3 é `ln -sfn versoes/2.3 atual`, sem copiar nada. O atalho relativo tem uma vantagem: se `/srv/loja` mudar de lugar inteira, ele continua certo. O absoluto é mais fácil de ler e quebra na mudança.",
          },
        },
      ],
    },
    {
      id: "apagado-e-aberto",
      title: "Apagado, e ainda ocupando",
      covers: ["lx-arquivos-e-links--apagado-mas-aberto"],
      blocks: [
        {
          k: "texto",
          text: "Agora os 20 GB da abertura têm explicação. O `rm` tira um nome. O kernel só devolve os blocos quando não resta nome nenhum e também nenhum programa com o arquivo aberto. O site ainda está gravando naquele log, então o inode continua vivo, sem nome.",
        },
        {
          k: "terminal",
          title: "Um arquivo sem nome",
          lines: [
            { cmd: "tail -f p.csv > /dev/null &" },
            { out: "[1] 1435" },
            { cmd: "rm p.csv" },
            { cmd: "ls p.csv" },
            { out: "ls: cannot access 'p.csv': No such file or directory" },
            { cmd: "lsof +L1" },
            {
              out: "COMMAND  PID USER   FD   TYPE DEVICE SIZE/OFF NLINK NODE NAME\ntail    1435  ana    3r   REG    8,2       10     0  991 /home/ana/p.csv (deleted)",
            },
          ],
        },
        {
          k: "texto",
          text: "O `&` no fim deixa o `tail` rodando em segundo plano, com o arquivo aberto. O `lsof` lista arquivos abertos, e `+L1` filtra os que têm menos de um nome, ou seja, nenhum. Repare em `NLINK 0` e no `(deleted)`. A coluna `SIZE/OFF` diz quanto está preso.",
        },
        {
          k: "texto",
          text: "Isso explica a briga entre os dois comandos. O `df` pergunta ao sistema de arquivos quantos blocos estão em uso, e os 20 GB estão. O `du` anda pelas pastas somando o que tem nome, e esse já não tem. Quando o `df` acusa cheio e o `du` não acha nada, procure com `sudo lsof +L1`.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "A saída é fechar o arquivo",
          text: "Reiniciar o serviço dono fecha o arquivo e devolve o espaço: `sudo systemctl restart nome`. Não precisa reiniciar a máquina. Se você pegar o log antes de apagar, `sudo truncate -s 0 acesso.log` zera o conteúdo, mantém o nome e devolve o espaço na hora. O certo a longo prazo é a rotação de logs, que avisa o programa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-espaco-que-nao-volta",
            kind: "terminal",
            level: "pratica",
            title: "O espaço que não volta",
            prompt:
              "O disco está quase cheio, e `sudo du -sh /var` não acha nada grande. Um log enorme da loja foi apagado, e um dos serviços ainda o segura. Descubra qual e devolva o espaço:\n- pelo menos 30 GB livres em `/`;\n- a loja no ar, gravando de novo em `/var/log/loja/acesso.log`;\n- o serviço `coletor` sem interrupção, porque ele está no meio de uma carga.\nCada serviço roda com uma conta própria, e a coluna `USER` do `lsof` diz de quem é.",
            setup: {
              users: [
                { name: "loja", uid: 990 },
                { name: "coletor", uid: 991 },
              ],
              dirs: [{ path: "/var/log/loja", owner: "loja", group: "adm", mode: "0755" }],
              files: {
                "/etc/systemd/system/loja.service":
                  "[Unit]\nDescription=Site da loja\n\n[Service]\nUser=loja\nExecStart=/opt/loja/iniciar.sh\n\n[Install]\nWantedBy=multi-user.target\n",
                "/opt/loja/iniciar.sh": {
                  mode: "0755",
                  content:
                    "#!/bin/bash\nexec >> /var/log/loja/acesso.log\necho \"loja no ar\"\n# não deixa na pasta log com mais de 1 GB\nfind /var/log/loja -name '*.log' -size +1G -delete\nexec sleep infinity\n",
                },
                "/var/log/loja/acesso.log": {
                  content: "@tamanho:29G\n2026-03-10 09:13:02 compra 4821\n",
                  owner: "loja",
                  group: "adm",
                },
              },
              services: [
                { name: "loja", active: true, enabled: true },
                { name: "coletor", active: true, enabled: true },
              ],
              processes: [
                { pid: 2400, user: "coletor", command: "/opt/coletor/bin/coletor --carga" },
              ],
            },
            goals: [
              {
                name: "Há pelo menos 30 GB livres em `/`",
                check: '[ "$(df --output=avail -BG / | tail -n 1 | tr -dc 0-9)" -ge 30 ]',
                hint: "`sudo lsof +L1` mostra o arquivo sem nome e quem o segura. O espaço volta quando ele fecha.",
              },
              {
                name: "A loja está no ar e grava no log com nome",
                check:
                  'systemctl is-active -q loja && p=$(systemctl show -p MainPID --value loja) && [ "$(readlink /proc/$p/fd/1)" = /var/log/loja/acesso.log ]',
                hint: "`systemctl status loja` diz se ela voltou. `ls -l /var/log/loja` mostra o log novo.",
              },
              {
                name: "O coletor não foi interrompido",
                check: 'kill -0 2400 && [ "$(ps -o user= -p 2400 | tr -d " ")" = coletor ]',
                hint: "O coletor caiu e perdeu a carga. Use o botão de recomeçar e mexa só no serviço dono do log.",
              },
            ],
            solution: ["df -h /", "sudo lsof +L1", "sudo systemctl restart loja", "df -h /"],
            hints: [
              "O `du` só soma o que tem nome. Procure arquivo aberto sem nome, com `sudo`, para ver os processos dos outros.",
              "O `lsof` mostra a conta `loja`. Reinicie o serviço com esse nome.",
            ],
            explain:
              "Fechar bastou, e o processo novo abriu um log vazio. O script da loja apaga o próprio log ao subir, com o arquivo já aberto: vai acontecer de novo. O conserto de verdade é trocar essa linha pela rotação de logs, assunto de uma aula mais adiante.",
          },
        },
      ],
    },
    {
      id: "dd",
      title: "O `dd` não pergunta nada",
      covers: ["lx-arquivos-e-links--dd-com-cuidado"],
      blocks: [
        {
          k: "texto",
          text: "O `cp` trabalha com arquivos. O `dd` trabalha com bytes crus: lê de `if=`, grava em `of=`, em porções de `bs=`, quantas vezes `count=` mandar. Isso o torna útil onde não há arquivo, como o começo de um disco ou um pendrive inteiro.",
        },
        {
          k: "terminal",
          title: "50 blocos de 4 MiB",
          lines: [
            { cmd: "dd if=/dev/zero of=teste.bin bs=4M count=50" },
            {
              out: "50+0 records in\n50+0 records out\n209715200 bytes (210 MB, 200 MiB) copied, 0.110376 s, 1.9 GB/s",
            },
          ],
        },
        {
          k: "texto",
          text: "Ele também não sabe o que está destruindo. `of=/dev/sda` grava por cima do disco do sistema sem pergunta e sem erro. Trocar `if` por `of`, ou `sdb` por `sdc`, custa o disco inteiro. Antes de cada uso, rode `lsblk` e reconheça o alvo pelo tamanho e pelo ponto de montagem, já que a letra pode mudar entre um dia e outro.",
        },
        {
          k: "texto",
          text: "Para gravar uma imagem de instalação, o alvo é o pendrive inteiro, `/dev/sdc`, e não a partição `/dev/sdc1`: a imagem traz a própria tabela de partições. Desmonte o pendrive antes. `status=progress` mostra o andamento, e `conv=fsync` só devolve o prompt quando os bytes chegaram de fato ao pendrive.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-e-o-pendrive",
            kind: "lacunas",
            level: "pratica",
            title: "Qual deles é o pendrive?",
            prompt:
              "A saída do `lsblk` está nos comentários. Complete os dois comandos: o primeiro grava `ubuntu.iso`, que está na pasta atual, no pendrive de 16 GB; o segundo cria um arquivo de teste com 200 MiB de zeros.",
            lang: "bash",
            template:
              "# NAME    SIZE TYPE MOUNTPOINTS\n# sda      40G disk\n# └─sda2   40G part /\n# sdb       2T disk\n# └─sdb1    2T part /backup\n# sdc    14.9G disk\n# └─sdc1 14.9G part\n\nsudo dd if={{1}} of={{2}} bs=4M conv=fsync status=progress\n\ndd if={{3}} of=teste.bin bs=4M count={{4}}",
            blanks: [
              { accept: ["ubuntu.iso", "./ubuntu.iso"] },
              { accept: ["/dev/sdc"] },
              { accept: ["/dev/zero"] },
              { accept: ["50"] },
            ],
            hints: [
              "`if` é a entrada, de onde se lê. `of` é a saída, onde se grava.",
              "Um pendrive de 16 GB aparece com 14.9G porque o fabricante conta de mil em mil e o `lsblk`, de 1024 em 1024.",
              "O alvo é o disco inteiro, sem número no fim. E 200 dividido por 4 dá a quantidade de blocos.",
            ],
            explain:
              "Leia a linha em voz alta antes de apertar Enter: entra a imagem, sai no `sdc`, que tem 14.9G e não está montado. Se uma das três partes não bater com o `lsblk`, pare. O `/backup` está a uma letra de distância.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-que-sobrou-na-guarda",
    kind: "prever",
    level: "desafio",
    title: "O que sobrou na pasta guarda?",
    prompt:
      "Desenhe os nomes e os inodes num papel e acompanhe linha a linha. Seis comandos imprimem alguma coisa. Escreva a saída completa, na ordem em que apareceria na tela. O `stat -c %h` imprime quantos nomes o inode tem.",
    lang: "bash",
    code: "mkdir docs guarda\necho v1 > docs/plano.txt\nln docs/plano.txt guarda/fisico.txt\nln -s ../docs/plano.txt guarda/atalho.txt\ncp docs/plano.txt guarda/copia.txt\necho v2 >> docs/plano.txt\nstat -c %h docs/plano.txt\nmv docs/plano.txt docs/velho.txt\necho v3 > docs/plano.txt\ncat guarda/fisico.txt\ncat guarda/atalho.txt\ncat guarda/copia.txt\nrm docs/*.txt\nstat -c %h guarda/fisico.txt\necho guarda/[ac]*.txt",
    accept: ["2\nv1\nv2\nv3\nv1\n1\nguarda/atalho.txt guarda/copia.txt"],
    hints: [
      "Comece pelos inodes. Depois do `cp` há três: o do plano, com dois nomes, o do atalho e o da cópia.",
      "O `mv` leva o nome e deixa o inode em paz. O `echo v3` cria um inode novo com o nome antigo, e é esse nome que o atalho guarda.",
      "O `rm` apaga dois nomes em `docs`: o do inode antigo, que ainda tem `fisico.txt`, e o do novo. O curinga do último comando só olha nomes, então o atalho quebrado também aparece.",
    ],
    explain:
      "O físico seguiu o inode: ficou com `v1` e `v2`, mesmo depois de o nome original mudar e sumir. O simbólico seguiu o nome: mostrou `v3`, e terminou quebrado. A cópia parou em `v1`. Quando você consegue prever essas sete linhas, consegue dizer o que um script de limpeza vai deixar para trás antes de rodar.",
  },
  recap: [
    "Se o destino já é uma pasta, `cp` e `mv` põem a origem dentro dela; se não existe, ele vira o nome novo.",
    "O shell troca o curinga pela lista antes de chamar o programa. Veja a lista com `ls` ou `echo` antes do `rm`.",
    "O nome mora na pasta, a ficha é o inode, o conteúdo está nos blocos. `df -i` conta fichas, `df -h` conta blocos.",
    "Link físico segue o inode, link simbólico segue o caminho, e nenhum dos dois é cópia de segurança.",
    "Arquivo apagado e aberto ocupa espaço até o programa fechar: `sudo lsof +L1` mostra quem.",
    "No `dd`, confira `of=` com o `lsblk` antes de apertar Enter.",
  ],
};
