import type { Lesson } from "@/domain/lesson";

/** Uma linha de log por linha de texto: `hora final-do-endereço método caminho status bytes`. */
const log = (rows: string, end = "\n") =>
  rows
    .trim()
    .split("\n")
    .map((r) => {
      const [hour, host, ...rest] = r.trim().split(" ");
      return `2026-03-10 ${hour} 10.0.0.${host} ${rest.join(" ")}${end}`;
    })
    .join("");

const ACESSO = log(`
  08:01:12 7 POST /entrar 401 312
  08:01:15 7 POST /entrar 401 312
  08:02:40 12 GET /produtos 200 18204
  08:03:02 7 POST /entrar 401 312
  08:03:51 31 GET / 200 9120
  08:04:10 12 GET /carrinho 200 2210
  08:04:33 7 POST /entrar 401 312
  08:05:07 5 GET / 200 9120
  08:05:44 12 GET /produtos 200 18310
  08:06:18 31 GET /produtos 200 18204
  08:07:01 7 POST /entrar 401 312
  08:07:29 44 GET / 200 9120
  08:08:55 12 GET /produtos 500 98
  08:09:13 7 POST /entrar 401 312
  08:09:48 5 GET /ajuda 200 4077
  08:10:20 31 GET /carrinho 200 2198
  08:11:02 7 POST /entrar 200 640
  08:11:37 12 GET / 200 9120
  08:12:09 7 GET /produtos 200 18204
  08:12:58 44 GET /ajuda 200 4077
  08:13:26 31 POST /entrar 200 640
  08:14:04 12 GET /carrinho 200 2210
  08:14:45 5 GET /produtos 200 18204
  08:15:31 7 GET / 200 9120
`);

const WEB1 = log(`
  02:10:04 21 GET / 200 9120
  02:14:51 8 GET /catalogo.pdf 200 804112
  02:31:09 21 GET /produtos 200 18204
  02:47:33 40 POST /entrar 401 312
  03:02:17 8 GET /produtos 500 98
  03:05:40 21 GET /produtos 200 18204
  03:11:02 40 POST /entrar 401 312
  03:19:58 21 GET / 200 9120
  03:26:13 33 GET /fotos.zip 200 97400
  03:44:29 40 POST /entrar 401 312
  04:01:37 21 GET /ajuda 200 4077
  04:08:12 15 GET / 200 9120
  04:20:55 21 GET /carrinho 200 2210
`);
const WEB2 = log(
  `
  02:05:30 40 POST /entrar 401 312
  02:22:18 40 POST /entrar 401 312
  03:01:01 40 POST /entrar 401 312
  03:08:47 8 GET /fotos.zip 200 1200455
  03:15:20 40 POST /entrar 200 640
  03:33:09 15 GET /produtos 500 98
  03:40:41 8 GET / 200 9120
  03:52:26 33 GET /ajuda 404 153
  04:03:14 8 GET /video.mp4 200 65210
  04:17:49 15 GET /produtos 200 18204
  04:30:06 40 GET /carrinho 200 2210
`,
  "\r\n",
);
const WEB3 = log(`
  05:01:10 90 GET /segredo 200 9999999
  05:01:11 90 GET /segredo 200 9999999
  05:01:12 90 GET /segredo 200 9999999
  05:01:13 90 GET /segredo 200 9999999
`);

