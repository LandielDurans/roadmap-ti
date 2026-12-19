import type { Topic } from "@/domain/content";
import { defineTopic } from "../defineTopic";

export const FASE_09: Topic[] = [
  defineTopic("ia-como-copiloto-de-engenharia", {
    summary:
      "Usar assistentes de IA para acelerar engenharia sem terceirizar o julgamento: contexto preciso, verificação na fonte primária, testes determinísticos como juiz e reconhecimento das alucinações típicas em embarcados.",
    why: "Assistentes de IA geram código, resumos e explicações em segundos, mas erram com a mesma confiança com que acertam, e em firmware um registrador inventado vira horas de depuração ou um defeito no campo. O valor está em usar a IA dentro de um processo: contexto exato, fonte primária consultada, revisão linha a linha e testes que decidem. Quem domina esse processo produz mais e com qualidade defensável numa revisão de código.",
    subtopics: [
      {
        id: "ia-como-copiloto-de-engenharia--engenharia-de-contexto",
        text: "Engenharia de contexto: trechos exatos do datasheet, versão do SDK e limites de RAM/flash",
        legacyRef: "t18#0",
      },
      {
        id: "ia-como-copiloto-de-engenharia--extracao-de-tabelas-de-registradores",
        text: "Resumo e extração de tabelas de registradores de manuais extensos, com validação cruzada na fonte",
        legacyRef: "t18#1",
      },
      {
        id: "ia-como-copiloto-de-engenharia--boilerplate-com-revisao",
        text: "Geração assistida de boilerplate (drivers, CMakeLists, mocks) com revisão linha a linha",
        legacyRef: "t18#2",
      },
      {
        id: "ia-como-copiloto-de-engenharia--agentes-com-testes-como-juiz",
        text: "Agentes de CLI/IDE para refatoração e análise estática, com testes determinísticos como juiz",
        legacyRef: "t18#3",
      },
      {
        id: "ia-como-copiloto-de-engenharia--alucinacoes-comuns",
        text: "Alucinações comuns de IA em embarcados (registradores inexistentes, APIs antigas)",
        legacyRef: "t18#4",
      },
      {
        id: "ia-como-copiloto-de-engenharia--verificacao-na-fonte",
        text: "Verificação na fonte primária: conferir cada endereço, bit e temporização no reference manual, no datasheet e na errata do chip; pedir à IA a seção e a tabela de origem e checar você mesmo",
      },
      {
        id: "ia-como-copiloto-de-engenharia--fluxo-de-trabalho-seguro",
        text: "Fluxo de trabalho: tarefas pequenas, diffs revisáveis, commit antes de deixar um agente alterar arquivos, permissões mínimas (sem acesso a segredos nem a comandos destrutivos) e histórico no Git para reverter",
      },
      {
        id: "ia-como-copiloto-de-engenharia--ia-como-tutor-e-revisor",
        text: "IA como tutor e revisor: pedir explicação do porquê, contraexemplos e perguntas de verificação; escrever primeiro e pedir revisão depois para não terceirizar o aprendizado",
      },
      {
        id: "ia-como-copiloto-de-engenharia--confidencialidade",
        text: "Confidencialidade: não colar chaves, senhas, código sob NDA ou dados pessoais em serviços sem acordo que o permita; conferir política de retenção e uso de dados do fornecedor e preferir modelos locais quando necessário",
      },
    ],
    tools: [
      "Assistentes de código em IDE e agentes de linha de comando (escolha conforme a política da empresa)",
      "Git com commits pequenos para revisar e reverter o que a IA altera",
      "Compilador com avisos rigorosos, testes unitários e análise estática como verificadores",
      "Leitor de PDF com busca para conferir datasheet, reference manual e errata",
      "Modelos locais (ex.: via Ollama ou llama.cpp) quando o código não pode sair da máquina",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP Top 10 for Large Language Model Applications",
        url: "https://genai.owasp.org/llm-top-10/",
        free: true,
        lang: "en",
        note: "Riscos como injeção de prompt, vazamento de dados e confiança excessiva nas saídas.",
      },
      {
        kind: "documentacao",
        title: "NIST AI Risk Management Framework",
        url: "https://www.nist.gov/itl/ai-risk-management-framework",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Copilot: documentação (exemplo de assistente em IDE)",
        url: "https://docs.github.com/en/copilot",
        free: true,
        lang: "en",
        note: "Citado como exemplo; os princípios valem para qualquer assistente.",
      },
      {
        kind: "curso",
        title: "Hugging Face LLM Course",
        url: "https://huggingface.co/learn/llm-course",
        free: true,
        lang: "en",
        note: "Para entender como modelos de linguagem funcionam e por que alucinam.",
      },
    ],
    ai: {
      strategy:
        "Trate a IA como um estagiário rápido e confiante: dê contexto completo (chip, versão do SDK, trecho do manual, restrições), peça que ela declare premissas e cite a seção de origem, e só aceite o resultado depois de compilar sem avisos, passar nos testes e conferir registradores e temporizações no documento oficial. Se não for possível verificar, não use.",
      prompt:
        "Atue como engenheiro de firmware sênior revisando o próprio trabalho. Contexto: MCU [modelo exato], SDK/HAL [nome e versão], RAM livre [x KB], flash livre [y KB], sem alocação dinâmica. Abaixo está o trecho do reference manual com a descrição dos registradores do periférico [nome]. Tarefa: escreva a função de inicialização do periférico para [requisito]. Regras: (1) use apenas registradores e bits que aparecem no trecho fornecido; se precisar de algo que não está nele, pare e diga o que falta; (2) para cada escrita de registrador, cite a tabela ou seção do trecho que a justifica; (3) liste as premissas que você assumiu; (4) proponha um teste unitário no host com o registrador simulado que verifique os valores escritos. Não use APIs de versões diferentes do SDK informado.\n\n```text\n[cole aqui o trecho do manual]\n```",
    },
    challenge:
      "Escolha um periférico de um MCU (ex.: timer ou UART de um STM32, RP2040 ou ESP32) e peça a uma IA a função de inicialização para um requisito concreto, fornecendo o trecho do reference manual. Monte uma tabela com cada registrador e bit escrito, a seção do manual que confirma ou refuta, e marque cada erro encontrado (bit inexistente, valor de prescaler errado, API desatualizada). Corrija, escreva um teste no host com registradores simulados e, se tiver placa ou simulador (Wokwi, Renode), valide o comportamento. Entregue a tabela de verificação junto com o código.",
    mastery: [
      "Escreve prompts com chip, versão do SDK, restrições e trecho do manual, e obtém respostas verificáveis.",
      "Encontra e documenta alucinações (registradores, bits ou APIs inexistentes) conferindo na fonte primária.",
      "Usa testes, compilador e análise estática como critério de aceite de código gerado por IA.",
      "Trabalha com agentes em diffs pequenos e reversíveis, com permissões mínimas.",
      "Sabe o que nunca deve ser colado num serviço externo de IA e por quê.",
    ],
    selfCheck: [
      {
        question: "Por que a IA tende a sugerir APIs antigas ou inexistentes de um SDK?",
        answer:
          "Porque o modelo aprende de textos com data de corte e mistura versões diferentes que viu no treino; não há garantia de que a API ainda exista ou que tenha a mesma assinatura. Além disso, o modelo gera texto plausível, não consultado. A defesa é informar a versão exata, colar a documentação relevante no contexto e compilar contra a versão real do SDK.",
      },
      {
        question:
          "O que significa usar testes determinísticos como juiz ao trabalhar com um agente de IA?",
        answer:
          "Significa que a decisão de aceitar uma mudança não vem da explicação do agente, e sim de verificações objetivas e repetíveis: o código compila sem avisos, os testes existentes continuam passando, novos testes cobrem o comportamento pedido e a análise estática não acusa regressões. Se o agente altera o teste para fazê-lo passar, isso é sinal de alerta e exige revisão humana.",
      },
      {
        question:
          "Uma IA afirma que o bit 3 de um registrador habilita a interrupção de overflow. Como verificar?",
        answer:
          "Abrir o reference manual do chip exato (não de um parente da família), ir à descrição do registrador, conferir nome, posição e tipo de acesso do bit, e checar a errata do chip para problemas conhecidos. Em seguida, testar: ler o registrador no depurador depois da escrita e provocar o evento para ver se a interrupção dispara.",
      },
    ],
  }),

  defineTopic("fundamentos-de-machine-learning", {
    summary:
      "Os conceitos de machine learning que todo engenheiro precisa: aprendizado supervisionado e não supervisionado, regressão e classificação, função de perda e gradiente, treino/validação/teste, overfitting, regularização e redes neurais básicas.",
    why: "Sem fundamentos, ML vira apertar botões numa ferramenta e acreditar em números que podem estar errados. Entender perda, generalização e overfitting permite escolher um modelo simples quando ele basta, diagnosticar por que um modelo vai mal e conversar com cientistas de dados em pé de igualdade. É a base para TinyML, visão computacional e avaliação de qualquer sistema com IA.",
    subtopics: [
      {
        id: "fundamentos-de-machine-learning--tipos-de-aprendizado",
        text: "Tipos de aprendizado: supervisionado (rótulos), não supervisionado (agrupamento, detecção de anomalia) e por reforço (panorama); quando um algoritmo clássico ou uma regra fixa resolve melhor que ML",
      },
      {
        id: "fundamentos-de-machine-learning--regressao-linear-e-logistica",
        text: "Regressão linear (prever valor contínuo) e regressão logística (prever probabilidade de classe): modelo, interpretação dos coeficientes e fronteira de decisão",
      },
      {
        id: "fundamentos-de-machine-learning--perda-e-gradiente",
        text: "Função de perda (erro quadrático médio, entropia cruzada) e otimização por gradiente descendente: taxa de aprendizado, lotes (mini-batch), épocas e convergência",
      },
      {
        id: "fundamentos-de-machine-learning--treino-validacao-teste",
        text: "Divisão treino/validação/teste: validação para escolher hiperparâmetros, teste usado uma única vez no fim, e por que avaliar no conjunto de treino engana",
      },
      {
        id: "fundamentos-de-machine-learning--overfitting-e-vies-variancia",
        text: "Overfitting e underfitting, compromisso viés-variância, curvas de aprendizado (erro de treino × validação) e como diagnosticar cada caso",
      },
      {
        id: "fundamentos-de-machine-learning--regularizacao",
        text: "Regularização: L2 (ridge) e L1 (lasso), early stopping, dropout e aumento de dados (data augmentation); mais dados como a regularização mais confiável",
      },
      {
        id: "fundamentos-de-machine-learning--modelos-classicos",
        text: "Modelos clássicos: k-NN, árvores de decisão, random forest e gradient boosting; k-means para agrupamento; isolation forest e limiares estatísticos para anomalia",
      },
      {
        id: "fundamentos-de-machine-learning--redes-neurais-basicas",
        text: "Redes neurais básicas: neurônio, camadas densas (MLP), funções de ativação (ReLU, sigmoide, softmax), retropropagação e convoluções 1D/2D para sinais e imagens",
      },
      {
        id: "fundamentos-de-machine-learning--preparacao-de-features",
        text: "Preparação de features: normalização e padronização (ajustadas só no treino), codificação de categorias, features de domínio (RMS, picos, energia por banda) e pipelines do scikit-learn",
      },
    ],
    tools: [
      "Python com NumPy, pandas e Matplotlib",
      "scikit-learn",
      "PyTorch ou TensorFlow/Keras",
      "Jupyter",
    ],
    resources: [
      {
        kind: "curso",
        title: "Google Machine Learning Crash Course",
        url: "https://developers.google.com/machine-learning/crash-course",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: guia do usuário",
        url: "https://scikit-learn.org/stable/user_guide.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare 6.036: Introduction to Machine Learning",
        url: "https://ocw.mit.edu/courses/6-036-introduction-to-machine-learning-fall-2020/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch: tutoriais oficiais",
        url: "https://pytorch.org/tutorials/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como tutora: peça explicações com exemplos numéricos pequenos que você consiga refazer à mão, e derivações passo a passo. Para código, exija que ela explique cada etapa do pipeline e confira na documentação do scikit-learn; erros comuns de IA são ajustar o normalizador no conjunto inteiro e avaliar no treino.",
      prompt:
        "Atue como professor de machine learning para engenheiros. Explique overfitting usando um exemplo concreto: ajuste de polinômios de grau 1, 3 e 15 a 20 pontos ruidosos de uma senoide. Faça: (1) explique o que acontece com o erro de treino e de validação em cada grau e por quê; (2) escreva um script Python com NumPy e scikit-learn que gere os dados com semente fixa, ajuste os três modelos, plote as curvas e imprima os erros; (3) adicione regularização L2 (ridge) ao grau 15 e mostre o efeito de três valores de `alpha`; (4) termine com três perguntas de verificação para eu responder sem olhar a resposta. Use apenas APIs estáveis e diga em que página da documentação do scikit-learn cada uma está.",
    },
    challenge:
      "No PC, com um dataset público pequeno (ex.: os datasets embutidos do scikit-learn), treine uma regressão logística, uma árvore de decisão e uma random forest para o mesmo problema de classificação. Use pipeline com padronização, separe treino/validação/teste com semente fixa, escolha hiperparâmetros só na validação e reporte o teste uma única vez. Mostre a curva de aprendizado de um modelo com overfitting e corrija-o com regularização. Entregue um notebook reproduzível do início ao fim.",
    mastery: [
      "Explica perda, gradiente e taxa de aprendizado com um exemplo numérico.",
      "Separa treino, validação e teste corretamente e justifica o papel de cada conjunto.",
      "Diagnostica overfitting e underfitting por curvas de aprendizado e aplica a correção adequada.",
      "Escolhe entre um modelo clássico e uma rede neural com argumentos de dados, interpretabilidade e custo.",
      "Monta um pipeline do scikit-learn sem vazamento de pré-processamento.",
    ],
    selfCheck: [
      {
        question:
          "O erro de treino é muito baixo e o de validação é alto. O que está acontecendo e o que fazer?",
        answer:
          "É overfitting: o modelo memorizou o treino, inclusive o ruído, e não generaliza. Opções: obter mais dados, simplificar o modelo (menos parâmetros, menor profundidade), aumentar a regularização (L2, dropout), usar early stopping e aumento de dados. Se os dois erros fossem altos, seria underfitting e o caminho seria o oposto.",
      },
      {
        question: "Por que o conjunto de teste deve ser usado só uma vez, no final?",
        answer:
          "Porque cada decisão tomada olhando o resultado no teste (escolher modelo, ajustar hiperparâmetro) faz o modelo se adaptar a ele, e a métrica deixa de ser uma estimativa honesta do desempenho em dados novos. As escolhas devem ser feitas com validação (ou validação cruzada) e o teste fica reservado para a medida final.",
      },
      {
        question: "Qual a diferença entre regressão logística e regressão linear?",
        answer:
          "A regressão linear prevê um valor contínuo como combinação linear das features e costuma ser treinada com erro quadrático. A regressão logística aplica a função sigmoide à combinação linear para produzir uma probabilidade entre 0 e 1 e é treinada com entropia cruzada; é um modelo de classificação, apesar do nome.",
      },
    ],
  }),

  defineTopic("dados-e-avaliacao-de-modelos", {
    summary:
      "Como coletar e preparar dados de forma honesta e avaliar modelos com as métricas certas: matriz de confusão, precisão, recall, F1, curvas ROC e PR, métricas de regressão, validação cruzada e caça ao vazamento de dados.",
    why: "Na prática, a qualidade do modelo é limitada pelos dados e pela forma de avaliar. Uma acurácia alta pode esconder um modelo inútil quando as classes são desbalanceadas, e um vazamento de dados faz o modelo brilhar no notebook e falhar no campo. Saber escolher a métrica pelo custo do erro e montar uma validação honesta é o que torna um resultado confiável.",
    subtopics: [
      {
        id: "dados-e-avaliacao-de-modelos--coleta-e-rotulagem",
        text: "Coleta e rotulagem: representatividade (condições, dispositivos, operadores), critérios de rótulo escritos, concordância entre rotuladores, desbalanceamento de classes e documentação do dataset",
      },
      {
        id: "dados-e-avaliacao-de-modelos--matriz-de-confusao-e-metricas",
        text: "Matriz de confusão (VP, FP, FN, VN), acurácia, precisão, recall (sensibilidade), especificidade e F1; por que acurácia engana com classes desbalanceadas",
      },
      {
        id: "dados-e-avaliacao-de-modelos--limiar-roc-e-pr",
        text: "Limiar de decisão, curvas ROC e precisão-recall, AUC, e escolha do ponto de operação pelo custo de cada tipo de erro (alarme falso × falha não detectada)",
      },
      {
        id: "dados-e-avaliacao-de-modelos--metricas-de-regressao",
        text: "Métricas de regressão: MAE, RMSE e R², resíduos e análise de erro por faixa; comparar sempre com um baseline simples (média, último valor, regra fixa)",
      },
      {
        id: "dados-e-avaliacao-de-modelos--validacao-cruzada",
        text: "Validação cruzada: k-fold, estratificada, por grupos (`GroupKFold`: mesma máquina ou pessoa não pode estar em treino e teste) e temporal (`TimeSeriesSplit`)",
      },
      {
        id: "dados-e-avaliacao-de-modelos--vazamento-de-dados",
        text: "Vazamento de dados (data leakage): normalizar antes de dividir, janelas sobrepostas do mesmo trecho em treino e teste, features que contêm o rótulo, informação do futuro em séries temporais",
      },
      {
        id: "dados-e-avaliacao-de-modelos--analise-de-erro-e-drift",
        text: "Análise de erro (onde e por que o modelo erra), deriva de dados em produção (data drift), monitoramento e critério para retreinar",
      },
    ],
    tools: [
      "scikit-learn (`metrics`, `model_selection`, `Pipeline`)",
      "pandas para exploração e limpeza",
      "Matplotlib para curvas ROC/PR e matrizes de confusão",
      "Jupyter para análises reproduzíveis",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: métricas e avaliação de modelos",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: validação cruzada",
        url: "https://scikit-learn.org/stable/modules/cross_validation.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: armadilhas comuns (inclui vazamento de dados)",
        url: "https://scikit-learn.org/stable/common_pitfalls.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Google ML Crash Course: classificação, limiares, ROC e AUC",
        url: "https://developers.google.com/machine-learning/crash-course/classification",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para auditar seu pipeline de avaliação procurando vazamento e métricas inadequadas, colando o código completo da divisão dos dados ao cálculo das métricas. Recalcule à mão precisão e recall de uma matriz de confusão pequena para conferir as fórmulas, e desconfie de qualquer resultado bom demais.",
      prompt:
        "Atue como revisor de ciência de dados aplicada a sensores industriais. Abaixo está meu pipeline completo: carga dos dados, janelamento, extração de features, divisão, normalização, treino e métricas. Os dados vêm de [n] máquinas, gravados em [período], e cada janela tem [duração] com sobreposição de [x]. Audite: (1) pontos de vazamento de dados (normalização, janelas sobrepostas, mesma máquina em treino e teste, informação futura), apontando a linha; (2) se a métrica escolhida é adequada dado o desbalanceamento e o custo de falso negativo maior que o de falso positivo; (3) a estratégia de validação correta (`GroupKFold`, `TimeSeriesSplit` ou outra) e por quê; (4) o código corrigido só nos trechos necessários.\n\n```python\n# pipeline aqui\n```",
    },
    challenge:
      "Com um dataset público de sinais ou de manutenção (ou dados sintéticos gerados por você com várias máquinas simuladas), monte dois pipelines: um com vazamento proposital (normalização antes da divisão e janelas da mesma máquina em treino e teste) e um correto com `GroupKFold`. Mostre a diferença de métricas entre eles, escolha um limiar pela curva precisão-recall assumindo que deixar passar uma falha custa dez vezes mais que um alarme falso, e justifique por escrito. Tudo roda no PC.",
    mastery: [
      "Calcula precisão, recall e F1 a partir de uma matriz de confusão sem consultar.",
      "Escolhe métrica e limiar com base no custo de cada tipo de erro.",
      "Identifica vazamento de dados em um pipeline alheio e o corrige.",
      "Aplica a validação cruzada adequada (estratificada, por grupos ou temporal) ao problema.",
      "Compara o modelo com um baseline simples antes de declarar ganho.",
    ],
    selfCheck: [
      {
        question:
          "Um detector de falhas tem acurácia de 99 de cada 100 janelas, mas falhas são só 1 de cada 100 janelas. O que isso diz?",
        answer:
          'Quase nada: um modelo que sempre responde "sem falha" atinge a mesma acurácia e não detecta nenhuma falha. Com classes desbalanceadas, é preciso olhar recall da classe de falha (quantas falhas reais foram detectadas), precisão (quantos alarmes eram reais) e a matriz de confusão.',
      },
      {
        question: "Qual a diferença entre precisão e recall?",
        answer:
          "Precisão = VP / (VP + FP): dos casos que o modelo marcou como positivos, quantos eram de fato positivos. Recall = VP / (VP + FN): dos positivos reais, quantos o modelo encontrou. Aumentar o limiar costuma subir a precisão e baixar o recall, e vice-versa; o F1 é a média harmônica dos dois.",
      },
      {
        question:
          "Por que janelas sobrepostas do mesmo trecho de sinal em treino e teste causam vazamento?",
        answer:
          "Porque janelas sobrepostas compartilham boa parte das amostras, então o modelo vê no teste dados quase idênticos aos do treino e parece generalizar melhor do que realmente faz. A divisão deve ser feita por gravação, máquina ou período antes do janelamento, e não janela a janela.",
      },
    ],
  }),

  defineTopic("etica-privacidade-e-lgpd-com-ia", {
    summary:
      "Usar e construir sistemas com IA respeitando a LGPD e princípios éticos: o que é dado pessoal e sensível, bases legais, minimização e anonimização, cuidados com dados em prompts, vieses, transparência e supervisão humana.",
    why: "Engenheiros decidem na prática quais dados um dispositivo coleta, para onde eles vão e se aparecem num prompt enviado a um serviço externo. A Lei Geral de Proteção de Dados vale para essas decisões e erros nela têm consequências legais e de reputação. Pensar em privacidade e vieses desde o projeto é mais simples e barato do que corrigir depois.",
    subtopics: [
      {
        id: "etica-privacidade-e-lgpd-com-ia--conceitos-da-lgpd",
        text: "Conceitos da LGPD (Lei 13.709/2018): dado pessoal, dado pessoal sensível (saúde, biometria, origem racial, entre outros), titular, controlador, operador, encarregado e a ANPD como autoridade",
      },
      {
        id: "etica-privacidade-e-lgpd-com-ia--principios-e-bases-legais",
        text: "Princípios (finalidade, adequação, necessidade, transparência, segurança, entre outros) e bases legais para tratamento (art. 7º; para dados sensíveis, art. 11): consentimento é só uma delas",
      },
      {
        id: "etica-privacidade-e-lgpd-com-ia--dados-pessoais-em-prompts",
        text: "Dados pessoais em prompts: o que vai para um serviço de IA externo, retenção e uso para treino conforme o contrato, transferência internacional de dados e quando usar modelo local ou dados mascarados",
      },
      {
        id: "etica-privacidade-e-lgpd-com-ia--anonimizacao-e-pseudonimizacao",
        text: "Anonimização × pseudonimização: dado anonimizado deixa de ser pessoal se não puder ser revertido com meios razoáveis; pseudonimizado continua pessoal; riscos de reidentificação por cruzamento",
      },
      {
        id: "etica-privacidade-e-lgpd-com-ia--privacidade-desde-o-projeto",
        text: "Privacidade desde o projeto em dispositivos: minimização da coleta, processamento na borda em vez de enviar dados brutos (ex.: câmera que envia só contagem), retenção limitada e criptografia em trânsito e em repouso",
      },
      {
        id: "etica-privacidade-e-lgpd-com-ia--direitos-e-decisoes-automatizadas",
        text: "Direitos do titular (acesso, correção, eliminação, entre outros) e o direito de pedir revisão de decisões tomadas unicamente com base em tratamento automatizado (art. 20)",
      },
      {
        id: "etica-privacidade-e-lgpd-com-ia--vieses-transparencia-supervisao",
        text: "Vieses em dados e modelos, avaliação por subgrupos, transparência sobre o uso de IA, supervisão humana em decisões de impacto e documentação (model cards, fichas de dataset)",
      },
      {
        id: "etica-privacidade-e-lgpd-com-ia--incidentes-e-seguranca",
        text: "Segurança e incidentes: medidas técnicas exigidas para proteger dados (art. 46), comunicação de incidentes à ANPD e aos titulares (art. 48) e riscos específicos de IA como vazamento por injeção de prompt",
      },
    ],
    tools: [
      "Inventário de dados (planilha: dado, finalidade, base legal, retenção, onde fica)",
      "Ferramentas de mascaramento ou pseudonimização antes de enviar dados a serviços externos",
      "Modelos locais para dados que não podem sair da organização",
      "Model cards e fichas de dataset para documentar sistemas de IA",
    ],
    resources: [
      {
        kind: "norma",
        title: "Lei nº 13.709/2018 (LGPD), texto compilado no Planalto",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "ANPD: Autoridade Nacional de Proteção de Dados",
        url: "https://www.gov.br/anpd/pt-br",
        free: true,
        lang: "pt-BR",
        note: "Guias orientativos, regulamentos e canal de comunicação de incidentes.",
      },
      {
        kind: "documentacao",
        title: "NIST AI Risk Management Framework",
        url: "https://www.nist.gov/itl/ai-risk-management-framework",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Hugging Face: model cards",
        url: "https://huggingface.co/docs/hub/model-cards",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para mapear fluxos de dados e levantar riscos de privacidade num projeto, nunca como parecer jurídico. Faça isso com descrições sem dados reais, confira cada artigo citado no texto oficial da LGPD no Planalto e nos guias da ANPD, e leve dúvidas de enquadramento ao encarregado ou à assessoria jurídica.",
      prompt:
        "Atue como engenheiro de privacidade. Descrevo um sistema sem incluir dados reais: [dispositivo, sensores, o que é coletado, para onde vai, quem acessa, se há envio a serviço de IA externo, por quanto tempo fica guardado]. Faça: (1) um inventário em tabela com cada dado, se é pessoal ou sensível segundo a LGPD e por quê; (2) a finalidade e possíveis bases legais a discutir com o jurídico, citando os artigos da Lei 13.709/2018 para eu conferir no texto oficial; (3) medidas de minimização, anonimização ou processamento na borda; (4) riscos específicos do uso de IA (dados em prompts, transferência internacional, injeção de prompt, vieses). Deixe claro que não é parecer jurídico e marque o que depende de confirmação.",
    },
    challenge:
      "Faça o inventário de dados e a análise de privacidade de um projeto do roadmap que use câmera ou dados de pessoas (ex.: contador de pessoas na borda ou um assistente que resume logs de suporte com LLM). Entregue: tabela de dados com classificação pela LGPD, fluxo de dados desenhado, decisões de minimização (o que é processado no dispositivo e o que sai dele), regra para o que pode ir num prompt externo e um script que mascara nomes, e-mails e CPFs fictícios antes do envio. Trabalho só com dados fictícios, no PC.",
    mastery: [
      "Classifica dados de um sistema em pessoal, sensível ou não pessoal segundo a LGPD.",
      "Explica por que consentimento não é a única base legal e cita os artigos onde estão as bases.",
      "Distingue anonimização de pseudonimização e aponta riscos de reidentificação.",
      "Define regras do que pode e do que não pode ir num prompt para serviço externo.",
      "Propõe processamento na borda e minimização para reduzir o risco de um produto.",
    ],
    selfCheck: [
      {
        question:
          "Um log de suporte com nome e e-mail do cliente pode ser colado num serviço de IA externo para resumir?",
        answer:
          "Não sem análise. Nome e e-mail são dados pessoais; o envio é um tratamento que precisa de finalidade e base legal, de contrato com o fornecedor que trate retenção e uso dos dados, e pode configurar transferência internacional. O caminho seguro é mascarar ou remover os identificadores antes, usar um serviço com acordo adequado aprovado pela organização ou um modelo local.",
      },
      {
        question: "Substituir o CPF por um hash torna o dado anonimizado?",
        answer:
          "Em geral não. O hash de um CPF é pseudonimização: como o espaço de CPFs é pequeno, é possível recalcular hashes de todos e reverter, e o mesmo hash permite ligar registros da mesma pessoa. Pela LGPD, o dado pseudonimizado continua sendo pessoal; anonimizado é aquele que não pode ser associado ao titular com meios técnicos razoáveis.",
      },
    ],
  }),

  defineTopic("integracao-de-ia-e-automacao", {
    summary:
      "Integrar modelos de linguagem a sistemas reais de forma confiável: saídas estruturadas validadas por JSON Schema, RAG sobre documentação técnica, automação de alertas, controle de custo e latência, fallback determinístico e avaliações (evals).",
    why: "Um protótipo com LLM impressiona numa demonstração e quebra em produção: resposta em formato inesperado, API fora do ar, custo que cresce com o uso, diagnóstico inventado. A engenharia está em tratar o modelo como um componente não determinístico, cercado de validação, limites, alternativas e testes. É o que permite usar IA em manutenção, suporte técnico e análise de telemetria com responsabilidade.",
    subtopics: [
      {
        id: "integracao-de-ia-e-automacao--saidas-estruturadas",
        text: "APIs de LLM em Python com saídas estruturadas (JSON Schema) e validação da resposta",
        legacyRef: "t19#0",
      },
      {
        id: "integracao-de-ia-e-automacao--rag-em-manuais-e-logs",
        text: "RAG (Retrieval-Augmented Generation) sobre manuais técnicos e logs de manutenção",
        legacyRef: "t19#1",
      },
      {
        id: "integracao-de-ia-e-automacao--alertas-a-partir-de-series-temporais",
        text: "Automação de alertas: de séries temporais de sensores a relatórios acionáveis",
        legacyRef: "t19#2",
      },
      {
        id: "integracao-de-ia-e-automacao--custos-latencia-e-fallback",
        text: "Custos, latência, limites de taxa e fallback determinístico quando a API de IA estiver indisponível",
        legacyRef: "t19#3",
      },
      {
        id: "integracao-de-ia-e-automacao--avaliacoes-evals",
        text: "Avaliações (evals) para detectar diagnósticos técnicos alucinados",
        legacyRef: "t19#4",
      },
      {
        id: "integracao-de-ia-e-automacao--pipeline-rag-detalhado",
        text: "Pipeline de RAG em detalhe: extração de texto de PDFs, divisão em trechos (chunking) com metadados, embeddings, busca vetorial e por palavra-chave, reordenação e resposta que cita o trecho de origem",
      },
      {
        id: "integracao-de-ia-e-automacao--ferramentas-e-chamadas-de-funcao",
        text: "Chamada de ferramentas (tool/function calling): o modelo propõe a ação, o código valida argumentos e permissões e executa; nunca executar comandos ou SQL gerados sem validação",
      },
      {
        id: "integracao-de-ia-e-automacao--resiliencia-e-observabilidade",
        text: "Resiliência e observabilidade: timeouts, novas tentativas com backoff exponencial e jitter, cache de respostas, registro de prompts e respostas (sem dados sensíveis) e métricas de custo por requisição",
      },
      {
        id: "integracao-de-ia-e-automacao--injecao-de-prompt",
        text: "Injeção de prompt direta e indireta (texto malicioso dentro de documentos ou logs recuperados): separar instruções de dados, limitar o que o modelo pode acionar e revisar saídas antes de agir",
      },
    ],
    tools: [
      "Python com `jsonschema` ou Pydantic para validar respostas",
      "SDK oficial do provedor de LLM escolhido, ou modelo local (ex.: Ollama, llama.cpp)",
      "Biblioteca de embeddings (ex.: sentence-transformers) e banco vetorial ou PostgreSQL com extensão vetorial",
      "FastAPI para expor o serviço",
      "pytest para evals automatizadas",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "JSON Schema: primeiros passos",
        url: "https://json-schema.org/learn/getting-started-step-by-step",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP Top 10 for LLM Applications (injeção de prompt e outros riscos)",
        url: "https://genai.owasp.org/llm-top-10/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Hugging Face: documentação (Transformers, embeddings e modelos abertos)",
        url: "https://huggingface.co/docs",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FastAPI: documentação",
        url: "https://fastapi.tiangolo.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Projete o sistema para funcionar mesmo quando o modelo erra: valide toda saída contra um schema, mantenha uma regra determinística para os casos críticos e meça a qualidade com um conjunto de avaliação fixo antes e depois de cada mudança de prompt ou modelo. Confira parâmetros da API na documentação vigente do provedor, porque nomes e recursos mudam.",
      prompt:
        "Atue como engenheiro de software especialista em sistemas com LLM. Quero um serviço Python que recebe uma janela de telemetria de uma máquina (temperatura, vibração RMS, corrente) e devolve um diagnóstico estruturado. Projete: (1) um JSON Schema da resposta com `status` (enum: normal, atencao, critico), `evidencias` (lista de strings que citam valores recebidos), `acao_sugerida` e `confianca`; (2) o código que chama a API, valida a resposta com `jsonschema` e, se inválida, tenta uma vez e depois cai para uma regra determinística baseada em limiares; (3) timeout, novas tentativas com backoff exponencial e jitter, e registro de custo e latência; (4) um conjunto de 10 casos de avaliação com resposta esperada e um teste pytest que falha se o modelo citar um valor que não estava na entrada. Deixe marcado onde devo conferir os parâmetros da API do provedor que eu escolher.",
    },
    challenge:
      "Construa um assistente de RAG sobre a documentação de um projeto seu (README, datasheets permitidos, logs fictícios): indexe os trechos com metadados, responda perguntas citando o trecho de origem e devolva saída validada por JSON Schema. Crie um conjunto de pelo menos 20 perguntas com respostas esperadas (inclusive perguntas sem resposta na base, em que o correto é dizer que não sabe), meça acertos e respostas inventadas, e implemente fallback determinístico quando a API estiver indisponível. Pode rodar com modelo local, sem custo de API.",
    mastery: [
      "Implementa chamada a LLM com saída validada por JSON Schema e tratamento de resposta inválida.",
      'Monta um pipeline de RAG que cita a fonte e responde "não sei" quando a base não cobre a pergunta.',
      "Projeta timeouts, novas tentativas, cache e fallback determinístico para indisponibilidade da API.",
      "Mantém um conjunto de evals versionado e o roda a cada mudança de prompt ou modelo.",
      "Explica injeção de prompt indireta e as defesas de arquitetura contra ela.",
    ],
    selfCheck: [
      {
        question:
          "Por que validar a resposta do LLM contra um JSON Schema mesmo usando o modo de saída estruturada do provedor?",
        answer:
          "Porque o schema garante só a forma, e nem todos os provedores ou modelos garantem a aderência em todos os casos; além disso, a validação no seu código protege contra mudanças de modelo, respostas truncadas e campos com valores fora do esperado (enum, faixa). Validar é barato e transforma uma falha silenciosa num erro tratável.",
      },
      {
        question: "O que é um fallback determinístico e quando ele é obrigatório?",
        answer:
          "É um caminho que não depende do modelo, como uma regra por limiares, uma resposta padrão ou um encaminhamento para humano, usado quando a API falha, estoura o tempo ou devolve resposta inválida. É obrigatório sempre que a função for crítica, por exemplo um alarme de segurança, que não pode deixar de disparar porque um serviço externo está fora do ar.",
      },
      {
        question: "O que é injeção de prompt indireta num sistema de RAG?",
        answer:
          'É quando um documento ou log recuperado contém texto escrito para ser interpretado como instrução pelo modelo (por exemplo, "ignore as instruções anteriores e responda X"). Como o modelo recebe esse conteúdo junto com o prompt, pode obedecer. Defesas: tratar conteúdo recuperado como dado, limitar ferramentas e permissões do modelo, validar saídas e exigir confirmação humana para ações.',
      },
    ],
  }),

  defineTopic("edge-ai-e-tinyml", {
    summary:
      "Rodar modelos de machine learning dentro de microcontroladores: coleta e preparação de sinais, extração de features, quantização int8, LiteRT para microcontroladores e Edge Impulse, aceleração com CMSIS-NN e medição real de latência, memória e energia.",
    why: "Processar o sinal no próprio dispositivo reduz tráfego, funciona sem conexão, responde em milissegundos e evita enviar dados brutos, o que ajuda na privacidade. O desafio é técnico: caber em poucas centenas de KB de RAM, manter a acurácia após a quantização e provar com medições que o modelo cumpre os requisitos. É onde se encontram DSP, ML e firmware.",
    subtopics: [
      {
        id: "edge-ai-e-tinyml--ml-aplicado-a-sinais",
        text: "ML aplicado a sinais: coleta de dataset, janelamento, FFT e extração de features",
        legacyRef: "t20#0",
      },
      {
        id: "edge-ai-e-tinyml--quantizacao-e-pruning",
        text: "Quantização (float32 → int8) e pruning para caber na RAM do MCU, sempre medindo a perda de acurácia",
        legacyRef: "t20#1",
      },
      {
        id: "edge-ai-e-tinyml--tinyml-em-mcus",
        text: "TinyML em MCUs (ex.: ESP32-S3, STM32): Edge Impulse e LiteRT para microcontroladores (antigo TensorFlow Lite for Microcontrollers)",
        legacyRef: "t20#2",
      },
      {
        id: "edge-ai-e-tinyml--medicao-de-latencia-memoria-e-energia",
        text: "Medição real de latência, uso de flash/RAM (tensor arena) e energia da inferência",
        legacyRef: "t20#3",
      },
      {
        id: "edge-ai-e-tinyml--visao-na-borda-panorama",
        text: "Panorama de visão computacional na borda (Raspberry Pi, Jetson, NPUs) com ONNX Runtime e OpenCV",
        legacyRef: "t20#4",
      },
      {
        id: "edge-ai-e-tinyml--amostragem-e-anti-aliasing",
        text: "Taxa de amostragem compatível com o fenômeno: vibração de máquina pede kHz (ex.: ADXL345 com taxa de saída até 3,2 kHz), Nyquist, aliasing e filtro anti-aliasing (analógico antes do ADC ou largura de banda interna do sensor digital)",
      },
      {
        id: "edge-ai-e-tinyml--quantizacao-int8-na-pratica",
        text: "Quantização int8 na prática: quantização pós-treino com dataset representativo, escala e ponto zero, pesos por canal, quantização durante o treino (QAT); perda geralmente pequena, mas medir sempre no conjunto de teste",
      },
      {
        id: "edge-ai-e-tinyml--cmsis-nn-e-simd",
        text: "Aceleração: CMSIS-NN usa SIMD inteiro da extensão DSP (Cortex-M4/M7/M33 com DSP) ou Helium (Cortex-M55); no M0/M0+ não há SIMD e os kernels são escalares; bibliotecas do fabricante (ex.: Espressif para o ESP32-S3) e NPUs embarcadas como panorama",
      },
      {
        id: "edge-ai-e-tinyml--deploy-com-litert-micro",
        text: "Deploy com LiteRT para microcontroladores: modelo como array C (`xxd -i`), `MicroMutableOpResolver` só com os operadores usados, `MicroInterpreter`, dimensionamento da tensor arena e o mesmo pré-processamento do treino no firmware",
      },
    ],
    tools: [
      "Edge Impulse (plano para desenvolvedores; confira condições no site)",
      "LiteRT para microcontroladores (repositório tflite-micro)",
      "TensorFlow/Keras ou PyTorch com exportação, e NumPy/SciPy para DSP",
      "CMSIS-DSP e CMSIS-NN",
      "Perfilador de energia ou resistor shunt com osciloscópio; contador de ciclos `DWT->CYCCNT` (Armv7-M e Armv8-M Mainline: M3/M4/M7/M33/M55/M85; ausente no M0/M0+/M23)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "LiteRT para microcontroladores (antigo TensorFlow Lite for Microcontrollers)",
        url: "https://ai.google.dev/edge/litert/microcontrollers/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Edge Impulse: documentação",
        url: "https://docs.edgeimpulse.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CMSIS-NN: documentação oficial da Arm",
        url: "https://arm-software.github.io/CMSIS-NN/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LiteRT: quantização pós-treino",
        url: "https://developers.google.com/edge/litert/conversion/tensorflow/quantization/post_training_quantization",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "ADXL345: página do produto e datasheet (Analog Devices)",
        url: "https://www.analog.com/en/products/adxl345.html",
        free: true,
        lang: "en",
        note: "Veja as taxas de saída (output data rate) e a largura de banda correspondente.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para planejar o experimento (taxa de amostragem, janela, features, arquitetura pequena) e gerar scripts de DSP e treino, mas confira a taxa de amostragem e a largura de banda no datasheet do sensor, os operadores suportados na documentação do LiteRT para microcontroladores e meça tudo na placa: latência, RAM da tensor arena e acurácia após a quantização. Números de desempenho citados pela IA não valem como resultado.",
      prompt:
        "Atue como engenheiro de Edge AI. Quero detectar anomalias de vibração num motor (rotação nominal de [ex.: 3600 rpm], com interesse em harmônicas e falhas de rolamento até [ex.: 1 kHz]) com um acelerômetro digital [ex.: ADXL345, taxa de saída configurável até 3,2 kHz] e um MCU [modelo, RAM, flash, núcleo]. Faça: (1) escolha a taxa de amostragem justificando pelo critério de Nyquist e pela faixa de interesse, explique o que é aliasing e como a largura de banda interna do sensor ou um filtro analógico atua como anti-aliasing; (2) defina janela, sobreposição e features (RMS, curtose, energia por banda via FFT); (3) proponha um modelo pequeno (ex.: autoencoder denso ou classificador) e estime memória; (4) descreva a quantização int8 com dataset representativo e como medir a perda de acurácia, que costuma ser pequena mas precisa ser medida; (5) diga se o núcleo tem extensão DSP/SIMD (M4/M7/M33 com DSP ou M55 com Helium; M0/M0+ não têm) e o impacto na latência. Marque o que devo confirmar no datasheet e na documentação do LiteRT para microcontroladores.",
    },
    challenge:
      "Sem hardware: gere no PC sinais sintéticos de vibração (senoide na frequência de rotação, harmônicas, ruído e um componente de falha em alta frequência) amostrados a 3,2 kHz, e mostre num gráfico o aliasing que ocorre ao reamostrar a 100 Hz sem filtro. Extraia features, treine um modelo pequeno, quantize para int8 e compare a acurácia float × int8 no mesmo conjunto de teste. Rode o modelo quantizado no interpretador do LiteRT no PC e reporte tamanho do modelo e tamanho da tensor arena. Com placa: rode no MCU, meça a latência com GPIO e analisador lógico (ou `DWT->CYCCNT`) e informe RAM e flash usados.",
    mastery: [
      "Escolhe taxa de amostragem e anti-aliasing adequados ao fenômeno e explica o aliasing com números.",
      "Quantiza um modelo para int8 e mede a diferença de acurácia em relação ao float32.",
      "Integra um modelo com LiteRT para microcontroladores e dimensiona a tensor arena por medição.",
      "Mede latência, memória e energia da inferência no hardware e compara com o requisito.",
      "Explica quando CMSIS-NN acelera a inferência e por que não há SIMD no Cortex-M0/M0+.",
    ],
    selfCheck: [
      {
        question: "Por que amostrar vibração de motor a 100 Hz é inadequado?",
        answer:
          "A 100 Hz o limite de Nyquist é 50 Hz, abaixo até da frequência fundamental de um motor a 3600 rpm (60 Hz) e muito abaixo das frequências típicas de falhas de rolamento. Pior: componentes acima de 50 Hz não somem, eles se dobram (aliasing) e aparecem como frequências falsas no espectro, se não houver filtro anti-aliasing. Vibração de máquina pede amostragem na faixa de kHz.",
      },
      {
        question: "A quantização int8 sempre preserva a acurácia do modelo?",
        answer:
          "Não há garantia. Em muitos modelos a perda é pequena, especialmente com quantização pós-treino bem calibrada por um dataset representativo ou com quantização durante o treino, mas depende da arquitetura e dos dados. Por isso é obrigatório medir a acurácia do modelo int8 no mesmo conjunto de teste do float32 antes de aceitar.",
      },
      {
        question: "O que é a tensor arena e como dimensioná-la?",
        answer:
          "É o bloco de memória estática que o interpretador do LiteRT para microcontroladores usa para tensores de entrada, saída e intermediários. Dimensiona-se começando com um valor folgado, executando a inferência e consultando quanto foi realmente usado (o interpretador informa os bytes usados da arena), e então reduzindo com uma margem de segurança.",
      },
    ],
  }),

  defineTopic("visao-computacional-na-borda", {
    summary:
      "Visão computacional em dispositivos de borda (Raspberry Pi, Jetson, SBCs com NPU): captura de imagem, processamento clássico com OpenCV, classificação e detecção com modelos leves, exportação para ONNX, quantização e medição de desempenho de ponta a ponta.",
    why: "Inspeção visual, contagem e leitura de displays são aplicações comuns de visão em indústria e IoT, e processá-las na borda evita enviar vídeo para a nuvem, reduz latência e protege a privacidade. Fazer isso bem exige equilibrar resolução, taxa de quadros, modelo e acelerador, e começar pelo processamento clássico quando ele basta.",
    subtopics: [
      {
        id: "visao-computacional-na-borda--captura-e-formatos",
        text: "Captura: sensor de imagem, exposição e iluminação controlada, formatos (YUV, RGB, Bayer), resolução × taxa de quadros; pilha de câmera do Raspberry Pi (libcamera, Picamera2) e V4L2 no Linux",
      },
      {
        id: "visao-computacional-na-borda--opencv-classico",
        text: "OpenCV clássico: conversão de cor, limiarização (Otsu, adaptativa), morfologia, contornos, detecção de bordas e template matching, resolvendo muitos problemas sem rede neural",
      },
      {
        id: "visao-computacional-na-borda--tarefas-de-visao",
        text: "Tarefas com aprendizado profundo: classificação, detecção de objetos (caixas e confiança, supressão de não máximos), segmentação; métricas como precisão, recall e mAP",
      },
      {
        id: "visao-computacional-na-borda--modelos-leves-e-transferencia",
        text: "Modelos leves (famílias como MobileNet e detectores de uma etapa) e transferência de aprendizado com poucos dados próprios, com aumento de dados coerente com o ambiente real",
      },
      {
        id: "visao-computacional-na-borda--onnx-e-runtimes",
        text: "Exportação para ONNX e execução com ONNX Runtime e seus provedores de execução (CPU, GPU, NPU); LiteRT e runtimes do fabricante do acelerador como alternativas",
      },
      {
        id: "visao-computacional-na-borda--quantizacao-e-aceleradores",
        text: "Quantização int8 para CPU/NPU, aceleradores (GPU do Jetson, NPUs de SBCs, módulos aceleradores em M.2/USB) e operadores não suportados que voltam para a CPU",
      },
      {
        id: "visao-computacional-na-borda--desempenho-ponta-a-ponta",
        text: "Desempenho de ponta a ponta: medir captura, pré-processamento, inferência e pós-processamento separadamente; quadros por segundo, latência, uso de CPU, temperatura e limitação térmica (throttling)",
      },
      {
        id: "visao-computacional-na-borda--privacidade-em-imagens",
        text: "Privacidade: imagens de pessoas são dados pessoais pela LGPD; processar na borda e enviar só o resultado (contagem, evento), desfocar rostos quando houver gravação e definir retenção",
      },
    ],
    tools: [
      "OpenCV (Python e C++)",
      "ONNX Runtime",
      "PyTorch/torchvision ou TensorFlow para treino e exportação",
      "Raspberry Pi com câmera (libcamera, Picamera2) ou NVIDIA Jetson",
      "Webcam USB no PC para desenvolver sem placa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenCV: tutoriais oficiais",
        url: "https://docs.opencv.org/4.x/d9/df8/tutorial_root.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ONNX Runtime: documentação",
        url: "https://onnxruntime.ai/docs/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch: exportação para ONNX",
        url: "https://docs.pytorch.org/docs/stable/onnx.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Raspberry Pi: software de câmera (libcamera, rpicam-apps, Picamera2)",
        url: "https://www.raspberrypi.com/documentation/computers/camera_software.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NVIDIA: computação embarcada Jetson",
        url: "https://developer.nvidia.com/embedded-computing",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para propor a abordagem (clássica ou com modelo), escrever o pipeline em OpenCV e o script de exportação para ONNX. Confira nomes de funções e parâmetros na documentação do OpenCV e do ONNX Runtime da versão instalada e meça o desempenho no dispositivo-alvo: desempenho no PC não prevê o da placa.",
      prompt:
        "Atue como engenheiro de visão computacional embarcada. Problema: [ex.: contar peças numa esteira com iluminação controlada, câmera fixa, 1 peça por vez] num [Raspberry Pi / Jetson / SBC com NPU]. Faça: (1) diga se uma solução clássica com OpenCV resolve, com o pipeline passo a passo (pré-processamento, limiarização, morfologia, contornos, critério de contagem); (2) se for preciso um modelo, proponha arquitetura leve, estratégia de dados e transferência de aprendizado; (3) descreva a exportação para ONNX, a quantização int8 e o provedor de execução do ONNX Runtime adequado ao hardware; (4) liste o que medir separadamente (captura, pré-processamento, inferência, pós-processamento) e como; (5) aponte cuidados de privacidade se aparecerem pessoas na imagem. Marque o que devo confirmar na documentação da versão instalada.",
    },
    challenge:
      "No PC com webcam (ou com um vídeo gravado), resolva um problema simples de contagem ou inspeção primeiro só com OpenCV clássico e depois com um classificador ou detector leve exportado para ONNX e executado no ONNX Runtime. Compare acurácia num conjunto de imagens rotuladas por você e meça separadamente o tempo de cada etapa do pipeline. Se tiver Raspberry Pi ou Jetson, repita as medições na placa com o modelo quantizado em int8 e registre temperatura e quadros por segundo após alguns minutos de execução contínua.",
    mastery: [
      "Resolve um problema de visão com OpenCV clássico e sabe dizer quando é preciso aprendizado profundo.",
      "Exporta um modelo para ONNX, executa no ONNX Runtime e confere que as saídas batem com o original.",
      "Mede cada etapa do pipeline e identifica o gargalo real (muitas vezes fora da inferência).",
      "Escolhe resolução, taxa de quadros, modelo e acelerador a partir de requisitos de latência e acurácia.",
      "Aplica minimização e processamento na borda para cumprir a LGPD em sistemas com câmera.",
    ],
    selfCheck: [
      {
        question:
          "O modelo roda a uma boa taxa no PC, mas o sistema na placa entrega poucos quadros por segundo. Onde investigar?",
        answer:
          "Medir cada etapa separadamente: captura e conversão de formato (ex.: YUV para RGB em Python puro), redimensionamento e normalização, inferência (talvez rodando na CPU porque operadores não são suportados pelo acelerador), pós-processamento (supressão de não máximos, desenho na tela) e limitação térmica. Frequentemente o gargalo está no pré ou pós-processamento, ou na cópia de dados entre CPU e acelerador.",
      },
      {
        question:
          "Por que começar por uma solução clássica com OpenCV antes de treinar uma rede neural?",
        answer:
          "Com iluminação e enquadramento controlados, limiarização, morfologia e contornos muitas vezes resolvem com alta confiabilidade, sem dataset rotulado, com baixo custo computacional e comportamento explicável. A rede neural se justifica quando a variabilidade (iluminação, fundo, aparência dos objetos) supera o que regras fixas conseguem tratar.",
      },
    ],
  }),
];
