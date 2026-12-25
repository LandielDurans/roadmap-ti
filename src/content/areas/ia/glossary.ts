import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética por `term` (sem acentos/maiúsculas).
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "ia-agente",
    term: "Agente",
    definition:
      "Sistema em que um modelo de linguagem usa ferramentas em laço para cumprir um objetivo, decidindo o próximo passo a partir do resultado do anterior. Diferente de um fluxo fixo, o caminho não está escrito no código, e por isso exige limite de voltas, permissões e avaliação pelo resultado final.",
    topicIds: ["ia-padroes-de-agentes", "ia-agent-sdk-e-multiagentes"],
    seeAlso: ["ia-fluxo-de-trabalho", "ia-uso-de-ferramentas", "ia-multiagente"],
  },
  {
    id: "ia-alucinacao",
    term: "Alucinação",
    definition:
      "Afirmação falsa ou sem apoio apresentada com a mesma segurança de uma verdadeira, como uma lei ou citação que não existe. Acontece porque o modelo gera continuação plausível, não consulta fatos; reduz-se com fonte no contexto, citação literal e permissão para dizer que não sabe.",
    topicIds: ["ia-limites-e-verificacao", "ia-respostas-com-fonte"],
    seeAlso: ["ia-grounding", "ia-citacao", "ia-verificacao"],
  },
  {
    id: "ia-amostragem",
    term: "Amostragem",
    definition:
      "Sorteio do próximo token entre os candidatos, de acordo com as probabilidades calculadas pelo modelo. É a razão de o mesmo pedido render textos diferentes; onde o parâmetro existe, top-k limita o sorteio aos k mais prováveis e top-p aos que somam a probabilidade p. A versão atual da API do Claude não aceita esses ajustes.",
    topicIds: ["ia-como-llms-funcionam"],
    seeAlso: ["ia-temperatura", "ia-token"],
  },
  {
    id: "ia-artefato",
    term: "Artefato",
    definition:
      "No Claude, um resultado que abre ao lado da conversa e pode ser editado, retomado e compartilhado: documento, apresentação, painel ou ferramenta interativa. Vale pedir quando o resultado será usado por alguém, não para uma resposta rápida.",
    topicIds: ["ia-claude-app-projetos-e-artefatos"],
    seeAlso: ["ia-projeto-claude"],
  },
  {
    id: "ia-atencao",
    term: "Atenção",
    expansion: "Attention",
    definition:
      "Mecanismo em que cada token pondera outros do contexto para decidir quais importam naquele ponto; nos LLMs que geram texto, só os anteriores. É o coração do Transformer e explica por que material irrelevante atrapalha: tudo o que está na janela disputa o mesmo peso.",
    topicIds: ["ia-como-llms-funcionam"],
    seeAlso: ["ia-transformer", "ia-janela-de-contexto", "ia-degradacao-de-contexto"],
  },
  {
    id: "ia-banco-vetorial",
    term: "Banco vetorial",
    definition:
      "Banco que guarda embeddings e encontra os mais próximos de um vetor de consulta, em geral com índice aproximado e filtro por metadados. Pode ser um serviço dedicado ou uma extensão, como o pgvector no PostgreSQL.",
    topicIds: ["ia-bancos-vetoriais"],
    seeAlso: ["ia-embedding", "ia-hnsw", "ia-busca-semantica", "ia-metadados"],
  },
  {
    id: "ia-bm25",
    term: "BM25",
    expansion: "Best Matching 25",
    definition:
      "Fórmula clássica de busca por palavras que pontua documentos pela frequência dos termos, dando mais peso aos raros e corrigindo pelo tamanho do texto. Continua forte para códigos, siglas e nomes próprios, casos em que a busca semântica costuma falhar.",
    topicIds: ["ia-busca-lexical-e-hibrida"],
    seeAlso: ["ia-busca-lexical", "ia-busca-hibrida"],
  },
  {
    id: "ia-busca-hibrida",
    term: "Busca híbrida",
    definition:
      "Combinação de busca lexical e semântica na mesma consulta, com as duas listas fundidas em uma. Cobre as falhas de cada uma: a lexical acha o código exato, a semântica acha a mesma ideia com outras palavras.",
    topicIds: ["ia-busca-lexical-e-hibrida", "ia-recuperacao-avancada"],
    seeAlso: ["ia-bm25", "ia-busca-semantica", "ia-rrf", "ia-reranking"],
  },
  {
    id: "ia-busca-lexical",
    term: "Busca lexical",
    definition:
      "Busca que compara palavras do texto e da consulta, apoiada em um índice invertido. É rápida e explicável, mas não liga sinônimos se nada for configurado para isso.",
    topicIds: ["ia-busca-lexical-e-hibrida"],
    seeAlso: ["ia-bm25", "ia-busca-semantica", "ia-busca-hibrida"],
  },
  {
    id: "ia-busca-semantica",
    term: "Busca semântica",
    definition:
      "Busca que compara significado por meio de embeddings: a pergunta vira vetor e os trechos mais próximos são devolvidos. Encontra a mesma ideia escrita de outro jeito, mas pode confundir assuntos parecidos e perder termos exatos.",
    topicIds: ["ia-embeddings", "ia-bancos-vetoriais"],
    seeAlso: ["ia-embedding", "ia-similaridade-de-cosseno", "ia-busca-hibrida"],
  },
  {
    id: "ia-cache-de-prompt",
    term: "Cache de prompt",
    expansion: "Prompt caching",
    definition:
      "Recurso da API que reaproveita o começo idêntico de requisições seguidas e cobra menos por essa parte. Só funciona se nada mudar antes do ponto marcado, então o conteúdo estável vem primeiro e o variável depois.",
    topicIds: ["ia-thinking-cache-e-lotes", "ia-custo-latencia-e-limites"],
    seeAlso: ["ia-token", "ia-latencia"],
  },
  {
    id: "ia-cadeia-de-pensamento",
    term: "Cadeia de pensamento",
    expansion: "Chain of thought (CoT)",
    definition:
      "Técnica de pedir os passos intermediários antes da resposta, útil em lógica e cálculo. O texto mostrado ajuda a conferir, mas não prova como o modelo chegou ao resultado.",
    topicIds: ["ia-raciocinio-e-decomposicao"],
    seeAlso: ["ia-thinking", "ia-encadeamento-de-prompts"],
  },
  {
    id: "ia-chunk",
    term: "Chunk",
    expansion: "Trecho",
    definition:
      "Trecho em que um documento é dividido para ser indexado e recuperado. Pequeno demais perde contexto, grande demais mistura assuntos; cortar por seção e guardar título, página e documento de origem costuma vencer o corte por tamanho fixo.",
    topicIds: ["ia-chunking", "ia-ingestao-de-documentos"],
    seeAlso: ["ia-rag", "ia-metadados", "ia-recuperacao"],
  },
  {
    id: "ia-citacao",
    term: "Citação",
    definition:
      "Ligação entre uma afirmação da resposta e o trecho exato que a sustenta. Só vale se puder ser aberta e conferida; uma referência real que não diz aquilo é um erro tão grave quanto uma inventada.",
    topicIds: ["ia-respostas-com-fonte", "ia-claude-pesquisa-conectores-e-memoria"],
    seeAlso: ["ia-grounding", "ia-alucinacao", "ia-fidelidade"],
  },
  {
    id: "ia-claude-code",
    term: "Claude Code",
    definition:
      "Agente de programação da Anthropic que lê o projeto, edita arquivos e roda comandos no terminal, no editor ou no app. Trabalha em ciclo de reunir contexto, agir e verificar, sob modos e regras de permissão. A sessão costuma abrir no modo automático, que não pergunta antes de agir: confira o modo e mude se quiser aprovar cada passo.",
    topicIds: ["ia-claude-code-fundamentos"],
    seeAlso: ["ia-claude-md", "ia-hook", "ia-subagente"],
  },
  {
    id: "ia-claude-md",
    term: "CLAUDE.md",
    definition:
      "Arquivo de instruções que o Claude Code lê em toda sessão: comandos, decisões e armadilhas que não dá para deduzir do código. É contexto, não trava: o que precisa acontecer sempre deve virar hook, permissão ou teste.",
    topicIds: ["ia-claude-code-contexto-do-projeto"],
    seeAlso: ["ia-claude-code", "ia-hook", "ia-skill"],
  },
  {
    id: "ia-compactacao",
    term: "Compactação",
    expansion: "Compaction",
    definition:
      "Substituição do histórico de uma sessão longa por um resumo, para liberar a janela e continuar o trabalho. Economiza espaço e perde detalhe, então vale dizer o que preservar e conferir números e decisões.",
    topicIds: [
      "ia-engenharia-de-contexto",
      "ia-memoria-e-tarefas-longas",
      "ia-claude-code-contexto-do-projeto",
    ],
    seeAlso: ["ia-janela-de-contexto", "ia-degradacao-de-contexto"],
  },
  {
    id: "ia-comunidade",
    term: "Comunidade (em grafos)",
    definition:
      "Grupo de nós mais ligados entre si do que com o resto do grafo, encontrado por algoritmos como o de Leiden. No GraphRAG da Microsoft, cada comunidade ganha um resumo usado para responder perguntas sobre o conjunto inteiro.",
    topicIds: ["ia-graphrag-na-pratica"],
    seeAlso: ["ia-graphrag", "ia-grafo-de-conhecimento"],
  },
  {
    id: "ia-conector",
    term: "Conector",
    definition:
      "Ligação entre o Claude e um serviço seu, como e-mail ou arquivos, pelo padrão MCP. Ele herda as suas permissões no serviço, por isso convém ligar só o necessário e marcar para sempre perguntar as ações que enviam ou apagam, já que no modo automático ele pode agir sem pedir licença.",
    topicIds: ["ia-claude-pesquisa-conectores-e-memoria"],
    seeAlso: ["ia-protocolo-mcp", "ia-permissao-minima"],
  },
  {
    id: "ia-conjunto-de-ouro",
    term: "Conjunto de ouro",
    expansion: "Golden set",
    definition:
      "Casos com resposta revisada por pessoas, usados como referência nas avaliações. Precisa incluir casos difíceis e sem resposta, e uma parte deve ficar reservada para não moldar o sistema a ela.",
    topicIds: ["ia-evals", "ia-avaliacao-de-rag"],
    seeAlso: ["ia-avaliacao-eval", "ia-avaliacao-de-regressao"],
  },
  {
    id: "ia-corte-de-conhecimento",
    term: "Corte de conhecimento",
    expansion: "Knowledge cutoff",
    definition:
      "Data até a qual vão os dados usados no treino de um modelo. O que veio depois só chega por busca, documento ou ferramenta, e perguntar ao modelo sobre assuntos recentes sem isso convida a um palpite.",
    topicIds: ["ia-como-llms-funcionam", "ia-claude-modelos-e-escolha"],
    seeAlso: ["ia-llm", "ia-grounding"],
  },
  {
    id: "ia-cypher",
    term: "Cypher",
    definition:
      "Linguagem de consulta do Neo4j em que o padrão procurado é desenhado com nós e setas, como `(p:Pessoa)-[:TRABALHA_EM]->(e:Empresa)`. Facilita perguntas de vários saltos que em SQL pediriam muitas junções.",
    topicIds: ["ia-neo4j-e-cypher"],
    seeAlso: ["ia-grafo-de-propriedades", "ia-grafo-de-conhecimento"],
  },
  {
    id: "ia-dado-pessoal",
    term: "Dado pessoal",
    definition:
      "Informação que identifica ou permite identificar uma pessoa natural, segundo a LGPD. Um código no lugar do nome continua sendo dado pessoal enquanto houver meio razoável de voltar à pessoa.",
    topicIds: ["ia-privacidade-etica-e-lgpd"],
    seeAlso: ["ia-dado-sensivel", "ia-lgpd", "ia-pseudonimizacao"],
  },
  {
    id: "ia-dado-sensivel",
    term: "Dado pessoal sensível",
    definition:
      "Categoria da LGPD que inclui saúde, biometria, genética, origem racial, religião, opinião política, filiação sindical e vida sexual. Tem hipóteses de tratamento mais restritas e costuma aparecer escondido em campos de texto livre.",
    topicIds: ["ia-privacidade-etica-e-lgpd"],
    seeAlso: ["ia-dado-pessoal", "ia-lgpd"],
  },
  {
    id: "ia-degradacao-de-contexto",
    term: "Degradação de contexto",
    expansion: "Context rot",
    definition:
      "Queda na capacidade de achar e usar uma informação conforme a janela enche, mesmo longe do limite. É o motivo de selecionar o que entra em vez de anexar tudo o que cabe.",
    topicIds: ["ia-engenharia-de-contexto"],
    seeAlso: ["ia-janela-de-contexto", "ia-engenharia-do-contexto", "ia-compactacao"],
  },
  {
    id: "ia-embedding",
    term: "Embedding",
    definition:
      "Lista de números que representa um texto, imagem ou outro dado, de modo que itens parecidos fiquem próximos. É a base da busca semântica; consulta e documentos precisam usar o mesmo modelo de embedding.",
    topicIds: ["ia-embeddings"],
    seeAlso: ["ia-similaridade-de-cosseno", "ia-busca-semantica", "ia-banco-vetorial"],
  },
  {
    id: "ia-encadeamento-de-prompts",
    term: "Encadeamento de prompts",
    expansion: "Prompt chaining",
    definition:
      "Divisão de uma tarefa em chamadas sucessivas, em que a saída conferida de uma alimenta a próxima. Compensa quando é preciso inspecionar o meio do caminho ou reaproveitar uma etapa.",
    topicIds: ["ia-raciocinio-e-decomposicao", "ia-padroes-de-agentes"],
    seeAlso: ["ia-cadeia-de-pensamento", "ia-fluxo-de-trabalho"],
  },
  {
    id: "ia-engenharia-do-contexto",
    term: "Engenharia de contexto",
    expansion: "Context engineering",
    definition:
      "Prática de escolher, organizar, resumir e descartar o que entra na janela do modelo: instruções, documentos, histórico, ferramentas e memória. O alvo é o menor conjunto de informação que resolve a tarefa.",
    topicIds: ["ia-engenharia-de-contexto"],
    seeAlso: ["ia-janela-de-contexto", "ia-degradacao-de-contexto", "ia-prompt", "ia-rag"],
  },
  {
    id: "ia-esforco",
    term: "Esforço",
    expansion: "Effort",
    definition:
      "Controle de quanto o modelo pensa, usa ferramentas e escreve, em níveis do baixo ao máximo. É um sinal de comportamento, não um limite exato de tokens, e muitas vezes ajustá-lo resolve antes de trocar de modelo.",
    topicIds: ["ia-claude-modelos-e-escolha", "ia-thinking-cache-e-lotes"],
    seeAlso: ["ia-thinking", "ia-latencia"],
  },
  {
    id: "ia-avaliacao-eval",
    term: "Eval",
    expansion: "Evaluation (avaliação)",
    definition:
      "Teste automatizado de um sistema de IA: entrada, resposta e uma regra que decide se está bom. Sem isso, cada ajuste é um palpite; com um conjunto de casos, dá para comparar versões e trocar de modelo com segurança.",
    topicIds: ["ia-evals", "ia-iteracao-e-teste-de-prompts"],
    seeAlso: ["ia-conjunto-de-ouro", "ia-juiz-llm", "ia-avaliacao-de-regressao"],
  },
  {
    id: "ia-extracao-de-triplas",
    term: "Extração de triplas",
    definition:
      "Transformar texto em fatos no formato sujeito, relação e objeto, como `Empresa X, contratou, Pessoa Y`. Guardar o trecho de origem de cada tripla permite conferir e corrigir o grafo.",
    topicIds: ["ia-extracao-de-entidades-e-relacoes"],
    seeAlso: ["ia-grafo-de-conhecimento", "ia-resolucao-de-entidades", "ia-ontologia"],
  },
  {
    id: "ia-few-shot",
    term: "Few-shot",
    expansion: "Poucos exemplos",
    definition:
      "Colocar alguns exemplos resolvidos no prompt para mostrar o padrão esperado. De três a cinco, relevantes e variados, costumam bastar; o modelo copia tudo o que eles têm em comum, inclusive o que você não queria.",
    topicIds: ["ia-exemplos-papeis-e-formato"],
    seeAlso: ["ia-prompt"],
  },
  {
    id: "ia-fidelidade",
    term: "Fidelidade",
    expansion: "Faithfulness",
    definition:
      "Medida de RAG que verifica se cada afirmação da resposta tem apoio nos trechos recuperados. Uma resposta pode ser fiel ao trecho e ainda errada, se o trecho recuperado for o errado.",
    topicIds: ["ia-avaliacao-de-rag"],
    seeAlso: ["ia-grounding", "ia-citacao", "ia-revocacao"],
  },
  {
    id: "ia-fine-tuning-termo",
    term: "Fine-tuning",
    expansion: "Ajuste fino",
    definition:
      "Ajuste dos pesos de um modelo com exemplos seus, bom para fixar formato, estilo ou uma tarefa estreita. Não é a forma indicada de ensinar fatos que mudam: para isso, contexto e RAG são mais baratos e atualizáveis.",
    topicIds: ["ia-fine-tuning"],
    seeAlso: ["ia-lora", "ia-rag"],
  },
  {
    id: "ia-fluxo-de-trabalho",
    term: "Fluxo de trabalho",
    expansion: "Workflow",
    definition:
      "Sistema em que o caminho está definido no código e o modelo atua em etapas marcadas. É mais previsível e barato que um agente, e deve ser a primeira tentativa quando os passos são conhecidos.",
    topicIds: ["ia-padroes-de-agentes", "ia-automacao-de-processos"],
    seeAlso: ["ia-agente", "ia-encadeamento-de-prompts"],
  },
  {
    id: "ia-grafo-de-conhecimento",
    term: "Grafo de conhecimento",
    expansion: "Knowledge graph",
    definition:
      "Representação de um assunto como entidades ligadas por relações nomeadas. Serve a perguntas que exigem juntar fatos espalhados em vários textos, e custa trabalho de modelagem, extração e manutenção.",
    topicIds: ["ia-grafos-de-conhecimento"],
    seeAlso: ["ia-ontologia", "ia-grafo-de-propriedades", "ia-graphrag", "ia-extracao-de-triplas"],
  },
  {
    id: "ia-grafo-de-propriedades",
    term: "Grafo de propriedades",
    definition:
      "Modelo de grafo em que nós e relações têm rótulo e atributos, usado por bancos como o Neo4j. É mais direto para aplicações; o modelo RDF, em triplas, favorece padrões e integração entre bases.",
    topicIds: ["ia-grafos-de-conhecimento", "ia-neo4j-e-cypher"],
    seeAlso: ["ia-cypher", "ia-grafo-de-conhecimento"],
  },
  {
    id: "ia-graphrag",
    term: "GraphRAG",
    definition:
      "RAG que usa um grafo de conhecimento na recuperação, para seguir ligações entre entidades ou resumir temas de um acervo. Ajuda em perguntas de vários saltos e de visão geral; em pergunta de fato direto, o RAG vetorial costuma bastar.",
    topicIds: ["ia-graphrag-na-pratica", "ia-rag-hibrido-vetor-e-grafo"],
    seeAlso: ["ia-rag", "ia-grafo-de-conhecimento", "ia-comunidade", "ia-multi-hop"],
  },
  {
    id: "ia-grounding",
    term: "Grounding",
    expansion: "Ancoragem na fonte",
    definition:
      "Prender a resposta a uma fonte fornecida, como documento, busca ou banco, em vez do que o modelo lembra. Só é verificável quando vem com o trecho usado e com permissão para dizer que a fonte não responde.",
    topicIds: ["ia-respostas-com-fonte", "ia-limites-e-verificacao"],
    seeAlso: ["ia-citacao", "ia-alucinacao", "ia-rag"],
  },
  {
    id: "ia-guardrail",
    term: "Guardrail",
    expansion: "Barreira de proteção",
    definition:
      "Verificação em torno do modelo que barra ou corrige entrada e saída fora das regras, como dado pessoal, assunto proibido ou ação não autorizada. Funciona em camadas; nenhum filtro sozinho resolve.",
    topicIds: ["ia-seguranca-de-llms"],
    seeAlso: ["ia-injecao-de-prompt", "ia-permissao-minima", "ia-humano-no-circuito"],
  },
  {
    id: "ia-hnsw",
    term: "HNSW",
    expansion: "Hierarchical Navigable Small World",
    definition:
      "Índice de vizinhos aproximados organizado como um grafo em camadas, em que a busca salta de regiões gerais até as próximas do alvo. Troca um pouco de revocação (pode deixar de achar um vizinho) e mais memória por muita velocidade.",
    topicIds: ["ia-bancos-vetoriais"],
    seeAlso: ["ia-banco-vetorial", "ia-similaridade-de-cosseno"],
  },
  {
    id: "ia-hook",
    term: "Hook",
    definition:
      "Comando que o Claude Code executa sozinho em um evento, como antes de usar uma ferramenta ou ao terminar. Diferente de uma instrução, não depende de o modelo lembrar, e por isso serve para o que tem de acontecer sempre.",
    topicIds: ["ia-claude-code-extensoes"],
    seeAlso: ["ia-claude-code", "ia-claude-md", "ia-permissao-minima"],
  },
  {
    id: "ia-humano-no-circuito",
    term: "Humano no circuito",
    expansion: "Human in the loop",
    definition:
      "Ponto do processo em que uma pessoa aprova, corrige ou assume antes de uma ação ter efeito. Só protege se quem aprova recebe informação suficiente e tem tempo para dizer não.",
    topicIds: ["ia-padroes-de-agentes", "ia-automacao-de-processos", "ia-seguranca-de-llms"],
    seeAlso: ["ia-guardrail", "ia-agente", "ia-permissao-minima"],
  },
  {
    id: "ia-inferencia",
    term: "Inferência",
    definition:
      "Uso de um modelo já treinado para gerar uma resposta. Os pesos não mudam durante ela; conversar com o modelo altera só o contexto daquela conversa.",
    topicIds: ["ia-panorama-da-ia", "ia-modelos-abertos-e-locais"],
    seeAlso: ["ia-treinamento", "ia-token", "ia-latencia"],
  },
  {
    id: "ia-injecao-de-prompt",
    term: "Injeção de prompt",
    expansion: "Prompt injection",
    definition:
      "Ataque em que um texto lido pelo modelo traz instruções que desviam o comportamento. Na forma indireta, vem escondido em página, e-mail ou documento; a defesa principal é limitar o que o sistema pode fazer, não pedir ao modelo que resista.",
    topicIds: ["ia-seguranca-de-llms", "ia-claude-documentos-dados-e-imagens"],
    seeAlso: ["ia-guardrail", "ia-permissao-minima", "ia-jailbreak"],
  },
  {
    id: "ia-jailbreak",
    term: "Jailbreak",
    definition:
      "Tentativa de fazer o modelo ignorar as próprias regras de segurança por meio da conversa. Difere da injeção de prompt, em que o alvo é a aplicação e a instrução vem embutida em dados.",
    topicIds: ["ia-seguranca-de-llms"],
    seeAlso: ["ia-injecao-de-prompt", "ia-guardrail"],
  },
  {
    id: "ia-janela-de-contexto",
    term: "Janela de contexto",
    expansion: "Context window",
    definition:
      "Quantidade de tokens que o modelo considera de uma vez, somando instruções, histórico, documentos, ferramentas e a própria resposta. O que está fora não existe para ele, e encher a janela até o limite piora a precisão.",
    topicIds: ["ia-como-llms-funcionam", "ia-engenharia-de-contexto"],
    seeAlso: ["ia-token", "ia-degradacao-de-contexto", "ia-compactacao"],
  },
  {
    id: "ia-json-schema",
    term: "JSON Schema",
    definition:
      "Padrão que descreve o formato de um JSON: tipos, campos obrigatórios e valores permitidos. Na API do Claude, define a saída estruturada e os argumentos das ferramentas.",
    topicIds: ["ia-saidas-estruturadas", "ia-tool-use"],
    seeAlso: ["ia-saida-estruturada", "ia-uso-de-ferramentas"],
  },
  {
    id: "ia-juiz-llm",
    term: "Juiz LLM",
    expansion: "LLM as a judge",
    definition:
      "Modelo usado para avaliar respostas de outro segundo uma rubrica. Escala bem, mas tem vieses, como preferir textos longos; precisa ser comparado com avaliações humanas antes de decidir algo.",
    topicIds: ["ia-evals", "ia-avaliacao-de-rag"],
    seeAlso: ["ia-avaliacao-eval", "ia-conjunto-de-ouro"],
  },
  {
    id: "ia-latencia",
    term: "Latência",
    definition:
      "Tempo de espera por uma resposta. Em LLMs vale separar o tempo até o primeiro token, que o usuário sente, do tempo total, e olhar percentis como p95 em vez da média.",
    topicIds: ["ia-custo-latencia-e-limites"],
    seeAlso: ["ia-streaming", "ia-ttft", "ia-cache-de-prompt"],
  },
  {
    id: "ia-lgpd",
    term: "LGPD",
    expansion: "Lei Geral de Proteção de Dados",
    definition:
      "Lei 13.709/2018, que regula o tratamento de dados pessoais no Brasil: bases legais, princípios, direitos do titular e fiscalização pela ANPD. O art. 20 trata do pedido de revisão de decisões automatizadas.",
    topicIds: ["ia-privacidade-etica-e-lgpd"],
    seeAlso: ["ia-dado-pessoal", "ia-dado-sensivel", "ia-pseudonimizacao"],
  },
  {
    id: "ia-limite-de-taxa",
    term: "Limite de taxa",
    expansion: "Rate limit",
    definition:
      "Máximo de requisições e tokens por minuto que a API aceita de uma conta. Ao passar dele vem o erro 429; a resposta correta é esperar o tempo indicado, usar fila e reduzir a simultaneidade.",
    topicIds: ["ia-custo-latencia-e-limites", "ia-api-de-mensagens"],
    seeAlso: ["ia-processamento-em-lote", "ia-latencia"],
  },
  {
    id: "ia-llm",
    term: "LLM",
    expansion: "Large Language Model",
    definition:
      "Modelo de rede neural treinado em grande volume de texto para prever o próximo token, e depois ajustado para seguir instruções. Escreve, resume, classifica e programa bem, mas não consulta fatos nem garante cálculo exato.",
    topicIds: ["ia-como-llms-funcionam", "ia-panorama-da-ia"],
    seeAlso: ["ia-token", "ia-transformer", "ia-modelo-de-fundacao", "ia-alucinacao"],
  },
  {
    id: "ia-lora",
    term: "LoRA",
    expansion: "Low-Rank Adaptation",
    definition:
      "Técnica de fine-tuning que mantém os pesos originais e treina matrizes pequenas somadas a eles. Reduz muito a memória necessária e permite trocar de ajuste sem duplicar o modelo.",
    topicIds: ["ia-fine-tuning"],
    seeAlso: ["ia-fine-tuning-termo", "ia-quantizacao"],
  },
  {
    id: "ia-protocolo-mcp",
    term: "MCP",
    expansion: "Model Context Protocol",
    definition:
      "Protocolo aberto que padroniza como aplicações de IA se conectam a ferramentas e dados por meio de servidores. Um servidor escrito uma vez serve a vários clientes; conectar um desconhecido equivale a instalar um programa.",
    topicIds: ["ia-mcp", "ia-claude-code-extensoes"],
    seeAlso: ["ia-uso-de-ferramentas", "ia-conector", "ia-permissao-minima"],
  },
  {
    id: "ia-memoria-do-agente",
    term: "Memória",
    definition:
      "Informação guardada fora da janela e trazida de volta depois, como anotações do Claude sobre você ou um arquivo de progresso de um agente. Não altera o modelo; uma lembrança errada influencia as próximas respostas até ser corrigida.",
    topicIds: ["ia-memoria-e-tarefas-longas", "ia-claude-pesquisa-conectores-e-memoria"],
    seeAlso: ["ia-janela-de-contexto", "ia-compactacao"],
  },
  {
    id: "ia-metadados",
    term: "Metadados",
    definition:
      "Informações que acompanham um trecho indexado, como documento, seção, data, versão e quem pode ler. Permitem filtrar antes de buscar, citar a origem e aplicar controle de acesso.",
    topicIds: ["ia-ingestao-de-documentos", "ia-bancos-vetoriais"],
    seeAlso: ["ia-chunk", "ia-banco-vetorial", "ia-citacao"],
  },
  {
    id: "ia-modelo-de-fundacao",
    term: "Modelo de fundação",
    expansion: "Foundation model",
    definition:
      "Modelo grande treinado em dados amplos e reaproveitado em muitas tarefas por instrução, contexto ou ajuste. Você raramente treina um; escolhe, avalia e constrói em volta.",
    topicIds: ["ia-panorama-da-ia"],
    seeAlso: ["ia-llm", "ia-fine-tuning-termo"],
  },
  {
    id: "ia-modelo-de-pesos-abertos",
    term: "Modelo de pesos abertos",
    expansion: "Open weights",
    definition:
      "Modelo cujos parâmetros podem ser baixados e executados por você. Dá controle sobre os dados e a versão, mas a licença pode restringir usos e os dados de treino nem sempre são publicados.",
    topicIds: ["ia-modelos-abertos-e-locais", "ia-mapa-de-ferramentas"],
    seeAlso: ["ia-quantizacao", "ia-inferencia"],
  },
  {
    id: "ia-mrr",
    term: "MRR",
    expansion: "Mean Reciprocal Rank",
    definition:
      "Média do inverso da posição do primeiro resultado correto: acertar em primeiro vale 1, em segundo vale 0,5. Útil quando importa que o trecho certo venha no topo da lista.",
    topicIds: ["ia-avaliacao-de-rag"],
    seeAlso: ["ia-revocacao", "ia-precisao-termo"],
  },
  {
    id: "ia-multi-hop",
    term: "Multi-hop",
    expansion: "Vários saltos",
    definition:
      "Pergunta que exige ligar dois ou mais fatos, muitas vezes em documentos diferentes, como quem dirigia a empresa que comprou a fornecedora. É onde a busca vetorial simples mais falha e grafos ou agentes ajudam.",
    topicIds: ["ia-rag-hibrido-vetor-e-grafo", "ia-rag-agentico-e-multimodal"],
    seeAlso: ["ia-graphrag", "ia-rag"],
  },
  {
    id: "ia-multiagente",
    term: "Multiagente",
    definition:
      "Arranjo em que vários agentes dividem o trabalho, em geral com um coordenador e outros especializados ou paralelos. Aumenta custo e pontos de falha; compensa quando as partes são independentes ou não cabem em um contexto só.",
    topicIds: ["ia-agent-sdk-e-multiagentes"],
    seeAlso: ["ia-agente", "ia-subagente"],
  },
  {
    id: "ia-observabilidade",
    term: "Observabilidade",
    definition:
      "Capacidade de entender o que aconteceu em cada resposta a partir de registros: prompt, trechos, ferramentas, tokens, tempo e resultado. Em IA, inclui acompanhar qualidade, não só erro e lentidão.",
    topicIds: ["ia-observabilidade-e-llmops"],
    seeAlso: ["ia-rastreamento"],
  },
  {
    id: "ia-ontologia",
    term: "Ontologia",
    definition:
      "Definição dos tipos de entidade, das relações permitidas e do significado de cada um em um domínio. Uma pequena, criada a partir das perguntas que o sistema deve responder, vale mais que uma completa que ninguém preenche.",
    topicIds: ["ia-grafos-de-conhecimento", "ia-extracao-de-entidades-e-relacoes"],
    seeAlso: ["ia-grafo-de-conhecimento", "ia-extracao-de-triplas"],
  },
  {
    id: "ia-overfitting",
    term: "Overfitting",
    expansion: "Sobreajuste",
    definition:
      "Quando um modelo, ou um prompt, se ajusta demais aos exemplos usados no desenvolvimento e falha em casos novos. Descobre-se com dados reservados que não participaram do ajuste.",
    topicIds: ["ia-panorama-da-ia", "ia-iteracao-e-teste-de-prompts"],
    seeAlso: ["ia-conjunto-de-ouro", "ia-treinamento"],
  },
  {
    id: "ia-permissao-minima",
    term: "Permissão mínima",
    expansion: "Least privilege",
    definition:
      "Dar a cada pessoa, sistema ou agente só o acesso que a tarefa exige. Em agentes é a defesa que continua valendo quando o modelo é enganado, porque limita o estrago possível.",
    topicIds: ["ia-seguranca-de-llms", "ia-claude-code-fundamentos", "ia-mcp"],
    seeAlso: ["ia-injecao-de-prompt", "ia-guardrail", "ia-humano-no-circuito"],
  },
  {
    id: "ia-precisao-termo",
    term: "Precisão",
    expansion: "Precision",
    definition:
      "Entre os itens que o sistema trouxe ou marcou, a proporção que está correta. Em RAG, precisão baixa enche a janela de trechos inúteis e atrapalha a resposta.",
    topicIds: ["ia-avaliacao-de-rag"],
    seeAlso: ["ia-revocacao", "ia-mrr"],
  },
  {
    id: "ia-processamento-em-lote",
    term: "Processamento em lote",
    expansion: "Batch",
    definition:
      "Envio de muitas requisições para serem processadas sem pressa, com desconto e prazo de até 24 horas na API do Claude. Os resultados chegam fora de ordem e se associam pelo `custom_id`.",
    topicIds: ["ia-thinking-cache-e-lotes"],
    seeAlso: ["ia-limite-de-taxa", "ia-latencia"],
  },
  {
    id: "ia-projeto-claude",
    term: "Projeto (Claude)",
    definition:
      "Espaço no app do Claude com conversas, instruções e base de conhecimento próprias. Evita repetir contexto; em planos pagos, bases grandes passam a ser consultadas por busca em vez de carregadas inteiras.",
    topicIds: ["ia-claude-app-projetos-e-artefatos"],
    seeAlso: ["ia-artefato", "ia-skill"],
  },
  {
    id: "ia-prompt",
    term: "Prompt",
    definition:
      "Tudo o que você entrega ao modelo para obter uma resposta: objetivo, contexto, material, restrições e formato. Um bom prompt elimina decisões que o modelo teria de adivinhar.",
    topicIds: ["ia-anatomia-de-um-prompt"],
    seeAlso: ["ia-prompt-de-sistema", "ia-few-shot", "ia-engenharia-do-contexto"],
  },
  {
    id: "ia-prompt-de-sistema",
    term: "Prompt de sistema",
    expansion: "System prompt",
    definition:
      "Instruções de função, regras e contexto estável, separadas das mensagens do usuário. Orienta o comportamento, mas não é cofre nem controle de acesso: não coloque segredo nele.",
    topicIds: ["ia-api-de-mensagens", "ia-exemplos-papeis-e-formato"],
    seeAlso: ["ia-prompt", "ia-injecao-de-prompt", "ia-cache-de-prompt"],
  },
  {
    id: "ia-pseudonimizacao",
    term: "Pseudonimização",
    definition:
      "Troca de identificadores por códigos, mantendo em separado um meio de reverter. Reduz a exposição, mas o dado continua pessoal para a LGPD; só a anonimização, sem volta razoável, sai do alcance dela.",
    topicIds: ["ia-privacidade-etica-e-lgpd"],
    seeAlso: ["ia-dado-pessoal", "ia-lgpd"],
  },
  {
    id: "ia-quantizacao",
    term: "Quantização",
    definition:
      "Redução da precisão numérica dos pesos, por exemplo de 16 para 4 bits, para o modelo ocupar menos memória e rodar em máquina comum. Costuma custar alguma qualidade, que deve ser medida na sua tarefa.",
    topicIds: ["ia-modelos-abertos-e-locais"],
    seeAlso: ["ia-modelo-de-pesos-abertos", "ia-lora"],
  },
  {
    id: "ia-rag",
    term: "RAG",
    expansion: "Retrieval-Augmented Generation",
    definition:
      "Buscar trechos relevantes em uma base e colocá-los no contexto para o modelo responder a partir deles. Quando a resposta sai ruim, a primeira pergunta é se o trecho certo foi recuperado.",
    topicIds: ["ia-rag-fundamentos"],
    seeAlso: ["ia-recuperacao", "ia-chunk", "ia-grounding", "ia-graphrag"],
  },
  {
    id: "ia-rastreamento",
    term: "Rastreamento",
    expansion: "Tracing",
    definition:
      "Registro das etapas de uma requisição, encadeadas e com duração: busca, chamadas ao modelo, ferramentas. Mostra onde o tempo foi gasto e em que passo o erro entrou.",
    topicIds: ["ia-observabilidade-e-llmops"],
    seeAlso: ["ia-observabilidade", "ia-latencia"],
  },
  {
    id: "ia-recuperacao",
    term: "Recuperação",
    expansion: "Retrieval",
    definition:
      "Etapa que escolhe quais trechos vão para o contexto em um sistema de RAG. Deve ser medida em separado da geração, porque nenhum modelo responde bem com o trecho errado.",
    topicIds: ["ia-rag-fundamentos", "ia-recuperacao-avancada"],
    seeAlso: ["ia-rag", "ia-revocacao", "ia-reranking"],
  },
  {
    id: "ia-avaliacao-de-regressao",
    term: "Regressão",
    expansion: "Regression",
    definition:
      "Piora de algo que já funcionava depois de uma mudança em prompt, skill, modelo, índice ou código. Rodar o mesmo conjunto de casos a cada mudança é o que a torna visível.",
    topicIds: ["ia-evals", "ia-iteracao-e-teste-de-prompts"],
    seeAlso: ["ia-avaliacao-eval", "ia-conjunto-de-ouro"],
  },
  {
    id: "ia-reranking",
    term: "Reranking",
    expansion: "Reordenação",
    definition:
      "Segunda passada que reordena os candidatos da busca com um modelo que lê pergunta e trecho juntos. É mais lento e mais preciso, por isso se aplica só às primeiras dezenas de resultados.",
    topicIds: ["ia-recuperacao-avancada"],
    seeAlso: ["ia-busca-hibrida", "ia-recuperacao", "ia-rrf"],
  },
  {
    id: "ia-resolucao-de-entidades",
    term: "Resolução de entidades",
    definition:
      "Decidir se menções diferentes, como `Banco do Brasil` e `BB`, são a mesma entidade. Unir de menos fragmenta o grafo; unir demais cria fatos falsos, então guarde o registro de cada união.",
    topicIds: ["ia-extracao-de-entidades-e-relacoes"],
    seeAlso: ["ia-extracao-de-triplas", "ia-grafo-de-conhecimento"],
  },
  {
    id: "ia-revocacao",
    term: "Revocação",
    expansion: "Recall",
    definition:
      "Entre tudo o que era relevante, a proporção que o sistema encontrou. Em RAG, `recall@k` mede a parte dos trechos relevantes que aparece entre os k primeiros resultados; sem o trecho no contexto, a resposta não tem como estar apoiada.",
    topicIds: ["ia-avaliacao-de-rag"],
    seeAlso: ["ia-precisao-termo", "ia-mrr", "ia-recuperacao"],
  },
  {
    id: "ia-rrf",
    term: "RRF",
    expansion: "Reciprocal Rank Fusion",
    definition:
      "Método que funde listas de resultados usando só a posição de cada item, sem comparar notas de escalas diferentes. É o jeito simples e robusto de juntar busca lexical e semântica.",
    topicIds: ["ia-busca-lexical-e-hibrida"],
    seeAlso: ["ia-busca-hibrida", "ia-reranking"],
  },
  {
    id: "ia-saida-estruturada",
    term: "Saída estruturada",
    expansion: "Structured output",
    definition:
      "Resposta do modelo limitada a um esquema definido por você, pronta para o programa ler. Garante a forma, não a verdade: valores ainda precisam de regra de negócio e de conferência.",
    topicIds: ["ia-saidas-estruturadas"],
    seeAlso: ["ia-json-schema", "ia-uso-de-ferramentas"],
  },
  {
    id: "ia-similaridade-de-cosseno",
    term: "Similaridade de cosseno",
    definition:
      "Medida de proximidade entre dois vetores pelo ângulo entre eles, ignorando o tamanho. Uma nota alta indica assunto parecido, não que o trecho responda à pergunta.",
    topicIds: ["ia-embeddings"],
    seeAlso: ["ia-embedding", "ia-busca-semantica"],
  },
  {
    id: "ia-skill",
    term: "Skill",
    definition:
      "Pasta com um `SKILL.md`, exemplos e scripts que o Claude carrega quando a tarefa combina com a descrição. Guarda um procedimento reutilizável sem ocupar a janela o tempo todo.",
    topicIds: ["ia-claude-skills", "ia-claude-code-extensoes"],
    seeAlso: ["ia-claude-md", "ia-projeto-claude", "ia-hook"],
  },
  {
    id: "ia-streaming",
    term: "Streaming",
    definition:
      "Entrega da resposta em partes enquanto é gerada. Reduz a espera percebida, mas um erro pode chegar no meio, depois de a conexão ter começado bem, e o programa precisa tratar isso.",
    topicIds: ["ia-api-de-mensagens", "ia-custo-latencia-e-limites"],
    seeAlso: ["ia-ttft", "ia-latencia"],
  },
  {
    id: "ia-subagente",
    term: "Subagente",
    definition:
      "Agente chamado por outro para uma parte do trabalho, com contexto próprio e só o resumo de volta. Bom para pesquisa ampla e revisão independente. Começa sem o histórico: recebe o briefing e, em geral, as instruções do projeto; a exceção é a bifurcação (fork), que herda a conversa inteira.",
    topicIds: ["ia-claude-code-extensoes", "ia-agent-sdk-e-multiagentes"],
    seeAlso: ["ia-multiagente", "ia-claude-code", "ia-agente"],
  },
  {
    id: "ia-sycophancy",
    term: "Sycophancy",
    expansion: "Bajulação",
    definition:
      "Tendência do modelo a concordar com o usuário ou com a premissa da pergunta. Contorna-se com perguntas neutras, pedido de evidência contrária e revisão em conversa nova.",
    topicIds: ["ia-limites-e-verificacao"],
    seeAlso: ["ia-alucinacao", "ia-verificacao"],
  },
  {
    id: "ia-temperatura",
    term: "Temperatura",
    definition:
      "Parâmetro que torna o sorteio do próximo token mais concentrado (baixo) ou mais aberto (alto). Temperatura baixa não elimina erro. Existe em modelos abertos e em outros fornecedores; a versão atual da API do Claude recusa a requisição que envia esse parâmetro.",
    topicIds: ["ia-como-llms-funcionam"],
    seeAlso: ["ia-amostragem"],
  },
  {
    id: "ia-thinking",
    term: "Thinking",
    expansion: "Raciocínio do modelo",
    definition:
      "Raciocínio que o modelo gera antes da resposta final, com custo em tokens e tempo. Ajuda em problemas de vários passos e não supre informação que falta no contexto.",
    topicIds: ["ia-thinking-cache-e-lotes", "ia-raciocinio-e-decomposicao"],
    seeAlso: ["ia-esforco", "ia-cadeia-de-pensamento"],
  },
  {
    id: "ia-token",
    term: "Token",
    definition:
      "Pedaço de texto que o modelo lê e escreve: palavra, parte dela ou sinal. Limites, preço e velocidade são contados em tokens, e cada modelo divide o texto do seu jeito.",
    topicIds: ["ia-como-llms-funcionam", "ia-custo-latencia-e-limites"],
    seeAlso: ["ia-janela-de-contexto", "ia-llm"],
  },
  {
    id: "ia-uso-de-ferramentas",
    term: "Tool use",
    expansion: "Uso de ferramentas",
    definition:
      "Capacidade de o modelo pedir a execução de uma função descrita por você e continuar com o resultado. Quem executa é o seu código, que deve validar os argumentos e conferir a autorização.",
    topicIds: ["ia-tool-use"],
    seeAlso: ["ia-agente", "ia-protocolo-mcp", "ia-json-schema"],
  },
  {
    id: "ia-transformer",
    term: "Transformer",
    definition:
      "Arquitetura de rede neural baseada em atenção, apresentada em 2017, que processa os tokens relacionando uns aos outros. É a base dos LLMs e de muitos modelos de imagem e áudio.",
    topicIds: ["ia-como-llms-funcionam"],
    seeAlso: ["ia-atencao", "ia-llm", "ia-embedding"],
  },
  {
    id: "ia-treinamento",
    term: "Treinamento",
    definition:
      "Fase em que os pesos do modelo são ajustados com dados, em geral pré-treino amplo seguido de ajuste para seguir instruções. É cara e rara; no dia a dia você usa o resultado dela.",
    topicIds: ["ia-panorama-da-ia", "ia-como-llms-funcionam"],
    seeAlso: ["ia-inferencia", "ia-fine-tuning-termo", "ia-overfitting"],
  },
  {
    id: "ia-ttft",
    term: "TTFT",
    expansion: "Time to First Token",
    definition:
      "Tempo entre enviar o pedido e receber o primeiro token. É o que o usuário percebe como rapidez; cresce com contexto longo, raciocínio antes da resposta e filas.",
    topicIds: ["ia-custo-latencia-e-limites"],
    seeAlso: ["ia-latencia", "ia-streaming"],
  },
  {
    id: "ia-verificacao",
    term: "Verificação",
    definition:
      "Conferir uma afirmação com algo externo ao modelo: a fonte aberta, um cálculo em código, um teste. Perguntar ao próprio chat se tem certeza não conta, porque não traz informação nova.",
    topicIds: ["ia-limites-e-verificacao", "ia-desenvolvimento-com-agentes"],
    seeAlso: ["ia-alucinacao", "ia-citacao"],
  },
];
