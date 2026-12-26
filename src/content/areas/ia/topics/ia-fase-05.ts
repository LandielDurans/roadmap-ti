import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_05: Topic[] = [
  defineTopic("ia-embeddings", {
    summary:
      "Um embedding transforma texto (ou imagem) numa lista de números em que proximidade significa semelhança de sentido. É a base da busca semântica, do agrupamento, da deduplicação e da maior parte dos sistemas de RAG.",
    why: 'Busca por palavra falha quando a pessoa pergunta de um jeito e o documento escreve de outro: quem procura "cancelar assinatura" não encontra "rescisão do plano". Embeddings aproximam os dois. Só que eles também erram de um modo silencioso, trazendo textos parecidos no tema e errados no detalhe. Quem entende o que o vetor captura e o que ele perde sabe quando confiar nele, quando somar busca lexical e como medir a diferença nos próprios dados.',
    subtopics: [
      {
        id: "ia-embeddings--do-texto-ao-vetor",
        text: "Do texto ao vetor: um modelo treinado para aproximar pares de sentido parecido devolve um vetor de tamanho fixo, qualquer que seja o tamanho do texto; as dimensões isoladas não têm significado legível",
      },
      {
        id: "ia-embeddings--medidas-de-similaridade",
        text: "Cosseno, produto interno e distância euclidiana: o que cada um mede e por que, com vetores normalizados (norma 1), os três produzem a mesma ordem de resultados",
      },
      {
        id: "ia-embeddings--consulta-x-documento",
        text: "Busca assimétrica: pergunta curta contra trecho longo; modelos que distinguem consulta de documento por prefixo ou parâmetro (como `input_type` na Voyage) e a perda de qualidade ao esquecer essa distinção",
      },
      {
        id: "ia-embeddings--escolher-o-modelo",
        text: "Como escolher o modelo: idioma português, domínio (jurídico, código), tamanho máximo de entrada, dimensão, licença, latência e onde os dados são processados; o ranking público (MTEB) serve para montar a lista curta, não para decidir",
      },
      {
        id: "ia-embeddings--claude-nao-tem-embedding-proprio",
        text: "A Anthropic não oferece modelo de embeddings próprio: a documentação dela apresenta a Voyage AI como opção e recomenda avaliar vários fornecedores; também há modelos abertos que rodam na sua máquina com Sentence Transformers",
      },
      {
        id: "ia-embeddings--dimensao-e-truncamento",
        text: "Dimensão × custo: modelos treinados no estilo Matryoshka permitem cortar o vetor para menos dimensões e renormalizar, economizando memória com perda que você precisa medir",
      },
      {
        id: "ia-embeddings--o-que-o-vetor-perde",
        text: 'O que o vetor perde: negação ("cobre" × "não cobre"), números, códigos, siglas internas e nomes raros; por que dois textos opostos podem ficar vizinhos',
      },
      {
        id: "ia-embeddings--troca-de-modelo",
        text: "Vetores de modelos diferentes não se comparam: trocar de modelo (ou de versão) obriga a recalcular o acervo inteiro, então guarde o nome do modelo, a dimensão e o hash do texto ao lado de cada vetor",
      },
    ],
    tools: [
      "Python com NumPy para calcular similaridade na mão",
      "Sentence Transformers para rodar modelos abertos localmente",
      "API de embeddings de um fornecedor (Voyage AI, OpenAI, Cohere ou outro), paga por uso",
      "Ranking MTEB no Hugging Face para montar a lista curta de modelos",
      "scikit-learn para projetar vetores em 2D e agrupar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude Platform: embeddings",
        url: "https://platform.claude.com/docs/en/build-with-claude/embeddings",
        free: true,
        lang: "en",
        note: "Diz claramente que a Anthropic não tem modelo próprio e como escolher um fornecedor.",
      },
      {
        kind: "documentacao",
        title: "Sentence Transformers: primeiros passos",
        url: "https://sbert.net/docs/quickstart.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Sentence-BERT: artigo original",
        url: "https://arxiv.org/abs/1908.10084",
        free: true,
        lang: "en",
        note: "Mostra por que vetores tirados direto do BERT funcionam mal para similaridade e como treinar para isso.",
      },
      {
        kind: "ferramenta",
        title: "MTEB: ranking de modelos de embedding",
        url: "https://huggingface.co/spaces/mteb/leaderboard",
        free: true,
        lang: "en",
        note: "Filtre por idioma e tarefa de recuperação; confirme sempre com os seus dados.",
      },
      {
        kind: "livro-livre",
        title: "Speech and Language Processing (Jurafsky e Martin)",
        url: "https://web.stanford.edu/~jurafsky/slp3/",
        free: true,
        lang: "en",
        note: "Leia o capítulo sobre semântica vetorial e embeddings.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar pares de teste difíceis e para explicar por que dois textos ficaram próximos, nunca para dizer qual modelo é o melhor: essa resposta depende do seu acervo e o modelo de linguagem não mediu nada. O julgamento de relevância dos pares é seu; a conta é do código.",
      prompt:
        'Quero comparar modelos de embedding para busca em português.\n\nContexto: o acervo é [tipo de documento, ex.: normas internas de RH], com cerca de [n] documentos. Os usuários são [quem] e perguntam sobre [assuntos].\n\nTarefa: com base só nos trechos abaixo, escreva 20 perguntas de teste. Regras:\n1. 8 perguntas usam palavras diferentes das que aparecem no trecho (sinônimo, linguagem informal).\n2. 4 dependem de um número, código ou sigla exata.\n3. 4 dependem de negação ou exceção ("em que caso NÃO vale").\n4. 4 não têm resposta em nenhum trecho.\n5. Para cada pergunta, informe o id do trecho que responde (ou `nenhum`) e copie a frase que prova isso.\n6. Se você não conseguir copiar a frase, descarte a pergunta e diga que descartou.\n\nDevolva uma tabela com: pergunta | tipo | id do trecho | frase que prova.\n\n<trechos>\n[cole aqui os trechos, cada um com um id]\n</trechos>\n\nEu vou revisar todas as linhas à mão antes de usar.\n\nPronto quando: a tabela tem 20 linhas na proporção pedida (8, 4, 4 e 4), 16 com id e frase que eu encontro por busca exata no trecho e 4 marcadas `nenhum`; no lugar de cada pergunta descartada entrou outra.',
    },
    challenge:
      "Junte 100 trechos curtos de um assunto que você domina e escreva 25 perguntas com o trecho correto marcado (pelo menos 5 com código, número ou negação). Gere embeddings com dois modelos diferentes, calcule a similaridade com NumPy sem biblioteca de busca e informe, para cada modelo, em quantas perguntas o trecho certo apareceu entre os 5 primeiros. Entregue o código, a tabela de resultados e a análise de 5 erros, dizendo o que o vetor não capturou em cada um.",
    mastery: [
      "Explica por que cosseno e produto interno dão a mesma ordem quando os vetores têm norma 1.",
      "Usa corretamente o modo consulta e o modo documento do modelo escolhido e mostra a diferença nos resultados.",
      "Escolhe um modelo com um conjunto de teste próprio em português, não pela posição num ranking.",
      "Aponta, antes de testar, quais perguntas a busca vetorial tende a errar e por quê.",
      "Guarda modelo, dimensão e hash junto do vetor e sabe reindexar sem misturar versões.",
    ],
    selfCheck: [
      {
        question:
          'Duas frases, "o plano cobre cirurgia" e "o plano não cobre cirurgia", ficam muito próximas no espaço vetorial. É defeito do modelo?',
        answer:
          "É uma limitação esperada. O vetor resume o tema e o contexto, e as duas frases falam da mesma coisa com quase as mesmas palavras; uma única palavra de negação mexe pouco no resultado. Para recuperar, isso costuma ser aceitável, porque os dois trechos interessam a quem pergunta sobre cirurgia. O erro é usar a similaridade para decidir se algo é verdade. Quem lê a negação é o reranker ou o modelo de linguagem, com o texto na frente.",
      },
      {
        question:
          "Você trocou de modelo de embedding e passou a gerar só os vetores das consultas com o modelo novo. A busca ficou aleatória. Por quê?",
        answer:
          "Cada modelo cria o próprio espaço: a mesma posição numérica significa coisas diferentes em cada um, mesmo quando a dimensão é igual. Comparar a consulta de um com os documentos do outro mede ruído. É preciso recalcular o acervo inteiro com o modelo novo, de preferência num índice separado, comparar a qualidade no conjunto de teste e só então trocar o índice que atende os usuários.",
      },
      {
        question: "Uma similaridade de 0,82 é alta?",
        answer:
          "Não dá para dizer sem contexto. A faixa de valores muda de um modelo para outro: em alguns, textos sem relação já ficam acima de 0,7. O que tem significado é a ordem dos resultados dentro da mesma consulta e do mesmo modelo. Se você precisa de um corte (por exemplo, para recusar a pergunta), calibre-o com exemplos positivos e negativos do seu acervo e refaça a calibração quando trocar o modelo.",
      },
    ],
  }),

  defineTopic("ia-bancos-vetoriais", {
    summary:
      "Como guardar e consultar vetores em escala: busca exata, índices aproximados (HNSW e IVF), quantização, filtros por metadados e a troca entre velocidade, memória e recall.",
    why: "Comparar a consulta com todos os vetores é exato e, em acervos pequenos, rápido o bastante. Quando o acervo cresce, entram os índices aproximados, que ganham velocidade deixando de olhar parte dos dados. O problema é que essa perda não aparece como erro: a busca responde rápido e simplesmente não traz o trecho certo. Sem medir o recall do índice, você vai culpar o prompt ou o modelo por uma falha que está no banco.",
    subtopics: [
      {
        id: "ia-bancos-vetoriais--busca-exata-primeiro",
        text: "Busca exata (força bruta) como ponto de partida: recall perfeito, sem parâmetro para ajustar e suficiente para muitos projetos com dezenas de milhares de trechos; ela também é o gabarito para avaliar qualquer índice",
      },
      {
        id: "ia-bancos-vetoriais--hnsw",
        text: "HNSW, um grafo em camadas percorrido do geral ao detalhe: o papel de `m`, `ef_construction` e `ef_search`, boa relação entre velocidade e recall, com construção mais lenta e mais memória",
      },
      {
        id: "ia-bancos-vetoriais--ivf",
        text: "IVF, que agrupa vetores em listas e consulta só as mais próximas (`lists` e `probes`): construção rápida e menos memória, mas exige dados na tabela antes de criar o índice e perde qualidade se a distribuição mudar",
      },
      {
        id: "ia-bancos-vetoriais--recall-do-indice",
        text: "Recall do índice × recall da recuperação: o primeiro compara o aproximado com a busca exata; o segundo compara com o trecho que um humano marcou como correto. São defeitos diferentes, com consertos diferentes",
      },
      {
        id: "ia-bancos-vetoriais--filtros-e-recall",
        text: "Filtro por metadados: filtrar depois da busca aproximada pode devolver menos resultados que o pedido ou nenhum; saídas possíveis são filtro integrado ao índice, índice parcial, particionamento e varredura iterativa (no `pgvector`, já vem ligada para HNSW desde a versão 1.0)",
      },
      {
        id: "ia-bancos-vetoriais--quantizacao",
        text: "Quantização de vetores (escalar, binária, por produto): menos memória em troca de precisão, normalmente compensada com nova pontuação dos melhores candidatos usando o vetor original",
      },
      {
        id: "ia-bancos-vetoriais--escolher-onde-guardar",
        text: "Onde guardar: `pgvector` no PostgreSQL que você já opera, banco dedicado (Qdrant, Weaviate, Chroma) ou biblioteca embutida como FAISS, que não é banco: não tem usuário, permissão, cópia de segurança nem transação",
      },
      {
        id: "ia-bancos-vetoriais--multi-inquilino-e-permissao",
        text: "Isolamento entre clientes e permissões: o filtro de acesso entra na consulta ao banco, com o usuário vindo da sessão autenticada, nunca de um valor que o modelo escreveu",
      },
    ],
    tools: [
      "PostgreSQL com a extensão `pgvector`",
      "Qdrant, Weaviate ou Chroma em contêiner local",
      "FAISS para experimentar tipos de índice em memória",
      "Docker para subir e descartar os bancos de teste",
      "`EXPLAIN ANALYZE` para confirmar se a consulta usou o índice",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "pgvector: documentação oficial",
        url: "https://github.com/pgvector/pgvector",
        free: true,
        lang: "en",
        note: "Leia HNSW, IVFFlat, Filtering e as perguntas sobre receber menos resultados que o esperado.",
      },
      {
        kind: "documentacao",
        title: "Artigo original do HNSW",
        url: "https://arxiv.org/abs/1603.09320",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Qdrant: indexação e filtros",
        url: "https://qdrant.tech/documentation/manage-data/indexing/",
        free: true,
        lang: "en",
        note: "Explica por que o índice dos metadados precisa conversar com o índice vetorial.",
      },
      {
        kind: "documentacao",
        title: "FAISS: guia para escolher um índice",
        url: "https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA ajuda a escrever o script de medição e a interpretar o plano de execução, mas costuma recomendar banco dedicado e índice aproximado sem perguntar o tamanho do acervo. Peça que ela justifique a complexidade com os seus números e rode a comparação com busca exata antes de aceitar qualquer parâmetro.",
      prompt:
        "Atue como engenheiro de dados revisando uma decisão de armazenamento de vetores.\n\nDados reais do projeto:\n- quantidade de vetores hoje: [n]; em 12 meses: [n]\n- dimensão: [d]\n- consultas por segundo no pico: [q]\n- latência aceitável só da busca: [ms]\n- filtros obrigatórios: [ex.: cliente, idioma, data de vigência]\n- banco que a equipe já opera: [qual]\n- medição da busca exata: [tempo médio e do percentil 95, ou `ainda não medi`]\n\nTarefa:\n1. Diga se a busca exata resolve. Se eu ainda não medi, a sua primeira recomendação deve ser medir.\n2. Se um índice for necessário, compare HNSW e IVF para ESTE caso em: memória, tempo de construção, atualização e efeito dos filtros no recall.\n3. Escreva o experimento que mede recall@10 do índice contra a busca exata, com três valores do parâmetro de busca.\n4. Separe o que é fato documentado do que é suposição sua e indique em que página oficial devo conferir cada parâmetro.\n\nNão invente números de desempenho. Onde faltar dado, escreva `medir`.\n\nPronto quando: cada afirmação está marcada como fato documentado, com a página, ou como suposição, e o experimento informa quantas consultas, os três valores do parâmetro e a conta do recall@10.",
    },
    challenge:
      "Carregue pelo menos 50 mil vetores (podem ser gerados a partir de um texto público dividido em trechos) no PostgreSQL com `pgvector`. Rode 100 consultas com busca exata e guarde os 10 primeiros ids de cada uma. Crie um índice HNSW, repita com três valores de `hnsw.ef_search` e calcule o recall@10 em relação ao gabarito exato e a latência de cada configuração. Depois aplique um filtro que seleciona poucos registros e mostre o que muda. Entregue o script, a tabela e a configuração que você escolheria, com o motivo.",
    mastery: [
      "Mede a busca exata antes de propor um índice aproximado e usa o resultado como gabarito.",
      "Explica o que `ef_search` e `probes` fazem e mostra a curva entre latência e recall nos próprios dados.",
      "Diagnostica uma consulta filtrada que devolve menos resultados que o `LIMIT` e corrige a causa.",
      "Justifica a escolha entre `pgvector`, banco dedicado e biblioteca pelo que a equipe consegue operar.",
      "Aplica o filtro de permissão no banco, a partir da identidade da sessão.",
    ],
    selfCheck: [
      {
        question:
          "A consulta pede 10 resultados com o filtro `cliente_id = 7` e devolve só 2, mas existem centenas de trechos desse cliente. O que aconteceu?",
        answer:
          "O índice aproximado buscou os vizinhos mais próximos no conjunto inteiro e o filtro foi aplicado depois, sobre essa lista pequena; sobraram os 2 que eram do cliente 7. As correções possíveis: indexar a coluna do filtro e deixar o banco fazer busca exata quando ele seleciona poucas linhas, usar índice parcial ou particionamento por cliente, usar a varredura iterativa do `pgvector` (ligada por padrão para HNSW desde a versão 1.0; antes disso, precisa ativar) ou usar um banco cujo índice considera o filtro durante a navegação.",
      },
      {
        question:
          "O recall do índice é 0,99, mas o recall da recuperação no conjunto de teste é 0,60. Adianta aumentar `ef_search`?",
        answer:
          "Quase nada. O índice já devolve praticamente o mesmo que a busca exata, então o problema está antes ou acima dele: o trecho foi mal cortado, o embedding não aproxima a pergunta da resposta, falta busca lexical para códigos e siglas, ou o documento nem foi ingerido. Mexer no índice só ajuda quando o recall dele em relação à busca exata está baixo.",
      },
      {
        question: "Por que FAISS não substitui um banco de dados num sistema com vários usuários?",
        answer:
          "FAISS é uma biblioteca de índices em memória: excelente para busca, mas sem controle de acesso, transação, replicação, atualização concorrente ou filtro rico por metadados. Você teria de construir tudo isso em volta. Num experimento ou numa busca embutida em um processo, ele é ótimo. Num serviço com permissões e exclusão de dados pessoais, um banco resolve problemas que você não quer reescrever.",
      },
    ],
  }),

  defineTopic("ia-busca-lexical-e-hibrida", {
    summary:
      "Busca por palavra ainda ganha quando a pergunta tem código, sigla ou nome exato. Aqui você entende o BM25, prepara o texto em português e combina os dois mundos com fusão de rankings.",
    why: 'Quem pergunta pelo "erro TS-999" ou pelo "artigo 7º" quer aquele termo, e o embedding tende a trazer textos sobre erros e artigos em geral. A busca lexical resolve isso, mas não encontra sinônimos. Como as duas falham em perguntas diferentes, combiná-las corrige defeitos que nenhuma resolve sozinha. O artigo da Anthropic sobre recuperação contextual chegou à mesma conclusão: embeddings com BM25 superaram embeddings isolados nos testes deles.',
    subtopics: [
      {
        id: "ia-busca-lexical-e-hibrida--indice-invertido",
        text: "Índice invertido: para cada termo, a lista de documentos em que ele aparece; por que a busca é rápida e por que uma palavra ausente do documento nunca é encontrada",
      },
      {
        id: "ia-busca-lexical-e-hibrida--bm25-por-dentro",
        text: "BM25 por dentro: termo raro vale mais (IDF), repetição tem retorno decrescente (parâmetro `k1`) e documento longo é compensado (parâmetro `b`)",
      },
      {
        id: "ia-busca-lexical-e-hibrida--analise-de-texto-em-portugues",
        text: "Análise de texto em português: minúsculas, acentos, palavras vazias e redução ao radical (stemming); o cuidado de não destruir códigos como `NR-12`, `CID F41.1` ou `TS-999` na tokenização",
      },
      {
        id: "ia-busca-lexical-e-hibrida--ferramentas-e-suas-pontuacoes",
        text: "Ferramentas e o que elas calculam: Elasticsearch usa BM25 por padrão; o SQLite FTS5 tem a função `bm25()`, em que valor menor é melhor; no PostgreSQL, `ts_rank` ordena pela frequência dos termos e `ts_rank_cd` considera também a proximidade; nenhum dos dois é BM25, porque não levam em conta a raridade do termo no acervo",
      },
      {
        id: "ia-busca-lexical-e-hibrida--fusao-rrf",
        text: "Fusão de rankings recíprocos (RRF): cada lista contribui com 1 / (k + posição), com k = 60 como valor usual; usa só posições porque as pontuações de cosseno e de BM25 não estão na mesma escala",
      },
      {
        id: "ia-busca-lexical-e-hibrida--quando-cada-uma-ganha",
        text: "Quando cada uma ganha: paráfrase e linguagem informal favorecem vetores; identificador, nome próprio e termo técnico raro favorecem a lexical; mostre isso separando os resultados por tipo de pergunta",
      },
      {
        id: "ia-busca-lexical-e-hibrida--custo-da-busca-hibrida",
        text: "Custo da busca híbrida: dois índices para manter sincronizados, duas consultas por pergunta e mais um parâmetro para avaliar; mantenha só se o conjunto de teste mostrar ganho",
      },
    ],
    tools: [
      "SQLite com FTS5 (sem servidor, bom para aprender BM25)",
      "PostgreSQL com busca textual e `pgvector` no mesmo banco",
      "Elasticsearch ou OpenSearch em contêiner",
      "Qdrant ou Weaviate com consultas híbridas",
      "Conjunto de perguntas etiquetado por tipo (paráfrase, código, nome, exceção)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite FTS5: busca textual e função bm25",
        url: "https://www.sqlite.org/fts5.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Elastic: o algoritmo BM25 e suas variáveis",
        url: "https://www.elastic.co/blog/practical-bm25-part-2-the-bm25-algorithm-and-its-variables",
        free: true,
        lang: "en",
        note: "A melhor explicação curta de `k1` e `b`, escrita pelo fabricante.",
      },
      {
        kind: "documentacao",
        title: "Anthropic: Contextual Retrieval",
        url: "https://www.anthropic.com/research/contextual-retrieval",
        free: true,
        lang: "en",
        note: "Compara embeddings, BM25, contexto por trecho e reranking no mesmo experimento.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: busca textual",
        url: "https://www.postgresql.org/docs/current/textsearch.html",
        free: true,
        lang: "en",
        note: "Tem configuração `portuguese` pronta; confira o que ela faz com os seus termos.",
      },
      {
        kind: "documentacao",
        title: "Qdrant: consultas híbridas",
        url: "https://qdrant.tech/documentation/search/hybrid-queries/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que classifique as falhas por causa (termo exato, sinônimo, tokenização, documento ausente), sempre com a consulta e os resultados reais colados. Não peça que ela adivinhe pesos de fusão: isso se decide rodando o conjunto de teste.",
      prompt:
        "Analise falhas de busca. Vou colar, para cada pergunta, o trecho correto e os 5 primeiros resultados da busca lexical e da vetorial, com posições.\n\nPara cada pergunta, classifique a falha em UMA causa:\n- `termo-exato`: a vetorial ignorou código, número, sigla ou nome\n- `sinonimo`: a lexical não encontrou porque as palavras são outras\n- `tokenizacao`: o termo existe no texto, mas foi quebrado ou reduzido de forma diferente\n- `corte-do-trecho`: a resposta ficou dividida entre dois trechos\n- `ausente`: o documento não está no índice\n- `sem-falha`: pelo menos uma das buscas trouxe o trecho correto entre os 5 primeiros\n\nRegras:\n1. Cite a palavra ou o trecho que sustenta a classificação.\n2. Se a evidência colada não basta, responda `indeterminado` e diga qual consulta devo rodar para descobrir.\n3. No fim, some por causa e proponha no máximo 2 mudanças, cada uma com a hipótese e o número que deveria subir se ela estiver certa.\n\nPronto quando: todo caso tem uma única causa com a palavra ou o trecho que a sustenta, a soma por causa bate com o total de casos, e cada mudança diz que número deve subir.\n\n<casos>\n[cole aqui os casos]\n</casos>",
    },
    challenge:
      "Pegue o conjunto de perguntas do tópico de embeddings e acrescente 10 perguntas com código, sigla ou número. Implemente a busca lexical com SQLite FTS5, a vetorial com o que você já tem e a fusão RRF em até 30 linhas de Python. Entregue uma tabela com recall@5 das três versões, no total e por tipo de pergunta, e uma conclusão de um parágrafo dizendo se a busca híbrida compensa no seu acervo.",
    mastery: [
      "Explica o efeito de `k1` e `b` com um exemplo de documento curto e outro longo.",
      "Implementa RRF à mão e justifica por que não soma pontuações brutas.",
      "Detecta um código quebrado pela tokenização e corrige a análise de texto.",
      "Apresenta o ganho da busca híbrida separado por tipo de pergunta, não só na média.",
    ],
    selfCheck: [
      {
        question:
          "No RRF com k = 60, o documento A é o 1º na busca lexical e não aparece na vetorial. O documento B é o 3º nas duas. Quem fica na frente?",
        answer:
          "B. A soma 1/61, cerca de 0,0164. B soma 1/63 + 1/63, cerca de 0,0317. O RRF premia o acordo entre as listas: aparecer razoavelmente bem nas duas vale mais do que liderar uma só. Se no seu caso o primeiro lugar da lexical deveria pesar mais (buscas por código, por exemplo), dá para atribuir peso a cada lista, desde que a mudança seja validada no conjunto de teste.",
      },
      {
        question: "Por que não basta somar a similaridade de cosseno com a pontuação do BM25?",
        answer:
          "Porque as escalas não se conversam. O cosseno fica numa faixa estreita e limitada; o BM25 não tem teto e varia com o tamanho da consulta e a raridade dos termos. Numa soma direta, o BM25 domina em algumas consultas e some em outras, sem relação com relevância. As saídas são usar posições (RRF) ou normalizar as pontuações por consulta e aprender pesos, o que exige mais dados e mais manutenção.",
      },
      {
        question:
          "Os usuários buscam `NR 12` e os documentos trazem `NR-12` e `NR12`. O que fazer?",
        answer:
          "Isso é problema de análise de texto, não de relevância. Normalize os identificadores na indexação e na consulta com a mesma regra, por exemplo extraindo um campo `codigo` com a forma canônica `NR12`, e busque nele além do texto livre. Teste com as três grafias. A regra precisa ser idêntica dos dois lados: normalizar só o documento, ou só a consulta, mantém a falha.",
      },
    ],
  }),

  defineTopic("ia-ingestao-de-documentos", {
    summary:
      "O caminho do arquivo bagunçado ao texto confiável: extração de PDF, planilha e página web, OCR, limpeza, metadados, permissões, deduplicação, versionamento e exclusão.",
    why: "Um sistema de busca não encontra o que a ingestão perdeu. Tabela que virou sopa de números, coluna lida na ordem errada, cabeçalho repetido em todas as páginas e versão antiga convivendo com a nova geram respostas erradas que parecem alucinação do modelo. Esta é a etapa menos vistosa e a que mais decide a qualidade final, porque nenhum prompt recupera uma informação que não está no índice.",
    subtopics: [
      {
        id: "ia-ingestao-de-documentos--tipos-de-pdf",
        text: "PDF com texto × PDF escaneado: como detectar (extrair e contar caracteres por página), por que o PDF guarda posições e não parágrafos e o que isso faz com colunas, notas de rodapé e hifenização",
      },
      {
        id: "ia-ingestao-de-documentos--ocr",
        text: "Reconhecimento óptico de caracteres (OCR) com idioma português configurado: pré-processar a imagem, guardar a confiança e mandar para revisão humana o que ficou abaixo do limite; número trocado é o erro mais perigoso",
      },
      {
        id: "ia-ingestao-de-documentos--tabelas-e-estrutura",
        text: 'Tabelas, títulos e listas: preservar a hierarquia e repetir o cabeçalho junto de cada linha ou bloco, para que "30 dias" não fique separado de "prazo de recurso"',
      },
      {
        id: "ia-ingestao-de-documentos--extracao-com-modelo-de-visao",
        text: "Extração com modelo multimodal: o Claude lê PDF como texto e imagem da página, útil em leiaute difícil; custa mais por página e pode completar o ilegível com algo plausível, então confira por amostragem",
      },
      {
        id: "ia-ingestao-de-documentos--metadados-e-permissoes",
        text: "Metadados que salvam o projeto: origem, título, seção, página, data de vigência, versão, idioma e quem pode ler; permissão ausente na ingestão vira vazamento na resposta",
      },
      {
        id: "ia-ingestao-de-documentos--idempotencia-e-versao",
        text: "Ingestão que pode rodar de novo: id estável por documento, hash do conteúdo para pular o que não mudou, substituição atômica da versão antiga e registro de qual versão do extrator produziu cada trecho",
      },
      {
        id: "ia-ingestao-de-documentos--exclusao-e-dados-pessoais",
        text: "Exclusão de verdade: apagar o documento remove trechos, vetores, caches e cópias derivadas; dados pessoais entram só com finalidade definida e com um caminho para atender ao pedido do titular (LGPD)",
      },
      {
        id: "ia-ingestao-de-documentos--conteudo-nao-confiavel",
        text: "Documento de terceiro é entrada não confiável: texto invisível, instruções escondidas e arquivo malicioso; processe em ambiente isolado e marque a origem para as etapas seguintes",
      },
    ],
    tools: [
      "`pypdf` para PDFs simples com texto",
      "Docling ou Unstructured para leiaute, tabelas e vários formatos",
      "Tesseract com o pacote de idioma português para OCR",
      "SQLite ou PostgreSQL para o registro de documentos e versões",
      "pytest com arquivos de exemplo e a saída esperada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Docling: conversão de documentos",
        url: "https://docling-project.github.io/docling/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Unstructured: biblioteca aberta",
        url: "https://docs.unstructured.io/open-source/introduction/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Tesseract OCR",
        url: "https://github.com/tesseract-ocr/tesseract",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude Platform: suporte a PDF",
        url: "https://platform.claude.com/docs/en/build-with-claude/pdf-support",
        free: true,
        lang: "en",
        note: "Limites de páginas e tamanho e como o arquivo é processado; confira os valores vigentes.",
      },
      {
        kind: "norma",
        title: "LGPD: Lei 13.709/2018",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
        free: true,
        lang: "pt-BR",
        note: "Veja os princípios de finalidade e necessidade antes de indexar dados pessoais.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar a extração com a imagem da página e apontar diferenças, não para consertar o texto em silêncio. Um modelo que corrige sozinho também inventa. A regra é: ele marca, o código registra e uma pessoa decide nos campos que importam.",
      prompt:
        'Compare a página do documento (imagem ou PDF anexo) com o texto extraído abaixo. Você é o conferente, não o redator.\n\nProcure apenas:\n1. texto que existe na página e falta na extração;\n2. texto que existe na extração e não está na página;\n3. números, datas, valores e códigos diferentes;\n4. ordem de leitura errada (colunas, caixas laterais, notas);\n5. tabelas em que a célula perdeu o cabeçalho correspondente.\n\nPara cada problema, devolva: tipo | como está na página (cópia literal) | como está na extração | gravidade (`alta` se mexe em número, prazo, condição ou negação).\n\nRegras:\n- Se um caractere está ilegível, escreva `ilegível`. Não adivinhe.\n- Não reescreva o documento nem melhore o texto.\n- Se não houver problema, responda exatamente `nenhuma diferença encontrada`.\n\nPronto quando: todo número, data, valor e código da página foi comparado, e cada diferença traz as duas cópias literais e a gravidade.\n\n<extracao pagina="[n]">\n[cole aqui o texto extraído]\n</extracao>',
    },
    challenge:
      "Monte um conjunto com 10 documentos difíceis de verdade: um PDF de duas colunas, um escaneado, um com tabela de várias páginas, uma planilha, uma página web e duas versões do mesmo texto. Escreva um programa que ingere todos, guarda metadados e hash, não duplica nada ao rodar pela segunda vez e remove por completo um documento quando pedido. Entregue o código, testes automáticos para pelo menos 4 arquivos com a saída esperada e uma lista dos erros de extração que sobraram.",
    mastery: [
      "Identifica se um PDF precisa de OCR com um teste automático, sem abrir o arquivo.",
      "Extrai uma tabela de forma que cada valor continue ligado ao seu cabeçalho.",
      "Roda a ingestão duas vezes seguidas sem criar duplicatas e atualiza só o que mudou.",
      "Remove um documento e prova que nenhum trecho, vetor ou cache dele sobrou.",
      "Leva permissão e data de vigência da origem até o índice.",
    ],
    selfCheck: [
      {
        question:
          "O sistema responde com o prazo de uma norma revogada, embora a versão nova esteja no índice. Onde está o defeito?",
        answer:
          'Na ingestão e nos metadados. As duas versões estão ativas e são quase iguais, então a busca pode trazer qualquer uma. O conserto é guardar um id estável da norma, a versão e a data de vigência, substituir a antiga de forma atômica (ou marcá-la como revogada) e filtrar por vigência na consulta. Pedir no prompt para "usar a versão mais recente" não resolve quando o trecho não diz a que versão pertence.',
      },
      {
        question: "Por que guardar o hash do conteúdo e a versão do extrator?",
        answer:
          "O hash do conteúdo permite pular o arquivo que não mudou, economizando extração e embeddings, e detecta duplicatas com nomes diferentes. A versão do extrator (e da regra de corte) permite saber quais trechos foram produzidos por um processo antigo e reprocessar só esses quando você melhora a extração. Sem os dois, qualquer mudança obriga a refazer tudo ou deixa o índice misturado sem que ninguém perceba.",
      },
      {
        question:
          "Um modelo multimodal extraiu muito bem 20 páginas escaneadas. Dá para dispensar a revisão?",
        answer:
          "Não nos campos que importam. O risco muda de forma: o OCR clássico erra de modo visível, com caracteres estranhos, enquanto o modelo tende a produzir um texto limpo mesmo onde a página está ilegível. Mantenha amostragem com comparação lado a lado, validação por regra (formato de data, soma de totais, dígito verificador) e revisão humana obrigatória quando número, prazo ou nome tiver consequência.",
      },
    ],
  }),
];
