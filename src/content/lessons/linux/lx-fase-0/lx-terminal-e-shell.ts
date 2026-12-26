import type { Lesson } from "@/domain/lesson";

const ENVIAR = `#!/bin/bash
# Confere a pasta e registra o envio do plantão.
cd "$(dirname "$0")" || exit 1
if [ -e ./-rf ] || [ -e 'relatorio antigo.txt' ] || [ ! -s custo.txt ] || [ ! -s relatorio ]; then
  echo "enviar.sh: a pasta ainda não está pronta" >&2
  exit 1
fi
echo "enviado: relatorio e custo.txt" > recibo.txt
echo "protocolo: $(cat relatorio custo.txt | cksum | cut -d' ' -f1)" >> recibo.txt
cat recibo.txt
`;

export const lesson: Lesson = {
  topicId: "lx-terminal-e-shell",
  opening:
    "Na pasta há dois arquivos: `relatorio`, que você entrega hoje, e `relatorio antigo.txt`, que já não serve. Você digita `rm relatorio antigo.txt`. A resposta fala de um tal `antigo.txt` que não existe. Você olha de novo: o antigo continua lá, e o de hoje sumiu. O `rm` fez exatamente o que recebeu. Quem mudou a sua frase no caminho?",
  goal: "No fim você diz o que um programa vai receber antes de apertar Enter, mexe em arquivos de nome difícil sem estragar os vizinhos e descobre que programa atende por um nome.",
  chapters: [
    {
      id: "tres-programas-numa-linha",
      title: "Três programas numa linha",
      covers: ["lx-terminal-e-shell--terminal-shell-e-prompt"],
      blocks: [
        {
          k: "texto",
          text: "O terminal desenha a janela, recebe as teclas e mostra as letras. O shell lê a linha que você terminou com Enter, decide o que ela quer dizer e chama o programa. O programa trabalha e devolve um número dizendo se deu certo. Na maioria dos servidores o shell é o `bash`.",
        },
        {
          k: "diagrama",
          caption: "O caminho de `ls -l fotos`. O programa nunca vê a linha que você digitou",
          diagram: {
            type: "sequencia",
            actors: ["Terminal", "Shell", "Programa ls"],
            messages: [
              { from: 0, to: 1, label: "ls -l fotos" },
              { from: 1, to: 1, label: "divide, troca, procura" },
              { from: 1, to: 2, label: "[-l] [fotos]" },
              { from: 2, to: 0, label: "a lista de arquivos" },
              { from: 2, to: 1, label: "terminei: 0", dashed: true },
              { from: 1, to: 0, label: "novo prompt", dashed: true },
            ],
          },
        },
        {
          k: "texto",
          text: "O prompt é o aviso de que o shell está pronto. Em `ana@web01:~$` você lê a conta, `ana`; a máquina, `web01`; a pasta em que está, `~`, que é a sua pasta pessoal; e um sinal. O `$` é de conta comum. Se no lugar dele aparece `#`, você é o root e nada vai pedir confirmação. Leia o prompt antes de cada comando que apaga. Com quatro janelas abertas, é fácil apagar o arquivo certo no servidor errado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "leia-o-convite",
            title: "Leia o convite",
            level: "aquecimento",
            prompt:
              "Você volta do almoço e há uma janela aberta com o prompt `root@banco02:/var/log#`. Antes de digitar qualquer coisa, complete a ficha. Na última, responda `sim` ou `não`.",
            lang: "texto",
            template:
              "conta:          {{1}}\nmáquina:        {{2}}\npasta atual:    {{3}}\npode apagar qualquer arquivo daqui: {{4}}",
            blanks: [
              { accept: ["root"], ignoreCase: true },
              { accept: ["banco02"] },
              { accept: ["/var/log", "/var/log/"] },
              { accept: ["sim"], ignoreCase: true },
            ],
            hints: [
              "O que vem antes do `@` é a conta. O que vem entre o `@` e os dois-pontos é a máquina.",
              "O sinal do fim é `#`. De quem ele é?",
            ],
            explain:
              "Quatro respostas sem rodar nada. O root, numa máquina com nome de banco de dados, dentro da pasta de registros: hora de digitar `exit` e voltar como conta comum, a menos que você saiba bem por que está ali.",
          },
        },
        {
          k: "terminal",
          title: "Que shell está respondendo?",
          lines: [
            { cmd: 'echo "$0"' },
            { out: "-bash" },
            { cmd: "ps -p $$" },
            {
              out: "    PID TTY          TIME CMD\n   1432 pts/0    00:00:00 bash",
            },
          ],
        },
        {
          k: "texto",
          text: "`echo` escreve de volta o que recebe, e `$0` guarda o nome do shell; o traço na frente indica que ele abriu a sessão. `ps` lista programas em execução, e `$$` é o número do próprio shell. As duas respostas dizem `bash`. No macOS e em algumas distribuições de uso pessoal, a resposta é `zsh`, e detalhes desta aula mudam.",
        },
      ],
    },
    {
      id: "anatomia",
      title: "Programa, opção, argumento",
      covers: ["lx-terminal-e-shell--programa-opcao-argumento"],
      blocks: [
        {
          k: "tabela",
          caption: "`ls -l --all /etc`, pedaço por pedaço",
          head: ["Pedaço", "O que é", "O que faz aqui"],
          rows: [
            ["`ls`", "Programa", "Lista o que há numa pasta"],
            ["`-l`", "Opção curta: um traço e uma letra", "Mostra também dono, tamanho e data"],
            [
              "`--all`",
              "Opção longa: dois traços e uma palavra",
              "Inclui os nomes que começam por ponto",
            ],
            ["`/etc`", "Argumento", "Em que pasta"],
          ],
        },
        {
          k: "texto",
          text: "Opções curtas se juntam: `ls -la` é o mesmo que `ls -l -a`. Maiúscula é outra letra: `ls -r` inverte a ordem, `ls -R` entra em todas as pastas de dentro. E é o espaço que separa os pedaços. `ls-l`, sem ele, vira o nome de um programa que não existe.",
        },
        {
          k: "texto",
          text: "Quem decide que um pedaço é opção é o programa, e ele olha só o traço da frente. Por isso um arquivo chamado `-x` dá trabalho.",
        },
        {
          k: "terminal",
          title: "Apagar um arquivo chamado -x",
          lines: [
            { cmd: "ls" },
            { out: "-x  notas.txt" },
            { cmd: "rm -x" },
            {
              out: "rm: invalid option -- 'x'\nTry 'rm ./-x' to remove the file '-x'.\nTry 'rm --help' for more information.",
            },
            { cmd: "rm -- -x" },
            { cmd: "ls" },
            { out: "notas.txt" },
          ],
        },
        {
          k: "texto",
          text: "Os dois traços sozinhos, `--`, avisam que as opções acabaram e que o resto é argumento. A maioria dos programas entende. Outra saída é a que o próprio `rm` sugeriu na mensagem, `rm ./-x`: o ponto é a pasta atual, e o pedaço deixa de começar por traço. Ler o erro até o fim costuma poupar uma busca.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-papel-de-cada-pedaco",
            title: "O papel de cada pedaço",
            level: "aquecimento",
            prompt:
              "Ligue cada pedaço de `grep -in --color=never -- -erro app.log` ao papel dele. O `grep` procura um texto dentro de arquivos: primeiro vem o texto, depois o arquivo.",
            pairs: [
              { left: "`grep`", right: "Programa" },
              { left: "`-in`", right: "Duas opções curtas, juntas" },
              { left: "`--color=never`", right: "Opção longa, com um valor" },
              { left: "`--`", right: "Fim das opções" },
              { left: "`-erro`", right: "Argumento: o texto procurado" },
              { left: "`app.log`", right: "Argumento: onde procurar" },
            ],
            hints: [
              "Ache primeiro o `--`. Tudo o que vem depois dele é argumento, comece como começar.",
              "Antes do `--` há dois pedaços com traço. Um traço ou dois?",
            ],
            explain:
              "Sem o `--`, o `grep` leria `-erro` como a opção `-e` seguida do texto `rro`, e acharia também a palavra `terror`, sem avisar. Desmontar assim um comando que você nunca viu, antes de rodar, é o hábito mais barato que existe para não quebrar um servidor.",
          },
        },
      ],
    },
    {
      id: "o-shell-mexe-antes",
      title: "O shell mexe na linha antes",
      covers: ["lx-terminal-e-shell--aspas-e-escape"],
      blocks: [
        {
          k: "texto",
          text: "De volta à abertura. O shell corta a linha nos espaços, e `rm relatorio antigo.txt` vira dois argumentos: `relatorio` e `antigo.txt`. O `rm` apagou o primeiro e reclamou do segundo. Para enxergar o corte sem risco, use um programa que só escreve o que recebeu. Nesta forma, o `printf` põe cada argumento entre colchetes, um por linha:",
        },
        {
          k: "terminal",
          title: "O que o programa recebe",
          lines: [
            { cmd: "printf '[%s]\\n' relatorio antigo.txt" },
            { out: "[relatorio]\n[antigo.txt]" },
            { cmd: "printf '[%s]\\n' 'relatorio antigo.txt'" },
            { out: "[relatorio antigo.txt]" },
            { cmd: "printf '[%s]\\n' relatorio\\ antigo.txt" },
            { out: "[relatorio antigo.txt]" },
            { cmd: "printf '[%s]\\n' \"$HOME/notas\"" },
            { out: "[/home/ana/notas]" },
            { cmd: "printf '[%s]\\n' '$HOME/notas'" },
            { out: "[$HOME/notas]" },
          ],
        },
        {
          k: "tabela",
          caption: "Três jeitos de proteger",
          head: ["Você escreve", "O que o shell faz"],
          rows: [
            ["`'...'`", "Não toca em nada. O que está dentro chega igual"],
            ['`"..."`', "Mantém os espaços, e ainda troca `$HOME` pelo valor"],
            ["`\\` antes de um caractere", "Protege só aquele caractere"],
            [
              "Nada",
              "Corta nos espaços, troca `$HOME`, `~` e o `*`, que vira a lista dos nomes da pasta",
            ],
          ],
        },
        {
          k: "terminal",
          title: "O asterisco vira uma lista de nomes",
          lines: [
            { cmd: "ls" },
            { out: "janeiro.txt  marco.txt  total.csv" },
            { cmd: "printf '[%s]\\n' *.txt" },
            { out: "[janeiro.txt]\n[marco.txt]" },
            { cmd: "printf '[%s]\\n' '*.txt'" },
            { out: "[*.txt]" },
          ],
        },
        {
          k: "texto",
          text: "O programa nem fica sabendo que você digitou um asterisco. Quando escreve `rm *.txt`, quem escolhe os arquivos é o shell, e o `rm` já recebe os nomes prontos. Ensaiar com `printf` ou `ls` antes de trocar por `rm` leva três segundos.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O `$` e o `~` dentro das aspas",
          text: "`$HOME` é uma variável, um nome que o shell troca por um valor: aqui, `/home/ana`. Com aspas duplas, `\"custa $20\"` vira `custa 0`, porque o shell procurou a variável `$2`, não achou nada e deixou só o zero. Para um `$` que é só um caractere, use aspas simples. Já o `~` só vale fora das aspas: escreva `~/'minha pasta'`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quantos-argumentos",
            title: "Quantos argumentos chegam?",
            level: "pratica",
            prompt:
              "A pasta pessoal desta conta é `/home/ana`. Escreva tudo o que as três linhas mostram, com os colchetes, um argumento por linha.",
            lang: "bash",
            code: "printf '[%s]\\n' nota fiscal.txt\nprintf '[%s]\\n' \"nota fiscal.txt\" '$HOME'\nprintf '[%s]\\n' \"$HOME/notas\"",
            accept: ["[nota]\n[fiscal.txt]\n[nota fiscal.txt]\n[$HOME]\n[/home/ana/notas]"],
            hints: [
              "São cinco linhas no total. Conte primeiro os argumentos de cada comando.",
              "Aspas simples não deixam trocar nada. Aspas duplas seguram o espaço e trocam a variável.",
            ],
            explain:
              "Os colchetes mostram onde cada argumento começa e termina, e o `echo` esconde justamente isso. Quando um comando com nome de arquivo se comporta de um jeito estranho, troque o programa por `printf '[%s]\\n'` e leia o que ele teria recebido.",
          },
        },
        {
          k: "texto",
          text: "Ao listar uma pasta com nomes assim, o `ls` escreve `'nota fiscal.txt'`, entre aspas. Elas não fazem parte do nome. O `ls` as põe na tela para você ver onde o nome começa e termina, e para poder copiar o pedaço já protegido.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "nomes-que-atrapalham",
            title: "Nomes que atrapalham",
            level: "pratica",
            prompt:
              "A pasta `~/caixa` recebeu três arquivos com nomes ruins de digitar. O comando `mv ORIGEM DESTINO` troca o nome de um arquivo. Entre na pasta com `cd ~/caixa` e renomeie os três, sem mexer no conteúdo:\n- `nota fiscal.txt` vira `nota-fiscal.txt`;\n- `-rascunho.txt` vira `rascunho.txt`;\n- `custo$20.txt` vira `custo-20.txt`.",
            setup: {
              files: {
                "/home/ana/caixa/nota fiscal.txt": "nota 118, papel e tinta\n",
                "/home/ana/caixa/-rascunho.txt": "ideias para a escala de abril\n",
                "/home/ana/caixa/custo$20.txt": "custo por visita: 20\n",
              },
            },
            goals: [
              {
                name: "`nota-fiscal.txt` tem o conteúdo de antes",
                check:
                  "grep -qx 'nota 118, papel e tinta' /home/ana/caixa/nota-fiscal.txt && [ ! -e '/home/ana/caixa/nota fiscal.txt' ]",
                hint: "O espaço corta o nome em dois. Ponha o nome inteiro entre aspas.",
              },
              {
                name: "`rascunho.txt` tem o conteúdo de antes",
                check:
                  "grep -qx 'ideias para a escala de abril' /home/ana/caixa/rascunho.txt && [ ! -e /home/ana/caixa/-rascunho.txt ]",
                hint: "Aspas não resolvem: o `mv` recebe o traço do mesmo jeito. Avise que as opções acabaram, ou escreva `./` na frente.",
              },
              {
                name: "`custo-20.txt` tem o conteúdo de antes",
                check:
                  "grep -qx 'custo por visita: 20' /home/ana/caixa/custo-20.txt && [ ! -e '/home/ana/caixa/custo$20.txt' ]",
                hint: "Leia o nome que apareceu na mensagem de erro. O shell trocou `$2` por nada. Que aspas não deixam trocar?",
              },
            ],
            solution: [
              "cd ~/caixa",
              "ls",
              "mv 'nota fiscal.txt' nota-fiscal.txt",
              "mv -- -rascunho.txt rascunho.txt",
              "mv 'custo$20.txt' custo-20.txt",
              "ls",
            ],
            hints: [
              "Cada nome tem um problema diferente: o espaço, o traço da frente e o cifrão.",
              "Para o espaço e o cifrão, aspas simples. Para o traço, `mv -- -rascunho.txt rascunho.txt`.",
              "O Tab também resolve: digite `mv nota` e aperte Tab, e o shell completa o nome já protegido.",
            ],
            explain:
              "Você tratou três causas com três remédios, e o erro de cada uma aparece num lugar diferente: o espaço faz o programa falar de arquivos que não existem, o traço faz ele falar de opção inválida, e o cifrão muda o nome em silêncio. Nos seus arquivos, prefira letras sem acento, números, traço no meio e sublinhado.",
          },
        },
      ],
    },
    {
      id: "quem-atende",
      title: "Quem atende por esse nome?",
      covers: ["lx-terminal-e-shell--como-o-shell-acha-o-programa"],
      blocks: [
        {
          k: "texto",
          text: "A linha já está cortada, e o primeiro pedaço é um nome: `ls`, `cd`, `date`. O shell procura quem atende por ele nesta ordem: um apelido (alias), uma função, um comando embutido no próprio shell e, por último, um arquivo com esse nome nas pastas do `PATH`. O `PATH` é uma lista de pastas separadas por dois-pontos, lida da esquerda para a direita. O primeiro que aparecer leva. Apelido é um nome curto para uma linha maior: em muitas distribuições, `ls` é apelido de `ls --color=auto`, e é daí que vêm as cores.",
        },
        {
          k: "terminal",
          title: "Todos os candidatos, na ordem",
          lines: [
            { cmd: "type -a ls" },
            { out: "ls is aliased to `ls --color=auto'\nls is /usr/bin/ls\nls is /bin/ls" },
            { cmd: "type -a cd" },
            { out: "cd is a shell builtin" },
            { cmd: 'echo "$PATH"' },
            {
              out: "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/games:/usr/local/games:/snap/bin",
            },
          ],
        },
        {
          k: "texto",
          text: "O `type -a` mostra a lista inteira, e a linha de cima é quem atende. O `which` parece fazer o mesmo, mas só procura nas pastas do `PATH`: `which cd` não responde nada, porque `cd` mora dentro do shell. Repare no que falta no `PATH`: a pasta em que você está. É de propósito. Se ela valesse, bastaria alguém deixar um `ls` falso numa pasta e esperar a sua visita. Para rodar um programa daqui, diga o caminho: `./backup.sh`.",
        },
        {
          k: "tabela",
          caption: "Três mensagens parecidas, três causas",
          head: ["Mensagem", "O que aconteceu", "Próximo passo"],
          rows: [
            [
              "`command not found`",
              "Ninguém atende por esse nome",
              "Confira a grafia com Tab, ou escreva `./` se o arquivo está aqui",
            ],
            [
              "`Permission denied`",
              "O arquivo foi achado e não pode ser executado",
              "`ls -l` mostra se falta a letra `x`",
            ],
            [
              "`No such file or directory`",
              "Você deu um caminho, e não há nada nele",
              "`ls` na pasta de cima",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "o-relogio-parado",
            title: "O relógio parado em 1970",
            level: "pratica",
            prompt:
              "O comando `date` mostra a data e a hora. Neste servidor, ele diz 1970 para todo mundo, e o relógio da máquina está certo. Alguém deixou um `date` falso na frente do verdadeiro.\n1. Descubra quem está atendendo.\n2. Grave em `~/impostor.txt` o caminho completo do falso, por exemplo com `echo CAMINHO > ~/impostor.txt`.\n3. Tire o falso do caminho para todas as contas. Ele não é seu: use `sudo rm` e o caminho completo.\nO `date` verdadeiro tem de continuar no lugar.",
            setup: {
              files: {
                "/usr/local/bin/date": {
                  mode: "0755",
                  content:
                    "#!/bin/bash\n# teste do relógio, apagar depois\necho 'Thu Jan  1 00:00:00 UTC 1970'\n",
                },
              },
            },
            goals: [
              {
                name: "`impostor.txt` tem o caminho do falso, e só ele",
                check:
                  "[ \"$(grep -oE '/[^ \\`]+' /home/ana/impostor.txt | sort -u)\" = /usr/local/bin/date ]",
                hint: "`type -a date` lista os candidatos em ordem. O falso é o que atende primeiro.",
              },
              {
                name: "O `date` responde a hora certa para qualquer conta",
                check:
                  "env -i PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin date +%Y | grep -qx 2026",
                hint: "Um apelido só conserta a sua sessão. O arquivo falso precisa sair da pasta em que está.",
              },
              {
                name: "O `date` verdadeiro continua funcionando",
                check: "[ -x /usr/bin/date ] && /usr/bin/date +%Y | grep -qx 2026",
                hint: "O verdadeiro é o de `/usr/bin`. Se você o apagou, use o botão Reiniciar.",
              },
            ],
            solution: [
              "date",
              "type -a date",
              "echo /usr/local/bin/date > ~/impostor.txt",
              "sudo rm /usr/local/bin/date",
              "hash -r",
              "date",
            ],
            hints: [
              "Rode `type -a date` e compare a ordem das respostas com a ordem das pastas do `PATH`.",
              "`/usr/local/bin` vem antes de `/usr/bin`, então o que está lá atende primeiro. `cat /usr/local/bin/date` mostra o que ele faz.",
              "`sudo rm /usr/local/bin/date`, com o caminho inteiro. Depois rode `hash -r`, para o terminal esquecer onde estava o falso, e `date` de novo.",
            ],
            explain:
              "Quem deixou o arquivo ali fazia um teste e esqueceu. A mesma técnica serve a um invasor, e por isso `type -a` é a primeira pergunta quando um comando conhecido responde algo estranho. E o `hash -r`? O `bash` guarda o caminho dos comandos que já usou. Quem rodou o falso `date` antes de apagar recebe `No such file or directory` na mesma sessão, até o `hash -r` limpar essa lista. Terminal novo já começa sem ela.",
          },
        },
      ],
    },
    {
      id: "o-numero-no-fim",
      title: "O número no fim de cada comando",
      covers: ["lx-terminal-e-shell--encadear-e-status"],
      blocks: [
        {
          k: "texto",
          text: "Todo comando termina com um número, o status de saída. Zero é sucesso. Qualquer outro pede atenção, e o manual de cada programa diz o que significa: o `grep` devolve 1 quando só não encontrou o texto, e 2 quando algo deu errado. O número não aparece na tela: fica guardado em `$?` até o próximo comando.",
        },
        {
          k: "terminal",
          title: "O status do último comando",
          lines: [
            { cmd: "ls /etc/hostname" },
            { out: "/etc/hostname" },
            { cmd: "echo $?" },
            { out: "0" },
            { cmd: "cat naoexiste" },
            { out: "cat: naoexiste: No such file or directory" },
            { cmd: "echo $?" },
            { out: "1" },
            { cmd: "gerp ana" },
            { out: "-bash: gerp: command not found" },
            { cmd: "echo $?" },
            { out: "127" },
          ],
        },
        {
          k: "texto",
          text: "Com esse número o shell encadeia comandos numa linha só. `a && b` roda o `b` só se o `a` deu certo. `a || b` roda o `b` só se o `a` falhou. `a ; b` roda os dois, aconteça o que acontecer. Dá para emendar: em `cd fotos && ls && ./envia.sh`, o primeiro que falhar interrompe o resto. A diferença entre `&&` e `;` parece detalhe até o segundo comando apagar arquivos.",
        },
        {
          k: "comparacao",
          left: {
            title: "Segue de qualquer jeito",
            verdict: "evite",
            text: "Se a pasta não existe, o `cd` falha, você continua onde estava, e o `rm` apaga os arquivos da pasta errada.",
            code: { lang: "bash", code: "cd /srv/loja/cache ; rm *" },
          },
          right: {
            title: "Só segue se entrou",
            verdict: "prefira",
            text: "O `cd` falha, a mensagem aparece e nada mais acontece.",
            code: { lang: "bash", code: "cd /srv/loja/cache && rm *" },
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quem-chega-a-rodar",
            title: "Quem chega a rodar?",
            level: "pratica",
            prompt:
              "`true` termina com 0 e `false` termina com 1, e nenhum dos dois faz mais nada. Escreva o que aparece na tela.",
            lang: "bash",
            code: "false && echo um\ntrue && echo dois\nfalse || echo tres\nfalse ; echo quatro\ntrue ; false ; echo $?",
            accept: ["dois\ntres\nquatro\n1"],
            hints: [
              "Só uma das palavras não aparece. Qual linha exige sucesso de um comando que falha?",
              "Na última, `$?` fala do comando que terminou por último, o `false`.",
            ],
            explain:
              "O `$?` guarda só o último resultado, então confira logo depois do comando que interessa. Se você rodar um `echo` no meio, o status que sobra é o do `echo`, que quase sempre dá 0.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-linha-que-apaga-a-pasta-errada",
            title: "A linha que apaga a pasta errada",
            level: "pratica",
            prompt:
              "Um colega roda estas linhas toda sexta. Funcionou o ano inteiro. Nesta semana alguém renomeou a pasta `cache`. Marque a linha que vai apagar arquivos no lugar errado.",
            lang: "bash",
            code: 'cp -a /srv/loja/config.ini /srv/copias/\ncd /srv/loja/fotos && ls\ncd /srv/loja/cache ; rm *.jpg\ncd /srv/loja/cache || echo "cache sumiu"\nls /srv/loja && echo "terminei"',
            lines: [3],
            hints: [
              "Só uma linha apaga alguma coisa. Em que pasta o shell está quando ela roda?",
              "A linha 2 entrou em `fotos`. Se o `cd` da linha seguinte falha, onde o `rm` trabalha?",
            ],
            explain:
              "O `cd` falha, o shell continua em `/srv/loja/fotos`, e o `rm *.jpg` leva as fotos da loja. Trocar o `;` por `&&` resolve. Melhor ainda é não depender da pasta atual: `rm /srv/loja/cache/*.jpg` só mexe onde diz que mexe.",
          },
        },
      ],
    },
    {
      id: "digitar-menos",
      title: "Digitar menos, vazar menos",
      covers: ["lx-terminal-e-shell--tab-e-atalhos", "lx-terminal-e-shell--historico"],
      blocks: [
        {
          k: "texto",
          text: "A tecla que mais poupa erro é o Tab. Digite o começo de um comando ou de um arquivo e aperte: o shell completa, já com as proteções certas para espaço e cifrão. Se há vários candidatos, um segundo Tab mostra a lista. Se não acontece nada, desconfie: o nome provavelmente está errado, ou você está em outra pasta. Vire hábito: quem completa com Tab quase não vê `command not found`.",
        },
        {
          k: "tabela",
          caption: "Atalhos que valem o treino",
          head: ["Tecla", "O que faz"],
          rows: [
            ["Ctrl+A e Ctrl+E", "Vai para o começo e para o fim da linha"],
            ["Ctrl+W", "Apaga a palavra antes do cursor"],
            ["Ctrl+U", "Apaga do cursor até o começo da linha"],
            ["Alt+.", "Traz o último argumento do comando anterior"],
            ["Seta para cima", "Volta um comando"],
            ["Ctrl+R", "Procura no histórico: digite um pedaço e repita a tecla para o anterior"],
          ],
        },
        {
          k: "texto",
          text: "O histórico não vive só na memória. Ao fechar a sessão, o `bash` grava o que você digitou em `~/.bash_history`, e `history` mostra tudo numerado. É ótimo para achar aquele comando de terça. E é péssimo para senha: o que vai na linha de comando fica no arquivo e, enquanto o programa roda, aparece na lista de processos, que outras contas da máquina costumam poder ler. No Debian e no Ubuntu, um espaço antes do comando evita o histórico na configuração de fábrica. A lista de processos continua mostrando.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "senha-na-linha",
            title: "A senha foi na linha",
            level: "pratica",
            prompt:
              "Num servidor que cinco pessoas usam, você rodou `enviar-copia --senha=Verao2026 loja.tar`. O programa levou dez minutos para terminar. Só então você percebeu o que fez. Qual resposta resolve?",
            options: [
              {
                text: "Trocar a senha e, da próxima vez, deixar o programa perguntar por ela",
                correct: true,
                feedback:
                  "A senha ficou visível por dez minutos e pode ter sido lida. Só a troca tira o valor dela. O histórico você limpa também, depois.",
              },
              {
                text: "Apagar a linha do histórico com `history -d` e do arquivo gravado",
                correct: false,
                feedback:
                  "Vale fazer, e não basta. A senha apareceu na lista de processos, e nada garante que ninguém a leu ou copiou.",
              },
              {
                text: "Fechar a sessão antes que o `bash` grave o histórico no arquivo",
                correct: false,
                feedback:
                  "Fechar a sessão é justamente o que faz o `bash` gravar. E a lista de processos já mostrou a senha.",
              },
              {
                text: "Pôr a senha entre aspas simples, para o shell não a interpretar",
                correct: false,
                feedback:
                  "Aspas mudam o que o shell faz com os caracteres. O programa recebe a mesma senha, e ela aparece do mesmo jeito.",
              },
            ],
            hints: [
              "Em quantos lugares a senha ficou à vista? O histórico é um deles.",
              "Se alguém já copiou a senha, o que faz essa cópia parar de servir?",
            ],
            explain:
              "Segredo exposto se troca, e a limpeza vem depois. Programas bem feitos perguntam a senha sem mostrá-la na tela, ou a leem de um arquivo que só a sua conta abre. O manual de cada um diz como.",
          },
        },
      ],
    },
    {
      id: "quando-ele-para",
      title: "Quando o terminal para",
      covers: ["lx-terminal-e-shell--parar-e-sair"],
      blocks: [
        {
          k: "texto",
          text: "Terminal sem prompt está ocupado ou esperando você. Se um programa roda há tempo demais, Ctrl+C pede que ele termine. Se ele espera texto, como um `cat` sem nome de arquivo, Ctrl+D numa linha vazia avisa que a entrada acabou. Se em vez do prompt apareceu um `>`, sobrou uma aspa aberta: feche a aspa, ou cancele com Ctrl+C.",
        },
        {
          k: "texto",
          text: "Ctrl+Z engana. Ele suspende o programa e devolve o prompt, e parece que tudo acabou. O programa continua na memória, segurando arquivos e portas. `jobs` lista os suspensos e `fg` traz o último de volta, para você terminar direito. Já Ctrl+S congela a tela: as teclas parecem mortas, e Ctrl+Q libera. E se você mostrou um arquivo que não é texto e a tela virou rabisco, digite `reset` e Enter, mesmo sem enxergar o que digita.",
        },
        {
          k: "texto",
          text: "Há ainda os programas que tomam a tela inteira, e cada um tem a sua saída. No `man` e no `less`, que mostram texto longo página por página, é a tecla `q`. No `nano`, é Ctrl+X. No `vim`, que alguns sistemas abrem sozinhos quando você precisa editar algo, aperte Esc, digite `:q!` e Enter: ele sai sem gravar nada.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Um minuto de treino",
          text: "Faça no terminal do desafio, antes de começar. Digite `sleep 300`, que espera cinco minutos sem fazer nada. Aperte Ctrl+Z, rode `jobs`, depois `fg` e, por fim, Ctrl+C. Em seguida digite `echo 'oi`, sem fechar a aspa, e saia do `>` com Ctrl+C.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-tecla-solta",
            title: "O que solta cada um?",
            level: "pratica",
            prompt: "Ligue o que você está vendo ao que devolve o controle, sem fechar a janela.",
            pairs: [
              {
                left: "Uma busca que você já não quer continua rodando há dez minutos",
                right: "Ctrl+C",
              },
              {
                left: "Você rodou `cat` sozinho, e ele repete cada linha que você escreve",
                right: "Ctrl+D numa linha vazia",
              },
              {
                left: "Nada aparece quando você digita, desde que esbarrou em Ctrl+S",
                right: "Ctrl+Q",
              },
              {
                left: "O editor sumiu, o prompt voltou e `jobs` diz `Stopped`",
                right: "`fg`",
              },
              {
                left: "Letras viraram símbolos depois de um `cat` numa foto",
                right: "`reset`",
              },
            ],
            hints: [
              "Separe os que esperam alguma coisa de você dos que estão trabalhando.",
              "`Stopped` quer dizer suspenso, não terminado. O que traz de volta um programa suspenso?",
            ],
            explain:
              "Fechar a janela também devolve o controle, e costuma levar junto o que rodava nela. Antes disso, tente Ctrl+Q e depois Ctrl+C. Cuidado com o Ctrl+D repetido: no prompt vazio ele encerra a sessão, como o `exit`.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "a-pasta-do-plantao",
    title: "A pasta do plantão",
    level: "desafio",
    prompt:
      "O colega do plantão anterior deixou `~/plantao` bagunçada, e você precisa enviar o que há nela. Comece por `ls`.\n1. Um comando errado criou um arquivo vazio chamado `-rf`. Apague só ele.\n2. Leve `relatorio antigo.txt` para a pasta `~/arquivo morto`, que já existe. O `mv` também move, quando o destino é uma pasta.\n3. Renomeie `custo$HOME.txt` para `custo.txt`.\n4. Rode o programa `enviar.sh`, que está na própria pasta. Ele confere tudo e grava `recibo.txt`.\nO arquivo `relatorio` é o que vai ser enviado: ele não pode mudar.",
    setup: {
      files: {
        "/home/ana/arquivo morto/2025.txt": "plantões de 2025\n",
        "/home/ana/plantao/relatorio": "Plantão de março: 14 chamados, 2 abertos.\n",
        "/home/ana/plantao/relatorio antigo.txt": "Plantão de fevereiro: 9 chamados.\n",
        "/home/ana/plantao/-rf": "",
        "/home/ana/plantao/custo$HOME.txt": "peças: 3\nhoras: 11\n",
        "/home/ana/plantao/enviar.sh": { mode: "0755", content: ENVIAR },
      },
    },
    goals: [
      {
        name: "O arquivo `-rf` foi apagado",
        check: "[ -d /home/ana/plantao ] && [ -z \"$(find /home/ana -name '-rf')\" ]",
        hint: "`rm -rf` não reclama e não faz nada: ele leu duas opções e nenhum arquivo. Avise que as opções acabaram.",
      },
      {
        name: "O relatório antigo está em `~/arquivo morto`, com o mesmo nome",
        check:
          "grep -qx 'Plantão de fevereiro: 9 chamados.' '/home/ana/arquivo morto/relatorio antigo.txt' && [ ! -e '/home/ana/plantao/relatorio antigo.txt' ]",
        hint: "Dois nomes com espaço, duas proteções. E o `~` fica fora das aspas: `~/'arquivo morto'`.",
      },
      {
        name: "`custo.txt` tem o conteúdo de antes",
        check:
          "[ \"$(cat /home/ana/plantao/custo.txt)\" = \"$(printf 'peças: 3\\nhoras: 11')\" ] && [ ! -e '/home/ana/plantao/custo$HOME.txt' ]",
        hint: "A mensagem de erro mostra o nome que o `mv` procurou. O cifrão foi trocado antes de chegar nele.",
      },
      {
        name: "O `enviar.sh` rodou e deixou o recibo",
        check:
          "cd /home/ana/plantao && grep -qx \"protocolo: $(cat relatorio custo.txt | cksum | cut -d' ' -f1)\" recibo.txt",
        hint: "`command not found`? A pasta atual não está no `PATH`. Se ele disser que a pasta não está pronta, volte aos passos de cima.",
      },
      {
        name: "O `relatorio` e o resto continuam intactos",
        check:
          "grep -qx 'Plantão de março: 14 chamados, 2 abertos.' /home/ana/plantao/relatorio && [ -x /home/ana/plantao/enviar.sh ] && [ -s '/home/ana/arquivo morto/2025.txt' ]",
        hint: "Algo sumiu junto. Use o botão Reiniciar e ensaie com `printf '[%s]\\n'` antes do `rm`.",
      },
    ],
    solution: [
      "cd ~/plantao",
      "ls",
      "rm -- -rf",
      "mv 'relatorio antigo.txt' ~/'arquivo morto'",
      "mv 'custo$HOME.txt' custo.txt",
      "./enviar.sh",
      "echo $?",
    ],
    hints: [
      "São os três remédios do capítulo 3 e o caminho do capítulo 4. Na dúvida, ensaie a linha com `printf '[%s]\\n'` no lugar do programa.",
      "Para o `-rf`, `rm -- -rf` ou `rm ./-rf`. Para os outros dois, aspas simples em volta do nome.",
      "`mv 'relatorio antigo.txt' ~/'arquivo morto'` move o antigo. O programa da pasta se chama com `./enviar.sh`.",
    ],
    explain:
      "O arquivo `-rf` parece piada, e já apagou muita pasta. Com ele ali, um simples `rm *` vira `rm` seguido de todos os nomes da pasta, com o `-rf` entre eles. O `rm` aceita opção em qualquer posição da linha e lê `-rf` como ordem. Tudo some, sem pergunta, menos o próprio `-rf`. Por isso, em pasta desconhecida, escreva `rm -- *` ou `rm ./*`, e só depois de ver a lista com `ls`.",
  },
  recap: [
    "O terminal mostra, o shell interpreta e o programa trabalha. O programa recebe argumentos já cortados e trocados.",
    "Aspas simples não deixam trocar nada, aspas duplas ainda trocam `$HOME`, e `--` encerra as opções.",
    "`printf '[%s]\\n'` no lugar do programa mostra o que ele receberia.",
    "`type -a` lista quem atende por um nome. A pasta atual não está no `PATH`, por isso `./programa`.",
    "Zero é sucesso. Antes de apagar, `cd pasta && rm`, nunca `cd pasta ; rm`.",
    "Senha na linha de comando fica no histórico e na lista de processos. Se aconteceu, troque a senha.",
  ],
};
