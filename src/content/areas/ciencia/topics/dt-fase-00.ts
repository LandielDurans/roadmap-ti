import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_00: Topic[] = [
  defineTopic("dt-papel-da-ciencia-de-dados", {
    summary:
      "O que diferencia modelar sob incerteza de apenas relatar o passado: prever eventos futuros, inferir relações de causa, planejar experimentos e transformar estimativas imperfeitas em decisões operacionais.",
    why: "Equipes desperdiçam meses treinando algoritmos sofisticados para perguntas que pediam uma consulta simples ou um teste controlado. Compreender o papel científico de quem modela evita promessas mágicas, alinha expectativas com engenharia e negócio e concentra esforço onde quantificar incerteza muda a decisão.",
    subtopics: [
      {
        id: "dt-papel-da-ciencia-de-dados--tres-perguntas-fundamentais",
        text: "Três famílias de perguntas em dados: descrição (o que ocorreu), previsão (o que tende a ocorrer em casos novos) e inferência causal (o que muda se agirmos de outro modo); confundir previsão com causa leva a intervenções ineficazes",
      },
      {
        id: "dt-papel-da-ciencia-de-dados--ciclo-cientifico-com-dados",
        text: "Ciclo iterativo de modelagem: pergunta de decisão, hipótese mensurável, coleta e auditoria de registros, linha de base simples, diagnóstico de erros e revisão crítica; pular direto para algoritmos esconde falhas na formulação",
      },
      {
        id: "dt-papel-da-ciencia-de-dados--fronteira-com-analise-e-engenharia",
        text: "Fronteiras práticas de atuação: análise investiga indicadores históricos e painéis; engenharia de dados mantém ingestão, armazenamento e contratos de tabelas; ciência de dados formula modelos estatísticos, experimentos e previsões calibradas",
      },
      {
        id: "dt-papel-da-ciencia-de-dados--decisao-sob-incerteza",
        text: "Decisão sob incerteza: todo modelo erra em parte dos casos, portanto o valor nasce de combinar probabilidade estimada com o custo real de acertar ou errar cada ação (como acionar proteção térmica em pomares da Rede Serra Clara)",
      },
      {
        id: "dt-papel-da-ciencia-de-dados--sinal-versus-ruido",
        text: "Separar sinal de ruído: flutuações aleatórias em amostras pequenas parecem padrões convincentes no histórico, mas desaparecem em dados novos quando não há validação fora da amostra",
      },
      {
        id: "dt-papel-da-ciencia-de-dados--evidencia-contra-intuicao",
        text: "Documentar premissas e hipóteses antes de olhar o resultado: anotar que evidência derrubaria sua ideia impede ajustar a explicação depois do fato e evita viés de confirmação",
      },
      {
        id: "dt-papel-da-ciencia-de-dados--limites-eticos-e-escopo",
        text: "Limites do que um modelo pode responder: quando os dados refletem falhas de medição, cobertura incompleta ou decisões humanas enviesadas, nenhum algoritmo corrige sozinho a lacuna da realidade",
      },
    ],
    tools: [
      "Caderno de hipóteses em texto simples (Markdown) para registrar pergunta, dados disponíveis e critério de sucesso",
      "Python 3 (biblioteca padrão) para simulações curtas e conferência rápida de contas",
      "Diagramas simples de fluxo de decisão ligando previsão à ação operacional",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: Rules of Machine Learning (práticas de engenharia e modelagem)",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
        note: "Capítulo 2 apresenta a diferença entre previsão e inferência de forma acessível.",
      },
      {
        kind: "livro-livre",
        title: "UC Berkeley Data 8: Computational and Inferential Thinking",
        url: "https://inferentialthinking.com/chapters/intro.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Google: Machine Learning Crash Course",
        url: "https://developers.google.com/machine-learning/crash-course",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para desafiar o enquadramento inicial de um problema, pedindo contraexemplos de onde previsão não resolve uma pergunta causal. A decisão sobre qual custo operacional pesa mais e quais dados existem de verdade continua sendo sua.",
      prompt:
        "Analise o pedido de negócio abaixo e me ajude a classificar que tipo de investigação ele exige.\n\nContexto: [ex.: Rede Serra Clara quer reduzir perdas por geada em talhões de altitude ou avaliar se uma nova poda aumentou a produção].\nPergunta recebida: [cole a pergunta original, sem dados pessoais].\nDados disponíveis hoje: [liste fontes, período e o que falta medir].\n\nTarefa:\n1. Classifique a pergunta como descritiva, preditiva ou causal e justifique o que mudaria na abordagem em cada caso.\n2. Aponte três premissas ocultas no pedido que precisam ser confirmadas com a operação antes de escrever código.\n3. Indique qual decisão concreta mudaria com a resposta e que tipo de erro custa mais caro.\n\nRegras:\n- Não sugira bibliotecas específicas nem redes neurais.\n- Se a pergunta puder ser resolvida sem aprendizado de máquina, diga isso diretamente.",
    },
    challenge:
      "Escreva um documento de uma página classificando seis pedidos fictícios da Rede Serra Clara (dois descritivos, dois preditivos e dois causais), como estimar a produtividade da safra, testar um novo sensor de umidade e acionar aquecedores antes da madrugada. Para cada pedido, registre qual decisão operacional ele alimenta, qual erro custa mais caro e por que a categoria escolhida é a correta.",
    mastery: [
      "Distingue perguntas descritivas, preditivas e causais em cenários reais e justifica o método compatível com cada uma.",
      "Explica a divisão de responsabilidades entre ciência de dados, análise e engenharia de dados sem sobrepor funções.",
      "Formula uma hipótese testável indicando explicitamente qual evidência a refutaria.",
      "Relaciona a incerteza de uma previsão ao custo concreto da decisão operacional.",
    ],
    selfCheck: [
      {
        question:
          "Um modelo prevê com alta precisão quais talhões terão baixa produtividade na próxima colheita. Isso prova que alterar as variáveis mais correlacionadas aumentará a colheita?",
        answer:
          "Não. Previsão explora associações estatísticas que funcionam enquanto o sistema segue igual, mas correlação não garante efeito causal. Uma variável pode apenas acompanhar o problema (como altitude ou histórico climático) sem ser a causa modificável. Para saber o efeito de uma intervenção, é preciso desenho experimental ou inferência causal.",
      },
      {
        question:
          "Por que registrar o critério de sucesso antes de explorar os dados evita conclusões enganosas?",
        answer:
          "Ao inspecionar muitas combinações de variáveis em um conjunto histórico, padrões surgem por puro acaso. Se o critério de sucesso for definido só depois de ver os resultados, é fácil escolher a métrica ou fatia que confirma uma ideia prévia e fracassar quando o modelo enfrentar dados novos.",
      },
    ],
  }),

  defineTopic("dt-formular-problema-de-ml", {
    summary:
      "Traduzir um objetivo operacional em especificação técnica clara: variável alvo, unidade de previsão, horizonte temporal, entradas disponíveis na hora da decisão e critério objetivo para preferir regra simples a aprendizado de máquina.",
    why: "Um modelo excelente treinado para o alvo errado ou usando informação indisponível no momento da decisão entrega valor zero em produção. Formular o problema antes de modelar economiza semanas de retrabalho e expõe cedo quando uma heurística transparente supera qualquer algoritmo.",
    subtopics: [
      {
        id: "dt-formular-problema-de-ml--variavel-alvo-e-proxy",
        text: "Definir a variável alvo (label) observável e auditável: distinguir o objetivo ideal (evitar perda de safra) do alvo mensurável (temperatura mínima abaixo de 0 grau Celsius na madrugada seguinte) e mapear o risco de um alvo substituto (proxy) desalinhado",
      },
      {
        id: "dt-formular-problema-de-ml--unidade-de-previsao",
        text: "Unidade de previsão (grão do exemplo): cada linha representa um talhão por noite, uma estação por hora ou um lote por semana; escolher a unidade errada impede ligar o escore do modelo à ação operacional",
      },
      {
        id: "dt-formular-problema-de-ml--horizonte-e-antecedencia",
        text: "Horizonte de previsão e tempo de reação: prever geada com 15 minutos de antecedência não dá tempo de mobilizar equipes; o corte de entrada precisa respeitar a antecedência mínima exigida pela operação",
      },
      {
        id: "dt-formular-problema-de-ml--disponibilidade-das-entradas",
        text: "Auditoria de disponibilidade no instante da inferência: toda variável candidata a entrada precisa existir, estar limpa e ter chegado antes do momento em que o modelo precisa responder",
      },
      {
        id: "dt-formular-problema-de-ml--tipo-de-tarefa-de-ml",
        text: "Escolher a formulação matemática: regressão (valor numérico contínuo), classificação binária ou multiclasse (categorias ou probabilidades), ranqueamento (ordem de prioridade) ou detecção de anomalias",
      },
      {
        id: "dt-formular-problema-de-ml--metrica-offline-e-custo",
        text: "Alinhar métrica de avaliação ao custo assimétrico: falso negativo (não avisar geada real) e falso positivo (alarme falso) raramente têm o mesmo peso financeiro ou operacional",
      },
      {
        id: "dt-formular-problema-de-ml--quando-nao-usar-ml",
        text: "Quando não usar aprendizado de máquina (ML, Machine Learning): poucos exemplos rotulados, regras determinísticas claras, custo de erro catastrófico sem supervisão ou processo estável onde uma tabela de limiares já atinge a meta",
      },
      {
        id: "dt-formular-problema-de-ml--linha-de-base-como-contrato",
        text: "Definir a régua mínima de aprovação: qualquer modelo só justifica complexidade adicional se superar uma regra simples e uma linha de base trivial por margem relevante no conjunto de validação",
      },
    ],
    tools: [
      "Ficha de especificação de problema preditivo (canvas em Markdown)",
      "Dicionário de dados com carimbo de tempo de disponibilidade de cada coluna",
      "Planilha ou script curto de matriz de custos para estimar impacto de falsos alarmes e omissões",
    ],
    resources: [
      {
        kind: "curso",
        title: "Google: Machine Learning Crash Course — Introdução à formulação",
        url: "https://developers.google.com/machine-learning/crash-course",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Introduction to Machine Learning Problem Framing",
        url: "https://developers.google.com/machine-learning/problem-framing",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Rules of Machine Learning (Regras 1 a 15)",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: User Guide (visão geral das famílias de tarefas)",
        url: "https://scikit-learn.org/stable/user_guide.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como revisora crítica da sua ficha de formulação, pedindo que ela procure variáveis indisponíveis no momento da previsão ou metas vagas. Nunca deixe a IA inventar a regra de negócio ou o prazo de resposta da equipe de campo.",
      prompt:
        "Revise a especificação de problema preditivo abaixo em busca de falhas estruturais.\n\nObjetivo operacional: [descreva a ação que será tomada com a previsão].\nUnidade de previsão: [ex.: talhão da Rede Serra Clara às 18h de cada dia].\nAlvo proposto: [como será medido o acerto].\nEntradas planejadas: [liste colunas e quando ficam prontas].\nRegra simples atual: [como a equipe decide hoje].\n\nEntregue:\n1. Quais entradas correm risco de não existir no instante da decisão.\n2. Se o alvo é observável sem ambiguidade ou se depende de rótulo atrasado.\n3. Duas formulações alternativas (ex.: regressão versus classificação) comparando prós e contras.\n4. Uma lista de verificação objetiva dizendo quando abortar o projeto de ML e ficar na regra simples.\n\nNão inclua dados pessoais no exemplo.",
    },
    challenge:
      "Redija uma ficha completa de formulação para o alerta de geada da Rede Serra Clara às 18h, decidindo se cada talhão deve acionar proteção térmica para a madrugada seguinte. Defina unidade de previsão, alvo exato, horizonte de 12 horas, cinco variáveis disponíveis até 18h, duas variáveis proibidas por chegarem tarde demais, custos relativos de falso positivo e falso negativo e uma regra heurística que servirá de régua mínima.",
    mastery: [
      "Especifica alvo, unidade de previsão, horizonte e instante de corte para qualquer problema tabular.",
      "Detecta entradas indisponíveis no momento da inferência antes de montar a base de treino.",
      "Justifica a escolha entre regressão, classificação e ranqueamento a partir da ação operacional.",
      "Argumenta tecnicamente quando uma heurística simples é preferível a um modelo de ML.",
    ],
    selfCheck: [
      {
        question:
          "Você precisa prever às 18h se haverá geada na madrugada. Incluir a temperatura média daquela madrugada como variável de entrada melhora o treino, mas o que acontece em produção?",
        answer:
          "O modelo quebra completamente em produção, porque às 18h a temperatura média da madrugada seguinte ainda não aconteceu. Isso configura um vazamento temporal: o desempenho no histórico parece excelente apenas porque o modelo consultou informação do futuro.",
      },
      {
        question:
          "Se uma regra simples baseada em temperatura às 18h e umidade relativa já acerta quase todos os alertas exigidos pela operação, por que manter a regra antes de treinar um modelo complexo?",
        answer:
          "Porque uma regra simples custa pouco para implementar, não precisa de infraestrutura de retreino, é transparente para a equipe de campo e fornece uma linha de base medida. Só faz sentido introduzir ML quando o ganho adicional em dados de validação compensar o custo de manutenção e risco operacional.",
      },
    ],
  }),

  defineTopic("dt-python-cientifico-do-zero", {
    summary:
      "Dominar as estruturas nativas do Python voltadas a cálculo e modelagem — listas, dicionários, tuplas, compreensões, funções puras, `math`, `statistics` e precisão de ponto flutuante IEEE 754 — antes de depender de bibliotecas externas.",
    why: "Muitos erros silenciosos em ciência de dados nascem de mutação acidental de listas, comparações diretas entre números decimais em ponto flutuante ou funções cheias de efeitos colaterais. Escrever lógica numérica limpa em Python puro torna qualquer depuração posterior em NumPy ou PyTorch muito mais rápida.",
    subtopics: [
      {
        id: "dt-python-cientifico-do-zero--estruturas-para-dados",
        text: "Escolher coleções pelo padrão de acesso: `list` para sequências ordenadas de observações, `tuple` para registros imutáveis (como coordenadas de estação), `dict` para buscas rápidas por chave e `set` para categorias únicas e testes de pertinência",
      },
      {
        id: "dt-python-cientifico-do-zero--compreensoes-e-legibilidade",
        text: "List, dict e set comprehensions para transformar e filtrar séries numéricas de forma concisa; saber parar e usar laço explícito quando houver múltiplos filtros ou lógica aninhada difícil de ler",
      },
      {
        id: "dt-python-cientifico-do-zero--funcoes-puras-e-mutacao",
        text: "Funções puras em cálculo científico: receber dados de entrada e devolver novo resultado sem alterar listas ou dicionários originais; cópia rasa versus cópia profunda (`copy.deepcopy`) para evitar contaminação entre experimentos",
      },
      {
        id: "dt-python-cientifico-do-zero--ponto-flutuante-ieee754",
        text: "Aritmética de ponto flutuante IEEE 754: por que `0.1 + 0.2 != 0.3` em binário, erro de arredondamento acumulado em somas longas e uso de `math.isclose` em vez de `==` para comparar resultados numéricos",
      },
      {
        id: "dt-python-cientifico-do-zero--nan-inf-e-excecoes",
        text: "Valores especiais `float('nan')` e `float('inf')`: `nan != nan` quebra verificações simples; usar `math.isnan` e `math.isfinite` para barrar leituras corrompidas antes de calcular médias",
      },
      {
        id: "dt-python-cientifico-do-zero--modulo-math-e-fsum",
        text: "Biblioteca padrão `math`: logaritmos (`log`, `log1p`), exponenciais (`exp`), raízes, estabilidade numérica com `math.fsum` em somas de escalas muito diferentes e risco de estouro (`OverflowError`)",
      },
      {
        id: "dt-python-cientifico-do-zero--modulo-statistics",
        text: "Biblioteca padrão `statistics`: diferença entre `mean`, `median`, `pstdev` (populacional) e `stdev` (amostral com denominador `n - 1`), `quantiles` e `StatisticsError` em listas vazias ou com um elemento",
      },
      {
        id: "dt-python-cientifico-do-zero--tipagem-e-assercoes",
        text: "Anotações de tipo (`list[float]`, `dict[str, float]`) e verificações explícitas de pré-condições (`ValueError` em listas de tamanhos distintos) para falhar cedo em vez de produzir métricas silenciosamente erradas",
      },
    ],
    tools: [
      "Interpretador Python 3 e REPL interativo",
      "Módulos da biblioteca padrão: `math`, `statistics`, `decimal`, `copy`",
      "Formatador e linter (Ruff ou Biome/editor) com checagem de tipos simples",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python Docs: Tutorial Oficial de Python 3",
        url: "https://docs.python.org/3/tutorial/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python Docs: Floating-Point Arithmetic: Issues and Limitations",
        url: "https://docs.python.org/3/tutorial/floatingpoint.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python Docs: módulo `statistics` (estatística na biblioteca padrão)",
        url: "https://docs.python.org/3/library/statistics.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python Docs: módulo `math` (funções matemáticas)",
        url: "https://docs.python.org/3/library/math.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva suas funções matemáticas puras primeiro e use a IA para gerar casos de borda que quebram implementações ingênuas (lista vazia, valores `nan`, escalas extremas, mutação de entrada). Rode todos os casos no interpretador para confirmar.",
      prompt:
        "Revise a função numérica em Python puro abaixo procurando defeitos silenciosos.\n\nCódigo:\n```python\n[cole sua função sem dados pessoais]\n```\n\nTarefa:\n1. Aponte qualquer mutação involuntária dos argumentos recebidos.\n2. Liste 6 casos de borda (ex.: lista vazia, um único valor, `nan`, números muito grandes ou pequenos, empate, soma com erro de ponto flutuante) e preveja o que o código atual faz em cada um.\n3. Sugira apenas ajustes usando a biblioteca padrão do Python (`math`, `statistics`), sem importar NumPy ou pandas.\n4. Escreva asserções com `math.isclose` para validar o comportamento corrigido.",
    },
    challenge:
      "Implemente em Python puro (apenas `math` e `statistics`) um módulo de resumo climático para leituras horárias de uma estação da Rede Serra Clara: média robusta descartando `nan` e valores fora de `[-20, 60]`, mediana, desvio padrão amostral, amplitude térmica e função `normalizar_min_max` que não modifica a lista original e trata corretamente o caso em que todos os valores são iguais. Escreva testes unitários simples cobrindo todos os casos de borda.",
    mastery: [
      "Explica por que comparações diretas `==` falham em números `float` e usa `math.isclose` corretamente.",
      "Escreve funções puras de cálculo que validam entradas vazias, tamanhos incompatíveis e valores não finitos.",
      "Escolhe entre `stdev` e `pstdev` conforme o contexto amostral ou populacional.",
      "Evita mutação acidental ao transformar listas e dicionários em etapas de preparação de dados.",
    ],
    selfCheck: [
      {
        question:
          "Por que verificar `valor == float('nan')` sempre retorna `False` em Python, e qual é a forma correta de filtrar `nan`?",
        answer:
          "Pelo padrão IEEE 754, `NaN` (Not a Number) não é igual a nenhum valor, nem a si mesmo. Por isso `x == float('nan')` é sempre falso e `x in [float('nan')]` também pode enganar. A forma correta é usar `math.isnan(valor)` ou filtrar por `math.isfinite(valor)`, que descarta tanto `nan` quanto infinitos positivos e negativos.",
      },
      {
        question:
          "Qual é a diferença prática entre `statistics.stdev(xs)` e `statistics.pstdev(xs)`?",
        answer:
          "`stdev` calcula o desvio padrão amostral dividindo a soma dos quadrados por `n - 1` (correção de Bessel) e exige pelo menos dois elementos; é usado quando `xs` é uma amostra de uma população maior. `pstdev` divide por `n` e é usado quando `xs` representa a população completa de interesse.",
      },
    ],
  }),

  defineTopic("dt-arquivos-e-tabelas-em-python", {
    summary:
      "Ler, auditar, limpar e agregar arquivos tabulares (CSV e JSONL) usando apenas a biblioteca padrão do Python — `csv.DictReader`, `pathlib`, `collections` e `datetime` — para entender cada etapa de preparo antes de adotar DataFrames.",
    why: "Bibliotecas tabulares escondem decisões automáticas de inferência de tipos, codificação de texto e tratamento de vazios que geram falhas silenciosas. Manipular tabelas primeiro em Python puro cria senso crítico sobre vírgula decimal, datas malformadas e registros duplicados.",
    subtopics: [
      {
        id: "dt-arquivos-e-tabelas-em-python--leitura-com-dictreader",
        text: "Leitura estruturada com `csv.DictReader` e `newline=''`: acessar colunas pelo nome do cabeçalho, especificar `encoding='utf-8'` e `delimiter` explícito (vírgula ou ponto e vírgula) para evitar quebrar arquivos exportados em português",
      },
      {
        id: "dt-arquivos-e-tabelas-em-python--tudo-chega-como-string",
        text: "Conversão explícita de tipos: no CSV todo campo chega como `str`; comparar `'9.5' > '12.0'` em texto retorna verdadeiro e engana filtros se a conversão para `float`, `int` ou `date` não for feita na entrada",
      },
      {
        id: "dt-arquivos-e-tabelas-em-python--virgula-decimal-e-vazios",
        text: "Sinais de sujeira reais em arquivos: vírgula decimal (`'12,4'`), espaços extras (`' 12.4 '`), marcadores de ausência (`''`, `'NA'`, `'-999'`) e linhas truncadas; padronizar em uma função de limpeza que contabiliza cada rejeição",
      },
      {
        id: "dt-arquivos-e-tabelas-em-python--datas-com-datetime",
        text: "Interpretar datas e horários com `datetime.fromisoformat` e `datetime.strptime`: rejeitar formatos ambíguos (dia/mês invertidos) e manter ordenação cronológica em ISO 8601 (`YYYY-MM-DD`)",
      },
      {
        id: "dt-arquivos-e-tabelas-em-python--agregacoes-com-collections",
        text: "Agrupar e resumir por entidade usando `collections.defaultdict` e `Counter`: calcular médias, mínimos, contagens de falhas por talhão e frequências de categorias sem varrer a tabela várias vezes",
      },
      {
        id: "dt-arquivos-e-tabelas-em-python--deteccao-de-duplicatas",
        text: "Identificar chaves duplicadas e lacunas temporais: rastrear `(estacao_id, data_hora)` com `set` e decidir explicitamente se mantém a última leitura válida ou descarta conflitos",
      },
      {
        id: "dt-arquivos-e-tabelas-em-python--montar-matriz-de-atributos",
        text: "Transformar registros limpos em estrutura pronta para modelagem: separar lista de dicionários de atributos (`X`) e lista de alvos (`y`) preservando o alinhamento exato entre índices",
      },
      {
        id: "dt-arquivos-e-tabelas-em-python--escrita-e-pathlib",
        text: "Manipular caminhos de forma portátil com `pathlib.Path` e gravar tabelas tratadas com `csv.DictWriter`, mantendo cabeçalho fixo e relatório resumido de linhas lidas, limpas e descartadas",
      },
    ],
    tools: [
      "Módulos `csv`, `json`, `pathlib`, `datetime` e `collections` do Python 3",
      "Editor de texto ou terminal (`head`, `wc -l`) para inspecionar delimitador e codificação antes de abrir o arquivo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python Docs: módulo `csv` (leitura e escrita de arquivos CSV)",
        url: "https://docs.python.org/3/library/csv.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "UC Berkeley Data 8: Computational and Inferential Thinking (Tabelas e Dados)",
        url: "https://inferentialthinking.com/chapters/intro.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python Docs: módulo `collections` (`defaultdict` e `Counter`)",
        url: "https://docs.python.org/3/library/collections.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python Docs: módulo `pathlib` (caminhos orientados a objetos)",
        url: "https://docs.python.org/3/library/pathlib.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Inspecione as primeiras linhas do arquivo você mesmo antes de pedir ajuda. Use a IA para sugerir casos de sujeira de formato que seu parser ainda não trata, mas confira o código rodando sobre um CSV sintético com erros propositais.",
      prompt:
        "Analise o script em Python puro abaixo que lê e limpa um arquivo CSV de sensores climáticos.\n\nAmostra sintética de 5 linhas do CSV (sem dados pessoais):\n[cole cabeçalho e 4 linhas]\n\nCódigo:\n```python\n[cole o parser com csv.DictReader]\n```\n\nTarefa:\n1. Identifique riscos de conversão silenciosa (texto comparado como número, vírgula decimal, marcador `-999`, campos vazios ou colunas faltando).\n2. Verifique se o agrupamento por chave evita duplicar registros.\n3. Proponha um resumo de auditoria (linhas lidas, válidas e motivos de descarte) usando apenas a biblioteca padrão do Python.",
    },
    challenge:
      "Crie um arquivo CSV sintético com 30 leituras de três estações da Rede Serra Clara contendo deliberadamente: duas linhas com vírgula decimal, duas com campo vazio, uma com valor sentinela `-999`, uma data inválida e uma chave `(estacao, data)` duplicada. Escreva um script em Python puro usando `csv.DictReader` e `defaultdict` que limpe os dados, gere um novo CSV padronizado e imprima o relatório exato de descartes por motivo e a temperatura mínima por estação.",
    mastery: [
      "Lê arquivos CSV com `csv.DictReader` definindo codificação, delimitador e `newline=''` corretamente.",
      "Converte campos numéricos e datas de forma defensiva, registrando e contabilizando registros inválidos.",
      "Agrega estatísticas por entidade usando `defaultdict` e `Counter` sem bibliotecas externas.",
      "Produz pares alinhados de atributos e alvo prontos para uma linha de base em Python puro.",
    ],
    selfCheck: [
      {
        question:
          "Por que filtrar `linha['temp'] < '2.0'` diretamente sobre o dicionário retornado pelo `csv.DictReader` produz resultados errados?",
        answer:
          "Porque `csv.DictReader` entrega todos os valores como texto (`str`). Em ordem lexicográfica, `'10.5' < '2.0'` é verdadeiro porque o caractere `'1'` vem antes de `'2'`, e números negativos ou espaços extras distorcem ainda mais a comparação. É obrigatório converter para `float` antes de comparar.",
      },
      {
        question:
          "Por que a documentação do módulo `csv` recomenda abrir arquivos com `newline=''`?",
        answer:
          "O módulo `csv` controla a própria tradução de quebras de linha para suportar campos entre aspas que contenham quebras internas. Sem `newline=''`, especialmente no Windows, a camada de arquivo do Python traduz fins de linha antes do módulo `csv`, podendo gerar linhas em branco extras na escrita ou quebrar campos multilinha na leitura.",
      },
    ],
  }),

  defineTopic("dt-ambiente-cadernos-e-reprodutibilidade", {
    summary:
      "Montar um ambiente de experimentos que qualquer pessoa consiga repetir com os mesmos números: ambientes virtuais (`venv`), dependências fixadas, sementes aleatórias controladas, Git para código e disciplina de execução limpa em cadernos Jupyter.",
    why: "Um resultado que só funciona na máquina do autor, ou muda a cada execução por falta de semente fixa ou células rodadas fora de ordem, não serve como evidência científica nem como base para produção. Reprodutibilidade é o pré-requisito mínimo para comparar dois modelos com honestidade.",
    subtopics: [
      {
        id: "dt-ambiente-cadernos-e-reprodutibilidade--ambientes-virtuais-venv",
        text: "Isolamento com `python -m venv .venv`: separar pacotes de cada projeto para evitar que uma atualização quebre experimentos antigos; no PowerShell do Windows, a ativação usa `.venv\\Scripts\\Activate.ps1` (enquanto no Linux/macOS usa `source .venv/bin/activate`)",
      },
      {
        id: "dt-ambiente-cadernos-e-reprodutibilidade--fixar-dependencias",
        text: "Fixar versões de bibliotecas (`requirements.txt` ou `pyproject.toml` com arquivo de trava): registrar exatamente qual versão gerou as métricas para evitar mudanças silenciosas de padrões de algoritmos",
      },
      {
        id: "dt-ambiente-cadernos-e-reprodutibilidade--sementes-aleatorias",
        text: "Controle de aleatoriedade com sementes (`random.seed(42)` ou geradores locais `random.Random(42)`): preferir instâncias locais de gerador em vez de estado global para que uma função não altere a sequência sorteada por outra",
      },
      {
        id: "dt-ambiente-cadernos-e-reprodutibilidade--armadilhas-de-cadernos",
        text: "Estado oculto em cadernos Jupyter: rodar células fora de ordem ou apagar uma célula que definiu uma variável cria resultados impossíveis de repetir; regra obrigatória antes de encerrar: reiniciar o kernel e executar tudo de cima a baixo (`Restart & Run All`)",
      },
      {
        id: "dt-ambiente-cadernos-e-reprodutibilidade--caderno-versus-modulo",
        text: "Separar exploração de código reutilizável: manter o caderno curto para narrar gráficos e decisões, e extrair funções de limpeza, métricas e modelos para arquivos `.py` importados e testáveis",
      },
      {
        id: "dt-ambiente-cadernos-e-reprodutibilidade--git-para-experimentos",
        text: "Versionamento com Git em projetos de ciência de dados: commits pequenos com mensagem clara, `.gitignore` barrando `.venv/`, caches e arquivos de dados pesados ou sensíveis, e limpeza de saídas grandes em cadernos antes de versionar",
      },
      {
        id: "dt-ambiente-cadernos-e-reprodutibilidade--estrutura-de-pastas",
        text: "Organização mínima de repositório científico: pastas distintas para dados brutos somente leitura (`data/raw`), dados tratados (`data/processed`), código (`src/`), cadernos (`notebooks/`) e relatórios (`reports/`)",
      },
      {
        id: "dt-ambiente-cadernos-e-reprodutibilidade--conferencia-de-reproducao",
        text: "Teste de reprodução limpa: clonar ou abrir em pasta nova, recriar o ambiente virtual, executar o script principal e confirmar que a métrica final reproduz o número registrado",
      },
    ],
    tools: [
      "`venv` e `pip` (ou `uv`) para isolamento e trava de dependências",
      "Git e arquivo `.gitignore` para controle de versão limpo",
      "JupyterLab ou VS Code Notebooks com disciplina de reinício de kernel",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python Docs: `venv` — Criação de ambientes virtuais",
        url: "https://docs.python.org/3/library/venv.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python Docs: módulo `random` (geradores pseudoaleatórios e sementes)",
        url: "https://docs.python.org/3/library/random.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Jupyter: Documentação Oficial",
        url: "https://jupyter.org/documentation",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Pro Git (2ª edição, em português)",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar seu `.gitignore`, estruturar um `README.md` com passos de reprodução e detectar fontes ocultas de não determinismo no código. Execute os comandos você mesmo em um diretório limpo para provar que funcionam.",
      prompt:
        "Revise a estrutura de repositório e o roteiro de execução abaixo para verificar se outro cientista de dados conseguiria reproduzir o experimento do zero.\n\nÁrvore de arquivos:\n[cole a lista de pastas e arquivos, sem caminhos pessoais da máquina]\n\nPassos de execução no README:\n[cole os comandos atuais]\n\nTarefa:\n1. Aponte onde pode haver estado oculto, caminho absoluto quebrado ou dependência não fixada.\n2. Indique o que falta no `.gitignore` para impedir envio acidental de `.venv`, dados brutos ou caches.\n3. Sugira um comando único de verificação que confirme a mesma métrica ao rodar duas vezes seguidas com semente fixa.",
    },
    challenge:
      "Monte um mini-repositório reproduzível para a Rede Serra Clara com `data/raw/`, `src/resumo.py`, `notebooks/exploracao.ipynb`, `.gitignore` e `README.md`. Crie um ambiente virtual, fixe as dependências, use `random.Random(2026)` para sortear uma amostra reproduzível, extraia a lógica para `src/resumo.py` e comprove que reiniciar o kernel e rodar todas as células (ou executar o script duas vezes) gera saída idêntica.",
    mastery: [
      "Cria e ativa ambientes virtuais isolados e registra versões exatas de dependências.",
      "Garante determinismo em sorteios usando instâncias locais de `random.Random` com semente explícita.",
      "Mantém cadernos Jupyter limpos, executáveis de cima a baixo após reiniciar o kernel, com lógica principal em módulos `.py`.",
      "Configura `.gitignore` e estrutura de pastas separando dados brutos somente leitura de código versionado.",
    ],
    selfCheck: [
      {
        question:
          "Por que um caderno Jupyter que rodou sem erro durante a tarde pode falhar na manhã seguinte após reiniciar o kernel?",
        answer:
          "Durante a exploração interativa, células são editadas, executadas fora de ordem ou apagadas, mas variáveis antigas continuam vivas na memória do kernel. Ao reiniciar o kernel, esse estado oculto desaparece e o caderno quebra porque dependia de algo que não existe mais no código visível.",
      },
      {
        question:
          "Qual a vantagem de usar `rng = random.Random(42)` em vez de chamar `random.seed(42)` globalmente?",
        answer:
          "Um gerador local isola o fluxo de números aleatórios daquela função ou experimento. Se outra parte do programa ou uma biblioteca também sortear números usando o módulo `random` global, ela não altera a sequência do seu experimento, mantendo a reprodutibilidade intacta.",
      },
    ],
  }),

  defineTopic("dt-primeira-linha-de-base", {
    summary:
      "Construir e medir preditores triviais e regras heurísticas em Python puro antes de treinar qualquer algoritmo de aprendizado de máquina, estabelecendo a régua mínima que todo modelo futuro precisa superar.",
    why: "Sem uma linha de base medida no mesmo conjunto de avaliação, um número isolado como 85 por cento de acurácia não diz nada: se o evento raro ocorre em apenas 10 por cento das noites, prever sempre 'sem geada' já entrega 90 por cento de acurácia com zero utilidade. A linha de base protege contra ilusão de progresso.",
    subtopics: [
      {
        id: "dt-primeira-linha-de-base--o-que-e-linha-de-base",
        text: "Papel da linha de base (baseline): referência simples, rápida, barata e auditável que mede quanto do problema já é resolvido sem modelagem complexa e serve de piso mínimo para justificar qualquer algoritmo posterior",
      },
      {
        id: "dt-primeira-linha-de-base--baselines-de-regressao",
        text: "Linhas de base para regressão em Python puro: prever sempre a média do treino (minimiza erro quadrático médio) ou a mediana do treino (minimiza erro absoluto médio e resiste melhor a valores extremos)",
      },
      {
        id: "dt-primeira-linha-de-base--baselines-de-classificacao",
        text: "Linhas de base para classificação: prever sempre a classe majoritária do treino ou sortear respeitando a proporção observada (estratificada); expõe imediatamente a armadilha da acurácia em eventos raros",
      },
      {
        id: "dt-primeira-linha-de-base--baseline-temporal-ingenua",
        text: "Linha de base para dados ordenados no tempo: persistência (prever para hoje o valor observado ontem) ou média móvel curta; em séries climáticas, essa regra simples costuma ser difícil de bater",
      },
      {
        id: "dt-primeira-linha-de-base--regra-heuristica-de-dominio",
        text: "Segunda régua — heurística de domínio: codificar a regra que o especialista já usa (por exemplo, acionar alerta na Rede Serra Clara se a temperatura às 18h ficar abaixo de 6 graus Celsius com céu limpo) para medir o valor real do ML acima da operação atual",
      },
      {
        id: "dt-primeira-linha-de-base--parametro-so-do-treino",
        text: "Regra inegociável da avaliação justa: mesmo a média, a mediana ou o limiar da heurística são calculados exclusivamente sobre a fatia de treino e aplicados sem ajuste na fatia de validação",
      },
      {
        id: "dt-primeira-linha-de-base--tabela-comparativa-de-experimentos",
        text: "Registrar comparações em tabela limpa: nome da regra, métrica principal, métrica secundária, taxa de falsos alarmes e custo estimado; comparar sempre sobre exatamente o mesmo conjunto de avaliação",
      },
      {
        id: "dt-primeira-linha-de-base--sinal-de-alerta-quando-ml-perde",
        text: "O que fazer quando um algoritmo complexo perde para a linha de base: revisar bugs de alinhamento, vazamento invertido, escala de atributos ou ruído no alvo antes de aumentar a complexidade",
      },
    ],
    tools: [
      "Python 3 puro (`statistics`, `collections`) para implementar preditores triviais e heurísticas",
      "Tabela de comparação de experimentos em Markdown ou CSV",
      "`DummyClassifier` e `DummyRegressor` do scikit-learn como referência conceitual",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Metrics and scoring (avaliação e comparação de estimadores)",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Rules of Machine Learning (Regra 4: mantenha o primeiro modelo simples)",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: `DummyClassifier` (referência de linhas de base de classificação)",
        url: "https://scikit-learn.org/stable/modules/generated/sklearn.dummy.DummyClassifier.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: `DummyRegressor` (referência de linhas de base de regressão)",
        url: "https://scikit-learn.org/stable/modules/generated/sklearn.dummy.DummyRegressor.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Implemente a linha de base trivial e a heurística de domínio em Python puro antes de consultar a IA. Use-a apenas para auditar se há vazamento na escolha do limiar ou para sugerir uma terceira heurística simples que torne a régua ainda mais honesta.",
      prompt:
        "Audite as três linhas de base que implementei em Python puro para um problema preditivo.\n\nProblema: [ex.: prever geada na madrugada na Rede Serra Clara ou prever produtividade em kg/ha].\nComo dividi treino e validação: [descreva o critério de divisão].\nCódigo das linhas de base e métricas obtidas:\n```python\n[cole o código sem dados pessoais]\n```\n\nTarefa:\n1. Verifique se algum parâmetro (média, mediana, limiar ou classe majoritária) usou dados da validação por engano.\n2. Diga qual métrica está sendo otimizada por cada linha de base e onde ela pode enganar.\n3. Proponha uma heurística de domínio simples adicional para endurecer a régua antes de qualquer algoritmo de ML.",
    },
    challenge:
      "Com um conjunto sintético de 60 noites de outono/inverno da Rede Serra Clara (primeiras 40 noites como treino, últimas 20 como validação), implemente em Python puro três preditores de alerta de geada: classe majoritária, persistência (repetir se houve geada na noite anterior) e heurística baseada na temperatura às 18h (limiar escolhido apenas no treino). Compare acertos, falsos alarmes e geadas perdidas na validação e escreva em um parágrafo qual régua o futuro modelo terá de vencer.",
    mastery: [
      "Implementa linhas de base de média, mediana, classe majoritária e persistência em Python puro.",
      "Calcula parâmetros da linha de base apenas no conjunto de treino antes de avaliar na validação.",
      "Constrói uma heurística de domínio transparente como segunda régua de comparação.",
      "Interpreta quando uma acurácia aparentemente alta apenas reflete o desbalanceamento da classe majoritária.",
    ],
    selfCheck: [
      {
        question:
          "Em um problema de regressão avaliado por erro absoluto médio (MAE), qual preditor constante sobre o treino entrega o menor erro: a média ou a mediana?",
        answer:
          "A mediana. Matematicamente, a mediana minimiza a soma das distâncias absolutas (erro L1 / MAE), enquanto a média minimiza a soma dos erros ao quadrado (erro L2 / MSE). Quando há valores extremos na distribuição, a mediana costuma gerar uma linha de base muito mais estável sob MAE.",
      },
      {
        question:
          "Por que testar dezenas de limiares para uma regra heurística diretamente no conjunto de validação invalida a linha de base?",
        answer:
          "Porque escolher o limiar que maximizou o acerto na validação transforma a validação em treino disfarçado. O desempenho medido fica artificialmente otimista e deixa de refletir como a regra se comportará em noites futuras inéditas.",
      },
    ],
  }),
];
