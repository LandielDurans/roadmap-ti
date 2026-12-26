import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const LX_FASE_02: Topic[] = [
  defineTopic("lx-fluxos-pipes-e-filtros", {
    summary:
      "Ligar programas pequenos para responder perguntas grandes: entrada, saída e erro, redirecionamento, pipe, os filtros de texto do dia a dia e o `xargs`.",
    why: "Quais endereços mais bateram no servidor hoje? Quantos erros por hora? No Linux isso se responde em uma linha, juntando `cut`, `sort` e `uniq`, sem abrir planilha nem escrever programa. A mesma base explica armadilhas que custam caro: o arquivo que ficou vazio porque foi lido e gravado no mesmo comando e o erro que sumiu porque ninguém guardou a saída certa.",
    subtopics: [
      {
        id: "lx-fluxos-pipes-e-filtros--entrada-saida-e-erro",
        text: "Todo programa nasce com três canais: 0 entrada, 1 saída e 2 erro. `>` cria ou zera o arquivo, `>>` acrescenta, `2>` guarda o erro e `<` alimenta a entrada. O shell zera o arquivo antes de o programa começar, por isso `sort lista > lista` termina vazio",
      },
      {
        id: "lx-fluxos-pipes-e-filtros--juntar-saida-e-erro",
        text: "Juntar os dois canais: em `cmd > tudo.log 2>&1` a ordem importa, porque `2>&1` copia o destino que a saída tem naquele instante. Invertido, o erro continua na tela. `/dev/null` descarta; descartar o erro para esconder um problema é o mau uso clássico",
      },
      {
        id: "lx-fluxos-pipes-e-filtros--pipe-e-tee",
        text: "Pipe: `|` liga a saída de um à entrada do outro, com todos rodando ao mesmo tempo e sem arquivo temporário. O erro não passa por ele, e o status é o do último comando. `tee` grava uma cópia no meio do caminho sem interromper a corrente",
      },
      {
        id: "lx-fluxos-pipes-e-filtros--here-doc",
        text: "Texto direto na entrada: `cat > app.conf <<'EOF'` grava várias linhas até achar `EOF`. Com o marcador entre aspas nada é trocado; sem aspas, `$HOME` vira o valor. `<<<` passa uma linha só, no Bash",
      },
      {
        id: "lx-fluxos-pipes-e-filtros--ver-sem-abrir-tudo",
        text: "Olhar arquivo grande: `less` navega e busca com `/`, `head` e `tail -n 50` mostram as pontas, `nl` numera e `zcat` lê compactado. `tail -f` segue o arquivo aberto e `tail -F` segue o nome, então continua depois da rotação do log",
      },
      {
        id: "lx-fluxos-pipes-e-filtros--ordenar-e-contar",
        text: "O trio da contagem: `sort | uniq -c | sort -rn | head`. `uniq` só junta linhas vizinhas, por isso precisa do `sort` antes. `-n` ordena número, `-h` entende 2K e 1G, `-k2,2` escolhe a coluna, `-u` tira repetidos e `wc -l` conta linhas",
      },
      {
        id: "lx-fluxos-pipes-e-filtros--recortar-e-colar",
        text: "Recortar e colar: `cut -d: -f1,7 /etc/passwd` tira colunas, `tr` troca ou apaga caracteres, `paste -sd,` junta linhas e `split -l 1000` divide. Para `cut`, dois espaços seguidos são um campo vazio: passe antes por `tr -s ' '` ou use `awk`",
      },
      {
        id: "lx-fluxos-pipes-e-filtros--ver-os-bytes",
        text: "Quando o texto parece certo e não é: `cat -A` e `od -c` mostram tab, espaço no fim e o `\\r` que vem do Windows. `tr -d '\\r'` limpa. Para saber se dois arquivos são iguais byte a byte, `cmp` ou `sha256sum`",
      },
      {
        id: "lx-fluxos-pipes-e-filtros--xargs",
        text: "`xargs` transforma linhas da entrada em argumentos, para programas que não leem a entrada. Ele quebra em espaço e aspas, então use `find -print0 | xargs -0`. `-n1` manda um por vez, `-P4` roda quatro juntos, `-r` não executa se nada chegou e `echo` na frente ensaia",
      },
    ],
    tools: [
      "`cat`, `less`, `head`, `tail` e `nl`",
      "`sort`, `uniq`, `wc`, `cut`, `tr`, `paste` e `split`",
      "`tee` e `xargs`",
      "`od` e `cat -A`",
    ],
    resources: [
      {
        kind: "curso",
        title: "LPI: processar fluxos de texto com filtros (objetivo 103.2)",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/103/103.2/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "LPI: fluxos, pipes e redirecionamento (objetivo 103.4)",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/103/103.4/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "sort: chaves, tipos de ordenação e estabilidade",
        url: "https://man7.org/linux/man-pages/man1/sort.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "xargs: montar comandos a partir da entrada",
        url: "https://man7.org/linux/man-pages/man1/xargs.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do Bash: seção REDIRECTION",
        url: "https://man7.org/linux/man-pages/man1/bash.1.html",
        free: true,
        lang: "en",
        note: "Explica a ordem de `2>&1` com exemplo.",
      },
    ],
    ai: {
      strategy:
        "Monte a corrente você mesmo, um estágio por vez, olhando a saída de cada um. Use a IA para revisar a linha pronta: onde o `sort` faltou, que caso especial quebra, qual estágio sobra. Dê sempre cinco linhas de amostra com nomes e endereços trocados; sem amostra ela adivinha a coluna.",
      prompt:
        "Revise uma corrente de comandos que escrevi para responder uma pergunta sobre um arquivo de texto.\n\nPergunta que quero responder: [ex.: os 10 endereços com mais erros 500]\nAmostra do arquivo, com dados trocados (5 a 10 linhas):\n```text\n[cole aqui]\n```\nMinha linha:\n```bash\n[cole aqui]\n```\nResultado que saiu e o que eu esperava: [ ]\n\nTarefa:\n1. Mostre o que sai de cada estágio para essa amostra, um por um.\n2. Aponte o primeiro estágio em que o resultado se afasta do que eu quero.\n3. Corrija mudando o mínimo e explique a troca.\n4. Diga duas linhas de entrada que quebrariam a versão corrigida (campo vazio, espaço duplo, acento, linha sem fim) e como eu testaria.\n\nRegras: use só ferramentas comuns nas duas famílias, Debian e Red Hat. Se `awk` resolver melhor, diga por quê, mas primeiro conserte a minha versão.",
    },
    challenge:
      'Fabrique um log de treino com 50 mil linhas no formato data, hora, endereço, método, caminho, status e bytes: `for i in $(seq 50000); do echo "2025-01-10 $((RANDOM%24)):00 10.0.0.$((RANDOM%20)) GET /p$((RANDOM%9)) $((RANDOM%4*100+200)) $RANDOM"; done > acesso.log`. O laço você aprende mais adiante; aqui ele só cria os dados. Responda com uma linha para cada: os 10 endereços mais frequentes, quantos status diferentes existem e quantas vezes cada um aparece, o caminho com mais erros 500, a quantidade de requisições por hora e as 5 maiores respostas. Salve a saída boa e a de erro em arquivos separados. Entregue as linhas comentadas estágio por estágio e uma conferência manual de pelo menos uma resposta em uma amostra de 20 linhas.',
    mastery: [
      "Separa saída e erro em arquivos diferentes e explica a ordem de `2>&1`.",
      "Monta uma contagem dos mais frequentes sem consultar e justifica o primeiro `sort`.",
      "Acha um `\\r` ou espaço invisível que faz a comparação falhar.",
      "Processa nomes de arquivo com espaço sem quebrar a lista.",
    ],
    selfCheck: [
      {
        question:
          "`sort nomes.txt > nomes.txt` deixou o arquivo vazio. O que aconteceu e qual é a forma certa?",
        answer:
          "O shell abre o destino do `>` e o zera antes de iniciar o `sort`, que então lê um arquivo vazio. Grave em outro nome e renomeie depois, ou use `sort -o nomes.txt nomes.txt`, que lê tudo antes de gravar. `set -o noclobber` faz o Bash recusar `>` sobre arquivo existente.",
      },
      {
        question: "Por que `uniq -c` mostrou a mesma palavra em duas linhas?",
        answer:
          "Porque ele só compara cada linha com a anterior. Se as repetições estão separadas, cada bloco é contado à parte. Passe antes por `sort`. Se mesmo ordenado aparecem duas linhas que parecem iguais, há diferença invisível: espaço no fim, tab ou `\\r`. `cat -A` mostra.",
      },
      {
        question: "Rodei `make 2>&1 > build.log` e os erros apareceram na tela. Por quê?",
        answer:
          "Os redirecionamentos são feitos da esquerda para a direita. Quando `2>&1` foi lido, a saída ainda apontava para o terminal, e o erro foi copiado para lá. Só depois a saída foi para o arquivo. A ordem certa é `make > build.log 2>&1`.",
      },
    ],
  }),

  defineTopic("lx-busca-e-regex", {
    summary:
      "Achar a linha com `grep`, achar o arquivo com `find` e escrever expressões regulares que pegam o que você quer e deixam passar o que não quer.",
    why: "O erro está em algum lugar de 40 arquivos de log; a configuração que muda a porta está em algum arquivo de `/etc`. Buscar bem é o que mais economiza tempo na administração. Uma expressão frouxa engana dos dois jeitos: traz ruído ou esconde a linha que importava. E `find` com `-delete` no lugar errado já apagou muita coisa, então a ordem dos testes precisa virar hábito.",
    subtopics: [
      {
        id: "lx-busca-e-regex--grep-no-dia-a-dia",
        text: "Opções do `grep` que resolvem o dia: `-i` ignora maiúsculas, `-v` inverte, `-c` conta linhas, `-n` numera, `-r` desce pastas, `-l` mostra só o nome do arquivo, `-w` exige palavra inteira, `-C 3` traz contexto e `-F` procura texto literal. Status 0 achou, 1 não achou, 2 deu erro",
      },
      {
        id: "lx-busca-e-regex--ancoras-e-classes",
        text: "Âncoras e classes: `^` é começo, `$` é fim, `.` é qualquer caractere, `[abc]` um da lista e `[^#]` qualquer um menos `#`. `[[:digit:]]` é portátil; `\\d` não vale no `grep` comum. Para um ponto de verdade, `\\.`",
      },
      {
        id: "lx-busca-e-regex--repeticao-e-grupos",
        text: 'Repetição, grupo e alternativa: `*`, `+`, `?`, `{2,4}`, `( )` e `|`. No `grep` básico, `+`, `{`, `(` e `|` são letras comuns; com `grep -E` viram operadores. A repetição pega o maior trecho possível, e `[^"]*` a segura até a próxima aspa',
      },
      {
        id: "lx-busca-e-regex--regex-nao-e-curinga",
        text: "Curinga e regex se parecem e não são iguais: `*` no shell é qualquer texto; na regex repete o item anterior, e `erro*` casa com `err`. Regex vai entre aspas simples, senão o shell mexe nela antes do `grep`",
      },
      {
        id: "lx-busca-e-regex--testar-a-expressao",
        text: "Testar a expressão antes de confiar: uma lista de linhas que devem casar e outra que não devem. `grep -o` mostra só o trecho que casou. `[0-9]{1,3}(\\.[0-9]{1,3}){3}` acha algo com cara de IPv4 e também aceita `999.1.1.1`: às vezes serve, desde que você saiba",
      },
      {
        id: "lx-busca-e-regex--find-por-criterio",
        text: "`find` por critério: `-iname '*.log'`, `-type f`, `-size +100M`, `-user ana`, `-mmin -30`, `-newermt '2025-01-10'`. `-mtime +7` ignora a fração do dia e quer dizer pelo menos oito dias. Para `ou`, agrupe com `\\( -name a -o -name b \\)`",
      },
      {
        id: "lx-busca-e-regex--find-limitar-o-alcance",
        text: "Limitar o alcance: `-maxdepth 2` corta a profundidade, `-xdev` não atravessa para outro sistema de arquivos e `-path ./node_modules -prune -o -print` pula uma pasta. Em `/`, sem `-xdev`, a busca entra em `/proc` e em disco de rede",
      },
      {
        id: "lx-busca-e-regex--find-e-acao",
        text: "Agir sobre o resultado: primeiro só listar, depois `-exec chmod 640 {} +`, que junta vários por chamada, ou `-ok`, que pergunta. `-delete` vai sempre no fim: a expressão é lida em ordem, e no começo ele apaga tudo a partir da pasta inicial",
      },
      {
        id: "lx-busca-e-regex--locate-e-companhia",
        text: "Buscar só pelo nome: `locate nginx.conf` consulta um índice e responde na hora, mas não vê o que foi criado depois do último `updatedb`. `whereis` acha programa, manual e fonte; `type` diz o que o shell executaria. O `find` lê o disco agora, e por isso demora",
      },
    ],
    tools: [
      "`grep` e `grep -E`",
      "`find`",
      "`plocate`, `updatedb` e `whereis`",
      "Um arquivo de casos para testar cada expressão",
    ],
    resources: [
      {
        kind: "curso",
        title: "LPI: expressões regulares em arquivos de texto (objetivo 103.7)",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/103/103.7/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "grep: opções e sintaxe das expressões",
        url: "https://man7.org/linux/man-pages/man1/grep.1.html",
        free: true,
        lang: "en",
        note: "A seção sobre expressões básicas e estendidas resolve a maior confusão.",
      },
      {
        kind: "documentacao",
        title: "find: testes, ações e exemplos",
        url: "https://man7.org/linux/man-pages/man1/find.1.html",
        free: true,
        lang: "en",
        note: "Vá direto à seção EXAMPLES.",
      },
      {
        kind: "norma",
        title: "POSIX: expressões regulares",
        url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap09.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Rocky Linux: expressões regulares e curingas",
        url: "https://docs.rockylinux.org/books/sed_awk_grep/1_regular_expressions_vs_wildcards/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Expressão regular é onde a IA mais impressiona e mais erra calada. Dê exemplos que devem casar e que não devem, e exija que ela preencha a tabela. Depois rode você mesmo com `grep -E` contra o arquivo de casos. Diga qual ferramenta vai usar: expressão feita para JavaScript ou Python pode não funcionar no `grep`.",
      prompt:
        'Me ajude a escrever e testar uma expressão regular para usar com `grep -E` no Linux.\n\nO que quero encontrar: [em uma frase]\nArquivo e formato da linha: [ ]\nLinhas que DEVEM casar:\n```text\n[pelo menos 4]\n```\nLinhas que NÃO devem casar, incluindo as parecidas:\n```text\n[pelo menos 4]\n```\nMinha tentativa: `[cole ou escreva "nenhuma"]`\n\nTarefa:\n1. Se eu tentei, explique a minha expressão parte por parte e mostre o primeiro ponto em que ela falha.\n2. Proponha a versão mais simples que passa em todos os casos.\n3. Monte uma tabela com cada linha, o resultado esperado e o trecho que casa.\n4. Acrescente 3 casos de borda que eu não pensei e diga o que acontece com eles.\n\nRegras: sintaxe POSIX estendida, sem `\\d`, `\\s` nem lookahead. Se uma ferramenta como `awk` for mais adequada, diga, mas entregue a expressão mesmo assim.',
    },
    challenge:
      "Prepare um arquivo de casos com 20 linhas, metade para casar e metade para enganar, e escreva três expressões: endereço IPv4 aproximado, linha de configuração ativa (nem vazia, nem comentada) e horário entre 08:00 e 17:59. Mostre com `grep -Eo` que passam. Depois, com `find`, liste em uma pasta de treino os arquivos maiores que 1 MB com mais de 30 dias, escreva a lista em um arquivo, revise e só então apague, provando que nada fora da lista sumiu. Use `touch -d` e `dd` para criar os arquivos antigos e grandes. Entregue os casos, as linhas usadas e a contagem antes e depois.",
    mastery: [
      "Mostra só as linhas ativas de um arquivo de configuração com uma expressão.",
      "Diz por que uma expressão casa com algo inesperado e a corrige com um caso de teste novo.",
      "Combina nome, data e tamanho no `find` e lista antes de agir.",
      "Escolhe entre `find`, `locate` e `grep -r` conforme a pergunta.",
    ],
    selfCheck: [
      {
        question:
          "`grep 192.168.1.1 acesso.log` trouxe também `192.168.1.10` e `192a168b1c1`. Por quê?",
        answer:
          "O ponto casa com qualquer caractere, e nada limita o fim do número. Para texto literal use `grep -F`, que resolve os pontos, junto de `-w`, que exige fronteira de palavra e exclui o `.10`. A versão em regex é `grep -E '(^|[^0-9])192\\.168\\.1\\.1([^0-9]|$)'`.",
      },
      {
        question: "Qual é o perigo de `find . -delete -name '*.tmp'`?",
        answer:
          "O `find` avalia a linha em ordem. `-delete` vem antes do teste de nome, então age sobre tudo a partir da pasta atual e só depois compara o nome. O certo é `find . -type f -name '*.tmp' -delete`, e antes disso rodar a mesma linha com `-print` no lugar para conferir a lista.",
      },
      {
        question:
          "Um script usa `grep -q erro log.txt || echo 'tudo certo'` e diz que está tudo certo mesmo sem o arquivo. Onde está a falha?",
        answer:
          "O `||` trata qualquer status diferente de zero como igual. `grep` devolve 1 quando não achou e 2 quando houve erro, como arquivo inexistente. O script confunde os dois. Verifique antes se o arquivo existe e pode ser lido, ou guarde o status e trate 1 e 2 em ramos separados.",
      },
    ],
  }),

  defineTopic("lx-sed-awk-e-jq", {
    summary:
      "Trocar texto em lote com `sed`, somar e filtrar colunas com `awk` e extrair campos de JSON com `jq`, sabendo quando é hora de usar outra linguagem.",
    why: "Trocar a porta em 30 arquivos, somar bytes por cliente e pegar o endereço de cada máquina na resposta de uma API são tarefas de minutos com a ferramenta certa. À mão são chatas e erradas; com um programa completo, exageradas. As três também aparecem em qualquer script de outra pessoa que você vá manter. Saber o limite delas importa tanto quanto a sintaxe: JSON lido com `grep` funciona até o dia em que o formato muda.",
    subtopics: [
      {
        id: "lx-sed-awk-e-jq--sed-substituir",
        text: "`sed 's/antigo/novo/g'` troca e escreve na saída, sem tocar no arquivo. Sem `g`, só a primeira ocorrência da linha. Outro separador evita confusão com caminho (`s|/var|/srv|`), `&` repete o que casou e `-E` com `(...)` e `\\1` reaproveita um pedaço",
      },
      {
        id: "lx-sed-awk-e-jq--sed-enderecos",
        text: "Endereço no `sed` diz em quais linhas agir: `5d`, `2,4p`, `/^#/d`, `/inicio/,/fim/p`. Com `-n` só sai o que você mandar com `p`. Trocar apenas na linha certa: `/^porta=/s/80/8080/`",
      },
      {
        id: "lx-sed-awk-e-jq--sed-no-arquivo",
        text: "Gravar com `sed -i.bak`: a cópia fica ao lado e `diff` mostra a mudança. Antes, rode sem `-i`. Ele cria outro arquivo no lugar do antigo: o inode muda e um link simbólico vira arquivo comum, a menos que você use `--follow-symlinks`",
      },
      {
        id: "lx-sed-awk-e-jq--awk-campos",
        text: "`awk` lê linha a linha e já separa em campos: `$1`, `$NF` é o último, `NR` é o número da linha, `NF` a quantidade de campos e `-F:` muda o separador. Espaços repetidos contam como um só, o que o `cut` não faz",
      },
      {
        id: "lx-sed-awk-e-jq--awk-condicao-e-soma",
        text: "Condição e ação: `awk '$9 >= 500 {n[$1]++} END {for (ip in n) print n[ip], ip}'` conta erros por endereço no log padrão do Nginx. Somar, calcular média e passar valor do shell com `-v limite=100`. A ordem do `for` não é garantida: ordene depois com `sort`",
      },
      {
        id: "lx-sed-awk-e-jq--jq-navegar",
        text: "`jq` entende JSON: `.` formata, `.maquinas[0].nome` navega, `.maquinas[]` percorre a lista e `-r` tira as aspas do texto. Campo que não existe vira `null` sem erro, então um nome digitado errado passa calado; `-e` faz o status acusar",
      },
      {
        id: "lx-sed-awk-e-jq--jq-filtrar-e-tabular",
        text: 'Filtrar e tabular: `.maquinas[] | select(.ativa) | [.nome, .ip] | @tsv` produz linhas para `sort` e `column`. `map`, `length`, `group_by` e `add` resumem. Valor do shell entra com `--arg nome "$x"`, nunca colado no meio do filtro',
      },
      {
        id: "lx-sed-awk-e-jq--quando-parar",
        text: "Quando trocar de ferramenta: CSV com vírgula dentro de aspas, HTML, YAML com hierarquia ou programa de `awk` que passou de uma tela. Aí Python, ou o leitor próprio do formato, fica menor e mais correto. JSON nunca se lê com `grep` e `cut`",
      },
    ],
    tools: [
      "`sed`",
      "`awk` (mawk por padrão no Debian, gawk na família Red Hat)",
      "`jq`, que se instala pelo repositório da distribuição",
      "`diff -u` para revisar antes de gravar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "sed: comandos e endereços",
        url: "https://man7.org/linux/man-pages/man1/sed.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "POSIX: awk, com exemplos",
        url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/awk.html",
        free: true,
        lang: "en",
        note: "O que está aqui funciona em mawk e gawk.",
      },
      {
        kind: "documentacao",
        title: "jq: tutorial oficial",
        url: "https://jqlang.org/tutorial/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "jq: manual",
        url: "https://jqlang.org/manual/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "The Missing Semester (MIT): tratamento de dados",
        url: "https://missing.csail.mit.edu/2020/data-wrangling/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA escreve `awk` e `jq` com facilidade, e o erro aparece nos dados que ela não viu. Dê uma amostra com casos ruins: campo vazio, acento, valor nulo. Peça a versão em etapas e entenda cada uma. Para troca em lote, só aceite resposta que mostre o `diff` antes de gravar.",
      prompt:
        'Preciso transformar um arquivo de texto ou JSON no terminal e quero entender cada parte da solução.\n\nFerramentas disponíveis: [saída de `awk --version` ou `awk -W version`, `jq --version`]\nEntrada, com dados trocados e incluindo linhas problemáticas:\n```text\n[cole de 5 a 15 linhas]\n```\nSaída que eu quero, para essa mesma amostra:\n```text\n[escreva à mão]\n```\nMinha tentativa: `[cole ou "nenhuma"]`\n\nTarefa:\n1. Diga qual das três ferramentas é a mais simples aqui, ou se é caso de usar Python, e por quê.\n2. Monte a solução em passos, mostrando a saída intermediária de cada um.\n3. Explique o que acontece com campo vazio, acento e registro incompleto.\n4. Se a tarefa altera arquivos, entregue primeiro a versão que só mostra o `diff`.\n\nRegras: só recursos que existem nas versões informadas; marque o que é exclusivo do GNU. Não leia JSON com `grep` nem `sed`.',
    },
    challenge:
      "Três tarefas no mesmo dia. Primeira: em uma cópia de cinco arquivos de configuração, troque o endereço do servidor só nas linhas ativas, mostre o `diff -u` e só então grave com cópia de segurança. Segunda: a partir do log de treino do tópico de fluxos, produza com `awk` uma tabela com requisições, erros e total de bytes por endereço. Terceira: transforme em JSON uma lista fictícia de dez máquinas, com nome, endereço, ativa e memória, e use `jq` para gerar uma tabela das ativas e a soma de memória. Entregue as linhas, as saídas e um caso em que você decidiu parar e usar outra linguagem, com o motivo.",
    mastery: [
      "Troca um valor só nas linhas certas de vários arquivos e mostra o `diff` antes.",
      "Soma e agrupa uma coluna com `awk` e confere o total por outro caminho.",
      "Extrai uma lista filtrada de um JSON aninhado sem usar `grep`.",
      "Diz por que uma tarefa passou do ponto e deve virar um programa.",
    ],
    selfCheck: [
      {
        question:
          "Depois de `sed -i` num arquivo que era link simbólico, a configuração original não mudou. Por quê?",
        answer:
          "`sed -i` grava um arquivo novo e o coloca no lugar do nome informado. O link foi substituído por um arquivo comum e o destino ficou intacto. Use `--follow-symlinks`, ou edite o destino, que `readlink -f` mostra. A mesma troca muda o inode, o que confunde programas que mantêm o arquivo aberto.",
      },
      {
        question: "`jq '.servidores[].nme'` devolveu várias linhas `null`. O que isso quer dizer?",
        answer:
          "Que a lista existe, mas os objetos não têm a chave `nme`: provavelmente é `nome`. O `jq` não trata chave ausente como erro. Confira os nomes com `jq '.servidores[0] | keys'` e, em script, use `-e`, que devolve status diferente de zero quando o último resultado é `null` ou falso.",
      },
      {
        question:
          "Qual a diferença entre `cut -d' ' -f2` e `awk '{print $2}'` na saída do `ls -l`?",
        answer:
          "`cut` trata cada espaço como separador, então as colunas alinhadas com vários espaços viram campos vazios. `awk`, sem `-F`, agrupa espaços e tabs seguidos e ignora os do começo. Mesmo assim, evite tirar dados de `ls`: `stat -c` ou `find -printf` dão os campos direto e não quebram com nomes estranhos.",
      },
    ],
  }),

  defineTopic("lx-ambiente-do-shell", {
    summary:
      "De onde vêm as variáveis, por que o `PATH` decide o que roda, qual arquivo cada tipo de shell lê e como o idioma muda até a ordem de uma lista.",
    why: '"Funciona no meu terminal e falha no cron" quase sempre é ambiente. O programa é o mesmo, mas o `PATH`, o idioma e as variáveis são outros. O mesmo assunto explica a configuração que só vale até fechar a janela, o arquivo com `Ã§` no lugar de `ç` e o `sort` que dá ordens diferentes em dois servidores. É pouco conteúdo e resolve muita dor.',
    subtopics: [
      {
        id: "lx-ambiente-do-shell--variavel-e-export",
        text: "Variável do shell contra variável de ambiente: só a exportada passa para os programas filhos, e passa como cópia. Por isso um script não muda o seu terminal. `export`, `unset`, `printenv` e a forma temporária `EDITOR=nano crontab -e`",
      },
      {
        id: "lx-ambiente-do-shell--path",
        text: '`PATH` é uma lista lida da esquerda para a direita, e vence o primeiro que achar. Acrescentar sem perder o resto: `export PATH="$HOME/.local/bin:$PATH"`. Nunca incluir `.`. Se você sobrescrever tudo por engano, `/usr/bin/ls` ainda funciona pelo caminho completo',
      },
      {
        id: "lx-ambiente-do-shell--arquivos-de-inicializacao",
        text: "O que o Bash lê: no login, `/etc/profile` e o primeiro que existir entre `~/.bash_profile`, `~/.bash_login` e `~/.profile`; em janela nova sem login, `~/.bashrc`; em script, nenhum deles. Debian e Red Hat diferem nos nomes, e os dois encadeiam um arquivo no outro",
      },
      {
        id: "lx-ambiente-do-shell--onde-por-cada-ajuste",
        text: "Onde pôr cada ajuste: variável sua no perfil, alias e prompt no `~/.bashrc`, regra para todos em um arquivo de `/etc/profile.d`. `source` aplica na sessão atual; prove em outra sessão antes de fechar esta. Mensagem impressa no `~/.bashrc` pode quebrar `scp` e `rsync`",
      },
      {
        id: "lx-ambiente-do-shell--alias-e-funcao",
        text: "Alias encurta um texto fixo; função recebe argumentos e decide. `type` mostra qual responde, `\\ls` ignora o alias e `unalias` remove. Alias não vale em script, então não conte com `rm` virando `rm -i` em outra máquina",
      },
      {
        id: "lx-ambiente-do-shell--idioma-e-ordenacao",
        text: "Idioma: `LANG` é o padrão, cada `LC_*` ajusta um assunto e `LC_ALL` passa por cima de todos. Em `C`, o `sort` põe `Zebra` antes de `abacaxi` e `água` no fim; em `pt_BR.UTF-8`, não. Script que compara listas fixa `LC_ALL=C`. `locale -a` mostra o que está instalado",
      },
      {
        id: "lx-ambiente-do-shell--utf-8-e-iconv",
        text: "Codificação: em UTF-8, `ç` ocupa dois bytes, e `wc -c` difere de `wc -m`. `file -i` dá um palpite e `iconv -f ISO-8859-1 -t UTF-8 velho.txt > novo.txt` converte. `Ã§` na tela é UTF-8 lido como Latin-1: converter de novo só piora",
      },
    ],
    tools: [
      "`env`, `printenv`, `export` e `source`",
      "`locale` e `localectl`",
      "`file -i`, `iconv` e `od`",
      "`type` para conferir quem responde",
    ],
    resources: [
      {
        kind: "curso",
        title: "LPI: personalizar e usar o ambiente de shell (objetivo 105.1)",
        url: "https://learning.lpi.org/pt/learning-materials/102-500/105/105.1/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "LPI: localização e internacionalização (objetivo 107.3)",
        url: "https://learning.lpi.org/pt/learning-materials/102-500/107/107.3/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Manual do Bash: seção INVOCATION",
        url: "https://man7.org/linux/man-pages/man1/bash.1.html",
        free: true,
        lang: "en",
        note: "Define a ordem de leitura dos arquivos de inicialização.",
      },
      {
        kind: "documentacao",
        title: "locale: categorias e precedência",
        url: "https://man7.org/linux/man-pages/man7/locale.7.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ArchWiki: variáveis de ambiente",
        url: "https://wiki.archlinux.org/title/Environment_variables",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Compare ambientes em vez de adivinhar: tire o `env` dos dois lados, ordene, faça o `diff` e leve só a diferença para a IA. Apague antes tudo que for chave ou senha, porque variável de ambiente é um lugar comum de segredo. Desconfie de conselho que manda pôr tudo no `~/.bashrc` sem perguntar que tipo de sessão é.",
      prompt:
        "Um comando funciona em um contexto e falha em outro no Linux. Quero achar a diferença de ambiente.\n\nDistribuição e shell: [ ]\nOnde funciona: [terminal, sessão SSH]\nOnde falha: [cron, script, serviço, outro usuário]\nComando e mensagem de erro: [ ]\nDiferença entre os dois ambientes, saída de `diff` dos `env` ordenados e SEM segredos:\n```text\n[cole aqui]\n```\n\nTarefa:\n1. Diga que tipo de shell é cada contexto (login, interativo, nenhum dos dois) e quais arquivos cada um lê.\n2. Aponte as linhas do `diff` que explicam a falha e as que são ruído.\n3. Proponha a correção no lugar certo e diga por que não em outro arquivo.\n4. Dê um teste que imita o contexto que falha, com `env -i` e o `PATH` dele, para eu reproduzir antes de corrigir.\n\nRegras: não sugira pôr segredo em arquivo de perfil. Se a mudança for no `PATH`, preserve o valor anterior.",
    },
    challenge:
      "Prove com fatos quem lê o quê. No laboratório, com ponto salvo, coloque uma variável marcadora diferente em cada arquivo de inicialização, abra os quatro casos (login por SSH, `su -`, `bash` dentro da sessão, script) e registre quais marcas apareceram, nas duas distribuições. Depois rode um script seu com `env -i PATH=/usr/bin:/bin bash script.sh` e corrija o que quebrar sem depender do seu perfil. Por fim, ordene a mesma lista de palavras com acento em `C` e em `pt_BR.UTF-8` e converta um arquivo Latin-1. Entregue a tabela de marcas, as correções e os bytes antes e depois da conversão.",
    mastery: [
      "Prevê se uma variável chega ao programa filho e demonstra.",
      "Escolhe o arquivo de inicialização certo para um ajuste e justifica.",
      "Reproduz uma falha de ambiente com `env -i` antes de corrigi-la.",
      "Converte um arquivo de codificação antiga e prova o resultado pelos bytes.",
    ],
    selfCheck: [
      {
        question:
          "Um script faz `cd /srv` e `export MODO=teste`, mas o terminal continua igual depois. Por quê?",
        answer:
          "O script roda em um processo filho, com cópia do ambiente e pasta própria. Quando termina, as mudanças vão junto. Para alterar a sessão atual, execute com `source script.sh`, que lê os comandos no próprio shell. Use isso só para arquivos feitos para tal, porque um `exit` ali fecha a sua sessão.",
      },
      {
        question:
          "O script roda no terminal e no cron diz `command not found`. O que verificar primeiro?",
        answer:
          "O `PATH`. O cron não lê o seu perfil e usa uma lista curta de pastas, então programas em `/usr/local/bin` ou `~/.local/bin` podem ficar de fora. Defina o `PATH` no começo do script ou use caminho completo, e reproduza antes com `env -i PATH=/usr/bin:/bin bash script.sh`.",
      },
      {
        question:
          "`comm` reclama que dois arquivos não estão ordenados, mas você rodou `sort` nos dois. O que pode ser?",
        answer:
          "Eles podem ter sido ordenados com idiomas diferentes, por exemplo um em cada servidor. A ordem de acentos, maiúsculas e pontuação muda conforme `LC_COLLATE` ou `LC_ALL`. Refaça os dois com `LC_ALL=C sort` e rode `LC_ALL=C comm`. Em script, fixe o valor no topo para não depender da máquina.",
      },
    ],
  }),

  defineTopic("lx-shell-script", {
    summary:
      "Juntar comandos em um programa que recebe argumentos, testa condições, repete trabalho e avisa por status se deu certo.",
    why: "A terceira vez que você digita a mesma sequência é hora de escrever um script. Ele documenta o que você faz, roda de madrugada e pode ser revisado por outra pessoa. O Bash também tem armadilhas que não aparecem no exemplo feliz: nome com espaço, arquivo que não existe, variável que se perde no fim do laço. Aprender desde o começo a forma que aguenta esses casos evita reescrever depois.",
    subtopics: [
      {
        id: "lx-shell-script--primeiro-script",
        text: "Do arquivo ao programa: `#!/usr/bin/env bash` na primeira linha, `chmod +x` e `./relatorio.sh`. `sh` não é Bash em todo lugar (no Debian é o dash), então não rode com `sh` o que usa recurso do Bash. `bad interpreter` com `^M` é fim de linha do Windows",
      },
      {
        id: "lx-shell-script--variaveis-e-argumentos",
        // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
        text: 'Variáveis e argumentos: sem espaço em volta do `=` e sempre com aspas no uso. `$1` é o primeiro argumento, `$#` a quantidade e `"$@"` todos, preservando os que têm espaço. `${1:-/var/log}` dá um padrão e `${1:?informe a pasta}` para com mensagem',
      },
      {
        id: "lx-shell-script--substituicao-e-conta",
        text: "Guardar a saída de um comando com `total=$(wc -l < lista.txt)` e fazer conta inteira com `$(( total / 2 ))`. O shell não calcula casa decimal: use `awk`. As quebras de linha do fim são removidas da saída capturada",
      },
      {
        id: "lx-shell-script--if-e-status",
        text: "`if` executa um comando e olha o status: `if grep -q erro app.log; then`. Não é preciso comparar `$?` depois. `else`, `elif`, negação com `!` e `exit 1` para quem chamou saber que falhou",
      },
      {
        id: "lx-shell-script--testes",
        text: "Testes: `[[ -f arquivo ]]`, `-d` pasta, `-r` legível, `-s` não vazio, `-z` texto vazio. Número se compara com `-eq`, `-gt` e `-lt`; texto com `==`. Dentro de `[[ ]]`, `10 > 9` compara como texto e dá falso. `[ ]` é o padrão portátil e exige aspas",
      },
      {
        id: "lx-shell-script--for-em-arquivos",
        text: 'Laço em arquivos: `for f in *.log; do ... "$f"; done`, nunca `for f in $(ls)`, que quebra em nome com espaço. Se nada casar, o laço roda uma vez com o texto `*.log`: comece com `[[ -e $f ]] || continue`. Também sobre argumentos, com `for a in "$@"`',
      },
      {
        id: "lx-shell-script--while-read",
        text: "Ler linha a linha: `while IFS= read -r linha; do ... done < lista.txt`. `-r` preserva a barra invertida e `IFS=` os espaços da ponta. Com `cat lista | while`, no Bash, o laço roda em subshell e a contagem se perde no fim",
      },
      {
        id: "lx-shell-script--case-e-opcoes",
        text: "`case` para escolher por padrão de texto (`start|stop)`, `*.gz)`, `*)`) e `getopts` para opções curtas como `-n` e `-d 7`. Toda ferramenta tem mensagem de uso, que sai com `-h` ou quando o argumento falta",
      },
    ],
    tools: [
      "Bash",
      "`bash -n` para conferir a sintaxe e `bash -x` para ver a execução",
      "Um editor com destaque de sintaxe",
      "ShellCheck desde o primeiro script",
    ],
    resources: [
      {
        kind: "curso",
        title: "LPI: personalizar ou escrever scripts simples (objetivo 105.2)",
        url: "https://learning.lpi.org/pt/learning-materials/102-500/105/105.2/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "Rocky Linux: aprendendo Bash",
        url: "https://docs.rockylinux.org/books/learning_bash/00-toc/",
        free: true,
        lang: "en",
        note: "Livro aberto com exercícios por capítulo.",
      },
      {
        kind: "curso",
        title: "The Missing Semester (MIT): ferramentas de shell e scripts",
        url: "https://missing.csail.mit.edu/2020/shell-tools/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do Bash",
        url: "https://man7.org/linux/man-pages/man1/bash.1.html",
        free: true,
        lang: "en",
        note: "Procure por CONDITIONAL EXPRESSIONS e Parameter Expansion.",
      },
      {
        kind: "norma",
        title: "POSIX: a linguagem do shell",
        url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html",
        free: true,
        lang: "en",
        note: "Para quando o script precisa rodar com `sh`.",
      },
    ],
    ai: {
      strategy:
        "Escreva a primeira versão sozinho, mesmo feia, e use a IA como revisora. Peça entradas que quebram o script em vez de pedir uma reescrita. Quando ela propuser uma construção nova, isole a linha num arquivo de teste e veja o comportamento. Script pronto que você não explica vira problema seu na madrugada.",
      prompt:
        "Revise um script de Bash meu como um colega experiente. Quero aprender, não receber outro script pronto.\n\nO que ele deve fazer: [ ]\nComo é chamado: [exemplo com argumentos]\nSistemas em que vai rodar: [Debian, Rocky, versão do Bash]\nScript:\n```bash\n[cole aqui, sem senhas nem endereços reais]\n```\nO que já testei: [ ]\n\nTarefa:\n1. Diga em 3 frases o que o script faz de verdade, incluindo efeitos que eu talvez não tenha percebido.\n2. Liste até 5 problemas em ordem de gravidade, cada um com a entrada concreta que o provoca (nome com espaço, pasta vazia, argumento ausente, arquivo sem permissão).\n3. Para os dois mais graves, dê uma pista e espere a minha correção antes de mostrar a sua.\n4. Termine com uma tabela de testes: comando, saída esperada e status esperado.\n\nRegras: nada de `eval`, `ls` em laço nem `chmod 777`. Avise quando algo só funcionar no Bash e não no `sh`.",
    },
    challenge:
      "Escreva `resumo-pasta.sh`, que recebe uma pasta e, com `-n`, a quantidade de itens. Ele mostra o total de arquivos, o tamanho somado, os N maiores e quantos arquivos há por extensão. Precisa ter mensagem de uso, padrão de 5 itens, recusa clara quando a pasta não existe ou não pode ser lida, e status 0 ou diferente de zero conforme o caso. Teste com pasta vazia, nomes com espaço e acento, arquivo sem extensão e argumento errado. Entregue o script, um arquivo com oito testes (comando, saída e status esperados) e o resultado real de cada um nas duas distribuições.",
    mastery: [
      "Escreve um script com argumentos, padrão e mensagem de uso sem partir de modelo.",
      "Percorre arquivos com espaço no nome e pasta vazia sem erro.",
      "Usa o status dos comandos no `if` em vez de analisar texto da tela.",
      "Explica por que uma variável alterada num laço depois do pipe volta ao valor antigo.",
    ],
    selfCheck: [
      {
        question: 'Qual a diferença entre `$@`, `"$@"` e `"$*"`?',
        answer:
          'Chamando com `\'a b\'` e `c`: `"$@"` entrega dois argumentos, `a b` e `c`, como vieram. `$@` sem aspas é dividido de novo e vira três. `"$*"` junta tudo em um só texto, `a b c`. Para repassar argumentos a outro programa, a forma certa é `"$@"`; `"$*"` serve para montar mensagem.',
      },
      {
        question:
          "`if [ $nome = ana ]` dá erro quando `nome` está vazio. Por quê, e como resolver?",
        answer:
          'Sem aspas, a variável vazia desaparece e o teste vira `[ = ana ]`, que é inválido e devolve status 2, com `unary operator expected`. Use `[ "$nome" = ana ]`, que mantém o argumento vazio, ou `[[ $nome == ana ]]`, que é sintaxe do Bash e não divide a variável.',
      },
      {
        question:
          "Este laço conta linhas, mas no fim mostra zero: `cat lista | while read -r l; do n=$((n+1)); done; echo $n`. O que houve?",
        answer:
          "No Bash, cada parte de um pipe roda em um subshell, então o `n` alterado é uma cópia que morre com ele. Alimente o laço por redirecionamento, `done < lista`, ou, se vier de comando, `done < <(comando)`. Nos dois casos o laço roda no shell principal e a variável permanece.",
      },
    ],
  }),

  defineTopic("lx-scripts-robustos", {
    summary:
      "Transformar o script que funciona na sua máquina em um que falha cedo, limpa a própria sujeira, pode rodar duas vezes e deixa registro.",
    why: "Script de manutenção roda sozinho, com privilégio e perto de dados. Quando um `cd` falha e a linha seguinte apaga arquivos, o estrago acontece na pasta errada. Quando duas execuções se cruzam, as duas gravam no mesmo lugar. O padrão do Bash é seguir em frente depois do erro, e quem administra precisa mudar isso de propósito. São poucas técnicas, e elas separam a ferramenta em que a equipe confia do arquivo que ninguém quer tocar.",
    subtopics: [
      {
        id: "lx-scripts-robustos--parar-no-erro-e-limites",
        text: "`set -euo pipefail`: `-e` para no erro, `-u` acusa variável não definida e `pipefail` enxerga a falha no meio do pipe. Os limites: `-e` não age dentro de `if`, `&&` e `||`, nem na função chamada ali, e `((n++))` com `n` zero encerra o script. Falha importante se trata na mão",
      },
      {
        id: "lx-scripts-robustos--aspas-e-arrays",
        // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
        text: 'Aspas em toda variável, porque sem elas o valor é dividido e os curingas dentro dele são expandidos. Lista de opções vai em array: `args=(-a --delete)` e `rsync "${args[@]}"`. Em remoção, `rm -r -- "${dir:?}/cache"` impede que uma variável vazia vire `/cache`',
      },
      {
        id: "lx-scripts-robustos--funcoes",
        text: 'Funções com `local`, uma tarefa cada: o resultado sai pela saída padrão, a mensagem pelo erro (`>&2`) e o sucesso pelo `return`. `local x=$(comando)` esconde a falha do comando: declare numa linha e atribua na outra. No fim, `main "$@"`',
      },
      {
        id: "lx-scripts-robustos--trap-e-temporarios",
        text: "Limpeza garantida: `tmp=$(mktemp -d)` cria uma pasta de nome imprevisível e `trap 'rm -rf -- \"$tmp\"' EXIT` a remove no sucesso, no erro e no `Ctrl+C`. Nome fixo em `/tmp` colide e abre brecha. Só `kill -9` e queda da máquina escapam do trap",
      },
      {
        id: "lx-scripts-robustos--trava-com-flock",
        text: "Uma execução por vez: como root, `exec 9>/run/lock/faxina.lock` e `flock -n 9 || exit 1`. O kernel solta a trava quando o processo termina, mesmo que ele caia, o que um arquivo de PID feito à mão não garante",
      },
      {
        id: "lx-scripts-robustos--ensaio-e-repeticao",
        text: "Ensaio e repetição: `--dry-run` mostra o que faria, e rodar de novo não muda o que já está certo. `mkdir -p`, `ln -sfn`, conferir com `grep -qxF` antes de acrescentar linha, gravar em arquivo temporário na mesma pasta e trocar com `mv`, que é atômico ali",
      },
      {
        id: "lx-scripts-robustos--mensagem-e-registro",
        text: 'Mensagem que ajuda às três da manhã: o que falhou, em qual arquivo e o que fazer. Erro vai para `>&2`, com horário e status de saída documentado. `logger -t faxina "texto"` manda para o log do sistema, onde alguém vai procurar',
      },
      {
        id: "lx-scripts-robustos--shellcheck-e-depuracao",
        text: "Achar o defeito antes: `bash -n` confere a sintaxe, ShellCheck aponta erro com código, como SC2086 para variável sem aspas, e `bash -x` mostra cada linha já expandida. Silenciar um aviso exige comentário com o motivo",
      },
    ],
    tools: [
      "ShellCheck",
      "`mktemp`, `flock` e `logger`",
      "`trap` e arrays do Bash",
      "Git para versionar o script e os testes",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "ShellCheck",
        url: "https://www.shellcheck.net/",
        free: true,
        lang: "en",
        note: "Também existe como pacote. Não cole no site script com dado da empresa.",
      },
      {
        kind: "documentacao",
        title: "ShellCheck: explicação de cada aviso",
        url: "https://www.shellcheck.net/wiki/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do Bash: set, trap e arrays",
        url: "https://man7.org/linux/man-pages/man1/bash.1.html",
        free: true,
        lang: "en",
        note: "A descrição de `set -e` lista os casos em que ele não age.",
      },
      {
        kind: "documentacao",
        title: "flock: travas em scripts",
        url: "https://man7.org/linux/man-pages/man1/flock.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "mktemp: arquivos temporários seguros",
        url: "https://man7.org/linux/man-pages/man1/mktemp.1.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Passe o ShellCheck antes e leve à IA só o que ele não vê: ordem das operações, o que acontece se cair no meio, o que muda na segunda execução. Peça que ela simule falhas passo a passo e reproduza cada uma no laboratório. Se a resposta for só acrescentar `set -euo pipefail`, pergunte em quais linhas ele não teria efeito.",
      prompt:
        "Faça a análise de falhas de um script de Bash que mexe em arquivos. Quero saber como ele quebra antes que quebre.\n\nObjetivo e onde roda: [manual, cron, timer; com qual usuário]\nO que ele altera ou apaga: [ ]\nScript, já sem avisos do ShellCheck e sem dados reais:\n```bash\n[cole aqui]\n```\n\nTarefa:\n1. Para cada linha que altera algo, diga o que acontece se ela falhar e se o script percebe.\n2. Simule quatro situações: disco cheio no meio, duas execuções ao mesmo tempo, interrupção com Ctrl+C e segunda execução seguida. Diga o estado em que os arquivos ficam em cada uma.\n3. Aponte os lugares em que `set -e` não age neste script.\n4. Proponha no máximo 4 mudanças, por ordem de dano evitado, e um teste que comprove cada uma.\n\nRegras: não reescreva tudo. Explique o motivo antes do código. Se a tarefa já existir pronta no sistema, como o `logrotate`, diga.",
    },
    challenge:
      "Escreva `faxina.sh`, que remove de uma pasta arquivos mais velhos que N dias. Requisitos: ensaio por padrão e remoção só com `--apagar`, recusa de `/`, da sua casa e de pasta vazia no argumento, trava contra execução dupla, temporários limpos em qualquer saída, registro com data, quantidade e bytes liberados, e status documentado. Prove com testes: rodar duas vezes seguidas, rodar duas ao mesmo tempo, interromper no meio, nomes com espaço e com quebra de linha, pasta sem permissão. Zero avisos do ShellCheck ou justificativa em comentário. Entregue o script, os testes e uma tabela com o que cada teste mostrou.",
    mastery: [
      "Aponta em um script onde `set -e` não protege e trata a falha ali.",
      "Garante limpeza e trava e demonstra as duas interrompendo a execução.",
      "Roda o script duas vezes seguidas e prova que a segunda não muda nada.",
      "Passa no ShellCheck e explica cada aviso corrigido.",
    ],
    selfCheck: [
      {
        question:
          "Com `set -e`, a função `prepara` falha no meio, mas o script segue. A chamada é `if prepara; then`. Por quê?",
        answer:
          "Dentro da condição de um `if`, o `-e` fica desligado, e isso vale para tudo que a função executa. O comando que falhou é ignorado, a função continua e devolve o status da última linha. Encadeie as etapas da função com `|| return 1`, para que ela mesma pare e informe a falha.",
      },
      {
        question: "Por que trocar o arquivo com `mv` em vez de escrever direto nele?",
        answer:
          "Escrevendo direto, uma queda no meio deixa o arquivo pela metade, e quem lê nesse instante pega conteúdo incompleto. Gravando em um temporário na mesma pasta e renomeando, a troca é atômica: cada leitor vê a versão antiga ou a nova inteira. Precisa ser o mesmo sistema de arquivos, senão o `mv` copia. Confira dono e permissão do novo.",
      },
      {
        question:
          "Um script tem `cd $pasta; rm -rf *`. Liste o que pode dar errado e a versão segura.",
        answer:
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          'Se `pasta` estiver vazia, `cd` vai para a sua casa; se não existir, o `cd` falha e o `rm` roda onde você está. Com espaço no nome, a variável se divide. Segura: `cd -- "${pasta:?}" || exit 1` antes da remoção ou, melhor, não mudar de pasta e usar `find "$pasta" -mindepth 1 -delete` depois de listar.',
      },
    ],
  }),
];
