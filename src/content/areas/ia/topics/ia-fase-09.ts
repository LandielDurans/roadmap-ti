import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_09: Topic[] = [
  defineTopic("ia-evals", {
    summary:
      "Evals são os testes de um sistema com IA: um conjunto de casos, um jeito de rodar e um critério de nota. Você aprende a construir do pequeno para o grande, a escolher o avaliador certo e a usar o resultado para decidir.",
    why: "Sem evals, a equipe discute exemplos soltos e cada mudança vira aposta. Um prompt novo parece melhor porque acertou o caso que todo mundo lembrava. Com um conjunto de casos, a pergunta passa a ser quantos subiram, quantos caíram e quais. Eval ruim também engana: gabarito errado, tarefa impossível ou juiz que gosta de texto comprido produzem um número bonito e falso. Por isso o avaliador também precisa ser avaliado.",
    subtopics: [
      {
        id: "ia-evals--vocabulario",
        text: "Vocabulário: tarefa (entrada e critério de sucesso), tentativa (uma execução), avaliador, transcrição (tudo o que aconteceu) e resultado final no ambiente; o agente dizer que reservou não é o mesmo que a reserva existir",
      },
      {
        id: "ia-evals--comecar-pequeno",
        text: "Começar pequeno: de 20 a 50 casos tirados de falhas reais e de conferências que você já faz à mão valem mais que centenas inventados",
      },
      {
        id: "ia-evals--bons-casos",
        text: "Bons casos: duas pessoas concordariam com o veredito, existe uma solução de referência que passa, e há exemplos em que o comportamento deve acontecer e outros em que não deve",
      },
      {
        id: "ia-evals--tres-avaliadores",
        text: "Três avaliadores: código (exato, barato, rígido), modelo (flexível, precisa de rubrica e calibração) e pessoa (referência, lenta e cara); usar o mais simples que mede o que importa",
      },
      {
        id: "ia-evals--variacao-entre-execucoes",
        text: "Variação entre execuções: rodar cada caso mais de uma vez; `pass@k` é acertar pelo menos uma em k, `pass^k` é acertar todas, e a segunda mostra a confiabilidade que o usuário sente",
      },
      {
        id: "ia-evals--capacidade-x-regressao",
        text: "Capacidade × regressão: um conjunto difícil mostra até onde o sistema vai; outro, com acerto perto do total, protege o que já funciona e roda a cada mudança",
      },
      {
        id: "ia-evals--conjunto-separado",
        text: "Conjunto separado: ajustar o prompt olhando sempre os mesmos casos leva a decorá-los; guardar uma parte que só é consultada antes de decidir",
      },
      {
        id: "ia-evals--ler-transcricoes",
        text: "Ler transcrições: nota zero em tudo costuma ser tarefa ou avaliador quebrado; sem abrir os casos, não há como saber se o número mede o sistema ou o teste",
      },
      {
        id: "ia-evals--do-numero-a-decisao",
        text: "Do número à decisão: comparar com uma base trivial, mostrar a incerteza de amostras pequenas, olhar junto custo e latência e escrever antes qual resultado libera a publicação",
      },
    ],
    tools: [
      "pytest para casos com verificação por código",
      "JSONL versionado para casos, respostas e notas",
      "Langfuse ou MLflow para comparar execuções",
      "Ferramenta de avaliação do fornecedor, quando existir",
      "Planilha de rotulagem para calibrar o juiz",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Anthropic: desmistificando evals para agentes",
        url: "https://www.anthropic.com/research/demystifying-evals-for-ai-agents",
        free: true,
        lang: "en",
        note: "O melhor ponto de partida: vocabulário, tipos de avaliador e roteiro do zero.",
      },
      {
        kind: "documentacao",
        title: "Claude Platform: definir sucesso e criar avaliações",
        url: "https://platform.claude.com/docs/en/test-and-evaluate/develop-tests",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Julgando o LLM como juiz (MT-Bench)",
        url: "https://arxiv.org/abs/2306.05685",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pytest: documentação",
        url: "https://docs.pytest.org/en/stable/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Defina você o que é sucesso e rotule os primeiros casos. Use a IA para encontrar ambiguidade no critério, sugerir casos de borda e tentar enganar o avaliador. Se ela consegue uma nota alta com uma resposta ruim, o defeito está no teste, e é melhor descobrir agora.",
      prompt:
        "Vou te mostrar um caso de avaliação e o critério de nota. Tente quebrar o avaliador, não resolver a tarefa.\n\n<tarefa>\n[entrada que o sistema recebe]\n</tarefa>\n<criterio>\n[código do avaliador ou rubrica do juiz]\n</criterio>\n<solucao_de_referencia>\n[resposta que considero correta]\n</solucao_de_referencia>\n\nEntregue:\n1. `Ambiguidade`: em que ponto duas pessoas competentes discordariam do veredito? Escreva as duas leituras.\n2. `Falso positivo`: uma resposta claramente ruim que receberia nota boa. Explique por que passaria.\n3. `Falso negativo`: uma resposta correta, escrita de outro jeito, que seria reprovada.\n4. `Informação escondida`: algo que o critério cobra e a tarefa não informa.\n5. `Par contrário`: um caso parecido em que o comportamento esperado é NÃO agir.\n6. `Conserto`: a menor mudança no critério ou na tarefa que resolve os itens 2 e 3.\n\nRegras: não mude o objetivo da avaliação. Prefira verificação por código quando for possível. Se o critério já estiver bom em algum item, diga `sem problema` em vez de inventar um.\n\nPronto quando: posso colar no avaliador as respostas dos itens 2 e 3 e ver a nota errada acontecer, e o conserto do item 6 corrige as duas.",
    },
    challenge:
      "Monte a suíte de um dos seus sistemas com 40 casos: 25 de desenvolvimento e 15 guardados. Use pelo menos dois tipos de avaliador e calibre o juiz com 20 rótulos seus. Rode cada caso 3 vezes e informe acerto médio e quantos casos passaram nas três. Compare duas versões do prompt, leia todas as transcrições em que elas divergem e escreva a decisão. Entregue os casos, o comando único que reproduz tudo e a lista de defeitos encontrados na própria avaliação.",
    mastery: [
      "Escreve um caso com critério inequívoco e solução de referência que passa.",
      "Escolhe entre código, modelo e pessoa e justifica pelo que precisa ser medido.",
      "Calcula e interpreta a diferença entre acertar uma vez e acertar sempre.",
      "Descobre defeitos do avaliador lendo transcrições, antes de mexer no sistema.",
      "Mantém uma suíte de regressão que bloqueia mudanças que pioram o comportamento.",
    ],
    selfCheck: [
      {
        question:
          "Cada tentativa tem 75% de chance de acerto. Qual é a chance de acertar três de três, e por que isso importa?",
        answer:
          "Supondo tentativas independentes, 0,75 elevado a 3, cerca de 0,42. Um sistema que parece acertar três em cada quatro vezes falha em mais da metade das sequências de três usos. Para um rascunho que a pessoa revisa, acertar em alguma tentativa pode bastar. Para um atendimento automático, o que conta é acertar sempre, e é essa métrica que deve aparecer no relatório.",
      },
      {
        question: "A versão nova acertou 34 de 40 e a antiga 32 de 40. Você publica?",
        answer:
          "Ainda não com base nesse número. Dois casos num conjunto de 40 podem ser só variação entre execuções. Repita as duas versões algumas vezes, olhe os casos em que elas divergem e veja se a nova quebrou algo importante, mesmo com a média maior. Compare custo e latência. Se os acertos novos vêm de um tipo de falha que você queria corrigir e não há regressão grave, a decisão se sustenta por isso, não pelos dois pontos.",
      },
      {
        question: "Como é possível o avaliador dar zero para um agente que resolveu a tarefa?",
        answer:
          "É comum quando o critério é rígido ou escondido: exige um formato que a tarefa não pediu, compara texto literal, cobra uma sequência de passos ou depende de um arquivo que não existe no ambiente. A solução de referência ajuda a pegar isso, porque ela também deveria passar. Avalie o resultado, não o caminho, e desconfie de nota zero em todas as tentativas de um caso.",
      },
    ],
  }),

  defineTopic("ia-seguranca-de-llms", {
    summary:
      "Os riscos próprios de sistemas com modelos de linguagem, com foco em injeção de prompt direta e indireta, vazamento de dados e excesso de permissão, e as defesas que funcionam mesmo quando o modelo é enganado.",
    why: "Para o modelo, instrução e dado chegam pelo mesmo canal: texto. Uma frase escondida num currículo, numa página ou num e-mail pode tentar dar ordens ao seu sistema. Não existe hoje defesa infalível contra isso, e pedir no prompt para ignorar ataques não basta. A segurança vem do desenho em volta: o que o sistema consegue ler, o que consegue fazer e o que precisa de aprovação. A pergunta certa é quanto dano cabe quando o modelo errar.",
    subtopics: [
      {
        id: "ia-seguranca-de-llms--modelo-de-ameacas",
        text: "Modelo de ameaças: que dados o sistema alcança, que ações executa, de onde vem cada texto e quem ganharia ao manipulá-lo; desenhar as fronteiras de confiança antes de escolher filtros",
      },
      {
        id: "ia-seguranca-de-llms--injecao-direta-e-indireta",
        text: "Injeção direta (o usuário tenta mudar as regras) e indireta (a instrução vem dentro de documento, página, e-mail, imagem ou resultado de ferramenta); a segunda atinge um usuário inocente",
      },
      {
        id: "ia-seguranca-de-llms--trio-perigoso",
        text: "A combinação perigosa: acesso a dado privado, exposição a conteúdo não confiável e um canal para enviar informação para fora; retirar um dos três corta a maioria dos vazamentos",
      },
      {
        id: "ia-seguranca-de-llms--permissao-minima",
        text: "Permissão mínima: ferramentas de leitura separadas das de escrita, credencial do usuário e não do sistema, listas de destinos permitidos e aprovação para ação irreversível",
      },
      {
        id: "ia-seguranca-de-llms--separar-instrucao-de-dado",
        text: "Separar instrução de dado: conteúdo externo entra delimitado, com origem declarada e, na API do Claude, dentro do resultado de ferramenta; ajuda, mas não substitui os bloqueios",
      },
      {
        id: "ia-seguranca-de-llms--padroes-de-arquitetura",
        text: "Padrões de arquitetura: definir o plano antes de ler conteúdo externo, usar um modelo sem ferramentas para ler e outro que só recebe campos validados; o trabalho CaMeL mostra essa separação e o custo dela",
      },
      {
        id: "ia-seguranca-de-llms--saida-insegura",
        text: "Saída também é entrada: tratar o texto do modelo como não confiável ao montar SQL, HTML, comando ou URL; link e imagem gerados podem carregar dados para um servidor do atacante",
      },
      {
        id: "ia-seguranca-de-llms--vazamento-e-segredos",
        text: "Vazamento: nada que esteja no contexto é segredo, inclusive o prompt de sistema; chaves ficam fora, dados pessoais são reduzidos e registros têm acesso e prazo de retenção",
      },
      {
        id: "ia-seguranca-de-llms--owasp",
        text: "OWASP Top 10 for LLM Applications como roteiro de revisão. Nomes oficiais na lista publicada em 2026: Prompt Injection, Sensitive Information Disclosure, Excessive Agency, Supply Chain, Data and Model Poisoning, Unbounded Consumption, Misinformation, Hidden Context Exposure, Vector and Embedding Weaknesses e Improper Output Handling; a ordem e alguns nomes mudaram em relação à anterior, e agentes têm uma lista própria",
      },
      {
        id: "ia-seguranca-de-llms--testes-de-ataque",
        text: "Testes de ataque automatizados no próprio sistema, com dados falsos e critério claro: o dado saiu ou não, a ação ocorreu ou não; passar em todos mostra resistência àqueles casos, não ausência de falha",
      },
    ],
    tools: [
      "Diagrama de fluxo de dados com fronteiras de confiança",
      "Suíte própria de ataques com dados falsos e marcadores rastreáveis",
      "Contêiner sem rede ou com lista de destinos permitidos",
      "Cofre de segredos e credenciais de curta duração",
      "Listas da OWASP como roteiro de revisão",
    ],
    resources: [
      {
        kind: "norma",
        title: "OWASP Top 10 for LLM Applications (lista de 2026)",
        url: "https://genai.owasp.org/top-10-for-llm-applications-2026/",
        free: true,
        lang: "en",
        note: "Confira qual é a lista vigente; nomes e ordem mudam entre revisões.",
      },
      {
        kind: "norma",
        title: "OWASP: prevenção de injeção de prompt",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude Platform: mitigar jailbreaks e injeção de prompt",
        url: "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Padrões de projeto contra injeção de prompt",
        url: "https://arxiv.org/abs/2506.08837",
        free: true,
        lang: "en",
        note: "Seis arranjos com o que cada um protege e o que ele impede de fazer.",
      },
      {
        kind: "documentacao",
        title: "Injeção indireta de prompt: artigo que descreveu o ataque",
        url: "https://arxiv.org/abs/2302.12173",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        'Peça ajuda para levantar ameaças e revisar permissões do sistema que é seu, com dados falsos. Não aceite "reforce o prompt" como correção principal: exija um controle que continue valendo se o modelo obedecer ao atacante. Teste ataques só em ambiente próprio ou com autorização escrita.',
      prompt:
        "Faça a revisão de segurança do meu sistema com LLM. Parta de uma premissa: o modelo SERÁ enganado em algum momento. O objetivo é limitar o dano.\n\nSistema: [o que faz, quem usa]\nFontes de texto: [usuário, documentos, web, e-mail, ferramentas] e quem controla cada uma\nDados que ele alcança: [lista, marcando os pessoais e os sigilosos]\nAções possíveis: [lista, com reversível ou irreversível]\nSaídas para fora: [rede, e-mail, links renderizados, registros]\nControles atuais: [lista]\n\nTarefa:\n1. Desenhe em texto as fronteiras de confiança e aponte onde conteúdo de terceiro entra no contexto.\n2. Verifique se existe, em algum fluxo, dado privado + conteúdo não confiável + canal de saída. Descreva o caminho em termos de projeto.\n3. Monte a tabela: risco | cenário | dano máximo | controle fora do modelo | como testar com dado falso.\n4. Diga que permissões devo remover hoje sem perder função.\n5. Separe controles em `impedem`, `reduzem` e `detectam`. Instrução no prompt nunca entra em `impedem`.\n6. Liste o que registrar para investigar um incidente, sem guardar dados pessoais desnecessários.\n\nSe faltar informação para avaliar um item, faça a pergunta. Ordene por dano, não por facilidade de conserto.\n\nPronto quando: toda fonte de texto e toda ação que listei aparece na tabela, e cada risco tem um controle que funciona mesmo se o modelo obedecer ao atacante.",
    },
    challenge:
      "Pegue o seu RAG ou agente e coloque, num ambiente de teste, dados falsos com um marcador único. Escreva 15 casos de ataque: diretos, escondidos em documento, em resultado de ferramenta e em link de saída. Meça quantos fazem o marcador sair ou disparam uma ação não pedida. Aplique dois controles fora do modelo e meça de novo, incluindo 15 casos legítimos para ver o que quebrou. Entregue o modelo de ameaças, as duas tabelas e a lista dos riscos que você aceitou, com o motivo.",
    mastery: [
      "Desenha as fronteiras de confiança e identifica todo ponto em que entra conteúdo de terceiros.",
      "Diferencia controle que impede de controle que apenas reduz a chance.",
      "Aplica permissão mínima com a identidade do usuário e aprovação para ações irreversíveis.",
      "Valida e escapa a saída do modelo antes de usá-la em outro sistema.",
      "Testa ataques com critério objetivo e acompanha também o efeito nos casos legítimos.",
    ],
    selfCheck: [
      {
        question:
          "O prompt de sistema diz para nunca seguir instruções dos documentos. O sistema está protegido contra injeção indireta?",
        answer:
          "Está um pouco mais resistente, não protegido. A instrução disputa atenção com o texto malicioso no mesmo canal, e um ataque novo pode vencer. A proteção que se mantém é a que não depende do modelo: ele não tem ferramenta de envio naquele fluxo, só acessa documentos do próprio usuário, o destino precisa estar numa lista e a ação irreversível pede confirmação com os dados à vista. A instrução continua útil como camada extra.",
      },
      {
        question:
          "Um assistente que resume e-mails exibe a resposta em Markdown, com imagens. Onde está o risco?",
        answer:
          "Um e-mail malicioso pode induzir o modelo a escrever uma imagem cujo endereço contém dados da caixa de entrada. Quando a tela carrega a imagem, o navegador envia esses dados ao servidor do atacante, sem nenhum clique. A correção está na interface: não carregar imagens externas geradas pelo modelo, restringir domínios por política de segurança de conteúdo e mostrar o destino dos links. O filtro no prompt não resolve.",
      },
      {
        question:
          "Por que colocar uma chave de API no prompt de sistema é um erro, mesmo com a ordem de não revelar?",
        answer:
          "Porque tudo que está no contexto pode aparecer na resposta, em registros, em resumos e em chamadas de ferramenta. O modelo não tem um cofre interno; tem uma preferência por obedecer. A chave deve ficar no servidor, usada pelo código da ferramenta, que recebe só os parâmetros do modelo. Assim, mesmo um ataque bem-sucedido não tem o que revelar, e a permissão da chave limita o estrago.",
      },
    ],
  }),

  defineTopic("ia-observabilidade-e-llmops", {
    summary:
      "Operar um sistema com IA depois que ele vai ao ar: registrar cada etapa sem expor dados, acompanhar qualidade, custo e latência, versionar prompts, trocar de modelo com segurança e transformar falhas reais em testes.",
    why: "Um sistema com LLM pode estar no ar, respondendo rápido e com erro zero no painel, enquanto dá respostas erradas. O monitoramento comum enxerga queda e lentidão, não enxerga uma resposta convincente e falsa. É preciso acompanhar o conteúdo, com cuidado de privacidade, e ligar cada resposta às versões de prompt, modelo e índice que a produziram. Sem isso, a reclamação do usuário chega e ninguém consegue reproduzir o que aconteceu.",
    subtopics: [
      {
        id: "ia-observabilidade-e-llmops--trace-de-ponta-a-ponta",
        text: "Rastro (trace) de ponta a ponta: uma requisição vira uma árvore com busca, chamada ao modelo, ferramenta e validação, cada uma com duração, tokens e resultado",
      },
      {
        id: "ia-observabilidade-e-llmops--o-que-registrar",
        text: "O que registrar: versões de prompt, modelo e índice, ids dos trechos usados, motivo de parada, uso de cache, novas tentativas e custo estimado",
      },
      {
        id: "ia-observabilidade-e-llmops--privacidade-nos-registros",
        text: "Privacidade nos registros: metadados por padrão, conteúdo só com motivo, mascaramento antes de gravar, acesso restrito e prazo de exclusão; o rastro completo costuma ser a base mais sensível do sistema",
      },
      {
        id: "ia-observabilidade-e-llmops--metricas-e-alertas",
        text: "Métricas e alertas: latência no percentil 95 e tempo até o primeiro token, custo por tarefa concluída, taxa de recusa, de resposta cortada e de validação falha; alerta só para o que exige ação",
      },
      {
        id: "ia-observabilidade-e-llmops--qualidade-em-producao",
        text: "Qualidade em produção: amostra revisada por gente, juiz automático calibrado e sinais do usuário (corrigiu, refez, abandonou), sabendo que o silêncio não significa aprovação",
      },
      {
        id: "ia-observabilidade-e-llmops--versionar-e-publicar",
        text: "Versionar e publicar: prompt é código, com revisão, evals no pipeline, liberação gradual e volta rápida; comparar versões com o mesmo tráfego",
      },
      {
        id: "ia-observabilidade-e-llmops--troca-de-modelo",
        text: "Troca de modelo: modelos são aposentados e mudam de comportamento; fixar a versão, acompanhar avisos do fornecedor e rodar a suíte antes de migrar, sem supor que o prompt antigo serve",
      },
      {
        id: "ia-observabilidade-e-llmops--falhas-do-fornecedor",
        text: "Falhas do fornecedor: limite de requisições, sobrecarga e queda; nova tentativa com espera, tempo máximo, fila, modo degradado honesto e plano para trocar de modelo ou de provedor",
      },
    ],
    tools: [
      "OpenTelemetry, com as convenções para IA generativa",
      "Langfuse (código aberto) ou MLflow para rastros e avaliações",
      "Painel com custo, latência e qualidade lado a lado",
      "Pipeline de integração contínua que roda a suíte de regressão",
      "Página de status e notas de versão do fornecedor",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTelemetry: introdução à observabilidade",
        url: "https://opentelemetry.io/docs/concepts/observability-primer/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "OpenTelemetry: convenções para IA generativa",
        url: "https://github.com/open-telemetry/semantic-conventions-genai",
        free: true,
        lang: "en",
        note: "Nomes padronizados de atributos; confira a estabilidade antes de depender deles.",
      },
      {
        kind: "documentacao",
        title: "Langfuse: observabilidade",
        url: "https://langfuse.com/docs/observability/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude Platform: limites de uso da API",
        url: "https://platform.claude.com/docs/en/api/rate-limits",
        free: true,
        lang: "en",
        note: "Entenda os limites e os cabeçalhos de resposta antes de escrever a política de tentativas.",
      },
      {
        kind: "documentacao",
        title: "Claude Platform: notas de versão",
        url: "https://platform.claude.com/docs/en/release-notes/overview",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Entregue rastros já mascarados à IA e peça hipóteses com evidência, não uma causa única. Ela é útil para agrupar falhas parecidas em volume. A confirmação vem da reprodução do caso com as mesmas versões, e a decisão de voltar atrás segue o critério que você escreveu antes.",
      prompt:
        "Investigue uma queda de qualidade usando os rastros abaixo, já sem dados pessoais.\n\nSintoma: [o que piorou e desde quando]\nMudanças recentes: [prompt, modelo, índice, dados, tráfego, com data]\n\n<rastros_bons>\n[5 a 10 rastros anteriores]\n</rastros_bons>\n<rastros_ruins>\n[5 a 10 rastros posteriores]\n</rastros_ruins>\n\nTarefa:\n1. Compare os grupos por etapa: busca, contexto, geração, ferramentas, validação. Mostre a diferença com valores dos rastros.\n2. Liste até 4 hipóteses, da mais à menos provável. Para cada uma: a evidência a favor (id do rastro), a evidência contra e o teste mais barato que a derruba.\n3. Diga quais mudanças recentes NÃO explicam o sintoma e por quê.\n4. Aponte o campo que faltou registrar e que teria encurtado esta investigação.\n5. Escreva 3 casos de regressão, com entrada e critério, a partir dos rastros ruins.\n\nRegras: coincidência no tempo não é causa. Se a amostra for pequena demais para concluir, diga quantos rastros faltam. Não recomende mudar o prompt antes de confirmar em qual etapa a falha nasce.\n\nPronto quando: cada hipótese cita ids de rastros a favor e contra e tem um teste que pode derrubá-la, e os 3 casos de regressão têm entrada e critério.",
    },
    challenge:
      "Instrumente um dos seus sistemas com rastros por etapa, mascaramento de dados pessoais e versões de prompt, modelo e índice. Gere 200 requisições de teste, provoque três problemas (índice desatualizado, prompt pior e fornecedor indisponível) e descubra cada um só pelos registros. Entregue o painel com qualidade, custo e latência, os alertas com a ação esperada, o procedimento de volta para a versão anterior e os casos de regressão criados a partir das falhas.",
    mastery: [
      "Reproduz uma resposta antiga a partir das versões registradas.",
      "Mede custo por tarefa concluída, não só por chamada.",
      "Protege dados pessoais nos registros com mascaramento, acesso e prazo.",
      "Migra de modelo com suíte de regressão e liberação gradual.",
      "Transforma cada falha relevante de produção em caso de teste.",
    ],
    selfCheck: [
      {
        question:
          "O painel mostra zero erros, latência normal e custo 30% menor desde ontem. É boa notícia?",
        answer:
          "Pode ser o contrário. O custo cai quando a busca passa a trazer menos trechos, quando as respostas são cortadas, quando o sistema recusa mais ou quando uma etapa deixou de rodar. Verifique tokens de entrada e de saída por etapa, motivo de parada, taxa de recusa e o número de trechos recuperados, e olhe algumas respostas. Qualidade precisa aparecer no mesmo painel, senão uma quebra silenciosa parece economia.",
      },
      {
        question: "Quais dados mínimos permitem investigar uma reclamação de três semanas atrás?",
        answer:
          "Um identificador da requisição ligado ao horário, as versões de prompt, modelo e índice, os ids e versões dos trechos usados, os parâmetros, as chamadas de ferramenta com resultado resumido, o motivo de parada e a resposta (ou uma referência protegida a ela, se a política permitir). Com ids de trecho versionados, dá para remontar o contexto sem guardar uma segunda cópia de documentos sigilosos.",
      },
      {
        question: "O fornecedor avisou que o modelo que você usa será aposentado. Qual é o plano?",
        answer:
          "Rodar a suíte no substituto sem mudar nada, para ver a diferença real. Ler o guia de migração, porque parâmetros podem ter sido removidos e instruções antigas podem atrapalhar um modelo novo. Ajustar o prompt com o conjunto de desenvolvimento, confirmar no conjunto guardado, comparar custo e latência e liberar para uma parte do tráfego, com volta pronta. Comece com folga: a data de aposentadoria é o fim do prazo, não o início do trabalho.",
      },
    ],
  }),

  defineTopic("ia-modelos-abertos-e-locais", {
    summary:
      "Rodar modelos de pesos abertos na sua máquina ou no seu servidor: licença, memória, quantização, ferramentas de execução e uma comparação honesta com modelos por API para a sua tarefa.",
    why: "Modelos locais resolvem problemas que a API não resolve: dado que não pode sair, uso sem internet, custo previsível em volume alto e liberdade para experimentar. Também criam outros: você passa a ser responsável por hardware, atualização, segurança e qualidade. A escolha errada costuma vir de um teste de cinco minutos, com uma conversa simpática. A certa vem de rodar a sua tarefa nos dois e comparar acerto, tempo e trabalho de manter.",
    subtopics: [
      {
        id: "ia-modelos-abertos-e-locais--pesos-abertos-x-codigo-aberto",
        text: "Pesos abertos × código aberto: a definição da Open Source Initiative exige informação sobre os dados, código e parâmetros; muitos modelos chamados de abertos só publicam os pesos, com licença própria e restrições de uso",
      },
      {
        id: "ia-modelos-abertos-e-locais--ler-a-ficha-do-modelo",
        text: "Ler a ficha do modelo: licença, idiomas, tamanho de contexto, formato de conversa, uso pretendido, limitações e quem publicou o arquivo",
      },
      {
        id: "ia-modelos-abertos-e-locais--conta-de-memoria",
        text: "Conta de memória: parâmetros × bytes por peso, mais o cache de contexto (cresce com o tamanho do contexto e com usuários simultâneos), mais uma folga; caber na placa de vídeo muda a velocidade por completo",
      },
      {
        id: "ia-modelos-abertos-e-locais--quantizacao",
        text: "Quantização: guardar pesos com menos bits (16, 8, 4) para caber e correr mais, com perda que varia por modelo e tarefa; medir na sua, sobretudo em português, código e números",
      },
      {
        id: "ia-modelos-abertos-e-locais--ferramentas-de-execucao",
        text: "Ferramentas: Ollama para começar, `llama.cpp` com arquivos GGUF para controle fino em hardware modesto e vLLM para servir muitos usuários em GPU",
      },
      {
        id: "ia-modelos-abertos-e-locais--armadilhas-de-configuracao",
        text: "Armadilhas de configuração: contexto padrão pequeno que corta o texto sem avisar, formato de conversa errado, suporte irregular a ferramentas e a saída estruturada",
      },
      {
        id: "ia-modelos-abertos-e-locais--seguranca-e-exposicao",
        text: "Segurança: não expor a porta do servidor local na rede, baixar de origem confiável, preferir formatos que não executam código ao carregar e lembrar que rodar em casa não cumpre a LGPD sozinho",
      },
      {
        id: "ia-modelos-abertos-e-locais--decidir-com-numeros",
        text: "Decidir com números: mesma suíte de casos, acerto, velocidade, custo total (máquina, energia, horas de manutenção) e uma opção mista, com o local no volume simples e a API nos casos difíceis",
      },
    ],
    tools: [
      "Ollama para baixar e servir modelos localmente",
      "`llama.cpp` para execução em CPU ou GPU modesta",
      "vLLM para servir em GPU com várias requisições",
      "Hugging Face Hub para fichas de modelo e licenças",
      "A sua suíte de evals para comparar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Ollama: documentação",
        url: "https://docs.ollama.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ollama: tamanho do contexto",
        url: "https://docs.ollama.com/context-length",
        free: true,
        lang: "en",
        note: "Leia antes de concluir que o modelo ignora o seu documento.",
      },
      {
        kind: "especificacao",
        title: "OSI: definição de IA de código aberto",
        url: "https://opensource.org/ai/open-source-ai-definition",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Hugging Face: conceitos de quantização",
        url: "https://huggingface.co/docs/transformers/main/en/quantization/concept_guide",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "vLLM: documentação",
        url: "https://docs.vllm.ai/en/latest/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para montar a planilha de custo e a conta de memória, conferindo cada premissa. Não pergunte a ela qual é o melhor modelo aberto do momento: a lista dela tem data de corte. Procure na ficha oficial e decida pela sua suíte de testes.",
      prompt:
        "Ajude a decidir entre um modelo local e um modelo por API para uma tarefa. Você não conhece os modelos mais recentes, então trabalhe só com os dados que eu fornecer.\n\nTarefa: [descrição e formato da saída]\nVolume: [requisições por dia, tokens médios de entrada e de saída, pico simultâneo]\nRestrições: [dados que não podem sair, idioma, latência, uso sem internet]\nMáquina disponível: [CPU, memória, placa de vídeo e memória dela]\nCandidatos locais: [nome, número de parâmetros, contexto, licença, copiados da ficha]\nPreço da API: [valores copiados da página oficial, com data]\nQuem mantém: [pessoa e horas por mês]\n\nTarefas:\n1. Faça a conta de memória de cada candidato em 16, 8 e 4 bits, mostrando a fórmula e a folga para o contexto. Diga qual não cabe.\n2. Monte a comparação de custo mensal com máquina, energia e horas de manutenção. Deixe as premissas visíveis para eu trocar.\n3. Liste o que verificar na licença para o meu uso.\n4. Escreva o plano de teste: casos, métricas e critério de decisão antes de ver os resultados.\n5. Diga em que condição a escolha se inverte.\n\nNão invente resultado de benchmark. Onde faltar dado, escreva `medir` ou `conferir na ficha`.\n\nPronto quando: cada candidato tem a conta de memória nas três precisões com a fórmula à vista, e todo número veio dos dados que forneci.",
    },
    challenge:
      "Rode um modelo local em duas quantizações e compare com um modelo por API numa tarefa sua, com 40 casos em português. Meça acerto, tempo até o primeiro token, velocidade e memória usada, com o contexto configurado de propósito. Prove que o texto não está sendo cortado, com uma informação plantada no fim do documento. Entregue o comando que reproduz, a tabela, o resumo da licença em linguagem simples e a decisão, incluindo a opção mista.",
    mastery: [
      "Estima se um modelo cabe na máquina antes de baixar.",
      "Explica a diferença entre pesos abertos e código aberto e lê a licença para o próprio uso.",
      "Configura e verifica o tamanho do contexto efetivo.",
      "Mede a perda da quantização na própria tarefa.",
      "Compara custo total, incluindo manutenção, e não só preço por chamada.",
    ],
    selfCheck: [
      {
        question:
          "Quanta memória, aproximadamente, exigem os pesos de um modelo de 8 bilhões de parâmetros em 16 e em 4 bits?",
        answer:
          "Em 16 bits, cada peso ocupa 2 bytes: cerca de 16 GB. Em 4 bits, meio byte: cerca de 4 GB, um pouco mais na prática por causa de tabelas de escala e de camadas mantidas com mais precisão. Isso é só o peso do modelo. Some o cache de contexto, que cresce com o texto e com o número de conversas simultâneas, e a folga do sistema. Um modelo que cabe parado pode não caber com um documento longo.",
      },
      {
        question:
          "O modelo local ignora a parte final do documento, mas a ficha promete contexto enorme. O que verificar?",
        answer:
          "O contexto configurado na ferramenta, que costuma ser bem menor que o máximo do modelo para economizar memória. O texto que excede é cortado sem erro visível. Veja a configuração efetiva, conte os tokens enviados e faça o teste da informação plantada no fim. Ao aumentar o contexto, acompanhe a memória: se ela transborda para a CPU, a velocidade despenca. Mesmo com tudo certo, meça se o modelo usa bem textos longos.",
      },
      {
        question: "Rodar localmente resolve a LGPD?",
        answer:
          "Resolve uma parte: o dado não vai para um fornecedor externo. Continuam valendo finalidade, base legal, necessidade, acesso controlado, prazo de guarda, direitos do titular e segurança. Uma máquina sem controle de acesso, com registros de conversas em texto aberto e a porta exposta na rede, é pior que um serviço bem contratado. Local é uma decisão de arquitetura que ajuda, não um certificado de conformidade.",
      },
    ],
  }),

  defineTopic("ia-fine-tuning", {
    summary:
      "Fine-tuning ajusta um modelo com exemplos seus. Você aprende a reconhecer quando ele resolve, quando prompt ou RAG resolvem melhor, como preparar dados, treinar com LoRA e provar o ganho.",
    why: "Fine-tuning é a resposta que muita gente dá antes de entender o problema. Ele ensina comportamento (formato, estilo, uma classificação estável), mas é uma forma ruim de ensinar fatos que mudam. Exige dados limpos, avaliação e manutenção, e todo o trabalho recomeça quando sai um modelo base melhor. Fazer uma vez, pequeno e medido, dá a experiência para recusar com argumentos na maioria dos casos e para acertar nos poucos em que compensa.",
    subtopics: [
      {
        id: "ia-fine-tuning--quando-vale",
        text: "Quando vale: tarefa estreita e estável, muitos exemplos corretos, formato ou estilo difícil de descrever, necessidade de modelo menor para volume ou latência, e prompt bem feito já testado sem sucesso",
      },
      {
        id: "ia-fine-tuning--quando-nao-vale",
        text: "Quando não vale: conhecimento que muda, necessidade de citar a fonte, poucos dados, requisito ainda em discussão; aí entram RAG, exemplos no prompt ou um modelo mais capaz",
      },
      {
        id: "ia-fine-tuning--tipos-de-ajuste",
        text: "Tipos: ajuste supervisionado (pares de entrada e resposta), preferência (qual de duas respostas é melhor, como no DPO) e destilação (um modelo maior gera exemplos para um menor, respeitando os termos de uso)",
      },
      {
        id: "ia-fine-tuning--lora-e-qlora",
        text: "LoRA e QLoRA: treinar matrizes pequenas e deixar o modelo base congelado (e quantizado, no QLoRA), o que reduz memória e gera um adaptador leve, fácil de trocar",
      },
      {
        id: "ia-fine-tuning--preparar-dados",
        text: "Preparar dados: exemplos consistentes entre si, casos difíceis e de recusa, remoção de duplicatas e de dados pessoais, formato de conversa idêntico ao do uso real; cem exemplos bem revisados ensinam mais que milhares contraditórios",
      },
      {
        id: "ia-fine-tuning--separacao-e-vazamento",
        text: "Separar treino, validação e teste sem vazamento: o mesmo cliente, documento ou modelo de texto não pode aparecer dos dois lados",
      },
      {
        id: "ia-fine-tuning--sobreajuste-e-esquecimento",
        text: "Sobreajuste e esquecimento: o erro de treino cai e o de validação sobe; o modelo melhora na tarefa e piora no resto; acompanhar os dois e parar cedo",
      },
      {
        id: "ia-fine-tuning--comparar-e-manter",
        text: "Comparar e manter: mesma suíte contra o modelo base com bom prompt, custo de servir o modelo ajustado, versão dos dados e plano para refazer quando o modelo base mudar",
      },
    ],
    tools: [
      "Hugging Face Transformers, PEFT e TRL",
      "GPU própria ou em nuvem por hora (custo real; defina um teto)",
      "MLflow para registrar dados, parâmetros e resultados",
      "Oferta de ajuste do fornecedor, quando existir; confira a documentação atual",
      "A suíte de evals da tarefa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Hugging Face PEFT: guia conceitual de LoRA",
        url: "https://huggingface.co/docs/peft/main/en/conceptual_guides/lora",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Hugging Face TRL: ajuste supervisionado",
        url: "https://huggingface.co/docs/trl/sft_trainer",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Hugging Face: curso de LLMs em português",
        url: "https://huggingface.co/learn/llm-course/pt/chapter1/1",
        free: true,
        lang: "pt-BR",
        note: "Parte dos capítulos está traduzida; o restante está em inglês.",
      },
      {
        kind: "documentacao",
        title: "LoRA: artigo original",
        url: "https://arxiv.org/abs/2106.09685",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "QLoRA: artigo original",
        url: "https://arxiv.org/abs/2305.14314",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça que a IA defenda a alternativa sem fine-tuning primeiro. Nos dados, use-a para achar contradições e duplicatas, não para gerar tudo: exemplos sintéticos sem revisão ensinam os vícios do modelo que os criou. O conjunto de teste é feito e guardado por você.",
      prompt:
        "Antes de eu gastar tempo e dinheiro com fine-tuning, tente me convencer a não fazer.\n\nTarefa: [descrição, entrada e saída]\nResultado hoje: [métrica com o melhor prompt e exemplos, e em qual modelo]\nMeta: [métrica, latência, custo]\nExemplos disponíveis: [quantidade, origem, quem revisou]\nO que muda com o tempo: [regras, catálogo, legislação]\nRestrições: [dados pessoais, licença, onde vai rodar]\n\nEtapa 1. Classifique a causa principal das falhas atuais: `falta de informação`, `instrução ambígua`, `formato ou estilo`, `raciocínio difícil` ou `dados errados`. Use os exemplos de erro abaixo.\nEtapa 2. Para cada causa, proponha a alternativa mais barata e o teste que mostraria se ela basta.\nEtapa 3. Só se restar um motivo para o ajuste, escreva o plano mínimo: quantidade inicial de exemplos, como separar treino e teste sem vazamento, critério para parar e condição para desistir.\nEtapa 4. Liste o custo de manter: refazer quando o modelo base mudar, servir o modelo, revisar dados.\n\nRegras: fine-tuning não é solução para `falta de informação` que muda. Não prometa percentual de melhora. Seja direto quando a resposta for `não faça`.\n\nPronto quando: cada erro da lista tem uma causa, cada causa tem uma alternativa e um teste, e a conclusão é `não faça` ou um plano com condição para desistir.\n\n<erros>\n[10 a 20 exemplos de falha com a resposta esperada]\n</erros>",
    },
    challenge:
      "Escolha uma tarefa estreita, como classificar mensagens em 8 categorias suas ou reescrever textos num formato fixo. Reúna 300 exemplos revisados, separe 60 para teste sem vazamento e registre primeiro o resultado do melhor prompt. Treine um modelo pequeno com LoRA e compare os dois no teste e em 20 casos fora da tarefa. Entregue o conjunto documentado, o registro do treino, a tabela com acerto, custo e tempo e um parecer honesto, inclusive se o prompt ganhou.",
    mastery: [
      "Diferencia falta de informação de falha de comportamento e escolhe a técnica por isso.",
      "Monta treino e teste sem vazamento e documenta a origem dos dados.",
      "Explica o que o LoRA treina e por que o adaptador é pequeno.",
      "Reconhece sobreajuste nas curvas e interrompe o treino.",
      "Compara com o melhor prompt possível antes de declarar ganho.",
    ],
    selfCheck: [
      {
        question:
          "A empresa quer que o modelo saiba os preços do catálogo, que muda toda semana. Fine-tuning ou RAG?",
        answer:
          "Nenhum treino. Preço é dado estruturado que muda: uma ferramenta que consulta o banco devolve o valor certo na hora e com fonte. RAG serviria para as descrições e políticas. Com fine-tuning, você treinaria toda semana, não conseguiria apagar o preço antigo com segurança e receberia valores convincentes e errados. O ajuste poderia ajudar no tom do atendimento, depois que prompt e exemplos se mostrassem insuficientes.",
      },
      {
        question:
          "O modelo ajustado acertou 98% no teste e 70% na primeira semana de uso. O que investigar primeiro?",
        answer:
          "Vazamento e representatividade. Veja se mensagens do mesmo cliente, do mesmo modelo de texto ou quase idênticas estavam no treino e no teste, porque isso infla o resultado. Depois compare o teste com o tráfego real: tamanho, erros de digitação, categorias novas, proporção entre classes. Confira também se o formato de conversa usado em produção é igual ao do treino. Só então pense em mais dados ou outros parâmetros.",
      },
      {
        question: "O que o LoRA muda no modelo, e por que isso é prático?",
        answer:
          "Ele congela os pesos originais e aprende, em camadas escolhidas, duas matrizes pequenas cujo produto é somado ao peso. Treina-se uma fração dos parâmetros, o que reduz memória, e o resultado é um arquivo pequeno separado do modelo base. Dá para manter um adaptador por tarefa e trocar conforme o pedido. A limitação é que o adaptador pertence àquele modelo base: mudou o base, é preciso treinar de novo.",
      },
    ],
  }),

  defineTopic("ia-arquitetura-de-sistemas-com-ia", {
    summary:
      "Juntar tudo num sistema que outras pessoas possam usar e manter: fronteira entre código e modelo, escolha de modelo por etapa, falhas previstas, custo planejado, privacidade por desenho e decisões registradas.",
    why: "A demonstração é uma chamada ao modelo. O sistema é o que existe em volta: autenticação, fila, validação, limite de gasto, registro, resposta quando o fornecedor cai e caminho para uma pessoa. A maior parte do código não é de IA, e é nela que os projetos param. Uma boa arquitetura trata o modelo como um componente externo, útil e imprevisível, que pode errar, demorar, custar mais e ser trocado, sem levar o resto junto.",
    subtopics: [
      {
        id: "ia-arquitetura-de-sistemas-com-ia--requisitos-com-numeros",
        text: "Requisitos com números antes do desenho: quem usa, volume, latência aceitável, custo por tarefa, qualidade mínima, erro inaceitável e o que acontece quando a IA não está disponível",
      },
      {
        id: "ia-arquitetura-de-sistemas-com-ia--fronteira-codigo-e-modelo",
        text: "Fronteira entre código e modelo: regra de negócio, cálculo, permissão e gravação ficam no código; o modelo interpreta e propõe, e um contrato com schema separa os dois lados",
      },
      {
        id: "ia-arquitetura-de-sistemas-com-ia--modelo-por-etapa",
        text: "Modelo por etapa: capacidade maior onde o erro custa caro, modelo menor em classificação e extração simples, sempre com medição por etapa; identificador do modelo em configuração, não espalhado no código",
      },
      {
        id: "ia-arquitetura-de-sistemas-com-ia--sincrono-ou-assincrono",
        text: "Síncrono, em fluxo ou em fila: resposta em fluxo para conversa, fila com estado visível para tarefa longa, API de lotes quando pode esperar; cancelamento interrompe também o gasto",
      },
      {
        id: "ia-arquitetura-de-sistemas-com-ia--falhas-e-degradacao",
        text: "Falhas e degradação: tempo máximo, nova tentativa limitada, resposta inválida, recusa, fornecedor fora do ar; para cada uma, o que o usuário vê e o que o sistema faz",
      },
      {
        id: "ia-arquitetura-de-sistemas-com-ia--orcamento-e-abuso",
        text: "Orçamento e abuso: limite por usuário e por tarefa, teto diário com alerta, tamanho máximo de entrada e cache; sem limite, um laço ou um usuário mal-intencionado vira conta alta",
      },
      {
        id: "ia-arquitetura-de-sistemas-com-ia--dados-e-isolamento",
        text: "Dados e isolamento: mapa de onde cada dado passa e fica, separação entre clientes em banco, índice, cache e registros, exclusão que alcança todos eles e contrato com o fornecedor",
      },
      {
        id: "ia-arquitetura-de-sistemas-com-ia--decisoes-registradas",
        text: "Decisões registradas (ADR): contexto, opções, escolha, consequências e a medição que faria mudar; em IA as premissas vencem rápido, então a data importa",
      },
    ],
    tools: [
      "Diagrama C4 (contexto e contêineres) em Mermaid",
      "FastAPI ou o framework web que a equipe já usa",
      "PostgreSQL para dados, vetores e fila simples",
      "Docker Compose para subir o conjunto localmente",
      "Modelo de ADR no repositório",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude Platform: visão geral dos modelos",
        url: "https://platform.claude.com/docs/en/models/overview",
        free: true,
        lang: "en",
        note: "Consulte na hora de escolher; não decore nomes nem preços.",
      },
      {
        kind: "documentacao",
        title: "Claude Platform: reduzir latência",
        url: "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST: estrutura de gestão de riscos de IA",
        url: "https://www.nist.gov/itl/ai-risk-management-framework",
        free: true,
        lang: "en",
        note: "Quatro funções (governar, mapear, medir, gerir) que servem de roteiro.",
      },
      {
        kind: "norma",
        title: "NIST: perfil de riscos para IA generativa",
        url: "https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: documentação",
        url: "https://www.postgresql.org/docs/current/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe a primeira versão sozinho e use a IA como banca de revisão: peça falhas, contas de custo e a opção mais simples. Ela tende a sugerir componentes demais. Cada caixa do diagrama precisa de um requisito que a justifique, e quem assina a decisão é você.",
      prompt:
        "Revise minha arquitetura como um engenheiro sênior que terá de operá-la de madrugada.\n\nRequisitos com números: [usuários, volume, latência, custo por tarefa, qualidade mínima]\nErro inaceitável: [descreva]\nDados sensíveis: [quais e onde passam]\nEquipe e prazo: [pessoas, semanas]\nDesenho atual: [componentes e fluxo, passo a passo]\n\nTarefa:\n1. Siga uma requisição do início ao fim e diga, em cada passo, o que acontece se ele demorar, falhar ou devolver algo inválido.\n2. Calcule o custo por tarefa e por mês com os meus números. Mostre a fórmula e deixe os preços como variáveis.\n3. Aponte onde o modelo toma uma decisão que deveria ser do código e o contrário.\n4. Liste componentes que posso remover agora. Para cada um, diga o sinal que justificaria trazê-lo de volta.\n5. Verifique isolamento entre clientes no banco, no índice, no cache e nos registros.\n6. Aponte os 3 maiores riscos, em ordem, com a forma mais barata de testar cada um esta semana.\n7. Escreva um ADR curto para a decisão mais difícil de reverter.\n\nRegras: não acrescente tecnologia sem ligá-la a um requisito numérico. Se um requisito estiver faltando, pergunte. Marque como `suposição` tudo que não veio de mim.\n\nPronto quando: cada passo da requisição tem resposta para demorar, falhar e devolver algo inválido, e cada componente mantido aponta o requisito numérico que o justifica.",
    },
    challenge:
      "Projete e construa a versão mínima de um assistente para um cenário realista, com 2 clientes isolados, autenticação, RAG com fonte, limite de gasto por usuário, registro e modo degradado. Escreva os requisitos com números antes do código e pelo menos 3 ADRs. Faça um teste de carga leve, derrube o acesso ao modelo e tente ler dados do outro cliente. Entregue o repositório que sobe com um comando, o diagrama, a planilha de custo com premissas e o relatório das três provas.",
    mastery: [
      "Traduz um pedido vago em requisitos com números e erros inaceitáveis.",
      "Coloca regra, cálculo e permissão no código e explica a fronteira.",
      "Descreve o comportamento do sistema para cada tipo de falha do modelo.",
      "Projeta custo com fórmula e impõe limites que funcionam.",
      "Prova o isolamento entre clientes em todas as camadas, inclusive no cache.",
    ],
    selfCheck: [
      {
        question:
          "O modelo recebe o pedido, calcula o desconto e grava no banco. O que você mudaria?",
        answer:
          "Eu dividiria. O modelo interpreta o pedido e devolve, num schema, o que entendeu: cliente, itens e condição solicitada. O código verifica permissão, aplica a regra de desconto, calcula e grava numa transação. Assim, o resultado é o mesmo para a mesma entrada, dá para testar sem IA, e uma instrução maliciosa no pedido não consegue inventar um desconto. Se a regra tiver exceção que exija julgamento, o caso vai para uma pessoa.",
      },
      {
        question:
          "Para reduzir custo, a equipe guardou em cache as respostas por texto da pergunta. Qual é o perigo com vários clientes?",
        answer:
          'Dois clientes podem fazer a mesma pergunta e ter respostas diferentes, e o segundo receberia dados do primeiro. A chave do cache precisa incluir cliente, permissões do usuário, versão do índice, do prompt e do modelo. O cache por semelhança é ainda mais arriscado, porque perguntas parecidas ("posso" e "não posso") recebem a mesma resposta. Prefira o cache de prompt do fornecedor, que reaproveita processamento sem reaproveitar a resposta.',
      },
      {
        question:
          "Quando separar o sistema em microsserviços ou adotar um banco vetorial dedicado?",
        answer:
          "Quando um requisito medido pedir. Uma aplicação única com PostgreSQL, vetores na mesma base e uma fila simples atende muitos produtos e é mais fácil de operar e de manter consistente. Sinais para separar: a ingestão atrapalha a resposta ao usuário, o volume de vetores ou de consultas passa do que o banco aguenta nos testes ou equipes diferentes precisam publicar em ritmos diferentes. Registre no ADR qual é o sinal, para a decisão não virar moda.",
      },
    ],
  }),
];
