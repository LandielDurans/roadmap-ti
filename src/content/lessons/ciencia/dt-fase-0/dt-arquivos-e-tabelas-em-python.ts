import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-arquivos-e-tabelas-em-python",
  opening:
    "Um arquivo CSV exportado pelas estações da Rede Serra Clara chega com temperaturas usando vírgula decimal (`'2,5'`), espaços extras, sensores travados em `-999` e linhas duplicadas do mesmo horário. Quem compara as colunas diretamente como texto vê `'9.5'` parecer maior que `'12.0'` sem nenhum erro na tela. Manipular tabelas primeiro em Python puro mostra exatamente o que acontece em cada linha antes de confiar em bibliotecas de DataFrames.",
  goal: "No fim você lê tabelas CSV com `csv.DictReader`, converte números e datas defensivamente tratando vírgula decimal e marcadores de ausência, agrupa e deduplica registros com `collections`, monta matrizes alinhadas de atributos e alvos e grava tabelas limpas com `pathlib` e `csv.DictWriter`.",
  chapters: [
    {
      id: "leitura-com-dictreader",
      title: "Leitura com csv.DictReader e a armadilha do texto",
      covers: [
        "dt-arquivos-e-tabelas-em-python--leitura-com-dictreader",
        "dt-arquivos-e-tabelas-em-python--tudo-chega-como-string",
      ],
      blocks: [
        {
          k: "texto",
          text: "O módulo nativo `csv` do Python lê arquivos tabulares linha por linha sem carregar pacotes externos. Em vez de acessar colunas por índice numérico frágil (`linha[2]`), prefira `csv.DictReader`: ele usa a primeira linha do arquivo como cabeçalho e entrega cada registro como um dicionário mapeando nome da coluna para valor.",
        },
        {
          k: "texto",
          text: "Ao abrir um arquivo CSV no disco, a documentação oficial do Python recomenda sempre passar `encoding='utf-8'` e `newline=''` dentro de `open(...)`. O parâmetro `newline=''` entrega ao módulo `csv` o controle das quebras de linha, evitando linhas em branco extras no Windows e preservando campos entre aspas que contenham quebras internas. Em planilhas exportadas em português, o separador costuma ser ponto e vírgula (`delimiter=';'`), e arquivos salvos pelo Excel às vezes incluem uma marca invisível no início chamada BOM (Byte Order Mark), que faz a primeira coluna aparecer como `'\\ufeffestacao'`. Nesses casos, abrir com `encoding='utf-8-sig'` remove a marca automaticamente, e inspecionar `leitor.fieldnames` logo na entrada confirma se os nomes das colunas bateram com o esperado.",
        },
        {
          k: "texto",
          text: "A regra mais importante ao ler CSV em Python puro é que todo campo chega como `str` (texto). O `csv.DictReader` não adivinha tipos numéricos nem datas. Se você filtrar diretamente `linha['temp'] > '12.0'`, o Python compara caractere por caractere em ordem alfabética: `'9.5' > '12.0'` devolve `True` porque `'9'` vem depois de `'1'`. Converter cada coluna para `float`, `int` ou `date` logo na entrada elimina essa classe inteira de erros silenciosos.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Lendo CSV em memória com io.StringIO e convertendo tipos",
          code: `import csv
import io

bruto = "estacao;temp_c\\nSC-01;9.5\\nSC-02;12.0\\n"
leitor = csv.DictReader(io.StringIO(bruto), delimiter=";")
for linha in leitor:
    print(linha["estacao"], linha["temp_c"] > "12.0", float(linha["temp_c"]) > 12.0)`,
          notes: [
            {
              from: 5,
              text: "`io.StringIO` transforma uma string em objeto de arquivo, ideal para testes rápidos sem tocar no disco.",
            },
            {
              from: 7,
              text: "Na primeira linha, a comparação textual `'9.5' > '12.0'` dá `True`, enquanto a comparação numérica dá `False`.",
            },
          ],
          output: `SC-01 True False
SC-02 False False`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "dt04-prever-string-vs-float",
            title: "Texto versus número na comparação de temperaturas",
            level: "aquecimento",
            prompt: "Preveja exatamente as duas linhas impressas pelo trecho abaixo.",
            lang: "python",
            code: `print("9.5" > "12.0")
print(float("9.5") > float("12.0"))`,
            accept: ["True\nFalse"],
            hints: [
              "Na comparação de strings, `'9'` é comparado com `'1'` antes de olhar os outros dígitos.",
              "Depois de converter com `float(...)`, a comparação é numérica.",
            ],
            explain:
              "Comparar strings numéricas sem converter é uma das fontes mais silenciosas de bug em filtros de tabelas, pois não dispara exceção alguma e inverte justamente números com quantidades diferentes de dígitos.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt04-quiz-newline-csv",
            title: "Por que abrir CSV com newline=''?",
            level: "aquecimento",
            prompt:
              "Ao abrir um arquivo CSV no disco com `open('leituras.csv', 'r', encoding='utf-8', newline='')`, qual é o papel do argumento `newline=''`?",
            options: [
              {
                text: "Deixar o módulo `csv` controlar as quebras de linha corretamente, inclusive em campos com aspas.",
                correct: true,
                feedback:
                  "Exato. Sem `newline=''`, a tradução automática de fim de linha do Python conflita com o parser do módulo `csv`, gerando linhas extras no Windows ou quebrando textos multilinha.",
              },
              {
                text: "Remover todas as quebras de linha do arquivo e juntar a tabela inteira em uma única string.",
                correct: false,
                feedback:
                  "`newline=''` não apaga quebras de linha; ele desativa a tradução prévia do `open` para que o próprio módulo `csv` interprete cada fim de registro.",
              },
              {
                text: "Converter automaticamente campos numéricos de `str` para `float` durante a leitura.",
                correct: false,
                feedback:
                  "O módulo `csv` sempre entrega textos (`str`). A conversão numérica continua sendo responsabilidade do seu código.",
              },
              {
                text: "Trocar automaticamente o delimitador de ponto e vírgula para vírgula em arquivos brasileiros.",
                correct: false,
                feedback:
                  "O delimitador é configurado pelo argumento `delimiter=';'` em `csv.DictReader`, não por `newline`.",
              },
            ],
            hints: [
              "Pense em quem deve decidir onde termina um registro CSV quando um campo entre aspas tem quebra de linha interna.",
            ],
            explain:
              "Seguir o idioma oficial `open(caminho, encoding='utf-8', newline='')` evita diferenças sutis entre Linux, macOS e Windows ao ler e gravar arquivos CSV.",
          },
        },
      ],
    },
    {
      id: "sujeira-virgula-e-vazios",
      title: "Vírgula decimal, vazios e valores sentinela",
      covers: ["dt-arquivos-e-tabelas-em-python--virgula-decimal-e-vazios"],
      blocks: [
        {
          k: "texto",
          text: "Arquivos reais raramente chegam limpos. Nas estações da Rede Serra Clara, quatro tipos de sujeira aparecem na mesma planilha: vírgula decimal (`'12,4'` em vez de `'12.4'`), espaços ao redor do texto (`' 8.2 '`), marcadores explícitos de ausência (`''`, `'NA'`, `'null'`, `'--'`) e códigos sentinela de falha de hardware como `-999` ou `999.9`. Também ocorrem linhas truncadas, com menos colunas do que o cabeçalho: nesses casos, o `csv.DictReader` preenche os campos faltantes com `None` (ou o valor de `restval`), e colunas sobrando vão para a chave `None` (ou `restkey`). Tratar `None` explicitamente protege o parser contra esses cortes.",
        },
        {
          k: "texto",
          text: "Misturar limpeza com lógica de negócio espalha `try`/`except` por todo o código. O padrão limpo é concentrar a conversão numa função pequena e testável que normaliza o texto (`strip()` e `replace(',', '.')`), descarta marcadores de ausência, tenta converter para `float`, verifica se o número é finito e se está dentro da faixa física aceitável (por exemplo, `-20.0` a `55.0` graus Celsius para temperatura ambiente na serra). Sempre que uma linha é descartada, contabilize o motivo num contador de auditoria.",
        },
        {
          k: "tabela",
          caption: "Quatro sinais de sujeira comuns em CSVs de campo e como tratá-los",
          head: ["Sinal encontrado", "Exemplo bruto", "Tratamento defensivo"],
          rows: [
            ["Vírgula decimal", "`'12,4'`", "Trocar `','` por `'.'` antes de chamar `float(...)`."],
            ["Espaços sobrando", "`'  8.2  '`", "Aplicar `.strip()` em todos os campos de texto."],
            [
              "Marcador de ausência",
              "`''`, `'NA'`, `'null'`",
              "Normalizar para minúsculas e devolver `None`.",
            ],
            [
              "Valor sentinela ou extremo",
              "`'-999'`, `'inf'`",
              "Verificar `math.isfinite` e faixa física da grandeza.",
            ],
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Valor sentinela não falha no float()",
          text: "`float('-999')` converte sem lançar `ValueError` e entra silenciosamente na média, derrubando a temperatura média do talhão em dezenas de graus. Toda leitura física precisa de checagem de intervalo válido além da conversão de tipo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt04-py-converter-leitura",
            title: "Limpe uma leitura textual de temperatura",
            level: "pratica",
            prompt:
              "Complete `limpar_temperatura(bruto)` em Python puro (`math`):\n- Se `bruto` for `None`, devolva `None`.\n- Remova espaços nas pontas e trate textos vazios ou marcadores `'NA'`, `'N/A'` e `'NULL'` (sem diferenciar maiúsculas e minúsculas) devolvendo `None`.\n- Troque vírgula decimal `','` por ponto `'.'` e converta para `float` (se falhar com `ValueError`, devolva `None`).\n- Descarte valores não finitos (`nan`, `inf`) e valores fora da faixa física fechada `[-20.0, 55.0]` devolvendo `None`.\n- Caso contrário, devolva o `float` limpo.",
            starter: `import math


def limpar_temperatura(bruto):
    if bruto is None:
        return None
    return float(bruto)


print(limpar_temperatura(" 12,4 "))
`,
            solution: `import math

AUSENTES = {"", "na", "n/a", "null"}


def limpar_temperatura(bruto):
    if bruto is None:
        return None
    texto = str(bruto).strip()
    if texto.lower() in AUSENTES:
        return None
    try:
        valor = float(texto.replace(",", "."))
    except ValueError:
        return None
    if not math.isfinite(valor) or valor < -20.0 or valor > 55.0:
        return None
    return valor


print(limpar_temperatura(" 12,4 "))
`,
            tests: [
              {
                name: "limpa espaços e vírgula decimal mantendo valores dentro da faixa",
                hint: "Use `strip()` e `replace(',', '.')` antes de `float(...)`.",
                expr: "[limpar_temperatura(' 12,4 '), limpar_temperatura('-20.0'), limpar_temperatura('55,0'), limpar_temperatura('0')]",
                expect: "[12.4, -20.0, 55.0, 0.0]",
              },
              {
                name: "devolve None para vazios, marcadores de ausência e None",
                hint: "Normalize para minúsculas ao comparar com `{'', 'na', 'n/a', 'null'}`.",
                expr: "[limpar_temperatura(None), limpar_temperatura('   '), limpar_temperatura('NA'), limpar_temperatura('null'), limpar_temperatura('N/a')]",
                expect: "[None, None, None, None, None]",
              },
              {
                name: "descarta texto inválido, nan e sentinelas fora de [-20, 55]",
                hint: "Capture `ValueError` e verifique `math.isfinite(valor)` e `-20.0 <= valor <= 55.0`.",
                expr: "[limpar_temperatura('erro'), limpar_temperatura('nan'), limpar_temperatura('-999'), limpar_temperatura('55.1'), limpar_temperatura('-20.1')]",
                expect: "[None, None, None, None, None]",
              },
            ],
            hints: [
              "Faça `texto = str(bruto).strip()` depois de checar `bruto is None`.",
              "Converta dentro de `try: valor = float(texto.replace(',', '.')) except ValueError: return None`.",
              "Por fim, cheque `math.isfinite(valor)` e `-20.0 <= valor <= 55.0`.",
            ],
            explain:
              "Uma função de limpeza isolada resolve espaços, vírgula decimal, marcadores de ausência, `nan` e sentinelas como `-999` num único ponto auditável, pronta para ser reutilizada em qualquer script de ingestão.",
          },
        },
      ],
    },
    {
      id: "datas-com-datetime",
      title: "Datas sem ambiguidade com datetime e ISO 8601",
      covers: ["dt-arquivos-e-tabelas-em-python--datas-com-datetime"],
      blocks: [
        {
          k: "texto",
          text: "Datas em formato local (`04/07/2026`) geram dois problemas clássicos: ambiguidade entre 4 de julho e 7 de abril, e ordenação incorreta quando comparadas como texto (`'05/08/2026'` vem antes de `'12/07/2026'` na ordem alfabética porque `'05' < '12'`). Por isso, em ciência de dados, o padrão para armazenar e ordenar datas é o ISO 8601: `YYYY-MM-DD` (ou `YYYY-MM-DDTHH:MM:SS` com horário).",
        },
        {
          k: "texto",
          text: "Na biblioteca padrão `datetime`, use `date.fromisoformat('2026-07-04')` (ou `datetime.fromisoformat(...)`) para ler strings em ISO 8601 rapidamente. Quando um arquivo legado traz datas no padrão brasileiro (`'04/07/2026'`), converta explicitamente com `datetime.strptime(texto, '%d/%m/%Y').date()` dentro de um `try`/`except ValueError` para rejeitar datas impossíveis como `'31/02/2026'`, e reescreva sempre em ISO 8601 (`.isoformat()`) na tabela tratada.",
        },
        {
          k: "texto",
          text: "Separar `date` (apenas ano, mês e dia) de `datetime` (data com hora, minuto e segundo) também evita confusões ao cruzar tabelas. Se uma tabela traz leituras diárias e outra traz leituras horárias, converta ambas explicitamente para o mesmo grão antes de comparar ou montar chaves de junção. Quando o arquivo mistura horários de sensores em relógios locais e UTC, documente o fuso no cabeçalho ou no sufixo ISO (`-03:00` ou `Z`) para não deslocar a madrugada de geada em três horas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "dt04-achar-ordenacao-data",
            title: "Ache o erro na ordenação cronológica",
            level: "pratica",
            prompt:
              "O trecho abaixo tenta ordenar registros de geada da data mais antiga para a mais recente, mas coloca `05/08/2026` antes de `12/07/2026`. Marque a linha responsável pelo erro.",
            lang: "python",
            code: `from datetime import datetime

registros = [
    {"data": "12/07/2026", "temp": 1.2},
    {"data": "05/08/2026", "temp": 0.8},
]
ordenados = sorted(registros, key=lambda r: r["data"])
print(ordenados[0]["data"])`,
            lines: [7],
            hints: [
              "Veja qual chave está sendo usada dentro do `sorted(...)`.",
              "O formato `DD/MM/AAAA` em texto ordena primeiro pelo dia, não pelo ano e mês.",
            ],
            explain:
              "A linha 7 ordena pela string `'DD/MM/AAAA'`, onde `'05/08/2026' < '12/07/2026'`. O correto é converter com `datetime.strptime(r['data'], '%d/%m/%Y')` na chave de ordenação (ou converter a coluna para ISO `YYYY-MM-DD` antes).",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "dt04-lacunas-datetime",
            title: "Converta uma data brasileira para ISO 8601",
            level: "aquecimento",
            prompt:
              "Complete as lacunas para interpretar `'14/07/2026'` no formato dia/mês/ano com `datetime.strptime` e devolver `'2026-07-14'` em ISO 8601.",
            lang: "python",
            template: `from datetime import datetime

def para_iso(texto: str) -> str:
    dt = datetime.{{1}}(texto.strip(), "{{2}}")
    return dt.date().{{3}}()`,
            blanks: [{ accept: ["strptime"] }, { accept: ["%d/%m/%Y"] }, { accept: ["isoformat"] }],
            hints: [
              "O método que lê uma string usando um formato explícito se chama `strptime`.",
              "Dia é `%d`, mês é `%m` e ano com quatro dígitos é `%Y`.",
            ],
            explain:
              "`strptime` com formato explícito rejeita datas inválidas com `ValueError` e `.isoformat()` padroniza a saída em `YYYY-MM-DD`, pronta para ordenação e junções temporais.",
          },
        },
      ],
    },
    {
      id: "agregacoes-e-duplicatas",
      title: "Agrupamentos com collections e controle de duplicatas",
      covers: [
        "dt-arquivos-e-tabelas-em-python--agregacoes-com-collections",
        "dt-arquivos-e-tabelas-em-python--deteccao-de-duplicatas",
      ],
      blocks: [
        {
          k: "texto",
          text: "Depois de limpar cada linha, a etapa seguinte costuma ser agrupar leituras por estação ou talhão e contar motivos de descarte. O módulo `collections` torna isso direto em uma única passagem pela tabela: `defaultdict(list)` cria automaticamente uma lista vazia na primeira vez que uma estação aparece, e `Counter` contabiliza frequências de categorias ou códigos de erro sem precisar escrever `if chave not in mapa`.",
        },
        {
          k: "texto",
          text: "Na mesma passagem, você detecta registros duplicados mantendo um `set` com a chave natural do grão, por exemplo `vistos = set()` guardando tuplas `(estacao_id, data_hora)`. Quando uma tupla já está em `vistos`, o código aplica uma política explícita e documentada: manter a primeira leitura válida (descartando reenvios), manter a última se o reenvio representar correção oficial, ou colocar ambos em quarentena quando os valores divergem entre si. Nunca deixe duplicatas passarem despercebidas, pois uma estação reenviada duas vezes dobra o peso dela na média. O mesmo conjunto de chaves permite detectar lacunas temporais comparando os dias observados de cada estação com o calendário esperado do mês.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Agrupando temperaturas e contando descartes em uma passagem",
          code: `from collections import Counter, defaultdict

por_estacao = defaultdict(list)
motivos = Counter()
vistos = set()

for est, dia, temp in [("SC-01", "2026-07-01", 2.0), ("SC-01", "2026-07-01", 2.0), ("SC-02", "2026-07-01", None)]:
    if temp is None:
        motivos["ausente"] += 1
        continue
    chave = (est, dia)
    if chave in vistos:
        motivos["duplicada"] += 1
        continue
    vistos.add(chave)
    por_estacao[est].append(temp)

print(dict(por_estacao), dict(motivos))`,
          notes: [
            {
              from: 11,
              text: "A tupla `(est, dia)` forma a chave imutável para rastrear duplicatas no `set`.",
            },
            {
              from: 16,
              text: "`defaultdict(list)` evita checar se a estação já existe no dicionário.",
            },
          ],
          output: `{'SC-01': [2.0]} {'duplicada': 1, 'ausente': 1}`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt04-py-deduplicar-estacoes",
            title: "Deduplique leituras por (estacao, data) e conte por estação",
            level: "pratica",
            prompt:
              "Complete `deduplicar_leituras(registros)` usando `collections` (ou dicionários/conjuntos puros).\nCada item de `registros` é `{'estacao': str, 'data': str, 'temp': float | None}`:\n- Ignore registros onde `temp` seja `None`.\n- Considere duplicata qualquer registro válido cuja tupla `(estacao, data)` já tenha sido vista antes; mantenha apenas a primeira ocorrência válida.\n- Devolva uma tupla `(contagem_por_estacao, duplicatas)` onde `contagem_por_estacao` é um `dict` com o total de leituras válidas únicas por estação e `duplicatas` é o inteiro de leituras válidas descartadas por repetição.",
            starter: `from collections import Counter


def deduplicar_leituras(registros):
    contagem = Counter()
    for r in registros:
        contagem[r["estacao"]] += 1
    return dict(contagem), 0


print(deduplicar_leituras([{"estacao": "SC-01", "data": "2026-07-01", "temp": 3.0}]))
`,
            solution: `from collections import Counter


def deduplicar_leituras(registros):
    contagem = Counter()
    vistos = set()
    duplicatas = 0
    for r in registros:
        if r.get("temp") is None:
            continue
        chave = (r["estacao"], r["data"])
        if chave in vistos:
            duplicatas += 1
            continue
        vistos.add(chave)
        contagem[r["estacao"]] += 1
    return dict(contagem), duplicatas


print(deduplicar_leituras([{"estacao": "SC-01", "data": "2026-07-01", "temp": 3.0}]))
`,
            tests: [
              {
                name: "mantém primeira leitura válida e conta duplicatas corretamente",
                hint: "Guarde `(estacao, data)` num `set` apenas depois de confirmar que `temp is not None`.",
                expr: `(lambda res: (dict(res[0]), res[1]))(deduplicar_leituras([
                  {"estacao": "SC-01", "data": "2026-07-01", "temp": 2.0},
                  {"estacao": "SC-01", "data": "2026-07-01", "temp": 2.5},
                  {"estacao": "SC-01", "data": "2026-07-02", "temp": 0.0},
                  {"estacao": "SC-02", "data": "2026-07-01", "temp": 4.0},
                ]))`,
                expect: "({'SC-01': 2, 'SC-02': 1}, 1)",
              },
              {
                name: "registro com temp None não bloqueia uma leitura válida da mesma chave depois",
                hint: "Verifique `temp is None` antes de marcar a chave em `vistos`.",
                expr: `(lambda res: (dict(res[0]), res[1]))(deduplicar_leituras([
                  {"estacao": "SC-01", "data": "2026-07-01", "temp": None},
                  {"estacao": "SC-01", "data": "2026-07-01", "temp": 1.5},
                ]))`,
                expect: "({'SC-01': 1}, 0)",
              },
              {
                name: "lista vazia devolve dicionário vazio e zero duplicatas",
                expr: "(lambda res: (dict(res[0]), res[1]))(deduplicar_leituras([]))",
                expect: "({}, 0)",
              },
            ],
            hints: [
              "Cheque `if r.get('temp') is None: continue` antes de consultar `vistos`.",
              "Atenção ao `0.0`: use `is None`, nunca `if not r['temp']`.",
            ],
            explain:
              "Descartar registros inválidos antes de gravar a chave em `vistos` garante que uma linha quebrada enviada primeiro não impeça a chegada da leitura válida daquela mesma estação e data.",
          },
        },
      ],
    },
    {
      id: "montar-matriz-x-e-y",
      title: "Separar atributos (X) e alvos (y) com alinhamento exato",
      covers: ["dt-arquivos-e-tabelas-em-python--montar-matriz-de-atributos"],
      blocks: [
        {
          k: "texto",
          text: "Quando os registros estão limpos e sem duplicatas, o último passo antes da modelagem é separar as entradas (`X`, lista de dicionários ou vetores de atributos) da variável alvo (`y`, lista de rótulos ou valores numéricos). O contrato fundamental dessa etapa é o alinhamento por índice: `X[i]` e `y[i]` precisam descrever exatamente a mesma observação (o mesmo talhão na mesma noite).",
        },
        {
          k: "texto",
          text: "Um erro frequente é filtrar linhas inválidas em `X` num laço separado e filtrar `y` em outro laço, ou ordenar `X` sem ordenar `y` junto. Se um registro perder o alvo ou uma entrada obrigatória, descarte o par completo no mesmo ponto do código, garantindo `len(X) == len(y)` e preservação exata da correspondência.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Montando X e y alinhados na mesma passagem",
          code: `X, y = [], []
registros = [
    {"temp_18h": 5.2, "umidade": 84.0, "geada": 1},
    {"temp_18h": None, "umidade": 70.0, "geada": 0},
    {"temp_18h": 11.4, "umidade": 62.0, "geada": 0},
]
for r in registros:
    if r["temp_18h"] is None or r["umidade"] is None or r["geada"] is None:
        continue
    X.append({"temp_18h": r["temp_18h"], "umidade": r["umidade"]})
    y.append(r["geada"])
print(len(X), len(y), X[0], y[0])`,
          notes: [
            {
              from: 8,
              text: "Qualquer ausência nos atributos ou no alvo descarta o registro inteiro antes de anexar.",
            },
            {
              from: 10,
              text: "`X` e `y` crescem juntos na mesma iteração, mantendo o alinhamento por índice.",
            },
          ],
          output: "2 2 {'temp_18h': 5.2, 'umidade': 84.0} 1",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt04-quiz-alinhamento-xy",
            title: "Como evitar desalinhamento entre X e y?",
            level: "aquecimento",
            prompt:
              "Você limpou uma tabela de 100 noites da Rede Serra Clara e precisa construir `X` (atributos às 18h) e `y` (se houve geada na madrugada). Algumas linhas têm `temp_18h` ausente e outras têm o alvo ausente. Qual abordagem preserva o alinhamento exato?",
            options: [
              {
                text: "Validar atributos e alvo juntos na mesma iteração e só anexar a `X` e `y` quando ambos forem válidos.",
                correct: true,
                feedback:
                  "Exato. Inserir em `X` e `y` no mesmo bloco após validar ambos garante que `X[i]` sempre corresponde a `y[i]` e que `len(X) == len(y)`.",
              },
              {
                text: "Limpar `X` primeiro, limpar `y` em outro script e depois truncar a lista maior no final.",
                correct: false,
                feedback:
                  "Se `X` perdeu a linha 10 e `y` perdeu a linha 42, truncar no final deixa os tamanhos iguais, mas embaralha todas as noites entre a linha 10 e a 42.",
              },
              {
                text: "Ordenar `X` por temperatura e ordenar `y` separadamente por data antes de treinar.",
                correct: false,
                feedback:
                  "Ordenar `X` e `y` por critérios diferentes destrói completamente o pareamento entre entrada e resposta.",
              },
              {
                text: "Trocar valores ausentes de `y` por `0` sem verificar se houve geada naquela noite.",
                correct: false,
                feedback:
                  "Inventar rótulo `0` (sem geada) quando o sensor falhou ensina o modelo a errar justamente nas noites sem medição.",
              },
            ],
            hints: [
              "Pense no que acontece com o índice `i` quando uma linha é removida de `X` mas não de `y`.",
            ],
            explain:
              "Desalinhamento silencioso entre `X` e `y` produz modelos com desempenho equivalente ao acaso sem levantar nenhuma exceção. Sempre valide, filtre e ordene o registro inteiro antes de separar `X` e `y`.",
          },
        },
      ],
    },
    {
      id: "escrita-e-pathlib",
      title: "Caminhos portáteis com pathlib e escrita com DictWriter",
      covers: ["dt-arquivos-e-tabelas-em-python--escrita-e-pathlib"],
      blocks: [
        {
          k: "texto",
          text: "Concatenar caminhos de pasta com `'data\\\\raw\\\\' + nome` quebra no Linux e no macOS, enquanto barras fixas geram confusão no Windows. O módulo `pathlib` resolve isso com `Path`: você junta diretórios usando o operador `/` (`Path('data') / 'processed' / 'leituras_limpas.csv'`), cria pastas intermediárias com `caminho.parent.mkdir(parents=True, exist_ok=True)`, lista arquivos mensais em ordem determinística com `sorted(pasta.glob('*.csv'))` e trabalha do mesmo jeito em qualquer sistema operacional. Usar caminhos relativos à raiz do projeto em vez de caminhos absolutos da sua máquina é o primeiro passo para o script rodar no computador de outra pessoa.",
        },
        {
          k: "texto",
          text: "Para gravar a tabela tratada de volta em CSV, use `csv.DictWriter(arquivo, fieldnames=colunas)` com `encoding='utf-8'` e `newline=''`. Chame `escritor.writeheader()` uma vez para gravar o cabeçalho fixo e depois `escritor.writerows(linhas_limpas)`. Se os dicionários internos tiverem campos auxiliares que você não quer exportar, passe `extrasaction='ignore'` para o `DictWriter` descartar chaves fora de `fieldnames` sem lançar `ValueError`. Feche o processo imprimindo um resumo curto de auditoria com total de linhas lidas, válidas gravadas e contagem de descartes por motivo: esse log rápido permite conferir em segundos se o lote do dia chegou saudável.",
        },
        {
          k: "pense",
          question:
            "Por que um script de preparo deve sempre gravar o resultado em `data/processed/` sem sobrescrever o arquivo original em `data/raw/`?",
          answer:
            "Porque manter `data/raw/` somente leitura garante que você possa corrigir uma regra de limpeza (por exemplo, ajustar a faixa de umidade) e reprocessar todo o histórico do zero sem perder os registros brutos recebidos das estações.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "dt04-ordem-pipeline-csv",
            title: "Ordene o fluxo de preparo de um CSV em Python puro",
            level: "pratica",
            prompt:
              "Ordene as cinco etapas de um script limpo que transforma um CSV bruto de estações da Rede Serra Clara em um arquivo tratado pronto para modelagem.",
            items: [
              "Montar caminhos de entrada e saída com `pathlib.Path` e abrir o bruto com `csv.DictReader`",
              "Converter números e datas defensivamente, descartando ausentes, sentinelas e faixas inválidas",
              "Deduplicar registros pela chave natural `(estacao, data)` contabilizando os motivos de descarte",
              "Gravar os registros limpos com `csv.DictWriter`, `newline=''` e `writeheader()`",
              "Imprimir o relatório de auditoria com linhas lidas, gravadas e descartadas por motivo",
            ],
            hints: [
              "Antes de deduplicar leituras válidas, você precisa abrir o arquivo e converter/validar cada campo.",
              "A escrita com `DictWriter` e o relatório final encerram o fluxo.",
            ],
            explain:
              "Separar leitura, limpeza, deduplicação, escrita e auditoria em etapas claras torna o script fácil de testar e evita que um arquivo corrompido contamine a pasta de dados tratados.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "dt04-py-resumir-csv-serra-clara",
    title: "Limpe e agregue um CSV bruto da Rede Serra Clara",
    level: "desafio",
    prompt:
      "Implemente `resumir_talhoes_csv(texto_csv)` usando apenas a biblioteca padrão do Python (`csv`, `io`, `math`, `collections`).\nO texto CSV usa vírgula `,` como delimitador e tem cabeçalho `talhao,data,temp_c,umidade`.\nRegras:\n- Leia as linhas com `csv.DictReader(io.StringIO(texto_csv.strip()))`.\n- Em cada linha, remova espaços e troque vírgula decimal por ponto se houver; ignore a linha se `talhao` ou `data` estiverem vazios, se `temp_c` ou `umidade` não puderem virar `float` finito, se `temp_c` estiver fora de `[-20.0, 55.0]` ou se `umidade` estiver fora de `[0.0, 100.0]`.\n- Deduplique pela chave `(talhao, data)` mantendo apenas a primeira leitura válida.\n- Devolva um dicionário `{talhao: {'min_temp': float, 'media_umidade': float, 'validas': int}}`, com `min_temp` e `media_umidade` arredondados para 2 casas decimais (`round(..., 2)`), contendo apenas os talhões com pelo menos 1 leitura válida.",
    starter: `import csv
import io
import math
from collections import defaultdict


def resumir_talhoes_csv(texto_csv):
    leitor = csv.DictReader(io.StringIO(texto_csv.strip()))
    por_talhao = defaultdict(list)
    for linha in leitor:
        por_talhao[linha["talhao"]].append(float(linha["temp_c"]))
    return {}


amostra = """talhao,data,temp_c,umidade
T-01,2026-07-01,2.5,80
T-01,2026-07-02,1.0,90
"""
print(resumir_talhoes_csv(amostra))
`,
    solution: `import csv
import io
import math
from collections import defaultdict


def _para_float(texto):
    if texto is None:
        return None
    limpo = texto.strip()
    if not limpo:
        return None
    try:
        valor = float(limpo.replace(",", "."))
    except ValueError:
        return None
    return valor if math.isfinite(valor) else None


def resumir_talhoes_csv(texto_csv):
    if not texto_csv or not texto_csv.strip():
        return {}
    leitor = csv.DictReader(io.StringIO(texto_csv.strip()))
    vistos = set()
    temps = defaultdict(list)
    umidades = defaultdict(list)
    for linha in leitor:
        talhao = (linha.get("talhao") or "").strip()
        data = (linha.get("data") or "").strip()
        if not talhao or not data:
            continue
        t = _para_float(linha.get("temp_c"))
        u = _para_float(linha.get("umidade"))
        if t is None or u is None:
            continue
        if not (-20.0 <= t <= 55.0) or not (0.0 <= u <= 100.0):
            continue
        chave = (talhao, data)
        if chave in vistos:
            continue
        vistos.add(chave)
        temps[talhao].append(t)
        umidades[talhao].append(u)
    resumo = {}
    for talhao in temps:
        ts = temps[talhao]
        us = umidades[talhao]
        resumo[talhao] = {
            "min_temp": round(min(ts), 2),
            "media_umidade": round(sum(us) / len(us), 2),
            "validas": len(ts),
        }
    return resumo


amostra = """talhao,data,temp_c,umidade
T-01,2026-07-01,2.5,80
T-01,2026-07-02,1.0,90
"""
print(resumir_talhoes_csv(amostra))
`,
    tests: [
      {
        name: "agrega temperatura mínima, umidade média e contagem por talhão",
        hint: "Converta `temp_c` e `umidade` para `float` e agrupe por `talhao`.",
        expr: `dict(resumir_talhoes_csv("""talhao,data,temp_c,umidade
T-01,2026-07-01,2.5,80
T-01,2026-07-02,1.0,90
T-02,2026-07-01,4.0,70
"""))`,
        expect:
          "{'T-01': {'min_temp': 1.0, 'media_umidade': 85.0, 'validas': 2}, 'T-02': {'min_temp': 4.0, 'media_umidade': 70.0, 'validas': 1}}",
      },
      {
        name: "descarta sentinelas, vazios, texto inválido e duplicatas de (talhao, data)",
        hint: "Valide `temp_c` em `[-20, 55]` e `umidade` em `[0, 100]` antes de registrar `(talhao, data)` em `vistos`.",
        expr: `dict(resumir_talhoes_csv("""talhao,data,temp_c,umidade
T-01,2026-07-01,-999,80
T-01,2026-07-01,2.0,82
T-01,2026-07-01,5.0,40
T-01,2026-07-02,NA,85
T-02,2026-07-01,3.5,120
T-03,2026-07-01,0.0,0.0
"""))`,
        expect:
          "{'T-01': {'min_temp': 2.0, 'media_umidade': 82.0, 'validas': 1}, 'T-03': {'min_temp': 0.0, 'media_umidade': 0.0, 'validas': 1}}",
      },
      {
        name: "aceita vírgula decimal entre aspas e espaços extras",
        hint: "Campos com vírgula dentro de aspas no CSV chegam com `,` no valor; aplique `strip()` e `replace(',', '.')`.",
        expr: `dict(resumir_talhoes_csv('talhao,data,temp_c,umidade\\n T-04 ,2026-07-01," 1,5 "," 85,5 "\\n'))`,
        expect: "{'T-04': {'min_temp': 1.5, 'media_umidade': 85.5, 'validas': 1}}",
      },
      {
        name: "CSV vazio ou só cabeçalho devolve dicionário vazio",
        expr: "[dict(resumir_talhoes_csv('')), dict(resumir_talhoes_csv('talhao,data,temp_c,umidade\\n'))]",
        expect: "[{}, {}]",
      },
    ],
    hints: [
      "Escreva uma função auxiliar `_para_float(texto)` que trata `None`, espaços, vírgula decimal, `ValueError` e `math.isfinite`.",
      "Valide a linha inteira (`talhao`, `data`, faixa de `temp_c` e `umidade`) antes de adicionar `(talhao, data)` ao conjunto `vistos`.",
      "Calcule `round(min(ts), 2)` e `round(sum(us) / len(us), 2)` apenas para os talhões que ficaram com leituras válidas.",
    ],
    explain:
      "Essa função reúne todo o preparo tabular essencial em Python puro: leitura estruturada, limpeza defensiva, limites físicos, deduplicação por chave natural e agregação por entidade, sem depender de nenhuma biblioteca externa.",
  },
  recap: [
    "Leia arquivos CSV com `csv.DictReader`, `encoding='utf-8'`, `newline=''` e delimitador explícito.",
    "Todo campo de CSV chega como `str`: converta para `float`, `int` ou `date` antes de comparar ou filtrar.",
    "Centralize limpeza de vírgula decimal, espaços, marcadores de ausência e valores sentinela com checagem de faixa física.",
    "Padronize datas em ISO 8601 (`YYYY-MM-DD`) com `datetime` para evitar ambiguidade e ordenação errada.",
    "Use `defaultdict`, `Counter` e `set` para agrupar, deduplicar e auditar descartes, preservando o alinhamento exato entre `X` e `y`.",
  ],
};
