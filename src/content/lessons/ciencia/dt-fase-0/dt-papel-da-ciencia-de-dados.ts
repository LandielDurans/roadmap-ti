import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-papel-da-ciencia-de-dados",
  opening:
    "Na Rede Serra Clara, uma cooperativa fictícia de pomares de altitude com estações agroclimáticas, três pedidos chegam na mesma manhã: saber quantas noites tiveram geada no inverno passado, avisar às 18h quais talhões correm risco na madrugada seguinte e descobrir se uma nova poda aumentou de fato a colheita. Tratar os três pedidos com o mesmo método desperdiça meses e pode gerar decisões piores do que não usar dados.",
  goal: "No fim você classifica perguntas entre descrição, previsão e inferência causal, separa o papel da ciência de dados dos de análise e engenharia, calcula o risco esperado de uma decisão sob incerteza e escreve funções em Python puro para priorizar ações em talhões.",
  chapters: [
    {
      id: "tres-perguntas-em-dados",
      title: "Descrição, previsão e causa: três perguntas distintas",
      covers: ["dt-papel-da-ciencia-de-dados--tres-perguntas-fundamentais"],
      blocks: [
        {
          k: "texto",
          text: "Antes de abrir um editor de código ou escolher um algoritmo, a primeira tarefa em ciência de dados é identificar qual família de pergunta está sobre a mesa. Boa parte dos problemas práticos com dados cai em uma de três categorias: descrição, previsão ou inferência causal. Cada categoria exige ferramentas, validações e cuidados completamente diferentes.",
        },
        {
          k: "tabela",
          caption: "Três famílias de perguntas na Rede Serra Clara",
          head: ["Família", "Pergunta típica", "O que valida a resposta"],
          rows: [
            [
              "Descrição",
              "Qual foi a temperatura mínima média por talhão em julho passado?",
              "Conferência dos registros históricos e da fórmula de agregação.",
            ],
            [
              "Previsão",
              "Qual a chance de o talhão T-04 cair abaixo de 0 grau na madrugada de hoje?",
              "Desempenho medido em noites novas que o modelo nunca viu.",
            ],
            [
              "Inferência causal",
              "Trocar o espaçamento da poda aumentou os quilos colhidos por hectare?",
              "Experimento controlado ou desenho causal que isole fatores de confusão.",
            ],
          ],
        },
        {
          k: "texto",
          text: "Confundir previsão com causa é um erro caro. Suponha que um modelo preditivo acerte com alta precisão quais talhões terão produtividade baixa na próxima colheita, apoiado em variáveis como altitude, inclinação do terreno e frequência de acionamento de aquecedores. Acionar aquecedores aparece associado a safras menores porque eles são ligados justamente nas noites mais severas. Desligar os aquecedores não aumentaria a colheita; pelo contrário, destruiria os frutos.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Associação útil para prever não prova efeito de uma intervenção",
          text: "Modelos preditivos exploram correlações que permanecem estáveis enquanto o processo continua igual. Quando a equipe muda o processo (nova poda, novo irrigador, nova política de alerta), a pergunta passa a ser causal e pede sorteio controlado ou estratégia causal explícita.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "dt01-familia-pergunta",
            title: "Qual família responde cada pedido?",
            level: "aquecimento",
            prompt:
              "Quatro pedidos chegaram à equipe técnica da Rede Serra Clara. Associe cada pedido à abordagem adequada.",
            pairs: [
              {
                left: "Listar os cinco talhões com maior volume de chuva registrado no trimestre encerrado",
                right: "Descrição",
              },
              {
                left: "Estimar às 18h a probabilidade de geada em cada estação na madrugada seguinte",
                right: "Previsão",
              },
              {
                left: "Medir se a cobertura com tela reduziu as perdas de florada em relação a talhões sem tela",
                right: "Inferência causal",
              },
              {
                left: "Garantir que as leituras de 12 sensores cheguem sem lacunas ao repositório diário",
                right: "Engenharia de dados",
              },
            ],
            hints: [
              "Resumo do passado já observado é descrição; estimar um evento futuro desconhecido é previsão.",
              "Avaliar o efeito de uma mudança deliberada (instalar tela) exige inferência causal.",
            ],
            explain:
              "Separar o tipo de pergunta no primeiro dia impede gastar semanas treinando modelos complexos para um resumo histórico ou usar correlações de previsão para recomendar intervenções no campo.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt01-previsao-vs-causa",
            title: "O modelo acertou, mas a intervenção falhou",
            level: "aquecimento",
            prompt:
              "Um modelo prevê bem quais talhões da Serra Clara terão mais frutos danificados, e a variável com maior peso é o número de horas de aquecedor ligado no mês. Um gestor propõe reduzir o uso de aquecedores para melhorar a safra. Qual é a falha nesse raciocínio?",
            options: [
              {
                text: "O modelo captou uma associação com noites frias, não o efeito causal de desligar o aquecedor.",
                correct: true,
                feedback:
                  "Exato. O aquecedor é ligado como resposta ao frio intenso. A correlação serve para prever dano, mas desligar a proteção piora a perda real.",
              },
              {
                text: "Faltou coletar mais dez anos de histórico para que a correlação se torne uma relação causal.",
                correct: false,
                feedback:
                  "Aumentar o tamanho da amostra não transforma associação em causalidade quando existe um fator comum (o frio extremo) atuando nos dois lados.",
              },
              {
                text: "Variáveis numéricas de tempo de uso não podem entrar em modelos preditivos agrícolas.",
                correct: false,
                feedback:
                  "Horas de uso podem entrar em previsões se já estiverem disponíveis no instante da estimativa. O problema é interpretar peso preditivo como alavanca de intervenção.",
              },
              {
                text: "Apenas redes neurais profundas conseguem separar variáveis de controle de variáveis de clima.",
                correct: false,
                feedback:
                  "Nenhum algoritmo supervisionado puro descobre causalidade sozinho sem desenho experimental ou hipóteses causais sobre o mecanismo dos dados.",
              },
            ],
            hints: [
              "Pergunte o que faz o aquecedor ser ligado e o que realmente danifica o pomar.",
            ],
            explain:
              "Esse é o exemplo clássico de variável confundidora: o frio extremo causa tanto o acionamento do aquecedor quanto a perda de frutos. Prever bem não autoriza intervir diretamente sobre o preditor.",
          },
        },
      ],
    },
    {
      id: "ciclo-cientifico-com-dados",
      title: "O ciclo científico com dados",
      covers: ["dt-papel-da-ciencia-de-dados--ciclo-cientifico-com-dados"],
      blocks: [
        {
          k: "texto",
          text: "Pular direto para o treinamento de um algoritmo costuma esconder defeitos que só aparecem tarde demais: objetivo mal definido, sensores com relógio atrasado ou métrica desconectada do campo. Em ciência de dados, modelar segue um ciclo iterativo em que cada etapa alimenta e corrige a anterior.",
        },
        {
          k: "diagrama",
          caption: "Ciclo iterativo de ciência de dados aplicado à Rede Serra Clara",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "perg", label: "Pergunta", hint: "Decisão e custo do erro" },
              { id: "hip", label: "Hipótese", hint: "Critério testável" },
              { id: "aud", label: "Auditoria", hint: "Qualidade e lacunas" },
              { id: "base", label: "Linha de base", hint: "Regra simples", accent: true },
              { id: "diag", label: "Diagnóstico", hint: "Onde e por que erra" },
            ],
            edges: [
              { from: "perg", to: "hip" },
              { from: "hip", to: "aud" },
              { from: "aud", to: "base" },
              { from: "base", to: "diag" },
            ],
          },
        },
        {
          k: "texto",
          text: "O ciclo começa pela decisão operacional: o que muda no pomar se a estimativa der certo ou errado. Em seguida, formula-se uma hipótese mensurável e audita-se a qualidade dos registros disponíveis antes de escrever qualquer modelo. Nessa auditoria inicial, a equipe verifica se os sensores mantiveram relógio sincronizado, se existem semanas inteiras sem leitura ou se um aparelho foi trocado no meio da safra sem registro de calibração. Só então constrói-se uma linha de base simples (uma média histórica ou uma regra de temperatura) para estabelecer o piso mínimo. A etapa de diagnóstico examina em quais talhões e horários a régua falha, guiando a próxima iteração com evidência em vez de palpite.",
        },
        {
          k: "texto",
          text: "Um sinal de maturidade no ciclo científico é saber encerrar uma frente quando os dados não sustentam a hipótese. Se uma linha de base simples já atende a operação ou se a auditoria revela que a variável decisiva não é medida, documentar esse limite economiza meses de trabalho sem retorno.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "dt01-ordem-ciclo",
            title: "Ordene o ciclo de uma investigação",
            level: "aquecimento",
            prompt:
              "A cooperativa quer testar se consegue antecipar noites de geada na estação `SC-02`. Coloque as cinco etapas do ciclo científico na ordem correta de execução.",
            items: [
              "Definir a decisão operacional e o custo de cada tipo de erro",
              "Registrar a hipótese mensurável e o critério de sucesso antes de modelar",
              "Auditar leituras dos sensores procurando falhas, ausências e datas trocadas",
              "Construir uma linha de base simples para medir o desempenho mínimo",
              "Diagnosticar os piores erros na validação para decidir o próximo ajuste",
            ],
            hints: [
              "Antes de encostar nos dados, você precisa saber qual decisão será tomada e como medirá sucesso.",
              "A auditoria dos dados vem antes da linha de base, e o diagnóstico de erros só acontece depois de medir uma primeira referência.",
            ],
            explain:
              "Seguir essa ordem evita gastar esforço afinando um algoritmo sobre dados corrompidos ou para uma pergunta que não altera nenhuma decisão na operação.",
          },
        },
      ],
    },
    {
      id: "fronteira-entre-papeis",
      title: "Fronteira com análise e engenharia de dados",
      covers: ["dt-papel-da-ciencia-de-dados--fronteira-com-analise-e-engenharia"],
      blocks: [
        {
          k: "texto",
          text: "Em equipes pequenas, uma mesma pessoa acumula mais de uma função ao longo da semana. Mesmo assim, conhecer a fronteira entre análise de dados, engenharia de dados e ciência de dados evita conflitos de expectativa e gargalos silenciosos.",
        },
        {
          k: "tabela",
          caption: "Divisão prática de responsabilidades em projetos de dados",
          head: ["Disciplina", "Foco central", "Exemplo na Rede Serra Clara"],
          rows: [
            [
              "Análise de dados",
              "Explicar o passado, monitorar indicadores e apoiar reuniões de negócio",
              "Painel mensal comparando perdas por geada entre regiões e safras.",
            ],
            [
              "Engenharia de dados",
              "Coleta confiável, armazenamento, contratos de tabela e prazos de carga",
              "Pipeline que ingere leituras horárias das estações e valida esquema sem duplicatas.",
            ],
            [
              "Ciência de dados",
              "Modelagem estatística, previsão calibrada e inferência causal",
              "Modelo que estima probabilidade de geada às 18h e experimento de nova tela térmica.",
            ],
          ],
        },
        {
          k: "texto",
          text: "Note como as três áreas dependem umas das outras sem se substituir. Sem a engenharia garantindo leituras pontuais e íntegras, o cientista passa o dia limpando arquivos quebrados e o modelo falha em produção. Sem a análise acompanhando os indicadores da operação, ninguém percebe que o padrão de uso no campo mudou. Sem a ciência de dados, decisões sob incerteza ficam presas a médias globais que ignoram risco e variabilidade.",
        },
        {
          k: "texto",
          text: "Na rotina da cooperativa, uma mesma entrega cruza as três fronteiras em momentos distintos. A engenharia garante que os registros das estações cheguem no formato combinado até as 17h45. A ciência de dados consome essa tabela para gerar probabilidades calibradas de geada e medir o impacto de novas telas térmicas. A análise acompanha ao longo dos meses se o custo total de proteção caiu e apresenta o balanço para a diretoria.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt01-fronteira-papeis",
            title: "Quem resolve cada gargalo?",
            level: "aquecimento",
            prompt:
              "O modelo de alerta de geada da Rede Serra Clara já está validado, mas a tabela de leituras horárias atrasa duas horas toda segunda-feira porque o processo de coleta trava ao ler arquivos grandes. Qual frente deve liderar a correção desse problema?",
            options: [
              {
                text: "Engenharia de dados, pois o gargalo está na ingestão confiável e no prazo da tabela.",
                correct: true,
                feedback:
                  "Correto. Garantir coleta estável, processamento escalável e entrega no prazo é responsabilidade central da engenharia de dados.",
              },
              {
                text: "Ciência de dados, trocando o algoritmo preditivo por uma rede mais leve que ignore segundas-feiras.",
                correct: false,
                feedback:
                  "Trocar o algoritmo não conserta o atraso na chegada dos dados. Sem leitura disponível às 18h, nenhum modelo consegue responder a tempo.",
              },
              {
                text: "Análise de dados, escondendo as segundas-feiras no painel mensal de acompanhamento.",
                correct: false,
                feedback:
                  "Esconder o atraso no painel mascara a falha operacional e deixa os pomares sem alerta justamente na segunda-feira.",
              },
              {
                text: "A equipe de campo, preenchendo manualmente uma planilha com temperaturas estimadas de cabeça.",
                correct: false,
                feedback:
                  "Estimativas manuais introduzem erro sistemático e não resolvem a quebra recorrente no processo automático de coleta.",
              },
            ],
            hints: [
              "Identifique onde o problema acontece: na matemática do modelo, na leitura de negócio ou na entrega pontual da tabela?",
            ],
            explain:
              "Reconhecer quando o problema é de plataforma de dados evita tentar consertar falha de ingestão ajustando hiperparâmetros de modelo.",
          },
        },
      ],
    },
    {
      id: "decisao-sob-incerteza",
      title: "Decisão sob incerteza e custo esperado",
      covers: ["dt-papel-da-ciencia-de-dados--decisao-sob-incerteza"],
      blocks: [
        {
          k: "texto",
          text: "Todo modelo preditivo erra em parte dos casos. Em ciência de dados, o objetivo raramente é alcançar certeza absoluta, mas transformar uma probabilidade estimada em uma decisão racional. Para isso, combinamos a chance do evento com o custo real de cada erro.",
        },
        {
          k: "texto",
          text: "Considere um talhão de maçãs na Rede Serra Clara. Acionar os aquecedores térmicos durante a madrugada custa 120 unidades operacionais de combustível e mão de obra, aconteça geada ou não. Se a equipe não acionar os aquecedores e houver geada, a perda estimada na produção é de 1.000 unidades operacionais; se não houver geada, o custo é zero. Quando a previsão indica probabilidade `p` de geada, o custo esperado de não ligar é `p * 1000`. Se `p = 0.25`, não ligar tem custo esperado de `0.25 * 1000 = 250`, muito acima dos 120 para ligar. Mesmo com 75% de chance de não gear, ligar é a escolha mais sensata.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Comparando o custo esperado de duas ações em Python puro",
          code: `prob_geada = 0.25
custo_ligar = 120.0
custo_perda = 1000.0

custo_esperado_nao_ligar = prob_geada * custo_perda
print(f"Ligar: {custo_ligar:.1f} | Nao ligar: {custo_esperado_nao_ligar:.1f}")`,
          notes: [
            {
              from: 5,
              text: "Multiplica a probabilidade estimada do evento pelo prejuízo caso ele ocorra sem proteção.",
            },
          ],
          output: "Ligar: 120.0 | Nao ligar: 250.0",
        },
        {
          k: "texto",
          text: "Essa conta simples mostra por que usar um corte fixo de 50% para decidir costuma desperdiçar recursos. O ponto de equilíbrio depende da razão entre o custo da prevenção e o custo do dano: `p_equilibrio = custo_ligar / custo_perda`. No exemplo acima, `120 / 1000 = 0.12`, ou seja, a partir de 12% de risco já compensa proteger o talhão.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "dt01-calculo-custo-esperado",
            title: "Qual o custo esperado de não proteger?",
            level: "pratica",
            prompt:
              "No talhão `T-07`, a probabilidade estimada de geada para a madrugada é 0,18 (18%). Se a geada ocorrer sem proteção, o prejuízo estimado é de 1.500 unidades operacionais; sem geada, o prejuízo é zero. Qual é o custo esperado de não acionar a proteção?",
            answer: 270,
            tolerance: 0.1,
            unit: "unidades",
            hints: [
              "Multiplique a probabilidade em forma decimal (`0.18`) pelo prejuízo em caso de geada (`1500`).",
              "Como o custo sem geada é zero, a conta reduz-se a `0.18 * 1500`.",
            ],
            explain:
              "O custo esperado é `0.18 * 1500 = 270` unidades. Se ligar os aquecedores custar menos de 270 unidades, proteger o talhão reduz o prejuízo médio ao longo da safra.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt01-py-decidir-aquecedor",
            title: "Decida se vale ligar o aquecedor",
            level: "pratica",
            prompt:
              "Complete `decidir_protecao(prob_geada, custo_ligar, custo_perda)` em Python puro:\n- Se `prob_geada` for `None` ou estiver fora do intervalo fechado `[0.0, 1.0]`, devolva `'invalido'`.\n- Calcule o custo esperado de não ligar (`prob_geada * custo_perda`).\n- Se o custo esperado de não ligar for maior ou igual a `custo_ligar`, devolva `'ligar'`; caso contrário, devolva `'aguardar'`.",
            starter: `def decidir_protecao(prob_geada, custo_ligar, custo_perda):
    # Valide prob_geada e compare o custo esperado com custo_ligar
    return "aguardar"


print(decidir_protecao(0.25, 120.0, 1000.0))
`,
            solution: `def decidir_protecao(prob_geada, custo_ligar, custo_perda):
    if prob_geada is None or prob_geada < 0.0 or prob_geada > 1.0:
        return "invalido"
    if prob_geada * custo_perda >= custo_ligar:
        return "ligar"
    return "aguardar"


print(decidir_protecao(0.25, 120.0, 1000.0))
`,
            tests: [
              {
                name: "liga quando o custo esperado supera o custo de proteção",
                hint: "Com `0.25 * 1000 = 250`, o risco esperado é maior que `120`.",
                expr: "decidir_protecao(0.25, 120.0, 1000.0)",
                expect: "'ligar'",
              },
              {
                name: "aguarda quando o risco esperado fica abaixo do custo de ligar",
                expr: "decidir_protecao(0.05, 120.0, 1000.0)",
                expect: "'aguardar'",
              },
              {
                name: "no empate exato de custos, escolhe ligar por segurança",
                hint: "Use `>=` ao comparar o custo esperado com `custo_ligar`.",
                expr: "decidir_protecao(0.12, 120.0, 1000.0)",
                expect: "'ligar'",
              },
              {
                name: "aceita probabilidade zero sem tratar como ausente",
                hint: "Teste `prob_geada is None` em vez de `if not prob_geada`.",
                expr: "decidir_protecao(0.0, 120.0, 1000.0)",
                expect: "'aguardar'",
              },
              {
                name: "rejeita None e probabilidades fora de [0, 1]",
                expr: "[decidir_protecao(None, 120.0, 1000.0), decidir_protecao(-0.1, 120.0, 1000.0), decidir_protecao(1.2, 120.0, 1000.0)]",
                expect: "['invalido', 'invalido', 'invalido']",
              },
            ],
            hints: [
              "Comece checando `prob_geada is None` antes de qualquer comparação numérica para evitar `TypeError`.",
              "Verifique se `prob_geada < 0.0 or prob_geada > 1.0` e devolva `'invalido'`.",
              "Compare `prob_geada * custo_perda >= custo_ligar`.",
            ],
            explain:
              "Checar `is None` explicitamente protege o caso `prob_geada == 0.0`, que é uma probabilidade válida e não um valor faltante. Em produção, validar o intervalo `[0, 1]` impede que um sensor quebrado ou erro de conta dispare alarmes falsos.",
          },
        },
      ],
    },
    {
      id: "sinal-ruido-e-premissas",
      title: "Sinal, ruído e disciplina contra viés de confirmação",
      covers: [
        "dt-papel-da-ciencia-de-dados--sinal-versus-ruido",
        "dt-papel-da-ciencia-de-dados--evidencia-contra-intuicao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Em amostras pequenas, o acaso produz padrões muito convincentes. Imagine testar dez regras diferentes de alerta sobre apenas oito noites frias do mês passado na estação `SC-01`. Mesmo uma regra absurda, como ligar aquecedores só em dias pares com vento leste, pode acertar sete das oito noites por pura coincidência. Esse ajuste ao acaso do histórico é ruído disfarçado de sinal.",
        },
        {
          k: "texto",
          text: "A única forma honesta de separar sinal (um padrão que continua valendo no futuro) de ruído (uma coincidência da amostra passada) é testar a regra em dados que não participaram da escolha dela. Quanto mais variações você testa sem separar uma fatia nova de validação, maior a chance de encontrar um campeão de mentira.",
        },
        {
          k: "pense",
          question:
            "Um técnico da cooperativa testou 15 combinações de temperatura e umidade nas últimas 10 noites de julho e encontrou uma combinação com 100% de acerto. Por que essa taxa não garante o mesmo resultado em agosto?",
          answer:
            "Com apenas 10 noites e 15 regras testadas, é fácil uma combinação se encaixar por acaso nas particularidades daquela semana. Sem testar a regra escolhida em noites novas (fora da amostra usada para escolhê-la), não há evidência de que ela capturou um padrão real do clima.",
        },
        {
          k: "texto",
          text: "Para conter o viés de confirmação, a disciplina científica exige anotar antes de abrir os resultados: qual é a hipótese, qual métrica decide o experimento e qual resultado derrubaria sua ideia. Mudar a métrica ou excluir um talhão específico só depois de ver que o resultado ficou ruim transforma ciência em justificativa pós-fato.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "dt01-achar-vies-pos-fato",
            title: "Ache o ajuste depois do resultado",
            level: "pratica",
            prompt:
              "Leia o registro de um experimento de nova cobertura térmica na Rede Serra Clara. Marque as duas linhas que mostram mudança de critério depois de ver o resultado.",
            lang: "texto",
            code: `hipotese: tela termica reduz perda por geada em pelo menos 15%
amostra: 12 talhoes sorteados em abril, medidos ate agosto
resultado_geral: reducao medida de 4% nos 12 talhoes
ajuste_1: removemos os 4 talhoes mais frios onde a tela nao funcionou
ajuste_2: trocamos a metrica para reducao apenas na segunda semana de julho
conclusao: com os ajustes acima, a tela atingiu 22% e foi aprovada`,
            lines: [4, 5],
            hints: [
              "Compare as duas primeiras linhas (o combinado antes) com o que foi alterado depois de aparecer o resultado geral de 4%.",
              "Procure onde a equipe removeu casos desfavoráveis e trocou a janela da métrica.",
            ],
            explain:
              "Remover talhões onde a intervenção falhou (linha 4) e encolher a janela de medição para a semana mais favorável (linha 5) são formas clássicas de fabricar um resultado positivo depois do fato. Os critérios de exclusão e a métrica precisam ser fixados antes da leitura dos resultados.",
          },
        },
      ],
    },
    {
      id: "limites-do-modelo",
      title: "Limites do que um modelo pode responder",
      covers: ["dt-papel-da-ciencia-de-dados--limites-eticos-e-escopo"],
      blocks: [
        {
          k: "texto",
          text: "Nenhum algoritmo enxerga além do que foi medido. Se a Rede Serra Clara instalou sensores de solo apenas nos dez talhões mais planos e próximos à sede, um modelo treinado com esses registros pode parecer preciso na validação interna e ainda assim falhar nos talhões de encosta íngreme, que nunca entraram na base. O problema não está na fórmula do modelo, mas na cobertura incompleta da realidade.",
        },
        {
          k: "texto",
          text: "O mesmo limite vale quando os rótulos históricos refletem decisões humanas enviesadas ou falhas de instrumento. Se um termômetro descalibrado registra sempre dois graus acima do real, o modelo aprende fielmente o erro do aparelho. Se os laudos de dano por geada só são preenchidos quando o produtor aciona o seguro, talhões sem seguro aparecem como se nunca tivessem sofrido perda. Antes de confiar em uma previsão para automatizar uma ação crítica, quem faz ciência de dados pergunta: o que ficou fora da coleta, quem pode ser prejudicado pelo erro e onde a decisão ainda exige revisão humana.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Documente o escopo de validade",
          text: "Todo modelo entregue deve declarar onde foi validado e onde não deve ser usado sem nova coleta. Reconhecer o limite dos dados é sinal de rigor técnico, não de fraqueza.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt01-limite-cobertura",
            title: "Modelo bom na sede, cego na encosta",
            level: "pratica",
            prompt:
              "Um modelo de risco de geada foi treinado apenas com estações localizadas entre 900 m e 1.050 m de altitude. A cooperativa quer aplicá-lo sem ajustes nos novos talhões a 1.450 m. Qual é a postura técnica correta?",
            options: [
              {
                text: "Avisar que 1.450 m está fora da faixa observada e validar com medições locais antes de automatizar.",
                correct: true,
                feedback:
                  "Exato. Extrapolar para uma faixa física não representada nos dados de treino exige coleta e validação local antes de confiar na automação.",
              },
              {
                text: "Aplicar normalmente, pois modelos treinados com muitos dias de histórico generalizam para qualquer altitude.",
                correct: false,
                feedback:
                  "Ter muitos dias entre 900 m e 1.050 m não ensina ao modelo o comportamento térmico a 1.450 m, onde inversão térmica e vento mudam bastante.",
              },
              {
                text: "Somar uma constante fixa de 5% em todas as probabilidades sem medir a temperatura na encosta.",
                correct: false,
                feedback:
                  "Um ajuste arbitrário sem dados reais da nova altitude não corrige o viés de cobertura nem garante calibração.",
              },
              {
                text: "Aumentar o número de parâmetros do modelo sobre as mesmas estações baixas para melhorar a extrapolação.",
                correct: false,
                feedback:
                  "Mais parâmetros não criam informação que não existe nos dados coletados; muitas vezes tornam a extrapolação ainda mais instável.",
              },
            ],
            hints: ["O modelo já viu algum exemplo real de talhão a 1.450 m de altitude?"],
            explain:
              "Um algoritmo só aprende dentro do domínio observado. Declarar explicitamente a faixa de validade (900 m a 1.050 m) protege a operação contra falhas silenciosas em áreas novas.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "dt01-py-priorizar-talhoes",
    title: "Priorize os talhões pelo ganho esperado",
    level: "desafio",
    prompt:
      "Às 18h, a equipe da Rede Serra Clara recebe uma lista de dicionários de talhões no formato `{'talhao': str, 'prob_geada': float | None, 'custo_ligar': float, 'custo_perda': float}`.\nComplete `priorizar_talhoes(registros)` em Python puro:\n- Ignore qualquer registro cujo `prob_geada` seja `None`, menor que `0.0` ou maior que `1.0`.\n- Para cada registro válido, calcule o ganho esperado de ligar o aquecedor: `prob_geada * custo_perda - custo_ligar`.\n- Mantenha apenas os talhões com ganho esperado estritamente positivo (`> 0`).\n- Devolva a lista com os nomes (`talhao`) ordenados do maior ganho esperado para o menor; em empate de ganho, ordene pelo nome do talhão em ordem alfabética crescente.",
    starter: `def priorizar_talhoes(registros):
    escolhidos = []
    for r in registros:
        ganho = r["prob_geada"] * r["custo_perda"] - r["custo_ligar"]
        if ganho > 0:
            escolhidos.append(r["talhao"])
    return escolhidos


amostra = [
    {"talhao": "T-01", "prob_geada": 0.30, "custo_ligar": 100.0, "custo_perda": 1000.0},
    {"talhao": "T-02", "prob_geada": 0.05, "custo_ligar": 100.0, "custo_perda": 1000.0},
]
print(priorizar_talhoes(amostra))
`,
    solution: `def priorizar_talhoes(registros):
    candidatos = []
    for r in registros:
        p = r.get("prob_geada")
        if p is None or p < 0.0 or p > 1.0:
            continue
        ganho = p * r["custo_perda"] - r["custo_ligar"]
        if ganho > 0:
            candidatos.append((ganho, r["talhao"]))
    candidatos.sort(key=lambda item: (-item[0], item[1]))
    return [nome for _, nome in candidatos]


amostra = [
    {"talhao": "T-01", "prob_geada": 0.30, "custo_ligar": 100.0, "custo_perda": 1000.0},
    {"talhao": "T-02", "prob_geada": 0.05, "custo_ligar": 100.0, "custo_perda": 1000.0},
]
print(priorizar_talhoes(amostra))
`,
    tests: [
      {
        name: "ordena do maior ganho esperado para o menor e descarta ganho não positivo",
        hint: "Calcule `prob_geada * custo_perda - custo_ligar` e mantenha só quem ficar acima de zero.",
        expr: `priorizar_talhoes([
          {"talhao": "T-01", "prob_geada": 0.20, "custo_ligar": 100.0, "custo_perda": 1000.0},
          {"talhao": "T-02", "prob_geada": 0.05, "custo_ligar": 100.0, "custo_perda": 1000.0},
          {"talhao": "T-03", "prob_geada": 0.40, "custo_ligar": 120.0, "custo_perda": 1000.0},
          {"talhao": "T-04", "prob_geada": 0.10, "custo_ligar": 100.0, "custo_perda": 1000.0},
        ])`,
        expect: "['T-03', 'T-01']",
      },
      {
        name: "desempata pelo nome do talhão em ordem alfabética crescente",
        hint: "Ordene por `(-ganho, talhao)` para combinar ganho decrescente com nome crescente.",
        expr: `priorizar_talhoes([
          {"talhao": "T-09", "prob_geada": 0.25, "custo_ligar": 100.0, "custo_perda": 1000.0},
          {"talhao": "T-02", "prob_geada": 0.25, "custo_ligar": 100.0, "custo_perda": 1000.0},
          {"talhao": "T-05", "prob_geada": 0.50, "custo_ligar": 100.0, "custo_perda": 1000.0},
        ])`,
        expect: "['T-05', 'T-02', 'T-09']",
      },
      {
        name: "ignora registros com probabilidade None ou fora de [0, 1]",
        hint: "Verifique `p is None or p < 0.0 or p > 1.0` antes de calcular o ganho.",
        expr: `priorizar_talhoes([
          {"talhao": "T-01", "prob_geada": None, "custo_ligar": 100.0, "custo_perda": 1000.0},
          {"talhao": "T-02", "prob_geada": 1.5, "custo_ligar": 100.0, "custo_perda": 1000.0},
          {"talhao": "T-03", "prob_geada": -0.2, "custo_ligar": 100.0, "custo_perda": 1000.0},
          {"talhao": "T-04", "prob_geada": 0.30, "custo_ligar": 100.0, "custo_perda": 1000.0},
        ])`,
        expect: "['T-04']",
      },
      {
        name: "lista vazia ou sem talhões viáveis devolve lista vazia",
        expr: "[priorizar_talhoes([]), priorizar_talhoes([{'talhao': 'T-01', 'prob_geada': 0.0, 'custo_ligar': 50.0, 'custo_perda': 500.0}])]",
        expect: "[[], []]",
      },
    ],
    hints: [
      "Filtre primeiro as probabilidades inválidas (`None`, `< 0.0` ou `> 1.0`) usando `continue`.",
      "Guarde pares `(ganho, nome)` apenas quando `ganho > 0`.",
      "Use `sort(key=lambda item: (-item[0], item[1]))` para ordenar ganho do maior para o menor e nome em ordem alfabética.",
    ],
    explain:
      "Na operação real, a equipe raramente tem aquecedores ou mão de obra para todos os talhões ao mesmo tempo. Ranquear pelo ganho esperado concentra o recurso onde a combinação de probabilidade e valor em risco entrega maior proteção.",
  },
  recap: [
    "Perguntas de dados se dividem em descrição (passado), previsão (casos novos) e inferência causal (efeito de intervenções).",
    "Prever bem usando uma variável correlacionada não autoriza intervir sobre ela sem evidência causal.",
    "O ciclo científico começa pela decisão operacional, registra hipótese antes da análise, audita os dados e mede uma linha de base simples.",
    "Decidir sob incerteza combina probabilidade estimada com o custo real de acertar ou errar cada ação.",
    "Amostras pequenas produzem padrões por acaso, e nenhum modelo corrige sozinho lacunas de cobertura ou sensores enviesados.",
  ],
};
