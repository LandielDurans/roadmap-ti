import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-testes-de-pipeline-em-python",
  opening:
    "Na Rota Verde Fluvial, alguém ajustou a conversão de vírgula decimal no parser de fretes para consertar um arquivo vindo de Santarém. O ajuste passou no teste manual com aquele arquivo, mas três dias depois descobriu-se que ele passou a descartar a última linha de arquivos sem quebra de linha no final. Sem testes automatizados, cada correção vira uma aposta contra o histórico do pipeline.",
  goal: "No fim você separa funções puras de transformação do código de I/O, usa `pytest` com `tmp_path` e `@pytest.mark.parametrize` para cobrir casos de borda, escreve testes de idempotência e regressão de esquema, gera dados sintéticos reproduzíveis com semente fixa e valida a força dos próprios testes com mutações intencionais.",
  chapters: [
    {
      id: "separar-logica-de-io",
      title: "Separar lógica pura de I/O e organizar a velocidade da suíte",
      covers: [
        "ed-testes-de-pipeline-em-python--separar-logica-de-io",
        "ed-testes-de-pipeline-em-python--execucao-rapida-no-fluxo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando a mesma função abre um arquivo no disco, lê linhas CSV, converte vírgula decimal, valida o código do porto e grava no banco de dados, testar uma regra de negócio simples vira um trabalho pesado: você precisa criar arquivos, configurar banco e limpar tudo depois. Por isso, a primeira regra para pipelines testáveis é separar lógica pura de I/O (entrada e saída).",
        },
        {
          k: "texto",
          text: "Uma função pura recebe estruturas em memória (uma string de linha, um dicionário ou um iterável de registros) e devolve o resultado transformado sem tocar em disco, rede ou relógio do sistema. Com a mesma entrada, ela devolve sempre a mesma saída. As funções de I/O ficam finas na borda do programa: apenas leem do arquivo ou gravam no SQLite chamando as funções puras no meio.",
        },
        {
          k: "texto",
          text: "Essa separação permite organizar a suíte em duas camadas complementares no fluxo de trabalho: testes unitários rápidos sobre funções puras (rodam em milissegundos a cada edição do código) e testes de integração locais que exercitam leitura de arquivo e carga em banco temporário antes do commit. Suítes lentas deixam de ser rodadas no dia a dia; manter o núcleo puro garante retorno imediato.",
        },
        {
          k: "comparacao",
          left: {
            title: "Lógica acoplada a I/O",
            verdict: "evite",
            code: {
              lang: "python",
              code: `def processar(caminho, conn):
    for linha in open(caminho):
        porto, valor = linha.split(";")
        conn.execute(
            "INSERT INTO fretes VALUES (?, ?)",
            (porto.upper(), valor.replace(",", ".")),
        )`,
            },
          },
          right: {
            title: "Núcleo puro + borda de I/O",
            verdict: "prefira",
            code: {
              lang: "python",
              code: `def parsear_frete(linha: str) -> tuple[str, Decimal]:
    porto, valor = linha.strip().split(";")
    return porto.strip().upper(), Decimal(valor.strip().replace(",", "."))

def carregar(linhas, conn):
    dados = [parsear_frete(l) for l in linhas if l.strip()]
    conn.executemany("INSERT INTO fretes VALUES (?, ?)", dados)`,
            },
          },
        },
        {
          k: "tabela",
          caption: "Como dividir a suíte entre testes unitários rápidos e integração local",
          head: ["Camada da suíte", "O que exercita", "Quando rodar"],
          rows: [
            [
              "Unitários (lógica pura)",
              "Parsing, limpeza, `Decimal`, validação e regras de negócio",
              "A cada alteração salva (rodam em milissegundos)",
            ],
            [
              "Integração local",
              "Leitura real de CSV/JSONL, quarentena e SQLite em `tmp_path`",
              "Antes de cada commit e no CI (rodam em poucos segundos)",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed13-quiz-logica-pura",
            title: "Por que extrair a transformação para uma função pura?",
            level: "aquecimento",
            prompt:
              "Um script da Rota Verde Fluvial lê um CSV do disco, limpa espaços, converte datas e grava no PostgreSQL tudo dentro da função `main()`. Qual é o ganho principal de extrair a limpeza e conversão para funções puras antes de escrever testes?",
            options: [
              {
                text: "Testar dezenas de casos de borda em memória sem depender de banco nem disco",
                correct: true,
                feedback:
                  "Funções puras recebem strings ou dicionários diretamente e rodam em milissegundos, facilitando testar cada caso de borda de forma isolada.",
              },
              {
                text: "Eliminar completamente a necessidade de testar a carga no banco de dados",
                correct: false,
                feedback:
                  "Você ainda precisa de poucos testes de integração para confirmar SQL, transações e leitura real de arquivo.",
              },
              {
                text: "Fazer o Python validar anotações de tipo automaticamente em tempo de execução",
                correct: false,
                feedback:
                  "Separar I/O não altera o comportamento das anotações de tipo em Python, que continuam sendo estáticas.",
              },
              {
                text: "Evitar o uso de `Decimal` porque funções puras só aceitam números inteiros",
                correct: false,
                feedback:
                  "Funções puras aceitam e devolvem qualquer objeto imutável em memória, inclusive `Decimal` e `dataclass`.",
              },
            ],
            hints: [
              "Compare o tempo e o esforço de testar uma função que recebe uma string versus uma que precisa de um banco PostgreSQL ativo.",
              "O teste de integração desaparece ou apenas fica focado na borda?",
            ],
            explain:
              "Ao isolar a regra em funções puras, você cobre quase todos os casos de borda com testes unitários instantâneos e reserva os testes de integração para a borda de arquivos e banco.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed13-codigo-funcao-pura",
            title: "Escreva uma função pura pronta para testes unitários",
            level: "pratica",
            prompt:
              'Complete a função pura `normalizar_despacho(linha)` que recebe uma string no formato `\'porto;peso_kg;valor_frete\'` (podendo ter espaços extras, porto em minúsculas e vírgula decimal em `valor_frete`):\n- Remova espaços das pontas de cada campo e converta `porto` para maiúsculas.\n- Converta `peso_kg` para `int` (deve ser `> 0`) e `valor_frete` para `Decimal` (aceitando `,` ou `.` como separador decimal, e deve ser `>= 0`).\n- Se a linha não tiver exatamente 3 campos, se `porto` ficar vazio ou se qualquer número for inválido ou fora da faixa, levante `ValueError`.\n- Em sucesso, devolva `{"porto": porto, "peso_kg": peso, "valor_frete": frete}`.',
            setup: `def testar_invalidos(fn):
    casos = [
        "PRT-MAN;0;10",
        "PRT-MAN;-5;10",
        "PRT-MAN;10;-1",
        " ;10;10",
        "PRT-MAN;10",
        "PRT-MAN;abc;10",
        "PRT-MAN;10;NaN",
    ]
    saida = []
    for c in casos:
        try:
            fn(c)
            saida.append("OK")
        except ValueError:
            saida.append("ValueError")
        except Exception as exc:
            saida.append(type(exc).__name__)
    return saida`,
            starter: `from decimal import Decimal

def normalizar_despacho(linha):
    porto, peso, frete = linha.split(";")
    return {
        "porto": porto,
        "peso_kg": int(peso),
        "valor_frete": Decimal(frete),
    }
`,
            solution: `from decimal import Decimal, InvalidOperation

def normalizar_despacho(linha):
    if not isinstance(linha, str):
        raise ValueError("linha inválida")
    partes = linha.strip().split(";")
    if len(partes) != 3:
        raise ValueError("quantidade de campos inválida")
    porto = partes[0].strip().upper()
    if not porto:
        raise ValueError("porto vazio")
    try:
        peso = int(partes[1].strip())
        frete = Decimal(partes[2].strip().replace(",", "."))
    except (ValueError, InvalidOperation) as exc:
        raise ValueError("número inválido") from exc
    if peso <= 0 or not frete.is_finite() or frete < 0:
        raise ValueError("valor fora da faixa")
    return {"porto": porto, "peso_kg": peso, "valor_frete": frete}
`,
            tests: [
              {
                name: "normaliza espaços, caixa alta e vírgula decimal brasileira",
                hint: "Faça `strip()` em cada campo, `.upper()` no porto e `.replace(',', '.')` no frete.",
                expr: `normalizar_despacho("  prt-man ; 120 ; 450,75 \\n")`,
                expect: "{'porto': 'PRT-MAN', 'peso_kg': 120, 'valor_frete': Decimal('450.75')}",
              },
              {
                name: "aceita frete zero e ponto decimal",
                expr: `normalizar_despacho("PRT-SAN;1;0.00")`,
                expect: "{'porto': 'PRT-SAN', 'peso_kg': 1, 'valor_frete': Decimal('0.00')}",
              },
              {
                name: "levanta ValueError para peso zero, peso negativo, frete negativo ou campos faltando",
                hint: "Valide `len(partes) == 3`, `porto != ''`, `peso > 0` e `frete >= 0`.",
                expr: "testar_invalidos(normalizar_despacho)",
                expect:
                  "['ValueError', 'ValueError', 'ValueError', 'ValueError', 'ValueError', 'ValueError', 'ValueError']",
              },
            ],
            hints: [
              "Converta `InvalidOperation` do módulo `decimal` em `ValueError` para manter um contrato único de erro.",
              "Verifique `frete.is_finite()` para rejeitar `Decimal('NaN')` e `Decimal('Infinity')`.",
            ],
            explain:
              "Com uma assinatura pura `str -> dict`, você testa todos os sete casos inválidos em menos de um milissegundo sem abrir nenhum arquivo nem criar nenhuma tabela.",
          },
        },
      ],
    },
    {
      id: "fixtures-e-tmp-path",
      title: "Fixtures do pytest e diretórios isolados com tmp_path",
      covers: ["ed-testes-de-pipeline-em-python--fixtures-e-tmp-path"],
      blocks: [
        {
          k: "texto",
          text: "Quando chega a hora de testar a borda de I/O (ler um CSV real, gravar uma fila de rejeitados ou carregar um banco SQLite), nunca grave em caminhos fixos dentro do repositório como `data/test_out.db`. Caminhos fixos compartilham estado entre execuções: um teste pode passar apenas porque herdou dados da rodada anterior, ou quebrar aleatoriamente quando dois testes rodam em paralelo.",
        },
        {
          k: "texto",
          text: "Na sua máquina local com `pytest`, a fixture embutida `tmp_path` resolve isso sem esforço: basta declarar `tmp_path` como parâmetro da função de teste e o `pytest` entrega um objeto `pathlib.Path` apontando para uma pasta temporária exclusiva daquele teste. Você cria arquivos de entrada com `(tmp_path / 'entrada.csv').write_text(..., encoding='utf-8')`, passa `tmp_path / 'rota.db'` para a carga e verifica o resultado sem sujar o repositório. (Nos exercícios executados aqui no navegador usamos Python puro com `sqlite3.connect(':memory:')` e `tempfile.TemporaryDirectory()`, que cumprem o mesmo papel sem instalar pacotes externos.)",
        },
        {
          k: "texto",
          text: "Para evitar repetir a mesma preparação em vários testes, o `pytest` oferece fixtures personalizadas com `@pytest.fixture`. Uma fixture pode criar o banco SQLite temporário com o esquema pronto, entregar a conexão com `yield conn` e fechá-la automaticamente depois que o teste terminar.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Fixture com tmp_path e fechamento automático de conexão (pytest local)",
          code: `import sqlite3
import pytest

@pytest.fixture
def banco_temp(tmp_path):
    conn = sqlite3.connect(tmp_path / "rota.db")
    conn.execute(
        "CREATE TABLE manifestos (id TEXT PRIMARY KEY, data_op TEXT, peso_kg INTEGER)"
    )
    yield conn
    conn.close()`,
          notes: [
            {
              from: 5,
              to: 6,
              text: "Cada teste que declarar `banco_temp` recebe um arquivo `.db` novo dentro do seu próprio `tmp_path`.",
            },
            {
              from: 10,
              to: 11,
              text: "Tudo que fica depois do `yield` roda automaticamente no teardown, mesmo se o teste falhar.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "ed13-lacunas-tmp-path",
            title: "Isole um teste de integração com tmp_path",
            level: "pratica",
            lang: "python",
            prompt:
              "Complete o teste em `pytest` que grava um CSV temporário em UTF-8 dentro de `tmp_path` e afirma que exatamente 1 registro foi carregado.",
            template: `def test_carrega_csv_isolado(tmp_path):
    arquivo = tmp_path / "despachos.csv"
    arquivo.{{1}}("PRT-MAN;120;450,00\\n", encoding="{{2}}")
    banco = tmp_path / "rota.db"
    qtd = executar_pipeline(arquivo, banco)
    {{3}} qtd == 1`,
            blanks: [
              { accept: ["write_text"] },
              { accept: ["utf-8", "UTF-8"], ignoreCase: true },
              { accept: ["assert"] },
            ],
            hints: [
              "Qual método de `pathlib.Path` grava uma string inteira em um arquivo com `encoding` explícito?",
              "No `pytest`, qual palavra-chave do Python valida a condição esperada na última linha?",
            ],
            explain:
              "`tmp_path` cria um diretório limpo para cada função de teste, garantindo independência total mesmo quando o `pytest` roda em paralelo. Especificar `encoding='utf-8'` evita falhas no Windows.",
          },
        },
      ],
    },
    {
      id: "parametrize-casos-de-borda",
      title: "Casos de borda em bloco com @pytest.mark.parametrize",
      covers: ["ed-testes-de-pipeline-em-python--parametrize-casos-de-borda"],
      blocks: [
        {
          k: "texto",
          text: "Escrever um teste separado para cada caso de borda duplica muito código e faz a pessoa desistir no terceiro cenário. O decorador `@pytest.mark.parametrize` do `pytest` executa a mesma função de teste uma vez para cada tupla de `(entrada, esperado)`, reportando cada caso separadamente se algum falhar.",
        },
        {
          k: "texto",
          text: "Em pipelines de engenharia de dados, existe uma lista de casos de borda que se repete em quase todo projeto e merece virar tabela parametrizada logo no início:",
        },
        {
          k: "lista",
          items: [
            "Arquivo completamente vazio (`''`) e arquivo contendo apenas o cabeçalho.",
            "Última linha sem quebra de linha (`\\n`) no final do arquivo.",
            "Valores ausentes (`None`), string vazia (`''`) e string contendo só espaços (`'   '`).",
            "Limites numéricos exatos: zero (`0`), negativo (`-1`) e vírgula decimal (`'12,50'`).",
            "Empates de ordenação, acentos em UTF-8 (`'Santarém'`) e horários na fronteira da meia-noite em UTC versus fuso local.",
          ],
        },
        {
          k: "codigo",
          lang: "python",
          title: "Exemplo de tabela de casos de borda com parametrize (para rodar no pytest local)",
          code: `import pytest
from decimal import Decimal

@pytest.mark.parametrize(
    ("linha", "esperado"),
    [
        ("prt-man;100;12,50", ("PRT-MAN", 100, Decimal("12.50"))),
        ("  PRT-SAN ; 1 ; 0.00 ", ("PRT-SAN", 1, Decimal("0.00"))),
        ("PRT-BEL;50;99,90\\n", ("PRT-BEL", 50, Decimal("99.90"))),
    ],
)
def test_normalizacao_valida(linha, esperado):
    res = normalizar_despacho(linha)
    assert (res["porto"], res["peso_kg"], res["valor_frete"]) == esperado`,
          notes: [
            {
              from: 4,
              to: 11,
              text: "Cada tupla vira um caso independente no relatório do `pytest`, sem precisar copiar o corpo da função.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Fixe o caso da meia-noite e da última linha sem quebra",
          text: "Um manifesto emitido às `2026-05-10T23:30:00-03:00` em Manaus já pertence ao dia `2026-05-11` em UTC. Da mesma forma, arquivos gerados por sistemas antigos muitas vezes terminam sem `\\n` na última linha. Colocar esses dois exemplos em `@pytest.mark.parametrize` garante que nenhuma refatoração futura reintroduza o bug.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed13-achar-teste-fragil",
            title: "Ache as duas fragilidades nesta função de teste",
            level: "pratica",
            lang: "python",
            prompt:
              "Marque exatamente as duas linhas que tornam este teste não isolado ou incapaz de detectar um erro real na função `carregar_csv`.",
            code: `def test_carga_basica():
    banco = "data/producao_teste.db"
    qtd = carregar_csv("amostra.csv", banco)
    assert qtd >= 0`,
            lines: [2, 4],
            hints: [
              "Uma linha usa um caminho fixo compartilhado em vez de um diretório temporário.",
              "A outra linha faz uma afirmação frouxa que passa até quando a carga gravou zero linhas por erro.",
            ],
            explain:
              "A linha 2 usa um caminho fixo (`data/producao_teste.db`) que vaza estado entre rodadas. A linha 4 afirma `qtd >= 0`, que aprova inclusive uma função quebrada que não grava nada e devolve `0`.",
          },
        },
      ],
    },
    {
      id: "idempotencia-e-esquema",
      title: "Testes de idempotência e de regressão de esquema",
      covers: [
        "ed-testes-de-pipeline-em-python--teste-de-idempotencia",
        "ed-testes-de-pipeline-em-python--regressao-de-esquema",
      ],
      blocks: [
        {
          k: "texto",
          text: "Além de testar regras linha a linha, um pipeline confiável precisa de dois testes estruturais que protegem os consumidores a jusante: o teste de idempotência e o teste de regressão de esquema.",
        },
        {
          k: "texto",
          text: "O teste de idempotência executa a função de carga duas vezes seguidas sobre o mesmo banco temporário para a mesma data operacional (por exemplo, primeiro com dois manifestos e depois com o mesmo lote ou com um valor atualizado) e afirma que a tabela final contém exatamente o conjunto de linhas esperado e exatamente a mesma soma de frete. Se alguém apagar o `DELETE` ou o `ON CONFLICT` por engano no futuro, esse teste quebra na hora.",
        },
        {
          k: "texto",
          text: "Já o teste de regressão de esquema congela o contrato da saída: verifica os nomes exatos das colunas (sem coluna faltando nem coluna extra inesperada), o tipo Python ou SQL de cada campo e a ausência de `NULL` em campos obrigatórios. Em Python, um detalhe sutil ao conferir tipos é lembrar que `bool` herda de `int`, então `isinstance(True, int)` retorna `True`; ao validar colunas inteiras, rejeite booleanos explicitamente.",
        },
        {
          k: "tabela",
          caption: "Regressões de esquema que um teste automatizado bloqueia antes do deploy",
          head: ["Mudança silenciosa", "Impacto em quem consome", "Como o teste detecta"],
          rows: [
            [
              "Coluna renomeada (`peso_kg` -> `peso`)",
              "Consultas e painéis a jusante quebram com coluna inexistente",
              "Compara `set(chaves)` exato contra o contrato",
            ],
            [
              "Coluna extra inesperada",
              "Cargas posicionais (`INSERT VALUES`) deslocam colunas",
              "Rejeita `chaves - esperadas` não vazio",
            ],
            [
              "Troca de tipo (`int` vira `str` ou `bool`)",
              "Ordenação e somas passam a falhar ou dar resultado errado",
              "Confere `isinstance` e barra `bool` onde se espera `int`",
            ],
            [
              "`None` em campo obrigatório",
              "Contagens e chaves de junção perdem registros em silêncio",
              "Falha imediatamente se `valor is None`",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed13-codigo-validar-esquema",
            title: "Construa um verificador de regressão de esquema",
            level: "pratica",
            prompt:
              "Complete `checar_esquema(registros, esquema)`:\n- `registros` é uma lista de dicionários produzidos pelo pipeline e `esquema` é um dicionário `{nome_coluna: tipo_esperado}` (por exemplo, `{'id': str, 'peso_kg': int}`).\n- Para cada registro, verifique se o conjunto de chaves é exatamente igual às chaves de `esquema` (nem faltando nem sobrando), se nenhum valor é `None` e se cada valor tem o tipo esperado (atenção: `bool` não vale quando o tipo esperado é `int`).\n- Devolva uma lista de strings descrevendo os erros encontrados (vazia `[]` se todos os registros obedecerem ao esquema; lista `registros` vazia também devolve `[]`).",
            starter: `def checar_esquema(registros, esquema):
    erros = []
    for i, reg in enumerate(registros):
        for col, tipo in esquema.items():
            if col not in reg:
                erros.append(f"linha {i}: faltou {col}")
    return erros
`,
            solution: `def checar_esquema(registros, esquema):
    erros = []
    esperadas = set(esquema.keys())
    for i, reg in enumerate(registros):
        chaves = set(reg.keys())
        faltando = sorted(esperadas - chaves)
        extras = sorted(chaves - esperadas)
        if faltando:
            erros.append(f"linha {i}: colunas faltando {faltando}")
        if extras:
            erros.append(f"linha {i}: colunas extras {extras}")
        for col, tipo in esquema.items():
            if col not in reg:
                continue
            val = reg[col]
            if val is None:
                erros.append(f"linha {i}: {col} nulo")
            elif tipo is int and isinstance(val, bool):
                erros.append(f"linha {i}: {col} booleano no lugar de int")
            elif not isinstance(val, tipo):
                erros.append(f"linha {i}: {col} tipo invalido")
    return erros
`,
            tests: [
              {
                name: "devolve lista vazia quando esquema e tipos batem",
                expr: `checar_esquema([{"id": "M-1", "peso": 120}, {"id": "M-2", "peso": 80}], {"id": str, "peso": int})`,
                expect: "[]",
              },
              {
                name: "detecta coluna faltando e coluna extra inesperada",
                hint: "Compare `set(reg.keys())` com `set(esquema.keys())` nos dois sentidos.",
                expr: `(len(checar_esquema([{"id": "M-1"}], {"id": str, "peso": int})) > 0, len(checar_esquema([{"id": "M-1", "peso": 10, "extra": 1}], {"id": str, "peso": int})) > 0)`,
                expect: "(True, True)",
              },
              {
                name: "detecta valor None, tipo errado e bool disfarçado de int",
                hint: "Em Python `isinstance(True, int)` é `True`; rejeite `isinstance(val, bool)` quando `tipo is int`.",
                expr: `(len(checar_esquema([{"id": "M-1", "peso": None}], {"id": str, "peso": int})) > 0, len(checar_esquema([{"id": "M-1", "peso": "10"}], {"id": str, "peso": int})) > 0, len(checar_esquema([{"id": "M-1", "peso": True}], {"id": str, "peso": int})) > 0)`,
                expect: "(True, True, True)",
              },
              {
                name: "lista de registros vazia devolve lista vazia de erros",
                expr: `checar_esquema([], {"id": str, "peso": int})`,
                expect: "[]",
              },
            ],
            hints: [
              "Verifique tanto `esperadas - chaves` (faltando) quanto `chaves - esperadas` (extras).",
              "Cheque `val is None`, depois `tipo is int and isinstance(val, bool)` e por fim `not isinstance(val, tipo)`.",
            ],
            explain:
              "Bloquear colunas extras, colunas ausentes, nulos e trocas silenciosas de tipo (como `str` ou `bool` entrando numa coluna `int`) impede que uma refatoração quebre painéis e tabelas a jusante.",
          },
        },
      ],
    },
    {
      id: "dados-sinteticos-com-semente",
      title: "Dados sintéticos reproduzíveis com semente fixa",
      covers: ["ed-testes-de-pipeline-em-python--dados-sinteticos-com-semente"],
      blocks: [
        {
          k: "texto",
          text: "Copiar uma amostra de 50 MB do banco de produção para rodar nos testes locais traz três problemas sérios: risco de expor dados pessoais ou sigilosos, lentidão na suíte e dificuldade de entender qual caso de borda cada teste realmente exercita. A alternativa segura é gerar conjuntos sintéticos pequenos (5 a 20 linhas para unitários; algumas centenas quando você testa volume) usando geradores com semente fixa.",
        },
        {
          k: "texto",
          text: "Na biblioteca padrão do Python, instancie um gerador isolado com `rng = random.Random(42)` em vez de chamar `random.seed(42)` globalmente, pois a instância isolada não sofre interferência de outros testes. Na sua máquina local, bibliotecas como `Faker` seguem o mesmo princípio com `Faker.seed(42)`. Com semente fixa, qualquer falha descoberta num lote sintético é 100% reproduzível em qualquer máquina.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Prefira `random.Random(42)` isolado a `random.seed(42)` global",
          text: "Chamar `random.seed(42)` altera o gerador global do processo inteiro: se a ordem de execução dos testes mudar ou outro módulo sortear um número no meio, a sequência muda. Criar uma instância local `rng = random.Random(42)` dentro da fixture ou função mantém cada teste determinístico e independente, sem nenhum dado pessoal ou de produção.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ed13-prever-semente",
            title: "Duas instâncias com a mesma semente geram o mesmo lote?",
            level: "aquecimento",
            lang: "python",
            prompt:
              "O código abaixo cria dois geradores independentes `random.Random(42)` para sortear 3 portos da Rota Verde Fluvial. Escreva exatamente o que será impresso, linha por linha.",
            code: `import random

portos = ["PRT-MAN", "PRT-SAN", "PRT-BEL"]
a = [random.Random(42).choice(portos) for _ in range(3)]
r1 = random.Random(42)
r2 = random.Random(42)
lote1 = [r1.choice(portos) for _ in range(3)]
lote2 = [r2.choice(portos) for _ in range(3)]
print(lote1 == lote2)
print(len(set(a)))`,
            accept: ["True\n1"],
            hints: [
              "`r1` e `r2` começam na mesma semente `42` e fazem as mesmas 3 chamadas.",
              "Na linha 4, um novo `Random(42)` é recriado dentro de cada iteração do `for`, sorteando sempre o mesmo primeiro elemento.",
            ],
            explain:
              "`lote1 == lote2` é `True` porque geradores com a mesma semente produzem a mesma sequência. Já na linha 4, recriar `Random(42)` dentro do laço é um bug clássico: ele reseta a semente toda vez e sorteia o mesmo porto 3 vezes (`len(set(a)) == 1`).",
          },
        },
      ],
    },
    {
      id: "testar-os-proprios-testes",
      title: "Provar que o teste realmente pega bugs (teste de mutação)",
      covers: ["ed-testes-de-pipeline-em-python--teste-contra-solucao-preguicosa"],
      blocks: [
        {
          k: "texto",
          text: "Ver uma tela cheia de testes verdes dá uma sensação boa, mas não prova sozinho que a suíte protege o pipeline. Um teste que esquece de verificar `pytest.raises(ValueError)` nos casos inválidos, que não testa empates ou que checa apenas `len(rows) > 0` continua passando mesmo quando você introduz um bug grave no código.",
        },
        {
          k: "texto",
          text: "O jeito mais rápido de auditar a própria suíte é um teste de mutação manual: escolha uma regra crítica do pipeline (por exemplo, remova o `DELETE` da carga idempotente, troque `Decimal` por `float` ou inverta `>` para `>=` num limite), rode os testes e confirme que pelo menos um teste falha com mensagem clara. Se a suíte continuar verde com o bug ativo, o teste estava frouxo e precisa ser fortalecido antes do commit.",
        },
        {
          k: "pense",
          question:
            "Um colega escreveu `def test_carga(banco): carregar(banco, lote); assert contar(banco) > 0` e disse que a carga está protegida contra regressões. Se alguém apagar o `DELETE` antes do `INSERT` e duplicar todas as linhas, esse teste vai falhar?",
          answer:
            "Não. A contagem vai dobrar e continuar sendo maior que zero, então o teste permanece verde mesmo com a tabela corrompida. Só afirmar a contagem exata, o conjunto de linhas e a soma de controle detecta a duplicação.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "ed13-ordenar-mutacao",
            title: "Ordene o ciclo de um teste de mutação simples",
            level: "aquecimento",
            prompt:
              "Coloque na ordem correta as etapas para comprovar que sua suíte de testes realmente bloqueia regressões no pipeline.",
            items: [
              "Rodar a suíte sobre o código bom e confirmar que todos os testes passam",
              "Introduzir de propósito um bug conhecido (por exemplo, remover o DELETE antes do INSERT)",
              "Rodar a suíte novamente e confirmar que o teste correspondente falha",
              "Desfazer o bug proposital e confirmar que a suíte volta a ficar verde",
            ],
            hints: [
              "Primeiro você confirma a linha de base verde; depois injeta a falha.",
              "Nunca termine o processo sem desfazer a mutação e revalidar.",
            ],
            explain:
              "Esse ciclo de quatro passos leva menos de um minuto e elimina a falsa confiança de testes que aprovam soluções preguiçosas ou quebradas.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "ed13-associar-ferramentas-teste",
            title: "Ligue cada recurso de teste ao problema que ele resolve",
            level: "aquecimento",
            prompt:
              "Associe cada recurso de testes em Python ao benefício principal que ele traz para a suíte do pipeline.",
            pairs: [
              {
                left: "Fixture `tmp_path`",
                right: "Isolar arquivos e bancos temporários sem sujar o repositório",
              },
              {
                left: "`@pytest.mark.parametrize`",
                right: "Cobrir tabela de casos de borda sem duplicar código",
              },
              {
                left: "`pytest.raises(ValueError)`",
                right: "Garantir que entradas inválidas disparam a exceção esperada",
              },
              {
                left: "`random.Random(42)`",
                right: "Gerar lotes sintéticos reproduzíveis sem dados de produção",
              },
            ],
            hints: [
              "Qual recurso cria uma pasta exclusiva por teste?",
              "Qual recurso valida o caminho de erro em vez do caminho feliz?",
            ],
            explain:
              "Combinar `tmp_path`, `parametrize`, `pytest.raises` e geradores com semente fixa entrega uma suíte rápida, isolada, determinística e capaz de barrar regressões antes do deploy.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "ed13-desafio-suite-verificacao",
    title: "Escreva uma suíte de auditoria capaz de derrubar carregadores quebrados",
    level: "desafio",
    prompt:
      "Complete `auditar_carregador(carregar_fn)` para testar qualquer implementação de `carregar_fn(conn, data_op, registros)` sobre bancos SQLite em memória criados com `criar_banco()` (já pronto no ambiente, com a tabela `manifestos (manifesto_id TEXT PRIMARY KEY, data_op TEXT NOT NULL, peso_kg INTEGER NOT NULL, valor_frete REAL NOT NULL)`). Cada registro é uma tupla `(manifesto_id, peso_kg, valor_frete)`. Devolva um dicionário com exatamente 4 chaves booleanas:\n- `'carga_basica'`: `True` se carregar 2 registros válidos em `'2026-05-10'` grava exatamente esses 2 registros com a soma correta de frete.\n- `'idempotente'`: `True` se carregar `'2026-05-09'` (1 registro) e depois carregar `'2026-05-10'` duas vezes (a segunda atualizando 1 registro e removendo outro) preserva `'2026-05-09'` e deixa em `'2026-05-10'` apenas os registros da segunda rodada, sem duplicatas.\n- `'rejeita_invalido'`: `True` se tentar carregar um lote contendo `peso_kg <= 0` sobre uma data já carregada levanta `ValueError` E mantém os registros anteriores daquela data intactos no banco.\n- `'esquema_colunas'`: `True` se, após uma carga válida, `PRAGMA table_info(manifestos)` tem exatamente as colunas `['manifesto_id', 'data_op', 'peso_kg', 'valor_frete']` e nenhuma linha gravada possui valor `None`.",
    setup: `import sqlite3

def criar_banco():
    conn = sqlite3.connect(":memory:")
    conn.execute(
        """
        CREATE TABLE manifestos (
            manifesto_id TEXT PRIMARY KEY,
            data_op TEXT NOT NULL,
            peso_kg INTEGER NOT NULL,
            valor_frete REAL NOT NULL
        )
        """
    )
    return conn

def carregador_bom(conn, data_op, registros):
    for mid, peso, frete in registros:
        if not mid or peso <= 0 or frete < 0:
            raise ValueError("registro invalido")
    with conn:
        conn.execute("DELETE FROM manifestos WHERE data_op = ?", (data_op,))
        conn.executemany(
            "INSERT INTO manifestos VALUES (?, ?, ?, ?)",
            [(mid, data_op, peso, frete) for mid, peso, frete in registros],
        )

def carregador_nao_idempotente(conn, data_op, registros):
    for mid, peso, frete in registros:
        if not mid or peso <= 0 or frete < 0:
            raise ValueError("registro invalido")
    with conn:
        conn.executemany(
            "INSERT OR REPLACE INTO manifestos VALUES (?, ?, ?, ?)",
            [(mid, data_op, peso, frete) for mid, peso, frete in registros],
        )

def carregador_aceita_negativo(conn, data_op, registros):
    with conn:
        conn.execute("DELETE FROM manifestos WHERE data_op = ?", (data_op,))
        conn.executemany(
            "INSERT INTO manifestos VALUES (?, ?, ?, ?)",
            [(mid, data_op, peso, frete) for mid, peso, frete in registros],
        )

def carregador_apaga_antes_de_validar(conn, data_op, registros):
    conn.execute("DELETE FROM manifestos WHERE data_op = ?", (data_op,))
    conn.commit()
    for mid, peso, frete in registros:
        if not mid or peso <= 0 or frete < 0:
            raise ValueError("registro invalido")
    with conn:
        conn.executemany(
            "INSERT INTO manifestos VALUES (?, ?, ?, ?)",
            [(mid, data_op, peso, frete) for mid, peso, frete in registros],
        )`,
    starter: `def auditar_carregador(carregar_fn):
    return {
        "carga_basica": True,
        "idempotente": True,
        "rejeita_invalido": True,
        "esquema_colunas": True,
    }
`,
    solution: `def auditar_carregador(carregar_fn):
    # 1. carga_basica
    try:
        c1 = criar_banco()
        carregar_fn(c1, "2026-05-10", [("M-1", 100, 50.0), ("M-2", 200, 80.0)])
        rows = c1.execute(
            "SELECT manifesto_id, data_op, peso_kg, valor_frete FROM manifestos ORDER BY manifesto_id"
        ).fetchall()
        carga_basica = rows == [
            ("M-1", "2026-05-10", 100, 50.0),
            ("M-2", "2026-05-10", 200, 80.0),
        ]
    except Exception:
        carga_basica = False

    # 2. idempotente
    try:
        c2 = criar_banco()
        carregar_fn(c2, "2026-05-09", [("M-0", 50, 20.0)])
        carregar_fn(c2, "2026-05-10", [("M-1", 100, 50.0), ("M-2", 200, 80.0)])
        carregar_fn(c2, "2026-05-10", [("M-1", 150, 60.0)])
        rows2 = c2.execute(
            "SELECT manifesto_id, data_op, peso_kg, valor_frete FROM manifestos ORDER BY manifesto_id"
        ).fetchall()
        idempotente = rows2 == [
            ("M-0", "2026-05-09", 50, 20.0),
            ("M-1", "2026-05-10", 150, 60.0),
        ]
    except Exception:
        idempotente = False

    # 3. rejeita_invalido
    try:
        c3 = criar_banco()
        carregar_fn(c3, "2026-05-10", [("M-1", 100, 50.0)])
        levantou_value_error = False
        try:
            carregar_fn(c3, "2026-05-10", [("M-2", -10, 30.0)])
        except ValueError:
            levantou_value_error = True
        rows3 = c3.execute(
            "SELECT manifesto_id, peso_kg FROM manifestos ORDER BY manifesto_id"
        ).fetchall()
        rejeita_invalido = levantou_value_error and rows3 == [("M-1", 100)]
    except Exception:
        rejeita_invalido = False

    # 4. esquema_colunas
    try:
        c4 = criar_banco()
        carregar_fn(c4, "2026-05-10", [("M-1", 100, 50.0)])
        cols = [r[1] for r in c4.execute("PRAGMA table_info(manifestos)").fetchall()]
        rows4 = c4.execute("SELECT * FROM manifestos").fetchall()
        sem_nulos = len(rows4) > 0 and all(all(v is not None for v in row) for row in rows4)
        esquema_colunas = (
            cols == ["manifesto_id", "data_op", "peso_kg", "valor_frete"] and sem_nulos
        )
    except Exception:
        esquema_colunas = False

    return {
        "carga_basica": carga_basica,
        "idempotente": idempotente,
        "rejeita_invalido": rejeita_invalido,
        "esquema_colunas": esquema_colunas,
    }
`,
    tests: [
      {
        name: "aprova todos os 4 critérios no carregador correto",
        hint: "Verifique se a sua suíte usa bancos limpos com `criar_banco()` em cada checagem.",
        expr: "dict(auditar_carregador(carregador_bom))",
        expect:
          "{'carga_basica': True, 'idempotente': True, 'rejeita_invalido': True, 'esquema_colunas': True}",
      },
      {
        name: "reprova idempotente quando o carregador não remove registro cancelado na reexecução",
        hint: "Na segunda chamada para a mesma data, remova um dos manifestos da primeira chamada e confira se ele sumiu da tabela.",
        expr: "auditar_carregador(carregador_nao_idempotente)['idempotente']",
        expect: "False",
      },
      {
        name: "reprova rejeita_invalido quando o carregador aceita peso negativo",
        hint: "Teste passando `peso_kg <= 0` e exija que `ValueError` seja levantado.",
        expr: "auditar_carregador(carregador_aceita_negativo)['rejeita_invalido']",
        expect: "False",
      },
      {
        name: "reprova rejeita_invalido quando o carregador apaga a data antes de validar",
        hint: "Carregue um registro bom antes de disparar o lote inválido e confira se o registro bom continuou gravado após o `ValueError`.",
        expr: "auditar_carregador(carregador_apaga_antes_de_validar)['rejeita_invalido']",
        expect: "False",
      },
    ],
    hints: [
      "Crie um banco limpo com `criar_banco()` para cada um dos 4 testes para que um teste nunca contamine o outro.",
      "No teste `idempotente`, insira `M-1` e `M-2` na primeira rodada e apenas `M-1` atualizado na segunda: se o carregador usar `INSERT OR REPLACE` sem `DELETE`, `M-2` sobra e o teste pega o defeito.",
      "No teste `rejeita_invalido`, carregue `M-1` primeiro, depois tente carregar um lote com `peso_kg <= 0` dentro de `try/except ValueError` e confira se `M-1` continuou intacto na tabela.",
    ],
    explain:
      "Aqui você inverteu o papel e provou a força dos próprios testes contra três mutantes reais: um carregador que deixa fantasmas na reexecução, um que aceita peso negativo e um que apaga os dados bons antes de validar. Esse é o padrão que mantém pipelines seguros ao longo dos meses.",
  },
  recap: [
    "Separe funções puras de transformação do código de I/O para testar regras de negócio em milissegundos.",
    "Use `tmp_path` no `pytest` (ou `tempfile.TemporaryDirectory()` na biblioteca padrão) para nunca depender de arquivos fixos compartilhados.",
    "Cubra casos de borda clássicos (vazio, sem `\\n`, `None`, zero, vírgula decimal, empate) em tabela com `@pytest.mark.parametrize`.",
    "Inclua testes de idempotência (dupla execução) e testes de regressão de esquema (nomes exatos de colunas, ausência de nulos e tipos, cuidando de `bool` vs `int`).",
    "Gere dados sintéticos com semente fixa (`random.Random(42)`) e faça testes de mutação simples para provar que sua suíte realmente falha quando uma regra quebra.",
  ],
};
