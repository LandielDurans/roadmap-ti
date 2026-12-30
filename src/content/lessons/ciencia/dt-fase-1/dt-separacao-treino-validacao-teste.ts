import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-separacao-treino-validacao-teste",
  opening:
    "Na Rede Serra Clara, um modelo de previsão de geada foi avaliado com divisão aleatória sobre três anos de leituras diárias e alcançou 96 por cento de acerto. Quando entrou em operação no inverno seguinte, o desempenho despencou. O motivo estava na divisão dos dados: ao embaralhar datas, o modelo treinou no dia 14 e no dia 16 para ser testado no dia 15, interpolando noites vizinhas em vez de prever um futuro inédito. Escolher a estratégia de separação certa define se a sua métrica mede generalização real ou apenas ilusão de laboratório.",
  goal: "No fim você distingue os papéis de treino, validação e teste, escolhe entre divisão aleatória, estratificada, temporal e por grupo conforme o eixo real de generalização, evita contaminação do teste e vazamento por duplicatas e implementa cortes temporais, por grupo e deduplicação pré-corte em Python puro.",
  chapters: [
    {
      id: "papeis-e-custo-de-espiar",
      title: "Papéis de treino, validação e teste e o custo de espiar",
      covers: [
        "dt-separacao-treino-validacao-teste--papeis-tres-conjuntos",
        "dt-separacao-treino-validacao-teste--custo-de-espiar-o-teste",
        "dt-separacao-treino-validacao-teste--proporcoes-e-tamanho-amostral",
      ],
      blocks: [
        {
          k: "texto",
          text: "Avaliar um modelo nos mesmos dados usados para ajustar seus pesos mede apenas capacidade de memorização. Para estimar como o modelo vai se comportar diante de dados inéditos, separamos a base em três fatias com papéis bem definidos: treino, validação e teste.",
        },
        {
          k: "tabela",
          caption: "Responsabilidade de cada fatia no ciclo de modelagem",
          head: ["Fatia", "Função", "Quantas vezes consultar"],
          rows: [
            [
              "Treino",
              "Ajustar parâmetros internos do modelo (pesos, cortes de árvore, médias de padronização).",
              "Em cada rodada de treinamento.",
            ],
            [
              "Validação",
              "Comparar famílias de modelos, selecionar atributos e ajustar hiperparâmetros.",
              "Várias vezes, registrando os experimentos.",
            ],
            [
              "Teste",
              "Auditoria final e imparcial do desempenho esperado em produção.",
              "Uma única vez, após congelar todas as decisões.",
            ],
          ],
        },
        {
          k: "texto",
          text: "O conjunto de teste funciona como um envelope lacrado. Se você testa vinte configurações diferentes no conjunto de teste e escolhe a que obteve o menor erro ali, o teste deixou de ser uma auditoria independente e se transformou em uma segunda validação. Esse fenômeno se chama contaminação por uso repetido (ou sobreajuste ao conjunto de teste): mesmo sem o modelo ver os rótulos do teste durante o ajuste dos pesos, as escolhas humanas de atributos e hiperparâmetros se adaptam ao ruído daquela amostra específica.",
        },
        {
          k: "texto",
          text: "A escolha das proporções (como 70/15/15 ou 60/20/20) não é uma lei fixa: ela depende do volume real de observações e, principalmente, da quantidade absoluta de eventos da classe rara. Em uma base da Rede Serra Clara com 1.000 noites e 2 por cento de geada, há apenas 20 noites positivas no total. Um teste de 15 por cento teria cerca de 3 geadas, o que produz uma margem de erro gigante: acertar ou errar uma única noite faz a revocação saltar em 33 pontos percentuais. Sempre reporte o número absoluto de casos no teste ao lado de qualquer porcentagem.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Quando o conjunto de teste já foi gasto",
          text: "Se durante a auditoria final você descobre um defeito grave nos dados, corrige o pipeline e volta a avaliar no mesmo conjunto de teste, aquela fatia perdeu a independência. Em séries temporais da Serra Clara, a saída honesta é reservar uma safra ou mês novo como teste fresco; em bases estáticas pequenas, registre claramente que a métrica passou a refletir validação e planeje validação cruzada aninhada nas fases seguintes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "dt-sep-associar-conjuntos",
            title: "Associe cada decisão à fatia correta dos dados",
            level: "aquecimento",
            prompt:
              "Relacione cada atividade do ciclo de ciência de dados na Rede Serra Clara à fatia que deve ser usada (ou ao problema gerado).",
            pairs: [
              {
                left: "Calcular os pesos de uma regressão linear e a média de padronização",
                right: "Treino",
              },
              {
                left: "Decidir entre três conjuntos diferentes de atributos climáticos",
                right: "Validação",
              },
              {
                left: "Medir uma única vez o erro esperado após congelar o pipeline final",
                right: "Teste",
              },
              {
                left: "Ajustar o limiar de alerta vinte vezes buscando melhorar a nota final",
                right: "Contaminação por espiar o teste",
              },
            ],
            hints: [
              "Escolhas iterativas de hiperparâmetros e atributos pertencem à validação.",
              "O teste só deve ser aberto no fim do processo.",
            ],
            explain:
              "Separar ajuste (treino), seleção (validação) e auditoria única (teste) preserva uma estimativa honesta de generalização.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-sep-quiz-espiar-teste",
            title: "O que acontece quando usamos o teste para escolher hiperparâmetros?",
            level: "aquecimento",
            prompt:
              "Uma equipe testa 30 combinações de atributos diretamente no conjunto de teste e publica o modelo que atingiu o melhor resultado ali. Qual é a consequência principal?",
            options: [
              {
                text: "A métrica no teste fica otimista e deixa de ser uma estimativa imparcial de produção.",
                correct: true,
                feedback:
                  "Exato. Ao selecionar entre 30 opções pelo desempenho no teste, parte do ganho vem de sorte no ruído daquela amostra.",
              },
              {
                text: "O modelo passa a treinar mais devagar porque o conjunto de teste ocupa mais memória.",
                correct: false,
                feedback:
                  "O problema não é custo de memória, mas sim viés otimista na estimativa de erro fora da amostra.",
              },
              {
                text: "Não há problema algum, desde que os pesos do modelo não tenham sido ajustados no teste.",
                correct: false,
                feedback:
                  "Mesmo sem treinar pesos no teste, escolher o vencedor olhando o teste vaza informação de seleção e infla a métrica.",
              },
              {
                text: "A acurácia no treino cai automaticamente abaixo da acurácia medida no teste.",
                correct: false,
                feedback:
                  "Espiar o teste não derruba o desempenho no treino; o efeito é mascarar a diferença real para dados novos.",
              },
            ],
            hints: [
              "Lembre que escolher o melhor entre muitos candidatos no mesmo conjunto seleciona também sorte aleatória.",
            ],
            explain:
              "Usar o teste para decisões de modelagem transforma o teste em validação e destrói a auditoria independente.",
          },
        },
      ],
    },
    {
      id: "aleatoria-e-estratificada",
      title: "Divisão aleatória versus divisão estratificada",
      covers: [
        "dt-separacao-treino-validacao-teste--divisao-aleatoria",
        "dt-separacao-treino-validacao-teste--divisao-estratificada",
      ],
      blocks: [
        {
          k: "texto",
          text: "A divisão aleatória simples embaralha os índices com uma semente fixa (usando uma instância isolada `random.Random(semente)` em Python puro ou `train_test_split` com `random_state`) e separa as fatias. Ela só é válida quando as observações são independentes e identicamente distribuídas (i.i.d.), sem ordem temporal relevante e sem repetição da mesma entidade em várias linhas.",
        },
        {
          k: "texto",
          text: "Mesmo em dados independentes, o sorteio puramente aleatório pode falhar quando o alvo é desbalanceado. Se apenas 4 por cento das amostras têm um defeito raro, um sorteio azarado pode mandar quase todos os casos positivos para o treino e deixar o teste com 1 por cento ou até zero positivos. A divisão estratificada resolve isso separando primeiro os registros por classe (ou por faixas do alvo numérico) e aplicando a mesma fração de corte dentro de cada estrato, garantindo proporção idêntica de classes em treino, validação e teste.",
        },
        {
          k: "texto",
          text: "Em problemas de regressão com alvo contínuo assimétrico (por exemplo, volume de chuva diária ou perda estimada por granizo), também é possível estratificar dividindo o alvo em faixas por quantis (como quartis ou decis) antes de sortear. Assim você evita que todos os eventos extremos caiam apenas no treino ou apenas no teste. Na biblioteca `scikit-learn`, o parâmetro `stratify=y` em `train_test_split` automatiza exatamente esse processo, mas implementá-lo em dez linhas de Python puro deixa transparente como o sorteio por estrato funciona e por que ele exige ao menos duas observações em cada classe.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Divisão estratificada simples em Python puro",
          code: `import random

registros = [{"id": i, "geada": 1 if i < 4 else 0} for i in range(20)]
rng = random.Random(42)
treino, teste = [], []
for classe in (0, 1):
    grupo = [r for r in registros if r["geada"] == classe]
    rng.shuffle(grupo)
    corte = int(len(grupo) * 0.25)
    teste.extend(grupo[:corte])
    treino.extend(grupo[corte:])

print("treino:", len(treino), "geadas:", sum(r["geada"] for r in treino))
print("teste:", len(teste), "geadas:", sum(r["geada"] for r in teste))`,
          notes: [
            {
              from: 4,
              text: "`random.Random(42)` cria um gerador isolado, tornando a divisão reproduzível.",
            },
            {
              from: 6,
              to: 11,
              text: "Fatiar cada classe separadamente mantém exatamente 20 por cento de geadas em ambas as fatias.",
            },
          ],
          output: `treino: 15 geadas: 3
teste: 5 geadas: 1`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "dt-sep-prever-estratificacao",
            title: "Preveja quantos positivos vão para cada fatia",
            level: "pratica",
            prompt: "Preveja exatamente a linha impressa pelo trecho abaixo.",
            lang: "python",
            code: `positivos = 10
negativos = 90
teste_pos = int(positivos * 0.2)
teste_neg = int(negativos * 0.2)
print(teste_pos, teste_neg, teste_pos + teste_neg)`,
            accept: ["2 18 20"],
            hints: ["20 por cento de 10 é 2, e 20 por cento de 90 é 18."],
            explain:
              "A estratificação preserva exatamente a proporção de 10 por cento de positivos tanto no conjunto original (10 em 100) quanto no teste (2 em 20).",
          },
        },
      ],
    },
    {
      id: "divisao-temporal",
      title: "Divisão temporal: passado no treino, futuro no teste",
      covers: ["dt-separacao-treino-validacao-teste--divisao-temporal"],
      blocks: [
        {
          k: "texto",
          text: "Quando os dados têm carimbo de tempo e o objetivo é prever eventos futuros, como prever geada na próxima madrugada ou na próxima safra da Rede Serra Clara, embaralhar aleatoriamente viola a flecha do tempo. Temperaturas de dias consecutivos são fortemente correlacionadas: se o modelo treina nos dias 10 e 12 e é avaliado no dia 11, ele resolve um problema muito mais fácil (interpolação entre vizinhos conhecidos) do que o problema real de produção (extrapolação para o futuro).",
        },
        {
          k: "texto",
          text: "Na divisão temporal (corte no calendário), escolhemos duas datas de fronteira estritas `data_val` e `data_teste` com `data_val < data_teste`: tudo com `data < data_val` vai para treino, `data_val <= data < data_teste` vai para validação e `data >= data_teste` fica no teste. Assim, `max(datas_treino) < min(datas_validacao)` e `max(datas_validacao) < min(datas_teste)` valem sem exceção.",
        },
        {
          k: "texto",
          text: "Há ainda um refinamento importante quando o horizonte de previsão ultrapassa um único dia: a lacuna temporal (embargo). Se o alvo de uma linha no dia 10 pergunta se haverá geada acumulada nos próximos 7 dias (até o dia 17), colocar o dia 10 no treino e o dia 12 na validação faz o treino observar o clima dos dias 12 a 17. Nesse caso, deixe uma lacuna de pelo menos 7 dias entre o último dia do treino e o primeiro dia da validação.",
        },
        {
          k: "comparacao",
          left: {
            title: "Corte estrito no calendário",
            verdict: "prefira",
            text: "Treino fica estritamente no passado (`data < data_val`) e validação/teste no futuro. Mede a capacidade real de extrapolar para novas frentes frias.",
          },
          right: {
            title: "Embaralhar datas aleatoriamente",
            verdict: "evite",
            text: "Mistura dias vizinhos altamente correlacionados entre treino e teste. O modelo interpola temperaturas de ontem e amanhã e exibe erro artificialmente baixo.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "dt-sep-achar-vazamento-split",
            title: "Ache a linha que vaza o futuro na divisão temporal",
            level: "pratica",
            lang: "python",
            prompt:
              "A função abaixo deveria separar uma série histórica de noites em 80 por cento de treino passado e 20 por cento de teste futuro, mas contamina o treino com datas futuras. Marque a linha responsável pelo erro.",
            code: `import random

def separar_serie(noites, semente=7):
    copia = list(noites)
    copia.sort(key=lambda r: r["data"])
    random.Random(semente).shuffle(copia)
    corte = int(len(copia) * 0.8)
    return copia[:corte], copia[corte:]`,
            lines: [6],
            hints: ["A função ordenou por data primeiro, mas o que fez logo na linha seguinte?"],
            explain:
              "Na linha 6, `shuffle(copia)` destrói a ordenação cronológica e mistura datas futuras no treino com datas passadas no teste.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-sep-py-temporal",
            title: "Implemente o corte temporal em treino, validação e teste",
            level: "pratica",
            prompt:
              "Implemente `dividir_temporal(registros, data_val, data_teste)` em Python puro:\n- Cada item de `registros` é um dicionário com a chave `'data'` no formato `'YYYY-MM-DD'`.\n- Levante `ValueError` se `data_val >= data_teste`.\n- Não modifique a lista `registros` original.\n- Devolva a tupla `(treino, validacao, teste)` com `data < data_val` no treino, `data_val <= data < data_teste` na validação e `data >= data_teste` no teste, preservando a ordem relativa.",
            starter: `def dividir_temporal(registros, data_val, data_teste):
    return registros, [], []


print(dividir_temporal([{"data": "2026-06-01"}, {"data": "2026-06-10"}], "2026-06-05", "2026-06-08"))
`,
            solution: `def dividir_temporal(registros, data_val, data_teste):
    if data_val >= data_teste:
        raise ValueError("data_val deve ser anterior a data_teste")
    treino = [r for r in registros if r["data"] < data_val]
    validacao = [r for r in registros if data_val <= r["data"] < data_teste]
    teste = [r for r in registros if r["data"] >= data_teste]
    return treino, validacao, teste


print(dividir_temporal([{"data": "2026-06-01"}, {"data": "2026-06-10"}], "2026-06-05", "2026-06-08"))
`,
            tests: [
              {
                name: "separa corretamente nos limites estritos <, <= e >=",
                hint: "Registros exatamente em `data_val` vão para validação; exatamente em `data_teste` vão para teste.",
                expr: "tuple([r['data'] for r in f] for f in dividir_temporal([{'data': '2026-06-01'}, {'data': '2026-06-05'}, {'data': '2026-06-07'}, {'data': '2026-06-08'}, {'data': '2026-06-10'}], '2026-06-05', '2026-06-08'))",
                expect:
                  "(['2026-06-01'], ['2026-06-05', '2026-06-07'], ['2026-06-08', '2026-06-10'])",
              },
              {
                name: "funciona com lista fora de ordem sem mutar a entrada",
                expr: "(lambda xs: (tuple(len(f) for f in dividir_temporal(xs, '2026-06-05', '2026-06-08')), [r['data'] for r in xs]))([{'data': '2026-06-09'}, {'data': '2026-06-02'}])",
                expect: "((1, 0, 1), ['2026-06-09', '2026-06-02'])",
              },
              {
                name: "levanta ValueError quando data_val >= data_teste",
                hint: "Valide `if data_val >= data_teste: raise ValueError(...)`.",
                expr: '(lambda ns: (exec(\'ok = True\\nfor a, b in [("2026-06-08", "2026-06-08"), ("2026-06-09", "2026-06-08")]:\\n try:\\n  dividir_temporal([], a, b)\\n  ok = False\\n except ValueError:\\n  pass\', globals(), ns), ns[\'ok\'])[1])({})',
                expect: "True",
              },
            ],
            hints: [
              "Datas no formato ISO `'YYYY-MM-DD'` podem ser comparadas diretamente com `<`, `<=` e `>=`.",
              "Construa três listas novas com compreensões sem alterar `registros`.",
            ],
            explain:
              "O formato ISO `'YYYY-MM-DD'` mantém a ordem cronológica igual à ordem alfabética, permitindo cortes temporais limpos e auditáveis sem vazar fronteiras.",
          },
        },
      ],
    },
    {
      id: "divisao-por-grupo",
      title: "Divisão por grupo para generalizar a novas entidades",
      covers: ["dt-separacao-treino-validacao-teste--divisao-por-grupo"],
      blocks: [
        {
          k: "texto",
          text: "Suponha agora outra pergunta de negócio na Rede Serra Clara: a cooperativa vai instalar sensores em cinco pomares novos no ano que vem e quer saber quão bem o modelo prevê geada em um talhão que nunca apareceu no treino. Se cada talhão gera 300 noites na tabela e você divide aleatoriamente por linha, todos os talhões aparecem tanto no treino quanto no teste. O modelo pode memorizar a altitude e o microclima fixo de cada talhão conhecido em vez de aprender leis climáticas gerais.",
        },
        {
          k: "texto",
          text: "Nesse caso, a unidade de divisão precisa ser o grupo (`talhao_id`), não a linha individual. Na divisão por grupo, extraímos os identificadores únicos de grupo, sorteamos quais grupos inteiros vão para treino e quais vão para teste, e então atribuímos todas as linhas de cada grupo à sua respectiva fatia. A interseção de grupos entre treino e teste precisa ser rigorosamente vazia (`set(grupos_treino).isdisjoint(grupos_teste)`).",
        },
        {
          k: "texto",
          text: "Em cenários críticos, o negócio exige generalizar nos dois eixos ao mesmo tempo: prever o inverno futuro para pomares recém-instalados. Nessa situação, combinamos corte temporal e corte por grupo: o treino usa apenas talhões antigos em anos passados, e o teste avalia talhões novos no ano mais recente. A tabela abaixo resume como alinhar a estratégia de divisão à pergunta real de produção.",
        },
        {
          k: "tabela",
          caption: "Qual estratégia de divisão escolher em cada estrutura de dados",
          head: ["Estratégia", "Quando usar", "O que quebra se ignorar"],
          rows: [
            [
              "Aleatória simples",
              "Observações independentes (i.i.d.) e classes equilibradas.",
              "Vaza futuro em séries temporais e mistura entidades repetidas.",
            ],
            [
              "Estratificada",
              "Observações independentes com classe rara ou alvo muito assimétrico.",
              "Teste pode receber quase nenhum exemplo da classe positiva.",
            ],
            [
              "Temporal",
              "Previsão de eventos futuros ao longo do calendário.",
              "Modelo interpola dias vizinhos e fracassa na safra seguinte.",
            ],
            [
              "Por grupo",
              "Múltiplas linhas por entidade com meta de generalizar a entidades novas.",
              "Modelo memoriza características fixas do talhão ou estação.",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-sep-quiz-eixo-generalizacao",
            title: "Qual estratégia de divisão combina com cada pergunta?",
            level: "pratica",
            prompt:
              "A Rede Serra Clara tem 20 talhões medidos diariamente por 2 anos e quer estimar o erro ao implantar o modelo em 4 pomares novos que ainda não têm histórico. Qual divisão reflete fielmente esse uso?",
            options: [
              {
                text: "Divisão por grupo (`talhao_id`), deixando todos os dias de cada talhão na mesma fatia.",
                correct: true,
                feedback:
                  "Exato. Separar por `talhao_id` testa se o modelo generaliza para pomares que nunca viu no treino.",
              },
              {
                text: "Divisão aleatória linha a linha, para garantir que todos os talhões estejam representados.",
                correct: false,
                feedback:
                  "Colocar o mesmo talhão no treino e no teste mede desempenho em talhões já conhecidos, não em pomares novos.",
              },
              {
                text: "Divisão estratificada apenas por `houve_geada`, misturando dias e talhões livremente.",
                correct: false,
                feedback:
                  "Estratificar por alvo sem respeitar `talhao_id` ainda deixa o modelo memorizar os talhões do teste.",
              },
              {
                text: "Usar 100 por cento dos dados no treino e avaliar no mesmo conjunto para reduzir variância.",
                correct: false,
                feedback:
                  "Avaliar nos próprios dados de treino mede memorização e não estima erro em pomares inéditos.",
              },
            ],
            hints: ["Pergunte: o que será inédito na produção, uma nova data ou um novo talhão?"],
            explain:
              "A divisão sempre deve espelhar o eixo em que o modelo enfrentará novidade em produção: novas datas pedem corte temporal; novas entidades pedem divisão por grupo.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-sep-py-grupo",
            title: "Divisão por grupo sem sobreposição de entidades",
            level: "pratica",
            prompt:
              "Implemente `dividir_por_grupo(registros, chave_grupo, frac_teste, semente)` em Python puro usando `random.Random(semente)`:\n- Valide `0.0 < frac_teste < 1.0` e que existam pelo menos 2 grupos distintos em `registros` (levante `ValueError` caso contrário).\n- Ordene os grupos únicos com `sorted(...)` antes de embaralhar com `random.Random(semente).shuffle(grupos)` para garantir determinismo.\n- Escolha `n_teste = max(1, min(len(grupos) - 1, round(len(grupos) * frac_teste)))` grupos iniciais da lista embaralhada para o teste e o restante para o treino.\n- Não altere `registros` e devolva `(treino, teste)` preservando a ordem relativa das linhas.",
            starter: `import random


def dividir_por_grupo(registros, chave_grupo, frac_teste, semente):
    corte = int(len(registros) * (1 - frac_teste))
    return registros[:corte], registros[corte:]


dados = [{"talhao": "T1", "v": 1}, {"talhao": "T1", "v": 2}, {"talhao": "T2", "v": 3}, {"talhao": "T3", "v": 4}]
print(dividir_por_grupo(dados, "talhao", 0.3, 42))
`,
            solution: `import random


def dividir_por_grupo(registros, chave_grupo, frac_teste, semente):
    if not (0.0 < frac_teste < 1.0):
        raise ValueError("frac_teste deve estar entre 0 e 1")
    grupos = sorted({r[chave_grupo] for r in registros})
    if len(grupos) < 2:
        raise ValueError("são necessários pelo menos 2 grupos")
    rng = random.Random(semente)
    rng.shuffle(grupos)
    n_teste = max(1, min(len(grupos) - 1, round(len(grupos) * frac_teste)))
    grupos_teste = set(grupos[:n_teste])
    treino = [r for r in registros if r[chave_grupo] not in grupos_teste]
    teste = [r for r in registros if r[chave_grupo] in grupos_teste]
    return treino, teste


dados = [{"talhao": "T1", "v": 1}, {"talhao": "T1", "v": 2}, {"talhao": "T2", "v": 3}, {"talhao": "T3", "v": 4}]
print(dividir_por_grupo(dados, "talhao", 0.3, 42))
`,
            tests: [
              {
                name: "mantém interseção vazia de grupos e preserva todas as linhas",
                hint: "Todas as linhas do mesmo `talhao` devem ir juntas para treino ou para teste.",
                expr: "(lambda tr, te: ({r['talhao'] for r in tr}.isdisjoint({r['talhao'] for r in te}), len(tr) + len(te), len({r['talhao'] for r in te})))(*dividir_por_grupo([{'talhao': 'T1', 'v': 1}, {'talhao': 'T1', 'v': 2}, {'talhao': 'T2', 'v': 3}, {'talhao': 'T3', 'v': 4}, {'talhao': 'T4', 'v': 5}], 'talhao', 0.4, 7))",
                expect: "(True, 5, 2)",
              },
              {
                name: "é determinística para a mesma semente sem mutar a entrada",
                expr: "(lambda xs: (dividir_por_grupo(xs, 'talhao', 0.25, 11) == dividir_por_grupo(xs, 'talhao', 0.25, 11), len(xs)))([{'talhao': 'T3'}, {'talhao': 'T1'}, {'talhao': 'T2'}, {'talhao': 'T4'}])",
                expect: "(True, 4)",
              },
              {
                name: "levanta ValueError para menos de 2 grupos ou frac_teste fora de (0, 1)",
                expr: '(lambda ns: (exec(\'ok = True\\nfor args in [([{"t": "A"}, {"t": "A"}], "t", 0.5, 1), ([{"t": "A"}, {"t": "B"}], "t", 0.0, 1), ([{"t": "A"}, {"t": "B"}], "t", 1.0, 1)]:\\n try:\\n  dividir_por_grupo(*args)\\n  ok = False\\n except ValueError:\\n  pass\', globals(), ns), ns[\'ok\'])[1])({})',
                expect: "True",
              },
            ],
            hints: [
              "Extraia os grupos únicos ordenados com `grupos = sorted({r[chave_grupo] for r in registros})`.",
              "Use `grupos_teste = set(grupos[:n_teste])` para filtrar treino e teste em duas compreensões.",
            ],
            explain:
              "Ordenar os grupos únicos antes de `rng.shuffle` garante o mesmo resultado em qualquer execução, e filtrar pelo conjunto `grupos_teste` assegura interseção rigorosamente vazia entre treino e teste.",
          },
        },
      ],
    },
    {
      id: "duplicatas-e-auditoria",
      title: "Duplicatas entre fatias e auditoria automática da divisão",
      covers: ["dt-separacao-treino-validacao-teste--duplicatas-entre-fatias"],
      blocks: [
        {
          k: "texto",
          text: "Mesmo com uma estratégia bem escolhida, registros duplicados ou quase-duplicados conseguem atravessar a fronteira entre treino e teste. Na Rede Serra Clara, quando uma estação reenvia um lote de telemetria após queda de sinal, a mesma noite de um talhão pode aparecer duas vezes na tabela bruta. Se você divide antes de deduplicar, uma cópia entra no treino e a cópia idêntica cai no teste, inflando a nota do modelo sem nenhum mérito real.",
        },
        {
          k: "texto",
          text: "A regra operacional tem dois passos: primeiro, remova duplicatas pela chave de negócio `(talhao_id, data)` antes de chamar qualquer função de divisão; segundo, execute verificações automáticas logo após o corte confirmando que a soma dos tamanhos bate com o total deduplicado, que não há sobreposição de datas no corte temporal e que não há sobreposição de grupos na divisão por entidade. Fique atento também a quase-duplicatas, como a mesma leitura reenviada 3 segundos depois com um dígito arredondado diferente: definir a chave no grão exato da unidade de previsão (talhão e noite) captura tanto cópias exatas quanto reenvios ruidosos.",
        },
        {
          k: "pense",
          question:
            "Depois de separar treino, validação e teste sem duplicatas, por que você ainda precisa calcular médias de padronização e valores de imputação usando apenas o treino?",
          answer:
            "Porque calcular média, desvio padrão ou mediana sobre a tabela inteira antes da divisão permite que estatísticas do futuro ou de talhões do teste influenciem a transformação aplicada ao treino. Toda transformação aprendida dos dados deve ser ajustada apenas no treino e depois apenas aplicada à validação e ao teste.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "dt-sep-lacunas-auditoria",
            title: "Complete as verificações de integridade da divisão",
            level: "pratica",
            prompt:
              "Preencha as lacunas para verificar que não há sobreposição de talhões entre `grupos_treino` e `grupos_teste` e que a maior data do treino é estritamente menor que a menor data do teste.",
            lang: "python",
            template: `if not grupos_treino.{{1}}(grupos_teste):
    raise ValueError("talhão vazou entre treino e teste")
if {{2}}(datas_treino) >= {{3}}(datas_teste):
    raise ValueError("ordem temporal violada")`,
            blanks: [{ accept: ["isdisjoint"] }, { accept: ["max"] }, { accept: ["min"] }],
            hints: [
              "Qual método de `set` devolve `True` quando dois conjuntos não compartilham nenhum elemento?",
              "Compare a última data do treino com a primeira data do teste.",
            ],
            explain:
              "`isdisjoint` valida interseção vazia de entidades em tempo linear, e `max(datas_treino) < min(datas_teste)` garante que o treino termina estritamente antes do início do teste.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "dt-sep-py-auditar-e-dividir",
    title: "Deduplique e divida no tempo sem mutar a base",
    level: "desafio",
    prompt:
      "Implemente `preparar_divisao_temporal(registros, data_val, data_teste)` em Python puro para a Rede Serra Clara:\n- Cada registro é um dicionário com `'talhao_id'` e `'data'` (`'YYYY-MM-DD'`).\n- Levante `ValueError` se `data_val >= data_teste`.\n- Não modifique `registros`.\n- Antes de dividir, remova duplicatas pela chave `(r['talhao_id'], r['data'])`, mantendo apenas a primeira ocorrência e contando quantas duplicatas foram descartadas.\n- Divida os registros únicos em `treino` (`data < data_val`), `validacao` (`data_val <= data < data_teste`) e `teste` (`data >= data_teste`).\n- Devolva `{'treino': treino, 'validacao': validacao, 'teste': teste, 'duplicatas_removidas': qtd}`.",
    starter: `def preparar_divisao_temporal(registros, data_val, data_teste):
    treino = [r for r in registros if r["data"] < data_val]
    validacao = [r for r in registros if data_val <= r["data"] < data_teste]
    teste = [r for r in registros if r["data"] >= data_teste]
    return {
        "treino": treino,
        "validacao": validacao,
        "teste": teste,
        "duplicatas_removidas": 0,
    }


print(preparar_divisao_temporal([{"talhao_id": "T1", "data": "2026-06-01"}], "2026-06-05", "2026-06-10"))
`,
    solution: `def preparar_divisao_temporal(registros, data_val, data_teste):
    if data_val >= data_teste:
        raise ValueError("data_val deve ser anterior a data_teste")
    vistos = set()
    unicos = []
    duplicatas = 0
    for r in registros:
        chave = (r["talhao_id"], r["data"])
        if chave in vistos:
            duplicatas += 1
            continue
        vistos.add(chave)
        unicos.append(r)
    treino = [r for r in unicos if r["data"] < data_val]
    validacao = [r for r in unicos if data_val <= r["data"] < data_teste]
    teste = [r for r in unicos if r["data"] >= data_teste]
    return {
        "treino": treino,
        "validacao": validacao,
        "teste": teste,
        "duplicatas_removidas": duplicatas,
    }


print(preparar_divisao_temporal([{"talhao_id": "T1", "data": "2026-06-01"}], "2026-06-05", "2026-06-10"))
`,
    tests: [
      {
        name: "deduplica por (talhao_id, data) mantendo a primeira ocorrência e divide no tempo",
        hint: "Use um `set` de tuplas `(r['talhao_id'], r['data'])` antes de separar as fatias.",
        expr: "(lambda res: (len(res['treino']), len(res['validacao']), len(res['teste']), res['duplicatas_removidas'], res['treino'][0]['temp']))(preparar_divisao_temporal([{'talhao_id': 'T1', 'data': '2026-06-01', 'temp': 3.0}, {'talhao_id': 'T1', 'data': '2026-06-01', 'temp': 9.9}, {'talhao_id': 'T2', 'data': '2026-06-01', 'temp': 5.0}, {'talhao_id': 'T1', 'data': '2026-06-05', 'temp': 2.0}, {'talhao_id': 'T1', 'data': '2026-06-10', 'temp': 1.0}, {'talhao_id': 'T1', 'data': '2026-06-10', 'temp': 1.0}], '2026-06-05', '2026-06-10'))",
        expect: "(2, 1, 1, 2, 3.0)",
      },
      {
        name: "não muta a lista original e funciona com lista vazia",
        expr: "(lambda xs: (preparar_divisao_temporal([], '2026-06-05', '2026-06-10')['duplicatas_removidas'], len(xs)))( (lambda d: (preparar_divisao_temporal(d, '2026-06-05', '2026-06-10'), d)[1])([{'talhao_id': 'T1', 'data': '2026-06-01'}, {'talhao_id': 'T1', 'data': '2026-06-01'}]) )",
        expect: "(0, 2)",
      },
      {
        name: "levanta ValueError quando data_val >= data_teste",
        expr: "(lambda ns: (exec('try:\\n preparar_divisao_temporal([], \"2026-06-10\", \"2026-06-05\")\\n ok = False\\nexcept ValueError:\\n ok = True', globals(), ns), ns['ok'])[1])({})",
        expect: "True",
      },
    ],
    hints: [
      "Valide `data_val >= data_teste` logo no início.",
      "Percorra `registros` guardando `(r['talhao_id'], r['data'])` num `set` chamado `vistos`.",
      "Só depois de montar `unicos`, separe `treino`, `validacao` e `teste`.",
    ],
    explain:
      "Deduplicar antes de fatiar impede que reenvios de sensores apareçam duplicados no treino ou atravessem fronteiras, enquanto o corte estrito por data preserva a avaliação honesta no futuro.",
  },
  recap: [
    "Treino ajusta parâmetros, validação compara modelos e hiperparâmetros, e teste é uma auditoria única após congelar decisões.",
    "Espiar o conjunto de teste repetidamente para escolher modelos transforma o teste em validação e fabrica métricas otimistas.",
    "Use divisão estratificada em bases i.i.d. desbalanceadas, corte temporal quando o objetivo é prever o futuro e divisão por grupo quando o alvo é generalizar para entidades novas.",
    "Sempre deduplicar registros pela chave de negócio antes de dividir evita que cópias idênticas vazem entre fatias.",
    "Em bases pequenas, acompanhe o número absoluto de casos positivos no teste junto com as porcentagens para enxergar a incerteza da métrica.",
  ],
};
