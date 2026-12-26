import type { Lesson } from "@/domain/lesson";

const RESUMO = `cat > resumo-pasta.sh <<'FIM'
#!/usr/bin/env bash
uso() { echo "uso: resumo-pasta.sh [-n ITENS] PASTA"; }

itens=5
while getopts 'n:h' opcao; do
  case $opcao in
    n) itens=$OPTARG ;;
    h) uso; exit 0 ;;
    *) uso >&2; exit 2 ;;
  esac
done
shift $((OPTIND - 1))

if [[ $# -ne 1 || -z $1 ]]; then
  uso >&2
  exit 2
fi
if ! [[ $itens =~ ^[0-9]+$ ]]; then
  echo "-n pede um número, e veio: $itens" >&2
  exit 2
fi
pasta=$1
if ! [[ -d $pasta && -r $pasta && -x $pasta ]]; then
  echo "não consigo ler a pasta: $pasta" >&2
  exit 1
fi
[[ $pasta == /* ]] || pasta=./$pasta   # o find confundiria "-p" com opção

# as três partes saem desta mesma busca; a barra no fim entra em link para pasta
arquivos() { find "$pasta/" -maxdepth 1 -type f "$@"; }

n=0
bytes=0
while read -r tamanho; do
  n=$((n + 1))
  bytes=$((bytes + tamanho))
done < <(arquivos -printf '%s\\n')
echo "arquivos: $n"
echo "bytes: $bytes"

arquivos -printf '%s %f\\n' | sort -rn | head -n "$itens"

arquivos -printf '%f\\n' | while IFS= read -r nome; do
  case $nome in
    *.*) echo "\${nome##*.}" ;;
    *) echo "sem extensão" ;;
  esac
done | sort | uniq -c
FIM`;

