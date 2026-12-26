import type { Lesson } from "@/domain/lesson";

const SITE = `# configuração da loja
[site]
porta = 80
nome = Loja da Praça
# cache = 300
manutencao = sim
manutencao = sim

[log]
arquivo = /var/log/loja/acesso.log
nivel = aviso

[banco]
servidor = 127.0.0.1
porta = 5432
limite = 80
`;

export const lesson: Lesson = {
  topicId: "lx-editor-de-texto",
  opening:
    "São 23h, o site caiu, e o conserto é trocar um número em `site.conf`. Você entra por SSH e roda `vi site.conf`. A tela enche de `~`. Você digita a porta certa, e três linhas somem. Aperta `Ctrl+C`, `q`, `Esc`, e o cursor só pula de lugar. O arquivo está perdido ou ainda dá para voltar?",
  goal: "No fim você escreve as teclas que acham, trocam e desfazem uma linha no Vim, sai dele sem gravar um estrago, conserta uma configuração no nano e escolhe qual editor abre sozinho.",
  chapters: [
    {
      id: "tecla-e-comando",
      title: "A mesma tecla, dois significados",
      covers: ["lx-editor-de-texto--modos-do-vim"],
      blocks: [
        {
          k: "texto",
          text: "O `vi` existe em praticamente todo Unix desde os anos 70, inclusive em sistema mínimo e em modo de recuperação. Hoje quem atende por esse nome costuma ser o Vim, o sucessor dele. Os dois partem de uma ideia que nenhum outro programa seu usa: a tecla `d` nem sempre escreve um d.",
        },
        {
          k: "texto",
          text: "O Vim abre no modo normal. Nele, cada tecla é uma ordem: `x` apaga um caractere, `dd` apaga uma linha, `j` desce. Quem começa a digitar ali não vê o texto aparecer, e vê linhas sumirem. Foi o que aconteceu às 23h. Para escrever, você precisa pedir.",
        },
        {
          k: "tabela",
          caption: "Os modos, e como saber em qual você está",
          head: ["Modo", "Entra com", "O rodapé mostra", "Serve para"],
          rows: [
            ["Normal", "`Esc`", "Nada", "Andar, apagar, copiar, desfazer"],
            ["Inserção", "`i`, `a` ou `o`", "`-- INSERT --`", "Escrever texto"],
            ["Visual", "`v`", "`-- VISUAL --`", "Selecionar um trecho"],
            [
              "Linha de comandos",
              "`:`",
              "O que você digita depois do `:`",
              "Salvar, sair, substituir",
            ],
          ],
        },
        {
          k: "texto",
          text: "`i` escreve antes do cursor, `a` escreve depois dele, `A` vai para o fim da linha e `o` abre uma linha nova embaixo. Os `~` da tela não são texto: marcam as linhas que ainda não existem, depois do fim do arquivo.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Perdido? `Esc`, depois `u`",
          text: "`Esc` volta ao modo normal de qualquer lugar, e apertar duas vezes não faz mal. `u` desfaz uma mudança por vez. Se você perdeu a conta do que mexeu, saia sem gravar: `Esc`, `:q!`, Enter. O arquivo no disco continua como estava.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "sair-sem-gravar",
            kind: "quiz",
            level: "aquecimento",
            title: "A saída das 23h",
            prompt:
              "O rodapé mostra `-- INSERT --`. Você já apagou linhas sem querer e quer sair deixando o arquivo no disco como estava. O que digita?",
            options: [
              {
                text: "`:q!` e Enter",
                correct: false,
                feedback:
                  "Em inserção, isso é texto: `:q!` entra no meio do arquivo. Falta voltar ao modo normal antes.",
              },
              {
                text: "`Esc`, `:q!` e Enter",
                correct: true,
                feedback:
                  "O `Esc` devolve as teclas ao papel de comando, o `:q` sai e o `!` confirma que você aceita perder o que mudou.",
              },
              {
                text: "`Esc`, `:wq` e Enter",
                correct: false,
                feedback: "O `w` grava antes de sair. O estrago passaria da tela para o disco.",
              },
              {
                text: "`Ctrl+Z`, e fechar o terminal",
                correct: false,
                feedback:
                  "O `Ctrl+Z` só suspende o Vim. Ele continua vivo com o arquivo aberto, e a próxima pessoa encontra um aviso estranho.",
              },
            ],
            hints: [
              "Primeiro resolva o modo, depois a saída.",
              "`w` vem de write, gravar. `!` quer dizer: faça, mesmo perdendo as mudanças.",
            ],
            explain:
              "Sem o `!`, o Vim se recusa a sair com mudanças pendentes e responde `E37: No write since last change (add ! to override)`. A mensagem assusta, mas é uma proteção: ele prefere incomodar a perder o seu texto.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Treine na sua máquina",
          text: "O Vim não roda no terminal desta página. Aqui você acompanha as teclas no papel, e no seu laboratório instala o pacote `vim` e roda `vimtutor`, uma lição de meia hora em que você edita o próprio texto da lição. Vá até a parte sobre substituição ainda hoje: editor se aprende com os dedos.",
        },
      ],
    },
    {
      id: "va-ate-a-linha",
      title: "Vá até a linha do erro",
      covers: ["lx-editor-de-texto--mover-se"],
      blocks: [
        {
          k: "texto",
          text: 'Um programa que lê configuração costuma dizer onde tropeçou: `unknown directive "lisen" in /etc/nginx/sites-enabled/loja:118`. O número no fim é a linha. No Vim, `118G` leva direto para ela. Descer 117 vezes com a seta também leva, e é o que faz quem não sabe disso.',
        },
        {
          k: "tabela",
          caption: "Andar no modo normal",
          head: ["Tecla", "Vai para"],
          rows: [
            ["`h` `j` `k` `l`", "Esquerda, baixo, cima, direita. As setas também servem"],
            ["`w` e `b`", "Próxima palavra e palavra anterior"],
            ["`0` e `$`", "Começo e fim da linha"],
            ["`gg` e `G`", "Primeira e última linha do arquivo"],
            ["`42G` ou `:42`", "Linha 42"],
          ],
        },
        {
          k: "texto",
          text: "Um número antes do movimento repete: `3w` pula três palavras, `5j` desce cinco linhas. O `:set number` põe a numeração na margem enquanto o arquivo está aberto. E dá para chegar já na linha certa ao abrir: `vim +118 loja`.",
        },
        {
          k: "texto",
          text: "Repare no que o Vim entende por palavra. Em `porta = 80`, `w` para em `porta`, no `=` e no `80`: letras e números formam uma palavra, e sinais formam outra. `W` maiúsculo só separa por espaço, bom para passar por cima de um caminho inteiro como `/var/log/loja`.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "A seta escreveu `A`, `B`, `C`?",
          text: "No Debian e no Ubuntu sem o pacote `vim`, `vi` abre uma versão reduzida, que imita o editor antigo. Nela, apertar uma seta em inserção pode escrever uma letra no texto. Volte com `Esc`, desfaça com `u` e ande no modo normal com `h j k l`. Se a máquina for sua, instalar o pacote `vim` resolve.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "teclas-para-chegar",
            kind: "lacunas",
            level: "aquecimento",
            title: "As teclas para chegar lá",
            prompt:
              "Você está no modo normal, no meio de um arquivo de 300 linhas. Escreva só as teclas, sem a palavra Enter.",
            lang: "texto",
            template:
              'O erro está na linha 118. Vá direto para ela:            {{1}}\nVocê quer ver o fim do arquivo:                          {{2}}\nVolte à primeira linha:                                  {{3}}\nEstá no começo da linha e quer o fim dela:               {{4}}\nEstá em "porta" e quer o começo do 80, em "porta = 80":  {{5}}',
            blanks: [
              { accept: ["118G", ":118", "118gg"] },
              { accept: ["G", ":$", "300G", ":300", "300gg"] },
              { accept: ["gg", "1G", ":1", "1gg", ":0"] },
              { accept: ["$", "g_"] },
              {
                accept: [
                  "2w",
                  "ww",
                  "w w",
                  "2W",
                  "WW",
                  "wW",
                  "Ww",
                  "f8",
                  "$b",
                  "$B",
                  "$h",
                  "/80",
                  "/8",
                ],
              },
            ],
            hints: [
              "Maiúscula conta: `g` e `G` são teclas diferentes.",
              "De `porta` até `80` há duas paradas do `w`: primeiro o sinal de igual, depois o número.",
            ],
            explain:
              "O movimento parece detalhe até você ver o próximo capítulo. Cada um deles vira o alvo de um comando de edição, então quem anda bem edita bem.",
          },
        },
      ],
    },
    {
      id: "verbo-e-alvo",
      title: "Um verbo e um alvo",
      covers: ["lx-editor-de-texto--operador-mais-movimento"],
      blocks: [
        {
          k: "texto",
          text: "Você não precisa decorar uma lista de comandos de edição. São três verbos, e cada um espera um movimento que diga até onde agir. `d` apaga, `c` apaga e já entra em inserção, `y` copia. `dw` apaga até a próxima palavra, `c$` troca até o fim da linha, `y3j` copia esta linha e as três de baixo.",
        },
        {
          k: "tabela",
          caption: "O verbo repetido vale para a linha inteira",
          head: ["Teclas", "Efeito"],
          rows: [
            ["`dd`, `yy`, `cc`", "Apaga, copia ou troca a linha"],
            [
              "`p`",
              "Cola o último apagado ou copiado: linha inteira vai para baixo, pedaço vai depois do cursor",
            ],
            ["`x`", "Apaga o caractere sob o cursor"],
            ["`u` e `Ctrl+R`", "Desfaz e refaz, uma mudança por vez"],
            ["`.`", "Repete a última mudança"],
          ],
        },
        {
          k: "texto",
          text: "Como o `d` guarda o que apagou, `ddp` troca duas linhas de lugar: apaga esta e cola embaixo da seguinte. `yyp` duplica a linha. E `dd` seguido de `.` e `.` apaga três linhas, conferindo uma por uma.",
        },
        {
          k: "texto",
          text: "Quando você não sabe contar até onde vai o trecho, mostre em vez de dizer. `V` começa a seleção por linhas inteiras, `j` estende, e aí basta o verbo: `d` apaga o que está marcado, `y` copia. `v` minúsculo faz o mesmo por caractere.",
        },
        {
          k: "pense",
          question:
            "Você fez `ddp` e se arrependeu. Aperta `u` uma vez. O arquivo voltou ao que era?",
          answer:
            "Ainda não. Foram duas mudanças, apagar e colar, e o `u` desfez só a colagem: a linha está fora do arquivo. Aperte `u` de novo. Passou do ponto? `Ctrl+R` refaz.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "apague-desfaca-troque",
            kind: "lacunas",
            level: "aquecimento",
            title: "Apague, desfaça, troque",
            prompt:
              "Você está no modo normal e o cursor está numa linha de configuração. Escreva só as teclas de cada passo, na ordem em que aparecem.",
            lang: "texto",
            template:
              "Apague a linha inteira:                                   {{1}}\nEra a linha errada. Traga de volta:                       {{2}}\nDuplique a linha em que você está:                        {{3}}\nTroque do cursor até o fim da linha, já em inserção:      {{4}}",
            blanks: [
              { accept: ["dd", ":d", "Vd", "Vx"] },
              { accept: ["u", ":u", ":undo"] },
              { accept: ["yyp", "Yp", "yyP", "YP", ":t.", "Vyp"] },
              { accept: ["c$", "C"] },
            ],
            hints: [
              "Verbo repetido vale para a linha inteira: apagar é `d`, copiar é `y`.",
              "Desfazer é uma tecla só, a primeira letra de undo. Duplicar é copiar a linha e colar.",
              "Na última, o verbo é o que apaga e já deixa você escrevendo, e o alvo é o fim da linha.",
            ],
            explain:
              "A segunda linha é a que mais vale guardar: um `dd` errado se conserta com uma tecla, desde que você ainda não tenha saído do arquivo. Até depois de um `:w` o `u` funciona, e aí é preciso gravar de novo.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "cinco-teclas-depois",
            kind: "prever",
            level: "pratica",
            title: "Como ficou o arquivo?",
            prompt:
              "Este arquivo está aberto no Vim, com o cursor na primeira linha. Alguém digita as teclas abaixo e grava. Escreva o arquivo inteiro como ele ficou.",
            lang: "texto",
            code: "porta = 80\nservidor = antigo.local\nservidor = antigo.local\ndebug = on\n\nTeclas, uma ação por linha:\n2G\ndd\nj\n0\n2w\ncw\noff    (digitado)\nEsc",
            accept: ["porta = 80\nservidor = antigo.local\ndebug = off"],
            hints: [
              "`2G` vai à segunda linha, e `dd` tira ela. O cursor cai na linha que subiu.",
              "`j` desce para `debug`. `0` e `2w` param no valor, e `cw` troca essa palavra pelo que vier.",
            ],
            explain:
              "São dois consertos em pouco mais de dez teclas, sem tocar no resto. Compare com o que aconteceria se a pessoa esquecesse o `Esc`: a próxima ordem viraria texto no meio do arquivo.",
          },
        },
      ],
    },
    {
      id: "trocar-em-todo-lugar",
      title: "Trocar em todo lugar, conferindo",
      covers: ["lx-editor-de-texto--buscar-e-substituir"],
      blocks: [
        {
          k: "texto",
          text: "`/banco` e Enter leva à próxima vez que a palavra aparece. `n` vai para a seguinte, `N` volta. Para trocar, o comando é mais longo, e cada pedaço dele muda o alcance:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Substituir no Vim",
          code: ":%s/antigo.local/banco.local/gc",
          notes: [
            {
              from: 1,
              text: "`%` é o arquivo todo; sem ele, só a linha do cursor. O `s` é a troca, com o que sai e o que entra separados por barras. `g` pega todas as vezes em cada linha; sem ele, só a primeira. `c` para em cada uma e pergunta: `y` troca, `n` pula, `q` encerra.",
            },
          ],
        },
        {
          k: "texto",
          text: "No lugar do `%` cabe um intervalo: `:10,14s/on/off/` mexe só nas linhas 10 a 14. E `^` representa o começo da linha, o que dá um jeito rápido de comentar um bloco: `:10,14s/^/# /`. Para tirar o comentário, `:10,14s/^# //` troca por nada.",
        },
        {
          k: "texto",
          text: "O que está entre as barras é um trecho de texto, e o Vim não sabe onde uma palavra começa. Se o trecho aparecer dentro de outro, ele troca também. Para números curtos isso é um perigo de verdade.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "troca-cega",
            kind: "prever",
            level: "pratica",
            title: "A troca cega",
            prompt:
              "A porta do site vai de 80 para 8080. Alguém roda `:%s/80/8080/g`, sem o `c`. Como ficam as três linhas?",
            lang: "texto",
            code: "porta = 80\nlimite = 1800\nadmin = 8080\n\n:%s/80/8080/g",
            accept: ["porta = 8080\nlimite = 180800\nadmin = 80808080"],
            hints: [
              "Procure `80` dentro de cada número, da esquerda para a direita, e troque o pedaço.",
              "Em `1800`, o `80` está no meio: sobra `1` antes e `0` depois. Em `8080` há dois.",
            ],
            explain:
              "Uma linha certa e duas quebradas, sem nenhum erro na tela. Com `gc` você teria respondido `n` duas vezes. Outra saída é cercar a palavra: `:%s/\\<80\\>/8080/g` só pega o `80` sozinho, porque `\\<` e `\\>` marcam começo e fim de palavra.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "monte-a-substituicao",
            kind: "lacunas",
            level: "pratica",
            title: "Monte a substituição",
            prompt:
              "O servidor de e-mail mudou de `smtp.antigo` para `smtp.novo`. Complete os três comandos:\n- o primeiro troca no arquivo inteiro, todas as vezes, perguntando uma a uma;\n- o segundo troca só na linha em que o cursor está, todas as vezes, sem perguntar;\n- o terceiro põe `# ` no começo das linhas 30 a 34.",
            lang: "texto",
            template:
              ":{{1}}s/smtp.antigo/{{2}}/{{3}}\n\n:s/smtp.antigo/smtp.novo/{{4}}\n\n:{{5}}s/^/# /",
            blanks: [
              { accept: ["%", "1,$"] },
              { accept: ["smtp.novo"] },
              { accept: ["gc", "cg"] },
              { accept: ["g"] },
              { accept: ["30,34"] },
            ],
            hints: [
              "O que vem antes do `s` escolhe as linhas. O que vem depois da última barra são os ajustes.",
              "Todas as vezes na linha é `g`; perguntar é `c`. Um intervalo de linhas se escreve com vírgula.",
            ],
            explain:
              "`g` e `%` parecem a mesma coisa e não são: `%` escolhe as linhas, `g` escolhe quantas vezes dentro de cada linha. Esquecer o `g` é o erro que passa despercebido, porque a maioria das linhas só tem uma ocorrência.",
          },
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Confira com `diff`, não com os olhos",
          text: "Antes de abrir, `cp -a site.conf site.conf.antes`. Depois de gravar, `diff -u site.conf.antes site.conf` mostra só as linhas que mudaram. Se aparecer uma linha que você não esperava, é ela.",
        },
      ],
    },
    {
      id: "gravar-sair-recuperar",
      title: "Gravar, sair e o arquivo `.swp`",
      covers: ["lx-editor-de-texto--salvar-sair-e-recuperar"],
      blocks: [
        {
          k: "tabela",
          caption: "As saídas",
          head: ["Digite", "Acontece"],
          rows: [
            ["`:w`", "Grava e continua aberto"],
            ["`:q`", "Sai, se não houver nada por gravar"],
            ["`:wq` ou `ZZ`", "Grava e sai"],
            ["`:q!`", "Sai e descarta o que não foi gravado"],
            ["`:w copia.conf`", "Grava com outro nome e deixa o original em paz"],
          ],
        },
        {
          k: "texto",
          text: "O que já foi gravado com `:w` está no disco, e o `:q!` não traz de volta. Ele descarta só o que veio depois da última gravação.",
        },
        {
          k: "texto",
          text: "Se o arquivo pertence ao `root`, o Vim abre só para leitura e se recusa a gravar. Saia com `:q!` e refaça com `sudoedit arquivo`, também escrito `sudo -e arquivo`: ele abre uma cópia com a sua conta e grava no lugar certo quando você sai. Se já digitou muito, `:w ~/site.novo` salva o trabalho na sua casa antes.",
        },
        {
          k: "texto",
          text: "Enquanto você edita, o Vim anota as mudanças num arquivo oculto ao lado, `.site.conf.swp`. Na saída normal ele some. Quando você abre e o encontra lá, das duas uma: outra pessoa está com o arquivo aberto agora, ou a sessão anterior morreu no meio, por exemplo porque a conexão caiu.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O aviso, resumido",
          code: 'E325: ATTENTION\nFound a swap file by the name ".site.conf.swp"\n          owned by: bia   dated: Tue Mar 10 14:20:11 2026\n         file name: /etc/loja/site.conf\n          modified: YES\n        process ID: 2210 (STILL RUNNING)\nWhile opening file "site.conf"\n\n[O]pen Read-Only, (E)dit anyway, (R)ecover, (Q)uit, (A)bort:',
          notes: [
            { from: 3, text: "Quem abriu, e quando mexeu pela última vez." },
            { from: 5, text: "Há mudança que não foi gravada." },
            {
              from: 6,
              text: "`STILL RUNNING`: o processo está vivo. É a linha que decide. Sem essas palavras, a sessão morreu.",
            },
          ],
        },
        {
          k: "texto",
          text: "Com o processo vivo, saia com `q` e fale com a pessoa: se os dois gravarem, vale o último, e o trabalho do outro some sem aviso. Com a sessão morta, recupere. O Vim grava o `.swp` quando você para de digitar por uns quatro segundos, então o normal é perder só o finzinho.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "recupere-a-edicao",
            kind: "ordenar",
            level: "pratica",
            title: "A conexão caiu no meio da edição",
            prompt:
              "Você reconecta, abre `site.conf` e recebe o aviso `E325`, sem `STILL RUNNING` no processo. Ponha os passos na ordem que recupera o texto sem arriscar o original.",
            items: [
              "Ler o aviso e confirmar que o processo citado não existe mais",
              "Sair com `q` e abrir de novo com `vim -r site.conf`",
              "Gravar o que voltou com outro nome: `:w recuperado.conf`",
              "Sair e comparar: `diff -u site.conf recuperado.conf`",
              "Aproveitar as linhas boas no `site.conf` de verdade",
              "Apagar o `.site.conf.swp`",
            ],
            hints: [
              "O `.swp` é a única cópia do que você tinha digitado. Quando ele deixa de fazer falta?",
              "Você só compara depois de gravar com outro nome, e só apaga depois de aproveitar.",
            ],
            explain:
              "Se você apagar o `.swp` primeiro, o aviso some e o texto também. E se ele ficar para trás no fim, o aviso volta toda vez que alguém abrir o arquivo, até que uma pessoa cansada responda qualquer coisa.",
          },
        },
      ],
    },
    {
      id: "nano-e-padrao",
      title: "O nano, e quem abre o editor por você",
      covers: ["lx-editor-de-texto--nano", "lx-editor-de-texto--editor-padrao"],
      blocks: [
        {
          k: "texto",
          text: "O nano não tem modos: abriu, digitou, apareceu. Os comandos ficam no rodapé, e `^` quer dizer `Ctrl`. Muita gente mexe em servidor a vida inteira com ele, e não há vergonha nenhuma nisso. Aprenda o Vim assim mesmo, para o dia em que o nano não estiver instalado.",
        },
        {
          k: "tabela",
          caption: "O que você usa todo dia no nano",
          head: ["Tecla", "Faz"],
          rows: [
            ["`Ctrl+O`", "Grava. Ele mostra o nome do arquivo e espera o Enter"],
            ["`Ctrl+X`", "Sai. Se há mudança, pergunta: `Y` grava, `N` descarta"],
            ["`Ctrl+W`", "Busca"],
            [
              "`Ctrl+K` e `Ctrl+U`",
              "Recorta a linha e cola. Vários `Ctrl+K` seguidos juntam as linhas",
            ],
          ],
        },
        {
          k: "texto",
          text: "`nano -l` mostra os números das linhas, e `nano +12 site.conf` abre na linha 12. `nano -B` guarda a versão anterior em `site.conf~` quando você grava. Essa cópia atrapalha em pasta onde o programa lê todos os arquivos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "conserte-no-nano",
            kind: "terminal",
            level: "pratica",
            title: "Conserte a configuração",
            prompt:
              "Abra `nano ~/loja/site.conf` e deixe o arquivo assim:\n- a porta do site é 8080;\n- `manutencao` aparece uma vez só, com o valor `nao`;\n- o cache está ligado: a linha `cache = 300` vale, sem o `#`;\n- a seção `[log]`, com as duas linhas dela, passa para o fim do arquivo;\n- a seção `[banco]` e o nome da loja continuam iguais.\nGrave com `Ctrl+O` e saia com `Ctrl+X`.",
            setup: { files: { "/home/ana/loja/site.conf": SITE } },
            goals: [
              {
                name: "A porta do site é 8080",
                check:
                  '[ "$(sed -n "/^\\[site\\]/,/^\\[banco\\]/p" /home/ana/loja/site.conf | grep "^ *porta" | tr -d " ")" = porta=8080 ]',
                hint: "Há duas portas no arquivo. A do site fica logo abaixo de `[site]`.",
              },
              {
                name: "`manutencao` aparece uma vez, com `nao`",
                check:
                  '[ "$(grep "^[# ]*manutencao" /home/ana/loja/site.conf | tr -d " ")" = manutencao=nao ] || [ "$(grep "^[# ]*manutencao" /home/ana/loja/site.conf | tr -d " ")" = manutencao=não ]',
                hint: "`Ctrl+K` apaga a linha em que o cursor está. Uma das duas sobra, com o valor trocado.",
              },
              {
                name: "A linha do cache vale",
                check: '[ "$(grep cache /home/ana/loja/site.conf | tr -d " ")" = cache=300 ]',
                hint: "O `#` no começo transforma a linha em comentário. Tire o `#` e o espaço depois dele.",
              },
              {
                name: "`[log]` é a última seção, com as duas linhas",
                check:
                  '[ "$(grep "^\\[" /home/ana/loja/site.conf | tr "\\n" " ")" = "[site] [banco] [log] " ] && [ "$(sed -n "/^\\[log\\]/,\\$p" /home/ana/loja/site.conf | grep -v "^ *$" | tr -d " ")" = "$(printf "[log]\\narquivo=/var/log/loja/acesso.log\\nnivel=aviso")" ]',
                hint: "Ponha o cursor em `[log]`, aperte `Ctrl+K` três vezes seguidas, desça ao fim do arquivo e use `Ctrl+U`.",
              },
              {
                name: "O banco e o nome da loja não mudaram",
                check:
                  '[ "$(sed -n "/^\\[banco\\]/,/^\\[log\\]/p" /home/ana/loja/site.conf | grep = | tr -d " ")" = "$(printf "servidor=127.0.0.1\\nporta=5432\\nlimite=80")" ] && grep -qxF "nome = Loja da Praça" /home/ana/loja/site.conf',
                hint: "Compare a seção `[banco]` com o começo: servidor 127.0.0.1, porta 5432, limite 80.",
              },
            ],
            solution: [
              "cat > ~/loja/site.conf <<'FIM'",
              "# configuração da loja",
              "[site]",
              "porta = 8080",
              "nome = Loja da Praça",
              "cache = 300",
              "manutencao = nao",
              "",
              "[banco]",
              "servidor = 127.0.0.1",
              "porta = 5432",
              "limite = 80",
              "",
              "[log]",
              "arquivo = /var/log/loja/acesso.log",
              "nivel = aviso",
              "FIM",
            ],
            hints: [
              "Faça uma mudança por vez. O `Ctrl+W` busca `[log]` e leva o cursor até lá.",
              "`limite = 80` não é porta. Trocar todo `80` do arquivo quebraria o banco.",
              "Para mover: três `Ctrl+K` seguidos em `[log]`, cursor na última linha, `Ctrl+U`.",
            ],
            explain:
              "A solução mostra o arquivo pronto, escrito de uma vez, porque ela não tem como apertar teclas. O caminho esperado é o editor. No Vim, as mesmas mudanças seriam `cw` na porta, `dd` na linha repetida, `x` no `#` e `3dd` com `p` para levar a seção.",
          },
        },
        {
          k: "texto",
          text: "Muitas vezes quem abre o editor é outro programa. `crontab -e`, `git commit` e `sudoedit` olham duas variáveis de ambiente, nesta ordem: `VISUAL` e depois `EDITOR`. A primeira que existir decide. O `git` ainda olha antes o próprio ajuste, `core.editor`, e o `sudoedit`, a variável `SUDO_EDITOR`. `VISUAL` e `EDITOR` se definem no `~/.bashrc`, que o Bash lê a cada terminal novo: `export EDITOR=nano`.",
        },
        {
          k: "texto",
          text: "O `sudo visudo` costuma ignorar essas variáveis, porque o `sudo` limpa o ambiente antes de rodar o comando. No Debian e no Ubuntu, ele abre o que estiver escolhido em `sudo update-alternatives --config editor`, um menu com os editores instalados.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-editor-que-insiste",
            kind: "terminal",
            level: "pratica",
            title: "O editor que insiste",
            prompt:
              "A ana pôs `export EDITOR=nano` no `~/.bashrc`, e no servidor dela o `crontab -e` continua abrindo o Vim. Leia o arquivo, descubra o motivo e corrija para que toda sessão nova escolha o nano. Os outros ajustes dela ficam como estão.\nO Vim não roda nesta página, então confira pelas variáveis: saia com `exit`, aperte Enter para entrar de novo e rode `printenv VISUAL EDITOR`. Chamar `bash` dentro do terminal não serve de teste, porque ele herda as variáveis da sessão antiga.",
            setup: {
              files: {
                "/home/ana/.bashrc":
                  "# ajustes da ana\nHISTSIZE=5000\nexport EDITOR=nano\nalias ll='ls -alF'\n\n# trazido da máquina antiga\nexport VISUAL=vim\n",
              },
            },
            goals: [
              {
                name: "Toda sessão nova escolhe o nano",
                check:
                  "HOME=/home/ana runuser -u ana -- bash -ic 'printenv VISUAL || printenv EDITOR' 2>/dev/null | grep -Eqx '(/usr/bin/|/bin/)?nano'",
                hint: "Mudar a variável só no terminal aberto não dura. E qual das duas é consultada primeiro? Se você já corrigiu e o `printenv` ainda mostra `vim`, saia com `exit` e entre de novo.",
              },
              {
                name: "Os outros ajustes continuam no `~/.bashrc`",
                check:
                  "grep -qxF HISTSIZE=5000 /home/ana/.bashrc && grep -qF 'alias ll=' /home/ana/.bashrc",
                hint: "Com um `>` só, o `echo` apaga o arquivo antes de escrever. Reinicie o exercício e use `>>` ou o nano.",
              },
            ],
            solution: ["cat ~/.bashrc", "echo 'export VISUAL=nano' >> ~/.bashrc"],
            hints: [
              "`cat ~/.bashrc` mostra o arquivo inteiro. As duas últimas linhas vieram da máquina antiga.",
              "`VISUAL` ganha de `EDITOR`. Troque o valor dela, ou apague a linha, com `nano ~/.bashrc`.",
            ],
            explain:
              "Quando a mesma variável é definida duas vezes no arquivo, vale a última, e por isso acrescentar uma linha no fim também resolve. Apagar a linha antiga deixa menos dúvida para quem ler depois. A sessão que já estava aberta continua com `vim`: o arquivo só é lido quando um terminal começa.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "uma-sessao-inteira-de-vim",
    kind: "prever",
    level: "desafio",
    title: "O que ficou no disco?",
    prompt:
      "Acompanhe uma sessão inteira. O arquivo está aberto com o cursor na primeira linha, e cada linha da lista é uma ação. Escreva o conteúdo de `loja.conf` no disco depois da última. Cuidado com o fim: nem tudo o que apareceu na tela foi gravado.",
    lang: "texto",
    code: "[loja]\nporta = 80\nhost = antigo.local\nbanco = antigo.local\ndebug = on\ndebug = on\nlog = /tmp/loja.log\n#cache = 300\n\nAções:\n5G\ndd\n:%s/antigo/novo/g    e Enter\n2G\nA80                  e Esc\n5G\n0 2w cw off          e Esc\nG\n0 x\nk\ndd\np\n:w                   e Enter\ngg\ndd\n:q!                  e Enter",
    accept: [
      "[loja]\nporta = 8080\nhost = novo.local\nbanco = novo.local\ndebug = off\ncache = 300\nlog = /tmp/loja.log",
    ],
    hints: [
      "Reescreva o arquivo a cada ação que muda algo: `dd`, a substituição, `A`, `cw`, `x`, `dd` com `p`.",
      "Depois do primeiro `dd` há sete linhas, então `G` cai em `#cache`, e `k` sobe para `log`. O `dd` seguido de `p` põe essa linha embaixo da outra.",
      "O último `dd` veio depois do `:w`. O `:q!` joga fora só o que não foi gravado.",
    ],
    explain:
      "O arquivo termina com sete linhas, e `[loja]` continua lá: ela sumiu da tela, mas nunca do disco. Repare também no `:%s/antigo/novo/g`, que pegou duas linhas que você talvez trocasse uma a uma. Repita esta sessão no Vim do seu laboratório e compare com `diff`.",
  },
  recap: [
    "No modo normal, tecla é ordem. `i` escreve, `Esc` volta, `u` desfaz e `:q!` sai sem gravar.",
    "`118G` vai à linha do erro. Verbo mais movimento edita: `dw`, `c$`, `yy`, `dd`.",
    "`:%s/a/b/gc` troca no arquivo todo e pergunta a cada vez. Sem o `%`, só a linha do cursor.",
    "Aviso de `.swp` com `STILL RUNNING` é outra pessoa editando; sem isso, é uma sessão que morreu e se recupera com `vim -r`.",
    "No nano, `Ctrl+O` grava e `Ctrl+X` sai. `VISUAL` ganha de `EDITOR` na escolha do editor que abre sozinho.",
  ],
};
