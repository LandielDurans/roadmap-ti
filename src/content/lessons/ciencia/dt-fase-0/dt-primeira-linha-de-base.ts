import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-primeira-linha-de-base",
  opening:
    "Um protótipo de classificação para a Rede Serra Clara alcança 90 por cento de acurácia ao prever geadas noturnas e empolga a equipe. Antes de comemorar, basta testar um preditor trivial que responde sempre 'sem geada': como o frio extremo ocorre em apenas 8 por cento das noites, responder sempre não já entrega 92 por cento de acurácia sem aprender nada. Sem uma linha de base medida na mesma fatia de avaliação, qualquer métrica isolada pode esconder um modelo inútil.",
  goal: "No fim você constrói e mede linhas de base para regressão, classificação e séries temporais em Python puro, codifica heurísticas de domínio auditáveis, evita vazamento da validação ao estimar parâmetros e diagnostica quando um modelo complexo perde para a régua simples.",
  chapters: [
    {
      id: "papel-da-linha-de-base",
      title: "Por que toda modelagem começa com uma régua simples",
      covers: [
        "dt-primeira-linha-de-base--o-que-e-linha-de-base",
        "dt-primeira-linha-de-base--baselines-de-classificacao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma linha de base (baseline) é o preditor mais simples, rápido e barato que resolve o problema de forma minimamente coerente. Ela cumpre dois papéis imediatos: estabelece o piso de desempenho que qualquer algoritmo posterior precisa superar para justificar seu custo de engenharia e funciona como teste de sanidade do pipeline de dados e métricas. Construir a linha de base antes de qualquer modelo elaborado também encurta o tempo até a primeira medição real: em poucas horas você já tem o fluxo de leitura, divisão treino-validação e avaliação funcionando de ponta a ponta.",
        },
        {
          k: "texto",
          text: "Em classificação, duas linhas de base triviais aparecem em toda avaliação séria. A primeira é o preditor da classe majoritária, que ignora completamente os atributos de entrada e devolve sempre a categoria mais frequente observada no conjunto de treino. A segunda é o preditor estratificado, que sorteia previsões respeitando a mesma proporção de classes vista no treino. Ambas existem no scikit-learn sob `DummyClassifier`, mas você consegue escrevê-las em poucas linhas de Python puro.",
        },
        {
          k: "texto",
          text: "A classe majoritária expõe imediatamente a armadilha da acurácia em eventos raros. Se a Rede Serra Clara registra geada em apenas 8 de cada 100 noites de outono, um preditor constante que nunca dispara alerta acerta 92 por cento das noites, mas perde 100 por cento das geadas reais. Qualquer modelo supervisionado que entregue 91 por cento de acurácia com custo alto de manutenção está, na prática, abaixo do piso trivial ou precisa ser avaliado por métricas que enxerguem os eventos raros, como revocação e custo de omissão. Já a linha de base estratificada sorteia positivos em 8 por cento das noites sem olhar os sensores, servindo como referência do que se obtém por pura coincidência mantendo a taxa real de alertas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "dt-base-num-majoritaria",
            title: "Calcule o piso da classe majoritária",
            level: "aquecimento",
            prompt:
              "Na fatia de validação da Rede Serra Clara há 200 noites: 16 com geada e 184 sem geada. Qual é a acurácia, em porcentagem (número inteiro de 0 a 100), de uma linha de base que prevê sempre 'sem geada'?",
            answer: 92,
            tolerance: 0.01,
            unit: "%",
            hints: [
              "O preditor acerta todas as 184 noites sem geada e erra todas as 16 noites com geada.",
              "Divida 184 por 200 e multiplique por 100.",
            ],
            explain:
              "Com 184 acertos em 200 noites (`184 / 200 = 0.92`), a classe majoritária atinge 92 por cento de acurácia sem detectar nenhuma geada. Esse número é o piso que impede interpretações ilusórias.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-base-quiz-acuracia-rara",
            title: "Interpretando um modelo frente à linha de base",
            level: "aquecimento",
            prompt:
              "No cenário acima (piso da classe majoritária em 92%), um primeiro algoritmo de classificação alcança 90% de acurácia global na mesma validação. O que essa comparação indica?",
            options: [
              {
                text: "A acurácia isolada está abaixo do piso trivial; é preciso checar revocação, falsos alarmes e possíveis falhas.",
                correct: true,
                feedback:
                  "Exato. Comparar com a linha de base mostra que 90% de acurácia não comprova ganho; é preciso olhar erros por classe e auditar o modelo.",
              },
              {
                text: "O algoritmo já está pronto para produção porque qualquer pontuação acima de 85% é considerada excelente.",
                correct: false,
                feedback:
                  "Não existe nota mágica universal. Sem superar a linha de base na métrica alinhada ao negócio, 90% pode ser pior do que não usar ML.",
              },
              {
                text: "A linha de base majoritária deve ser descartada porque ela não utiliza os sensores climáticos de entrada.",
                correct: false,
                feedback:
                  "Justamente por ignorar os sensores, a linha de base serve como controle honesto para medir se os atributos estão agregando sinal real.",
              },
              {
                text: "Os dados de validação precisam ser trocados por um período com mais geadas até o algoritmo passar de 95%.",
                correct: false,
                feedback:
                  "Alterar a validação para fabricar uma nota mais alta invalida a avaliação e esconde o comportamento real em campo.",
              },
            ],
            hints: [
              "Compare os 90% do modelo diretamente com os 92% obtidos sem usar nenhum atributo.",
            ],
            explain:
              "A linha de base transforma uma métrica abstrata em comparação concreta. Sem ela, 90 por cento pareceria bom mesmo ficando atrás de um preditor constante.",
          },
        },
      ],
    },
    {
      id: "baselines-de-regressao",
      title: "Média, mediana e qual erro cada uma minimiza",
      covers: ["dt-primeira-linha-de-base--baselines-de-regressao"],
      blocks: [
        {
          k: "texto",
          text: "Quando o alvo é um número contínuo, como a temperatura mínima da madrugada ou a produtividade em quilogramas por hectare, o preditor trivial devolve uma constante calculada no treino para todas as observações da validação. A escolha entre usar a média ou a mediana do treino não é arbitrária: ela depende diretamente de qual métrica de erro você quer minimizar. No scikit-learn, esse papel aparece no `DummyRegressor` com as estratégias `mean` e `median`, mas implementá-lo em Python puro deixa explícita a ligação entre o centro escolhido e a função de perda.",
        },
        {
          k: "texto",
          text: "Matematicamente, prever sempre a média do conjunto minimiza o erro quadrático médio (MSE, Mean Squared Error), pois desvios grandes são elevados ao quadrado e puxam o centro ótimo em direção às pontas. Já prever sempre a mediana minimiza o erro absoluto médio (MAE, Mean Absolute Error), que soma as distâncias absolutas `|y_real - y_previsto|` sem elevar ao quadrado. Quando o histórico climático contém um pico extremo isolado, a mediana permanece estável e costuma entregar MAE menor.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Comparando média e mediana sob MAE e MSE",
          code: `import statistics

serie = [2.0, 3.0, 3.5, 4.0, 17.5]
media = statistics.mean(serie)
mediana = statistics.median(serie)

mae_media = statistics.mean(abs(y - media) for y in serie)
mae_mediana = statistics.mean(abs(y - mediana) for y in serie)
mse_media = statistics.mean((y - media) ** 2 for y in serie)
mse_mediana = statistics.mean((y - mediana) ** 2 for y in serie)

print(f"media={media:.1f} MAE={mae_media:.2f} MSE={mse_media:.2f}")
print(f"mediana={mediana:.1f} MAE={mae_mediana:.2f} MSE={mse_mediana:.2f}")`,
          notes: [
            {
              from: 3,
              text: "O valor extremo `17.5` desloca a média para `6.0`, enquanto a mediana fica em `3.5`.",
            },
            {
              from: 12,
              text: "A média vence no MSE (`33.50` contra `39.75`), mas a mediana vence no MAE (`3.30` contra `4.60`).",
            },
          ],
          output: `media=6.0 MAE=4.60 MSE=33.50
mediana=3.5 MAE=3.30 MSE=39.75`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-base-py-preditor-constante",
            title: "Implemente a linha de base constante para regressão",
            level: "pratica",
            prompt:
              "Complete `avaliar_constante(treino, validacao, metodo='mediana')` em Python puro (`statistics`):\n- Se `treino` ou `validacao` estiver vazia, ou se `metodo` não for `'media'` nem `'mediana'`, levante `ValueError`.\n- Calcule `predicao` usando apenas `treino` (`statistics.mean` ou `statistics.median`).\n- Calcule `mae` sobre `validacao` como a média de `abs(y - predicao)`.\n- Devolva `{'predicao': predicao, 'mae': mae}` sem modificar as listas recebidas.",
            starter: `import statistics


def avaliar_constante(treino, validacao, metodo="mediana"):
    valor = statistics.median(treino + validacao)
    mae = statistics.mean(abs(y - valor) for y in validacao)
    return {"predicao": valor, "mae": mae}


print(avaliar_constante([2.0, 3.0, 4.0, 20.0], [3.0, 4.0, 5.0]))
`,
            solution: `import statistics


def avaliar_constante(treino, validacao, metodo="mediana"):
    if not treino or not validacao:
        raise ValueError("treino e validacao nao podem estar vazios")
    if metodo == "media":
        predicao = statistics.mean(treino)
    elif metodo == "mediana":
        predicao = statistics.median(treino)
    else:
        raise ValueError("metodo deve ser 'media' ou 'mediana'")
    mae = statistics.mean(abs(y - predicao) for y in validacao)
    return {"predicao": predicao, "mae": mae}


print(avaliar_constante([2.0, 3.0, 4.0, 20.0], [3.0, 4.0, 5.0]))
`,
            tests: [
              {
                name: "calcula mediana apenas no treino e mede MAE na validação",
                hint: "Não inclua `validacao` ao calcular `statistics.median(treino)`.",
                expr: "(lambda r: (round(r['predicao'], 4), round(r['mae'], 4)))(avaliar_constante([2.0, 3.0, 4.0, 20.0], [3.0, 4.0, 5.0], 'mediana'))",
                expect: "(3.5, 0.8333)",
              },
              {
                name: "aceita metodo='media' calculado apenas no treino",
                hint: "Quando `metodo == 'media'`, use `statistics.mean(treino)`.",
                expr: "(lambda r: (round(r['predicao'], 4), round(r['mae'], 4)))(avaliar_constante([2.0, 3.0, 4.0, 20.0], [3.0, 4.0, 5.0], 'media'))",
                expect: "(7.25, 3.25)",
              },
              {
                name: "não altera as listas recebidas",
                expr: "(lambda t, v: (avaliar_constante(t, v), t == [9.0, 1.0, 5.0] and v == [4.0, 2.0])[-1])([9.0, 1.0, 5.0], [4.0, 2.0])",
                expect: "True",
              },
              {
                name: "levanta ValueError para listas vazias ou método desconhecido",
                hint: "Cheque `if not treino or not validacao` e `metodo not in ('media', 'mediana')`.",
                expr: "[(lambda t, v, m: (exec('try:\\n avaliar_constante(' + repr(t) + ', ' + repr(v) + ', ' + repr(m) + ')\\n out = \"ok\"\\nexcept ValueError:\\n out = \"ValueError\"', globals()), out)[-1])(t, v, m) for t, v, m in [([], [1.0], 'mediana'), ([1.0], [], 'media'), ([1.0], [2.0], 'moda')]]",
                expect: "['ValueError', 'ValueError', 'ValueError']",
              },
            ],
            hints: [
              "Valide `not treino or not validacao` antes de chamar `statistics`.",
              "Separe explicitamente `metodo == 'media'`, `metodo == 'mediana'` e `else: raise ValueError(...)`.",
            ],
            explain:
              "Com o valor extremo `20.0` no treino, a mediana prevê `3.5` (MAE `0.83`), enquanto a média é puxada para `7.25` (MAE `3.25`). Calcular o parâmetro só no treino mantém a avaliação honesta.",
          },
        },
      ],
    },
    {
      id: "persistencia-temporal",
      title: "Persistência: a régua difícil de vencer em séries temporais",
      covers: ["dt-primeira-linha-de-base--baseline-temporal-ingenua"],
      blocks: [
        {
          k: "texto",
          text: "Quando os dados têm ordem temporal, como temperaturas noturnas consecutivas em uma estação da Rede Serra Clara, a linha de base constante costuma ser fraca demais: o clima de amanhã tende a se parecer muito mais com o de ontem do que com a média do trimestre inteiro. Por isso, em séries temporais, a régua básica obrigatória é a persistência (também chamada de previsão ingênua): prever para o dia `t` exatamente o valor observado no dia `t - 1`.",
        },
        {
          k: "texto",
          text: "Uma variante simples é a média móvel curta, que prevê para hoje a média dos últimos 3 ou 7 dias anteriores. Em fenômenos físicos com inércia (temperatura, umidade do solo, consumo diário), a persistência é surpreendentemente forte e revela rápido quando um modelo complexo está apenas aprendendo com atraso o que já aconteceu ontem. Em problemas com ciclo semanal ou anual forte, usa-se a persistência sazonal, repetindo o valor observado no mesmo dia da semana anterior ou no mesmo mês do ano passado. Outro benefício prático é que a persistência exige atenção redobrada à ordenação cronológica e às lacunas de medição: se uma estação da Rede Serra Clara ficou dois dias fora do ar, repetir a última leitura disponível sem verificar o intervalo real pode distorcer a previsão.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "dt-base-prever-persistencia",
            title: "Calcule o erro da persistência na mão",
            level: "aquecimento",
            prompt:
              "O trecho abaixo avalia a persistência em 4 noites consecutivas (prevendo cada noite a partir da segunda com o valor da noite anterior). Preveja exatamente a saída impressa.",
            lang: "python",
            code: `import statistics

temps = [4.0, 3.0, 5.0, 2.0]
erros = [abs(temps[i] - temps[i - 1]) for i in range(1, len(temps))]
print(erros)
print(statistics.mean(erros))`,
            accept: ["[1.0, 2.0, 3.0]\n2.0"],
            hints: [
              "As diferenças absolutas consecutivas são `|3.0 - 4.0|`, `|5.0 - 3.0|` e `|2.0 - 5.0|`.",
              "A média de `1.0`, `2.0` e `3.0` é `2.0`.",
            ],
            explain:
              "A persistência compara cada observação `temps[i]` com a observação imediatamente anterior `temps[i - 1]`. Como não há valor anterior para o índice `0`, o laço começa em `1`.",
          },
        },
      ],
    },
    {
      id: "heuristica-de-dominio",
      title: "A segunda régua: heurística transparente de domínio",
      covers: ["dt-primeira-linha-de-base--regra-heuristica-de-dominio"],
      blocks: [
        {
          k: "texto",
          text: "Superar um preditor trivial como a classe majoritária prova apenas que o modelo aprendeu algum sinal, mas não prova que ele vale o esforço em produção. Quase toda operação já possui uma regra prática construída por especialistas ao longo dos anos. Na Rede Serra Clara, os agrônomos sabem que, quando a temperatura às 18h cai abaixo de um certo limiar em noite de céu limpo, o risco de geada na madrugada dispara.",
        },
        {
          k: "texto",
          text: "Codificar essa regra em Python puro cria a segunda régua: a heurística de domínio. Ela é transparente, fácil de auditar, não precisa de infraestrutura de retreino e traduz exatamente como a cooperativa decide hoje. Se o futuro modelo de aprendizado de máquina não superar essa heurística por margem relevante na validação, a decisão mais sensata é melhorar a regra ou os dados antes de adicionar complexidade. Além disso, medir a heurística na mesma base de validação costuma revelar surpresas úteis para a operação, como um limiar calibrado para um vale baixo que dispara alarmes demais nos talhões de altitude.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-base-py-heuristica-geada",
            title: "Meça acertos, falsos alarmes e omissões de uma heurística",
            level: "pratica",
            prompt:
              "Complete `avaliar_heuristica(noites, limiar_temp)` em Python puro:\n- `noites` é uma lista de dicionários `{'temp_18h': float, 'geada': bool}`.\n- Se `noites` estiver vazia, levante `ValueError`.\n- A heurística prevê geada (`True`) quando `noite['temp_18h'] <= limiar_temp`.\n- Devolva `{'acertos': ..., 'falsos_alarmes': ..., 'geadas_perdidas': ...}`, onde:\n  - `acertos`: total de noites em que `previsto == real`;\n  - `falsos_alarmes`: `previsto` é `True` e `real` é `False`;\n  - `geadas_perdidas`: `previsto` é `False` e `real` é `True`.",
            starter: `def avaliar_heuristica(noites, limiar_temp):
    acertos = 0
    falsos_alarmes = 0
    geadas_perdidas = 0
    for n in noites:
        previsto = n["temp_18h"] < limiar_temp
        if previsto == n["geada"]:
            acertos += 1
    return {
        "acertos": acertos,
        "falsos_alarmes": falsos_alarmes,
        "geadas_perdidas": geadas_perdidas,
    }


print(avaliar_heuristica([{"temp_18h": 6.0, "geada": True}], 6.0))
`,
            solution: `def avaliar_heuristica(noites, limiar_temp):
    if not noites:
        raise ValueError("lista de noites vazia")
    acertos = 0
    falsos_alarmes = 0
    geadas_perdidas = 0
    for n in noites:
        previsto = n["temp_18h"] <= limiar_temp
        real = n["geada"]
        if previsto == real:
            acertos += 1
        elif previsto and not real:
            falsos_alarmes += 1
        else:
            geadas_perdidas += 1
    return {
        "acertos": acertos,
        "falsos_alarmes": falsos_alarmes,
        "geadas_perdidas": geadas_perdidas,
    }


print(avaliar_heuristica([{"temp_18h": 6.0, "geada": True}], 6.0))
`,
            tests: [
              {
                name: "inclui o limiar com <= e conta acertos, falsos alarmes e omissões",
                hint: "A regra dispara alerta quando `temp_18h <= limiar_temp` (note o `<=`).",
                expr: "avaliar_heuristica([{'temp_18h': 6.0, 'geada': True}, {'temp_18h': 5.0, 'geada': False}, {'temp_18h': 4.5, 'geada': False}, {'temp_18h': 8.0, 'geada': True}, {'temp_18h': 9.0, 'geada': False}], 6.0)",
                expect: "{'acertos': 2, 'falsos_alarmes': 2, 'geadas_perdidas': 1}",
              },
              {
                name: "trata corretamente quando a heurística acerta todas as noites",
                expr: "avaliar_heuristica([{'temp_18h': 4.0, 'geada': True}, {'temp_18h': 10.0, 'geada': False}], 6.0)",
                expect: "{'acertos': 2, 'falsos_alarmes': 0, 'geadas_perdidas': 0}",
              },
              {
                name: "levanta ValueError quando a lista de noites está vazia",
                hint: "Verifique `if not noites: raise ValueError(...)`.",
                expr: '(lambda: (exec(\'try:\\n avaliar_heuristica([], 6.0)\\n out = "ok"\\nexcept ValueError:\\n out = "ValueError"\', globals()), out)[-1])()',
                expect: "'ValueError'",
              },
            ],
            hints: [
              "Use `<=` na comparação `n['temp_18h'] <= limiar_temp`.",
              "Separe explicitamente `previsto == real`, `previsto and not real` e `not previsto and real`.",
            ],
            explain:
              "Separar falsos alarmes (custo de acionar proteção térmica sem necessidade) de geadas perdidas (dano à safra) permite comparar a heurística contra futuros modelos pelo custo real da operação.",
          },
        },
      ],
    },
    {
      id: "parametro-apenas-no-treino",
      title: "Regra inegociável: nenhum parâmetro sai da validação",
      covers: ["dt-primeira-linha-de-base--parametro-so-do-treino"],
      blocks: [
        {
          k: "texto",
          text: "Mesmo uma linha de base trivial pode sofrer vazamento de dados se você descuidar da fronteira entre treino e validação. Calcular a média ou a mediana usando a tabela inteira antes de separar as fatias, ou testar vinte valores de `limiar_temp` diretamente na validação para escolher o melhor, transforma a validação em treino disfarçado.",
        },
        {
          k: "texto",
          text: "A regra é inegociável: todo número aprendido a partir dos dados (média, mediana, classe majoritária ou limiar de uma heurística) deve ser estimado exclusivamente sobre a fatia de treino e depois congelado ao avaliar a fatia de validação. Só assim o erro medido na validação reflete de forma honesta o que acontecerá em noites futuras inéditas. Esse mesmo princípio vale para médias ou medianas agrupadas por entidade (como uma mediana por estação da Rede Serra Clara): cada estação usa apenas o próprio histórico do treino, e se surgir uma estação nova na validação, o código precisa decidir explicitamente se aplica a mediana global do treino ou rejeita a entrada.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Ajustar o limiar olhando a validação infla a régua",
          text: "Se você varre `limiar_temp` de `3.0` a `9.0` na validação e publica apenas o melhor resultado, a heurística parece mais forte do que realmente é em campo. Escolha o limiar no treino e meça uma única vez na validação.",
        },
        {
          k: "pense",
          question:
            "Se a validação tem apenas 20 noites e você testa 40 limiares diferentes nela para escolher a melhor heurística, o que acontece na safra seguinte?",
          answer:
            "O limiar escolhido provavelmente se ajustou ao ruído específico daquelas 20 noites, e não ao padrão físico real da geada. Em noites novas da safra seguinte, os erros aumentam porque a validação deixou de medir generalização e virou otimização disfarçada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "dt-base-achar-vazamento-baseline",
            title: "Ache onde a validação vaza para a linha de base",
            level: "pratica",
            prompt:
              "O script abaixo deveria treinar uma linha de base de mediana nas primeiras 40 noites e avaliar nas últimas 20 noites. Marque a linha que contamina a estimativa usando dados da validação.",
            lang: "python",
            code: `import statistics

treino = leituras[:40]
validacao = leituras[40:]
mediana_ref = statistics.median(leituras)
mae = statistics.mean(abs(y - mediana_ref) for y in validacao)
print(round(mae, 3))`,
            lines: [5],
            hints: [
              "Observe qual lista está sendo passada para `statistics.median(...)`.",
              "A variável `leituras` contém tanto o treino quanto a validação.",
            ],
            explain:
              "A linha 5 calcula `statistics.median(leituras)` sobre o conjunto completo em vez de `statistics.median(treino)`, vazando informação da validação para o parâmetro da linha de base.",
          },
        },
      ],
    },
    {
      id: "tabela-e-diagnostico",
      title: "Tabela comparativa e o que fazer quando o modelo perde",
      covers: [
        "dt-primeira-linha-de-base--tabela-comparativa-de-experimentos",
        "dt-primeira-linha-de-base--sinal-de-alerta-quando-ml-perde",
      ],
      blocks: [
        {
          k: "texto",
          text: "Registrar cada linha de base e cada modelo em uma tabela padronizada evita decisões por impressão subjetiva. Para a comparação ser válida, todas as linhas da tabela devem ser avaliadas exatamente sobre a mesma fatia de validação, exibindo métrica principal, métrica secundária, falsos alarmes, omissões e custo operacional estimado.",
        },
        {
          k: "tabela",
          caption:
            "Exemplo de tabela comparativa na mesma validação de 20 noites (Rede Serra Clara)",
          head: ["Preditor", "Acertos", "Falsos alarmes", "Geadas perdidas", "Leitura"],
          rows: [
            ["Classe majoritária", "17 / 20", "0", "3", "Perde todas as geadas"],
            ["Persistência (noite anterior)", "16 / 20", "2", "2", "Captura frentes frias longas"],
            [
              "Heurística (`temp_18h <= 6.0`)",
              "18 / 20",
              "1",
              "1",
              "Régua mínima para o futuro ML",
            ],
          ],
        },
        {
          k: "texto",
          text: "Quando você finalmente treina um algoritmo mais elaborado e ele perde para a linha de base, encare isso como um alarme valioso, não como convite para trocar imediatamente para uma arquitetura mais pesada. Um modelo que perde para a mediana ou para a persistência costuma sinalizar erro de alinhamento entre atributos e alvo, vazamento invertido (defasagem errada), escala distorcida, erro na conversão de tipos ou ruído excessivo no alvo. Auditar o fluxo de dados resolve muito mais do que empilhar complexidade sobre um bug. Em muitos projetos reais, descobrir cedo que os atributos disponíveis não batem a persistência economiza semanas e aponta exatamente qual novo sensor ou dado histórico faz falta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "dt-base-associar-baselines",
            title: "Escolha a linha de base adequada para cada problema",
            level: "aquecimento",
            prompt:
              "Associe cada tarefa preditiva da Rede Serra Clara à linha de base mais coerente como ponto de partida.",
            pairs: [
              {
                left: "Estimar produtividade em kg/ha avaliada por MAE com alguns pomares extremos",
                right: "Mediana do treino",
              },
              {
                left: "Classificar ocorrência rara de geada para medir o piso de acurácia",
                right: "Classe majoritária",
              },
              {
                left: "Prever a temperatura mínima da madrugada de amanhã em série diária contínua",
                right: "Persistência",
              },
              {
                left: "Comparar um futuro modelo com o critério que os agrônomos já aplicam às 18h",
                right: "Heurística de domínio",
              },
            ],
            hints: [
              "Sob MAE com extremos, o centro robusto minimiza a soma das distâncias absolutas.",
              "Em séries diárias, repetir o valor da noite anterior aproveita a inércia climática.",
            ],
            explain:
              "Cada tipo de problema pede uma régua própria: mediana para MAE, classe majoritária para classificação, persistência para séries temporais e heurística para refletir a operação atual.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-base-quiz-modelo-perde",
            title: "Quando um modelo complexo perde para a persistência",
            level: "pratica",
            prompt:
              "Você treinou um modelo de regressão para prever temperatura mínima noturna, mas o MAE na validação ficou pior do que a persistência. Qual deve ser o primeiro passo técnico?",
            options: [
              {
                text: "Auditar alinhamento entre atributos e alvo, conversão de dados e possíveis erros no código de avaliação.",
                correct: true,
                feedback:
                  "Exato. Perder para a linha de base é um sinal forte de bug no preparo dos dados, defasagem incorreta ou falta de sinal nos atributos.",
              },
              {
                text: "Aumentar imediatamente a profundidade do modelo ou treinar uma rede neural grande para forçar menor erro.",
                correct: false,
                feedback:
                  "Mais complexidade não corrige colunas desalinhadas ou alvo ruidoso; costuma apenas agravar o sobreajuste.",
              },
              {
                text: "Remover a linha de base de persistência da tabela para que o modelo pareça superior à média simples.",
                correct: false,
                feedback:
                  "Esconder a régua mais forte mascara o problema e leva um modelo inferior para produção.",
              },
              {
                text: "Misturar metade da validação dentro do conjunto de treino para dar mais exemplos ao algoritmo.",
                correct: false,
                feedback:
                  "Treinar na validação gera vazamento e destrói a medição honesta de generalização.",
              },
            ],
            hints: [
              "Antes de trocar de algoritmo, verifique se o fluxo de dados e as entradas estão íntegros.",
            ],
            explain:
              "Quando um algoritmo sofisticado perde para uma régua simples, revisar alinhamento, tipos, escalas e qualidade do alvo economiza dias de ajustes inúteis.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "dt-base-py-comparar-baselines",
    title: "Compare mediana por estação contra persistência na validação",
    level: "desafio",
    prompt:
      "Implemente `comparar_baselines(treino_por_estacao, validacao)` em Python puro (`math` e `statistics`) para a Rede Serra Clara:\n- `treino_por_estacao` mapeia cada estação a uma lista de temperaturas mínimas históricas (ex.: `{'SC-01': [2.0, 3.0, 5.0]}`).\n- `validacao` é uma lista de registros `{'estacao': str, 'temp_ontem': float, 'temp_real': float}`.\n- Se `validacao` estiver vazia, ou se alguma estação da validação não existir em `treino_por_estacao` (ou tiver lista vazia no treino), levante `ValueError`.\n- Calcule a mediana de cada estação apenas a partir de `treino_por_estacao`.\n- Calcule na validação:\n  - `mae_mediana`: média de `abs(r['temp_real'] - mediana[r['estacao']])`\n  - `mae_persistencia`: média de `abs(r['temp_real'] - r['temp_ontem'])`\n  - `vencedor`: `'empate'` se `math.isclose(mae_mediana, mae_persistencia, abs_tol=1e-9)`, `'mediana'` se `mae_mediana < mae_persistencia`, senão `'persistencia'`.\n- Devolva `{'mae_mediana': mae_mediana, 'mae_persistencia': mae_persistencia, 'vencedor': vencedor}`.",
    starter: `import math
import statistics


def comparar_baselines(treino_por_estacao, validacao):
    mae_mediana = 0.0
    mae_persistencia = 0.0
    return {
        "mae_mediana": mae_mediana,
        "mae_persistencia": mae_persistencia,
        "vencedor": "empate",
    }


print(
    comparar_baselines(
        {"SC-01": [2.0, 4.0, 6.0]},
        [{"estacao": "SC-01", "temp_ontem": 3.5, "temp_real": 3.0}],
    )
)
`,
    solution: `import math
import statistics


def comparar_baselines(treino_por_estacao, validacao):
    if not validacao:
        raise ValueError("validacao nao pode estar vazia")
    medianas = {}
    for reg in validacao:
        est = reg["estacao"]
        if est not in treino_por_estacao or not treino_por_estacao[est]:
            raise ValueError(f"estacao sem historico no treino: {est}")
        if est not in medianas:
            medianas[est] = statistics.median(treino_por_estacao[est])

    mae_mediana = statistics.mean(
        abs(reg["temp_real"] - medianas[reg["estacao"]]) for reg in validacao
    )
    mae_persistencia = statistics.mean(
        abs(reg["temp_real"] - reg["temp_ontem"]) for reg in validacao
    )

    if math.isclose(mae_mediana, mae_persistencia, abs_tol=1e-9):
        vencedor = "empate"
    elif mae_mediana < mae_persistencia:
        vencedor = "mediana"
    else:
        vencedor = "persistencia"

    return {
        "mae_mediana": mae_mediana,
        "mae_persistencia": mae_persistencia,
        "vencedor": vencedor,
    }


print(
    comparar_baselines(
        {"SC-01": [2.0, 4.0, 6.0]},
        [{"estacao": "SC-01", "temp_ontem": 3.5, "temp_real": 3.0}],
    )
)
`,
    tests: [
      {
        name: "identifica quando persistência vence a mediana por estação",
        hint: "Calcule `medianas[est]` apenas no treino e compare `mae_mediana` com `mae_persistencia`.",
        expr: "(lambda r: (round(r['mae_mediana'], 4), round(r['mae_persistencia'], 4), r['vencedor']))(comparar_baselines({'SC-01': [2.0, 4.0, 10.0], 'SC-02': [8.0, 10.0, 12.0]}, [{'estacao': 'SC-01', 'temp_ontem': 1.5, 'temp_real': 1.0}, {'estacao': 'SC-02', 'temp_ontem': 6.5, 'temp_real': 6.0}]))",
        expect: "(3.5, 0.5, 'persistencia')",
      },
      {
        name: "identifica quando a mediana vence em série oscilante",
        expr: "(lambda r: (round(r['mae_mediana'], 4), round(r['mae_persistencia'], 4), r['vencedor']))(comparar_baselines({'SC-01': [4.0, 5.0, 6.0]}, [{'estacao': 'SC-01', 'temp_ontem': 10.0, 'temp_real': 5.0}, {'estacao': 'SC-01', 'temp_ontem': 0.0, 'temp_real': 5.0}]))",
        expect: "(0.0, 5.0, 'mediana')",
      },
      {
        name: "devolve empate quando os MAEs são equivalentes",
        hint: "Use `math.isclose(mae_mediana, mae_persistencia, abs_tol=1e-9)`.",
        expr: "comparar_baselines({'SC-01': [4.0, 5.0, 6.0]}, [{'estacao': 'SC-01', 'temp_ontem': 3.0, 'temp_real': 4.0}])['vencedor']",
        expect: "'empate'",
      },
      {
        name: "levanta ValueError para validação vazia ou estação ausente/vazia no treino",
        hint: "Cheque `not validacao`, `est not in treino_por_estacao` e `not treino_por_estacao[est]`.",
        expr: "[(lambda tr, va: (exec('try:\\n comparar_baselines(' + repr(tr) + ', ' + repr(va) + ')\\n out = \"ok\"\\nexcept ValueError:\\n out = \"ValueError\"', globals()), out)[-1])(tr, va) for tr, va in [({'SC-01': [1.0]}, []), ({'SC-01': [1.0]}, [{'estacao': 'SC-99', 'temp_ontem': 1.0, 'temp_real': 2.0}]), ({'SC-01': []}, [{'estacao': 'SC-01', 'temp_ontem': 1.0, 'temp_real': 2.0}])]]",
        expect: "['ValueError', 'ValueError', 'ValueError']",
      },
    ],
    hints: [
      "Calcule um dicionário `medianas` usando apenas `treino_por_estacao` para cada estação presente na validação.",
      "Compare `mae_mediana` e `mae_persistencia` com `math.isclose(..., abs_tol=1e-9)` antes de decidir o vencedor.",
    ],
    explain:
      "Comparar duas linhas de base sobre a mesma validação mostra rapidamente qual estrutura domina o problema: inércia de curto prazo (persistência) ou nível típico de cada estação (mediana).",
  },
  recap: [
    "Toda avaliação começa por uma linha de base simples medida exatamente na mesma fatia de validação.",
    "Em regressão, a média minimiza MSE e a mediana minimiza MAE com maior resistência a extremos.",
    "Em classificação de eventos raros, a classe majoritária expõe imediatamente quando a acurácia engana.",
    "Em séries temporais, a persistência (valor do período anterior) costuma ser uma régua forte e obrigatória.",
    "Todo parâmetro da linha de base (média, mediana ou limiar heurístico) é estimado exclusivamente no treino.",
  ],
};