export const lesson: Lesson = {
  topicId: "lx-shell-script",
  opening:
    // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
    "Um colega pede a linha que você usa para trocar `.JPG` por `.jpg`, e você manda: `for f in $(ls *.JPG); do mv $f ${f%.JPG}.jpg; done`. Com você, sempre funcionou. A pasta dele tem quatro fotos: `bolo.JPG`, `bolo.jpg`, `mar.JPG` e `foto da praia.JPG`. O comando mostra três erros, e no fim sobram três fotos. Para onde foi a quarta?",
  goal: "No fim você escreve um script com argumento, valor padrão, opção e mensagem de uso, percorre arquivos de qualquer nome sem perder nenhum e devolve um status em que o próximo programa pode confiar.",
  chapters: [
    {
      id: "do-arquivo-ao-programa",
      title: "Do arquivo ao programa",
      covers: ["lx-shell-script--primeiro-script"],
      blocks: [
        {
          k: "texto",
          text: "Um script é um arquivo de texto com os comandos que você digitaria. Três coisas o transformam em programa: a primeira linha, que diz quem vai ler o resto; a permissão de execução; e um caminho para chegar até ele.",
        },
        {
          k: "terminal",
          title: "O mesmo arquivo, três respostas",
          lines: [
            { cmd: "cat ola.sh" },
            { out: '#!/usr/bin/env bash\necho "estou em $PWD"' },
            { cmd: "./ola.sh" },
            { out: "-bash: ./ola.sh: Permission denied" },
            { cmd: "chmod +x ola.sh" },
            { cmd: "./ola.sh" },
            { out: "estou em /home/ana" },
            { cmd: "ola.sh" },
            { out: "-bash: ola.sh: command not found" },
          ],
        },
        {
          k: "texto",
          text: "A linha `#!/usr/bin/env bash` é lida pelo kernel: ele chama o programa indicado e entrega o arquivo a ele. O `./` diz onde o script está, porque a pasta atual fica fora do `PATH`. Já `bash ola.sh` dispensa a permissão e ignora a primeira linha, já que você escolheu o leitor.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "`sh` e Bash são programas diferentes",
          text: "No Debian e no Ubuntu, `sh` é o dash, menor e mais rápido, que não conhece `[[ ]]`, vetores nem `<( )`. Rodar `sh script.sh` joga fora a primeira linha e troca o leitor. O mesmo script funciona no Rocky, onde `sh` é o Bash, e quebra no Ubuntu.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "a-mensagem-e-a-causa",
            level: "aquecimento",
            title: "A mensagem e a causa",
            prompt: "Quatro scripts não rodaram. Ligue cada mensagem ao que falta corrigir.",
            pairs: [
              {
                left: "`./a.sh: Permission denied`",
                right: "Falta o `x`: resolva com `chmod +x`",
              },
              {
                left: "`a.sh: command not found`",
                right: "O nome foi digitado sem dizer a pasta, como `./`",
              },
              {
                left: "`a.sh: 2: [[: not found`",
                right: "Foi chamado com `sh`, que ali é o dash",
              },
              {
                left: "`env: ‘bash\\r’: No such file or directory`",
                right: "A linha 1 termina em `\\r`, porque o texto veio do Windows",
              },
            ],
            hints: [
              "Uma das mensagens fala da permissão, outra da busca pelo nome.",
              "`[[` é recurso do Bash. E um arquivo que não foi achado, embora o script exista, é o leitor escrito na linha 1.",
            ],
            explain:
              "Na última, a linha 1 pediu ao `env` um programa chamado `bash` seguido de um retorno de carro, e ele não achou. Com `#!/bin/bash`, quem procura é o kernel, e a mesma falha aparece como `cannot execute: required file not found` ou, em outras versões do Bash, `bad interpreter` com `^M`. `cat -A a.sh` mostra o `^M`, e `tr -d '\\r' < a.sh > b.sh` limpa.",
          },
        },
      ],
    },
    {
      id: "o-que-vem-depois-do-nome",
      title: "O que vem depois do nome",
      covers: ["lx-shell-script--variaveis-e-argumentos"],
      blocks: [
        {
          k: "texto",
          text: 'Variável se define sem espaço em volta do `=`. Com espaço, `idade = 3` vira o programa `idade` recebendo dois argumentos, e a resposta é `idade: command not found`. No uso, sempre aspas: `"$nome"`. Sem elas, o Bash corta o valor nos espaços e expande os curingas que houver dentro.',
        },
        {
          k: "texto",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          text: 'O que a pessoa digita depois do nome do script chega numerado: `$1`, `$2`, até `$9`, e `${10}` com chaves dali em diante. `$#` diz quantos vieram, e `"$@"` entrega todos, cada um inteiro. Duas formas cuidam do argumento que faltou: `:-` põe um valor padrão, e `:?` para o script com uma mensagem.',
        },
        {
          k: "terminal",
          title: "Um obrigatório e um com padrão",
          lines: [
            { cmd: "cat antigos.sh" },
            {
              // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
              out: '#!/usr/bin/env bash\npasta=${1:?informe a pasta}\ndias=${2:-7}\necho "$# argumento(s): [$pasta], $dias dias"',
            },
            { cmd: "./antigos.sh 'notas de abril'" },
            { out: "1 argumento(s): [notas de abril], 7 dias" },
            { cmd: "./antigos.sh 'notas de abril' 30" },
            { out: "2 argumento(s): [notas de abril], 30 dias" },
            { cmd: "./antigos.sh" },
            { out: "./antigos.sh: line 2: 1: informe a pasta" },
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Uma variável chamada `PATH`",
          text: "Escreva os nomes das suas variáveis em minúsculas. As maiúsculas já têm dono: um `PATH=/srv/fotos` no meio do script parece inocente e, na linha seguinte, até o `ls` responde `command not found`. O mesmo vale para `HOME`, `USER` e `LANG`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quantos-argumentos-chegam",
            level: "pratica",
            title: "Quantos argumentos chegam?",
            prompt:
              "`conta` é uma função que escreve quantos argumentos recebeu. `set --` faz de conta que o script foi chamado com o que vem depois. O que aparece?",
            lang: "bash",
            code: 'conta() { echo $#; }\nset -- \'notas de abril\' fotos\nconta "$@"\nconta $@\nconta "$*"\nconta "$1"',
            accept: ["2\n4\n1\n1"],
            hints: [
              "São dois argumentos, e o primeiro tem três palavras.",
              'Sem aspas, os valores são cortados de novo nos espaços. `"$*"` cola tudo em um texto só.',
            ],
            explain:
              'Para repassar argumentos a outro programa, a forma é `"$@"`. `"$*"` serve para montar uma mensagem. E `$@` sem aspas é o defeito que só aparece no dia em que alguém tem uma pasta com espaço no nome.',
          },
        },
      ],
    },
    {
      id: "guardar-a-resposta-e-contar",
      title: "Guardar a resposta e fazer conta",
      covers: ["lx-shell-script--substituicao-e-conta"],
      blocks: [
        {
          k: "texto",
          text: "`$(comando)` roda o comando e põe a saída dele naquele lugar da linha. As quebras de linha do fim são removidas, então o valor cabe direto numa variável. Repare que o que você captura é o texto inteiro: `wc -l lista.txt` escreve o número e o nome do arquivo, e com `<` o nome some.",
        },
        {
          k: "terminal",
          title: "Texto capturado, conta inteira",
          lines: [
            { cmd: 'total=$(wc -l lista.txt); echo "[$total]"' },
            { out: "[7 lista.txt]" },
            { cmd: 'total=$(wc -l < lista.txt); echo "[$total]"' },
            { out: "[7]" },
            { cmd: 'echo "$((total / 2)) e sobra $((total % 2))"' },
            { out: "3 e sobra 1" },
            { cmd: "awk -v t=\"$total\" 'BEGIN {print t / 2}'" },
            { out: "3.5" },
          ],
        },
        {
          k: "texto",
          text: "Dentro de `$(( ))` as variáveis dispensam o cifrão, e só existe número inteiro: a divisão joga o resto fora sem avisar. Para casa decimal, passe os valores ao `awk` com `-v`.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O script que só quebra em agosto",
          text: "Número que começa com zero é lido em base 8. `mes=$(date +%m)` dá `08` em agosto, e `$((mes + 1))` responde `value too great for base`, porque 8 não existe nessa base. De janeiro a julho ninguém percebe. Escreva `$((10#$mes + 1))`, que força a base 10.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "a-taxa-de-erro",
            level: "pratica",
            title: "A taxa de erro, com uma casa",
            prompt:
              "O script conta as linhas de `acesso.log`, conta as que têm o status 500 e mostra a porcentagem com uma casa decimal. Complete para que `total` seja só o número.",
            lang: "bash",
            template:
              'total=$(wc -l {{1}} acesso.log)\nerros={{2}}grep -c \' 500 \' acesso.log)\nawk {{3}} e="$erros" -v t="$total" \'BEGIN {printf "%.1f%%\\n", {{4}} / t}\'',
            blanks: [
              { accept: ["<"] },
              { accept: ["$("] },
              { accept: ["-v"] },
              {
                accept: [
                  "100 * e",
                  "100*e",
                  "e * 100",
                  "e*100",
                  "(100 * e)",
                  "(e * 100)",
                  "100.0 * e",
                  "e * 100.0",
                ],
              },
            ],
            hints: [
              "Com `<`, o `wc` lê sem saber o nome do arquivo.",
              "A opção que leva uma variável do shell para o `awk` já aparece uma vez na linha.",
              "Porcentagem é a parte vezes cem, dividida pelo total. A divisão já está escrita.",
            ],
            explain:
              "Multiplicar por 100 antes de dividir é o hábito que salva a mesma conta em `$(( ))`: lá, `erros / total * 100` dá sempre zero, porque a primeira divisão já perdeu tudo. Com `total` igual a zero o `awk` para com erro de divisão, então vale testar antes se o arquivo tem linhas.",
          },
        },
      ],
    },
    {
      id: "o-if-roda-um-comando",
      title: "O `if` roda um comando",
      covers: ["lx-shell-script--if-e-status"],
      blocks: [
        {
          k: "texto",
          text: "O `if` executa o que vem depois dele e olha o status. Zero é verdadeiro, qualquer outro número é falso. Então `if grep -q ERRO app.log; then` já é a pergunta completa, sem comparar `$?` na linha seguinte. `!` na frente inverte, `elif` faz outra pergunta e `else` fica com o resto.",
        },
        {
          k: "texto",
          text: "O seu script também devolve um status, e alguém vai ler: o cron, um `&&`, outro script. Se você não disser qual, sai o do último comando. E o último comando costuma ser um `echo`, que sempre dá certo.",
        },
        {
          k: "terminal",
          title: "Um fracasso com status de sucesso",
          lines: [
            { cmd: "cat copia.sh" },
            {
              out: '#!/usr/bin/env bash\ncp vendas.txt /srv/copias/hoje.txt\necho "cópia terminada"',
            },
            { cmd: './copia.sh; echo "status: $?"' },
            {
              out: "cp: cannot create regular file '/srv/copias/hoje.txt': No such file or directory\ncópia terminada\nstatus: 0",
            },
          ],
        },
        {
          k: "texto",
          text: "A versão honesta põe a cópia na condição: `if ! cp vendas.txt /srv/copias/hoje.txt; then`, uma mensagem com `>&2` e `exit 1`. O `exit` encerra o script com o número que você der, de 0 a 255. Muitas ferramentas usam 1 para falha no trabalho e 2 para uso errado, e vale seguir o costume.",
        },
        {
          k: "texto",
          text: "O `if` também aceita uma captura: `if dados=$(cat lista.txt); then` guarda a saída e pergunta se o `cat` deu certo, tudo numa linha. Já o atalho com `&&` e `||` tem uma pegadinha, que aparece quando o comando do meio falha.",
        },
        {
          k: "terminal",
          title: "`&&` com `||` pode responder pelas duas pontas",
          lines: [
            { cmd: "ls" },
            { out: "vendas.txt" },
            {
              cmd: '[[ -f vendas.txt ]] && cp vendas.txt /srv/copias/v.txt || echo "vendas.txt não existe"',
            },
            {
              out: "cp: cannot create regular file '/srv/copias/v.txt': No such file or directory\nvendas.txt não existe",
            },
          ],
        },
        {
          k: "texto",
          text: "O arquivo existe, e a mensagem diz que não. O `||` olha o último status, e o último foi o do `cp`. Para duas saídas diferentes, escreva `if`, `else` e `fi`.",
        },
        {
          k: "texto",
          text: 'E há comandos com mais de duas respostas. O `grep` devolve 0 quando acha, 1 quando não acha e 2 quando não conseguiu ler. O `if` junta o 1 e o 2, e um log que sumiu passa por log limpo. Quando a diferença importa, guarde o número na linha seguinte, com `resposta=$?`, antes que outro comando o troque, e depois compare: `if [[ $resposta -eq 1 ]]; then`. Nome de arquivo também engana o `grep`: `--` diz que as opções acabaram, e com `grep -q -- ERRO "$1"` um arquivo chamado `-x.log` é lido como arquivo.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "um-verificador-com-tres-respostas",
            level: "pratica",
            title: "Um verificador com três respostas",
            prompt:
              "Escreva `~/tem-erro.sh`, executável, que recebe o caminho de um log e responde pelo status:\n- 0 quando leu e nenhuma linha tem `ERRO`;\n- 1 quando alguma linha tem `ERRO`;\n- 2 quando não deu para ler: arquivo ausente, sem permissão, uma pasta no lugar dele, ou ninguém disse o arquivo. Nesse caso, uma mensagem sai pelo canal de erro.\nO nome pode ter espaço ou começar com `-`. Na sua casa há `limpo.log`, `app.log` e `log da loja.txt` para testar, e `/var/log/cofre.log`, que você não pode ler. Depois de cada teste, `echo $?`.",
            setup: {
              files: {
                "/home/ana/limpo.log": "09:00 INFO pedido 118\n09:01 INFO pedido 119\n",
                "/home/ana/app.log":
                  "09:00 INFO pedido 120\n09:02 ERRO sem resposta do banco\n09:03 INFO pedido 121\n",
                "/home/ana/log da loja.txt": "10:00 ERRO estoque negativo\n",
                "/var/log/cofre.log": {
                  mode: "0600",
                  owner: "root",
                  group: "root",
                  content: "02:00 INFO aberto\n",
                },
              },
            },
            goals: [
              {
                name: "Log sem `ERRO` responde 0",
                check:
                  "printf '1 INFO a\\n2 INFO b\\n' > /tmp/bom.log; chmod 644 /tmp/bom.log; cd /tmp; runuser -u ana -- /home/ana/tem-erro.sh /tmp/bom.log > /dev/null 2>&1 && runuser -u ana -- /home/ana/tem-erro.sh /home/ana/limpo.log > /dev/null 2>&1",
                hint: "O arquivo está em `~/tem-erro.sh`, com `chmod +x`? E o `grep` devolve 1 quando não acha: a resposta precisa ser virada.",
              },
              {
                name: "Log com `ERRO` responde 1",
                check:
                  "[ -x /home/ana/tem-erro.sh ] || exit 1; cd /tmp; runuser -u ana -- /home/ana/tem-erro.sh /home/ana/app.log > /dev/null 2>&1; [ $? = 1 ]",
              },
              {
                name: "Nome com espaço ou que começa com `-` funciona",
                check:
                  "[ -x /home/ana/tem-erro.sh ] || exit 1; mkdir /tmp/n; cd /tmp/n; echo '1 ERRO a' > ./-x.log; echo '1 INFO a' > ./-bom.log; chmod -R a+rX /tmp/n; runuser -u ana -- /home/ana/tem-erro.sh '/home/ana/log da loja.txt' > /dev/null 2>&1; [ $? = 1 ] || exit 1; runuser -u ana -- /home/ana/tem-erro.sh -x.log > /dev/null 2>&1; [ $? = 1 ] || exit 1; runuser -u ana -- /home/ana/tem-erro.sh -bom.log > /dev/null 2>&1",
                hint: "Aspas em volta do argumento, em todos os lugares em que ele aparece, e `--` no `grep` antes dos nomes: sem ele, `-x.log` parece uma lista de opções.",
              },
              {
                name: "Arquivo ausente, sem permissão ou que é uma pasta responde 2, com mensagem no erro",
                check:
                  'cd /tmp; for a in /tmp/nada.log /var/log/cofre.log /home/ana; do m=$(runuser -u ana -- /home/ana/tem-erro.sh "$a" 2>&1 >/dev/null); [ $? = 2 ] && [ -n "$m" ] || exit 1; done',
                hint: 'Nos três casos o `grep` devolve 2, e o `if` trata 2 como "não achou". Guarde o `$?` e separe o 1 do resto. A mensagem vai com `>&2`.',
              },
              {
                name: "Sem argumento também responde 2, com mensagem no erro",
                check:
                  'cd /tmp; m=$(timeout 5 runuser -u ana -- /home/ana/tem-erro.sh 2>&1 >/dev/null </dev/null); [ $? = 2 ] && [ -n "$m" ]',
                hint: "`:?` encerra com status 1, que aqui quer dizer outra coisa. Trate o argumento vazio na mão.",
              },
            ],
            solution: [
              `cat > tem-erro.sh <<'FIM'
#!/usr/bin/env bash
grep -q -- ERRO "$1"
resposta=$?
if [[ $resposta -eq 0 ]]; then
  exit 1
elif [[ $resposta -eq 1 ]]; then
  exit 0
fi
echo "tem-erro: não consegui ler '$1'" >&2
exit 2
FIM`,
              "chmod +x tem-erro.sh",
              "./tem-erro.sh limpo.log; echo $?",
              "./tem-erro.sh app.log; echo $?",
              "./tem-erro.sh; echo $?",
            ],
            hints: [
              "O `grep -q` já responde as três coisas pelo status: 0 achou, 1 não achou, 2 não leu. O seu script só precisa trocar os números.",
              '`grep -q -- ERRO "$1"` numa linha, `resposta=$?` na seguinte, e um `if [[ $resposta -eq 0 ]]; then exit 1` para começar. O `-eq` pergunta se dois números são iguais.',
              'Falta o `elif [[ $resposta -eq 1 ]]; then exit 0; fi`. O que sobrar é falha de leitura: `echo "…" >&2` e `exit 2`.',
            ],
            explain:
              "Agora `./tem-erro.sh app.log && enviar` só envia com o log lido e limpo. Sem o status 2, um log que sumiu contaria como dia tranquilo. Testar antes com `-r` não basta, porque uma pasta também passa nesse teste: quem sabe se a leitura deu certo é quem leu. A mensagem no canal de erro aparece para quem está olhando e não suja a saída de quem capturou.",
          },
        },
      ],
    },
    {
      id: "perguntas-com-colchetes",
      title: "Perguntas com colchetes",
      covers: ["lx-shell-script--testes"],
      blocks: [
        {
          k: "texto",
          text: "`[[ … ]]` também é um comando: não escreve nada e responde pelo status. Os espaços dentro dos colchetes são obrigatórios. Lá dentro o Bash não corta a variável, então o valor vazio e o nome com espaço não quebram o teste.",
        },
        {
          k: "tabela",
          caption: "O que perguntar, e como",
          head: ["Sobre", "Teste", "Verdadeiro quando"],
          rows: [
            ["Arquivo", "`-e`, `-f`, `-d`", "Existe; é arquivo comum; é pasta"],
            ["Arquivo", "`-r`, `-w`, `-s`", "Você pode ler; pode gravar; não está vazio"],
            ["Texto", "`-z`, `-n`", "Está vazio; tem alguma coisa"],
            ["Texto", "`==`, `!=`", "Combina com o padrão da direita; não combina"],
            [
              "Número",
              "`-eq`, `-ne`, `-gt`, `-ge`, `-lt`, `-le`",
              "Igual, diferente, maior, maior ou igual, menor, menor ou igual",
            ],
          ],
        },
        {
          k: "texto",
          text: "Dois cuidados. O lado direito do `==` é um padrão quando está sem aspas: `[[ $f == *.log ]]` pergunta pelo final do nome. E `>` compara texto, letra por letra: `10` vem antes de `9`, porque `1` vem antes de `9`. Para número, `-gt`.",
        },
        {
          k: "texto",
          text: "Você vai encontrar scripts com um colchete só. `[ ]` é a forma antiga, que funciona em qualquer `sh`, e segue as regras de um comando comum: variável vazia sem aspas desaparece, e `[ $nome = ana ]` vira `[ = ana ]`, com `unary operator expected`. Ali, aspas sempre.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "sim-ou-nao",
            level: "aquecimento",
            title: "Sim ou não?",
            prompt: "Cinco testes, cinco respostas. O que aparece, uma por linha?",
            lang: "bash",
            code: "vazio=\nfoto='foto da praia.JPG'\nif [[ 10 > 9 ]]; then echo sim; else echo não; fi\nif [[ 10 -gt 9 ]]; then echo sim; else echo não; fi\nif [[ -z $vazio ]]; then echo sim; else echo não; fi\nif [[ $foto == *.jpg ]]; then echo sim; else echo não; fi\nif [[ $foto == *praia* ]]; then echo sim; else echo não; fi",
            accept: ["não\nsim\nsim\nnão\nsim"],
            hints: [
              "No primeiro, `>` compara como num dicionário: olhe só o primeiro caractere de cada lado.",
              "O padrão diferencia maiúscula de minúscula.",
            ],
            explain:
              "O primeiro teste é o mais traiçoeiro, porque funciona enquanto os números têm a mesma quantidade de dígitos: `[[ 80 > 70 ]]` responde sim. Um alerta de disco escrito assim fica calado justamente quando o uso chega a 100.",
          },
        },
      ],
    },
    {
      id: "o-laco-que-aguenta-qualquer-nome",
      title: "O laço que aguenta qualquer nome",
      covers: ["lx-shell-script--for-em-arquivos"],
      blocks: [
        {
          k: "texto",
          text: "De volta às quatro fotos. `$(ls *.JPG)` vira um texto só, e o `for` corta esse texto nos espaços: `foto`, `da` e `praia.JPG` viram três arquivos que não existem. Daí os três erros. O curinga direto no `for` entrega cada nome inteiro, sem passar por texto.",
        },
        {
          k: "terminal",
          title: "O ensaio mostra os dois defeitos",
          lines: [
            { cmd: 'for f in $(ls *.JPG); do echo "<$f>"; done' },
            { out: "<bolo.JPG>\n<foto>\n<da>\n<praia.JPG>\n<mar.JPG>" },
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            { cmd: 'for f in *.JPG; do echo mv "$f" "${f%.JPG}.jpg"; done' },
            {
              out: "mv bolo.JPG bolo.jpg\nmv foto da praia.JPG foto da praia.jpg\nmv mar.JPG mar.jpg",
            },
          ],
        },
        {
          k: "texto",
          text: "O `echo` na frente do `mv` é o ensaio: o laço inteiro roda e nada muda. Leia a lista procurando destino que já existe. A primeira linha entrega a foto que sumiu: `bolo.jpg` já estava lá, e o `mv` escreve por cima sem perguntar. `mv -n` recusa, e um teste com `-e` antes deixa você avisar.",
        },
        {
          k: "lista",
          items: [
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            "`${f%.JPG}` tira o pedaço do fim, `${f##*.}` deixa só o que vem depois do último ponto, e `${f##*/}` deixa o nome sem a pasta.",
            "Se nada combinar com o curinga, o laço roda uma vez com o texto `*.JPG`. Comece com `[[ -e $f ]] || continue`, que pula para o próximo.",
            'Nome que começa com `-` parece opção. `./*.JPG`, `"$pasta"/*.JPG` ou `--` antes dos nomes resolvem.',
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "as-fotos-do-colega",
            level: "pratica",
            title: "As fotos do colega, sem perder nenhuma",
            prompt:
              "Escreva `~/minusculas.sh`, executável, que recebe uma pasta e troca o final `.JPG` por `.jpg` em cada arquivo dela.\n- Nome com espaço continua inteiro.\n- Se o destino já existe, nenhuma das duas fotos pode se perder: deixe a original como está e avise pelo canal de erro.\n- Pasta sem nenhum `.JPG` termina com status 0, sem erro e sem criar nada.\n- Pasta que não existe, ou troca que falhou: mensagem no canal de erro e status diferente de 0.\nSó o final muda: `Natal em Recife.JPG` vira `Natal em Recife.jpg`. Ensaie com `echo` antes de valer, e depois rode em `~/fotos`.",
            setup: {
              files: {
                "/home/ana/fotos/bolo.JPG": "bolo de maio\n",
                "/home/ana/fotos/bolo.jpg": "bolo de abril\n",
                "/home/ana/fotos/mar.JPG": "mar\n",
                "/home/ana/fotos/foto da praia.JPG": "praia\n",
                "/home/ana/fotos/leia.txt": "fotos da viagem\n",
              },
            },
            goals: [
              {
                name: "Em `~/fotos`, os nomes livres foram trocados",
                check:
                  "cd /home/ana/fotos && [ \"$(cat 'foto da praia.jpg')\" = praia ] && [ \"$(cat mar.jpg)\" = mar ] && [ ! -e mar.JPG ] && [ ! -e 'foto da praia.JPG' ] && [ -e leia.txt ]",
                hint: "Escreveu o script e ensaiou? Falta rodar para valer: `./minusculas.sh fotos`.",
              },
              {
                name: "As duas fotos do bolo continuam lá",
                check:
                  "cd /home/ana/fotos && [ \"$(cat bolo.jpg)\" = 'bolo de abril' ] && grep -rqx 'bolo de maio' .",
                hint: "O `mv` escreveu por cima. Teste se o destino existe antes de mover. Para recomeçar, use o botão de reiniciar o exercício.",
              },
              {
                name: "O script funciona em outra pasta, de nome com espaço",
                check:
                  'p=\'/tmp/Viagem ao Sul\'; mkdir "$p"; echo 1 > "$p/a b.JPG"; echo 2 > "$p/c.JPG"; echo 3 > "$p/c.jpg"; echo 4 > "$p/d.png"; echo 5 > "$p/Natal em Recife.JPG"; chown -R ana "$p"; cd /; e=$(runuser -u ana -- /home/ana/minusculas.sh "$p" 2>&1 >/dev/null); cd "$p" && [ "$(cat \'a b.jpg\')" = 1 ] && [ ! -e \'a b.JPG\' ] && [ "$(cat \'Natal em Recife.jpg\')" = 5 ] && [ "$(cat c.jpg)" = 3 ] && [ "$(cat c.JPG)" = 2 ] && [ -e d.png ] && [ -n "$e" ]',
                hint: 'Use a pasta recebida em `"$1"`, entre aspas, e avise com `>&2` quando o destino já existe. Nesse caso, a original fica com o nome que tinha. E só o final muda: o resto do nome e do caminho fica como está.',
              },
              {
                name: "Pasta sem `.JPG` não dá erro nem cria arquivo",
                check:
                  'mkdir /tmp/sem; echo x > /tmp/sem/x.txt; chown -R ana /tmp/sem; cd /; e=$(runuser -u ana -- /home/ana/minusculas.sh /tmp/sem 2>&1 >/dev/null); [ $? = 0 ] && [ -z "$e" ] && [ "$(ls /tmp/sem)" = x.txt ]',
                hint: "Sem nada para combinar, `$f` recebe o próprio texto `*.JPG`. `[[ -e $f ]] || continue` pula essa volta.",
              },
              {
                name: "Pasta ausente e troca que falhou não passam por sucesso",
                check:
                  '[ -x /home/ana/minusculas.sh ] || exit 1; cd /; e=$(runuser -u ana -- /home/ana/minusculas.sh /tmp/nao-existe 2>&1 >/dev/null); [ $? != 0 ] && [ -n "$e" ] || exit 1; mkdir /tmp/presa; chmod 1777 /tmp/presa; echo 1 > /tmp/presa/a.JPG; echo 2 > /tmp/presa/z.JPG; chown ana /tmp/presa/z.JPG; e=$(runuser -u ana -- /home/ana/minusculas.sh /tmp/presa 2>&1 >/dev/null); [ $? != 0 ] && [ -n "$e" ] && [ -e /tmp/presa/a.JPG ]',
                hint: 'Teste a pasta com `-d` antes do laço. Dentro dele, `mv … || falhas=1` anota a falha, e a última linha é `exit "$falhas"`. O status da última foto não conta a história das outras.',
              },
            ],
            solution: [
              `cat > minusculas.sh <<'FIM'
#!/usr/bin/env bash
pasta=\${1:?informe a pasta}
if ! [[ -d $pasta && -r $pasta && -x $pasta ]]; then
  echo "não consigo abrir a pasta: $pasta" >&2
  exit 1
fi
falhas=0
for f in "$pasta"/*.JPG; do
  [[ -e $f ]] || continue
  novo="\${f%.JPG}.jpg"
  if [[ -e $novo ]]; then
    echo "já existe, não mexi: $novo" >&2
    continue
  fi
  mv -n -- "$f" "$novo" || falhas=1
done
exit "$falhas"
FIM`,
              "chmod +x minusculas.sh",
              "./minusculas.sh fotos",
              "ls fotos",
            ],
            hints: [
              'O esqueleto é `for f in "$1"/*.JPG; do … done`. Dentro, na ordem: existe? O destino está livre? Então mova.',
              // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
              '`novo="${f%.JPG}.jpg"` monta o destino, e `[[ -e $novo ]]` diz se está ocupado.',
              'Troque o `mv` por `echo mv` na primeira rodada. Quando a lista estiver certa, tire o `echo`, acrescente `|| falhas=1` e termine com `exit "$falhas"`.',
            ],
            explain:
              "Repare que rodar de novo não faz mal: os que já foram trocados não combinam mais com `*.JPG`. O teste com `-e` avisa, e o `-n` do `mv` é a segunda barreira, para o caso de o destino aparecer entre o teste e a troca.",
          },
        },
      ],
    },
    {
      id: "uma-linha-de-cada-vez",
      title: "Uma linha de cada vez",
      covers: ["lx-shell-script--while-read"],
      blocks: [
        {
          k: "texto",
          text: "Quando a lista vem de um arquivo de texto, o laço é o `while` com `read`: `while IFS= read -r linha; do … done < lista.txt`. O `read` pega uma linha por volta e devolve falso quando acaba. `IFS=` preserva os espaços das pontas, e `-r` impede que a barra invertida seja engolida.",
        },
        {
          k: "terminal",
          title: "Sem `IFS=` e `-r`, o texto muda",
          lines: [
            { cmd: "cat caminhos.txt" },
            { out: "  C:\\notas\\abril" },
            { cmd: 'while read linha; do echo "[$linha]"; done < caminhos.txt' },
            { out: "[C:notasabril]" },
            { cmd: 'while IFS= read -r linha; do echo "[$linha]"; done < caminhos.txt' },
            { out: "[  C:\\notas\\abril]" },
          ],
        },
        {
          k: "texto",
          text: "Onde a lista entra importa. Em `cat lista.txt | while …`, o laço está depois de um pipe, e o Bash roda cada parte do pipe num processo filho. O contador que você soma ali é uma cópia, que morre no fim do laço. Com `< lista.txt` depois do `done`, o laço fica no seu shell. Se a lista vem de um comando, use `done < <(comando)`.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O laço que para depois da primeira linha",
          text: "Um programa que lê a entrada padrão, como o `ssh`, dentro do laço, consome o resto da lista. A primeira volta funciona e as outras não acontecem, sem erro. Dê a ele outra entrada: `ssh -n servidor comando` ou `programa < /dev/null`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "duas-contagens",
            level: "pratica",
            title: "Duas contagens, duas surpresas",
            prompt: "O segundo `printf` não termina com `\\n`. O que cada `echo` mostra?",
            lang: "bash",
            code: "n=0\nprintf 'a\\nb\\nc\\n' | while IFS= read -r l; do n=$((n + 1)); done\necho \"$n\"\nwhile IFS= read -r l; do n=$((n + 1)); done < <(printf 'a\\nb\\nc')\necho \"$n\"",
            accept: ["0\n2"],
            hints: [
              "O primeiro laço está depois de um pipe. Quem soma é o seu shell ou uma cópia dele?",
              "O `read` devolve falso quando o texto acaba antes da quebra de linha, mesmo tendo lido o `c`.",
            ],
            explain:
              "A primeira surpresa é a cópia. A segunda é a última linha sem quebra, comum em arquivo salvo por editor do Windows: o `read` guarda o `c` na variável, responde falso, e o laço termina sem tratar. `while IFS= read -r l || [[ -n $l ]]; do` dá a volta que falta.",
          },
        },
        {
          k: "tabela",
          caption: "Que laço combina com o que você tem",
          head: ["Você tem", "Escreva"],
          rows: [
            ["Arquivos de uma pasta", '`for f in "$pasta"/*; do`'],
            ["Os argumentos do script", '`for a in "$@"; do`'],
            ["Linhas de texto", "`while IFS= read -r linha; do`"],
            ["Um número certo de voltas", "`for i in {1..5}; do`"],
            ["Algo que ainda vai acontecer", "`until comando; do sleep 1; done`"],
          ],
        },
        {
          k: "texto",
          text: "A última linha pede cuidado: se o que você espera nunca acontecer, o `until` nunca acaba. Conte as voltas e desista com mensagem, ou use `for t in {1..30}` com `break` quando der certo. Um script preso às 3h é pior que um que falhou, porque ninguém recebe aviso.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "as-pastas-da-lista",
            level: "pratica",
            title: "As pastas da lista",
            prompt:
              "Escreva `~/criar-pastas.sh`, executável, que recebe um arquivo de lista e cria, na pasta atual, uma pasta por linha.\n- Linha vazia e linha que começa com `#` são ignoradas.\n- O nome é a linha inteira: espaço no começo, barra invertida e `-` na frente fazem parte dele.\n- A última linha pode vir sem quebra, e conta.\n- No fim, a saída tem só o número de linhas cuja pasta existe.\n- Rodar de novo com a mesma lista não dá erro.\n- Lista que não dá para ler, ou pasta que não pôde ser criada: mensagem no canal de erro e status diferente de 0.\nExperimente com `~/setores.txt`.",
            setup: {
              files: {
                "/home/ana/setores.txt":
                  "# setores da loja, 2026\nvendas\ncontas a pagar\n\nestoque  antigo\n# entregas\ncompras",
              },
            },
            goals: [
              {
                name: "Cria uma pasta por linha, com o nome inteiro",
                check:
                  "mkdir /tmp/o; printf '%s\\n' um 'dois tres' 'quatro  cinco' '  recuada' 'C:\\notas' -rascunhos > /tmp/l1; chmod 644 /tmp/l1; chown ana /tmp/o; cd /tmp/o; runuser -u ana -- /home/ana/criar-pastas.sh /tmp/l1 > /dev/null 2>&1; [ -d um ] && [ -d 'dois tres' ] && [ -d 'quatro  cinco' ] && [ -d '  recuada' ] && [ -d 'C:\\notas' ] && [ -d ./-rascunhos ] && [ \"$(ls | wc -l)\" = 6 ]",
                hint: "O script está em `~/criar-pastas.sh`, com `chmod +x`? `IFS=` guarda os espaços do começo, `-r` guarda a barra invertida, e `mkdir -p --` aceita nome que começa com `-`.",
              },
              {
                name: "Ignora linha vazia e comentário",
                check:
                  'mkdir /tmp/p; printf \'# lista\\num\\n\\n# fim\\ndois\\n\' > /tmp/l2; chmod 644 /tmp/l2; chown ana /tmp/p; cd /tmp/p; e=$(runuser -u ana -- /home/ana/criar-pastas.sh /tmp/l2 2>&1 >/dev/null); [ -z "$e" ] && [ -d um ] && [ -d dois ] && [ "$(ls | wc -l)" = 2 ]',
                hint: "Dentro do laço: `[[ -z $linha || $linha == '#'* ]] && continue`.",
              },
              {
                name: "A última linha sem quebra também vira pasta",
                check:
                  "mkdir /tmp/q; printf 'um\\nultima' > /tmp/l3; chmod 644 /tmp/l3; chown ana /tmp/q; cd /tmp/q; runuser -u ana -- /home/ana/criar-pastas.sh /tmp/l3 > /dev/null 2>&1; [ -d um ] && [ -d ultima ]",
                hint: "`while IFS= read -r linha || [[ -n $linha ]]; do` dá mais uma volta quando sobrou texto.",
              },
              {
                name: "Mostra só a contagem, e certa",
                check:
                  'mkdir /tmp/r; chown ana /tmp/r; cd /tmp/r; printf \'a\\n# x\\n\\nb c\\n\' > /tmp/l4; chmod 644 /tmp/l4; conta() { [ "$(runuser -u ana -- /home/ana/criar-pastas.sh "$1" 2>/dev/null | tr -d \' \')" = "$2" ]; }; conta /home/ana/setores.txt 4 && conta /tmp/l4 2',
                hint: "Deu zero? O laço está depois de um pipe, e o contador morreu lá dentro.",
              },
              {
                name: "Rodar duas vezes não dá erro",
                check:
                  'mkdir /tmp/s; chown ana /tmp/s; cd /tmp/s; runuser -u ana -- /home/ana/criar-pastas.sh /home/ana/setores.txt > /dev/null 2>&1; e=$(runuser -u ana -- /home/ana/criar-pastas.sh /home/ana/setores.txt 2>&1 >/dev/null); [ $? = 0 ] && [ -z "$e" ] && [ -d vendas ]',
                hint: "`mkdir -p` aceita a pasta que já existe.",
              },
              {
                name: "Lista ilegível e pasta que não pôde ser criada não passam por sucesso",
                check:
                  '[ -x /home/ana/criar-pastas.sh ] || exit 1; mkdir /tmp/t; cd /tmp/t; echo x > dois; printf \'um\\ndois\\ntres\\n\' > /tmp/l5; chmod 644 /tmp/l5; chown ana /tmp/t; for a in /tmp/nao-existe /home/ana; do e=$(runuser -u ana -- /home/ana/criar-pastas.sh $a 2>&1 >/dev/null); [ $? != 0 ] && [ -n "$e" ] || exit 1; done; n=$(runuser -u ana -- /home/ana/criar-pastas.sh /tmp/l5 2>/tmp/e5); [ $? != 0 ] && [ -s /tmp/e5 ] && [ "$(echo $n)" = 2 ] && [ -d tres ] && [ -f dois ]',
                hint: "Antes do laço, recuse a lista ausente e a pasta no lugar dela. No laço, some só quando o `mkdir` deu certo: `if mkdir …; then n=$((n + 1)); else falhas=1; fi`. Aqui um arquivo já ocupa o nome `dois`.",
              },
            ],
            solution: [
              `cat > criar-pastas.sh <<'FIM'
#!/usr/bin/env bash
lista=\${1:?informe a lista}
if [[ -d $lista || ! -r $lista ]]; then
  echo "não consigo ler a lista: $lista" >&2
  exit 1
fi
n=0
falhas=0
while IFS= read -r linha || [[ -n $linha ]]; do
  [[ -z $linha || $linha == '#'* ]] && continue
  if mkdir -p -- "$linha"; then
    n=$((n + 1))
  else
    falhas=1
  fi
done < "$lista"
echo "$n"
exit "$falhas"
FIM`,
              "chmod +x criar-pastas.sh",
              "./criar-pastas.sh setores.txt",
              "ls",
            ],
            hints: [
              'Comece pelo laço que só mostra: `while IFS= read -r linha; do echo "[$linha]"; done < "$1"`. Os colchetes revelam espaço e linha vazia.',
              'Acrescente o filtro com `continue`, troque o `echo` por `if mkdir -p -- "$linha"; then n=$((n + 1)); else falhas=1; fi`.',
              'A última linha sem quebra pede `|| [[ -n $linha ]]` na condição do laço. Depois do `done` vêm `echo "$n"` e `exit "$falhas"`. A recusa da lista fica antes do laço.',
            ],
            explain:
              "Cada objetivo é um jeito de um laço desses falhar em silêncio. O número no fim é útil para quem chama: `total=$(./criar-pastas.sh setores.txt)` só funciona porque a saída tem a contagem e mais nada.",
          },
        },
      ],
    },
    {
      id: "opcoes-e-uso",
      title: "Opções e mensagem de uso",
      covers: ["lx-shell-script--case-e-opcoes"],
      blocks: [
        {
          k: "texto",
          text: "O `case` compara um valor com vários padrões, de cima para baixo, e executa o primeiro que combinar. Os padrões são os mesmos curingas dos nomes de arquivo, `|` separa alternativas, `;;` fecha cada ramo e `*)` no fim fica com o que sobrou.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Um ramo por tipo de arquivo",
          code: 'case $1 in\n  *.tar.gz | *.tgz) tar -tzf "$1" ;;\n  *.gz) zcat -- "$1" | head ;;\n  *.log | *.txt) head -- "$1" ;;\n  *) echo "não sei abrir: $1" >&2; exit 2 ;;\nesac',
        },
        {
          k: "texto",
          text: "A ordem conta: com `*.gz` na frente, um `.tar.gz` cairia no ramo errado. Esse mesmo `case` serve para as opções. O `getopts` lê as de uma letra, uma por volta: `n` seguido de dois-pontos quer dizer que `-n` pede um valor, entregue em `$OPTARG`. Quando a pessoa erra, ele escreve a queixa e põe `?` na variável.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "as-opcoes-do-backup",
            level: "pratica",
            title: "As opções do backup",
            prompt:
              "O script aceita `-d 7` (dias, com padrão 30) e `-h` (ajuda), e depois o nome da pasta. A queixa por opção errada fica por conta do próprio `getopts`. Complete.",
            lang: "bash",
            template:
              // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
              'dias=30\nwhile getopts "{{1}}" opcao; do\n  case $opcao in\n    d) dias=${{2}} ;;\n    h) uso; exit 0 ;;\n    {{3}}) uso >&2; exit 2 ;;\n  esac\ndone\nshift $(({{4}} - 1))\npasta=$1',
            blanks: [
              { accept: ["d:h", "hd:"] },
              { accept: ["OPTARG", "{OPTARG}"] },
              { accept: ["*", "\\?", "?", "'?'", '"?"'] },
              { accept: ["OPTIND", "$OPTIND"] },
            ],
            hints: [
              "Só a letra que pede valor leva dois-pontos, logo depois dela.",
              "O valor da opção chega em uma variável, e a posição do próximo argumento, em outra: `OPTARG` e `OPTIND`.",
              "O terceiro é o ramo de qualquer coisa que não seja `d` nem `h`.",
            ],
            explain:
              "O `shift` joga fora as opções já lidas, e o que vem depois volta a ser `$1`. Repare na ajuda: pedida com `-h`, ela é a resposta, sai na saída padrão com status 0. Mostrada por causa de um erro, vai para `>&2` com status 2.",
          },
        },
        {
          k: "texto",
          text: "A mensagem de uso é a documentação que ninguém perde, porque viaja junto com o script. Quatro coisas resolvem quase toda dúvida: a forma da chamada, uma frase dizendo o que ele faz, cada opção com o valor padrão, e o que cada status significa.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Um uso que responde as quatro",
          code: "uso() {\n  cat <<'FIM'\nuso: copiar-pasta.sh [-d DIAS] PASTA\nCopia PASTA para /srv/copias e apaga as cópias velhas.\n  -d DIAS  idade máxima das cópias (padrão: 30)\n  -h       mostra esta ajuda\nstatus: 0 copiou, 1 a cópia falhou, 2 uso errado\nFIM\n}",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Antes de rodar",
          text: "`bash -n script.sh` confere a sintaxe sem executar nada, e `bash -x script.sh` mostra cada linha com as variáveis já trocadas, na ordem em que roda. Quando o resultado surpreende, o `-x` costuma responder em menos tempo que reler o código.",
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "o-resumo-da-pasta",
    level: "desafio",
    title: "O resumo de qualquer pasta",
    prompt:
      "Escreva `~/resumo-pasta.sh`, executável, chamado como `resumo-pasta.sh [-n ITENS] PASTA`. Ele olha os arquivos que estão direto na pasta, inclusive os ocultos, sem entrar nas subpastas, e escreve, nesta ordem:\n- `arquivos: 7`, a quantidade, e `bytes: 5120`, a soma dos tamanhos;\n- os maiores, do maior para o menor, uma linha por arquivo, como `3000 foto da praia.jpg`. São 5 sem `-n`;\n- a contagem por extensão, uma linha para cada, como `3 jpg`. A extensão é o que vem depois do último ponto, e quem não tem entra como `sem extensão`.\nPASTA pode ter espaço no nome, ser um link para uma pasta ou começar com `-`, como em `resumo-pasta.sh -- -p`. Pasta vazia é resposta válida, com zeros e status 0. Pasta ausente ou proibida, argumento que falta, opção desconhecida e `-n` que não é número: mensagem no canal de erro, nada na saída e status diferente de 0. Com `-h`, a mensagem de uso sai na saída, com status 0. Teste em `~/acervo` e `~/vazia`.",
    setup: {
      dirs: [
        { path: "/home/ana/vazia" },
        { path: "/srv/cofre", mode: "0700", owner: "root", group: "root" },
      ],
      files: {
        "/home/ana/acervo/foto da praia.jpg": "praia ".repeat(500),
        "/home/ana/acervo/bolo.jpg": "bolo ".repeat(180),
        "/home/ana/acervo/mar.jpg": "mar ".repeat(120),
        "/home/ana/acervo/preços.csv": "item;valor\n".repeat(30),
        "/home/ana/acervo/notas.txt": "comprar pilhas\n",
        "/home/ana/acervo/lista de compras.txt": "arroz\ncafé\n",
        "/home/ana/acervo/LEIAME": "acervo da ana\n",
        "/home/ana/acervo/.cores.txt": "azul\n",
        "/home/ana/acervo/antigos/velho.jpg": "velho ".repeat(900),
      },
    },
    goals: [
      {
        name: "Quantidade e soma certas, sem entrar nas subpastas",
        check:
          'd=\'/tmp/pasta de teste\'; mkdir -p "$d/dentro"; head -c 700 /dev/zero > "$d/a b.bin"; head -c 41 /dev/zero > "$d/ação.txt"; head -c 9 /dev/zero > "$d/sem"; head -c 5000 /dev/zero > "$d/dentro/x.bin"; chmod -R a+rX "$d"; cd /; s=$(runuser -u ana -- /home/ana/resumo-pasta.sh "$d"); [ $? = 0 ] && echo "$s" | grep -Eqx \'arquivos: *3\' && echo "$s" | grep -Eqx \'bytes: *750\'',
        hint: "Rode em `~/acervo` e confira com `ls -l acervo`: a subpasta `antigos` não conta, nem o que há nela.",
      },
      {
        name: "Os ocultos contam nas três partes",
        check:
          "cd /; d=/tmp/oc; mkdir $d; printf 12345 > $d/.env; printf 123 > $d/a.txt; chmod -R a+rX $d; s=$(runuser -u ana -- /home/ana/resumo-pasta.sh $d | tr -s ' ' | sed 's/^ //'); for l in 'arquivos: 2' 'bytes: 8' '5 .env' '3 a.txt' '1 env' '1 txt'; do echo \"$s\" | grep -qxF -- \"$l\" || exit 1; done",
        hint: "O `*` pula os nomes que começam com ponto, e o `find` não. Se cada parte usa um, a saída se contradiz. Tire as três da mesma busca.",
      },
      {
        name: "Mostra os 5 maiores, em ordem, quando não há `-n`",
        check:
          "cd /; s=$(runuser -u ana -- /home/ana/resumo-pasta.sh /home/ana/acervo | grep -E '^ *[0-9]+ (foto da praia|bolo|mar|preços|notas|lista de compras|LEIAME)' | sed 's/^ *//' | head -n 9); [ \"$s\" = \"$(cd /home/ana/acervo && find . -maxdepth 1 -type f -printf '%s %f\\n' | sort -rn | head -n 5)\" ]",
        hint: "`find PASTA -maxdepth 1 -type f -printf '%s %f\\n'` escreve tamanho e nome. Falta ordenar por número, do maior para o menor, e cortar.",
      },
      {
        name: "`-n 2` mostra só os dois maiores, também com `-n2`",
        check:
          "cd /; for o in '-n 2' -n2; do s=$(runuser -u ana -- /home/ana/resumo-pasta.sh $o /home/ana/acervo) || exit 1; echo \"$s\" | grep -Eq '^ *3000 foto da praia.jpg$' && echo \"$s\" | grep -Eq '^ *900 bolo.jpg$' && ! echo \"$s\" | grep -q 'mar.jpg' || exit 1; done",
        hint: "O `getopts` entrega o valor em `$OPTARG`. Depois dele, `shift` com `OPTIND` para a pasta voltar a ser `$1`.",
      },
      {
        name: "Conta por extensão, com os sem extensão à parte",
        check:
          "cd /; mkdir /tmp/ext; touch /tmp/ext/copia.tar.gz /tmp/ext/fotos.abril.gz /tmp/ext/nada; chmod -R a+rX /tmp/ext; confere() { s=$(runuser -u ana -- /home/ana/resumo-pasta.sh \"$1\" | tr -s ' '); shift; for l; do echo \"$s\" | grep -Eqx \" ?$l\" || exit 1; done; }; confere /home/ana/acervo '3 jpg' '3 txt' '1 csv' '1 sem extensão'; confere /tmp/ext '2 gz' '1 sem extensão'",
        hint: "Escreva a extensão de cada arquivo em uma linha e leve para `sort | uniq -c`. Num `case`, `*.*)` separa quem tem ponto. `copia.tar.gz` conta como `gz`.",
      },
      {
        name: "As partes saem na ordem pedida",
        check:
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          "cd /; s=$(runuser -u ana -- /home/ana/resumo-pasta.sh -n 2 /home/ana/acervo); a=0; for l in 'arquivos: *8' 'bytes: *[0-9]+' '3000 foto da praia.jpg' '900 bolo.jpg' '[13] +(jpg|csv)'; do n=$(echo \"$s\" | grep -nEx \" *$l\" | head -n 1 | cut -d: -f1); [ \"${n:-0}\" -gt $a ] || exit 1; a=$n; done",
        hint: "Quantidade, bytes, os maiores e, por último, a contagem por extensão.",
      },
      {
        name: "Aceita link para pasta e pasta que começa com `-`",
        check:
          "mkdir -p /tmp/li/-p; cd /tmp/li; printf 1234567 > ./-p/x.y; ln -s ./-p elo; chmod -R a+rX /tmp/li; for a in '-- -p' elo ./-p; do s=$(runuser -u ana -- /home/ana/resumo-pasta.sh $a | tr -s ' ' | sed 's/^ //'); for l in 'arquivos: 1' 'bytes: 7' '7 x.y' '1 y'; do echo \"$s\" | grep -qxF -- \"$l\" || exit 1; done; done",
        hint: "`find -p` lê o nome como opção: ponha `./` na frente do que não começa com `/`. E `find elo` olha o próprio link. Com a barra no fim, `find elo/`, ele entra na pasta.",
      },
      {
        name: "Pasta vazia dá zeros, status 0 e nenhum erro",
        check:
          "cd /; s=$(runuser -u ana -- /home/ana/resumo-pasta.sh /home/ana/vazia 2>/tmp/e); [ $? = 0 ] && [ ! -s /tmp/e ] && echo \"$s\" | grep -Eqx 'arquivos: *0' && echo \"$s\" | grep -Eqx 'bytes: *0' && ! echo \"$s\" | grep -q '\\*'",
        hint: "Uma soma que nunca começou fica vazia: dê o valor zero antes do laço. E se você usa curinga, sem arquivo ele vira o próprio texto `*`.",
      },
      {
        name: "Recusa pasta ausente e proibida, com mensagem no erro e nada na saída",
        check:
          '[ -x /home/ana/resumo-pasta.sh ] || exit 1; cd /; for p in /tmp/nada /srv/cofre; do s=$(runuser -u ana -- /home/ana/resumo-pasta.sh "$p" 2>/tmp/e); [ $? != 0 ] && [ -z "$s" ] && [ -s /tmp/e ] || exit 1; done',
        hint: "Teste `-d`, `-r` e `-x` antes de escrever a primeira linha da saída.",
      },
      {
        name: "Recusa argumento que falta, opção desconhecida e `-n` sem número",
        check:
          "[ -x /home/ana/resumo-pasta.sh ] || exit 1; cd /home/ana/vazia; for a in '' '-z /home/ana/acervo' '-n dois /home/ana/acervo' '-n'; do s=$(runuser -u ana -- /home/ana/resumo-pasta.sh $a 2>/tmp/e); [ $? != 0 ] && [ -z \"$s\" ] && [ -s /tmp/e ] || exit 1; done",
        hint: "Quatro casos: nenhum argumento, `-z`, `-n dois` e `-n` sem nada depois. `[[ $itens =~ ^[0-9]+$ ]]` diz se é número.",
      },
      {
        name: "`-h` explica o uso na saída, com status 0",
        check:
          "cd /; s=$(runuser -u ana -- /home/ana/resumo-pasta.sh -h 2>/dev/null); [ $? = 0 ] && echo \"$s\" | grep -q -- '-n'",
        hint: "A mensagem de uso cita o `-n`. Quando foi pedida, ela é a resposta: saída padrão e `exit 0`.",
      },
    ],
    solution: [
      RESUMO,
      "chmod +x resumo-pasta.sh",
      "./resumo-pasta.sh acervo",
      "./resumo-pasta.sh -n 2 acervo",
      "./resumo-pasta.sh vazia; echo $?",
    ],
    hints: [
      "Faça por partes e rode a cada uma: opções, recusas, contagem, maiores, extensões. As recusas vêm antes da primeira linha de saída.",
      "As três partes saem da mesma busca, `find \"$pasta/\" -maxdepth 1 -type f`, com um `-printf` para cada: `'%s\\n'` num `while read` que conta e soma, com `done < <(find …)`; `'%s %f\\n'` com `sort -rn | head -n \"$itens\"`; e `'%f\\n'` para as extensões.",
      // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
      "Extensões: um `case $nome in *.*)` que escreve `${nome##*.}` ou `sem extensão`, e `done | sort | uniq -c`. O pipe depois do `done` não atrapalha, porque nada é contado em variável ali.",
    ],
    explain:
      "Cada objetivo é um caso que o exemplo feliz não mostra, e são os mesmos que chegam quando outra pessoa usa o seu script. Guarde a lista de testes junto dele: na próxima mudança, você roda todos de novo. Repare que a contagem lê só tamanhos, e nunca nomes: por isso um nome com quebra de linha não estraga o total. Nas outras duas partes ele ainda aparece partido, porque ali os nomes viraram texto.",
  },
  recap: [
    "Linha 1 com o leitor, `chmod +x` e `./`. No Ubuntu, `sh` é o dash: chame com `bash`.",
    'Aspas em toda variável, `"$@"` para repassar argumentos, `:-` para o padrão e `:?` para o obrigatório.',
    "`if` olha o status de um comando. O seu script também devolve um: diga qual com `exit`.",
    'Em arquivos, `for f in "$pasta"/*` com `[[ -e $f ]] || continue`. Ensaie com `echo` antes de `mv` ou `rm`.',
    "Em linhas, `while IFS= read -r linha; do … done < lista`. Depois de um pipe, o contador se perde.",
    "Número com `-gt`, texto com `==`, conta com `$(( ))` e casa decimal com `awk`.",
  ],
};
