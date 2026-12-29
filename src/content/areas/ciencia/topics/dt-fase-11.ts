import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_11: Topic[] = [
  defineTopic("dt-rastreamento-e-registro-de-experimentos", {
    summary:
      "Como versionar dados de treino, código, hiperparâmetros, métricas e artefatos com MLflow e DVC para reconstruir qualquer modelo publicado e promover versões com rastreabilidade ponta a ponta.",
    why: "Sem registro estruturado de experimentos, um modelo que vai bem na validação perde o vínculo com o conjunto de dados, o pré-processamento e o commit exato que o geraram. Quando uma previsão falha meses depois em produção, a equipe não consegue reproduzir o artefato nem comparar com segurança se um retreino realmente superou a versão anterior.",
    subtopics: [
      {
        id: "dt-rastreamento-e-registro-de-experimentos--tres-eixos-de-versionamento",
        text: "Três eixos inseparáveis de linhagem em ML: código (hash do commit Git), conjunto de dados (hash imutável da foto de treino e validação) e artefato do modelo (pesos, pré-processador e assinatura de entrada)",
      },
      {
        id: "dt-rastreamento-e-registro-de-experimentos--mlflow-tracking",
        text: "Rastreamento com MLflow Tracking: organizar execuções em `experiments` e `runs`, registrar `params`, `metrics` por época ou fold, tags de contexto e `artifacts` (curvas de calibração, matriz de confusão e lista de features)",
      },
      {
        id: "dt-rastreamento-e-registro-de-experimentos--assinatura-e-ambiente",
        text: "Assinatura do modelo (`ModelSignature`) e manifesto de dependências (`requirements.txt` ou `conda.yaml`): registrar nomes, tipos e exemplo de entrada junto ao artefato para bloquear inferências com colunas trocadas ou bibliotecas incompatíveis",
      },
      {
        id: "dt-rastreamento-e-registro-de-experimentos--dvc-versionamento-de-dados",
        text: "Versionamento de dados e pipelines com DVC (Data Version Control): guardar arquivos grandes fora do Git via ponteiros `.dvc` por hash de conteúdo e encadear etapas reproduzíveis em `dvc.yaml` (`dvc repro`)",
      },
      {
        id: "dt-rastreamento-e-registro-de-experimentos--model-registry-e-aliases",
        text: "Registro central de modelos (MLflow Model Registry): versionamento numérico imutável, aliases de promoção (`champion`, `challenger`) e anotações de revisão separando o momento do treino do momento da publicação",
      },
      {
        id: "dt-rastreamento-e-registro-de-experimentos--comparacao-justa-de-experimentos",
        text: "Disciplina na comparação de execuções: fixar a mesma partição de validação, o mesmo corte temporal e a mesma função de custo antes de declarar um candidato vencedor no painel de experimentos",
      },
      {
        id: "dt-rastreamento-e-registro-de-experimentos--armazenamento-e-seguranca-de-artefatos",
        text: "Separação entre metadados e binários: usar banco relacional para o backend de rastreamento e armazenamento de objetos para artefatos grandes, evitando gravar arquivos pesados ou credenciais dentro do repositório Git",
      },
      {
        id: "dt-rastreamento-e-registro-de-experimentos--auditoria-de-reproducao",
        text: "Teste de reprodução limpa: clonar o commit registrado, restaurar os dados pelo DVC e rodar o script de treino em ambiente virgem para confirmar que o artefato obtido replica a métrica registrada",
      },
    ],
    tools: [
      "MLflow (`mlflow.log_params`, `mlflow.log_metrics`, `mlflow.sklearn`, Model Registry)",
      "DVC (`dvc init`, `dvc add`, `dvc.yaml`, `dvc repro`) integrado ao Git",
      "SQLite local como backend leve de rastreamento para experimentos em casa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MLflow Docs: MLflow Tracking (experimentos, parâmetros, métricas e artefatos)",
        url: "https://mlflow.org/docs/latest/tracking.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MLflow Docs: Model Registry (versionamento e aliases de modelos)",
        url: "https://mlflow.org/docs/latest/model-registry.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DVC Docs: Data Versioning (versionamento de dados com Git)",
        url: "https://dvc.org/doc/start/data-management/data-versioning",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para estruturar o arquivo `dvc.yaml` e revisar o conjunto mínimo de metadados a registrar no MLflow. Faça você mesmo o teste de reprodução limpa em um diretório separado para provar que nenhuma etapa ficou presa a um caderno local.",
      prompt:
        "Revise meu desenho de rastreamento de experimentos com DVC e MLflow para um modelo tabular.\n\nProblema: [ex.: previsão de risco de geada na Rede Serra Clara com LightGBM].\nEtapas do fluxo atual: [extração da tabela de treino, geração de features, treino com CV, calibração, avaliação final].\nO que estou registrando hoje no MLflow e no DVC:\n[liste parâmetros, artefatos e arquivos versionados, sem dados pessoais]\n\nTarefa:\n1. Apontar o que ainda falta registrar para que outra pessoa reproduza exatamente o mesmo modelo seis meses depois.\n2. Propor a divisão de estágios no `dvc.yaml` com entradas (`deps`), saídas (`outs`) e métricas (`metrics`).\n3. Sugerir critérios objetivos para mover o alias `challenger` para `champion` no Model Registry.\n\nRegras:\n- Mantenha a arquitetura executável em máquina local com SQLite e pasta de artefatos.\n- Não inclua exemplos de credenciais ou senhas.",
    },
    challenge:
      "Configure um repositório local para o modelo de alerta de geada da Rede Serra Clara usando DVC e MLflow com backend SQLite local. Crie um pipeline de três estágios em `dvc.yaml` (`preparar`, `treinar`, `avaliar`), execute três variações de hiperparâmetros registrando assinatura do modelo, métricas de validação, hash do commit Git e hash dos dados, e promova a melhor versão com o alias `champion` no Model Registry. Em seguida, altere uma semente, rode `dvc repro` e confirme que apenas os estágios afetados são reexecutados.",
    mastery: [
      "Versiona dados e código juntos usando DVC e Git sem subir arquivos pesados no histórico do repositório.",
      "Registra execuções completas no MLflow com assinatura de entrada, dependências e artefatos diagnósticos.",
      "Promove modelos entre `challenger` e `champion` no Model Registry com critérios objetivos de comparação.",
      "Reproduz um modelo registrado a partir do zero em ambiente limpo verificando equivalência das métricas.",
    ],
    selfCheck: [
      {
        question:
          "Se você já faz commit do código de treino no Git, por que ainda precisa versionar o conjunto de dados com DVC ou hash imutável?",
        answer:
          "O mesmo script de treino executado sobre uma tabela que recebeu correções retroativas, novas colunas ou linhas duplicadas produz um modelo diferente. Sem fixar a foto exata dos dados usados no treino e na validação, não é possível reproduzir nem auditar o artefato.",
      },
      {
        question:
          "Qual problema a assinatura (`ModelSignature`) do MLflow evita antes de um modelo ir para produção?",
        answer:
          "Ela declara explicitamente nomes, tipos numéricos e estrutura esperada das colunas de entrada e saída. Se um serviço enviar strings no lugar de floats ou omitir uma feature obrigatória, a validação falha imediatamente na borda em vez de produzir previsões silenciosamente corrompidas.",
      },
      {
        question:
          "Por que usar aliases como `champion` e `challenger` no Model Registry é mais seguro do que fixar o número da versão ou um caminho de arquivo no código de inferência?",
        answer:
          "Aliases desacoplam o serviço de inferência do número interno da versão. Você pode promover um novo modelo ou reverter para a versão anterior trocando o ponteiro do alias no registro, sem precisar editar e reimplantar o código da aplicação a cada retreino.",
      },
    ],
  }),

  defineTopic("dt-empacotamento-e-servir-modelos", {
    summary:
      "Como escolher entre inferência em lote e serviço online, empacotar pipelines completos de pré-processamento e modelo com ONNX Runtime ou formato nativo, e expor contratos validados em FastAPI respeitando orçamento de latência.",
    why: "Um modelo excelente preso em um caderno não gera valor, mas colocá-lo atrás de uma API mal validada ou com serialização insegura derruba serviços e expõe falhas de execução. Escolher o padrão de serviço adequado ao caso de uso e empacotar o pré-processamento junto ao estimador evita discrepâncias entre treino e produção.",
    subtopics: [
      {
        id: "dt-empacotamento-e-servir-modelos--lote-versus-online",
        text: "Inferência em lote (batch) versus online em tempo real: quando previsões agendadas gravadas em tabela resolvem com simplicidade e baixa latência de leitura, e quando a entrada nasce no instante da requisição exigindo API HTTP",
      },
      {
        id: "dt-empacotamento-e-servir-modelos--empacotar-pipeline-inteiro",
        text: "Empacotar pré-processamento junto com o estimador: serializar o `Pipeline`/`ColumnTransformer` completo em vez de reescrever escalonamento ou codificação na API, eliminando divergências sutis de cálculo",
      },
      {
        id: "dt-empacotamento-e-servir-modelos--formatos-e-seguranca-de-serializacao",
        text: "Formatos de persistência e risco de `pickle`: `joblib`/`pickle` executam código arbitrário ao carregar e quebram entre versões do scikit-learn; preferir formatos nativos seguros (`safetensors`, JSON/UBJ de boosters) ou ONNX",
      },
      {
        id: "dt-empacotamento-e-servir-modelos--exportacao-onnx-e-paridade",
        text: "Exportação para ONNX (Open Neural Network Exchange) e execução com ONNX Runtime: desacoplar o runtime de inferência do ambiente de treino, reduzir latência em CPU e testar paridade numérica (`np.allclose`) entre o modelo original e o arquivo `.onnx`",
      },
      {
        id: "dt-empacotamento-e-servir-modelos--servico-http-com-fastapi",
        text: "Serviço de inferência leve com FastAPI: carregar o modelo uma única vez no ciclo de vida (`lifespan`), expor endpoints `/health` e `/predict` e retornar versão do modelo junto à previsão e probabilidade calibrada",
      },
      {
        id: "dt-empacotamento-e-servir-modelos--contrato-de-entrada-e-validacao",
        text: "Contrato estrito de entrada com Pydantic: validar tipos, faixas físicas plausíveis (ex.: umidade entre 0% e 100%), campos ausentes e `NaN`/`inf`, rejeitando payloads inválidos com erro claro (`422`) antes de chamar o modelo",
      },
      {
        id: "dt-empacotamento-e-servir-modelos--orcamento-de-latencia-e-lotes",
        text: "Orçamento de latência (p50, p95, p99) e vazão: medir separadamente tempo de validação, busca de features e inferência; avaliar micro-lotes (batching) e controle de threads do runtime para evitar contenção de CPU",
      },
      {
        id: "dt-empacotamento-e-servir-modelos--logs-de-inferencia-para-auditoria",
        text: "Registro estruturado de cada previsão: gravar identificador da requisição, versão do modelo, vetor de entrada sanitizado, escore previsto e latência em milissegundos para alimentar monitoramento posterior",
      },
      {
        id: "dt-empacotamento-e-servir-modelos--fallback-operacional",
        text: "Plano de contingência (fallback): definir o comportamento seguro se o serviço de inferência ficar indisponível ou lento demais (como recuar para uma regra climática determinística na Rede Serra Clara)",
      },
    ],
    tools: [
      "ONNX Runtime (`onnxruntime.InferenceSession`) e conversores `skl2onnx` ou `torch.onnx`",
      "FastAPI com Pydantic para contratos de entrada/saída e documentação OpenAPI automática",
      "Pytest com `TestClient` e scripts de medição de latência p95/p99 em CPU",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "FastAPI: documentação oficial (contratos Pydantic, lifespan e testes)",
        url: "https://fastapi.tiangolo.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ONNX Runtime: tutorial oficial de modelos de ML tradicionais em ONNX",
        url: "https://onnxruntime.ai/docs/tutorials/traditional-ml.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Model Persistence (limites de pickle, segurança e ONNX)",
        url: "https://scikit-learn.org/stable/model_persistence.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar os validadores Pydantic e a lista de casos de borda do contrato HTTP (`NaN`, nulos, valores fora de faixa física). Sempre meça você mesmo a paridade numérica do artefato ONNX e a latência p95 na máquina-alvo.",
      prompt:
        "Revise o contrato de entrada e a estrutura do meu serviço FastAPI + ONNX Runtime para inferência de modelo tabular.\n\nCaso de uso: [ex.: previsão online de risco de geada para uma estação da Rede Serra Clara com orçamento de p95 < 50 ms].\nEsquema Pydantic e endpoint `/predict`:\n[cole o código, sem dados pessoais ou segredos]\n\nTarefa:\n1. Verificar se o modelo é carregado uma única vez no `lifespan` e não a cada requisição.\n2. Apontar entradas inválidas ou extremas (`NaN`, `inf`, strings, valores fisicamente impossíveis) que ainda passam pelo esquema atual.\n3. Checar se a resposta inclui metadados mínimos de rastreabilidade (versão do modelo, limiar aplicado, timestamp).\n4. Propor um teste de paridade entre o pipeline original em Python e a sessão ONNX Runtime.\n\nRegras:\n- Mantenha a solução enxuta; não proponha orquestradores complexos de cluster.\n- Não inclua tokens ou senhas fictícias.",
    },
    challenge:
      "Exporte um `Pipeline` treinado no scikit-learn (imputador + escalonador + classificador para alerta de geada da Rede Serra Clara) para formato `.onnx` com `skl2onnx` e valide paridade máxima absoluta menor que `1e-5` contra o modelo original em 200 exemplos. Monte uma API FastAPI carregando a sessão `onnxruntime` no `lifespan`, validando limites físicos com Pydantic e registrando logs estruturados em JSON. Meça a latência p50 e p95 em 500 requisições locais e documente um fallback determinístico.",
    mastery: [
      "Decide entre inferência em lote e serviço online justificando pela latência exigida e pela origem das features.",
      "Exporta pipelines completos para ONNX e verifica paridade numérica com o estimador original antes do deploy.",
      "Implementa um serviço FastAPI com carregamento único no `lifespan`, validação estrita de contrato e logs de inferência.",
      "Explica os riscos de segurança e portabilidade de `pickle` e define uma estratégia de fallback operacional.",
    ],
    selfCheck: [
      {
        question:
          "Por que carregar o arquivo do modelo dentro da função da rota `/predict` do FastAPI destrói o desempenho do serviço?",
        answer:
          "Ler o artefato do disco e inicializar o runtime a cada requisição adiciona dezenas ou centenas de milissegundos de latência e esgota memória sob requisições simultâneas. O artefato deve ser carregado uma única vez na inicialização (`lifespan`) e reutilizado.",
      },
      {
        question:
          "Qual é o principal risco de segurança ao carregar um arquivo `.pkl` ou `.joblib` vindo de fora do seu ambiente controlado?",
        answer:
          "O formato `pickle` do Python permite a execução de código arbitrário durante a desserialização. Um arquivo adulterado pode rodar comandos no servidor assim que `load()` for chamado. Formatos declarativos como ONNX ou `safetensors` eliminam essa superfície de execução.",
      },
      {
        question:
          "Quando a inferência em lote (batch) supera um serviço HTTP online para modelos preditivos?",
        answer:
          "Quando todas as features já estão disponíveis periodicamente (por exemplo, a cada hora ou uma vez por madrugada) e o conjunto de entidades a pontuar é conhecido. O lote simplifica a operação, tolera picos de consulta servindo resultados pré-calculados e facilita auditoria antes da publicação.",
      },
    ],
  }),

  defineTopic("dt-testes-para-sistemas-de-ml", {
    summary:
      "Como construir uma suíte automatizada em pytest para sistemas de ML cobrindo contrato de dados, fumaça de treino, determinismo, testes comportamentais de invariância e direcionalidade e portões de regressão de métricas.",
    why: "Testes unitários tradicionais verificam sintaxe e fluxo de código, mas um modelo de ML pode compilar sem exceções enquanto prevê probabilidades invertidas, ignora uma variável crítica ou degrada em um subgrupo essencial após uma refatoração. Testar explicitamente dados, comportamento e qualidade impede que regressões silenciosas alcancem a produção.",
    subtopics: [
      {
        id: "dt-testes-para-sistemas-de-ml--piramide-de-testes-em-ml",
        text: "Camadas de teste em sistemas de ML: testes de código de pré-processamento, testes de esquema e qualidade de dados de entrada, testes de execução do treino e testes de avaliação/comportamento do modelo treinado",
      },
      {
        id: "dt-testes-para-sistemas-de-ml--contrato-de-features",
        text: "Testes de contrato de features: validar nomes de colunas, tipos, ausência de duplicatas na chave de observação, proporção máxima de nulos e domínios permitidos antes de iniciar treino ou inferência",
      },
      {
        id: "dt-testes-para-sistemas-de-ml--teste-de-fumaca-e-overfit",
        text: "Testes de fumaça de treino (smoke tests): rodar o pipeline completo em um microconjunto sintético em poucos segundos verificando que a perda cai, nenhuma previsão sai `NaN`/`inf` e o artefato é gravado e recarregado corretamente",
      },
      {
        id: "dt-testes-para-sistemas-de-ml--determinismo-e-vazamento",
        text: "Testes automatizados de determinismo e ausência de vazamento: conferir que duas rodadas com a mesma semente geram previsões idênticas e que embaralhar o rótulo derruba a métrica para o nível do acaso",
      },
      {
        id: "dt-testes-para-sistemas-de-ml--testes-de-invariancia",
        text: "Testes comportamentais de invariância (INV): verificar que perturbações irrelevantes (como trocar o código identificador do talhão, espaços extras no texto ou ordem de linhas no lote) não alteram a previsão além de uma tolerância mínima",
      },
      {
        id: "dt-testes-para-sistemas-de-ml--testes-de-direcionalidade",
        text: "Testes comportamentais de direcionalidade (DIR): verificar relações monotônicas esperadas pelo domínio (por exemplo, baixar a temperatura mínima prevista de `4°C` para `-3°C`, mantendo o resto fixo, não pode reduzir a probabilidade de alerta de geada)",
      },
      {
        id: "dt-testes-para-sistemas-de-ml--portoes-de-regressao-e-fatias",
        text: "Portões de regressão de métricas (quality gates): exigir que o modelo candidato supere a linha de base e não regrida em PR-AUC, calibração nem nas fatias críticas (como estações de maior altitude) antes de liberar a publicação",
      },
      {
        id: "dt-testes-para-sistemas-de-ml--separacao-testes-rapidos-e-lentos",
        text: "Organização da suíte com marcadores do `pytest`: manter testes de contrato, fumaça e comportamento rápidos para rodar a cada commit, e separar avaliações completas sobre conjuntos grandes em etapas dedicadas",
      },
    ],
    tools: [
      "pytest (`pytest.mark`, fixtures, parametrização) para automatizar toda a suíte de ML",
      "NumPy (`np.testing.assert_allclose`) para asserções numéricas com tolerância explícita",
      "scikit-learn e dados sintéticos versionados para testes determinísticos de fumaça e comportamento",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "pytest: documentação oficial (fixtures, parametrização e marcadores)",
        url: "https://docs.pytest.org/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Testing and Debugging in Machine Learning",
        url: "https://developers.google.com/machine-learning/testing-debugging",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Common pitfalls and recommended practices",
        url: "https://scikit-learn.org/stable/common_pitfalls.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar uma matriz de casos de teste de invariância e direcionalidade específicos do seu domínio (o que deve permanecer igual e o que deve subir ou cair). Escreva e rode as asserções em `pytest` contra o modelo real e contra um modelo propositalmente quebrado para provar que os testes detectam falhas.",
      prompt:
        "Proponha uma suíte de testes comportamentais e de regressão em `pytest` para meu modelo preditivo.\n\nModelo e domínio: [ex.: classificador de risco de geada da Rede Serra Clara usando temperatura, ponto de orvalho, vento, umidade e altitude].\nFatias críticas de desempenho: [ex.: talhões acima de 1.100 m e períodos de inverno seco].\nBugs que já aconteceram ou que temo acontecer: [liste].\n\nTarefa:\n1. Escrever 3 testes de invariância e 3 testes de direcionalidade específicos das variáveis informadas.\n2. Propor um teste de fumaça de treino e um teste de sanidade contra vazamento (embaralhamento de rótulo).\n3. Definir as asserções de portão de regressão (métrica global + fatias críticas + calibração).\n\nRegras:\n- Cada teste deve falhar se eu quebrar o modelo de propósito (explique qual mutação derruba cada teste).\n- Não solicite dados pessoais.",
    },
    challenge:
      "Escreva uma suíte completa em `pytest` para um pipeline preditivo de alerta de geada da Rede Serra Clara contendo: (1) validação de contrato de entrada, (2) teste de fumaça de treino em 100 linhas sintéticas, (3) teste de invariância à permutação de linhas do lote, (4) dois testes de direcionalidade física (queda de temperatura aumenta ou mantém risco; queda de umidade relativa sem frio extremo não dispara falso alerta), e (5) portão de regressão global e na fatia de alta altitude. Prove a eficácia da suíte introduzindo dois defeitos intencionais e verificando que os testes correspondentes falham.",
    mastery: [
      "Escreve testes automatizados de contrato de features e de fumaça de treino que rodam em segundos no `pytest`.",
      "Projeta testes de invariância e direcionalidade baseados em restrições reais do domínio.",
      "Implementa um teste de permutação de rótulos para detectar vazamento de dados automaticamente.",
      "Define portões de regressão que cobrem tanto a métrica agregada quanto fatias críticas e calibração.",
    ],
    selfCheck: [
      {
        question:
          "Você embaralhou aleatoriamente o vetor de rótulos `y_train` e rodou o pipeline, mas o modelo ainda atingiu ROC-AUC de 0,78 na validação. O que esse teste acabou de provar?",
        answer:
          "Provou a existência de vazamento de dados ou erro grave no código de avaliação. Com rótulos embaralhados, não há sinal real entre `X` e `y`, então um pipeline íntegro deve obter ROC-AUC próxima de 0,50.",
      },
      {
        question:
          "Por que um portão de regressão que checa apenas o F1 global pode aprovar uma atualização perigosa?",
        answer:
          "Uma melhora pequena na fatia majoritária (talhões em altitude média) pode mascarar uma queda severa em uma fatia menor e crítica (talhões acima de 1.200 m onde geadas são mais severas). O portão precisa impor pisos mínimos por fatia crítica.",
      },
      {
        question:
          "Qual é a diferença entre um teste de invariância e um teste de direcionalidade em ML?",
        answer:
          "O teste de invariância verifica que mudar algo irrelevante (como ordem das linhas no lote ou um metadado que não entra no modelo) mantém a previsão praticamente idêntica. O teste de direcionalidade altera uma variável influente em um sentido conhecido e verifica que a previsão se move na direção esperada pelo domínio.",
      },
    ],
  }),

  defineTopic("dt-drift-e-monitoramento-de-modelos", {
    summary:
      "Como detectar degradação silenciosa de modelos em produção monitorando data drift, prediction drift, concept drift e calibração sob rótulos atrasados, usando estatísticas como PSI e teste KS para acionar retreinos com critério.",
    why: "Diferente de um serviço de software comum que quebra com erro 500, um modelo preditivo continua respondendo 200 OK mesmo quando o clima muda, um sensor descalibra ou o comportamento do sistema se transforma. Monitorar distribuições de entrada, saída e erro real conforme os rótulos chegam evita tomar decisões meses com um modelo obsoleto.",
    subtopics: [
      {
        id: "dt-drift-e-monitoramento-de-modelos--taxonomia-de-drift",
        text: "Taxonomia das mudanças em produção: data drift (mudança em `P(X)`, covariáveis), prediction drift (mudança em `P(y_hat)`), label drift (mudança em `P(y)`) e concept drift (mudança na relação `P(y | X)`)",
      },
      {
        id: "dt-drift-e-monitoramento-de-modelos--psi-e-divisoes",
        text: "PSI (Population Stability Index) para variáveis numéricas e categóricas: comparar proporções por faixa entre janela de referência e janela atual; atenção a faixas vazias, escolha de quantis de referência e sensibilidade ao tamanho da amostra",
      },
      {
        id: "dt-drift-e-monitoramento-de-modelos--ks-wasserstein-e-jensen-shannon",
        text: "Estatísticas complementares de distribuição: teste de Kolmogorov-Smirnov (KS) para variáveis contínuas (com cuidado para valor-p sempre minúsculo em amostras gigantes), distância de Wasserstein e divergência de Jensen-Shannon para quantificar magnitude real da mudança",
      },
      {
        id: "dt-drift-e-monitoramento-de-modelos--sazonalidade-vs-drift-real",
        text: "Distinguir drift problemático de sazonalidade esperada: comparar julho atual com fevereiro dispara alarme falso em estações da Rede Serra Clara; escolher a janela de referência correta (mesma estação do ano anterior ou janela móvel validada)",
      },
      {
        id: "dt-drift-e-monitoramento-de-modelos--rotulos-atrasados-e-proxies",
        text: "Monitoramento com rótulos atrasados (delayed labels): quando o desfecho real só chega dias ou semanas depois, acompanhar integridade das features, taxa de nulos, distribuição das probabilidades previstas e métricas proxy antes de fechar a métrica definitiva",
      },
      {
        id: "dt-drift-e-monitoramento-de-modelos--degradacao-de-calibracao",
        text: "Monitorar calibração e volume de alertas em produção: um modelo pode manter boa ordenação (ROC-AUC estável) enquanto suas probabilidades deslocam e dobram o volume de alertas falsos acima do limiar operacional",
      },
      {
        id: "dt-drift-e-monitoramento-de-modelos--priorizar-features-importantes",
        text: "Evitar fadiga de alertas em tabelas largas: monitorar dezenas de features sem critério gera alarmes diários; priorizar drift nas variáveis de maior importância (SHAP/permutação) e no escore de saída",
      },
      {
        id: "dt-drift-e-monitoramento-de-modelos--relatorios-com-evidently",
        text: "Relatórios e testes automatizados com Evidently: gerar painéis de drift de dados, desempenho e qualidade de entrada comparando referência e produção em lotes periódicos",
      },
      {
        id: "dt-drift-e-monitoramento-de-modelos--gatilhos-e-estrategias-de-retreino",
        text: "Políticas de retreino: retreino agendado versus orientado a gatilho (queda de métrica, perda de calibração ou drift sustentado), decidindo entre recalibrar apenas o limiar, retreinar com janela recente ou revisar features",
      },
    ],
    tools: [
      "Evidently (`evidently`) para relatórios de data drift, qualidade de entrada e desempenho",
      "SciPy (`scipy.stats.ks_2samp`, `wasserstein_distance`) e NumPy para cálculo auditável de PSI e distância",
      "Logs de inferência cruzados com tabela de desfechos reais quando disponíveis",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Evidently AI: catálogo oficial de métricas de drift e qualidade de modelos",
        url: "https://docs.evidentlyai.com/metrics/all_metrics",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Testing and Debugging in Machine Learning (monitoramento em produção)",
        url: "https://developers.google.com/machine-learning/testing-debugging",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SciPy Stats: teste KS de duas amostras e distância de Wasserstein",
        url: "https://docs.scipy.org/doc/scipy/reference/stats.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar a escolha da janela de referência, os limiares de alerta e o plano de resposta para cada tipo de drift. Confirme sempre se a mudança detectada afetou o erro real ou a calibração antes de acionar um retreino automático.",
      prompt:
        "Revise meu plano de monitoramento de drift e gatilhos de retreino para um modelo preditivo em produção.\n\nModelo e frequência: [ex.: previsão diária de geada na Rede Serra Clara; rótulo real observado 24 h depois].\nJanela de referência escolhida: [descreva].\nMétricas de drift e limiares configurados: [PSI, Wasserstein, taxa de nulos, Brier score, taxa de alertas].\n\nTarefa:\n1. Verificar se a janela de referência está protegida contra falsos alarmes de sazonalidade.\n2. Apontar como priorizar alertas apenas nas features mais influentes para evitar fadiga operacional.\n3. Definir uma árvore de decisão curta: quando um alerta pede inspeção de sensor/upstream, quando pede apenas recalibração e quando pede retreino completo.\n\nRegras:\n- Considere o atraso real na chegada dos rótulos.\n- Não solicite dados pessoais.",
    },
    challenge:
      "Simule três meses de inferência de um modelo de geada da Rede Serra Clara injetando dois incidentes realistas: (1) descalibração súbita de `+3°C` em um sensor de temperatura (data drift de sensor) na semana 5, e (2) mudança no critério de dano por geada após troca de variedade de muda (concept drift) na semana 9. Implemente um script com SciPy e Evidently que calcule PSI, distância de Wasserstein, prediction drift e Brier score semanal (com atraso de 24 h nos rótulos) e verifique qual sinal dispara primeiro em cada incidente.",
    mastery: [
      "Distingue data drift, prediction drift e concept drift e sabe qual sinal detecta cada um.",
      "Calcula e interpreta PSI, distância de Wasserstein e teste KS sem cair na armadilha de valores-p minúsculos em amostras grandes.",
      "Escolhe janelas de referência compatíveis com a sazonalidade do domínio e prioriza features de maior impacto.",
      "Define uma política disciplinada de resposta separando erro de entrada, recalibração e retreino do modelo.",
    ],
    selfCheck: [
      {
        question:
          "Com 200.000 previsões por semana, o teste KS retornou `p = 0,0001` para uma feature cuja média mudou de `14,20°C` para `14,24°C`. Você deve acionar retreino imediato?",
        answer:
          "Não. Com amostras muito grandes, testes de hipótese como o KS detectam diferenças minúsculas e operacionalmente irrelevantes como estatisticamente significativas. Avalie a magnitude prática (distância de Wasserstein, PSI ou impacto na calibração e na métrica de erro) antes de agir.",
      },
      {
        question:
          "Como é possível haver concept drift forte mesmo quando o PSI de todas as features de entrada permanece abaixo de 0,05?",
        answer:
          "Porque a distribuição das entradas `P(X)` pode continuar igual enquanto a relação entre entradas e desfecho `P(y | X)` muda — por exemplo, uma nova variedade de cultura passa a sofrer dano a `1°C` em vez de `-1°C`. Só o acompanhamento dos rótulos reais (ou proxies próximos) revela concept drift puro.",
      },
      {
        question:
          "Por que retreinar automaticamente o modelo assim que um alerta de data drift dispara pode piorar a produção?",
        answer:
          "Se o drift veio de um sensor quebrado ou de uma coluna corrompida na ingestão, retreinar automaticamente incorpora dados defeituosos nos pesos do modelo. Primeiro se investiga a integridade dos dados; só se treina novamente quando a mudança reflete a realidade operacional.",
      },
    ],
  }),

  defineTopic("dt-implantacao-segura-sombra-e-canario", {
    summary:
      "Como colocar novas versões de modelos em produção com risco controlado usando modo sombra, publicação canário, rollback imediato, prevenção de desalinhamento treino-serviço e proteção contra ciclos de retroalimentação.",
    why: "Mesmo passando em todos os testes offline, um modelo novo pode se comportar de forma inesperada sob dados vivos por diferenças sutis no cálculo de features, latência real ou reação do ambiente às próprias previsões. Estratégias graduais de publicação permitem medir o impacto em tráfego real sem expor toda a operação a uma falha de uma vez.",
    subtopics: [
      {
        id: "dt-implantacao-segura-sombra-e-canario--modo-sombra",
        text: "Implantação em modo sombra (shadow deployment): enviar cópia do tráfego real ao modelo candidato, registrar previsões e latência em paralelo sem agir sobre elas, mantendo a decisão no modelo atual para validar estabilidade e distribuição de saídas",
      },
      {
        id: "dt-implantacao-segura-sombra-e-canario--publicacao-canario",
        text: "Publicação canário (canary release): direcionar uma fração pequena e controlada de entidades (ex.: 5% dos talhões) para a decisão do novo modelo, acompanhando métricas guardrail, taxa de erro e latência antes de ampliar para 25%, 50% e 100%",
      },
      {
        id: "dt-implantacao-segura-sombra-e-canario--campeao-desafiante-e-ab",
        text: "Avaliação campeão versus desafiante (champion-challenger): quando a decisão do modelo altera o resultado futuro, o modo sombra não basta; usar divisão randomizada em canário ou teste A/B para medir o ganho líquido real",
      },
      {
        id: "dt-implantacao-segura-sombra-e-canario--training-serving-skew",
        text: "Desalinhamento treino-serviço (training-serving skew): divergências causadas por fórmulas duplicadas em SQL e Python, fusos horários diferentes, preenchimento de nulos distinto ou janelas de agregação que usam dado mais atrasado online do que no treino",
      },
      {
        id: "dt-implantacao-segura-sombra-e-canario--log-and-wait-de-features",
        text: "Padrão registrar-no-serviço-para-treinar (log-and-wait): gravar o vetor exato de features visto no momento da inferência online e usá-lo depois para compor futuras tabelas de treino e auditar paridade ponto a ponto",
      },
      {
        id: "dt-implantacao-segura-sombra-e-canario--rollback-e-imutabilidade",
        text: "Rollback seguro em minutos: manter artefatos imutáveis no Model Registry, preservar compatibilidade de esquema da resposta e testar previamente a volta do alias `champion` para a versão anterior",
      },
      {
        id: "dt-implantacao-segura-sombra-e-canario--feedback-loops",
        text: "Ciclos de retroalimentação (feedback loops): quando a ação disparada pelo modelo impede o evento que ele prevê (ex.: aquecer o pomar evita a geada prevista), o registro futuro parece um falso positivo se o histórico não guardar qual intervenção foi tomada",
      },
      {
        id: "dt-implantacao-segura-sombra-e-canario--holdout-continuo-e-exploracao",
        text: "Controle contínuo e registro de intervenção: registrar sempre a política e a ação aplicada junto ao desfecho e, quando eticamente e operacionalmente viável, manter pequena fração de controle ou exploração para evitar cegueira em futuros retreinos",
      },
    ],
    tools: [
      "MLflow Model Registry (aliases `champion` e `challenger`) para controle de versão e rollback",
      "Logs estruturados comparando previsões do modelo atual e do modelo sombra pelo mesmo `request_id`",
      "Scripts Python de auditoria de paridade entre features reconstruídas offline e features registradas no serviço",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: Rules of Machine Learning (training-serving skew e feedback loops)",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MLflow Docs: Model Registry (promoção e rollback via aliases)",
        url: "https://mlflow.org/docs/latest/model-registry.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Testing and Debugging in Machine Learning (monitoramento de lançamento)",
        url: "https://developers.google.com/machine-learning/testing-debugging",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar seu roteiro de lançamento (critérios de avanço de sombra para canário e critérios objetivos de rollback) e para caçar possíveis fontes de training-serving skew entre o script de treino e o código do serviço.",
      prompt:
        "Revise meu plano de lançamento gradual (sombra -> canário -> 100%) e cheque riscos de training-serving skew.\n\nModelo atual (`champion`) e candidato (`challenger`): [descreva brevemente].\nComo as features são geradas no treino versus na inferência online:\n[descreva as fontes e transformações, sem dados pessoais]\nAção tomada quando o modelo dispara alerta: [ex.: acionar irrigação anti-geada na Rede Serra Clara].\n\nTarefa:\n1. Apontar três pontos prováveis de training-serving skew entre o fluxo de treino e o de inferência.\n2. Definir critérios objetivos de aprovação para sair do modo sombra, avançar o canário e acionar rollback automático.\n3. Explicar como o feedback loop dessa ação afetará o próximo retreino e quais colunas extras preciso gravar nos logs hoje.\n\nRegras:\n- Mantenha critérios mensuráveis (sem expressões vagas como 'se parecer bom').\n- Não proponha infraestrutura pesada de cluster sem necessidade.",
    },
    challenge:
      "Simule em Python um roteador local que executa o modelo `champion` e o `challenger` em modo sombra sobre 500 requisições da Rede Serra Clara, gravando ambos os escores e tempos em um log JSONL. Injete deliberadamente um training-serving skew em uma feature do serviço (ex.: temperatura em graus Fahrenheit em vez de Celsius em 10% das estações ou média móvel com janela diferente) e escreva um auditor automático que detecte o desvio comparando features logadas online com a tabela offline e acione uma regra de bloqueio de promoção.",
    mastery: [
      "Explica a diferença prática entre modo sombra, publicação canário e teste A/B de modelos, sabendo o que cada etapa valida.",
      "Identifica e corrige fontes de training-serving skew usando auditoria de features registradas no serviço.",
      "Projeta procedimentos de rollback rápido apoiados em artefatos imutáveis e aliases no registro de modelos.",
      "Reconhece feedback loops gerados pelas próprias ações do modelo e registra a intervenção aplicada para proteger retreinos futuros.",
    ],
    selfCheck: [
      {
        question:
          "O modo sombra provou que o novo modelo tem baixa latência e não gera erros HTTP. Isso já prova que ele aumentará o retorno operacional ao substituir o antigo?",
        answer:
          "Não. O modo sombra não age sobre o mundo real, portanto não mede como a operação reage às novas previsões nem comprova ganho líquido em relação ao modelo atual quando as decisões diferem. Para isso é necessária uma etapa canário controlada ou um experimento A/B.",
      },
      {
        question:
          "Na Rede Serra Clara, sempre que o modelo prevê geada com probabilidade acima de 0,7, os aquecedores são ligados e a lavoura não sofre dano. O que acontece se você treinar a próxima versão tratando esses dias como negativos (`sem_dano = 0`)?",
        answer:
          "Ocorre um feedback loop clássico: o modelo aprende erroneamente que condições extremas de frio não causam dano porque a intervenção evitou a perda, passando a deixar de disparar alertas nos episódios mais perigosos. É obrigatório registrar a ação tomada e separar eventos com intervenção ao preparar o novo treino.",
      },
      {
        question:
          "Qual é a forma mais direta de provar se existe training-serving skew em uma feature calculada em tempo real?",
        answer:
          "Registrar o valor exato da feature usado durante a inferência online (log-and-wait) e compará-lo, para os mesmos identificadores e carimbos de tempo, com o valor produzido pelo pipeline de treino offline. Divergências sistemáticas apontam imediatamente o bug de código, fuso ou atraso.",
      },
    ],
  }),

  defineTopic("dt-governanca-privacidade-e-model-cards", {
    summary:
      "Como documentar limites, riscos e desempenho por subgrupo em Model Cards, aplicar o NIST AI RMF e os princípios da LGPD ao ciclo de treino e estruturar auditoria e explicabilidade para decisões automatizadas.",
    why: "Um modelo estatisticamente preciso ainda pode causar danos sérios se for reutilizado fora do escopo para o qual foi validado, treinado com dados sem base legal ou operado sem trilha auditável quando alguém contesta uma decisão. Governança prática transforma responsabilidade legal e técnica em artefatos versionados junto ao código.",
    subtopics: [
      {
        id: "dt-governanca-privacidade-e-model-cards--estrutura-model-card",
        text: "Model Cards como ficha técnica versionada: objetivo pretendido, usos explicitamente fora de escopo, origem e recorte temporal dos dados de treino, métricas globais e por subgrupo, calibração, limitações conhecidas e plano de monitoramento",
      },
      {
        id: "dt-governanca-privacidade-e-model-cards--datasheet-de-dados",
        text: "Documentação dos dados de treino (Datasheets for Datasets): registrar como os rótulos foram produzidos, taxas de ausência, filtros aplicados, potenciais vieses de coleta e condições de licenciamento ou consentimento",
      },
      {
        id: "dt-governanca-privacidade-e-model-cards--nist-ai-rmf",
        text: "Estrutura do NIST AI RMF (Artificial Intelligence Risk Management Framework): organizar a gestão de risco em quatro funções contínuas — Governar (Govern), Mapear (Map), Medir (Measure) e Gerenciar (Manage) — com responsáveis definidos",
      },
      {
        id: "dt-governanca-privacidade-e-model-cards--lgpd-principios-no-treino",
        text: "Princípios da LGPD (Lei 13.709/2018, consulta em 12/2026) no ciclo de modelagem: finalidade específica, adequação, necessidade (minimização de atributos pessoais), base legal documentada e não discriminação abusiva; dados que não são necessários ao modelo não entram na tabela de treino",
      },
      {
        id: "dt-governanca-privacidade-e-model-cards--lgpd-art20-decisao-automatizada",
        text: "Revisão de decisões automatizadas na LGPD (art. 20, Lei 13.709/2018 com redação alterada pela Lei 13.853/2019, consulta em 12/2026): o titular tem direito de pedir revisão de decisões tomadas unicamente por tratamento automatizado que afetem seus interesses e informações claras sobre critérios e procedimentos, observados segredos comercial e industrial (a redação sancionada retirou a exigência expressa de revisão 'por pessoa natural')",
      },
      {
        id: "dt-governanca-privacidade-e-model-cards--vazamento-de-privacidade-em-modelos",
        text: "Riscos de privacidade próprios do modelo: ataques de inferência de pertencimento (membership inference) quando modelos sobreajustados memorizam registros individuais, reidentificação via quasi-identificadores e retenção indevida de dados brutos em artefatos",
      },
      {
        id: "dt-governanca-privacidade-e-model-cards--trilha-de-auditoria-de-decisoes",
        text: "Trilha auditável de decisões automatizadas: vincular cada decisão registrada à versão exata do modelo, ao limiar vigente, às principais contribuições locais (como SHAP) e ao canal humano de contestação",
      },
      {
        id: "dt-governanca-privacidade-e-model-cards--ciclo-de-revisao-e-aposentadoria",
        text: "Ciclo de vida completo de governança: revisão periódica de equidade e drift, critérios formais de desativação (sunsetting) quando o risco supera o benefício e registro de incidentes pós-produção",
      },
    ],
    tools: [
      "Model Card em Markdown versionado no repositório ao lado do código e do MLflow",
      "Fairlearn para gerar tabelas de métricas desagregadas por subgrupo para o Model Card",
      "Listas de checagem baseadas no NIST AI RMF e nas orientações públicas da ANPD",
    ],
    resources: [
      {
        kind: "norma",
        title: "NIST: Artificial Intelligence Risk Management Framework (AI RMF 1.0)",
        url: "https://www.nist.gov/itl/ai-risk-management-framework",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title:
          "ANPD: portal oficial da Autoridade Nacional de Proteção de Dados (guias e orientações LGPD)",
        url: "https://www.gov.br/anpd/pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Fairlearn: guia do usuário para avaliação de equidade e documentação de modelos",
        url: "https://fairlearn.org/main/user_guide/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Fairness Overview e boas práticas de documentação de ML",
        url: "https://developers.google.com/machine-learning/fairness-overview",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Preencha primeiro os dados factuais do seu modelo (métricas por fatia, origem dos dados, limitações conhecidas) e use a IA para revisar se o Model Card deixou lacunas de uso fora de escopo ou riscos operacionais. Nunca confie na IA para dar parecer jurídico final sobre LGPD: valide sempre no texto oficial da lei e com a área jurídica.",
      prompt:
        "Revise o rascunho do meu Model Card sob a ótica das funções Mapear, Medir e Gerenciar do NIST AI RMF.\n\nModelo: [ex.: classificador de risco de geada e priorização de visita técnica da Rede Serra Clara — sem dados pessoais].\nRascunho atual do Model Card:\n[cole o texto, sem dados pessoais]\n\nTarefa:\n1. Apontar seções ausentes ou vagas (especialmente usos fora de escopo, desempenho por subgrupo, calibração e plano de desativação).\n2. Levantar três modos de uso indevido prováveis caso outra equipe reutilize o modelo sem consultar os autores.\n3. Se o modelo passasse a afetar pessoas naturais em outro contexto, listar quais controles mínimos seriam necessários para atender ao princípio de minimização e ao direito de revisão (art. 20 da LGPD).\n\nRegras:\n- Não redija parecer jurídico definitivo; destaque o que exige confirmação legal.\n- Baseie a crítica apenas nas informações fornecidas.",
    },
    challenge:
      "Redija um Model Card completo em Markdown (`MODEL_CARD.md`) para o modelo de alerta de geada da Rede Serra Clara contendo: contexto e dono, uso pretendido e três usos explicitamente proibidos, origem e janelas dos dados, tabela de desempenho global e por fatia de altitude (PR-AUC, taxa de falsos positivos, Brier score), análise de incerteza/limitações, plano de monitoramento de drift e critérios de rollback ou desativação. Inclua uma seção curta de avaliação de risco seguindo as quatro funções do NIST AI RMF.",
    mastery: [
      "Produz um Model Card completo e versionado com usos fora de escopo, métricas por subgrupo e limites conhecidos.",
      "Mapeia riscos de um sistema preditivo nas quatro funções do NIST AI RMF (Governar, Mapear, Medir e Gerenciar).",
      "Aplica minimização de dados e explica com precisão os requisitos de transparência e revisão do art. 20 da LGPD.",
      "Desenha uma trilha auditável vinculando decisões automatizadas à versão do modelo, ao limiar e ao canal de contestação.",
    ],
    selfCheck: [
      {
        question:
          "Por que um Model Card precisa listar explicitamente usos fora de escopo se já descreve o uso pretendido?",
        answer:
          "Na prática, modelos publicados são frequentemente reaproveitados por outras equipes em contextos parecidos mas distintos (como usar um alerta de geada validado em pomares de altitude para precificar seguro rural). Declarar explicitamente o que o modelo não foi validado para fazer previne uso indevido.",
      },
      {
        question:
          "Segundo o art. 20 da LGPD (com a alteração da Lei 13.853/2019), o que um titular pode solicitar diante de uma decisão tomada unicamente por modelo automatizado?",
        answer:
          "Pode solicitar a revisão da decisão que afete seus interesses e informações claras e adequadas sobre os critérios e procedimentos utilizados, observados os segredos comercial e industrial. Embora a alteração legal tenha retirado a exigência expressa de revisão 'por pessoa natural', o controlador continua obrigado a oferecer mecanismo efetivo de revisão e transparência.",
      },
      {
        question:
          "Remover a coluna de nome e CPF da tabela de treino garante que o modelo não vaza privacidade nem discrimina grupos protegidos?",
        answer:
          "Não. Combinações de atributos restantes (como CEP, idade e faixa de renda) podem atuar como quasi-identificadores ou proxies de atributos sensíveis, e um modelo muito sobreajustado pode memorizar registros raros, ficando vulnerável a inferência de pertencimento.",
      },
    ],
  }),
];
