import type { Topic } from "@/domain/content";
import { defineTopic } from "../defineTopic";

export const FASE_10: Topic[] = [
  defineTopic("portfolio-prova-de-trabalho", {
    summary:
      "Repositórios que provam o que você sabe fazer: README de engenharia, diagrama de arquitetura, demonstração em vídeo, testes no CI e decisões técnicas explicadas.",
    why: "Para quem ainda não tem experiência formal, o portfólio é a evidência mais concreta de competência: quem avalia consegue abrir o código, rodar a simulação e ler como você pensa. Poucos projetos completos e bem documentados dizem mais do que muitos repositórios abandonados ou listas de certificados. Além disso, o portfólio vira o roteiro da entrevista: as perguntas técnicas costumam partir do que você mostrou.",
    subtopics: [
      {
        id: "portfolio-prova-de-trabalho--readme-de-engenharia",
        text: "README de nível engenheiro: problema, arquitetura (diagrama), pinagem/esquemático e como reproduzir",
        legacyRef: "t21#0",
      },
      {
        id: "portfolio-prova-de-trabalho--demonstracao-visual",
        text: "Demonstração visual: GIF ou vídeo curto (30–60 s) do projeto rodando na bancada ou no Wokwi",
        legacyRef: "t21#1",
      },
      {
        id: "portfolio-prova-de-trabalho--trade-offs-documentados",
        text: "Trade-offs documentados: por que escolheu FreeRTOS, MQTT ou quantização int8 (e o que foi descartado)",
        legacyRef: "t21#2",
      },
      {
        id: "portfolio-prova-de-trabalho--codigo-limpo-ci-e-licenca",
        text: "Código limpo: sem credenciais no código, com CI rodando e licença open source",
        legacyRef: "t21#3",
      },
      {
        id: "portfolio-prova-de-trabalho--repositorios-fixados",
        text: "Os 3 a 5 melhores repositórios fixados no topo do perfil do GitHub",
        legacyRef: "t21#4",
      },
      {
        id: "portfolio-prova-de-trabalho--resultados-medidos",
        text: "Seção de resultados com números medidos e o método da medição: uso de flash e RAM (arquivo `.map`, `size`), latência, consumo, taxa de erro; sem números inventados",
      },
      {
        id: "portfolio-prova-de-trabalho--reprodutibilidade",
        text: "Reprodutibilidade: versão da toolchain anotada, `Makefile`/`CMakeLists.txt` ou `west.yml`, link da simulação, lista de materiais (BOM) e passos que funcionam num clone limpo",
      },
      {
        id: "portfolio-prova-de-trabalho--historico-git-legivel",
        text: "Histórico legível: commits pequenos com mensagens claras, branches e pull requests mesmo trabalhando sozinho, issues registrando bugs e o que foi aprendido",
      },
    ],
    tools: [
      "GitHub (perfil, repositórios fixados, Actions, Pages)",
      "Wokwi para links de simulação clicáveis",
      "KiCad (exportar esquemático em PDF e render 3D)",
      "Mermaid ou draw.io para diagramas versionados",
      "OBS Studio ou ScreenToGif para a demonstração",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub Docs: perfil, README de perfil e itens fixados",
        url: "https://docs.github.com/en/account-and-profile",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Actions: documentação oficial",
        url: "https://docs.github.com/en/actions",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Choose a License: guia para escolher licença",
        url: "https://choosealicense.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Wokwi: documentação (compartilhar projetos e diagramas)",
        url: "https://docs.wokwi.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como revisora exigente do README, nunca como autora dos resultados. Peça para ela apontar o que falta para um engenheiro reproduzir o projeto e entender as decisões; os números (RAM, latência, consumo) têm de vir das suas medições. Teste cada instrução que ela sugerir num clone limpo antes de publicar.",
      prompt:
        "Atue como engenheiro(a) sênior de firmware avaliando o portfólio de um candidato júnior. Leia o README abaixo e responda: (1) em uma frase, que problema o projeto resolve, segundo o texto; se não der para saber, diga; (2) o que falta para eu clonar e reproduzir (toolchain, versão, passos, hardware ou simulação); (3) quais decisões técnicas não estão justificadas; (4) quais afirmações de desempenho não têm método de medição. Não invente números nem reescreva o README inteiro: devolva uma lista priorizada de correções.\n\nREADME:\n(cole aqui)",
    },
    challenge:
      "Escolha um projeto seu (ou o P01/P02 deste roadmap) e deixe-o pronto para avaliação: README com problema, diagrama de blocos, instruções testadas num clone limpo, link do Wokwi ou vídeo de até 60 s, seção de resultados com pelo menos dois números medidos e o método, licença e um workflow de CI que compila o firmware. Critério: uma pessoa que nunca viu o projeto consegue rodá-lo em até 15 minutos seguindo só o README.",
    mastery: [
      "Tem pelo menos 2 repositórios fixados que compilam no CI e rodam a partir do README num clone limpo.",
      "Cada número citado no README tem o método de medição ao lado (ferramenta, condição, quantidade de amostras).",
      "Explica em 2 minutos, sem slides, o problema, a arquitetura e uma decisão técnica com a alternativa descartada.",
      "Nenhum repositório público contém senha, token, chave privada ou certificado com chave.",
    ],
    selfCheck: [
      {
        question: "O que torna uma seção de resultados confiável para quem avalia o portfólio?",
        answer:
          "Número medido de verdade, com método e condições: como mediu (ferramenta, por exemplo `arm-none-eabi-size` e o arquivo `.map` para memória, osciloscópio ou GPIO de marcação para latência, medidor de corrente para consumo), em que configuração (otimização, clock, versão do firmware) e quantas amostras. Número sem método, arredondado demais ou impossível de reproduzir gera desconfiança na entrevista.",
      },
      {
        question:
          "Você commitou sem querer um token de API num repositório público. Apagar o arquivo resolve?",
        answer:
          "Não. O segredo continua no histórico do Git e pode já ter sido coletado. O primeiro passo é revogar ou rotacionar o token no serviço; depois, se quiser, reescrever o histórico (por exemplo com `git filter-repo`) e forçar o push. Para evitar, use variáveis de ambiente ou arquivos fora do controle de versão listados no `.gitignore`, e ative a varredura de segredos do GitHub.",
      },
      {
        question: "Por que vale documentar o que você descartou, e não só o que escolheu?",
        answer:
          "Porque mostra raciocínio de engenharia: requisitos, alternativas e critérios. Escrever, por exemplo, que um superloop com máquina de estados foi descartado por causa de três atividades com prazos diferentes, e por isso foi adotado FreeRTOS, prova que a escolha não foi moda. É exatamente o tipo de pergunta que aparece na entrevista técnica.",
      },
    ],
  }),

  defineTopic("comunicacao-tecnica-e-documentacao", {
    summary:
      "Escrever e falar de engenharia com clareza: README, documento de projeto, registro de decisões (ADR), relatório de bug e de teste, diagramas e apresentações curtas.",
    why: "Em equipe, o que não está escrito se perde: decisões são refeitas, bugs não são reproduzidos e o hardware é montado errado. Quem documenta bem acelera o time inteiro e é percebido como mais sênior. Em entrevistas e no portfólio, a forma como você explica um problema técnico pesa tanto quanto a solução.",
    subtopics: [
      {
        id: "comunicacao-tecnica-e-documentacao--tipos-de-documentacao",
        text: "Os quatro tipos de documentação do Diátaxis: tutorial, guia prático (how-to), referência e explicação; não misturar os quatro no mesmo texto",
      },
      {
        id: "comunicacao-tecnica-e-documentacao--design-doc-e-adr",
        text: "Documento de projeto (contexto, requisitos, alternativas, decisão, riscos) e ADR (Architecture Decision Record) curto e versionado junto ao código",
      },
      {
        id: "comunicacao-tecnica-e-documentacao--relatorio-de-bug",
        text: "Relatório de bug reproduzível: passos, resultado esperado, resultado obtido, ambiente (placa, revisão de hardware, versão do firmware, toolchain), logs e capturas",
      },
      {
        id: "comunicacao-tecnica-e-documentacao--relatorio-de-teste",
        text: "Relatório de teste e de medição: objetivo, setup (diagrama de bancada, instrumentos), procedimento, dados brutos, análise, incerteza e conclusão",
      },
      {
        id: "comunicacao-tecnica-e-documentacao--diagramas",
        text: "Diagramas que comunicam: blocos de hardware, sequência (handshake de protocolo), máquina de estados e fluxo de dados; ferramentas de diagrama como código (Mermaid) versionadas no repositório",
      },
      {
        id: "comunicacao-tecnica-e-documentacao--requisitos-rfc-2119",
        text: "Escrever requisitos verificáveis: linguagem normativa (DEVE, DEVERIA, PODE; MUST, SHOULD, MAY da RFC 2119), critérios de aceite mensuráveis e rastreabilidade requisito-teste",
      },
      {
        id: "comunicacao-tecnica-e-documentacao--commits-changelog-versoes",
        text: "Mensagens de commit (Conventional Commits), changelog legível (Keep a Changelog) e versionamento semântico de firmware",
      },
      {
        id: "comunicacao-tecnica-e-documentacao--comunicacao-oral",
        text: "Comunicação oral: demo de 5 minutos, status em reunião diária (feito, próximo, bloqueio), explicar para público técnico e não técnico, inglês técnico escrito e falado",
      },
    ],
    tools: [
      "Markdown no GitHub (README, issues, wiki)",
      "Mermaid para diagramas como código",
      "draw.io (diagrams.net) ou Excalidraw",
      "Jupyter para relatórios de medição reprodutíveis",
      "Verificador ortográfico e de estilo do editor",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Diátaxis: framework de documentação técnica",
        url: "https://diataxis.fr/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 2119: palavras-chave para níveis de requisito",
        url: "https://www.rfc-editor.org/rfc/rfc2119",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Conventional Commits",
        url: "https://www.conventionalcommits.org/",
        free: true,
        lang: "en",
        note: "Há tradução em português no próprio site.",
      },
      {
        kind: "documentacao",
        title: "Keep a Changelog",
        url: "https://keepachangelog.com/",
        free: true,
        lang: "en",
        note: "Há tradução em português no próprio site.",
      },
      {
        kind: "documentacao",
        title: "GitHub Docs: escrita e formatação no GitHub",
        url: "https://docs.github.com/en/get-started",
        free: true,
        lang: "en",
        note: "Seção Writing on GitHub: Markdown, tabelas e diagramas Mermaid.",
      },
    ],
    ai: {
      strategy:
        "A IA é boa para encontrar ambiguidades, lacunas e frases confusas, e para traduzir rascunhos para o inglês técnico. Ela não sabe o que aconteceu na sua bancada: nunca deixe que ela complete dados, passos ou resultados. Releia o texto final e confira cada fato técnico.",
      prompt:
        "Você é revisor(a) técnico(a) de documentação de firmware. Abaixo está um relatório de bug que escrevi. Verifique se ele permite que outra pessoa reproduza o problema sem falar comigo: aponte o que falta entre passos, resultado esperado, resultado obtido, ambiente (placa, revisão de hardware, versão de firmware, toolchain), frequência de ocorrência e evidências (logs, capturas). Liste também frases ambíguas e sugira uma versão mais objetiva de cada uma. Não invente informações: onde faltar dado, escreva [PREENCHER].\n\nRelatório:\n(cole aqui)",
    },
    challenge:
      "Escreva, para um projeto seu (ou para o P02), um ADR de no máximo uma página (contexto, opções consideradas, decisão, consequências) e um relatório de bug real ou simulado no formato passos, esperado, obtido, ambiente e evidências. Peça a um colega (ou a uma pessoa da comunidade) para reproduzir o bug só com o texto; se precisar te perguntar algo, o relatório volta para revisão.",
    mastery: [
      "Escreve um relatório de bug que outra pessoa reproduz sem fazer perguntas.",
      "Registra decisões de arquitetura em ADRs curtos com alternativas e consequências.",
      "Classifica um texto de documentação em tutorial, how-to, referência ou explicação e corrige a mistura.",
      "Apresenta um projeto em 5 minutos com demonstração, arquitetura e uma lição aprendida.",
    ],
    selfCheck: [
      {
        question: "Qual a diferença entre um tutorial e um guia prático (how-to) no Diátaxis?",
        answer:
          "O tutorial é orientado ao aprendizado: conduz um iniciante por uma experiência completa e garantida, sem desvios. O how-to é orientado a uma tarefa: assume que a pessoa já sabe o básico e quer resolver um problema específico (por exemplo, como gravar o firmware via SWD com OpenOCD). Misturar os dois deixa o tutorial longo demais e o how-to cheio de explicação desnecessária.",
      },
      {
        question:
          "Por que um requisito como 'o dispositivo deve ter baixo consumo' é ruim e como reescrevê-lo?",
        answer:
          "Porque não é verificável: não diz quanto, em que condição nem como medir. Uma versão verificável define número, condição e método, por exemplo: o dispositivo DEVE consumir no máximo X µA em modo de espera a 3,0 V e 25 °C, medido com amperímetro de faixa adequada durante 60 s. Assim dá para escrever um teste que passa ou falha.",
      },
      {
        question: "O que um ADR registra e por que ele fica no repositório?",
        answer:
          "Registra uma decisão de arquitetura: o contexto, as opções avaliadas, a decisão tomada e suas consequências (inclusive as negativas). Fica no repositório, versionado junto ao código, para que quem chegar depois entenda por que o sistema é como é e não reabra a mesma discussão sem novos fatos.",
      },
    ],
  }),

  defineTopic("curriculo-ats-e-linkedin", {
    summary:
      "Currículo de uma página legível por pessoas e por sistemas de triagem, LinkedIn técnico com headline clara e posicionamento honesto para vagas de firmware, embarcados, IoT, Embedded Linux, hardware e testes.",
    why: "Antes de alguém abrir seu GitHub, a primeira leitura costuma ser rápida e feita no currículo ou no perfil. Muitas empresas usam sistemas de acompanhamento de candidaturas (ATS) para organizar e buscar candidatos por termos, e layouts complexos podem ser mal interpretados por eles. Um currículo claro, com as palavras da vaga e resultados verdadeiros, facilita o trabalho de quem faz a triagem e leva a conversa para os seus projetos.",
    subtopics: [
      {
        id: "curriculo-ats-e-linkedin--curriculo-uma-pagina",
        text: "Currículo de 1 página em coluna única, focado em resultados e palavras-chave da vaga",
        legacyRef: "t22#0",
      },
      {
        id: "curriculo-ats-e-linkedin--formula-dos-bullets",
        text: "Fórmula dos bullets: ação técnica + ferramenta/protocolo + resultado verificável (números que você realmente mediu)",
        legacyRef: "t22#1",
      },
      {
        id: "curriculo-ats-e-linkedin--headline-do-linkedin",
        text: 'LinkedIn com headline clara (ex.: "Sistemas Embarcados | C/C++ | FreeRTOS | Linux | IoT")',
        legacyRef: "t22#2",
      },
      {
        id: "curriculo-ats-e-linkedin--posts-tecnicos",
        text: "Posts técnicos curtos com seus projetos, capturas de analisador lógico e aprendizados reais",
        legacyRef: "t22#3",
      },
      {
        id: "curriculo-ats-e-linkedin--estrategia-de-candidatura",
        text: "Estratégia de candidatura: aplicações diretas combinadas com abordagem respeitosa a gestores e engenheiros",
        legacyRef: "t22#4",
      },
      {
        id: "curriculo-ats-e-linkedin--como-funciona-um-ats",
        text: "Como funciona um ATS: extração do texto do PDF para campos, busca por termos e filtros do recrutador; por que colunas, tabelas, ícones e texto dentro de imagem podem ser mal lidos",
      },
      {
        id: "curriculo-ats-e-linkedin--adaptar-a-vaga",
        text: "Adaptar por vaga: espelhar os termos exatos da descrição (por exemplo `FreeRTOS`, `I2C`, `Yocto`) quando você de fato tem a competência, reordenar projetos por relevância e nunca listar o que não sabe explicar",
      },
      {
        id: "curriculo-ats-e-linkedin--secoes-e-ordem",
        text: "Seções e ordem para quem está começando: contato e links, resumo de 2 linhas, habilidades por categoria, projetos, formação, experiência (inclusive estágio, monitoria, iniciação científica), idiomas",
      },
    ],
    tools: [
      "Editor de texto que exporte PDF com texto selecionável (LibreOffice, Google Docs, LaTeX)",
      "Leitor de PDF para conferir copiar e colar do texto",
      "LinkedIn (headline, Sobre, seção Em destaque)",
      "GitHub Pages para um portfólio simples",
      "Planilha de controle de candidaturas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub Docs: README de perfil e personalização",
        url: "https://docs.github.com/en/account-and-profile",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Pages: publicar um site de portfólio",
        url: "https://docs.github.com/en/pages",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Wokwi: compartilhar a simulação do projeto por link",
        url: "https://docs.wokwi.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole a descrição de uma vaga real e o seu currículo e peça para a IA apontar lacunas de termos e bullets vagos. Proíba explicitamente que ela invente experiência, números ou ferramentas; toda sugestão deve ser ancorada no que você já fez. Revise o resultado em voz alta: se você não consegue explicar uma linha por dois minutos, ela sai.",
      prompt:
        "Compare meu currículo com a descrição de vaga abaixo (Desenvolvedor(a) de Firmware Júnior). Regras: não invente experiências, ferramentas nem números; se um resultado não tiver número, sugira o que eu poderia medir no meu próprio projeto para obtê-lo, sem estimar o valor. Entregue: (1) termos técnicos da vaga que aparecem no meu currículo; (2) termos da vaga que faltam e que eu demonstro em algum projeto (cite o projeto); (3) termos que faltam e eu não tenho (para estudar, não para incluir); (4) reescrita de até 3 bullets no formato ação + tecnologia + resultado verificável.\n\nVaga:\n(cole aqui)\n\nCurrículo:\n(cole aqui)",
    },
    challenge:
      "Produza um currículo de uma página em coluna única e exporte para PDF. Teste: abra o PDF, selecione tudo, copie e cole num editor de texto puro; o texto deve sair na ordem certa, sem caracteres trocados e com os links legíveis. Depois escolha duas vagas reais diferentes (por exemplo firmware e QA de hardware) e gere uma versão adaptada para cada uma, mudando só a ordem e os termos, nunca os fatos.",
    mastery: [
      "O PDF do currículo passa no teste de copiar e colar em texto puro sem perda de ordem nem de caracteres.",
      "Cada bullet de projeto tem ação, tecnologia e um resultado que você mediu ou um fato verificável no repositório.",
      "A headline e o Sobre do LinkedIn citam a área e as tecnologias principais que você domina de verdade.",
      "Adapta o currículo a uma vaga nova em menos de 30 minutos sem inventar nada.",
    ],
    selfCheck: [
      {
        question: "Reescreva o bullet 'Trabalhei com sensores e ESP32' no formato recomendado.",
        answer:
          "Exemplo hipotético, para mostrar o formato (use números que você realmente mediu): 'Escrevi driver I2C em C para o sensor de temperatura e umidade no ESP32, com leitura não bloqueante por timer e verificação de CRC; testes unitários no host com Unity e CI no GitHub Actions'. Se você mediu algo, acrescente o número e como mediu, por exemplo o tempo de leitura medido com GPIO de marcação no analisador lógico.",
      },
      {
        question:
          "Por que evitar barras de nível de habilidade (por exemplo, C: 4 de 5 estrelas) no currículo?",
        answer:
          "Porque não informam nada verificável (4 de 5 em relação a quê?), ocupam espaço e costumam ser gráficos, que podem ser mal interpretados por sistemas de triagem. É melhor listar as habilidades por categoria em texto e prová-las nos projetos.",
      },
      {
        question: "Pode incluir uma tecnologia que você só viu num tutorial?",
        answer:
          "Só se você souber explicar e usar o básico e deixar o nível claro (por exemplo, na seção de projetos, mostrando onde usou). Tudo que está no currículo pode virar pergunta técnica; listar o que você não domina costuma ser descoberto na entrevista e prejudica a confiança no resto.",
      },
    ],
  }),

  defineTopic("simulacao-de-entrevistas", {
    summary:
      "Treino deliberado das etapas de um processo técnico de embarcados: código em C ao vivo, troubleshooting de hardware e RTOS, system design de dispositivo IoT, perguntas comportamentais e teste prático para casa.",
    why: "Saber fazer no dia a dia é diferente de explicar sob pressão, com tempo contado e alguém observando. Pensar em voz alta, fazer perguntas de esclarecimento e estruturar a resposta são habilidades que melhoram com repetição e feedback. Simular com colegas expõe lacunas técnicas cedo, quando ainda dá tempo de estudar.",
    subtopics: [
      {
        id: "simulacao-de-entrevistas--live-coding-em-c",
        text: "Live coding em C: manipulação de bits, ponteiros, strings, ring buffer e endianness",
        legacyRef: "t23#0",
      },
      {
        id: "simulacao-de-entrevistas--cenarios-de-troubleshooting",
        text: 'Cenários de troubleshooting: "o sensor I2C parou de responder em campo; o que você faz?"',
        legacyRef: "t23#1",
      },
      {
        id: "simulacao-de-entrevistas--system-design-iot",
        text: "System design de dispositivo IoT: escolha de MCU, energia, conectividade, OTA e segurança",
        legacyRef: "t23#2",
      },
      {
        id: "simulacao-de-entrevistas--storytelling-star",
        text: "Storytelling técnico (método STAR) para explicar bugs difíceis que você resolveu",
        legacyRef: "t23#3",
      },
      {
        id: "simulacao-de-entrevistas--perguntas-ao-entrevistador",
        text: "Perguntas para fazer ao entrevistador (processo de testes, CI/CD, bancada)",
        legacyRef: "t23#4",
      },
      {
        id: "simulacao-de-entrevistas--etapas-do-processo",
        text: "Etapas comuns de um processo: triagem, teste online ou para casa, entrevista técnica, conversa com a gestão; o que cada uma avalia e como se preparar para ela",
      },
      {
        id: "simulacao-de-entrevistas--pensar-em-voz-alta",
        text: "Método de resposta: repetir o problema, perguntar restrições (memória, tempo real, MCU de 8 ou 32 bits), propor solução simples, testar com casos de borda, só então otimizar",
      },
      {
        id: "simulacao-de-entrevistas--teste-para-casa",
        text: "Teste prático para casa (take-home): respeitar o prazo combinado, README com decisões e limitações, testes automatizados, commits que contam a história",
      },
    ],
    tools: [
      "Banco de perguntas de entrevista deste roadmap",
      "Compiler Explorer (godbolt.org) para conferir código e assembly",
      "Quadro branco ou papel (simular sem IDE nem autocomplete)",
      "Gravador de áudio ou vídeo para rever as próprias respostas",
      "Colegas e comunidades para simulações em dupla",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "cppreference: referência da linguagem C",
        url: "https://en.cppreference.com/w/c",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Compiler Explorer",
        url: "https://godbolt.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "NXP UM10204: especificação do barramento I2C",
        url: "https://www.nxp.com/docs/en/user-guide/UM10204.pdf",
        free: true,
        lang: "en",
        note: "Base para responder com precisão sobre modos de velocidade, pull-ups e ACK/NACK.",
      },
      {
        kind: "documentacao",
        title: "FreeRTOS: documentação oficial (tasks, filas, semáforos)",
        url: "https://www.freertos.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA funciona bem como entrevistadora incansável para treinar o formato, desde que você exija uma pergunta por vez e feedback só no final. Ela pode errar detalhes técnicos na correção: confira os pontos duvidosos na documentação oficial. Alterne com simulações entre pessoas, que treinam o lado humano que a IA não reproduz.",
      prompt:
        "Simule uma entrevista técnica de 45 minutos para Desenvolvedor(a) de Sistemas Embarcados Júnior. Estrutura: 2 perguntas de C (bits, ponteiros ou ring buffer), 1 cenário de troubleshooting de hardware (I2C ou UART), 1 pergunta de RTOS (concorrência ou ISR), 1 mini system design de dispositivo IoT a bateria e 1 pergunta comportamental no formato STAR. Faça uma pergunta por vez e espere minha resposta; se eu for vago, faça uma pergunta de aprofundamento como um entrevistador real. Só no final, dê uma nota de 1 a 5 por pergunta com justificativa técnica, aponte erros conceituais e indique o que estudar. Se não tiver certeza de um detalhe técnico na correção, diga que não tem certeza.",
    },
    challenge:
      "Faça três simulações cronometradas de 45 minutos em semanas diferentes: uma com IA, duas com colegas (alternando entrevistador e candidato). Em cada uma, implemente no papel e depois compile no PC um ring buffer SPSC em C com teste de cheio, vazio e volta do índice. Grave o áudio, reveja e registre num caderno de erros o que errou e o que estudou; a terceira simulação deve ter menos erros conceituais que a primeira.",
    mastery: [
      "Implementa em até 20 minutos, sem IDE, um ring buffer em C com testes de cheio e vazio.",
      "Descreve um roteiro de diagnóstico de I2C da alimentação e dos pull-ups até a captura no analisador lógico.",
      "Conta duas histórias STAR de projetos próprios em até 2 minutos cada, com resultado concreto.",
      "Conduz um mini system design perguntando requisitos (energia, alcance, custo, atualização) antes de escolher componentes.",
    ],
    selfCheck: [
      {
        question:
          "Quais são as perguntas de esclarecimento úteis antes de responder 'projete um sensor IoT a bateria'?",
        answer:
          "Perguntar requisitos antes de escolher peças: autonomia desejada e tipo de bateria, frequência de medição e de envio, alcance e infraestrutura disponível (Wi-Fi, celular, LoRaWAN, BLE com gateway), volume e restrição de custo, ambiente (temperatura, umidade, invólucro), como será atualizado (OTA) e requisitos de segurança e privacidade dos dados. Com isso se justifica o MCU, o rádio, o regime de sono e o orçamento de energia.",
      },
      {
        question: "Como estruturar uma resposta no método STAR?",
        answer:
          "Situação (contexto em uma ou duas frases), Tarefa (qual era sua responsabilidade), Ação (o que você fez, em primeira pessoa e com detalhes técnicos: hipóteses, medições, ferramentas) e Resultado (o que mudou, com fato verificável, e o que aprendeu). A maior parte do tempo deve ir para a Ação.",
      },
      {
        question: "O sensor I2C parou de responder em campo. Quais são os primeiros passos?",
        answer:
          "Começar pelo físico e subir camadas: conferir alimentação e GND comum, pull-ups presentes e com valor adequado, linhas SDA e SCL em nível alto em repouso (uma linha presa em nível baixo indica alvo travado ou curto). Depois capturar com analisador lógico ou osciloscópio para ver endereço, ACK/NACK e tempos de subida. No firmware, checar timeouts, tratamento de NACK e uma rotina de recuperação do barramento (pulsos de clock para liberar SDA). Registrar condições de campo como temperatura, comprimento do cabo e ruído.",
      },
    ],
  }),

  defineTopic("carreira-no-brasil", {
    summary:
      "Panorama das portas de entrada no Brasil (estágio, aprendizagem, trainee, concursos e programas públicos), como ler uma vaga, como montar portfólio sem experiência e as diferenças conceituais entre CLT e PJ.",
    why: "Quem está começando costuma perder oportunidades por não conhecer as regras do estágio, por descartar vagas cujos requisitos desejáveis não cumpre ou por aceitar propostas sem entender o tipo de contrato. Conhecer o básico da legislação e dos formatos de entrada ajuda a escolher com consciência, a evitar golpes e a negociar com segurança. Este tópico é panorama: para decisões contratuais, consulte as fontes oficiais e um profissional.",
    subtopics: [
      {
        id: "carreira-no-brasil--estagio-lei-11788",
        text: "Estágio pela Lei 11.788/2008: ato educativo supervisionado, exige matrícula e frequência em curso, termo de compromisso entre estudante, empresa e instituição de ensino; estágio obrigatório e não obrigatório",
      },
      {
        id: "carreira-no-brasil--direitos-do-estagiario",
        text: "Pontos da lei que todo estagiário deve conhecer: jornada máxima (em regra 6 horas diárias e 30 semanais no ensino superior), duração de até 2 anos na mesma empresa (salvo pessoa com deficiência), recesso, seguro contra acidentes pessoais, bolsa e auxílio-transporte obrigatórios no estágio não obrigatório, supervisor da área",
      },
      {
        id: "carreira-no-brasil--aprendizagem-e-trainee",
        text: "Outras portas: aprendizagem profissional (Lei 10.097/2000, para jovens de 14 a 24 anos), programas de trainee (não há lei específica; em geral contratação CLT com trilha de desenvolvimento) e vagas júnior",
      },
      {
        id: "carreira-no-brasil--concursos-e-programas-publicos",
        text: "Concursos, editais e programas públicos como panorama: institutos federais, universidades e empresas públicas, iniciação científica e tecnológica, bolsas de fundações de amparo à pesquisa, programas de capacitação em tecnologia; sempre ler o edital vigente",
      },
      {
        id: "carreira-no-brasil--como-ler-uma-vaga",
        text: "Como ler uma vaga: separar requisitos obrigatórios de desejáveis, identificar a área real (firmware, hardware, testes, Linux), tipo de contrato, modalidade e local; candidatar-se mesmo sem cumprir todos os desejáveis",
      },
      {
        id: "carreira-no-brasil--sinais-de-alerta",
        text: "Sinais de alerta e golpes: cobrança para participar de processo seletivo ou de treinamento obrigatório pago, pedido de dados bancários ou documentos antes de qualquer entrevista, estágio sem vínculo com instituição de ensino, empresa que não se identifica",
      },
      {
        id: "carreira-no-brasil--portfolio-sem-experiencia",
        text: "Portfólio sem experiência formal: projetos deste roadmap com simulação, contribuições open source, iniciação científica, monitoria, equipes de competição universitária e trabalhos de conclusão bem documentados",
      },
      {
        id: "carreira-no-brasil--clt-x-pj-conceitual",
        text: "CLT × PJ, só o conceito: na CLT há vínculo de emprego (pessoalidade, habitualidade, subordinação, remuneração) e direitos trabalhistas; como PJ você presta serviço por meio de uma empresa e assume tributos, previdência e reservas; a forma do contrato não afasta o vínculo se os elementos do emprego existirem",
      },
    ],
    tools: [
      "Portal do Planalto para ler leis na íntegra (Lei do Estágio, CLT)",
      "Portais oficiais gov.br de órgãos e instituições para editais",
      "Planilha de controle de candidaturas (vaga, data, etapa, contato, retorno)",
      "Setor de estágios da sua instituição de ensino",
    ],
    resources: [
      {
        kind: "norma",
        title: "Lei 11.788/2008 (Lei do Estágio), texto oficial",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/lei/l11788.htm",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "Consolidação das Leis do Trabalho (Decreto-Lei 5.452/1943), texto oficial",
        url: "https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm",
        free: true,
        lang: "pt-BR",
        note: "Os artigos 2º e 3º definem empregador e empregado; use para entender o vínculo, não como aconselhamento jurídico.",
      },
      {
        kind: "documentacao",
        title: "Portal gov.br: serviços e informações do governo federal",
        url: "https://www.gov.br/",
        free: true,
        lang: "pt-BR",
        note: "Ponto de partida para órgãos, programas e editais federais; editais têm prazo, confira sempre a versão vigente.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para decompor uma vaga em requisitos e para preparar perguntas sobre o contrato, não para dar conselho jurídico ou tributário. Qualquer afirmação sobre lei deve ser conferida no texto oficial do Planalto; regras mudam e a IA pode citar artigos errados.",
      prompt:
        "Analise a descrição de vaga abaixo. Entregue: (1) requisitos obrigatórios e desejáveis, separados; (2) qual área a vaga realmente é (firmware, hardware, testes, Linux embarcado, outra) e por quê; (3) termos ambíguos que eu deveria esclarecer na entrevista (tipo de contrato, modalidade, jornada, ferramentas); (4) sinais de alerta, se houver. Não dê conselho jurídico: se o tema envolver lei do estágio ou CLT, indique o que eu devo conferir no texto oficial.\n\nVaga:\n(cole aqui)",
    },
    challenge:
      "Leia na íntegra a Lei 11.788/2008 no site do Planalto e escreva um resumo de uma página com jornada, duração, recesso, seguro, bolsa e auxílio-transporte, citando o artigo de cada ponto. Depois colete cinco vagas reais (estágio ou júnior) da sua área e classifique cada requisito em obrigatório ou desejável numa planilha, marcando quais você já demonstra em algum projeto.",
    mastery: [
      "Explica, citando o artigo, as regras de jornada, duração e recesso da Lei do Estágio.",
      "Separa requisitos obrigatórios e desejáveis de uma vaga e decide com critério se vai se candidatar.",
      "Reconhece pelo menos três sinais de golpe em ofertas de vaga.",
      "Explica a diferença conceitual entre vínculo CLT e prestação de serviço como PJ sem citar valores.",
    ],
    selfCheck: [
      {
        question:
          "Quais documentos e partes estão envolvidos num estágio regular pela Lei 11.788/2008?",
        answer:
          "O estudante, a parte concedente (empresa ou órgão) e a instituição de ensino, que assinam o termo de compromisso. O estudante precisa estar matriculado e frequentando o curso, as atividades devem ser compatíveis com o termo e há acompanhamento por professor orientador da instituição e por supervisor da concedente. Agentes de integração podem intermediar, mas não substituem essas partes.",
      },
      {
        question:
          "Uma vaga pede cinco requisitos obrigatórios e oito desejáveis; você tem quatro obrigatórios e dois desejáveis. Vale se candidatar?",
        answer:
          "Em geral vale, especialmente se o obrigatório que falta é algo que você consegue demonstrar em pouco tempo ou tem perto disso em projetos. Desejáveis são, por definição, diferenciais. Deixe claro no currículo e na conversa o que você domina e como aprende, sem afirmar o que não tem.",
      },
      {
        question: "Por que 'contratar como PJ' não basta para afastar o vínculo de emprego?",
        answer:
          "Porque a relação de emprego é definida pelos fatos (pessoalidade, habitualidade, subordinação e remuneração, conforme os artigos 2º e 3º da CLT), e não pelo nome do contrato. Se esses elementos estão presentes, a forma jurídica escolhida pode ser contestada. Em caso de dúvida, procure orientação de advogado trabalhista ou contador.",
      },
    ],
  }),

  defineTopic("comunidades-e-open-source", {
    summary:
      "Participar de comunidades técnicas e de projetos open source com ética: pedir ajuda bem, entender licenças, fazer a primeira contribuição e respeitar regras de conduta e de divulgação de vulnerabilidades.",
    why: "Boa parte do conhecimento prático de embarcados circula em fóruns de fabricantes, listas de discussão e repositórios abertos como Zephyr, FreeRTOS e o kernel Linux. Contribuir ensina revisão de código, padrões de qualidade e colaboração assíncrona, e deixa um histórico público verificável. Fazer isso com ética (respeitando licenças, o tempo dos mantenedores e o código de conduta) constrói reputação.",
    subtopics: [
      {
        id: "comunidades-e-open-source--onde-estao-as-comunidades",
        text: "Onde estão as comunidades: fóruns oficiais dos fabricantes, listas de discussão e chats dos projetos (Zephyr, kernel Linux, FreeRTOS), grupos locais, meetups, hackathons e equipes universitárias",
      },
      {
        id: "comunidades-e-open-source--pedir-ajuda-com-exemplo-minimo",
        text: "Pedir ajuda bem: pesquisar antes, exemplo mínimo reproduzível, versões de hardware, firmware e toolchain, o que já tentou, log completo em texto (não foto da tela) e voltar para contar a solução",
      },
      {
        id: "comunidades-e-open-source--licencas",
        text: "Licenças: permissivas (MIT, BSD, Apache-2.0) × copyleft (GPL-2.0, GPL-3.0, LGPL), obrigações de atribuição e de distribuição do código, identificadores SPDX (`SPDX-License-Identifier`) e compatibilidade entre licenças",
      },
      {
        id: "comunidades-e-open-source--primeira-contribuicao",
        text: "Primeira contribuição: ler `CONTRIBUTING`, escolher issues marcadas para iniciantes, começar por documentação, exemplos ou testes, fluxo fork, branch, commit e pull request",
      },
      {
        id: "comunidades-e-open-source--revisao-e-dco",
        text: "Revisão de código e requisitos formais: responder a revisões com educação, dividir mudanças grandes, `Signed-off-by` do DCO (exigido por projetos como kernel Linux e Zephyr), `scripts/checkpatch.pl` e envio de patches por e-mail no kernel",
      },
      {
        id: "comunidades-e-open-source--codigo-de-conduta",
        text: "Código de conduta e comunicação assíncrona: respeito, discordância técnica sem ataque pessoal, paciência com mantenedores voluntários, nada de cobrar resposta",
      },
      {
        id: "comunidades-e-open-source--divulgacao-de-vulnerabilidades",
        text: "Divulgação responsável de vulnerabilidades: ler o `SECURITY.md`, reportar pelo canal privado indicado, dar prazo para correção, nunca abrir issue pública com o exploit",
      },
      {
        id: "comunidades-e-open-source--etica-com-ia",
        text: "Ética no uso de IA em contribuições: seguir a política do projeto sobre código gerado, revisar e testar tudo que enviar, não abrir pull requests em massa nem respostas automáticas em fóruns",
      },
    ],
    tools: [
      "Git e GitHub (fork, pull request, revisão)",
      "`git send-email` e `scripts/checkpatch.pl` (fluxo do kernel Linux)",
      "Fóruns oficiais dos fabricantes (ST, Espressif, Nordic, Raspberry Pi)",
      "Ferramentas de licença SPDX",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Open Source Initiative: licenças aprovadas e definição de open source",
        url: "https://opensource.org/licenses",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kernel Linux: como enviar patches",
        url: "https://docs.kernel.org/process/submitting-patches.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zephyr: documentação oficial (guia de contribuição)",
        url: "https://docs.zephyrproject.org/latest/",
        free: true,
        lang: "en",
        note: "Procure a seção Contributing to Zephyr: fluxo de pull request, DCO e estilo de código.",
      },
      {
        kind: "documentacao",
        title: "Contributor Covenant: modelo de código de conduta",
        url: "https://www.contributor-covenant.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Docs: colaborar com pull requests",
        url: "https://docs.github.com/en/pull-requests",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para entender uma base de código desconhecida, revisar seu texto de pull request ou de pergunta no fórum e explicar diferenças entre licenças. Antes de enviar qualquer código gerado, leia a política do projeto sobre IA, entenda cada linha e rode os testes; mantenedores percebem contribuições que o autor não entende.",
      prompt:
        "Vou postar uma pergunta num fórum de fabricante sobre um problema de firmware. Revise meu rascunho e diga o que falta para que alguém consiga me ajudar sem pedir mais informações: exemplo mínimo reproduzível, versões (placa, revisão, SDK, toolchain), comportamento esperado e obtido, o que já tentei e log completo. Corte o que for irrelevante, mantenha um tom educado e objetivo e não invente nenhum dado: marque [FALTA] onde eu precisar completar.\n\nRascunho:\n(cole aqui)",
    },
    challenge:
      "Faça uma contribuição real e pequena a um projeto open source de embarcados (correção de documentação, exemplo ou teste), seguindo o `CONTRIBUTING` do projeto até o pull request ser revisado. Sem hardware: escolha algo que rode em simulação ou no host (por exemplo exemplos do Zephyr em `native_sim` ou QEMU). Em paralelo, responda com qualidade a uma pergunta num fórum oficial de fabricante.",
    mastery: [
      "Tem pelo menos um pull request aberto ou aceito em projeto de terceiros, seguindo o guia de contribuição.",
      "Explica a diferença prática entre MIT, Apache-2.0 e GPL-2.0 ao reutilizar código num firmware distribuído.",
      "Escreve uma pergunta de fórum com exemplo mínimo reproduzível que recebe resposta sem pedidos de mais informação.",
      "Sabe onde e como reportar uma vulnerabilidade em um projeto sem expor o problema publicamente.",
    ],
    selfCheck: [
      {
        question:
          "Você quer usar num firmware fechado uma biblioteca sob GPL-2.0. Qual é o cuidado principal?",
        answer:
          "A GPL é copyleft: ao distribuir um binário que incorpora código GPL (por exemplo, gravado num produto vendido), em geral é preciso disponibilizar o código-fonte da obra derivada sob a mesma licença. Para firmware fechado, prefira bibliotecas permissivas (MIT, BSD, Apache-2.0) ou com exceção específica, e registre as licenças usadas (SPDX, SBOM). Em caso de dúvida, consulte quem cuida de questões jurídicas.",
      },
      {
        question: "O que é o `Signed-off-by` exigido por projetos como o kernel Linux e o Zephyr?",
        answer:
          "É a assinatura do Developer Certificate of Origin (DCO): ao incluí-la no commit (por exemplo com `git commit -s`), você declara que tem o direito de enviar aquela contribuição sob a licença do projeto. Commits sem ela costumam ser barrados pelas verificações automáticas.",
      },
      {
        question: "Por que um log em texto é melhor que uma foto da tela ao pedir ajuda?",
        answer:
          "Porque pode ser pesquisado, copiado e comparado: quem ajuda consegue buscar a mensagem de erro, ver endereços e números exatos e testar. Fotos cortam informação, são difíceis de ler e não aparecem em buscas, o que reduz a chance de resposta.",
      },
    ],
  }),
];
