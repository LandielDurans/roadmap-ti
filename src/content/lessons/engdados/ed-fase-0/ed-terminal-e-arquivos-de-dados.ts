import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-terminal-e-arquivos-de-dados",
  opening:
    "Um porto parceiro enviou o arquivo `manifestos_abril.csv` com 4,2 gigabytes para o servidor da Rota Verde Fluvial. Quando alguém tentou abrir o arquivo numa planilha para conferir o separador e ver por que a carga falhou, o programa travou a máquina inteira. No terminal, você consegue responder quantas linhas existem, qual é o delimitador, se o final veio cortado e quantos portos aparecem sem carregar o arquivo na memória.",
  goal: "No fim você inspeciona arquivos grandes direto no terminal com `head`, `tail`, `wc`, `cut`, `sort`, `uniq`, `grep`, `file` e `od`, monta filtros de JSONL com `jq`, lê arquivos compactados em fluxo e grava um diagnóstico completo no terminal simulado.",
  chapters: [
    {
      id: "amostragem-inicio-e-fim",
      title: "Amostragem rápida: início, fim e contagem",
      covers: ["ed-terminal-e-arquivos-de-dados--amostragem-inicio-fim"],
      blocks: [
        {
          k: "texto",
          text: "Antes de escrever uma linha de Python ou SQL para ingerir um arquivo novo, vale olhar três coisas no terminal: o começo, o final e o total de linhas. Esses três comandos leem o arquivo em fluxo, sem precisar carregá-lo inteiro na memória RAM, e funcionam igual num notebook ou num servidor remoto sem interface gráfica.",
        },
        {
          k: "lista",
          items: [
            "`head -n 20 arquivo.csv`: mostra apenas as 20 primeiras linhas. Revela o cabeçalho, o separador (vírgula, ponto e vírgula ou tabulação) e se existem linhas de título sobrando antes das colunas.",
            "`tail -n 20 arquivo.csv`: mostra apenas as 20 últimas linhas. Descobre dois defeitos clássicos: arquivo truncado no meio de uma linha por queda de transferência e rodapé com linha de total.",
            "`wc -l arquivo.csv`: conta quantas quebras de linha existem no arquivo. Em um CSV simples com cabeçalho na primeira linha, o total de registros de dados é o resultado menos 1 (ou `tail -n +2 arquivo.csv | wc -l`, que pula a primeira linha).",
          ],
        },
        {
          k: "terminal",
          title: "Conferência rápida de cabeçalho, rodapé e volume",
          lines: [
            { cmd: "head -n 3 manifestos.csv" },
            { out: "manifesto_id,porto_id,peso_kg,status" },
            { out: "M-101,PRT-MAN,1200,OK" },
            { out: "M-102,PRT-SAN,850,OK" },
            { cmd: "tail -n 2 manifestos.csv" },
            { out: "M-111,PRT-BEL,640,FALHA" },
            { out: "M-112,PRT-MAN,910,OK" },
            { cmd: "wc -l manifestos.csv" },
            { out: "13 manifestos.csv" },
          ],
        },
        {
          k: "texto",
          text: "Note o truque do `tail -n +2`: o sinal de `+` muda o sentido do comando, fazendo-o imprimir da linha 2 até o final do arquivo. Encadeado com `wc -l`, ele devolve apenas o número de registros de dados, sem o cabeçalho e sem o nome do arquivo na saída. Um cuidado prático: o `wc -l` conta quebras de linha (`\\n`), então se a última linha do arquivo veio sem quebra de linha no final, a contagem sai 1 unidade abaixo do total real de linhas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "ed03-term-amostra-e-contagem",
            title: "Inspecione o cabeçalho e conte os registros",
            level: "aquecimento",
            prompt:
              "O arquivo `/home/ana/lote/manifestos.csv` acabou de chegar com cabeçalho na primeira linha.\n1. Grave em `/home/ana/cabecalho.txt` apenas a primeira linha do arquivo.\n2. Grave em `/home/ana/total_registros.txt` apenas o número inteiro de registros de dados (sem contar o cabeçalho).",
            setup: {
              files: {
                "/home/ana/lote/manifestos.csv": `manifesto_id,porto_id,peso_kg,status
M-101,PRT-MAN,1200,OK
M-102,PRT-SAN,850,OK
M-103,PRT-BEL,640,OK
M-104,PRT-MAN,910,FALHA
M-105,PRT-SAN,1100,OK
M-106,PRT-MAN,720,OK
M-107,PRT-BEL,530,OK
M-108,PRT-SAN,880,FALHA
M-109,PRT-MAN,1450,OK
M-110,PRT-BEL,610,OK
M-111,PRT-SAN,990,OK
M-112,PRT-MAN,770,OK
`,
              },
            },
            goals: [
              {
                name: "`cabecalho.txt` contém apenas a linha de cabeçalho",
                check:
                  "[ \"$(cat /home/ana/cabecalho.txt 2>/dev/null)\" = 'manifesto_id,porto_id,peso_kg,status' ]",
                hint: "Use `head -n 1 /home/ana/lote/manifestos.csv > /home/ana/cabecalho.txt`.",
              },
              {
                name: "`total_registros.txt` contém apenas a contagem sem o cabeçalho",
                check:
                  "[ \"$(tr -d ' \\t\\n' < /home/ana/total_registros.txt 2>/dev/null)\" = '12' ]",
                hint: "Pule a primeira linha com `tail -n +2 /home/ana/lote/manifestos.csv | wc -l` e redirecione para o arquivo.",
              },
            ],
            solution: [
              "head -n 1 /home/ana/lote/manifestos.csv > /home/ana/cabecalho.txt",
              "tail -n +2 /home/ana/lote/manifestos.csv | wc -l > /home/ana/total_registros.txt",
            ],
            hints: [
              "`head -n 1` pega apenas a primeira linha; o operador `>` grava a saída num arquivo.",
              "`tail -n +2` descarta o cabeçalho antes de passar as linhas pelo pipe `|` para o `wc -l`.",
            ],
            explain:
              "Com duas linhas de terminal você confirmou o esquema do cabeçalho e o volume real de registros sem abrir o arquivo inteiro. Em lotes de gigabytes, essa mesma dupla continua respondendo rápido.",
          },
        },
      ],
    },
    {
      id: "pipes-cut-sort-uniq",
      title: "Pipes para auditar colunas e os limites do cut",
      covers: [
        "ed-terminal-e-arquivos-de-dados--pipes-e-filtros",
        "ed-terminal-e-arquivos-de-dados--limites-cut-csv",
      ],
      blocks: [
        {
          k: "texto",
          text: "O operador pipe (`|`) liga a saída de um comando à entrada do próximo. Essa combinação transforma utilitários simples em uma ferramenta de auditoria instantânea: você recorta uma coluna com `cut`, ordena com `sort` e conta as repetições com `uniq -c`.",
        },
        {
          k: "terminal",
          title: "Descobrindo grafias inconsistentes na coluna de porto",
          lines: [
            { cmd: "tail -n +2 despachos.csv | cut -d, -f2 | sort | uniq -c | sort -nr" },
            { out: "      4 PRT-MAN" },
            { out: "      3 PRT-SAN" },
            { out: "      2 PRT-BEL" },
            { out: "      1 prt-man" },
          ],
        },
        {
          k: "texto",
          text: "Um detalhe que pega muita gente de surpresa: o `uniq` só junta linhas iguais que estejam uma logo abaixo da outra. Se você rodar `cut | uniq` sem passar pelo `sort` antes, valores repetidos em posições distantes continuam duplicados na saída. Quando você quer apenas a lista única ordenada sem contagem, `sort -u` faz a ordenação e a deduplicação num passo só.",
        },
        {
          k: "pense",
          question:
            "Um arquivo CSV de Santarém foi gerado no Windows com `CRLF` (`\\r\\n`). Ao rodar `grep 'OK$' manifestos.csv` no Linux, nenhuma linha apareceu, mesmo havendo vários registros terminando em `OK`. Por quê?",
          answer:
            "Porque antes do `\\n` existe um caractere invisível `\\r` (retorno de carro). Para o `grep`, a linha termina em `OK\\r`, e não em `OK`. Rodar `file manifestos.csv` ou `head -c 64 manifestos.csv | od -c` revela o `\\r` na hora e evita horas procurando bug inexistente no filtro.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Onde o cut falha em CSV real",
          text: 'O `cut -d, -f3` corta a linha literalmente em toda vírgula que encontra, sem entender aspas de CSV. Se a segunda coluna trouxer `"Carga seca, lote A"`, o `cut` enxerga a vírgula interna como separador e desloca todas as colunas seguintes naquela linha. Ao notar valores misturados entre colunas, pare de usar `cut` e passe para um leitor compatível com RFC 4180, como o módulo `csv` do Python ou o DuckDB.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed03-quiz-cut-aspas",
            title: "Por que as colunas saíram deslocadas?",
            level: "aquecimento",
            prompt:
              'Você rodou `tail -n +2 manifestos.csv | cut -d, -f3 | sort -u` para listar os códigos de porto, mas na saída apareceram tanto `PRT-MAN` quanto palavras de texto soltas como `lote A"`. Qual é a causa mais provável?',
            options: [
              {
                text: "Uma coluna anterior tem vírgula dentro de aspas, e `cut` não interpreta aspas de CSV.",
                correct: true,
                feedback:
                  "Exato. O `cut` divide a linha em cada ocorrência literal do delimitador; uma vírgula dentro de aspas desloca todas as colunas seguintes naquela linha.",
              },
              {
                text: "O comando `sort -u` altera a ordem das colunas dentro de cada linha antes de remover duplicatas.",
                correct: false,
                feedback:
                  "O `sort -u` ordena linhas inteiras e remove repetições, mas nunca mexe nas colunas de uma linha.",
              },
              {
                text: "A opção `-f3` do `cut` lê as três primeiras colunas juntas em vez de apenas a terceira.",
                correct: false,
                feedback:
                  "`-f3` seleciona exatamente a terceira coluna. Para pegar da primeira à terceira seria `-f1-3`.",
              },
              {
                text: "O `tail -n +2` corrompe arquivos CSV que tenham mais de mil linhas.",
                correct: false,
                feedback:
                  "`tail -n +2` apenas pula a primeira linha e repassa o resto sem limite de tamanho.",
              },
            ],
            hints: ['Repare na aspa solta no final de `lote A"`: de onde ela veio?'],
            explain:
              "Reconhecer o limite do `cut` economiza tempo: para CSV simples sem aspas complexas ele é ótimo; quando há texto livre com vírgulas entre aspas, o leitor correto é o módulo `csv` do Python ou o DuckDB.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "ed03-term-portos-distintos",
            title: "Audite os códigos distintos de porto",
            level: "pratica",
            prompt:
              "Extraia os valores distintos da segunda coluna (`porto_id`, sem o cabeçalho) de `/home/ana/dados/despachos.csv` e grave-os em `/home/ana/portos.txt`, um por linha, em ordem alfabética e sem repetições.",
            setup: {
              files: {
                "/home/ana/dados/despachos.csv": `manifesto_id,porto_id,peso_kg,status
M-201,PRT-MAN,1200,OK
M-202,PRT-SAN,850,OK
M-203,PRT-MAN,640,OK
M-204,PRT-BEL,910,OK
M-205,prt-man,1100,OK
M-206,PRT-SAN,720,OK
M-207,PRT-BEL,530,OK
M-208,PRT-MAN,880,OK
M-209,PRT-SAN,1450,OK
M-210,PRT-MAN,610,OK
`,
              },
            },
            goals: [
              {
                name: "O cabeçalho `porto_id` não entrou em `/home/ana/portos.txt`",
                check: "[ -s /home/ana/portos.txt ] && ! grep -qxF 'porto_id' /home/ana/portos.txt",
                hint: "Descarte a primeira linha com `tail -n +2` antes de recortar a coluna.",
              },
              {
                name: "Contém exatamente os 4 códigos distintos ordenados, sem duplicatas",
                check:
                  '[ "$(cat /home/ana/portos.txt 2>/dev/null)" = "$(printf \'PRT-BEL\\nPRT-MAN\\nPRT-SAN\\nprt-man\')" ]',
                hint: "Combine `cut -d, -f2` com `sort | uniq` (ou `sort -u`).",
              },
            ],
            solution: [
              "tail -n +2 /home/ana/dados/despachos.csv | cut -d, -f2 | sort -u > /home/ana/portos.txt",
            ],
            hints: [
              "Use `tail -n +2` para pular o cabeçalho e `cut -d, -f2` para isolar a segunda coluna.",
              "Ordene e remova repetições com `sort -u` (ou `sort | uniq`) e redirecione para `/home/ana/portos.txt`.",
            ],
            explain:
              "Note que `prt-man` em minúsculas apareceu separado de `PRT-MAN`. Essa auditoria de 3 segundos no terminal já avisa que o pipeline precisará padronizar maiúsculas na etapa de limpeza.",
          },
        },
      ],
    },
    {
      id: "busca-em-logs-grep",
      title: "Busca rápida em arquivos e logs com grep",
      covers: ["ed-terminal-e-arquivos-de-dados--busca-em-logs-grep"],
      blocks: [
        {
          k: "texto",
          text: "Quando uma carga noturna falha ou rejeita dezenas de registros, o primeiro lugar para olhar é o log de execução ou o próprio arquivo de entrada. O `grep` filtra linhas que casam com um padrão em velocidade muito alta, sem precisar abrir o arquivo inteiro na memória.",
        },
        {
          k: "tabela",
          caption: "Opções do grep mais usadas em diagnóstico de dados",
          head: ["Opção", "O que faz", "Exemplo prático"],
          rows: [
            ["`-n`", "Mostra o número da linha encontrada", "`grep -n 'FALHA' carga.log`"],
            [
              "`-c`",
              "Devolve apenas a contagem de linhas casadas",
              "`grep -c 'FALHA' manifestos.csv`",
            ],
            [
              "`-i`",
              "Ignora diferença entre maiúsculas e minúsculas",
              "`grep -i 'prt-man' manifestos.csv`",
            ],
            [
              "`-E`",
              "Ativa expressão regular estendida (como `|` para OU)",
              "`grep -E 'FALHA|TIMEOUT' carga.log`",
            ],
            ["`-v`", "Inverte o filtro: mostra linhas que não casam", "`grep -v '^#' config.txt`"],
          ],
        },
        {
          k: "texto",
          text: "Você pode juntar várias opções num único comando. Por exemplo, `grep -niE 'falha|erro' carga.log` mostra o número da linha de qualquer ocorrência de falha ou erro, independente de estar em maiúsculas ou minúsculas. Sempre coloque o padrão entre aspas simples para evitar que o shell interprete caracteres especiais antes do `grep`. Quando você quer buscar um texto literal que contém pontos ou colchetes (como um endereço IP ou um código de erro `[E.04]`), use `-F` (`grep -F`) para que o ponto não case com qualquer caractere.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "ed03-lacunas-grep",
            title: "Monte o comando de busca em log",
            level: "pratica",
            prompt:
              "Complete o comando para contar quantas linhas do arquivo `carga.log` contêm `FALHA` ou `TIMEOUT`, ignorando diferença entre maiúsculas e minúsculas.",
            lang: "bash",
            template: "grep -{{1}} {{2}} 'FALHA{{3}}TIMEOUT' carga.log",
            blanks: [
              { accept: ["ci", "ic", "ciE", "icE", "cE", "Ec", "Eci", "Eic", "iEc", "cEi"] },
              { accept: ["-E", "-i", "-c", "-iE", "-Ei", "-cE", "-Ec"] },
              { accept: ["|"] },
            ],
            hints: [
              "Para contar linhas usamos `-c`, para ignorar maiúsculas `-i`, e para usar `|` (OU) precisamos de `-E`.",
              "Na primeira lacuna você pode colocar `ci` (depois do hífen já escrito), na segunda `-E`, e na terceira o operador `|`.",
            ],
            explain:
              "Combinar `-c`, `-i` e `-E` permite quantificar vários tipos de erro no mesmo log em uma única passada pelo arquivo, sem gerar milhares de linhas na tela.",
          },
        },
      ],
    },
    {
      id: "bytes-codificacao-e-windows",
      title: "Inspecionar bytes, fim de linha e diferenças no Windows",
      covers: [
        "ed-terminal-e-arquivos-de-dados--inspecao-bytes-codificacao",
        "ed-terminal-e-arquivos-de-dados--compatibilidade-windows",
      ],
      blocks: [
        {
          k: "texto",
          text: "Às vezes o arquivo parece perfeito no editor, mas o parser falha com `KeyError` na primeira coluna ou recusa o último campo. Antes de culpar o código, inspecione os bytes reais com `file` e `head -c 64 arquivo | od -c`.",
        },
        {
          k: "lista",
          items: [
            "`file arquivo.csv`: identifica a codificação (UTF-8, ISO-8859-1), avisa se há BOM (Byte Order Mark, três bytes invisíveis `EF BB BF` no início do arquivo) e informa se as quebras de linha são `CRLF` (`\\r\\n`, padrão Windows) em vez de `LF` (`\\n`, padrão Linux/macOS).",
            "`head -c 64 arquivo.csv | od -c`: mostra os primeiros 64 bytes em formato visível. O BOM UTF-8 aparece como `357 273 277`, tabulação aparece como `\\t` e o fim de linha Windows aparece como `\\r \\n`.",
          ],
        },
        {
          k: "pense",
          question:
            "Um arquivo CSV de Santarém foi gerado no Windows com `CRLF` (`\\r\\n`). Ao rodar `grep 'OK$' manifestos.csv` no Linux, nenhuma linha apareceu, mesmo havendo vários registros terminando em `OK`. Por quê?",
          answer:
            "Porque antes do `\\n` existe um caractere invisível `\\r` (retorno de carro). Para o `grep`, a linha termina em `OK\\r`, e não em `OK`. Rodar `file manifestos.csv` ou `head -c 64 manifestos.csv | od -c` revela o `\\r` na hora e evita horas procurando bug inexistente no filtro.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Comandos GNU no Windows e cuidado com o PowerShell",
          text: "Todos os comandos desta aula (`head`, `tail`, `wc`, `cut`, `sort`, `uniq`, `grep`, `file`, `od`, `gzip`) rodam nativamente em Linux, macOS e, no Windows, dentro do WSL (Windows Subsystem for Linux) ou Git Bash. No PowerShell nativo do Windows, `head` e `tail` não existem com essas flags: o equivalente é `Get-Content arquivo.csv -Head 20` e `Get-Content arquivo.csv -Tail 20`. Atenção extra no PowerShell 5.1: o redirecionamento `>>` grava em UTF-16 por padrão, o que costuma quebrar pipelines que esperam UTF-8.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed03-achar-bom-crlf",
            title: "Quais arquivos têm BOM ou codificação fora do padrão?",
            level: "pratica",
            prompt:
              "Você rodou `file *.csv` na pasta de chegada dos portos. O pipeline espera UTF-8 sem BOM e fim de linha LF. Marque exatamente as duas linhas que apontam arquivos com BOM ou codificação incompatível com UTF-8.",
            lang: "texto",
            code: `prt_bel.csv: ASCII text
prt_man.csv: UTF-8 Unicode text
prt_san.csv: UTF-8 Unicode (with BOM) text, with CRLF line terminators
prt_stm.csv: UTF-8 Unicode text
prt_tab.csv: ISO-8859 text, with CRLF line terminators`,
            lines: [3, 5],
            hints: [
              "ASCII puro é um subconjunto válido de UTF-8 sem BOM.",
              "Procure as menções explícitas a `with BOM` e `ISO-8859`.",
            ],
            explain:
              "`prt_san.csv` (linha 3) traz BOM invisível que pode grudar no nome da primeira coluna, e `prt_tab.csv` (linha 5) veio em ISO-8859 (Latin-1), que corrompe acentos se lido direto como UTF-8.",
          },
        },
      ],
    },
    {
      id: "jq-para-json-e-jsonl",
      title: "Navegar JSON e JSONL com jq",
      covers: ["ed-terminal-e-arquivos-de-dados--jq-para-json-e-jsonl"],
      blocks: [
        {
          k: "texto",
          text: "Quando os dados chegam em JSON ou JSONL (um objeto JSON completo por linha, como telemetria de temperatura das câmaras frias da Rota Verde Fluvial), ferramentas baseadas em separador como `cut` deixam de servir. Para isso existe o `jq`, um processador de linha de comando feito sob medida para JSON.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Consultas mais úteis com jq em arquivos JSONL",
          code: `# Ver os nomes das chaves do primeiro registro
head -n 1 telemetria.jsonl | jq 'keys'

# Extrair campo aninhado como texto puro (-r remove as aspas)
jq -r '.carga.porto_id' telemetria.jsonl | sort | uniq -c

# Filtrar apenas câmaras frias acima de 8 graus
jq 'select(.temperatura_c > 8)' telemetria.jsonl | wc -l`,
          notes: [
            {
              from: 2,
              text: "`keys` lista as chaves disponíveis no objeto sem precisar abrir o arquivo inteiro.",
            },
            {
              from: 5,
              text: 'A opção `-r` (raw) imprime `PRT-MAN` em vez de `"PRT-MAN"`, ideal para encadear com `sort` e `uniq -c`.',
            },
            {
              from: 8,
              text: "`select(...)` mantém apenas os objetos que satisfazem a condição booleana.",
            },
          ],
        },
        {
          k: "texto",
          text: "O terminal simulado do navegador não inclui o binário `jq`, então aqui você treina a sintaxe dos filtros e a ordem do encadeamento; na sua máquina Linux, macOS ou WSL, instale `jq` pelo gerenciador de pacotes e teste sempre com `head -n 5` antes de rodar sobre gigabytes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "ed03-associar-jq",
            title: "O que cada filtro jq devolve?",
            level: "pratica",
            prompt:
              "Associe cada expressão do `jq` aplicada a um arquivo JSONL de telemetria ao resultado que ela produz.",
            pairs: [
              {
                left: "jq 'keys'",
                right: "Lista os nomes dos campos no primeiro nível do objeto",
              },
              {
                left: "jq '.carga.peso_kg'",
                right: "Acessa um atributo numérico dentro de um subobjeto",
              },
              {
                left: "jq 'select(.temperatura_c > 8)'",
                right: "Mantém apenas eventos com alerta térmico acima do limite",
              },
              {
                left: "jq -r '.porto'",
                right: "Imprime o texto puro sem aspas para encadear no shell",
              },
            ],
            hints: [
              "A flag `-r` vem de raw (texto cru, sem aspas em volta da string).",
              "O ponto duplo `.a.b` entra em objetos aninhados; `select(...)` filtra registros.",
            ],
            explain:
              "Dominar apenas essas quatro construções (`keys`, acesso com ponto, `select` e `-r`) resolve boa parte dos diagnósticos de JSONL no terminal sem escrever script.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "ed03-ordenar-diagnostico-jq",
            title: "Ordene o pipeline de contagem em JSONL compactado",
            level: "pratica",
            prompt:
              "Você quer contar quantos eventos existem por porto em `eventos.jsonl.gz` sem descompactar o arquivo em disco. Coloque os quatro comandos do pipeline na ordem correta de execução.",
            code: true,
            items: ["gzip -dc eventos.jsonl.gz", "jq -r '.porto'", "sort", "uniq -c"],
            hints: [
              "Primeiro é preciso descomprimir o fluxo para a saída padrão antes que o `jq` leia o texto JSON.",
              "Lembre que `uniq -c` só agrupa linhas adjacentes, então a ordenação vem imediatamente antes dele.",
            ],
            explain:
              "Esse encadeamento lê o `.gz` em streaming, extrai o porto sem aspas, agrupa linhas iguais com `sort` e entrega a contagem pronta com `uniq -c`, sem gravar nenhum arquivo temporário.",
          },
        },
      ],
    },
    {
      id: "arquivos-compactados-em-fluxo",
      title: "Ler arquivos compactados sem encher o disco",
      covers: ["ed-terminal-e-arquivos-de-dados--arquivos-compactados-em-fluxo"],
      blocks: [
        {
          k: "texto",
          text: "Arquivos de texto comprimem muito bem: um CSV de 10 GB frequentemente cai para cerca de 2 GB em `.gz` (gzip) ou ainda menos em `.zst` (zstd). Descompactar esse arquivo inteiro para disco só para olhar as 20 primeiras linhas desperdiça tempo e pode lotar a partição do servidor.",
        },
        {
          k: "texto",
          text: "A alternativa é descomprimir em fluxo direto para a saída padrão (`stdout`) usando `gzip -dc` (ou o atalho `zcat`) e `zstd -dc`. Quando você encadeia `gzip -dc manifestos.csv.gz | head -n 20`, assim que o `head` imprime a vigésima linha ele fecha o pipe e o `gzip` interrompe a leitura imediatamente, levando frações de segundo e usando zero bytes extras em disco. O mesmo vale para `zstd -dc arquivo.jsonl.zst | grep -c 'FALHA'`: o formato Zstandard descomprime ainda mais rápido que o gzip e vem ganhando espaço em lotes de engenharia de dados.",
        },
        {
          k: "pense",
          question:
            "Por que `gzip -dc arquivo.csv.gz | wc -l` demora mais que `gzip -dc arquivo.csv.gz | head -n 20`, mesmo que nenhum dos dois grave nada em disco?",
          answer:
            "Porque o `head` encerra o fluxo assim que recebe 20 linhas, enquanto o `wc -l` precisa percorrer o arquivo compactado do primeiro ao último byte para contar todas as quebras de linha. Mesmo assim, o disco continua sem receber nenhum arquivo temporário.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "ed03-conta-descompressao",
            title: "Quanto espaço extra vai para o disco?",
            level: "aquecimento",
            prompt:
              "Um arquivo `manifestos.csv.gz` ocupa 2 GB no disco (e teria 10 GB se descompactado). Você executa `gzip -dc manifestos.csv.gz | head -n 20` para conferir o cabeçalho. Quantos gigabytes adicionais de arquivo descompactado são gravados no disco durante esse comando?",
            answer: 0,
            tolerance: 0,
            unit: "GB",
            hints: [
              "As flags `-dc` mandam o `gzip` descomprimir para a saída padrão (`stdout`), não para um arquivo.",
            ],
            explain:
              "Zero gigabytes: a saída vai direto pela memória do pipe até o `head`, sem criar arquivo no disco. Esse hábito evita incidentes de disco cheio ao auditar lotes grandes em produção.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "ed03-desafio-diagnostico-terminal",
    title: "Diagnóstico completo do lote no terminal",
    level: "desafio",
    prompt:
      "O lote `/home/ana/entrada/manifestos.csv` chegou com cabeçalho na primeira linha (`manifesto_id,porto_id,peso_kg,status`). Sem alterar nem apagar o arquivo original, crie a pasta `/home/ana/relatorio` e gere três arquivos:\n1. `/home/ana/relatorio/total.txt`: apenas o número inteiro de registros de dados (sem contar o cabeçalho).\n2. `/home/ana/relatorio/portos.txt`: os códigos distintos de `porto_id` (sem o cabeçalho), um por linha, em ordem alfabética.\n3. `/home/ana/relatorio/erros.txt`: apenas as linhas completas de `manifestos.csv` cujo status é `FALHA`.",
    setup: {
      files: {
        "/home/ana/entrada/manifestos.csv": `manifesto_id,porto_id,peso_kg,status
M-301,PRT-MAN,1200,OK
M-302,PRT-SAN,850,OK
M-303,PRT-BEL,640,FALHA
M-304,PRT-MAN,910,OK
M-305,PRT-STM,1100,OK
M-306,PRT-SAN,720,OK
M-307,PRT-MAN,530,FALHA
M-308,PRT-BEL,880,OK
M-309,PRT-STM,1450,OK
M-310,PRT-MAN,610,OK
M-311,PRT-SAN,990,OK
M-312,PRT-STM,770,FALHA
M-313,PRT-BEL,420,OK
M-314,PRT-MAN,1050,OK
`,
      },
    },
    goals: [
      {
        name: "`/home/ana/relatorio/total.txt` traz o total exato de registros sem cabeçalho (14)",
        check: "[ \"$(tr -d ' \\t\\n' < /home/ana/relatorio/total.txt 2>/dev/null)\" = '14' ]",
        hint: "Pule o cabeçalho com `tail -n +2 /home/ana/entrada/manifestos.csv | wc -l`.",
      },
      {
        name: "`/home/ana/relatorio/portos.txt` lista os 4 portos distintos em ordem alfabética, sem cabeçalho",
        check:
          '[ "$(cat /home/ana/relatorio/portos.txt 2>/dev/null)" = "$(printf \'PRT-BEL\\nPRT-MAN\\nPRT-SAN\\nPRT-STM\')" ]',
        hint: "Combine `tail -n +2`, `cut -d, -f2` e `sort -u`.",
      },
      {
        name: "`/home/ana/relatorio/erros.txt` contém exatamente as 3 linhas com status `FALHA`",
        check:
          '[ "$(sort /home/ana/relatorio/erros.txt 2>/dev/null)" = "$(printf \'M-303,PRT-BEL,640,FALHA\\nM-307,PRT-MAN,530,FALHA\\nM-312,PRT-STM,770,FALHA\')" ]',
        hint: "Filtre com `grep ',FALHA$' /home/ana/entrada/manifestos.csv` (ou `grep 'FALHA'`).",
      },
      {
        name: "O arquivo original `/home/ana/entrada/manifestos.csv` permanece intacto",
        check: "[ \"$(wc -l < /home/ana/entrada/manifestos.csv 2>/dev/null | tr -d ' ')\" = '15' ]",
        hint: "Não edite nem apague o arquivo de entrada; apenas leia e redirecione a saída para `/home/ana/relatorio/`.",
      },
    ],
    solution: [
      "mkdir -p /home/ana/relatorio",
      "tail -n +2 /home/ana/entrada/manifestos.csv | wc -l > /home/ana/relatorio/total.txt",
      "tail -n +2 /home/ana/entrada/manifestos.csv | cut -d, -f2 | sort -u > /home/ana/relatorio/portos.txt",
      "grep ',FALHA$' /home/ana/entrada/manifestos.csv > /home/ana/relatorio/erros.txt",
    ],
    hints: [
      "Comece criando a pasta com `mkdir -p /home/ana/relatorio`.",
      "Use `tail -n +2` tanto para contar linhas sem o cabeçalho quanto para extrair a coluna 2 sem o texto `porto_id`.",
      "Para `erros.txt`, `grep 'FALHA' /home/ana/entrada/manifestos.csv > /home/ana/relatorio/erros.txt` seleciona as linhas inteiras com falha.",
    ],
    explain:
      "Em quatro comandos curtos você auditou volume, valores distintos de chave e registros problemáticos preservando o bruto intacto. É exatamente esse diagnóstico inicial que evita descobrir problemas de entrada só depois de o pipeline quebrar.",
  },
  recap: [
    "Use `head`, `tail` e `wc -l` para conferir cabeçalho, rodapé e volume de arquivos grandes sem abrir editor gráfico.",
    "Encadeie `tail -n +2 | cut | sort | uniq -c` para auditar valores distintos de colunas simples, lembrando que `cut` quebra quando há vírgulas dentro de aspas.",
    "Use `grep` com `-n`, `-c`, `-i` e `-E` para localizar e contar erros rapidamente em logs e arquivos de entrada.",
    "Confira BOM, codificação e `CRLF`/`LF` com `file` e `head -c 64 | od -c` antes de culpar o parser.",
    "Use `jq` para explorar JSONL e `gzip -dc`/`zstd -dc` para ler arquivos compactados em fluxo sem gastar espaço extra em disco.",
  ],
};
