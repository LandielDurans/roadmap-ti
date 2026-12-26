import type { Lesson } from "@/domain/lesson";

const GERAR_PLACAR = `#!/bin/bash
# Mostra as equipes com mais pontos.
for ajuste in /etc/placar.d/*; do
  . "$ajuste"
done
lista=$(sort -t, -k2,2nr "$ARQUIVO" | head -n "$LIMITE")
if [ -z "$lista" ]; then
  echo "gerar-placar: nenhuma equipe para mostrar" >&2
  exit 1
fi
echo "$TITULO"
echo "$lista"
`;

const QUEBRADO = `TITULO='Placar da escola'
ARQUIVO=/srv/placar/ponto.csv
LIMITE=5
`;

const LOJA = `# Loja da Rua Sete
porta = 8080
limite_fila = 20
lembrete = 24h
`;

/** Uma linha do caderno, com ou sem marcador na frente. */
const linha = (nome: string) => `^[^\\p{L}\\n]{0,8}${nome}[\\s*\`]*:`;

export const lesson: Lesson = {
  topicId: "lx-ajuda-e-metodo",
  opening:
    "A sala dos servidores fica no subsolo, o celular não pega e a rede de lá não sai para a internet. Você precisa agendar uma cópia para as três da manhã e não lembra a ordem dos campos da agenda. A resposta está no disco da própria máquina, escrita para a versão instalada nela. Achar essa resposta é metade do trabalho. A outra metade é conseguir voltar atrás se a mudança der errado.",
  goal: "No fim você responde a uma dúvida só com a documentação da máquina, acha o primeiro erro de uma sequência, muda uma configuração deixando cópia, diferença e anotação de como desfazer, e recusa uma sugestão de IA dizendo qual é o risco.",
  chapters: [
    {
      id: "leia-a-sinopse",
      title: "A sinopse é uma receita",
      covers: ["lx-ajuda-e-metodo--manual-e-secoes"],
      blocks: [
        {
          k: "texto",
          text: "`man tail` abre o manual do `tail`, o programa que mostra o fim de um arquivo. A página ocupa a tela toda: as setas rolam, `/` seguido de uma palavra busca, `n` vai para o próximo achado e `q` sai. Perto do começo vem a sinopse, que mostra como a linha se monta.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Sinopses do tail e do cp, na versão em inglês",
          code: "tail [OPTION]... [FILE]...\ncp [OPTION]... SOURCE... DIRECTORY",
          notes: [
            {
              from: 1,
              text: "Colchetes marcam o que é opcional. Reticências marcam o que pode se repetir. Então `tail` sozinho já é uma linha válida.",
            },
            {
              from: 2,
              text: "Sem colchetes, é obrigatório: uma origem ou várias, e a pasta de destino por último.",
            },
          ],
        },
        {
          k: "tabela",
          caption: "O mesmo nome pode ter uma página em cada seção",
          head: ["Seção", "Do que trata", "Exemplo"],
          rows: [
            ["1", "Comandos", "`man passwd`: o programa que troca a senha"],
            ["5", "Formatos de arquivo", "`man 5 passwd`: os campos de `/etc/passwd`"],
            ["8", "Administração", "`man 8 useradd`: criar contas"],
          ],
        },
        {
          k: "texto",
          text: "Sem número, o `man` abre a primeira página que encontra, e a seção 1 vem antes da 5. Por isso quem procura o formato de um arquivo costuma cair na página do comando de mesmo nome. No terminal desta aula, as páginas são resumos em português. Numa máquina de verdade, espere o texto completo e, quase sempre, em inglês.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "monte-pela-sinopse",
            title: "Monte pela sinopse",
            level: "aquecimento",
            prompt:
              "Use as duas sinopses acima e este trecho do manual do `tail`: `-n, --lines=NUM` mostra as últimas NUM linhas, em vez das últimas 10. Complete para:\n1. ver as últimas 20 linhas de `/var/log/syslog`;\n2. copiar `a.txt` e `b.txt` para a pasta `copias`, com uma linha só;\n3. ler o formato do arquivo `/etc/group`, que tem página própria.",
            lang: "bash",
            template: "tail {{1}} {{2}}\ncp {{3}} copias\nman {{4}} group",
            blanks: [
              { accept: ["-n 20", "-n20", "--lines=20", "--lines 20", "-20"] },
              { accept: ["/var/log/syslog"] },
              { accept: ["a.txt b.txt", "b.txt a.txt", "./a.txt ./b.txt"] },
              { accept: ["5", "-s 5", "-s5"] },
            ],
            hints: [
              "Na primeira, a opção vem antes do arquivo, como na sinopse. Falta trocar NUM pelo número.",
              "`SOURCE...` tem reticências: cabe mais de um nome, separados por espaço.",
            ],
            explain:
              "Você montou três linhas sem copiar exemplo de ninguém. O que está na sinopse vale para a versão instalada nesta máquina, e é isso que a resposta de um fórum não garante.",
          },
        },
      ],
    },
    {
      id: "sem-saber-o-nome",
      title: "Quando você não sabe o nome",
      covers: ["lx-ajuda-e-metodo--descobrir-o-comando"],
      blocks: [
        {
          k: "texto",
          text: "O `man` exige um nome. Se você só sabe o que quer fazer, use `apropos` e uma palavra: ele procura no resumo de uma linha que abre cada página. `man -k` faz o mesmo. E `whatis`, seguido de um nome, mostra só esse resumo.",
        },
        {
          k: "texto",
          text: "Escolha a palavra pelo assunto ou pelo que a coisa faz: disco, pasta, memória, apaga, agenda. Se a primeira não trouxer nada, tente um sinônimo antes de desistir. E leia o número entre parênteses na resposta. Um programa da seção 1 qualquer conta usa; um da seção 8 administra a máquina e quase sempre pede `sudo`. Entre dois candidatos, comece pelo que só mostra.",
        },
        {
          k: "terminal",
          title: "Do assunto ao comando",
          lines: [
            { cmd: "apropos fuso" },
            { out: "timedatectl (1)      - relógio e fuso horário" },
            { cmd: "whatis df du" },
            {
              out: "df (1)               - mostra o espaço livre em cada sistema de arquivos\ndu (1)               - mede quanto pastas e arquivos ocupam",
            },
          ],
        },
        {
          k: "texto",
          text: "Na sua máquina, pergunte em inglês: `apropos memory`, `apropos 'time and date'`. Se vier resposta demais, `apropos -s 8 user` fica só com a seção 8. Se nada vier nunca, nem para `apropos file`, o índice das páginas ainda não foi criado, e `sudo mandb` o cria.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "tres-perguntas-sem-internet",
            title: "Três perguntas sem internet",
            level: "pratica",
            prompt:
              "Responda usando só a máquina. Para guardar o que um comando mostra, termine a linha com `> ~/nome-do-arquivo.txt`.\n1. Que opção do `ls` ordena por tamanho? Liste a pasta `~/fotos` do maior para o menor e guarde em `~/ordem.txt`.\n2. Que comando mostra o uso de memória? Descubra o nome, rode e guarde a saída em `~/memoria.txt`.\n3. Em que seção do manual está o formato da tabela do `crontab`, com a ordem dos campos? Guarde o número em `~/secao.txt`, com `echo`.",
            setup: {
              files: {
                "/home/ana/fotos/mercado.jpg": {
                  content: "x".repeat(900),
                  mtime: "2026-03-01T10:00:00Z",
                },
                "/home/ana/fotos/praia.jpg": {
                  content: "x".repeat(4200),
                  mtime: "2026-02-10T10:00:00Z",
                },
                "/home/ana/fotos/baile.jpg": {
                  content: "x".repeat(2100),
                  mtime: "2026-03-05T10:00:00Z",
                },
                "/home/ana/fotos/serra.jpg": {
                  content: "x".repeat(3300),
                  mtime: "2026-01-20T10:00:00Z",
                },
              },
            },
            goals: [
              {
                name: "`ordem.txt` lista as fotos da maior para a menor",
                check:
                  "[ \"$(grep -oE '[a-z]+\\.jpg' /home/ana/ordem.txt | tr '\\n' ' ')\" = 'praia.jpg serra.jpg baile.jpg mercado.jpg ' ]",
                hint: "Abra `man ls`, digite `/tamanho` e Enter, e use `n` até achar a opção que ordena. Maiúscula e minúscula são opções diferentes.",
              },
              {
                name: "`memoria.txt` tem a saída do comando que mostra a memória",
                check:
                  "grep -Eq '^Mem: +[0-9]' /home/ana/memoria.txt && grep -q 'total' /home/ana/memoria.txt",
                hint: "`apropos memória`, com acento, traz seis páginas. Uma delas diz exatamente o que você quer, e está na seção 1.",
              },
              {
                name: "`secao.txt` tem o número da seção",
                check: '[ "$(tr -dc 0-9 < /home/ana/secao.txt)" = 5 ]',
                hint: "`man crontab` abre o comando, na seção 1. Que seção da tabela trata de formatos de arquivo?",
              },
            ],
            solution: [
              "ls -S ~/fotos > ~/ordem.txt",
              "apropos memória",
              "free > ~/memoria.txt",
              "man 5 crontab | cat",
              "echo 5 > ~/secao.txt",
            ],
            hints: [
              "Uma pergunta por vez. Para sair de uma página do manual, `q`.",
              "Para conferir o que guardou, `cat ~/ordem.txt`.",
              "Teste a terceira abrindo `man 5 crontab`: a sinopse precisa mostrar minuto, hora, dia, mês e dia da semana.",
            ],
            explain:
              "Aí está a resposta do subsolo: minuto, hora, dia do mês, mês, dia da semana e o comando. Três da manhã, todo dia, é `0 3 * * *`. E note o caminho, porque ele serve para qualquer dúvida: do assunto ao nome com `apropos`, do nome à opção com `man`, e uma conferência no fim.",
          },
        },
      ],
    },
    {
      id: "outras-gavetas",
      title: "As outras gavetas",
      covers: ["lx-ajuda-e-metodo--outras-fontes-locais"],
      blocks: [
        {
          k: "tabela",
          caption: "Onde mais a máquina guarda respostas",
          head: ["Fonte", "Boa para"],
          rows: [
            ["`programa --help`", "Lembrar uma opção em segundos, sem sair do prompt"],
            ["`help nome`", "O que é embutido no `bash`, como `cd` e `echo`"],
            ["`info nome`", "Manual longo do projeto GNU, em capítulos, com exemplos"],
            ["`/usr/share/doc`", "Notas do pacote e, às vezes, configuração de exemplo"],
          ],
        },
        {
          k: "texto",
          text: "`help` existe porque `cd` não é um arquivo: mora dentro do `bash`, e muitas máquinas nem têm página para ele. E às vezes a gaveta está vazia. Contêiner e instalação mínima costumam vir sem as páginas de manual, para ocupar menos espaço. Ali, sobra o `--help`, ou o manual da mesma versão em outra máquina.",
        },
        {
          k: "texto",
          text: "Quando a dúvida é se uma opção existe na sua máquina, `programa --version` diz que versão está instalada. Um tutorial pode falar de uma opção que chegou depois dela. Nesse caso o manual local tem razão para você, mesmo que o tutorial esteja certo para outra pessoa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "abra-a-gaveta-certa",
            title: "Abra a gaveta certa",
            level: "pratica",
            prompt: "Ligue cada dúvida ao lugar que responde primeiro, com menos leitura.",
            pairs: [
              { left: "Esqueci que letra do `cp` mantém a data", right: "`cp --help`" },
              { left: "O que `cd -` faz?", right: "`help cd`" },
              {
                left: "O que é o segundo campo de cada linha da lista de contas?",
                right: "`man 5 passwd`",
              },
              { left: "Quero dividir um disco e não sei com qual programa", right: "`apropos`" },
              {
                left: "O pacote que instalei traz um modelo de configuração?",
                right: "`/usr/share/doc`",
              },
            ],
            hints: [
              "O `cp` é um arquivo em `/usr/bin`. E o `cd`, onde mora?",
              "Só uma das dúvidas não tem o nome de nenhum programa, arquivo ou pacote.",
            ],
            explain:
              "`cd -` volta para a pasta em que você estava antes. O segundo campo de `/etc/passwd` é um `x`, sinal de que a senha embaralhada fica em outro arquivo, o `/etc/shadow`. As duas respostas cabem em uma linha quando se abre a fonte certa.",
          },
        },
      ],
    },
    {
      id: "o-primeiro-erro",
      title: "O primeiro erro da lista",
      covers: ["lx-ajuda-e-metodo--ler-a-mensagem-de-erro"],
      blocks: [
        {
          k: "texto",
          text: "Mensagem de erro tem três partes, separadas por dois-pontos: quem falou, sobre o quê e por qual motivo. Em `cat: /etc/shadow: Permission denied`, falou o `cat`, sobre o arquivo `/etc/shadow`, e o motivo é falta de permissão. Repare no que ela não diz: que o arquivo não existe, ou que o comando está errado.",
        },
        {
          k: "tabela",
          caption: "O que o motivo manda verificar",
          head: ["Motivo", "Primeira pergunta"],
          rows: [
            ["`Permission denied`", "Quem sou eu aqui, e de quem é o arquivo? `whoami` e `ls -l`"],
            [
              "`No such file or directory`",
              "Em que ponto o caminho para de existir? `ls` pasta por pasta",
            ],
            ["`Is a directory`", "Dei uma pasta a quem esperava um arquivo?"],
            ["`No space left on device`", "Que disco encheu? `df -h`"],
          ],
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A mesma falha num sistema em português",
          code: "$ cat /etc/shadow\ncat: /etc/shadow: Permissão negada\n$ LC_ALL=C cat /etc/shadow\ncat: /etc/shadow: Permission denied",
          notes: [
            {
              from: 3,
              text: "`LC_ALL=C` na frente vale só para este comando e mostra a mensagem original. Ela rende mais resultados numa busca.",
            },
          ],
        },
        {
          k: "texto",
          text: "E quando nada aparece? A maioria dos programas de terminal fica calada se deu certo, e só fala do que deu errado. Silêncio depois de um `cp` é boa notícia. Se quiser certeza, pergunte pelo resultado: `echo $?` mostra 0 para sucesso, e um `ls` mostra o arquivo no lugar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-causa-e-o-eco",
            title: "A causa e os ecos",
            level: "pratica",
            prompt:
              "Um programa que copia a configuração da loja mostrou estas linhas. Quatro são de erro, e três delas somem sozinhas quando a outra for resolvida. Marque a que você resolve primeiro.",
            lang: "texto",
            code: "copia.sh: começando\nloja.conf: 5 linhas\nmkdir: cannot create directory '/srv/copias': Permission denied\ncp: cannot create regular file '/srv/copias/loja.conf': No such file or directory\ngzip: /srv/copias/loja.conf: No such file or directory\nls: cannot access '/srv/copias': No such file or directory\ncopia.sh: terminei",
            lines: [3],
            hints: [
              "Leia de cima para baixo. O que as mensagens de baixo procuram, e quem deveria ter criado aquilo?",
              "O motivo de uma delas é diferente do motivo das outras três.",
            ],
            explain:
              "O `mkdir` cria pastas, e não pôde criar esta. As três seguintes procuram algo dentro dela. Quem começa pela última linha perde uma hora com o `ls`, que não tem defeito nenhum. E veja o `terminei` no fim: o programa seguiu em frente apesar das falhas, então a última linha não prova que deu certo.",
          },
        },
      ],
    },
    {
      id: "copia-antes",
      title: "Cópia antes, diferença depois",
      covers: ["lx-ajuda-e-metodo--copia-antes-de-editar"],
      blocks: [
        {
          k: "texto",
          text: "Mudar uma configuração com segurança são quatro gestos, sempre os mesmos. Copie o arquivo com `cp -a`, que preserva dono, permissão e datas. Edite. Mostre a diferença com `diff -u`, o antigo primeiro. Se não era o que você queria, copie de volta.",
        },
        {
          k: "terminal",
          title: "O que o diff mostra",
          lines: [
            { cmd: "sudo cp -a /etc/hosts /root/hosts.antes" },
            { cmd: "echo '10.10.10.12 rocky01' | sudo tee -a /etc/hosts > /dev/null" },
            { cmd: "sudo diff -u /root/hosts.antes /etc/hosts" },
            {
              out: "--- /root/hosts.antes\t2026-02-03 11:04:37.000000000 +0000\n+++ /etc/hosts\t2026-03-10 14:32:07.757000000 +0000\n@@ -7,3 +7,4 @@\n ff00::0 ip6-mcastprefix\n ff02::1 ip6-allnodes\n ff02::2 ip6-allrouters\n+10.10.10.12 rocky01",
            },
          ],
        },
        {
          k: "texto",
          text: "Linha com `-` só existia no antigo, linha com `+` só existe no novo, e as outras estão ali para você se localizar. Se aparecer uma linha que você não lembra de ter mexido, pare: foi um esbarrão no teclado, ou outra pessoa editou junto. O comando do meio juntou uma linha ao fim do arquivo. O `tee -a` escreve com a permissão do `sudo`, e o `>` sozinho não faria isso.",
        },
        {
          k: "terminal",
          title: "A volta, conferida",
          lines: [
            { cmd: "sudo cp -a /root/hosts.antes /etc/hosts" },
            { cmd: "sudo diff -u /root/hosts.antes /etc/hosts" },
            { cmd: "echo $?" },
            { out: "0" },
          ],
        },
        {
          k: "texto",
          text: "Sem saída e com status 0, os dois arquivos são iguais: você está de novo no ponto de partida. Faça essa volta uma vez no laboratório, com calma. É melhor descobrir ali que o caminho da cópia estava errado.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Nem toda pasta aceita a cópia ao lado",
          text: "Alguns programas leem todos os arquivos de uma pasta, que muitas vezes tem nome terminado em `.d`. Uma cópia deixada ali vale como configuração, e a versão velha pode vencer a nova. Nesses casos, guarde a cópia em outro lugar, como a sua pasta pessoal ou `/root`.",
        },
        {
          k: "texto",
          text: "Para editar, use o `nano`: `sudo nano /etc/loja/loja.conf` abre o arquivo como administrador. Mude o texto, aperte Ctrl+O e Enter para gravar, e Ctrl+X para sair. Os atalhos ficam escritos no rodapé, e o `^` ali quer dizer Ctrl.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "mude-uma-linha",
            title: "Mude uma linha e prove",
            level: "pratica",
            prompt:
              "No sábado a loja recusou pedidos porque a fila encheu. O limite está em `/etc/loja/loja.conf`.\n1. Copie o arquivo para `/etc/loja/loja.conf.antes`, com dono, permissão e data preservados.\n2. Mude `limite_fila` de 20 para 30, e só isso.\n3. Guarde em `~/mudanca.diff` a saída de `diff -u`, com a cópia primeiro.",
            setup: {
              files: {
                "/etc/loja/loja.conf": {
                  content: LOJA,
                  mode: "0640",
                  group: "adm",
                  mtime: "2026-02-14T09:30:00Z",
                },
              },
            },
            goals: [
              {
                name: "A cópia tem o conteúdo, o dono, a permissão e a data de antes",
                check:
                  "[ \"$(stat -c '%U:%G %a %Y' /etc/loja/loja.conf.antes)\" = \"root:adm 640 $(date -d '2026-02-14T09:30:00Z' +%s)\" ] && grep -qx 'limite_fila = 20' /etc/loja/loja.conf.antes",
                hint: "`cp` sem opção cria um arquivo com a data de agora. Que opção preserva tudo? E a pasta é do root: use `sudo`.",
              },
              {
                name: "Só o limite mudou, de 20 para 30",
                check:
                  "[ \"$(sed -E 's/ *= */=/; s/ +$//' /etc/loja/loja.conf)\" = \"$(printf '# Loja da Rua Sete\\nporta=8080\\nlimite_fila=30\\nlembrete=24h')\" ]",
                hint: "Compare com a cópia: `diff -u /etc/loja/loja.conf.antes /etc/loja/loja.conf`. Só uma linha pode aparecer com `+`.",
              },
              {
                name: "`mudanca.diff` mostra a linha antiga e a nova",
                check:
                  "grep -Eq '^-limite_fila *= *20' /home/ana/mudanca.diff && grep -Eq '^\\+limite_fila *= *30' /home/ana/mudanca.diff",
                hint: "A ordem é antigo e depois novo. Se saiu ao contrário, o sinal de mais ficou na linha velha.",
              },
            ],
            solution: [
              "sudo cp -a /etc/loja/loja.conf /etc/loja/loja.conf.antes",
              "sudo sed -i 's/^limite_fila = 20$/limite_fila = 30/' /etc/loja/loja.conf",
              "diff -u /etc/loja/loja.conf.antes /etc/loja/loja.conf > ~/mudanca.diff",
              "cat ~/mudanca.diff",
            ],
            hints: [
              "A cópia vem antes de abrir o editor. `sudo cp -a ORIGEM DESTINO`.",
              "`sudo nano /etc/loja/loja.conf`, mude o 20, Ctrl+O, Enter, Ctrl+X.",
              "Termine a linha do `diff` com `> ~/mudanca.diff`, e leia o resultado com `cat`.",
            ],
            explain:
              "O arquivo `mudanca.diff` responde a três perguntas que vão aparecer na segunda-feira: o que mudou, de quanto para quanto, e se mudou mais alguma coisa. A solução usa o `sed`, que troca texto sem abrir editor. O resultado é o mesmo.",
          },
        },
      ],
    },
    {
      id: "o-caderno",
      title: "O caderno de operação",
      covers: ["lx-ajuda-e-metodo--hipotese-e-caderno"],
      blocks: [
        {
          k: "texto",
          text: "Você mudou quatro coisas e o serviço voltou. Qual das quatro resolveu? Ninguém sabe, e as outras três podem ter plantado o defeito da semana que vem. Mude uma coisa por vez. E antes de mudar, escreva a hipótese: o que você acha que está acontecendo e o que espera ver se estiver certo. Quem anota só depois sempre tem razão.",
        },
        {
          k: "texto",
          text: "Procure também um teste que só leia, antes do que muda. Se a suspeita é de disco cheio, `df -h` confirma ou derruba a ideia em um segundo, sem tocar em nada. E se a mudança não deu o resultado esperado, desfaça antes de tentar a próxima ideia. Tentativa em cima de tentativa vira uma pilha que ninguém desmonta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "uma-mudanca-inteira",
            title: "Uma mudança, do começo ao fim",
            level: "aquecimento",
            prompt:
              "Os registros sugerem que a fila da loja é curta. Coloque os passos em ordem, sabendo que nada na máquina é tocado antes de a previsão estar escrita, nem mesmo para copiar.",
            items: [
              "Escrever no caderno: com o limite em 30, nenhum pedido será recusado",
              "Copiar a configuração com `cp -a`",
              "Trocar o limite no arquivo em uso",
              "Ler o `diff -u` e ver que só uma linha mudou",
              "Observar o sábado seguinte e contar as recusas",
              "Anotar o que aconteceu e o comando que desfaz",
            ],
            hints: [
              "O `diff` precisa de dois arquivos diferentes para comparar.",
              "O que você observa vem depois da mudança. O que você previu vem antes de tudo.",
            ],
            explain:
              "Conferir a diferença antes de observar poupa um sábado: se um esbarrão mudou também a porta, você descobre em segundos, e não pelos clientes. O último passo parece burocracia até a primeira vez em que alguém precisa desfazer algo que você fez há três meses.",
          },
        },
        {
          k: "texto",
          text: "O caderno é um arquivo de texto puro. Cada entrada diz quando, em que máquina, por quê, o que mudou, o que aconteceu e como desfazer, com o comando inteiro. Senha e chave nunca entram: escreva onde elas estão guardadas. O teste de uma boa entrada é outra pessoa conseguir desfazer às três da manhã sem ligar para você.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "uma-entrada-que-serve",
            title: "Uma entrada que serve",
            level: "pratica",
            prompt:
              "Esta entrada não ajuda ninguém. Reescreva em seis linhas, com os nomes abaixo. Os fatos: em 10/03, na máquina `loja01`, você mudou `limite_fila` de 20 para 30 em `/etc/loja/loja.conf`. No sábado anterior, 6 pedidos tinham sido recusados com o aviso de fila cheia. No sábado seguinte, nenhum foi. A cópia está em `/root/loja.conf.antes`.\n- `Quando e onde:`\n- `Motivo:`\n- `Hipótese:` o que você esperava ver, escrito como quem ainda não sabe o resultado.\n- `Mudança:`\n- `Resultado:`\n- `Desfazer:` o comando completo, com `sudo cp -a`.",
            starter: "mexi no limite da loja, parece que melhorou. senha do root: Verao2026",
            rules: [
              {
                name: "Quando e onde: a data e a máquina",
                must: [
                  `${linha("quando e onde")}(?=.*\\b10\\/0?3|.*\\b10 de mar|.*2026-03-10)(?=.*loja01)`,
                ],
                fix: "Escreva o dia, 10/03, e o nome da máquina.",
              },
              {
                name: "Motivo: o que estava acontecendo",
                must: [`${linha("motivo")}.*(?:recus|fila|perd|rejeit)`],
                fix: "O motivo é o problema visto antes da mudança: quantos pedidos, e que aviso.",
              },
              {
                name: "Hipótese: uma previsão que pode dar errado",
                must: [
                  `${linha("hip[óo]tese")}(?=.{25,})(?=.*(?:\\bse\\b|dev[ei]|esper|acho|vai|v[ãa]o|imagin|acredit|suponh|com o limite|com 30|quando|\\w+[ae]r[ãáa]o?\\b))(?=.*(?:recus|fila|aceit|atend|perd|rejeit))`,
                ],
                fix: "Diga a mudança que você faria e o que deveria aparecer, ou sumir, se a ideia estiver certa.",
              },
              {
                name: "Mudança: o ajuste, de quanto para quanto",
                must: [
                  `${linha("mudan[çc]a")}(?=.*(?:limite_fila|limite da fila|limite))(?=.*\\b20\\b)(?=.*\\b30\\b)`,
                ],
                fix: "Nome do ajuste, valor antigo e valor novo, na mesma linha.",
              },
              {
                name: "Resultado: o que foi observado",
                must: [
                  `${linha("resultado")}(?=.*(?:nenhum|\\b0\\b|zero|sem\\s|n[ãa]o\\s))(?=.*(?:recus|fila|pedido|perd|rejeit))`,
                ],
                fix: "Um número ou um fato que se possa conferir. `Parece que melhorou` não serve.",
              },
              {
                name: "Desfazer: o comando inteiro, na ordem certa",
                must: [
                  `${linha("desfazer")}.*\\bcp\\s+(?:-\\S+\\s+)*\\/root\\/loja\\.conf\\.antes\\s+\\/etc\\/loja(?:\\/loja\\.conf)(?![\\w.])`,
                ],
                fix: "Desfazer é copiar de volta: a cópia primeiro, o arquivo em uso depois, com os dois caminhos completos.",
              },
              {
                name: "Nenhuma senha no caderno",
                mustNot: ["ver[ãa]o\\s?2026"],
                fix: "Tire a senha. E, como ela já esteve escrita, troque.",
              },
            ],
            model:
              "Quando e onde: 10/03, na loja01\nMotivo: no sábado, 6 pedidos foram recusados com o aviso de fila cheia\nHipótese: a fila é curta para o movimento; com o limite em 30, nenhum pedido deve ser recusado no próximo sábado\nMudança: limite_fila de 20 para 30 em /etc/loja/loja.conf\nResultado: no sábado seguinte, nenhum pedido recusado\nDesfazer: sudo cp -a /root/loja.conf.antes /etc/loja/loja.conf",
            hints: [
              "Comece pelas linhas fáceis: data, máquina, valores. Os fatos estão todos no enunciado.",
              "A hipótese junta uma causa e uma previsão: `a fila é curta; com 30, nenhum pedido deve ser recusado`.",
              "Em `Desfazer`, a origem é a cópia em `/root` e o destino é o arquivo em `/etc/loja`.",
            ],
            explain:
              "A plataforma confere se cada parte está lá, e não se a hipótese é boa. Repare que o resultado confirma a previsão sem provar tudo: um sábado sem recusa pode ter sido só um sábado fraco. Uma boa entrada deixa essa dúvida à vista para quem for ler.",
          },
        },
      ],
    },
    {
      id: "a-ia-no-metodo",
      title: "A IA entra no método",
      covers: ["lx-ajuda-e-metodo--ia-sem-comando-as-cegas"],
      blocks: [
        {
          k: "texto",
          text: "Uma IA responde rápido e às vezes inventa uma opção com o mesmo tom de certeza. Trate a sugestão como hipótese. Peça o motivo de cada opção, confira cada uma no `man` da máquina e ensaie no laboratório, com ponto salvo. Antes de colar qualquer texto na conversa, tire senhas, chaves, nomes de cliente e endereços. E a regra final: comando que você não consegue explicar em voz alta não vai para o servidor.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Uma pergunta que rende",
          code: "Sistema: Debian 13. Quero apagar registros com mais de 30 dias em uma pasta.\nMostre primeiro a versão que só lista, sem apagar nada.\nExplique cada opção em uma linha e diga em que página do manual eu confirmo.\nDiga o que pode dar errado com a versão que apaga.",
          notes: [
            { from: 1, text: "O sistema e o objetivo, sem nome de cliente nem endereço." },
            { from: 2, text: "Um ensaio que só lê vem antes de qualquer mudança." },
            {
              from: 3,
              to: 4,
              text: "Pede material para você conferir, e não uma ordem para obedecer.",
            },
          ],
        },
        {
          k: "texto",
          text: "Dois sinais pedem mais atenção. O primeiro é a linha que baixa algo da internet e já executa como root, porque ninguém leu o que vai rodar. O segundo é a que apaga: descubra antes como ela escolhe os arquivos. O manual do `find`, que procura arquivos, avisa que ele lê as condições da esquerda para a direita. Se `-delete` vem antes do filtro, ele apaga tudo o que encontrar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "quais-voce-recusa",
            title: "Quais você recusa?",
            level: "pratica",
            prompt:
              "Você pediu a uma IA um jeito de limpar, em `/srv/loja/registros`, os arquivos com mais de 30 dias. O manual do `find` tem `-mtime +30`, `-print` e `-delete`. Marque todas as sugestões que você não rodaria do jeito que vieram.",
            options: [
              {
                text: "`find /srv/loja/registros -mtime +30 -print`",
                correct: false,
                feedback:
                  "Esta pode rodar: só mostra os nomes. É o ensaio que deve vir antes de qualquer versão que apague.",
              },
              {
                text: "`find /srv/loja/registros -delete -mtime +30`",
                correct: true,
                feedback:
                  "Recuse. O `-delete` está antes do filtro, então apaga a pasta inteira, inclusive os registros de hoje.",
              },
              {
                text: "`find /srv/loja/registros -older 30 -print`",
                correct: true,
                feedback:
                  "Recuse. `-older` não está no manual. Este `find` responderia com erro, e em outro programa uma opção parecida pode fazer algo diferente.",
              },
              {
                text: "`curl -s https://limpa.example/agora.sh | sudo bash`",
                correct: true,
                feedback:
                  "Recuse. Baixa um programa e o executa como root sem que ninguém o leia. Baixe, leia e só então decida.",
              },
            ],
            hints: [
              "Para cada linha: ela mostra, muda ou apaga? E todas as opções estão no manual?",
              "Uma delas só lê. Outra tem todas as opções certas, na ordem errada.",
            ],
            explain:
              "A que mais engana é a segunda: todas as opções existem, e conferir uma por uma no manual não acusa nada. Só a leitura da linha inteira acusa. Rode primeiro com `-print` no fim, confira a lista, e só então troque por `-delete`, no mesmo lugar.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "o-placar-parou",
    title: "O placar parou",
    level: "desafio",
    prompt:
      "O comando `gerar-placar` mostra as equipes com mais pontos. Ontem alguém mudou três ajustes em `/etc/placar.d/placar.conf`, e ele parou. Dois eram pedidos da escola e precisam ficar: o título e o limite de 5 equipes. Uma versão que funcionava está em `/var/backups/placar.conf`.\n1. Rode `gerar-placar`, leia o primeiro erro e compare as duas versões com `diff -u`.\n2. Guarde uma cópia do arquivo como está agora, antes de mexer. O programa lê todos os arquivos de `/etc/placar.d`, então ela fica fora dessa pasta.\n3. Corrija só a linha errada e rode de novo.\n4. Crie `~/caderno.txt` com duas linhas: `Causa:` e o ajuste que estava errado; `Desfazer:` e o comando que devolve o arquivo ao estado do passo 2. Esse comando vai ser testado.",
    setup: {
      files: {
        "/usr/local/bin/gerar-placar": { mode: "0755", content: GERAR_PLACAR },
        "/etc/placar.d/placar.conf": QUEBRADO,
        "/var/backups/placar.conf":
          "TITULO='Placar da feira'\nARQUIVO=/srv/placar/pontos.csv\nLIMITE=3\n",
        "/srv/placar/pontos.csv": "Azul,41\nVerde,57\nLilás,38\nCinza,12\nLaranja,49\nBranca,20\n",
      },
    },
    goals: [
      {
        name: "O placar funciona, com o título e o limite que a escola pediu",
        check:
          '[ "$(runuser -l ana -c gerar-placar 2>&1)" = "$(printf \'Placar da escola\\nVerde,57\\nLaranja,49\\nAzul,41\\nLilás,38\\nBranca,20\')" ]',
        hint: "Voltar a versão antiga inteira desfaz os dois pedidos da escola. Das três linhas do `diff`, qual aponta para o arquivo que a mensagem de erro cita?",
      },
      {
        name: "Há uma cópia do estado quebrado fora de `/etc/placar.d`",
        check:
          '[ "$(ls /etc/placar.d)" = placar.conf ] && for f in $(find /home /root /var /tmp /etc /srv /opt -type f -name \'*placar*\' ! -path \'/etc/placar.d/*\'); do [ "$(cat "$f")" = "$(printf "TITULO=\'Placar da escola\'\\nARQUIVO=/srv/placar/ponto.csv\\nLIMITE=5")" ] && exit 0; done; exit 1',
        hint: "Copie com `cp -a` para a sua pasta pessoal, com `placar` no nome. Se deixou algo a mais em `/etc/placar.d`, tire de lá.",
      },
      {
        name: "O caderno diz a causa",
        check:
          "grep -iqE '^[^[:alpha:]]*causa *:.*(arquivo|ponto|csv|caminho)' /home/ana/caderno.txt",
        hint: "A linha começa por `Causa:` e cita o ajuste que estava errado, pelo nome.",
      },
      {
        name: "O comando de `Desfazer:` devolve mesmo o estado anterior",
        check:
          "c=$(grep -i '^[^[:alpha:]]*desfazer *:' /home/ana/caderno.txt | tail -n 1 | sed -E 's/^[^:]*: *//' | tr -d '`'); [ -n \"$c\" ] && grep -q 'pontos.csv' /etc/placar.d/placar.conf && { runuser -l ana -c \"$c\" > /dev/null 2>&1; [ \"$(cat /etc/placar.d/placar.conf)\" = \"$(printf \"TITULO='Placar da escola'\\nARQUIVO=/srv/placar/ponto.csv\\nLIMITE=5\")\" ]; }",
        hint: "Primeiro conserte o placar. Depois confira a linha: a cópia vem primeiro, o arquivo em uso depois, com caminhos completos e `sudo`.",
      },
    ],
    solution: [
      "gerar-placar",
      "diff -u /var/backups/placar.conf /etc/placar.d/placar.conf",
      "ls /srv/placar",
      "sudo cp -a /etc/placar.d/placar.conf ~/placar.conf.quebrado",
      "sudo sed -i 's/ponto.csv/pontos.csv/' /etc/placar.d/placar.conf",
      "gerar-placar",
      "echo 'Causa: ARQUIVO apontava para ponto.csv, e o certo é pontos.csv' > ~/caderno.txt",
      "echo 'Desfazer: sudo cp -a ~/placar.conf.quebrado /etc/placar.d/placar.conf' >> ~/caderno.txt",
    ],
    hints: [
      "O primeiro erro é do `sort`, sobre um arquivo que não existe. `ls /srv/placar` mostra o nome certo.",
      "A cópia: `sudo cp -a /etc/placar.d/placar.conf ~/placar.conf.quebrado`. Depois, `sudo nano /etc/placar.d/placar.conf`.",
      "O caderno pode ser feito com `nano ~/caderno.txt`. O comando de desfazer é o `cp -a` da cópia com os dois caminhos trocados de lugar.",
    ],
    explain:
      "Faltava uma letra, e a mensagem dizia qual arquivo procurar. Voltar a versão antiga inteira também faria o placar aparecer, e a escola ligaria amanhã para reclamar do título. Guardar o estado quebrado parece estranho, mas ele é a prova do que aconteceu e o caminho de volta se o conserto piorar as coisas. No seu laboratório, faça uma entrada assim a cada mudança e peça a outra pessoa que desfaça só com o que está escrito.",
  },
  recap: [
    "Na sinopse, colchetes são opcionais e reticências se repetem. Formato de arquivo está na seção 5.",
    "`apropos` vai do assunto ao comando. `--help`, `help`, `info` e `/usr/share/doc` completam o manual.",
    "Mensagem de erro: quem falou, sobre o quê, por quê. Resolva a primeira da lista.",
    "`cp -a` antes, `diff -u` depois, uma mudança por vez. Em pasta lida por inteiro, a cópia fica fora.",
    "Hipótese se escreve antes. A entrada do caderno termina no comando que desfaz, e nunca leva senha.",
    "Sugestão de IA é hipótese: confira opção, ordem e efeito, e comece pela versão que só mostra.",
  ],
};
