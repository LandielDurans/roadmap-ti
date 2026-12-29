import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_09: Topic[] = [
  defineTopic("ed-lote-versus-streaming", {
    summary:
      "Escolher entre processamento em lote, micro-lote e streaming contínuo comparando a latência que o negócio realmente consegue acionar com o custo operacional de manter fluxos 24 horas no ar.",
    why: "Adotar streaming contínuo para alimentar um painel consultado uma vez por dia acrescenta estado distribuído, monitoramento de atraso e tratamento de eventos fora de ordem sem gerar valor proporcional. Por outro lado, esperar uma carga noturna para avisar que uma câmara fria da Rota Verde Fluvial passou do limite de temperatura faz perder a carga antes do amanhecer. Saber classificar o requisito de latência evita tanto plataformas complexas sem uso quanto respostas tardias.",
    subtopics: [
      {
        id: "ed-lote-versus-streaming--espectro-de-latencia",
        text: "Espectro de latência de entrega: lote diário ou horário, micro-lote de minutos ou segundos e streaming evento a evento em milissegundos",
      },
      {
        id: "ed-lote-versus-streaming--latencia-acionavel",
        text: "Latência acionável pelo negócio: medir quanto tempo a pessoa ou o sistema leva para reagir ao dado antes de pagar por atualização sub-segundo",
      },
      {
        id: "ed-lote-versus-streaming--custo-operacional-streaming",
        text: "Custo operacional e cognitivo do streaming: processos contínuos, gestão de estado, checkpoints, reprocessamento de histórico e plantão para atraso de consumidor",
      },
      {
        id: "ed-lote-versus-streaming--micro-lote-como-meio-termo",
        text: "Micro-lote (micro-batch) como meio-termo: rodar cargas incrementais a cada poucos minutos aproveita a simplicidade do lote quando segundos extras não mudam a decisão",
      },
      {
        id: "ed-lote-versus-streaming--casos-de-uso-reais",
        text: "Casos que justificam streaming contínuo: alerta térmico de câmara fria fluvial, detecção de fraude, monitoramento operacional em tempo real e atualização imediata de estoque",
      },
      {
        id: "ed-lote-versus-streaming--dados-delimitados-versus-continuos",
        text: "Conjuntos delimitados (bounded) versus fluxos contínuos (unbounded): por que o lote conhece o fim da entrada enquanto o fluxo nunca termina e exige janelas temporais",
      },
      {
        id: "ed-lote-versus-streaming--custo-de-nuvem-sempre-ligado",
        text: "Perfil de custo de computação: jobs em lote ligam, processam e desligam; pipelines contínuos mantêm recursos reservados o dia inteiro e precisam de dimensionamento para pico",
      },
      {
        id: "ed-lote-versus-streaming--evolucao-gradual",
        text: "Evolução gradual sem reescrita: começar capturando eventos em um log durável e consumi-los em micro-lote até comprovar que o caso exige motor contínuo",
      },
    ],
    tools: [
      "Apache Kafka como barramento durável de eventos",
      "Apache Flink para processamento contínuo de baixa latência",
      "Spark Structured Streaming para micro-lote e fluxo unificado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Flink: visão geral de processamento stateful sobre fluxos",
        url: "https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/overview/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Spark: guia de programação de Structured Streaming",
        url: "https://spark.apache.org/docs/latest/structured-streaming-programming-guide.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Kafka: introdução ao barramento de eventos distribuído",
        url: "https://kafka.apache.org/intro",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        'Use a IA para desafiar pedidos de "tempo real" mapeando o tempo de reação humana ou sistêmica e listando os modos de falha adicionais que o streaming introduz antes de escolher o motor.',
      prompt:
        "Avalie se o caso abaixo realmente precisa de streaming contínuo ou se lote/micro-lote atende melhor.\n\nCaso de uso (sem dado pessoal): [descreva a origem, volume por minuto, quem consome e que ação é tomada quando o dado chega].\nSLA pedido pela área solicitante: [ex.: atualização em até 30 segundos / 15 minutos / 1 hora].\nEquipe atual: [tamanho da equipe e ferramentas que já opera].\n\nEntregue:\n1. Recomendação direta entre lote, micro-lote e streaming contínuo, justificando pelo tempo de reação real.\n2. Tabela comparando complexidade de reprocessamento, gestão de estado e modos de falha entre a opção recomendada e a alternativa imediatamente mais rápida.\n3. Três perguntas objetivas para validar com a área solicitante antes de fechar o desenho.",
    },
    challenge:
      "Liste cinco demandas reais ou simuladas da Rota Verde Fluvial (por exemplo: fechamento financeiro mensal de fretes, alerta de temperatura acima de 4 graus na câmara fria de `CARGA-FRIA-082`, painel diário de ocupação de portos, detecção de embarcação parada fora de rota e reconciliação de manifestos). Classifique cada uma em lote, micro-lote ou streaming contínuo justificando SLA acionável, necessidade de estado, estratégia de reprocessamento e impacto operacional em caso de atraso de 10 minutos.",
    mastery: [
      "Distingue claramente dados delimitados (lote) de fluxos contínuos (streaming) e suas consequências no código.",
      "Questiona pedidos vagos de tempo real perguntando qual ação muda com a menor latência.",
      "Enumera custos operacionais extras do streaming (estado, checkpoints, lag de consumidor e replay).",
      "Propõe micro-lote quando a latência de minutos atende o negócio com muito menos complexidade.",
    ],
    selfCheck: [
      {
        question:
          'Uma diretoria pede um painel "em tempo real" para acompanhar o faturamento de fretes, mas a equipe só revisa o indicador em reuniões semanais. Vale construir um pipeline de streaming contínuo?',
        answer:
          "Não. A latência de segundos não gera nenhuma decisão mais rápida, enquanto o streaming contínuo adiciona custo de computação permanente, monitoramento de lag e complexidade de reprocessamento. Um pipeline em lote diário ou horário atende com folga e muito menos manutenção.",
      },
      {
        question:
          "Por que o processamento em lote consegue saber que todos os registros de um dia já chegaram, enquanto o streaming precisa de regras extras?",
        answer:
          "No lote, a entrada é um conjunto finito fechado antes da execução (por exemplo, arquivos de uma partição diária). No streaming, o fluxo é infinito e eventos podem chegar atrasados ou fora de ordem por queda de sinal da embarcação, exigindo janelas temporais e critérios de encerramento.",
      },
      {
        question:
          "Qual a principal vantagem de usar micro-lote (por exemplo, a cada 5 minutos) em vez de streaming evento a evento?",
        answer:
          "O micro-lote reaproveita o mesmo motor e raciocínio de lotes incrementais, produz arquivos maiores no Lakehouse sem explosão de pequenos arquivos e simplifica retentativas e auditoria, sendo suficiente sempre que poucos minutos de latência não comprometem a operação.",
      },
    ],
  }),

  defineTopic("ed-kafka-para-engenharia-de-dados", {
    summary:
      "Usar o Apache Kafka como espinha dorsal de ingestão e streaming: tópicos particionados, garantia de ordem por chave, grupos de consumidores, controle de offsets, retenção, compactação de log e Kafka Connect.",
    why: "Sem um barramento durável entre produtores e consumidores, cada novo sistema analítico ou alerta precisa acoplar-se diretamente às origens — e qualquer queda do consumidor significa perda de eventos. O Kafka desacopla escrita e leitura em um log distribuído replicado que permite múltiplos consumidores independentes e reprocessamento pelo histórico retido.",
    subtopics: [
      {
        id: "ed-kafka-para-engenharia-de-dados--log-imutavel-particoes",
        text: "Tópicos e partições: cada partição é um log imutável append-only ordenado por offset; o paralelismo máximo de um grupo de consumidores é limitado pelo número de partições",
      },
      {
        id: "ed-kafka-para-engenharia-de-dados--chave-e-ordenacao",
        text: "Escolha da chave de partição: eventos com a mesma chave (como `embarcacao_id`) caem na mesma partição preservando ordem; chave mal escolhida cria partições quentes (skew)",
      },
      {
        id: "ed-kafka-para-engenharia-de-dados--grupos-de-consumidores",
        text: "Grupos de consumidores (consumer groups): múltiplas instâncias do mesmo grupo dividem partições para escalar leitura, enquanto grupos distintos leem o mesmo tópico de forma independente",
      },
      {
        id: "ed-kafka-para-engenharia-de-dados--rebalanceamento",
        text: "Rebalanceamento de partições: o que acontece quando um consumidor entra, cai ou demora demais para chamar `poll()`, e como evitar pausas excessivas e reprocessamento em cascata",
      },
      {
        id: "ed-kafka-para-engenharia-de-dados--offsets-e-commit",
        text: "Controle de offsets: diferença entre commit automático (risco de perder mensagem se o processo cair após o commit) e commit manual após persistir no destino",
      },
      {
        id: "ed-kafka-para-engenharia-de-dados--retencao-e-compactacao",
        text: "Políticas de retenção (`delete` por tempo ou tamanho) versus compactação de log (`compact`), que mantém pelo menos o último valor de cada chave para tabelas de estado",
      },
      {
        id: "ed-kafka-para-engenharia-de-dados--durabilidade-produtor",
        text: "Durabilidade na produção: papel de `acks=all`, fator de replicação, `min.insync.replicas` e produtor idempotente para evitar duplicação por retentativa de rede",
      },
      {
        id: "ed-kafka-para-engenharia-de-dados--consumer-lag",
        text: "Monitoramento de consumer lag: diferença entre o último offset produzido e o último confirmado pelo consumidor como sinal principal de atraso do pipeline",
      },
      {
        id: "ed-kafka-para-engenharia-de-dados--kafka-connect",
        text: "Kafka Connect para engenharia de dados: conectores de origem (como Debezium) e de destino (S3, Iceberg, banco analítico) sem escrever código de consumo repetitivo",
      },
    ],
    tools: [
      "Apache Kafka em modo KRaft via Docker Compose",
      "Ferramentas CLI (`kafka-topics.sh`, `kafka-console-producer.sh`, `kafka-consumer-groups.sh`)",
      "Kafka Connect para conectores declarativos de origem e destino",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Kafka: documentação oficial de arquitetura e operação",
        url: "https://kafka.apache.org/documentation/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Kafka: seção oficial do Kafka Connect",
        url: "https://kafka.apache.org/documentation/#connect",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Confluent Developer: fundamentos gratuitos de eventos no Apache Kafka",
        url: "https://developer.confluent.io/courses/apache-kafka/events/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar o desenho de tópicos (chave de partição, quantidade de partições, retenção e semântica de commit) antes de criar os recursos, testando sempre o comportamento em um broker local.",
      prompt:
        "Revise o desenho de tópico Apache Kafka abaixo para um pipeline de dados.\n\nEvento (sem dado pessoal): [ex.: telemetria de temperatura e posição de embarcações da Rota Verde Fluvial].\nTaxa estimada: [eventos/segundo e tamanho médio em bytes].\nProposta inicial: [nome do tópico, chave de partição escolhida, número de partições, retenção ou compactação, grupos consumidores previstos].\n\nAvalie:\n1. Se a chave de partição garante a ordem necessária sem concentrar volume em poucas partições.\n2. Riscos de perda ou duplicação conforme a estratégia de commit de offsets.\n3. Quais métricas de lag e rebalanceamento monitorar desde o primeiro dia.\n4. Se algum caso se beneficia de Kafka Connect em vez de consumidor customizado.",
    },
    challenge:
      "Suba um broker Kafka local (KRaft) em Docker Compose, crie o tópico `telemetria.fluvial` com 4 partições e escreva um produtor Python que envie 2.000 eventos sintéticos usando `embarcacao_id` (`EMB-001` a `EMB-020`) como chave. Rode duas instâncias de um mesmo grupo consumidor com commit manual de offsets, derrube uma instância no meio do consumo para observar o rebalanceamento e use `kafka-consumer-groups.sh --describe` para inspecionar a distribuição de partições e o lag até zerar.",
    mastery: [
      "Projeta chaves de partição equilibrando garantia de ordem por entidade e distribuição uniforme de carga.",
      "Explica por que adicionar mais consumidores do que partições no mesmo grupo deixa instâncias ociosas.",
      "Escolhe entre commit automático e manual entendendo os riscos de perda e reprocessamento.",
      "Inspeciona lag e atribuição de partições com `kafka-consumer-groups.sh`.",
    ],
    selfCheck: [
      {
        question:
          "Se um tópico tem 6 partições e você sobe 8 instâncias de consumidor no mesmo grupo, o que acontece com as 2 instâncias extras?",
        answer:
          "Elas ficam ociosas em standby, porque cada partição só pode ser lida por um consumidor por vez dentro do mesmo grupo. Para aumentar o paralelismo além de 6, seria necessário ter mais partições no tópico.",
      },
      {
        question:
          "Por que habilitar `enable.auto.commit=true` pode causar perda silenciosa de dados em um pipeline analítico?",
        answer:
          "Porque o cliente pode confirmar o offset automaticamente por tempo antes de o código terminar de gravar o lote no destino. Se o processo cair logo após o commit automático e antes da gravação, na volta ele pulará aquelas mensagens como se já tivessem sido processadas.",
      },
      {
        question:
          "Quando a compactação de log (`cleanup.policy=compact`) faz sentido em vez da retenção por tempo?",
        answer:
          "Quando o tópico representa o estado atual de entidades identificadas por chave (por exemplo, cadastro de portos ou última configuração de embarcação) e você quer que novos consumidores consigam reconstruir o estado completo sem precisar guardar todo o histórico intermediário para sempre.",
      },
    ],
  }),

  defineTopic("ed-contratos-de-evento-e-schema-registry", {
    summary:
      "Impedir que mudanças inesperadas de produtores derrubem pipelines de streaming usando formatos binários com esquema (Avro e Protobuf), Schema Registry e regras explícitas de compatibilidade.",
    why: "Publicar JSON livre em tópicos Kafka parece rápido no começo, mas basta um produtor renomear um campo ou trocar número por string para quebrar todos os consumidores analíticos ao mesmo tempo. Um Schema Registry transforma o formato do evento em contrato verificado antes da publicação, garantindo evolução segura sem parar o fluxo.",
    subtopics: [
      {
        id: "ed-contratos-de-evento-e-schema-registry--problema-json-livre",
        text: "Por que JSON sem contrato vira incidente em streaming: validação tardia só no consumidor, repetição do nome dos campos em cada mensagem e ambiguidade de tipos numéricos e nulos",
      },
      {
        id: "ed-contratos-de-evento-e-schema-registry--avro-e-protobuf",
        text: "Apache Avro e Protocol Buffers (Protobuf) em tópicos: payloads compactos, esquema explícito, valores padrão obrigatórios para evolução e uso de números de campo no Protobuf",
      },
      {
        id: "ed-contratos-de-evento-e-schema-registry--funcionamento-registry",
        text: "Como o Schema Registry funciona: o produtor registra o esquema por subject, recebe um ID numérico curto e grava apenas esse ID no cabeçalho da mensagem em vez de repetir o esquema inteiro",
      },
      {
        id: "ed-contratos-de-evento-e-schema-registry--compatibilidade-backward",
        text: "Compatibilidade `BACKWARD`: consumidores novos conseguem ler mensagens gravadas com o esquema anterior (permite remover campo ou adicionar campo novo com valor padrão); atualiza-se consumidores primeiro",
      },
      {
        id: "ed-contratos-de-evento-e-schema-registry--compatibilidade-forward",
        text: "Compatibilidade `FORWARD`: consumidores antigos conseguem ler mensagens novas (permite adicionar campo ou remover campo com valor padrão); atualiza-se produtores primeiro",
      },
      {
        id: "ed-contratos-de-evento-e-schema-registry--compatibilidade-full-e-transitive",
        text: "Compatibilidade `FULL` e variantes `TRANSITIVE`: exige compatibilidade nas duas direções contra a última versão ou contra todas as versões anteriores no histórico do tópico",
      },
      {
        id: "ed-contratos-de-evento-e-schema-registry--estrategias-subject",
        text: "Estratégias de nomeação de subject (`TopicNameStrategy`, `RecordNameStrategy`): escolher entre um tipo de evento por tópico ou múltiplos tipos coabitando sob contratos distintos",
      },
      {
        id: "ed-contratos-de-evento-e-schema-registry--bloqueio-e-versionamento",
        text: "Bloqueio na publicação e mudanças destrutivas: rejeitar no CI e no produtor qualquer alteração incompatível, criando novo tópico ou versão quando a semântica realmente muda",
      },
    ],
    tools: [
      "Schema Registry (Confluent Schema Registry ou Apicurio Registry)",
      "Apache Avro (`fastavro` em Python) e Protocol Buffers (`protoc`)",
      "Testes de compatibilidade de esquema integrados ao CI",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Apache Avro: especificação oficial de esquemas e resolução de versões",
        url: "https://avro.apache.org/docs/current/specification/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Protocol Buffers: visão geral oficial e regras de evolução de mensagens",
        url: "https://protobuf.dev/overview/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Confluent Schema Registry: evolução de esquema e modos de compatibilidade",
        url: "https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre à IA a versão atual e a proposta de alteração de um esquema Avro ou Protobuf e peça uma matriz de compatibilidade; depois confirme registrando contra um Schema Registry local.",
      prompt:
        "Verifique a compatibilidade da evolução de esquema abaixo antes de publicá-la em um tópico Kafka.\n\nFormato: [Avro / Protobuf]. Modo configurado no Schema Registry: [BACKWARD / FORWARD / FULL / FULL_TRANSITIVE].\nEsquema v1 (sem dado pessoal):\n```\n[cole o esquema atual]\n```\nEsquema v2 proposto:\n```\n[cole o esquema proposto]\n```\n\nResponda:\n1. Se v2 passa no modo configurado e por quê.\n2. Em qual ordem produtores e consumidores precisam ser atualizados para evitar falhas de desserialização.\n3. Se houver quebra, reescreva v2 de forma compatível (por exemplo, adicionando default ou campo opcional) ou explique por que exige novo tópico.",
    },
    challenge:
      "Defina um esquema Avro v1 para o evento `leitura_camara_fria` da Rota Verde Fluvial (`embarcacao_id`, `lote_id`, `temperatura_c`, `medido_em_utc`) e suba um Schema Registry local em modo `BACKWARD`. Teste três evoluções: (1) adicionar `umidade_pct` com default `null` (deve ser aceita), (2) trocar `temperatura_c` de `double` para `string` (deve ser rejeitada) e (3) adicionar campo obrigatório sem default (deve ser rejeitada). Documente a resposta HTTP do registry e a ordem segura de atualização de consumidores.",
    mastery: [
      "Explica como o ID de esquema gravado na mensagem reduz tráfego e garante validação consistente.",
      "Diferencia `BACKWARD`, `FORWARD` e `FULL` e liga cada modo à ordem obrigatória de deploy.",
      "Escreve evoluções compatíveis em Avro e Protobuf usando valores padrão e sem reutilizar tags removidas.",
      "Decide quando evoluir no mesmo tópico e quando versionar um novo tópico por mudança semântica.",
    ],
    selfCheck: [
      {
        question:
          "No modo de compatibilidade `BACKWARD` em Avro, por que adicionar um campo novo sem valor `default` é rejeitado?",
        answer:
          "Porque um consumidor atualizado com a versão 2 precisará ler mensagens antigas gravadas na versão 1 que ainda estão no tópico e não contêm o campo novo. Sem um valor `default`, o desserializador não sabe o que preencher ao ler o histórico antigo.",
      },
      {
        question:
          "Qual é a ordem correta de implantação ao evoluir um esquema sob `BACKWARD` versus `FORWARD`?",
        answer:
          "Sob `BACKWARD`, atualiza-se os consumidores primeiro (eles entendem v1 e v2) e depois os produtores. Sob `FORWARD`, atualiza-se os produtores primeiro (consumidores antigos conseguem ler v2) e depois os consumidores.",
      },
      {
        question:
          "Por que em Protocol Buffers nunca se deve reutilizar o número de campo (`field number`) de um atributo removido?",
        answer:
          "Porque o formato binário do Protobuf identifica os campos pelo número, não pelo nome. Reutilizar um número antigo faz consumidores desatualizados interpretarem bytes do novo campo como se fossem o campo antigo, gerando corrupção silenciosa ou falha de leitura.",
      },
    ],
  }),

  defineTopic("ed-tempo-de-evento-janelas-e-watermarks", {
    summary:
      "Lidar com relógios diferentes e atrasos de rede no streaming: distinguir tempo de evento de tempo de processamento, agrupar em janelas temporais e usar watermarks para decidir quando fechar contas e tratar dados atrasados.",
    why: "Uma embarcação da Rota Verde Fluvial pode perder sinal de rádio por quarenta minutos no meio do rio e enviar dezenas de medições de temperatura acumuladas quando reconecta. Se o pipeline agrupar pelo relógio do servidor no momento da chegada, um pico de calor das 14h aparece às 14h45 e gera médias falsas. Tempo de evento, janelas e watermarks existem para produzir resultados corretos mesmo com rede instável.",
    subtopics: [
      {
        id: "ed-tempo-de-evento-janelas-e-watermarks--tres-relogios",
        text: "Três noções de tempo: tempo de evento (quando o sensor mediu), tempo de ingestão (quando entrou no Kafka) e tempo de processamento (relógio do operador no instante do cálculo)",
      },
      {
        id: "ed-tempo-de-evento-janelas-e-watermarks--por-que-event-time",
        text: "Por que usar tempo de evento para métricas confiáveis: resultados determinísticos mesmo em reprocessamento de histórico ou após quedas temporárias de conectividade",
      },
      {
        id: "ed-tempo-de-evento-janelas-e-watermarks--janela-tumbling",
        text: "Janelas fixas (tumbling windows): intervalos contíguos sem sobreposição (ex.: a cada 5 minutos), onde cada evento pertence exatamente a uma janela",
      },
      {
        id: "ed-tempo-de-evento-janelas-e-watermarks--janela-hopping-sliding",
        text: "Janelas deslizantes (hopping/sliding windows): tamanho fixo com passo menor (ex.: janela de 15 minutos atualizada a cada 5 minutos), úteis para médias móveis e alertas contínuos",
      },
      {
        id: "ed-tempo-de-evento-janelas-e-watermarks--janela-de-sessao",
        text: "Janelas de sessão (session windows): agrupam rajadas de atividade separadas por um intervalo configurável de inatividade (gap), com duração variável por chave",
      },
      {
        id: "ed-tempo-de-evento-janelas-e-watermarks--como-funciona-watermark",
        text: "Watermarks (marcas d'água): um marcador de tempo `W(t)` que informa ao motor que não se espera mais receber eventos com timestamp menor que `t`, disparando o fechamento das janelas anteriores",
      },
      {
        id: "ed-tempo-de-evento-janelas-e-watermarks--tradeoff-watermark",
        text: "Equilíbrio entre latência e completude: watermark agressiva (pouca tolerância de atraso) emite resultados rápido mas descarta eventos tardios; watermark folgada aumenta espera e uso de estado",
      },
      {
        id: "ed-tempo-de-evento-janelas-e-watermarks--dados-atrasados-late-data",
        text: "Tratamento de eventos atrasados após a watermark: descartar, reabrir a janela dentro de um `allowedLateness` emitindo correções ou desviar para uma saída lateral (side output) para auditoria",
      },
      {
        id: "ed-tempo-de-evento-janelas-e-watermarks--particao-ociosa",
        text: "Armadilha da partição ociosa: como a watermark global acompanha o menor relógio entre todas as partições ativas, uma única partição sem tráfego pode congelar o fechamento de janelas sem `withIdleness`",
      },
    ],
    tools: [
      "Apache Flink (DataStream API e Flink SQL com `WATERMARK FOR`)",
      "Spark Structured Streaming (`withWatermark` e `window`)",
      "Gerador sintético de eventos fora de ordem para testes determinísticos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Flink: noções de tempo e geração de watermarks",
        url: "https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Flink: tipos de janelas e tratamento de dados atrasados",
        url: "https://nightlies.apache.org/flink/flink-docs-stable/docs/dev/datastream/operators/windows/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Spark: janelas por tempo de evento e watermarking no Structured Streaming",
        url: "https://spark.apache.org/docs/latest/structured-streaming-programming-guide.html#window-operations-on-event-time",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para simular passo a passo a evolução da watermark sobre uma sequência curta de eventos fora de ordem e depois confira o mesmo exemplo no código em Flink ou Structured Streaming.",
      prompt:
        "Simule o comportamento de janelas por tempo de evento e watermark na sequência abaixo.\n\nConfiguração (sem dado pessoal): janela [tumbling / hopping / session] de [duração], tolerância de watermark de [ex.: 2 minutos], allowed lateness de [valor].\nSequência de chegada (formato `embarcacao, event_time, temperatura`):\n```\n[cole 8 a 12 eventos incluindo 2 fora de ordem e 1 muito atrasado]\n```\n\nEntregue:\n1. Uma tabela passo a passo mostrando, a cada evento recebido: watermark atualizada, janelas abertas, janelas fechadas/emitidas e se o evento foi aceito, reaberto ou descartado/desviado.\n2. O que mudaria se uma das partições do tópico ficasse sem receber eventos por 10 minutos.\n3. Como escrever um teste automatizado para validar esse cenário.",
    },
    challenge:
      "Construa um pequeno gerador de telemetria da Rota Verde Fluvial que envie medições de temperatura com 15% de eventos atrasados entre 30 segundos e 5 minutos. Processe o fluxo em Spark Structured Streaming (ou Flink SQL) com janela tumbling de 1 minuto sobre `medido_em_utc` e watermark de 2 minutos. Compare os resultados emitidos com o cálculo em lote sobre o mesmo arquivo de entrada, quantificando exatamente quantos eventos chegaram após a watermark e propondo o ajuste de tolerância adequado.",
    mastery: [
      "Explica com exemplos concretos quando tempo de processamento distorce uma agregação em streaming.",
      "Escolhe entre janela tumbling, hopping e session conforme a pergunta de negócio.",
      "Calcula manualmente o avanço de uma watermark e prevê quais eventos serão considerados atrasados.",
      "Diagnostica o travamento de janelas causado por partição ociosa e aplica política de idleness.",
    ],
    selfCheck: [
      {
        question:
          "Por que o tempo de evento é indispensável quando você precisa reprocessar 3 dias de histórico retido no Kafka?",
        answer:
          "Se o pipeline usasse tempo de processamento, todos os eventos dos 3 dias seriam agrupados nos poucos minutos em que o reprocessamento rodou, destruindo a distribuição temporal real. Com tempo de evento, cada registro cai exatamente na janela em que ocorreu originalmente.",
      },
      {
        question:
          "O que significa configurar uma watermark de `event_time - 2 minutes` em um pipeline de telemetria?",
        answer:
          "Significa declarar ao motor que, quando o maior timestamp observado atingir `T`, assume-se que eventos anteriores a `T - 2 minutos` já chegaram, permitindo fechar janelas cujo fim seja menor ou igual a `T - 2 minutos` e liberar o estado acumulado em memória.",
      },
      {
        question:
          "Por que uma única partição vazia pode impedir o fechamento de janelas em um job distribuído?",
        answer:
          "Quando um operador recebe dados de múltiplas partições, ele avança sua watermark segundo o mínimo das watermarks de todas as entradas. Se uma partição não recebe eventos, a watermark dela não avança e segura o mínimo global — a menos que se configure detecção de ociosidade (`idle timeout`).",
      },
    ],
  }),

  defineTopic("ed-processamento-de-fluxo-com-flink", {
    summary:
      "Operar processamento contínuo com estado (stateful) em Apache Flink e Spark Structured Streaming: gestão de state backends, checkpoints e savepoints, backpressure e semânticas de entrega até exatamente-uma-vez.",
    why: "Calcular médias móveis, detectar sequência de anomalias ou cruzar dois fluxos exige lembrar informações de eventos anteriores em memória ou disco. Quando um processo com estado cai ou fica mais lento que a fonte, a diferença entre um pipeline confiável e um incidente de dados duplicados está em como checkpoints, estado e semântica de escrita foram configurados.",
    subtopics: [
      {
        id: "ed-processamento-de-fluxo-com-flink--processamento-stateful",
        text: "Operadores com estado (stateful) versus sem estado (stateless): por que agregações em janela, deduplicação e joins de fluxo precisam de estado gerenciado pelo motor e particionado por chave",
      },
      {
        id: "ed-processamento-de-fluxo-com-flink--state-backends",
        text: "Armazenamento de estado (state backends): estado em memória para baixa latência versus RocksDB em disco local para estados maiores que a RAM, com impacto direto no tempo de checkpoint",
      },
      {
        id: "ed-processamento-de-fluxo-com-flink--checkpoints-e-barreiras",
        text: "Checkpoints no Apache Flink: barreiras alinhadas injetadas no fluxo que gravam periodicamente um retrato consistente dos offsets de leitura e do estado interno em armazenamento durável",
      },
      {
        id: "ed-processamento-de-fluxo-com-flink--savepoints-e-atualizacoes",
        text: "Savepoints versus checkpoints: checkpoints servem para recuperação automática de falha; savepoints são disparados manualmente para pausar, atualizar o código do job e retomar sem perder estado",
      },
      {
        id: "ed-processamento-de-fluxo-com-flink--semanticas-entrega",
        text: "Semânticas de entrega: `at-most-once` (pode perder), `at-least-once` (pode duplicar na retomada) e `end-to-end exactly-once` (exige fonte com replay e destino transacional ou idempotente)",
      },
      {
        id: "ed-processamento-de-fluxo-com-flink--backpressure",
        text: "Contrapressão (backpressure): o que acontece quando um operador ou sink escreve mais devagar do que o Kafka entrega, como enxergar na interface do Flink e como aliviar o gargalo",
      },
      {
        id: "ed-processamento-de-fluxo-com-flink--ttl-de-estado",
        text: "Expiração de estado (State TTL): definir tempo de vida para chaves antigas (como embarcações inativas) para impedir que o estado cresça indefinidamente até esgotar memória e disco",
      },
      {
        id: "ed-processamento-de-fluxo-com-flink--flink-versus-structured-streaming",
        text: "Apache Flink versus Spark Structured Streaming: Flink oferece streaming nativo evento a evento, estado complexo e baixa latência; Structured Streaming simplifica equipes que já dominam Spark em micro-lote",
      },
      {
        id: "ed-processamento-de-fluxo-com-flink--estado-no-structured-streaming",
        text: "Checkpointing no Spark Structured Streaming: diretório de checkpoint guardando offsets, commits e estado entre micro-lotes, e por que apagar esse diretório reinicia o controle de leitura",
      },
    ],
    tools: [
      "Apache Flink (Flink SQL Client e Flink Web UI)",
      "Spark Structured Streaming com diretório de checkpoint",
      "Armazenamento compatível com S3 (MinIO) para persistir checkpoints",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Flink: processamento de fluxos com estado (stateful)",
        url: "https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/stateful-stream-processing/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Flink: checkpoints, recuperação de falhas e configuração",
        url: "https://nightlies.apache.org/flink/flink-docs-stable/docs/ops/state/checkpoints/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Spark: tolerância a falhas e checkpointing no Structured Streaming",
        url: "https://spark.apache.org/docs/latest/structured-streaming-programming-guide.html#recovering-from-failures-with-checkpointing",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar o crescimento esperado de estado (chaves ativas × tamanho por chave × TTL) e a cadeia completa de exatamente-uma-vez da fonte até o sink antes de colocar o job em produção.",
      prompt:
        "Revise a arquitetura stateful do job de streaming abaixo.\n\nMotor escolhido: [Apache Flink / Spark Structured Streaming].\nLógica (sem dado pessoal): [ex.: deduplicar leituras de temperatura por embarcação nas últimas 6 horas e cruzar com tabela de limites de carga].\nFonte e destino: [ex.: tópico Kafka -> tabela Iceberg / tópico Kafka de alertas].\nConfiguração proposta: [intervalo de checkpoint, state backend, TTL de estado, modo de escrita no sink].\n\nAnalise:\n1. Se o estado tem limite superior claro ou se corre risco de crescer sem fim.\n2. Se a combinação fonte + motor + sink realmente entrega `exactly-once` de ponta a ponta ou apenas `at-least-once`.\n3. Quais sintomas de backpressure ou falha de checkpoint devo vigiar na interface de operação.",
    },
    challenge:
      "Implemente um job de detecção de anomalia térmica da Rota Verde Fluvial em Flink SQL ou Spark Structured Streaming com checkpoint persistido em pasta local/MinIO: ele deve manter a média móvel por `embarcacao_id` e emitir um alerta quando três leituras seguidas ultrapassarem o limite da câmara fria. Interrompa o processo propositalmente no meio da carga, reinicie apontando para o mesmo diretório de checkpoint e comprove que a contagem de alertas continua consistente sem perder eventos nem duplicar o estado já confirmado.",
    mastery: [
      "Explica como checkpoints preservam conjuntamente os offsets da fonte e o estado interno dos operadores.",
      "Diferencia quando usar checkpoint automático e quando tirar um savepoint planejado.",
      "Identifica os requisitos reais de fonte e sink para alcançar semântica `end-to-end exactly-once`.",
      "Define TTL de estado e compara com critérios objetivos quando escolher Flink ou Spark Structured Streaming.",
    ],
    selfCheck: [
      {
        question:
          "Se um job Flink tem checkpoints `EXACTLY_ONCE` ativados internamente, mas grava os resultados via chamadas HTTP comuns para uma API que não é idempotente, o pipeline é `exactly-once` de ponta a ponta?",
        answer:
          "Não. O Flink garante exatamente-uma-vez apenas dentro do seu estado interno. Se o job falhar após enviar algumas chamadas HTTP e antes de concluir o checkpoint, ao retomar ele reprocessará os eventos desde o último checkpoint e chamará a API novamente, gerando semântica `at-least-once` no destino.",
      },
      {
        question:
          "Por que esquecer de configurar expiração (TTL) em um operador de deduplicação por ID de evento derruba o job depois de semanas em produção?",
        answer:
          "Porque o operador guarda cada ID já visto no estado para comparar futuras chegadas. Sem TTL, o volume de chaves cresce indefinidamente até que os checkpoints fiquem lentos demais ou o disco/memória dos workers se esgote.",
      },
      {
        question:
          "Qual é a diferença prática entre usar um checkpoint e usar um savepoint no Flink?",
        answer:
          "O checkpoint é gerenciado automaticamente pelo motor para recuperação rápida após falhas inesperadas e costuma ser específico da versão e do state backend. O savepoint é criado sob comando operacional em formato portátil para parar, evoluir o código ou migrar o cluster preservando o estado.",
      },
    ],
  }),

  defineTopic("ed-arquiteturas-kappa-lambda-e-sink", {
    summary:
      "Conectar pipelines de streaming ao Lakehouse sem quebrar a leitura analítica: comparar arquiteturas Lambda e Kappa, evitar explosão de arquivos pequenos no sink, garantir idempotência e isolar falhas em dead-letter queues.",
    why: "Muitos projetos de streaming falham justamente na última milha: ao gravar eventos continuamente no Lakehouse, criam dezenas de milhares de arquivos Parquet minúsculos que paralisam consultas no Trino ou DuckDB, ou param o fluxo inteiro por causa de uma única mensagem corrompida. Desenhar o sink com compactação, idempotência e fila de mortos fecha o ciclo entre tempo real e análise histórica.",
    subtopics: [
      {
        id: "ed-arquiteturas-kappa-lambda-e-sink--arquitetura-lambda",
        text: "Arquitetura Lambda: camada batch para histórico completo e camada speed para baixa latência servidas juntas; vantagem de tolerância a erros versus dor de manter duas bases de código com a mesma regra",
      },
      {
        id: "ed-arquiteturas-kappa-lambda-e-sink--arquitetura-kappa",
        text: "Arquitetura Kappa: um único pipeline de streaming processa tanto o presente quanto o reprocessamento histórico via replay de um log durável ou leitura unificada de tabela de Lakehouse",
      },
      {
        id: "ed-arquiteturas-kappa-lambda-e-sink--sink-lakehouse-arquivos-pequenos",
        text: "Escrita de streaming em Apache Iceberg e Delta Lake: cada commit de checkpoint cria novos arquivos e snapshots; ajustar intervalo de commit e agendar compactação assíncrona evita degradação de leitura",
      },
      {
        id: "ed-arquiteturas-kappa-lambda-e-sink--sinks-idempotentes",
        text: "Sinks idempotentes: usar chaves determinísticas de evento e operações `MERGE`/upsert ou commits transacionais para que reentregas após falha não dupliquem linhas no destino",
      },
      {
        id: "ed-arquiteturas-kappa-lambda-e-sink--dead-letter-queue",
        text: "Fila de mensagens mortas (Dead-Letter Queue — DLQ): em vez de travar o consumidor em loop infinito diante de um registro malformado, rotear o payload bruto com erro, tópico de origem, partição e offset para um tópico de quarentena",
      },
      {
        id: "ed-arquiteturas-kappa-lambda-e-sink--poison-pill-e-reprocessamento",
        text: "Tratamento de poison pills e reprocessamento da DLQ: alertar quando a DLQ cresce, corrigir o parser ou produtor e reenviar apenas os eventos recuperados sem duplicar o fluxo principal",
      },
      {
        id: "ed-arquiteturas-kappa-lambda-e-sink--replay-de-offsets",
        text: "Reprocessamento por replay: como redefinir offsets para uma data ou posição anterior em um novo grupo consumidor para corrigir um bug de regra sem interromper o serviço em produção",
      },
      {
        id: "ed-arquiteturas-kappa-lambda-e-sink--camada-bronze-streaming",
        text: "Padrão de pouso unificado: aterrissar eventos brutos de Kafka direto em tabela bronze do Lakehouse permite tanto alertas imediatos quanto reprocessamento em lote mais barato",
      },
    ],
    tools: [
      "Conector Iceberg/Delta para Flink ou Spark Structured Streaming",
      "Tópico DLQ dedicado no Apache Kafka",
      "Rotinas de compactação de tabela (`rewrite_data_files` no Iceberg / `OPTIMIZE` no Delta)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Iceberg: leitura e escrita em streaming com Apache Flink",
        url: "https://iceberg.apache.org/docs/latest/flink/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Delta Lake: leitura e escrita em streaming e idempotência",
        url: "https://docs.delta.io/latest/delta-streaming.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Kafka: semânticas de entrega e transações",
        url: "https://kafka.apache.org/documentation/#semantics",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para revisar o contrato do tópico DLQ e a estratégia de commit/compactação no Lakehouse, calculando quantos arquivos serão criados por dia com o intervalo de checkpoint escolhido.",
      prompt:
        "Revise o desenho do sink de streaming para Lakehouse abaixo.\n\nFluxo (sem dado pessoal): [ex.: telemetria da Rota Verde Fluvial chegando do Kafka em ~500 eventos/segundo para tabela Iceberg particionada por data].\nConfiguração proposta: [intervalo de checkpoint/commit, número de partições de escrita, rotina de compactação, tratamento de registros inválidos].\n\nCalcule e aponte:\n1. Quantos arquivos pequenos serão gerados por dia com o intervalo de checkpoint atual e se isso vai degradar leituras analíticas.\n2. Como estruturar o envelope da Dead-Letter Queue (quais metadados gravar junto do payload falho) para permitir reprocessamento seguro.\n3. Quais passos seguir para fazer um replay de 24 horas após corrigir um bug na regra de transformação sem duplicar registros já gravados.",
    },
    challenge:
      "Monte um pipeline local que consuma eventos sintéticos da Rota Verde Fluvial de um tópico Kafka (misturando 95% de mensagens válidas e 5% de mensagens corrompidas com JSON quebrado ou temperatura impossível) e grave os válidos em uma tabela Delta Lake ou Iceberg particionada por data. Roteie os inválidos para o tópico `telemetria.fluvial.dlq` com motivo do erro, partição e offset originais. Meça quantos arquivos pequenos foram gerados após 10 micro-commits, execute a compactação da tabela e prove que a consulta analítica retorna exatamente a mesma contagem antes e depois.",
    mastery: [
      "Compara arquiteturas Lambda e Kappa apontando o custo de manter lógica duplicada versus limites de replay.",
      "Dimensiona intervalo de commit e rotina de compactação ao gravar streaming em Iceberg ou Delta Lake.",
      "Projeta uma Dead-Letter Queue com metadados suficientes para diagnóstico e reenvio sem perda.",
      "Executa replay controlado de offsets com escrita idempotente no destino.",
    ],
    selfCheck: [
      {
        question:
          "Por que a arquitetura Lambda perdeu espaço para abordagens unificadas como Kappa e Lakehouse?",
        answer:
          "Porque manter duas implementações paralelas da mesma regra de negócio — uma em lote e outra em streaming — gera divergência sutil de resultados, dobra o esforço de testes e dificulta evoluir métricas. Com Lakehouse e motores unificados, uma mesma lógica consegue operar em lote e fluxo.",
      },
      {
        question:
          "Se o checkpoint de um sink Flink para Iceberg roda a cada 10 segundos em 8 tarefas paralelas, qual problema operacional aparece em poucos dias?",
        answer:
          "Serão criados centenas de milhares de arquivos pequenos e dezenas de milhares de snapshots, deixando o planejamento de consultas lento e encarecendo chamadas de listagem no armazenamento de objetos. É preciso equilibrar o intervalo de commit com a latência exigida e agendar compactação e expiração de snapshots.",
      },
      {
        question:
          'Por que uma Dead-Letter Queue sem alerta e sem dono vira apenas um "buraco negro" de dados?',
        answer:
          "Porque isolar mensagens quebradas mantém o pipeline de pé, mas se ninguém monitora o crescimento da DLQ nem corrige a causa raiz, uma mudança no produtor pode desviar silenciosamente boa parte dos eventos sem que os consumidores percebam os dados faltantes.",
      },
    ],
  }),
];
