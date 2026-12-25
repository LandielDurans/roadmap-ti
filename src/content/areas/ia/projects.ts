import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

// 8 projetos de IA_PROJECTS, na mesma ordem. Título, nível, horas e tópicos vêm do blueprint.
export const PROJECTS: Project[] = [
  defineProject("ia-p01-biblioteca-de-prompts", {
    summary:
      "Uma coleção pequena de prompts que resolvem tarefas suas de verdade, cada um com casos de teste, resultado medido e histórico de versões. Troca a pasta de prompts copiados da internet por algo que você consegue defender.",
    extraTopicIds: ["ia-exemplos-papeis-e-formato", "ia-limites-e-verificacao"],
    components: [
      "Um assistente de chat com plano gratuito (Claude, ChatGPT ou Gemini)",
      "Repositório Git ou pasta com um arquivo por prompt",
      "Planilha de resultados com uma linha por caso e uma coluna por versão",
      "De 8 a 12 casos de teste por prompt, com dados fictícios ou sem dados pessoais",
    ],
    withoutHardware:
      "Bastam navegador, conta gratuita em um assistente e um editor de texto. Não é preciso programar nem usar API. Se o limite de mensagens acabar, continue no dia seguinte: o que conta é o registro.",
    architecture: [
      "Um arquivo por prompt com cabeçalho padronizado: tarefa, quando usar, quando não usar, entradas esperadas, modelo em que foi testado e versão.",
      "Corpo do prompt em seções separadas por tags (contexto, material, tarefa, regras, critério de pronto, formato), com as lacunas entre colchetes.",
      "Conjunto de casos por prompt, com a resposta esperada escrita antes, um caso em que falta informação e dois reservados para o fim.",
      "Ciclo de melhoria com uma mudança por versão, resultado registrado e regra removida quando não faz falta.",
    ],
    deliverables: [
      {
        id: "cinco-prompts",
        text: "Cinco prompts documentados, cada um para uma tarefa que você faz pelo menos toda semana.",
      },
      {
        id: "casos-de-teste",
        text: "Casos de teste com resposta esperada para cada prompt, incluindo casos de borda e de informação ausente.",
      },
      {
        id: "tabela-de-versoes",
        text: "Tabela com o resultado de pelo menos três versões de cada prompt e o motivo de cada mudança.",
      },
      {
        id: "teste-em-outro-modelo",
        text: "Resultado dos mesmos casos em um segundo modelo ou assistente, com o que precisou mudar.",
      },
      {
        id: "readme-de-uso",
        text: "README que permita a outra pessoa usar um dos prompts sem falar com você, testado com alguém.",
      },
    ],
    proves:
      "Que você escreve pedidos precisos, mede o resultado em vez de confiar na impressão e sabe explicar por que cada instrução está no prompt.",
    stretchGoals: [
      "Transformar o prompt mais usado em uma skill do Claude e testar quando ela é acionada.",
      "Automatizar a rodada de casos com um script pela API e gerar a tabela de resultados.",
      "Pedir que um colega use um prompt por uma semana e incorporar as falhas que ele encontrar como casos novos.",
    ],
    safety:
      "Não use dado pessoal, sigiloso ou de cliente nos casos de teste. Crie exemplos fictícios que preservem a dificuldade do caso real.",
  }),

  defineProject("ia-p02-projeto-e-skill-no-claude", {
    summary:
      "Um espaço de trabalho no app do Claude para uma atividade real (propostas, atas, estudos, atendimento), com instruções enxutas, base de conhecimento organizada e uma skill para o procedimento que se repete.",
    extraTopicIds: ["ia-claude-documentos-dados-e-imagens", "ia-produtividade-com-ia"],
    components: [
      "Conta no Claude com acesso a Projetos e skills (confira na ajuda oficial o que o seu plano inclui)",
      "De 3 a 6 documentos de referência em versão única, sem dado sensível",
      "Pasta da skill com `SKILL.md`, um modelo e um exemplo",
      "Planilha de comparação com e sem o Projeto e a skill",
    ],
    withoutHardware:
      "Feito no navegador ou no app. As skills no app exigem a execução de código ligada nas configurações. Se a sua conta não tiver o recurso, escreva a pasta da skill do mesmo jeito e use o conteúdo do `SKILL.md` como instrução de um Projeto; a comparação continua valendo.",
    architecture: [
      "Instruções do Projeto com até 25 linhas: leitor, forma de trabalhar, critério de pronto e quando parar para perguntar.",
      "Base de conhecimento com nomes que descrevem o conteúdo, data no nome e um índice curto dizendo para que serve cada arquivo.",
      "Skill com descrição que diz o que faz e quando usar, corpo com passos e armadilhas, e material longo em arquivos à parte.",
      "Teste de acionamento (frases que devem e que não devem chamar a skill) e teste de qualidade com rubrica escrita antes.",
    ],
    deliverables: [
      {
        id: "instrucoes-do-projeto",
        text: "Instruções do Projeto, com uma tabela que liga cada linha ao erro que ela evita.",
      },
      {
        id: "pasta-da-skill",
        text: "Pasta da skill completa e compactada em ZIP, com `SKILL.md`, modelo e exemplo fictício.",
      },
      {
        id: "teste-de-acionamento",
        text: "Dez frases de teste com o resultado esperado e o observado, e o ajuste feito na descrição.",
      },
      {
        id: "comparacao-com-e-sem",
        text: "Comparação de cinco tarefas feitas com e sem o Projeto e a skill, avaliadas pela mesma rubrica, com o tempo total de cada uma.",
      },
      {
        id: "ficha-de-privacidade",
        text: "Ficha de uma página: que dados entram, o que foi removido, quem tem acesso e quando revisar.",
      },
    ],
    proves:
      "Que você transforma um jeito de trabalhar em material reutilizável, sabe onde cada orientação deve ficar e mede se o ganho existe.",
    stretchGoals: [
      "Ligar um conector em modo de leitura e documentar exatamente o que ele consegue acessar.",
      "Usar a mesma skill no Claude Code e registrar o que precisou mudar.",
      "Passar o conjunto a um colega e medir se ele chega ao mesmo padrão sem ajuda.",
    ],
    safety:
      "Antes de anexar documentos da empresa, confirme a política de uso de IA e o plano aprovado. Leia por inteiro qualquer skill de terceiros antes de ativar.",
  }),

  defineProject("ia-p03-app-com-claude-code", {
    summary:
      "Uma aplicação pequena e completa construída com o Claude Code: especificação por entrevista, fatias verticais, testes que decidem, extensões configuradas no repositório e um relato honesto do que o agente errou.",
    extraTopicIds: ["ia-claude-code-fundamentos", "ia-claude-code-contexto-do-projeto"],
    components: [
      "Claude Code (assinatura compatível ou conta do Console) ou outro agente de código com permissões configuráveis",
      "Uma linguagem e um framework que você já consegue ler",
      "Repositório Git com CI rodando testes, lint e tipos",
      "Pasta `.claude/` versionada com configurações, uma skill e um subagente",
    ],
    withoutHardware:
      "Um computador comum com Git e o ambiente da linguagem. O Claude Code exige conta paga ou crédito de uso; sem isso, siga o mesmo processo com um agente de código aberto ligado a um modelo local, ou com um chat, aplicando você mesmo os diffs. O que se avalia é o processo.",
    architecture: [
      "`SPEC.md` gerado por entrevista, com objetivo, fora do escopo, casos de borda e critérios de aceite numerados.",
      "Aplicação com fronteira clara entre regra de negócio, armazenamento e interface, para que as regras sejam testadas sem banco nem rede.",
      "`CLAUDE.md` curto com comandos e armadilhas; permissões com `allow`, `ask` e `deny`; hook que formata ou bloqueia; subagente revisor só de leitura.",
      "Fluxo por fatia: teste que falha, implementação, revisão por contexto novo contra o `SPEC.md`, leitura humana do diff e commit pequeno.",
    ],
    deliverables: [
      {
        id: "especificacao",
        text: "`SPEC.md` com critérios de aceite numerados e uma tabela que liga cada critério ao teste que o prova.",
      },
      {
        id: "aplicacao-publicada",
        text: "Aplicação funcionando, com instruções de execução testadas num clone limpo ou um endereço público.",
      },
      {
        id: "ambiente-do-agente",
        text: "Pasta `.claude/` e `CLAUDE.md` no repositório, com a prova de um bloqueio funcionando.",
      },
      {
        id: "historico-legivel",
        text: "Histórico de commits pequenos e pelo menos três pull requests com a revisão do agente e a sua.",
      },
      {
        id: "diario-de-erros",
        text: "Relato de duas páginas: o que o agente errou, qual camada pegou (tipo, teste, revisão, você) e o que mudou no ambiente depois.",
      },
    ],
    proves:
      "Que você entrega software com agentes mantendo especificação, testes e revisão, e consegue explicar cada decisão do código.",
    stretchGoals: [
      "Rodar uma verificação sem interação no CI com `claude -p`, ferramentas limitadas e saída em JSON.",
      "Desenvolver duas fatias em paralelo com worktrees e comparar o tempo de revisão.",
      "Refazer uma fatia sem IA e registrar as diferenças de tempo, defeitos e entendimento.",
    ],
    safety:
      "Confira o modo de permissão ao abrir a sessão: ela costuma começar no automático, que não pergunta antes de agir. Trabalhe sem credenciais de produção na máquina, negue leitura de arquivos de segredo, crie regra `ask` para o que publica ou envia, use sandbox ou contêiner para tarefas sem supervisão e faça commit antes de cada tarefa grande.",
  }),

  defineProject("ia-p04-extrator-estruturado", {
    summary:
      "Um serviço que lê documentos de um tipo (notas, contratos, laudos fictícios, anúncios), devolve dados validados com o trecho de origem de cada campo e separa para revisão humana o que não passou nas regras.",
    extraTopicIds: ["ia-api-de-mensagens", "ia-custo-latencia-e-limites", "ia-python-para-ia"],
    components: [
      "Python com o SDK `anthropic`, Pydantic e `pytest`",
      "Conjunto de 40 documentos públicos ou fictícios, com gabarito por campo",
      "Banco SQLite para resultados e situação de cada documento",
      "Interface simples de revisão (Streamlit ou uma página web) mostrando campo, valor e trecho",
    ],
    withoutHardware:
      "Um computador comum. A API do Claude é paga por uso, então comece com poucos documentos e um limite de gasto baixo no Console. Sem crédito, há dois caminhos: desenvolver contra respostas gravadas no formato da API, com um cliente falso nos testes, ou usar um modelo local pelo Ollama com saída em esquema. Diga no README qual foi usado, porque a qualidade medida depende disso.",
    architecture: [
      "Leitura do documento com registro do que foi possível extrair (texto, páginas ilegíveis) antes de chamar o modelo.",
      "Chamada com esquema Pydantic em que cada campo aceita ausência e traz trecho e página; checagem de `stop_reason` antes de usar o objeto.",
      "Validação em camadas: esquema, regras de negócio (somas, datas, dígitos) e presença literal do trecho no documento original.",
      "Situação por documento (aprovado, revisar, falhou) com motivo, nova tentativa limitada e processamento que pode ser retomado sem repetir trabalho.",
      "Ferramenta opcional de consulta (por exemplo, cadastro fictício) chamada pelo modelo, com autorização feita no código.",
    ],
    deliverables: [
      {
        id: "gabarito",
        text: "Gabarito de 40 documentos com pelo menos 10 casos difíceis: campo ausente, valor contraditório, página ruim.",
      },
      {
        id: "servico-de-extracao",
        text: "Código do extrator com testes que rodam sem rede e um comando para processar uma pasta.",
      },
      {
        id: "relatorio-por-campo",
        text: "Relatório com acerto por campo, taxa de invenção quando o dado não existe e proporção enviada para revisão.",
      },
      {
        id: "tela-de-revisao",
        text: "Tela em que uma pessoa confirma ou corrige um campo vendo o trecho de origem ao lado.",
      },
      {
        id: "custo-e-tempo",
        text: "Planilha de tokens e tempo por documento, com a fórmula de custo e o link da página oficial de preços.",
      },
    ],
    proves:
      "Que você sabe transformar saída de modelo em dado confiável: forma garantida por esquema, conteúdo conferido por regra e erro visível em vez de escondido.",
    stretchGoals: [
      "Processar o acervo em lote e comparar custo e prazo com a chamada imediata.",
      "Usar as correções feitas na tela como novos casos do gabarito.",
      "Comparar duas famílias de modelo e dois níveis de esforço com a mesma avaliação.",
    ],
    safety:
      "Use documentos fictícios ou públicos. Se um dia processar documentos reais, defina base legal, prazo de retenção e mascaramento nos registros antes do primeiro arquivo.",
  }),

  defineProject("ia-p05-rag-com-avaliacao", {
    summary:
      "Um sistema de perguntas e respostas sobre um acervo escolhido por você, com busca vetorial e lexical combinadas, resposta citando a fonte, recusa quando não há base e uma avaliação automática que roda a cada mudança.",
    extraTopicIds: ["ia-ingestao-de-documentos", "ia-chunking", "ia-busca-lexical-e-hibrida"],
    components: [
      "Acervo aberto de 100 a 500 páginas que você conhece (legislação, documentação técnica, regulamento)",
      "Banco com busca vetorial (Qdrant, Chroma ou PostgreSQL com pgvector) e busca lexical BM25",
      "Modelo de embeddings e, se possível, um reranker",
      "Modelo de linguagem pela API do Claude ou local",
      "Conjunto de 60 perguntas com trecho de referência e perguntas sem resposta no acervo",
    ],
    withoutHardware:
      "Roda num computador comum com Docker ou com bancos embutidos. Embeddings e reranker podem ser modelos abertos rodando em CPU para um acervo pequeno. A geração pela API do Claude é paga por uso; a alternativa é um modelo local pelo Ollama ou respostas gravadas para desenvolver. As métricas de recuperação não dependem de modelo pago, então dá para melhorar a busca inteira sem gastar chamada.",
    architecture: [
      "Ingestão repetível: extração com estrutura (títulos, tabelas, página), limpeza, corte em trechos com metadados e identificador estável por documento e versão.",
      "Recuperação em etapas: busca vetorial e lexical em paralelo, fusão das listas, filtro por metadado e permissão, reranking e corte por quantidade e nota.",
      "Geração limitada aos trechos recuperados, com citação que aponta para documento e página e resposta padrão quando não há apoio.",
      "Avaliação separada para recuperação (o trecho certo veio?) e para resposta (está correta, apoiada no trecho e respondeu à pergunta?), rodando no CI com um subconjunto.",
      "Registro de cada pergunta com trechos, notas, resposta, tempo e tokens, para investigar falhas.",
    ],
    deliverables: [
      {
        id: "pipeline-de-ingestao",
        text: "Pipeline de ingestão que pode rodar de novo sem duplicar e que reflete documento alterado ou removido.",
      },
      {
        id: "conjunto-de-avaliacao",
        text: "Conjunto de 60 perguntas revisado por você, com trecho de referência, dificuldade e pelo menos 10 sem resposta no acervo.",
      },
      {
        id: "comparacao-de-busca",
        text: "Tabela comparando busca só vetorial, só lexical, híbrida e híbrida com reranking, com a métrica de recuperação de cada uma.",
      },
      {
        id: "interface-com-citacoes",
        text: "Interface em que cada afirmação leva ao trecho e à página de origem.",
      },
      {
        id: "analise-de-falhas",
        text: "Análise de 15 falhas classificadas por causa (extração, corte, busca, reranking, geração, gabarito) e o que foi corrigido.",
      },
    ],
    proves:
      "Que você constrói RAG com método: mede a busca separada da geração, encontra a causa de uma falha e mostra que uma mudança melhorou o sistema.",
    stretchGoals: [
      "Controle de acesso por documento aplicado na busca, com teste que tenta vazar conteúdo restrito.",
      "Contextualizar cada trecho antes de indexar e medir se compensa.",
      "Reescrita de pergunta para conversas de vários turnos, com casos próprios na avaliação.",
    ],
    safety:
      "Trate o conteúdo dos documentos como não confiável: um trecho pode conter instrução maliciosa. Respeite a licença do acervo e aplique permissão na busca, nunca só no texto do prompt.",
  }),

  defineProject("ia-p06-graphrag-de-dominio", {
    summary:
      "Um grafo de conhecimento extraído de um conjunto de textos que você domina, usado para responder perguntas que exigem ligar fatos espalhados, com comparação honesta contra um RAG vetorial na mesma base.",
    extraTopicIds: ["ia-grafos-de-conhecimento", "ia-neo4j-e-cypher", "ia-avaliacao-de-rag"],
    components: [
      "Corpus de 50 a 200 textos com entidades que se repetem (processos públicos, notícias de um tema, artigos, wiki de um projeto)",
      "Neo4j em contêiner ou NetworkX para um grafo pequeno em memória",
      "Modelo de linguagem para extração, com esquema de entidades e relações",
      "O RAG do projeto anterior, ou uma versão simples dele, como base de comparação",
      "Conjunto de 40 perguntas em três tipos: fato direto, vários saltos e visão geral do corpus",
    ],
    withoutHardware:
      "Um computador comum com Docker para o Neo4j, ou só Python com NetworkX. A extração chama o modelo muitas vezes: comece com 10 textos, meça os tokens e só depois amplie. A API é paga por uso; a alternativa é um modelo local para a extração ou um grafo pequeno anotado à mão, que ainda permite estudar consulta e comparação.",
    architecture: [
      "Ontologia pequena definida antes: de 4 a 8 tipos de entidade e de 5 a 12 tipos de relação, cada um com definição e exemplo, criada a partir das perguntas que o sistema deve responder.",
      "Extração com saída estruturada, guardando em cada relação o trecho e o documento de origem.",
      "Resolução de entidades: normalizar nomes, unir duplicatas com regra explícita e manter o registro das uniões para poder desfazer.",
      "Recuperação combinada: busca por entidade ou vetor para achar o ponto de entrada, expansão controlada pela vizinhança e resumo de comunidades para perguntas de visão geral.",
      "Avaliação com as mesmas perguntas nos dois sistemas, separando por tipo e somando custo de construção e de consulta.",
    ],
    deliverables: [
      {
        id: "ontologia",
        text: "Documento da ontologia com definições, exemplos e contraexemplos, e as perguntas que justificam cada tipo.",
      },
      {
        id: "grafo-com-proveniencia",
        text: "Grafo consultável em que toda relação aponta para o trecho de origem, com script que o reconstrói do zero.",
      },
      {
        id: "qualidade-da-extracao",
        text: "Medição da extração em uma amostra revisada à mão: relações corretas, inventadas e perdidas, e erros de união de entidades.",
      },
      {
        id: "comparacao-com-rag",
        text: "Tabela de resultados do RAG vetorial e do GraphRAG por tipo de pergunta, com custo e tempo.",
      },
      {
        id: "parecer",
        text: "Parecer de duas páginas dizendo em que casos o grafo valeu o esforço neste domínio e em quais não valeu.",
      },
    ],
    proves:
      "Que você modela conhecimento, mede a qualidade do que foi extraído e escolhe entre grafo e vetor por evidência, não por moda.",
    stretchGoals: [
      "Permitir que o modelo gere consultas Cypher somente de leitura, com validação e limite, e medir os acertos.",
      "Atualização incremental: incluir textos novos sem reconstruir tudo.",
      "Reproduzir o experimento com a biblioteca GraphRAG da Microsoft, que hoje recebe só correções, e comparar com a sua versão.",
    ],
    safety:
      "Um grafo sobre pessoas reais revela ligações que não aparecem em cada texto isolado. Prefira domínio sem dado pessoal ou use entidades fictícias, e dê ao banco um usuário só de leitura para consultas geradas pelo modelo.",
  }),

  defineProject("ia-p07-agente-com-mcp", {
    summary:
      "Um agente que resolve uma tarefa de vários passos usando um servidor MCP escrito por você, com ferramentas bem descritas, permissões mínimas, aprovação humana nas ações que alteram algo e testes que tentam enganá-lo.",
    extraTopicIds: ["ia-tool-use", "ia-agent-sdk-e-multiagentes", "ia-evals"],
    components: [
      "SDK oficial do MCP em Python ou TypeScript",
      "Um sistema de verdade ou fictício para expor (agenda, estoque, chamados), com banco local",
      "Um cliente MCP: Claude Code, Claude no computador ou o seu próprio laço de agente",
      "Inspetor oficial do MCP para testar o servidor sem modelo",
      "Conjunto de 25 tarefas com o estado final esperado, incluindo 5 ataques",
    ],
    withoutHardware:
      "Tudo roda localmente. O servidor MCP e a maior parte dos testes não precisam de modelo: o inspetor chama as ferramentas direto. Para o agente, use a API do Claude, que é paga por uso, um cliente que você já assina ou um modelo local com suporte a ferramentas.",
    architecture: [
      "Servidor MCP com poucas ferramentas de propósito claro, entradas validadas, erros que explicam como corrigir e respostas curtas com só o que o agente precisa.",
      "Separação entre leitura e alteração: ferramentas que alteram mostram uma pré-visualização e só executam com aprovação conferida no servidor, por um canal que o modelo não controla. Não dependa do cliente para isso: no modo automático ele pode chamar a ferramenta sem perguntar; no Claude Code, some uma regra `ask`.",
      "Identidade e autorização resolvidas no servidor a partir da credencial, nunca de argumento enviado pelo modelo.",
      "Laço do agente com limite de voltas, de tempo e de gasto, condição de parada e encaminhamento a uma pessoa.",
      "Registro de cada chamada (quem, o quê, argumentos mascarados, resultado) e avaliação pelo estado final do sistema, não pelo texto de despedida do agente.",
    ],
    deliverables: [
      {
        id: "servidor-mcp",
        text: "Servidor MCP com testes automatizados e instruções para conectar a um cliente.",
      },
      {
        id: "matriz-de-permissoes",
        text: "Matriz com cada ferramenta, o que lê, o que altera, quem pode usar, onde uma pessoa aprova e o que garante essa aprovação quando o cliente está no modo automático.",
      },
      {
        id: "avaliacao-de-tarefas",
        text: "Resultado das 25 tarefas verificado no estado do banco, com número de voltas e custo por tarefa.",
      },
      {
        id: "testes-de-ataque",
        text: "Relatório de 5 tentativas de ataque (injeção em dado lido, acesso a recurso de outro usuário, ação sem aprovação) com o que barrou cada uma.",
      },
      {
        id: "demonstracao",
        text: "Vídeo curto ou transcrição mostrando uma tarefa completa, uma aprovação e uma recusa.",
      },
    ],
    proves:
      "Que você projeta agentes com ferramentas seguras, põe o controle no código e avalia pelo resultado no sistema.",
    stretchGoals: [
      "Expor o servidor por HTTP com autorização conforme a especificação do MCP.",
      "Dividir o trabalho entre um agente que planeja e outro que executa, e medir se melhorou.",
      "Retomar uma tarefa interrompida a partir de um arquivo de progresso.",
    ],
    safety:
      "Rode contra dados fictícios. Uma credencial com escopo mínimo por ferramenta, nada de acesso administrativo, e assuma que qualquer texto lido pelo agente pode conter instrução hostil.",
  }),

  defineProject("ia-p08-assistente-em-producao", {
    summary:
      "Um assistente completo para usuários reais ou simulados, com avaliação antes de cada versão, custo e latência acompanhados, defesas testadas, observabilidade e um plano para quando o modelo falhar ou mudar.",
    extraTopicIds: [
      "ia-seguranca-de-llms",
      "ia-custo-latencia-e-limites",
      "ia-portfolio-de-ia",
      "ia-privacidade-etica-e-lgpd",
    ],
    components: [
      "Uma aplicação das fases anteriores (RAG, extrator ou agente) como ponto de partida",
      "Conjunto de avaliação com pelo menos 100 casos e uma parte reservada",
      "Rastreamento de chamadas com OpenTelemetry e uma ferramenta como Langfuse ou MLflow",
      "CI que roda testes e um subconjunto da avaliação",
      "Hospedagem simples em contêiner, com segredo fora da imagem",
    ],
    withoutHardware:
      "Dá para fazer com tudo local em contêineres: aplicação, banco e painel de rastreamento. A API é paga por uso, então defina teto de gasto no Console e rode a avaliação completa só em marcos. Sem crédito, mantenha um cliente falso para o CI e use um modelo local na demonstração. Usuários podem ser simulados por um roteiro ou por colegas.",
    architecture: [
      "Camada própria de acesso ao modelo com nome do modelo em configuração, tempo limite, nova tentativa, teto de gasto e um caminho alternativo já testado.",
      "Prompts versionados no repositório; toda resposta registra a versão do prompt, do modelo e do índice.",
      "Avaliação em dois momentos: antes de publicar, com casos fixos e critério de bloqueio, e depois, com amostra de conversas reais revisada por uma pessoa.",
      "Defesas em camadas: autenticação, limite por usuário, separação entre instrução e dado, permissão no código, filtro de saída e registro sem dado pessoal.",
      "Painel com qualidade, custo por tarefa concluída, latência em percentis, recusas e erros, com alerta ligado a um procedimento escrito.",
    ],
    deliverables: [
      {
        id: "sistema-no-ar",
        text: "Sistema acessível ou reproduzível com um comando, com documentação de arquitetura e decisões registradas.",
      },
      {
        id: "relatorio-de-evals",
        text: "Relatório de avaliação comparando duas versões, com intervalo de variação, casos que pioraram e a decisão de publicar ou não.",
      },
      {
        id: "painel-de-operacao",
        text: "Painel com custo, latência, qualidade e erros, e um exemplo de investigação de ponta a ponta usando o rastreamento.",
      },
      {
        id: "relatorio-de-seguranca",
        text: "Relatório de testes de segurança com base na lista da OWASP para LLMs, com as falhas encontradas e corrigidas.",
      },
      {
        id: "ficha-lgpd",
        text: "Ficha de dados: o que é coletado, finalidade, base legal, retenção, fornecedores envolvidos e como atender um pedido do titular.",
      },
      {
        id: "plano-de-troca",
        text: "Plano de troca de modelo e de incidente, exercitado uma vez: o que foi testado, quanto levou e o que falhou.",
      },
    ],
    proves:
      "Que você leva IA além da demonstração: decide com avaliação, controla custo, responde por segurança e privacidade e mantém o sistema funcionando quando algo muda.",
    stretchGoals: [
      "Publicação gradual com comparação entre versões em tráfego real ou simulado.",
      "Juiz automático calibrado contra 50 avaliações humanas, com a concordância medida.",
      "Estudo de caso público com problema, decisões, números medidos por você e limitações.",
    ],
    safety:
      "Avise o usuário de que fala com uma IA, ofereça um caminho até uma pessoa, não use o sistema para decisão de saúde, crédito ou direito sem revisão humana e tenha um botão para desligar a funcionalidade.",
  }),
];
