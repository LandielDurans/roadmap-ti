import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BE_FASE_07: Topic[] = [
  defineTopic("be-ia-no-fluxo-de-desenvolvimento", {
    summary:
      "Programar em Java com um agente como o Claude Code sem perder o controle: contexto que ele não consegue adivinhar, plano antes da mudança, testes como juiz, limites de permissão e revisão humana do diff.",
    why: "Um agente lê o projeto, edita arquivos e roda comandos, e por isso erra em escala maior que um autocompletar. Sem um critério executável de pronto, 'parece certo' é tudo o que ele tem, e a revisão vira loteria. Com teste, comando de verificação e limites configurados, o mesmo agente entrega mudanças pequenas que você consegue defender numa revisão de código.",
    subtopics: [
      {
        id: "be-ia-no-fluxo-de-desenvolvimento--pedido-especifico",
        text: "Pedido específico: arquivo, sintoma, restrição e o que significa pronto. 'Corrija o login' perde para 'o login falha depois que a sessão expira; veja `TokenService`, escreva um teste que reproduza e então corrija'",
      },
      {
        id: "be-ia-no-fluxo-de-desenvolvimento--claude-md-curto",
        text: "`CLAUDE.md` curto, só com o que não dá para descobrir lendo o código: comando de build e de um teste só (`./mvnw -Dtest=PedidoServiceTest test`), decisões do time e armadilhas; `/init` gera a primeira versão para você podar",
      },
      {
        id: "be-ia-no-fluxo-de-desenvolvimento--explorar-planejar-executar",
        text: "Explorar, planejar, executar: modo de plano (`Shift+Tab` ou `--permission-mode plan`) para ler e propor sem editar arquivo, revisar o plano, e só então autorizar em passos pequenos. Para algo vago, peça que ele entreviste você e escreva a especificação",
      },
      {
        id: "be-ia-no-fluxo-de-desenvolvimento--testes-como-juiz",
        text: "Testes como juiz: escrever ou revisar o teste antes, pedir que rode e mostre a saída, e desconfiar quando a mudança altera o próprio teste para ele passar",
      },
      {
        id: "be-ia-no-fluxo-de-desenvolvimento--permissoes-e-hooks",
        text: "Orientação × garantia: linha no `CLAUDE.md` o modelo costuma seguir; regra `deny`, hook e proteção de branch são aplicados pela ferramenta, cada um com o seu alcance. `Read(./.env)` negado vale para as ferramentas de arquivo e para comandos reconhecidos, como `cat`; um `grep -r` ou um script que abra o arquivo ainda lê o segredo. O sandbox reduz a brecha, mas não é fronteira de segurança: credencial real fica fora da pasta do projeto. Saiba também em que modo de permissão a sessão começou",
      },
      {
        id: "be-ia-no-fluxo-de-desenvolvimento--contexto-e-subagentes",
        text: "Gestão de contexto: sessão nova para assunto novo (`/clear`), `@arquivo` para apontar, subagente para busca longa ou para revisar com olhos limpos; conversa comprida e misturada piora a resposta",
      },
      {
        id: "be-ia-no-fluxo-de-desenvolvimento--revisao-do-diff",
        text: "Revisar como se fosse de um colega: ler o diff inteiro, rodar os testes você mesmo, conferir API e dependência na documentação oficial, checar concorrência, transação e segurança; `/code-review` ajuda, quem aprova é gente",
      },
      {
        id: "be-ia-no-fluxo-de-desenvolvimento--riscos-e-dados",
        text: "Riscos: API do Spring que não existe mais, dependência com nome inventado, segredo ou dado pessoal no contexto, código que você não sabe explicar; conheça a política de uso de dados do seu plano e a regra da empresa",
      },
    ],
    tools: [
      "Claude Code no terminal ou na IDE",
      "Git com commits pequenos e `git worktree` para trabalhos paralelos",
      "Maven Wrapper, JUnit e Testcontainers como verificação executável",
      "Plugin de inteligência de código para Java (`jdtls-lsp`)",
      "SpotBugs, Error Prone ou ArchUnit para o que a revisão deixa passar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude Code: visão geral",
        url: "https://code.claude.com/docs/pt/overview",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude Code: boas práticas",
        url: "https://code.claude.com/docs/en/best-practices",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude Code: memória e CLAUDE.md",
        url: "https://code.claude.com/docs/en/memory",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude Code: permissões (modos, regras e o que elas não cobrem)",
        url: "https://code.claude.com/docs/en/permissions",
        free: true,
        lang: "en",
        note: "Leia o aviso sobre `Read` e `Edit` no Bash.",
      },
      {
        kind: "documentacao",
        title: "Claude Code: uso de dados",
        url: "https://code.claude.com/docs/en/data-usage",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Divida o trabalho em três papéis: você define o problema e o critério de pronto, o agente explora e executa, o teste decide. Peça sempre a evidência (o comando rodado e a saída), nunca só a afirmação. Quando ele errar duas vezes no mesmo ponto, pare de insistir: comece uma sessão limpa com o que você aprendeu ou resolva à mão. E explique em voz alta o que foi feito antes de abrir o pull request.",
      prompt:
        "Contexto: projeto Java [versão] com Spring Boot [versão], build com `./mvnw`. Leia `@[caminho/da/Classe.java]` e os testes dela antes de propor qualquer coisa.\n\nProblema: [sintoma observado, com exemplo de entrada e saída]. Esperado: [comportamento correto].\n\nPasso 1, sem editar arquivos: explique a causa em até 8 linhas citando arquivo e linha, liste as opções de correção e recomende uma. Pare e espere minha aprovação.\n\nPasso 2, depois do meu ok: escreva um teste que falha pelo motivo certo, rode `./mvnw -Dtest=[NomeDoTeste] test` e mostre a falha.\n\nPasso 3: faça a menor mudança que resolve, rode os testes do módulo e mostre a saída.\n\nRegras: não altere testes existentes para fazê-los passar; não acrescente dependência; não mexa fora de [pacote]; se uma API do Spring não estiver no projeto, confirme na documentação da versão usada e informe a página; termine com uma lista do que não foi verificado.",
    },
    challenge:
      "Escolha um defeito real num projeto seu e resolva duas vezes, em ramos separados: uma sem IA e outra com o fluxo explorar, planejar, teste que falha, correção e revisão. Antes, escreva um `CLAUDE.md` de no máximo 30 linhas, uma regra `deny` para arquivos de segredo e uma lista de 10 pontos para revisar o diff. Teste a regra com um `.env` de valor falso, inclusive com `grep -r` e com um script, e anote o que ela não barrou. Entregue os dois diffs, o tempo de cada um, os erros que você pegou na revisão da versão com IA e o que você mudou no `CLAUDE.md` depois disso.",
    mastery: [
      "Escreve um pedido com sintoma, local, restrição e critério executável de pronto.",
      "Mantém um `CLAUDE.md` curto, move para hook ou regra `deny` o que não admite exceção e diz o que essa trava não cobre.",
      "Encontra pelo menos um erro real numa mudança gerada antes de ela chegar ao pull request.",
      "Explica cada linha que submete, tenha sido escrita por quem for.",
    ],
    selfCheck: [
      {
        question: "O agente respondeu 'todos os testes passam'. O que falta para eu aceitar?",
        answer:
          "Falta a evidência e a sua leitura. Peça o comando e a saída, ou rode você mesmo, porque ele pode ter executado só parte da suíte. Depois veja o que os testes cobrem: um teste novo que repete a implementação passa sem provar nada. Confira também se algum teste antigo foi alterado ou desativado. Por fim, leia o diff, já que legibilidade, segurança e concorrência raramente estão cobertas.",
      },
      {
        question:
          "Escrevi 'NUNCA edite a pasta de migrações' no `CLAUDE.md` e um dia ela foi editada. Por quê?",
        answer:
          "Porque o `CLAUDE.md` é instrução lida pelo modelo, que costuma obedecer, mas decide a cada passo. Uma regra que não admite exceção precisa ser aplicada pela ferramenta: um hook antes da edição que bloqueia o caminho, ou uma regra `deny`. As duas saídas cobrem as ferramentas de edição, não todo processo iniciado pelo Bash: um script que grave ali ainda passa. Por isso a revisão obrigatória daquela pasta, no servidor, fecha o que escapar. Reforçar com letras maiúsculas não transforma orientação em garantia.",
      },
      {
        question: "Quando é melhor não usar o agente?",
        answer:
          "Quando você ainda não sabe avaliar o resultado e o objetivo é aprender: escreva primeiro e peça revisão depois. Também quando a mudança é menor que o pedido necessário para descrevê-la, quando o contexto tem dado que a política não permite enviar e quando não há como verificar o efeito, como numa alteração irreversível em produção. Nesses casos ele pode explicar ou revisar, sem executar.",
      },
    ],
  }),

  defineTopic("be-fundamentos-de-llms", {
    summary:
      "O que um back-end precisa entender de modelos de linguagem (LLM, Large Language Model) para integrá-los bem: tokens, janela de contexto, geração probabilística, alucinação, latência, custo e escolha de modelo.",
    why: "Tratar um LLM como função comum leva a erros previsíveis: supor que ele responde igual duas vezes, que lembra da conversa anterior, que sabe o que aconteceu ontem ou que um texto confiante é verdadeiro. Entender o mecanismo muda o projeto: o que mandar no contexto, o que validar, quanto esperar e quando uma regra simples em Java resolve melhor.",
    subtopics: [
      {
        id: "be-fundamentos-de-llms--token-e-previsao",
        text: "Token e previsão: o modelo recebe uma sequência de tokens (pedaços de palavra) e gera o próximo, repetidamente; por que português, código e JSON gastam quantidades diferentes e por que ele tropeça ao contar letras",
      },
      {
        id: "be-fundamentos-de-llms--contexto-e-estado",
        text: "Janela de contexto e ausência de memória: a API não guarda a conversa por você, então cada chamada reenvia o histórico; contexto maior custa mais, demora mais e nem sempre melhora a resposta",
      },
      {
        id: "be-fundamentos-de-llms--treino-e-corte",
        text: "De onde vem o conhecimento: pré-treino, ajuste com preferência humana e data de corte; fato recente ou interno à empresa só entra pelo contexto (busca, ferramenta, documento)",
      },
      {
        id: "be-fundamentos-de-llms--alucinacao",
        text: "Alucinação: o objetivo do modelo é produzir texto plausível, e nada nele separa o que é sabido do que é inventado. Reduz-se com fonte no contexto, permissão para dizer 'não sei', citação e verificação por código",
      },
      {
        id: "be-fundamentos-de-llms--nao-determinismo",
        text: "Não determinismo: a mesma entrada pode gerar saídas diferentes, mesmo com amostragem no mínimo; teste por propriedade e por conjunto de casos, não por igualdade de texto. Modelos recentes trocam `temperature` por controle de esforço de raciocínio",
      },
      {
        id: "be-fundamentos-de-llms--latencia-e-custo",
        text: "Latência e custo: tempo até o primeiro token × tempo total, cobrança separada de entrada e saída, saída mais lenta que a leitura; por que pedir resposta curta é otimização de performance",
      },
      {
        id: "be-fundamentos-de-llms--prompt-como-contrato",
        text: "Prompt como contrato: papel, contexto delimitado, tarefa, critérios, exemplos e formato; separar instrução de dado e versionar o prompt junto com o código",
      },
      {
        id: "be-fundamentos-de-llms--escolha-do-modelo",
        text: "Escolher modelo por tarefa: famílias Opus, Sonnet e Haiku trocam capacidade por velocidade e custo; medir no seu conjunto de casos, guardar o id em configuração e consultar a página oficial de modelos",
      },
    ],
    tools: [
      "Console do provedor para testar prompts",
      "Contagem de tokens pela API",
      "Hugging Face Tokenizers para ver a divisão em tokens",
      "Ollama para rodar um modelo aberto em casa",
      "Planilha com casos de teste e resultado esperado",
    ],
    resources: [
      {
        kind: "curso",
        title: "Hugging Face: curso de LLMs",
        url: "https://huggingface.co/learn/llm-course/pt/chapter1/1",
        free: true,
        lang: "pt-BR",
        note: "Tradução parcial; os capítulos que faltam estão em inglês.",
      },
      {
        kind: "curso",
        title: "Google: introdução a LLMs no Machine Learning Crash Course",
        url: "https://developers.google.com/machine-learning/crash-course/llm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: modelos disponíveis",
        url: "https://platform.claude.com/docs/pt-BR/models/overview",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude: janelas de contexto",
        url: "https://platform.claude.com/docs/en/build-with-claude/context-windows",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: reduzir alucinações",
        url: "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Aprenda provocando falhas em vez de lendo definições. Peça ao modelo coisas que você sabe verificar, repita a mesma pergunta dez vezes, altere a ordem do contexto e anote o que muda. Explicação do modelo sobre o próprio funcionamento também é texto plausível: confira nos cursos e na documentação.",
      prompt:
        "Você é meu tutor de fundamentos de LLM. Sou desenvolvedor Java, já conheço HTTP e bancos de dados. Tema de hoje: [token, contexto, alucinação, não determinismo ou custo]. Faça assim: (1) explique o conceito em até 10 linhas, com uma analogia de back-end, e diga onde a analogia falha; (2) proponha um experimento de 10 minutos que eu rode pela API ou no console, com a entrada exata e o que observar; (3) espere meu resultado; (4) me ajude a interpretar, corrigindo o que eu concluir errado; (5) termine com três perguntas que testam entendimento, uma por vez, sem dar a resposta antes de eu tentar. Regras: quando afirmar algo sobre um modelo específico, diga que preciso conferir na documentação oficial; não invente números de desempenho.",
    },
    challenge:
      "Monte 20 perguntas sobre um assunto que você domina: 10 com resposta conhecida, 5 sobre fatos posteriores ao corte de treino e 5 impossíveis de responder. Rode cada uma cinco vezes, sem contexto e depois com um documento que contém a resposta. Entregue uma tabela com acerto, variação entre repetições, vezes em que o modelo admitiu não saber, tokens e tempo. Feche com três regras de projeto que você tirou dos dados.",
    mastery: [
      "Explica por que o modelo inventa uma referência com a mesma fluência de uma verdadeira.",
      "Estima tokens, custo relativo e latência de uma funcionalidade antes de implementá-la.",
      "Decide entre LLM, busca, regra em código ou modelo clássico para um problema dado.",
      "Compara dois modelos com o próprio conjunto de casos, e não pela fama.",
    ],
    selfCheck: [
      {
        question:
          "O usuário disse o nome na primeira mensagem e o modelo 'esqueceu' na segunda. Defeito do modelo?",
        answer:
          "Quase sempre da integração. A API de mensagens não guarda estado entre chamadas: a segunda requisição precisa levar as mensagens anteriores, tanto as do usuário quanto as respostas do modelo. O histórico fica no seu banco, associado à conversa. Quando ele cresce demais, você decide o que resumir ou descartar, e essa decisão afeta qualidade, custo e privacidade.",
      },
      {
        question: "Se eu fixar a amostragem no mínimo, o modelo para de alucinar?",
        answer:
          "Não. Isso só faz com que ele escolha quase sempre a continuação mais provável, que pode ser falsa; você ganha um erro mais repetível. A alucinação vem da falta de informação confiável no contexto e do hábito de sempre produzir uma resposta. O que ajuda é fornecer a fonte, permitir 'não encontrei', exigir citação e verificar por código. Modelos recentes, aliás, nem aceitam mexer nesses parâmetros.",
      },
      {
        question: "Quando uma regra em Java é melhor que um LLM?",
        answer:
          "Quando a decisão é exata, barata de escrever e precisa ser explicada: validar CPF, calcular imposto, aplicar permissão, ordenar por data. O LLM vale onde a entrada é linguagem livre e a tolerância a erro é conhecida, como classificar um chamado ou resumir um texto. A combinação mais comum usa os dois: o modelo extrai os campos e o código valida, calcula e decide.",
      },
    ],
  }),

  defineTopic("be-api-do-claude-em-java", {
    summary:
      "Integrar o Claude a um serviço Java com o SDK oficial: montar a requisição, ler os blocos da resposta, tratar cada `stop_reason`, transmitir em streaming, lidar com limite e sobrecarga, usar cache de prompt e testar sem gastar.",
    why: "A primeira chamada funciona em cinco linhas. O trabalho começa depois: resposta cortada no meio que ninguém percebeu, minutos de espera segurando a requisição do usuário, erro 429 repetido em três camadas, chave de API no repositório e conta que cresce com o histórico. Uma integração de produção trata o modelo como dependência remota lenta, cara e sujeita a falha.",
    subtopics: [
      {
        id: "be-api-do-claude-em-java--cliente-e-credencial",
        text: "Cliente: dependência `com.anthropic:anthropic-java`, `AnthropicOkHttpClient.fromEnv()` lendo `ANTHROPIC_API_KEY`, um único cliente por aplicação (ele guarda pools de conexão e de threads), chave em cofre e nunca no navegador nem no Git",
      },
      {
        id: "be-api-do-claude-em-java--anatomia-da-requisicao",
        text: "Requisição: `MessageCreateParams.builder()` com `model`, `maxTokens`, `system` e as mensagens de usuário e assistente em ordem; id do modelo em configuração; o histórico vai inteiro em cada chamada",
      },
      {
        id: "be-api-do-claude-em-java--blocos-da-resposta",
        text: "Resposta: `content()` é uma lista de blocos (texto, raciocínio, uso de ferramenta), lida com `block.text()`, que devolve `Optional`; `usage()` traz os tokens que você deve registrar por funcionalidade",
      },
      {
        id: "be-api-do-claude-em-java--stop-reason",
        text: "`stop_reason` antes do conteúdo: `end_turn` terminou, `stop_sequence` chegou a uma parada definida por você, `max_tokens` cortou, `model_context_window_exceeded` encheu a janela, `tool_use` pede ferramenta, `pause_turn` pede continuação, `refusal` recusou, `schema_enforcement_failed` manda descartar. A lista cresce: valor desconhecido cai num caminho seguro",
      },
      {
        id: "be-api-do-claude-em-java--streaming",
        text: "Streaming: `createStreaming` devolve um `StreamResponse`, que se fecha com try-with-resources, e o `MessageAccumulator` remonta a mensagem final; repasse ao navegador por Server-Sent Events e cancele se o cliente desconectar",
      },
      {
        id: "be-api-do-claude-em-java--retries-e-timeouts",
        text: "O SDK já tenta de novo (duas vezes por padrão) em erro de conexão, 408, 409, 429 e 5xx, respeitando `retry-after`; não empilhe outro retry por cima. Ajuste `maxRetries` e timeout ao prazo do usuário; erro no meio do stream não é repetido",
      },
      {
        id: "be-api-do-claude-em-java--excecoes-tipadas",
        text: "Exceções tipadas em `com.anthropic.errors`: `BadRequestException` (corrija o código), `RateLimitException` (429), `OverloadedException` (529), `AnthropicIoException` (rede), com `AnthropicServiceException` por último; registre o id da requisição",
      },
      {
        id: "be-api-do-claude-em-java--cache-de-prompt",
        text: "Cache de prompt: `cache_control` marca o fim de um prefixo estável (ferramentas, sistema, documentos); um byte diferente no começo, como a data de hoje, invalida tudo depois dele; confira em `cacheReadInputTokens()`",
      },
      {
        id: "be-api-do-claude-em-java--testes-e-lotes",
        text: "Testar sem gastar: interface própria na frente do SDK, respostas gravadas servidas por WireMock via `baseUrl`, poucos testes reais e separados; `countTokens` para estimar e a API de lotes para o que pode esperar",
      },
    ],
    tools: [
      "SDK oficial `anthropic-java`",
      "Spring MVC com `SseEmitter` para streaming até o navegador",
      "WireMock para respostas gravadas e erros simulados",
      "Micrometer para tokens, latência e motivo de parada",
      "Console do Claude para uso, limites e chaves",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SDK Java da API do Claude",
        url: "https://platform.claude.com/docs/pt-BR/cli-sdks-libraries/sdks/java",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude: tratar os motivos de parada",
        url: "https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: erros da API e novas tentativas",
        url: "https://platform.claude.com/docs/en/api/errors",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: cache de prompt",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-caching",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "anthropic-sdk-java: repositório oficial",
        url: "https://github.com/anthropics/anthropic-sdk-java",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Modelos conhecem versões antigas dos SDKs e misturam nomes de linguagens diferentes. Cole a página atual do SDK Java no contexto, peça código que compile contra a versão do seu `pom.xml` e deixe o compilador julgar. Use a IA para listar os caminhos de erro que você esqueceu e para gerar as respostas falsas do WireMock.",
      prompt:
        "Atue como revisor de integrações com a API do Claude em Java. Versão do SDK `anthropic-java`: [versão]. Trecho atual da documentação oficial, colado por mim:\n\n```text\n[cole a parte de streaming, erros ou motivos de parada]\n```\n\nMeu código:\n\n```java\n[cole o serviço]\n```\n\nContexto de uso: [quem espera a resposta, prazo máximo, volume]. Tarefa: (1) monte uma tabela com cada `stop_reason` documentado e o que meu código faz hoje; (2) idem para 400, 401, 429, 5xx, 529, timeout e erro no meio do stream; (3) aponte retry duplicado, cliente criado por requisição, dado variável no início do prompt que mata o cache e log com conteúdo sensível; (4) escreva os testes com WireMock para os três caminhos mais arriscados. Regras: use só classes e métodos que apareçam no trecho colado ou no meu código; o que não estiver lá, marque como CONFERIR.",
    },
    challenge:
      "Crie um serviço Spring com `POST /resumos`, que devolve o resumo de um texto, e a versão em streaming por Server-Sent Events. Guarde o id do modelo em configuração, registre tokens e motivo de parada e trate resposta cortada, recusa, 429 e 529. Entregue os testes com respostas gravadas para os quatro casos, sem chamada real, e um teste manual em que você fecha o navegador no meio e mostra que o stream foi cancelado. A API é paga por uso: defina um limite de gasto no console antes de começar, ou faça tudo com as respostas gravadas.",
    mastery: [
      "Trata os motivos de parada documentados, tem caminho seguro para um valor novo e não entrega resposta cortada como se fosse completa.",
      "Explica quantas chamadas podem acontecer no pior caso, somando as tentativas do SDK e as suas.",
      "Transmite a resposta até o navegador e cancela a geração quando o usuário sai.",
      "Mostra pelo `usage` que o cache está sendo lido e acha o que o invalida.",
      "Testa os caminhos de erro sem chamar a API real.",
    ],
    selfCheck: [
      {
        question:
          "A resposta veio com HTTP 200 e o JSON que pedi está incompleto. O que verificar primeiro?",
        answer:
          "O `stop_reason`. Se for `max_tokens`, o modelo parou porque atingiu o teto que você definiu, e o status 200 só diz que a requisição foi processada. Aumente o limite, peça uma saída menor ou divida a tarefa; nunca tente 'consertar' o JSON fechando chaves. Verifique também `refusal` e `model_context_window_exceeded`, que chegam com 200 e exigem tratamentos diferentes.",
      },
      {
        question:
          "Coloquei `@Retryable` com três tentativas no método que chama o SDK. Qual é o problema?",
        answer:
          "O SDK já faz até três tentativas por chamada. Com o seu retry por fora, uma falha persistente vira até nove requisições, cada uma com o próprio timeout, justamente quando a API está sobrecarregada ou você passou do limite. Escolha uma camada só: ajuste `maxRetries` no cliente e trate a exceção final com uma resposta honesta ao usuário ou uma fila para mais tarde.",
      },
      {
        question:
          "Marquei o cache no prompt de sistema e `cacheReadInputTokens()` é sempre zero. Por quê?",
        answer:
          "O cache compara o prefixo exato, na ordem ferramentas, sistema, mensagens. Data e hora, nome do usuário ou id de requisição no começo do sistema mudam o prefixo a cada chamada; uma lista de ferramentas em ordem variável faz o mesmo. Outras causas são prefixo menor que o mínimo do modelo e intervalo maior que a validade do cache. Deixe o estável no início e o variável depois do ponto marcado.",
      },
    ],
  }),

  defineTopic("be-saidas-estruturadas-e-tools", {
    summary:
      "Fazer o modelo devolver dados que o Java entende e pedir ações que o Java executa: esquema derivado de `record`, validação de negócio, laço de tool use, erros devolvidos ao modelo e limites do que cada ferramenta pode fazer.",
    why: "Extrair campos de texto livre com expressão regular em cima da resposta do modelo quebra na primeira variação. O esquema garante a forma, e muita gente confunde forma com verdade: um valor pode estar no tipo certo e ser inventado. Com ferramentas o risco cresce, porque a saída do modelo passa a causar efeito. O seu código continua sendo o único lugar que autoriza.",
    subtopics: [
      {
        id: "be-saidas-estruturadas-e-tools--esquema-por-classe",
        text: "Saída estruturada no SDK Java: `.outputConfig(Triagem.class)` deriva o JSON Schema de um `record` e devolve o texto já no tipo; `@JsonPropertyDescription` explica o campo ao modelo, `enum` fecha as opções",
      },
      {
        id: "be-saidas-estruturadas-e-tools--forma-nao-e-verdade",
        text: "O que o esquema não garante: faixa numérica não é aceita no esquema e tamanho de texto não é imposto; valor plausível e falso passa. Valide depois com Bean Validation e regras suas, e só leia o dado se o `stop_reason` permitir (`max_tokens` é resposta cortada e `schema_enforcement_failed` manda descartar)",
      },
      {
        id: "be-saidas-estruturadas-e-tools--desenho-do-esquema",
        text: "Desenhar o esquema para o erro aparecer: campo para 'não informado', trecho do texto que justifica a resposta, lista fechada com a opção `OUTRO`; esquema pequeno e estável, porque ele é compilado antes da geração e isso soma latência",
      },
      {
        id: "be-saidas-estruturadas-e-tools--ciclo-de-tool-use",
        text: "Ciclo de tool use: você descreve a ferramenta, o modelo responde com `tool_use` (nome e argumentos), o seu código executa e devolve `tool_result`, e a conversa segue até não haver mais pedido. O modelo nunca executa nada por conta própria",
      },
      {
        id: "be-saidas-estruturadas-e-tools--paralelo-e-erro",
        text: "Várias chamadas na mesma resposta: executar em paralelo quando não há dependência, devolver todos os resultados numa única mensagem de usuário e informar falha com `is_error` e texto que ajude o modelo a se corrigir",
      },
      {
        id: "be-saidas-estruturadas-e-tools--runner-ou-laco",
        text: "Laço manual × `BetaToolRunner` do SDK: o runner poupa código com ferramentas anotadas; o laço manual dá aprovação humana, registro e teto de voltas. `strict` faz os argumentos seguirem o esquema",
      },
      {
        id: "be-saidas-estruturadas-e-tools--seguranca-da-ferramenta",
        text: "Ferramenta como endpoint público: argumento é entrada não confiável, identidade do usuário vem da sessão e nunca do modelo, operação de escrita é idempotente e pede confirmação; ferramenta genérica como 'executar SQL' é a pior escolha",
      },
    ],
    tools: [
      "SDK `anthropic-java` com `record` e anotações do Jackson",
      "Bean Validation (Jakarta Validation)",
      "JSON Schema para inspecionar o que foi enviado",
      "JUnit com respostas gravadas",
      "Tabela de auditoria para chamadas de ferramenta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: saídas estruturadas",
        url: "https://platform.claude.com/docs/en/build-with-claude/structured-outputs",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: regras e limites do esquema",
        url: "https://platform.claude.com/docs/en/build-with-claude/structured-outputs/schema-rules",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: uso de ferramentas",
        url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: strict tool use",
        url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "JSON Schema: guia de aprendizado",
        url: "https://json-schema.org/learn",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Projete o `record` e as regras de validação antes de falar com a IA; depois peça que ela tente quebrá-los com entradas ambíguas, vazias e maliciosas. Para ferramentas, peça que escreva a descrição do ponto de vista de quem vai usá-la e compare com o que o modelo entendeu de fato em 20 casos.",
      prompt:
        "Ajude-me a desenhar uma extração estruturada em Java. Texto de entrada típico:\n\n```text\n[cole de 3 a 5 exemplos reais, anonimizados]\n```\n\nUso do resultado: [o que o sistema faz com cada campo e o que acontece se vier errado].\n\nTarefa: (1) proponha um `record` Java com tipos fechados (`enum`) onde couber, descrição de cada campo e representação explícita de 'não informado'; (2) diga quais regras ficam fora do esquema e escreva a validação em Java; (3) gere 15 entradas de teste: 5 normais, 5 ambíguas, 5 hostis (texto que tenta dar ordens ao sistema, campos contraditórios, vazio), com o resultado esperado; (4) aponte os campos em que o modelo tende a inventar e como detectar. Regras: não use palavra-chave de esquema que a documentação diga não ser suportada; marque com CONFERIR o que depender da versão do SDK.",
    },
    challenge:
      "Implemente a triagem de chamados: entrada em texto livre, saída num `record` com categoria, urgência, resumo e o trecho que justifica a urgência. Acrescente a ferramenta `buscarPedido(id)`, que só devolve pedidos do usuário autenticado. Monte 30 chamados rotulados à mão e meça acerto por campo. Entregue o placar, o teste que comprova que o trecho citado existe no texto original, e um caso em que o chamado pede o pedido de outra pessoa e a ferramenta nega. Dá para fazer com respostas gravadas se você não quiser usar a API paga.",
    mastery: [
      "Obtém um `record` válido e aplica regras de negócio antes de usá-lo.",
      "Implementa o laço de ferramentas com teto de voltas, erro devolvido e registro de cada chamada.",
      "Impede que um argumento gerado pelo modelo amplie o acesso do usuário.",
      "Mede acerto por campo num conjunto rotulado e melhora o pior deles.",
    ],
    selfCheck: [
      {
        question: "Se a saída segue o esquema, por que ainda validar?",
        answer:
          "Porque o esquema garante tipos, campos obrigatórios e opções de lista, não a correspondência com a realidade. O modelo pode preencher uma data que não aparece no texto ou um total que não é a soma dos itens. A validação de negócio compara com a fonte e com o banco: o trecho citado existe no original, o cliente existe, o valor fecha. O que falhar volta para revisão humana ou nova tentativa com o motivo.",
      },
      {
        question: "O modelo chamou `cancelarPedido` com um id que o usuário não citou. Quem errou?",
        answer:
          "Se o cancelamento aconteceu, errou o seu código. O modelo só propõe a chamada; a ferramenta precisa verificar se o pedido pertence ao usuário da sessão, se o estado permite cancelar e se houve confirmação. O modelo pode ter se confundido ou obedecido a um texto malicioso lido antes, e as duas coisas vão acontecer. Por isso a identidade vem da sessão e a ação destrutiva passa por aprovação.",
      },
      {
        question: "A ferramenta lançou exceção. Devo interromper a conversa?",
        answer:
          "Depende do erro. Para argumento inválido ou recurso não encontrado, devolva um `tool_result` marcado como erro, com mensagem curta e acionável, e o modelo costuma corrigir ou explicar ao usuário. Não devolva stack trace, que gasta tokens e vaza detalhes internos. Para falha de infraestrutura repetida, pare depois de poucas tentativas e responda que a consulta está indisponível, em vez de deixar o modelo improvisar.",
      },
    ],
  }),

  defineTopic("be-spring-ai-e-langchain4j", {
    summary:
      "Os dois caminhos mais usados para IA em Java: Spring AI, com `ChatClient`, advisors, ferramentas e `VectorStore`, e LangChain4j, com AI Services declarativos; quando usá-los e quando ficar no SDK do provedor.",
    why: "Um framework poupa código repetido (memória, ferramentas, busca vetorial, métricas) e permite trocar de provedor, mas acrescenta uma camada que muda rápido e esconde o que vai na requisição. Boa parte dos tutoriais usa nomes que já foram trocados ou removidos. Quem entende o SDK por baixo lê o framework com clareza e decide se ele paga o próprio peso.",
    subtopics: [
      {
        id: "be-spring-ai-e-langchain4j--chatclient",
        text: "Spring AI: `ChatClient.Builder` injetado pelo Spring Boot, `prompt().user(...).call().content()`, `defaultSystem` e parâmetros de template; streaming com `stream().content()`, que devolve `Flux<String>`",
      },
      {
        id: "be-spring-ai-e-langchain4j--entity-e-validacao",
        text: "Saída tipada com `.entity(Triagem.class)`: opção de usar a saída estruturada do próprio provedor e de validar o esquema com nova tentativa (`useProviderStructuredOutput()` e `validateSchema()`); resposta filtrada lança `ContentFilteredException`",
      },
      {
        id: "be-spring-ai-e-langchain4j--advisors",
        text: "Advisors: interceptadores em cadeia ao redor da chamada (registro, memória, RAG, laço de ferramentas) e a importância da ordem; um advisor de RAG dentro do laço busca de novo a cada volta",
      },
      {
        id: "be-spring-ai-e-langchain4j--ferramentas-spring-ai",
        text: "Ferramentas com `@Tool` e `@ToolParam`, `ToolContext` para passar o inquilino sem mostrá-lo ao modelo e `requiresConfirmation` (desde a 2.1) para ação sensível; desde a versão 2, quem roda o laço é o `ToolCallingAdvisor` do `ChatClient`, não o `ChatModel`",
      },
      {
        id: "be-spring-ai-e-langchain4j--memoria-de-conversa",
        text: "Memória de conversa: identificador de sessão obrigatório e vindo do servidor, armazenamento em banco, compactação do histórico; a Session API do Spring AI substitui a antiga `ChatMemory`, hoje marcada para remoção",
      },
      {
        id: "be-spring-ai-e-langchain4j--langchain4j-ai-services",
        text: "LangChain4j: interface Java com `@SystemMessage` e `@UserMessage` implementada por `AiServices`; `ChatModel`, `@MemoryId`, `@Tool`, `ContentRetriever` e `Result<T>` com fontes e uso de tokens; starters para Spring Boot e integração com Quarkus",
      },
      {
        id: "be-spring-ai-e-langchain4j--escolher-e-isolar",
        text: "Como escolher: SDK direto para uso profundo de um provedor, Spring AI em aplicação Spring com observabilidade pronta, LangChain4j fora do Spring ou pelo estilo declarativo; em todos, uma interface sua na frente para poder testar e trocar",
      },
      {
        id: "be-spring-ai-e-langchain4j--versoes-e-migracao",
        text: "Conviver com mudança rápida: BOM para alinhar versões, guia de migração antes de atualizar, tutorial antigo como suspeito, módulos em beta ou experimentais fora do caminho crítico",
      },
    ],
    tools: [
      "Spring AI com o starter do Anthropic (`spring-ai-starter-model-anthropic`)",
      "LangChain4j e o módulo do Anthropic",
      "Ollama para desenvolver com modelo local",
      "Actuator e Micrometer para ver tokens e latência",
      "Testcontainers para o banco vetorial",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Spring AI: documentação de referência",
        url: "https://docs.spring.io/spring-ai/reference/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring AI: respostas e streaming do ChatClient",
        url: "https://docs.spring.io/spring-ai/reference/chatclient/responses.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring AI: chamada de ferramentas",
        url: "https://docs.spring.io/spring-ai/reference/tools/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring AI: guias de atualização",
        url: "https://docs.spring.io/spring-ai/reference/upgrading/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LangChain4j: AI Services",
        url: "https://docs.langchain4j.dev/tutorials/ai-services/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Aqui a memória do modelo é a pior fonte: as duas bibliotecas trocaram nomes de classes e propriedades várias vezes. Informe a versão exata, cole a página de referência e o guia de migração e exija que o código compile. Uma boa tarefa para a IA é traduzir um exemplo antigo para a sua versão, listando cada nome trocado com o link de onde tirou.",
      prompt:
        "Migre este exemplo para a versão que eu uso. Biblioteca: [Spring AI ou LangChain4j] versão [x], Spring Boot [y], Java [z]. Exemplo encontrado, de versão desconhecida:\n\n```java\n[cole o exemplo]\n```\n\nReferência da versão atual e do guia de migração:\n\n```text\n[cole os trechos da documentação oficial]\n```\n\nTarefa: (1) tabela com nome antigo, nome atual e o trecho da referência que comprova; (2) código atualizado e as dependências, usando o BOM; (3) o que mudou de comportamento, não só de nome (quem executa ferramentas, memória, tratamento de recusa); (4) um teste que falharia se o comportamento estivesse errado. Regras: não use nome que não esteja no trecho colado; quando faltar, diga qual página devo consultar; não misture versões.",
    },
    challenge:
      "Implemente o mesmo assistente de triagem três vezes: SDK do provedor, Spring AI e LangChain4j, todos atrás da interface `ClassificadorDeChamados`. Rode o mesmo conjunto de 30 casos, com modelo local ou respostas gravadas se preferir não gastar. Entregue uma tabela com linhas de código, dependências trazidas, acerto, facilidade de testar e o que você conseguiu ver da requisição enviada, e um ADR escolhendo uma das opções para um projeto real seu.",
    mastery: [
      "Usa `ChatClient` com saída tipada, ferramentas e memória por sessão.",
      "Explica a ordem dos advisors e o efeito dela em busca e ferramentas.",
      "Reconhece um tutorial desatualizado e o converte com base no guia de migração.",
      "Troca a implementação por trás de uma interface sem alterar o restante do serviço.",
    ],
    selfCheck: [
      {
        question:
          "Atualizei o Spring AI e as ferramentas deixaram de ser executadas quando chamo o `ChatModel` direto. É defeito?",
        answer:
          "É mudança de projeto. Na linha 1.x, cada `ChatModel` rodava o laço de ferramentas por dentro. A partir da versão 2, ele só devolve o pedido de ferramenta, e quem executa e continua a conversa é o `ToolCallingAdvisor`, registrado automaticamente pelo `ChatClient`. Use o `ChatClient` ou escreva o seu laço. Isso mostra por que o guia de migração importa mais que o changelog de nomes.",
      },
      {
        question: "Dois usuários viram mensagens um do outro no chat. Qual a causa provável?",
        answer:
          "O identificador de conversa. Se ele é fixo, ausente ou vem do navegador sem verificação, os históricos se misturam ou podem ser trocados de propósito. Gere o identificador no servidor, associe ao usuário autenticado e verifique essa relação em toda chamada. A Session API do Spring AI exige o id em cada chamada justamente para não existir uma sessão padrão compartilhada.",
      },
      {
        question: "Quando o SDK direto é melhor que um framework?",
        answer:
          "Quando você usa um único provedor e quer os recursos assim que saem, como controle fino de cache, blocos de raciocínio ou motivos de parada específicos, ou quando a integração é pequena e o framework traria mais conceitos do que código evitado. O framework compensa quando há memória, busca vetorial, várias ferramentas e observabilidade a montar, ou exigência real de trocar de modelo. Nos dois casos, isole atrás de uma interface sua.",
      },
    ],
  }),
];
