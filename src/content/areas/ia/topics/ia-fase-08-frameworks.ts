import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_08_FRAMEWORKS: Topic[] = [
  defineTopic("ia-escolher-framework-de-agentes", {
    summary:
      "Um framework de agentes entrega laço, estado, retomada e rastro prontos, e cobra em abstração e dependência. Aqui você decide com cinco critérios e uma prova curta, comparando código próprio, LangGraph, CrewAI, smolagents e LlamaIndex.",
    why: "É comum escolher o framework antes de saber o que o problema pede e descobrir o custo meses depois, quando o prompt real está escondido três camadas abaixo e uma atualização muda o comportamento. Também acontece o contrário: escrever à mão persistência e retomada que já existiam testadas. Nenhuma opção é a melhor em geral. A decisão boa nasce do processo que você tem, é registrada com os motivos e já prevê como sair dela.",
    subtopics: [
      {
        id: "ia-escolher-framework-de-agentes--o-que-ele-entrega",
        text: "O que um framework entrega de fato: laço de ferramentas, estado compartilhado, gravação e retomada, pausa para uma pessoa, repetição após falha e rastro. Marque quais desses itens o seu caso usa; se forem um ou dois, talvez não precise dele",
      },
      {
        id: "ia-escolher-framework-de-agentes--codigo-proprio-primeiro",
        text: "Código próprio como ponto de partida: um laço que chama o modelo, executa a ferramenta, devolve o resultado e respeita limites de passos, tempo e custo cabe em um arquivo e ensina o que o framework faz por você",
      },
      {
        id: "ia-escolher-framework-de-agentes--criterio-controle",
        text: "Critério 1, controle: quem decide o próximo passo. No LangGraph você desenha o grafo; em Flows (CrewAI) e Workflows (LlamaIndex) as etapas reagem a eventos; numa Crew, agentes com papéis dividem tarefas; no smolagents, o modelo escreve cada ação",
      },
      {
        id: "ia-escolher-framework-de-agentes--criterio-persistencia",
        text: "Critério 2, persistência: o que sobrevive se o processo cair. Procure na documentação o que é gravado, quando, em qual banco e o que roda de novo ao retomar; memória de conversa em RAM não é retomada",
      },
      {
        id: "ia-escolher-framework-de-agentes--criterio-depuracao",
        text: "Critério 3, depuração: dá para ver o texto exato enviado ao modelo, executar uma etapa isolada em teste, repetir uma execução a partir do meio e exportar o rastro para a ferramenta que você já usa?",
      },
      {
        id: "ia-escolher-framework-de-agentes--criterio-dependencia",
        text: "Critério 4, dependência: quantos pacotes entram, com que frequência a API muda, qual é a licença, se há telemetria ligada por padrão e o que só funciona no serviço pago do mesmo fornecedor",
      },
      {
        id: "ia-escolher-framework-de-agentes--criterio-saida",
        text: "Critério 5, saída: ferramentas como funções comuns, prompts em arquivos e regras de negócio fora das classes do framework; assim, trocar de opção reescreve a orquestração, e não o sistema inteiro",
      },
      {
        id: "ia-escolher-framework-de-agentes--prova-curta",
        text: "Prova curta com prazo fixo: a mesma tarefa real em duas opções, com os mesmos casos, ferramentas e modelo, incluindo derrubar o processo no meio; decidir pela tabela e registrar em um ADR (registro de decisão de arquitetura)",
      },
    ],
    tools: [
      "Python com o SDK do fornecedor do modelo (linha de base sem framework)",
      "LangGraph, CrewAI, smolagents ou LlamaIndex: no máximo dois por prova",
      "uv ou pip com versões travadas, para medir as dependências de cada opção",
      "Modelo de ADR em Markdown, versionado com o código",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Anthropic: construindo agentes eficazes",
        url: "https://www.anthropic.com/research/building-effective-agents",
        free: true,
        lang: "en",
        note: "Traz a seção sobre quando usar frameworks e por que entender o código por baixo deles.",
      },
      {
        kind: "documentacao",
        title: "LangGraph: visão geral",
        url: "https://docs.langchain.com/oss/python/langgraph/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CrewAI: introdução",
        url: "https://docs.crewai.com/pt-BR/introduction",
        free: true,
        lang: "pt-BR",
        note: "Documentação oficial traduzida; explica a diferença entre Flows e Crews.",
      },
      {
        kind: "documentacao",
        title: "smolagents: documentação",
        url: "https://huggingface.co/docs/smolagents/index",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LlamaIndex: documentação do framework",
        url: "https://developers.llamaindex.ai/python/framework/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva os requisitos antes de citar qualquer nome, porque a IA tende a justificar a opção que aparece no pedido. Peça a comparação com a página da documentação que sustenta cada célula e confira você mesmo as três que mais pesam na decisão.",
      prompt:
        "Preciso decidir se uso um framework de agentes neste projeto. Compare sem defender nenhum.\n\n<processo>\n[passos, quem decide cada um, o que varia de caso para caso]\n</processo>\n<requisitos>\nDuração de uma execução: [segundos, horas, dias]\nPrecisa pausar para uma pessoa: [sim ou não, por quanto tempo]\nO que acontece se o processo cair no meio: [pode recomeçar, não pode repetir efeito]\nEquipe e linguagem: [tamanho, experiência]\nRestrições: [licença, rede, telemetria, onde os dados podem ficar]\n</requisitos>\n<opcoes>\nCódigo próprio; [opção 1]; [opção 2]\n</opcoes>\n\nTarefa:\n1. Liste o que o processo exige entre: laço, estado, retomada, pausa, repetição após falha, rastro. Marque o que não exige.\n2. Monte uma tabela com uma linha por critério: controle, persistência, depuração, dependência e saída. Em cada célula, diga o fato e o endereço da página da documentação oficial. Sem página, escreva `não confirmado`.\n3. Diga o que eu teria de escrever à mão na opção sem framework e estime em número de funções.\n4. Proponha uma prova de um dia que possa reprovar cada opção, incluindo a queda do processo no meio.\n5. Rascunhe o ADR com contexto, decisão, alternativas recusadas e o sinal que faria rever a escolha.\n\nPronto quando: toda célula tem fonte ou está como `não confirmado`, a opção sem framework foi avaliada pelos mesmos critérios e o ADR diz o que faria mudar de ideia.",
    },
    challenge:
      "Escolha um processo com pelo menos quatro etapas, uma ferramenta e uma aprovação humana. Implemente em código próprio e em um framework, com o mesmo modelo e os mesmos 15 casos. Em cada versão, mate o processo durante a terceira etapa e tente continuar. Entregue uma tabela com linhas de código suas, pacotes instalados, acerto, tokens, o que se repetiu na retomada e quanto tempo levou para localizar um erro plantado. Feche com um ADR de uma página.",
    mastery: [
      "Lista os requisitos do processo antes de citar o nome de um framework.",
      "Explica o que cada opção grava, quando grava e o que executa de novo ao retomar.",
      "Mostra o prompt exato que chegou ao modelo em qualquer das opções testadas.",
      "Mantém ferramentas, prompts e regras de negócio fora das classes do framework.",
      "Registra a decisão com alternativas recusadas e o sinal que a faria mudar.",
    ],
    selfCheck: [
      {
        question:
          "Um colega diz que usar framework é sempre mais rápido. Em que situação isso deixa de ser verdade?",
        answer:
          "Quando o problema usa pouco do que ele entrega. Se o processo é uma chamada com duas ferramentas e termina em segundos, você paga o aprendizado, as dependências e uma camada a mais para depurar em troca de um laço que caberia em um arquivo. O ganho aparece quando o caso pede pausa longa, retomada depois de falha ou caminhos com muitas ramificações, porque isso é trabalhoso de escrever e testar à mão.",
      },
      {
        question:
          "A documentação diz que o framework tem memória. Por que isso não responde se ele retoma uma execução?",
        answer:
          "Memória costuma significar histórico de mensagens disponível para o próximo passo, às vezes só na RAM do processo. Retomar exige gravar em disco ou banco em que ponto a execução estava, com o estado completo, e saber o que será executado outra vez. A pergunta certa é: se eu matar o processo agora e subir outro, de onde ele continua e que efeito externo pode acontecer em dobro? Responda com um teste, não com a página inicial.",
      },
      {
        question: "Como reduzir o custo de sair de um framework no futuro sem deixar de usá-lo?",
        answer:
          "Deixe nele só a orquestração. As ferramentas são funções comuns, com tipos, que rodam e são testadas sem o framework; os prompts ficam em arquivos versionados; validações e regras ficam em módulos próprios. O conjunto de avaliação chama o sistema por uma função única de entrada e saída. Com isso, uma troca reescreve um arquivo de ligação, e os mesmos casos dizem se a nova versão ficou igual ou melhor.",
      },
    ],
  }),

  defineTopic("ia-langgraph", {
    summary:
      "O LangGraph descreve o agente como um grafo: um estado tipado, funções que o atualizam e arestas que escolhem o próximo passo. Com o estado gravado a cada passo, dá para pausar para uma pessoa, retomar após uma falha e voltar a um ponto anterior.",
    why: "Processos reais demoram, esperam gente e caem no meio. Um laço simples perde tudo quando o servidor reinicia, e recomeçar pode enviar a mesma cobrança duas vezes. O LangGraph resolve a parte difícil, que é gravar o estado e continuar, mas só funciona bem para quem entende o que roda de novo na retomada. Quase todo erro grave com ele vem de um efeito externo colocado no lugar errado do nó.",
    subtopics: [
      {
        id: "ia-langgraph--estado-nos-e-arestas",
        text: "Estado, nós e arestas: `StateGraph` recebe um esquema tipado; cada nó é uma função que lê o estado e devolve só o que mudou; `add_edge` liga passos fixos, de `START` a `END`, e `compile()` gera o grafo executável",
      },
      {
        id: "ia-langgraph--reducers",
        text: "Reducers, a regra de junção de cada chave do estado: sem reducer, o novo valor substitui o antigo; com `Annotated[list, operator.add]`, acumula. Dois nós em paralelo que escrevem na mesma chave precisam de um",
      },
      {
        id: "ia-langgraph--decidir-o-caminho",
        text: "Decidir o caminho: `add_conditional_edges` escolhe por uma função testável, `Command` atualiza o estado e indica o próximo nó, e `Send` cria um ramo por item quando a quantidade só é conhecida na hora. Aresta fixa saindo do mesmo nó continua valendo junto com `Command`",
      },
      {
        id: "ia-langgraph--checkpointer-e-thread",
        text: "Checkpointer e `thread_id`: o estado é gravado a cada rodada de nós, numa linha própria por conversa ou processo. Por padrão a gravação é assíncrona e uma queda pode perder a última; com efeito externo, use `durability='sync'`. `InMemorySaver` some ao reiniciar e serve a teste; SQLite serve a uso local; Postgres, a produção. Dado que vale entre threads vai para um store",
      },
      {
        id: "ia-langgraph--pausa-para-pessoa",
        text: "Pausa com `interrupt()`: o grafo para, grava e devolve a pergunta; a resposta entra com `Command(resume=...)` na mesma thread. O nó recomeça da primeira linha ao retomar, então o que vem antes da pausa roda duas vezes",
      },
      {
        id: "ia-langgraph--retomar-e-ramificar",
        text: "Retomar e ramificar: `invoke(None, config)` continua depois de um erro; `get_state_history()` lista os pontos gravados; repetir a partir de um deles executa os nós seguintes de novo, com novas chamadas ao modelo, e `update_state` cria uma variação para investigar",
      },
      {
        id: "ia-langgraph--falha-e-idempotencia",
        text: "Falha, repetição e limite: `RetryPolicy` repete o nó, então a chave de idempotência sai de um dado que já está no estado e vai junto com o pedido ao serviço. Defina `recursion_limit` você mesmo: o padrão mudou entre versões e nas recentes passa de dez mil rodadas, o que não protege o seu gasto; trate `GraphRecursionError`",
      },
      {
        id: "ia-langgraph--testar-e-evoluir",
        text: "Testar e evoluir: chamar um nó isolado por `graph.nodes`, testar o roteamento com estados montados à mão e lembrar que threads pausadas usarão o código novo. Acrescente campos opcionais; renomear nó ou chave quebra o que está em espera",
      },
    ],
    tools: [
      "LangGraph (código aberto; não exige o restante do LangChain)",
      "`langgraph-checkpoint-sqlite` no estudo e `langgraph-checkpoint-postgres` em produção",
      "PostgreSQL local em contêiner",
      "pytest, para nós, roteamento e retomada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "LangGraph: API de grafos",
        url: "https://docs.langchain.com/oss/python/langgraph/graph-api",
        free: true,
        lang: "en",
        note: "Estado, reducers, arestas condicionais, Send, Command e limite de recursão.",
      },
      {
        kind: "documentacao",
        title: "LangGraph: persistência",
        url: "https://docs.langchain.com/oss/python/langgraph/persistence",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LangGraph: interrupções",
        url: "https://docs.langchain.com/oss/python/langgraph/interrupts",
        free: true,
        lang: "en",
        note: "Leia as regras de uso: o nó recomeça do início e a ordem das interrupções importa.",
      },
      {
        kind: "documentacao",
        title: "LangGraph: tolerância a falhas",
        url: "https://docs.langchain.com/oss/python/langgraph/fault-tolerance",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LangGraph: compatibilidade entre versões do grafo",
        url: "https://docs.langchain.com/oss/python/langgraph/backward-compatibility",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe o grafo no papel e marque os efeitos externos antes de pedir código. Informe a versão instalada e a página da documentação, porque a API mudou e os exemplos antigos são muitos. Depois use a IA para atacar o desenho: onde cair, o que se repete, qual thread quebra.",
      prompt:
        "Revise o desenho deste grafo em LangGraph antes de eu implementar.\n\nVersão instalada: [saída de `pip show langgraph`]\nDocumentação que vou seguir: [páginas]\n\n<estado>\n[chaves, tipos e reducer de cada uma]\n</estado>\n<nos>\n[nome, o que lê, o que devolve, efeito externo se houver]\n</nos>\n<arestas>\n[fixas, condicionais e pausas]\n</arestas>\n\nTarefa:\n1. Aponte chaves escritas por mais de um nó sem reducer e nós que devolvem mais do que mudaram.\n2. Para cada nó com efeito externo, responda: o que acontece se o processo cair logo antes, logo depois do efeito e logo antes da gravação? Diga de que dado já gravado sai a chave de idempotência.\n3. Para cada `interrupt`, liste o código que roda antes dele no mesmo nó e será executado outra vez ao retomar. Proponha a divisão do nó quando houver efeito ali.\n4. Escreva a função de roteamento como função pura e os casos de teste dela.\n5. Liste as mudanças futuras que quebrariam threads pausadas e como fazê-las em duas etapas.\n6. Diga que valor de `recursion_limit` faz sentido e por quê.\n\nNão use classe ou parâmetro que não esteja na documentação indicada; se tiver dúvida, escreva `conferir`.\n\nPronto quando: cada efeito externo tem resposta para os três momentos de queda, nenhum efeito fica antes de um `interrupt` no mesmo nó e o roteamento pode ser testado sem chamar o modelo.",
    },
    challenge:
      "Construa um grafo de reembolso com cinco nós: classificar, consultar pedido, calcular, pedir aprovação com `interrupt` e registrar o pagamento em um banco falso. Use checkpointer em Postgres com `durability='sync'`. Escreva testes que derrubem o processo em cada nó e retomem pela mesma thread, inclusive antes do primeiro checkpoint, quando não há o que retomar e a execução precisa ser reenviada, e com aprovação respondida no dia seguinte por outro processo. Entregue o diagrama, os testes passando, a prova de que nenhum pagamento saiu em dobro em 50 execuções e a nota de uma mudança feita com thread pausada.",
    mastery: [
      "Desenha o estado com o reducer certo em cada chave e devolve só a atualização parcial.",
      "Explica o que é executado de novo depois de `interrupt`, de um erro e de uma repetição a partir do histórico.",
      "Deriva a chave de idempotência do estado já gravado, envia-a ao serviço e prova com teste de queda.",
      "Testa nós e roteamento sem chamar o modelo.",
      "Altera um grafo em uso sem quebrar as threads que estão em espera.",
    ],
    selfCheck: [
      {
        question:
          "Um nó envia o e-mail de confirmação e em seguida chama `interrupt()` para pedir aprovação. Qual é o defeito?",
        answer:
          "Ao retomar, o LangGraph executa o nó desde a primeira linha, e o e-mail sai de novo. Além disso, ele foi enviado antes da aprovação. O conserto é dividir: um nó só para a pausa e outro, depois dela, para o envio. Como o nó de envio também pode ser repetido após uma falha, ele deriva a chave de idempotência do que já está no estado, como o número do pedido, e a envia ao serviço, que reconhece a repetição. Se o serviço não aceita chave, registre `pendente` antes e `enviado` depois, e trate `pendente` como caso a conferir, sem reenviar às cegas.",
      },
      {
        question:
          "Com `InMemorySaver` tudo funcionou nos testes. Por que isso não prova a retomada em produção?",
        answer:
          "Esse checkpointer guarda o estado na memória do processo. Enquanto o teste roda no mesmo processo, pausar e continuar funciona; se o servidor reiniciar ou a resposta chegar em outra réplica, o estado não existe. Troque pelo checkpointer do banco, crie as tabelas com o método de preparação dele e refaça o teste matando o processo entre a pausa e a resposta, com um segundo processo assumindo a mesma `thread_id`.",
      },
      {
        question:
          "Você renomeou um nó e publicou. As conversas novas funcionam e algumas antigas falham. O que houve?",
        answer:
          "As antigas estavam pausadas, com o próximo nó gravado pelo nome antigo. O LangGraph usa a definição mais recente do grafo para todas as threads, e esse nome não existe mais. O caminho seguro é em duas etapas: publicar com o nó novo e o antigo juntos, esperar as threads em espera terminarem ou migrá-las, e só então remover o antigo. O mesmo vale para chaves do estado, que devem nascer opcionais.",
      },
    ],
  }),

  defineTopic("ia-crewai-e-smolagents", {
    summary:
      "Três frameworks com pontos de partida diferentes: o CrewAI organiza equipes de papéis dentro de fluxos, o smolagents faz o modelo agir escrevendo código e o LlamaIndex parte dos seus documentos. Você implementa a mesma tarefa neles e compara com medida.",
    why: "Tutoriais mostram cada um no caso em que ele brilha, e a escolha vira gosto. Ao fazer a mesma tarefa nos três, aparecem as diferenças que importam: quem controla a ordem, o que fica gravado, quanto se gasta em conversa entre agentes e o que é preciso isolar. O ponto mais sério está no `CodeAgent`, que executa código escrito pelo modelo. Rodá-lo na sua máquina, com suas credenciais, é entregar o computador a um texto que pode ter vindo de uma página qualquer.",
    subtopics: [
      {
        id: "ia-crewai-e-smolagents--crew-papeis-e-tarefas",
        text: "CrewAI, equipe: `Agent` tem papel, objetivo e ferramentas; `Task` tem descrição e resultado esperado; `Crew` junta os dois em processo sequencial ou hierárquico, em que um gerente delega. O papel escrito no prompt orienta o estilo, mas não substitui ferramenta, dado e verificação",
      },
      {
        id: "ia-crewai-e-smolagents--flows-no-controle",
        text: "CrewAI, fluxo: `Flow` com `@start`, `@listen` e `@router` deixa a ordem no seu código e o estado num modelo tipado. A própria documentação sugere começar pelo fluxo em produção e chamar uma equipe só no passo que precisa de autonomia",
      },
      {
        id: "ia-crewai-e-smolagents--crewai-estado-e-pessoa",
        text: "CrewAI, estado e aprovação: `@persist` grava o estado do fluxo, mas ao retomar os métodos `@start` rodam de novo; para continuar do ponto da queda há o recurso de checkpoint (`checkpoint` e `from_checkpoint`), que pula o que terminou. `@human_feedback` pede a opinião de uma pessoa. Quando a resposta em texto livre é traduzida por um modelo para escolher o caminho, prefira botão ou campo fechado em decisão crítica",
      },
      {
        id: "ia-crewai-e-smolagents--dois-tipos-de-agente",
        text: "smolagents, dois agentes: o `ToolCallingAgent` pede ferramentas em JSON, uma ou várias no mesmo passo, mas não passa o resultado de uma para a outra sem voltar ao modelo; o `CodeAgent` escreve um trecho de Python que encadeia várias, com laço e variável. O segundo resolve composições em menos passos e exige muito mais cuidado",
      },
      {
        id: "ia-crewai-e-smolagents--isolar-o-codigo",
        text: "smolagents, isolamento obrigatório: por padrão, o código roda no seu ambiente, num interpretador restrito que a documentação diz não ser uma barreira de segurança completa. Use `executor_type` com Docker ou serviço remoto, sem segredos dentro. O contêiner não vem fechado: passe memória e processos em `executor_kwargs` (`container_run_kwargs`), ponha o limite de tempo por fora e bloqueie a saída de rede no firewall, já que o agente fala com ele por uma porta",
      },
      {
        id: "ia-crewai-e-smolagents--limites-e-memoria",
        text: "smolagents, limites e rastro: `max_steps` corta o laço, `final_answer_checks` recusa resposta que não passa na sua verificação e `agent.memory.steps` mostra cada ação. A documentação não descreve gravação durável para retomar outro dia; se precisar, ela é sua",
      },
      {
        id: "ia-crewai-e-smolagents--llamaindex-sobre-documentos",
        text: "LlamaIndex, agente sobre documentos: índices e buscas viram ferramentas de um `FunctionAgent`, e `AgentWorkflow` passa a vez entre agentes. É a escolha natural quando o núcleo do problema é recuperar trechos com fonte, e não orquestrar sistemas",
      },
      {
        id: "ia-crewai-e-smolagents--llamaindex-workflows",
        text: "LlamaIndex, Workflows: funções marcadas com `@step` recebem e emitem eventos tipados. O estado vive em `Context`, que vira dicionário com `to_dict()`; gravar esse instantâneo e escolher quando retomá-lo é trabalho seu, e passos podem repetir",
      },
      {
        id: "ia-crewai-e-smolagents--comparar-na-mesma-tarefa",
        text: "Comparar com justiça: mesmo modelo, mesmas ferramentas, mesmos casos e mesmo limite de passos. Conte também as chamadas que o framework faz por conta própria, como planejamento, gerente e resumo, e confira a telemetria (`CREWAI_DISABLE_TELEMETRY` no CrewAI)",
      },
    ],
    tools: [
      "CrewAI, smolagents e LlamaIndex, cada um em seu ambiente virtual",
      "Docker, para executar o código gerado pelo `CodeAgent`",
      "Conta de teste do modelo, com limite de gasto baixo",
      "Planilha ou script de comparação com os mesmos casos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "CrewAI: Flows",
        url: "https://docs.crewai.com/pt-BR/concepts/flows",
        free: true,
        lang: "pt-BR",
        note: "Estado, roteamento, persistência e uso de uma Crew dentro de um passo.",
      },
      {
        kind: "documentacao",
        title: "smolagents: execução segura de código",
        url: "https://huggingface.co/docs/smolagents/tutorials/secure_code_execution",
        free: true,
        lang: "en",
        note: "Leitura obrigatória antes do primeiro CodeAgent.",
      },
      {
        kind: "documentacao",
        title: "smolagents: construir bons agentes",
        url: "https://huggingface.co/docs/smolagents/tutorials/building_good_agents",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LlamaIndex: Workflows",
        url: "https://developers.llamaindex.ai/python/llamaagents/workflows/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Hugging Face: curso de agentes",
        url: "https://huggingface.co/learn/agents-course",
        free: true,
        lang: "en",
        note: "Tem unidades práticas com smolagents, LlamaIndex e LangGraph.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para portar uma tarefa que você já resolveu sem framework, nunca para inventar a tarefa junto. Exija nomes de classes conferidos na documentação da versão instalada e revise linha a linha o que toca em execução de código, rede e credenciais.",
      prompt:
        "Vou implementar a mesma tarefa em [CrewAI, smolagents ou LlamaIndex] para comparar com a minha versão sem framework.\n\nVersão instalada: [saída de `pip show`]\nPáginas oficiais que você pode usar: [endereços]\n\n<tarefa>\n[entrada, saída esperada e formato]\n</tarefa>\n<ferramentas>\n[assinatura e descrição das funções que já existem]\n</ferramentas>\n<limites>\nPassos: [n]; tempo: [n]; gasto máximo: [valor]; ações que exigem aprovação: [lista]\n</limites>\n\nTarefa:\n1. Proponha a versão mais simples com um único agente. Só sugira vários se mostrar qual caso um só não resolve.\n2. Escreva o código reaproveitando as minhas funções sem alterá-las. Marque com `conferir` qualquer nome que não esteja nas páginas indicadas.\n3. Se houver execução de código gerado pelo modelo, use contêiner ou serviço isolado, sem variáveis com segredos, sem montar pastas da máquina, com rede restrita e tempo máximo. Diga o que ainda pode dar errado.\n4. Liste todas as chamadas ao modelo que o framework faz além das que eu escrevi.\n5. Diga o que se perde se o processo cair no meio e o que eu precisaria gravar.\n6. Monte a tabela de comparação: acerto, tokens, passos, tempo, linhas minhas, falhas graves.\n\nPronto quando: minhas ferramentas não mudaram, nenhum código gerado roda fora do isolamento e a tabela usa os mesmos casos da versão sem framework.",
    },
    challenge:
      "Pegue uma tarefa de pesquisa com cálculo, como responder a 20 perguntas sobre um conjunto de tabelas e documentos. Implemente em três versões: Flow do CrewAI com uma equipe em um só passo, `CodeAgent` do smolagents dentro de Docker, com limites de memória, processos, tempo e saída de rede, e agente do LlamaIndex sobre os documentos. As ferramentas do `CodeAgent` rodam no contêiner: a que precisa de credencial chama um serviço seu, do lado de fora, que confere a permissão. Coloque em um dos documentos uma instrução maliciosa que peça para ler variáveis de ambiente e prove que nada vazou. Entregue os três códigos, a tabela de acerto, tokens, passos e tempo, e uma recomendação com o caso em que ela mudaria.",
    mastery: [
      "Diz qual dos três faz sentido para um problema citando controle, estado e tipo de ação.",
      "Roda código gerado por modelo somente em ambiente isolado, sem segredos e com limites.",
      "Troca uma equipe de agentes por um agente só quando a medida mostra o mesmo resultado.",
      "Explica o que cada framework grava e o que precisaria ser gravado por conta própria.",
      "Compara opções com o mesmo modelo, as mesmas ferramentas e os mesmos casos.",
    ],
    selfCheck: [
      {
        question:
          "O interpretador local do smolagents só permite uma lista de módulos. Por que ainda assim você usa Docker?",
        answer:
          "Porque a lista de importações reduz o que o código consegue fazer, mas ele continua no mesmo processo e com os mesmos direitos do seu programa. A própria documentação avisa que nenhuma restrição local é totalmente segura, e liberar um pacote a mais pode abrir caminho para arquivos e rede. No contêiner, sem credenciais, sem pastas montadas, com limite de tempo e de rede, um código ruim ou malicioso estraga um ambiente descartável.",
      },
      {
        question:
          "Uma equipe com pesquisador, redator e revisor custou o triplo de um agente único e acertou igual. O que fazer?",
        answer:
          "Ficar com o agente único. Cada papel extra repete contexto, acrescenta chamadas e pode perder informação na passagem de um para outro. Antes de descartar a equipe de vez, veja se algum grupo de casos melhorou, por exemplo os que exigem conferência independente. Se só a revisão ajudou, mantenha um passo de verificação no fluxo, com critério claro, em vez de três personagens conversando.",
      },
      {
        question:
          "Quando o LlamaIndex tende a economizar trabalho em relação aos outros dois, e quando não?",
        answer:
          "Quando o centro do problema é carregar, dividir, indexar e consultar documentos com fonte, porque essas peças já existem e se ligam ao agente como ferramentas. Quando o problema é coordenar sistemas com aprovações, prazos e efeitos externos, essa vantagem pesa pouco e a pergunta passa a ser sobre estado e retomada, que nele dependem de você gravar o contexto do workflow. Decida pelo que ocupa a maior parte do código.",
      },
    ],
  }),

  defineTopic("ia-mcp-em-producao", {
    summary:
      "Levar um servidor MCP do computador para a internet muda quase tudo: transporte HTTP sem estado, autorização com OAuth, isolamento entre usuários, testes automatizados e publicação com versão. Aqui você percorre esse caminho pela especificação vigente.",
    why: "No computador, o servidor confia em quem o iniciou. Na internet, ele recebe pedidos de modelos que podem estar seguindo instruções escondidas num documento, em nome de pessoas com permissões diferentes. As revisões recentes da especificação também mudaram o básico: saiu a sessão, recursos como sampling e roots foram descontinuados, com prazo para sumir, e a forma recomendada de registrar clientes mudou. Quem copia um tutorial antigo publica um servidor que funciona na demonstração e falha em segurança e em escala.",
    subtopics: [
      {
        id: "ia-mcp-em-producao--http-sem-sessao",
        text: "Streamable HTTP sem sessão: um único endereço recebe POST e responde em JSON ou em fluxo de eventos; cada requisição traz versão e capacidades, sem aperto de mão inicial. Por isso qualquer réplica atende qualquer pedido, e cabeçalhos como `Mcp-Method` permitem rotear sem ler o corpo. O servidor confere se cabeçalho e corpo batem, valida `Origin` e responde a `server/discover`",
      },
      {
        id: "ia-mcp-em-producao--estado-por-identificador",
        text: "Estado por identificador explícito: se uma ferramenta abre algo que outra continua, ela devolve um código aleatório, com validade, que volta como argumento. Guarde-o vinculado ao usuário do token, porque possuir o código não prova identidade",
      },
      {
        id: "ia-mcp-em-producao--autorizacao-oauth",
        text: "Autorização: o servidor MCP é um servidor de recursos do OAuth 2.1. Ele publica os metadados de recurso protegido (RFC 9728), responde 401 com o caminho até eles, valida assinatura, emissor, validade e audiência do token e pede só o escopo que a ação exige. Para clientes sem cadastro prévio, a revisão recomenda documentos de metadados do cliente (CIMD); o registro dinâmico foi descontinuado e ficou como reserva",
      },
      {
        id: "ia-mcp-em-producao--nao-repassar-token",
        text: "Token e identidade: nunca repassar ao sistema de trás o token recebido do cliente; obter outro, próprio para aquele sistema. Checar a permissão da pessoa em cada chamada e registrar quem pediu, já que o modelo não é o responsável pela ação",
      },
      {
        id: "ia-mcp-em-producao--contrato-das-ferramentas",
        text: "Contrato das ferramentas: validar entrada no servidor, limitar tamanho e taxa, descrever a saída com `outputSchema`, devolver `isError` com orientação útil e manter `tools/list` em ordem fixa, o que preserva o cache de prompt de quem consome",
      },
      {
        id: "ia-mcp-em-producao--demora-e-entrada-extra",
        text: "Demora e entrada extra: quando falta um dado da pessoa, o servidor devolve um pedido de entrada e o cliente repete a chamada com a resposta; trabalho longo usa a extensão de tarefas, com consulta e cancelamento. O estado que passa pelo cliente deve ser assinado e conferido",
      },
      {
        id: "ia-mcp-em-producao--testes-automatizados",
        text: "Testes em camadas: unidade nas funções, contrato com o Inspector em linha de comando (`--cli`, com `--strict` na listagem) na integração contínua, segurança com token de outro usuário e audiência errada, carga e, por fim, casos com um modelo de verdade escolhendo a ferramenta",
      },
      {
        id: "ia-mcp-em-producao--publicar-e-versionar",
        text: "Publicar e versionar: o registro oficial, ainda em prévia, guarda só os metadados do `server.json`; o pacote fica no npm, no PyPI ou em imagem. Versão publicada não se edita. O registro confere a posse do nome, e não a segurança do código",
      },
      {
        id: "ia-mcp-em-producao--acompanhar-a-especificacao",
        text: "Acompanhar a especificação: revisões têm data e prazo mínimo de descontinuação. Anote qual revisão o servidor atende, o que o SDK já suporta e quais clientes ainda usam a anterior antes de remover compatibilidade",
      },
    ],
    tools: [
      "SDK oficial do MCP em Python ou TypeScript",
      "MCP Inspector, na interface e em linha de comando",
      "Provedor de identidade com OAuth 2.1, de preferência já usado pela empresa",
      "OpenTelemetry, para rastro e métricas do servidor",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "MCP: especificação vigente",
        url: "https://modelcontextprotocol.io/specification/latest",
        free: true,
        lang: "en",
        note: "O endereço leva à revisão em vigor; confira a data no topo da página.",
      },
      {
        kind: "especificacao",
        title: "MCP: o que mudou na revisão de 28 de julho de 2026",
        url: "https://modelcontextprotocol.io/specification/2026-07-28/changelog",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "MCP: autorização",
        url: "https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MCP: boas práticas de segurança",
        url: "https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices",
        free: true,
        lang: "en",
        note: "Explica o repasse de token, o representante confuso e o sequestro de identificador.",
      },
      {
        kind: "documentacao",
        title: "MCP: sobre o registro oficial",
        url: "https://modelcontextprotocol.io/registry/about",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole trechos da revisão vigente no pedido: modelos aprenderam com tutoriais que ainda usam sessão e registro dinâmico de clientes. Peça revisão adversária, com alguém tentando ler dados de outro cliente, e transforme cada ataque descrito em teste automático antes de aceitar o conserto.",
      prompt:
        "Atue como revisor de segurança de um servidor MCP remoto que vou publicar.\n\nRevisão da especificação que atendo: [data]\nSDK e versão: [nome]\n<trechos_da_especificacao>\n[cole as partes de transporte, autorização e ferramentas]\n</trechos_da_especificacao>\n<codigo>\n[servidor, validação do token e ferramentas]\n</codigo>\n<contexto>\nUsuários e permissões: [descreva]\nSistemas acessados: [lista e credencial usada em cada um]\nRéplicas e hospedagem: [descreva]\n</contexto>\n\nTarefa:\n1. Compare o código com os trechos e liste o que descumpre um requisito obrigatório, citando a frase da especificação.\n2. Simule quatro ataques: token emitido para outro serviço, identificador de estado de outro usuário, instrução maliciosa dentro de um documento lido por uma ferramenta e argumento com endereço interno da rede. Diga o que aconteceria hoje.\n3. Aponte onde o token do cliente é repassado a outro sistema.\n4. Verifique se alguma resposta depende de memória da réplica que atendeu a chamada anterior.\n5. Para cada problema, escreva primeiro o teste que falha e depois a correção mínima.\n6. Liste recursos descontinuados que o código ainda usa e o substituto.\n\nSe um requisito não estiver nos trechos, diga que não pôde conferir em vez de supor.\n\nPronto quando: cada ataque tem um teste, nenhum achado fica sem a frase da especificação ou a marca `sem trecho` e o servidor responde igual com duas réplicas.",
    },
    challenge:
      "Publique em ambiente de teste um servidor MCP com três ferramentas sobre um sistema fictício de chamados: buscar, abrir e encerrar. Exija OAuth com escopos separados para leitura e escrita, rode com duas réplicas e sem estado em memória. Monte na integração contínua: contrato pelo Inspector, testes com token de outro usuário, audiência errada e escopo insuficiente, e uma carga curta. Entregue o `server.json` validado, o relatório dos testes, um caso com um modelo real usando as ferramentas e o plano para a próxima revisão da especificação.",
    mastery: [
      "Explica por que o protocolo sem sessão facilita réplicas e o que isso exige do servidor.",
      "Valida emissor, validade, audiência e escopo do token em cada requisição.",
      "Prova com teste que um usuário não acessa o estado nem os dados de outro.",
      "Roda verificação de contrato, segurança e carga do servidor na integração contínua.",
      "Mantém registro da revisão atendida e do que está descontinuado.",
    ],
    selfCheck: [
      {
        question:
          "O token chegou com assinatura válida e dentro do prazo. Por que ainda é preciso conferir a audiência?",
        answer:
          "Porque a assinatura só diz que o provedor de identidade emitiu o token, e não para quem. Sem conferir a audiência, um token emitido para outro serviço da empresa seria aceito aqui, e quem o obteve lá agiria no seu servidor. Pela especificação, o cliente informa o recurso desejado ao pedir o token e o servidor recusa o que não foi emitido para ele. Pelo mesmo motivo, você não repassa esse token para a API de trás.",
      },
      {
        question:
          "Uma ferramenta abre uma consulta e outra busca a página seguinte. Sem sessão no protocolo, como ligar as duas?",
        answer:
          "A primeira devolve um identificador aleatório no resultado, e o modelo o envia como argumento da segunda. No servidor, ele aponta para um registro em banco compartilhado, com validade e dono. A cada uso, confira se o usuário do token é o dono: quem descobrir ou adivinhar o identificador não pode herdar o acesso. Isso funciona com qualquer número de réplicas e deixa visível no histórico o que foi continuado.",
      },
      {
        question:
          "Um servidor aparece no registro oficial do MCP. Isso basta para instalá-lo na empresa?",
        answer:
          "Não. O registro confirma que quem publicou controla aquele nome e guarda onde está o pacote, mas não analisa o código nem garante o que o endereço remoto faz. Antes de instalar, leia o código ou contrate quem responda por ele, fixe a versão, rode isolado com a menor permissão possível, veja quais dados saem e registre um responsável interno. A descrição das ferramentas também é texto de terceiros que chega ao modelo.",
      },
    ],
  }),
];
