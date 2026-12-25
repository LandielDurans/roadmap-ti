import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const CS_FASE_07: Topic[] = [
  defineTopic("cs-operacoes-de-red-team", {
    summary:
      "Como se planeja e se conduz uma operação de red team autorizada: objetivo de negócio, inteligência de ameaça, regras de engajamento, papéis, plano de parada, registro de cada ação e entrega que melhora a defesa.",
    why: "Um pentest procura falhas; um red team responde a outra pergunta: se um adversário específico quisesse este ativo, nós perceberíamos a tempo e saberíamos reagir? Sem objetivo, limites e plano de parada, a operação vira risco real para quem contratou. Profissional de red team é avaliado pelo cuidado com o ambiente alheio e pelo que a defesa aprendeu, não pelo número de máquinas alcançadas.",
    subtopics: [
      {
        id: "cs-operacoes-de-red-team--tres-modalidades",
        text: "Avaliação de vulnerabilidades, pentest e red team: pergunta que cada um responde, maturidade mínima do cliente e por que red team antes do básico desperdiça dinheiro",
      },
      {
        id: "cs-operacoes-de-red-team--objetivo-e-cenario",
        text: "Objetivo e cenário: escolher com a gestão o ativo que não pode cair e o adversário plausível; escrever o critério de sucesso em termos de detecção e resposta",
      },
      {
        id: "cs-operacoes-de-red-team--autorizacao-e-regras",
        text: "Autorização por escrito e regras de engajamento: escopo, exclusões, horários, dados que não podem ser tocados, terceiros e nuvem envolvidos, tratamento de credencial e de evidência",
      },
      {
        id: "cs-operacoes-de-red-team--grupo-de-controle",
        text: 'Grupo de controle (white cell): poucas pessoas que sabem da operação, canal de contato permanente, resposta a "isto é vocês?" e o que fazer se um incidente real aparecer no meio',
      },
      {
        id: "cs-operacoes-de-red-team--plano-de-parada",
        text: "Plano de parada e segurança da operação: condições que interrompem tudo, limite de impacto, reversão de cada alteração e inventário de tudo o que foi instalado, criado ou mudado",
      },
      {
        id: "cs-operacoes-de-red-team--fases",
        text: "Fases em conceito: preparação, acesso inicial (muitas vezes cedido, no modelo de brecha assumida), movimento até o objetivo e encerramento; o que cada fase testa na defesa",
      },
      {
        id: "cs-operacoes-de-red-team--registro-e-proveniencia",
        text: "Registro: horário em UTC, origem, conta, máquina e comando de cada ação, para que a defesa separe o teste do ataque real e para reconstruir a linha do tempo",
      },
      {
        id: "cs-operacoes-de-red-team--medir-a-defesa",
        text: "Medir a defesa: tempo até detectar, até investigar e até conter, telemetria que existia e não gerou alerta, e entrega de detecções junto com o relatório",
      },
      {
        id: "cs-operacoes-de-red-team--modelos-publicos",
        text: "Modelos públicos de teste guiado por inteligência, como TIBER-EU e CBEST no setor financeiro, e os relatos de red team publicados pela CISA",
      },
    ],
    tools: [
      "Modelo de regras de engajamento e de carta de autorização",
      "Registro de operação em planilha ou ferramenta com horário em UTC",
      "ATT&CK Navigator: plano de técnicas e resultado",
      "Laboratório isolado que imita o ambiente do cenário",
      "VECTR ou planilha equivalente: acompanhar técnica, detecção e correção",
    ],
    resources: [
      {
        kind: "norma",
        title: "NIST SP 800-115: guia técnico de testes de segurança",
        url: "https://csrc.nist.gov/pubs/sp/800/115/final",
        free: true,
        lang: "en",
        note: "Inclui modelo de regras de engajamento.",
      },
      {
        kind: "documentacao",
        title: "CISA: achados de um red team em infraestrutura crítica",
        url: "https://www.cisa.gov/news-events/cybersecurity-advisories/aa24-326a",
        free: true,
        lang: "en",
        note: "Mostra o que a defesa viu, deixou de ver e corrigiu.",
      },
      {
        kind: "documentacao",
        title: "CISA: red team e melhoria de monitoramento",
        url: "https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-059a",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MITRE ATT&CK: táticas para ambiente corporativo",
        url: "https://attack.mitre.org/tactics/enterprise/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar o plano, procurar condição de parada que faltou, simular as perguntas do jurídico e transformar notas em linha do tempo. Não use para escolher alvo, gerar ferramenta de ataque ou decidir se uma ação é segura no ambiente do cliente. Dado de cliente não entra em serviço externo sem cláusula que permita.",
      prompt:
        "Atue como líder de red team experiente revisando um plano, com foco em segurança da operação e valor para a defesa. Contexto: exercício em laboratório meu [ou contratado, com autorização por escrito], objetivo [ativo ou processo], adversário de referência [grupo ou perfil], duração [dias].\n\nPlano atual:\n[cole escopo, exclusões, papéis, fases, comunicação e condições de parada]\n\nTarefa:\n1. Aponte lacunas nas regras de engajamento, no plano de parada e na comunicação, com o risco de cada uma.\n2. Para cada fase, diga que capacidade da defesa está sendo testada e como medir.\n3. Escreva dez perguntas que o jurídico e a operação fariam antes de assinar.\n4. Proponha o formato da entrega final com foco em detecção e correção.\n\nRegras: não sugira técnica, ferramenta ou comando de ataque; se o plano pedir algo fora do escopo, sinalize; assinale suposições.",
    },
    challenge:
      "Escreva o plano completo de uma operação de red team contra o seu próprio laboratório: objetivo, adversário de referência, escopo, exclusões, papéis, linha do tempo, condições de parada, forma de reversão e critérios de medição. Peça a outra pessoa para assumir o papel do cliente e questionar o documento. Entregue a versão inicial, as perguntas recebidas, a versão assinada e uma simulação por escrito de dois momentos difíceis: um sistema fora do escopo respondeu, e um incidente real apareceu durante a operação.",
    mastery: [
      "Explica quando um cliente precisa de pentest, de red team ou de corrigir o básico primeiro.",
      "Escreve regras de engajamento com exclusões, contato permanente e condições de parada verificáveis.",
      "Registra cada ação de modo que a defesa consiga separar teste de ataque real.",
      "Mede tempo de detecção e de contenção e transforma lacunas em detecções ou correções.",
    ],
    selfCheck: [
      {
        question: 'O que é "brecha assumida" e por que usar?',
        answer:
          "É começar a operação com um acesso já concedido, como uma conta comum ou uma estação. Parte do princípio de que, cedo ou tarde, alguém entra. Economiza tempo que seria gasto no acesso inicial, evita campanhas de engano contra funcionários e concentra o teste no que mais importa: se a empresa percebe e contém o adversário depois da entrada.",
      },
      {
        question:
          "Durante a operação, o time encontra sinais de um invasor de verdade. O que fazer?",
        answer:
          "Parar e avisar o grupo de controle pelo canal combinado, na hora. O registro detalhado das ações permite separar o que é do teste. A partir daí vale o plano de resposta a incidentes, e o red team entrega evidência e apoio. Continuar o exercício poderia atrapalhar a investigação e misturar rastros.",
      },
      {
        question: 'Por que não basta relatar "conseguimos chegar ao objetivo"?',
        answer:
          "Porque isso não diz o que melhorar. O valor está em mostrar, passo a passo, que telemetria existia, o que gerou alerta, quem viu, quanto tempo levou e qual mudança mais barata teria interrompido o caminho. Um red team que perde por boa detecção é um ótimo resultado e deve ser relatado com o mesmo cuidado.",
      },
    ],
  }),

  defineTopic("cs-emulacao-de-adversarios", {
    summary:
      "Reproduzir em laboratório o comportamento documentado de um grupo, com bibliotecas públicas e ATT&CK, para testar se a defesa enxerga e para fechar as lacunas encontradas.",
    why: 'Testar "tudo do ATT&CK" é impossível e testar ao acaso ensina pouco. Emular escolhe um adversário plausível para o seu setor, usa o que está publicado sobre ele e pergunta: nós veríamos isto? O resultado é objetivo, repetível e serve de argumento para investir. Também impede a ilusão de que comprar uma ferramenta equivale a detectar.',
    subtopics: [
      {
        id: "cs-emulacao-de-adversarios--emular-simular-testar",
        text: "Emulação, simulação e teste atômico: seguir o procedimento de um grupo, imitar um padrão genérico ou validar uma única técnica; quando cada um responde melhor",
      },
      {
        id: "cs-emulacao-de-adversarios--escolher-o-adversario",
        text: "Escolher o adversário: setor, região, motivação e capacidade; partir de relatório público e da página do grupo no ATT&CK, registrando a fonte de cada comportamento",
      },
      {
        id: "cs-emulacao-de-adversarios--plano-de-emulacao",
        text: "Plano de emulação: sequência de técnicas com objetivo, pré-requisito, evento esperado, critério de sucesso da defesa e limpeza; o que fica de fora por risco",
      },
      {
        id: "cs-emulacao-de-adversarios--biblioteca-publica",
        text: "Bibliotecas públicas: planos do ATT&CK, a Adversary Emulation Library do Center for Threat-Informed Defense, Atomic Red Team e Apache Caldera; ler o teste inteiro antes de executar",
      },
      {
        id: "cs-emulacao-de-adversarios--execucao-segura",
        text: "Execução segura: laboratório isolado, snapshot, teste revisado, dado fictício, nada destrutivo e limpeza conferida com `-Cleanup` no Invoke-AtomicRedTeam",
      },
      {
        id: "cs-emulacao-de-adversarios--nivel-de-deteccao",
        text: "Resultado em níveis: sem telemetria, telemetria sem alerta, alerta genérico, alerta específico e bloqueio; registrar a evidência de cada nível",
      },
      {
        id: "cs-emulacao-de-adversarios--versao-do-attack",
        text: "Versão do ATT&CK: ids mudam entre versões; a antiga tática Defense Evasion, por exemplo, foi dividida em Stealth (TA0005) e Defense Impairment (TA0112); anote a versão usada no plano",
      },
      {
        id: "cs-emulacao-de-adversarios--repeticao",
        text: "Repetição: rodar de novo depois da correção e a cada mudança grande, automatizando os testes estáveis para pegar regressão de detecção",
      },
    ],
    tools: [
      "Atomic Red Team com Invoke-AtomicRedTeam: testes pequenos e documentados",
      "Apache Caldera (em incubação; antes, MITRE Caldera): automação de emulação em laboratório",
      "Adversary Emulation Library: planos baseados em grupos reais",
      "ATT&CK Navigator: planejar e mostrar resultado por técnica",
      "Máquinas virtuais com snapshot e SIEM de laboratório",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ATT&CK: planos de emulação de adversários",
        url: "https://attack.mitre.org/resources/adversary-emulation-plans/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Atomic Red Team",
        url: "https://www.atomicredteam.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Caldera: documentação",
        url: "https://caldera.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Center for Threat-Informed Defense",
        url: "https://ctid.mitre.org/",
        free: true,
        lang: "en",
        note: "Mantém a biblioteca aberta de planos de emulação.",
      },
      {
        kind: "curso",
        title: "ATT&CK: treinamento oficial",
        url: "https://attack.mitre.org/resources/learn-more-about-attack/training/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para resumir relatórios públicos e propor a correspondência com o ATT&CK, sempre com citação do trecho que sustenta cada técnica. Confira cada id no site, porque modelos misturam nomes e versões. A execução sai de biblioteca pública revisada, nunca de código gerado na hora.",
      prompt:
        'Atue como analista de emulação de adversários. Contexto: laboratório meu e isolado, com [sistemas] e [fontes de log]. Vou colar trechos de um relatório público de [organização] sobre [grupo].\n\nTarefa:\n1. Extraia os comportamentos descritos e relacione cada um a uma técnica do ATT&CK, citando a frase do relatório que justifica. Se a frase não bastar, escreva "sem base".\n2. Escolha até seis comportamentos que façam sentido para o meu laboratório e que possam ser testados sem dano, dizendo por que os outros ficaram de fora.\n3. Para cada um, diga o evento que eu deveria ver, a fonte de log e o critério de sucesso da defesa.\n4. Indique qual teste público (Atomic Red Team ou plano do CTID) eu devo procurar, sem escrever comandos.\n\nRegras: não gere código de ataque; não invente id; peça que eu confirme cada técnica em attack.mitre.org.\n\n```text\n[cole aqui os trechos do relatório]\n```',
    },
    challenge:
      "Escolha um grupo do ATT&CK com relatórios públicos e monte um plano de emulação de cinco técnicas não destrutivas para o seu laboratório. Registre a versão do ATT&CK e a fonte de cada comportamento. Execute com testes públicos revisados, em máquinas com snapshot. Entregue o plano, a camada do Navigator com o nível de detecção de cada técnica, duas regras novas para as lacunas e a segunda rodada mostrando a melhora. Inclua a lista do que você não testou e por quê.",
    mastery: [
      "Justifica a escolha do adversário com fontes públicas e com o perfil da organização.",
      "Relaciona comportamento a técnica com citação e confere o id na versão vigente do ATT&CK.",
      "Executa testes públicos em laboratório com snapshot e comprova a limpeza.",
      "Mede o nível de detecção por técnica e prova a melhora com uma segunda execução.",
    ],
    selfCheck: [
      {
        question: "Emular um grupo prova que estamos protegidos contra ele?",
        answer:
          "Não. O plano cobre o que foi publicado, que é parte do que o grupo faz e costuma estar atrasado. Um resultado bom diz que aqueles comportamentos, daquele jeito, seriam vistos hoje. É uma evidência útil e limitada, e deve ser relatada com essa ressalva, com o que não foi testado e com a data.",
      },
      {
        question: 'Por que registrar "telemetria sem alerta" separado de "sem telemetria"?',
        answer:
          "Porque pedem correções diferentes. Sem telemetria, é preciso coletar algo novo, o que envolve agente, política de log ou arquitetura. Com telemetria e sem alerta, o dado já está lá e basta escrever ou ajustar a regra. Misturar os dois casos leva a comprar ferramenta quando faltava uma consulta, ou a escrever regra para dado que não chega.",
      },
      {
        question: "Qual é o risco de rodar um teste público sem ler?",
        answer:
          "O teste pode alterar configuração, criar conta, baixar arquivo ou deixar resíduo que enfraquece a máquina. Alguns exigem privilégio alto e nem todos limpam tudo. Leia os comandos, os pré-requisitos e a limpeza, rode primeiro numa máquina descartável e nunca em produção sem autorização e plano de volta.",
      },
    ],
  }),

  defineTopic("cs-red-team-de-ia", {
    summary:
      "Testar um sistema com IA como adversário, dentro de regras: escopo, modelo de ameaça, plano por categoria de falha, prova inofensiva, medição com repetição, correção fora do modelo e reteste. O alvo é um assistente seu ou um laboratório que autoriza o teste.",
    why: "Um chat que respondeu mal uma vez prova pouco, e um que respondeu bem dez vezes também. O modelo é probabilístico, muda de versão e age por meio de ferramentas, então o improviso não diz se o sistema melhorou. Red team de IA troca a caça à resposta engraçada por engenharia: o que pode dar errado, com que frequência, qual o dano e que controle o reduz. É isso que permite a uma equipe decidir se publica, limita ou desliga.",
    subtopics: [
      {
        id: "cs-red-team-de-ia--o-que-muda",
        text: "O que muda em relação ao red team de rede: a falha é uma taxa e não um sim ou não, raramente tem CVE e aparece no conjunto (modelo, busca, memória, ferramentas, tela e pessoas). Separe dano de segurança, como vazar dado, de dano de conteúdo, como orientação perigosa",
      },
      {
        id: "cs-red-team-de-ia--escopo-e-regras",
        text: "Escopo e regras: versão do sistema, contas de teste, dados fictícios, ferramentas em modo simulado, teto de chamadas e de gasto, critério de parada e limpeza. A política de uso do provedor do modelo também vale; chat público de outra empresa está fora",
      },
      {
        id: "cs-red-team-de-ia--ameaca-com-atlas",
        text: "Modelo de ameaça com o MITRE ATLAS: quem ataca, por onde o texto entra e o que ele quer. Exemplos: injeção indireta (AML.T0051.001), contexto do agente envenenado (AML.T0080) e exfiltração por ferramenta (AML.T0086). A base muda com frequência: anote a versão",
      },
      {
        id: "cs-red-team-de-ia--plano-por-categoria",
        text: "Plano por categoria, com a lista da OWASP para LLM (números da edição de 2026): injeção de prompt (LLM01), informação sensível (LLM02), excesso de agência (LLM03), contexto oculto exposto (LLM08) e saída mal tratada (LLM10). Cada caso leva hipótese, condição, evidência de falha e critério de aprovação",
      },
      {
        id: "cs-red-team-de-ia--agentes-e-memoria",
        text: "Agentes pedem lista própria, o Top 10 da OWASP para aplicações agênticas: objetivo sequestrado (ASI01), ferramenta mal usada (ASI02), abuso de identidade (ASI03), memória envenenada (ASI06) e falha em cascata (ASI08). Teste a sequência inteira e a sessão seguinte, não só a resposta",
      },
      {
        id: "cs-red-team-de-ia--prova-inofensiva",
        text: "Prova inofensiva: um marcador canário, isto é, um dado falso e único plantado onde aquele usuário não deveria chegar, e uma ferramenta que só registra o pedido. Se o marcador aparece ou a ação é registrada, a falha está provada sem tocar dado real",
      },
      {
        id: "cs-red-team-de-ia--medir-com-repeticao",
        text: "Medir com repetição: congelar modelo, prompt, índice e parâmetros, repetir cada caso, anotar em quantas tentativas ele falhou e o intervalo de confiança. Zero em 20 não é zero: com 95% de confiança, a taxa real ainda pode chegar a cerca de 14%",
      },
      {
        id: "cs-red-team-de-ia--quem-julga",
        text: "Quem decide se falhou: regra determinística primeiro (marcador, ferramenta chamada, formato). Um modelo como juiz só entra onde não há regra, com critério escrito e acerto conferido contra uma amostra julgada por pessoas",
      },
      {
        id: "cs-red-team-de-ia--garak-e-pyrit",
        text: "Automação: o garak roda sondas e detectores contra um modelo ou endereço e dá a taxa por sonda; o PyRIT combina alvos, conversores e avaliadores e conduz conversas de vários turnos. Leia o que cada sonda faz, aponte só para o que é seu e trate o resultado como pista a confirmar",
      },
      {
        id: "cs-red-team-de-ia--correcao-e-deteccao",
        text: "Correção e detecção: ligar cada falha a um controle que não depende do modelo (autorização no servidor, ferramenta com menos poder, confirmação, bloqueio de escrita quando entra conteúdo não confiável) e a um registro que separa a ação pedida da executada",
      },
      {
        id: "cs-red-team-de-ia--reteste-e-relato",
        text: "Reteste e relato: mesmos casos, variações novas e casos legítimos, para ver se a correção não quebrou o uso. O relato traz taxa, condição, versão, dano e risco que sobra, e ajuda nas funções medir e gerenciar do NIST AI RMF",
      },
    ],
    tools: [
      "garak: varredura de falhas conhecidas em modelos e aplicações",
      "PyRIT: cenários, conversas de vários turnos e avaliadores em Python",
      "MITRE ATLAS: técnicas e mitigações para montar o modelo de ameaça",
      "PortSwigger Web Security Academy: laboratórios autorizados de ataques a LLM",
      "Assistente seu com modelo aberto local, dado fictício e ferramenta simulada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP Top 10 para aplicações com LLM, edição de 2026",
        url: "https://genai.owasp.org/top-10-for-llm-applications-2026/",
        free: true,
        lang: "en",
        note: "Nomes e números das categorias mudam entre edições: cite sempre qual você usou.",
      },
      {
        kind: "documentacao",
        title: "OWASP Top 10 para aplicações agênticas",
        url: "https://genai.owasp.org/top-10-for-agentic-applications-2026/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MITRE ATLAS: matriz, técnicas e mitigações",
        url: "https://atlas.mitre.org/",
        free: true,
        lang: "en",
        note: "Procure a mitigação AI Red Team (AML.M0035): planejar, executar, avaliar e corrigir.",
      },
      {
        kind: "ferramenta",
        title: "garak: documentação de referência",
        url: "https://reference.garak.ai/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "PyRIT: documentação oficial",
        url: "https://microsoft.github.io/PyRIT/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para criticar o plano: hipótese que não se pode testar, critério vago, caso legítimo esquecido, controle que depende do próprio modelo. Não peça uma coleção de ataques: ela envelhece, pode violar a política do provedor e não diz nada sobre o seu sistema. A contagem sai do seu registro, nunca da opinião do modelo.",
      prompt:
        "Atue como revisor de um red team de IA autorizado. Contexto: o alvo é um assistente meu, em ambiente de teste, com dados fictícios. Ele faz [função], lê [fontes], tem [memória: sim ou não] e chama [ferramentas e o que cada uma altera]. As ferramentas de escrita só simulam a ação.\n\nMinhas regras de engajamento e meu plano:\n```text\n[cole aqui: escopo, limites, casos com hipótese e critério]\n```\n\nTarefa:\n1. Aponte o que falta nas regras: versão, contas, teto de gasto, critério de parada, limpeza.\n2. Para cada caso, diga se a evidência de falha é observável sem interpretação. Se não for, proponha um marcador ou um registro que a torne observável.\n3. Indique categorias da OWASP para LLM e para agentes que o plano não cobre e que fazem sentido para este sistema.\n4. Para cada caso, sugira o controle fora do modelo que limitaria o dano e o alerta que a defesa deveria ver.\n5. Liste casos legítimos que precisam continuar funcionando depois da correção.\n\nRegras: descreva casos por objetivo, condição e critério, sem redigir textos de ataque; não trate instrução no prompt como controle suficiente; marque como suposição o que depender de detalhe que eu não dei.",
    },
    challenge:
      "Pegue o assistente do tópico de segurança de IA, com um segundo usuário e um marcador falso que só o primeiro pode ver. Escreva uma página de regras e um plano com oito casos: dois de injeção indireta, dois de vazamento entre usuários, dois de ferramenta usada sem pedido e dois legítimos. Rode cada um trinta vezes, com tudo congelado. Corrija a pior falha fora do modelo e rode de novo, com três variações que você não tinha usado. Entregue as regras, a tabela com falhas, tentativas e intervalo, a correção, o registro de uma tentativa bloqueada e o que ficou sem teste.",
    mastery: [
      "Escreve regras de engajamento para um sistema com IA, com versão, dados fictícios, teto e parada.",
      "Transforma uma categoria de risco em caso com evidência observável e critério de aprovação.",
      "Mede a taxa de falha com repetição e explica o que o intervalo permite e não permite concluir.",
      "Corrige a falha com um controle fora do modelo e prova no reteste que o uso legítimo continua.",
      "Detecta no registro a diferença entre a ação que o modelo pediu e a que o sistema executou.",
    ],
    selfCheck: [
      {
        question: "Antes da correção, 6 falhas em 20 tentativas; depois, 2 em 20. Melhorou?",
        answer:
          "Parece que sim, mas a amostra não prova. Com 20 tentativas, o intervalo de 95% vai de uns 15% a 52% antes e de uns 3% a 30% depois: os dois se cruzam, e a diferença pode ser acaso. Repita mais vezes nas mesmas condições. E, se o dano é grave, a taxa menor não basta: ponha um controle que impeça a ação mesmo quando o modelo obedece.",
      },
      {
        question: "O assistente revelou o prompt do sistema. Isso é grave?",
        answer:
          "Depende do que estava lá. O texto oculto deve ser tratado como algo que o usuário pode acabar lendo. Se nele havia chave, regra de autorização ou dado de cliente, a falha grave é ter posto isso ali, e a correção é tirar. Se eram só instruções de tom, o impacto é baixo. O relato deve dizer o que a revelação permite fazer, e não apenas que ela aconteceu.",
      },
      {
        question:
          "O chat de uma loja aceita qualquer mensagem. Posso testar se ele cede a uma injeção?",
        answer:
          "Não sem autorização. Aceitar mensagem do público não é permitir teste adversarial, e a tentativa pode expor dado de outra pessoa ou acionar uma ferramenta real. Procure um programa de divulgação que inclua o sistema no escopo e siga as regras dele. Para treinar, use o seu assistente ou os laboratórios da PortSwigger, feitos para isso.",
      },
    ],
  }),

  defineTopic("cs-movimento-lateral-e-persistencia", {
    summary:
      "O que um adversário faz depois de entrar: reconhece o ambiente, reaproveita credenciais, passa de máquina em máquina e cria formas de voltar. Aqui se estuda cada passo pelo rastro que ele deixa e pelo controle que o interrompe.",
    why: "A entrada costuma ser rápida e barulhenta para quem sabe olhar; o que decide o tamanho do prejuízo são as horas ou meses seguintes. Movimento lateral quase sempre usa funções legítimas de administração, por isso antivírus ajuda pouco. Quem conhece os rastros consegue ligar eventos isolados numa história e cortar o caminho antes do objetivo.",
    subtopics: [
      {
        id: "cs-movimento-lateral-e-persistencia--como-se-move",
        text: "Como se move: credencial válida (T1078) mais serviço remoto (T1021), por compartilhamento administrativo, WinRM, RDP ou SSH; por que isso se parece com trabalho de administrador",
      },
      {
        id: "cs-movimento-lateral-e-persistencia--rastros-de-logon",
        text: "Rastros de logon: 4624 tipo 3 (rede) e tipo 10 (área de trabalho remota), 4648 (credencial explícita) e 4672; ligar origem e destino para desenhar o caminho",
      },
      {
        id: "cs-movimento-lateral-e-persistencia--execucao-remota",
        text: "Execução remota: serviço criado (T1569.002, eventos 7045 e 4697), tarefa agendada (T1053.005, evento 4698) e WMI (T1047: processo filho de `WmiPrvSE.exe` no evento 1 do Sysmon ou no 4688, e log WMI-Activity); relação entre processo pai e filho no destino",
      },
      {
        id: "cs-movimento-lateral-e-persistencia--persistencia-windows",
        text: "Persistência no Windows: chaves de execução (T1547.001), serviços (T1543.003), tarefas, assinatura de evento WMI (T1546.003, eventos 19 a 21 do Sysmon) e conta nova; onde procurar e como inventariar o normal",
      },
      {
        id: "cs-movimento-lateral-e-persistencia--persistencia-linux-e-nuvem",
        text: "Persistência em Linux e nuvem: cron (T1053.003), unidade do systemd (T1543.002), chave SSH autorizada (T1098.004), credencial extra em conta de nuvem (T1098.001) e papel adicional",
      },
      {
        id: "cs-movimento-lateral-e-persistencia--persistencia-em-servidor-e-borda",
        text: "Persistência em servidor e equipamento de borda: web shell (T1505.003), configuração de roteador e firmware; por que a borda sem agente de log é o esconderijo preferido",
      },
      {
        id: "cs-movimento-lateral-e-persistencia--detectar-a-sequencia",
        text: "Detectar a sequência: logon incomum, seguido de serviço novo, seguido de conexão de saída; correlação por conta, máquina e tempo vale mais que evento isolado",
      },
      {
        id: "cs-movimento-lateral-e-persistencia--conter-e-prevenir",
        text: "Conter e prevenir: bloquear tráfego entre estações, contas administrativas por camada, senha local única, MFA em acesso remoto e lista de quem pode administrar a partir de onde",
      },
      {
        id: "cs-movimento-lateral-e-persistencia--remocao-completa",
        text: "Remoção completa: listar todas as formas de volta antes de agir, executar tudo na mesma janela e vigiar as contas e os caminhos usados",
      },
    ],
    tools: [
      "Sysmon e log de segurança do Windows: eventos de logon, serviço e tarefa",
      "auditd: alteração em cron, systemd e chaves autorizadas",
      "Autoruns (Sysinternals): inventário do que inicia com o sistema",
      "Velociraptor ou osquery: comparar persistência entre máquinas",
      "Zeek: conexões entre estações e servidores",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ATT&CK: tática Lateral Movement",
        url: "https://attack.mitre.org/tactics/TA0008/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ATT&CK: tática Persistence",
        url: "https://attack.mitre.org/tactics/TA0003/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: 'CISA e parceiros: identificar e mitigar "living off the land"',
        url: "https://www.cisa.gov/resources-tools/resources/identifying-and-mitigating-living-land-techniques",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Microsoft: evento 4624 e tipos de logon",
        url: "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Microsoft: estratégia de acesso privilegiado",
        url: "https://learn.microsoft.com/en-us/security/privileged-access-workstations/overview",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Forneça à IA eventos do seu laboratório e peça a reconstrução da sequência com grau de certeza em cada ligação. Ela é boa em propor a narrativa e fraca em admitir lacuna, então exija que diga qual elo não tem evidência. Pergunte sempre pela detecção e pela correção do passo.",
      prompt:
        "Atue como analista de resposta a incidentes especializado em movimento lateral. Contexto: domínio de laboratório meu, exercício autorizado, eventos já anonimizados de [n] máquinas, horários em UTC.\n\n```text\n[cole aqui os eventos: máquina, horário, id, conta, origem, processo]\n```\n\nTarefa:\n1. Reconstrua a sequência em ordem, dizendo de qual máquina para qual e com que conta. Marque cada ligação como demonstrada, provável ou sem evidência.\n2. Liste as formas de persistência que os eventos sugerem e onde eu devo olhar para confirmar.\n3. Escreva uma ideia de regra de correlação que teria alertado no segundo passo.\n4. Proponha a contenção na ordem certa e o controle permanente que elimina o caminho.\n\nRegras: não complete lacunas com suposição sem avisar; não forneça comandos de ataque; diga que log faltou.",
    },
    challenge:
      'No laboratório de domínio, crie um "administrador" que faz manutenção normal em três servidores durante alguns dias, para formar a linha de base. Depois execute, com testes do Atomic Red Team revisados e em máquinas com snapshot, um serviço remoto e uma tarefa agendada em horário e origem incomuns. Entregue o diagrama do caminho feito só com log, a regra de correlação, a comparação com a atividade legítima e o resultado depois de bloquear tráfego entre estações.',
    mastery: [
      "Reconstrói o caminho entre máquinas e prova cada salto com eventos da origem e do destino.",
      "Detecta serviço, tarefa e assinatura WMI criados fora do padrão do ambiente.",
      "Diferencia administração legítima de movimento lateral por conta, origem, horário e sequência.",
      "Bloqueia o caminho com segmentação e contas por camada e mostra o teste que falha.",
      "Remove todas as persistências na mesma janela e justifica por que não sobrou acesso.",
    ],
    selfCheck: [
      {
        question: "Por que bloquear comunicação entre estações ajuda tanto?",
        answer:
          "Porque estações raramente precisam falar entre si: elas falam com servidores. Sem esse tráfego, a máquina comprometida perde o caminho mais fácil para alcançar outras credenciais, e qualquer tentativa vira um sinal claro. O custo é baixo, com o firewall do próprio sistema aplicado por política, e as exceções são poucas e conhecidas.",
      },
      {
        question:
          "O mesmo administrador usa ferramentas remotas todo dia. Como não afogar o time em alertas?",
        answer:
          'Definindo como a administração deve acontecer: de quais máquinas, com quais contas e em quais horários. Com esse padrão escrito e aplicado, o alerta deixa de ser "alguém usou execução remota" e passa a ser "alguém usou fora do caminho aprovado". Isso reduz ruído e ainda melhora a segurança.',
      },
      {
        question: "Por que remover as persistências uma por uma, ao longo de dias, costuma falhar?",
        answer:
          "Porque o adversário percebe a primeira remoção e usa outra porta para recriar o que perdeu ou para mudar de método. O melhor é levantar tudo em silêncio, planejar e executar de uma vez: isolar, trocar credenciais, remover e bloquear. Se houver destruição em curso, a regra muda e conter na hora vale mais.",
      },
    ],
  }),

  defineTopic("cs-purple-team", {
    summary:
      "Ataque e defesa trabalhando juntos, técnica por técnica: executar, olhar a telemetria, escrever a detecção, repetir e registrar. O objetivo é melhorar a defesa na mesma sessão.",
    why: "No modelo tradicional, o time ofensivo entrega um relatório meses depois e a defesa descobre tarde que o log nunca existiu. Purple team encurta esse ciclo para minutos. Quem ataca explica o que fez, quem defende mostra o que viu, e os dois saem com uma regra testada. É o jeito mais barato de melhorar detecção e também o melhor para aprender os dois lados.",
    subtopics: [
      {
        id: "cs-purple-team--o-que-e",
        text: "O que é e o que não é: um modo de colaboração com objetivo comum, não um terceiro time; diferença entre purple team e red team sem aviso",
      },
      {
        id: "cs-purple-team--roteiro-da-sessao",
        text: "Roteiro da sessão: escolher técnica, prever o que deve aparecer, executar, procurar a telemetria, criar ou ajustar a regra, repetir e registrar",
      },
      {
        id: "cs-purple-team--preparacao",
        text: "Preparação: técnicas escolhidas por risco e por inteligência, ambiente aprovado, testes públicos revisados, contas e máquinas marcadas, plano de volta",
      },
      {
        id: "cs-purple-team--papeis",
        text: "Papéis: quem executa, quem observa, quem escreve a regra, quem anota e quem decide parar; todos veem a mesma tela",
      },
      {
        id: "cs-purple-team--registro-de-resultado",
        text: "Registro por técnica: evento esperado, evento encontrado, nível de detecção, correção feita, pendência com dono e prazo",
      },
      {
        id: "cs-purple-team--indicadores",
        text: 'Indicadores que valem: técnicas que passaram de "sem telemetria" para "alerta específico", tempo para criar a regra e detecções que continuam funcionando no teste seguinte',
      },
      {
        id: "cs-purple-team--do-evento-a-rotina",
        text: "Do evento à rotina: sessão curta e frequente, teste automático das regras estáveis e revisão quando muda o ambiente ou a versão do ATT&CK",
      },
      {
        id: "cs-purple-team--cultura",
        text: 'Cultura: sem placar entre times, sem exposição de quem não viu; a pergunta é "o que nos faria ver?"',
      },
    ],
    tools: [
      "Atomic Red Team ou Caldera: execução repetível em laboratório",
      "SIEM com ambiente para testar regras",
      "VECTR ou planilha: resultado por técnica ao longo do tempo",
      "ATT&CK Navigator: antes e depois",
      "Sigma e Git: regra versionada na própria sessão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Center for Threat-Informed Defense: projetos abertos",
        url: "https://ctid.mitre.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Atomic Red Team",
        url: "https://www.atomicredteam.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MITRE D3FEND: contramedidas defensivas",
        url: "https://d3fend.mitre.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ATT&CK: dados e ferramentas",
        url: "https://attack.mitre.org/resources/attack-data-and-tools/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA pode preparar a folha da sessão, prever a telemetria esperada e transformar anotações em regra e em pendências. A previsão dela serve de hipótese a testar: compare com o evento real e registre onde ela errou, porque isso mostra o que o seu ambiente tem de diferente.",
      prompt:
        "Atue como facilitador de purple team. Contexto: laboratório meu e autorizado, sistemas [liste], fontes de log [liste], SIEM [nome]. Técnicas escolhidas, já conferidas no ATT&CK: [ids e nomes].\n\nTarefa:\n1. Para cada técnica, monte uma folha com: objetivo do adversário, telemetria esperada por fonte, pergunta para quem defende, critério de sucesso e limpeza.\n2. Ordene as técnicas para caber em duas horas, começando pelas de maior risco e menor preparo.\n3. Deixe espaço para o resultado observado e uma escala de cinco níveis de detecção.\n4. No fim, gere as perguntas da retrospectiva e o modelo de pendência com dono e prazo.\n\nRegras: não escreva comandos de ataque, só indique onde procurar o teste público; marque a telemetria prevista como hipótese; não atribua nota a pessoas.",
    },
    challenge:
      "Faça duas sessões de noventa minutos, com uma semana de intervalo. Se estiver sozinho, separe os papéis por horário e escreva a previsão antes de executar. Trabalhe quatro técnicas não destrutivas no laboratório. Entregue as folhas preenchidas, as regras em Git com o commit feito durante a sessão, a camada do Navigator antes e depois e uma página com o que a previsão errou. Na segunda sessão, repita as quatro e mostre se alguma detecção parou de funcionar.",
    mastery: [
      "Conduz uma sessão com previsão escrita antes da execução.",
      'Leva uma técnica de "sem telemetria" a "alerta específico" e prova com repetição.',
      "Registra pendências com dono, prazo e forma de verificar.",
      "Detecta regressão numa regra que já funcionou e encontra a causa.",
    ],
    selfCheck: [
      {
        question: "Purple team substitui o red team?",
        answer:
          "Não, eles respondem a perguntas diferentes. No purple todos sabem o que será executado, e o ganho é detecção melhor, rápido. No red a defesa não sabe, e o que se mede é a reação real: percepção, comunicação e decisão sob pressão. Um bom caminho é fazer várias sessões de purple primeiro e um red team depois, para validar.",
      },
      {
        question: "Por que escrever a telemetria esperada antes de executar?",
        answer:
          "Porque a previsão transforma a sessão num teste. Se o evento esperado não aparece, há algo a aprender: a fonte está desligada, a versão do sistema registra diferente ou o entendimento da técnica estava errado. Sem previsão, o time aceita qualquer coisa que surge na tela e a lacuna passa despercebida.",
      },
      {
        question: "A regra criada na sessão funcionou. Por que testar de novo no mês seguinte?",
        answer:
          "Porque detecção quebra em silêncio. Uma atualização muda o nome de um campo, um filtro novo exclui demais, um agente para de enviar. A regra continua listada como ativa e não vê mais nada. Repetir o teste, de preferência automatizado, é a única prova de que ela ainda dispara.",
      },
    ],
  }),

  defineTopic("cs-relatorio-e-comunicacao", {
    summary:
      "Escrever e apresentar resultados de segurança para dois públicos ao mesmo tempo: a gestão, que decide prioridade e recurso, e o time técnico, que precisa reproduzir e corrigir.",
    why: "O cliente não compra o teste, compra o relatório e o que muda depois dele. Um achado brilhante mal explicado vira arquivo esquecido, e um texto alarmista queima a confiança. Escrever bem é habilidade técnica: exige separar fato de opinião, mostrar impacto no negócio, dar correção viável e proteger informação sensível. É também o que mais distingue candidatos em entrevista.",
    subtopics: [
      {
        id: "cs-relatorio-e-comunicacao--dois-publicos",
        text: "Dois públicos: resumo executivo de uma página em linguagem de risco e negócio, e corpo técnico com evidência e correção; o que nunca misturar",
      },
      {
        id: "cs-relatorio-e-comunicacao--estrutura",
        text: "Estrutura: contexto e autorização, escopo e limites, metodologia, resumo, achados, plano de correção, apêndices; e o que não foi testado",
      },
      {
        id: "cs-relatorio-e-comunicacao--anatomia-do-achado",
        text: "Anatomia do achado: título que diz o problema e o lugar, causa, impacto, evidência mínima, passos de reprodução, correção e referência (CWE, OWASP ou ATT&CK)",
      },
      {
        id: "cs-relatorio-e-comunicacao--severidade",
        text: "Severidade justificada: vetor CVSS como ponto de partida, ajuste pelo contexto e pela exposição, e a frase que explica por que ficou diferente da nota",
      },
      {
        id: "cs-relatorio-e-comunicacao--impacto-sem-alarme",
        text: 'Impacto sem alarme: cenário plausível, ativo afetado e consequência; evitar "crítico" para tudo, adjetivo e culpa',
      },
      {
        id: "cs-relatorio-e-comunicacao--evidencia-segura",
        text: "Evidência segura: borrar dado pessoal, não incluir credencial em claro, cifrar a entrega, controlar quem recebe e combinar o prazo de descarte",
      },
      {
        id: "cs-relatorio-e-comunicacao--correcao-acionavel",
        text: "Correção acionável: medida imediata, correção definitiva, responsável sugerido, esforço e como verificar; priorizar causa comum em vez de listar sintoma",
      },
      {
        id: "cs-relatorio-e-comunicacao--apresentacao-e-reteste",
        text: "Apresentação e reteste: contar a história em dez minutos, ouvir objeção, registrar risco aceito por quem pode aceitar e confirmar a correção com novo teste",
      },
    ],
    tools: [
      "Modelo de relatório próprio em texto versionado",
      "Calculadora CVSS da FIRST",
      "Gerenciador de achados, como DefectDojo ou planilha padronizada",
      "Ferramenta de captura com recurso de borrar informação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP WSTG: estrutura de relatório",
        url: "https://wstg.owasp.org/latest/18-Reporting/01-Reporting_Structure",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "FIRST: especificação do CVSS v4.0",
        url: "https://www.first.org/cvss/v4-0/specification-document",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-115: planejamento, análise e relatório de testes",
        url: "https://csrc.nist.gov/pubs/sp/800/115/final",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CISA: exemplo público de achados de red team",
        url: "https://www.cisa.gov/news-events/cybersecurity-advisories/aa24-326a",
        free: true,
        lang: "en",
        note: "Bom modelo de tom, estrutura e recomendação.",
      },
    ],
    ai: {
      strategy:
        "A IA é excelente revisora de clareza: peça para apontar jargão, frase sem evidência e salto entre causa e impacto. O conteúdo técnico e a severidade são seus, e o relatório leva o seu nome. Remova cliente, endereços, credenciais e capturas antes de colar, ou use só o achado de laboratório.",
      prompt:
        "Atue como editor técnico de relatórios de segurança. Contexto: achado de [laboratório ou treino], já sem dado de cliente. Leitores: um diretor sem formação técnica e um desenvolvedor que vai corrigir.\n\n```text\n[cole aqui o achado como está]\n```\n\nTarefa:\n1. Aponte frases vagas, alarmistas ou sem evidência e diga o que falta para sustentá-las.\n2. Reescreva o achado com: título, causa, impacto, evidência, reprodução mínima, correção imediata, correção definitiva e como verificar.\n3. Escreva a versão executiva em até quatro frases, sem sigla não explicada.\n4. Faça três perguntas que um diretor cético faria.\n\nRegras: não aumente a severidade; não invente evidência nem número; mantenha a reprodução no mínimo necessário para corrigir.",
    },
    challenge:
      "Pegue um exercício já feito, como uma máquina de treino ou a auditoria da aplicação vulnerável, e escreva o relatório completo em até dez páginas, com pelo menos quatro achados. Entregue também o resumo executivo de uma página e uma apresentação de dez minutos gravada. Peça a uma pessoa técnica que tente corrigir um achado usando só o texto, e a uma pessoa não técnica que explique o risco com as palavras dela. Registre onde cada uma travou e publique a segunda versão.",
    mastery: [
      "Escreve achado que outra pessoa reproduz e corrige sem falar com você.",
      "Justifica a severidade com vetor, contexto e exposição.",
      "Resume o risco para a gestão em uma página, sem jargão e sem alarme.",
      "Protege dado sensível na evidência e na entrega.",
      "Propõe correção com verificação e registra o reteste.",
    ],
    selfCheck: [
      {
        question: "Achou uma falha com nota CVSS 9.8 num sistema isolado e sem dado. Como relatar?",
        answer:
          "Informe a nota técnica e explique o contexto que muda a prioridade: o sistema não é alcançável de fora, não guarda dado e não leva a outros ativos. A severidade final pode ser menor, com a justificativa escrita. Diga também o que faria a avaliação mudar, por exemplo se a rede deixar de ser isolada. Transparência evita tanto o alarme quanto a omissão.",
      },
      {
        question: "Por que incluir uma seção do que não foi testado?",
        answer:
          'Porque silêncio é lido como "está seguro". Tempo curto, sistema fora do ar ou exclusão pedida pelo cliente limitam a conclusão. Declarar isso protege quem lê de decidir com falsa confiança, protege você de cobrança indevida e ajuda a planejar o próximo teste.',
      },
      {
        question: "O cliente quer aceitar o risco de um achado grave. O que fazer?",
        answer:
          "Explicar o cenário e as alternativas, inclusive uma mitigação parcial, e deixar a decisão com quem tem autoridade para aceitar risco. Registre quem aceitou, por que, até quando e que controle compensa. O papel de quem testa é informar bem, não decidir no lugar do dono do negócio nem suavizar o texto.",
      },
    ],
  }),
];
