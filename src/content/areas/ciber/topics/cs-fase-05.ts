import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const CS_FASE_05: Topic[] = [
  defineTopic("cs-logs-e-siem", {
    summary:
      "Transformar o que os sistemas registram em algo pesquisável: escolher fontes, padronizar horário e campos, centralizar num SIEM e saber quais perguntas os logs respondem antes que o incidente aconteça.",
    why: 'Quando algo dá errado, a primeira pergunta é "o que aconteceu?", e só os registros respondem. Se o log não foi ligado, ficou na máquina invadida ou está com o relógio errado, a investigação vira palpite. Quem entende telemetria escolhe o que coletar pelo risco, não pelo volume, e descobre o buraco de visibilidade antes do atacante.',
    subtopics: [
      {
        id: "cs-logs-e-siem--fontes-de-log",
        text: "Fontes que mais respondem perguntas: autenticação, criação de processo, DNS, proxy, firewall, e-mail, nuvem e aplicação; que pergunta cada uma responde e o que ela não mostra",
      },
      {
        id: "cs-logs-e-siem--windows-eventos",
        text: "Correlação de eventos do Windows: várias falhas 4625 seguidas de um 4624 na mesma conta; 4624, 4672 e 4688 ligados pelo mesmo Logon ID; conta criada (4720) e logo posta em grupo local privilegiado (4732); serviço novo (7045) depois de logon de rede; e o que vem antes de um 1102",
      },
      {
        id: "cs-logs-e-siem--sysmon-e-auditd",
        text: "Sysmon no Windows e `auditd` no Linux: processo com linha de comando, processo pai, conexão de rede e hash; por que a configuração padrão gera ruído e como começar por um conjunto pequeno de regras",
      },
      {
        id: "cs-logs-e-siem--linux-journald-syslog",
        text: "Registros no Linux: `journalctl`, syslog (RFC 5424), `/var/log/auth.log` ou `/var/log/secure` conforme a distribuição, e o envio para um coletor remoto para sobreviver à máquina comprometida",
      },
      {
        id: "cs-logs-e-siem--tempo-e-fuso",
        text: "Relógio sincronizado por NTP, registro em UTC e fuso declarado: sem isso a linha do tempo mistura causa e efeito",
      },
      {
        id: "cs-logs-e-siem--normalizacao",
        text: "Coleta, parsing e normalização: o mesmo usuário aparece como `user`, `usuario` e `TargetUserName`; um esquema comum, como o Elastic Common Schema, permite uma busca só para todas as fontes",
      },
      {
        id: "cs-logs-e-siem--siem-na-pratica",
        text: "SIEM (Security Information and Event Management) por dentro: agente, índice, busca, correlação, painel e alerta; montar Wazuh ou Elastic em laboratório e acompanhar um evento da origem até a tela",
      },
      {
        id: "cs-logs-e-siem--retencao-integridade-privacidade",
        text: "Retenção, integridade e privacidade: quanto tempo guardar, quem pode apagar, cópia somente de escrita, e a LGPD aplicada ao log (nunca registrar senha, token ou dado pessoal sem necessidade)",
      },
      {
        id: "cs-logs-e-siem--cobertura-e-saude",
        text: "Cobertura e saúde da coleta: inventário de quais máquinas enviam log, alerta para fonte que ficou muda e detecção de adulteração (evento 1102, técnica T1685.005 do ATT&CK)",
      },
    ],
    tools: [
      "Wazuh: plataforma aberta de coleta, correlação e alerta para o laboratório",
      "Elastic Stack ou OpenSearch: busca, painéis e regras",
      "Sysmon: telemetria detalhada de processos e rede no Windows",
      "auditd e journald: registro nativo no Linux",
      "Zeek e Suricata: metadados e alertas de rede",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Wazuh: guia de início",
        url: "https://documentation.wazuh.com/current/getting-started/index.html",
        free: true,
        lang: "en",
        note: "Instalação em máquina única, suficiente para laboratório.",
      },
      {
        kind: "documentacao",
        title: "Sysmon (Microsoft Sysinternals)",
        url: "https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon",
        free: true,
        lang: "en",
        note: "Lista oficial de eventos e formato da configuração.",
      },
      {
        kind: "norma",
        title: "NIST SP 800-92: Guide to Computer Security Log Management",
        url: "https://csrc.nist.gov/pubs/sp/800/92/final",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Elastic Common Schema: referência de campos",
        url: "https://www.elastic.co/docs/reference/ecs",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Microsoft: eventos a monitorar no Active Directory",
        url: "https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/appendix-l--events-to-monitor",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traduzir um evento bruto em português, sugerir campos a normalizar e montar a primeira versão de uma consulta. Quem confirma o significado de cada campo é a documentação do fabricante, e quem confirma a consulta é um evento que você mesmo gerou no laboratório. Nunca cole log de produção num serviço externo: ele tem usuário, IP, nome de máquina e às vezes segredo.",
      prompt:
        "Atue como engenheiro de detecção que me ensina a ler logs. Contexto: laboratório meu, isolado, com [Windows ou Linux e versão] enviando para [Wazuh ou Elastic]. Abaixo está um evento que eu mesmo gerei, já sem dados reais.\n\nTarefa:\n1. Explique cada campo do evento em português e diga qual pergunta de investigação ele ajuda a responder.\n2. Diga o que este evento NÃO prova e qual outra fonte eu precisaria consultar.\n3. Proponha uma busca na linguagem do meu SIEM e um caso de teste para eu confirmar que ela funciona.\n\nRegras: não invente campo que não aparece no evento; quando o significado depender da versão do sistema, diga e aponte a página oficial que devo abrir; separe fato de suposição.\n\n```text\n[cole aqui o evento anonimizado]\n```",
    },
    challenge:
      "Em laboratório seu, instale um SIEM aberto numa máquina e ligue dois agentes, um Windows com Sysmon e um Linux com `auditd`. Gere cinco eventos conhecidos (logon certo, logon errado, conta criada, serviço novo, consulta de DNS) e localize cada um pela busca. Entregue uma tabela com evento, fonte, campo que o identifica, consulta usada e horário na origem e no SIEM. Depois desligue um agente e mostre como você perceberia o silêncio.",
    mastery: [
      "Explica qual fonte de log responde a uma pergunta de investigação e o que ela deixa de fora.",
      "Acompanha um evento do sistema de origem até a busca no SIEM e identifica em que etapa ele se perde.",
      "Corrige diferença de relógio e de fuso antes de montar uma linha do tempo.",
      "Detecta fonte que parou de enviar log e log de segurança que foi apagado.",
    ],
    selfCheck: [
      {
        question: "Por que enviar o log para outra máquina, se ele já está gravado no disco local?",
        answer:
          "Porque quem ganha privilégio de administrador na máquina pode apagar ou editar o que está nela. A cópia remota, enviada quase em tempo real e com permissão só de escrita para o agente, preserva a história até o instante da adulteração. A própria interrupção do envio, ou o evento 1102 no Windows, passa a ser um sinal a investigar.",
      },
      {
        question: "Coletar tudo é a estratégia mais segura?",
        answer:
          "Não. Volume sem pergunta encarece o armazenamento, deixa a busca lenta e esconde o que importa. É melhor partir dos riscos e das técnicas prováveis, listar que evento mostraria cada uma e coletar isso com boa qualidade e retenção definida. Depois se amplia, medindo quais lacunas apareceram nas investigações.",
      },
      {
        question: "Um evento 4624 prova que a pessoa dona da conta entrou na máquina?",
        answer:
          "Prova que uma autenticação com aquela conta teve sucesso, não quem estava no teclado. É preciso olhar o tipo de logon (interativo, de rede, por área de trabalho remota), a origem, o horário e o que aconteceu em seguida. Conta roubada também gera 4624.",
      },
    ],
  }),

  defineTopic("cs-soc-e-triagem", {
    summary:
      "Como funciona um SOC por dentro: papéis, fila de alertas, triagem com hipótese e evidência, enriquecimento, escalonamento, registro da decisão e as métricas que ajudam em vez de atrapalhar.",
    why: "Um alerta só vale se alguém decide o que fazer com ele. Sem método, o analista fecha tudo como falso positivo no fim do turno ou escala tudo e afoga o time de resposta. Triagem é a habilidade de chegar a uma decisão defensável com informação incompleta, em pouco tempo, e deixar escrito por que decidiu assim. É também a porta de entrada mais comum da carreira.",
    subtopics: [
      {
        id: "cs-soc-e-triagem--o-que-e-um-soc",
        text: "O que é um SOC (Security Operations Center): pessoas, processo e tecnologia; modelos interno, terceirizado e híbrido; diferença entre SOC, CSIRT e NOC",
      },
      {
        id: "cs-soc-e-triagem--papeis-e-escalonamento",
        text: "Papéis: triagem, investigação, engenharia de detecção, hunting e gestão; critérios escritos para escalar e o que precisa ir junto com o caso",
      },
      {
        id: "cs-soc-e-triagem--vocabulario-do-alerta",
        text: "Verdadeiro positivo, falso positivo, verdadeiro positivo benigno e falso negativo: por que os quatro casos pedem ações diferentes",
      },
      {
        id: "cs-soc-e-triagem--metodo-de-triagem",
        text: "Método de triagem: entender a regra que disparou, formular hipóteses concorrentes, buscar a evidência que derruba cada uma e só então classificar",
      },
      {
        id: "cs-soc-e-triagem--contexto-e-enriquecimento",
        text: "Enriquecimento: dono e criticidade do ativo, função do usuário, histórico da conta, prevalência do arquivo e reputação; cuidado para não enviar arquivo ou URL interna a serviço público",
      },
      {
        id: "cs-soc-e-triagem--casos-recorrentes",
        text: "Casos do dia a dia: logon impossível, muitas falhas seguidas de sucesso, PowerShell com linha suspeita, phishing reportado, antivírus que bloqueou; perguntas certas para cada um",
      },
      {
        id: "cs-soc-e-triagem--edr-e-isolamento",
        text: "EDR no turno: o agente registra processo, arquivo, rede e autenticação em cada máquina; ler a árvore de processos, isolar a máquina sem desligar e saber quem autoriza. O XDR junta e-mail, identidade e nuvem. Limite: máquina sem agente, agente mudo e equipamento que não o aceita são ponto cego",
      },
      {
        id: "cs-soc-e-triagem--registro-do-caso",
        text: "Registro: linha do tempo, evidência com origem, decisão, justificativa e próximo passo, de modo que outro analista continue sem perguntar nada",
      },
      {
        id: "cs-soc-e-triagem--playbooks-e-automacao",
        text: "Playbooks e automação (SOAR): automatizar coleta e enriquecimento, manter decisão de impacto com humano e ter botão de reversão",
      },
      {
        id: "cs-soc-e-triagem--metricas-e-fadiga",
        text: "Métricas úteis e fadiga de alerta: tempo até triar, tempo até conter, taxa de falso positivo por regra; por que premiar quantidade de casos fechados piora o SOC",
      },
    ],
    tools: [
      "Wazuh, Elastic Security ou outro SIEM de laboratório como fila de alertas",
      "DFIR-IRIS ou TheHive: gestão de casos e evidências",
      "CyberChef: decodificar e transformar dados localmente",
      "MISP: contexto de indicadores compartilhados",
      "Modelo de registro de caso em texto simples versionado no Git",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "NCSC: Building a Security Operations Centre",
        url: "https://www.ncsc.gov.uk/collection/building-a-security-operations-centre",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "FIRST: CSIRT Services Framework",
        url: "https://www.first.org/standards/frameworks/csirts/csirt_services_framework_v2.1",
        free: true,
        lang: "en",
        note: "Descreve os serviços de monitoramento, triagem e resposta.",
      },
      {
        kind: "documentacao",
        title: "CERT.br: materiais de apoio para CSIRTs",
        url: "https://cert.br/csirts/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "TryHackMe: trilhas de SOC em laboratório legal",
        url: "https://tryhackme.com/",
        free: true,
        lang: "en",
        note: "Parte do conteúdo exige assinatura.",
      },
    ],
    ai: {
      strategy:
        "A IA serve bem como segundo analista: peça hipóteses alternativas, perguntas que faltaram e revisão do texto do caso. Não peça o veredito. O modelo não conhece seu ambiente, não vê os outros logs e tende a concordar com a sua primeira impressão. Remova nomes, IPs e domínios internos antes de colar qualquer coisa.",
      prompt:
        'Atue como analista sênior de SOC revisando minha triagem. Contexto: ambiente de [laboratório ou treino], alerta [nome da regra], ativo do tipo [estação, servidor, conta de serviço], dados já anonimizados.\n\nMinha análise até aqui:\n[cole a linha do tempo e sua conclusão provisória]\n\nTarefa:\n1. Liste três explicações possíveis, incluindo pelo menos uma benigna, e diga que evidência confirmaria e que evidência derrubaria cada uma.\n2. Aponte saltos de lógica e afirmações sem evidência no meu texto.\n3. Sugira as duas próximas consultas de maior valor, em ordem.\n4. Diga em que condição eu deveria escalar imediatamente.\n\nRegras: não dê veredito final; não invente dado que não está no texto; marque como "suposição" tudo que não puder ser verificado com o que forneci.',
    },
    challenge:
      "Gere no laboratório dez alertas, sete benignos (atualização de software, senha digitada errada, script seu de backup) e três suspeitos (conta criada fora do horário, várias falhas seguidas de sucesso, log apagado). Embaralhe, espere um dia e faça a triagem usando só o SIEM e o seu modelo de caso. Entregue os dez registros com classificação, evidência e tempo gasto, e uma página dizendo qual regra você ajustaria e por quê.",
    mastery: [
      "Classifica um alerta com hipótese, evidência e justificativa que outra pessoa consegue refazer.",
      "Distingue falso positivo de verdadeiro positivo benigno e age de modo diferente em cada caso.",
      "Escala um incidente com linha do tempo, impacto provável e o que já foi feito.",
      "Aponta qual regra gera fadiga e propõe um ajuste que não cria ponto cego.",
    ],
    selfCheck: [
      {
        question: "Qual é a diferença entre falso positivo e verdadeiro positivo benigno?",
        answer:
          "No falso positivo, a regra disparou para algo que ela não deveria pegar: a lógica está errada ou larga demais. No verdadeiro positivo benigno, a regra funcionou, o comportamento aconteceu mesmo, mas era autorizado, como um pentest contratado ou um administrador em manutenção. O primeiro pede correção da regra; o segundo pede contexto, exceção estreita ou processo de aviso prévio.",
      },
      {
        question: "O antivírus bloqueou um arquivo malicioso. O caso está encerrado?",
        answer:
          "Não. O bloqueio mostra que aquele arquivo não rodou, mas não explica como ele chegou nem se outra coisa passou. É preciso ver a origem (e-mail, download, pendrive, outra máquina), procurar o mesmo arquivo e o mesmo remetente em outros ativos e conferir a atividade do usuário e da máquina antes e depois do bloqueio.",
      },
      {
        question: "Por que medir o analista pelo número de casos fechados é ruim?",
        answer:
          "Porque a métrica premia fechar rápido, e o jeito mais rápido de fechar é não investigar. O resultado aparece bonito no painel e aumenta o falso negativo. Métricas melhores olham qualidade: revisão por amostragem, taxa de reabertura, tempo até conter um incidente real e quantas regras foram melhoradas a partir da triagem.",
      },
    ],
  }),

  defineTopic("cs-engenharia-de-deteccao", {
    summary:
      "Escrever detecção como se escreve software: partir de um comportamento descrito no ATT&CK, conferir a telemetria, escrever regra Sigma ou YARA, testar com atividade gerada no laboratório, medir falso positivo e versionar.",
    why: "Lista de IP e hash bloqueia o ataque de ontem: o adversário troca os dois em minutos. Regras baseadas em comportamento duram mais, mas custam trabalho e erram para os dois lados. Tratar detecção como engenharia, com hipótese, teste, revisão e manutenção, é o que separa um SIEM que protege de um que só acumula alerta.",
    subtopics: [
      {
        id: "cs-engenharia-de-deteccao--attack-como-linguagem",
        text: "MITRE ATT&CK: tática (o objetivo), técnica e subtécnica (o meio), procedimento (como um grupo fez); ler uma página de técnica até a seção de detecção e mitigação, conferindo a versão, porque ids e táticas mudam",
      },
      {
        id: "cs-engenharia-de-deteccao--piramide-da-dor",
        text: "Pirâmide da dor: hash, IP e domínio são fáceis de trocar; ferramenta e comportamento custam caro ao adversário; o que isso muda na escolha do que detectar",
      },
      {
        id: "cs-engenharia-de-deteccao--da-tecnica-a-hipotese",
        text: "Da técnica à hipótese: escolher um comportamento observável, listar a fonte de dados necessária e escrever o que seria normal no seu ambiente",
      },
      {
        id: "cs-engenharia-de-deteccao--anatomia-sigma",
        text: "Anatomia de uma regra Sigma: `logsource`, `detection` com seleções e filtros, `condition`, `falsepositives`, `level` e `tags`; correlação de eventos no tempo",
      },
      {
        id: "cs-engenharia-de-deteccao--conversao-e-campos",
        text: "Conversão com o Sigma CLI para a linguagem do SIEM, pipelines de mapeamento de campos e o erro clássico: a regra converte sem erro e nunca casa porque o campo tem outro nome",
      },
      {
        id: "cs-engenharia-de-deteccao--yara-para-arquivos",
        text: "YARA para arquivos e memória: `strings`, `condition`, módulo `pe`, tamanho e cabeçalho; escolher trechos estáveis da família e evitar texto comum que aparece em programa legítimo",
      },
      {
        id: "cs-engenharia-de-deteccao--teste-e-falso-positivo",
        text: "Teste da regra: caso que deve disparar, caso parecido que não deve e execução contra semanas de log normal; registrar precisão e o que foi excluído",
      },
      {
        id: "cs-engenharia-de-deteccao--ajuste-sem-ponto-cego",
        text: "Ajuste (tuning): exceção estreita por conjunto de condições, com dono e data de revisão, em vez de excluir uma máquina ou uma pasta inteira",
      },
      {
        id: "cs-engenharia-de-deteccao--deteccao-como-codigo",
        text: "Detecção como código: regra em Git, revisão por pares, validação automática no pipeline, versão implantada rastreável e regra aposentada quando perde valor",
      },
      {
        id: "cs-engenharia-de-deteccao--cobertura-honesta",
        text: 'Cobertura honesta no ATT&CK Navigator: marcar "testado e disparou", não "existe uma regra"; por que matriz toda verde costuma ser ilusão',
      },
    ],
    tools: [
      "Sigma e Sigma CLI: escrever e converter regras",
      "YARA e YARA-X: regras para arquivos e memória",
      "ATT&CK Navigator: mapa de cobertura",
      "Atomic Red Team: testes pequenos para validar a regra em laboratório",
      "Git com revisão por pares: versionar detecções",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Sigma: regras, campos e condições",
        url: "https://sigmahq.io/docs/basics/rules.html",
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
      {
        kind: "documentacao",
        title: "ATT&CK: estratégias de detecção",
        url: "https://attack.mitre.org/detectionstrategies/",
        free: true,
        lang: "en",
        note: "Ligam cada técnica a análises e fontes de log.",
      },
      {
        kind: "documentacao",
        title: "YARA: como escrever regras",
        url: "https://yara.readthedocs.io/en/stable/writingrules.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "ATT&CK Navigator",
        url: "https://mitre-attack.github.io/attack-navigator/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA um rascunho de regra Sigma a partir de um evento real do laboratório e trate o resultado como código de estagiário: valide a sintaxe, rode o caso positivo, rode o caso negativo e meça contra log normal. O erro mais comum do modelo é inventar nome de campo ou id de técnica, então confira os dois na fonte oficial.",
      prompt:
        "Atue como engenheiro de detecção. Contexto: laboratório meu, SIEM [nome], fonte [Sysmon, auditd ou outra], técnica do ATT&CK [id e nome, já conferidos por mim em attack.mitre.org].\n\nEvento gerado por mim ao executar o teste em laboratório:\n```text\n[cole o evento anonimizado]\n```\n\nTarefa:\n1. Escreva uma regra Sigma que detecte o comportamento, não o nome do arquivo nem o hash.\n2. Liste três situações legítimas que também disparariam e proponha o filtro mais estreito para cada uma.\n3. Descreva dois casos de teste: um que deve disparar e um parecido que não deve.\n4. Diga que variações do comportamento esta regra não cobre e que fonte de dados as mostraria.\n\nRegras: use apenas campos presentes no evento; se precisar de outro, pare e diga qual; não afirme cobertura total da técnica.",
    },
    challenge:
      "Escolha uma técnica de persistência do ATT&CK que dê para simular com segurança no seu laboratório, como tarefa agendada (T1053.005). Escreva a regra Sigma, converta para o seu SIEM e valide com o teste correspondente do Atomic Red Team numa máquina virtual com snapshot. Rode a regra contra sete dias de log normal. Entregue o repositório com a regra, os dois casos de teste, a contagem de falsos positivos antes e depois do ajuste e uma nota do que a regra não vê.",
    mastery: [
      "Escreve uma regra Sigma que detecta comportamento e explica cada campo usado.",
      "Mede falso positivo com log normal e justifica cada exceção criada.",
      "Diferencia técnica coberta, técnica testada e técnica apenas documentada.",
      "Encontra por que uma regra convertida nunca dispara e corrige o mapeamento de campos.",
    ],
    selfCheck: [
      {
        question: "Por que uma regra baseada em hash envelhece rápido?",
        answer:
          "Porque qualquer mudança no arquivo, até um byte, gera outro hash. O adversário recompila ou altera a amostra sem custo. Hash continua útil para busca retroativa e para bloquear uma amostra exata, mas não descreve o comportamento. Regras sobre relação entre processos, uso incomum de ferramenta nativa ou sequência de eventos obrigam o adversário a mudar o modo de agir.",
      },
      {
        question: "A regra converteu sem erro, mas nunca disparou. O que verificar primeiro?",
        answer:
          "Se a telemetria existe e se os nomes de campo batem. Gere o comportamento no laboratório, encontre o evento bruto no SIEM e compare campo por campo com a consulta convertida. As causas comuns são fonte não coletada, pipeline de mapeamento errado, diferença de maiúsculas e valor com caminho completo quando a regra espera só o nome.",
      },
      {
        question: "O que há de errado em excluir a pasta de um software barulhento da regra?",
        answer:
          "A exclusão vira um esconderijo: qualquer coisa que rode daquela pasta deixa de ser vista. O ajuste correto combina condições, por exemplo o processo pai esperado, o binário assinado e a linha de comando conhecida, e tem dono e data de revisão. Assim o ruído cai sem abrir um ponto cego que o adversário possa usar.",
      },
    ],
  }),

  defineTopic("cs-resposta-a-incidentes", {
    summary:
      "Conduzir um incidente do alerta à lição aprendida: preparação, análise de escopo, contenção que preserva evidência, erradicação, recuperação, comunicação e obrigações legais, no modelo atual do NIST e nas práticas do CERT.br.",
    why: "Incidente é um problema técnico com relógio correndo e muita gente perguntando. Decisões apressadas, como desligar a máquina ou trocar uma única senha, destroem evidência ou avisam o adversário sem expulsá-lo. Quem ensaiou papéis, contatos e critérios antes consegue pensar durante. E no Brasil há prazo legal quando dados pessoais são afetados.",
    subtopics: [
      {
        id: "cs-resposta-a-incidentes--modelo-de-resposta",
        text: "O modelo atual do NIST: a SP 800-61 Rev. 3 organiza a resposta pelas funções do CSF 2.0 (governar, identificar, proteger, detectar, responder, recuperar); a sequência clássica preparar, analisar, conter, erradicar, recuperar e aprender continua útil como roteiro",
      },
      {
        id: "cs-resposta-a-incidentes--preparacao",
        text: "Preparação: lista de contatos fora da rede afetada, acesso de emergência, backup testado, inventário, contrato com apoio externo e autoridade definida para desligar um sistema",
      },
      {
        id: "cs-resposta-a-incidentes--copia-de-seguranca",
        text: "Cópia de segurança que sobrevive ao incidente: regra 3-2-1 (três cópias, dois tipos de mídia, uma fora do local), uma cópia desconectada ou imutável, credencial separada do domínio, quanto dado se aceita perder (RPO), em quanto tempo voltar (RTO) e restauração testada com cronômetro",
      },
      {
        id: "cs-resposta-a-incidentes--severidade-e-escopo",
        text: 'Severidade e escopo: que ativos, contas e dados foram tocados, desde quando, e por que a pergunta "é só esta máquina?" vem antes de qualquer limpeza',
      },
      {
        id: "cs-resposta-a-incidentes--contencao",
        text: "Contenção: isolar na rede sem desligar, bloquear conta e revogar sessão, segurar o que o adversário usa e decidir quando observar por mais tempo; efeito colateral de cada opção no negócio",
      },
      {
        id: "cs-resposta-a-incidentes--erradicacao-e-recuperacao",
        text: "Erradicação e recuperação: fechar a porta de entrada, remover toda persistência, trocar segredos na ordem certa, reconstruir a partir de imagem confiável e vigiar a volta",
      },
      {
        id: "cs-resposta-a-incidentes--papeis-e-comunicacao",
        text: "Papéis e comunicação: líder do incidente, investigação, operação, jurídico, comunicação e quem registra; canal alternativo quando o e-mail pode estar comprometido",
      },
      {
        id: "cs-resposta-a-incidentes--ransomware",
        text: "Ransomware: isolar, preservar amostra e nota de resgate, conferir se o backup está íntegro e fora de alcance, avaliar vazamento além da cifragem e por que pagar não garante recuperação",
      },
      {
        id: "cs-resposta-a-incidentes--obrigacoes-no-brasil",
        text: "Obrigações no Brasil: comunicação à ANPD e aos titulares em três dias úteis quando houver risco ou dano relevante (LGPD, art. 48, e Resolução CD/ANPD nº 15/2024), regras setoriais, notificação ao CERT.br ou ao CTIR Gov e registro de ocorrência",
      },
      {
        id: "cs-resposta-a-incidentes--licoes-aprendidas",
        text: "Revisão sem culpados: linha do tempo, o que detectou, o que atrasou, ações com dono e prazo, e a conferência meses depois de que foram feitas",
      },
    ],
    tools: [
      "Modelo de plano e de registro de incidente em repositório acessível fora da rede principal",
      "Velociraptor: coleta e busca em várias máquinas do laboratório",
      "DFIR-IRIS ou TheHive: casos, tarefas e evidências",
      "Lista de contatos impressa e canal de comunicação alternativo",
    ],
    resources: [
      {
        kind: "norma",
        title: "NIST SP 800-61 Rev. 3: resposta a incidentes no CSF 2.0",
        url: "https://csrc.nist.gov/pubs/sp/800/61/r3/final",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ANPD: comunicação de incidente de segurança",
        url: "https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis",
        free: true,
        lang: "pt-BR",
        note: "Quando comunicar, prazo e formulário.",
      },
      {
        kind: "documentacao",
        title: "CERT.br: materiais de apoio para CSIRTs",
        url: "https://cert.br/csirts/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "CISA: playbooks de resposta a incidentes e vulnerabilidades",
        url: "https://www.cisa.gov/resources-tools/resources/federal-government-cybersecurity-incident-and-vulnerability-response-playbooks",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NCSC: Incident management",
        url: "https://www.ncsc.gov.uk/collection/incident-management",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA na preparação e na revisão: gerar cenários de mesa, criticar o plano, procurar lacunas de papel e contato, transformar notas em linha do tempo. Durante um incidente real, não cole evidência em ferramenta pública e não execute comando sugerido sem entender o efeito: contenção errada apaga prova e derruba serviço.",
      prompt:
        "Atue como facilitador de exercício de mesa de resposta a incidentes. Contexto: organização fictícia de [porte e setor], com [ambiente: AD, nuvem, backup], time de [n] pessoas. Meu plano de resposta está abaixo.\n\nTarefa:\n1. Conduza um cenário de ransomware em cinco rodadas. Em cada rodada, dê só a informação que o time teria naquele momento e espere minha decisão.\n2. Depois de cada decisão, aponte o efeito em três eixos: evidência preservada, impacto no negócio e o que o adversário percebe.\n3. No fim, liste as lacunas do plano em ordem de risco, cada uma com uma ação, um dono sugerido e um modo de testar.\n\nRegras: não descreva como executar o ataque; quando citar obrigação legal brasileira, diga a norma e peça que eu confirme no site oficial; se faltar informação no plano, pergunte.\n\n```text\n[cole aqui o plano, sem nomes nem telefones reais]\n```",
    },
    challenge:
      "Escreva um plano de resposta de até quatro páginas para uma empresa fictícia de cinquenta pessoas e teste com um exercício de mesa de uma hora com pelo menos mais uma pessoa. O cenário começa com um alerta de conta de administrador criada de madrugada. Entregue o plano, o registro das decisões com horário, a matriz de comunicação (quem, quando, por qual canal) e três correções no plano que o exercício provou necessárias.",
    mastery: [
      "Conduz um incidente simulado do alerta ao encerramento com registro de horário, decisão e motivo.",
      "Escolhe a contenção explicando o que ela preserva, o que ela interrompe e o que ela revela ao adversário.",
      "Define o escopo antes de erradicar e justifica por que o incidente está ou não encerrado.",
      "Reconhece quando há dever de comunicar a ANPD e os titulares e em que prazo.",
    ],
    selfCheck: [
      {
        question: "Por que desligar da tomada nem sempre é a primeira ação?",
        answer:
          "Porque a memória guarda processos, conexões, chaves e código que nunca tocou o disco, e tudo se perde ao desligar. Isolar a máquina na rede interrompe o dano e mantém a evidência. A exceção é quando a destruição está em andamento, como cifragem ou limpeza de disco: aí parar rápido pode valer mais do que preservar a memória, e a decisão deve ficar registrada.",
      },
      {
        question: "O time achou o malware numa máquina e a formatou. O que pode dar errado?",
        answer:
          "A formatação trata o sintoma. Se a entrada foi uma credencial roubada, o adversário volta por ela. Se já havia persistência em outra máquina, o incidente continua e agora ele sabe que foi visto. Antes de erradicar é preciso responder como entrou, para onde foi, que contas usou e desde quando, e então executar a remoção de forma coordenada.",
      },
      {
        question: "Todo incidente precisa ser comunicado à ANPD?",
        answer:
          "Não. O dever do art. 48 da LGPD recai sobre incidente com dados pessoais que possa causar risco ou dano relevante aos titulares. O controlador avalia tipo de dado, volume, exposição e proteção, como cifragem, e registra a avaliação mesmo quando conclui que não precisa comunicar. Quando precisa, a comunicação vai para a ANPD e também para os titulares, no prazo do regulamento.",
      },
    ],
  }),

  defineTopic("cs-forense-digital", {
    summary:
      "Coletar e analisar evidência de disco, memória e rede sem estragá-la: ordem de volatilidade, imagem forense com hash, cadeia de custódia, linha do tempo e conclusões que distinguem o que foi visto do que foi inferido.",
    why: "Uma investigação só convence se outra pessoa puder repetir o caminho e chegar ao mesmo lugar. Um clique na máquina original muda horários, sobrescreve área livre e dá motivo para contestar tudo. Forense ensina disciplina: preservar primeiro, trabalhar na cópia, anotar cada passo e escrever só o que a evidência sustenta. Serve ao time de resposta mesmo quando nada vai para a Justiça.",
    subtopics: [
      {
        id: "cs-forense-digital--ordem-de-volatilidade",
        text: "Ordem de volatilidade (RFC 3227): memória, conexões e processos antes de disco, e disco antes de backup; o que se perde a cada minuto e a cada reinício",
      },
      {
        id: "cs-forense-digital--imagem-e-hash",
        text: "Aquisição: imagem bit a bit com bloqueador de escrita, formatos bruto e E01, hash SHA-256 da origem e da cópia, e trabalho sempre sobre a cópia",
      },
      {
        id: "cs-forense-digital--cadeia-de-custodia",
        text: "Cadeia de custódia: quem coletou, quando, onde ficou e quem recebeu; o que o Código de Processo Penal (arts. 158-A a 158-F) e a ISO/IEC 27037 pedem, e quando chamar um perito",
      },
      {
        id: "cs-forense-digital--sistemas-de-arquivos",
        text: "Sistemas de arquivos: NTFS com `$MFT` e `$UsnJrnl`, ext4 com inode e journal; arquivo apagado, área livre, horários de criação, modificação e acesso e por que horário pode ser forjado",
      },
      {
        id: "cs-forense-digital--artefatos-windows",
        text: "Artefatos do Windows: Prefetch, Amcache, ShimCache, chaves de registro de execução, LNK, jump lists e histórico de navegador; o que cada um prova (existiu, executou, foi aberto)",
      },
      {
        id: "cs-forense-digital--artefatos-linux",
        text: "Artefatos do Linux: `~/.bash_history` e seus limites, cron e unidades do systemd, `wtmp` e `btmp`, chaves SSH autorizadas e arquivos alterados recentemente",
      },
      {
        id: "cs-forense-digital--memoria",
        text: "Memória com Volatility 3: processos, árvore, conexões, linhas de comando e regiões suspeitas (`windows.pslist`, `windows.psscan`, `windows.netscan` e `windows.malware.malfind`, que em versões antigas era `windows.malfind`); comparar listagens para achar processo escondido",
      },
      {
        id: "cs-forense-digital--rede-e-nuvem",
        text: "Rede e nuvem: captura de pacote quando existe, metadados de fluxo e do Zeek quando não existe, e registros de auditoria do provedor, com retenção curta que exige pedido rápido",
      },
      {
        id: "cs-forense-digital--linha-do-tempo-e-laudo",
        text: "Linha do tempo unificada em UTC e relatório: fato, interpretação e grau de certeza em colunas separadas, com ferramenta e versão usadas",
      },
    ],
    tools: [
      "Autopsy e The Sleuth Kit: análise de disco",
      "Volatility 3: análise de memória",
      "FTK Imager, `dc3dd` ou `ewfacquire`: aquisição de imagem",
      "Plaso (log2timeline): linha do tempo unificada",
      "Wireshark e Zeek: evidência de rede",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Volatility 3: documentação",
        url: "https://volatility3.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Autopsy: plataforma aberta de forense de disco",
        url: "https://sleuthkit.org/autopsy/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-86: técnicas forenses na resposta a incidentes",
        url: "https://csrc.nist.gov/pubs/sp/800/86/final",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 3227: coleta e arquivamento de evidência",
        url: "https://datatracker.ietf.org/doc/html/rfc3227",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Código de Processo Penal: cadeia de custódia (arts. 158-A a 158-F)",
        url: "https://www.planalto.gov.br/ccivil_03/decreto-lei/del3689compilado.htm",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para explicar um artefato, sugerir onde procurar uma resposta e revisar se o relatório separa fato de inferência. Não entregue a ela a conclusão: modelos afirmam com segurança o significado de um artefato que mudou entre versões do Windows. Confirme reproduzindo a ação numa máquina virtual e observando o artefato nascer.",
      prompt:
        "Atue como perito revisor. Contexto: exercício de forense com imagem de treino pública ou de laboratório meu, sistema [Windows ou Linux e versão], pergunta da investigação: [ex.: o arquivo X foi executado nesta máquina?].\n\nEvidências que encontrei:\n[liste artefato, caminho, horário em UTC e ferramenta usada]\n\nTarefa:\n1. Para cada evidência, diga o que ela prova, o que ela apenas sugere e uma explicação inocente possível.\n2. Diga quais artefatos adicionais confirmariam ou derrubariam minha hipótese e onde ficam nesta versão do sistema.\n3. Reescreva minha conclusão usando três graus: demonstrado, provável, indeterminado.\n4. Proponha um experimento em máquina virtual para eu validar o comportamento do artefato principal.\n\nRegras: não invente artefato nem caminho; se algo variar por versão, avise; não emita parecer jurídico.",
    },
    challenge:
      'Numa máquina virtual sua, crie um pequeno roteiro (baixar um arquivo de texto, criar um usuário, agendar uma tarefa inofensiva, apagar o arquivo) e anote os horários. Colete a memória e a imagem do disco, calcule SHA-256 e guarde a cópia original intocada. Peça a outra pessoa para investigar sem ver o roteiro, ou investigue você mesmo uma semana depois. Entregue o formulário de custódia, a linha do tempo em UTC e o relatório com uma tabela de acertos, lacunas e conclusões que você teve de rebaixar para "provável".',
    mastery: [
      "Coleta memória e disco na ordem correta e comprova a integridade com hash.",
      "Explica o que cada artefato prova e dá uma explicação alternativa plausível.",
      "Monta uma linha do tempo única em UTC a partir de disco, memória e rede.",
      "Escreve conclusão em que cada afirmação aponta para a evidência que a sustenta.",
    ],
    selfCheck: [
      {
        question: "Por que trabalhar na cópia e não no disco original?",
        answer:
          "Porque qualquer uso altera o disco: abrir um arquivo muda metadados, o sistema grava logs e a área livre com arquivos apagados é sobrescrita. Com uma imagem bit a bit e hashes iguais, dá para provar que a cópia representa a origem, repetir a análise e responder a uma contestação. O original fica lacrado e registrado.",
      },
      {
        question: "Um arquivo aparece no Prefetch do Windows. O que dá para afirmar?",
        answer:
          "Que um executável com aquele nome rodou a partir de um caminho, com horários das últimas execuções e contagem. Não diz quem estava usando a máquina nem o que o programa fez. Também não dá para concluir o contrário: a ausência no Prefetch não prova que nada rodou, porque o recurso pode estar desligado, limitado ou ter sido limpo.",
      },
      {
        question: "Por que comparar `windows.pslist` com `windows.psscan`?",
        answer:
          "Porque eles buscam processos de formas diferentes. O primeiro segue a lista que o próprio sistema mantém; o segundo varre a memória atrás de estruturas de processo. Um processo que aparece só na varredura pode ter terminado há pouco ou ter sido retirado da lista de propósito. A diferença é uma pista a investigar, não uma prova sozinha.",
      },
    ],
  }),

  defineTopic("cs-threat-hunting", {
    summary:
      "Procurar o adversário que nenhum alerta pegou: hipótese baseada em inteligência e em conhecimento do ambiente, busca em dados, análise de raridade e transformação do que se aprende em detecção permanente.",
    why: 'Regra só pega o que alguém previu. Adversários pacientes usam contas válidas e ferramentas do próprio sistema, e isso quase não gera alerta. Hunting parte da pergunta "se eles já estivessem aqui, o que eu veria?" e testa com dados. Mesmo quando não acha nada, a caçada boa entrega algo concreto: uma lacuna de log corrigida, uma linha de base ou uma regra nova.',
    subtopics: [
      {
        id: "cs-threat-hunting--hipotese-testavel",
        text: "Hipótese testável: quem, qual comportamento, em que ativo e que evidência mostraria; diferença entre caçar e ficar rolando log à procura de algo estranho",
      },
      {
        id: "cs-threat-hunting--fontes-da-hipotese",
        text: "De onde vem a hipótese: relatório de inteligência, técnica do ATT&CK sem cobertura, incidente do setor, mudança recente no ambiente ou intuição de quem opera o sistema",
      },
      {
        id: "cs-threat-hunting--linha-de-base",
        text: "Linha de base: que processos, conexões, horários e contas administrativas são normais; sem ela, tudo parece suspeito ou nada parece",
      },
      {
        id: "cs-threat-hunting--tecnicas-de-analise",
        text: "Técnicas de análise: contagem e raridade (o que aparece em uma máquina só), agrupamento, sequência de eventos no tempo e pivô a partir de um achado",
      },
      {
        id: "cs-threat-hunting--viver-da-terra",
        text: '"Living off the land": uso malicioso de ferramentas nativas, contas válidas (T1078) e serviços remotos (T1021); por que o sinal está no contexto (quem, de onde, quando) e não no nome do programa',
      },
      {
        id: "cs-threat-hunting--sinais-de-comunicacao",
        text: "Comunicação persistente: conexões em intervalo regular, domínio recém-visto, volume de saída incomum e DNS com nomes longos; como separar de atualização automática e telemetria legítima",
      },
      {
        id: "cs-threat-hunting--da-caca-a-regra",
        text: "Fechamento da caçada: registro da hipótese, dados usados, resultado, lacunas e o que virou regra, exceção ou melhoria de coleta",
      },
      {
        id: "cs-threat-hunting--maturidade-e-cadencia",
        text: 'Maturidade e cadência: começar com uma caçada por quinzena, com tempo limitado e um responsável, em vez de "hunting contínuo" que ninguém faz',
      },
    ],
    tools: [
      "SIEM com linguagem de consulta que permita agregação",
      "Jupyter com pandas: análise de raridade e de intervalo entre eventos",
      "Zeek: metadados de rede para caçar comunicação",
      "Velociraptor ou osquery: perguntas em várias máquinas do laboratório",
      "ATT&CK Navigator: escolher técnica com pouca cobertura",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MITRE ATT&CK: técnicas para ambiente corporativo",
        url: "https://attack.mitre.org/techniques/enterprise/",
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
        title: "Zeek: documentação",
        url: "https://docs.zeek.org/en/current/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: documentação oficial",
        url: "https://pandas.pydata.org/docs/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA é boa parceira para gerar hipóteses e escrever consultas de agregação, e fraca para dizer o que é anormal na sua rede, porque ela não conhece a sua rede. Peça que cada hipótese venha com a evidência que a derrubaria. Use dados sintéticos ou do laboratório para testar as consultas geradas.",
      prompt:
        'Atue como parceiro de threat hunting. Contexto: ambiente de laboratório com [fontes de log disponíveis] e [n] dias de dados. Técnica de interesse, já conferida no site do ATT&CK: [id e nome].\n\nTarefa:\n1. Proponha três hipóteses testáveis no formato "se X estivesse acontecendo, eu veria Y em Z".\n2. Para cada uma, diga que evidência a derrubaria e que atividade legítima se parece com ela.\n3. Escreva a consulta de agregação para [linguagem do SIEM ou pandas] que ordene do mais raro ao mais comum.\n4. Diga que fonte de dados falta e qual o impacto dessa lacuna na conclusão.\n\nRegras: use só as fontes que listei; não afirme que algo é malicioso a partir de raridade; termine com o modelo de registro da caçada preenchido até onde der.',
    },
    challenge:
      "Escolha uma técnica do ATT&CK sem cobertura no seu laboratório, escreva a hipótese e a consulta antes de olhar os dados. Peça a alguém para executar, ou não, um teste do Atomic Red Team relacionado, sem contar a você. Cace por no máximo duas horas. Entregue o registro da caçada: hipótese, consultas, achados, falsos caminhos, resposta final com grau de confiança, comparação com o que de fato aconteceu e a regra Sigma que nasceu dela.",
    mastery: [
      "Escreve hipótese com comportamento, ativo, fonte de dados e evidência que a derrubaria.",
      "Usa raridade e linha de base para reduzir milhares de eventos a poucos candidatos.",
      "Diferencia uso administrativo legítimo de abuso de ferramenta nativa pelo contexto.",
      "Transforma cada caçada em regra, correção de coleta ou documentação.",
    ],
    selfCheck: [
      {
        question: "Uma caçada que não encontrou nada foi perda de tempo?",
        answer:
          'Não, se a hipótese e a cobertura de dados estiverem registradas. O resultado diz: com estas fontes, neste período, não há sinal deste comportamento. Isso tem valor e pode virar regra automática. O problema é a caçada sem registro ou aquela em que a fonte necessária nem existia: aí a conclusão correta é "não sabemos", e a ação é corrigir a coleta.',
      },
      {
        question: "Por que raro não é sinônimo de malicioso?",
        answer:
          "Porque ambientes têm muita coisa única e legítima: o servidor antigo, o script de um administrador, a máquina de um setor. Raridade serve para ordenar a atenção. Depois é preciso contexto: quem executou, com que conta, de onde, o que veio antes e depois. Sem isso, o hunter gera falso alarme e perde a confiança do time.",
      },
      {
        question: "Como detectar um adversário que só usa contas válidas e ferramentas nativas?",
        answer:
          "Olhando relação e contexto. Uma conta de administrador que entra de uma estação comum, um servidor que inicia conexão com outros em horário incomum, ou a primeira vez que uma conta de serviço faz logon interativo são sinais. Reduzir privilégio, separar contas administrativas e exigir máquinas dedicadas para administração também ajuda, porque torna o desvio visível.",
      },
    ],
  }),
];
