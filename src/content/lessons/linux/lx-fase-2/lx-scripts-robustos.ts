import type { Lesson } from "@/domain/lesson";

const FAXINA = `cat > faxina.sh <<'FIM'
#!/usr/bin/env bash
# uso: faxina.sh [--apagar] PASTA DIAS
# status: 0 terminou, 1 algo ficou de fora ou já havia outra rodando, 2 uso errado
set -euo pipefail

trava=$HOME/.faxina.lock
registro=$HOME/faxina.log

falha() {
  local status=$1
  shift
  echo "faxina: $*" >&2
  exit "$status"
}

apagar=nao
if [[ \${1:-} == --apagar ]]; then
  apagar=sim
  shift
fi
[[ $# -eq 2 ]] || falha 2 'uso: faxina.sh [--apagar] PASTA DIAS'
[[ -n $1 && -d $1 ]] || falha 2 "pasta não encontrada: '$1'"
[[ $2 =~ ^[0-9]+$ ]] || falha 2 "DIAS precisa ser número, e veio '$2'"

pasta=$(realpath -- "$1")
casa=$(realpath -- "$HOME")
dias=$2
# recusa a raiz, a sua casa e as pastas que contêm a sua casa
if [[ $pasta == / || $casa/ == "$pasta"/* ]]; then
  falha 2 "não faço faxina em $pasta: a sua casa está ali"
fi

exec 9> "$trava"
flock -n 9 || falha 1 'já existe uma faxina rodando'

lista=$(mktemp)
trap 'rm -f -- "$lista"' EXIT
incompleta=nao
find "$pasta" -type f -mtime "+$dias" -print0 > "$lista" || incompleta=sim

arquivos=0
bytes=0
falhas=0
while IFS= read -r -d '' f; do
  if [[ $apagar == nao ]]; then
    printf 'apagaria: %s\\n' "$f"
  elif tamanho=$(stat -c %s -- "$f") && rm -f -- "$f"; then
    arquivos=$((arquivos + 1))
    bytes=$((bytes + tamanho))
  else
    falhas=$((falhas + 1))
  fi
done < "$lista"

if [[ $apagar == sim ]]; then
  echo "$(date '+%F %T') arquivos=$arquivos bytes=$bytes falhas=$falhas" >> "$registro"
fi
[[ $falhas -eq 0 ]] || falha 1 "$falhas arquivo(s) não puderam ser apagados"
[[ $incompleta == nao ]] || falha 1 'há pasta que não consegui ler, e ela ficou de fora'
FIM`;

const RELATORIO = `#!/usr/bin/env bash
# uso: relatorio.sh ENTRADA SAIDA
sort "$1" > /tmp/relatorio.tmp || exit 1
sleep 3   # aqui entra a consulta ao estoque, que demora
uniq -c /tmp/relatorio.tmp > "$2"
rm /tmp/relatorio.tmp
`;

const PREPARA = `#!/usr/bin/env bash
set -euo pipefail
mkdir ~/loja/logs
echo 'MODO=producao' >> ~/loja/loja.conf
ln -s ~/loja/versao-2 ~/loja/atual
`;

