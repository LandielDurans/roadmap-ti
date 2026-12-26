import type { Lesson } from "@/domain/lesson";

const DEVE = `10/03 08:00 portao aberto
entrega recebida (09:41)
visita do contador as 10:05, sem hora marcada
10/03 17:59 portao fechado
14:20 volta do almoco
saida da ana 16:45
`;
const NAO_DEVE = `10/03 07:59 ronda da manha
10/03 18:00 alarme ligado
10/03 00:10 ronda da noite
10/03 20:15 ronda da noite
10/03 12:60 relogio com defeito
sensor 19:08:30 leitura
sensor 08:30:12 leitura
lote 1108:301 conferido
`;

export const lesson: Lesson = {
  topicId: "lx-busca-e-regex",
  opening:
    "Há três semanas o e-mail das 7h diz `nenhum erro`. Hoje um cliente ligou: os pedidos falham desde o dia 18. O e-mail vem de uma linha só, `grep -q ERRO /var/log/loja.log || echo 'nenhum erro'`, e no dia 18 o log mudou de pasta. O `grep` não encontrou erro porque não encontrou o arquivo. Como uma busca que falhou virou boa notícia?",
  goal: "No fim você escreve uma expressão e prova com uma lista do que deve e do que não deve casar, acha arquivos por nome, data e tamanho e só age sobre a lista que revisou.",
  chapters: [
    {
      id: "o-grep-responde-com-numero",
      title: "O `grep` também responde com um número",
      covers: ["lx-busca-e-regex--grep-no-dia-a-dia"],
      blocks: [
        {
          k: "texto",
          text: "O `grep` procura um texto e mostra as linhas em que ele aparece. Junto com as linhas ele devolve um status, e esse status tem três valores. O `||` da linha do e-mail só conhece dois: zero ou qualquer outra coisa.",
        },
        {
          k: "tabela",
          caption: "O status do `grep`",
          head: ["Status", "O que quer dizer"],
          rows: [
            ["`0`", "Achou pelo menos uma linha"],
            ["`1`", "Leu tudo e não achou"],
            ["`2`", "Deu erro: arquivo ausente, sem permissão ou expressão inválida"],
          ],
        },
        {
          k: "terminal",
          title: "Não achou, ou não leu?",
          lines: [
            { cmd: "grep -q ERRO web.log; echo $?" },
            { out: "1" },
            { cmd: "grep -q ERRO loja.log; echo $?" },
            { out: "grep: loja.log: No such file or directory\n2" },
          ],
        },
        {
          k: "texto",
          text: "O `-q` cala as linhas e deixa só o status, que é o que um script quer. A mensagem de erro ainda sai, pelo canal 2, mas num e-mail automático ninguém lê esse canal. Quando a ausência de resultado for a boa notícia, confirme antes que houve leitura. No tópico de shell script você vai tratar o 1 e o 2 em caminhos separados.",
        },
        {
          k: "tabela",
          caption: "As opções que resolvem o dia",
          head: ["Opção", "Efeito"],
          rows: [
            ["`-i`", "Ignora a diferença entre maiúscula e minúscula"],
            ["`-v`", "Inverte: mostra as linhas que não têm o texto"],
            ["`-c`", "Conta as linhas em vez de mostrar"],
            ["`-n`", "Põe o número da linha na frente"],
            ["`-r`", "Desce pelas pastas"],
            ["`-l`", "Mostra só o nome dos arquivos em que achou"],
            ["`-w`", "Exige palavra inteira: `erro` não casa com `erros`"],
            ["`-C 3`", "Traz três linhas de contexto antes e depois"],
            ["`-F`", "Procura o texto literal, sem expressão regular"],
          ],
        },
        {
          k: "terminal",
          title: "Do arquivo ao trecho",
          lines: [
            { cmd: "grep -rl 8080 conf" },
            { out: "conf/loja.conf\nconf/proxy.conf" },
            { cmd: "grep -rnw 8080 conf" },
            { out: "conf/loja.conf:2:porta=8080" },
          ],
        },
        {
          k: "texto",
          text: "A primeira busca apontou dois arquivos. A segunda, com `-w`, mostrou que só um deles tem o número 8080: no outro era `18080`. Comece largo com `-rl` para saber onde olhar, e aperte depois com `-n` e `-w`. Em pasta grande, diga também onde procurar: `--include='*.conf'` limita os nomes, e `--exclude-dir=.git` pula uma pasta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "onde-esta-o-erro",
            level: "aquecimento",
            title: "Em que arquivo, quantas vezes, em volta de quê",
            prompt:
              "A pasta `~/logs` tem quatro arquivos, e um deles tem espaço no nome. Responda gravando três arquivos na sua casa:\n- `arquivos.txt`: só os nomes dos arquivos em que aparece a palavra `erro`, maiúscula ou minúscula, um por linha. `erros` e `ferro` não contam.\n- `quantas.txt`: um número só, o total de linhas com essa palavra somando os quatro.\n- `contexto.txt`: a linha com `disco cheio`, as duas antes e as duas depois.",
            setup: {
              files: {
                "/home/ana/logs/api.log":
                  "09:01 inicio\n09:14 ERRO tempo esgotado no banco\n09:15 nova tentativa\n09:15 Erro ao gravar pedido 311\n09:20 pedido 312 gravado\n",
                "/home/ana/logs/fila.log":
                  "09:00 fila vazia\n09:30 0 erros nas ultimas 24 horas\n10:00 fila com 12 itens\n",
                "/home/ana/logs/estoque antigo.log":
                  "10:02 chapa de ferro: 40\n10:05 leitura completa\n10:06 gravando copia\n10:06 erro: disco cheio\n10:07 copia cancelada\n10:09 aviso enviado\n10:30 fim\n",
                "/home/ana/logs/web.log": "09:00 inicio\n09:10 GET / 200\n09:11 GET /ajuda 200\n",
              },
            },
            goals: [
              {
                name: "`arquivos.txt` aponta os dois arquivos certos, sem as linhas",
                check:
                  "[ \"$(sed 's|.*/||' /home/ana/arquivos.txt | sort)\" = \"$(printf 'api.log\\nestoque antigo.log')\" ]",
                hint: "`fila.log` entrou? Ali a palavra é `erros`, e falta a opção de palavra inteira.",
              },
              {
                name: "`quantas.txt` tem o total de linhas, num número só",
                check: '[ "$(tr -d " \\n" < /home/ana/quantas.txt)" = 3 ]',
                hint: "Com vários arquivos, o `-c` dá uma contagem para cada um. Junte os logs antes, com `cat`.",
              },
              {
                name: "`contexto.txt` tem as cinco linhas em volta de `disco cheio`",
                check:
                  "[ \"$(grep -oE '10:0[0-9] .*' /home/ana/contexto.txt)\" = \"$(printf '10:05 leitura completa\\n10:06 gravando copia\\n10:06 erro: disco cheio\\n10:07 copia cancelada\\n10:09 aviso enviado')\" ] && ! grep -q '10:30' /home/ana/contexto.txt",
                hint: "A opção de contexto recebe quantas linhas você quer de cada lado.",
              },
            ],
            solution: [
              "grep -rliw erro logs > arquivos.txt",
              "cat logs/*.log | grep -ciw erro > quantas.txt",
              "grep -C 2 'disco cheio' 'logs/estoque antigo.log' > contexto.txt",
            ],
            hints: [
              "São três jeitos de mostrar a mesma busca: só nomes (`-l`), só a conta (`-c`), com vizinhas (`-C`).",
              "Para a palavra exata em qualquer caixa, junte `-i` e `-w`.",
              "`grep -rliw erro ~/logs` para os nomes e `cat ~/logs/*.log | grep -ciw erro` para a soma.",
            ],
            explain:
              "Sem o `-w`, o arquivo que diz `0 erros` entraria na lista de problemas. Busca frouxa engana dos dois lados: traz ruído que você aprende a ignorar, e um dia ignora junto a linha que importava.",
          },
        },
      ],
    },
    {
      id: "ancoras-e-curingas",
      title: "Posição, classe, e o asterisco que engana",
      covers: ["lx-busca-e-regex--ancoras-e-classes", "lx-busca-e-regex--regex-nao-e-curinga"],
      blocks: [
        {
          k: "texto",
          text: "Uma expressão regular descreve a forma de um texto. A maior parte das letras vale por ela mesma, e algumas têm outro papel. Com seis símbolos você já lê quase qualquer arquivo de configuração.",
        },
        {
          k: "tabela",
          caption: "Os seis primeiros símbolos",
          head: ["Símbolo", "Casa com"],
          rows: [
            ["`^`", "O começo da linha"],
            ["`$`", "O fim da linha"],
            ["`.`", "Um caractere qualquer, um só"],
            ["`[abc]`", "Um caractere da lista. `[0-9]` é uma faixa"],
            ["`[^#]`", "Um caractere qualquer, menos `#`"],
            ["`*`", "O item anterior, zero ou mais vezes"],
          ],
        },
        {
          k: "texto",
          text: "Dentro dos colchetes cabem classes com nome: `[[:digit:]]`, `[[:space:]]` para espaço e tab, `[[:alpha:]]` para letras. São os nomes do padrão POSIX e funcionam em `grep`, `sed` e `awk`. O `\\d` que você viu em outras linguagens não vale aqui: o `grep` avisa `stray \\ before d` e procura a letra `d`.",
        },
        {
          k: "terminal",
          title: "Âncora, classe e ponto de verdade",
          lines: [
            { cmd: "cat servidor.txt" },
            { out: "ip=10.0.0.5\nip=10.0.0.50\nip=10a0b0c5\n# ip=10.0.0.5" },
            { cmd: "grep '10.0.0.5' servidor.txt" },
            { out: "ip=10.0.0.5\nip=10.0.0.50\nip=10a0b0c5\n# ip=10.0.0.5" },
            { cmd: "grep '^ip=10\\.0\\.0\\.5$' servidor.txt" },
            { out: "ip=10.0.0.5" },
          ],
        },
        {
          k: "texto",
          text: "A primeira busca trouxe tudo: o ponto casa com qualquer caractere, e nada dizia onde o número acaba. A segunda protege cada ponto com `\\.` e prende a expressão nas duas pontas da linha. Se você só quer o texto literal, `grep -Fw 10.0.0.5` faz quase o mesmo sem símbolo nenhum.",
        },
        {
          k: "texto",
          text: "Agora o asterisco. No shell, `erro*` quer dizer `erro` seguido de qualquer coisa. Na expressão regular, o `*` repete só o item anterior, aqui a letra `o`, e zero vezes também vale. Por isso `erro*` casa com `err`. O equivalente ao curinga do shell é `.*`.",
        },
        {
          k: "terminal",
          title: "Sem aspas, o shell mexe antes",
          lines: [
            { cmd: "ls" },
            { out: "app.log  erro1  erro2" },
            { cmd: "echo grep erro* app.log" },
            { out: "grep erro1 erro2 app.log" },
            { cmd: "grep 'erro*' app.log" },
            { out: "10:07 err fatal\n10:09 erro de leitura" },
          ],
        },
        {
          k: "texto",
          text: "O `echo` revelou o que o `grep` receberia sem as aspas: procurar `erro1` dentro de `erro2` e de `app.log`. Ele não acharia nada, e você concluiria que o log está limpo. Expressão regular vai sempre entre aspas simples.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "tres-contagens",
            level: "aquecimento",
            title: "Três contagens",
            prompt:
              "O arquivo tem quatro linhas: `err`, `ero`, `a.c` e `abc`. Que número cada `grep -c` imprime?",
            lang: "bash",
            code: "printf 'err\\nero\\na.c\\nabc\\n' > casos.txt\ngrep -c 'erro*' casos.txt\ngrep -c '^a.c$' casos.txt\ngrep -cF 'a.c' casos.txt\ngrep -c '[^a-z]' casos.txt",
            accept: ["1\n2\n1\n1"],
            hints: [
              "Em `erro*`, os dois `r` são obrigatórios e o `o` é opcional.",
              "`[^a-z]` pede um caractere que não seja letra minúscula, em qualquer lugar da linha. Qual das quatro linhas tem um?",
            ],
            explain:
              "`erro*` casa com `err` e não com `ero`, que tem um `r` só. Já o ponto aceita o `b` de `abc`, e com `-F` ele volta a ser um ponto. E `[^a-z]` não quer dizer que a linha não tem letras: basta um caractere fora da faixa.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "so-as-linhas-ativas",
            level: "pratica",
            title: "Só as linhas ativas",
            prompt:
              "Grave em `~/ativas.txt` as linhas de `~/servidor.conf` que estão valendo, na ordem e sem mudar nada nelas.\n- Uma linha vale quando tem algo além de espaço e tab, e o primeiro caractere visível não é `#`.\n- Há comentário e configuração com espaços na frente, e linha que parece vazia e tem espaços.\nPode usar mais de um `grep` na mesma corrente. `cat -A ~/servidor.conf` mostra os espaços.",
            setup: {
              files: {
                "/home/ana/servidor.conf":
                  "# Servidor da loja\nporta=8080\n\n  # endereco antigo, nao usar\n  endereco=10.0.0.5\n   \nsenha=#a1b2\n\t# teste\n# porta=9090\nmodo=producao # trocar em abril\n",
              },
            },
            goals: [
              {
                name: "As quatro linhas ativas estão lá, inteiras",
                check:
                  "f=/home/ana/ativas.txt; grep -qxF 'porta=8080' $f && grep -qxF '  endereco=10.0.0.5' $f && grep -qxF 'senha=#a1b2' $f && grep -qxF 'modo=producao # trocar em abril' $f",
                hint: "Sumiu a senha ou o modo? Eles têm `#` no meio. A regra é sobre o primeiro caractere visível, então a expressão precisa do `^`.",
              },
              {
                name: "Nenhum comentário e nenhuma linha em branco, na ordem original",
                check:
                  '[ "$(cat /home/ana/ativas.txt)" = "$(printf \'porta=8080\\n  endereco=10.0.0.5\\nsenha=#a1b2\\nmodo=producao # trocar em abril\')" ]',
                hint: "Espaço opcional na frente é `[[:space:]]*`. E uma linha só de espaços não tem nenhum `[^[:space:]]`.",
              },
            ],
            solution: ["grep -v '^[[:space:]]*#' servidor.conf | grep '[^[:space:]]' > ativas.txt"],
            hints: [
              "Divida em dois passos: tirar os comentários com `-v` e depois ficar com o que tem algum caractere visível.",
              "Comentário é: começo da linha, espaços à vontade, `#`. Escreva isso com `^`, `[[:space:]]*` e `#`.",
              "`grep -v '^[[:space:]]*#' ~/servidor.conf | grep '[^[:space:]]'`. Falta gravar.",
            ],
            explain:
              "`grep -v '#'` é a versão que todo mundo escreve primeiro, e ela esconde a senha, que tem `#` no valor. Guarde esta corrente: ela mostra em dez linhas o que vale num arquivo de configuração de quinhentas.",
          },
        },
      ],
    },
    {
      id: "uma-lista-de-casos",
      title: "Repetição, grupo e uma lista de casos",
      covers: ["lx-busca-e-regex--repeticao-e-grupos", "lx-busca-e-regex--testar-a-expressao"],
      blocks: [
        {
          k: "texto",
          text: "O `grep` comum trata `+`, `?`, `{`, `(` e `|` como letras. Com `grep -E` eles viram operadores: `+` é um ou mais, `?` é zero ou um, `{2,4}` é de dois a quatro, `( )` agrupa e `|` separa alternativas. Use `-E` sempre que a expressão passar do básico, e você não precisa lembrar quem leva barra.",
        },
        {
          k: "texto",
          text: "A repetição é gulosa: pega o maior trecho que ainda permite casar. O `-o` mostra só o pedaço que casou, e é o melhor jeito de ver isso acontecer.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ate-a-proxima-aspa",
            level: "aquecimento",
            title: "Até a próxima aspa",
            prompt:
              "A linha tem dois valores entre aspas. O que os dois `grep` mostram? O `-o` escreve cada trecho que casou numa linha própria.",
            lang: "bash",
            code: 'echo \'nome="web1" ip="10.0.0.5"\' > linha.txt\ngrep -oE \'".*"\' linha.txt\ngrep -oE \'"[^"]*"\' linha.txt',
            accept: ['"web1" ip="10.0.0.5"\n"web1"\n"10.0.0.5"'],
            hints: [
              "`.*` aceita aspas também. Qual é o maior trecho que começa e termina com aspa?",
              '`[^"]*` para na primeira aspa que encontra, então o `grep` recomeça depois dela.',
            ],
            explain:
              'Dizer o que não pode aparecer no meio, como `[^"]*`, resolve quase todo caso em que a expressão pegou demais. Vale para vírgula, dois-pontos e qualquer outro separador.',
          },
        },
        {
          k: "tabela",
          caption: "`^[0-9-]+ [0-9:]+ [^ ]+ POST [^ ]+ 5[0-9]{2} `, pedaço por pedaço",
          head: ["Pedaço", "Em voz alta"],
          rows: [
            ["`^[0-9-]+ `", "A linha começa com a data: algarismos e traços, e um espaço"],
            ["`[0-9:]+ `", "A hora"],
            ["`[^ ]+ `", "Uma palavra qualquer, até o próximo espaço: o endereço"],
            ["`POST [^ ]+ `", "O método, exatamente este, e o caminho"],
            ["`5[0-9]{2} `", "Um status de três algarismos que começa com 5"],
          ],
        },
        {
          k: "texto",
          text: "Expressão comprida não se lê de uma vez. Corte nos espaços e diga cada pedaço, como na tabela: ela acha os envios que deram erro no servidor, no log do tópico anterior. Escrever é igual. Comece pelo `^` com o primeiro pedaço, rode, veja o que casou e só então acrescente o próximo. Quando a contagem cair a zero, o defeito está no último pedaço.",
        },
        {
          k: "texto",
          text: "Como saber se uma expressão está certa? Com dois arquivos: as linhas que devem casar e as que não devem. O segundo é o que trabalha, porque é nele que você põe as parecidas. `grep -cE` precisa contar todas do primeiro e zero do segundo.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Um endereço IPv4, posto à prova",
          code: "printf 'de 10.0.0.5 porta 22\\n192.168.1.254\\n' > deve.txt\nprintf 'versao 1.2.3\\n10.0.0\\n999.1.1.1\\n' > nao-deve.txt\ngrep -cE '[0-9]{1,3}(\\.[0-9]{1,3}){3}' deve.txt\ngrep -oE '[0-9]{1,3}(\\.[0-9]{1,3}){3}' nao-deve.txt",
          notes: [
            { from: 1, to: 2, text: "Os casos vêm antes da expressão." },
            {
              from: 3,
              text: "De um a três algarismos, e depois três vezes ponto mais algarismos.",
            },
            { from: 4, text: "Com `-o` você vê qual trecho passou indevidamente." },
          ],
          output: "2\n999.1.1.1",
        },
        {
          k: "texto",
          text: "A expressão aceitou `999.1.1.1`, que não existe. Dá para fechar essa porta, ao custo de uma linha três vezes maior. Num log em que o endereço foi escrito por um programa, a versão curta serve. O que importa é você saber o que ela deixa passar, e a lista de casos é onde isso fica anotado.",
        },
        {
          k: "texto",
          text: "O outro defeito comum é casar dentro de algo maior: `[0-9]{2}:[0-9]{2}` acha um horário no meio de `19:08:30`. A saída é uma cerca de cada lado. `(^|[^0-9:])` quer dizer começo da linha ou um caractere que não seja algarismo nem dois-pontos. `([^0-9:]|$)` faz o mesmo no fim.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "das-oito-as-dezoito",
            level: "pratica",
            title: "Das 08:00 às 17:59",
            prompt:
              "Escreva em `~/horario.regex`, numa linha só, uma expressão estendida que case com linhas que têm um horário entre 08:00 e 17:59, no formato `HH:MM`. Ele pode estar no começo, no meio ou no fim da linha, e colado em vírgula ou parêntese.\n- `~/deve.txt` tem linhas que devem casar.\n- `~/nao-deve.txt` tem as que não podem: fora da faixa, minuto que não existe, horário com segundos e número comprido.\nO `-f` lê a expressão de um arquivo: `grep -cEf horario.regex deve.txt` precisa dar 6, e com `nao-deve.txt`, 0. A plataforma testa também com outras linhas dos mesmos tipos.",
            setup: {
              files: { "/home/ana/deve.txt": DEVE, "/home/ana/nao-deve.txt": NAO_DEVE },
            },
            goals: [
              {
                name: "Casa com os horários de 08:00 a 17:59, em qualquer lugar da linha",
                check:
                  "r=/home/ana/horario.regex; [ -s $r ] && [ \"$(printf '10/03 08:00 a\\n10/03 08:59 a\\n09:41 b\\n10/03 10:05 c\\n10/03 12:30 c\\n13:00\\n10/03 15:09 d\\nsaida 16:45\\n10/03 17:59 e\\nchegou as 10:05, saiu\\n(14:00) cafe\\n(saiu 17:30)\\n' | grep -cEf $r)\" = 12 ]",
                hint: "A hora tem duas formas: `08` ou `09`, e de `10` a `17`. O horário também pode estar no começo ou no fim da linha, ou colado em vírgula e parêntese: a cerca diz o que não pode encostar, e não o que precisa haver.",
              },
              {
                name: "Recusa o que está fora da faixa e o minuto que não existe",
                check:
                  "r=/home/ana/horario.regex; [ -s $r ] && ! printf '10/03 07:59 a\\n10/03 18:00 a\\n00:10 b\\n10/03 20:15 c\\n10/03 23:30 c\\n03:15\\n10/03 12:60 d\\n10/03 09:75 d\\n10/03 19:45 e\\n' | grep -qEf $r",
                hint: "O primeiro algarismo do minuto vai de 0 a 5. E `[0-1][0-9]` aceita 07, 18 e 19.",
              },
              {
                name: "Recusa horário com segundos e número comprido",
                check:
                  "r=/home/ana/horario.regex; [ -s $r ] && ! printf 'sensor 19:08:30 x\\nsensor 08:30:12 x\\n21:10:15\\nlote 1108:301 y\\nlote 208:30 y\\nlote 08:301 y\\n' | grep -qEf $r",
                hint: "Falta a cerca dos dois lados. Que caracteres não podem estar colados no horário?",
              },
            ],
            solution: [
              "echo '(^|[^0-9:])(0[89]|1[0-7]):[0-5][0-9]([^0-9:]|$)' > horario.regex",
              "grep -cEf horario.regex deve.txt",
              "grep -cEf horario.regex nao-deve.txt",
            ],
            hints: [
              "Construa em pedaços e rode os dois `grep -cEf` a cada um: primeiro a hora, depois o minuto, por fim as cercas.",
              "A hora é uma alternativa entre parênteses: `(0[89]|1[0-7])`. O minuto é `[0-5][0-9]`.",
              "Cerque com `(^|[^0-9:])` na frente e `([^0-9:]|$)` atrás. Grave com `echo '…' > ~/horario.regex`, entre aspas simples.",
            ],
            explain:
              "Expressão regular não entende número, só forma: para ela, de 08 a 17 são dois grupos de letras. Por isso a faixa vira alternativa. O arquivo de casos fica ao lado da expressão e volta a rodar no dia em que alguém pedir para mudar o horário.",
          },
        },
      ],
    },
    {
      id: "achar-o-arquivo",
      title: "`find`: achar pelo que o arquivo é",
      covers: ["lx-busca-e-regex--find-por-criterio", "lx-busca-e-regex--find-limitar-o-alcance"],
      blocks: [
        {
          k: "texto",
          text: "O `grep` olha dentro dos arquivos. O `find` olha para fora: nome, tipo, tamanho, dono e data. Você dá uma pasta de partida e uma sequência de testes, e ele visita cada item de cada pasta abaixo dela, mostrando os que passam em todos.",
        },
        {
          k: "tabela",
          caption: "Testes que se combinam",
          head: ["Teste", "Passa quem"],
          rows: [
            [
              "`-name '*.log'`",
              "Tem esse nome. `-iname` ignora a caixa. O padrão é curinga, com aspas",
            ],
            ["`-type f`", "É arquivo comum. `d` é pasta, `l` é link"],
            ["`-size +100M`", "Passa de 100 MiB"],
            ["`-user ana`", "Pertence à ana"],
            ["`-mmin -30`", "Mudou há menos de 30 minutos"],
            ["`-newermt '2026-03-01'`", "Mudou depois dessa data"],
          ],
        },
        {
          k: "texto",
          text: "O `-mtime` conta em dias e guarda uma surpresa: ele divide a idade por 24 horas e joga fora a fração. Um arquivo de sete dias e vinte horas conta como 7. E `+7` quer dizer mais que 7, ou seja, 8 dias completos para cima.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "mais-de-sete-dias",
            level: "pratica",
            title: "Mais de sete dias, para o `find`",
            prompt:
              "O `touch -d` cria cada arquivo com a idade pedida: 150 horas são 6 dias e 6 horas, 190 são 7 dias e 22 horas, 200 são 8 dias e 8 horas. Que nomes aparecem?",
            lang: "bash",
            code: "touch -d '150 hours ago' a.bak\ntouch -d '190 hours ago' b.bak\ntouch -d '200 hours ago' c.bak\nfind . -name '*.bak' -mtime +7",
            accept: ["./c.bak"],
            hints: [
              "Jogue fora a fração de cada idade: 6, 7 e 8.",
              "`+7` é estritamente maior que 7.",
            ],
            explain:
              "Quem promete guardar cópias por sete dias e apaga com `-mtime +7` guarda oito. Aqui o engano sobra em disco. O inverso, `-mtime -7`, é o que parece: menos de sete dias. Quando a hora importa, use `-mmin` ou `-newermt`.",
          },
        },
        {
          k: "texto",
          text: "Dois testes lado a lado querem dizer `e`. Para `ou` existe o `-o`, e aqui mora um erro silencioso: o `e` prende mais forte. Em `-name '*.log' -o -name '*.dump' -size +100M`, o tamanho só vale para o `.dump`, e todo `.log` passa. Agrupe com `\\(` e `\\)`, que levam barra para o shell não tomar os parênteses para si, e com espaço dos dois lados.",
        },
        {
          k: "lista",
          items: [
            "`-maxdepth 2` limita a descida a dois níveis.",
            "`-xdev` não atravessa para outro sistema de arquivos. Partindo de `/`, sem ele a busca entra em `/proc` e em disco de rede.",
            "`-path ./node_modules -prune -o` pula uma pasta inteira. Leia assim: se é essa pasta, não entre; senão, continue com os testes seguintes. Com `-prune`, termine com `-print`.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "pule-a-pasta-e-agrupe",
            level: "pratica",
            title: "Pule uma pasta, junte duas extensões",
            prompt:
              "O comando deve listar os arquivos `.js` e `.css` do projeto que mudaram nas últimas 24 horas, sem entrar em `node_modules`. Complete com a ação que impede a descida e com o que agrupa as duas extensões.",
            lang: "bash",
            template:
              "find . -path ./node_modules {{1}} -o \\\n  -type f -mtime 0 {{2}} -name '*.js' {{3}} -name '*.css' {{4}} \\\n  -print",
            blanks: [
              { accept: ["-prune"] },
              { accept: ["\\(", "'('", '"("'] },
              { accept: ["-o", "-or"] },
              { accept: ["\\)", "')'", '")"'] },
            ],
            hints: [
              "A primeira lacuna é a palavra em inglês para podar um galho.",
              "Entre as extensões vai o `ou`. Em volta das duas, parênteses protegidos do shell.",
            ],
            explain:
              "Sem o grupo, o `-print` ficaria preso só ao último ramo: nenhum `.js` apareceria, e entraria `.css` de qualquer data. E sem o `-print` do fim, a própria `node_modules` iria para a lista, porque sem ação escrita o `find` imprime tudo que a expressão aprovou, inclusive a pasta podada.",
          },
        },
      ],
    },
    {
      id: "agir-sobre-o-resultado",
      title: "Primeiro a lista, depois a ação",
      covers: ["lx-busca-e-regex--find-e-acao"],
      blocks: [
        {
          k: "texto",
          text: "O `find` também age. `-exec chmod 640 {} +` chama o programa com os arquivos no lugar das chaves, vários por chamada, e entrega cada nome inteiro, com espaço e tudo. `-ok` faz o mesmo perguntando a cada item. `-delete` apaga.",
        },
        {
          k: "pense",
          question:
            "O `find` lê a linha da esquerda para a direita, item por item, e para no primeiro teste que falha. O que acontece em `find teste -delete -name '*.tmp'`?",
          answer:
            "O `-delete` vem primeiro, então é a primeira coisa feita com cada item, antes de olhar o nome. Tudo é apagado, inclusive a pasta `teste`. Depois ele compara o nome de algo que já não existe.",
        },
        {
          k: "terminal",
          title: "A ordem que apaga tudo",
          lines: [
            { cmd: "ls teste" },
            { out: "contrato.pdf  sobra.tmp" },
            { cmd: "find teste -delete -name '*.tmp'" },
            { cmd: "ls teste" },
            { out: "ls: cannot access 'teste': No such file or directory" },
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "A rotina antes de qualquer ação",
          text: "Escreva a linha sem ação e leia o resultado inteiro. Só então volte com a seta para cima e acrescente `-delete` ou `-exec` no fim, sem tocar no resto. Se a lista é grande, grave num arquivo e confira a contagem com `wc -l` e algumas linhas do meio. Um detalhe: `-delete` e `-prune` não funcionam juntos, e o `find` recusa a linha. Para apagar pulando uma pasta, troque a poda por `! -path './legal/*'`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "arquive-os-logs-velhos",
            level: "pratica",
            title: "Arquive os logs velhos",
            prompt:
              "A pasta `~/entrada` está cheia, e `~/arquivo` recebe o que é velho, todo mês.\n- Grave em `~/grandes.txt` os caminhos dos arquivos com mais de 1 MiB em `~/entrada`, de qualquer tipo e idade, em qualquer nível.\n- Grave em `~/revisao.txt` os caminhos dos arquivos `.log` com mais de 30 dias, um por linha, em qualquer nível.\n- Fique fora de `~/entrada/legal`: os logs dali não podem sair, seja qual for a idade.\n- Depois mova esses arquivos para `~/arquivo`, com o mesmo nome. Já existe um `estoque.log` arquivado, de outro mês: nenhum dos dois pode se perder. O que não couber sem sobrescrever fica na entrada.\nLogs recentes e arquivos de outro tipo ficam onde estão. `mv -t destino` recebe a pasta de destino primeiro, o que combina com o `{} +`, e `mv -n` não sobrescreve.",
            setup: {
              files: {
                "/home/ana/arquivo/estoque.log": {
                  content: "estoque de janeiro\n",
                  mtime: "120 days ago",
                },
                "/home/ana/entrada/filial/video da loja.mp4": {
                  content: "@tamanho:3M\nvideo\n",
                  mtime: "2 days ago",
                },
                "/home/ana/entrada/filial/planta.pdf": {
                  content: "@tamanho:1M\nplanta\n",
                  mtime: "300 days ago",
                },
                "/home/ana/entrada/pedidos.log": {
                  content: "@tamanho:2M\npedidos\n",
                  mtime: "45 days ago",
                },
                "/home/ana/entrada/caixa da loja 2.log": {
                  content: "caixa\n",
                  mtime: "61 days ago",
                },
                "/home/ana/entrada/filial/estoque.log": {
                  content: "estoque\n",
                  mtime: "90 days ago",
                },
                "/home/ana/entrada/hoje.log": { content: "hoje\n", mtime: "1 day ago" },
                "/home/ana/entrada/filial/semana.log": {
                  content: "semana\n",
                  mtime: "12 days ago",
                },
                "/home/ana/entrada/contrato.pdf": { content: "contrato\n", mtime: "200 days ago" },
                "/home/ana/entrada/legal/auditoria.log": {
                  content: "auditoria\n",
                  mtime: "400 days ago",
                },
              },
            },
            goals: [
              {
                name: "`grandes.txt` lista os dois arquivos com mais de 1 MiB",
                check:
                  "[ \"$(sed 's|.*/||' /home/ana/grandes.txt | sort)\" = \"$(printf 'pedidos.log\\nvideo da loja.mp4')\" ] && [ \"$(grep -c '/' /home/ana/grandes.txt)\" = 2 ]",
                hint: "`-size +1M` passa quem tem mais de 1 MiB, e `planta.pdf` tem 1 MiB certo. Faltou o `pedidos.log`? Liste antes de mover.",
              },
              {
                name: "`revisao.txt` lista os três caminhos certos",
                check:
                  "[ \"$(sed 's|.*/||' /home/ana/revisao.txt | sort)\" = \"$(printf 'caixa da loja 2.log\\nestoque.log\\npedidos.log')\" ] && [ \"$(grep -c '/' /home/ana/revisao.txt)\" = 3 ]",
                hint: "A `auditoria.log` apareceu? A pasta `legal` precisa ficar de fora. Lista vazia? Grave antes de mover.",
              },
              {
                name: "Os dois de nome livre estão em `~/arquivo`, com o conteúdo",
                check:
                  "cd /home/ana/arquivo && grep -qx pedidos pedidos.log && grep -qx caixa 'caixa da loja 2.log' && [ -z \"$(find . -type f ! -name 'pedidos.log' ! -name 'caixa da loja 2.log' ! -name '*estoque*')\" ]",
                hint: "`find … -exec mv -n -t ~/arquivo {} +` entrega o nome com espaço inteiro.",
              },
              {
                name: "Nenhum `estoque.log` se perdeu: nem o de janeiro, nem o novo",
                check:
                  "cd /home/ana && grep -rqx 'estoque de janeiro' arquivo && grep -rqx estoque arquivo entrada",
                hint: "O `mv` sozinho escreve por cima do que já estava arquivado, sem avisar. Reinicie o exercício e use `mv -n`.",
              },
              {
                name: "Eles saíram da entrada, e o resto não se mexeu",
                check:
                  "cd /home/ana/entrada && [ ! -e pedidos.log ] && [ ! -e 'caixa da loja 2.log' ] && [ -s hoje.log ] && [ -s filial/semana.log ] && [ -s contrato.pdf ] && [ -s filial/planta.pdf ] && [ -s 'filial/video da loja.mp4' ] && [ -s legal/auditoria.log ]",
                hint: "Mover é diferente de copiar. E o contrato não é um `.log`.",
              },
            ],
            solution: [
              "find entrada -type f -size +1M > grandes.txt",
              "find entrada -path entrada/legal -prune -o -type f -name '*.log' -mtime +30 -print > revisao.txt",
              "cat revisao.txt",
              "find entrada -path entrada/legal -prune -o -type f -name '*.log' -mtime +30 -exec mv -n -t arquivo {} +",
              "find entrada -name '*.log' -mtime +30",
            ],
            hints: [
              "Os grandes saem com um teste só: `find ~/entrada -type f -size +1M`. Para os velhos, comece por `find ~/entrada -type f -name '*.log' -mtime +30` e leia o que veio a mais.",
              "Para pular a pasta: `-path ~/entrada/legal -prune -o` logo depois do ponto de partida, e `-print` no fim.",
              "Com a lista revisada, repita a linha trocando `-print` por `-exec mv -n -t ~/arquivo {} +`.",
            ],
            explain:
              "A linha que lista e a que age são a mesma, com o final trocado, e por isso a revisão vale. O `-n` conta em toda tarefa que se repete: no primeiro mês a pasta de destino está vazia e tudo dá certo, e o estrago aparece no segundo. Rodar a busca de novo no fim mostra o que ficou para trás e precisa de outro nome.",
          },
        },
      ],
    },
    {
      id: "qual-busca",
      title: "Qual busca responde à pergunta",
      covers: ["lx-busca-e-regex--locate-e-companhia"],
      blocks: [
        {
          k: "texto",
          text: "O `find` lê o disco agora. Isso o torna confiável e lento: varrer uma máquina inteira leva minutos. Quando você só tem um pedaço do nome, o `locate nginx.conf` responde na hora, porque consulta um índice pronto. O preço é a idade desse índice. Ele costuma ser refeito uma vez por dia, e `sudo updatedb` refaz na hora. Um arquivo criado há dez minutos não aparece, e um apagado ainda aparece.",
        },
        {
          k: "texto",
          text: "Para programa, há perguntas mais certeiras. `whereis passwd` mostra onde estão o executável, os arquivos de configuração conhecidos e a página de manual. `type passwd` responde outra coisa: o que o seu shell executaria se você digitasse esse nome agora, contando apelidos e funções. O `locate` nem sempre vem instalado; no Ubuntu e no Debian, o pacote é o `plocate`.",
        },
        {
          k: "tabela",
          caption: "Onde cada uma olha, e quando engana",
          head: ["Ferramenta", "Olha", "Engana quando"],
          rows: [
            ["`find`", "O disco, agora", "Falta permissão numa pasta: ele avisa e pula"],
            ["`locate`", "Um índice de nomes", "O arquivo é mais novo que o índice"],
            ["`grep -r`", "O conteúdo", "O texto está compactado ou em outra codificação"],
            ["`type`", "O seu shell", "Outra conta ou o `cron` tem outro `PATH`"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-ferramenta-responde",
            level: "aquecimento",
            title: "Que ferramenta responde",
            prompt:
              "Ligue cada pergunta à ferramenta que responde melhor. Duas delas se parecem: repare no que você já sabe em cada caso.",
            pairs: [
              {
                left: "Em qual arquivo de `/etc` está escrita a porta 5432?",
                right: "`grep -rl`",
              },
              {
                left: "Que arquivos cresceram além de 1 GB desde ontem?",
                right: "`find`",
              },
              {
                left: "Lembro do nome `pg_hba.conf`, mas não de onde ele fica. É antigo.",
                right: "`locate`",
              },
              {
                left: "Digito `ls` e sai colorido. O que está rodando de verdade?",
                right: "`type -a`",
              },
              {
                left: "Onde estão o binário e a página de manual do `sshd`?",
                right: "`whereis`",
              },
            ],
            hints: [
              "Separe primeiro: a pergunta é sobre o conteúdo, sobre as características do arquivo ou só sobre o nome?",
              "Cor na saída do `ls` vem de um apelido do seu shell. Só uma das ferramentas enxerga apelidos.",
            ],
            explain:
              "Usar `grep -r` partindo de `/` para achar um nome de arquivo é o erro mais caro desta lista: ele lê o conteúdo de tudo e pode ficar preso em `/proc`. A pergunta escolhe a ferramenta.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "o-script-de-domingo",
    level: "desafio",
    title: "O script de domingo, antes que ele rode",
    prompt:
      "Este script vai rodar como root no domingo às 3h, sem ninguém olhando. Cada comentário descreve com precisão o que o comando logo abaixo deveria fazer. Marque todas as linhas de comando que fazem outra coisa. Quantas são faz parte do desafio: há comandos certos no meio.",
    lang: "bash",
    code: `#!/bin/bash
# Linhas que não estão vazias e não começam com #
grep '^[^#]' /etc/loja.conf > /root/ativas.txt
# Só os acessos do endereço 10.0.0.5, e de nenhum outro
grep '10.0.0.5' /srv/loja/acesso.log > /root/cinco.txt
# Nomes dos arquivos de /etc/loja que citam o número 8080
grep -rlw 8080 /etc/loja > /root/porta.txt
# Apaga os .tmp com 8 dias completos ou mais, em /srv/loja
find /srv/loja -type f -delete -name '*.tmp' -mtime +7
# Arquivos .log e .dump acima de 100 MiB, sem sair deste disco
find / -xdev -name '*.log' -o -name '*.dump' -size +100M > /root/grandes.txt
# Tira a leitura dos outros em cada .conf de /etc/loja
find /etc/loja -type f -name '*.conf' -exec chmod o-r {} +
# Diz "sem erro" só quando leu o log e não achou ERRO
grep -q ERRO /srv/loja/app.log || echo 'sem erro'
# Quantas linhas têm a palavra aviso, maiúscula ou minúscula
grep -ciw aviso /srv/loja/app.log > /root/avisos.txt`,
    lines: [5, 9, 11, 15],
    hints: [
      "Leia uma dupla por vez, comentário e comando, e tente inventar uma linha ou um arquivo que desobedeça ao comentário.",
      "Procure os quatro defeitos desta aula: caractere que casa com mais do que parece, ação fora de lugar, `ou` sem grupo e status que mistura duas respostas.",
      "O primeiro está na busca por endereço, com pontos soltos. O mais perigoso está num `find`: olhe em que posição a ação aparece.",
    ],
    explain:
      "A linha 5 aceita `10.0.0.50`, porque nada fecha o fim do número: `grep -Fw 10.0.0.5` resolve. A 9 apaga todos os arquivos de `/srv/loja` antes de olhar o nome. Na 11, o tamanho só vale para o `.dump`, faltam os parênteses. A 15 é a do e-mail da abertura: arquivo ausente vira `sem erro`. As outras quatro cumprem o que prometem.",
  },
  recap: [
    "Status do `grep`: 0 achou, 1 não achou, 2 não conseguiu ler. Tratar 1 e 2 como iguais transforma falha em boa notícia.",
    "Na expressão regular o ponto é qualquer caractere e o `*` repete o item anterior. Escreva entre aspas simples.",
    "Toda expressão anda com duas listas: o que deve casar e o que não deve. As parecidas é que mostram o defeito.",
    "`-mtime +7` começa em oito dias completos, e `-o` pede `\\( … \\)` em volta.",
    "No `find`, a ação vai no fim. Rode a linha sem ela, leia a lista, e só então acrescente `-delete` ou `-exec`.",
  ],
};
