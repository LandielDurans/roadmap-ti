import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-probabilidade-e-condicionamento",
  opening:
    "Em maio, o sensor óptico de geada da Rede Serra Clara acerta 95% das noites em que realmente gela e dispara falso alarme em apenas 5% das noites secas. Na primeira semana do mês, o painel acendeu o alerta quatro vezes e só houve geada em uma delas. A equipe desconfiou que o aparelho estava com defeito, mas o sensor funcionava exatamente dentro da especificação.",
  goal: "No fim você calcula probabilidades de união, interseção e condicionamento, separa independência de exclusão mútua, aplica a lei da probabilidade total e o teorema de Bayes em alertas raros, e confere contas analíticas com simulações em Python puro.",
  chapters: [
    {
      id: "espaco-axiomas-e-uniao",
      title: "Espaço amostral, axiomas e a regra da soma",
      covers: [
        "dt-probabilidade-e-condicionamento--espaco-amostral-e-axiomas",
        "dt-probabilidade-e-condicionamento--uniao-e-intersecao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Antes de escrever qualquer fórmula, você precisa nomear o espaço amostral, o conjunto de todos os resultados possíveis de um experimento. Para um talhão da Rede Serra Clara em uma noite de outono, o espaço amostral pode ser simples, como `{geada, sem_geada}`, ou composto por pares de leitura de dois sensores. Um evento é qualquer subconjunto desse espaço.",
        },
        {
          k: "texto",
          text: "Toda a teoria de probabilidade repousa sobre três axiomas formulados por Kolmogorov. Primeiro, nenhuma probabilidade é negativa: `P(A) >= 0`. Segundo, a probabilidade do espaço amostral inteiro vale 1, garantindo que algum resultado sempre acontece. Terceiro, se dois eventos `A` e `B` são mutuamente exclusivos, isto é, nunca acontecem juntos, a probabilidade de ocorrer um ou outro é a soma direta `P(A ou B) = P(A) + P(B)`. Desses três axiomas nasce a regra do complemento: `P(não A) = 1 - P(A)`, útil quando contar o caso contrário é mais curto do que listar todas as falhas possíveis.",
        },
        {
          k: "texto",
          text: "Quando dois eventos podem acontecer na mesma noite, somar `P(A) + P(B)` conta duas vezes a sobreposição `P(A e B)`. A regra geral da soma corrige essa dupla contagem: `P(A ou B) = P(A) + P(B) - P(A e B)`. Se você ignora a interseção em noites de vento forte e geada simultâneos, a soma pode até ultrapassar 1, violando o segundo axioma.",
        },
        {
          k: "tabela",
          caption: "Contagem de 200 noites de outono no talhão Alto da Neblina",
          head: ["Cenário", "Com geada", "Sem geada", "Total"],
          rows: [
            ["Vento forte", "10", "30", "40"],
            ["Vento calmo", "14", "146", "160"],
            ["Total", "24", "176", "200"],
          ],
        },
        {
          k: "pense",
          question:
            "Olhando a tabela de 200 noites, `P(geada) = 24/200 = 0.12` e `P(vento) = 40/200 = 0.20`. Por que `P(geada ou vento)` não vale `0.32`?",
          answer:
            "As 10 noites que tiveram geada e vento forte ao mesmo tempo entraram tanto nos 24 quanto nos 40. Descontando a interseção `10/200 = 0.05`, a união correta é `0.12 + 0.20 - 0.05 = 0.27` (54 de 200 noites).",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "dt-prob-numero-uniao",
            title: "Chance de geada ou falha de energia",
            level: "aquecimento",
            prompt:
              "Em um histórico de 500 noites da Rede Serra Clara, houve geada em 60 noites, falha de energia em 25 noites e ambos os eventos na mesma noite em 5 ocasiões. Qual é a probabilidade `P(geada ou falha)` em formato decimal (com ponto)?",
            answer: 0.16,
            tolerance: 0.001,
            unit: "probabilidade",
            hints: [
              "Converta cada contagem dividindo por 500: `P(geada) = 0.12`, `P(falha) = 0.05` e `P(geada e falha) = 0.01`.",
              "Aplique `P(A ou B) = P(A) + P(B) - P(A e B)`.",
            ],
            explain:
              "Somando `60 + 25` você conta as 5 noites simultâneas duas vezes. Subtraindo 5 sobram 80 noites com pelo menos um dos eventos, e `80 / 500 = 0.16`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-prob-quiz-complemento",
            title: "Quando o complemento economiza trabalho",
            level: "aquecimento",
            prompt:
              "Uma estação tem três sensores independentes de umidade, cada um com probabilidade 0.90 de enviar leitura válida na hora cheia. Qual expressão calcula a probabilidade de pelo menos um sensor falhar?",
            options: [
              {
                text: "`1 - 0.90 ** 3`",
                correct: true,
                feedback:
                  "O complemento de 'pelo menos um falhar' é 'nenhum falhar', que ocorre com probabilidade `0.90 ** 3 = 0.729`. Logo a chance de alguma falha é `1 - 0.729 = 0.271`.",
              },
              {
                text: "`0.10 * 3`",
                correct: false,
                feedback:
                  "Multiplicar `0.10` por 3 soma as probabilidades sem descontar falhas duplas e triplas, inflando o resultado para `0.30`.",
              },
              {
                text: "`0.10 ** 3`",
                correct: false,
                feedback:
                  "`0.10 ** 3 = 0.001` calcula a chance de todos os três falharem juntos, e não de pelo menos um falhar.",
              },
              {
                text: "`1 - 0.10 ** 3`",
                correct: false,
                feedback:
                  "Essa expressão calcula a chance de pelo menos um sensor funcionar, não de pelo menos um falhar.",
              },
            ],
            hints: [
              "Qual é o único cenário em que NÃO acontece nenhuma falha?",
              "Calcule a chance de todos os três funcionarem e subtraia de 1.",
            ],
            explain:
              "Usar o complemento troca sete combinações possíveis de falha (um, dois ou três sensores falhando) por uma única conta: `1 - P(todos funcionam)`.",
          },
        },
      ],
    },
    {
      id: "condicional-e-inversao",
      title: "Probabilidade condicional e a inversão perigosa",
      covers: ["dt-probabilidade-e-condicionamento--probabilidade-condicional"],
      blocks: [
        {
          k: "texto",
          text: "Quando uma informação nova chega, o universo de possibilidades encolhe. A probabilidade condicional `P(A | B)`, lida como 'probabilidade de A dado B', responde qual fração dos casos em que `B` aconteceu também tem `A`: `P(A | B) = P(A e B) / P(B)`, sempre que `P(B) > 0`. O denominador deixa de ser o total geral e passa a ser apenas o tamanho de `B`.",
        },
        {
          k: "texto",
          text: "A confusão mais cara dessa etapa é a falácia da transposição da condicional: tratar `P(A | B)` como se fosse igual a `P(B | A)`. Na Rede Serra Clara, `P(alerta | geada)` olha só para as noites que tiveram geada e pergunta em quantas o sensor disparou. Já `P(geada | alerta)` olha só para as noites em que o sensor disparou e pergunta em quantas realmente gelou. O numerador `P(geada e alerta)` é o mesmo, mas os denominadores `P(geada)` e `P(alerta)` costumam ter tamanhos completamente diferentes.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Calculando condicionais opostas na mesma tabela",
          code: `noites = [
    ("geada", "alerta"),
    ("geada", "alerta"),
    ("geada", "silencio"),
    ("seca", "alerta"),
    ("seca", "alerta"),
    ("seca", "alerta"),
    ("seca", "silencio"),
    ("seca", "silencio"),
]

geadas = [n for n in noites if n[0] == "geada"]
alertas = [n for n in noites if n[1] == "alerta"]

p_alerta_dado_geada = sum(1 for n in geadas if n[1] == "alerta") / len(geadas)
p_geada_dado_alerta = sum(1 for n in alertas if n[0] == "geada") / len(alertas)

print(f"P(alerta | geada) = {p_alerta_dado_geada:.2f}")
print(f"P(geada | alerta) = {p_geada_dado_alerta:.2f}")`,
          notes: [
            {
              from: 12,
              to: 13,
              text: "Cada filtro recorta um universo diferente: primeiro só as noites de geada (3), depois só as noites com alerta (5).",
            },
            {
              from: 15,
              to: 16,
              text: "Ambas as frações têm o mesmo numerador (2 noites com geada e alerta), mas denominadores distintos.",
            },
          ],
          output: `P(alerta | geada) = 0.67
P(geada | alerta) = 0.40`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "dt-prob-prever-condicional",
            title: "Qual denominador entra em cada fração?",
            level: "aquecimento",
            lang: "python",
            prompt:
              "O trecho abaixo filtra 10 registros de uma estação para calcular duas probabilidades condicionais. Escreva exatamente o que será impresso, linha por linha.",
            code: `registros = [
    (1, 1), (1, 1), (1, 0),
    (0, 1), (0, 1), (0, 1),
    (0, 0), (0, 0), (0, 0), (0, 0),
]
# Cada tupla é (geada, alerta)
com_geada = [r for r in registros if r[0] == 1]
com_alerta = [r for r in registros if r[1] == 1]
print(round(sum(r[1] for r in com_geada) / len(com_geada), 2))
print(round(sum(r[0] for r in com_alerta) / len(com_alerta), 2))`,
            accept: ["0.67\n0.4", "0,67\n0,4"],
            hints: [
              "Conte quantas tuplas têm `r[0] == 1` (geada) e quantas têm `r[1] == 1` (alerta).",
              "Note que `round(2 / 5, 2)` em Python imprime `0.4`, sem zero à direita.",
            ],
            explain:
              "Há 3 noites com geada (2 delas com alerta, `2/3 -> 0.67`) e 5 noites com alerta (2 delas com geada, `2/5 -> 0.4`). Inverter o que está depois da barra muda o denominador e altera completamente o número.",
          },
        },
      ],
    },
    {
      id: "independencia-e-causa-comum",
      title: "Independência estatística versus exclusão mútua",
      covers: ["dt-probabilidade-e-condicionamento--independencia-versus-exclusao"],
      blocks: [
        {
          k: "texto",
          text: "Dois eventos `A` e `B` são estatisticamente independentes quando saber que `B` ocorreu não altera a probabilidade de `A`: `P(A | B) = P(A)`. Multiplicando ambos os lados por `P(B)`, chega-se à regra do produto `P(A e B) = P(A) * P(B)`. Essa igualdade só vale sob independência; fora dela, você precisa usar a regra geral `P(A e B) = P(A | B) * P(B)`.",
        },
        {
          k: "texto",
          text: "Um tropeço frequente é misturar independência com exclusão mútua. Se `A` e `B` são mutuamente exclusivos e ambos têm probabilidade positiva, saber que `B` aconteceu zera imediatamente a chance de `A`, isto é, `P(A | B) = 0 != P(A)`. Eventos que não podem coexistir são fortemente dependentes, nunca independentes.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Causa comum destrói a regra do produto",
          text: "Se dois sensores de temperatura na Serra Clara falham 1% das noites cada, multiplicar `0.01 * 0.01 = 0.0001` só descreve a falha simultânea se nada os conectar. Quando ambos usam o mesmo painel solar ou a mesma torre de rádio, uma tempestade derruba os dois juntos. Tratar eventos ligados por causa comum como independentes subestima o risco real em ordens de grandeza.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-prob-quiz-indep-exclusao",
            title: "Exclusão mútua implica independência?",
            level: "pratica",
            prompt:
              "Em uma estação, `A` é o evento 'temperatura abaixo de 0 grau' (`P(A) = 0.08`) e `B` é o evento 'temperatura acima de 15 graus' (`P(B) = 0.25`) no mesmo minuto. O que é verdadeiro sobre `A` e `B`?",
            options: [
              {
                text: "São mutuamente exclusivos e dependentes, pois `P(A e B) = 0`",
                correct: true,
                feedback:
                  "Como `P(A e B) = 0` enquanto `P(A) * P(B) = 0.02`, saber que `B` ocorreu elimina a chance de `A`, provando dependência.",
              },
              {
                text: "São independentes porque nunca acontecem ao mesmo tempo",
                correct: false,
                feedback:
                  "Nunca acontecerem juntos significa exclusão mútua, o oposto de independência para eventos com probabilidade positiva.",
              },
              {
                text: "São independentes e satisfazem `P(A e B) = 0.02`",
                correct: false,
                feedback:
                  "Uma mesma leitura não pode estar abaixo de 0 grau e acima de 15 graus ao mesmo tempo; a interseção é zero, não `0.02`.",
              },
              {
                text: "Não são exclusivos, pois `P(A) + P(B)` é menor que 1",
                correct: false,
                feedback:
                  "A soma menor que 1 indica apenas que há outros resultados possíveis (entre 0 e 15 graus), não que `A` e `B` possam coexistir.",
              },
            ],
            hints: [
              "Teste a definição de independência: `P(A e B)` é igual a `P(A) * P(B)`?",
              "Se a temperatura está acima de 15 graus, qual é a chance de estar abaixo de 0 grau?",
            ],
            explain:
              "Para eventos de probabilidade positiva, exclusão mútua força `P(A e B) = 0`, enquanto independência exige `P(A e B) = P(A) * P(B) > 0`. As duas propriedades nunca valem juntas nesses casos.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-prob-codigo-risco-conjunto",
            title: "Risco conjunto com ou sem dependência",
            level: "pratica",
            prompt:
              "Implemente `risco_simultaneo(p_a, p_b_dado_a=None, p_b=None)`:\n- A função calcula `P(A e B)`.\n- Se `p_b_dado_a` for fornecido (não `None`), use a regra geral `p_a * p_b_dado_a`.\n- Caso `p_b_dado_a` seja `None`, assuma independência e use `p_a * p_b`.\n- Se qualquer probabilidade usada estiver fora do intervalo `[0.0, 1.0]`, ou se ambos `p_b_dado_a` e `p_b` forem `None`, levante `ValueError`.",
            setup: `def _levanta_ve(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
            starter: `def risco_simultaneo(p_a, p_b_dado_a=None, p_b=None):
    # Calcule P(A e B) usando a condicional ou independência
    return p_a * (p_b or 0.0)


print(risco_simultaneo(0.05, p_b_dado_a=0.4))
`,
            solution: `def risco_simultaneo(p_a, p_b_dado_a=None, p_b=None):
    if not (0.0 <= p_a <= 1.0):
        raise ValueError("p_a fora de [0, 1]")
    if p_b_dado_a is not None:
        if not (0.0 <= p_b_dado_a <= 1.0):
            raise ValueError("p_b_dado_a fora de [0, 1]")
        return p_a * p_b_dado_a
    if p_b is None:
        raise ValueError("informe p_b_dado_a ou p_b")
    if not (0.0 <= p_b <= 1.0):
        raise ValueError("p_b fora de [0, 1]")
    return p_a * p_b


print(risco_simultaneo(0.05, p_b_dado_a=0.4))
`,
            tests: [
              {
                name: "usa a condicional quando p_b_dado_a é informado",
                hint: "Quando `p_b_dado_a` não é `None`, ignore `p_b` e faça `p_a * p_b_dado_a`.",
                expr: "round(risco_simultaneo(0.05, p_b_dado_a=0.4, p_b=0.05), 4)",
                expect: "0.02",
              },
              {
                name: "trata p_b_dado_a igual a 0.0 sem cair no ramo de p_b",
                hint: "Teste `p_b_dado_a is not None`, e não `if p_b_dado_a:` (pois `0.0` é falso em Python).",
                expr: "round(risco_simultaneo(0.2, p_b_dado_a=0.0, p_b=0.5), 4)",
                expect: "0.0",
              },
              {
                name: "usa p_b sob independência quando p_b_dado_a é None",
                expr: "round(risco_simultaneo(0.1, p_b=0.3), 4)",
                expect: "0.03",
              },
              {
                name: "rejeita probabilidade fora de [0, 1] ou ausência de ambos",
                hint: "Valide os limites `0.0 <= p <= 1.0` e levante `ValueError`.",
                expr: "[_levanta_ve(lambda: risco_simultaneo(-0.1, p_b=0.2)), _levanta_ve(lambda: risco_simultaneo(0.5, p_b=1.2)), _levanta_ve(lambda: risco_simultaneo(0.5))]",
                expect: "[True, True, True]",
              },
            ],
            hints: [
              "Cheque `if p_b_dado_a is not None:` para que o valor `0.0` não seja confundido com ausência.",
              "Valide `0.0 <= valor <= 1.0` antes de multiplicar e levante `ValueError` se estiver fora.",
            ],
            explain:
              "Checar explicitamente `is not None` evita um bug clássico em probabilidade: `0.0` é um valor válido (eventos mutuamente exclusivos), mas avalia como falso em `if p_b_dado_a:`. Separar o caso condicional do independente explicita no código quando há causa comum.",
          },
        },
      ],
    },
    {
      id: "lei-da-probabilidade-total",
      title: "Lei da probabilidade total: somar cenários que particionam o mundo",
      covers: ["dt-probabilidade-e-condicionamento--lei-da-probabilidade-total"],
      blocks: [
        {
          k: "texto",
          text: "Muitas vezes você não conhece diretamente a probabilidade total `P(B)` de um alerta disparar, mas conhece como o sensor se comporta em cada cenário possível do clima. Se os cenários `H_1, H_2, ..., H_k` são mutuamente exclusivos e cobrem 100% do espaço amostral (uma partição), a lei da probabilidade total decompõe `P(B)` como a soma ponderada: `P(B) = P(B | H_1) * P(H_1) + P(B | H_2) * P(H_2) + ... + P(B | H_k) * P(H_k)`.",
        },
        {
          k: "texto",
          text: "Na prática da Rede Serra Clara, um alerta pode disparar por dois caminhos disjuntos: ou houve geada e o sensor acertou (verdadeiro positivo), ou não houve geada e o sensor disparou por engano (falso alarme). Somar os dois ramos entrega a taxa global de alertas `P(alerta)`, que será exatamente o denominador do teorema de Bayes no próximo capítulo.",
        },
        {
          k: "diagrama",
          caption:
            "Árvore de probabilidade para 1 noite em maio: o evento 'alerta' nasce de dois ramos disjuntos",
          diagram: {
            type: "arvore",
            root: {
              label: "Noite em maio (1.00)",
              children: [
                {
                  label: "Geada (0.04)",
                  children: [
                    { label: "Alerta | Geada (0.92)", hint: "0.04 * 0.92 = 0.0368", accent: true },
                    { label: "Silêncio | Geada (0.08)", hint: "0.04 * 0.08 = 0.0032" },
                  ],
                },
                {
                  label: "Sem geada (0.96)",
                  children: [
                    {
                      label: "Alerta | Sem geada (0.06)",
                      hint: "0.96 * 0.06 = 0.0576",
                      accent: true,
                    },
                    { label: "Silêncio | Sem geada (0.94)", hint: "0.96 * 0.94 = 0.9024" },
                  ],
                },
              ],
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "dt-prob-numero-prob-total",
            title: "Taxa global de alertas na estação",
            level: "pratica",
            prompt:
              "Com os números da árvore acima (`P(geada) = 0.04`, `P(alerta | geada) = 0.92`, `P(alerta | sem geada) = 0.06`), qual é a probabilidade total `P(alerta)` de o sensor disparar em uma noite qualquer de maio? Responda em decimal com ponto.",
            answer: 0.0944,
            tolerance: 0.0005,
            unit: "probabilidade",
            hints: [
              "Multiplique a probabilidade de cada cenário pela chance de alerta naquele cenário.",
              "Some `0.04 * 0.92` com `0.96 * 0.06`.",
            ],
            explain:
              "`P(alerta) = 0.0368 + 0.0576 = 0.0944` (9,44% das noites). Repare que a parcela de falsos alarmes (`0.0576`) já supera a parcela de alertas verdadeiros (`0.0368`), mesmo com o sensor acertando 92% das geadas.",
          },
        },
      ],
    },
    {
      id: "bayes-e-taxa-base",
      title: "Teorema de Bayes e a armadilha da taxa-base",
      covers: [
        "dt-probabilidade-e-condicionamento--teorema-de-bayes",
        "dt-probabilidade-e-condicionamento--falacia-da-taxa-base",
      ],
      blocks: [
        {
          k: "texto",
          text: "O teorema de Bayes inverte uma probabilidade condicional de forma exata. Combinando a definição de condicional com a lei da probabilidade total, obtemos `P(H | E) = (P(E | H) * P(H)) / P(E)`. Cada termo tem papel claro: `P(H)` é a probabilidade prévia (ou taxa-base, o que você sabia antes do sinal), `P(E | H)` é a verossimilhança (o quanto a evidência combina com a hipótese), `P(E)` é a evidência total somando todos os cenários, e `P(H | E)` é a probabilidade posterior, atualizada depois do sinal.",
        },
        {
          k: "texto",
          text: "Agora voltamos à abertura da aula. Suponha uma taxa-base baixa de geada: `P(geada) = 0.02` (2% das noites). Um sensor com 95% de sensibilidade (`P(alerta | geada) = 0.95`) e 5% de falso alarme (`P(alerta | sem geada) = 0.05`) parece excelente à primeira vista. Mas traduza para frequências naturais em 10.000 noites: 200 têm geada e geram 190 alertas reais; 9.800 não têm geada e geram 490 falsos alarmes. Dos 680 alertas emitidos, apenas `190 / 680 = 0.279` (27,9%) correspondem a geada real.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Frequências naturais evitam erros de álgebra",
          text: "Sempre que um resultado de Bayes parecer contraintuitivo, imagine 10.000 casos e preencha os quatro números (verdadeiros positivos, falsos negativos, falsos positivos, verdadeiros negativos). Em eventos raros, a população negativa é tão grande que uma taxa pequena de falso alarme produz mais sinais errados do que acertos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "dt-prob-achar-bayes",
            title: "Encontre o denominador errado em Bayes",
            level: "pratica",
            lang: "python",
            prompt:
              "A função abaixo deveria calcular `P(geada | alerta)` pelo teorema de Bayes, mas devolve um valor errado. Marque a linha com o defeito na fórmula.",
            code: `def posterior_geada(taxa_base, sensibilidade, falso_alarme):
    vp = taxa_base * sensibilidade
    fp = taxa_base * falso_alarme
    total_alertas = vp + fp
    if total_alertas == 0:
        return 0.0
    return vp / total_alertas`,
            lines: [3],
            hints: [
              "Falso alarme acontece nas noites COM geada ou nas noites SEM geada?",
              "Qual é a probabilidade de uma noite NÃO ter geada?",
            ],
            explain:
              "Na linha 3, `fp` multiplicou `falso_alarme` por `taxa_base` em vez de `(1 - taxa_base)`. Falso alarme ocorre sobre a fração de noites sem geada; usar `taxa_base` faz os falsos positivos ficarem minúsculos e superestima o posterior.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-prob-codigo-bayes-alerta",
            title: "Atualização de Bayes para um alerta",
            level: "pratica",
            prompt:
              "Complete `posterior_alerta(taxa_base, sensibilidade, falso_alarme)`:\n- Devolve `P(geada | alerta)` usando o teorema de Bayes.\n- Se o denominador `P(alerta)` for zero (por exemplo, sensor que nunca dispara), devolva `0.0` sem levantar `ZeroDivisionError`.\n- Não arredonde o resultado dentro da função.",
            starter: `def posterior_alerta(taxa_base, sensibilidade, falso_alarme):
    return sensibilidade * taxa_base


print(round(posterior_alerta(0.02, 0.95, 0.05), 4))
`,
            solution: `def posterior_alerta(taxa_base, sensibilidade, falso_alarme):
    numerador = taxa_base * sensibilidade
    denominador = numerador + (1.0 - taxa_base) * falso_alarme
    if denominador == 0:
        return 0.0
    return numerador / denominador


print(round(posterior_alerta(0.02, 0.95, 0.05), 4))
`,
            tests: [
              {
                name: "caso raro de 2% de taxa-base devolve cerca de 0.2794",
                hint: "Confira se o denominador soma `taxa_base * sensibilidade` com `(1 - taxa_base) * falso_alarme`.",
                expr: "round(posterior_alerta(0.02, 0.95, 0.05), 4)",
                expect: "0.2794",
              },
              {
                name: "caso da Serra Clara em maio (4%, 92%, 6%) devolve cerca de 0.3898",
                expr: "round(posterior_alerta(0.04, 0.92, 0.06), 4)",
                expect: "0.3898",
              },
              {
                name: "sensor perfeito sem falso alarme devolve 1.0 quando taxa_base > 0",
                expr: "round(posterior_alerta(0.01, 0.8, 0.0), 4)",
                expect: "1.0",
              },
              {
                name: "denominador zero devolve 0.0 sem erro",
                hint: "Quando `sensibilidade == 0` e `falso_alarme == 0`, o denominador é zero.",
                expr: "posterior_alerta(0.05, 0.0, 0.0)",
                expect: "0.0",
              },
              {
                name: "não arredonda prematuramente",
                expr: "round(posterior_alerta(0.04, 0.92, 0.06), 6)",
                expect: "0.389831",
              },
            ],
            hints: [
              "O numerador é `taxa_base * sensibilidade`.",
              "O denominador soma o numerador com `(1 - taxa_base) * falso_alarme`.",
              "Antes de dividir, verifique `if denominador == 0: return 0.0`.",
            ],
            explain:
              "Com taxa-base de 2%, sensibilidade de 95% e falso alarme de 5%, o posterior fica em 27,94%. A função trata denominador zero para que políticas extremas (como um sensor desligado) não quebrem o pipeline de avaliação.",
          },
        },
      ],
    },
    {
      id: "simulacao-monte-carlo",
      title: "Conferindo contas analíticas por simulação em Python",
      covers: ["dt-probabilidade-e-condicionamento--simulacao-monte-carlo-python"],
      blocks: [
        {
          k: "texto",
          text: "Uma vantagem imediata de programar em ciência de dados é poder testar qualquer fórmula probabilística contra uma simulação de Monte Carlo. A ideia é direta: usando um gerador pseudoaleatório com semente fixa (`random.Random(semente)`), você sorteia dezenas de milhares de noites sintéticas seguindo as mesmas regras do problema e conta em que fração dos alertas houve geada de verdade.",
        },
        {
          k: "texto",
          text: "Simulações com poucas rodadas oscilam demais: com 500 noites e taxa-base de 4%, aparecem só cerca de 20 geadas, e a frequência simulada pode errar por vários pontos percentuais. Com 50.000 ou 100.000 rodadas, a frequência relativa se aproxima bastante do valor exato de Bayes. Sempre fixe a semente em uma instância própria `rng = random.Random(7)` para que o experimento seja reproduzível sem alterar o estado global de `random`, e teste outra semente para confirmar que o resultado não dependeu de sorte.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Simulando 50.000 noites da Rede Serra Clara",
          code: `import random

def simular_posterior(taxa_base, sens, fa, rodadas=50000, semente=7):
    rng = random.Random(semente)
    alertas = 0
    geadas_com_alerta = 0
    for _ in range(rodadas):
        geada = rng.random() < taxa_base
        prob_alerta = sens if geada else fa
        alerta = rng.random() < prob_alerta
        if alerta:
            alertas += 1
            if geada:
                geadas_com_alerta += 1
    return geadas_com_alerta / alertas if alertas else 0.0

simulado = simular_posterior(0.04, 0.92, 0.06, rodadas=50000, semente=7)
exato = (0.04 * 0.92) / (0.04 * 0.92 + 0.96 * 0.06)
print(f"simulado={simulado:.4f} exato={exato:.4f}")`,
          notes: [
            {
              from: 4,
              text: "Instância isolada `random.Random(semente)` garante reprodutibilidade sem tocar no gerador global.",
            },
            {
              from: 8,
              to: 10,
              text: "Primeiro sorteia-se a natureza (geada ou não); depois, o disparo do sensor condicionado a esse estado.",
            },
            {
              from: 11,
              to: 14,
              text: "Contamos apenas os casos em que houve alerta para estimar diretamente `P(geada | alerta)`.",
            },
          ],
          output: "simulado=0.3946 exato=0.3898",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "dt-prob-lacunas-montecarlo",
            title: "Complete o sorteio condicionado na simulação",
            level: "pratica",
            lang: "python",
            prompt:
              "Preencha as lacunas para criar um gerador isolado com semente fixa e sortear o alerta condicionado à ocorrência de geada.",
            template: `import random

rng = random.{{1}}(42)
geada = rng.random() < taxa_base
alerta = rng.random() < (sens if {{2}} else {{3}})`,
            blanks: [
              { accept: ["Random"] },
              { accept: ["geada"] },
              { accept: ["fa", "falso_alarme"] },
            ],
            hints: [
              "Qual classe do módulo `random` cria uma instância independente com semente?",
              "Se houve geada, a chance de alerta é `sens`; caso contrário, é a taxa de falso alarme (`fa` ou `falso_alarme`).",
            ],
            explain:
              "Usar `random.Random(42)` isola o experimento, e a expressão condicional `sens if geada else fa` garante que o segundo sorteio obedeça à probabilidade condicional correta.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "dt-prob-desafio-sensores",
    title: "Atualização sequencial de Bayes com múltiplos sensores",
    level: "desafio",
    prompt:
      "Na Rede Serra Clara, um talhão pode ter vários sensores condicionalmente independentes (óptico, termômetro de relva, umidade). Implemente `atualizar_posterior(taxa_base, leituras)`:\n- `taxa_base` é a probabilidade prévia `P(geada)` em `[0.0, 1.0]`.\n- `leituras` é uma lista de tuplas `(sensibilidade, falso_alarme, disparou)` onde `disparou` é booleano (`True` = alerta, `False` = silêncio).\n- Quando `disparou` é `True`, use `P(alerta | geada) = sensibilidade` e `P(alerta | sem geada) = falso_alarme`.\n- Quando `disparou` é `False`, use os complementos `1 - sensibilidade` e `1 - falso_alarme`.\n- Atualize o posterior sequencialmente usando o resultado de um sensor como nova taxa-base do próximo.\n- Se `leituras` for vazia, devolva `float(taxa_base)`. Se o denominador em alguma etapa for `0`, devolva `0.0`.",
    starter: `def atualizar_posterior(taxa_base, leituras):
    p = float(taxa_base)
    for sens, fa, disparou in leituras:
        # Atualize p considerando se o sensor disparou ou ficou em silêncio
        pass
    return p


print(round(atualizar_posterior(0.04, [(0.92, 0.06, True), (0.92, 0.06, True)]), 4))
`,
    solution: `def atualizar_posterior(taxa_base, leituras):
    p = float(taxa_base)
    for sens, fa, disparou in leituras:
        p_dado_geada = sens if disparou else 1.0 - sens
        p_dado_seca = fa if disparou else 1.0 - fa
        num = p * p_dado_geada
        den = num + (1.0 - p) * p_dado_seca
        if den == 0:
            return 0.0
        p = num / den
    return p


print(round(atualizar_posterior(0.04, [(0.92, 0.06, True), (0.92, 0.06, True)]), 4))
`,
    tests: [
      {
        name: "dois alertas independentes elevam o posterior de 4% para cerca de 90.74%",
        hint: "O posterior do primeiro sensor vira a nova taxa-base do segundo.",
        expr: "round(atualizar_posterior(0.04, [(0.92, 0.06, True), (0.92, 0.06, True)]), 4)",
        expect: "0.9074",
      },
      {
        name: "um alerta seguido de um silêncio reduz a crença de volta",
        hint: "Quando `disparou` é `False`, use `1 - sensibilidade` e `1 - falso_alarme`.",
        expr: "round(atualizar_posterior(0.04, [(0.92, 0.06, True), (0.92, 0.06, False)]), 4)",
        expect: "0.0516",
      },
      {
        name: "a ordem de sensores condicionalmente independentes não altera o resultado",
        expr: "round(atualizar_posterior(0.04, [(0.92, 0.06, False), (0.92, 0.06, True)]), 4)",
        expect: "0.0516",
      },
      {
        name: "lista vazia de leituras preserva a taxa-base",
        expr: "atualizar_posterior(0.04, [])",
        expect: "0.04",
      },
      {
        name: "denominador zero (evidência impossível) devolve 0.0",
        hint: "Se `den == 0`, devolva `0.0` em vez de dividir por zero.",
        expr: "atualizar_posterior(0.1, [(0.0, 0.0, True)])",
        expect: "0.0",
      },
    ],
    hints: [
      "Em cada iteração, escolha a verossimilhança certa conforme `disparou`: `(sens, fa)` se `True`, `(1 - sens, 1 - fa)` se `False`.",
      "Calcule `num = p * p_dado_geada` e `den = num + (1 - p) * p_dado_seca`; se `den == 0`, retorne `0.0`.",
      "Atribua `p = num / den` e siga para a próxima leitura.",
    ],
    explain:
      "A atualização sequencial mostra o poder do teorema de Bayes: um único alerta em noite de baixa taxa-base (4%) gera apenas 38,98% de certeza, mas um segundo sensor independente confirmando o sinal salta o posterior para 90,71%. E o silêncio de um sensor também carrega evidência, reduzindo a crença.",
  },
  recap: [
    "A regra da soma `P(A ou B) = P(A) + P(B) - P(A e B)` evita contar a interseção duas vezes.",
    "`P(A | B)` restringe o universo ao evento `B` e em geral difere bastante de `P(B | A)`.",
    "Eventos mutuamente exclusivos com probabilidade positiva nunca são independentes; causa comum também invalida `P(A) * P(B)`.",
    "No teorema de Bayes, taxas-base baixas fazem falsos alarmes superarem acertos até que novas evidências independentes sejam combinadas.",
    "Simulações com `random.Random(semente)` oferecem uma verificação prática e reproduzível para contas analíticas.",
  ],
};