export const lesson: Lesson = {
  topicId: "lx-scripts-robustos",
  opening:
    "Toda noite, um script de quatro linhas entra em `/mnt/copias`, apaga os `.sql` velhos dali e escreve `limpo`. Funcionou por meses. Numa segunda-feira alguém mudou as cópias de pasta, e o `cd` falhou. O script escreveu `limpo` do mesmo jeito, com status 0. E os `.sql` que sumiram foram os da sua casa, que é onde o cron começa.",
  goal: "No fim você escreve um script que para na primeira falha, recusa entrada perigosa, limpa os próprios temporários, não roda em dobro e pode ser repetido sem estrago, e sabe em que linhas o `set -e` não protege.",
  chapters: [
    {
      id: "o-bash-segue-em-frente",
      title: "O Bash segue em frente",
      covers: ["lx-scripts-robustos--parar-no-erro-e-limites"],
      blocks: [
        {
          k: "texto",
          text: "Quando um comando falha, o Bash anota o status e passa para a linha seguinte. No terminal isso é cômodo, porque você está vendo. Num script, a linha seguinte conta com a anterior. Uma linha no começo muda o padrão: `set -euo pipefail`.",
        },
        {
          k: "terminal",
          title: "O mesmo script, com e sem a proteção",
          lines: [
            { cmd: "tail -n 3 limpar.sh" },
            { out: 'cd /mnt/copias\nls *.sql\necho "limpo"' },
            { cmd: 'bash limpar.sh; echo "status: $?"' },
            {
              out: "limpar.sh: line 2: cd: /mnt/copias: No such file or directory\nvendas.sql\nlimpo\nstatus: 0",
            },
            { cmd: "sed -i '2i set -euo pipefail' limpar.sh" },
            { cmd: 'bash limpar.sh; echo "status: $?"' },
            {
              out: "limpar.sh: line 3: cd: /mnt/copias: No such file or directory\nstatus: 1",
            },
          ],
        },
        {
          k: "texto",
          text: "No ensaio, o `rm` virou `ls`, e a lista entregou o problema: `vendas.sql` está na sua casa.",
        },
        {
          k: "lista",
          items: [
            "`-e` encerra o script no primeiro comando que falhar.",
            "`-u` encerra quando uma variável é usada sem ter sido definida, o que pega erro de digitação no nome.",
            "`pipefail` faz o pipe inteiro falhar se qualquer parte falhar. Sem ele, `gerar | gzip > copia.gz` dá status 0 com o `gerar` quebrado, porque só o `gzip` conta.",
          ],
        },
        {
          k: "texto",
          text: "O `-e` tem buracos. Ele não age no comando que está sendo testado: na condição de um `if`, antes de `&&` ou `||`, depois de `!`. Também não vê a falha dentro de um `$(…)` que está no meio de um `echo`. E ele encerra em casos que nem são erro: `((n++))` com `n` valendo zero devolve 1, e `n=$(grep -c ERRO app.log)` devolve 1 quando a contagem é zero. Para esses, `n=$((n + 1))` e `|| true`, com um comentário dizendo por quê.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "onde-a-protecao-nao-alcanca",
            level: "pratica",
            title: "Onde a proteção não alcança",
            prompt:
              "O script tem `set -euo pipefail`. Marque as linhas em que um comando pode falhar e, mesmo assim, o script segue para a próxima.",
            lang: "bash",
            code: `#!/usr/bin/env bash
set -euo pipefail
cd /srv/copias
echo "versão: $(cat /srv/loja/VERSAO)"
cp /srv/loja/vendas.csv hoje.csv
tar -czf fotos.tar.gz /srv/loja/fotos && echo "fotos guardadas"
exportar_banco | gzip > banco.sql.gz
linhas=$(wc -l < hoje.csv)
export CHAVE=$(cat /srv/loja/chave.txt)
gzip -t banco.sql.gz
echo "terminou com $linhas linhas"`,
            lines: [4, 6, 9],
            hints: [
              "Em cada linha, troque mentalmente o comando por `false` e pergunte: que status a linha inteira devolve?",
              "Um `$(…)` sozinho numa atribuição passa o status adiante. E quando a linha começa com outro comando?",
              "São três: uma tem `&&`, e as outras duas têm um `$(…)` entregue a um comando que sempre dá certo.",
            ],
            explain:
              "Na 4, quem conta é o `echo`. Na 6, o `tar` está antes de um `&&`: se ele falhar, a mensagem não sai e o script continua sem as fotos. Na 9, o `export` devolve o status dele. Separe em `CHAVE=$(cat …)` e `export CHAVE`. A 7 está protegida pelo `pipefail`, e a 8, porque a atribuição sozinha repassa a falha.",
          },
        },
      ],
    },
    {
      id: "a-variavel-vazia",
      title: "A variável vazia e a lista de opções",
      covers: ["lx-scripts-robustos--aspas-e-arrays"],
      blocks: [
        {
          k: "texto",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          text: "`rm -r $dir/cache` tem dois defeitos esperando o dia certo. Com um espaço no valor, vira dois alvos. Com o valor vazio, vira `/cache`, na raiz. Aspas resolvem o primeiro, e `${dir:?}` resolve o segundo: se a variável estiver vazia ou não existir, o script para antes de chamar o `rm`. O `-u` sozinho não basta, porque vazia é diferente de indefinida.",
        },
        {
          k: "texto",
          text: "O vazio não é o único valor perigoso. `.` e `..` também são nomes: `~/lojas/../cache` é `~/cache`. Quando o argumento é um nome, recuse com um `case` o vazio, `.`, `..` e o que tiver barra. Quando é um caminho, descubra para onde ele vai antes de comparar. `realpath` devolve o endereço de verdade, sem `..`, sem barra sobrando e sem link.",
        },
        {
          k: "terminal",
          title: "Quatro jeitos de escrever três pastas",
          lines: [
            { cmd: "ln -s /home/ana atalho" },
            { cmd: "realpath /tmp/.. /home/ana/ atalho /home/ana/.." },
            { out: "/\n/home/ana\n/home/ana\n/home" },
          ],
        },
        {
          k: "texto",
          text: "Repare na última. `/home` não é a sua casa, e apagar ali dentro apaga a sua casa junto. Um script que protege uma pasta precisa recusar também todas as que estão acima dela.",
        },
        {
          k: "texto",
          text: "E quando você precisa guardar várias opções para usar depois? Num texto só, as aspas de dentro viram letras comuns. Num array, cada item continua inteiro.",
        },
        {
          k: "terminal",
          title: "Opções num texto e num array",
          lines: [
            { cmd: 'conta() { echo "$# argumentos"; }' },
            { cmd: "opcoes=\"-n 1 'a b.txt'\"" },
            { cmd: "conta $opcoes" },
            { out: "4 argumentos" },
            { cmd: "opcoes=(-n 1 'a b.txt')" },
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            { cmd: 'conta "${opcoes[@]}"' },
            { out: "3 argumentos" },
          ],
        },
        {
          k: "texto",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          text: '`opcoes+=(--delete)` acrescenta um item, `${#opcoes[@]}` conta quantos há, e `"${opcoes[@]}"` entrega todos. É assim que um script monta `rsync` ou `tar` conforme o pedido: começa com o básico e acrescenta dentro de cada `if`.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "a-loja-sem-nome",
            level: "pratica",
            title: "A loja sem nome",
            prompt:
              "`~/limpa-cache.sh LOJA` deve apagar só `~/lojas/LOJA/cache`. Leia o script antes de rodar: ele está errado de um jeito que apaga coisa dos outros. Existem as lojas `loja`, `centro` e `loja sul`, e uma pasta `~/lojas/cache` que é de todas.\n- Conserte para que `limpa-cache.sh 'loja sul'` apague só o cache dela.\n- Recuse o que não é nome de loja: nenhum argumento, argumento vazio, `.`, `..` e qualquer coisa com `/`. Mensagem no canal de erro, status diferente de 0, e nada apagado.\nPara ver o que ele faria, ponha `echo` antes do `rm`.",
            setup: {
              files: {
                "/home/ana/limpa-cache.sh": {
                  mode: "0755",
                  content: "#!/usr/bin/env bash\nloja=$1\nrm -r ~/lojas/$loja/cache\n",
                },
                "/home/ana/lojas/cache/comum.txt": "usado por todas\n",
                "/home/ana/lojas/loja/estoque.txt": "118 itens\n",
                "/home/ana/lojas/loja/cache/a.tmp": "a\n",
                "/home/ana/lojas/centro/estoque.txt": "40 itens\n",
                "/home/ana/lojas/centro/cache/b.tmp": "b\n",
                "/home/ana/lojas/loja sul/estoque.txt": "77 itens\n",
                "/home/ana/lojas/loja sul/cache/c.tmp": "c\n",
              },
            },
            goals: [
              {
                name: "Nome com espaço apaga só o cache daquela loja",
                check:
                  "cp -a /home/ana/lojas /root/antes; cd /; mkdir -p '/home/ana/lojas/loja sul/cache'; HOME=/home/ana runuser -u ana -- /home/ana/limpa-cache.sh 'loja sul' > /dev/null 2>&1; [ ! -e '/home/ana/lojas/loja sul/cache' ] && [ -f '/home/ana/lojas/loja sul/estoque.txt' ] && diff -r /root/antes/loja /home/ana/lojas/loja && diff -r /root/antes/centro /home/ana/lojas/centro && diff -r /root/antes/cache /home/ana/lojas/cache",
                hint: "Sem aspas, `loja sul` vira dois alvos: `~/lojas/loja`, que existe, e `sul/cache`. Tirou o `echo` do ensaio?",
              },
              {
                name: "As outras lojas também funcionam",
                check:
                  "cd /; mkdir -p /home/ana/lojas/centro/cache; HOME=/home/ana runuser -u ana -- /home/ana/limpa-cache.sh centro > /dev/null 2>&1; [ $? = 0 ] && [ ! -e /home/ana/lojas/centro/cache ] && [ -f /home/ana/lojas/centro/estoque.txt ]",
                hint: "O caminho precisa usar o argumento, e não um nome fixo.",
              },
              {
                name: "Sem argumento ou com ele vazio, recusa e não apaga nada",
                check:
                  "cp -a /home/ana/lojas /root/antes; cd /; for v in sem vazio; do if [ $v = sem ]; then e=$(HOME=/home/ana runuser -u ana -- /home/ana/limpa-cache.sh 2>&1 >/dev/null); else e=$(HOME=/home/ana runuser -u ana -- /home/ana/limpa-cache.sh '' 2>&1 >/dev/null); fi; [ $? != 0 ] && [ -n \"$e\" ] || exit 1; done; diff -r /root/antes /home/ana/lojas",
                // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
                hint: "Vazio, o caminho vira `~/lojas//cache`, que é a pasta de todas. `${1:-}` deixa você tratar o ausente e o vazio como um caso só.",
              },
              {
                name: "Recusa `.`, `..` e nome com barra, sem apagar nada",
                check:
                  'mkdir -p /home/ana/cache; echo meu > /home/ana/cache/meu.txt; chown -R ana /home/ana/cache; cp -a /home/ana/lojas /root/antes; cd /; for v in . .. centro/.. ../lojas/centro centro/ ./; do e=$(HOME=/home/ana runuser -u ana -- /home/ana/limpa-cache.sh "$v" 2>&1 >/dev/null); [ $? != 0 ] && [ -n "$e" ] || exit 1; done; diff -r /root/antes /home/ana/lojas && [ -f /home/ana/cache/meu.txt ]',
                hint: "`~/lojas/./cache` é a pasta de todas, e `~/lojas/../cache` é `~/cache`. Um `case` com `'' | . | .. | */*)` recusa tudo isso antes do `rm`.",
              },
              {
                name: "Nenhum arquivo dos outros se perdeu nos seus testes",
                check:
                  "[ -f /home/ana/lojas/cache/comum.txt ] && [ -f /home/ana/lojas/loja/estoque.txt ] && [ -f /home/ana/lojas/centro/estoque.txt ] && [ -f '/home/ana/lojas/loja sul/estoque.txt' ]",
                hint: "O script antigo rodou antes do conserto. Reinicie o exercício e comece pelo `echo`.",
              },
            ],
            solution: [
              "cat limpa-cache.sh",
              // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
              "cat > limpa-cache.sh <<'FIM'\n#!/usr/bin/env bash\nset -euo pipefail\nloja=${1:-}\ncase $loja in\n  '' | . | .. | */*)\n    echo \"limpa-cache: nome de loja inválido: '$loja'\" >&2\n    exit 2\n    ;;\nesac\nrm -r -- ~/lojas/\"$loja\"/cache\nFIM",
              "./limpa-cache.sh 'loja sul'",
              './limpa-cache.sh; echo "status: $?"',
              './limpa-cache.sh ..; echo "status: $?"',
              "ls lojas lojas/*",
            ],
            hints: [
              "São dois consertos: as aspas, para o espaço, e uma recusa antes do `rm`, para o que não é nome de loja.",
              // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
              '`loja=${1:-}` e, na linha seguinte, `case $loja in \'\' | . | .. | */*) echo "…" >&2; exit 2 ;; esac`. As aspas vão em volta de `"$loja"`, no `rm`.',
              'O `~` só é trocado pela sua casa fora das aspas: `~/lojas/"$loja"/cache` ou `"$HOME/lojas/$loja/cache"`.',
            ],
            explain:
              // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
              "No script antigo, `loja sul` apagava a loja `loja` inteira, com estoque e tudo, e a única queixa era sobre `sul/cache`, que não existe. O vazio apagava a pasta comum sem queixa nenhuma, com status 0. `${1:?}` pegaria só o vazio: `.` tem uma letra e chega ao mesmo lugar. Por isso a recusa olha o que o valor significa num caminho, além de olhar se ele existe.",
          },
        },
      ],
    },
    {
      id: "uma-funcao-uma-tarefa",
      title: "Uma função, uma tarefa",
      covers: ["lx-scripts-robustos--funcoes"],
      blocks: [
        {
          k: "texto",
          text: "Quando o script passa de uma tela, divida em funções. Uma função se comporta como um pequeno programa: recebe `$1` e `$2`, escreve o resultado na saída padrão, manda mensagem para `>&2` e devolve o status com `return`. Assim ela pode ser usada com `$(…)` e dentro de um `if`, como qualquer comando.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Resultado por um canal, queixa pelo outro",
          code: 'mais_novo() {\n  local pasta=$1 f novo=\'\'\n  for f in "$pasta"/*.sql; do\n    [[ -e $f ]] || continue\n    if [[ -z $novo || $f -nt $novo ]]; then novo=$f; fi\n  done\n  if [[ -z $novo ]]; then\n    echo "nenhum .sql em $pasta" >&2\n    return 1\n  fi\n  printf \'%s\\n\' "$novo"\n}\n\nmain() {\n  local copia\n  copia=$(mais_novo "$1") || exit 1\n  gzip -k -- "$copia"\n}\n\nmain "$@"; exit',
        },
        {
          k: "texto",
          text: '`local` prende a variável à função. Sem ele, o `f` do laço apaga um `f` que você usava lá fora. O `-nt` pergunta se um arquivo é mais novo que o outro. E a última linha, `main "$@"; exit`, tem uma vantagem escondida. O Bash lê o script aos poucos, e editar o arquivo enquanto ele roda pode trocar o que falta ler. Com tudo dentro de funções, ele já leu o arquivo inteiro antes de começar. O `exit` na mesma linha impede que ele volte para ler o que alguém acrescentou no fim.',
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "`local x=$(comando)` esconde a falha",
          text: "Quem devolve o status dessa linha é o `local`, que dá certo sempre. Declare numa linha e atribua na outra, como em `main` acima. E há um buraco maior: quando a função é chamada dentro de um `if`, ou antes de `||`, o `-e` fica desligado para tudo que ela executa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "a-falha-que-ninguem-viu",
            level: "pratica",
            title: "A falha que ninguém viu",
            prompt: "`false` é um comando que só falha. O que o script escreve, uma linha por vez?",
            lang: "bash",
            code: 'junto() { local x=$(false); echo "junto $?"; }\nseparado() { local x; x=$(false); echo "separado $?"; }\nprepara() { false; echo preparou; }\n\njunto\nseparado\nset -e\nif prepara; then echo seguiu; fi\nprepara\necho fim',
            accept: ["junto 0\nseparado 1\npreparou\nseguiu"],
            hints: [
              "Nas duas primeiras chamadas o `set -e` ainda não foi ligado. Só o valor do `$?` muda.",
              "Dentro do `if`, o `-e` não vale para nada do que `prepara` faz. E na chamada seguinte, sozinha na linha?",
            ],
            explain:
              "Na condição do `if`, a função passou por cima da própria falha e terminou com o status do `echo`. Chamada sozinha, ela derrubou o script antes de `preparou`, e `fim` nunca saiu. Quando uma função vai ser testada, encadeie as etapas dela com `|| return 1`.",
          },
        },
      ],
    },
    {
      id: "limpe-a-propria-sujeira",
      title: "Limpe a própria sujeira",
      covers: ["lx-scripts-robustos--trap-e-temporarios"],
      blocks: [
        {
          k: "texto",
          text: "Resultado pela metade vai para um arquivo temporário. O nome fixo em `/tmp`, como `/tmp/relatorio.tmp`, tem três problemas: duas execuções escrevem no mesmo lugar, o arquivo de ontem parece ser de hoje, e qualquer conta da máquina pode criar esse nome antes de você, apontando para onde quiser. `mktemp` cria um arquivo novo, com nome imprevisível, que só você lê. `mktemp -d` faz o mesmo com uma pasta.",
        },
        {
          k: "texto",
          text: "Para apagar no fim, um `rm` na última linha não serve: se o script parar antes, ele não chega lá. O `trap` registra um comando para quando algo acontecer, e `EXIT` cobre a saída normal, o erro, o `Ctrl+C` e o `kill` comum.",
        },
        {
          k: "terminal",
          title: "Falhou no meio, e a pasta sumiu do mesmo jeito",
          lines: [
            { cmd: "cat juntar.sh" },
            {
              out: '#!/usr/bin/env bash\nset -euo pipefail\ntmp=$(mktemp -d)\ntrap \'rm -rf -- "$tmp"\' EXIT\ncp vendas.csv "$tmp/"\ncp clientes.csv "$tmp/"\necho "juntou"',
            },
            { cmd: './juntar.sh; echo "status: $?"' },
            {
              out: "cp: cannot stat 'clientes.csv': No such file or directory\nstatus: 1",
            },
            { cmd: "ls /tmp | wc -l" },
            { out: "0" },
          ],
        },
        {
          k: "lista",
          items: [
            "Aspas simples no `trap`: o `$tmp` é lido na hora da limpeza. E ponha a linha logo depois do `mktemp`, antes de qualquer coisa que possa falhar.",
            "O script sai com o status que ia sair. A limpeza não esconde a falha.",
            "`tmp` não pode ser `local`: quando o `trap` roda, a função já terminou e a variável não existe mais.",
            "`kill -9` e queda de energia não dão tempo para nada. Por isso o próximo início não pode depender de uma limpeza que talvez não tenha acontecido.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "o-rascunho-que-ficou",
            level: "pratica",
            title: "O rascunho que ficou para trás",
            prompt:
              "`~/relatorio.sh ENTRADA SAIDA` conta itens repetidos e usa um rascunho de nome fixo em `/tmp`. O `sleep 3` faz o papel de uma consulta demorada: não o remova. Corrija para que:\n- dê o mesmo resultado de hoje, e status diferente de 0 quando a entrada não existe;\n- nenhum rascunho sobre quando termina bem, quando a entrada não existe e quando alguém interrompe no meio, com `Ctrl+C` ou com `kill`;\n- duas execuções ao mesmo tempo, com entradas diferentes, não se misturem.\nTeste com `./relatorio.sh manha.txt m.txt` e veja `ls /tmp`. Para interromper sozinho, use os dois sinais: `timeout -s INT 1 ./relatorio.sh manha.txt m.txt` faz o papel do `Ctrl+C`, e sem o `-s INT` faz o do `kill`.",
            setup: {
              files: {
                "/home/ana/relatorio.sh": { mode: "0755", content: RELATORIO },
                "/home/ana/manha.txt": "caneta\npapel\ncaneta\n",
                "/home/ana/tarde.txt": "cola\ncola\ncola\npapel\n",
              },
            },
            goals: [
              {
                name: "O resultado e o status continuam certos, com a consulta no lugar",
                check:
                  "cd /home/ana; runuser -u ana -- /home/ana/relatorio.sh manha.txt certo.txt > /dev/null 2>&1; [ $? = 0 ] && [ \"$(tr -s ' ' < certo.txt | sed 's/^ //')\" = \"$(printf '2 caneta\\n1 papel')\" ] && grep -Eq '^[^#]*sleep +3' relatorio.sh && ! runuser -u ana -- /home/ana/relatorio.sh nada.txt errado.txt > /dev/null 2>&1",
                hint: "Com `manha.txt` saem `2 caneta` e `1 papel`. Com `nada.txt`, o status precisa ser diferente de 0: a falha é a do `sort`.",
              },
              {
                name: "Não sobra rascunho quando termina bem nem quando a entrada não existe",
                check:
                  "cd /home/ana; rm -rf /tmp/*; ls -A > /root/a; runuser -u ana -- /home/ana/relatorio.sh manha.txt certo.txt > /dev/null 2>&1; [ -s certo.txt ] || exit 1; runuser -u ana -- /home/ana/relatorio.sh nada.txt errado.txt > /dev/null 2>&1; rm -f certo.txt errado.txt; grep -vxE 'certo.txt|errado.txt' /root/a > /root/b; ls -A > /root/c; diff /root/b /root/c && [ -z \"$(ls -A /tmp)\" ]",
                hint: "Um `trap '…' EXIT`, logo depois de criar o temporário, roda também na falha.",
              },
              {
                name: "Não sobra rascunho quando é interrompido, com `Ctrl+C` ou com `kill`",
                check:
                  'cd /home/ana; rm -rf /tmp/* certo.txt; ls -A > /root/a; runuser -u ana -- /home/ana/relatorio.sh manha.txt certo.txt > /dev/null 2>&1 & sleep 1; pgrep -u ana -f relatorio.sh > /dev/null || exit 1; pkill -TERM -u ana -f relatorio.sh; wait; cd /home/ana; rm -f certo.txt; ls -A > /root/c; diff /root/a /root/c && [ -z "$(ls -A /tmp)" ] || exit 1; runuser -u ana -- timeout -s INT 1 /home/ana/relatorio.sh manha.txt certo.txt > /dev/null 2>&1; sleep 1; rm -f certo.txt; ls -A > /root/c; diff /root/a /root/c && [ -z "$(ls -A /tmp)" ]',
                hint: "`EXIT` no `trap` cobre os dois. Quem lista os sinais precisa de `INT` e de `TERM`, e um `rm` no fim do script não cobre nenhum.",
              },
              {
                name: "Duas execuções ao mesmo tempo não se misturam",
                check:
                  "cd /home/ana; runuser -u ana -- /home/ana/relatorio.sh manha.txt um.txt > /dev/null 2>&1 & sleep 1; cd /home/ana; runuser -u ana -- /home/ana/relatorio.sh tarde.txt dois.txt > /dev/null 2>&1; wait; [ \"$(tr -s ' ' < um.txt | sed 's/^ //')\" = \"$(printf '2 caneta\\n1 papel')\" ] && [ \"$(tr -s ' ' < dois.txt | sed 's/^ //')\" = \"$(printf '3 cola\\n1 papel')\" ]",
                hint: "Com nome fixo, a segunda escreve por cima do rascunho da primeira. `mktemp` dá um nome a cada uma.",
              },
            ],
            solution: [
              'cat > relatorio.sh <<\'FIM\'\n#!/usr/bin/env bash\n# uso: relatorio.sh ENTRADA SAIDA\ntmp=$(mktemp) || exit 1\ntrap \'rm -f -- "$tmp"\' EXIT\nsort -- "$1" > "$tmp" || exit 1\nsleep 3   # aqui entra a consulta ao estoque, que demora\nuniq -c "$tmp" > "$2"\nFIM',
              "./relatorio.sh manha.txt m.txt; cat m.txt",
              "./relatorio.sh nada.txt n.txt; ls -A /tmp",
              "timeout -s INT 1 ./relatorio.sh manha.txt m.txt; ls -A /tmp",
              "timeout 1 ./relatorio.sh manha.txt m.txt; ls -A /tmp",
            ],
            hints: [
              'Troque o nome fixo por uma variável: `tmp=$(mktemp)`. Depois use `"$tmp"` nos dois lugares.',
              "Na linha seguinte ao `mktemp`: `trap 'rm -f -- \"$tmp\"' EXIT`. O `rm` do fim deixa de ser necessário.",
              "Já existe um `/tmp/relatorio.tmp` de um teste antigo? Apague à mão: o script novo não o conhece.",
            ],
            explain:
              "Você testou o caminho feliz e os três infelizes. Falta um detalhe para produção: se o script cair durante o `uniq`, a saída fica pela metade. O capítulo da repetição mostra como trocar o arquivo de uma vez.",
          },
        },
      ],
    },
    {
      id: "uma-execucao-por-vez",
      title: "Uma execução por vez",
      covers: ["lx-scripts-robustos--trava-com-flock"],
      blocks: [
        {
          k: "texto",
          text: "Um script agendado a cada cinco minutos um dia vai demorar seis. A partir daí, há dois rodando ao mesmo tempo, os dois apagando e gravando nos mesmos arquivos. O `flock` resolve pedindo ao kernel uma trava sobre um arquivo aberto.",
        },
        {
          k: "terminal",
          title: "O segundo desiste, e diz por quê",
          lines: [
            { cmd: "cat sincroniza.sh" },
            {
              out: '#!/usr/bin/env bash\nset -euo pipefail\nexec 9> "$HOME/.sincroniza.lock"\nflock -n 9 || { echo "já está rodando" >&2; exit 1; }\necho "copiando"',
            },
            { cmd: "./sincroniza.sh" },
            { out: "copiando" },
            { cmd: 'flock ~/.sincroniza.lock ./sincroniza.sh; echo "status: $?"' },
            { out: "já está rodando\nstatus: 1" },
          ],
        },
        {
          k: "texto",
          text: "Na segunda chamada, o `flock` de fora segurou a trava, no papel de uma execução que ainda não acabou. Dentro do script, `exec 9>` abre o arquivo no canal 9 do próprio script, e ele fica aberto até o fim. `flock -n 9` pede a trava e desiste na hora se outro a tem; sem o `-n`, ele espera. A trava pertence ao arquivo aberto, e o kernel a solta quando quem o abriu termina, de qualquer jeito. O arquivo `.lock` continua no disco, vazio, e isso é normal: a trava decide, com o arquivo lá ou não.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Um filho em segundo plano segura a trava",
          text: "Todo programa que o script inicia herda o canal 9. Se um deles ficar rodando com `&` depois que o script acabou, a trava continua presa, e a próxima execução recusa sem motivo aparente. Feche o canal na chamada: `servidor 9>&- &`.",
        },
        {
          k: "texto",
          text: "Onde fica o arquivo de trava? Script do root usa `/run/lock`. O da sua conta usa uma pasta sua. Não apague o arquivo no fim: entre o seu `rm` e a trava de outro processo, dois podem acabar com arquivos diferentes e o mesmo nome, cada um achando que está sozinho.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "depois-da-queda",
            level: "aquecimento",
            title: "Na noite depois da queda",
            prompt:
              "Um script antigo faz a trava à mão: se `faxina.pid` existe, desiste; senão, cria o arquivo e o apaga no fim. A máquina perdeu a energia no meio de uma execução. O que acontece na noite seguinte?",
            options: [
              {
                text: "O script desiste toda noite, porque o arquivo ficou no disco e ninguém o apaga",
                correct: true,
                feedback:
                  "O arquivo sobrevive à queda, e a trava do `flock` não: ela existe só na memória do kernel, ligada a um processo.",
              },
              {
                text: "O script roda normalmente, porque o Linux apaga arquivos `.pid` quando a máquina liga",
                correct: false,
                feedback:
                  "O nome `.pid` não tem nada de especial. Só o que está em `/run`, ou outra pasta que vive na memória, some no desligamento.",
              },
              {
                text: "O script roda em dobro, porque o número que ficou no arquivo já é de outro processo",
                correct: false,
                feedback:
                  "Este script só olha se o arquivo existe, então ele nem chega a rodar. O número reaproveitado engana scripts que consultam se o processo está vivo.",
              },
            ],
            hints: [
              "O que apaga o arquivo é a última linha do script. Ela rodou?",
              "Compare com o `flock`: quem solta a trava quando o processo some?",
            ],
            explain:
              "É uma falha silenciosa: ninguém percebe que a faxina parou até o disco encher. Há outro defeito na trava à mão. Entre olhar e criar, passa um instante, e dois scripts iniciados juntos podem ver que o arquivo não existe.",
          },
        },
      ],
    },
    {
      id: "rodar-de-novo-sem-medo",
      title: "Rodar de novo sem medo",
      covers: ["lx-scripts-robustos--ensaio-e-repeticao"],
      blocks: [
        {
          k: "texto",
          text: "Um script que caiu no meio vai ser rodado de novo, e metade do trabalho já está feita. Escreva cada passo como o estado que você quer: `a pasta existe` em vez de `crie a pasta`. O que já está certo fica como está.",
        },
        {
          k: "tabela",
          caption: "A mesma intenção, à prova de repetição",
          head: ["Na segunda vez dá errado", "Pode repetir"],
          rows: [
            ["`mkdir logs` reclama que existe", "`mkdir -p logs`"],
            [
              "`ln -s versao-2 atual` cria um link dentro da pasta antiga",
              "`ln -sfn versao-2 atual` troca o link",
            ],
            [
              "`echo linha >> arquivo` duplica a linha",
              "`grep -qxF 'linha' arquivo || echo 'linha' >> arquivo`",
            ],
            ["`mv novo.conf app.conf` não acha a origem", "Gerar de novo e trocar"],
          ],
        },
        {
          k: "texto",
          text: "No `grep`, `-x` exige a linha inteira e `-F` desliga a expressão regular. Sem o `-x`, uma linha comentada com o mesmo texto já conta como presente, e o ajuste nunca entra. E olhe o fim do arquivo antes do `>>`: se a última linha veio sem quebra, a sua gruda nela. `tail -c 1 arquivo` mostra o último byte, e `$(…)` joga a quebra fora. Se sobrou alguma letra, falta um `echo >> arquivo` antes.",
        },
        {
          k: "texto",
          text: 'Para mudar um arquivo que outros leem, grave a versão nova num temporário na mesma pasta e troque com `mv`. Dentro do mesmo sistema de arquivos, essa troca é uma operação só: quem abrir o arquivo vê a versão antiga ou a nova, nunca metade. De `/tmp` para outro disco, o `mv` copia, e a garantia acaba. O arquivo do `mktemp` nasce com permissão `600`, então copie a do original antes: `chmod --reference=app.conf "$tmp"`.',
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O ensaio é o padrão",
          text: "Em script que apaga, faça o perigoso pedir licença: sem opção, ele só lista o que faria, e `--apagar` faz de verdade. Quem digita errado recebe uma lista. Para o ensaio valer, a lista e a remoção precisam sair da mesma busca. Dois comandos parecidos um dia divergem.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Uma busca, guardada, para o ensaio e para a remoção",
          code: 'find "$pasta" -name \'*.tmp\' -print0 > "$lista" || incompleta=sim\nwhile IFS= read -r -d \'\' f; do\n  echo "apagaria: $f"\ndone < "$lista"',
        },
        {
          k: "texto",
          text: "Nome de arquivo pode ter até quebra de linha. `-print0` separa os nomes com o byte zero, que nenhum nome pode conter, e `read -d ''` lê até ele. O `|| incompleta=sim` anota que alguma subpasta não abriu: nesse caso o `find` lista o resto e devolve 1, e o `-e` encerraria o script ali. Com `done < <(find …)`, a mesma falha passa calada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "a-segunda-vez",
            level: "pratica",
            title: "A segunda vez",
            prompt:
              "`~/prepara.sh` cria a pasta de logs, liga o modo de produção no `loja.conf` e aponta `~/loja/atual` para a versão nova. Leia antes de rodar: ele estraga o `loja.conf` já na primeira vez e falha nas seguintes. Reescreva para que rodar uma ou dez vezes dê no mesmo, sempre com status 0:\n- `~/loja/logs` existe;\n- `loja.conf` tem a linha `MODO=producao` uma vez, e o resto do arquivo como estava, mesmo quando a última linha veio sem quebra, que é o caso do seu;\n- `~/loja/atual` aponta para `versao-2`, e nada novo aparece dentro das pastas de versão.\nDepois rode duas vezes.",
            setup: {
              files: {
                "/home/ana/prepara.sh": { mode: "0755", content: PREPARA },
                "/home/ana/loja/loja.conf":
                  "PORTA=8080\n# MODO=producao liga o cache; sem a linha, vale o modo de teste\nNOME=loja",
                "/home/ana/loja/versao-1/app.txt": "versão 1\n",
                "/home/ana/loja/versao-2/app.txt": "versão 2\n",
              },
            },
            goals: [
              {
                name: "Funciona numa loja que nunca foi preparada",
                check:
                  "cd /home/ana/loja; rm -rf logs atual versao-1/versao-2 versao-2/versao-2; ln -s versao-1 atual; printf 'PORTA=8080\\n# MODO=producao liga o cache\\nNOME=loja\\n' > loja.conf; chown -hR ana:ana .; cd /; HOME=/home/ana runuser -u ana -- /home/ana/prepara.sh > /dev/null 2>&1; [ $? = 0 ] && cd /home/ana/loja && [ -d logs ] && [ \"$(grep -cx 'MODO=producao' loja.conf)\" = 1 ] && [ \"$(readlink -f atual)\" = /home/ana/loja/versao-2 ]",
                hint: "O comentário do `loja.conf` também contém `MODO=producao`. O `grep` precisa da linha inteira.",
              },
              {
                name: "Rodar outras vezes não muda nada e não falha",
                check:
                  'cd /; for i in 1 2 3; do HOME=/home/ana runuser -u ana -- /home/ana/prepara.sh > /dev/null 2>&1 || exit 1; done; cd /home/ana/loja && [ "$(grep -cx \'MODO=producao\' loja.conf)" = 1 ] && [ "$(readlink -f atual)" = /home/ana/loja/versao-2 ] && [ "$(ls versao-1 versao-2 | grep -c .)" = 4 ]',
                hint: "`mkdir -p`, a pergunta antes do `>>` e o `-fn` no `ln`.",
              },
              {
                name: "Arquivo com ou sem quebra no fim: a linha nova não gruda na última",
                check:
                  "for q in '' '\\n'; do cd /home/ana/loja; printf \"PORTA=1\\nNOME=lua$q\" > loja.conf; chown ana loja.conf; cd /; for i in 1 2; do HOME=/home/ana runuser -u ana -- /home/ana/prepara.sh > /dev/null 2>&1 || exit 1; done; [ \"$(sort /home/ana/loja/loja.conf)\" = \"$(printf 'MODO=producao\\nNOME=lua\\nPORTA=1')\" ] || exit 1; done",
                hint: "Veja o fim do arquivo com `tail -c 1 loja/loja.conf | od -c`. Se não for `\\n`, um `echo >> arquivo` fecha a última linha antes da sua.",
              },
              {
                name: "O resto do `loja.conf` continua igual",
                check:
                  "cd /home/ana/loja && [ \"$(grep -vx 'MODO=producao' loja.conf)\" = \"$(printf 'PORTA=8080\\n# MODO=producao liga o cache; sem a linha, vale o modo de teste\\nNOME=loja')\" ]",
                hint: "Você rodou o script antigo? Ele grudou `MODO=producao` na linha `NOME=loja`. Separe as duas à mão ou reinicie o exercício.",
              },
              {
                name: "A sua loja está preparada",
                check:
                  'cd /home/ana/loja && [ -d logs ] && [ "$(grep -cx \'MODO=producao\' loja.conf)" = 1 ] && [ "$(readlink -f atual)" = /home/ana/loja/versao-2 ] && [ ! -e versao-1/versao-2 ] && [ ! -e versao-2/versao-2 ]',
                hint: "Rode o script novo. Se o antigo já deixou linha repetida ou um link dentro de uma pasta de versão, arrume à mão ou reinicie o exercício.",
              },
            ],
            solution: [
              "cat > prepara.sh <<'FIM'\n#!/usr/bin/env bash\nset -euo pipefail\ncd ~/loja\nif [[ ! -r loja.conf || ! -d versao-2 ]]; then\n  echo \"prepara: falta loja.conf ou versao-2 em $PWD\" >&2\n  exit 1\nfi\nmkdir -p logs\nif ! grep -qxF 'MODO=producao' loja.conf; then\n  [[ -z $(tail -c 1 loja.conf) ]] || echo >> loja.conf\n  echo 'MODO=producao' >> loja.conf\nfi\nln -sfnT ~/loja/versao-2 atual\nFIM",
              "./prepara.sh; echo $?",
              "./prepara.sh; echo $?",
              "cat loja/loja.conf; ls -l loja",
            ],
            hints: [
              "Trate uma linha por vez e pergunte: o que acontece se isto já estiver feito?",
              "`mkdir -p` para a pasta. Para a linha, `if ! grep -qxF 'MODO=producao' arquivo; then`, e lá dentro `[[ -z $(tail -c 1 arquivo) ]] || echo >> arquivo` antes de acrescentar.",
              "`ln -sfn`: o `f` troca o que existe, e o `n` impede que o `ln` entre na pasta para a qual o link aponta.",
            ],
            explain:
              "O teste de um script assim é curto: rode duas vezes e compare. Se a segunda não mudou nada, uma execução interrompida se conserta rodando de novo, e ninguém precisa descobrir em que linha ela parou. O script também confere se a versão nova existe, porque o `ln` cria link para pasta que não existe sem reclamar. E o `-T` recusa a troca se `atual` for uma pasta de verdade, caso em que o `-n` sozinho criaria o link dentro dela.",
          },
        },
      ],
    },
    {
      id: "mensagem-para-as-tres-da-manha",
      title: "Mensagem para as três da manhã",
      covers: ["lx-scripts-robustos--mensagem-e-registro"],
      blocks: [
        {
          k: "texto",
          text: "Quem vai ler a mensagem está com sono e não escreveu o script. `erro ao copiar` obriga a pessoa a abrir o código. Uma boa mensagem responde três perguntas: o que falhou, em qual arquivo, e o que fazer agora.",
        },
        {
          k: "comparacao",
          left: {
            title: "Obriga a investigar",
            verdict: "evite",
            text: "Não diz qual cópia, nem de onde, nem se dá para tentar de novo.",
            code: { lang: "bash", code: 'echo "Erro na cópia!"' },
          },
          right: {
            title: "Diz o próximo passo",
            verdict: "prefira",
            text: "Sai pelo canal de erro, com o nome do script, o arquivo e a ação.",
            code: {
              lang: "bash",
              code: 'echo "backup: sem espaço para $arquivo em $destino; rode faxina.sh e tente de novo" >&2',
            },
          },
        },
        {
          k: "texto",
          text: 'Mensagem no terminal some com o terminal. `logger -t backup "texto"` entrega a linha ao log do sistema, com data e nome da máquina, e `journalctl -t backup` a encontra depois. Registre também o sucesso, com números: um dia sem linha nenhuma quer dizer que o script nem rodou, e essa é a falha mais difícil de notar.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "a-funcao-falha",
            level: "aquecimento",
            title: "A função `falha`",
            prompt:
              "Complete a função que avisa quem está olhando, registra no log do sistema com a etiqueta `backup` e encerra. O `mountpoint -q` só dá certo quando há um disco montado na pasta, e é no caso contrário que a função deve ser chamada.",
            lang: "bash",
            template:
              'falha() {\n  local status=$1\n  shift\n  echo "$(date \'+%F %T\') backup: $*" {{1}}\n  logger {{2}} backup -- "$*"\n  {{3}} "$status"\n}\n\nmountpoint -q "$destino" {{4}} falha 3 "nenhum disco em $destino; rode mount -a e tente de novo"',
            blanks: [
              { accept: [">&2", "1>&2", "> /dev/stderr", ">/dev/stderr"] },
              { accept: ["-t", "--tag"] },
              { accept: ["exit"] },
              { accept: ["||"] },
            ],
            hints: [
              "O canal de erro é o 2.",
              "`return` só sairia da função, e o script continuaria.",
              "`A || B` executa `B` quando `A` falha.",
            ],
            explain:
              "Testar só com `-d` não bastaria: sem o disco, a pasta continua lá, vazia. Com um número por tipo de falha, documentado no começo do script, quem chama pode decidir: status 3 pede para montar o disco, status 1 pede para tentar de novo. E a data vai em `%F %T`, que ordena certo como texto.",
          },
        },
      ],
    },
    {
      id: "achar-o-defeito-antes",
      title: "Achar o defeito antes",
      covers: ["lx-scripts-robustos--shellcheck-e-depuracao"],
      blocks: [
        {
          k: "texto",
          text: "Três ferramentas, da mais barata para a mais lenta. `bash -n script.sh` só confere a sintaxe, sem rodar nada. O ShellCheck lê o código e aponta os defeitos conhecidos, cada um com um código `SC` e uma página explicando. `bash -x script.sh` executa e mostra cada linha depois das trocas.",
        },
        {
          k: "terminal",
          title: "O `-x` mostra o que o Bash entendeu",
          lines: [
            { cmd: "cat -n contar.sh | tail -n 2" },
            {
              out: "     3\tarquivos=$(find $pasta -name '*.log')\n     4\techo \"$arquivos\"",
            },
            { cmd: "bash -x contar.sh 'log antigo'" },
            {
              out: "+ pasta='log antigo'\n++ find log antigo -name '*.log'\nfind: ‘log’: No such file or directory\nfind: ‘antigo’: No such file or directory\n+ arquivos=\n+ echo ''",
            },
          ],
        },
        {
          k: "texto",
          text: "Leia a segunda linha com `+`: o `find` recebeu `log` e `antigo`, dois argumentos. Com as aspas, apareceria `'log antigo'`. Os sinais a mais no começo indicam que aquilo rodou dentro de um `$(…)`. Para olhar só um trecho, ponha `set -x` antes dele e `set +x` depois. Cuidado com senha: o `-x` mostra o valor de tudo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-que-o-shellcheck-diria",
            level: "pratica",
            title: "O que o ShellCheck diria",
            prompt:
              "O ShellCheck não roda neste terminal. Ligue cada linha ao aviso que ela recebe e, na sua máquina, instale o pacote `shellcheck` e confira.",
            pairs: [
              {
                left: "`cp $origem /srv/copias/`",
                right: "SC2086: faltam aspas, o valor pode ser dividido",
              },
              {
                left: '`rm -rf "$base/"*`',
                right: "SC2115: vazia, ela faria o alvo virar a raiz",
              },
              {
                left: "`local total=$(wc -l < lista.txt)`",
                right: "SC2155: declarar junto esconde o status do comando",
              },
              {
                left: "`cd /srv/app`",
                right: "SC2164: ninguém trata o caso de a pasta faltar",
              },
              {
                left: "`for f in $(ls); do`",
                right: "SC2045: percorrer uma listagem é frágil, prefira curinga",
              },
            ],
            hints: [
              "Procure em cada linha o defeito que você já viu nesta fase.",
              "Uma das linhas já tem aspas. O risco dela é outro: o que sobra se a variável não tiver nada?",
            ],
            explain:
              "Os cinco defeitos passam despercebidos num teste feliz. Quando um aviso não se aplica, silencie só ele, com o motivo: `# shellcheck disable=SC2086 # a lista de opções precisa ser dividida`. O ShellCheck não vê ordem errada nem segunda execução. Isso continua com você.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "a-faxina-de-confianca",
    level: "desafio",
    title: "Uma faxina em que dá para confiar",
    prompt:
      "Escreva `~/faxina.sh`, executável, chamado como `faxina.sh [--apagar] PASTA DIAS`. Ele trata os arquivos da pasta e das subpastas modificados há mais de `DIAS` dias, no sentido de `-mtime +DIAS`.\n- Sem `--apagar`, só lista os arquivos, um por linha, e não muda nada.\n- Recusa com status 2 e mensagem no canal de erro: `/`, a sua casa e qualquer pasta que contenha a sua casa, como `/home`, mesmo escritas de outro jeito (`/tmp/..`, `/home/ana/`, um link para elas); pasta vazia no argumento ou que não existe; `DIAS` que não é número.\n- Uma execução por vez, com a trava em `~/.faxina.lock`. Se está ocupada, mensagem e status 1.\n- Cada execução com `--apagar` acrescenta uma linha em `~/faxina.log`, mesmo quando nada sai, com a data (`2026-03-10`), `arquivos=N` e `bytes=N`, contando só o que saiu de verdade.\n- Se um arquivo não puder ser apagado, ou uma subpasta não puder ser lida, o resto sai, a linha é escrita e o status é 1. Nos demais casos, 0.\n- Nada sobra em `/tmp`.\nEnsaie em `~/entregas` com 30 dias antes de usar `--apagar`.",
    setup: {
      files: {
        "/home/ana/entregas/nota 118.txt": {
          content: "nota antiga\n",
          mtime: "2025-12-01T10:00:00Z",
        },
        "/home/ana/entregas/2025/janeiro.csv": {
          content: "item;valor\n".repeat(20),
          mtime: "2025-02-02T10:00:00Z",
        },
        "/home/ana/entregas/2025/duas\nlinhas.txt": {
          content: "nome com quebra\n",
          mtime: "2025-02-03T10:00:00Z",
        },
        "/home/ana/entregas/nota 240.txt": {
          content: "nota de ontem\n",
          mtime: "2026-03-09T10:00:00Z",
        },
        "/home/ana/entregas/LEIAME": {
          content: "entregas da loja\n",
          mtime: "2026-03-01T10:00:00Z",
        },
        "/home/ana/velho.txt": {
          content: "documento antigo da ana\n",
          mtime: "2024-01-10T10:00:00Z",
        },
      },
    },
    goals: [
      {
        name: "Sem `--apagar`, lista os velhos e não muda nada",
        check:
          'p=\'/tmp/teste um\'; mkdir -p "$p/sub"; echo 1 > "$p/a b.log"; echo 2 > "$p/sub/c.log"; echo 3 > "$p/novo.log"; touch -d \'60 days ago\' "$p/a b.log" "$p/sub/c.log"; chown -R ana "$p"; l=$(cat /home/ana/faxina.log 2>/dev/null); cd /; s=$(HOME=/home/ana runuser -u ana -- /home/ana/faxina.sh "$p" 30 2>/dev/null); [ $? = 0 ] && echo "$s" | grep -qF \'a b.log\' && echo "$s" | grep -qF \'c.log\' && ! echo "$s" | grep -qF \'novo.log\' && [ "$(find "$p" -type f | wc -l)" = 3 ] && [ "$l" = "$(cat /home/ana/faxina.log 2>/dev/null)" ]',
        hint: "O ensaio é o padrão. Ele também não escreve no registro.",
      },
      {
        name: "Com `--apagar`, remove só os velhos, com qualquer nome",
        check:
          'p=\'/tmp/teste dois\'; mkdir -p "$p/sub"; echo 1 > "$p/a b.log"; echo 2 > "$p/sub/-c.log"; echo 4 > "$p"/$\'x\\ny.log\'; echo 3 > "$p/novo.log"; echo 5 > "$p/y.log"; echo 7 > "$p/trinta.log"; echo 8 > "$p/trinta e um.log"; echo 6 > /tmp/fora.log; ln -s /tmp/fora.log "$p/link"; touch -d \'60 days ago\' "$p/a b.log" "$p/sub/-c.log" "$p"/$\'x\\ny.log\' /tmp/fora.log; touch -d \'730 hours ago\' "$p/trinta.log"; touch -d \'750 hours ago\' "$p/trinta e um.log"; chown -hR ana "$p" /tmp/fora.log; cd /; HOME=/home/ana runuser -u ana -- /home/ana/faxina.sh --apagar "$p" 30 > /dev/null 2>&1; [ $? = 0 ] && [ "$(find "$p" -type f | sort | tr \'\\n\' \'|\')" = "$p/novo.log|$p/trinta.log|$p/y.log|" ] && [ -f /tmp/fora.log ]',
        hint: "Nome com quebra de linha só passa inteiro com `find … -print0` e `read -r -d ''`. E quem tem 30 dias e meio fica: `-mtime +30` conta dias completos.",
      },
      {
        name: "Recusa a raiz, a sua casa e as pastas acima dela, escritas de qualquer jeito",
        check:
          "touch -d '60 days ago' /home/ana/marca.txt; chown ana /home/ana/marca.txt; ln -s /home/ana /tmp/atalho; ln -s /home /tmp/cima; cd /home/ana/entregas; for a in / /tmp/.. /home/ana /home/ana/ .. /tmp/atalho /home /home/ana/.. ../../ /tmp/cima; do e=$(HOME=/home/ana runuser -u ana -- /home/ana/faxina.sh --apagar \"$a\" 30 2>&1 >/dev/null); [ $? = 2 ] && [ -n \"$e\" ] && [ -f /home/ana/marca.txt ] || exit 1; done; mkdir -p /home/an; echo 1 > /home/an/v; touch -d '60 days ago' /home/an/v; chown -R ana /home/an; HOME=/home/ana runuser -u ana -- /home/ana/faxina.sh --apagar /home/an 30 > /dev/null 2>&1; [ $? = 0 ] && [ ! -e /home/an/v ]",
        hint: 'Compare o resultado do `realpath`, e não o que a pessoa digitou. `[[ $casa/ == "$pasta"/* ]]` pega a casa e o que está acima dela. A barra antes do `*` deixa passar `/home/an`, que é de outra pessoa.',
      },
      {
        name: "Recusa pasta vazia, pasta ausente e `DIAS` que não é número",
        check:
          'cd /home/ana/entregas; n=$(find . -type f | wc -l); r() { e=$(HOME=/home/ana runuser -u ana -- /home/ana/faxina.sh "$@" 2>&1 >/dev/null); [ $? = 2 ] && [ -n "$e" ]; }; r --apagar \'\' 30 && r --apagar /tmp/nao-existe 30 && r --apagar /home/ana/entregas abc && r --apagar /home/ana/entregas \'\' && r /home/ana/entregas && [ "$(find . -type f | wc -l)" = "$n" ]',
        hint: "Teste `$#`, depois `-n` e `-d`, depois `[[ $2 =~ ^[0-9]+$ ]]`. Tudo antes de procurar o primeiro arquivo, e sempre com status 2.",
      },
      {
        name: "Uma execução por vez, com a trava presa até o fim",
        check:
          "[ -x /home/ana/faxina.sh ] || exit 1; p=/tmp/tres; mkdir $p; echo 1 > $p/v.log; touch -d '60 days ago' $p/v.log; chown -R ana $p; touch /home/ana/.faxina.lock; chown ana /home/ana/.faxina.lock; cd /; m=$(flock /home/ana/.faxina.lock -c 'HOME=/home/ana runuser -u ana -- /home/ana/faxina.sh --apagar /tmp/tres 30 2>&1 >/dev/null; echo \"s=$?\"'); echo \"$m\" | grep -qx 's=1' && [ \"$(echo \"$m\" | grep -c .)\" -ge 2 ] && [ -f $p/v.log ] || exit 1; mkdir -m 777 /tmp/lento; printf '%s\\n' '#!/bin/bash' 'touch /tmp/lento/usou; sleep 3' 'exec /usr/bin/find \"$@\"' > /tmp/lento/find; chmod 755 /tmp/lento/find; runuser -u ana -- env HOME=/home/ana PATH=/tmp/lento:$PATH /home/ana/faxina.sh --apagar $p 30 > /dev/null 2>&1 & sleep 1; if [ -e /tmp/lento/usou ]; then ! flock -n /home/ana/.faxina.lock true; fi",
        hint: "`exec 9> ~/.faxina.lock` e `flock -n 9 || …` com status 1. O canal precisa continuar aberto enquanto o script trabalha.",
      },
      {
        name: "O registro traz data, quantidade e bytes certos, e rodar de novo dá zero",
        check:
          'p=/tmp/quatro; mkdir $p; head -c 700 /dev/zero > $p/a; head -c 41 /dev/zero > "$p/b c"; head -c 9 /dev/zero > $p/$\'d\\ne\'; touch -d \'60 days ago\' $p/*; echo novo > $p/novo; chown -R ana $p; cd /; touch /home/ana/faxina.log; chown ana /home/ana/faxina.log; n=$(wc -l < /home/ana/faxina.log); for v in \'arquivos=3 bytes=750\' \'arquivos=0 bytes=0\'; do HOME=/home/ana runuser -u ana -- /home/ana/faxina.sh --apagar $p 30 > /dev/null 2>&1 || exit 1; u=$(tail -n 1 /home/ana/faxina.log); echo "$u" | grep -qF "$(date +%F)" || exit 1; for t in $v; do echo "$u" | grep -qwF -- "$t" || exit 1; done; done; [ "$(wc -l < /home/ana/faxina.log)" = $((n + 2)) ]',
        hint: "Uma linha a mais por execução, com `>>`. Some o tamanho antes de apagar. Contar linhas do `find` erra quando o nome tem quebra de linha.",
      },
      {
        name: "O que não sai é contado à parte: os outros saem, e o status é 1",
        check:
          "p=/tmp/cinco; mkdir -p $p/presa; echo 12345 > $p/presa/x; echo 123 > $p/livre; touch -d '60 days ago' $p/presa/x $p/livre; chown ana $p $p/livre; chmod 755 $p/presa; cd /; e=$(HOME=/home/ana runuser -u ana -- /home/ana/faxina.sh --apagar $p 30 2>&1 >/dev/null); [ $? = 1 ] && [ -n \"$e\" ] && [ ! -e $p/livre ] && [ -e $p/presa/x ] && tail -n 1 /home/ana/faxina.log | grep -qw 'arquivos=1' && tail -n 1 /home/ana/faxina.log | grep -qw 'bytes=4'",
        hint: "Com `set -e`, o primeiro `rm` que falha derruba o laço. Ponha o `rm` na condição de um `if` e conte as falhas.",
      },
      {
        name: "Uma subpasta fechada não derruba a faxina: o resto sai, há registro, e o status é 1",
        check:
          "p=/tmp/oito; mkdir -p $p/a $p/fechada $p/z; echo 12345 > $p/fechada/x; echo 123 > $p/a/v; echo 1 > $p/z/v; touch -d '60 days ago' $p/*/*; chown -R ana $p; chown root $p/fechada; chmod 700 $p/fechada; cd /; e=$(HOME=/home/ana runuser -u ana -- /home/ana/faxina.sh --apagar $p 30 2>&1 >/dev/null); [ $? = 1 ] && [ -n \"$e\" ] && [ ! -e $p/a/v ] && [ ! -e $p/z/v ] && [ -e $p/fechada/x ] && tail -n 1 /home/ana/faxina.log | grep -qw 'arquivos=2' && tail -n 1 /home/ana/faxina.log | grep -qw 'bytes=6'",
        hint: 'Ao esbarrar numa pasta fechada, o `find` lista o resto e devolve 1. Guarde isso com `find … > "$lista" || incompleta=sim`: sem o `||`, o `set -e` encerra ali. Com `< <(find …)`, ninguém vê o status dele.',
      },
      {
        name: "Nada sobra em `/tmp`, nem no ensaio nem na recusa",
        check:
          "rm -rf /tmp/*; mkdir /srv/seis; echo 1 > /srv/seis/v; touch -d '60 days ago' /srv/seis/v; chown -R ana /srv/seis; cd /; for a in '/srv/seis 30' '--apagar /srv/seis abc' '--apagar /srv/seis 30' '--apagar / 30'; do HOME=/home/ana runuser -u ana -- /home/ana/faxina.sh $a > /dev/null 2>&1; done; [ ! -e /srv/seis/v ] && [ -z \"$(ls -A /tmp)\" ]",
        hint: "Se você usa `mktemp`, ponha o `trap '…' EXIT` na linha seguinte.",
      },
      {
        name: "A sua casa e as entregas novas estão inteiras",
        check:
          "cd /home/ana && [ -f velho.txt ] && [ -f 'entregas/nota 240.txt' ] && [ -f entregas/LEIAME ]",
        hint: "Algum teste apagou o que não devia. Reinicie o exercício, e desta vez comece pelo ensaio.",
      },
    ],
    solution: [
      FAXINA,
      "chmod +x faxina.sh",
      "bash -n faxina.sh",
      "./faxina.sh entregas 30",
      "./faxina.sh --apagar entregas 30",
      "./faxina.sh --apagar entregas 30; echo $?",
      "cat faxina.log",
    ],
    hints: [
      "Escreva nesta ordem e teste a cada passo: argumentos e recusas, trava, busca, ensaio, remoção, registro. O ensaio e a remoção usam a mesma lista.",
      'As recusas: `pasta=$(realpath -- "$1")`, `casa=$(realpath -- "$HOME")` e `[[ $pasta == / || $casa/ == "$pasta"/* ]]`. A busca vai para um arquivo do `mktemp`, com `|| incompleta=sim`, e o laço é `while IFS= read -r -d \'\' f; do … done < "$lista"`.',
      'Dentro do laço: `if t=$(stat -c %s -- "$f") && rm -f -- "$f"; then` soma arquivos e bytes, `else` soma falhas. No fim, uma linha em `~/faxina.log` e o status conforme as falhas.',
    ],
    explain:
      "Cada objetivo é uma noite ruim que não vai acontecer. Dois limites para anotar no próprio script: entre a busca e o `rm`, alguém pode mexer no arquivo, e a data de modificação pode mentir em cópia feita sem preservar horário. Se a tarefa for só girar logs, o `logrotate` já existe, e a sua faxina fica para o que ele não cobre.",
  },
  recap: [
    "`set -euo pipefail` no começo, sabendo que o `-e` não age em `if`, antes de `&&` e `||`, nem com `local x=$(…)`.",
    // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
    'Em remoção, `"${dir:?}"` e `--`. Lista de opções vai em array, usada como `"${args[@]}"`.',
    "`mktemp` e, na linha seguinte, `trap '…' EXIT`. Vale no sucesso, no erro e no `Ctrl+C`.",
    "`flock -n` num canal aberto com `exec`: o kernel solta a trava, mesmo que o script caia.",
    "Descreva o estado desejado: `mkdir -p`, `ln -sfn`, `grep -qxF … ||`, e troca com `mv` na mesma pasta.",
    "Antes de confiar: `bash -n`, ShellCheck, ensaio, e rodar duas vezes seguidas.",
  ],
};
