import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-formatos-de-texto-e-codificacao",
  opening:
    "O porto de Santarém enviou o arquivo de fretes do mês em CSV. Na primeira tentativa de leitura, o script Python da Rota Verde Fluvial devolveu `KeyError: 'porto_id'`, mesmo com `porto_id` escrito certo na primeira coluna. Quando o time contornou isso, os acentos viraram `embarcaÃ§Ã£o`, o código da embarcação `0014` virou `14` e o valor `1250,40` quebrou a soma. Antes de qualquer regra de negócio, o formato de texto derrubou o pipeline inteiro.",
  goal: "No fim você aplica as regras da RFC 4180 para CSV e TSV, diagnostica problemas de UTF-8, Latin-1 e BOM, evita erros silenciosos com vírgula decimal e zeros à esquerda, distingue JSON de JSONL e implementa leitores defensivos em Python com `csv.DictReader`, `Decimal` e `json.loads`.",
  chapters: [
    {
      id: "rfc-4180-e-delimitadores",
      title: "CSV pela RFC 4180, ponto e vírgula e TSV",
      covers: [
        "ed-formatos-de-texto-e-codificacao--rfc-4180-csv",
        "ed-formatos-de-texto-e-codificacao--delimitadores-e-tsv",
      ],
      blocks: [
        {
          k: "texto",
          text: 'Muita gente trata CSV (Comma-Separated Values) como se bastasse fazer `linha.split(",")`. Essa simplificação quebra no primeiro arquivo real porque texto de negócio contém vírgulas, aspas e até quebras de linha. A especificação RFC 4180 define as regras que todo leitor sério segue:',
        },
        {
          k: "lista",
          items: [
            'Campos que contêm o delimitador, aspas duplas ou quebra de linha precisam ser cercados por aspas duplas (`"..."`).',
            'Quando o próprio valor tem aspas duplas por dentro, elas são escapadas dobrando-as (`""`). Por exemplo, `Cais "A", bloco 2` vira `"Cais ""A"", bloco 2"`.',
            "Todas as linhas lógicas devem ter o mesmo número de campos que o cabeçalho.",
          ],
        },
        {
          k: "texto",
          text: "No Brasil, planilhas configuradas em português exportam CSV usando ponto e vírgula (`;`) como delimitador, porque a vírgula já está ocupada como separador decimal (`1250,40`). Quando há muito texto livre com vírgulas e pontos e vírgulas, uma alternativa limpa é o TSV (Tab-Separated Values), que usa tabulação (`\\t`) entre colunas e reduz drasticamente a necessidade de aspas. Em qualquer caso, documente o delimitador no contrato da origem e passe `delimiter` explicitamente ao leitor em vez de depender de adivinhação.",
        },
        {
          k: "comparacao",
          left: {
            title: "Separar na mão com split",
            verdict: "evite",
            code: {
              lang: "python",
              code: `linha = 'M-10;"Carga fria; lote 2";1250,40'
colunas = linha.split(";")
# Quebra em 4 partes em vez de 3!`,
            },
          },
          right: {
            title: "Usar o módulo csv da biblioteca padrão",
            verdict: "prefira",
            code: {
              lang: "python",
              code: `import csv, io
linha = 'M-10;"Carga fria; lote 2";1250,40'
colunas = next(csv.reader(io.StringIO(linha), delimiter=";"))
# ['M-10', 'Carga fria; lote 2', '1250,40']`,
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed04-quiz-escape-aspas",
            title: "Como escapar aspas e vírgula segundo a RFC 4180?",
            level: "aquecimento",
            prompt:
              'Em um CSV separado por vírgula, o campo de observação tem o texto literal `Porto "Norte", cais 2`. Qual representação segue a RFC 4180?',
            options: [
              {
                text: '`"Porto ""Norte"", cais 2"`',
                correct: true,
                feedback:
                  "Correto. Como o campo contém vírgula e aspas, ele é envolvido em aspas duplas e cada aspa interna é dobrada.",
              },
              {
                text: '`"Porto \\"Norte\\", cais 2"`',
                correct: false,
                feedback:
                  'A barra invertida (`\\"`) é convenção de JSON e linguagens de programação, não da RFC 4180 para CSV.',
              },
              {
                text: "`'Porto \"Norte\", cais 2'`",
                correct: false,
                feedback:
                  "Aspas simples não cercam campos na RFC 4180; o leitor continuaria dividindo na vírgula interna.",
              },
              {
                text: '`Porto ""Norte"", cais 2`',
                correct: false,
                feedback:
                  "Sem aspas externas envolvendo o campo inteiro, a vírgula antes de `cais 2` ainda quebra o registro em duas colunas.",
              },
            ],
            hints: [
              "Na RFC 4180 não existe barra invertida: aspas internas são repetidas duas vezes, e o campo inteiro fica entre aspas duplas.",
            ],
            explain:
              'Conhecer a regra do `""` evita surpresas ao inspecionar arquivos brutos no terminal e explica por que escrever um parser de CSV na mão costuma introduzir bugs sutis.',
          },
        },
      ],
    },
    {
      id: "codificacao-bom-e-mojibake",
      title: "UTF-8, Latin-1, mojibake e o BOM invisível",
      covers: ["ed-formatos-de-texto-e-codificacao--utf8-latin1-bom"],
      blocks: [
        {
          k: "texto",
          text: "Arquivos de texto guardam bytes, não letras. A codificação (encoding) é a tabela que traduz cada sequência de bytes em caractere. O padrão moderno para web e plataformas de dados é o UTF-8, que representa todo o conjunto Unicode mantendo compatibilidade com ASCII.",
        },
        {
          k: "texto",
          text: 'Quando um arquivo foi gravado em UTF-8 e lido como se fosse Latin-1 (ISO-8859-1 ou Windows-1252), cada letra acentuada que ocupava dois bytes em UTF-8 vira dois caracteres estranhos: `ç` vira `Ã§` e `ã` vira `Ã£` (`embarcaÃ§Ã£o`). Esse defeito se chama mojibake. No caminho inverso, abrir um arquivo Latin-1 com `encoding="utf-8"` no Python costuma interromper a leitura com `UnicodeDecodeError`. Se a origem só gera arquivos em Windows-1252, você pode converter na entrada com `iconv -f WINDOWS-1252 -t UTF-8 origem.csv > destino.csv` ou declarar `encoding="cp1252"` no `open()`.',
        },
        {
          k: "texto",
          text: "O segundo vilão silencioso é o BOM (Byte Order Mark): três bytes invisíveis (`EF BB BF`, o caractere `\\ufeff`) que algumas planilhas colocam no início de arquivos UTF-8. Se você abre o CSV com `encoding=\"utf-8\"`, o `csv.DictReader` guarda a primeira coluna como `'\\ufeffporto_id'` em vez de `'porto_id'`, disparando `KeyError` num nome que parece idêntico na tela. Abrir com `encoding=\"utf-8-sig\"` no Python remove o BOM automaticamente quando ele existe e lê normalmente arquivos UTF-8 sem BOM.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Regra prática para abrir CSV em Python",
          text: 'Use `encoding="utf-8-sig"` para ler arquivos UTF-8 vindos de parceiros externos: ele funciona tanto com BOM quanto sem BOM. Só troque para `cp1252` (Windows-1252) ou `latin-1` depois de confirmar a codificação real do arquivo de origem.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "ed04-associar-sintomas-codificacao",
            title: "Ligue o sintoma à causa técnica",
            level: "aquecimento",
            prompt:
              "Quatro problemas apareceram durante a ingestão de arquivos dos portos. Relacione cada sintoma à sua causa provável.",
            pairs: [
              {
                left: "KeyError na primeira coluna mesmo com o nome certo na tela",
                right: "Presença de BOM invisível antes do cabeçalho",
              },
              {
                left: "Palavra embarcação apareceu gravada como embarcaÃ§Ã£o",
                right: "Bytes UTF-8 decodificados como Latin-1",
              },
              {
                left: "Leitura parou com UnicodeDecodeError no meio do texto",
                right: "Arquivo Windows-1252 aberto como se fosse UTF-8",
              },
              {
                left: "Identificador 0014 virou 14 após importação automática",
                right: "Código textual convertido sem critério para inteiro",
              },
            ],
            hints: [
              "O `\\ufeff` só fica no primeiro byte do arquivo, por isso afeta exclusivamente a primeira coluna do cabeçalho.",
              "Mojibake (`Ã§`) acontece quando dois bytes UTF-8 são lidos um por um na tabela Latin-1.",
            ],
            explain:
              "Reconhecer cada sintoma de cara evita tentar corrigir o problema trocando letras com `replace('Ã§', 'ç')`, uma gambiarra frágil que falha no próximo acento diferente.",
          },
        },
      ],
    },
    {
      id: "quebras-de-linha-e-tipagem",
      title: "Quebras de linha em campos, vírgula decimal e vazios",
      covers: [
        "ed-formatos-de-texto-e-codificacao--quebra-de-linha-em-campo",
        "ed-formatos-de-texto-e-codificacao--virgula-decimal-e-vazios",
      ],
      blocks: [
        {
          k: "texto",
          text: "A RFC 4180 permite que um campo entre aspas contenha quebras de linha internas, como uma observação de despacho escrita em duas linhas. Além disso, arquivos vindos do Windows usam `CRLF` (`\\r\\n`) no fim de cada linha, enquanto Linux e macOS usam `LF` (`\\n`). Por causa das quebras internas dentro de aspas, o comando `wc -l` conta linhas físicas, enquanto o leitor de CSV conta registros lógicos: os dois números podem ser diferentes num arquivo totalmente válido.",
        },
        {
          k: "texto",
          text: "Na conversão de texto para tipos de dados, três armadilhas causam erros silenciosos em arquivos brasileiros:",
        },
        {
          k: "lista",
          items: [
            'Vírgula decimal: `"1.250,40"` precisa remover o ponto de milhar e trocar `,` por `.` antes de virar `Decimal("1250.40")`. Se você usar `float`, valores como `1.15 * 100` podem virar `114.99999999999999` e perder centavos ao truncar.',
            'Zeros à esquerda: códigos como `"0014"` (embarcação) ou `"01310-100"` (CEP) nunca devem ser convertidos para inteiro; guarde-os sempre como texto (`str`).',
            'Ausência de valor: em CSV tudo chega como texto. Uma célula vazia vira `""`, a palavra literal `"NULL"` vira a string `\'NULL\'`, e uma coluna faltando no fim da linha vira `None` no `csv.DictReader`. O pipeline precisa padronizar esses três casos explicitamente.',
          ],
        },
        {
          k: "pense",
          question:
            "A tabela de cadastro de embarcações guarda o código como texto (`'0014'`), mas o novo script importou o CSV diário convertendo a coluna para `int` (`14`). O que acontece na hora de cruzar as duas tabelas por `embarcacao_cod`?",
          answer:
            "O cruzamento não encontra correspondência entre `'0014'` e `'14'` (ou dá erro de tipo). Todos os despachos dessa embarcação somem do relatório de frota sem que nenhuma exceção seja lançada durante a carga.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Contagem física versus contagem lógica de registros CSV",
          code: `import csv, io

texto = 'id;obs\\n1;"Primeira linha\\nSegunda linha"\\n2;"Sem quebra"\\n'
linhas_fisicas = len(texto.splitlines())
registros = list(csv.DictReader(io.StringIO(texto), delimiter=";"))
print(f"fisicas={linhas_fisicas} registros={len(registros)}")`,
          output: "fisicas=4 registros=2",
          notes: [
            {
              from: 3,
              text: "O primeiro registro tem uma quebra `\\n` dentro das aspas do campo `obs`.",
            },
            {
              from: 5,
              text: "`csv.DictReader` respeita as aspas e agrupa as duas linhas físicas num único registro lógico.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ed04-prever-linhas-csv",
            title: "Quantas linhas físicas e quantos registros?",
            level: "pratica",
            prompt: "Analise o trecho abaixo em Python. Qual saída exata o programa imprime?",
            lang: "python",
            code: `import csv, io

conteudo = (
    'porto;obs\\n'
    'PRT-MAN;"Chuva forte\\nAtraso de 2h"\\n'
    'PRT-SAN;"Normal"\\n'
    'PRT-BEL;"Lote A\\nLote B\\nLote C"\\n'
)
fisicas = len(conteudo.splitlines())
logicos = len(list(csv.DictReader(io.StringIO(conteudo), delimiter=";")))
print(f"{fisicas} {logicos}")`,
            accept: ["7 3"],
            hints: [
              "Conte o cabeçalho (1) mais cada linha física separada por `\\n` dentro e fora das aspas.",
              "O `DictReader` ignora o cabeçalho na contagem de registros e junta linhas que estão dentro do mesmo par de aspas.",
            ],
            explain:
              "São 7 linhas físicas (1 de cabeçalho + 2 de PRT-MAN + 1 de PRT-SAN + 3 de PRT-BEL), mas apenas 3 registros lógicos. Por isso `wc -l` serve como ordem de grandeza, não como verdade absoluta quando há texto multilinha.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed04-py-converter-decimal-br",
            title: "Converta moeda brasileira para centavos exatos",
            level: "pratica",
            prompt:
              'Implemente `para_centavos(texto)` usando `Decimal` (sem usar `float`).\n- Recebe uma string de valor brasileiro (como `"1.250,40"`, `"12,5"`, `"1,15"` ou `"100"`), podendo conter espaços nas pontas.\n- Se o valor for `None`, vazio após `.strip()` ou a palavra `"NULL"` (em qualquer combinação de maiúsculas/minúsculas), devolva `None`.\n- Caso contrário, remova os pontos de milhar, troque a vírgula decimal por ponto, converta com `Decimal` e devolva o valor inteiro exato em centavos (ex.: `"1.250,40"` -> `125040`, `"1,15"` -> `115`).',
            starter: `from decimal import Decimal


def para_centavos(texto):
    if texto is None:
        return None
    return 0
`,
            solution: `from decimal import Decimal


def para_centavos(texto):
    if texto is None:
        return None
    limpo = texto.strip()
    if not limpo or limpo.upper() == "NULL":
        return None
    normalizado = limpo.replace(".", "").replace(",", ".")
    return int(Decimal(normalizado) * 100)
`,
            tests: [
              {
                name: "converte milhar com ponto e vírgula decimal",
                hint: "Remova `.` primeiro e depois troque `,` por `.`.",
                expr: `para_centavos(" 1.250,40 ")`,
                expect: "125040",
              },
              {
                name: "mantém precisão exata em casos onde float falha (1,15 e 19,99)",
                hint: "Use `Decimal(normalizado) * 100`, nunca `float`.",
                expr: `[para_centavos("1,15"), para_centavos("19,99"), para_centavos("0,29")]`,
                expect: "[115, 1999, 29]",
              },
              {
                name: "aceita uma casa decimal e inteiros sem vírgula",
                expr: `[para_centavos("12,5"), para_centavos("100"), para_centavos("0,05")]`,
                expect: "[1250, 10000, 5]",
              },
              {
                name: "devolve None para vazio, espaços, None e NULL literal",
                hint: "Compare `limpo.upper() == 'NULL'` depois do `.strip()`.",
                expr: `[para_centavos(None), para_centavos(""), para_centavos("   "), para_centavos("NULL"), para_centavos("null")]`,
                expect: "[None, None, None, None, None]",
              },
            ],
            hints: [
              "Faça `limpo = texto.strip()` e teste `not limpo or limpo.upper() == 'NULL'`.",
              "`normalizado = limpo.replace('.', '').replace(',', '.')` transforma `\"1.250,40\"` em `\"1250.40\"`.",
              "Multiplique `Decimal(normalizado)` por `100` e converta o resultado com `int(...)`.",
            ],
            explain:
              "Com `float`, `int(float('1.15') * 100)` devolve `114` em vez de `115` por erro de representação binária. Usar `Decimal` e armazenar em centavos inteiros elimina centavos perdidos no fechamento financeiro.",
          },
        },
      ],
    },
    {
      id: "json-e-jsonl-em-fluxo",
      title: "JSON (RFC 8259) versus JSON Lines (JSONL)",
      covers: [
        "ed-formatos-de-texto-e-codificacao--json-rfc-8259",
        "ed-formatos-de-texto-e-codificacao--jsonl-ndjson",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando os dados têm estrutura aninhada ou listas variáveis (como os sensores de uma embarcação), o CSV fica desajeitado e entra o JSON (RFC 8259). O JSON suporta objetos (`{...}`), arrays (`[...]`), strings com aspas duplas, números, booleanos (`true`/`false`) e `null`. Repare no que ele não tem: não existe tipo nativo para data nem para decimal exato, então datas viajam como string ISO 8601 e valores monetários críticos costumam ir como texto ou centavos inteiros.",
        },
        {
          k: "texto",
          text: "O maior gargalo de usar JSON tradicional em pipelines grandes é colocar 5 milhões de registros dentro de um único array `[ {...}, {...}, ... ]`. Para ler esse arquivo, `json.load()` precisa carregar a árvore inteira na RAM de uma vez, e uma única vírgula faltando na linha 3 milhões invalida o arquivo todo.",
        },
        {
          k: "comparacao",
          left: {
            title: "Array JSON único",
            verdict: "evite",
            code: {
              lang: "json",
              code: `[
  {"id": "M-1", "porto": "PRT-MAN"},
  {"id": "M-2", "porto": "PRT-SAN"}
]`,
            },
          },
          right: {
            title: "JSON Lines (JSONL / NDJSON)",
            verdict: "prefira",
            code: {
              lang: "json",
              code: `{"id": "M-1", "porto": "PRT-MAN"}
{"id": "M-2", "porto": "PRT-SAN"}`,
            },
          },
        },
        {
          k: "texto",
          text: "No JSONL (também chamado de NDJSON, Newline-Delimited JSON), cada linha é um objeto JSON completo e independente. Isso traz três vantagens imediatas na engenharia de dados: leitura em fluxo com memória constante (uma linha por vez), concatenação direta de dois arquivos sem reescrever colchetes e isolamento de erro, já que uma linha corrompida vai para a quarentena sem impedir o processamento das outras.",
        },
        {
          k: "tabela",
          caption: "Quando escolher CSV, TSV, JSON ou JSONL na ingestão",
          head: ["Formato", "Ponto forte", "Cuidado principal"],
          rows: [
            [
              "CSV (`,` ou `;`)",
              "Universal em planilhas e sistemas legados",
              "Conferir delimitador, aspas, BOM e vírgula decimal",
            ],
            [
              "TSV (`\\t`)",
              "Evita conflito com vírgulas em texto livre",
              "Atenção a tabulações acidentais dentro de descrições",
            ],
            [
              "JSON (`[...]`)",
              "Representa objetos aninhados e listas",
              "Arquivo grande num único array estoura a RAM",
            ],
            [
              "JSONL / NDJSON",
              "Leitura em fluxo linha a linha e fácil quarentena",
              "Cada objeto precisa ficar inteiro em uma única linha",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed04-achar-linhas-jsonl",
            title: "Encontre as linhas inválidas no JSONL",
            level: "pratica",
            prompt:
              "O arquivo JSONL abaixo veio de um sensor de câmara fria. Segundo a RFC 8259, cada linha deve ser um objeto JSON válido com aspas duplas nas chaves e strings. Marque exatamente as duas linhas que falharão no `json.loads`.",
            lang: "texto",
            code: `{"emb": "EMB-014", "temp_c": 4.2, "ok": true}
{'emb': 'EMB-015', 'temp_c': 3.8, 'ok': true}
{"emb": "EMB-016", "temp_c": 5.1, "ok": false}
{"emb": "EMB-017", "temp_c": 4.0, "ok": true
{"emb": "EMB-018", "temp_c": null, "ok": true}`,
            lines: [2, 4],
            hints: [
              "A RFC 8259 só aceita aspas duplas em chaves e strings, nunca aspas simples.",
              "Confira também se todo objeto abre e fecha chaves na mesma linha.",
            ],
            explain:
              "A linha 2 usa aspas simples (sintaxe de dicionário Python, inválida em JSON) e a linha 4 veio truncada sem a chave de fechamento `}`. No JSONL, o leitor isola essas duas linhas e aproveita normalmente as linhas 1, 3 e 5.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "ed04-conta-registros-csv",
            title: "Quantas linhas físicas tem o arquivo?",
            level: "aquecimento",
            prompt:
              "Um arquivo CSV válido (com quebra de linha no final) tem 1 linha de cabeçalho e 120 registros lógicos. Entre esses registros, 7 têm uma quebra de linha interna dentro de aspas, e 2 têm duas quebras de linha internas dentro de aspas. Quantas linhas físicas o comando `wc -l` vai reportar?",
            answer: 132,
            tolerance: 0,
            unit: "linhas",
            hints: [
              "Comece com 1 (cabeçalho) + 120 (uma linha por registro).",
              "Some as quebras extras internas: 7 vezes 1, mais 2 vezes 2.",
            ],
            explain:
              "1 + 120 + 7 + 4 = 132 linhas físicas para 120 registros reais. Se o monitoramento comparar `wc -l` direto com a tabela final sem descontar quebras internas, vai disparar alarme falso.",
          },
        },
      ],
    },
    {
      id: "leitura-defensiva-python",
      title: "Leitura defensiva em Python com csv e json",
      covers: ["ed-formatos-de-texto-e-codificacao--leitura-segura-python"],
      blocks: [
        {
          k: "texto",
          text: 'A documentação oficial do módulo `csv` do Python exige abrir o arquivo com `newline=""`. Esse parâmetro desativa a tradução automática de fim de linha do `open()` e entrega o controle ao leitor CSV, evitando linhas em branco duplicadas no Windows e preservando corretamente campos com quebras internas. Quando uma linha traz menos colunas do que o cabeçalho, o `csv.DictReader` preenche as chaves faltantes com `None` (por isso `(row.get("campo") or "").strip()` evita `AttributeError`); quando traz colunas extras, elas vão para a chave `None`.',
        },
        {
          k: "texto",
          text: 'Na leitura de JSONL, chamar `json.loads` dentro de um bloco `try ... except json.JSONDecodeError` impede que uma única linha truncada derrube a carga de milhões de eventos. Também vale conferir `isinstance(obj, dict)`: em JSON válido, uma linha contendo apenas `42` ou `[1, 2]` não lança erro de sintaxe, mas quebra o pipeline logo depois quando você tenta acessar `obj["porto"]`.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Modelo de leitura defensiva para CSV e JSONL",
          code: `import csv
import json

# Leitura segura de CSV brasileiro com possível BOM:
# with open("manifestos.csv", encoding="utf-8-sig", newline="") as f:
#     leitor = csv.DictReader(f, delimiter=";")

# Leitura segura de JSONL isolando linha corrompida:
linhas = ['{"id": 1}', '{quebrado', '{"id": 2}']
ok, erros = [], []
for num, linha in enumerate(linhas, start=1):
    try:
        ok.append(json.loads(linha))
    except json.JSONDecodeError:
        erros.append(num)
print(len(ok), erros)`,
          output: "2 [2]",
          notes: [
            {
              from: 5,
              text: '`encoding="utf-8-sig"` remove BOM se existir, e `newline=""` é obrigatório para `csv`.',
            },
            {
              from: 14,
              text: "Capturar `json.JSONDecodeError` isola apenas a linha quebrada sem esconder outros bugs do código.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "ed04-lacunas-dictreader",
            title: "Configure a abertura segura de CSV",
            level: "pratica",
            prompt:
              "Preencha as três lacunas para abrir `fretes.csv` removendo um eventual BOM UTF-8, seguindo a recomendação oficial de fim de linha do módulo `csv` e usando ponto e vírgula como delimitador.",
            lang: "python",
            template: `with open("fretes.csv", encoding="{{1}}", newline={{2}}) as f:
    leitor = csv.DictReader(f, delimiter="{{3}}")`,
            blanks: [
              { accept: ["utf-8-sig", "utf_8_sig"], ignoreCase: true },
              { accept: ['""', "''"] },
              { accept: [";"] },
            ],
            hints: [
              "A codificação que remove BOM automaticamente em Python termina em `-sig`.",
              'O parâmetro `newline` recebe uma string vazia: `""`.',
            ],
            explain:
              'Esses três argumentos (`utf-8-sig`, `newline=""` e `delimiter=";"`) resolvem de uma vez os três erros mais frequentes ao ingerir CSVs gerados por planilhas no Brasil.',
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed04-py-ler-jsonl-seguro",
            title: "Leia JSONL isolando linhas quebradas",
            level: "pratica",
            prompt:
              "Complete `ler_jsonl_seguro(texto)` usando `json.loads`.\n- Percorra `texto.splitlines()` numerando as linhas a partir de 1 (`enumerate(..., 1)`).\n- Ignore linhas vazias ou só com espaços.\n- Para cada linha não vazia, tente fazer `json.loads`. Aceite o resultado em `validos` apenas se ele for um objeto JSON (`isinstance(obj, dict)`).\n- Se der `json.JSONDecodeError` ou se o JSON não for um dicionário (por exemplo, uma lista ou número), acrescente a tupla `(num_linha, linha.strip())` em `erros`.\n- Devolva `(validos, erros)`.",
            starter: `import json


def ler_jsonl_seguro(texto):
    validos = []
    erros = []
    for num, linha in enumerate(texto.splitlines(), 1):
        if not linha.strip():
            continue
        validos.append(json.loads(linha))
    return validos, erros
`,
            solution: `import json


def ler_jsonl_seguro(texto):
    validos = []
    erros = []
    for num, linha in enumerate(texto.splitlines(), 1):
        limpa = linha.strip()
        if not limpa:
            continue
        try:
            obj = json.loads(limpa)
        except json.JSONDecodeError:
            erros.append((num, limpa))
            continue
        if isinstance(obj, dict):
            validos.append(obj)
        else:
            erros.append((num, limpa))
    return validos, erros
`,
            tests: [
              {
                name: "separa objetos válidos de linhas com JSON quebrado mantendo número da linha",
                hint: "Use `try / except json.JSONDecodeError` dentro do laço.",
                expr: `ler_jsonl_seguro('{"porto": "PRT-MAN"}\\n{quebrado\\n{"porto": "PRT-SAN"}')`,
                expect: `([{'porto': 'PRT-MAN'}, {'porto': 'PRT-SAN'}], [(2, '{quebrado')])`,
              },
              {
                name: "ignora linhas em branco sem perder a numeração original",
                hint: "Continue usando `enumerate(texto.splitlines(), 1)` antes de pular linhas vazias.",
                expr: `ler_jsonl_seguro('{"id": 1}\\n\\n   \\ninvalido')`,
                expect: `([{'id': 1}], [(4, 'invalido')])`,
              },
              {
                name: "rejeita JSON válido que não é objeto (lista ou número)",
                hint: "Confira `isinstance(obj, dict)` antes de colocar em `validos`.",
                expr: `ler_jsonl_seguro('[1, 2, 3]\\n42\\n{"ok": true}')`,
                expect: `([{'ok': True}], [(1, '[1, 2, 3]'), (2, '42')])`,
              },
              {
                name: "texto vazio devolve duas listas vazias",
                expr: `ler_jsonl_seguro("")`,
                expect: "([], [])",
              },
            ],
            hints: [
              "Coloque `obj = json.loads(limpa)` dentro de `try ... except json.JSONDecodeError:`.",
              "Depois de parsear sem erro, verifique `isinstance(obj, dict)` para rejeitar listas ou números soltos.",
            ],
            explain:
              "Guardar o número da linha original junto do texto que falhou permite gerar uma fila de quarentena útil para quem mantém a origem corrigir exatamente o registro estragado.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "ed04-desafio-ler-manifesto-csv",
    title: "Leia o CSV desafiador da Rota Verde Fluvial",
    level: "desafio",
    prompt:
      'Implemente `ler_manifesto_csv(texto)` usando `csv.DictReader`, `io.StringIO` e `Decimal` (sem usar `float`).\n- `texto` é um CSV delimitado por `;` com cabeçalho `embarcacao_cod;porto;frete_brl;obs`, podendo começar com BOM (`\\ufeff`), conter campos entre aspas com `;` ou quebras de linha internas, acentos UTF-8, zeros à esquerda em `embarcacao_cod` e vírgula decimal brasileira em `frete_brl`.\n- Remova o BOM inicial se houver (`texto.lstrip("\\ufeff")`).\n- Pule linhas incompletas em que `embarcacao_cod`, `porto` ou `frete_brl` esteja ausente (`None`) ou vazio após `.strip()`.\n- Devolva uma lista de dicionários no formato:\n  1. `embarcacao_cod`: texto limpo com `.strip()`, preservando zeros à esquerda (ex.: `"0014"`).\n  2. `porto`: texto limpo com `.strip()`, preservando acentos.\n  3. `frete_centavos`: inteiro exato em centavos calculado com `Decimal` (ex.: `"1.250,75"` -> `125075`).\n  4. `obs`: texto limpo com `.strip()` (ou `""` se ausente), trocando quebras de linha internas (`\\r\\n`, `\\n` ou `\\r`) por um único espaço `" "`.',
    starter: `import csv
import io
from decimal import Decimal


def ler_manifesto_csv(texto):
    leitor = csv.DictReader(io.StringIO(texto), delimiter=";")
    return list(leitor)
`,
    solution: `import csv
import io
from decimal import Decimal


def ler_manifesto_csv(texto):
    limpo = texto.lstrip("\\ufeff")
    leitor = csv.DictReader(io.StringIO(limpo), delimiter=";")
    saida = []
    for row in leitor:
        cod = (row.get("embarcacao_cod") or "").strip()
        porto = (row.get("porto") or "").strip()
        frete_raw = (row.get("frete_brl") or "").strip()
        if not cod or not porto or not frete_raw:
            continue
        frete_norm = frete_raw.replace(".", "").replace(",", ".")
        centavos = int(Decimal(frete_norm) * 100)
        obs_raw = (row.get("obs") or "").replace("\\r\\n", " ").replace("\\n", " ").replace("\\r", " ")
        saida.append(
            {
                "embarcacao_cod": cod,
                "porto": porto,
                "frete_centavos": centavos,
                "obs": obs_raw.strip(),
            }
        )
    return saida
`,
    tests: [
      {
        name: "trata BOM, delimitador ponto e vírgula, zeros à esquerda, acentos e vírgula decimal",
        hint: "Remova `\\ufeff` antes de passar o texto para `io.StringIO` e mantenha `embarcacao_cod` como string.",
        expr: `ler_manifesto_csv("\\ufeffembarcacao_cod;porto;frete_brl;obs\\n0014;Santarém;1.250,75;Carga fria\\n")`,
        expect: `[{'embarcacao_cod': '0014', 'porto': 'Santarém', 'frete_centavos': 125075, 'obs': 'Carga fria'}]`,
      },
      {
        name: "respeita ponto e vírgula e quebra de linha dentro de aspas na observação",
        hint: "Use `csv.DictReader` e substitua `\\r\\n` e `\\n` por espaço em `obs`.",
        expr: `ler_manifesto_csv('embarcacao_cod;porto;frete_brl;obs\\n0007;Manaus;1,15;"Lote A; urgente\\nConferir lacre"\\n')`,
        expect: `[{'embarcacao_cod': '0007', 'porto': 'Manaus', 'frete_centavos': 115, 'obs': 'Lote A; urgente Conferir lacre'}]`,
      },
      {
        name: "pula linha com coluna faltando ou campo obrigatório vazio",
        hint: "No `DictReader`, uma coluna faltando no fim da linha chega como `None`.",
        expr: `ler_manifesto_csv("embarcacao_cod;porto;frete_brl;obs\\n0020;Belém;;sem frete\\n0021;Manaus\\n;Santarém;10,00;sem barco\\n0022;Belém;19,99;\\n")`,
        expect: `[{'embarcacao_cod': '0022', 'porto': 'Belém', 'frete_centavos': 1999, 'obs': ''}]`,
      },
      {
        name: "arquivo só com cabeçalho devolve lista vazia",
        expr: `ler_manifesto_csv("\\ufeffembarcacao_cod;porto;frete_brl;obs\\n")`,
        expect: "[]",
      },
    ],
    hints: [
      "Comece com `limpo = texto.lstrip('\\ufeff')` para eliminar o BOM antes de criar o `csv.DictReader`.",
      "Use `(row.get('frete_brl') or '').strip()` para tratar tanto `None` quanto string vazia sem erro.",
      "Em `obs`, substitua primeiro `'\\r\\n'` por `' '`, depois `'\\n'` e `'\\r'` por `' '`, e finalize com `.strip()`.",
    ],
    explain:
      "Essa função resolve na biblioteca padrão todos os defeitos reais da abertura da aula: BOM invisível, ponto e vírgula dentro de aspas, quebra de linha multilinha, acentos UTF-8, zeros à esquerda e precisão exata de centavos sem `float`.",
  },
  recap: [
    'A RFC 4180 cerca campos com delimitador, aspas ou quebra de linha em aspas duplas e escapa aspas internas dobrando-as (`""`).',
    'Abra CSVs externos em Python com `encoding="utf-8-sig"` e `newline=""` para remover BOM invisível e respeitar campos multilinha.',
    "Converta valores monetários brasileiros com `Decimal` (nunca `float`) e mantenha códigos com zero à esquerda como texto.",
    "Prefira JSONL (um objeto por linha) a um único array JSON gigante para ler em fluxo com memória constante e isolar linhas quebradas.",
    "Trate `json.JSONDecodeError` linha a linha para encaminhar registros malformados à quarentena sem perder o resto do lote.",
  ],
};
