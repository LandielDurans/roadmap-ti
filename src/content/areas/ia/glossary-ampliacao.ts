import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética por `term` (sem acentos/maiúsculas). Ids e termos não repetem `glossary.ts`.
export const GLOSSARY_AMPLIACAO: GlossaryTerm[] = [
  {
    id: "ia-autograd",
    term: "Autograd",
    expansion: "diferenciação automática",
    definition:
      "Mecanismo do PyTorch que registra as operações feitas com os tensores e, ao chamar `backward()`, calcula o gradiente de cada parâmetro. Os gradientes se somam entre chamadas, por isso são zerados a cada passo de treino.",
    topicIds: ["ia-pytorch-e-autograd"],
    seeAlso: ["ia-retropropagacao", "ia-gradiente-descendente"],
  },
  {
    id: "ia-bfloat16",
    term: "bfloat16",
    expansion: "brain floating point, 16 bits",
    definition:
      "Formato de número com 16 bits que mantém a faixa de valores do de 32 bits e abre mão de precisão. Usa metade da memória e é comum em treino e inferência, com menos risco de estouro que o `float16`.",
    topicIds: ["ia-gpu-e-desempenho", "ia-quantizacao"],
    seeAlso: ["ia-vram", "ia-quantizacao"],
  },
  {
    id: "ia-bits-por-byte",
    term: "Bits por byte",
    expansion: "em inglês, bits per byte (BPB)",
    definition:
      "Medida de quanto o modelo erra ao prever um texto, dividida pelo tamanho dele em bytes: soma das perdas ÷ (bytes × ln 2). Como não depende de quantos tokens o texto virou, compara modelos com tokenizadores diferentes; quanto menor, melhor.",
    topicIds: ["ia-pre-treinar-modelo-pequeno", "ia-leis-de-escala"],
    seeAlso: ["ia-perplexidade", "ia-entropia-cruzada", "ia-bpe"],
  },
  {
    id: "ia-bpe",
    term: "BPE",
    expansion: "byte pair encoding",
    definition:
      "Método de construir o vocabulário de um tokenizador juntando, repetidas vezes, o par vizinho mais frequente do corpus. Palavras comuns viram um token só e as raras são quebradas em pedaços, o que explica o português gastar mais tokens quando o corpus era quase todo em inglês.",
    topicIds: ["ia-tokenizador-do-zero"],
    seeAlso: ["ia-token"],
  },
  {
    id: "ia-cache-kv",
    term: "Cache KV",
    expansion: "cache de chaves e valores (key-value)",
    definition:
      "Memória em que o servidor guarda as chaves e os valores de atenção dos tokens já processados, para não recalculá-los a cada token novo. Cresce com o comprimento e com o número de conversas, e costuma ser o que limita quantos usuários cabem na GPU.",
    topicIds: ["ia-inferencia-em-larga-escala", "ia-arquiteturas-eficientes"],
    seeAlso: ["ia-cache-de-prompt", "ia-vram", "ia-lote-continuo"],
  },
  {
    id: "ia-checkpoint",
    term: "Checkpoint",
    definition:
      "Arquivo com o estado de um treino em certo momento: pesos, otimizador, passo e sementes. Permite continuar depois de uma queda e comparar versões; só os pesos bastam para usar o modelo, mas não para retomar o treino igual.",
    topicIds: ["ia-pre-treinar-modelo-pequeno", "ia-treino-distribuido"],
    seeAlso: ["ia-checkpointer", "ia-treinamento"],
  },
  {
    id: "ia-checkpointer",
    term: "Checkpointer",
    definition:
      "No LangGraph, componente que grava o estado do grafo a cada rodada de nós, separado por `thread_id`. É o que permite pausar para uma pessoa e retomar após uma queda; em produção usa um banco, porque a versão em memória some com o processo.",
    topicIds: ["ia-langgraph"],
    seeAlso: ["ia-checkpoint", "ia-idempotencia", "ia-memoria-do-agente"],
  },
  {
    id: "ia-contaminacao-de-benchmark",
    term: "Contaminação de benchmark",
    definition:
      "Situação em que as tarefas ou respostas de uma avaliação chegam ao modelo, pelos dados de treino ou por busca durante a prova. A nota sobe sem a capacidade subir, e por isso um conjunto próprio e não publicado vale mais que o placar.",
    topicIds: ["ia-avaliacao-de-agentes", "ia-dados-de-pre-treinamento"],
    seeAlso: ["ia-avaliacao-eval", "ia-vazamento-de-dados", "ia-minhash"],
  },
  {
    id: "ia-contingencia",
    term: "Contingência",
    expansion: "em inglês, fallback",
    definition:
      "Caminho alternativo quando o modelo ou fornecedor principal falha, como tentar outro modelo já avaliado, enfileirar ou passar a uma pessoa. A reação depende do tipo de erro: repetir um pedido inválido em outro lugar só gasta mais.",
    topicIds: ["ia-gateway-e-roteamento"],
    seeAlso: ["ia-gateway-de-llm", "ia-roteamento-de-modelos", "ia-limite-de-taxa"],
  },
  {
    id: "ia-cuda",
    term: "CUDA",
    definition:
      "Plataforma da NVIDIA para executar programas de uso geral nas GPUs dela, com linguagem, compilador e bibliotecas. PyTorch e servidores de inferência a usam por baixo, e o driver precisa ser novo o bastante para a versão de CUDA que o pacote usa.",
    topicIds: ["ia-kernels-de-gpu", "ia-gpu-e-desempenho"],
    seeAlso: ["ia-kernel-de-gpu", "ia-vram"],
  },
  {
    id: "ia-decodificacao-especulativa",
    term: "Decodificação especulativa",
    definition:
      "Técnica em que um modelo pequeno propõe vários tokens e o grande os confere de uma vez, aceitando os que serviriam. Reduz a espera sem mudar a distribuição das respostas; ajuda mais com pouca carga do que com a GPU já cheia.",
    topicIds: ["ia-inferencia-em-larga-escala"],
    seeAlso: ["ia-latencia", "ia-vazao"],
  },
  {
    id: "ia-destilacao",
    term: "Destilação",
    definition:
      "Treinar um modelo menor para imitar as saídas de um maior, usando as probabilidades ou os textos que ele gera. O menor fica barato de servir na tarefa treinada; antes de usar saídas de um serviço, confira se os termos dele permitem.",
    topicIds: ["ia-pos-treinamento", "ia-fine-tuning"],
    seeAlso: ["ia-fine-tuning-termo", "ia-sft"],
  },
  {
    id: "ia-divulgacao-progressiva",
    term: "Divulgação progressiva",
    definition:
      "Forma de carregar uma skill em camadas: nome e descrição sempre, o corpo do `SKILL.md` quando ela é acionada e os demais arquivos só se a tarefa pedir. Mantém o contexto pequeno mesmo com muito material disponível.",
    topicIds: ["ia-skill-anatomia-cirurgica", "ia-economia-de-tokens"],
    seeAlso: ["ia-skill", "ia-gatilho", "ia-janela-de-contexto"],
  },
  {
    id: "ia-dpo",
    term: "DPO",
    expansion: "direct preference optimization",
    definition:
      "Ajuste por preferência que treina direto com pares de resposta preferida e recusada, sem modelo de recompensa separado nem aprendizado por reforço. É mais simples que o RLHF e depende igualmente da qualidade dos pares.",
    topicIds: ["ia-pos-treinamento"],
    seeAlso: ["ia-rlhf", "ia-sft"],
  },
  {
    id: "ia-entropia-cruzada",
    term: "Entropia cruzada",
    definition:
      "Função de perda usada para treinar modelos de linguagem: quanto menor a probabilidade dada ao token que de fato vinha a seguir, maior a penalidade. Um modelo que chuta igualmente entre todos os tokens tem perda igual ao logaritmo do tamanho do vocabulário, bom teste para o início do treino.",
    topicIds: ["ia-redes-neurais-e-treino", "ia-pre-treinar-modelo-pequeno"],
    seeAlso: ["ia-funcao-de-perda", "ia-perplexidade"],
  },
  {
    id: "ia-flops",
    term: "FLOPs",
    expansion: "floating point operations",
    definition:
      "Quantidade de operações com números de ponto flutuante de um cálculo, usada para estimar o custo de treinar ou rodar um modelo. Com o S maiúsculo, FLOPS, a sigla costuma indicar operações por segundo, isto é, velocidade; confira qual dos dois o texto usa.",
    topicIds: ["ia-leis-de-escala", "ia-gpu-e-desempenho"],
    seeAlso: ["ia-lei-de-escala", "ia-vazao"],
  },
  {
    id: "ia-funcao-de-perda",
    term: "Função de perda",
    definition:
      "Medida, em um único número, de quanto a saída do modelo se afastou do esperado. O treino existe para reduzi-la, mas uma perda menor não garante que o modelo resolva melhor a sua tarefa, o que se verifica com avaliação própria.",
    topicIds: ["ia-redes-neurais-e-treino", "ia-ml-classico"],
    seeAlso: ["ia-entropia-cruzada", "ia-gradiente-descendente"],
  },
  {
    id: "ia-gateway-de-llm",
    term: "Gateway de LLM",
    definition:
      "Serviço que fica entre as aplicações e os fornecedores de modelos e concentra chaves, limites, registro de gasto, escolha de modelo e contingência. Como vê todas as conversas e é passagem obrigatória, precisa de réplicas e de proteção próprias.",
    topicIds: ["ia-gateway-e-roteamento"],
    seeAlso: ["ia-roteamento-de-modelos", "ia-contingencia", "ia-observabilidade"],
  },
  {
    id: "ia-gatilho",
    term: "Gatilho",
    definition:
      "Situação que faz o modelo acionar uma skill, reconhecida principalmente pela descrição dela. Testa-se com pedidos que deveriam e que não deveriam acioná-la, repetidos algumas vezes, porque a decisão varia.",
    topicIds: ["ia-skill-gatilho-e-descricao"],
    seeAlso: ["ia-skill", "ia-divulgacao-progressiva", "ia-taxa-de-acionamento"],
  },
  {
    id: "ia-gguf",
    term: "GGUF",
    definition:
      "Formato de arquivo que reúne pesos, em geral quantizados, e metadados do modelo num só lugar. Nasceu no ecossistema do llama.cpp e é o que ferramentas como o Ollama usam para rodar modelos abertos no computador.",
    topicIds: ["ia-modelos-abertos-e-locais", "ia-quantizacao"],
    seeAlso: ["ia-quantizacao", "ia-modelo-de-pesos-abertos"],
  },
  {
    id: "ia-gradiente-descendente",
    term: "Gradiente descendente",
    definition:
      "Método de treino que ajusta cada parâmetro um pouco na direção que reduz a perda, indicada pelo gradiente. Na prática usa lotes pequenos de dados e variações como Adam, que adaptam o passo de cada parâmetro.",
    topicIds: ["ia-matematica-para-modelos", "ia-redes-neurais-e-treino"],
    seeAlso: ["ia-retropropagacao", "ia-taxa-de-aprendizado", "ia-funcao-de-perda"],
  },
  {
    id: "ia-grpo",
    term: "GRPO",
    expansion: "group relative policy optimization",
    definition:
      "Método de aprendizado por reforço que gera várias respostas para a mesma pergunta e compara a recompensa de cada uma com a média do grupo, sem treinar um modelo crítico à parte. Se todas recebem a mesma nota, o grupo não ensina nada.",
    topicIds: ["ia-pos-treinamento"],
    seeAlso: ["ia-rlvr", "ia-rlhf", "ia-dpo"],
  },
  {
    id: "ia-harness",
    term: "Harness",
    definition:
      "Estrutura em volta do modelo. No agente, é o programa que monta o contexto, executa ferramentas e aplica limites; na avaliação, é o que roda as tarefas, registra e corrige. Uma nota de benchmark mede o modelo junto com ela.",
    topicIds: ["ia-avaliacao-de-agentes", "ia-agent-sdk-e-multiagentes"],
    seeAlso: ["ia-agente", "ia-avaliacao-eval", "ia-trajetoria"],
  },
  {
    id: "ia-idempotencia",
    term: "Idempotência",
    definition:
      "Propriedade de uma operação que pode ser repetida sem mudar o resultado além da primeira vez. Em agentes, obtém-se enviando ao serviço uma chave derivada de dado já gravado, como o número do pedido, para que uma retomada não pague nem envie em dobro.",
    topicIds: ["ia-langgraph", "ia-memoria-e-tarefas-longas"],
    seeAlso: ["ia-checkpointer", "ia-humano-no-circuito"],
  },
  {
    id: "ia-kernel-de-gpu",
    term: "Kernel de GPU",
    definition:
      "Função executada em paralelo por muitas threads da GPU, cada uma sobre uma parte dos dados. Não tem relação com o kernel do sistema operacional; o desempenho costuma depender mais do acesso à memória do que da conta em si.",
    topicIds: ["ia-kernels-de-gpu"],
    seeAlso: ["ia-cuda", "ia-flops"],
  },
  {
    id: "ia-lei-de-escala",
    term: "Lei de escala",
    definition:
      "Relação observada em experimentos entre a perda de um modelo e o número de parâmetros, a quantidade de dados e o cálculo gasto. Ajuda a repartir um orçamento de treino antes de gastá-lo, mas descreve uma tendência medida e não promete capacidade em uma tarefa.",
    topicIds: ["ia-leis-de-escala"],
    seeAlso: ["ia-flops", "ia-pre-treinamento"],
  },
  {
    id: "ia-linha-de-base",
    term: "Linha de base",
    expansion: "em inglês, baseline",
    definition:
      "Resultado medido antes da mudança ou sem o recurso avaliado, nas mesmas tarefas e condições. Sem ela não dá para dizer que uma skill, um prompt ou um modelo novo ajudou; se a base já passa, não há o que acrescentar.",
    topicIds: ["ia-skill-testes-e-medida", "ia-evals"],
    seeAlso: ["ia-avaliacao-de-regressao", "ia-taxa-de-acionamento", "ia-avaliacao-eval"],
  },
  {
    id: "ia-lote-continuo",
    term: "Lote contínuo",
    expansion: "em inglês, continuous batching",
    definition:
      "Forma de servir modelos em que pedidos entram e saem do lote a cada token gerado, sem esperar o mais longo terminar. Aumenta a ocupação da GPU, e é diferente do processamento em lote de uma API, que troca prazo por desconto.",
    topicIds: ["ia-inferencia-em-larga-escala"],
    seeAlso: ["ia-processamento-em-lote", "ia-cache-kv", "ia-vazao"],
  },
  {
    id: "ia-mascara-causal",
    term: "Máscara causal",
    definition:
      "Bloqueio que faz cada posição da atenção enxergar só a si mesma e as anteriores, pondo −∞ nas posições futuras antes do softmax. Sem ela, o modelo lê no treino o token que deveria prever: a perda cai depressa e a geração sai ruim.",
    topicIds: ["ia-transformer-do-zero"],
    seeAlso: ["ia-atencao", "ia-transformer", "ia-vazamento-de-dados"],
  },
  {
    id: "ia-minhash",
    term: "MinHash",
    definition:
      "Técnica que resume cada documento em uma assinatura curta de hashes, de modo que a fração de posições iguais entre duas assinaturas estima a semelhança entre os textos. Serve para achar quase duplicados em um corpus grande sem comparar todos os pares por inteiro; é aproximada, então deixa passar alguns.",
    topicIds: ["ia-dados-de-pre-treinamento"],
    seeAlso: ["ia-contaminacao-de-benchmark", "ia-pre-treinamento"],
  },
  {
    id: "ia-moe",
    term: "MoE",
    expansion: "mixture of experts, mistura de especialistas",
    definition:
      "Arquitetura em que cada token passa só por algumas das várias redes internas, escolhidas por um roteador aprendido. Reduz o cálculo por token em relação ao total de parâmetros, mas todos os pesos continuam precisando de memória. Não confundir com sistema multiagente.",
    topicIds: ["ia-arquiteturas-eficientes"],
    seeAlso: ["ia-transformer", "ia-vram", "ia-multiagente"],
  },
  {
    id: "ia-orcamento-de-tokens",
    term: "Orçamento de tokens",
    definition:
      "Limite de tokens reservado para uma tarefa, um usuário ou uma parte do contexto. Força a decidir o que entra, permite cortar um agente que gira sem avançar e só funciona se o sistema tiver uma resposta clara para quando ele acaba.",
    topicIds: ["ia-economia-de-tokens", "ia-gateway-e-roteamento"],
    seeAlso: ["ia-token", "ia-janela-de-contexto", "ia-limite-de-taxa"],
  },
  {
    id: "ia-perplexidade",
    term: "Perplexidade",
    definition:
      "Exponencial da entropia cruzada média: indica entre quantos tokens, em média, o modelo está em dúvida. Quanto menor, melhor a previsão do texto; só se compara entre modelos com o mesmo tokenizador e o mesmo conjunto.",
    topicIds: ["ia-pre-treinar-modelo-pequeno"],
    seeAlso: ["ia-entropia-cruzada", "ia-bits-por-byte"],
  },
  {
    id: "ia-pos-treinamento-termo",
    term: "Pós-treinamento",
    definition:
      "Etapas aplicadas ao modelo pré-treinado para que siga instruções e tenha o comportamento desejado, como ajuste supervisionado e ajuste por preferência. Muda sobretudo o modo de responder; não é um bom caminho para acrescentar fatos que mudam.",
    topicIds: ["ia-pos-treinamento"],
    seeAlso: ["ia-sft", "ia-rlhf", "ia-dpo", "ia-pre-treinamento"],
  },
  {
    id: "ia-pre-treinamento",
    term: "Pré-treinamento",
    definition:
      "Primeira e mais cara fase de treino, em que o modelo aprende a prever o próximo token em grande volume de texto. O resultado continua textos, mas ainda não se comporta como assistente.",
    topicIds: ["ia-pre-treinar-modelo-pequeno", "ia-dados-de-pre-treinamento"],
    seeAlso: ["ia-pos-treinamento-termo", "ia-treinamento", "ia-lei-de-escala"],
  },
  {
    id: "ia-retropropagacao",
    term: "Retropropagação",
    expansion: "em inglês, backpropagation",
    definition:
      "Cálculo dos gradientes da perda em relação a cada parâmetro, da saída para a entrada, pela regra da cadeia. Ela só calcula a direção do ajuste; quem altera os pesos é o otimizador.",
    topicIds: ["ia-pytorch-e-autograd", "ia-redes-neurais-e-treino"],
    seeAlso: ["ia-autograd", "ia-gradiente-descendente"],
  },
  {
    id: "ia-rlhf",
    term: "RLHF",
    expansion: "reinforcement learning from human feedback",
    definition:
      "Ajuste em que pessoas comparam respostas, um modelo de recompensa aprende essa preferência e o modelo principal é treinado por reforço para obter recompensa maior. Pode aprender a agradar o avaliador em vez de acertar, então precisa de avaliação à parte.",
    topicIds: ["ia-pos-treinamento"],
    seeAlso: ["ia-dpo", "ia-rlvr", "ia-sycophancy"],
  },
  {
    id: "ia-rlvr",
    term: "RLVR",
    expansion: "reinforcement learning with verifiable rewards",
    definition:
      "Aprendizado por reforço em que a recompensa vem de uma conferência objetiva, como o resultado de uma conta ou um teste de código, e não de um modelo que dá nota. Serve a tarefas com resposta conferível, e o modelo ainda pode explorar uma brecha da função que confere.",
    topicIds: ["ia-pos-treinamento"],
    seeAlso: ["ia-grpo", "ia-rlhf", "ia-verificacao"],
  },
  {
    id: "ia-roofline",
    term: "Roofline",
    definition:
      "Modelo que mostra o teto de desempenho de uma operação a partir de três números: o pico de cálculo da máquina, a largura de banda da memória e quantos FLOPs a operação faz por byte movido. Com poucos FLOPs por byte, quem limita é a memória; com muitos, o cálculo.",
    topicIds: ["ia-gpu-e-desempenho"],
    seeAlso: ["ia-flops", "ia-kernel-de-gpu", "ia-vazao"],
  },
  {
    id: "ia-rope",
    term: "RoPE",
    expansion: "rotary position embedding",
    definition:
      "Forma de informar a posição dos tokens girando consultas e chaves da atenção por um ângulo que cresce com a posição. O produto entre as duas passa a depender da distância entre os tokens, e não do lugar absoluto de cada um.",
    topicIds: ["ia-transformer-do-zero", "ia-arquiteturas-eficientes"],
    seeAlso: ["ia-atencao", "ia-transformer", "ia-janela-de-contexto"],
  },
  {
    id: "ia-roteamento-de-modelos",
    term: "Roteamento de modelos",
    definition:
      "Escolha do modelo para cada pedido, por regra, por classificador ou em cascata, do mais barato ao mais capaz. A economia precisa ser medida junto com o acerto e com a perda de cache quando a conversa muda de modelo.",
    topicIds: ["ia-gateway-e-roteamento", "ia-custo-latencia-e-limites"],
    seeAlso: ["ia-gateway-de-llm", "ia-contingencia", "ia-cache-de-prompt"],
  },
  {
    id: "ia-sandbox",
    term: "Sandbox",
    definition:
      "Ambiente isolado para executar código ou comandos sem alcançar a máquina, os dados e a rede de verdade. É obrigatório para agentes que rodam código gerado, e perde o sentido se receber credenciais ou pastas do computador.",
    topicIds: ["ia-crewai-e-smolagents", "ia-seguranca-de-llms"],
    seeAlso: ["ia-permissao-minima", "ia-injecao-de-prompt", "ia-agente"],
  },
  {
    id: "ia-sft",
    term: "SFT",
    expansion: "supervised fine-tuning, ajuste supervisionado",
    definition:
      "Ajuste do modelo com exemplos de pedido e resposta desejada, em geral calculando a perda só na parte da resposta. Costuma ser a primeira etapa do pós-treinamento, e poucos exemplos bons rendem mais que muitos contraditórios.",
    topicIds: ["ia-pos-treinamento", "ia-fine-tuning"],
    seeAlso: ["ia-fine-tuning-termo", "ia-lora", "ia-dpo"],
  },
  {
    id: "ia-sobreajuste-de-um-lote",
    term: "Sobreajuste de um lote",
    definition:
      "Teste barato feito antes do treino de verdade: com poucos exemplos repetidos e sem regularização, a perda tem de chegar perto de zero. Se não chegar, há defeito no modelo, na perda ou nos dados. Aqui o overfitting é provocado de propósito, e não um problema.",
    topicIds: ["ia-redes-neurais-e-treino", "ia-transformer-do-zero"],
    seeAlso: ["ia-overfitting", "ia-funcao-de-perda"],
  },
  {
    id: "ia-streamable-http",
    term: "Streamable HTTP",
    definition:
      "Transporte do MCP para servidores remotos: um só endereço recebe requisições POST e responde em JSON ou em fluxo de eventos. Substituiu o antigo HTTP com SSE; na revisão vigente não há sessão no protocolo.",
    topicIds: ["ia-mcp-em-producao", "ia-mcp"],
    seeAlso: ["ia-protocolo-mcp", "ia-streaming"],
  },
  {
    id: "ia-taxa-de-acionamento",
    term: "Taxa de acionamento",
    expansion: "em inglês, trigger rate",
    definition:
      "Fração das rodadas em que uma skill foi acionada para o mesmo pedido, em sessões novas. Mede-se tanto com pedidos que deveriam acioná-la quanto com parecidos que não deveriam, porque uma rodada só não mostra a variação.",
    topicIds: ["ia-skill-gatilho-e-descricao", "ia-skill-testes-e-medida"],
    seeAlso: ["ia-gatilho", "ia-skill", "ia-linha-de-base"],
  },
  {
    id: "ia-taxa-de-aprendizado",
    term: "Taxa de aprendizado",
    definition:
      "Tamanho do passo dado na direção do gradiente a cada atualização. Alta demais, a perda oscila ou explode; baixa demais, o treino quase não anda. É comum começar com aquecimento e reduzi-la ao longo do treino.",
    topicIds: ["ia-redes-neurais-e-treino", "ia-pre-treinar-modelo-pequeno"],
    seeAlso: ["ia-gradiente-descendente"],
  },
  {
    id: "ia-trajetoria",
    term: "Trajetória",
    definition:
      "Registro completo de uma tentativa do agente: mensagens, chamadas de ferramenta e resultados, em ordem. Serve para achar a causa de uma falha e conferir o que é proibido; o acerto em si se confere no estado final do ambiente.",
    topicIds: ["ia-avaliacao-de-agentes"],
    seeAlso: ["ia-rastreamento", "ia-harness", "ia-avaliacao-eval"],
  },
  {
    id: "ia-vazamento-de-dados",
    term: "Vazamento de dados",
    expansion: "em inglês, data leakage",
    definition:
      "Uso, no treino, de informação que não existiria na hora de prever, como casos do teste ou uma coluna preenchida depois do fato. O resultado sai inflado e cai no uso real; evita-se separando antes de pré-processar. Não é o mesmo que exposição de dado sigiloso.",
    topicIds: ["ia-ml-classico", "ia-dados-de-pre-treinamento"],
    seeAlso: ["ia-contaminacao-de-benchmark", "ia-overfitting", "ia-conjunto-de-ouro"],
  },
  {
    id: "ia-vazao",
    term: "Vazão",
    expansion: "em inglês, throughput",
    definition:
      "Quantidade de trabalho por unidade de tempo, como tokens por segundo somando todos os usuários. Costuma subir com lotes maiores enquanto a espera de cada pessoa piora, então se mede sempre junto com a latência.",
    topicIds: ["ia-inferencia-em-larga-escala", "ia-custo-latencia-e-limites"],
    seeAlso: ["ia-latencia", "ia-ttft", "ia-lote-continuo"],
  },
  {
    id: "ia-vram",
    term: "VRAM",
    expansion: "memória da placa de vídeo",
    definition:
      "Memória da própria GPU, onde precisam caber pesos, cache KV e, no treino, gradientes, otimizador e ativações. A conta inicial é parâmetros vezes bytes por parâmetro: 7 bilhões em 16 bits ocupam cerca de 14 GB só de pesos.",
    topicIds: ["ia-gpu-e-desempenho", "ia-quantizacao"],
    seeAlso: ["ia-cache-kv", "ia-bfloat16", "ia-quantizacao"],
  },
];
