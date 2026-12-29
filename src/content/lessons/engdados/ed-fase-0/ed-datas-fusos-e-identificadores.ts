import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-datas-fusos-e-identificadores",
  opening:
    "Na Rota Verde Fluvial, um manifesto registrado às 22h30 em Manaus (UTC-4) apareceu no fechamento do dia seguinte no painel da sede, enquanto dois portos enviaram o mesmo número `1042` para embarques diferentes. Misturar datas sem fuso horário e chaves que só são únicas dentro de uma filial faz o relatório divergir da operação todo fim de mês. Padronizar tempo e identidade na entrada resolve as duas falhas antes que cheguem ao banco analítico.",
  goal: "No fim você normaliza timestamps ISO 8601 e RFC 3339 para UTC em Python, separa instante global de data operacional, evita objetos `datetime` sem fuso e constrói chaves substitutas determinísticas com `hashlib.sha256`.",
  chapters: [
    {
      id: "iso-rfc-e-utc",
      title: "ISO 8601, RFC 3339 e a regra de ouro do UTC",
      covers: [
        "ed-datas-fusos-e-identificadores--iso8601-rfc3339",
        "ed-datas-fusos-e-identificadores--utc-armazenamento-fuso-negocio",
      ],
      blocks: [
        {
          k: "texto",
          text: "Sistemas operacionais brasileiros gravam datas de dezenas de jeitos: `10/05/2026 22:30`, `May 10, 2026` ou `20260510`. Quando um pipeline junta arquivos de portos diferentes, comparar ou ordenar esses textos quebra imediatamente porque `09/06/2026` vem antes de `10/05/2026` na ordem alfabética. A norma ISO 8601 e seu perfil para a Internet, a RFC 3339, padronizam o formato do maior para o menor componente: ano, mês, dia, separador `T`, hora, minuto, segundo e deslocamento de fuso (`2026-05-10T22:30:00-04:00` ou `2026-05-11T02:30:00Z`).",
        },
        {
          k: "texto",
          text: "O sufixo `Z` (de Zulu) indica Tempo Universal Coordenado, conhecido pela sigla UTC. A regra de ouro temporal em engenharia de dados tem duas metades: armazene sempre os instantes em UTC com fuso explícito e converta para o fuso de negócio (como `America/Manaus` ou `America/Sao_Paulo`) somente na camada de apresentação ou ao calcular a data contábil. Quando todos os registros estão em UTC no formato RFC 3339 com a mesma precisão de segundos, a ordenação alfabética coincide exatamente com a ordem cronológica. A partir do Python 3.11, `datetime.fromisoformat` aceita o sufixo `Z` diretamente sem exigir substituição manual por `+00:00`.",
        },
        {
          k: "tabela",
          caption: "Comparação entre formatos locais e RFC 3339 em UTC",
          head: ["Formato", "Exemplo", "Problema ou vantagem no pipeline"],
          rows: [
            [
              "Texto local sem fuso",
              "`10/05/2026 22:30`",
              "Ambíguo entre dia/mês e sem referência de fuso horário",
            ],
            [
              "RFC 3339 com deslocamento",
              "`2026-05-10T22:30:00-04:00`",
              "Inequívoco, mas ordenar strings de fusos misturados pode inverter a ordem real",
            ],
            [
              "RFC 3339 em UTC (`Z`)",
              "`2026-05-11T02:30:00Z`",
              "Inequívoco, comparável globalmente e ordenável como texto",
            ],
          ],
        },
        {
          k: "codigo",
          lang: "python",
          title: "Convertendo RFC 3339 com offset local para UTC",
          code: `from datetime import datetime, timezone

manaus = datetime.fromisoformat("2026-05-10T22:30:00-04:00")
em_utc = manaus.astimezone(timezone.utc)
texto_utc = em_utc.isoformat().replace("+00:00", "Z")
print(texto_utc)
print(manaus == em_utc)`,
          notes: [
            {
              from: 3,
              text: "`fromisoformat` lê o deslocamento `-04:00` e devolve um `datetime` ciente de fuso.",
            },
            {
              from: 4,
              text: "`.astimezone(timezone.utc)` converte para o mesmo instante físico em UTC.",
            },
            {
              from: 5,
              text: "Trocar `+00:00` por `Z` produz o formato compacto da RFC 3339.",
            },
            {
              from: 7,
              text: "Os dois objetos representam o mesmo instante, então a comparação devolve `True`.",
            },
          ],
          output: `2026-05-11T02:30:00Z
True`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ed05-prever-utc",
            title: "Qual instante chega primeiro?",
            level: "aquecimento",
            lang: "python",
            prompt:
              "O código abaixo compara dois despachos da Rota Verde Fluvial enviados de portos em fusos diferentes (Manaus em `-04:00` e Belém em `-03:00`). Escreva exatamente o que será impresso, linha por linha.",
            code: `from datetime import datetime, timezone

a = datetime.fromisoformat("2026-05-10T22:15:00-04:00")
b = datetime.fromisoformat("2026-05-10T23:00:00-03:00")

print(a.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
print(b.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
print(a > b)`,
            accept: ["2026-05-11T02:15:00Z\n2026-05-11T02:00:00Z\nTrue"],
            hints: [
              "Para passar de `-04:00` para UTC, some 4 horas; para `-03:00`, some 3 horas.",
              "Compare os horários resultantes em UTC para decidir `a > b`.",
            ],
            explain:
              "22h15 em UTC-4 equivale a 02h15 UTC do dia 11, enquanto 23h00 em UTC-3 equivale a 02h00 UTC do dia 11. Embora o relógio local de `a` mostre um número menor (`22:15` contra `23:00`), `a` aconteceu 15 minutos depois de `b`.",
          },
        },
      ],
    },
    {
      id: "fronteira-da-meia-noite",
      title: "Fronteira da meia-noite: instante UTC versus data operacional",
      covers: ["ed-datas-fusos-e-identificadores--fronteira-meia-noite"],
      blocks: [
        {
          k: "texto",
          text: "Guardar tudo em UTC resolve a ordenação global, mas cria uma armadilha clássica no fechamento diário. Em Manaus (`America/Manaus`, UTC-4), qualquer embarque entre 20h00 e 23h59 já aconteceu no dia seguinte em UTC. Em São Paulo ou Belém (UTC-3), o mesmo ocorre entre 21h00 e 23h59. Se o relatório agrupa a produção do dia extraindo a data diretamente da coluna UTC, todos os despachos da noite pulam para o dia seguinte e o fechamento nunca bate com o boletim do porto.",
        },
        {
          k: "diagrama",
          caption: "O mesmo despacho noturno cai em dias diferentes conforme o fuso usado",
          diagram: {
            type: "linha-do-tempo",
            events: [
              {
                label: "2026-05-10 22:30 (-04:00)",
                text: "Hora local em PRT-MAN: data operacional é 2026-05-10",
              },
              {
                label: "2026-05-10 23:30 (-03:00)",
                text: "Mesmo instante em PRT-SAN (Belém): ainda é 2026-05-10",
              },
              {
                label: "2026-05-11 02:30 (UTC)",
                text: "Mesmo instante em UTC: o calendário já virou para 2026-05-11",
              },
            ],
          },
        },
        {
          k: "texto",
          text: "A solução limpa é gravar dois campos com papéis bem definidos: `event_ts_utc` (o instante exato em UTC, usado para deduplicar, ordenar e medir latência) e `business_date` (a data operacional `YYYY-MM-DD` calculada no fuso do porto ou da cooperativa, usada nos fechamentos financeiros e contábeis). Assim você preserva tanto a precisão física quanto a regra de negócio.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Não confunda partição de ingestão com data operacional",
          text: "Um arquivo pode chegar atrasado às 01h10 UTC do dia 11 contendo despachos feitos às 19h00 do dia 10. Misturar a data em que o pipeline rodou com a data operacional do evento distorce comparações entre dias úteis e fins de semana.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed05-quiz-fechamento",
            title: "Em qual dia entra o despacho noturno?",
            level: "aquecimento",
            prompt:
              "Um embarque sai do porto de Manaus (`America/Manaus`, UTC-4) às 22h40 do dia 14/06/2026. Como o pipeline deve gravar o instante e a data para o fechamento diário do porto?",
            options: [
              {
                text: "Gravar instante `2026-06-15T02:40:00Z` e data operacional `2026-06-14`.",
                correct: true,
                feedback:
                  "O instante fica em UTC para ordenação global sem ambiguidade, e a data operacional reflete o dia real em Manaus.",
              },
              {
                text: "Gravar instante `2026-06-15T02:40:00Z` e usar `2026-06-15` como data operacional.",
                correct: false,
                feedback:
                  "Extrair a data direto do UTC desloca todos os despachos após 20h em Manaus para o dia seguinte.",
              },
              {
                text: "Gravar apenas `2026-06-14T22:40:00` sem fuso para simplificar o fechamento.",
                correct: false,
                feedback:
                  "Remover o fuso impede comparar eventos de portos diferentes e quebra a ordenação cronológica.",
              },
              {
                text: "Subtraindo 4 horas do relógio do servidor antes de salvar o campo UTC.",
                correct: false,
                feedback:
                  "Isso grava hora local fingindo ser UTC, corrompendo qualquer integração com outros fusos.",
              },
            ],
            hints: [
              "Lembre da separação entre o instante físico do evento e o dia contábil do porto.",
              "Em UTC-4, 22h40 de 14/06 corresponde a 02h40 de 15/06 em UTC.",
            ],
            explain:
              "Guardar `event_ts_utc` junto com `business_date` no fuso do negócio elimina a disputa entre ordenação técnica e fechamento operacional.",
          },
        },
      ],
    },
    {
      id: "naive-aware-e-zoneinfo",
      title: "Datetime naive versus aware e fusos IANA com zoneinfo",
      covers: ["ed-datas-fusos-e-identificadores--naive-vs-aware-python"],
      blocks: [
        {
          k: "texto",
          text: "No módulo `datetime` do Python existem dois tipos de objeto de data e hora. Um `datetime` ingênuo (naive) tem `tzinfo is None`: ele guarda apenas números no relógio, sem dizer de qual lugar do planeta são. Um `datetime` ciente de fuso (aware) carrega um objeto `tzinfo` válido e representa um ponto único no tempo. Tentar subtrair ou comparar um `datetime` naive com um aware levanta `TypeError: can't subtract offset-naive and offset-aware datetimes`.",
        },
        {
          k: "texto",
          text: "Para converter fusos corretamente em Python 3.9 ou superior, use `zoneinfo.ZoneInfo` com identificadores oficiais da base IANA (Internet Assigned Numbers Authority), como `America/Manaus`, `America/Belem` ou `America/Sao_Paulo`. No Windows, se o sistema não trouxer a base IANA embutida, basta instalar o pacote oficial `tzdata` no ambiente virtual. Nunca use deslocamentos fixos escritos à mão (como `timedelta(hours=-3)`) quando o pipeline processa séries históricas de anos anteriores: durante mudanças de horário de verão, relógios locais adiantam ou atrasam uma hora, criando horários que não existem ou que ocorrem duas vezes no mesmo dia. Em UTC não existe horário de verão, por isso o armazenamento em UTC elimina ambiguidade.",
        },
        {
          k: "comparacao",
          left: {
            title: "Deslocamento fixo manual",
            verdict: "evite",
            text: "Um deslocamento fixo de `-03:00` ignora transições históricas de horário de verão e erra em 1 hora todos os registros de verões passados em São Paulo.",
            code: {
              lang: "python",
              code: `from datetime import datetime, timedelta, timezone
fuso_fixo = timezone(timedelta(hours=-3))
dt = datetime(2018, 12, 15, 10, 0, tzinfo=fuso_fixo)`,
            },
          },
          right: {
            title: "Identificador IANA com ZoneInfo",
            verdict: "prefira",
            text: "`ZoneInfo` consulta a tabela histórica oficial de cada região e aplica automaticamente o deslocamento correto para aquela data.",
            code: {
              lang: "python",
              code: `from datetime import datetime
from zoneinfo import ZoneInfo
dt = datetime(2018, 12, 15, 10, 0, tzinfo=ZoneInfo("America/Sao_Paulo"))`,
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed05-achar-naive",
            title: "Ache o datetime sem fuso",
            level: "pratica",
            lang: "python",
            prompt:
              "O código abaixo tenta calcular quantos segundos se passaram desde um despacho em UTC, mas falha em tempo de execução com `TypeError` ao misturar um objeto `datetime` naive com um aware. Marque a linha que cria o `datetime` naive.",
            code: `from datetime import datetime, timezone

def atraso_segundos(instante_iso):
    despacho = datetime.fromisoformat(instante_iso).astimezone(timezone.utc)
    agora = datetime.now()
    diferenca = agora - despacho
    return int(diferenca.total_seconds())`,
            lines: [5],
            hints: [
              "Qual chamada cria uma data sem passar `timezone.utc`?",
              "`datetime.now()` sem argumento devolve a hora local da máquina sem `tzinfo`.",
            ],
            explain:
              "Na linha 5, `datetime.now()` cria um `datetime` naive (`tzinfo is None`). O correto é `datetime.now(timezone.utc)`, que já nasce aware em UTC e pode ser subtraído de `despacho` sem erro.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "ed05-lacunas-zoneinfo",
            title: "Converta um instante UTC para o fuso do porto",
            level: "pratica",
            lang: "python",
            prompt:
              "Complete o código usando a biblioteca padrão do Python para converter um instante UTC para o fuso IANA `America/Manaus` e extrair a data operacional em ISO (`YYYY-MM-DD`).",
            template: `from datetime import datetime
from {{1}} import {{2}}

def data_em_manaus(instante_utc_iso):
    dt = datetime.fromisoformat(instante_utc_iso)
    local = dt.{{3}}({{4}}("America/Manaus"))
    return local.date().isoformat()`,
            blanks: [
              { accept: ["zoneinfo"] },
              { accept: ["ZoneInfo"] },
              { accept: ["astimezone"] },
              { accept: ["ZoneInfo"] },
            ],
            hints: [
              "O módulo da biblioteca padrão para fusos IANA chama-se `zoneinfo`.",
              "O método de `datetime` que converte um instante aware para outro fuso é `astimezone`.",
            ],
            explain:
              '`ZoneInfo("America/Manaus")` aplica as regras oficiais da base IANA, e `.astimezone(...)` preserva o mesmo instante físico ajustando apenas o relógio e o calendário para o porto.',
          },
        },
      ],
    },
    {
      id: "datas-ambiguas-na-entrada",
      title: "Datas ambíguas e parsing explícito com strptime",
      covers: ["ed-datas-fusos-e-identificadores--formatos-ambiguos-data"],
      blocks: [
        {
          k: "texto",
          text: "Olhe para o texto `04/06/2026`. No Brasil, significa 4 de junho; num sistema exportado com configuração americana, significa 6 de abril. Parsers automáticos que tentam adivinhar o formato frequentemente trocam dia e mês nas primeiras 12 datas de cada mês e só falham no dia 13, deixando metade do lote corrompida em silêncio. Em pipelines confiáveis, o formato esperado de cada origem faz parte do contrato e é passado explicitamente para `datetime.strptime`. Além de fixar a ordem entre dia e mês, `strptime` valida o calendário real, barrando datas impossíveis como `31/02/2026` ou `29/02/2025` (ano não bissexto).",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Parsing explícito e rejeição de datas impossíveis",
          code: `from datetime import datetime

for texto in ["04/06/2026", "31/02/2026", "2026-06-04"]:
    try:
        dt = datetime.strptime(texto, "%d/%m/%Y")
        print(texto, "->", dt.date().isoformat())
    except ValueError as err:
        print(texto, "-> REJEITADA:", type(err).__name__)`,
          notes: [
            {
              from: 5,
              text: "`%d/%m/%Y` exige exatamente dia, mês e ano com 4 dígitos separados por barra.",
            },
            {
              from: 7,
              text: "Datas impossíveis (`31/02/2026`) ou em formato diferente (`2026-06-04`) levantam `ValueError`.",
            },
          ],
          output: `04/06/2026 -> 2026-06-04
31/02/2026 -> REJEITADA: ValueError
2026-06-04 -> REJEITADA: ValueError`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed05-codigo-parse-data",
            title: "Converta datas brasileiras e ISO sem adivinhação",
            level: "pratica",
            prompt:
              'Implemente `normalizar_data(texto)` para padronizar datas vindas dos portos da Rota Verde Fluvial:\n- Remova espaços nas pontas de `texto`.\n- Aceite exclusivamente dois formatos: brasileiro `dd/mm/aaaa` (por exemplo `"04/06/2026"`) ou ISO `aaaa-mm-dd` (por exemplo `"2026-06-04"`).\n- Devolva a data normalizada no formato ISO `aaaa-mm-dd`.\n- Rejeite datas impossíveis (como `"31/02/2026"`), anos com 2 dígitos ou texto vazio levantando `ValueError`.',
            setup: `def _levantou_value_error(fn):
    try:
        fn()
    except ValueError:
        return True
    return False`,
            starter: `from datetime import datetime


def normalizar_data(texto):
    partes = texto.split("/")
    return f"{partes[2]}-{partes[1]}-{partes[0]}"


print(normalizar_data("04/06/2026"))
`,
            solution: `from datetime import datetime


def normalizar_data(texto):
    limpo = texto.strip()
    for fmt in ("%d/%m/%Y", "%Y-%m-%d"):
        try:
            return datetime.strptime(limpo, fmt).date().isoformat()
        except ValueError:
            continue
    raise ValueError(f"data inválida: {texto!r}")


print(normalizar_data("04/06/2026"))
`,
            tests: [
              {
                name: "converte formato brasileiro dd/mm/aaaa para ISO",
                hint: "Use `datetime.strptime` com `%d/%m/%Y`.",
                expr: `normalizar_data("04/06/2026")`,
                expect: "'2026-06-04'",
              },
              {
                name: "aceita formato ISO aaaa-mm-dd e remove espaços",
                hint: "Faça `.strip()` e aceite também `%Y-%m-%d`.",
                expr: `normalizar_data("  2026-06-04  ")`,
                expect: "'2026-06-04'",
              },
              {
                name: "rejeita data impossível no calendário (31/02/2026)",
                hint: "`strptime` valida automaticamente o calendário; fatiar strings não valida.",
                expr: `_levantou_value_error(lambda: normalizar_data("31/02/2026"))`,
                expect: "True",
              },
              {
                name: "rejeita ano com 2 dígitos e texto vazio",
                expr: `_levantou_value_error(lambda: normalizar_data("04/06/26")) and _levantou_value_error(lambda: normalizar_data(""))`,
                expect: "True",
              },
            ],
            hints: [
              "Tente `datetime.strptime(limpo, '%d/%m/%Y')` e, se falhar, tente `'%Y-%m-%d'`.",
              "Se ambos falharem, levante `ValueError` em vez de devolver `None`.",
            ],
            explain:
              "Usar `strptime` com uma lista fechada de formatos garante que `04/06/2026` seja sempre 4 de junho e que datas impossíveis como 31 de fevereiro sejam barradas antes de entrar na tabela.",
          },
        },
      ],
    },
    {
      id: "chaves-naturais-e-substitutas",
      title: "Chaves naturais, chaves substitutas e quando evitar UUID aleatório",
      covers: [
        "ed-datas-fusos-e-identificadores--chaves-naturais-vs-substitutas",
        "ed-datas-fusos-e-identificadores--uuid-e-ordenacao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Cada sistema operacional costuma identificar seus registros com um número inteiro autoincremental (`1, 2, 3...`). Dentro do banco local de Manaus, `id = 1042` é único. Porém, quando o pipeline reúne manifestos de `PRT-MAN` e `PRT-SAN` na mesma tabela analítica, ambos têm um registro `id = 1042` que representa cargas completamente diferentes. Copiar o ID autoincremental da origem sem o código do sistema produtor provoca colisões silenciosas e sobrescrita de dados.",
        },
        {
          k: "texto",
          text: "Uma chave natural é formada pelos atributos que identificam o registro no domínio de negócio, como a combinação `(porto_id, numero_manifesto)`. Já uma chave substituta (surrogate key) é um identificador técnico criado pela plataforma de dados para unificar junções e esconder chaves compostas de várias colunas. Uma dúvida comum é escolher entre gerar um UUID (Universally Unique Identifier, identificador universalmente único) aleatório (`uuid.uuid4()`) ou uma chave determinística baseada em hash. Mesmo UUIDs ordenáveis por tempo (como a versão 7, definida na RFC 9562) continuam gerando um valor diferente a cada execução se forem criados durante a transformação, em vez de virem prontos do sistema produtor.",
        },
        {
          k: "pense",
          question:
            "Se o pipeline gera `uuid.uuid4()` para cada manifesto durante a transformação e você precisa reprocessar o lote de ontem após corrigir um erro de frete, o que acontece com as chaves geradas na segunda execução?",
          answer:
            "Todos os registros ganham novos UUIDs completamente diferentes dos de ontem. O banco de destino não reconhece que se trata dos mesmos manifestos e acaba duplicando as linhas ou quebrando referências em outras tabelas. `uuid4()` serve para identificar uma rodada de execução (`run_id`) ou um evento novo na origem, nunca como chave de entidade em uma transformação reprocessável.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "ed05-associar-chaves",
            title: "Qual identificador serve para cada caso?",
            level: "aquecimento",
            prompt:
              "Associe cada situação da Rota Verde Fluvial ao tipo de identificador adequado.",
            pairs: [
              {
                left: "Combinar código do porto e número do documento oficial",
                right: "Chave natural composta",
              },
              {
                left: "Rastrear uma rodada específica do pipeline nos logs",
                right: "UUID aleatório (`uuid4`)",
              },
              {
                left: "Unificar registros de vários portos com reprocessamento idempotente",
                right: "Chave substituta por hash determinístico",
              },
              {
                left: "Numeração sequencial local que colide ao juntar duas filiais",
                right: "ID autoincremental da origem",
              },
            ],
            hints: [
              "Pense em qual identificador precisa dar o mesmo valor quando o mesmo dado passa de novo pelo pipeline.",
              "O `run_id` muda de propósito a cada execução, mesmo rodando o mesmo dia.",
            ],
            explain:
              "Separar o identificador da execução (`uuid4`) da chave estável da entidade (natural ou hash determinístico) permite reprocessar qualquer dia sem duplicar registros nem perder rastreabilidade.",
          },
        },
      ],
    },
    {
      id: "hash-deterministico-sha256",
      title: "Chaves determinísticas com SHA-256 sem colisão de concatenação",
      covers: ["ed-datas-fusos-e-identificadores--hash-deterministico"],
      blocks: [
        {
          k: "texto",
          text: "Uma função de hash criptográfico como o SHA-256 (`hashlib.sha256`) transforma qualquer sequência de bytes em uma assinatura fixa de 64 caracteres hexadecimais. Ela é determinística: a mesma entrada produz sempre exatamente o mesmo hash, hoje ou daqui a um ano, em qualquer máquina. Para que isso funcione como chave substituta em engenharia de dados, porém, é obrigatório normalizar os campos antes de calcular o hash: remover espaços extras (`.strip()`), padronizar caixa (`.upper()`), tratar `None` explicitamente e separar os campos de modo inequívoco.",
        },
        {
          k: "texto",
          text: 'Concatenar campos direto sem separador cria colisões triviais: `porto = "A1"` com `manifesto = "2"` vira `"A12"`, exatamente igual a `porto = "A"` com `manifesto = "12"`. Mesmo com um separador simples como `|`, se um campo de texto livre puder conter `|`, a ambiguidade volta. Quando os campos são códigos controlados sem o separador, um delimitador explícito como `|` resolve; para textos arbitrários, serializar a lista com `json.dumps([a, b], separators=(",", ":"))` escapa automaticamente aspas, barras e diferencia `None` (`null`) de string vazia (`""`).',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Por que separador e normalização importam no SHA-256",
          code: `import hashlib
import json

def hash_seguro(campos):
    payload = json.dumps(campos, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()

h1 = hash_seguro(["A1", "2"])
h2 = hash_seguro(["A", "12"])
h3 = hash_seguro(["A1", None])
h4 = hash_seguro(["A1", ""])

print("A1|2 != A|12:", h1 != h2)
print("None != '':", h3 != h4)
print("tamanho:", len(h1))`,
          notes: [
            {
              from: 5,
              text: '`json.dumps` gera uma representação canônica que escapa delimitadores e distingue `None` de `""`.',
            },
            {
              from: 6,
              text: "`encode('utf-8')` transforma a string em bytes, exigidos pelo `hashlib.sha256`.",
            },
          ],
          output: `A1|2 != A|12: True
None != '': True
tamanho: 64`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed05-codigo-hash-chave",
            title: "Gere uma chave substituta determinística",
            level: "pratica",
            prompt:
              'Implemente `chave_manifesto(porto, numero)` usando `hashlib.sha256`:\n- Se `porto` ou `numero` for `None` ou ficar vazio após `.strip()`, levante `ValueError`.\n- Normalize ambos os campos com `.strip().upper()`.\n- Monte a string canônica `f"{porto_norm}|{numero_norm}"`, codifique em UTF-8 e devolva o `.hexdigest()` (64 caracteres hexadecimais).\n- Garanta que `chave_manifesto("A1", "2") != chave_manifesto("A", "12")`.',
            setup: `def _levantou_value_error(fn):
    try:
        fn()
    except ValueError:
        return True
    return False`,
            starter: `import hashlib


def chave_manifesto(porto, numero):
    texto = porto + numero
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


print(chave_manifesto("PRT-MAN", "1042"))
`,
            solution: `import hashlib


def chave_manifesto(porto, numero):
    if porto is None or numero is None:
        raise ValueError("campos obrigatórios ausentes")
    p = str(porto).strip().upper()
    n = str(numero).strip().upper()
    if not p or not n:
        raise ValueError("campos obrigatórios vazios")
    return hashlib.sha256(f"{p}|{n}".encode("utf-8")).hexdigest()


print(chave_manifesto("PRT-MAN", "1042"))
`,
            tests: [
              {
                name: "gera SHA-256 exato de 64 caracteres para PRT-MAN|1042",
                hint: "Use `f'{p}|{n}'.encode('utf-8')` e `.hexdigest()`.",
                expr: `chave_manifesto("PRT-MAN", "1042")`,
                expect: `'61aa5f3d4f21771713724c9401bdf154e7ce18866d0b90cf90cb0dff554f6665'`,
              },
              {
                name: "normaliza espaços e minúsculas gerando a mesma chave",
                hint: "Aplique `.strip().upper()` antes de gerar o hash.",
                expr: `chave_manifesto(" prt-man ", " 1042 ") == chave_manifesto("PRT-MAN", "1042")`,
                expect: "True",
              },
              {
                name: "evita colisão entre ('A1', '2') e ('A', '12')",
                hint: "O separador `|` impede que fronteiras diferentes produzam a mesma string.",
                expr: `chave_manifesto("A1", "2") != chave_manifesto("A", "12")`,
                expect: "True",
              },
              {
                name: "rejeita None e string vazia com ValueError",
                expr: `_levantou_value_error(lambda: chave_manifesto(None, "10")) and _levantou_value_error(lambda: chave_manifesto("PRT-MAN", "   "))`,
                expect: "True",
              },
            ],
            hints: [
              "Verifique `is None` antes de chamar `.strip()`.",
              "Depois de aplicar `.strip().upper()`, confira `if not p or not n: raise ValueError(...)`.",
            ],
            explain:
              "Normalizar caixa e espaços evita que `'prt-man '` e `'PRT-MAN'` virem duas chaves diferentes no warehouse, enquanto o separador explícito impede colisões de concatenação.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed05-quiz-colisao",
            title: "Onde mora o risco oculto do hash?",
            level: "aquecimento",
            prompt:
              "Um colega sugeriu gerar a chave de despacho com `hashlib.sha256((porto + embarcacao + data).encode()).hexdigest()`. Qual é o defeito principal dessa expressão?",
            options: [
              {
                text: "Sem separador nem normalização, fronteiras e espaços causam colisões.",
                correct: true,
                feedback:
                  "Sem separador, fronteiras diferentes viram o mesmo texto; sem normalização, um espaço extra gera outro hash para a mesma entidade.",
              },
              {
                text: "O SHA-256 produz um resultado aleatório a cada chamada e quebra a idempotência.",
                correct: false,
                feedback:
                  "SHA-256 é determinístico: para os mesmos bytes de entrada, o resultado é sempre idêntico.",
              },
              {
                text: "O método `.hexdigest()` devolve bytes binários incompatíveis com colunas de texto.",
                correct: false,
                feedback:
                  "`.hexdigest()` devolve uma string hexadecimal ASCII de 64 caracteres; quem devolve bytes é `.digest()`.",
              },
              {
                text: "Codificar em UTF-8 muda a ordem dos campos antes do cálculo do hash.",
                correct: false,
                feedback:
                  "`.encode()` apenas converte caracteres Unicode em bytes na mesma sequência em que aparecem na string.",
              },
            ],
            hints: [
              "Teste mentalmente `('AB', 'C', '1')` contra `('A', 'BC', '1')`.",
              "Pense também no que acontece se um porto chegar em minúsculas numa carga e em maiúsculas na outra.",
            ],
            explain:
              "O algoritmo SHA-256 em si é determinístico e seguro; a falha acontece na preparação da entrada antes do hash.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "ed05-desafio-normalizar-evento",
    title: "Normalizador temporal e chave determinística de despacho",
    level: "desafio",
    prompt:
      'Implemente `normalizar_evento(reg)` para a ingestão da Rota Verde Fluvial:\n- `reg` é um `dict` com chaves `porto`, `embarcacao` e `instante` (string ISO 8601 com deslocamento explícito ou `Z`, como `"2026-05-10T22:30:00-04:00"`).\n- Normalize `porto` e `embarcacao` com `.strip().upper()`; se qualquer um estiver ausente (`None`) ou vazio após `.strip()`, levante `ValueError`.\n- Converta `instante` com `datetime.fromisoformat`. Se o resultado for naive (`tzinfo is None`), levante `ValueError`.\n- Calcule `data_operacional` (`YYYY-MM-DD`) no fuso original do registro, `instante_utc` em RFC 3339 terminando com `Z` (`YYYY-MM-DDTHH:MM:SSZ`) e `data_fechamento_utc` (`YYYY-MM-DD`) em UTC.\n- Gere `id_deterministico` como SHA-256 hexadecimal (64 chars) da string UTF-8 `f"{porto}|{embarcacao}|{instante_utc}"`.\n- Devolva um `dict` com as seis chaves: `porto`, `embarcacao`, `instante_utc`, `data_operacional`, `data_fechamento_utc` e `id_deterministico`.',
    setup: `def _levantou_value_error(fn):
    try:
        fn()
    except ValueError:
        return True
    return False`,
    starter: `import hashlib
from datetime import datetime, timezone


def normalizar_evento(reg):
    dt = datetime.fromisoformat(reg["instante"])
    instante_utc = dt.isoformat()
    return {
        "porto": reg["porto"],
        "embarcacao": reg["embarcacao"],
        "instante_utc": instante_utc,
        "data_operacional": instante_utc[:10],
        "data_fechamento_utc": instante_utc[:10],
        "id_deterministico": hashlib.sha256(instante_utc.encode()).hexdigest(),
    }


print(normalizar_evento({"porto": "PRT-MAN", "embarcacao": "EMB-014", "instante": "2026-05-10T22:30:00-04:00"}))
`,
    solution: `import hashlib
from datetime import datetime, timezone


def normalizar_evento(reg):
    porto_bruto = reg.get("porto")
    emb_bruta = reg.get("embarcacao")
    instante_bruto = reg.get("instante")
    if porto_bruto is None or emb_bruta is None or instante_bruto is None:
        raise ValueError("campo obrigatório ausente")
    porto = str(porto_bruto).strip().upper()
    embarcacao = str(emb_bruta).strip().upper()
    if not porto or not embarcacao:
        raise ValueError("porto e embarcacao não podem ser vazios")
    dt_local = datetime.fromisoformat(str(instante_bruto).strip())
    if dt_local.tzinfo is None:
        raise ValueError("instante precisa conter fuso horário")
    dt_utc = dt_local.astimezone(timezone.utc)
    instante_utc = dt_utc.strftime("%Y-%m-%dT%H:%M:%SZ")
    chave = f"{porto}|{embarcacao}|{instante_utc}"
    return {
        "porto": porto,
        "embarcacao": embarcacao,
        "instante_utc": instante_utc,
        "data_operacional": dt_local.date().isoformat(),
        "data_fechamento_utc": dt_utc.date().isoformat(),
        "id_deterministico": hashlib.sha256(chave.encode("utf-8")).hexdigest(),
    }


print(normalizar_evento({"porto": "PRT-MAN", "embarcacao": "EMB-014", "instante": "2026-05-10T22:30:00-04:00"}))
`,
    tests: [
      {
        name: "converte Manaus (-04:00) à noite separando data operacional e UTC",
        hint: "Em 22:30-04:00, `data_operacional` é 2026-05-10 e `data_fechamento_utc` é 2026-05-11.",
        expr: `dict(normalizar_evento({"porto": " prt-man ", "embarcacao": " emb-014 ", "instante": "2026-05-10T22:30:00-04:00"}))`,
        expect:
          "{'porto': 'PRT-MAN', 'embarcacao': 'EMB-014', 'instante_utc': '2026-05-11T02:30:00Z', 'data_operacional': '2026-05-10', 'data_fechamento_utc': '2026-05-11', 'id_deterministico': '17252a1de72410cb9cc5660dd5c030b4a2cf338747845fbfa5a88b1987be1ef2'}",
      },
      {
        name: "gera o mesmo id_deterministico para o mesmo instante vindo em UTC (Z)",
        hint: "Como `2026-05-10T22:30:00-04:00` e `2026-05-11T02:30:00Z` são o mesmo instante UTC, o hash deve ser idêntico.",
        expr: `normalizar_evento({"porto": "PRT-MAN", "embarcacao": "EMB-014", "instante": "2026-05-11T02:30:00Z"})["id_deterministico"] == normalizar_evento({"porto": "PRT-MAN", "embarcacao": "EMB-014", "instante": "2026-05-10T22:30:00-04:00"})["id_deterministico"]`,
        expect: "True",
      },
      {
        name: "rejeita instante sem fuso horário (datetime naive) com ValueError",
        hint: "Verifique `if dt_local.tzinfo is None: raise ValueError(...)`.",
        expr: `_levantou_value_error(lambda: normalizar_evento({"porto": "PRT-MAN", "embarcacao": "EMB-014", "instante": "2026-05-10T22:30:00"}))`,
        expect: "True",
      },
      {
        name: "rejeita porto ou embarcacao vazio ou None com ValueError",
        expr: `_levantou_value_error(lambda: normalizar_evento({"porto": "  ", "embarcacao": "EMB-014", "instante": "2026-05-10T22:30:00-04:00"})) and _levantou_value_error(lambda: normalizar_evento({"porto": "PRT-MAN", "embarcacao": None, "instante": "2026-05-10T22:30:00-04:00"}))`,
        expect: "True",
      },
      {
        name: "separa campos com | no hash evitando colisão de fronteira",
        expr: `normalizar_evento({"porto": "A1", "embarcacao": "2", "instante": "2026-05-10T10:00:00Z"})["id_deterministico"] != normalizar_evento({"porto": "A", "embarcacao": "12", "instante": "2026-05-10T10:00:00Z"})["id_deterministico"]`,
        expect: "True",
      },
    ],
    hints: [
      "Leia o instante com `datetime.fromisoformat(...)` e rejeite imediatamente se `dt_local.tzinfo is None`.",
      "Extraia `data_operacional` de `dt_local` antes de converter para UTC com `.astimezone(timezone.utc)`.",
      "Formate `instante_utc` com `.strftime('%Y-%m-%dT%H:%M:%SZ')` e calcule o SHA-256 sobre `f'{porto}|{embarcacao}|{instante_utc}'`.",
    ],
    explain:
      "Essa função encapsula o contrato temporal da ingestão: barra timestamps ambíguos sem fuso, preserva o dia operacional do porto ao lado do instante global em UTC e produz uma chave substituta estável mesmo quando o mesmo evento chega de fusos diferentes.",
  },
  recap: [
    "Armazene instantes em UTC no padrão RFC 3339 (`YYYY-MM-DDTHH:MM:SSZ`) e converta para o fuso do negócio na exibição ou na data operacional.",
    "Separe `event_ts_utc` de `business_date` para evitar que despachos noturnos pulem para o dia seguinte na fronteira da meia-noite.",
    "Nunca misture `datetime` naive com aware; prefira `zoneinfo.ZoneInfo` com identificadores IANA em vez de deslocamentos fixos.",
    "Exija formatos explícitos com `strptime` para impedir inversões silenciosas entre `dd/mm/aaaa` e `mm/dd/aaaa`.",
    "Construa chaves substitutas idempotentes com `hashlib.sha256` após normalizar caixa, espaços, nulos e separadores.",
  ],
};
