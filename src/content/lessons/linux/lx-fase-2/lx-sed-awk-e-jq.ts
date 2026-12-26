import type { Lesson } from "@/domain/lesson";

const LOJA = `# banco antigo: 10.0.0.5
banco=10.0.0.5
fila=10.0.0.50
porta=8080
`;
const API = `banco=10.0.0.5:5432
  reserva=10.0.0.5
cache=10.0.0.55
`;
const RELATORIO = `# origem=10.0.0.5
	# teste em 10.0.0.5:5432
origem=10.0.0.5,10.0.0.5:5433,10.0.0.7
destino=/srv/relatorios
`;
const FILA = `fila=10.0.0.50
painel=10.0.0.51
vpn=110.0.0.5
`;
const novo = (s: string) =>
  s
    .split("\n")
    .map((l) => (/^\s*#/.test(l) ? l : l.replace(/(?<!\d)10\.0\.0\.5(?!\d)/g, "10.0.0.9")))
    .join("\n");
const igual = (path: string, text: string) => `[ "$(cat ${path})" = '${text.trimEnd()}' ]`;

const ACESSO = `2026-03-10 02:10:04 10.0.0.21 GET / 200 9120
2026-03-10 02:11:33 10.0.0.40 POST /entrar 401 312
2026-03-10 02:14:51 10.0.0.8 GET /catalogo.pdf 200 804112
2026-03-10 02:31:09 10.0.0.21 GET /produtos 200 18204
2026-03-10 02:47:33 10.0.0.40 POST /entrar 401 312
2026-03-10 03:02:17 10.0.0.8 GET /produtos 500 98
2026-03-10 03:05:40 10.0.0.21 GET /produtos 200 18204
2026-03-10 03:11:02 10.0.0.40 POST /entrar 401 312
2026-03-10 03:19:58 10.0.0.21 GET / 200 9120
2026-03-10 03:26:13 10.0.0.33 GET /antiga 301 0
2026-03-10 03:44:29 10.0.0.40 POST /entrar 200 640
2026-03-10 04:01:37 10.0.0.21 GET /ajuda 404 153
2026-03-10 04:08:12 10.0.0.8 GET / 200 9120
2026-03-10 04:20:55 10.0.0.21 GET /carrinho 200 2210
`;

export const lesson: Lesson = {
  topicId: "lx-sed-awk-e-jq",
  opening:
    "O banco de dados mudou de `10.0.0.5` para `10.0.0.9`, e o endereço antigo está em trinta arquivos. Alguém roda `sed -i 's/10.0.0.5/10.0.0.9/g' *.conf` e em um segundo está tudo trocado. No segundo seguinte a fila para de responder. Ela mora em `10.0.0.50`, e agora está configurada como `10.0.0.90`. Como mudar trinta arquivos de uma vez e saber antes tudo que vai mudar?",
  goal: "No fim você troca um valor só nas linhas certas de vários arquivos, com a cópia do lado, resume um log por coluna com `awk` e monta um filtro de `jq` que tira uma tabela de um JSON.",
  chapters: [
    {
      id: "trocar-na-tela",
      title: "`sed`: trocar na tela, só onde interessa",
      covers: ["lx-sed-awk-e-jq--sed-substituir", "lx-sed-awk-e-jq--sed-enderecos"],
      blocks: [
        {
          k: "texto",
          text: "O `sed` lê linha a linha, aplica o que você pediu e escreve o resultado na saída. O arquivo não muda. Isso faz dele um ótimo lugar para errar: rode, leia, ajuste. O pedido mais comum é `s/antigo/novo/`, em que `antigo` é uma expressão regular.",
        },
        {
          k: "terminal",
          title: "A primeira troca, e o que ela leva junto",
          lines: [
            { cmd: "cat loja.conf" },
            {
              out: "# banco antigo: 10.0.0.5\nbanco=10.0.0.5\nfila=10.0.0.50\nporta=8080",
            },
            { cmd: "sed 's/10.0.0.5/10.0.0.9/' loja.conf" },
            {
              out: "# banco antigo: 10.0.0.9\nbanco=10.0.0.9\nfila=10.0.0.90\nporta=8080",
            },
          ],
        },
        {
          k: "texto",
          text: "Três linhas mudaram e só uma devia mudar. Para dizer onde agir, ponha um endereço antes do comando. Pode ser um número de linha, uma faixa ou uma expressão. `/^banco=/s/…/…/` só tenta a troca nas linhas que começam com `banco=`. Um `!` depois do endereço inverte: `/^#/!s/…/…/` vale para tudo que não é comentário.",
        },
        {
          k: "tabela",
          caption: "Endereços e comandos",
          head: ["Comando", "O que faz"],
          rows: [
            ["`sed '5d'`", "Tira a linha 5 da saída"],
            ["`sed '/^#/d'`", "Tira as linhas que começam com `#`"],
            ["`sed -n '2,4p'`", "Mostra só da 2 à 4. O `-n` cala o resto, e o `p` imprime"],
            ["`sed -n '/inicio/,/fim/p'`", "Mostra da primeira que casa até a que fecha"],
            ["`sed '$d'`", "Tira a última linha"],
            ["`sed -e '…' -e '…'`", "Aplica os dois pedidos, em ordem, a cada linha"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "onde-a-troca-pega",
            level: "aquecimento",
            title: "Onde a troca pega",
            prompt:
              "O arquivo tem três linhas: `porta=80`, `#porta=80` e `log=/var/log/80.log`. O que os três `sed` imprimem? São cinco linhas no total.",
            lang: "bash",
            code: "printf 'porta=80\\n#porta=80\\nlog=/var/log/80.log\\n' > a.conf\nsed '/^porta/s/80/8080/' a.conf\nsed -n '2p' a.conf\necho '80 80 80' | sed 's/80/81/'",
            accept: ["porta=8080\n#porta=80\nlog=/var/log/80.log\n#porta=80\n81 80 80"],
            hints: [
              "O primeiro imprime o arquivo inteiro, com a troca só onde o endereço casa. `#porta` não começa com `porta`.",
              "Sem a letra `g` no fim, o `s` troca só a primeira ocorrência de cada linha.",
            ],
            explain:
              "Esquecer o `g` é tão comum quanto pôr um endereço largo demais. O `g` vale dentro da linha: sem ele, o `sed` ainda passa por todas as linhas e troca uma vez em cada.",
          },
        },
        {
          k: "texto",
          text: "Três recursos completam o `s`. O separador pode ser outro caractere: em caminhos, `s|/var|/srv|` poupa uma floresta de barras invertidas. O `&` no lado novo repete o que casou. E com `-E`, cada par de parênteses guarda um pedaço, que volta como `\\1`, `\\2`.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Separador, repetição e pedaços",
          code: "echo 'log=/var/log/loja' | sed 's|/var/log|/srv/logs|'\necho 'porta 8080 em uso' | sed -E 's/[0-9]+/[&]/'\necho '2026-03-10' | sed -E 's/([0-9]+)-([0-9]+)-([0-9]+)/\\3\\/\\2\\/\\1/'",
          notes: [
            { from: 1, text: "Com `|` de separador, as barras do caminho são letras comuns." },
            { from: 2, text: "`&` é o `8080` inteiro." },
            { from: 3, text: "Ano, mês e dia guardados e devolvidos em outra ordem." },
          ],
          output: "log=/srv/logs/loja\nporta [8080] em uso\n10/03/2026",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "do-sobrenome-ao-nome",
            level: "pratica",
            title: "Do sobrenome ao nome",
            prompt:
              "`~/alunos.txt` veio de um sistema antigo no formato `Lima, Ana`. Grave em `~/cracha.txt` a mesma lista como `Ana Lima`, uma pessoa por linha, na mesma ordem.\n- Há sobrenomes e nomes com mais de uma palavra.\n- Quem não tem vírgula fica como está.\n- `alunos.txt` não muda.",
            setup: {
              files: {
                "/home/ana/alunos.txt":
                  "Lima, Ana\nda Silva Prado, Maria Rita\nReis, Caio\nIracema\nMelo Costa, Ivo\n",
              },
            },
            goals: [
              {
                name: "Os nomes simples foram invertidos",
                check: "f=/home/ana/cracha.txt; grep -qx 'Ana Lima' $f && grep -qx 'Caio Reis' $f",
                hint: "São dois pedaços: antes da vírgula e depois dela. Cada par de parênteses guarda um.",
              },
              {
                name: "A lista inteira está certa, na mesma ordem",
                check:
                  '[ "$(cat /home/ana/cracha.txt)" = "$(printf \'Ana Lima\\nMaria Rita da Silva Prado\\nCaio Reis\\nIracema\\nIvo Melo Costa\')" ]',
                hint: "Sobrou espaço no começo ou no fim? O espaço depois da vírgula precisa estar na expressão, fora dos parênteses.",
              },
              {
                name: "`alunos.txt` continua como veio",
                check:
                  '[ "$(cat /home/ana/alunos.txt)" = "$(printf \'Lima, Ana\\nda Silva Prado, Maria Rita\\nReis, Caio\\nIracema\\nMelo Costa, Ivo\')" ]',
                hint: "O `sed` sem `-i` só escreve na tela. Leve a saída para outro arquivo.",
              },
            ],
            solution: ["sed -E 's/^(.*), (.*)$/\\2 \\1/' alunos.txt > cracha.txt"],
            hints: [
              "Descreva a linha inteira: começo, um pedaço, vírgula e espaço, outro pedaço, fim.",
              "Com `-E`, o pedaço é `(.*)`. No lado novo, `\\2 \\1` devolve na ordem trocada.",
            ],
            explain:
              "Quem não tem vírgula não casa, e linha que não casa sai como entrou. Prender a expressão com `^` e `$` garante que o `sed` reescreve a linha toda, sem deixar sobra.",
          },
        },
      ],
    },
    {
      id: "gravar-com-volta",
      title: "Gravar em muitos arquivos, com volta",
      covers: ["lx-sed-awk-e-jq--sed-no-arquivo"],
      blocks: [
        {
          k: "texto",
          text: "Quando a saída na tela estiver certa, acrescente `-i.bak`. O `sed` grava no lugar do original e deixa ao lado uma cópia com esse final. Sem o `.bak`, o `-i` grava do mesmo jeito e não deixa volta.",
        },
        {
          k: "terminal",
          title: "Ver, gravar, comparar",
          lines: [
            { cmd: "sed '/^banco=/s/10\\.0\\.0\\.5$/10.0.0.9/' loja.conf | diff loja.conf -" },
            { out: "2c2\n< banco=10.0.0.5\n---\n> banco=10.0.0.9" },
            { cmd: "sed -i.bak '/^banco=/s/10\\.0\\.0\\.5$/10.0.0.9/' loja.conf" },
            { cmd: "ls loja*" },
            { out: "loja.conf  loja.conf.bak" },
            { cmd: "grep = loja.conf" },
            { out: "banco=10.0.0.9\nfila=10.0.0.50\nporta=8080" },
          ],
        },
        {
          k: "texto",
          text: "A primeira linha é o ensaio que faltou na abertura. O `diff` com um traço compara o arquivo com o que chega pelo pipe, então você lê só o que vai mudar. Uma mudança, na linha 2: pode gravar. O `$` depois do 5 é a cerca que protege a fila, e os `\\.` impedem o ponto de casar com outra coisa.",
        },
        {
          k: "texto",
          text: "Aqui o endereço ocupa o fim da linha, e o `^banco=` segura o começo. Quando ele pode aparecer em qualquer lugar, a cerca vai dos dois lados, porque `10.0.0.5` também está dentro de `110.0.0.5`. `\\b10\\.0\\.0\\.5\\b` resolve: `\\b` marca o ponto em que um número ou uma palavra começa ou acaba, sem gastar nenhum caractere.",
        },
        {
          k: "texto",
          text: 'E com trinta arquivos? O mesmo ensaio, em todos, dentro de um laço: `for f in *.conf; do sed \'…\' "$f" | diff -u "$f" -; done`. O `for` repete a linha para cada arquivo, e `$f` é o nome da vez. O `-u` escreve o nome do arquivo em cima de cada mudança, e o arquivo que não muda não aparece. Leu a lista inteira? Então grave em todos.',
        },
        {
          k: "texto",
          text: "Ler trinta `diff` cansa, e olho cansado aprova qualquer coisa. Depois de gravar, pergunte também pelo resultado: `grep '^banco=' *.conf` mostra numa tela só o nome de cada arquivo e o valor que ficou. Um valor diferente dos outros salta à vista. Depois, `grep '^[^#].*10\\.0\\.0\\.5$' *.conf` precisa sair vazio: seria o endereço antigo numa linha ativa.",
        },
        {
          k: "texto",
          text: "O `-i` não edita o arquivo: ele escreve outro e põe no lugar. Quase sempre dá no mesmo, menos quando o nome é um link simbólico. O link é trocado por um arquivo comum, e o destino fica como estava. A opção `--follow-symlinks` faz ele seguir até o arquivo de verdade.",
        },
        {
          k: "terminal",
          title: "O link que deixou de ser link",
          lines: [
            { cmd: "readlink atual.conf" },
            { out: "loja-v2.conf" },
            { cmd: "sed -i 's/8080/9090/' atual.conf" },
            { cmd: "readlink atual.conf || echo 'nao e mais um link'" },
            { out: "nao e mais um link" },
            { cmd: "grep porta loja-v2.conf" },
            { out: "porta=8080" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "o-banco-mudou-de-endereco",
            level: "pratica",
            title: "O banco mudou de endereço",
            prompt:
              "Refaça a troca da abertura, sem derrubar a fila. Em todos os `.conf` de `~/conf`, o endereço `10.0.0.5` vira `10.0.0.9`:\n- só nas linhas ativas; comentário, mesmo com espaço ou tab na frente, fica como está;\n- também quando vem seguido de porta ou vírgula, e quando aparece duas vezes na linha;\n- nenhum outro endereço muda.\nCada arquivo que mudar fica com uma cópia do conteúdo antigo ao lado, com `.bak` depois do nome inteiro, como `loja.conf.bak`. Ensaie na tela antes de gravar.",
            setup: {
              files: {
                "/home/ana/conf/loja.conf": LOJA,
                "/home/ana/conf/api.conf": API,
                "/home/ana/conf/relatorio.conf": RELATORIO,
                "/home/ana/conf/fila.conf": FILA,
              },
            },
            goals: [
              {
                name: "O endereço novo está em todas as linhas ativas que tinham o antigo",
                check:
                  "cd /home/ana/conf && grep -qx 'banco=10.0.0.9' loja.conf && grep -qx 'banco=10.0.0.9:5432' api.conf && grep -qx '  reserva=10.0.0.9' api.conf && grep -qx 'origem=10.0.0.9,10.0.0.9:5433,10.0.0.7' relatorio.conf",
                hint: "Falta o `10.0.0.5:5432`? O `$` só serve quando o endereço termina a linha. Falta o segundo da mesma linha? É a letra `g`. Com ela, uma cerca de parênteses dos dois lados ainda gasta a vírgula entre os dois, e o segundo escapa: `\\b` não gasta nada.",
              },
              {
                name: "A fila, o cache, o painel e a VPN não mudaram",
                check:
                  "cd /home/ana/conf && grep -qx 'fila=10.0.0.50' loja.conf && grep -qx 'cache=10.0.0.55' api.conf && grep -qx 'fila=10.0.0.50' fila.conf && grep -qx 'painel=10.0.0.51' fila.conf && grep -qx 'vpn=110.0.0.5' fila.conf",
                hint: "Nem depois do 5 nem antes do primeiro 1 pode haver outro algarismo: `110.0.0.5` também contém `10.0.0.5`. A cerca precisa existir dos dois lados.",
              },
              {
                name: "Os comentários e o resto do texto estão intactos",
                check: `cd /home/ana/conf && ${igual("loja.conf", novo(LOJA))} && ${igual("api.conf", novo(API))} && ${igual("relatorio.conf", novo(RELATORIO))}`,
                hint: "Compare com `diff -u` cada arquivo e o `.bak` dele. Há um comentário que começa com tab.",
              },
              {
                name: "Cada arquivo mudado tem a cópia antiga em `.bak`",
                check: `cd /home/ana/conf && ${igual("loja.conf.bak", LOJA)} && ${igual("api.conf.bak", API)} && ${igual("relatorio.conf.bak", RELATORIO)}`,
                hint: "Rodar o `sed -i.bak` duas vezes troca a cópia pela versão já mudada. Recomece e grave uma vez só.",
              },
            ],
            solution: [
              'for f in conf/*.conf; do sed \'/^[[:space:]]*#/!s/\\b10\\.0\\.0\\.5\\b/10.0.0.9/g\' "$f" | diff -u "$f" -; done',
              "sed -i.bak '/^[[:space:]]*#/!s/\\b10\\.0\\.0\\.5\\b/10.0.0.9/g' conf/*.conf",
            ],
            hints: [
              "Separe os dois problemas. Onde agir: em tudo que não é comentário, com `!` depois do endereço. O que trocar: `10.0.0.5` sem algarismo antes nem depois.",
              "A cerca mais curta é `\\b` dos dois lados: `\\b10\\.0\\.0\\.5\\b`. Se preferir `([^0-9]|$)`, ela gasta o caractere que vem depois, e você o devolve com `\\1`.",
              "`sed '/^[[:space:]]*#/!s/\\b10\\.0\\.0\\.5\\b/10.0.0.9/g' ~/conf/*.conf`. Leu e está certo? Acrescente `-i.bak`.",
            ],
            explain:
              "O `\\b` é do GNU `sed`, o do Linux. Em outros sistemas a cerca vai com parênteses, e aí dois endereços colados por uma vírgula pedem cuidado. Repare que as cópias `.bak` ficam na pasta de configuração: se o programa carrega tudo que há ali, mova-as para outro lugar depois de conferir.",
          },
        },
      ],
    },
    {
      id: "awk-ve-colunas",
      title: "`awk`: a linha já vem cortada",
      covers: ["lx-sed-awk-e-jq--awk-campos"],
      blocks: [
        {
          k: "texto",
          text: "O `awk` também lê linha a linha, e antes de fazer qualquer coisa ele já cortou a linha em campos. `$1` é o primeiro, `$2` o segundo, `$NF` o último e `$0` a linha toda. `NF` é a quantidade de campos e `NR` o número da linha. Lembra do `tr -s ' ' | cut -d' ' -f3`? Aqui não precisa: vários espaços seguidos contam como um, e os do começo são ignorados.",
        },
        {
          k: "terminal",
          title: "O mesmo recorte, sem ginástica",
          lines: [
            { cmd: "cut -d' ' -f3 acesso.log | sort | uniq -c | sort -rn | head -n 2" },
            { out: "      6 10.0.0.21\n      4 10.0.0.40" },
            {
              cmd: "cut -d' ' -f3 acesso.log | sort | uniq -c | sort -rn | awk 'NR <= 2 {print $2}'",
            },
            { out: "10.0.0.21\n10.0.0.40" },
            { cmd: "awk -F: '{print $1, $NF}' /etc/passwd | head -n 1" },
            { out: "root /bin/bash" },
          ],
        },
        {
          k: "texto",
          text: "O separador do `-F` pode ser uma expressão: `-F'[:,]'` corta em dois-pontos e em vírgula. Para a saída, a vírgula do `print` vira um espaço, e o `printf` dá controle total: `printf \"%-10s %6d\\n\", $1, $2` alinha o nome à esquerda em dez posições e o número à direita em seis.",
        },
        {
          k: "terminal",
          title: "Uma tabela alinhada",
          lines: [
            { cmd: "cat uso.txt" },
            { out: "web1 40\nbanco 65\nfila 7" },
            { cmd: "awk '{printf \"%-8s %4d%%\\n\", $1, $2}' uso.txt" },
            { out: "web1       40%\nbanco      65%\nfila        7%" },
          ],
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Há mais de um `awk`",
          text: "No Debian e no Ubuntu, o `awk` que vem instalado costuma ser o `mawk`. Na família Red Hat, é o `gawk`, que tem funções a mais. O que esta aula usa funciona nos dois. Se uma receita da internet reclamar de função que não existe, é provável que ela tenha sido escrita para o `gawk`.",
        },
        {
          k: "texto",
          text: "O programa vai entre aspas simples, e isso não é enfeite. Com aspas duplas, o shell troca `$1` pelo valor dele, que costuma ser vazio, e o `awk` recebe `{print }`: imprime a linha inteira. Se o seu `awk` parece ignorar o campo que você pediu, olhe as aspas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "campos-e-contagens",
            level: "aquecimento",
            title: "Campos e contagens",
            prompt:
              "A segunda linha do arquivo tem três espaços seguidos. O que o `awk` e o `cut` imprimem?",
            lang: "bash",
            code: "printf 'web1 ativo 80\\nweb2   parado 443\\n' > s.txt\nawk '{print $2, NF}' s.txt\nawk 'NR == 2 {print $NF}' s.txt\ncut -d' ' -f4 s.txt | tail -n 1",
            accept: ["ativo 3\nparado 3\n443\nparado"],
            hints: [
              "A vírgula no `print` vira um espaço. Os três espaços seguidos não criam campo novo no `awk`.",
              "Para o `cut`, `web2` é o campo 1, os dois espaços a mais são os campos 2 e 3, vazios.",
            ],
            explain:
              "Os dois acharam `parado`, só que o `cut` precisou do campo 4 na segunda linha e precisaria do 2 na primeira. Em saída alinhada, a posição muda a cada linha para o `cut` e fica parada para o `awk`.",
          },
        },
      ],
    },
    {
      id: "condicao-e-soma",
      title: "Condição na frente, conta no fim",
      covers: ["lx-sed-awk-e-jq--awk-condicao-e-soma"],
      blocks: [
        {
          k: "texto",
          text: "Um programa de `awk` é uma lista de pares: condição e ação. `$6 >= 500 {print $5}` lê-se assim: se o campo 6 é 500 ou mais, mostre o campo 5. Sem condição, a ação vale para toda linha. Sem ação, a linha é impressa. E `END` é a condição que só fica verdadeira depois da última.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Somar, tirar a média e filtrar",
          code: "printf 'web1 40\\nweb2 90\\nbanco 65\\n' > uso.txt\nawk '{total += $2} END {print total, total / NR}' uso.txt\nlimite=60\nawk -v max=\"$limite\" '$2 > max {print $1, \"passou de\", max}' uso.txt",
          notes: [
            { from: 2, text: "Variável nasce valendo zero. No `END`, o `NR` é o total de linhas." },
            {
              from: 4,
              text: "`-v` leva um valor do shell para dentro do programa, sem mexer nas aspas simples.",
            },
          ],
          output: "195 65\nweb2 passou de 60\nbanco passou de 60",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "`91%` não é um número",
          text: "O `awk` compara como número quando os dois lados parecem número. `91%` não parece, então `$5 > 80` vira comparação de texto, e nela `9%` é maior que `80`, porque 9 vem depois de 8. Some zero para forçar: `$5+0 > 80` usa os algarismos do começo e descarta o resto.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "discos-quase-cheios",
            level: "pratica",
            title: "Discos quase cheios",
            prompt:
              "`~/discos.txt` guarda a saída do `df -h` de um servidor, com cabeçalho. Grave em `~/cheios.txt` uma linha para cada disco com mais de 80% de uso, no formato `pasta uso`, por exemplo `/dados 95%`. Na ordem do arquivo e sem o cabeçalho.",
            setup: {
              files: {
                "/home/ana/discos.txt":
                  "Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda2        40G   32G  8.0G  80% /\n/dev/sdb1       100G   81G   19G  81% /var\n/dev/sdc1       500G   45G  455G   9% /fotos\n/dev/sdd1        20G   20G     0 100% /srv/copias\ntmpfs           2.0G  1.2M  2.0G   1% /run\n/dev/sde1       250G  228G   22G  92% /dados\n",
              },
            },
            goals: [
              {
                name: "Os três discos acima de 80% estão na lista, em ordem",
                check:
                  "[ \"$(awk '{print $1, $2}' /home/ana/cheios.txt)\" = \"$(printf '/var 81%%\\n/srv/copias 100%%\\n/dados 92%%')\" ]",
                hint: "Faltou o de 100% ou sobrou o de 9%? A comparação está sendo feita como texto.",
              },
              {
                name: "Cada linha tem só a pasta e o uso",
                check:
                  "f=/home/ana/cheios.txt; [ -s $f ] && awk 'NF != 2 {ruim = 1} END {exit ruim}' $f",
                hint: "O `print` com uma vírgula entre dois campos resolve. A pasta é o campo 6.",
              },
            ],
            solution: ["awk 'NR > 1 && $5+0 > 80 {print $6, $5}' discos.txt > cheios.txt"],
            hints: [
              "Conte os campos numa linha de dados: o uso é o 5 e a pasta é o 6.",
              "A condição tem duas partes, unidas por `&&`: não é a primeira linha, e o uso como número passa de 80.",
              "`awk 'NR > 1 && $5+0 > 80 {print $6, $5}' ~/discos.txt`.",
            ],
            explain:
              "Com `$5 > 80`, o disco de 100% sumiria do aviso, porque `1` vem antes de `8`. É o tipo de alerta que funciona em todos os testes e falha justo no disco lotado. Com `df -h` direto no pipe, em vez do arquivo, esta linha já é um alarme.",
          },
        },
        {
          k: "texto",
          text: "Falta agrupar. Um vetor do `awk` aceita qualquer texto como índice, então `n[$3]++` mantém um contador por endereço. No `END`, `for (ip in n)` passa por todos. A ordem desse laço não é garantida: deixe o `sort` cuidar dela.",
        },
        {
          k: "tabela",
          caption: "O vetor `n` depois de cada uma das quatro primeiras linhas do log",
          head: ["Linha", "`$3`", "`n` fica com"],
          rows: [
            ["1", "`10.0.0.21`", "21 vale 1"],
            ["2", "`10.0.0.40`", "21 vale 1, 40 vale 1"],
            ["3", "`10.0.0.8`", "21 vale 1, 40 vale 1, 8 vale 1"],
            ["4", "`10.0.0.21`", "21 vale 2, 40 vale 1, 8 vale 1"],
          ],
        },
        {
          k: "texto",
          text: "Ninguém precisou ordenar antes, porque cada endereço tem o próprio contador, esteja onde estiver. O arquivo é lido uma vez só, do começo ao fim, e a memória guarda um número por endereço, não o log inteiro. É por isso que a mesma linha dá conta de um arquivo de um milhão de linhas.",
        },
        {
          k: "terminal",
          title: "Erros por endereço, numa passada só",
          lines: [
            {
              cmd: "awk '$6 >= 500 {n[$3]++} END {for (ip in n) print n[ip], ip}' acesso.log",
            },
            { out: "1 10.0.0.8" },
            {
              cmd: "awk '{b[$3] += $7} END {for (ip in b) print b[ip], ip}' acesso.log | sort -rn | head -n 2",
            },
            { out: "813330 10.0.0.8\n57011 10.0.0.21" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "resumo-por-endereco",
            level: "desafio",
            title: "O resumo por endereço",
            prompt:
              "A partir de `~/acesso.log` (data, hora, endereço, método, caminho, status, bytes), grave `~/resumo.txt` com uma linha por endereço e quatro colunas separadas por espaço: endereço, requisições, erros e total de bytes.\n- Erro é status 400 ou maior.\n- Quem não teve erro mostra `0`.\n- Ordene pelo total de requisições, do maior para o menor. Em caso de empate, qualquer ordem serve.",
            setup: { files: { "/home/ana/acesso.log": ACESSO } },
            goals: [
              {
                name: "Cada endereço tem as requisições e os bytes certos",
                check:
                  "[ \"$(awk '{print $1, $2, $NF}' /home/ana/resumo.txt | sort)\" = \"$(printf '10.0.0.21 6 57011\\n10.0.0.33 1 0\\n10.0.0.40 4 1576\\n10.0.0.8 3 813330')\" ]",
                hint: "São dois vetores com o mesmo índice, `$3`: um soma 1 e o outro soma `$7`.",
              },
              {
                name: "A coluna de erros conta 400 ou mais, e mostra zero",
                check:
                  "[ \"$(awk '{print NF, $1, $3}' /home/ana/resumo.txt | sort)\" = \"$(printf '4 10.0.0.21 1\\n4 10.0.0.33 0\\n4 10.0.0.40 3\\n4 10.0.0.8 1')\" ]",
                hint: "Coluna vazia onde devia haver zero? Posição que nunca recebeu valor sai como texto vazio. Some zero ao imprimir.",
              },
              {
                name: "Do que mais pediu para o que menos pediu",
                check:
                  "[ -s /home/ana/resumo.txt ] && awk '{print $2}' /home/ana/resumo.txt | sort -c -rn 2> /dev/null",
                hint: "A quantidade está na segunda coluna: `sort -k2,2nr`.",
              },
            ],
            solution: [
              "awk '{n[$3]++; b[$3] += $7} $6 >= 400 {e[$3]++} END {for (ip in n) print ip, n[ip], e[ip]+0, b[ip]}' acesso.log | sort -k2,2nr > resumo.txt",
            ],
            hints: [
              "Comece só com a contagem: `{n[$3]++} END {for (ip in n) print ip, n[ip]}`. Depois acrescente os bytes, e por fim os erros.",
              "Os erros são outro par de condição e ação no mesmo programa: `$6 >= 400 {e[$3]++}`.",
              "No `print` do `END`: `ip, n[ip], e[ip]+0, b[ip]`. A saída passa por `sort -k2,2nr`.",
            ],
            explain:
              "Uma leitura do arquivo respondeu três perguntas. Confira por outro caminho antes de confiar: a soma da segunda coluna precisa bater com `wc -l acesso.log`. Se o programa crescer além de uma tela, é sinal de que ele quer ser um script em outra linguagem.",
          },
        },
      ],
    },
    {
      id: "jq-navegar",
      title: "`jq`: JSON se lê como árvore",
      covers: ["lx-sed-awk-e-jq--jq-navegar"],
      blocks: [
        {
          k: "texto",
          text: "Resposta de API vem em JSON, e o mesmo dado pode chegar numa linha só ou em quarenta. Para `grep` e `cut`, são arquivos diferentes. Para o `jq`, é a mesma árvore: você diz o caminho até o valor. Ele se instala com `sudo apt install jq` ou `sudo dnf install jq`. O terminal desta página não roda o `jq`; as telas abaixo vêm de uma máquina de verdade, e vale repetir na sua.",
        },
        {
          k: "terminal",
          title: "Formatar, entrar, percorrer",
          lines: [
            { cmd: "cat maquinas.json" },
            {
              out: '{"maquinas":[{"nome":"web1","ip":"10.0.0.21","ativa":true,"memoria":4},{"nome":"web2","ip":"10.0.0.22","ativa":false,"memoria":4},{"nome":"banco","ip":"10.0.0.9","ativa":true,"memoria":16}]}',
            },
            { cmd: "jq '.maquinas[0]' maquinas.json" },
            {
              out: '{\n  "nome": "web1",\n  "ip": "10.0.0.21",\n  "ativa": true,\n  "memoria": 4\n}',
            },
            { cmd: "jq '.maquinas[].nome' maquinas.json" },
            { out: '"web1"\n"web2"\n"banco"' },
            { cmd: "jq -r '.maquinas[].nome' maquinas.json" },
            { out: "web1\nweb2\nbanco" },
          ],
        },
        {
          k: "texto",
          text: "O ponto sozinho é o documento inteiro. `.maquinas` entra na chave, `[0]` pega o primeiro item, `[]` passa por todos. O `-r` tira as aspas, e você vai querer isso sempre que a saída for para outro programa.",
        },
        {
          k: "diagrama",
          caption: "O mesmo arquivo visto pelo `jq`. O caminho até o nome é `.maquinas[0].nome`",
          diagram: {
            type: "arvore",
            root: {
              label: ".",
              children: [
                {
                  label: "maquinas",
                  hint: "lista",
                  children: [
                    {
                      label: "[0]",
                      hint: "objeto",
                      children: [
                        { label: 'nome: "web1"', accent: true },
                        { label: 'ip: "10.0.0.21"' },
                        { label: "ativa: true" },
                      ],
                    },
                    { label: "[1]", hint: "objeto" },
                    { label: "[2]", hint: "objeto" },
                  ],
                },
              ],
            },
          },
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Para explorar um JSON que você nunca viu, comece por `jq 'keys' arquivo`: as chaves do primeiro nível.",
            "Entre na que interessa e pergunte o tamanho: `jq '.maquinas | length'`.",
            "Olhe um item só: `jq '.maquinas[0]'`. Agora você sabe os nomes exatos das chaves.",
            "Só então percorra todos com `[]` e escolha os campos.",
          ],
        },
        {
          k: "texto",
          text: "O `jq` é educado demais com erro de digitação. Uma chave que não existe vale `null`, sem mensagem e com status 0. Num script, isso vira um arquivo de configuração com `null` no lugar do endereço. A opção `-e` faz o status acusar: ele deixa de ser zero quando o último resultado é `null` ou `false`. Para conferir os nomes, `jq '.maquinas[0] | keys'`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "a-chave-que-nao-existe",
            level: "pratica",
            title: "A chave que não existe",
            prompt:
              "`dados.json` tem uma lista `discos` com dois itens. Um dos filtros tem um nome digitado errado. O que aparece? São quatro linhas.",
            lang: "bash",
            code: 'echo \'{"discos":[{"nome":"sda","gb":40},{"nome":"sdb","gb":100}]}\' > dados.json\njq \'.discos[1].gb\' dados.json\njq -r \'.discos[0].nome\' dados.json\njq \'.discos[0].tamanho\' dados.json\njq -e \'.discos[0].tamanho\' dados.json > /dev/null || echo "faltou a chave"',
            accept: ["100\nsda\nnull\nfaltou a chave"],
            hints: [
              "A contagem dos itens começa em zero. O `-r` tira as aspas do texto.",
              "`tamanho` não existe: sem `-e`, sai `null` e o comando dá certo. Com `-e`, o `||` entra em ação.",
            ],
            explain:
              "Compare a terceira e a quarta linhas: o mesmo filtro, e só o `-e` transformou o engano em falha visível. Todo `jq` dentro de script merece essa opção.",
          },
        },
      ],
    },
    {
      id: "jq-tabela",
      title: "Do JSON para uma tabela",
      covers: ["lx-sed-awk-e-jq--jq-filtrar-e-tabular"],
      blocks: [
        {
          k: "texto",
          text: "Dentro do filtro também há pipe. Cada item da esquerda passa pela direita, um de cada vez: `.maquinas[]` solta os itens, `select(.ativa)` deixa seguir só os que têm `ativa` verdadeiro, `[.nome, .ip]` monta uma lista com dois campos e `@tsv` escreve essa lista separada por tab. Pronto para o `sort`, o `awk` e o `column`.",
        },
        {
          k: "terminal",
          title: "Filtrar, montar a linha, resumir",
          lines: [
            {
              cmd: "jq -r '.maquinas[] | select(.ativa) | [.nome, .ip] | @tsv' maquinas.json | column -t",
            },
            { out: "web1   10.0.0.21\nbanco  10.0.0.9" },
            { cmd: "jq '[.maquinas[] | select(.ativa) | .memoria] | add' maquinas.json" },
            { out: "20" },
            {
              cmd: "min=8; jq -r --argjson m \"$min\" '.maquinas[] | select(.memoria >= $m) | .nome' maquinas.json",
            },
            { out: "banco" },
          ],
        },
        {
          k: "texto",
          text: 'Colchetes em volta de um filtro juntam os resultados numa lista, e é disso que `add` e `length` precisam. Valor do shell entra por `--arg nome "$x"`, que chega como texto, ou `--argjson`, que mantém o tipo. Nunca cole a variável no meio do filtro: um nome com aspas quebra o programa, e um valor malicioso muda o que ele faz.',
        },
        {
          k: "terminal",
          title: "Agrupar e contar",
          lines: [
            {
              cmd: "jq -r '.maquinas | group_by(.memoria) | map([.[0].memoria, length]) | .[] | @tsv' maquinas.json",
            },
            { out: "4\t2\n16\t1" },
          ],
        },
        {
          k: "texto",
          text: "O `group_by` devolve uma lista de grupos, e cada grupo é uma lista de máquinas com a mesma memória. O `map` transforma cada grupo num par: o valor em comum, tirado do primeiro item, e quantos são. Duas máquinas com 4, uma com 16. Se a linha assusta, rode-a cortada em cada `|` e veja o que passa por ali, como você fez com o pipe do shell.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-saida-e-de-quem",
            level: "pratica",
            title: "Que saída é de quem",
            prompt:
              "Todos os filtros rodam com `jq -r` sobre o `maquinas.json` do exemplo: web1 (ativa, 4), web2 (parada, 4) e banco (ativa, 16). Ligue cada filtro ao que ele imprime.",
            pairs: [
              { left: "`.maquinas | length`", right: "`3`" },
              { left: "`[.maquinas[].memoria] | add`", right: "`24`" },
              { left: "`.maquinas | map(select(.ativa)) | length`", right: "`2`" },
              { left: "`.maquinas[] | select(.ativa | not) | .nome`", right: "`web2`" },
              { left: "`.maquinas[] | select(.memoria > 4) | .ip`", right: "`10.0.0.9`" },
            ],
            hints: [
              "`length` conta itens e `add` soma valores. Veja se há um `select` antes.",
              "`map(…)` aplica o filtro a cada item e devolve uma lista. `not` inverte verdadeiro e falso.",
            ],
            explain:
              "`map(select(…))` e `[.[] | select(…)]` são a mesma coisa escrita de dois jeitos. Quando o resultado precisa continuar sendo uma lista, use um deles; quando você quer uma linha por item, solte com `[]`.",
          },
        },
      ],
    },
    {
      id: "hora-de-parar",
      title: "A hora de trocar de ferramenta",
      covers: ["lx-sed-awk-e-jq--quando-parar"],
      blocks: [
        {
          k: "texto",
          text: "As três ferramentas cobrem muito, e o limite delas aparece sem aviso. `sed` e `awk` enxergam linhas e separadores. Quando o formato tem regras próprias sobre o que é uma linha ou um separador, eles erram calados.",
        },
        {
          k: "terminal",
          title: "Uma vírgula que não separa",
          lines: [
            { cmd: "cat vendas.csv" },
            { out: 'cliente,valor\n"Lima, Ana",40\nReis,25' },
            { cmd: "awk -F, 'NR > 1 {soma += $2} END {print soma}' vendas.csv" },
            { out: "25" },
          ],
        },
        {
          k: "texto",
          text: 'O total certo é 65. A vírgula dentro das aspas pertence ao nome, o `awk` cortou ali e somou o texto ` Ana"`, que vale zero. Nenhum erro, só um número errado. Nem dá para confiar no teste: com nomes sem vírgula, tudo passava.',
        },
        {
          k: "lista",
          items: [
            "CSV com aspas, HTML e YAML com níveis pedem um leitor do próprio formato. Em Python, `csv` e `json` já vêm com a linguagem.",
            "JSON se lê com `jq`, nunca com `grep` e `cut`: basta o servidor mudar a ordem das chaves para o recorte pegar outro campo.",
            "Um `awk` que passou de uma tela, ou um `sed` que você não consegue ler em voz alta, já é um programa. Escreva-o como tal, com nome de variável e teste.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "continua-ou-troca",
            level: "pratica",
            title: "Continua ou troca?",
            prompt:
              "Quatro tarefas chegaram hoje. Em quais delas `sed` ou `awk` são uma escolha arriscada, por causa do formato? Marque todas.",
            options: [
              {
                text: "Somar a coluna de valor de um CSV exportado, com nomes entre aspas",
                correct: true,
                feedback:
                  "A vírgula pode estar dentro das aspas, e a coluna muda de lugar sem aviso.",
              },
              {
                text: "Somar os bytes por endereço no log do servidor web, com campos por espaço",
                correct: false,
                feedback:
                  "Linhas de formato fixo, um separador e uma soma: é o trabalho para o qual o `awk` existe.",
              },
              {
                text: "Mudar a porta de um único serviço num YAML com vários serviços aninhados",
                correct: true,
                feedback:
                  "A linha `port: 80` se repete em cada serviço, e só a indentação diz de quem ela é.",
              },
              {
                text: "Trocar um caminho em arquivos `chave=valor`, uma chave por linha",
                correct: false,
                feedback: "Cada linha se basta, então um endereço no `sed` acerta o alvo.",
              },
            ],
            hints: [
              "Para cada tarefa, pergunte: olhando uma linha isolada, dá para saber o que ela quer dizer?",
              "Aspas que protegem o separador e hierarquia por indentação são os dois casos em que não dá.",
            ],
            explain:
              "O tamanho do arquivo não entra na conta: `awk` lida bem com gigabytes. O que decide é se a linha tem sentido sozinha. Quando não tem, um programa de vinte linhas com o leitor certo sai menor e mais seguro.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "lacunas",
    id: "a-mudanca-em-quatro-passos",
    level: "desafio",
    title: "A mudança em quatro passos",
    prompt:
      "Este roteiro junta as três ferramentas. Cada comentário diz o que o comando de baixo precisa fazer, e cada lacuna é um pedaço curto. Os arquivos de `conf` são do tipo `chave=valor`, e o endereço do banco sempre termina a linha. Complete sem quebrar a `fila=10.0.0.50`.",
    lang: "bash",
    template: `# 1. Só as máquinas ativas: nome, endereço e memória, separados por tab, sem aspas
jq {{1}} '.maquinas[] | {{2}}(.ativa) | [.nome, .ip, .memoria] | {{3}}' maquinas.json > ativas.tsv

# 2. Uma linha no final com a soma da memória, que é a terceira coluna
awk '{ total += {{4}} } {{5}} { print "memoria:", total }' ativas.tsv

# 3. Troca o endereço só na linha banco=, e deixa cópia .bak de cada arquivo
sed {{6}} '/^banco=/s/10\\.0\\.0\\.5{{7}}/10.0.0.9/' conf/*.conf

# 4. Mostra a mudança com as linhas de contexto em volta
diff {{8}} conf/loja.conf.bak conf/loja.conf`,
    blanks: [
      {
        accept: [
          "-r",
          "--raw-output",
          "-er",
          "-re",
          "-r -e",
          "-e -r",
          "-r --exit-status",
          "--exit-status -r",
          "--raw-output --exit-status",
          "--exit-status --raw-output",
        ],
      },
      { accept: ["select"] },
      { accept: ["@tsv"] },
      { accept: ["$3", "$NF", "$(3)", "$(NF)"] },
      { accept: ["END"] },
      {
        accept: [
          "-i.bak",
          "--in-place=.bak",
          "-i'.bak'",
          '-i".bak"',
          "-i.bak -E",
          "-E -i.bak",
          "-Ei.bak",
          "-i.bak -e",
        ],
      },
      { accept: ["$", "\\b", "\\>"] },
      {
        accept: [
          "-u",
          "--unified",
          "-U3",
          "-U 3",
          "--unified=3",
          "-c",
          "--context",
          "-C3",
          "-C 3",
          "--context=3",
          "-U1",
          "-U 1",
          "-U2",
          "-U 2",
          "-U5",
          "-U 5",
          "-C1",
          "-C 1",
          "-C2",
          "-C 2",
          "-C5",
          "-C 5",
        ],
      },
    ],
    hints: [
      "Passo 1: uma opção para tirar as aspas, a função que deixa passar só quem cumpre a condição, e o formato de saída com tab.",
      "Passo 2: a soma acontece em toda linha, e o `print` só depois da última. Passo 3: a cópia faz parte da mesma opção que grava no arquivo.",
      "A lacuna 7 é um caractere só: a âncora de fim de linha. A 8 é o formato do `diff` que você usa para revisar.",
    ],
    explain:
      "Com o `maquinas.json` da aula, o passo 2 responde `memoria: 20`, o mesmo valor que o `jq` deu com `add`: dois caminhos, um número. Na vida real, rode o passo 3 sem o `-i.bak` primeiro. E guarde os quatro passos num arquivo, porque na próxima mudança só os endereços serão outros.",
  },
  recap: [
    "`sed` sem `-i` só mostra. Compare com `diff arquivo -`, e só então grave com `-i.bak`.",
    "Um endereço antes do `s` escolhe as linhas; uma cerca dos dois lados impede `10.0.0.5` de casar com `10.0.0.50` e `110.0.0.5`.",
    "No `awk`, condição e ação formam pares, `END` fecha a conta e `n[$3]++` agrupa. Programa entre aspas simples.",
    "`91%` é texto: some zero antes de comparar.",
    "`jq -r` tira aspas, `select` filtra, `@tsv` vira tabela, e `-e` acusa a chave que não existe.",
    "Se uma linha sozinha não diz o que significa, troque de ferramenta.",
  ],
};
