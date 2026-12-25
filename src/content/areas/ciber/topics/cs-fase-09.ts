import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const CS_FASE_09: Topic[] = [
  defineTopic("cs-apts-e-operacoes-de-estado", {
    summary:
      "Estudo de casos públicos de operações atribuídas a Estados: Stuxnet, rede elétrica da Ucrânia, WannaCry, NotPetya, SolarWinds e campanhas contra telecomunicações e infraestrutura crítica. O foco é o que aconteceu, quem atribuiu e o que teria detido.",
    why: "Adversários com recursos de um país têm tempo, equipe e paciência, mas não fazem mágica: os casos públicos mostram e-mail, senha roubada, equipamento sem correção e fornecedor comprometido. Estudar esses casos com fonte oficial ensina a separar fato de lenda, a citar atribuição com cuidado e a escolher defesas que valem contra qualquer adversário, inclusive os menos sofisticados.",
    subtopics: [
      {
        id: "cs-apts-e-operacoes-de-estado--o-que-e-apt",
        text: "O que é uma APT (ameaça persistente avançada): recursos, persistência e objetivo; diferença para crime comum, por que os nomes variam entre empresas e como o ATT&CK organiza os grupos",
      },
      {
        id: "cs-apts-e-operacoes-de-estado--como-ler-atribuicao",
        text: 'Como ler atribuição: quem atribuiu, quando, com que grau de confiança e que evidência foi publicada; escrever sempre "atribuído por", nunca como fato próprio',
      },
      {
        id: "cs-apts-e-operacoes-de-estado--stuxnet",
        text: "Stuxnet (público em 2010): espalhou-se por USB e rede com falhas inéditas e alterou controladores industriais ligados ao enriquecimento de urânio no Irã; a imprensa atribui a EUA e Israel, sem confirmação oficial; lição: rede isolada também tem entrada",
      },
      {
        id: "cs-apts-e-operacoes-de-estado--ucrania-energia",
        text: "Rede elétrica da Ucrânia: em 23/12/2015, três distribuidoras e cerca de 225 mil clientes afetados por operação remota com credenciais legítimas; em dezembro de 2016, novo ataque com Industroyer; atribuídos pelo governo dos EUA a agentes estatais russos",
      },
      {
        id: "cs-apts-e-operacoes-de-estado--wannacry",
        text: "WannaCry (12/05/2017): ransomware com comportamento de verme, explorava falha do SMB corrigida em março daquele ano (MS17-010); atribuído pelo governo dos EUA à Coreia do Norte; lição: correção, SMBv1 desligado e segmentação",
      },
      {
        id: "cs-apts-e-operacoes-de-estado--notpetya",
        text: "NotPetya (27/06/2017): chegou pela atualização de um software contábil ucraniano, parecia ransomware e destruía dados; atribuído pelos governos do Reino Unido e dos EUA às forças militares russas; lição: cadeia de suprimentos e credencial de administrador reaproveitada",
      },
      {
        id: "cs-apts-e-operacoes-de-estado--solarwinds",
        text: "SolarWinds (descoberto em dezembro de 2020): código inserido na construção do Orion e distribuído em atualização assinada; atribuído pelo governo dos EUA ao SVR russo; lição: assinatura não prova que o conteúdo é bom, e identidade em nuvem precisa de vigilância",
      },
      {
        id: "cs-apts-e-operacoes-de-estado--volt-e-salt-typhoon",
        text: "Volt Typhoon e Salt Typhoon: acesso discreto e prolongado a infraestrutura crítica e a operadoras de telecomunicações, com ferramentas nativas e falhas conhecidas em equipamentos de borda; atribuídos por agências dos EUA e parceiros a agentes ligados à China",
      },
      {
        id: "cs-apts-e-operacoes-de-estado--o-que-teria-detido",
        text: "O que teria detido: para cada caso, o controle mais barato que quebraria a sequência (MFA, segmentação, correção na borda, conta de serviço limitada, registro centralizado, restauração testada) e a detecção possível em cada etapa",
      },
    ],
    tools: [
      "ATT&CK: páginas de grupos, campanhas e software",
      "ATT&CK Navigator: comparar técnicas entre casos",
      "Alertas públicos da CISA, do NCSC e do CERT.br",
      "Planilha de caso: data, vetor, impacto, atribuição, fonte e lição",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "CISA: ataque à infraestrutura crítica da Ucrânia",
        url: "https://www.cisa.gov/news-events/ics-alerts/ir-alert-h-16-056-01",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CISA: comprometimento da SolarWinds (AA20-352A)",
        url: "https://www.cisa.gov/news-events/cybersecurity-advisories/aa20-352a",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CISA e parceiros: Volt Typhoon (AA24-038A)",
        url: "https://www.cisa.gov/news-events/cybersecurity-advisories/aa24-038a",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Governo do Reino Unido: atribuição do NotPetya",
        url: "https://www.gov.uk/government/news/foreign-office-minister-condemns-russia-for-notpetya-attacks",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ATT&CK: Stuxnet",
        url: "https://attack.mitre.org/software/S0603/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar relatórios que você forneceu e montar a linha do tempo com citação. Sem o texto na conversa, ela mistura casos, datas e nomes de grupos com muita segurança. Exija fonte por afirmação e trate número de impacto sem fonte como inexistente.",
      prompt:
        'Atue como pesquisador de segurança que escreve estudos de caso com fontes públicas. Vou colar trechos de documentos oficiais sobre [caso].\n\n```text\n[cole os trechos e o endereço de cada documento]\n```\n\nTarefa:\n1. Monte a linha do tempo com data, evento e a citação que sustenta cada linha.\n2. Separe em três colunas: fato documentado, avaliação de quem publicou e o que continua desconhecido.\n3. Escreva a atribuição no formato "atribuído por [quem], em [data], com base em [o que foi divulgado]".\n4. Para cada etapa, proponha um controle preventivo e uma detecção, dizendo qual seria o mais barato de adotar numa empresa média.\n\nRegras: não use informação fora dos trechos; se faltar dado, escreva "sem fonte"; não descreva como reproduzir o ataque; relacione técnicas ao ATT&CK só para eu conferir no site.',
    },
    challenge:
      "Escolha dois casos da lista e escreva um estudo comparado de até quatro páginas, usando apenas fontes oficiais ou relatórios técnicos primários. Para cada um, entregue linha do tempo, vetor, impacto com fonte, atribuição na forma correta e uma tabela etapa, técnica do ATT&CK, detecção possível e controle. Termine com a pergunta: qual controle único teria ajudado nos dois casos? Justifique e diga o que você não conseguiu confirmar.",
    mastery: [
      "Conta um caso com data, vetor e impacto e mostra a fonte de cada um.",
      "Escreve atribuição com autor, data e grau de confiança, sem transformá-la em fato próprio.",
      "Relaciona etapas do caso a técnicas do ATT&CK conferidas na versão vigente.",
      "Aponta o controle mais barato que interromperia a sequência e como detectá-la.",
      "Separa sofisticação real de falha básica explorada com paciência.",
    ],
    selfCheck: [
      {
        question: "NotPetya pedia resgate. Por que não é tratado como ransomware comum?",
        answer:
          "Porque o objetivo observado foi destruir, não receber. A análise publicada pela CISA mostra que não havia ligação entre o identificador exibido à vítima e a chave usada, de modo que talvez nem o atacante pudesse recuperar os arquivos. O pedido de resgate funcionou como fachada. Para a defesa, a consequência é clara: pagar não resolve, e só cópia de segurança isolada e testada salva.",
      },
      {
        question: "A rede industrial do caso Stuxnet era isolada. O que isso ensina?",
        answer:
          "Que isolamento físico reduz a exposição, mas não elimina o caminho. Mídia removível, notebook de manutenção, projeto trazido por fornecedor e atualização levam conteúdo de um lado a outro. A defesa precisa controlar essas passagens, verificar o que entra, monitorar mudanças na lógica dos controladores e ter meio independente de confirmar o que o processo está fazendo.",
      },
      {
        question: "Uma empresa pequena deve se preocupar com adversário de Estado?",
        answer:
          "Deve se preocupar com o papel que ocupa. Ela pode ser fornecedora de um alvo maior, ter equipamento de borda útil como ponto de passagem ou ser atingida por dano colateral, como em 2017. A boa notícia é que os controles que mais ajudam são os mesmos do dia a dia: correção na borda, MFA, segmentação, registro e restauração testada.",
      },
    ],
  }),

  defineTopic("cs-inteligencia-de-ameacas", {
    summary:
      "Transformar informação solta em inteligência que ajuda alguém a decidir: requisitos, coleta em fontes públicas, análise com grau de confiança, modelos de atribuição, compartilhamento padronizado e retorno de quem usou.",
    why: "Uma lista de mil indicadores não é inteligência, é dado sem contexto. Inteligência responde à pergunta de alguém, a tempo, dizendo o quanto se confia na resposta. Feita com método, orienta o que corrigir primeiro, o que caçar e o que dizer à diretoria. Feita sem método, espalha boato, aponta culpado errado e gera bloqueio que derruba serviço legítimo.",
    subtopics: [
      {
        id: "cs-inteligencia-de-ameacas--requisitos",
        text: "Requisitos de inteligência: quem vai decidir o quê, até quando e com que informação; sem pergunta, não começa coleta",
      },
      {
        id: "cs-inteligencia-de-ameacas--ciclo-e-niveis",
        text: "Ciclo e níveis: direção, coleta, processamento, análise, disseminação e retorno; produtos estratégico, operacional e tático para públicos diferentes",
      },
      {
        id: "cs-inteligencia-de-ameacas--fontes-e-avaliacao",
        text: "Fontes e avaliação: relatório primário, governo, fabricante, comunidade e telemetria própria; confiabilidade da fonte e credibilidade da informação avaliadas em separado, e cuidado com relatos que se copiam",
      },
      {
        id: "cs-inteligencia-de-ameacas--modelos-de-analise",
        text: "Modelos de análise: Diamond Model (adversário, capacidade, infraestrutura e vítima), cadeia de eventos e agrupamento por semelhança",
      },
      {
        id: "cs-inteligencia-de-ameacas--atribuicao",
        text: "Atribuição: níveis (máquina, operador, organização, Estado), evidência fraca e forte, bandeira falsa e por que a maioria das empresas não precisa saber quem foi para se defender",
      },
      {
        id: "cs-inteligencia-de-ameacas--vies-e-hipoteses",
        text: "Viés e hipóteses concorrentes: listar explicações, procurar a evidência que derruba cada uma e escrever com linguagem de probabilidade e grau de confiança",
      },
      {
        id: "cs-inteligencia-de-ameacas--compartilhar",
        text: "Compartilhar: STIX e TAXII para formato e transporte, MISP como plataforma, marcação TLP para dizer quem pode receber, e remoção de dado de vítima",
      },
      {
        id: "cs-inteligencia-de-ameacas--ciclo-do-indicador",
        text: "Ciclo do indicador: contexto, validade, falso positivo e retirada; indicador vira detecção por comportamento sempre que possível",
      },
      {
        id: "cs-inteligencia-de-ameacas--limites-eticos",
        text: "Limites: não acessar sistema de terceiro, não comprar dado roubado, não interagir com criminoso sem respaldo jurídico, e LGPD para dado pessoal coletado",
      },
    ],
    tools: [
      "MISP: guardar e trocar eventos com contexto",
      "OpenCTI: relacionar grupos, campanhas e indicadores",
      "ATT&CK Navigator: perfil de técnicas por grupo",
      "Validador e visualizador de STIX",
      "Planilha de hipóteses concorrentes",
    ],
    resources: [
      {
        kind: "curso",
        title: "FIRST: currículo de inteligência de ameaças",
        url: "https://www.first.org/global/sigs/cti/curriculum/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-150: compartilhamento de informação de ameaças",
        url: "https://csrc.nist.gov/pubs/sp/800/150/final",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "STIX 2.1 (OASIS)",
        url: "https://docs.oasis-open.org/cti/stix/v2.1/os/stix-v2.1-os.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FIRST: Traffic Light Protocol (TLP)",
        url: "https://www.first.org/tlp/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MISP: documentação",
        url: "https://www.misp-project.org/documentation/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para atuar como advogado do diabo: que outra hipótese explica os mesmos fatos, que afirmação está sem fonte, que palavra soa mais certa do que a evidência permite. Não deixe que ela pesquise e conclua sozinha, porque isso produz atribuição inventada com aparência de relatório. Respeite o TLP antes de colar qualquer material.",
      prompt:
        "Atue como revisor de um produto de inteligência de ameaças. Leitor final: [cargo], que precisa decidir [decisão] até [data]. Todo o material abaixo é público ou TLP:CLEAR.\n\n```text\n[cole o rascunho com as fontes]\n```\n\nTarefa:\n1. Diga se o texto responde à decisão do leitor e o que cortar.\n2. Marque cada afirmação como fato com fonte, avaliação ou suposição, e aponte as que estão sem fonte.\n3. Verifique se há várias fontes que na verdade repetem uma só.\n4. Proponha duas hipóteses alternativas e a evidência que as diferenciaria.\n5. Reescreva o julgamento principal com probabilidade e grau de confiança separados, explicando o motivo de cada um.\n\nRegras: não acrescente fato novo; não atribua a país ou grupo sem citação; se um id do ATT&CK aparecer, peça que eu confirme.",
    },
    challenge:
      "Escreva três requisitos de inteligência para uma empresa brasileira fictícia de um setor à sua escolha. Responda a um deles com um produto de duas páginas feito só com fontes públicas, com julgamento principal, grau de confiança, duas hipóteses concorrentes e recomendações. Modele o conteúdo em STIX 2.1 ou como evento no MISP, com marcação TLP. Entregue também uma tabela de fontes com avaliação de confiabilidade e uma lista de indicadores com validade e risco de falso positivo.",
    mastery: [
      "Escreve um requisito de inteligência ligado a uma decisão e a um prazo.",
      "Separa fato, avaliação e suposição e declara grau de confiança com justificativa.",
      "Reconhece quando várias fontes repetem uma só e ajusta a confiança.",
      "Compartilha com TLP correto e sem expor vítima ou dado pessoal.",
      "Transforma inteligência em detecção, prioridade de correção ou hipótese de caça.",
    ],
    selfCheck: [
      {
        question: "Qual é a diferença entre probabilidade e grau de confiança?",
        answer:
          'Probabilidade diz o quanto você acha que algo é verdade ou vai acontecer. Confiança diz a qualidade da base desse julgamento: número e independência das fontes, acesso direto e consistência. É possível dizer "provável, com baixa confiança" quando os indícios apontam para um lado, mas vêm de uma fonte só. Misturar os dois engana quem decide.',
      },
      {
        question: "O malware tem textos num idioma. Isso prova a origem?",
        answer:
          "Não. Idioma, horário de compilação e nome de variável são fáceis de forjar e podem vir de código comprado ou reaproveitado. São evidências fracas. Atribuição séria combina infraestrutura, modo de operar ao longo do tempo, escolha de vítimas e, em geral, informação que só governos têm. Para se defender, saber como o adversário age vale mais do que saber quem ele é.",
      },
      {
        question: "O que significa receber um relatório TLP:AMBER+STRICT?",
        answer:
          "Que ele só pode circular dentro da sua própria organização, entre quem precisa saber. O TLP:AMBER, sem a restrição, permite também clientes que precisem da informação para se proteger. Colar o conteúdo num serviço externo ou repassar a um fornecedor quebraria o acordo e a confiança de quem compartilhou.",
      },
    ],
  }),

  defineTopic("cs-infraestrutura-critica-e-ot", {
    summary:
      "Proteger sistemas que mexem no mundo físico, como energia, água, indústria e transporte: segurança de pessoas em primeiro lugar, arquitetura em zonas, protocolos sem autenticação, monitoramento passivo e resposta sem parar o processo de forma perigosa.",
    why: "Num escritório, o pior caso é perder dados. Numa planta, pode ser explosão, contaminação ou uma cidade sem água. Por isso a ordem de prioridade muda, equipamentos duram décadas e um simples teste de varredura pode parar uma linha. Quem vem de TI precisa aprender a respeitar o processo e a trabalhar com quem o opera antes de propor qualquer controle.",
    subtopics: [
      {
        id: "cs-infraestrutura-critica-e-ot--ti-e-ot",
        text: "TI e OT: segurança de pessoas, disponibilidade e integridade do processo antes de sigilo; ciclo de vida longo, janela de parada rara e dependência do fabricante",
      },
      {
        id: "cs-infraestrutura-critica-e-ot--componentes",
        text: "Componentes: sensor e atuador, CLP, RTU, IHM, SCADA, SDCD, historiador e sistema instrumentado de segurança (SIS), que precisa ficar independente",
      },
      {
        id: "cs-infraestrutura-critica-e-ot--arquitetura",
        text: "Arquitetura: modelo Purdue, zona intermediária entre TI e OT, zonas e conduítes da IEC 62443, níveis de segurança e diodo de dados",
      },
      {
        id: "cs-infraestrutura-critica-e-ot--protocolos",
        text: "Protocolos industriais: Modbus, DNP3, IEC 60870-5-104, S7 e OPC UA; muitos aceitam comando sem autenticação, então a proteção vem de segmentação e de lista do que é permitido",
      },
      {
        id: "cs-infraestrutura-critica-e-ot--visibilidade",
        text: "Visibilidade sem risco: inventário por escuta passiva, projeto dos controladores e visita à planta; varredura ativa só em bancada, com aval da engenharia",
      },
      {
        id: "cs-infraestrutura-critica-e-ot--attack-ics",
        text: "ATT&CK para ICS: efeitos como manipulação de controle (T0831), perda de segurança (T0880) e mensagem de comando não autorizada (T1692.001); usar para planejar detecção, com os casos públicos como referência",
      },
      {
        id: "cs-infraestrutura-critica-e-ot--casos",
        text: "Casos de referência: Ucrânia em 2015 e 2016, Triton em 2017 (alvo em controladores de segurança, descoberto por um desligamento seguro) e ataques destrutivos à energia na Polônia em dezembro de 2025, todos documentados no ATT&CK",
      },
      {
        id: "cs-infraestrutura-critica-e-ot--controles-que-funcionam",
        text: "Controles que mais ajudam: acesso remoto com MFA e gravação, estação de engenharia protegida, chave física do controlador em modo de execução, cópia da lógica guardada fora da rede e operação manual treinada",
      },
      {
        id: "cs-infraestrutura-critica-e-ot--deteccao-e-resposta",
        text: "Detecção e resposta: linha de base do tráfego, alerta para download de lógica ou mudança de modo, e decisões tomadas com o operador, que pode levar o processo a um estado seguro",
      },
      {
        id: "cs-infraestrutura-critica-e-ot--normas-e-brasil",
        text: "Normas e Brasil: IEC 62443, NIST SP 800-82 Rev. 3 (confira se a Rev. 4, que teve rascunho público, já saiu), a Política e a Estratégia Nacional de Segurança de Infraestruturas Críticas (Decretos 9.573/2018 e 10.569/2020) e regras de cada setor",
      },
    ],
    tools: [
      "OpenPLC: controlador simulado para laboratório",
      "Simulador de processo com IHM, rodando em máquina virtual isolada",
      "Wireshark e Zeek: leitura de Modbus e DNP3 em capturas de laboratório",
      "ATT&CK para ICS: planejamento de detecção",
      "Treinamentos gratuitos de ICS da CISA",
    ],
    resources: [
      {
        kind: "norma",
        title: "NIST SP 800-82 Rev. 3: segurança de tecnologia operacional",
        url: "https://csrc.nist.gov/pubs/sp/800/82/r3/final",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "CISA: treinamento em segurança de ICS e OT",
        url: "https://www.cisa.gov/resources-tools/programs/industrial-control-systems-and-operational-technology-cybersecurity-training",
        free: true,
        lang: "en",
        note: "Cursos virtuais gratuitos.",
      },
      {
        kind: "documentacao",
        title: "ATT&CK: matriz para ICS",
        url: "https://attack.mitre.org/matrices/ics/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Decreto 10.569/2020: Estratégia Nacional de Segurança de Infraestruturas Críticas",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/decreto/D10569.htm",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "ISA/IEC 62443: visão geral da série",
        url: "https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards",
        free: false,
        lang: "en",
        note: "Normas pagas; a página pública explica as partes.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traduzir o vocabulário da automação, revisar um diagrama de zonas e listar perguntas para a engenharia. Não peça comando nem sequência para equipamento, e não aplique em planta real nada que ela sugerir: qualquer mudança passa por análise de risco do processo, bancada e aprovação de quem responde pela operação.",
      prompt:
        "Atue como consultor de segurança de OT que coloca a segurança das pessoas em primeiro lugar. Contexto: planta simulada em laboratório [tipo de processo], com [controladores, IHM, historiador, acesso remoto]. Diagrama em texto:\n\n```text\n[cole zonas, equipamentos e fluxos]\n```\n\nTarefa:\n1. Aponte onde o desenho permite que um problema na rede corporativa alcance o controle do processo.\n2. Proponha zonas, conduítes e a lista do que pode atravessar cada um, com o motivo.\n3. Liste mudanças de estado que deveriam gerar alerta (troca de modo, download de lógica, comando fora da rotina) e a fonte passiva que as mostraria.\n4. Escreva as dez perguntas que eu devo fazer ao engenheiro de processo antes de qualquer mudança.\n5. Descreva a resposta a um alerta grave, dizendo quem decide o estado seguro.\n\nRegras: não forneça comando, código nem passo para interferir em controlador; não recomende varredura ativa em produção; diga quando a resposta depende do fabricante.",
    },
    challenge:
      "Em máquinas virtuais isoladas, monte um processo simulado simples, como um tanque com bomba e nível, com OpenPLC e uma IHM. Separe rede corporativa, zona intermediária e controle. Capture o tráfego normal e escreva a linha de base: quem fala com quem, com que função e em que ritmo. Depois faça, você mesmo, uma alteração legítima de lógica e mostre como ela aparece na escuta passiva. Entregue o diagrama de zonas, a lista de fluxos permitidos, a detecção de mudança de lógica, a cópia de segurança restaurada e o roteiro de operação manual.",
    mastery: [
      "Explica por que a ordem de prioridade muda em OT e dá um exemplo com risco a pessoas.",
      "Desenha zonas e conduítes e justifica cada fluxo permitido.",
      "Constrói linha de base com escuta passiva e detecta mudança de lógica ou de modo.",
      "Planeja a resposta com o operador, definindo estado seguro e operação manual.",
      "Reconhece quando um teste comum de TI seria perigoso numa planta.",
    ],
    selfCheck: [
      {
        question: "Por que não rodar uma varredura de portas na rede de automação?",
        answer:
          "Porque muitos controladores têm pilha de rede simples e podem travar ou reiniciar com tráfego inesperado, parando um processo físico. O inventário começa por documentos, projeto dos controladores e escuta passiva numa porta espelhada. Se um teste ativo for necessário, ele é feito em bancada ou em parada programada, com a engenharia presente e plano de volta.",
      },
      {
        question: "Dá para resolver a falta de autenticação do Modbus com correção de software?",
        answer:
          "Em geral, não. O protocolo foi criado assim e o equipamento pode não ter alternativa. A proteção vem do redor: segmento próprio, lista de quem pode falar e com quais funções, inspeção no firewall industrial, estação de engenharia controlada e alerta para escrita fora da rotina. A troca por protocolo com segurança entra no plano de renovação.",
      },
      {
        question: "Por que o sistema instrumentado de segurança deve ser separado do controle?",
        answer:
          "Porque ele é a última barreira que leva o processo a um estado seguro quando o resto falha. Se compartilha rede, estação ou credencial com o controle, um único comprometimento pode causar a condição perigosa e desligar a proteção ao mesmo tempo. O caso Triton mostrou que esse sistema também é alvo, o que reforça a independência e o uso da chave física.",
      },
    ],
  }),

  defineTopic("cs-cadeia-de-suprimentos", {
    summary:
      "O risco que vem de quem você confia: dependência aberta, ferramenta de construção, atualização de fornecedor, serviço terceirizado e componente físico; como verificar procedência, limitar acesso e reagir quando um fornecedor cai.",
    why: "Nenhuma empresa escreve todo o software que usa. Um pacote pequeno, mantido por uma pessoa, pode estar em milhares de produtos, e uma atualização legítima pode chegar já adulterada. A confiança precisa virar evidência: de onde veio, quem construiu, o que contém e o que pode fazer no meu ambiente. Assim um fornecedor comprometido vira um incidente limitado, não uma catástrofe.",
    subtopics: [
      {
        id: "cs-cadeia-de-suprimentos--pontos-de-entrada",
        text: "Pontos de entrada: conta de mantenedor, dependência, ferramenta de build, canal de atualização, prestador com acesso e componente físico (T1195.001, T1195.002 e T1195.003)",
      },
      {
        id: "cs-cadeia-de-suprimentos--casos",
        text: "Casos públicos: SolarWinds (adulteração na construção), 3CX em 2023 (fornecedor atingido por outro fornecedor) e XZ Utils em 2024 (CVE-2024-3094, código malicioso inserido depois de anos ganhando confiança no projeto)",
      },
      {
        id: "cs-cadeia-de-suprimentos--dependencias",
        text: "Dependências: nome parecido, confusão entre repositório interno e público, versão fixada com hash, atraso proposital para adotar versão nova e revisão do que roda na instalação",
      },
      {
        id: "cs-cadeia-de-suprimentos--sbom-e-vex",
        text: 'SBOM e VEX: lista de componentes em SPDX ou CycloneDX, como responder "estamos expostos?" em minutos e como declarar que uma falha não se aplica',
      },
      {
        id: "cs-cadeia-de-suprimentos--construcao-confiavel",
        text: "Construção confiável: SLSA, ambiente efêmero, procedência assinada com Sigstore ou in-toto, build reproduzível e verificação antes de implantar",
      },
      {
        id: "cs-cadeia-de-suprimentos--fornecedores",
        text: "Fornecedores: classificar pelo acesso e pelo impacto, exigir evidência e não só questionário, prazo de aviso de incidente em contrato, acesso remoto mínimo e plano de saída",
      },
      {
        id: "cs-cadeia-de-suprimentos--hardware",
        text: "Hardware e firmware: compra em canal autorizado, atualização assinada, raiz de confiança, inventário e comparação de firmware com o valor de referência",
      },
      {
        id: "cs-cadeia-de-suprimentos--deteccao-e-resposta",
        text: "Detecção e resposta: vigiar o que um software confiável faz de novo (conexão, processo filho, permissão), poder bloquear um fornecedor em minutos e saber onde cada versão está instalada",
      },
    ],
    tools: [
      "Syft ou Trivy: gerar SBOM",
      "OWASP Dependency-Track: acompanhar componentes e vulnerabilidades",
      "Cosign (Sigstore): assinar e verificar artefatos",
      "OpenSSF Scorecard: práticas de segurança de um projeto aberto",
      "OSV: consulta de vulnerabilidades por versão",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "SLSA: níveis e requisitos de construção",
        url: "https://slsa.dev/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-161 Rev. 1: risco na cadeia de suprimentos",
        url: "https://csrc.nist.gov/pubs/sp/800/161/r1/upd1/final",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CISA: Software Bill of Materials (SBOM)",
        url: "https://www.cisa.gov/sbom",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CISA: alerta sobre o XZ Utils (CVE-2024-3094)",
        url: "https://www.cisa.gov/news-events/alerts/2024/03/29/reported-supply-chain-compromise-affecting-xz-utils-data-compression-library-cve-2024-3094",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Sigstore: documentação",
        url: "https://docs.sigstore.dev/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para ler SBOM, resumir mudanças de versão e revisar o pipeline, mas confirme cada vulnerabilidade na base oficial, porque ela inventa CVE. Atenção a um risco próprio: modelos sugerem pacotes que não existem, e alguém pode registrar o nome. Verifique o pacote no repositório oficial antes de instalar.",
      prompt:
        'Atue como engenheiro de segurança de cadeia de suprimentos. Contexto: projeto meu em [linguagem], pipeline em [plataforma], artefato final [contêiner ou pacote]. Abaixo estão a definição do pipeline e o resumo do SBOM, sem segredos.\n\n```yaml\n[cole o pipeline]\n```\n\nTarefa:\n1. Desenhe em texto o caminho do código até a produção e marque onde alguém poderia alterar o resultado sem ser notado.\n2. Para cada ponto, proponha um controle e a evidência que ele deixa.\n3. Diga que nível do SLSA o pipeline parece atender hoje e o que falta para o próximo, citando o requisito.\n4. Escreva o procedimento para responder em até uma hora à pergunta "usamos o componente X na versão Y?".\n5. Liste sinais de execução anormal de um componente confiável.\n\nRegras: não cite CVE de memória, peça que eu consulte OSV ou cve.org; não recomende pacote sem dizer como verificar que ele é o oficial.',
    },
    challenge:
      "Escolha um projeto seu e feche o caminho do código à implantação: versões fixadas com hash, SBOM gerado a cada construção, artefato assinado e verificação obrigatória antes de subir. Simule a notícia de que uma biblioteca do projeto foi comprometida e cronometre quanto tempo você leva para dizer onde ela está, em que versão, e para voltar a uma versão segura. Entregue o pipeline, o SBOM, a prova de que um artefato sem assinatura é recusado e o relatório da simulação com o tempo e as melhorias.",
    mastery: [
      "Mapeia o caminho do código à produção e aponta onde uma alteração passaria despercebida.",
      "Responde, com SBOM, se um componente está em uso e em que lugares.",
      "Verifica assinatura e procedência antes de implantar e bloqueia o que não passa.",
      "Limita e monitora o acesso de fornecedores conforme o risco.",
      "Detecta comportamento novo de um software confiável e consegue isolá-lo rápido.",
    ],
    selfCheck: [
      {
        question: "A atualização estava assinada pelo fornecedor. Isso não basta?",
        answer:
          "A assinatura prova quem publicou e que o arquivo não mudou depois. Se o adversário entrou antes, no ambiente de construção, o conteúdo malicioso sai assinado, como no caso SolarWinds. Por isso se soma procedência da construção, implantação em etapas, limite do que o software pode acessar e monitoramento de comportamento depois da atualização.",
      },
      {
        question: "Atualizar tudo no mesmo dia é a melhor defesa?",
        answer:
          "Depende. Correção de falha explorada pede urgência. Versão nova sem motivo de segurança pode esperar alguns dias, porque muitos pacotes maliciosos são descobertos logo depois de publicados. A política madura separa os dois casos: caminho rápido para correção com vulnerabilidade conhecida e período de observação para o resto, sempre com teste e volta.",
      },
      {
        question: "Para que serve o SBOM se ninguém lê a lista?",
        answer:
          "Para ser consultado por máquina no dia em que surge um alerta. Guardado e indexado por versão implantada, ele responde em minutos onde está um componente, sem abrir projeto por projeto. Um SBOM gerado uma vez e esquecido em PDF realmente não ajuda. O valor está em ser automático, atualizado e ligado ao inventário do que está rodando.",
      },
    ],
  }),

  defineTopic("cs-defesa-cibernetica-nacional", {
    summary:
      "Como um país se organiza para se defender no ciberespaço: a estrutura brasileira, a diferença entre segurança e defesa cibernética, cooperação entre equipes de resposta e o que o direito internacional diz sobre operações entre Estados.",
    why: "Quem chega ao nível mais alto da carreira trabalha com regras que não estão no manual da ferramenta: quem pode agir, quem coordena, o que é crime, o que é defesa e o que um Estado se comprometeu a não fazer. Conhecer essa estrutura evita erro grave, abre portas no serviço público e ajuda a entender por que uma resposta técnica possível pode ser uma decisão política proibida.",
    subtopics: [
      {
        id: "cs-defesa-cibernetica-nacional--seguranca-e-defesa",
        text: "Segurança cibernética e defesa cibernética: proteção de sistemas da sociedade e do governo de um lado; ações coordenadas pelo Ministério da Defesa de outro; persecução penal com a polícia e a Justiça",
      },
      {
        id: "cs-defesa-cibernetica-nacional--politica-e-estrategia",
        text: "Política Nacional de Cibersegurança (Decreto 11.856/2023), Comitê Nacional de Cibersegurança e Estratégia Nacional de Cibersegurança (E-Ciber, Decreto 12.573/2025), que substituiu a estratégia de 2020: eixos e o que cabe a cada órgão",
      },
      {
        id: "cs-defesa-cibernetica-nacional--orgaos-brasileiros",
        text: "Quem é quem: GSI (Gabinete de Segurança Institucional), CTIR Gov, Rede Federal de Gestão de Incidentes Cibernéticos (Decreto 10.748/2021), ComDCiber (Comando de Defesa Cibernética), Polícia Federal, ANPD (Agência Nacional de Proteção de Dados), Anatel e outros reguladores, e o CERT.br, mantido pelo NIC.br, que atende a internet no Brasil",
      },
      {
        id: "cs-defesa-cibernetica-nacional--cooperacao-entre-csirts",
        text: "Cooperação: papel dos CSIRTs, ponto de contato, FIRST, rede de CSIRTs das Américas, confiança construída antes da crise e notificação útil",
      },
      {
        id: "cs-defesa-cibernetica-nacional--normas-entre-estados",
        text: "Normas entre Estados: Carta da ONU, as onze normas voluntárias de comportamento responsável (relatório A/70/174, de 2015), como não atacar infraestrutura crítica alheia nem equipes de resposta, e o Mecanismo Global sobre segurança das TIC, criado na ONU e em funcionamento desde 2026",
      },
      {
        id: "cs-defesa-cibernetica-nacional--direito-internacional",
        text: "Direito internacional: soberania, uso da força, legítima defesa e direito humanitário em conflito armado; o Manual de Tallinn é estudo acadêmico de especialistas, não é tratado",
      },
      {
        id: "cs-defesa-cibernetica-nacional--cooperacao-criminal",
        text: "Cooperação criminal: Convenção de Budapeste, promulgada no Brasil pelo Decreto 11.491/2023, e a Convenção da ONU contra o Cibercrime, aberta à assinatura em outubro de 2025",
      },
      {
        id: "cs-defesa-cibernetica-nacional--contra-atacar",
        text: '"Contra-atacar" não é opção para empresa: invadir a origem do ataque é crime, atinge terceiros e destrói evidência; o caminho é conter, preservar, notificar e colaborar',
      },
    ],
    tools: [
      "Textos legais no portal do Planalto",
      "Lista de CSIRTs brasileiros mantida pelo CERT.br",
      "Mapa de papéis e contatos por tipo de incidente",
      "Documentos da ONU sobre comportamento responsável de Estados",
    ],
    resources: [
      {
        kind: "norma",
        title: "Decreto 12.573/2025: Estratégia Nacional de Cibersegurança (E-Ciber)",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/D12573.htm",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "Decreto 11.856/2023: Política Nacional de Cibersegurança",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/decreto/D11856.htm",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "CERT.br: CSIRTs brasileiros",
        url: "https://cert.br/csirts/brasil/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "ONU: relatório A/70/174 sobre normas de comportamento de Estados",
        url: "https://docs.un.org/en/A/70/174",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CCDCOE: Manual de Tallinn",
        url: "https://ccdcoe.org/research/tallinn-manual/",
        free: true,
        lang: "en",
        note: "Estudo acadêmico; não é documento oficial da OTAN nem de Estados.",
      },
    ],
    ai: {
      strategy:
        'Use a IA para explicar um texto legal que você colou, comparar competências e montar perguntas para um especialista. Não aceite artigo, número de decreto ou "entendimento" sem conferir no portal oficial, porque normas mudam e o modelo mistura versões. Isto é estudo, não é consultoria jurídica.',
      prompt:
        'Atue como professor de políticas públicas de cibersegurança. Contexto: estudo pessoal, sem finalidade de consultoria jurídica. Vou colar trechos de normas brasileiras vigentes, copiados do portal do Planalto.\n\n```text\n[cole os trechos com número e data da norma]\n```\n\nTarefa:\n1. Resuma em linguagem simples o que cada trecho determina, a quem se aplica e quem coordena.\n2. Monte um mapa: incidente em ministério, em hospital privado, em operadora de telecomunicações e em usina. Para cada um, quem deve ser avisado e com base em quê. Escreva "não consta nos trechos" quando for o caso.\n3. Aponte sobreposições e lacunas entre os órgãos.\n4. Formule cinco perguntas para eu levar a um advogado ou a um servidor da área.\n\nRegras: não cite norma que não esteja nos trechos sem avisar que preciso conferir; não diga como agir ofensivamente; deixe claro o que é interpretação.',
    },
    challenge:
      "Monte um guia de uma página por cenário para três incidentes fictícios no Brasil: órgão federal com vazamento de dados, distribuidora de energia com invasão na rede corporativa e empresa privada que descobre a origem de um ataque em outro país. Para cada um, diga quem avisar, em que ordem, com base em que norma, o que não fazer e que evidência preservar. Entregue com link do texto oficial de cada norma e uma lista do que você não conseguiu confirmar.",
    mastery: [
      "Diferencia segurança, defesa e investigação criminal e aponta o órgão de cada uma.",
      "Localiza a norma vigente no portal oficial e cita número e data corretos.",
      "Explica por que o Manual de Tallinn não obriga Estados e para que ele serve.",
      "Justifica por que uma empresa não pode invadir a origem de um ataque e o que fazer no lugar.",
      "Escreve uma notificação de incidente que outra equipe consegue usar.",
    ],
    selfCheck: [
      {
        question: "Qual é a diferença entre o CTIR Gov e o CERT.br?",
        answer:
          "O CTIR Gov é o centro de prevenção, tratamento e resposta a incidentes cibernéticos de governo, ligado ao Gabinete de Segurança Institucional, e atua com a administração pública. O CERT.br é mantido pelo NIC.br, atende incidentes que envolvem redes no Brasil, produz material educativo e ajuda equipes a se organizar. Os dois cooperam, mas o público e a base institucional são diferentes.",
      },
      {
        question: "O Manual de Tallinn é uma lei internacional?",
        answer:
          "Não. É um estudo de um grupo internacional de especialistas, organizado a convite do centro de excelência da OTAN em Tallinn, sobre como o direito existente se aplica a operações cibernéticas. Influencia debates e ajuda a formular argumentos, mas não cria obrigação. Obrigações vêm de tratados, como a Carta da ONU, e do costume internacional.",
      },
      {
        question:
          "Minha empresa descobriu o servidor do atacante. Posso entrar e apagar os dados roubados?",
        answer:
          "Não. Isso é invasão, sujeita à lei brasileira e à do país onde o servidor está, e o equipamento pode pertencer a outra vítima. Também destrói prova e pode agravar a situação. O caminho é registrar, preservar evidência, notificar o provedor, o CERT.br e a polícia, e pedir medidas pelo canal jurídico.",
      },
    ],
  }),

  defineTopic("cs-criptoanalise-e-pos-quantica", {
    summary:
      "Como sistemas criptográficos quebram na prática e como se preparar para o computador quântico: erros de uso, canais laterais, ameaça ao RSA e às curvas elípticas, os padrões ML-KEM, ML-DSA e SLH-DSA e um plano de migração.",
    why: "Quase nunca se quebra o algoritmo: quebra-se o uso. Nonce repetido, mensagem de erro que conversa demais e chave mal gerada derrubam sistemas bem desenhados. Ao mesmo tempo, um computador quântico grande o bastante quebraria a criptografia de chave pública de hoje, e dado capturado agora pode ser aberto depois. Trocar leva anos, então o inventário começa antes da ameaça.",
    subtopics: [
      {
        id: "cs-criptoanalise-e-pos-quantica--como-se-analisa",
        text: "Como se analisa: modelo de ataque (só texto cifrado, texto conhecido, escolhido), segurança em bits e o princípio de Kerckhoffs: o segredo é a chave, não o algoritmo",
      },
      {
        id: "cs-criptoanalise-e-pos-quantica--erros-de-uso",
        text: "Erros de uso que quebram sistemas: nonce repetido em GCM e em ECDSA, ECB, CBC sem autenticação com oráculo de preenchimento, RSA sem preenchimento adequado e gerador aleatório fraco",
      },
      {
        id: "cs-criptoanalise-e-pos-quantica--canais-laterais",
        text: "Canais laterais: tempo, cache, consumo e emissão; comparação em tempo constante e por que a biblioteca testada ganha da implementação própria",
      },
      {
        id: "cs-criptoanalise-e-pos-quantica--ameaca-quantica",
        text: "Ameaça quântica: o algoritmo de Shor atinge RSA, Diffie-Hellman e curvas elípticas; o de Grover só reduz a margem de cifras simétricas e hashes, e AES-256 continua adequado",
      },
      {
        id: "cs-criptoanalise-e-pos-quantica--colher-agora",
        text: '"Capturar agora, decifrar depois": por que dado que precisa de sigilo por muitos anos já está em risco e como calcular a urgência (prazo do sigilo mais prazo da migração)',
      },
      {
        id: "cs-criptoanalise-e-pos-quantica--padroes-novos",
        text: "Padrões do NIST: FIPS 203 (ML-KEM, acordo de chave), FIPS 204 (ML-DSA, assinatura) e FIPS 205 (SLH-DSA, assinatura baseada em hash); Falcon e HQC selecionados, com padronização em andamento",
      },
      {
        id: "cs-criptoanalise-e-pos-quantica--hibrido-e-tamanho",
        text: "Uso híbrido no TLS 1.3 (X25519 com ML-KEM-768), chaves e assinaturas maiores, impacto em pacote, certificado, cartão e equipamento antigo",
      },
      {
        id: "cs-criptoanalise-e-pos-quantica--migracao",
        text: "Migração: inventário de onde há criptografia, agilidade para trocar algoritmo, prioridade por sigilo longo e por equipamento difícil de atualizar; o NIST planeja desaconselhar RSA e curvas elípticas após 2030 e deixar de permiti-los após 2035 (NIST IR 8547)",
      },
      {
        id: "cs-criptoanalise-e-pos-quantica--detectar-e-verificar",
        text: "Detectar e verificar: varrer serviços por algoritmo antigo, conferir o que foi negociado na conexão e alertar para queda a uma opção mais fraca",
      },
    ],
    tools: [
      "CryptoHack e Cryptopals: desafios legais de criptoanálise",
      "Python com a biblioteca `cryptography`: experimentos com primitivas testadas",
      "OpenSSL: inspecionar certificado e algoritmo negociado",
      "liboqs (Open Quantum Safe): testar algoritmos pós-quânticos em laboratório",
      "CycloneDX com inventário de criptografia (CBOM)",
    ],
    resources: [
      {
        kind: "norma",
        title: "NIST FIPS 203: ML-KEM",
        url: "https://csrc.nist.gov/pubs/fips/203/final",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST: projeto de criptografia pós-quântica",
        url: "https://csrc.nist.gov/projects/post-quantum-cryptography",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST IR 8547: transição para padrões pós-quânticos",
        url: "https://csrc.nist.gov/pubs/ir/8547/final",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "CryptoHack: desafios guiados de criptografia",
        url: "https://cryptohack.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NCSC: prazos para migrar para criptografia pós-quântica",
        url: "https://www.ncsc.gov.uk/guidance/pqc-migration-timelines",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para explicar a matemática com exemplo pequeno, revisar o uso de uma biblioteca e montar o inventário. Não aceite algoritmo ou protocolo criado por ela e não implemente primitiva própria em produção. Prazos e status de padronização mudam: confira na página do NIST.",
      prompt:
        "Atue como revisor de criptografia aplicada. Contexto: sistema meu em [linguagem e biblioteca], que precisa [sigilo, integridade, autenticação ou acordo de chave] por [n] anos. Trecho, sem chaves reais:\n\n```text\n[cole o código ou a configuração]\n```\n\nTarefa:\n1. Identifique algoritmo, modo, tamanho de chave, origem do nonce e gerenciamento da chave, dizendo o que não aparece no trecho.\n2. Aponte erros de uso e o que cada um permitiria a um atacante, em nível conceitual, com a correção no código.\n3. Classifique o que é vulnerável a computador quântico e o que não é, com o motivo.\n4. Proponha um plano de migração em etapas, com modo híbrido quando fizer sentido e forma de voltar atrás.\n5. Liste testes que comprovam a correção.\n\nRegras: use só primitivas de biblioteca mantida; não invente parâmetro; indique o documento do NIST ou a RFC que eu devo conferir.",
    },
    challenge:
      "Parte 1: resolva dez desafios do CryptoHack ou do Cryptopals sobre modos de cifra e RSA e escreva, para três deles, a causa da quebra e a correção em código. Parte 2: faça o inventário criptográfico de um projeto seu ou do laboratório: onde há TLS, assinatura, senha e dado cifrado, com algoritmo, biblioteca, dono e prazo de sigilo. Entregue os três textos, o inventário, a ordem de migração justificada e um teste em laboratório de conexão com acordo de chave híbrido, mostrando o que foi negociado.",
    mastery: [
      "Explica por que repetir nonce quebra a segurança e corrige o uso no código.",
      "Diferencia o efeito de Shor e de Grover e aponta o que precisa mudar.",
      "Associa ML-KEM, ML-DSA e SLH-DSA à função e ao padrão corretos.",
      "Prioriza a migração pelo prazo de sigilo e pela dificuldade de atualizar.",
      "Detecta algoritmo obsoleto em serviço em uso e comprova a troca.",
    ],
    selfCheck: [
      {
        question: "Se o computador quântico capaz ainda não existe, por que migrar agora?",
        answer:
          "Porque o tráfego pode ser gravado hoje e decifrado no futuro. Se um dado precisa ficar secreto por quinze anos e a migração leva sete, o prazo já é curto mesmo que a máquina demore vinte. Além disso, equipamentos com vida longa, como os industriais, precisam nascer preparados. Assinaturas têm outra urgência: precisam estar trocadas antes de a máquina existir.",
      },
      {
        question: "Por que não basta dobrar a chave do RSA?",
        answer:
          "Porque o algoritmo de Shor resolve o problema matemático de forma eficiente, e aumentar a chave só atrasa um pouco e torna o sistema lento. É diferente das cifras simétricas, em que o algoritmo de Grover reduz a margem e uma chave de 256 bits resolve. Para chave pública é preciso mudar o problema matemático, como reticulados no ML-KEM e hash no SLH-DSA.",
      },
      {
        question: "Para que serve o modo híbrido?",
        answer:
          "Para combinar um algoritmo clássico bem estudado com um pós-quântico mais novo. A conexão continua segura enquanto pelo menos um dos dois resistir. Isso protege contra a captura de tráfego hoje e contra a descoberta de uma falha no algoritmo novo. O custo é mais dados na abertura da conexão e mais complexidade, que precisam ser testados com equipamentos antigos no caminho.",
      },
    ],
  }),

  defineTopic("cs-hardware-radio-e-telecom", {
    summary:
      "Segurança do que está abaixo e em volta do software: placas, interfaces de depuração, inicialização confiável, rádio definido por software em recepção e a evolução da segurança nas redes móveis, sempre dentro do que a lei permite.",
    why: "Um dispositivo exposto na rua, uma antena ou uma central telefônica fazem parte da superfície de ataque, e pouca gente de segurança sabe olhar para eles. Entender essa camada ajuda a comprar melhor, a projetar equipamento que resiste a quem o tem nas mãos e a decidir se um SMS serve como segundo fator. Também exige respeito à lei, porque rádio é um bem regulado e alcança terceiros.",
    subtopics: [
      {
        id: "cs-hardware-radio-e-telecom--superficie-fisica",
        text: "Superfície física de um dispositivo: conector, memória externa, rádio e carcaça; modelar o que muda quando o atacante tem o equipamento em mãos",
      },
      {
        id: "cs-hardware-radio-e-telecom--interfaces-de-depuracao",
        text: "Interfaces de depuração UART, JTAG e SWD: para que existem, por que precisam ser desativadas ou autenticadas no produto e como verificar isso na sua própria placa",
      },
      {
        id: "cs-hardware-radio-e-telecom--inicializacao-confiavel",
        text: "Inicialização confiável: raiz de confiança, boot seguro, firmware assinado, proteção contra volta a versão antiga, TPM e elemento seguro",
      },
      {
        id: "cs-hardware-radio-e-telecom--ataques-fisicos",
        text: "Ataques físicos em conceito: canal lateral por consumo e tempo, injeção de falha e leitura de memória; contramedidas de projeto e o que é realista para cada adversário",
      },
      {
        id: "cs-hardware-radio-e-telecom--radio-recepcao",
        text: "Rádio definido por software em recepção: espectro, modulação e filtro com GNU Radio usando sinais gravados ou gerados em simulação; transmissão exige autorização e equipamento homologado",
      },
      {
        id: "cs-hardware-radio-e-telecom--redes-moveis",
        text: "Redes móveis: autenticação por SIM, fragilidades herdadas de 2G e da sinalização SS7, identificador protegido (SUCI) no 5G, retorno forçado a rede antiga e por que SMS é um segundo fator fraco",
      },
      {
        id: "cs-hardware-radio-e-telecom--lei-e-anatel",
        text: "Lei: Anatel regula espectro, homologação e requisitos de segurança de equipamentos; transmitir sem autorização (Lei 9.472/1997, art. 183), bloquear sinal ou interceptar comunicação alheia (Lei 9.296/1996, art. 10) pode ser crime",
      },
      {
        id: "cs-hardware-radio-e-telecom--defesa-e-deteccao",
        text: "Defesa e detecção: inventário de rádio, aplicativo autenticador ou chave física no lugar de SMS, desativar 2G quando possível, filtros de sinalização na operadora e registro de abertura de gabinete",
      },
    ],
    tools: [
      "Placa de desenvolvimento própria com UART e SWD acessíveis",
      "Analisador lógico e multímetro para observar o próprio circuito",
      "GNU Radio com arquivos de sinal gravados: sem transmitir",
      "Wireshark com capturas públicas de protocolos de telefonia",
      "OpenOCD: depuração de placa própria",
    ],
    resources: [
      {
        kind: "norma",
        title: "NIST SP 800-193: resiliência de firmware de plataforma",
        url: "https://csrc.nist.gov/pubs/sp/800/193/final",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-187: guia de segurança do LTE",
        url: "https://csrc.nist.gov/pubs/sp/800/187/final",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Anatel: segurança cibernética",
        url: "https://www.gov.br/anatel/pt-br/assuntos/seguranca-cibernetica",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GNU Radio: site oficial e tutoriais",
        url: "https://www.gnuradio.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: segurança de Internet das Coisas",
        url: "https://owasp.org/www-project-internet-of-things/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA ajuda a interpretar datasheet, explicar um bloco de processamento de sinal e revisar a cadeia de boot do seu projeto. Ela erra tensão e pinagem com facilidade, e isso queima placa: confirme no documento do fabricante. Não peça orientação para transmitir, bloquear ou interceptar.",
      prompt:
        "Atue como engenheiro de segurança de sistemas embarcados. Contexto: placa minha [modelo], com microcontrolador [modelo], firmware [descreva], atualização por [meio]. O produto ficará em local [descreva], acessível a pessoas de fora.\n\nTarefa:\n1. Modele as ameaças supondo que alguém leve o equipamento para casa por uma semana. Liste ativo, ameaça, consequência e controle.\n2. Revise a cadeia de inicialização abaixo e aponte onde código não verificado poderia entrar.\n3. Diga como desativar ou autenticar as interfaces de depuração neste microcontrolador, indicando a seção do manual a conferir.\n4. Proponha testes, na minha própria placa, que comprovem cada controle.\n\n```text\n[descreva o boot: etapas, chaves, onde ficam, como atualiza]\n```\n\nRegras: peça o trecho do manual quando precisar de registrador ou pino; não oriente transmissão de rádio nem ataque a equipamento de terceiros; classifique cada controle por custo e benefício.",
    },
    challenge:
      "Escolha uma placa sua e faça uma avaliação defensiva: fotografe e identifique componentes, localize interfaces de depuração pelo manual, registre o que elas expõem e aplique a proteção disponível no microcontrolador. Implemente verificação de assinatura do firmware ou, se a placa não permitir, descreva o que falta. Em paralelo, abra no GNU Radio um sinal gravado ou simulado e explique o espectro. Entregue a modelagem de ameaças, o antes e depois das interfaces, o teste de firmware adulterado recusado e o gráfico comentado, sem nenhuma transmissão.",
    mastery: [
      "Modela ameaças considerando posse física do equipamento.",
      "Verifica e protege interfaces de depuração da própria placa e comprova com teste.",
      "Explica a cadeia de confiança da inicialização e onde ela se rompe.",
      "Justifica a troca de SMS por fator mais forte com base nas fraquezas da rede.",
      "Reconhece quando uma atividade de rádio exigiria autorização e não a realiza.",
    ],
    selfCheck: [
      {
        question: "Por que SMS é considerado um segundo fator fraco?",
        answer:
          "Porque depende de a operadora entregar a mensagem à pessoa certa. O número pode ser transferido por fraude na troca de chip, a sinalização entre operadoras tem fragilidades antigas e o código pode ser pedido por engano e digitado em página falsa. Ainda é melhor que só senha, mas aplicativo autenticador ajuda mais e chave física ou passkey resiste também a phishing.",
      },
      {
        question: "Deixar a UART ativa no produto é sempre uma falha?",
        answer:
          "Depende do que ela oferece. Uma saída de texto sem segredo tem risco baixo. Um terminal com privilégio, uma forma de interromper o boot ou de ler a memória muda tudo, porque qualquer pessoa com o equipamento ganha controle. A decisão é explícita: desativar, exigir autenticação ou limitar, com o motivo registrado na modelagem de ameaças.",
      },
      {
        question: "Posso escutar qualquer frequência com um receptor, já que não transmito?",
        answer:
          "Não parta desse princípio. Receber sinal aberto ao público, como radiodifusão, é diferente de interceptar comunicação privada, protegida pela Constituição e pela Lei 9.296/1996. Decodificar conversa ou dado de terceiros pode ser crime mesmo sem transmitir nada. Para estudar, use gravações públicas de exemplo, sinais seus em ambiente controlado e simulação, e consulte a Anatel na dúvida.",
      },
    ],
  }),

  defineTopic("cs-exercicios-de-crise", {
    summary:
      "Planejar e conduzir exercícios de crise, da mesa de discussão ao exercício técnico de grande escala: objetivo, cenário, papéis, decisões sob pressão, comunicação com o público e melhoria comprovada depois.",
    why: "Plano que nunca foi testado é uma lista de suposições. No meio de uma crise faltam telefone, senha do backup, autorização para desligar e a frase certa para a imprensa. O exercício revela isso num dia em que ninguém se machuca. É também o que países fazem: o Brasil treina com o Guardião Cibernético, e países da OTAN e parceiros, com o Locked Shields. O método serve para uma clínica e para uma usina.",
    subtopics: [
      {
        id: "cs-exercicios-de-crise--tipos-de-exercicio",
        text: "Tipos: discussão em mesa, exercício funcional e exercício técnico completo; o que cada um testa, quanto custa e por qual começar",
      },
      {
        id: "cs-exercicios-de-crise--objetivo-e-criterio",
        text: "Objetivo e critério: escolher até três capacidades a testar e escrever antes o que será considerado bom, para não virar teatro",
      },
      {
        id: "cs-exercicios-de-crise--cenario-e-eventos",
        text: "Cenário e lista de eventos: história plausível, informações liberadas aos poucos com horário, dado incompleto de propósito e efeito em cascata entre setores",
      },
      {
        id: "cs-exercicios-de-crise--papeis",
        text: "Papéis: direção do exercício, facilitador, jogadores, observadores e equipe que simula imprensa, regulador e fornecedor; regra clara de que é exercício em toda mensagem",
      },
      {
        id: "cs-exercicios-de-crise--decisoes-sob-pressao",
        text: "Decisões sob pressão: desligar ou manter, pagar ou não, avisar quem e quando; registrar opção, motivo e quem decidiu",
      },
      {
        id: "cs-exercicios-de-crise--comunicacao-de-crise",
        text: "Comunicação de crise: porta-voz único, o que se sabe e o que não se sabe, cadência de atualização, canal alternativo e cuidado com boato e com mensagem falsa em nome da empresa",
      },
      {
        id: "cs-exercicios-de-crise--escala-nacional",
        text: "Escala nacional: Guardião Cibernético, coordenado pelo ComDCiber com setores de infraestrutura crítica, e Locked Shields, do CCDCOE; o que muda quando há vários donos, setores e países",
      },
      {
        id: "cs-exercicios-de-crise--apos-a-acao",
        text: "Depois do exercício: conversa imediata, relatório com fato e causa, ações com dono e prazo, detecções e procedimentos corrigidos e novo teste para comprovar",
      },
    ],
    tools: [
      "Pacotes de exercício de mesa da CISA",
      "Exercise in a Box, do NCSC do Reino Unido",
      "Cronograma de eventos em planilha, com horário e responsável",
      "Canal de comunicação separado e marcado como exercício",
      "Modelo de relatório pós-ação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "CISA: pacotes de exercício de mesa",
        url: "https://www.cisa.gov/resources-tools/services/cisa-tabletop-exercise-packages",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-84: programas de teste, treinamento e exercício",
        url: "https://csrc.nist.gov/pubs/sp/800/84/final",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "NCSC: Exercise in a Box",
        url: "https://www.ncsc.gov.uk/section/exercise-in-a-box/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Agência Gov: Exercício Guardião Cibernético",
        url: "https://agenciagov.ebc.com.br/noticias/202609/exercicio-guardiao-cibernetico-8-0-reunira-cerca-de-1-300-participantes-em-brasilia",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "CCDCOE: Locked Shields",
        url: "https://ccdcoe.org/exercises/locked-shields/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA é ótima para gerar cenário, mensagens de imprensa fictícias e perguntas difíceis, e para resumir as notas depois. O realismo do ambiente é você quem dá: revise para tirar soluções fáceis e detalhes que ensinem ataque. Marque toda mensagem gerada como exercício, para que ninguém a confunda com um fato.",
      prompt:
        "Atue como diretor de exercícios de crise cibernética. Contexto: organização fictícia do setor [setor], [n] participantes com os papéis [liste], duração de [n] horas. Capacidades a testar: [até três].\n\nTarefa:\n1. Escreva um cenário plausível em um parágrafo, sem detalhar técnica de ataque.\n2. Monte a lista de eventos com horário, quem recebe, conteúdo e decisão que se espera provocar. Inclua informação incompleta e um boato.\n3. Para cada capacidade, escreva o critério de sucesso e o que o observador deve anotar.\n4. Crie três perguntas de jornalista e uma de regulador, todas marcadas como EXERCÍCIO.\n5. Entregue o modelo de relatório pós-ação com fato, causa, ação, dono, prazo e forma de comprovar.\n\nRegras: não use nome de empresa, pessoa ou órgão real como culpado; toda mensagem começa com EXERCÍCIO; se um critério não puder ser observado, reescreva.",
    },
    challenge:
      "Prepare e conduza um exercício de mesa de duas horas com pelo menos três pessoas, sobre um serviço essencial fictício afetado por ataque destrutivo e por boato nas redes. Escreva antes os critérios de sucesso e a lista de no mínimo oito eventos com horário. Entregue o material do facilitador, o registro das decisões, o relatório pós-ação com cinco ações, dono e prazo, e a evidência de que pelo menos uma foi corrigida e testada de novo. Compare com um exercício nacional público: o que muda na escala?",
    mastery: [
      "Escreve objetivos e critérios observáveis antes do cenário.",
      "Conduz a discussão sem dar a resposta e registra decisão, motivo e responsável.",
      "Produz comunicado que separa o que se sabe do que ainda se investiga.",
      "Transforma o exercício em ações com dono, prazo e novo teste que comprova a correção.",
      "Identifica dependência entre setores que o plano de uma única empresa não enxerga.",
    ],
    selfCheck: [
      {
        question: "O exercício correu perfeito e ninguém errou. Isso é bom sinal?",
        answer:
          "Em geral, é sinal de cenário fácil ou de roteiro conhecido. O objetivo é encontrar lacunas num ambiente seguro. Um bom exercício deixa os participantes em dúvida em alguns momentos e termina com ações concretas. Se nada apareceu, aumente a dificuldade: tire uma pessoa-chave, derrube o canal principal, ponha duas prioridades em conflito.",
      },
      {
        question: "Por que incluir jurídico, comunicação e operação, e não só a TI?",
        answer:
          "Porque as decisões mais difíceis não são técnicas. Parar a produção, avisar clientes, falar com o regulador e assumir publicamente uma falha dependem dessas áreas. Se elas só se conhecem no dia da crise, o tempo se perde em apresentação e disputa. O exercício cria o contato e mostra quem realmente tem autoridade para decidir.",
      },
      {
        question: "O que não pode faltar na mensagem usada durante um exercício?",
        answer:
          "A marcação clara de que é exercício, no começo e em todos os canais. Uma mensagem encaminhada sem esse aviso pode causar pânico, acionar órgão público ou virar notícia. Também se combina antes uma palavra que interrompe tudo caso aconteça um incidente real, e avisa-se quem precisa saber que o treino está em curso.",
      },
    ],
  }),
];
