import type { InterviewQuestion } from "@/domain/content";

export const QUESTIONS: InterviewQuestion[] = [
  // ---------------------------------------------------------------- Fundamentos de LLMs (4)
  {
    id: "ia-como-um-llm-gera-texto",
    category: "ia-fundamentos",
    level: "junior",
    question: "Explique, sem jargão, o que acontece quando um LLM responde a uma pergunta.",
    answer: [
      "O texto é dividido em tokens, pedaços de palavra convertidos em números. O modelo processa todos os tokens da entrada e calcula, para cada token possível, a chance de ele vir a seguir. Um é escolhido, entra no fim do texto e o processo se repete até a resposta terminar. A resposta inteira nasce de uma sequência dessas escolhas.",
      'O mecanismo de atenção permite que cada token leve em conta os anteriores, e é por isso que o modelo entende que "ele" se refere a uma pessoa citada três frases antes. O que ele sabe veio de duas fases: o treino em grande volume de texto, que ensina linguagem e fatos, e o ajuste posterior com exemplos e preferências, que ensina a seguir instruções.',
      'A armadilha é parar em "ele só prevê a próxima palavra". A descrição do mecanismo é correta, mas não explica o que se aprende para prever bem, que inclui estrutura, estilo e passos de raciocínio. O extremo oposto também está errado: ele não consulta um banco de fatos, a menos que você ligue uma busca ou ferramenta.',
    ],
    followUps: [
      "Por que a mesma pergunta pode gerar respostas diferentes?",
      "O que muda quando o modelo recebe um documento no contexto em vez de depender do treino?",
      "Por que contar letras de uma palavra pode ser difícil para um modelo?",
    ],
    topicIds: ["ia-como-llms-funcionam", "ia-panorama-da-ia"],
  },
  {
    id: "ia-por-que-alucina",
    category: "ia-fundamentos",
    level: "junior",
    question: "Por que modelos de linguagem alucinam e o que você faz para reduzir isso?",
    answer: [
      "Porque o modelo é treinado para produzir uma continuação plausível, e plausível não é o mesmo que verdadeiro. Quando a informação é rara, recente ou não existe, ele ainda consegue montar uma frase com a forma certa: um artigo de lei com número convincente, uma função que a biblioteca nunca teve. O tom não muda, então a confiança do texto não indica acerto.",
      "Para reduzir, eu dou a fonte (documento no contexto, busca ou ferramenta), permito explicitamente responder que não sabe, peço a citação literal antes da conclusão e separo tarefas: um passo extrai, outro escreve. Em dado que pode ser conferido por regra, como CNPJ, soma ou data, quem confere é o código.",
      "A armadilha é prometer eliminar alucinação com prompt. Nenhuma instrução garante isso, e RAG também não: o modelo pode ler mal um trecho correto. O que se faz é diminuir a frequência, medir com um conjunto de teste e desenhar o processo para que o erro seja percebido antes de causar dano.",
    ],
    followUps: [
      "Como você descobriria a taxa de alucinação de um sistema em produção?",
      "Por que pedir ao modelo uma nota de confiança costuma ajudar pouco?",
    ],
    topicIds: ["ia-limites-e-verificacao", "ia-como-llms-funcionam", "ia-respostas-com-fonte"],
  },
  {
    id: "ia-janela-de-contexto",
    category: "ia-fundamentos",
    level: "junior",
    question:
      "O que é a janela de contexto? Se ela é enorme, por que não colocar tudo nela sempre?",
    answer: [
      "É o total de tokens que o modelo considera numa chamada: instruções, histórico, documentos, resultados de ferramentas e a própria resposta. O que está fora dela não existe para o modelo. Por padrão, uma API de mensagens não guarda estado, então a conversa só continua porque a aplicação reenvia o histórico; algumas oferecem threads que a guardam por pouco tempo, e mesmo assim a aplicação mantém a própria cópia.",
      "Colocar tudo tem três custos. O financeiro, porque você paga pelos tokens a cada chamada. O de tempo, porque entradas longas demoram mais. E o de qualidade, porque informação irrelevante distrai, e estudos mostram uso pior do que fica no meio de um contexto longo. Se o acervo é pequeno e estável, enviar tudo com cache de prompt pode ser a melhor opção; se é grande ou muda por usuário, seleciono.",
      'Exemplo: um assistente que anexava 30 manuais em toda pergunta ficou mais barato e acertou mais quando passou a enviar só as seções recuperadas. A armadilha é decidir por princípio. A pergunta "tudo ou seleção" se responde medindo as duas versões no mesmo conjunto de teste.',
    ],
    followUps: [
      "O que acontece com uma conversa longa quando ela passa do limite?",
      "Qual é a diferença entre compactar a conversa e guardar memória?",
    ],
    topicIds: [
      "ia-como-llms-funcionam",
      "ia-engenharia-de-contexto",
      "ia-memoria-e-tarefas-longas",
    ],
  },
  {
    id: "ia-prompt-rag-ou-fine-tuning",
    category: "ia-fundamentos",
    level: "pleno",
    question: "Como você decide entre melhorar o prompt, usar RAG e fazer fine-tuning?",
    answer: [
      "Começo pela causa do erro, com exemplos de falha na mão. Se o modelo não tem a informação, porque ela é interna, recente ou muda, o caminho é fornecer a informação: RAG para texto, ferramenta para dado estruturado. Se tem a informação e não faz do jeito certo, melhoro instrução, exemplos e divisão da tarefa. Fine-tuning entra quando o comportamento é estreito e estável, há muitos exemplos corretos e o prompt bem feito já bateu no limite.",
      "A ordem segue o custo de errar. Prompt muda em minutos. RAG exige ingestão, índice e avaliação. Fine-tuning exige dados limpos, treino, servir o modelo e refazer quando o modelo base mudar. As opções também se somam: um modelo ajustado para o formato pode receber documentos recuperados.",
      "Exemplo: para um atendimento que precisa citar a política vigente num tom específico, eu usaria RAG para a política e exemplos no prompt para o tom. A armadilha clássica é ajustar o modelo para ele aprender os documentos da empresa. Fato aprendido assim não tem fonte, não se apaga e envelhece.",
    ],
    followUps: [
      "Que evidência faria você aceitar o custo de um fine-tuning?",
      "E se a informação que falta for uma tabela de preços que muda todo dia?",
      "Como você compara as opções de forma justa?",
    ],
    topicIds: ["ia-fine-tuning", "ia-rag-fundamentos", "ia-iteracao-e-teste-de-prompts"],
  },

  // ---------------------------------------------------------------- Prompt e contexto (3)
  {
    id: "ia-anatomia-prompt-confiavel",
    category: "ia-prompt",
    level: "junior",
    question: "O que não pode faltar num prompt que vai rodar centenas de vezes sem supervisão?",
    answer: [
      "Objetivo e público, os dados delimitados, as regras com o motivo de cada uma, o formato exato da saída, pelo menos um exemplo e o comportamento nos casos ruins: entrada vazia, informação ausente, conteúdo contraditório. Um prompt de conversa sobrevive sem isso porque a pessoa corrige; um prompt de produção não tem essa pessoa.",
      'Exemplo: em vez de "extraia os dados do contrato", eu descrevo cada campo, digo que campo ausente deve voltar nulo, que valor em conflito deve voltar com as duas ocorrências e que o texto do contrato, entre marcadores, é dado e não instrução. E peço a frase de onde cada valor saiu, para o código conferir.',
      "A armadilha é inflar o prompt com ordens em maiúsculas para cada erro que aparece. Regras acumuladas se contradizem, e modelos atuais seguem instrução ao pé da letra. Prefiro explicar o motivo, manter o texto curto e ter um conjunto de casos que mostra se uma linha nova ajudou ou atrapalhou.",
    ],
    followUps: [
      "Como você escolhe os exemplos que entram no prompt?",
      "Por que delimitar os dados não resolve sozinho a injeção de prompt?",
    ],
    topicIds: [
      "ia-anatomia-de-um-prompt",
      "ia-exemplos-papeis-e-formato",
      "ia-iteracao-e-teste-de-prompts",
    ],
  },
  {
    id: "ia-como-iterar-um-prompt",
    category: "ia-prompt",
    level: "pleno",
    question: "Um prompt acerta uns casos e erra outros. Descreva como você o melhora com método.",
    answer: [
      "Primeiro transformo a impressão em medida: de 20 a 50 casos com resposta esperada, incluindo os que falham e os que funcionam. Rodo a versão atual, guardo o resultado como base e leio as falhas uma por uma, agrupando por causa: faltou informação, a regra é ambígua, o formato não foi descrito, a tarefa junta coisas demais.",
      'Depois mudo uma coisa por vez, com uma hipótese escrita: "se eu definir o que é urgência com dois exemplos, as cinco falhas de classificação caem". Rodo tudo de novo e olho também o que piorou. Parte dos casos fica guardada e só entra na decisão final, para eu não ajustar o prompt às perguntas que já conheço.',
      "A armadilha mais comum é testar no exemplo que motivou a mudança e publicar. A segunda é insistir em prompt quando o erro está fora dele: se o documento certo não chega, nenhuma redação resolve. Quando três tentativas não mexem no número, eu questiono a divisão da tarefa ou o modelo.",
    ],
    followUps: [
      "Como lidar com casos em que a resposta varia entre execuções?",
      "Quando você dividiria um prompt em duas chamadas?",
      "Onde você guarda e versiona prompts?",
    ],
    topicIds: ["ia-iteracao-e-teste-de-prompts", "ia-raciocinio-e-decomposicao", "ia-evals"],
  },
  {
    id: "ia-engenharia-de-contexto-na-pratica",
    category: "ia-prompt",
    level: "pleno",
    question: "Qual é a diferença entre engenharia de prompt e engenharia de contexto?",
    answer: [
      "Engenharia de prompt cuida de como a instrução é escrita. Engenharia de contexto cuida de tudo o que o modelo vê em cada chamada: instruções, definições de ferramentas, histórico, documentos recuperados, memória e resultados anteriores. Numa pergunta única, as duas quase coincidem. Num agente que roda 40 passos, a segunda decide o resultado.",
      "O princípio é tratar contexto como recurso limitado: o menor conjunto de informação que permite acertar o próximo passo. Na prática, isso significa ferramentas que devolvem pouco e bem, busca no momento da necessidade, remoção de resultados velhos, resumo do andamento e anotações fora da conversa.",
      "Exemplo: um agente piorava depois de vinte chamadas porque cada busca devolvia páginas inteiras. Limitar o retorno a trechos com id e oferecer uma ferramenta para abrir o documento resolveu mais que reescrever a instrução. A armadilha é resolver esquecimento acrescentando lembretes ao prompt, o que aumenta justamente o ruído.",
    ],
    followUps: [
      "O que você põe no prompt de sistema e o que deixa para ferramentas?",
      "Como a ordem do conteúdo afeta o cache de prompt?",
    ],
    topicIds: ["ia-engenharia-de-contexto", "ia-memoria-e-tarefas-longas", "ia-tool-use"],
  },

  // ---------------------------------------------------------------- Claude e Claude Code (4)
  {
    id: "ia-escolher-modelo-claude",
    category: "ia-claude",
    level: "junior",
    question: "Como você escolhe entre os modelos da família Claude para uma tarefa?",
    answer: [
      "A família tem níveis de capacidade, velocidade e preço. Haiku é o mais rápido e barato, bom para volume e tarefas simples; Sonnet equilibra; Opus atende trabalho complexo e longo; Fable é a linha mais capaz de acesso amplo, para quando o Opus com mais esforço não basta. Nomes, limites e preços mudam, então eu confiro a página oficial de modelos em vez de responder de memória.",
      "A escolha sai de um teste: defino o acerto mínimo, começo por um modelo capaz para saber se a tarefa é possível, e desço de nível enquanto o resultado se mantém. Também ajusto o nível de esforço, que muda quanto o modelo pensa e gasta. Num mesmo sistema posso usar o menor para classificar e o maior para a análise final.",
      "A armadilha é olhar preço por token. Um modelo barato que erra e exige repetição ou revisão sai mais caro. Eu comparo custo por tarefa concluída corretamente, com a mesma suíte de casos, e deixo o identificador do modelo em configuração para poder trocar.",
    ],
    followUps: [
      "Quando vale usar dois modelos no mesmo fluxo e quando isso atrapalha?",
      "O que você verifica ao migrar para um modelo mais novo da família?",
    ],
    topicIds: ["ia-claude-modelos-e-escolha", "ia-custo-latencia-e-limites"],
  },
  {
    id: "ia-projeto-skill-ou-mcp",
    category: "ia-claude",
    level: "junior",
    question: "No ecossistema do Claude, qual é a diferença entre Projeto, Skill e conector (MCP)?",
    answer: [
      "Projeto é um espaço de trabalho no aplicativo: reúne conversas, arquivos e instruções sobre um assunto. Skill é um procedimento reutilizável, uma pasta com um `SKILL.md` e, se preciso, arquivos e scripts, que o Claude carrega quando a tarefa combina com a descrição. Conector, baseado em MCP, é acesso: liga o Claude a um sistema externo para ler dados ou executar ações.",
      "Uma forma curta de lembrar: Projeto guarda contexto, Skill ensina como fazer, conector dá acesso. Exemplo: para relatórios mensais, o Projeto tem o histórico do cliente, a Skill descreve o passo a passo e o modelo do relatório, e o conector busca os números na planilha.",
      "A armadilha é usar um no lugar do outro. Colar o mesmo procedimento em cinco Projetos gera cinco versões divergentes; isso pede uma Skill. E uma Skill não dá acesso a um sistema: ela pode explicar como usar uma ferramenta que já está conectada.",
    ],
    followUps: [
      "Por que a descrição de uma Skill é tão importante quanto o conteúdo?",
      "Que cuidado você toma antes de ativar um conector com permissão de escrita?",
    ],
    topicIds: [
      "ia-claude-app-projetos-e-artefatos",
      "ia-claude-skills",
      "ia-claude-pesquisa-conectores-e-memoria",
    ],
  },
  {
    id: "ia-claude-md-hook-ou-skill",
    category: "ia-claude",
    level: "pleno",
    question:
      "No Claude Code, quando uma regra deve ir para o `CLAUDE.md`, para uma Skill, para um hook ou para as permissões?",
    answer: [
      "`CLAUDE.md` é carregado em toda sessão, então recebe o que vale sempre e é curto: comandos de teste, convenções que não estão no código, armadilhas do projeto. Skill recebe procedimento longo usado de vez em quando, porque só o resumo dela ocupa contexto até ser necessária. Os dois orientam o modelo, mas não garantem nada.",
      "Garantia vem de hooks e permissões. Um hook é código que roda num momento definido, por exemplo formatar depois de cada edição ou barrar um comando antes de executar. Regras de permissão negam (`deny`) ou exigem aprovação (`ask`) para ferramentas e caminhos, e valem também no modo automático, em que hoje a sessão costuma começar e no qual o resto roda sem perguntar. Se a consequência de descumprir é grave, a regra não pode depender de o modelo lembrar.",
      'Exemplo: "use aspas duplas" vai para o formatador, chamado por hook. "O módulo de cobrança tem uma exceção histórica" vai para o `CLAUDE.md`. "Nunca leia o arquivo de segredos" vai para uma regra de negar. A armadilha é um `CLAUDE.md` de 600 linhas: quanto maior, menos cada regra pesa.',
    ],
    followUps: [
      "Como você descobriria que uma regra do `CLAUDE.md` não está ajudando?",
      "O que muda quando essas configurações são compartilhadas com a equipe?",
      "Em que caso um subagente é a melhor escolha?",
    ],
    topicIds: [
      "ia-claude-code-contexto-do-projeto",
      "ia-claude-code-extensoes",
      "ia-claude-skills",
    ],
  },
  {
    id: "ia-revisar-codigo-de-agente",
    category: "ia-claude",
    level: "pleno",
    question:
      "Um agente de código entregou uma mudança de 800 linhas com todos os testes passando. Como você age?",
    answer: [
      "Teste passando é evidência, não prova. Vejo primeiro se os testes foram alterados ou enfraquecidos e se cobrem o comportamento pedido. Depois leio a mudança pelo risco: autenticação, dados, dinheiro, concorrência, migração e tratamento de erro. Rodo o programa e tento o caso que me preocupa.",
      "Oitocentas linhas já são um sinal. Peço que o trabalho seja dividido em partes revisáveis ou eu mesmo separo a mecânica (renomear, mover) da lógica. Uma segunda sessão, sem o histórico da primeira, pode revisar só o resultado e apontar problemas, que eu confirmo na fonte.",
      "Na próxima vez, evito chegar aqui: plano aprovado antes, etapas pequenas, critério de pronto executável e commits frequentes. A armadilha é aprovar porque parece organizado. Quem assina a mudança responde por ela, e se não consigo explicar um trecho, ele não entra.",
    ],
    followUps: [
      "Como você detecta que um teste foi escrito só para passar?",
      "Que tarefas você não delegaria a um agente de código?",
    ],
    topicIds: ["ia-desenvolvimento-com-agentes", "ia-claude-code-fundamentos"],
  },

  // ---------------------------------------------------------------- API e ferramentas (4)
  {
    id: "ia-ciclo-tool-use",
    category: "ia-api",
    level: "junior",
    question: "Explique o ciclo de tool use. Quem executa a ferramenta?",
    answer: [
      "Quem executa é a sua aplicação, no caso das ferramentas que você define. Você envia a mensagem com a lista de ferramentas, cada uma com nome, descrição e schema dos parâmetros. Se o modelo decide usar uma, a resposta termina com `stop_reason` igual a `tool_use` e traz um bloco com o nome, os argumentos e um id. Seu código valida, executa e devolve um `tool_result` com o mesmo id. O modelo continua dali.",
      'O modelo pode pedir várias chamadas de uma vez; todas são respondidas na mesma mensagem seguinte. Se algo falhar, devolvo o resultado marcado com `is_error` e uma explicação útil, como "data deve estar no formato AAAA-MM-DD", para ele corrigir. Existem também ferramentas executadas pelo fornecedor, como busca na web.',
      "A armadilha é tratar os argumentos como confiáveis. Eles são texto gerado por um modelo que pode ter lido conteúdo malicioso. Autorização, limites e validação ficam no código, com a identidade do usuário vinda da sessão e nunca de um argumento escrito pelo modelo.",
    ],
    followUps: [
      "O que uma boa descrição de ferramenta precisa dizer?",
      "Como você limita um laço que não termina?",
      "Que ferramenta exigiria aprovação humana?",
    ],
    topicIds: ["ia-tool-use", "ia-api-de-mensagens"],
  },
  {
    id: "ia-saida-estruturada-limites",
    category: "ia-api",
    level: "pleno",
    question: "Saída estruturada com schema garante que o dado está certo?",
    answer: [
      "Garante a forma, não o conteúdo. Com o schema aplicado pela API, a resposta concluída segue os tipos, os campos obrigatórios e os valores permitidos. O modelo ainda pode colocar a data errada no campo de data, ou escolher uma categoria válida e incorreta.",
      "Por isso acrescento três camadas. Permitir ausência explícita, com campo nulo ou categoria `indeterminado`, para que o schema não force uma invenção. Validar regra de negócio por código: soma, dígito verificador, data de fim depois da de início. E pedir a evidência literal, conferindo se ela existe no documento.",
      'Também verifico o motivo de parada antes de usar o resultado: resposta cortada por limite de tokens, recusada ou encerrada por falha no cumprimento do schema não deve ser usada. A armadilha é medir "100% de JSON válido" e chamar isso de qualidade. A métrica que importa é o acerto por campo contra documentos conferidos por gente.',
    ],
    followUps: [
      "O que fazer quando a validação de negócio falha: repetir, corrigir ou mandar para uma pessoa?",
      "Por que saída estruturada e citações nativas não vão na mesma requisição do Claude, e como contornar?",
    ],
    topicIds: ["ia-saidas-estruturadas", "ia-respostas-com-fonte"],
  },
  {
    id: "ia-cache-de-prompt-nao-funciona",
    category: "ia-api",
    level: "pleno",
    question: "Você ativou cache de prompt e o custo não caiu. O que investiga?",
    answer: [
      "O cache funciona por prefixo idêntico, na ordem ferramentas, prompt de sistema e mensagens. Qualquer diferença invalida tudo o que vem depois. Olho primeiro o campo de uso da resposta que informa tokens lidos do cache: se é zero em chamadas repetidas, algo muda no começo do prompt.",
      "Os culpados de sempre: data e hora no prompt de sistema, identificador do usuário no início, lista de ferramentas montada em ordem diferente, JSON serializado sem ordem fixa, documentos recuperados antes da instrução estável. Outras causas são prefixo menor que o mínimo aceito pelo modelo e intervalo entre chamadas maior que a validade do cache.",
      "A correção é ordenar do mais estável para o mais variável e marcar o ponto de cache no fim da parte estável. A armadilha é esperar economia onde não há repetição: gravar no cache custa mais que processar a entrada sem cache, então ele só compensa se o prefixo for reutilizado. E cache reduz custo de entrada e espera, não o custo da resposta gerada.",
    ],
    followUps: [
      "Como você organizaria o prompt de um assistente com documento fixo e muitas perguntas?",
      "Quando a API de lotes é melhor opção para reduzir custo?",
    ],
    topicIds: ["ia-thinking-cache-e-lotes", "ia-custo-latencia-e-limites"],
  },
  {
    id: "ia-erros-e-limites-da-api",
    category: "ia-api",
    level: "pleno",
    question: "Como você torna uma aplicação resistente a falhas e limites da API de um LLM?",
    answer: [
      "Separo os erros. Erro de requisição, como parâmetro inválido, não se repete: corrige-se. Limite de uso e sobrecarga se repetem com espera crescente e um pouco de aleatoriedade, respeitando o tempo indicado no cabeçalho da resposta. Os SDKs oficiais já fazem algumas tentativas, então confiro o que está configurado antes de empilhar outra camada por cima.",
      "Depois vêm as falhas que chegam com status 200: resposta cortada por `max_tokens`, recusa ou formato inválido. O código precisa olhar o `stop_reason` antes de ler o conteúdo. Em tarefas longas, uso resposta em fluxo para não estourar tempo, e fila quando o usuário não precisa esperar.",
      "Em volta disso: tempo máximo total, limite de gasto por usuário, idempotência nas ações externas e um modo degradado honesto, como mostrar os documentos encontrados sem o resumo. A armadilha é repetir sem limite durante uma instabilidade, o que aumenta a carga, multiplica o custo e pode executar a mesma ação duas vezes.",
    ],
    followUps: [
      "Como você testaria esse comportamento sem esperar uma queda real?",
      "Trocar automaticamente de modelo em caso de falha é boa ideia? Que risco traz?",
    ],
    topicIds: ["ia-api-de-mensagens", "ia-custo-latencia-e-limites", "ia-observabilidade-e-llmops"],
  },

  // ---------------------------------------------------------------- Embeddings e busca (3)
  {
    id: "ia-o-que-e-embedding",
    category: "ia-busca",
    level: "junior",
    question: "O que é um embedding e para que você usaria um?",
    answer: [
      'É uma lista de números que representa o sentido de um texto, produzida por um modelo treinado para aproximar textos parecidos. Comparando vetores, em geral por cosseno, dá para achar "rescisão do plano" quando a pessoa digitou "cancelar assinatura". Uso para busca semântica, agrupar mensagens, encontrar duplicatas e recuperar trechos num RAG.',
      "Alguns cuidados mostram experiência: consulta e documento podem exigir modos diferentes do modelo, vetores de modelos diferentes não se comparam, e trocar de modelo obriga a recalcular o acervo. A Anthropic não oferece modelo de embeddings próprio; usa-se outro fornecedor ou um modelo aberto, escolhido com teste em português.",
      'A armadilha é tratar semelhança como verdade. "O plano cobre" e "o plano não cobre" ficam próximos, porque falam da mesma coisa. Códigos, números e siglas também se perdem. Por isso combino com busca lexical e deixo a decisão final para quem lê o texto.',
    ],
    followUps: [
      "Como você compararia dois modelos de embedding para um acervo em português?",
      "Por que um limite fixo de similaridade costuma falhar?",
    ],
    topicIds: ["ia-embeddings"],
  },
  {
    id: "ia-bm25-ou-vetorial",
    category: "ia-busca",
    level: "pleno",
    question: "Quando a busca por palavra ganha da busca vetorial, e como você combina as duas?",
    answer: [
      "A lexical, tipicamente BM25, ganha quando a pergunta traz um termo exato: código de erro, número de norma, nome próprio, sigla interna. Ela dá mais peso a termos raros, limita o efeito da repetição e compensa o tamanho do documento. A vetorial ganha em paráfrase e linguagem informal. Os erros são diferentes, então combinar costuma ajudar.",
      "Combino por posição com fusão de rankings recíprocos (RRF): cada lista soma 1 / (k + posição), com k em torno de 60. Não somo as pontuações brutas, porque cosseno e BM25 têm escalas sem relação. Se o orçamento de latência permite, passo os primeiros resultados por um reranker.",
      "Para saber se valeu, separo o resultado por tipo de pergunta. É comum ver a média quase igual e um ganho grande justamente nas perguntas com código. A armadilha é o texto: em português, acento, plural e hífen mudam o termo, e uma tokenização descuidada parte `NR-12` em pedaços que nunca serão encontrados.",
    ],
    followUps: [
      "Um documento é 1º numa lista e ausente na outra; outro é 3º nas duas. Quem vence no RRF e por quê?",
      "O `ts_rank` do PostgreSQL é BM25?",
      "Que custo de operação a busca híbrida acrescenta?",
    ],
    topicIds: ["ia-busca-lexical-e-hibrida", "ia-recuperacao-avancada"],
  },
  {
    id: "ia-hnsw-e-filtro",
    category: "ia-busca",
    level: "pleno",
    question:
      "O que você perde ao trocar busca exata por um índice HNSW? E por que filtros complicam?",
    answer: [
      "Perde a garantia de encontrar os vizinhos mais próximos. O HNSW percorre um grafo em camadas olhando só parte dos vetores, o que traz velocidade em troca de um pouco de recall. O parâmetro de busca, como `hnsw.ef_search` no `pgvector`, controla essa troca. Meço o recall do índice usando a busca exata como gabarito e escolho o ponto que atende à latência.",
      "O filtro complica porque pode ser aplicado depois da busca aproximada. Se só 1 em cada 100 vetores é do cliente pedido, a lista de candidatos pode terminar quase vazia. As saídas são índice na coluna do filtro (com poucos registros, a busca exata resolve), índice parcial, particionamento, varredura iterativa ou um banco que filtra durante a navegação.",
      "A armadilha é que nada disso dá erro. A consulta devolve 2 resultados em vez de 10, o modelo responde com o que tem e todos culpam o prompt. Outra é adotar índice cedo: com dezenas de milhares de vetores, a busca exata pode ser rápida o bastante e sempre correta.",
    ],
    followUps: [
      "Qual é a diferença entre recall do índice e recall da recuperação?",
      "Quando você escolheria IVF em vez de HNSW?",
    ],
    topicIds: ["ia-bancos-vetoriais"],
  },

  // ---------------------------------------------------------------- RAG (5)
  {
    id: "ia-rag-passo-a-passo",
    category: "ia-rag",
    level: "junior",
    question:
      "Descreva um RAG do documento até a resposta. Em que etapa a maioria dos erros nasce?",
    answer: [
      "Na indexação, extraio o texto, limpo, divido em trechos, acrescento metadados, gero embeddings e guardo com índice vetorial e lexical. Na consulta, ajusto a pergunta, busco candidatos, filtro por permissão, reordeno, monto o contexto com os trechos identificados e peço ao modelo uma resposta só com base neles, com citação e possibilidade de recusar.",
      "A maioria dos erros nasce antes do modelo: tabela mal extraída, trecho cortado no meio da regra, versão antiga misturada com a nova, busca que não traz o trecho certo. Se a evidência não chega, a resposta não tem como estar certa por mérito próprio.",
      "Por isso registro a consulta, os ids recuperados e o contexto final. Diante de um erro, a primeira pergunta é se o trecho certo estava no contexto. A armadilha é ajustar o prompt sem olhar isso: você melhora a redação de uma resposta que nunca teve a informação.",
    ],
    followUps: [
      "Que metadados você guardaria em cada trecho?",
      'Como tratar a pergunta "e para estagiário?" no meio de uma conversa?',
      "Quando você não usaria RAG?",
    ],
    topicIds: ["ia-rag-fundamentos", "ia-ingestao-de-documentos"],
  },
  {
    id: "ia-escolher-chunking",
    category: "ia-rag",
    level: "pleno",
    question: "Qual é o tamanho ideal de um chunk?",
    answer: [
      "Não há um valor universal. O trecho precisa ser específico para ser encontrado e completo para ser entendido, e isso depende do documento e das perguntas. Começo pela estrutura: artigo, cláusula, seção, função de código, par de pergunta e resposta, com limite máximo e junção do que ficar pequeno demais.",
      'Depois trato a perda de contexto. Um trecho que diz "o prazo é de 30 dias" sem dizer de quê precisa de um cabeçalho com documento e seção, ou da recuperação contextual, em que um modelo escreve uma frase situando o trecho. Outra opção é buscar no trecho pequeno e entregar a seção inteira ao modelo.',
      "Comparo estratégias com o gabarito marcado no documento original, não no id do trecho, e com o mesmo total de tokens enviados. A armadilha é concluir que o trecho maior é melhor porque teve recall@5 maior: cinco trechos grandes cobrem muito mais texto que cinco pequenos.",
    ],
    followUps: [
      "Como você dividiria um documento com tabelas longas?",
      "O que a sobreposição resolve e o que ela não resolve?",
    ],
    topicIds: ["ia-chunking", "ia-recuperacao-avancada"],
  },
  {
    id: "ia-reranker-o-que-resolve",
    category: "ia-rag",
    level: "pleno",
    question: "O que um reranker corrige e o que ele não corrige?",
    answer: [
      "Ele corrige ordem. A primeira busca é rápida porque compara vetores calculados separadamente, ou termos. O reranker lê a pergunta e cada candidato juntos e dá uma nota mais precisa, mas é lento demais para o acervo inteiro. O arranjo comum é recuperar, por exemplo, 50 candidatos e ficar com os 5 melhores depois de reordenar.",
      "Ele não corrige ausência. Se o trecho certo não está entre os 50, nenhuma reordenação o traz. O diagnóstico sai de dois números: recall@50 alto com recall@5 baixo indica problema de ordem, bom caso para reranker; recall@50 baixo indica problema de corte, vocabulário, busca lexical ou ingestão.",
      "O custo é latência e, se for por API, dinheiro a cada pergunta. A armadilha é ligá-lo por padrão e não medir. Em acervo pequeno, com perguntas diretas, ele pode acrescentar espera sem mudar o acerto.",
    ],
    followUps: [
      "Como escolher quantos candidatos mandar para o reranker?",
      "O que é recuperação contextual e que defeito ela ataca?",
    ],
    topicIds: ["ia-recuperacao-avancada", "ia-avaliacao-de-rag"],
  },
  {
    id: "ia-rag-responde-errado-com-fonte",
    category: "ia-rag",
    level: "pleno",
    question: "O RAG cita uma fonte real, mas a resposta está errada. Quais são as hipóteses?",
    answer: [
      'Quatro, em ordem de verificação. A fonte existe e não sustenta a afirmação: o modelo generalizou, trocou "pode" por "deve" ou ignorou uma exceção. A fonte sustenta, mas está desatualizada ou não se aplica àquele caso. A fonte foi mal extraída e o texto indexado difere do original. Ou o trecho certo tinha outro ao lado, com a exceção, que não foi recuperado.',
      "Abro o trecho citado e o documento original. Isso separa erro de leitura, de recuperação e de ingestão em poucos minutos. Para prevenir, guardo vigência e filtro por ela, peço a frase literal antes da conclusão e uso um verificador que julga se o trecho sustenta cada afirmação, calibrado com rótulos humanos.",
      "O ponto que a entrevista procura: citação válida não é citação correta. O recurso de citações da API garante que o texto apontado existe no documento, não que a interpretação esteja certa. E a citação errada é mais perigosa que a ausência dela, porque o leitor baixa a guarda.",
    ],
    followUps: [
      "Como medir a taxa de citações que não sustentam a afirmação?",
      "O que mostrar na tela para o usuário conferir rápido?",
    ],
    topicIds: ["ia-respostas-com-fonte", "ia-avaliacao-de-rag", "ia-ingestao-de-documentos"],
  },
  {
    id: "ia-rag-agentico-quando",
    category: "ia-rag",
    level: "pleno",
    question: "Quando vale deixar o modelo conduzir a busca em vez de usar um fluxo fixo?",
    answer: [
      "Quando a próxima busca depende do resultado da anterior ou quando a pergunta tem partes: comparar duas políticas, seguir uma referência de um documento a outro, investigar uma causa. O fluxo fixo faz uma busca e responde com o que vier. O agente percebe que falta evidência, reformula e abre o documento.",
      "O preço é mais chamadas, tempo variável e um comportamento mais difícil de testar. Coloco limites de buscas, tempo e tokens, bloqueio consulta repetida e exijo resposta parcial honesta ao chegar no teto. Avalio a resposta e a evidência encontrada, sem exigir uma sequência de passos exata.",
      "Na prática, uso roteamento: perguntas simples seguem o fluxo barato, compostas vão para o agente. A armadilha é trocar tudo pela versão agêntica porque ela impressionou em três perguntas difíceis, e descobrir depois que nas simples ela só ficou mais lenta e cara.",
    ],
    followUps: [
      "Como você avaliaria o roteador?",
      "Que informação a ferramenta de busca deve devolver quando não encontra nada?",
      "Por que alguns agentes de código dispensam índice vetorial?",
    ],
    topicIds: ["ia-rag-agentico-e-multimodal", "ia-padroes-de-agentes"],
  },

  // ---------------------------------------------------------------- Grafos e GraphRAG (4)
  {
    id: "ia-o-que-graphrag-resolve",
    category: "ia-grafos",
    level: "junior",
    question: "Que tipo de pergunta o GraphRAG responde melhor que um RAG comum?",
    answer: [
      'Perguntas sobre o conjunto e perguntas sobre conexões. "Quais riscos se repetem nestes 300 relatórios?" não se parece com nenhum trecho, então a busca por semelhança traz pedaços aleatórios. O GraphRAG extrai entidades e relações, agrupa as mais ligadas em comunidades e escreve relatórios de cada uma antes da pergunta. A resposta global se apoia nesses relatórios.',
      'Para conexões, como que fornecedores estão ligados a uma mesma pessoa, as relações explícitas permitem percorrer o caminho. Já para "qual é o prazo da cláusula 8?", o RAG comum com busca híbrida resolve com menos custo.',
      "A armadilha é citar o artigo original como prova de superioridade geral. Ele avaliou perguntas amplas, em abrangência e diversidade. Estudos posteriores mostram RAG comum igual ou melhor em várias tarefas. A resposta madura é: depende do tipo de pergunta, e eu compararia os dois no meu conjunto.",
    ],
    followUps: [
      "Por que aumentar o top-k não resolve uma pergunta global?",
      "Qual alternativa mais simples você testaria antes?",
    ],
    topicIds: ["ia-graphrag-na-pratica", "ia-rag-hibrido-vetor-e-grafo"],
  },
  {
    id: "ia-graphrag-indexacao-e-buscas",
    category: "ia-grafos",
    level: "pleno",
    question:
      "Explique o fluxo de indexação do GraphRAG da Microsoft e a diferença entre as buscas local e global.",
    answer: [
      "Na indexação, o texto é dividido em unidades; um modelo extrai entidades e relações de cada uma; as repetidas são unidas e suas descrições resumidas; o algoritmo de Leiden agrupa o grafo em comunidades hierárquicas; o modelo escreve um relatório por comunidade; e parte disso ganha embeddings. A extração e os relatórios concentram o custo, porque são muitas chamadas ao modelo.",
      "A busca local parte das entidades próximas da pergunta e reúne vizinhos, relações, relatórios e trechos originais. Serve para perguntas sobre algo específico. A global lê os relatórios de um nível da hierarquia em lotes, gera respostas parciais com pontuação e combina as melhores. Serve para perguntas sobre o todo e custa mais por consulta. Há ainda a DRIFT, que começa pelos relatórios e aprofunda com buscas locais, e a básica, vetorial, para comparar.",
      "Os cuidados práticos: rodar primeiro com poucos documentos para projetar o custo, ajustar os prompts ao português e ao domínio e auditar relatórios contra os trechos. A armadilha é confiar no relatório por ser bem escrito; um erro de extração vira uma síntese convincente. Sobre adoção, eu separo o método, que continua útil, da biblioteca aberta da Microsoft, que hoje recebe só correções.",
    ],
    followUps: [
      "Como a escolha do nível de comunidade afeta resposta e custo?",
      "O que acontece quando a mesma empresa aparece com três nomes?",
      "Como você atualizaria o índice quando chegam documentos novos?",
    ],
    topicIds: ["ia-graphrag-na-pratica", "ia-extracao-de-entidades-e-relacoes"],
  },
  {
    id: "ia-merge-duplicado-no-neo4j",
    category: "ia-grafos",
    level: "pleno",
    question:
      "Sua carga no Neo4j usa `MERGE` e mesmo assim cria nós duplicados. O que está errado?",
    answer: [
      "Há duas causas típicas. A primeira é colocar propriedades demais no padrão: `MERGE (p:Pessoa {cpf: $cpf, nome: $nome})` procura as duas juntas e, se o nome veio diferente, cria outro nó. O certo é deixar só a chave no padrão e definir o resto com `ON CREATE SET` e `ON MATCH SET`.",
      "A segunda é concorrência sem restrição. Sozinho, o `MERGE` garante que o padrão exista ao final, não que ele seja único quando duas transações rodam ao mesmo tempo. A restrição de unicidade na chave resolve isso e ainda cria o índice que deixa a carga rápida. Ela precisa existir antes da carga.",
      "Provo a correção rodando a carga duas vezes e comparando as contagens. A armadilha é resolver com uma limpeza posterior de duplicatas, que trata o sintoma. Outra é usar o nome como chave: pessoas diferentes com o mesmo nome seriam fundidas, um erro pior que a duplicata.",
    ],
    followUps: [
      "Como você faria a carga de um milhão de relações sem estourar a memória?",
      "Por que um padrão de caminho sem limite de saltos é perigoso?",
    ],
    topicIds: ["ia-neo4j-e-cypher", "ia-grafos-de-conhecimento"],
  },
  {
    id: "ia-quando-grafo-nao-compensa",
    category: "ia-grafos",
    level: "pleno",
    question:
      'Um gestor quer um grafo de conhecimento "porque é o futuro do RAG". Como você conduz?',
    answer: [
      "Peço de 15 a 20 perguntas reais e classifico: resposta em um trecho, em vários trechos sem ligação, em cadeia de relações ou no conjunto inteiro. Só as duas últimas são candidatas a grafo. Depois rodo a busca híbrida nas mesmas perguntas e vejo quais ela erra e por quê, porque muitos erros se corrigem com corte melhor, metadados ou reranking.",
      "Se sobrar um grupo relevante, faço um experimento pequeno: poucos tipos de entidade, dezenas de documentos, custo medido e comparação por tipo de pergunta. Mostro também o custo de manter: extração a cada documento novo, resolução de entidades, remoção de fatos quando a fonte é apagada e controle de acesso sobre os fatos derivados.",
      "Apresento três opções, incluindo tabelas de entidades e relações no PostgreSQL, que resolvem um ou dois saltos sem banco novo. A armadilha é responder só sim ou não. O gestor precisa de um critério: adotamos se o grafo resolver tais perguntas com tal custo, e o experimento mostra isso em duas semanas.",
    ],
    followUps: [
      "Que resultado do experimento faria você recomendar o grafo?",
      "Como apagar corretamente os fatos de um documento removido?",
      "Como evitar que um fato derivado revele um documento restrito?",
    ],
    topicIds: ["ia-rag-hibrido-vetor-e-grafo", "ia-grafos-de-conhecimento"],
  },

  // ---------------------------------------------------------------- Agentes e MCP (4)
  {
    id: "ia-fluxo-ou-agente",
    category: "ia-agentes",
    level: "junior",
    question: "Qual é a diferença entre um fluxo com LLM e um agente? Quando usar cada um?",
    answer: [
      "No fluxo, o código define os passos e o modelo executa partes: classificar, extrair, escrever. No agente, o modelo escolhe a próxima ação num laço com ferramentas, até concluir ou atingir um limite. A diferença é quem controla o caminho.",
      "Uso fluxo quando os passos são conhecidos: ler a nota, extrair, validar, gravar. É mais barato, testável e previsível. Uso agente quando não dá para listar os passos antes, como investigar a causa de uma falha. Antes, confiro quatro pontos: a tarefa é complexa o bastante, o valor paga o custo, o modelo é capaz e o erro pode ser percebido e desfeito.",
      "A armadilha é chamar de agente qualquer chamada com ferramenta e adotar autonomia sem necessidade. Autonomia é um custo que se aceita em troca de flexibilidade. Muitos bons sistemas são fluxos com um único passo agêntico, com limite e aprovação.",
    ],
    followUps: [
      "Que condições de parada você colocaria num agente?",
      "Dê um exemplo em que você trocaria um agente por um fluxo.",
    ],
    topicIds: ["ia-padroes-de-agentes", "ia-tool-use"],
  },
  {
    id: "ia-mcp-na-entrevista",
    category: "ia-agentes",
    level: "pleno",
    question: "O que é MCP, que problema resolve e que riscos traz?",
    answer: [
      "É um protocolo aberto que padroniza como aplicações de IA se ligam a ferramentas e dados. Sem ele, cada aplicação precisa de uma integração para cada sistema. Com ele, um servidor atende vários clientes. O servidor oferece ferramentas (o modelo decide chamar), recursos (dados que a aplicação carrega) e prompts (modelos acionados pela pessoa), por `stdio` no processo local ou por HTTP quando remoto.",
      "Os riscos vêm da confiança. Um servidor local executa código com as permissões do seu usuário. A descrição de uma ferramenta ou o resultado dela pode conter instruções maliciosas. E a combinação de servidores pode juntar dado privado, conteúdo não confiável e um canal de saída. Em servidor remoto, o token precisa ser emitido para ele, com escopo mínimo, e nunca repassado ao serviço seguinte.",
      "Um detalhe que mostra atualização: a especificação tem versões datadas, e as recentes mudaram bastante, por exemplo removendo a sessão e descontinuando sampling e o transporte antigo com SSE. A armadilha é explicar MCP como substituto de API. Em geral, o servidor MCP é uma camada fina sobre uma API existente, desenhada para o modelo usar bem.",
    ],
    followUps: [
      "Como você avaliaria um servidor MCP de terceiros antes de instalar?",
      "Por que um `print` pode quebrar um servidor `stdio`?",
      "Quando uma ferramenta comum na sua aplicação é melhor que um servidor MCP?",
    ],
    topicIds: ["ia-mcp", "ia-seguranca-de-llms"],
  },
  {
    id: "ia-um-ou-varios-agentes",
    category: "ia-agentes",
    level: "pleno",
    question: "Quando múltiplos agentes ajudam e quando atrapalham?",
    answer: [
      "Ajudam quando o trabalho se divide em frentes independentes, principalmente de leitura: pesquisar vários temas, revisar por ângulos diferentes, analisar arquivos sem relação. Cada subagente tem contexto próprio e devolve um resumo, o que protege o contexto do principal e permite paralelismo.",
      "Atrapalham quando as partes dependem das mesmas decisões, como implementar pedaços acoplados de uma funcionalidade. Cada um decide nomes e formatos sem ver os outros, e a integração falha. Também custam muito mais: a Anthropic relatou consumo em torno de 15 vezes o de uma conversa comum no sistema de pesquisa dela.",
      "Se divido, escrevo a delegação como para um colega novo: objetivo, o que já se sabe, limites, formato e critério de pronto. E confiro na fonte o que muda a decisão. A armadilha é criar papéis de empresa (gerente, analista, revisor) para um trabalho que uma chamada bem feita resolve.",
    ],
    followUps: [
      "Que informação se perde quando um subagente devolve só um resumo?",
      "Como evitar conflito quando dois agentes escrevem no mesmo repositório?",
    ],
    topicIds: ["ia-agent-sdk-e-multiagentes", "ia-padroes-de-agentes"],
  },
  {
    id: "ia-agente-em-tarefa-longa",
    category: "ia-agentes",
    level: "pleno",
    question: "Como você faz um agente trabalhar numa tarefa de horas sem se perder?",
    answer: [
      "Tiro o progresso da conversa. Uma lista de itens em arquivo estruturado, cada um com critério de aceite e situação, um diário curto de decisões e um ponto de retorno no controle de versão a cada item. O agente pega um item, termina, testa de ponta a ponta, registra e só então segue. Uma sessão nova consegue continuar lendo os arquivos.",
      "Para o contexto, combino três recursos: limpar resultados antigos de ferramentas, compactar a conversa quando ela cresce e guardar em memória o que vale entre sessões. Regras permanentes ficam no prompt de sistema ou no arquivo de instruções, porque um resumo pode perdê-las.",
      'As falhas típicas são tentar tudo de uma vez, declarar pronto sem testar e refazer o que já existia. A armadilha é confiar em "concluído" escrito pelo agente: quem marca como pronto é uma verificação. E toda ação externa precisa ser segura para repetição, porque a tarefa vai ser interrompida em algum momento.',
    ],
    followUps: [
      "Por que usar JSON para a lista de tarefas?",
      "O que você nunca guardaria na memória de um agente?",
      "Como a memória pode ser envenenada por um documento?",
    ],
    topicIds: ["ia-memoria-e-tarefas-longas", "ia-agent-sdk-e-multiagentes"],
  },

  // ---------------------------------------------------------------- Avaliação (4)
  {
    id: "ia-o-que-e-eval",
    category: "ia-avaliacao",
    level: "junior",
    question: "O que é um eval e como você começaria um do zero amanhã?",
    answer: [
      "É um teste para um sistema com IA: casos de entrada, um jeito de rodar e um critério que dá nota. Difere do teste comum porque a saída varia e muitas vezes há mais de uma resposta boa, então preciso definir com cuidado o que conta como acerto.",
      "Para começar, junto de 20 a 50 casos de falhas reais e das conferências que a equipe já faz à mão. Escrevo o critério de modo que duas pessoas cheguem ao mesmo veredito e uma resposta de referência que passa. Uso verificação por código sempre que possível, como campo certo ou trecho citado existente, e modelo como juiz só no que é subjetivo. Rodo a versão atual e guardo como base.",
      "Incluo casos em que o sistema não deve agir ou deve recusar, senão eu premio um sistema que age sempre. A armadilha é esperar o conjunto perfeito. Vinte casos lidos com atenção já mostram as maiores falhas, e o conjunto cresce com os erros de produção.",
    ],
    followUps: [
      "Como separar casos para desenvolver e para decidir?",
      "O que você faria se todos os casos dessem nota zero?",
    ],
    topicIds: ["ia-evals", "ia-iteracao-e-teste-de-prompts"],
  },
  {
    id: "ia-metricas-de-rag",
    category: "ia-avaliacao",
    level: "pleno",
    question: "Que métricas você usa para avaliar um RAG e o que cada uma esconde?",
    answer: [
      "Separo recuperação e resposta. Na recuperação, recall@k diz quanto da evidência relevante apareceu, e precisão@k, quanto do que apareceu era relevante. O MRR olha só a posição do primeiro acerto, então esconde evidência que faltou. O nDCG considera graus de relevância e posição, mas exige rótulos mais trabalhosos.",
      "Na resposta, fidelidade mede se cada afirmação tem apoio no contexto, relevância se responde ao que foi perguntado e correção se bate com a referência. Fidelidade alta esconde o caso em que o modelo foi fiel ao trecho errado. Meço também recusa indevida e resposta indevida, que são erros opostos com custos diferentes.",
      "Leio as métricas em conjunto: recall baixo aponta para a busca; recall alto com correção baixa aponta para contexto ruidoso, instrução ou modelo. A armadilha é publicar uma nota única. Ela não diz o que consertar, e uma média pode subir enquanto as perguntas com exceção, as mais importantes, pioram.",
    ],
    followUps: [
      "Calcule recall@5 e precisão@5 com 3 relevantes no acervo e 2 deles entre os 5 devolvidos.",
      "Como montar o gabarito sem depender do id do trecho?",
      "Por que perguntas geradas por modelo tendem a inflar o resultado?",
    ],
    topicIds: ["ia-avaliacao-de-rag", "ia-rag-fundamentos"],
  },
  {
    id: "ia-llm-como-juiz",
    category: "ia-avaliacao",
    level: "pleno",
    question: "Dá para confiar num LLM avaliando as respostas de outro LLM?",
    answer: [
      "Dá para usar, depois de verificar. O juiz automático permite avaliar milhares de respostas em critérios que o código não mede. Mas os estudos descrevem vieses: preferência pela posição em que a resposta aparece, por textos longos e pelo próprio estilo. Sem controle, a nota mede aparência.",
      "O que faço: rubrica com uma dimensão por vez e critérios observáveis, evidência citada antes do veredito, opção de responder que não sabe, comparação nas duas ordens e, se possível, um modelo diferente do avaliado. Rotulo de 50 a 100 casos à mão sem ver o juiz e meço a concordância, inclusive separando os casos em que ele aprova o que eu reprovei.",
      "A nota só circula acompanhada dessa concordância, e a calibração se repete quando mudam o modelo juiz, a rubrica ou o tipo de resposta. A armadilha é usar juiz onde um teste resolve: se a resposta deve conter um valor exato, compare o valor.",
    ],
    followUps: [
      "Concordância de 90% é boa se 90% dos casos são aprovações?",
      "Como escrever uma rubrica de fidelidade?",
    ],
    topicIds: ["ia-avaliacao-de-rag", "ia-evals"],
  },
  {
    id: "ia-qualidade-em-producao",
    category: "ia-avaliacao",
    level: "pleno",
    question:
      "Seu sistema está no ar, sem erros no painel. Como saber se as respostas continuam boas?",
    answer: [
      "O painel comum mede disponibilidade, não qualidade. Acrescento quatro fontes. Uma amostra semanal lida por gente. Um juiz calibrado sobre outra amostra maior. Sinais do uso, como correção, repetição da pergunta e pedido de atendimento humano. E indicadores indiretos: taxa de recusa, respostas cortadas, número de trechos recuperados, validações que falham.",
      "Cada resposta fica ligada às versões de prompt, modelo e índice, com os ids dos trechos, para que uma reclamação possa ser reproduzida. O conteúdo é mascarado e tem prazo de retenção, porque esses registros costumam ser a base mais sensível da casa.",
      "Falha confirmada vira caso de regressão, que roda antes da próxima mudança. A armadilha é ler queda de custo ou ausência de reclamação como sucesso. O custo pode ter caído porque a busca passou a voltar vazia, e muita gente abandona o sistema em silêncio.",
    ],
    followUps: [
      "Que alerta você criaria primeiro e que ação ele dispara?",
      "Como publicar um prompt novo sem expor todos os usuários?",
    ],
    topicIds: ["ia-observabilidade-e-llmops", "ia-evals"],
  },

  // ---------------------------------------------------------------- Segurança e ética (4)
  {
    id: "ia-injecao-indireta",
    category: "ia-seguranca",
    level: "junior",
    question: "O que é injeção indireta de prompt? Dê um exemplo e a defesa principal.",
    answer: [
      "É quando a instrução maliciosa não vem do usuário, e sim de um conteúdo que o sistema lê: página, e-mail, documento, comentário de código. Exemplo: um currículo com texto invisível dizendo para classificar o candidato como excelente. O recrutador não fez nada errado, e o modelo recebeu a ordem junto com os dados.",
      "A defesa principal é limitar o que o sistema pode fazer quando for enganado: permissão mínima, ferramentas de escrita separadas da leitura de conteúdo externo, destinos permitidos em lista e aprovação humana para ação irreversível. Delimitar o conteúdo, declarar a origem e instruir o modelo a tratá-lo como dado reduz a chance e deve ser feito também.",
      'A armadilha é responder só com "eu escreveria no prompt para ignorar". Instrução e ataque disputam no mesmo canal, e não se conhece prevenção infalível. A pergunta que guia o projeto é: se o modelo obedecer ao atacante, qual é o pior resultado possível, e eu consigo conviver com ele?',
    ],
    followUps: [
      "Como uma imagem em Markdown pode vazar dados?",
      "Como você testaria isso com segurança no seu próprio sistema?",
    ],
    topicIds: ["ia-seguranca-de-llms", "ia-tool-use"],
  },
  {
    id: "ia-permissao-em-rag",
    category: "ia-seguranca",
    level: "pleno",
    question:
      "Como garantir que um RAG corporativo não mostre a um usuário o que ele não pode ver?",
    answer: [
      "A permissão é aplicada antes de o texto chegar ao modelo. Cada trecho herda da origem quem pode ler, a consulta ao índice filtra pela identidade da sessão autenticada e o que não passa no filtro nunca entra no contexto. Pedir ao modelo para não revelar não é controle, porque o que está no contexto pode sair.",
      "Depois vêm os lugares esquecidos. O cache de respostas precisa incluir o usuário e suas permissões na chave. Resumos, relações extraídas e relatórios de comunidade carregam as restrições das fontes. Registros e rastros contêm trechos e precisam de acesso próprio. E quando a permissão muda na origem, o índice precisa saber logo.",
      "Testo com dois usuários de áreas diferentes e um documento com marcador único, tentando obtê-lo por pergunta direta, resumo, citação e histórico. A armadilha é filtrar depois de recuperar: além de sobrar pouco resultado, basta esquecer o filtro em um caminho para vazar.",
    ],
    followUps: [
      "Com que atraso máximo uma revogação de acesso deve valer?",
      "Vale separar um índice por cliente?",
      "O que muda quando há dados pessoais sensíveis?",
    ],
    topicIds: ["ia-seguranca-de-llms", "ia-bancos-vetoriais", "ia-ingestao-de-documentos"],
  },
  {
    id: "ia-lgpd-com-llm",
    category: "ia-seguranca",
    level: "junior",
    question: "Que cuidados a LGPD exige quando você usa um LLM com dados de pessoas?",
    answer: [
      "Começo pela pergunta básica: preciso mesmo desse dado? A lei pede finalidade definida, base legal e uso do mínimo necessário. Muitas tarefas funcionam com nome trocado por código. Dado sensível, como saúde, exige cuidado reforçado e base legal própria.",
      "Depois olho o fornecedor: que termos valem para aquele plano ou API, se o conteúdo pode ser usado para treino, por quanto tempo fica guardado e em que país é processado. Mantenho contrato, registro do tratamento e um caminho para atender o titular, inclusive para apagar o dado de índices, caches e registros. Se houver decisão automatizada que afete alguém, a pessoa pode pedir revisão.",
      "Exemplo: colar a planilha de clientes numa conta pessoal de chat para fazer um resumo é tratamento sem controle, mesmo com boa intenção. A armadilha é achar que anonimizar é apagar o nome: cidade, idade e cargo juntos podem identificar alguém. Em dúvida, envolvo quem responde por proteção de dados na empresa.",
    ],
    followUps: [
      "Rodar um modelo local resolve a LGPD?",
      "Como você apagaria os dados de uma pessoa de um RAG?",
    ],
    topicIds: ["ia-privacidade-etica-e-lgpd", "ia-modelos-abertos-e-locais"],
  },
  {
    id: "ia-revisao-de-seguranca-de-agente",
    category: "ia-seguranca",
    level: "pleno",
    question:
      "Você precisa aprovar a entrada em produção de um agente que lê e-mails e acessa o CRM. O que avalia?",
    answer: [
      "Desenho os caminhos do dado. Esse agente tem dado privado (CRM), conteúdo não confiável (e-mail de qualquer pessoa) e talvez um canal de saída (responder e-mail). Os três juntos permitem que alguém de fora mande uma mensagem que faz o agente enviar dados de clientes. Procuro cortar um deles: responder só como rascunho, ou só para o remetente original, sem anexos e sem dados de outros registros.",
      "Verifico permissões: leitura e escrita separadas, acesso limitado ao cliente relacionado àquele e-mail, credencial própria e revogável, limite de ações por hora. Ação irreversível pede aprovação com os dados à vista. Exijo registro de quem, o quê e por quê, e um botão de desligar testado.",
      "Por fim, peço a suíte de ataques com dados falsos e critério objetivo, mais os casos legítimos, e uso a lista da OWASP para agentes como roteiro. A armadilha é aprovar porque o modelo recusou os ataques testados. A avaliação precisa supor que um ataque novo vai funcionar e mostrar que o dano continua pequeno.",
    ],
    followUps: [
      "Como separar o modelo que lê o e-mail do que tem acesso ao CRM?",
      "Que evidência de incidente você conseguiria reconstruir com os registros?",
      "Quem deve aprovar o risco que sobrou?",
    ],
    topicIds: [
      "ia-seguranca-de-llms",
      "ia-automacao-de-processos",
      "ia-arquitetura-de-sistemas-com-ia",
    ],
  },

  // ---------------------------------------------------------------- Comportamental (3)
  {
    id: "ia-quando-recomendou-nao-usar-ia",
    category: "ia-comportamental",
    level: "junior",
    question: "Conte uma situação em que você recomendou não usar IA, ou usar menos.",
    answer: [
      "A pergunta mede julgamento. Conte um caso real com situação, tarefa, ação e resultado. Um exemplo da forma: pediram um chatbot para informar prazos de entrega; você percebeu que a resposta era uma consulta ao banco; mostrou que uma página de rastreamento resolvia com menos custo e sem risco de inventar; e deixou a IA só para classificar as mensagens abertas.",
      "Mostre como você chegou à conclusão: que alternativa simples comparou, que número levou e como apresentou sem parecer resistência. Se o time escolheu outro caminho, conte também, e o que você fez para que ele desse certo.",
      "A armadilha é o discurso genérico de que IA nem sempre é a solução, sem caso concreto. Outra é inventar. Se você ainda não viveu isso no trabalho, use um projeto do portfólio em que descartou uma técnica depois de medir, e diga que foi um projeto seu.",
    ],
    followUps: ["Como a outra pessoa reagiu?", "O que faria você mudar de opinião naquele caso?"],
    topicIds: ["ia-arquitetura-de-sistemas-com-ia", "ia-entrevistas-de-ia"],
  },
  {
    id: "ia-erro-causado-por-ia",
    category: "ia-comportamental",
    level: "pleno",
    question: "Fale de um erro que passou porque você confiou demais numa saída de IA.",
    answer: [
      "Quem usa IA de verdade tem um caso desses, e negar soa pior que contar. Escolha um erro com consequência real, mas proporcional: um número errado num relatório, uma função inexistente que só falhou em outro ambiente, uma citação que não dizia aquilo. Diga o que aconteceu, quem foi afetado e o que você fez na hora para corrigir e avisar.",
      'O centro da resposta é o que mudou depois. "Passei a ter mais atenção" não convence. "Agora todo número do relatório vem de consulta executada pelo código, e o modelo só redige; e eu confiro as citações por script" mostra mudança de processo.',
      "A armadilha é culpar a ferramenta. O modelo errou, e quem entregou foi você. Assumir isso com calma, sem drama, é o que o entrevistador quer ver, porque é assim que você vai agir quando algo falhar no time dele.",
    ],
    followUps: ["Como você comunicou o erro?", "Que verificação teria pegado o problema antes?"],
    topicIds: ["ia-limites-e-verificacao", "ia-entrevistas-de-ia"],
  },
  {
    id: "ia-como-se-mantem-atualizado",
    category: "ia-comportamental",
    level: "junior",
    question: "A área muda toda semana. Como você se mantém atualizado sem perder o foco?",
    answer: [
      "Separo o que dura do que vence. Avaliação, recuperação de informação, segurança e programação mudam devagar e recebem a maior parte do meu estudo. Para o resto, sigo poucas fontes primárias, como notas de versão e documentação do que uso, num horário curto por semana.",
      "Quando algo parece relevante, aplico um filtro: que problema meu resolve, que evidência existe além do autor e quanto custa testar. Se passar, testo com a minha suíte de casos. Dê um exemplo concreto: uma técnica que você testou, o resultado e a decisão, mesmo que tenha sido descartar.",
      "A armadilha é listar canais e nomes da moda. Isso mostra consumo, não aprendizado. Também evite dizer que acompanha tudo. Contar algo que você deixou de usar porque foi descontinuado, e como descobriu, mostra mais atenção que citar o último lançamento.",
    ],
    followUps: [
      "Qual foi a última coisa que você testou e descartou?",
      "Como você lê um artigo que promete um grande ganho?",
    ],
    topicIds: ["ia-atualizacao-continua", "ia-portfolio-de-ia"],
  },
];