export const lesson: Lesson = {
  topicId: "lx-fluxos-pipes-e-filtros",
  opening:
    "A festa da firma é amanhã e a lista de convidados está fora de ordem. Você digita `sort convidados.txt > convidados.txt`. O comando termina calado e com status 0. Na hora de imprimir, o arquivo tem zero bytes. O `sort` não apagou nada, e mesmo assim os nomes sumiram. Quem esvaziou a lista?",
  goal: "No fim você separa o resultado do erro, monta uma corrente que conta o que se repete num log, limpa caracteres invisíveis e apaga uma lista de arquivos sem quebrar nomes com espaço.",
  chapters: [
    {
      id: "tres-canais",
      title: "Três canais, e quem abre o arquivo",
      covers: ["lx-fluxos-pipes-e-filtros--entrada-saida-e-erro"],
      blocks: [
        {
          k: "texto",
          text: "Todo programa nasce com três canais abertos, cada um com um número. Pelo 0 ele lê. Pelo 1 ele escreve o resultado. Pelo 2 ele reclama. No terminal, o 0 é o teclado, e o 1 e o 2 terminam na mesma tela, então parecem um canal só.",
        },
        {
          k: "diagrama",
          caption: "Os três canais de um programa",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "entrada", label: "Teclado ou arquivo", hint: "canal 0" },
              { id: "programa", label: "sort", accent: true },
              { id: "saida", label: "Resultado", hint: "canal 1" },
              { id: "erro", label: "Mensagens de erro", hint: "canal 2" },
            ],
            edges: [
              { from: "entrada", to: "programa" },
              { from: "programa", to: "saida" },
              { from: "programa", to: "erro" },
            ],
          },
        },
        {
          k: "texto",
          text: "Redirecionar é trocar a ponta de um canal por um arquivo. O programa nem fica sabendo: continua escrevendo no canal 1, e quem ligou esse canal ao arquivo foi o shell.",
        },
        {
          k: "tabela",
          caption: "Os quatro sinais do dia a dia",
          head: ["Sinal", "O que o shell faz"],
          rows: [
            ["`> arquivo`", "Liga a saída ao arquivo. Se ele não existe, cria; se existe, zera"],
            ["`>> arquivo`", "Liga a saída ao fim do arquivo, sem apagar o que havia"],
            ["`2> arquivo`", "Liga só as mensagens de erro ao arquivo, que também é zerado"],
            ["`< arquivo`", "O programa lê do arquivo em vez do teclado"],
          ],
        },
        {
          k: "terminal",
          title: "Cada canal para um lado",
          lines: [
            { cmd: "cat sexta.txt sabado.txt domingo.txt > todos.txt 2> faltou.txt" },
            { cmd: "wc -l todos.txt" },
            { out: "5 todos.txt" },
            { cmd: "cat faltou.txt" },
            { out: "cat: domingo.txt: No such file or directory" },
          ],
        },
        {
          k: "texto",
          text: "A tela ficou limpa, o resultado está inteiro e a reclamação foi guardada. Sem o `2>`, a mensagem apareceria na tela. Ela nunca se mistura ao `todos.txt` por acidente, e é para isso que existem dois canais.",
        },
        {
          k: "pense",
          question:
            "O shell abre os arquivos do redirecionamento antes de chamar o programa. Sabendo disso, o que o `sort` encontrou ao ler `convidados.txt`?",
          answer:
            "Um arquivo vazio. O shell viu o `>`, abriu `convidados.txt` para gravar e zerou o conteúdo. Só então chamou o `sort`, que leu zero linhas e escreveu zero linhas. Nada falhou, por isso o status foi 0.",
        },
        {
          k: "texto",
          text: "Há dois jeitos certos de ordenar no próprio lugar. Um é gravar em outro nome e trocar com `mv`. O outro é `sort -o convidados.txt convidados.txt`: o `-o` é uma opção do `sort`, que só abre o destino depois de ler tudo. E existe uma trava para o descuido: com `set -o noclobber`, o Bash recusa o `>` sobre arquivo que já existe.",
        },
        {
          k: "terminal",
          title: "A trava e o jeito certo",
          lines: [
            { cmd: "set -o noclobber" },
            { cmd: "sort sexta.txt > sexta.txt" },
            { out: "-bash: sexta.txt: cannot overwrite existing file" },
            { cmd: "sort -o sexta.txt sexta.txt" },
            { cmd: "cat sexta.txt" },
            { out: "Ana Lima\nBia Souza\nCaio Reis" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "resultado-de-um-lado",
            level: "aquecimento",
            title: "O resultado de um lado, a queixa do outro",
            prompt:
              "A pasta `~/inscricoes` tem um arquivo por dia, e `domingo.txt` está trancado: você não consegue ler, e tudo bem.\n- Junte os arquivos da pasta em `~/todos.txt`, com as inscrições que der para ler e nada mais.\n- Guarde em `~/erros.txt` a mensagem do que falhou, e só ela.\n- Acrescente `Davi Rocha` no fim de `~/espera.txt`, sem perder quem já está na fila.",
            setup: {
              files: {
                "/home/ana/inscricoes/sexta.txt": "Bia Souza\nAna Lima\nCaio Reis\n",
                "/home/ana/inscricoes/sabado.txt": "Rita Alves\nIvo Melo\n",
                "/home/ana/inscricoes/domingo.txt": { content: "Lia Prado\n", mode: "0000" },
                "/home/ana/espera.txt": "Nina Costa\nOtto Braga\n",
              },
            },
            goals: [
              {
                name: "`todos.txt` tem as cinco inscrições de sexta e sábado, e mais nada",
                check:
                  '[ "$(sort /home/ana/todos.txt)" = "$(printf \'Ana Lima\\nBia Souza\\nCaio Reis\\nIvo Melo\\nRita Alves\')" ]',
                hint: "Abra o arquivo com `cat`. Se a mensagem de erro está nele, os dois canais foram para o mesmo lugar.",
              },
              {
                name: "`erros.txt` guarda só a mensagem sobre `domingo.txt`",
                check:
                  "f=/home/ana/erros.txt; grep -q 'domingo.txt.*Permission denied' $f && ! grep -qv 'domingo.txt' $f",
                hint: "O canal das mensagens é o 2. Que sinal liga esse canal a um arquivo?",
              },
              {
                name: "A fila de espera tem as três pessoas, com o Davi no fim",
                check:
                  '[ "$(cat /home/ana/espera.txt)" = "$(printf \'Nina Costa\\nOtto Braga\\nDavi Rocha\')" ]',
                hint: "Um `>` zera o arquivo antes de gravar. Use o sinal que acrescenta no fim.",
              },
            ],
            solution: [
              "cat inscricoes/*.txt > todos.txt 2> erros.txt",
              "echo 'Davi Rocha' >> espera.txt",
            ],
            hints: [
              "O `cat` aceita vários arquivos e segue em frente quando um deles falha. O curinga `inscricoes/*.txt` pega os três.",
              "Na mesma linha cabem os dois destinos: um `>` para o resultado e um `2>` para as mensagens.",
              "Para a fila: `echo 'Davi Rocha' >> ~/espera.txt`, com dois sinais de maior.",
            ],
            explain:
              "O `cat` leu o que pôde e reclamou do resto, e cada parte foi para um lugar. Numa tarefa agendada, esse segundo arquivo é o primeiro que você abre de manhã: vazio, correu tudo bem; com linhas, ele diz o que faltou. Um limite: `cat` e `>>` colam os bytes e não põem quebra de linha. Se `sabado.txt` acabasse sem ela, o último nome grudaria no primeiro de `sexta.txt`, que vem logo depois, com status 0. `tail -c 1 sabado.txt | wc -l` responde 0 quando a quebra falta.",
          },
        },
      ],
    },
    {
      id: "a-ordem-importa",
      title: "Os dois no mesmo arquivo, na ordem certa",
      covers: ["lx-fluxos-pipes-e-filtros--juntar-saida-e-erro"],
      blocks: [
        {
          k: "texto",
          text: "Às vezes você quer o contrário: tudo num arquivo só, para ler o que aconteceu em sequência. Isso se escreve `> tudo.log 2>&1`. O pedaço `2>&1` diz: ligue o canal 2 ao lugar onde o canal 1 está ligado agora. O `&` avisa que o 1 é um canal, e não um arquivo chamado `1`.",
        },
        {
          k: "texto",
          text: "A palavra que causa acidente é agora. O shell lê os redirecionamentos da esquerda para a direita, e o `2>&1` copia o destino daquele instante. Se o canal 1 mudar depois, o 2 não vai junto.",
        },
        {
          k: "comparacao",
          left: {
            title: "Primeiro o arquivo",
            verdict: "prefira",
            text: "O canal 1 vai para o arquivo. Depois o 2 copia o destino do 1, que já é o arquivo. Os dois ficam juntos.",
            code: { lang: "bash", code: "cat sexta.txt domingo.txt > tudo.log 2>&1" },
          },
          right: {
            title: "Primeiro a cópia",
            verdict: "evite",
            text: "O canal 2 copia o destino do 1, que ainda é a tela. Só então o 1 vai para o arquivo. O erro continua na tela.",
            code: { lang: "bash", code: "cat sexta.txt domingo.txt 2>&1 > tudo.log" },
          },
        },
        {
          k: "terminal",
          title: "A mesma linha nas duas ordens",
          lines: [
            { cmd: "cat sexta.txt domingo.txt > tudo.log 2>&1" },
            { cmd: "cat sexta.txt domingo.txt 2>&1 > tudo.log" },
            { out: "cat: domingo.txt: No such file or directory" },
          ],
        },
        {
          k: "texto",
          text: "No Bash existe o atalho `&> tudo.log`, que faz os dois de uma vez. Ele não faz parte do `sh` padrão, então em script para `sh` use a forma longa.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "`2> /dev/null` joga a pista fora",
          text: "`/dev/null` engole o que recebe. Serve quando você já sabe quais mensagens vêm e decidiu que elas não importam, como as pastas proibidas numa busca em `/etc`. Usado para calar um erro que você não entendeu, ele adia o problema e some com a única explicação.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "para-onde-vai-cada-canal",
            level: "pratica",
            title: "Para onde vai cada canal",
            prompt:
              "O programa `./copia.sh` escreve o progresso no canal 1 e as falhas no canal 2. Ligue cada final de linha ao que acontece. Leia da esquerda para a direita.",
            pairs: [
              { left: "`> f.log 2>&1`", right: "Progresso e falhas ficam no arquivo" },
              {
                left: "`2>&1 > f.log`",
                right: "Progresso fica no arquivo, falhas aparecem na tela",
              },
              {
                left: "`2> f.log`",
                right: "Falhas ficam no arquivo, progresso aparece na tela",
              },
              {
                left: "`> f.log 2> /dev/null`",
                right: "Progresso fica no arquivo, falhas somem",
              },
              { left: "`> /dev/null 2> f.log`", right: "Falhas ficam no arquivo, progresso some" },
            ],
            hints: [
              "Escreva 1 e 2 num papel, cada um com uma seta para a tela. Leia um sinal por vez e mude só a seta que ele manda.",
              "Em `2>&1 > f.log`, na hora do primeiro sinal o canal 1 ainda aponta para a tela.",
            ],
            explain:
              "O caso traiçoeiro é o segundo. Ele parece guardar tudo, e no dia da falha o arquivo só tem o progresso. Em tarefa agendada, onde não há tela, as falhas se perdem ou viram e-mail que ninguém lê.",
          },
        },
      ],
    },
    {
      id: "o-que-entra-pelo-zero",
      title: "O que entra pelo canal 0",
      covers: ["lx-fluxos-pipes-e-filtros--pipe-e-tee", "lx-fluxos-pipes-e-filtros--here-doc"],
      blocks: [
        {
          k: "texto",
          text: "O pipe, `|`, liga o canal 1 do programa da esquerda ao canal 0 do programa da direita. Nada passa pelo disco. Os dois rodam ao mesmo tempo: o segundo já trabalha enquanto o primeiro ainda produz. Cada programa faz uma coisa pequena, e você junta as peças conforme a pergunta.",
        },
        {
          k: "terminal",
          title: "O que passa pelo pipe, e o que não passa",
          lines: [
            { cmd: "cat sexta.txt domingo.txt | wc -l" },
            { out: "cat: domingo.txt: No such file or directory\n3" },
            { cmd: "echo $?" },
            { out: "0" },
          ],
        },
        {
          k: "texto",
          text: "Há duas lições nessa tela. O erro foi direto para ela, porque o pipe só carrega o canal 1; o `wc` contou três linhas, e não quatro. E o status foi 0 mesmo com o `cat` falhando, porque a linha inteira responde com o status do último programa.",
        },
        {
          k: "texto",
          text: "Para guardar um passo do meio sem interromper a corrente, use o `tee`. Ele grava uma cópia no arquivo e deixa tudo seguir. Com `-a` ele acrescenta em vez de zerar.",
        },
        {
          k: "terminal",
          title: "Uma cópia no meio do caminho",
          lines: [
            { cmd: "sort sexta.txt sabado.txt | tee ordenados.txt | wc -l" },
            { out: "5" },
            { cmd: "head -n 2 ordenados.txt" },
            { out: "Ana Lima\nBia Souza" },
          ],
        },
        {
          k: "texto",
          text: "O canal 0 também aceita um texto escrito ali mesmo, no próprio comando. Isso se chama here-doc: `<<EOF` manda tudo que vem abaixo, até uma linha que contenha só `EOF`. É assim que um tutorial cria um arquivo de configuração sem abrir editor. As aspas no marcador decidem se o shell mexe no texto.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Dois here-docs, com e sem aspas",
          code: "cat <<EOF\npasta=$HOME/dados\nEOF\ncat > app.conf <<'EOF'\npasta=$HOME/dados\nporta=8080\nEOF\ncat app.conf\nwc -w <<< 'duas palavras'",
          notes: [
            { from: 1, text: "Marcador sem aspas: o shell troca `$HOME` pelo valor." },
            {
              from: 4,
              text: "Marcador entre aspas: o texto vai como está. É o que você quer para configuração e script.",
            },
            { from: 9, text: "`<<<` passa uma linha só. Existe no Bash, não no `sh`." },
          ],
          output: "pasta=/home/ana/dados\npasta=$HOME/dados\nporta=8080\n2",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "com-e-sem-aspas-no-marcador",
            level: "aquecimento",
            title: "Com e sem aspas no marcador",
            prompt:
              "A primeira linha guarda `bia` na variável `nome`. O que aparece na tela? São quatro linhas.",
            lang: "bash",
            code: "nome=bia\ncat <<FIM | sort\nturno: noite\ndona: $nome\nFIM\ncat <<'FIM' | tee copia.txt\ndona: $nome\nFIM\nwc -l < copia.txt",
            accept: ["dona: bia\nturno: noite\ndona: $nome\n1"],
            hints: [
              "O primeiro here-doc passa pelo `sort` antes de aparecer.",
              "O segundo marcador tem aspas, então `$nome` fica literal. O `tee` grava e também mostra.",
            ],
            explain:
              "O marcador pode ser qualquer palavra: `EOF` é só costume. Um here-doc sem aspas é ótimo para preencher um modelo com valores, e um desastre para gravar um script, porque cada `$` dele é trocado na hora da criação.",
          },
        },
      ],
    },
    {
      id: "olhe-as-pontas",
      title: "Olhe as pontas antes de processar",
      covers: ["lx-fluxos-pipes-e-filtros--ver-sem-abrir-tudo"],
      blocks: [
        {
          k: "texto",
          text: "Um log de um milhão de linhas em `cat` só faz a tela correr. Antes de contar qualquer coisa, você precisa de duas respostas: que cara tem uma linha e quantas são.",
        },
        {
          k: "terminal",
          title: "Uma amostra e o tamanho",
          lines: [
            { cmd: "head -n 3 acesso.log" },
            {
              out: "2026-03-10 08:01:12 10.0.0.7 POST /entrar 401 312\n2026-03-10 08:01:15 10.0.0.7 POST /entrar 401 312\n2026-03-10 08:02:40 10.0.0.12 GET /produtos 200 18204",
            },
            { cmd: "wc -l acesso.log" },
            { out: "24 acesso.log" },
          ],
        },
        {
          k: "texto",
          text: "Conte as colunas agora, com a amostra na frente: data, hora, endereço, método, caminho, status e bytes. São esses números que você vai passar aos filtros. O endereço é a 3, o caminho é a 5, os bytes são a 7.",
        },
        {
          k: "lista",
          items: [
            "`less acesso.log` abre sem carregar tudo. `/` busca, `G` vai ao fim, `q` sai.",
            "`tail -n 50` mostra o fim, onde está o que acabou de acontecer. `tail -n +2` começa na linha 2, bom para pular o cabeçalho de uma planilha.",
            "`nl` numera as linhas. `zcat log.gz` lê o compactado sem descompactar no disco.",
            "`tail -f` fica parado mostrando o que chega. `Ctrl+C` encerra.",
          ],
        },
        {
          k: "texto",
          text: "Log de servidor passa por rotação: de tempos em tempos o sistema renomeia `app.log` para `app.log.1` e cria um `app.log` novo. O `tail -f` segue o arquivo que abriu, qualquer que seja o nome dele agora. O `tail -F` segue o nome: quando um arquivo novo aparece ali, ele passa a ler esse.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-telao-parou",
            level: "aquecimento",
            title: "O telão parou à meia-noite",
            prompt:
              "Você deixou `tail -f /var/log/app.log` num telão. À meia-noite houve rotação. De manhã, o telão mostra as mesmas linhas de ontem, e `tail -n 5 /var/log/app.log`, em outra janela, traz linhas de agora. O que explica o telão?",
            options: [
              {
                text: "O programa ficou sem permissão de gravar no arquivo novo",
                correct: false,
                feedback:
                  "A outra janela mostra linhas de agora no arquivo novo, então a gravação funciona.",
              },
              {
                text: "O `tail` ainda segue o arquivo antigo, hoje com outro nome",
                correct: true,
                feedback:
                  "Ele abriu um arquivo, e a rotação só mudou o nome dele. Com `-F`, ele teria percebido a troca.",
              },
              {
                text: "O `tail -f` encerra quando passa muito tempo sem linha nova",
                correct: false,
                feedback:
                  "Ele espera para sempre. Ele continua vivo, à espera de linhas num arquivo em que ninguém mais grava.",
              },
              {
                text: "A rotação apagou o conteúdo que o `tail` estava lendo na hora",
                correct: false,
                feedback:
                  "A rotação comum renomeia. O conteúdo de ontem está inteiro em `app.log.1`.",
              },
            ],
            hints: [
              "Compare as duas janelas: uma abriu o arquivo ontem, a outra abriu agora pelo nome.",
              "O nome é só uma entrada na pasta. O que o `tail` segura depois de abrir?",
            ],
            explain:
              "É o mesmo mecanismo do arquivo apagado e ainda aberto: o programa segura o inode, não o nome. Para acompanhar log de servidor, crie o hábito do `-F`.",
          },
        },
      ],
    },
    {
      id: "contar-o-que-se-repete",
      title: "Contar o que se repete",
      covers: ["lx-fluxos-pipes-e-filtros--ordenar-e-contar"],
      blocks: [
        {
          k: "texto",
          text: "Pergunta: que endereços mais bateram no servidor? Monte a corrente um estágio por vez e olhe a saída de cada um antes de acrescentar o próximo. Quando algo der errado, você sabe em que peça foi.",
        },
        {
          k: "terminal",
          title: "Um estágio por vez",
          lines: [
            { cmd: "cut -d' ' -f3 acesso.log | head -n 3" },
            { out: "10.0.0.7\n10.0.0.7\n10.0.0.12" },
            { cmd: "cut -d' ' -f3 acesso.log | sort | uniq -c" },
            {
              out: "      6 10.0.0.12\n      4 10.0.0.31\n      2 10.0.0.44\n      3 10.0.0.5\n      9 10.0.0.7",
            },
            { cmd: "cut -d' ' -f3 acesso.log | sort | uniq -c | sort -rn | head -n 2" },
            { out: "      9 10.0.0.7\n      6 10.0.0.12" },
          ],
        },
        {
          k: "texto",
          text: "O `cut` recorta a coluna, o primeiro `sort` põe os iguais lado a lado, o `uniq -c` junta e conta, o segundo `sort` ordena pela contagem e o `head` corta. O primeiro `sort` parece dispensável e não é: o `uniq` compara cada linha só com a anterior. Se as repetições estão separadas, cada bloco vira uma contagem própria.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "o-uniq-so-olha-para-tras",
            level: "aquecimento",
            title: "O `uniq` só olha para trás",
            prompt:
              "O `printf` escreve uma palavra por linha. Que número cada uma das três linhas imprime?",
            lang: "bash",
            code: "printf 'web\\nweb\\nbanco\\nweb\\n' | uniq | wc -l\nprintf 'web\\nweb\\nbanco\\nweb\\n' | sort -u | wc -l\nprintf '9\\n100\\n10\\n' | sort | tail -n 1",
            accept: ["3\n2\n9"],
            hints: [
              "Na primeira linha, o `uniq` junta só vizinhas: `web`, `banco`, `web`.",
              "Sem `-n`, o `sort` compara letra por letra, da esquerda para a direita. `1` vem antes de `9`.",
            ],
            explain:
              "`100` antes de `9` é a ordem de dicionário, a mesma que faz `foto10` vir antes de `foto2`. Com `sort -n` a última linha seria `100`.",
          },
        },
        {
          k: "tabela",
          caption: "Opções do `sort` que você vai usar toda semana",
          head: ["Opção", "Efeito"],
          rows: [
            ["`-n`", "Compara como número: 9 antes de 100"],
            ["`-h`", "Entende tamanhos como `2K` e `1G`, os que o `du -h` escreve"],
            ["`-r`", "Inverte: maior primeiro"],
            ["`-k7,7`", "Usa só a coluna 7. Sem o segundo 7, usa da 7 até o fim da linha"],
            ["`-t:`", "Diz que as colunas são separadas por dois-pontos"],
            ["`-u`", "Tira as repetidas, sem contar"],
          ],
        },
        {
          k: "texto",
          text: "As opções se juntam. `sort -k7,7nr acesso.log | head -n 5` mostra as cinco linhas com as maiores respostas: coluna 7, como número, do maior para o menor.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "os-mais-pedidos",
            level: "pratica",
            title: "Os caminhos mais pedidos",
            prompt:
              "`~/acesso.log` tem o formato desta aula. Responda gravando dois arquivos:\n- `~/caminhos.txt`: os três caminhos mais pedidos, do mais pedido para o menos, cada um com a contagem na frente.\n- `~/quantos.txt`: um número só, quantos endereços diferentes apareceram.\nMonte cada corrente na tela primeiro. Grave quando a saída estiver certa.",
            setup: { files: { "/home/ana/acesso.log": ACESSO } },
            goals: [
              {
                name: "`caminhos.txt` traz os três mais pedidos, em ordem e com a contagem",
                check:
                  "[ \"$(awk '{print $1, $2}' /home/ana/caminhos.txt)\" = \"$(printf '8 /entrar\\n6 /produtos\\n5 /')\" ]",
                hint: "Se o mesmo caminho aparece em mais de uma linha, faltou pôr os iguais lado a lado antes de contar.",
              },
              {
                name: "`quantos.txt` tem o total de endereços diferentes",
                check: '[ "$(tr -d " \\n" < /home/ana/quantos.txt)" = 5 ]',
                hint: "São três peças: recortar a coluna 3, tirar as repetidas e contar linhas.",
              },
            ],
            solution: [
              "cut -d' ' -f5 acesso.log | sort | uniq -c | sort -rn | head -n 3 > caminhos.txt",
              "cut -d' ' -f3 acesso.log | sort -u | wc -l > quantos.txt",
            ],
            hints: [
              "O caminho é a coluna 5. Comece por `cut -d' ' -f5 acesso.log | head`.",
              "A contagem é sempre a mesma sequência: `sort | uniq -c | sort -rn | head -n 3`.",
              "Para os endereços: `cut -d' ' -f3 acesso.log | sort -u | wc -l`.",
            ],
            explain:
              "Olhe quem lidera: `/entrar`, com um endereço errando a senha seis vezes seguidas. A contagem não acusa ninguém, mas aponta onde olhar primeiro. A mesma linha serve para status, para usuário e para nome de programa: só muda a coluna do `cut`.",
          },
        },
      ],
    },
    {
      id: "colunas-e-bytes",
      title: "Colunas, e o que você não vê",
      covers: [
        "lx-fluxos-pipes-e-filtros--recortar-e-colar",
        "lx-fluxos-pipes-e-filtros--ver-os-bytes",
      ],
      blocks: [
        {
          k: "texto",
          text: "O `cut` é literal: cada separador abre um campo novo. Com `:` em `/etc/passwd` isso funciona bem. Em saída alinhada com vários espaços, cada espaço a mais vira um campo vazio. O `tr -s ' '` aperta os repetidos num só, e aí as colunas voltam ao lugar.",
        },
        {
          k: "terminal",
          title: "Espaço demais, campo vazio",
          lines: [
            { cmd: "cut -d: -f1,7 /etc/passwd | head -n 1" },
            { out: "root:/bin/bash" },
            { cmd: "cut -d' ' -f3 acesso.log | sort | uniq -c | sort -rn | head -n 1" },
            { out: "      9 10.0.0.7" },
            {
              cmd: "cut -d' ' -f3 acesso.log | sort | uniq -c | sort -rn | head -n 1 | tr -s ' ' | cut -d' ' -f3",
            },
            { out: "10.0.0.7" },
          ],
        },
        {
          k: "texto",
          text: "Por que campo 3, se só há duas palavras? A linha do `uniq -c` começa com espaço. Apertados, os espaços da frente viram um, e antes dele existe um campo 1 vazio. A contagem é o 2 e o endereço é o 3. Isso vale até 999.999: com um milhão, o número encosta na margem, o espaço da frente some e o endereço vira o campo 2. O `awk`, que vem dois tópicos adiante, conta as colunas do jeito que você lê.",
        },
        {
          k: "lista",
          items: [
            "`cut -s` descarta a linha que não tem o separador. Sem ele, o `cut` devolve essa linha inteira, e uma linha em branco vira um valor vazio na lista.",
            "`tr a-z A-Z` troca caracteres, `tr -d ';'` apaga. Ele só lê o canal 0: use `<` ou pipe.",
            "`paste -sd,` junta todas as linhas numa só, separadas por vírgula.",
            "`split -l 1000 grande.csv parte-` divide em pedaços de mil linhas: `parte-aa`, `parte-ab` e assim por diante.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "das-colunas-tortas-a-uma-linha",
            level: "pratica",
            title: "Das colunas tortas a uma linha",
            prompt:
              "`discos.txt` tem as colunas alinhadas com vários espaços, como no comentário. Complete a corrente para ela imprimir `/,/dados,/fotos`.",
            lang: "bash",
            template:
              "# /dev/sda2   40G   12G   /\n# /dev/sdb1   10G    9G   /dados\n# /dev/sdc1    5G  800M   /fotos\ntr {{1}} ' ' < discos.txt | cut -d' ' {{2}} | paste {{3}}",
            blanks: [
              { accept: ["-s", "--squeeze-repeats"] },
              { accept: ["-f4", "-f 4", "--fields=4", "-f4-", "-f 4-"] },
              {
                accept: [
                  "-sd,",
                  "-sd ,",
                  "-sd','",
                  "-sd ','",
                  '-sd","',
                  '-sd ","',
                  "-s -d,",
                  "-s -d ,",
                  "-s -d','",
                  "-s -d ','",
                  '-s -d","',
                  '-s -d ","',
                  "-d, -s",
                  "-d , -s",
                  "-d',' -s",
                  "-d ',' -s",
                  '-d"," -s',
                  '-d "," -s',
                  "-sd, -",
                  "-s -d, -",
                  "-d, -s -",
                ],
              },
            ],
            hints: [
              "Primeiro aperte os espaços repetidos. Depois conte as colunas: dispositivo, tamanho, uso, pasta.",
              "O `paste` precisa de duas informações: juntar em série (`-s`) e qual é o separador (`-d`).",
            ],
            explain:
              "Sem o `tr -s`, o campo 4 da primeira linha seria vazio, porque os três espaços depois de `/dev/sda2` já gastam os campos 2 e 3. O `cut` não avisa: ele devolve linhas em branco e status 0.",
          },
        },
        {
          k: "texto",
          text: "Há um defeito que resiste a tudo isso. Duas linhas parecem idênticas na tela, e o `uniq` insiste em contá-las à parte, ou a comparação com outra lista nunca bate. O que difere não aparece: um espaço no fim, um tab, ou o `\\r` que o Windows põe antes de cada quebra de linha. O `cat -A` mostra os três.",
        },
        {
          k: "terminal",
          title: "O `\\r` que veio da planilha",
          lines: [
            { cmd: "cat turma.csv" },
            { out: "nome;codigo\nAna;A17\nBia;B02" },
            { cmd: "cat -A turma.csv" },
            { out: "nome;codigo^M$\nAna;A17^M$\nBia;B02^M$" },
            { cmd: "tr -d '\\r' < turma.csv > limpo.csv" },
            { cmd: "cat -A limpo.csv" },
            { out: "nome;codigo$\nAna;A17$\nBia;B02$" },
          ],
        },
        {
          k: "texto",
          text: "`^M` é o `\\r`, `^I` é um tab, e o `$` marca onde a linha acaba: se há espaço antes dele, você achou o intruso. O `od -c arquivo` mostra byte por byte quando nem isso basta. E para saber se dois arquivos são iguais de verdade, `cmp a b` fica calado quando são, enquanto `sha256sum` serve para comparar arquivos em máquinas diferentes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "a-planilha-que-nunca-bate",
            level: "pratica",
            title: "A planilha que nunca bate",
            prompt:
              "O RH mandou `~/crachas.csv`, exportado no Windows: uma linha de cabeçalho, depois `nome;setor;codigo`, e uma linha em branco no fim. O sistema da portaria recusa os códigos, e na tela eles parecem perfeitos. Grave em `~/codigos.txt` só a coluna do código, sem o cabeçalho, em ordem, sem repetição, sem linha vazia e sem nenhum caractere invisível além da quebra de linha comum.",
            setup: {
              files: {
                "/home/ana/crachas.csv":
                  "nome;setor;codigo\r\nRita Alves;caixa;C31\r\nIvo Melo;estoque;A17\r\nNina Costa;caixa;B02\r\nIvo Melo;estoque;A17\r\nOtto Braga;loja;C08\r\nNina Costa;loja;B02\r\n\r\n",
              },
            },
            goals: [
              {
                name: "`codigos.txt` não tem `\\r`, tab nem espaço",
                check:
                  'f=/home/ana/codigos.txt; [ -s $f ] && [ "$(tr -d \'\\r\\t \' < $f | wc -c)" = "$(wc -c < $f)" ]',
                hint: "`cat -A ~/codigos.txt` mostra o que sobrou antes do `$`.",
              },
              {
                name: "Os quatro códigos aparecem uma vez cada, em ordem, sem cabeçalho nem linha vazia",
                check:
                  "[ \"$(tr -d '\\r' < /home/ana/codigos.txt)\" = \"$(printf 'A17\\nB02\\nC08\\nC31')\" ]",
                hint: "O cabeçalho sai com `tail -n +2`. Para ordenar e tirar repetidos, uma peça só resolve. Uma linha vazia no começo é a linha em branco da planilha: `cut -s` a descarta.",
              },
            ],
            solution: [
              "tail -n +2 crachas.csv | tr -d '\\r' | cut -s -d';' -f3 | sort -u > codigos.txt",
            ],
            hints: [
              "Confirme a suspeita com `cat -A ~/crachas.csv`. O que aparece antes de cada `$`?",
              "São quatro peças: pular a primeira linha, apagar o `\\r`, recortar a coluna 3 com `;`, só de quem tem `;`, e ordenar sem repetir.",
              "`tail -n +2 crachas.csv | tr -d '\\r' | cut -s -d';' -f3 | sort -u`. Falta só gravar.",
            ],
            explain:
              'O `\\r` fica no fim da linha, então quem o recebe é a última coluna. Se você recortasse só o nome, o defeito nem apareceria. Por isso um arquivo do Windows às vezes funciona por meses e quebra no dia em que alguém muda a ordem das colunas. O `cut` também não conhece aspas: em `"Souza; Ana";caixa;C31`, ele devolve `caixa`. Planilha com `;` dentro de um campo pede um programa que leia CSV.',
          },
        },
      ],
    },
    {
      id: "de-linha-para-argumento",
      title: "De linha para argumento",
      covers: ["lx-fluxos-pipes-e-filtros--xargs"],
      blocks: [
        {
          k: "texto",
          text: "`rm`, `chmod` e `mkdir` não leem o canal 0: eles esperam nomes na linha de comando. Mandar uma lista por pipe não adianta. O `xargs` faz a ponte: lê a entrada e monta a linha com o que leu.",
        },
        {
          k: "terminal",
          title: "A ponte, com o ensaio na frente",
          lines: [
            { cmd: "echo velho.txt | rm" },
            { out: "rm: missing operand\nTry 'rm --help' for more information." },
            { cmd: "find envios -name '*.tmp' | xargs -n1 echo rm" },
            { out: "rm envios/nota.tmp\nrm envios/rascunho\nrm 1.tmp" },
          ],
        },
        {
          k: "texto",
          text: "O `echo` na frente do `rm` só mostra o que seria executado, e o `-n1` manda um item por vez, então cada linha é um alvo. Foi o ensaio que revelou o desastre: o arquivo se chama `rascunho 1.tmp`, e o `xargs` o partiu no espaço. Sem o `echo`, você apagaria `envios/rascunho`, um arquivo que não estava na lista.",
        },
        {
          k: "texto",
          text: "Espaço, aspas e até quebra de linha podem fazer parte de um nome. O único caractere que não pode, além da barra, é o byte zero. Então separe por ele: `-print0` faz o `find` terminar cada nome com zero, e `-0` faz o `xargs` quebrar só ali.",
        },
        {
          k: "terminal",
          title: "A mesma lista, sem quebrar",
          lines: [
            { cmd: "find envios -name '*.tmp' -print0 | xargs -0 -n1 echo rm" },
            { out: "rm envios/nota.tmp\nrm envios/rascunho 1.tmp" },
          ],
        },
        {
          k: "lista",
          items: [
            "`-n1` chama o programa uma vez por item. Sem ele, o `xargs` junta o máximo que couber numa chamada.",
            "`-P4` roda até quatro ao mesmo tempo, bom para converter imagens ou baixar arquivos. A ordem da saída deixa de ser garantida.",
            "`-r` não executa nada se a entrada veio vazia. Sem ele, o `xargs` do GNU chama o programa uma vez sem argumento.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "apague-so-os-temporarios",
            level: "pratica",
            title: "Apague só os temporários",
            prompt:
              "O programa de envio deixou arquivos `.tmp` em `~/envios` e nas pastas de dentro. O arquivo `rascunho`, sem extensão, é o texto original da campanha e não tem cópia.\n- Primeiro grave em `~/lista.txt` o que vai ser apagado, um por linha, e leia a lista.\n- Depois apague todos os `.tmp`, e nada além deles.",
            setup: {
              files: {
                "/home/ana/envios/rascunho": "Texto original da campanha de abril.\n",
                "/home/ana/envios/rascunho 1.tmp": "versao 1\n",
                "/home/ana/envios/rascunho 2.tmp": "versao 2\n",
                "/home/ana/envios/nota fiscal.pdf": "nota\n",
                "/home/ana/envios/video.tmp": "video\n",
                "/home/ana/envios/antigos/capa nova.tmp": "capa\n",
                "/home/ana/envios/antigos/capa nova.svg": "<svg/>\n",
              },
            },
            goals: [
              {
                name: "`lista.txt` mostra os quatro `.tmp`, um por linha",
                check:
                  "[ \"$(sed 's|.*/||' /home/ana/lista.txt | sort)\" = \"$(printf 'capa nova.tmp\\nrascunho 1.tmp\\nrascunho 2.tmp\\nvideo.tmp')\" ]",
                hint: "O `find` com `-name '*.tmp'` já escreve um caminho por linha. Se ela ficou vazia, você apagou antes de listar.",
              },
              {
                name: "Não sobrou nenhum `.tmp`",
                check:
                  "[ -d /home/ana/envios ] && [ -z \"$(find /home/ana/envios -name '*.tmp')\" ]",
                hint: "Procure também em `antigos`. O curinga `*.tmp` do shell não entra nas pastas de dentro.",
              },
              {
                name: "O rascunho, a nota e a capa em SVG continuam inteiros",
                check:
                  "cd /home/ana/envios && grep -q 'campanha de abril' rascunho && [ -s 'nota fiscal.pdf' ] && [ -s 'antigos/capa nova.svg' ]",
                hint: "Se o `rascunho` sumiu, o nome com espaço foi partido em dois. Recomece o exercício e ensaie com `echo`.",
              },
            ],
            solution: [
              "find envios -name '*.tmp' > lista.txt",
              "cat lista.txt",
              "find envios -name '*.tmp' -print0 | xargs -0 -r rm",
            ],
            hints: [
              "Um comando só para listar, `find envios -name '*.tmp'`, com a saída gravada em `lista.txt`.",
              "Ensaie: `find envios -name '*.tmp' -print0 | xargs -0 -n1 echo rm`. Cada linha precisa ser um arquivo inteiro.",
              "Está certo? Repita a linha sem o `echo` e com `-r`, para o `rm` nem ser chamado quando a lista vier vazia.",
            ],
            explain:
              "A lista gravada antes serve de recibo: se alguém perguntar o que sumiu, você responde. O `find` tem o próprio `-delete`, que dispensa o `xargs`, e o próximo tópico mostra onde ele morde. O par `-print0` e `-0` continua útil para todo programa que recebe nomes.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "o-relatorio-da-madrugada",
    level: "desafio",
    title: "O relatório da madrugada",
    prompt:
      "Três servidores deixaram logs em `~/logs`, no formato desta aula. `web3.log` está trancado de propósito, e o relatório vale sem ele. Um dos outros passou por um Windows. Crie a pasta `~/relatorio` com cinco arquivos:\n- `avisos.txt`: a mensagem de erro do arquivo que não abriu, e só ela.\n- `enderecos.txt`: os três endereços com mais requisições somando os logs, do maior para o menor, só o endereço.\n- `status.txt`: cada status que apareceu, com a contagem na frente.\n- `maiores.txt`: os cinco maiores tamanhos de resposta, só o número, do maior para o menor.\n- `hora.txt`: a hora com mais requisições, em dois algarismos.\nNão altere os logs.",
    setup: {
      files: {
        "/home/ana/logs/web1.log": WEB1,
        "/home/ana/logs/web2 antigo.log": WEB2,
        "/home/ana/logs/web3.log": { content: WEB3, mode: "0000" },
      },
    },
    goals: [
      {
        name: "`avisos.txt` guarda só a queixa sobre `web3.log`",
        check:
          "f=/home/ana/relatorio/avisos.txt; grep -q 'web3.log.*Permission denied' $f && ! grep -qv 'web3.log' $f",
        hint: "Leia os três com um curinga e mande o canal 2 para esse arquivo.",
      },
      {
        name: "`enderecos.txt` tem os três primeiros, em ordem",
        check:
          '[ "$(cat /home/ana/relatorio/enderecos.txt)" = "$(printf \'10.0.0.40\\n10.0.0.21\\n10.0.0.8\')" ]',
        hint: "Some os dois logs antes de contar. A contagem não entra no arquivo: aperte os espaços e recorte o campo do endereço.",
      },
      {
        name: "`status.txt` conta cada status uma vez",
        check:
          "[ \"$(awk '{print $1, $2}' /home/ana/relatorio/status.txt | sort)\" = \"$(printf '1 404\\n15 200\\n2 500\\n6 401')\" ]",
        hint: "O status é a coluna 6. Faltou um `sort` antes do `uniq -c`?",
      },
      {
        name: "`maiores.txt` tem os cinco maiores, sem caractere invisível",
        check:
          '[ "$(cat /home/ana/relatorio/maiores.txt)" = "$(printf \'1200455\\n804112\\n97400\\n65210\\n18204\')" ]',
        hint: "Passe por `cat -A`. Se há `^M`, limpe o `\\r`; se `97400` veio primeiro, falta comparar como número.",
      },
      {
        name: "`hora.txt` tem a hora de pico",
        check: '[ "$(cat /home/ana/relatorio/hora.txt)" = 03 ]',
        hint: "A hora está na coluna 2, antes do primeiro dois-pontos. São dois `cut`, com separadores diferentes.",
      },
      {
        name: "Os logs continuam como estavam",
        check: `[ "$(stat -c %s /home/ana/logs/web1.log '/home/ana/logs/web2 antigo.log' | paste -sd,)" = ${WEB1.length},${WEB2.length} ] && [ "$(stat -c %a /home/ana/logs/web3.log)" = 0 ]`,
        hint: "Trabalhe numa cópia limpa fora de `~/logs`. O arquivo trancado continua trancado.",
      },
    ],
    solution: [
      "mkdir -p relatorio",
      "cat logs/*.log 2> relatorio/avisos.txt | tr -d '\\r' > tudo.log",
      "cut -d' ' -f3 tudo.log | sort | uniq -c | sort -rn | head -n 3 | tr -s ' ' | cut -d' ' -f3 > relatorio/enderecos.txt",
      "cut -d' ' -f6 tudo.log | sort | uniq -c > relatorio/status.txt",
      "cut -d' ' -f7 tudo.log | sort -rn | head -n 5 > relatorio/maiores.txt",
      "cut -d' ' -f2 tudo.log | cut -d: -f1 | sort | uniq -c | sort -rn | head -n 1 | tr -s ' ' | cut -d' ' -f3 > relatorio/hora.txt",
    ],
    hints: [
      "Comece por uma cópia só, limpa: `cat logs/*.log`, com o erro para `avisos.txt`, passando por `tr -d '\\r'`, gravada em `~/tudo.log`. As outras quatro respostas saem dela.",
      "Endereço, status e hora usam a mesma sequência: recortar, `sort`, `uniq -c`, `sort -rn`, `head`. Muda o que você recorta.",
      "Para tirar a contagem da frente: `tr -s ' ' | cut -d' ' -f3`. Para o tamanho, basta recortar a coluna 7 e ordenar como número.",
    ],
    explain:
      "Juntar e limpar primeiro economizou quatro consertos: o `\\r` saiu num lugar só, e o nome com espaço foi resolvido pelo curinga, que entrega cada arquivo inteiro ao `cat`. Nenhum log sozinho daria a resposta certa de endereço. E `avisos.txt` diz a quem ler o relatório que um servidor ficou de fora, que é tão importante quanto os números.",
  },
  recap: [
    "O shell abre e zera os arquivos antes de o programa começar. Nunca leia e grave o mesmo arquivo com `>`: use outro nome ou `sort -o`.",
    "`> arquivo 2>&1` junta os canais, nessa ordem. O pipe só carrega a saída, e o status é o do último programa.",
    "`sort | uniq -c | sort -rn | head` conta o que se repete. O primeiro `sort` é obrigatório.",
    "Colunas alinhadas pedem `tr -s ' '` antes do `cut`. Quando duas linhas iguais não batem, `cat -A` mostra o intruso.",
    "Nomes de arquivo viajam com `-print0` e `xargs -0`, e o `echo` na frente ensaia antes de apagar.",
  ],
};
