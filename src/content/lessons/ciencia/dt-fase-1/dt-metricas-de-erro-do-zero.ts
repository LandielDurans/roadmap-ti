import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-metricas-de-erro-do-zero",
  opening:
    "Na Rede Serra Clara, um primeiro classificador de geada alcançou 95 por cento de acurácia em um inverno com 100 noites. Antes de comemorar, a equipe abriu a matriz de confusão e descobriu que o modelo previu 'sem geada' em todas as 100 noites: acertou as 95 noites normais e perdeu todas as 5 geadas que queimaram o pomar. Implementar métricas de regressão e classificação do zero em Python puro elimina a caixa-preta e garante que o número otimizado represente o custo real do problema.",
  goal: "No fim você implementa MAE, MSE, RMSE, R², matriz de confusão, acurácia, precisão, revocação e F1 do zero em Python puro tratando divisões por zero, interpreta por que a acurácia falha em classes raras e distingue média macro de micro em problemas multiclasse.",
  chapters: [
    {
      id: "mae-mse-e-rmse",
      title: "Erros de regressão: MAE, MSE e RMSE",
      covers: ["dt-metricas-de-erro-do-zero--mae-mse-rmse"],
      blocks: [
        {
          k: "texto",
          text: "Quando o alvo é um número contínuo (como a temperatura mínima da madrugada em graus Celsius na Rede Serra Clara), avaliamos o modelo comparando cada valor real `y_i` com a previsão `y_hat_i`. O resíduo de cada observação é a diferença `e_i = y_i - y_hat_i`. Como erros positivos e negativos se cancelariam numa média simples, combinamos os resíduos em três métricas clássicas: MAE, MSE e RMSE.",
        },
        {
          k: "tabela",
          caption: "Comparação entre MAE, MSE e RMSE em previsão de temperatura",
          head: ["Métrica", "Fórmula", "Unidade e sensibilidade"],
          rows: [
            [
              "MAE (Erro Absoluto Médio)",
              "`sum(|y_i - y_hat_i|) / n`",
              "Mesma unidade do alvo (°C). Trata cada grau de erro com peso igual; mais robusta a pontos extremos.",
            ],
            [
              "MSE (Erro Quadrático Médio)",
              "`sum((y_i - y_hat_i)^2) / n`",
              "Unidade ao quadrado (°C²). Suave e diferenciável, muito usada como função de perda no treino.",
            ],
            [
              "RMSE (Raiz do MSE)",
              "`sqrt(MSE)`",
              "Volta à unidade original (°C). Como eleva erros ao quadrado antes da média, pune fortemente grandes desvios pontuais.",
            ],
          ],
        },
        {
          k: "texto",
          text: "A relação matemática `RMSE >= MAE` vale sempre, e a igualdade só ocorre quando todos os erros absolutos têm exatamente a mesma magnitude. Quanto maior a distância entre RMSE e MAE, maior a presença de erros extremos concentrados em poucas observações. Em previsão de temperatura na Serra Clara, errar por 6 °C em uma única noite crítica custa muito mais caro do que errar 1 °C em seis noites; o RMSE expõe esse erro isolado imediatamente, enquanto o MAE o dilui na média. Além disso, minimizar MAE leva o modelo em direção à mediana condicional dos dados, ao passo que minimizar MSE/RMSE leva em direção à média condicional.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Como um único desvio grande separa RMSE de MAE",
          code: `import math

erros_uniformes = [2.0, 2.0, 2.0, 2.0]
erros_com_pico = [0.0, 0.0, 0.0, 8.0]

for nome, errs in [("uniforme", erros_uniformes), ("com pico", erros_com_pico)]:
    mae = sum(abs(e) for e in errs) / len(errs)
    rmse = math.sqrt(sum(e * e for e in errs) / len(errs))
    print(f"{nome}: MAE={mae:.2f}, RMSE={rmse:.2f}")`,
          notes: [
            {
              from: 3,
              to: 4,
              text: "Ambos os conjuntos têm soma de erros absolutos igual a `8.0`, logo o mesmo MAE (`2.0`).",
            },
            {
              from: 8,
              text: "O pico de `8.0` faz o RMSE dobrar de `2.00` para `4.00`.",
            },
          ],
          output: `uniforme: MAE=2.00, RMSE=2.00
com pico: MAE=2.00, RMSE=4.00`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "dt-met-prever-mae-rmse",
            title: "Preveja MAE e RMSE de um vetor pequeno",
            level: "aquecimento",
            prompt: "Preveja exatamente a linha impressa pelo trecho abaixo.",
            lang: "python",
            code: `import math
y_real = [10.0, 12.0, 14.0, 16.0]
y_pred = [10.0, 12.0, 14.0, 20.0]
erros = [r - p for r, p in zip(y_real, y_pred)]
mae = sum(abs(e) for e in erros) / len(erros)
rmse = math.sqrt(sum(e * e for e in erros) / len(erros))
print(f"{mae:.1f} {rmse:.1f}")`,
            accept: ["1.0 2.0"],
            hints: [
              "Os erros são `[0.0, 0.0, 0.0, -4.0]`.",
              "`MAE = 4 / 4 = 1.0` e `MSE = 16 / 4 = 4.0`, cuja raiz é `2.0`.",
            ],
            explain:
              "Com um único erro de `-4.0` em quatro observações, o MAE é `1.0`, mas o RMSE sobe para `2.0` por causa do peso quadrático.",
          },
        },
      ],
    },
    {
      id: "coeficiente-r2",
      title: "Coeficiente de determinação R² e quando ele fica negativo",
      covers: ["dt-metricas-de-erro-do-zero--coeficiente-r2"],
      blocks: [
        {
          k: "texto",
          text: "MAE e RMSE dependem da escala do alvo: um RMSE de `2.0` pode ser excelente para previsão de chuva em milímetros, mas péssimo para temperatura mínima noturna. O coeficiente de determinação `R²` oferece uma escala relativa, comparando a soma dos erros quadráticos do modelo (`SS_res = sum((y_i - y_hat_i)^2)`) com a soma dos quadrados em relação à média real (`SS_tot = sum((y_i - media_y)^2)`): `R² = 1 - SS_res / SS_tot`.",
        },
        {
          k: "texto",
          text: "A interpretação é direta: `R² = 1.0` indica previsões exatas sem erro; `R² = 0.0` indica desempenho igual ao da linha de base trivial que sempre prevê `media_y`. Ao contrário de um mito frequente, `R²` pode ser negativo no conjunto de teste (e até em modelos não lineares no treino). Um `R² = -0.35` significa que `SS_res > SS_tot`: seu modelo erra mais do que simplesmente chutar a média de `y_teste` para todas as noites.",
        },
        {
          k: "texto",
          text: "Em código de produção, existe uma borda importante: se todos os valores reais `y_real` forem idênticos (variância zero), `SS_tot` é `0.0` e a divisão `SS_res / SS_tot` levantaria `ZeroDivisionError`. Nessa situação, uma convenção limpa é devolver `1.0` quando `SS_res` também for zero (previsões exatas) e `0.0` caso contrário.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "R² alto não garante ausência de erro sistemático",
          text: "Um modelo pode alcançar `R² = 0.90` apenas porque a temperatura varia muito entre verão e inverno (tornando `SS_tot` gigante), mas ainda errar sistematicamente em 3 °C justamente nas noites frias abaixo de 2 °C. Sempre leia `R²` junto com MAE ou RMSE na unidade real do problema e inspecione os erros nas faixas críticas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-met-quiz-r2-negativo",
            title: "O que significa obter R² negativo no conjunto de teste?",
            level: "pratica",
            prompt:
              "Ao avaliar um regressor de temperatura da Rede Serra Clara no conjunto de teste, sua função devolve `R² = -0.40`. Qual diagnóstico está correto?",
            options: [
              {
                text: "O modelo teve erro quadrático maior do que prever a média de `y_teste` para todas as linhas.",
                correct: true,
                feedback:
                  "Exato. Como `R² = 1 - SS_res / SS_tot`, obter `-0.40` significa que `SS_res = 1.40 * SS_tot`.",
              },
              {
                text: "Houve erro de sinal no código, porque `R²` é o quadrado de um número e nunca pode ser negativo.",
                correct: false,
                feedback:
                  "`R²` só coincide com `r^2` (sempre não negativo) em regressão linear simples avaliada no treino; no teste pode ser arbitrariamente negativo.",
              },
              {
                text: "O modelo encontrou correlação negativa forte e basta multiplicar as previsões por `-1`.",
                correct: false,
                feedback:
                  "O sinal negativo do `R²` vem de `SS_res > SS_tot`, não necessariamente de inversão de sinal nas previsões.",
              },
              {
                text: "O conjunto de teste não tinha variação e o Python retornou `-0.40` por padrão.",
                correct: false,
                feedback:
                  "Variância zero geraria `SS_tot = 0`, não `-0.40`. Um valor negativo indica desempenho inferior à média constante.",
              },
            ],
            hints: ["Substitua `SS_res > SS_tot` na fórmula `1 - SS_res / SS_tot`."],
            explain:
              "`R² < 0` no teste é um alerta imediato de que o modelo sobreajustou ou sofreu deslocamento de distribuição e está pior do que a média constante.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-met-py-regressao",
            title: "Implemente MAE, MSE, RMSE e R² do zero",
            level: "pratica",
            prompt:
              "Implemente `metricas_regressao(y_real, y_pred)` em Python puro usando `math`:\n- Levante `ValueError` se as listas forem vazias ou tiverem tamanhos diferentes.\n- Calcule `mae`, `mse`, `rmse` e `r2` usando `math.fsum` e `math.sqrt`.\n- Se `SS_tot` for equivalente a zero (`math.isclose(ss_tot, 0.0, abs_tol=1e-12)`), devolva `r2 = 1.0` quando `math.isclose(ss_res, 0.0, abs_tol=1e-12)` e `0.0` caso contrário.\n- Devolva o dicionário `{'mae': mae, 'mse': mse, 'rmse': rmse, 'r2': r2}`.",
            starter: `import math


def metricas_regressao(y_real, y_pred):
    return {"mae": 0.0, "mse": 0.0, "rmse": 0.0, "r2": 0.0}


print(metricas_regressao([10.0, 12.0, 14.0, 16.0], [10.0, 12.0, 14.0, 20.0]))
`,
            solution: `import math


def metricas_regressao(y_real, y_pred):
    if not y_real or len(y_real) != len(y_pred):
        raise ValueError("listas vazias ou com tamanhos diferentes")
    n = len(y_real)
    erros = [r - p for r, p in zip(y_real, y_pred)]
    mae = math.fsum(abs(e) for e in erros) / n
    ss_res = math.fsum(e * e for e in erros)
    mse = ss_res / n
    rmse = math.sqrt(mse)
    media_y = math.fsum(y_real) / n
    ss_tot = math.fsum((r - media_y) ** 2 for r in y_real)
    if math.isclose(ss_tot, 0.0, abs_tol=1e-12):
        r2 = 1.0 if math.isclose(ss_res, 0.0, abs_tol=1e-12) else 0.0
    else:
        r2 = 1.0 - (ss_res / ss_tot)
    return {"mae": mae, "mse": mse, "rmse": rmse, "r2": r2}


print(metricas_regressao([10.0, 12.0, 14.0, 16.0], [10.0, 12.0, 14.0, 20.0]))
`,
            tests: [
              {
                name: "calcula MAE, MSE, RMSE e R² corretamente",
                expr: "{k: round(v, 4) for k, v in metricas_regressao([10.0, 12.0, 14.0, 16.0], [10.0, 12.0, 14.0, 20.0]).items()}",
                expect: "{'mae': 1.0, 'mse': 4.0, 'rmse': 2.0, 'r2': 0.2}",
              },
              {
                name: "devolve R² negativo quando o modelo é pior que a média",
                hint: "Não limite `r2` em zero; `1 - ss_res / ss_tot` pode ser negativo.",
                expr: "round(metricas_regressao([1.0, 2.0, 3.0], [5.0, 5.0, 5.0])['r2'], 4)",
                expect: "-13.5",
              },
              {
                name: "trata variância zero em y_real sem ZeroDivisionError",
                expr: "[metricas_regressao([5.0, 5.0], [5.0, 5.0])['r2'], metricas_regressao([5.0, 5.0], [4.0, 6.0])['r2']]",
                expect: "[1.0, 0.0]",
              },
              {
                name: "levanta ValueError para listas vazias ou tamanhos distintos",
                expr: "(lambda ns: (exec('ok = True\\nfor a, b in [([], []), ([1.0, 2.0], [1.0])]:\\n try:\\n  metricas_regressao(a, b)\\n  ok = False\\n except ValueError:\\n  pass', globals(), ns), ns['ok'])[1])({})",
                expect: "True",
              },
            ],
            hints: [
              "Calcule `ss_res = math.fsum((r - p) ** 2 for r, p in zip(y_real, y_pred))` e `ss_tot = math.fsum((r - media) ** 2 for r in y_real)`.",
              "Trate `math.isclose(ss_tot, 0.0, abs_tol=1e-12)` antes de dividir.",
            ],
            explain:
              "Implementar MAE, MSE, RMSE e R² com validação de tamanho e proteção contra `SS_tot = 0` cria um módulo de avaliação confiável para qualquer regressor.",
          },
        },
      ],
    },
    {
      id: "matriz-de-confusao-e-acuracia",
      title: "Matriz de confusão e a armadilha da acurácia",
      covers: [
        "dt-metricas-de-erro-do-zero--matriz-de-confusao",
        "dt-metricas-de-erro-do-zero--armadilha-da-acuracia",
      ],
      blocks: [
        {
          k: "texto",
          text: "Na classificação binária, o primeiro passo obrigatório é fixar qual classe é a positiva (`1`). Na Rede Serra Clara, definimos `geada = 1` (evento crítico que dispara o aquecedor do pomar) e `sem geada = 0`. A partir dessa convenção, toda previsão cai em uma de quatro células da matriz de confusão: Verdadeiro Positivo (`VP`, previu 1 e era 1), Falso Positivo (`FP`, previu 1 mas era 0, alarme falso), Verdadeiro Negativo (`VN`, previu 0 e era 0) e Falso Negativo (`FN`, previu 0 mas era 1, geada perdida).",
        },
        {
          k: "texto",
          text: "A acurácia é a fração total de acertos: `(VP + VN) / (VP + FP + VN + FN)`. Ela funciona bem quando as classes são equilibradas e os custos de `FP` e `FN` são parecidos. Contudo, em problemas desbalanceados ela engana com facilidade. Se apenas 3 por cento das noites têm geada, um classificador inútil que devolve `0` para toda noite alcança `97 por cento` de acurácia com `VP = 0` e todas as geadas perdidas. Por isso, nunca avalie um detector de eventos raros olhando apenas para a acurácia.",
        },
        {
          k: "tabela",
          caption: "Comparação em 100 noites da Serra Clara (5 com geada, 95 sem geada)",
          head: ["Modelo", "VP / FP / VN / FN", "Acurácia", "Geadas capturadas"],
          rows: [
            ["Sempre prevê 0 (nulo)", "0 / 0 / 95 / 5", "95%", "0 de 5 (0%)"],
            ["Detector equilibrado", "4 / 3 / 92 / 1", "96%", "4 de 5 (80%)"],
            ["Detector agressivo", "5 / 15 / 80 / 0", "85%", "5 de 5 (100%)"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "dt-met-associar-confusao",
            title: "Identifique cada célula da matriz de confusão na Serra Clara",
            level: "aquecimento",
            prompt:
              "Com a convenção `geada = 1` (positivo) e `sem geada = 0` (negativo), associe cada acontecimento no pomar à célula correta.",
            pairs: [
              {
                left: "Alerta disparado, aquecedores ligados e a madrugada realmente congelou",
                right: "Verdadeiro Positivo (VP)",
              },
              {
                left: "Alerta disparado, combustível gasto à toa e a noite permaneceu quente",
                right: "Falso Positivo (FP)",
              },
              {
                left: "Nenhum alerta emitido e a madrugada transcorreu sem risco",
                right: "Verdadeiro Negativo (VN)",
              },
              {
                left: "Sistema ficou em silêncio e a geada queimou as flores do talhão",
                right: "Falso Negativo (FN)",
              },
            ],
            hints: [
              "A primeira palavra (Verdadeiro/Falso) diz se o modelo acertou; a segunda (Positivo/Negativo) diz o que o modelo previu.",
            ],
            explain:
              "Traduzir `FP` (alarme falso) e `FN` (geada perdida) em consequências operacionais conecta a matriz de confusão diretamente à decisão do negócio.",
          },
        },
      ],
    },
    {
      id: "precisao-revocacao-e-f1",
      title: "Precisão, revocação e o escore F1 (média harmônica)",
      covers: [
        "dt-metricas-de-erro-do-zero--precisao-e-revocacao",
        "dt-metricas-de-erro-do-zero--f1-e-media-harmonica",
      ],
      blocks: [
        {
          k: "texto",
          text: "Para enxergar o desempenho na classe positiva sem ser iludido pelos milhares de verdadeiros negativos, usamos duas métricas complementares: precisão (`VP / (VP + FP)`) e revocação, também chamada recall ou sensibilidade (`VP / (VP + FN)`). A precisão responde: entre todos os alertas que o modelo disparou, qual fração era geada real? A revocação responde: entre todas as geadas reais do inverno, qual fração o modelo conseguiu capturar?",
        },
        {
          k: "texto",
          text: "Ao ajustar o limiar de decisão de um modelo probabilístico, surge um compromisso inevitável. Abaixar o limiar faz o modelo disparar mais alertas: a revocação sobe (menos geadas escapam), mas a precisão tende a cair (mais falsos alarmes). Subir o limiar faz o oposto: só alerta quando tem altíssima certeza, elevando a precisão mas deixando geadas passarem sem aviso.",
        },
        {
          k: "texto",
          text: "Quando queremos um resumo único que equilibre precisão (`P`) e revocação (`R`), usamos o escore F1: `F1 = 2 * P * R / (P + R)`. Note que essa fórmula é a média harmônica de `P` e `R`, não a média aritmética `(P + R) / 2`. A razão é crucial: com `P = 1.0` e `R = 0.02`, a média aritmética daria `0.51` (parecendo mediana), enquanto a média harmônica cai para `0.039`, puxando o escore para perto do pior dos dois lados e impedindo que um modelo esconda revocação péssima atrás de precisão perfeita.",
        },
        {
          k: "pense",
          question:
            "Na Rede Serra Clara, perder uma geada real (FN) pode comprometer a colheita inteira do pomar, enquanto ligar aquecedores sem necessidade (FP) custa apenas uma noite de combustível. Qual métrica deve receber prioridade ao calibrar o limiar: precisão ou revocação?",
          answer:
            "Revocação (mantendo um piso aceitável de precisão para não esgotar o estoque de combustível). Como o custo de um falso negativo supera em muito o de um falso positivo, a equipe tolera alguns alarmes falsos extras para capturar o máximo possível das geadas reais.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "dt-met-lacunas-f1",
            title: "Complete as fórmulas de precisão, revocação e F1",
            level: "pratica",
            prompt:
              "Preencha as lacunas com `fp`, `fn` e `2` para completar o cálculo de precisão, revocação e F1 a partir de `vp`, `fp` e `fn`.",
            lang: "python",
            template: `precisao = vp / (vp + {{1}})
revocacao = vp / (vp + {{2}})
f1 = {{3}} * precisao * revocacao / (precisao + revocacao)`,
            blanks: [{ accept: ["fp"] }, { accept: ["fn"] }, { accept: ["2"] }],
            hints: [
              "O denominador da precisão é o total de alertas emitidos (`vp + fp`).",
              "O denominador da revocação é o total de positivos reais (`vp + fn`).",
            ],
            explain:
              "Precisão divide `vp` pelo total previsto como positivo (`vp + fp`); revocação divide `vp` pelo total realmente positivo (`vp + fn`); e F1 aplica a média harmônica `2 * P * R / (P + R)`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "dt-met-achar-erro-metrica",
            title: "Ache o erro na fórmula de revocação",
            level: "pratica",
            lang: "python",
            prompt:
              "A função abaixo deveria calcular precisão e revocação a partir de `vp`, `fp` e `fn`, mas uma das linhas está com o denominador trocado. Marque exatamente a linha com defeito.",
            code: `def resumo_positivo(vp, fp, fn):
    prec = vp / (vp + fp) if (vp + fp) > 0 else 0.0
    rec = vp / (vp + fp) if (vp + fn) > 0 else 0.0
    f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0
    return prec, rec, f1`,
            lines: [3],
            hints: ["Olhe para o denominador usado na divisão de `rec` (linha 3)."],
            explain:
              "Na linha 3, `rec` testa `(vp + fn) > 0`, mas divide por `(vp + fp)` (que é o denominador da precisão) em vez de `(vp + fn)`.",
          },
        },
      ],
    },
    {
      id: "divisao-por-zero-e-multiclasse",
      title: "Divisão por zero em métricas e extensão multiclasse (macro vs micro)",
      covers: [
        "dt-metricas-de-erro-do-zero--divisao-por-zero-em-metricas",
        "dt-metricas-de-erro-do-zero--multiclasse-macro-versus-micro",
      ],
      blocks: [
        {
          k: "texto",
          text: "No primeiro teste de um modelo conservador, é comum ele não prever nenhum positivo (`VP = 0` e `FP = 0`). Sem proteção, o cálculo da precisão dispara `ZeroDivisionError` e interrompe toda a bateria de experimentos. O mesmo acontece na revocação quando uma fatia pequena não contém positivos reais (`VP + FN = 0`), ou no F1 quando `P = 0` e `R = 0`. Em bibliotecas como `scikit-learn`, o parâmetro `zero_division=0` devolve `0.0` nesses casos; no seu código em Python puro, sempre cheque o denominador antes de dividir.",
        },
        {
          k: "texto",
          text: "Quando o problema passa de duas para três ou mais classes (por exemplo, níveis de alerta `verde`, `amarelo` e `vermelho` na Rede Serra Clara), precisamos agregar precisão, revocação e F1 entre as classes. As duas agregações mais comuns são a média macro e a média micro, e escolher uma ou outra muda completamente a leitura do resultado em bases desbalanceadas. Existe ainda a média ponderada (`weighted`), que pondera o F1 de cada classe pela quantidade real de exemplos daquela classe (seu suporte); ela fica próxima da micro quando uma classe domina a base, por isso a média macro continua sendo a mais rigorosa para proteger classes raras.",
        },
        {
          k: "comparacao",
          left: {
            title: "Média macro (peso igual por classe)",
            verdict: "prefira",
            text: "Calcula o F1 separadamente para `verde`, `amarelo` e `vermelho` e tira a média simples dos três. Se o modelo erra toda a classe rara `vermelho` (`F1 = 0`), o F1 macro cai drasticamente, expondo a falha.",
          },
          right: {
            title: "Média micro (peso igual por observação)",
            verdict: "neutro",
            text: "Soma `VP`, `FP` e `FN` de todas as classes antes de calcular a razão. Em classificação de rótulo único, F1 micro, precisão micro, revocação micro e acurácia são numericamente iguais, podendo mascarar falhas na classe rara.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-met-quiz-macro-micro",
            title: "Macro versus micro em alertas de três níveis",
            level: "pratica",
            prompt:
              "Um classificador de três níveis (`verde` 90%, `amarelo` 8%, `vermelho` 2%) acerta quase todos os dias `verde`, mas erra 100% dos dias `vermelho`. Qual métrica expõe imediatamente essa falha?",
            options: [
              {
                text: "F1 macro, porque dá o mesmo peso (1/3) para a classe rara `vermelho`.",
                correct: true,
                feedback:
                  "Exato. Com `F1_vermelho = 0.0`, o F1 macro sofre queda imediata de pelo menos um terço.",
              },
              {
                text: "F1 micro, porque ela ignora os acertos da classe majoritária `verde`.",
                correct: false,
                feedback:
                  "Pelo contrário: o F1 micro pesa cada observação igual e fica dominado pelos 90% de exemplos `verde`.",
              },
              {
                text: "Acurácia global, porque penaliza em dobro erros na classe minoritária.",
                correct: false,
                feedback:
                  "A acurácia trata todo erro com peso igual; errar os 2% de `vermelho` ainda deixa a acurácia perto de 98%.",
              },
              {
                text: "Nenhuma das duas, pois F1 macro e F1 micro sempre devolvem o mesmo número.",
                correct: false,
                feedback:
                  "Elas só tendem a coincidir quando todas as classes têm tamanhos parecidos e desempenho semelhante.",
              },
            ],
            hints: [
              "Qual agregação calcula uma métrica por classe e faz média simples das classes?",
            ],
            explain:
              "Em problemas multiclasse desbalanceados, a média macro protege contra modelos que ignoram classes raras mas críticas.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-met-py-confusao-f1",
            title: "Matriz de confusão e métricas binárias à prova de zero",
            level: "pratica",
            prompt:
              "Implemente `avaliar_binario(y_real, y_pred)` em Python puro (classe positiva `1`, negativa `0`):\n- Levante `ValueError` se `y_real` for vazia ou `len(y_real) != len(y_pred)`.\n- Conte `vp`, `fp`, `vn` e `fn`.\n- Calcule `acuracia`, `precisao`, `revocacao` e `f1`, devolvendo `0.0` sempre que um denominador for zero.\n- Devolva `{'vp': vp, 'fp': fp, 'vn': vn, 'fn': fn, 'acuracia': ..., 'precisao': ..., 'revocacao': ..., 'f1': ...}`.",
            starter: `def avaliar_binario(y_real, y_pred):
    return {"vp": 0, "fp": 0, "vn": 0, "fn": 0, "acuracia": 0.0, "precisao": 0.0, "revocacao": 0.0, "f1": 0.0}


print(avaliar_binario([1, 1, 0, 0, 0], [1, 0, 1, 0, 0]))
`,
            solution: `def avaliar_binario(y_real, y_pred):
    if not y_real or len(y_real) != len(y_pred):
        raise ValueError("listas vazias ou tamanhos incompatíveis")
    vp = fp = vn = fn = 0
    for r, p in zip(y_real, y_pred):
        if r == 1 and p == 1:
            vp += 1
        elif r == 0 and p == 1:
            fp += 1
        elif r == 0 and p == 0:
            vn += 1
        else:
            fn += 1
    total = len(y_real)
    acuracia = (vp + vn) / total
    precisao = vp / (vp + fp) if (vp + fp) > 0 else 0.0
    revocacao = vp / (vp + fn) if (vp + fn) > 0 else 0.0
    f1 = (2 * precisao * revocacao / (precisao + revocacao)) if (precisao + revocacao) > 0 else 0.0
    return {
        "vp": vp,
        "fp": fp,
        "vn": vn,
        "fn": fn,
        "acuracia": acuracia,
        "precisao": precisao,
        "revocacao": revocacao,
        "f1": f1,
    }


print(avaliar_binario([1, 1, 0, 0, 0], [1, 0, 1, 0, 0]))
`,
            tests: [
              {
                name: "calcula VP, FP, VN, FN e F1 por média harmônica quando precisão e revocação diferem",
                hint: "Com `P = 1.0` e `R = 0.25`, a média harmônica `2 * P * R / (P + R)` dá `0.4`, não `0.625`.",
                expr: "{k: (round(v, 4) if isinstance(v, float) else v) for k, v in avaliar_binario([1, 1, 1, 1, 0, 0], [1, 0, 0, 0, 0, 0]).items()}",
                expect:
                  "{'vp': 1, 'fp': 0, 'vn': 2, 'fn': 3, 'acuracia': 0.5, 'precisao': 1.0, 'revocacao': 0.25, 'f1': 0.4}",
              },
              {
                name: "trata classificador que nunca prevê positivo (95% acurácia, 0% revocação, sem ZeroDivisionError)",
                hint: "Verifique `(vp + fp) > 0` e `(precisao + revocacao) > 0` antes de dividir.",
                expr: "(lambda m: (round(m['acuracia'], 2), m['precisao'], m['revocacao'], m['f1']))(avaliar_binario([1] + [0] * 19, [0] * 20))",
                expect: "(0.95, 0.0, 0.0, 0.0)",
              },
              {
                name: "trata amostra sem positivos reais (VP + FN = 0)",
                expr: "(lambda m: (m['precisao'], m['revocacao'], m['f1']))(avaliar_binario([0, 0, 0], [1, 0, 0]))",
                expect: "(0.0, 0.0, 0.0)",
              },
              {
                name: "levanta ValueError para entradas vazias ou tamanhos diferentes",
                expr: "(lambda ns: (exec('ok = True\\nfor a, b in [([], []), ([1, 0], [1])]:\\n try:\\n  avaliar_binario(a, b)\\n  ok = False\\n except ValueError:\\n  pass', globals(), ns), ns['ok'])[1])({})",
                expect: "True",
              },
            ],
            hints: [
              "Conte `vp`, `fp`, `vn` e `fn` percorrendo `zip(y_real, y_pred)`.",
              "Proteja as três divisões (`vp + fp`, `vp + fn` e `precisao + revocacao`) retornando `0.0` quando o denominador for zero.",
            ],
            explain:
              "No teste desbalanceado de 20 noites com 1 geada, prever sempre `0` alcança `0.95` de acurácia mas `0.0` de precisão, revocação e F1, expondo a inutilidade do modelo sem quebrar por divisão por zero.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "dt-met-py-comparar-modelos",
    title: "Auditoria comparativa de classificadores de geada",
    level: "desafio",
    prompt:
      "Implemente `comparar_classificadores(y_real, previsoes_por_modelo)` em Python puro para auditar modelos candidatos da Rede Serra Clara:\n- `y_real` é uma lista não vazia de `0` e `1`; `previsoes_por_modelo` é um dicionário não vazio `{nome_modelo: lista_y_pred}`.\n- Levante `ValueError` se `y_real` for vazia, se `previsoes_por_modelo` for vazio ou se qualquer `lista_y_pred` tiver tamanho diferente de `y_real`.\n- Não altere `y_real` nem `previsoes_por_modelo`.\n- Para cada modelo, calcule `{'acuracia', 'precisao', 'revocacao', 'f1'}` (usando `0.0` para denominador zero).\n- Escolha `melhor` pelo maior `f1`, desempatando pela maior `revocacao` e, em novo empate, pelo menor `nome_modelo` em ordem alfabética.\n- Devolva `{'melhor': nome, 'metricas': {nome: {...}}}`.",
    starter: `def comparar_classificadores(y_real, previsoes_por_modelo):
    return {"melhor": "", "metricas": {}}


y = [1, 1, 0, 0, 0, 0, 0, 0, 0, 0]
print(comparar_classificadores(y, {"nulo": [0] * 10, "sensor": [1, 1, 1, 0, 0, 0, 0, 0, 0, 0]}))
`,
    solution: `def _metricas(y_real, y_pred):
    vp = fp = vn = fn = 0
    for r, p in zip(y_real, y_pred):
        if r == 1 and p == 1:
            vp += 1
        elif r == 0 and p == 1:
            fp += 1
        elif r == 0 and p == 0:
            vn += 1
        else:
            fn += 1
    acuracia = (vp + vn) / len(y_real)
    precisao = vp / (vp + fp) if (vp + fp) > 0 else 0.0
    revocacao = vp / (vp + fn) if (vp + fn) > 0 else 0.0
    f1 = (2 * precisao * revocacao / (precisao + revocacao)) if (precisao + revocacao) > 0 else 0.0
    return {
        "acuracia": acuracia,
        "precisao": precisao,
        "revocacao": revocacao,
        "f1": f1,
    }


def comparar_classificadores(y_real, previsoes_por_modelo):
    if not y_real or not previsoes_por_modelo:
        raise ValueError("entradas vazias")
    metricas = {}
    for nome, y_pred in previsoes_por_modelo.items():
        if len(y_pred) != len(y_real):
            raise ValueError("tamanho incompatível")
        metricas[nome] = _metricas(y_real, y_pred)
    melhor = min(
        metricas.keys(),
        key=lambda n: (-metricas[n]["f1"], -metricas[n]["revocacao"], n),
    )
    return {"melhor": melhor, "metricas": metricas}


y = [1, 1, 0, 0, 0, 0, 0, 0, 0, 0]
print(comparar_classificadores(y, {"nulo": [0] * 10, "sensor": [1, 1, 1, 0, 0, 0, 0, 0, 0, 0]}))
`,
    tests: [
      {
        name: "escolhe o modelo com maior F1 mesmo quando o modelo nulo tem boa acurácia",
        hint: "Não use acurácia para escolher o vencedor; ordene por `(-f1, -revocacao, nome)`.",
        expr: "(lambda res: (res['melhor'], round(res['metricas']['sensor']['f1'], 4), res['metricas']['nulo']['f1']))(comparar_classificadores([1, 1, 0, 0, 0, 0, 0, 0, 0, 0], {'nulo': [0]*10, 'sensor': [1, 1, 1, 0, 0, 0, 0, 0, 0, 0]}))",
        expect: "('sensor', 0.8, 0.0)",
      },
      {
        name: "desempata F1 igual pela maior revocação",
        hint: "Com `y=[1,1,0,0]`, `conservador` (P=1, R=0.5, F1=2/3) e `sensivel` (P=0.5, R=1, F1=2/3) empatam em F1; ganha `sensivel` pela maior revocação.",
        expr: "comparar_classificadores([1, 1, 0, 0], {'conservador': [1, 0, 0, 0], 'sensivel': [1, 1, 1, 1]})['melhor']",
        expect: "'sensivel'",
      },
      {
        name: "desempata F1 e revocação iguais pela ordem alfabética do nome",
        expr: "comparar_classificadores([1, 0, 0, 0], {'zeta': [1, 0, 0, 0], 'alfa': [1, 0, 0, 0]})['melhor']",
        expect: "'alfa'",
      },
      {
        name: "levanta ValueError para entradas vazias ou previsões com tamanho errado",
        expr: "(lambda ns: (exec('ok = True\\nfor a, b in [([], {\"m\": []}), ([1, 0], {}), ([1, 0], {\"m\": [1]})]:\\n try:\\n  comparar_classificadores(a, b)\\n  ok = False\\n except ValueError:\\n  pass', globals(), ns), ns['ok'])[1])({})",
        expect: "True",
      },
    ],
    hints: [
      "Valide `not y_real or not previsoes_por_modelo` e `len(y_pred) != len(y_real)` para cada modelo.",
      "Use `min(metricas.keys(), key=lambda n: (-metricas[n]['f1'], -metricas[n]['revocacao'], n))` para aplicar os três critérios de seleção de uma só vez.",
    ],
    explain:
      "Comparar modelos por F1 com desempate em revocação reflete a prioridade da Rede Serra Clara: evitar falsos alarmes excessivos sem deixar geadas reais passarem despercebidas.",
  },
  recap: [
    "Na regressão, MAE mantém a unidade original e resiste a extremos, enquanto RMSE pune fortemente desvios grandes por elevar resíduos ao quadrado.",
    "`R² = 1 - SS_res / SS_tot` compara o modelo à média constante e pode ficar negativo no teste quando o modelo erra mais do que uma constante.",
    "Em eventos raros, acurácia alta pode esconder um modelo que nunca prevê a classe positiva; sempre inspecione VP, FP, VN e FN.",
    "Precisão mede confiabilidade dos alertas (`VP / (VP + FP)`), revocação mede cobertura dos eventos reais (`VP / (VP + FN)`) e F1 combina ambos pela média harmônica.",
    "Trate explicitamente divisões por zero em código e use média macro em problemas multiclasse desbalanceados para não mascarar falhas em classes raras.",
  ],
};
