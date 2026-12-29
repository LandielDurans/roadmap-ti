import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-python-validacao-e-esquema",
  opening:
    'No fechamento de sexta-feira da Rota Verde Fluvial, um arquivo com 500 mil despachos trouxe uma única linha com `peso_kg` escrito como `"N/D"`. O pipeline antigo levantou exceção na linha 412.019 e abortou a carga inteira, deixando todos os painéis vazios na manhã seguinte. A versão anterior fazia o oposto: trocava erros por zero em silêncio e escondia perdas reais de carga. Validar na entrada e separar válidos de rejeitados com motivo estruturado evita os dois extremos.',
  goal: "No fim você modela contratos de registro com `@dataclass(frozen=True, slots=True)`, valida tipos e regras de negócio em tempo de execução, acumula todos os erros de cada linha em uma fila de rejeitados, protege o lote com limiar de corte e interpreta contratos em JSON Schema.",
  chapters: [
    {
      id: "contrato-dataclasses-e-runtime",
      title: "Contratos com dataclasses e o que o Python não checa sozinho",
      covers: [
        "ed-python-validacao-e-esquema--contrato-com-dataclasses",
        "ed-python-validacao-e-esquema--tipos-estaticos-vs-runtime",
      ],
      blocks: [
        {
          k: "texto",
          text: 'Quando um pipeline passa dicionários soltos de uma função para outra, qualquer erro de digitação numa chave (`"peso"` em vez de `"peso_kg"`) só aparece longe da origem. Declarar o formato esperado com `@dataclass(frozen=True, slots=True)` transforma o registro limpo em um contrato explícito: `frozen=True` torna o objeto imutável depois de criado (impedindo mutações acidentais em etapas seguintes) e `slots=True` reduz o consumo de memória por instância, algo decisivo ao processar centenas de milhares de linhas.',
        },
        {
          k: "texto",
          text: 'Existe, porém, uma armadilha que derruba quem vem de linguagens compiladas: em Python, anotações de tipo como `peso_kg: Decimal` são metadados para editores e verificadores estáticos (como mypy ou pyright). Em tempo de execução, o interpretador e o decorador `@dataclass` não convertem nem barram tipos errados automaticamente. Se você passar `peso_kg="abc"`, o objeto nasce sem nenhum erro e só quebra muito depois, quando alguma etapa tenta somar o campo.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Anotação de tipo não bloqueia valor errado em tempo de execução",
          code: `from dataclasses import dataclass
from decimal import Decimal

@dataclass(frozen=True, slots=True)
class Despacho:
    manifesto_id: str
    porto: str
    peso_kg: Decimal

d = Despacho(manifesto_id="MAN-01", porto="PRT-MAN", peso_kg="abc")
print(type(d.peso_kg).__name__, d.peso_kg)`,
          notes: [
            {
              from: 4,
              text: "`frozen=True` impede reatribuir atributos; `slots=True` elimina o `__dict__` por instância.",
            },
            {
              from: 10,
              text: 'O Python aceita a string `"abc"` no campo anotado como `Decimal` sem levantar erro.',
            },
          ],
          output: `str abc`,
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Anotar não é validar",
          text: "Trate a `dataclass` como o formato garantido de saída da sua função validadora. Toda entrada externa (CSV, JSON, API) precisa passar por conversão e verificação explícita antes de instanciar a `dataclass`, ou dentro de um método construtor dedicado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ed08-prever-tipo-runtime",
            title: "O que acontece ao instanciar com tipo errado?",
            level: "aquecimento",
            lang: "python",
            prompt: "Escreva exatamente o que o código abaixo imprime na tela, linha por linha.",
            code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Carga:
    porto: str
    peso_kg: int

c = Carga(porto="PRT-SAN", peso_kg="250")
print(isinstance(c.peso_kg, int))
print(c.peso_kg + "kg")`,
            accept: ["False\n250kg"],
            hints: [
              "`dataclass` não converte `'250'` para inteiro sozinho.",
              "Se `c.peso_kg` continua sendo `str`, o que `c.peso_kg + 'kg'` produz?",
            ],
            explain:
              "As anotações de tipo não são aplicadas em runtime. `c.peso_kg` permanece uma string, por isso `isinstance(c.peso_kg, int)` imprime `False` e a concatenação funciona em vez de levantar `TypeError`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "ed08-lacunas-dataclass",
            title: "Declare um contrato imutável e enxuto",
            level: "aquecimento",
            lang: "python",
            prompt:
              "Complete o decorador da classe `Despacho` para que suas instâncias sejam imutáveis e usem menos memória com slots.",
            template: `from dataclasses import {{1}}
from decimal import Decimal

@dataclass({{2}}=True, {{3}}=True)
class Despacho:
    manifesto_id: str
    porto: str
    peso_kg: Decimal`,
            blanks: [{ accept: ["dataclass"] }, { accept: ["frozen"] }, { accept: ["slots"] }],
            hints: [
              "O decorador importado de `dataclasses` tem o nome no singular.",
              "O parâmetro que proíbe alteração de campos é `frozen`, e o que economiza RAM é `slots`.",
            ],
            explain:
              "`@dataclass(frozen=True, slots=True)` protege o registro validado contra mutação acidental nas etapas seguintes do pipeline e reduz o uso de memória em grandes volumes.",
          },
        },
      ],
    },
    {
      id: "sintaxe-versus-negocio",
      title: "Separar erros de sintaxe de erros de regra de negócio",
      covers: ["ed-python-validacao-e-esquema--regras-sintaticas-vs-negocio"],
      blocks: [
        {
          k: "texto",
          text: 'Nem toda falha na entrada tem a mesma causa nem o mesmo dono. Um erro de sintaxe significa que o dado nem pôde ser interpretado no tipo esperado: JSON truncado no meio da linha, texto `"N/D"` em coluna numérica, valor `NaN` (Not a Number) ou data impossível como `2026-02-30`. Já um erro de regra de negócio acontece quando o tipo está certo, mas o valor viola o domínio da operação: um despacho com `peso_kg` igual a `-15`, um código de porto que não existe na tabela oficial da cooperativa ou uma data de entrega anterior à data de saída.',
        },
        {
          k: "tabela",
          caption: "Distinção prática entre falhas de sintaxe e falhas de negócio",
          head: ["Categoria", "Exemplos na Rota Verde Fluvial", "Ação típica de diagnóstico"],
          rows: [
            [
              "Sintaxe / formato",
              'JSON quebrado, `peso_kg = "abc"`, `peso_kg = "NaN"`, data `31/02/2026`',
              "Verificar exportador, delimitador ou serialização na origem",
            ],
            [
              "Regra de negócio",
              '`peso_kg <= 0`, `porto = "PRT-XXX"` fora do cadastro, entrega antes do embarque',
              "Acionar o time dono do sistema operacional ou conferir cadastro de referência",
            ],
          ],
        },
        {
          k: "texto",
          text: "Separar essas categorias por códigos de erro claros acelera a triagem. Se cem linhas falham com `JSON_INVALIDO`, o problema está na geração ou transferência do arquivo; se cinco linhas falham com `PORTO_DESCONHECIDO`, provavelmente um novo porto entrou em operação e ainda não foi incluído na lista permitida. Quando os códigos são padronizados em maiúsculas e sem texto livre misturado, você consegue agrupar a quarentena com um único comando `jq` ou `GROUP BY` e saber em segundos qual origem precisa de ajuste.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "ed08-associar-erros",
            title: "Sintaxe ou regra de negócio?",
            level: "aquecimento",
            prompt:
              "Associe cada defeito encontrado num lote da Rota Verde Fluvial à classificação e ao tipo de verificação correspondente.",
            pairs: [
              {
                left: "Linha JSON terminada sem chave de fechamento",
                right: "Erro de sintaxe no parser",
              },
              {
                left: "Peso numérico válido igual a `-40` quilos",
                right: "Violação de faixa do domínio",
              },
              {
                left: "Código de porto `PRT-999` ausente do cadastro oficial",
                right: "Violação de enum ou lista permitida",
              },
              {
                left: "Data de chegada anterior à data de partida da embarcação",
                right: "Inconsistência entre dois campos",
              },
            ],
            hints: [
              "Pergunte primeiro: consegui converter os valores para os tipos corretos?",
              "Regras que cruzam duas colunas válidas pertencem ao domínio do negócio.",
            ],
            explain:
              "Classificar o defeito no momento da validação evita misturar bugs de arquivo corrompido com problemas de cadastro ou regras operacionais.",
          },
        },
      ],
    },
    {
      id: "normalizacao-controlada",
      title: "O que normalizar versus o que mandar para rejeitados",
      covers: ["ed-python-validacao-e-esquema--normalizacao-controlada"],
      blocks: [
        {
          k: "texto",
          text: 'Nem toda imperfeição precisa barrar o registro. Remover espaços acidentais nas pontas (`" PRT-MAN "` -> `"PRT-MAN"`) e padronizar maiúsculas em códigos (`"prt-man"` -> `"PRT-MAN"`) são normalizações seguras porque não alteram o significado do dado. O perigo começa quando o código tenta consertar dado ausente ou corrompido inventando valores padrão silenciosamente, como trocar um `peso_kg` vazio por `0` ou pela média do mês.',
        },
        {
          k: "comparacao",
          left: {
            title: "Inventar valor para campo ausente",
            verdict: "evite",
            text: "Substituir peso ausente por `0` derruba a média de carga por embarcação e esconde que o porto deixou de enviar a balança.",
            code: {
              lang: "python",
              code: `peso = Decimal(bruto.get("peso_kg") or "0")`,
            },
          },
          right: {
            title: "Normalizar formato e rejeitar ausência",
            verdict: "prefira",
            text: "Limpe espaços e caixa onde é seguro; se uma medida obrigatória falta ou é `NaN`, encaminhe o registro para rejeitados.",
            code: {
              lang: "python",
              code: `porto = str(bruto.get("porto") or "").strip().upper()
if not porto:
    erros.append("PORTO_AUSENTE")`,
            },
          },
        },
        {
          k: "texto",
          text: 'Em Python, preste atenção especial a dois valores traiçoeiros ao converter números com `Decimal`: `bool` é subclasse de `int` (`isinstance(True, int)` é `True`), então `Decimal(True)` vira `Decimal(\'1\')` sem erro; e strings como `"NaN"` ou `"Infinity"` são aceitas por `Decimal(...)` mas produzem valores não finitos (`not valor.is_finite()`) que contaminam somas e comparações. Sempre rejeite booleanos explicitamente e confira `.is_finite()`.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed08-quiz-normalizar",
            title: "Normalizar ou rejeitar?",
            level: "aquecimento",
            prompt:
              'Um lote de despachos chega com dois casos: (1) `porto = " prt-man "` e (2) `peso_kg = ""` (vazio). Qual decisão preserva a qualidade dos indicadores?',
            options: [
              {
                text: "Normalizar o porto para `PRT-MAN` e rejeitar a linha com peso vazio.",
                correct: true,
                feedback:
                  "Espaços e caixa em código conhecido são seguros de normalizar; peso ausente não pode ser inventado.",
              },
              {
                text: "Normalizar o porto e preencher `peso_kg` vazio com `0` para não perder a linha.",
                correct: false,
                feedback:
                  "Preencher com zero distorce médias de peso e mascara uma falha de coleta na balança do porto.",
              },
              {
                text: "Rejeitar os dois registros e interromper o pipeline inteiro com exceção.",
                correct: false,
                feedback:
                  "Parar o lote inteiro por espaços extras ou por uma linha vazia impede que os demais despachos válidos cheguem no prazo.",
              },
              {
                text: "Aceitar ambos sem alterar nada e deixar quem monta o painel filtrar depois.",
                correct: false,
                feedback:
                  "Deixar códigos com grafias diferentes e vazios sem tratamento quebra agrupamentos e somas em todos os painéis.",
              },
            ],
            hints: [
              "A diferença está em saber se a correção preserva o fato original ou inventa um dado novo.",
              "Espaço em volta de um código não muda o porto; peso vazio não significa peso zero.",
            ],
            explain:
              "Normalização controlada corrige apenas representação superficial (espaços, caixa). Dados obrigatórios ausentes ou inválidos vão para a fila de rejeitados com motivo claro.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed08-codigo-normalizar-peso",
            title: "Valide e converta peso_kg com segurança",
            level: "pratica",
            prompt:
              "Implemente `parsear_peso_kg(valor)` para a Rota Verde Fluvial:\n- Rejeite `None`, `bool` (`True`/`False`), texto vazio, texto não numérico, valores não finitos (`NaN`, `Infinity`) e pesos menores ou iguais a zero levantando `ValueError`.\n- Aceite string numérica (removendo espaços nas pontas), `int` ou `Decimal` positivo e finito.\n- Devolva o peso como `Decimal` construído a partir de string (sem passar por `float`).",
            setup: `def _levantou_value_error(fn):
    try:
        fn()
    except ValueError:
        return True
    return False`,
            starter: `from decimal import Decimal


def parsear_peso_kg(valor):
    return Decimal(str(valor))


print(parsear_peso_kg(" 125.50 "))
`,
            solution: `from decimal import Decimal, InvalidOperation


def parsear_peso_kg(valor):
    if valor is None or isinstance(valor, bool):
        raise ValueError("peso inválido")
    if isinstance(valor, float):
        raise ValueError("use string, int ou Decimal")
    texto = str(valor).strip()
    if not texto:
        raise ValueError("peso vazio")
    try:
        peso = Decimal(texto)
    except InvalidOperation as err:
        raise ValueError("peso não numérico") from err
    if not peso.is_finite() or peso <= 0:
        raise ValueError("peso precisa ser finito e positivo")
    return peso


print(parsear_peso_kg(" 125.50 "))
`,
            tests: [
              {
                name: "converte string com espaços e inteiro para Decimal",
                hint: "Faça `.strip()` e construa `Decimal(texto)`.",
                expr: `(parsear_peso_kg(" 125.50 "), parsear_peso_kg(80))`,
                expect: "(Decimal('125.50'), Decimal('80'))",
              },
              {
                name: "rejeita zero e peso negativo com ValueError",
                hint: "Confira `peso <= 0`.",
                expr: `_levantou_value_error(lambda: parsear_peso_kg("0")) and _levantou_value_error(lambda: parsear_peso_kg("-12.5"))`,
                expect: "True",
              },
              {
                name: "rejeita NaN e Infinity com ValueError",
                hint: "`Decimal('NaN')` não levanta `InvalidOperation`; use `.is_finite()`.",
                expr: `_levantou_value_error(lambda: parsear_peso_kg("NaN")) and _levantou_value_error(lambda: parsear_peso_kg("Infinity"))`,
                expect: "True",
              },
              {
                name: "rejeita bool, None, vazio e texto inválido",
                hint: "Em Python `isinstance(True, int)` é `True`; teste `isinstance(valor, bool)` primeiro.",
                expr: `_levantou_value_error(lambda: parsear_peso_kg(True)) and _levantou_value_error(lambda: parsear_peso_kg(None)) and _levantou_value_error(lambda: parsear_peso_kg("   ")) and _levantou_value_error(lambda: parsear_peso_kg("N/D"))`,
                expect: "True",
              },
            ],
            hints: [
              "Capture `decimal.InvalidOperation` e levante `ValueError` no lugar.",
              "Verifique `isinstance(valor, bool)` antes de converter e cheque `peso.is_finite()` depois de criar o `Decimal`.",
            ],
            explain:
              "Tratar `bool`, `NaN`, `Infinity` e zero na fronteira de entrada impede que valores degenerados contaminem agregações ou quebrem inserções no banco analítico.",
          },
        },
      ],
    },
    {
      id: "coleta-multiplos-erros-e-quarentena",
      title: "Acumular todos os erros da linha e alimentar a fila de rejeitados",
      covers: [
        "ed-python-validacao-e-esquema--coleta-de-multiplos-erros",
        "ed-python-validacao-e-esquema--fila-de-rejeitados",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um validador que interrompe a checagem no primeiro campo ruim obriga o time produtor a descobrir os erros em conta-gotas: hoje corrige o porto, amanhã o pipeline rejeita a mesma linha pelo peso, depois pela data. Acumular todos os erros encontrados em uma lista (`erros = []`) antes de rejeitar o registro permite devolver um diagnóstico completo em uma única rodada.",
        },
        {
          k: "diagrama",
          caption:
            "Roteamento na entrada: registros válidos seguem e inválidos vão para quarentena",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "ent", label: "Lote bruto", hint: "JSONL / CSV" },
              { id: "val", label: "Validador", hint: "acumula erros", accent: true },
              { id: "ok", label: "Válidos", hint: "dataclass limpa" },
              { id: "dlq", label: "Quarentena", hint: "bruto + motivo + linha" },
            ],
            edges: [
              { from: "ent", to: "val" },
              { from: "val", to: "ok", label: "0 erros" },
              { from: "val", to: "dlq", label: "1+ erros" },
            ],
          },
        },
        {
          k: "texto",
          text: "A fila de rejeitados (também chamada de quarentena ou dead-letter) guarda cada registro barrado junto com metadados essenciais de auditoria: `linha_origem`, `codigo_erro` (ou lista de códigos), `detalhe`, `timestamp_utc` e o registro bruto original intacto. Guardar o payload bruto é fundamental porque a linha pode nem ter identificador válido e, quando o bug for corrigido, você consegue reprocessar exatamente os registros da quarentena sem depender novamente da origem. Em pipelines locais, gravar a quarentena em um arquivo `.jsonl` dedicado permite inspecionar os motivos de falha diretamente no terminal.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed08-codigo-validar-registro",
            title: "Acumule todos os erros de um despacho",
            level: "pratica",
            prompt:
              'Implemente `diagnostico_despacho(bruto, portos_validos)`:\n- Recebe um `dict` `bruto` com possíveis chaves `porto`, `peso_kg` e `data_despacho`, e um conjunto/lista `portos_validos` (já em maiúsculas).\n- Deve verificar todas as regras sem parar no primeiro erro e devolver uma lista com os códigos de erro encontrados, nesta ordem:\n  1. `"PORTO_INVALIDO"`: se `porto` estiver ausente, vazio ou (após `.strip().upper()`) não estiver em `portos_validos`.\n  2. `"PESO_INVALIDO"`: se `peso_kg` estiver ausente, for `bool`, não converter para `Decimal` finito ou for `<= 0`.\n  3. `"DATA_INVALIDA"`: se `data_despacho` estiver ausente ou não for uma data ISO válida `YYYY-MM-DD`.\n- Se o registro passar em tudo, devolve lista vazia `[]`.',
            starter: `from datetime import date
from decimal import Decimal, InvalidOperation


def diagnostico_despacho(bruto, portos_validos):
    porto = str(bruto.get("porto") or "").strip().upper()
    if porto not in portos_validos:
        return ["PORTO_INVALIDO"]
    return []


print(diagnostico_despacho({"porto": "PRT-MAN", "peso_kg": "10", "data_despacho": "2026-05-10"}, {"PRT-MAN"}))
`,
            solution: `from datetime import datetime
from decimal import Decimal, InvalidOperation


def diagnostico_despacho(bruto, portos_validos):
    erros = []
    porto = str(bruto.get("porto") or "").strip().upper()
    if not porto or porto not in portos_validos:
        erros.append("PORTO_INVALIDO")

    peso_bruto = bruto.get("peso_kg")
    if peso_bruto is None or isinstance(peso_bruto, bool):
        erros.append("PESO_INVALIDO")
    else:
        try:
            peso = Decimal(str(peso_bruto).strip())
            if not peso.is_finite() or peso <= 0:
                erros.append("PESO_INVALIDO")
        except InvalidOperation:
            erros.append("PESO_INVALIDO")

    data_bruta = bruto.get("data_despacho")
    if not isinstance(data_bruta, str):
        erros.append("DATA_INVALIDA")
    else:
        try:
            datetime.strptime(data_bruta.strip(), "%Y-%m-%d")
        except ValueError:
            erros.append("DATA_INVALIDA")

    return erros


print(diagnostico_despacho({"porto": "PRT-MAN", "peso_kg": "10", "data_despacho": "2026-05-10"}, {"PRT-MAN"}))
`,
            tests: [
              {
                name: "registro válido com espaços e minúsculas devolve lista vazia",
                expr: `diagnostico_despacho({"porto": " prt-man ", "peso_kg": "120.5", "data_despacho": "2026-05-10"}, {"PRT-MAN", "PRT-SAN"})`,
                expect: "[]",
              },
              {
                name: "acumula os três erros quando todos os campos falham",
                hint: "Não dê `return` no primeiro erro; use `erros.append(...)` em cada verificação.",
                expr: `diagnostico_despacho({"porto": "PRT-XXX", "peso_kg": "-5", "data_despacho": "2026-02-30"}, {"PRT-MAN"})`,
                expect: "['PORTO_INVALIDO', 'PESO_INVALIDO', 'DATA_INVALIDA']",
              },
              {
                name: "rejeita NaN, bool e formato brasileiro de data",
                expr: `diagnostico_despacho({"porto": "PRT-MAN", "peso_kg": "NaN", "data_despacho": "10/05/2026"}, {"PRT-MAN"})`,
                expect: "['PESO_INVALIDO', 'DATA_INVALIDA']",
              },
              {
                name: "dicionário vazio reporta os três erros",
                expr: `diagnostico_despacho({}, {"PRT-MAN"})`,
                expect: "['PORTO_INVALIDO', 'PESO_INVALIDO', 'DATA_INVALIDA']",
              },
            ],
            hints: [
              "Inicialize `erros = []` no começo da função e faça três blocos `if` independentes.",
              "Use `datetime.strptime(texto, '%Y-%m-%d')` para exigir exatamente `YYYY-MM-DD` válido no calendário.",
            ],
            explain:
              "Acumular todos os códigos de erro em uma única passada evita ciclos repetitivos de correção com quem envia o arquivo e produz métricas ricas por tipo de falha.",
          },
        },
      ],
    },
    {
      id: "limiar-de-rejeicao",
      title: "Limiar de corte: quando a quarentena precisa parar o lote",
      covers: ["ed-python-validacao-e-esquema--limiar-de-rejeicao"],
      blocks: [
        {
          k: "texto",
          text: "Uma fila de rejeitados sem freio cria um novo tipo de falha silenciosa. Imagine que o sistema de origem renomeou a coluna `peso_kg` para `peso_total_kg`. Sem limiar de corte, 100% das 500 mil linhas caem na quarentena, o job termina com sucesso (código zero) e a tabela publicada fica vazia para a diretoria. Para evitar isso, pipelines combinam quarentena com um limiar de rejeição (circuit breaker de qualidade): até uma fração pequena (por exemplo, 2% ou 5%), os válidos são publicados e os rejeitados geram aviso; acima do limite, a publicação é abortada e o processo retorna código de saída diferente de zero.",
        },
        {
          k: "pense",
          question:
            "Em um lote de 500 despachos com limiar máximo de 5% de rejeição (`max_taxa = 0.05`), 25 linhas rejeitadas aprovam ou reprovam o lote? E 26?",
          answer:
            "25 dividido por 500 dá exatamente 0,05 (5%), que está dentro do limite `taxa <= 0.05` e aprova o lote. Com 26 linhas, a taxa sobe para 0,052 (5,2%), ultrapassa o corte e reprova a publicação.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Cuidado com lote vazio na conta da taxa",
          text: "Se um arquivo chegar com zero registros, `len(rejeitados) / len(registros)` levanta `ZeroDivisionError`. Trate explicitamente o lote vazio antes da divisão e decida na regra do pipeline se um lote sem linhas deve gerar alerta de volume.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed08-achar-limiar",
            title: "Ache o erro no portão de rejeição",
            level: "pratica",
            lang: "python",
            prompt:
              "A função abaixo deveria devolver `True` quando a taxa de rejeição está dentro do limite (`<= max_taxa`) e `False` quando ultrapassa, tratando lote vazio sem erro. Marque a linha que inverte a decisão do portão.",
            code: `def lote_aprovado(total, rejeitados, max_taxa):
    if total == 0:
        return True
    taxa = rejeitados / total
    if taxa >= max_taxa:
        return True
    return False`,
            lines: [5],
            hints: [
              "O que a função devolve quando `rejeitados == total` (100% de erro)?",
              "Compare o sinal na linha 5 com o comportamento desejado.",
            ],
            explain:
              "Na linha 5, `if taxa >= max_taxa: return True` aprova justamente os lotes que estouraram o limite e reprova os bons. O correto é `return taxa <= max_taxa`.",
          },
        },
      ],
    },
    {
      id: "json-schema-para-contratos",
      title: "Documentar e compartilhar contratos com JSON Schema",
      covers: ["ed-python-validacao-e-esquema--json-schema-para-contratos"],
      blocks: [
        {
          k: "texto",
          text: "Quando o código de validação existe apenas dentro de um script Python, a equipe que produz o arquivo JSONL só descobre uma regra nova quando o lote falha. O padrão JSON Schema resolve essa comunicação declarando o contrato em um arquivo JSON legível por humanos e por validadores em qualquer linguagem (Python, Java, Go, JavaScript). Nele você define os campos obrigatórios (`required`), os tipos permitidos (`type`), listas fechadas de valores (`enum`), limites numéricos (`exclusiveMinimum`) e se campos extras não previstos devem ser barrados (`additionalProperties: false`). Versionar esse esquema junto do repositório permite rodar testes automáticos tanto no produtor quanto na ingestão.",
        },
        {
          k: "codigo",
          lang: "json",
          title: "Contrato JSON Schema para despacho da Rota Verde Fluvial",
          code: `{
  "type": "object",
  "required": ["manifesto_id", "porto", "peso_kg", "data_despacho"],
  "additionalProperties": false,
  "properties": {
    "manifesto_id": { "type": "string", "minLength": 1 },
    "porto": { "type": "string", "enum": ["PRT-MAN", "PRT-SAN", "PRT-BEL"] },
    "peso_kg": { "type": "number", "exclusiveMinimum": 0 },
    "data_despacho": { "type": "string", "format": "date" }
  }
}`,
          notes: [
            { from: 3, text: "Exige que as quatro chaves estejam presentes no objeto." },
            {
              from: 4,
              text: "Rejeita silenciosamente campos extras inesperados ou acusa mudança de nome de coluna.",
            },
            { from: 8, text: "`exclusiveMinimum: 0` exige valor estritamente maior que zero." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed08-quiz-json-schema",
            title: "O que `additionalProperties: false` protege?",
            level: "aquecimento",
            prompt:
              'No contrato JSON Schema acima, qual efeito prático tem a linha `"additionalProperties": false` quando o produtor envia um campo novo `peso_bruto_kg` não combinado?',
            options: [
              {
                text: "O validador barra a chave não declarada e acusa mudança de esquema.",
                correct: true,
                feedback:
                  "Com `additionalProperties: false`, qualquer campo fora de `properties` falha na validação de contrato.",
              },
              {
                text: "O validador apaga automaticamente as chaves extras e aprova o registro.",
                correct: false,
                feedback:
                  "JSON Schema valida conformidade; ele não remove campos automaticamente ao reprovar `additionalProperties`.",
              },
              {
                text: "Torna opcionais todos os campos listados dentro do array `required`.",
                correct: false,
                feedback:
                  "`required` continua exigindo todas as chaves listadas independentemente de `additionalProperties`.",
              },
              {
                text: "Impede que campos numéricos aceitem valores com casas decimais.",
                correct: false,
                feedback:
                  "Para exigir apenas inteiros, o tipo em JSON Schema é `integer` em vez de `number`.",
              },
            ],
            hints: [
              "Leia o nome da propriedade literalmente: propriedades adicionais não são permitidas.",
              "Pense no que acontece se a origem renomear uma coluna sem avisar.",
            ],
            explain:
              "`additionalProperties: false` funciona como guarda contra deriva de esquema: qualquer coluna inesperada dispara alerta no contrato antes de passar despercebida pelo pipeline.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "ed08-desafio-validar-lote",
    title: "Validador completo de lote com dataclass, quarentena e limiar",
    level: "desafio",
    prompt:
      'Implemente a dataclass `Despacho` e a função `validar_lote(registros, portos_validos, max_taxa_rejeicao=0.2)` para a Rota Verde Fluvial:\n- Declare `@dataclass(frozen=True, slots=True)` chamada `Despacho` com os campos `manifesto_id: str`, `porto: str`, `peso_kg: Decimal` e `data_despacho: str`.\n- `validar_lote` percorre `registros` (lista ou iterável de dicionários) e acumula todos os erros de cada registro na ordem:\n  1. `"MANIFESTO_AUSENTE"` se `manifesto_id` estiver ausente ou vazio após `.strip()`.\n  2. `"PORTO_INVALIDO"` se `porto` estiver ausente, vazio ou (após `.strip().upper()`) não estiver em `portos_validos`.\n  3. `"PESO_INVALIDO"` se `peso_kg` estiver ausente, for `bool`, não converter para `Decimal` finito via string ou for `<= 0`.\n  4. `"DATA_INVALIDA"` se `data_despacho` não for string no formato ISO `YYYY-MM-DD` válido no calendário.\n- Registros sem erro viram instâncias de `Despacho` (com `manifesto_id` e `porto` normalizados com `.strip().upper()`, `peso_kg` em `Decimal` e `data_despacho` sem espaços) na lista `validos`.\n- Registros com 1 ou mais erros entram na lista `rejeitados` como tuplas `(registro_bruto, lista_erros)`.\n- Calcule `aprovado = True` se `registros` estiver vazio ou se `len(rejeitados) / len(registros) <= max_taxa_rejeicao`, e `False` caso contrário.\n- Devolva `{"validos": validos, "rejeitados": rejeitados, "aprovado": aprovado}`.',
    starter: `from dataclasses import dataclass
from decimal import Decimal


@dataclass(frozen=True, slots=True)
class Despacho:
    manifesto_id: str
    porto: str
    peso_kg: Decimal
    data_despacho: str


def validar_lote(registros, portos_validos, max_taxa_rejeicao=0.2):
    validos = []
    rejeitados = []
    for reg in registros:
        validos.append(
            Despacho(
                manifesto_id=str(reg.get("manifesto_id", "")),
                porto=str(reg.get("porto", "")),
                peso_kg=Decimal("0"),
                data_despacho=str(reg.get("data_despacho", "")),
            )
        )
    return {"validos": validos, "rejeitados": rejeitados, "aprovado": True}


print(validar_lote([], {"PRT-MAN"}))
`,
    solution: `from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal, InvalidOperation


@dataclass(frozen=True, slots=True)
class Despacho:
    manifesto_id: str
    porto: str
    peso_kg: Decimal
    data_despacho: str


def validar_lote(registros, portos_validos, max_taxa_rejeicao=0.2):
    validos = []
    rejeitados = []
    total = 0

    for reg in registros:
        total += 1
        erros = []

        manifesto = str(reg.get("manifesto_id") or "").strip().upper()
        if not manifesto:
            erros.append("MANIFESTO_AUSENTE")

        porto = str(reg.get("porto") or "").strip().upper()
        if not porto or porto not in portos_validos:
            erros.append("PORTO_INVALIDO")

        peso = None
        peso_bruto = reg.get("peso_kg")
        if peso_bruto is None or isinstance(peso_bruto, bool):
            erros.append("PESO_INVALIDO")
        else:
            try:
                peso = Decimal(str(peso_bruto).strip())
                if not peso.is_finite() or peso <= 0:
                    erros.append("PESO_INVALIDO")
            except InvalidOperation:
                erros.append("PESO_INVALIDO")

        data_bruta = reg.get("data_despacho")
        data_limpa = ""
        if not isinstance(data_bruta, str):
            erros.append("DATA_INVALIDA")
        else:
            data_limpa = data_bruta.strip()
            try:
                datetime.strptime(data_limpa, "%Y-%m-%d")
            except ValueError:
                erros.append("DATA_INVALIDA")

        if erros:
            rejeitados.append((reg, erros))
        else:
            validos.append(
                Despacho(
                    manifesto_id=manifesto,
                    porto=porto,
                    peso_kg=peso,
                    data_despacho=data_limpa,
                )
            )

    aprovado = True if total == 0 else (len(rejeitados) / total) <= max_taxa_rejeicao
    return {"validos": validos, "rejeitados": rejeitados, "aprovado": aprovado}


print(validar_lote([], {"PRT-MAN"}))
`,
    tests: [
      {
        name: "separa válidos como Despacho normalizado e rejeitados com todos os motivos",
        hint: "Instancie `Despacho` para os válidos e acumule todos os códigos de erro para cada rejeitado.",
        expr: `(lambda r: (len(r["validos"]), isinstance(r["validos"][0], Despacho), r["validos"][0].porto, r["validos"][0].peso_kg, len(r["rejeitados"]), r["rejeitados"][0][1], r["aprovado"]))(validar_lote([{"manifesto_id": " man-1 ", "porto": " prt-man ", "peso_kg": "120.50", "data_despacho": "2026-05-10"}, {"manifesto_id": "MAN-2", "porto": "PRT-SAN", "peso_kg": "80", "data_despacho": "2026-05-10"}, {"manifesto_id": "MAN-3", "porto": "PRT-MAN", "peso_kg": "50", "data_despacho": "2026-05-10"}, {"manifesto_id": "MAN-4", "porto": "PRT-SAN", "peso_kg": "70", "data_despacho": "2026-05-10"}, {"manifesto_id": "", "porto": "PRT-XXX", "peso_kg": "NaN", "data_despacho": "2026-02-30"}], {"PRT-MAN", "PRT-SAN"}, 0.2))`,
        expect:
          "(4, True, 'PRT-MAN', Decimal('120.50'), 1, ['MANIFESTO_AUSENTE', 'PORTO_INVALIDO', 'PESO_INVALIDO', 'DATA_INVALIDA'], True)",
      },
      {
        name: "reprova o lote quando a taxa de rejeição ultrapassa max_taxa_rejeicao",
        hint: "Compare `len(rejeitados) / total <= max_taxa_rejeicao`.",
        expr: `validar_lote([{"manifesto_id": "M1", "porto": "PRT-MAN", "peso_kg": "10", "data_despacho": "2026-05-10"}, {"manifesto_id": "M2", "porto": "PRT-MAN", "peso_kg": "-5", "data_despacho": "2026-05-10"}], {"PRT-MAN"}, 0.2)["aprovado"]`,
        expect: "False",
      },
      {
        name: "preserva o registro bruto intacto na fila de rejeitados",
        hint: "Guarde `(reg, erros)` usando o dicionário original recebido.",
        expr: `(lambda orig: validar_lote([orig], {"PRT-MAN"}, 0.5)["rejeitados"][0][0] == orig)({"manifesto_id": "M9", "porto": "PRT-MAN", "peso_kg": True, "data_despacho": "2026-05-10"})`,
        expect: "True",
      },
      {
        name: "lote vazio não dá divisão por zero e devolve aprovado True",
        expr: `validar_lote(iter([]), {"PRT-MAN"}, 0.1)`,
        expect: "{'validos': [], 'rejeitados': [], 'aprovado': True}",
      },
      {
        name: "Despacho é imutável (frozen=True)",
        hint: "Declare `@dataclass(frozen=True, slots=True)`.",
        expr: `(lambda d: (lambda: [None for _ in [0]])() or True)(Despacho("M1", "PRT-MAN", Decimal("1"), "2026-05-10")) and Despacho.__dataclass_params__.frozen`,
        expect: "True",
      },
    ],
    hints: [
      "Mantenha um contador `total += 1` no laço para funcionar também quando `registros` é um iterador de passagem única.",
      "Verifique cada um dos quatro campos independentemente e adicione os códigos em `erros`.",
      "Ao final, trate `total == 0` antes de calcular `len(rejeitados) / total <= max_taxa_rejeicao`.",
    ],
    explain:
      "Esse validador reúne as quatro defesas de uma camada de entrada madura: contrato imutável com `dataclass`, validação real em runtime (incluindo `bool` e `NaN`), quarentena com registro bruto mais todos os erros da linha e limiar de corte contra quebras estruturais.",
  },
  recap: [
    "`@dataclass(frozen=True, slots=True)` define contratos imutáveis e econômicos em RAM, mas anotações de tipo em Python não validam nada sozinhas em tempo de execução.",
    "Separe erros de sintaxe (parser, `NaN`, data impossível) de erros de regra de negócio (`peso_kg <= 0`, porto fora do cadastro).",
    "Normalize espaços e caixa com segurança, mas nunca invente valores padrão silenciosos para medidas obrigatórias ausentes.",
    "Acumule todos os erros de uma linha e grave o registro bruto original junto com os códigos de erro na fila de rejeitados.",
    "Combine quarentena com um limiar de rejeição e documente o contrato compartilhado com produtores em JSON Schema.",
  ],
};
