import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

export const PROJECTS: Project[] = [
  defineProject("cs-p01-laboratorio-em-casa", {
    summary:
      "O laboratório em que todo o resto do roadmap acontece: máquinas virtuais em rede isolada, isolamento provado com teste, volta ao estado limpo em minutos e documentação que permite refazer do zero.",
    extraTopicIds: [
      "cs-etica-lei-e-autorizacao",
      "cs-linux-para-seguranca",
      "cs-windows-para-seguranca",
    ],
    components: [
      "Computador com virtualização ativada na BIOS/UEFI e hipervisor (VirtualBox, VMware ou KVM/QEMU)",
      "Máquina de trabalho com Kali Linux ou Debian",
      "Dois alvos de treino, um Linux e um web, como Metasploitable 2 e OWASP Juice Shop",
      "Wireshark e `tcpdump` para provar o isolamento",
      "Repositório Git com diagrama, roteiros e resultados",
    ],
    withoutHardware:
      "Um computador com 16 GB de memória roda três máquinas pequenas com folga; com 8 GB, ligue uma por vez e use um alvo em contêiner. Tudo em software livre. Os alvos ficam só na rede interna do hipervisor, sem bridge e sem porta publicada para fora de `127.0.0.1`.",
    architecture: [
      "Rede interna do hipervisor liga a máquina de trabalho aos alvos; só a máquina de trabalho tem uma segunda placa em NAT, usada para atualizar e desligada durante o exercício.",
      "Snapshots com nome padronizado (`limpo-<data>`) antes de cada prática, e um roteiro que restaura o conjunto e confere se os serviços voltaram.",
      "Teste de isolamento automatizado: um roteiro roda em cada alvo, tenta alcançar o roteador, a internet e outro aparelho da casa, e grava o resultado esperado e o obtido.",
      "Linha de base por máquina: portas, serviços, contas e hash das imagens baixadas, para notar mudança depois.",
    ],
    deliverables: [
      {
        id: "diagrama-e-inventario",
        text: "Diagrama da topologia e tabela com máquina, função, endereço, placas de rede, versão e origem da imagem com hash conferido quando publicado.",
      },
      {
        id: "prova-de-isolamento",
        text: "Relatório do teste de isolamento com ao menos quatro tentativas que falham como esperado, acompanhado da captura de rede.",
      },
      {
        id: "roteiro-de-reversao",
        text: "Roteiro que volta o laboratório ao estado limpo, com o tempo medido em três execuções.",
      },
      {
        id: "leitura-de-trafego",
        text: "Captura comentada de uma conexão HTTP e uma TLS entre as máquinas, com a linha do tempo por número de pacote.",
      },
      {
        id: "termo-e-regras",
        text: "Termo de escopo do próprio laboratório: alvos, técnicas, o que nunca se faz ali e o que fazer se algo sair da rede.",
      },
    ],
    proves:
      "Que você monta, isola, mede e documenta um ambiente, e que sabe onde pode e onde não pode praticar.",
    stretchGoals: [
      "Descrever as máquinas como código (Vagrant, Packer ou Ansible) e recriar tudo com um comando.",
      "Acrescentar um firewall virtual e separar trabalho, alvos e monitoramento em segmentos.",
      "Enviar os logs dos alvos para uma máquina coletora, já preparando o mini SOC.",
    ],
    safety:
      "Máquina vulnerável nunca entra na rede de casa nem na internet. Refaça o teste de isolamento sempre que mudar a rede ou trocar o hipervisor.",
  }),

  defineProject("cs-p02-servidor-endurecido", {
    summary:
      "Um servidor Linux com um serviço web real, endurecido por código e medido antes e depois: menos superfície, regras de rede com negar por padrão, acesso remoto por túnel e prova de que nada quebrou.",
    extraTopicIds: [
      "cs-linux-para-seguranca",
      "cs-vulnerabilidades-cve-e-cvss",
      "cs-criptografia-aplicada",
    ],
    components: [
      "Duas máquinas virtuais com a mesma distribuição: uma de referência, sem mudança, e uma endurecida",
      "Lynis e OpenSCAP para auditoria local",
      "Ansible para aplicar a configuração",
      "`nftables` ou `ufw` e WireGuard",
      "Scanner aberto (OpenVAS/Greenbone ou Trivy) para a visão de fora",
    ],
    withoutHardware:
      "Duas máquinas virtuais de 1 a 2 GB no laboratório do projeto 1 bastam com Lynis, OpenSCAP e Trivy; o Greenbone pede uma máquina própria com pelo menos 4 GB, melhor 8. Se preferir nuvem, use uma conta sua, com alerta de gasto, e leia a política de teste do provedor antes de varrer; localmente não há custo nem regra de terceiro.",
    architecture: [
      "Playbook idempotente dividido em papéis (contas e SSH, pacotes, rede, serviço, auditoria), que leva uma máquina recém-instalada ao estado desejado sem passo manual.",
      "Política de rede escrita em frases e traduzida em regras: entrada e saída negadas por padrão, administração só pelo túnel WireGuard, IPv6 tratado junto com IPv4.",
      "Serviço web com usuário próprio, isolamento do systemd, TLS válido no laboratório e perfil do AppArmor ou do SELinux ativo.",
      "Medição automatizada: o mesmo conjunto de verificações e o mesmo teste funcional rodam nas duas máquinas e geram a tabela comparativa.",
    ],
    deliverables: [
      {
        id: "playbook-idempotente",
        text: "Playbook versionado que roda duas vezes seguidas sem mudança na segunda e recria o servidor numa máquina nova.",
      },
      {
        id: "relatorio-antes-e-depois",
        text: "Relatório com portas, serviços, contas, SUID, resultado do Lynis e do `systemd-analyze security` antes e depois, e a leitura do que o número não mostra.",
      },
      {
        id: "matriz-de-rede",
        text: "Matriz de testes de rede com ao menos doze combinações de origem e destino, metade esperando bloqueio, com o log do firewall.",
      },
      {
        id: "excecoes-justificadas",
        text: "Lista de recomendações não aplicadas, com motivo, dono e data de revisão.",
      },
      {
        id: "tres-correcoes",
        text: "Três vulnerabilidades priorizadas com contexto (CVSS, EPSS, KEV e exposição), corrigidas e conferidas com nova varredura.",
      },
    ],
    proves:
      "Que você reduz superfície com método, não quebra o serviço e sustenta cada decisão com medida.",
    stretchGoals: [
      "Repetir em Windows Server com as linhas de base da Microsoft, LAPS e auditoria avançada.",
      "Rodar a auditoria toda semana e avisar quando a configuração sair do estado desejado.",
      "Fazer cópia de segurança cifrada, com teste de restauração cronometrado.",
    ],
  }),

  defineProject("cs-p03-pentest-de-laboratorio", {
    summary:
      "Um pentest do começo ao fim contra uma máquina de treino: regras de engajamento, enumeração, prova controlada, escalação explicada, correção, reteste e um relatório que um cliente aceitaria.",
    extraTopicIds: ["cs-osint-e-reconhecimento", "cs-varredura-e-enumeracao", "cs-ctfs-e-writeups"],
    components: [
      "Máquina de treino do VulnHub em rede isolada, ou máquina aposentada de plataforma que permita relatório",
      "Kali Linux com Nmap e Metasploit Framework",
      "Máquina de observação com Suricata ou Zeek e os logs do alvo",
      "Diário com hora de cada ação e modelo de relatório",
    ],
    withoutHardware:
      "Roda no laboratório do projeto 1, com o alvo só na rede interna e snapshot antes de começar. Sem computador que aguente, use TryHackMe ou Hack The Box, onde o alvo é autorizado, e siga a regra de publicação da plataforma.",
    architecture: [
      "Trabalho em fases com porta de saída: só se passa da enumeração para a prova quando há hipótese escrita, com o que a confirma e o que a derruba.",
      "Dois pontos de vista gravados ao mesmo tempo: diário de quem testa e telemetria de quem defende, comparados no fim por horário.",
      "Cada achado segue o mesmo molde: evidência mínima, causa, impacto, gravidade com vetor CVSS justificado, correção, detecção e como retestar.",
      "Fechamento com limpeza conferida por lista e volta ao snapshot.",
    ],
    deliverables: [
      {
        id: "regras-de-engajamento",
        text: "Regras de engajamento assinadas (por você, nos dois papéis), com alvo, janela, técnicas proibidas, contato e critério de parada.",
      },
      {
        id: "relatorio-tecnico",
        text: "Relatório com resumo para a gestão em uma página e parte técnica com todos os achados no mesmo molde.",
      },
      {
        id: "diario-e-cobertura",
        text: "Diário com data, hora e comando, e a planilha de cobertura mostrando o que não foi testado e por quê.",
      },
      {
        id: "correcao-e-reteste",
        text: "Correção aplicada para cada achado principal e prova de que o teste original agora falha, com o serviço no ar.",
      },
      {
        id: "o-que-a-defesa-viu",
        text: "Tabela que cruza cada etapa do teste com o alerta ou log gerado e propõe uma detecção para cada etapa silenciosa.",
      },
    ],
    proves:
      "Que você testa com escopo e método, explica a causa das falhas e entrega um relatório que alguém consegue executar.",
    stretchGoals: [
      "Apresentar o resultado em dez minutos a uma pessoa não técnica e ajustar o resumo com o que ela não entendeu.",
      "Repetir numa máquina Windows de treino e comparar as causas de escalação.",
      "Publicar um writeup, se a regra da plataforma permitir, com foco em correção e detecção.",
    ],
    safety:
      "O escopo é a máquina de treino e nada mais. Não aponte nenhuma ferramenta para endereço fora do laboratório ou da plataforma.",
  }),

  defineProject("cs-p04-auditoria-de-aplicacao-web", {
    summary:
      "Auditoria completa de uma aplicação web vulnerável com roteiro do WSTG, seguida da parte que quase ninguém faz: corrigir as falhas no código e impedir que voltem.",
    extraTopicIds: [
      "cs-xss-csrf-e-navegador",
      "cs-autenticacao-e-acesso-na-web",
      "cs-seguranca-de-apis",
      "cs-modelagem-de-ameacas",
    ],
    components: [
      "Aplicação vulnerável de código aberto (OWASP Juice Shop, DVWA ou WebGoat) em contêiner local",
      "Burp Suite Community ou ZAP",
      "Semgrep ou CodeQL, Gitleaks e verificador de dependências",
      "Repositório próprio com a cópia do código e pipeline de integração contínua",
    ],
    withoutHardware:
      "Um computador com Docker ou Podman basta. Publique a porta só em `127.0.0.1` e nunca suba a aplicação vulnerável em servidor público. A edição Community do Burp e o ZAP dão conta de todo o projeto.",
    architecture: [
      "Mapa da aplicação antes do teste: papéis, funções, entradas, dados e fronteiras de confiança, com um modelo de ameaças de uma página.",
      "Cobertura guiada pelo WSTG, com planilha que liga item, função testada, resultado e evidência; ferramenta automática roda à parte para comparação.",
      "Correção na causa, em ramos separados: consulta parametrizada, codificação na saída, conferência de dono no servidor, cabeçalhos e sessão.",
      "Pipeline com testes de regressão de segurança, análise estática, segredos e dependências, que bloqueia só o que é novo, grave e corrigível.",
    ],
    deliverables: [
      {
        id: "mapa-e-ameacas",
        text: "Mapa de papéis, funções e dados com o modelo de ameaças que guiou a prioridade do teste.",
      },
      {
        id: "relatorio-de-auditoria",
        text: "Relatório com ao menos oito achados, cada um com CWE, categoria do OWASP Top 10, evidência mínima, impacto e correção.",
      },
      {
        id: "correcoes-com-teste",
        text: "Ao menos quatro falhas corrigidas no código, incluindo uma injeção e uma de controle de acesso, com teste que falha antes e passa depois.",
      },
      {
        id: "pipeline-de-seguranca",
        text: "Pipeline funcionando, com uma regra própria de análise que encontra um dos padrões corrigidos.",
      },
      {
        id: "nota-de-cobertura",
        text: "Nota honesta de cobertura: o que foi testado, o que ficou de fora e o que a ferramenta automática achou ou perdeu.",
      },
    ],
    proves:
      "Que você testa com roteiro, lê e corrige código e ajuda um time de desenvolvimento a não repetir o erro.",
    stretchGoals: [
      "Escrever os requisitos da aplicação com itens do ASVS e mostrar quais passaram depois da correção.",
      "Fazer o mesmo com uma API de treino, como a OWASP crAPI, cruzando com o API Security Top 10.",
      "Medir quanto tempo o pipeline acrescenta e reduzir pela metade sem perder achado.",
    ],
    safety:
      "A aplicação é vulnerável de propósito. Mantenha-a presa ao computador local e apague o contêiner quando terminar.",
  }),

  defineProject("cs-p05-mini-soc", {
    summary:
      "Um centro de operações em miniatura: logs de Linux, Windows e rede chegando a um só lugar, regras testadas, alertas com triagem documentada e um incidente simulado conduzido até a lição aprendida.",
    extraTopicIds: ["cs-soc-e-triagem", "cs-windows-para-seguranca", "cs-redes-tcp-ip"],
    components: [
      "Coletor e painel: Wazuh ou Elastic Security em máquina virtual",
      "Origens de log: um Linux com `auditd`, um Windows com Sysmon e um sensor com Suricata ou Zeek",
      "Regras em formato Sigma, versionadas em Git",
      "Atomic Red Team para gerar comportamento conhecido e inofensivo no laboratório",
      "Modelo de registro de caso, com linha do tempo e decisão",
    ],
    withoutHardware:
      "O coletor é o que mais consome: reserve de 6 a 8 GB de memória só para ele e use máquinas pequenas nas pontas. Com pouca memória, grave os logs em arquivo e trabalhe com Zeek, Suricata e `jq` em uma máquina só. Tudo na rede isolada.",
    architecture: [
      "Coleta por agente ou encaminhador, com relógios sincronizados, campos normalizados e aviso quando uma origem para de enviar.",
      "Regras de detecção como código: arquivo Sigma, conversão para o formato do coletor, teste com evento positivo e negativo, e registro de falso positivo.",
      "Triagem com roteiro por tipo de alerta: o que conferir, em que ordem, quando encerrar e quando escalar.",
      "Simulação controlada: testes do Atomic Red Team escolhidos por técnica do ATT&CK, executados com horário anotado e limpeza no fim.",
    ],
    deliverables: [
      {
        id: "arquitetura-e-cobertura",
        text: "Diagrama da coleta e mapa de cobertura no ATT&CK com o que é visto, o que é visto em parte e o que é cego.",
      },
      {
        id: "regras-testadas",
        text: "Ao menos oito regras Sigma próprias ou adaptadas, cada uma com evento que dispara, evento que não deve disparar e falso positivo conhecido.",
      },
      {
        id: "triagem-documentada",
        text: "Dez alertas triados, com evidência, decisão e tempo gasto, incluindo ao menos três encerrados como legítimos com justificativa.",
      },
      {
        id: "relatorio-de-incidente",
        text: "Relatório de um incidente simulado: linha do tempo, contenção, causa, impacto, recuperação e lições com dono e prazo.",
      },
      {
        id: "medidas-do-soc",
        text: "Painel ou tabela com tempo até detectar, tempo até decidir e ruído por regra, antes e depois do ajuste.",
      },
    ],
    proves:
      "Que você coleta, detecta, decide e responde com registro, que é o trabalho diário de um SOC.",
    stretchGoals: [
      "Integrar indicadores de uma plataforma aberta, como o MISP, com prazo de validade para cada um.",
      "Conduzir uma caçada a partir de uma hipótese e transformar o resultado em regra nova.",
      "Simular a perda de uma origem de log e provar que o painel avisa.",
    ],
  }),

  defineProject("cs-p06-dominio-atacado-e-defendido", {
    summary:
      "Um domínio Active Directory de laboratório com fraquezas conhecidas, visto dos dois lados: mapear os caminhos até o controle do domínio, medir o que a telemetria enxerga e fechar cada caminho com prova.",
    extraTopicIds: [
      "cs-hardening",
      "cs-escalacao-de-privilegios",
      "cs-emulacao-de-adversarios",
      "cs-engenharia-de-deteccao",
    ],
    components: [
      "Um controlador de domínio e duas estações Windows em versão de avaliação",
      "BloodHound Community Edition para visualizar relações e caminhos",
      "Coletor do mini SOC recebendo eventos de segurança e Sysmon",
      "Atomic Red Team para executar técnicas isoladas, com limpeza",
      "Linha de base de segurança da Microsoft e Windows LAPS",
    ],
    withoutHardware:
      "Pede memória: some de 16 a 20 GB só para as máquinas virtuais (duas estações, controlador e coletor). Um computador com 32 GB roda com folga; com 24 GB, reduza o coletor. Com menos, use um controlador e uma estação e colete os eventos em arquivo. As versões de avaliação da Microsoft têm prazo, então guarde a montagem em roteiro. O domínio fica em rede interna, sem confiança com nenhum domínio real.",
    architecture: [
      "Domínio criado por roteiro, com fraquezas introduzidas de propósito e listadas: conta de serviço com senha fraca, delegação ampla, administrador local repetido e grupo com direito em excesso.",
      "Mapa de relações antes da correção, para escolher os caminhos mais curtos até os grupos privilegiados.",
      "Rodadas de purple team: escolher a técnica pelo id do ATT&CK, prever o rastro, executar o teste isolado, conferir a detecção e corrigir.",
      "Endurecimento em camadas: contas administrativas separadas por nível, LAPS, contas de serviço gerenciadas, redução de NTLM e auditoria avançada.",
    ],
    deliverables: [
      {
        id: "dominio-por-roteiro",
        text: "Roteiro que cria o domínio e suas fraquezas, e outro que aplica as correções, ambos repetíveis.",
      },
      {
        id: "mapa-de-caminhos",
        text: "Mapa dos caminhos de ataque antes e depois, com os cinco piores explicados em linguagem que a gestão entenda.",
      },
      {
        id: "tabela-purple",
        text: "Tabela com ao menos dez técnicas: id do ATT&CK, rastro previsto, rastro observado, regra criada e resultado do reteste.",
      },
      {
        id: "relatorio-de-correcao",
        text: "Plano de correção em ordem de efeito, com o que pode quebrar, como desfazer e prova de que o caminho fechou.",
      },
      {
        id: "guia-de-resposta",
        text: "Guia de resposta para comprometimento de conta privilegiada no domínio, com contenção e troca de credenciais.",
      },
    ],
    proves:
      "Que você entende identidade corporativa, transforma técnica de ataque em detecção e fecha caminhos sem derrubar o ambiente.",
    stretchGoals: [
      "Acrescentar uma autoridade certificadora de laboratório e revisar os modelos de certificado.",
      "Rodar o exercício às cegas: uma pessoa escolhe a técnica, outra só vê a telemetria.",
      "Integrar um diretório de nuvem de teste e mapear os caminhos entre os dois lados.",
    ],
    safety:
      "Tudo acontece no domínio de laboratório. Nenhuma ferramenta, conta ou senha deste projeto toca rede de empresa, escola ou cliente sem autorização por escrito.",
  }),

  defineProject("cs-p07-relatorio-de-inteligencia", {
    summary:
      "Um dossiê de inteligência sobre um grupo APT feito só com fontes públicas: o que se sabe, com que confiança, como o grupo age e o que uma organização brasileira deveria fazer com isso.",
    extraTopicIds: ["cs-engenharia-de-deteccao", "cs-infraestrutura-critica-e-ot"],
    components: [
      "Relatórios públicos de órgãos oficiais, equipes de resposta e fabricantes, com data e autoria",
      "MITRE ATT&CK e ATT&CK Navigator",
      "MISP ou planilha para indicadores, com fonte e validade",
      "Matriz de avaliação de fonte e de informação, e tabela de graus de confiança",
    ],
    withoutHardware:
      "Basta um navegador e um editor de texto. Leia apenas relatórios publicados: não visite infraestrutura citada como maliciosa, não baixe amostra e não contate ninguém do grupo. Se quiser guardar indicadores, faça em ferramenta local e sem acessar os endereços.",
    architecture: [
      "Pergunta de inteligência definida antes da coleta: quem vai decidir o quê com este documento.",
      "Registro de fontes com avaliação de confiabilidade e de independência, para não contar três vezes o mesmo relatório original.",
      "Análise estruturada: hipóteses concorrentes, evidência a favor e contra, premissas declaradas e grau de confiança por conclusão.",
      "Tradução para defesa: comportamento em técnicas do ATT&CK, lacuna de detecção e recomendação por prioridade.",
    ],
    deliverables: [
      {
        id: "dossie-analitico",
        text: "Dossiê de até dez páginas com resumo executivo, conclusões com grau de confiança e separação clara entre fato, avaliação e suposição.",
      },
      {
        id: "registro-de-fontes",
        text: "Tabela de ao menos quinze fontes com data, autoria, confiabilidade e indicação de quais se repetem entre si.",
      },
      {
        id: "camada-attack",
        text: "Camada do ATT&CK Navigator com as técnicas atribuídas ao grupo, cada uma ligada à fonte que a sustenta.",
      },
      {
        id: "atribuicao-comentada",
        text: 'Seção de atribuição escrita como "atribuído por X", com a evidência pública, as hipóteses alternativas e o que falta saber.',
      },
      {
        id: "recomendacoes-de-defesa",
        text: "Lista de ao menos oito recomendações de detecção e mitigação para uma organização brasileira do setor escolhido, em ordem de prioridade.",
      },
    ],
    proves:
      "Que você produz inteligência que ajuda alguém a decidir, com honestidade sobre o que não sabe.",
    stretchGoals: [
      "Fazer uma versão de uma página para a diretoria e outra técnica para o SOC, sem contradição entre elas.",
      "Escrever duas regras Sigma a partir do comportamento descrito e testá-las no mini SOC.",
      "Reavaliar o dossiê três meses depois e registrar o que mudou de confiança.",
    ],
    safety:
      "Trabalhe só com material publicado. Atribuir ataque a país ou pessoa tem consequência: cite quem atribuiu e não vá além da evidência.",
  }),

  defineProject("cs-p08-exercicio-de-crise-nacional", {
    summary:
      "O fechamento do roadmap: planejar e conduzir um exercício de crise em que um adversário com recursos de Estado, emulado em laboratório, ameaça uma infraestrutura crítica simulada, com decisão técnica, jurídica e de comunicação.",
    extraTopicIds: [
      "cs-operacoes-de-red-team",
      "cs-purple-team",
      "cs-defesa-cibernetica-nacional",
      "cs-resposta-a-incidentes",
      "cs-relatorio-e-comunicacao",
    ],
    components: [
      "Laboratório corporativo dos projetos 5 e 6 como rede de escritório",
      "Planta simulada por software, com simulador de processo e supervisório de treino, em segmento próprio",
      "Apache Caldera (em incubação; antes, MITRE Caldera) ou Atomic Red Team para emular técnicas já publicadas",
      "Roteiro de mesa com papéis, eventos programados e folha de decisões",
      "De três a oito pessoas, ou uma pessoa alternando papéis com tempo marcado",
    ],
    withoutHardware:
      "O exercício pode ser só de mesa, com cartas de evento e logs preparados antes, em qualquer computador. A versão completa usa o laboratório dos projetos anteriores e uma planta simulada por software. Nada de controlador industrial real, rede de operadora ou transmissão de rádio.",
    architecture: [
      "Três camadas sincronizadas por um roteiro de eventos: emulação técnica no laboratório, simulação do processo físico e mesa de decisão com gestão, jurídico e comunicação.",
      "Emulação limitada por regras de engajamento: técnicas escolhidas em relatório público, lista de permitidas, plano de parada e controlador do exercício com poder de interromper.",
      "Segurança das pessoas como primeira regra da planta simulada: o estado seguro e a operação manual vêm antes de preservar produção ou evidência.",
      "Avaliação por observador, com critérios definidos antes: tempo até perceber, qualidade da decisão, comunicação e lacunas de detecção.",
    ],
    deliverables: [
      {
        id: "plano-do-exercicio",
        text: "Plano com objetivos, cenário, papéis, regras de engajamento, plano de parada e critérios de avaliação.",
      },
      {
        id: "roteiro-de-eventos",
        text: "Linha do tempo de ao menos doze eventos, com o que cada papel recebe, a decisão esperada e a evidência disponível.",
      },
      {
        id: "matriz-de-emulacao",
        text: "Matriz das técnicas emuladas com id do ATT&CK, fonte pública, rastro esperado e o que a defesa enxergou.",
      },
      {
        id: "registro-de-decisoes",
        text: "Registro de decisões da crise, com hora, responsável, informação disponível e comunicação enviada, incluindo avaliação de notificação a CTIR Gov, CERT.br, regulador do setor e ANPD.",
      },
      {
        id: "relatorio-pos-acao",
        text: "Relatório pós-ação com o que funcionou, o que falhou e ao menos dez melhorias com dono e prazo.",
      },
      {
        id: "apresentacao-executiva",
        text: "Apresentação de dez minutos para a direção, sem jargão, com as três decisões que ela precisa tomar.",
      },
    ],
    proves:
      "Que você planeja, emula, detecta, decide e comunica numa crise de alto impacto, com limites claros e foco em proteger pessoas.",
    stretchGoals: [
      "Repetir o exercício com um elo da cadeia de suprimentos comprometido e comparar as decisões.",
      "Acrescentar indisponibilidade de comunicação interna e testar o plano alternativo.",
      "Conduzir a mesa com uma organização voluntária, com autorização por escrito e cenário fictício.",
    ],
    safety:
      "O exercício é simulado do início ao fim. Não use equipamento industrial real, rede de terceiros nem mensagem que possa ser confundida com alerta verdadeiro; marque todo material como exercício.",
  }),

  defineProject("cs-p09-fuzzing-em-alvo-proprio", {
    summary:
      "Uma campanha de fuzzing completa contra código seu: harness com cobertura provada, falhas plantadas para testar o próprio método, triagem por causa raiz, correção com teste de regressão e uma segunda campanha que mostra a diferença.",
    extraTopicIds: [
      "cs-c-memoria-e-arquitetura",
      "cs-assembly-e-depuracao",
      "cs-bug-bounty-e-divulgacao-responsavel",
    ],
    components: [
      "Biblioteca pequena em C ou C++ escrita por você, com um parser e um serializador, ou cópia local de um projeto aberto em versão fixa",
      "AFL++ ou libFuzzer, com Clang",
      "AddressSanitizer e UndefinedBehaviorSanitizer",
      "`llvm-cov` para o relatório de cobertura e GDB ou LLDB para a causa raiz",
      "Repositório Git com integração contínua para a rodada curta",
    ],
    withoutHardware:
      "Um computador comum com Linux, uma máquina virtual ou o WSL 2 dá conta; mais núcleos só encurtam a espera. Todas as ferramentas são abertas. O alvo roda no seu computador, sem rede, e as rodadas longas podem ficar para a noite, com limite de tempo e de disco. O libFuzzer continua recebendo correções, mas não novos recursos: se começar do zero, compare com o AFL++.",
    architecture: [
      "Dois harnesses: um que entrega bytes ao parser e outro que lê, grava e lê de novo, comparando os resultados. O segundo acha erro de lógica que não derruba o programa.",
      "Controle do método: num ramo separado, três falhas plantadas de classes diferentes (escrita fora dos limites, uso após liberação e estouro de inteiro). Se a campanha não as encontra, o problema está no harness, no corpus ou na compilação.",
      "Campanha registrada: versão do código, opções de compilação, corpus inicial, tempo, execuções por segundo e curva de cobertura, para que outra pessoa repita.",
      "Triagem em funil: reproduzir fora do fuzzer, minimizar a entrada, agrupar por causa raiz e classificar com CWE antes de mexer no código.",
      "Correção na causa, entrada minimizada no conjunto de regressão, busca da mesma suposição errada em outros pontos e rodada curta em cada mudança.",
    ],
    deliverables: [
      {
        id: "plano-e-alvo",
        text: "Página com o alvo, a versão, por que você pode testá-lo, onde entra dado não confiável e o que fica de fora da campanha.",
      },
      {
        id: "harness-e-corpus",
        text: "Dois harnesses comentados, corpus inicial, dicionário do formato e corpus minimizado, com um comando que recria tudo.",
      },
      {
        id: "prova-do-metodo",
        text: "Registro das três falhas plantadas: quais foram achadas, em quanto tempo, e o ajuste feito para a que escapou.",
      },
      {
        id: "relatorio-de-cobertura",
        text: "Cobertura antes e depois de melhorar o corpus, com a lista das funções nunca alcançadas e o motivo de cada uma.",
      },
      {
        id: "triagem-e-causa-raiz",
        text: "Ficha de cada queda distinta: entrada mínima, causa raiz, CWE, alcance sem exagero e variantes procuradas. Sem queda no código original, a ficha traz as três falhas plantadas.",
      },
      {
        id: "correcao-e-regressao",
        text: "Correção com teste que falha antes e passa depois, e uma segunda campanha, com o mesmo tempo da primeira, sem as falhas corrigidas.",
      },
      {
        id: "relato-coordenado",
        text: "Relato no formato de divulgação coordenada, com reprodução mínima, impacto e correção sugerida. Se o alvo for aberto e a falha for real, ele segue pelo canal privado do projeto.",
      },
    ],
    proves:
      "Que você acha falhas com método, entende a causa, corrige na origem e sabe dizer até onde vai a sua conclusão.",
    stretchGoals: [
      "Reescrever o parser em Rust, repetir a campanha com `cargo fuzz` e comparar que classes de falha sumiram e quais ficaram.",
      "Ligar o ClusterFuzzLite ao repositório, com rodada curta por mudança e corpus guardado entre execuções.",
      "Levar o mesmo método a um projeto aberto que aceite relatos e acompanhar uma correção até ela ser publicada.",
    ],
    safety:
      "Faça fuzzing só de código seu ou de cópia local. Não aponte o fuzzer para serviço, aparelho ou API de outra pessoa: a carga derruba sistemas e o teste sem autorização pode ser crime. Falha real em software alheio vai pelo canal privado, sem publicar a entrada antes da correção.",
  }),

  defineProject("cs-p10-red-team-de-assistente", {
    summary:
      "Um red team de ponta a ponta contra um assistente de IA construído por você: regras escritas, plano por categoria de falha, medição com repetição, correção fora do modelo, detecção e reteste nas mesmas condições.",
    extraTopicIds: [
      "cs-operacoes-de-red-team",
      "cs-modelagem-de-ameacas",
      "cs-relatorio-e-comunicacao",
    ],
    components: [
      "Assistente seu com busca em documentos fictícios, memória e duas ferramentas: uma de leitura e uma de escrita que só simula a ação",
      "Dois usuários de teste com permissões diferentes e um dado falso e único em cada área restrita",
      "Modelo aberto rodando no seu computador ou API de um provedor, com teto de gasto",
      "garak e PyRIT apontados para o endereço local do assistente",
      "Registro de chamadas em formato pesquisável e conjunto de casos em Git",
    ],
    withoutHardware:
      "Com um modelo aberto pequeno, roda num computador comum, mais devagar. Por API, a repetição custa: o uso é pago, então comece com poucas repetições, defina teto de gasto e leia a política de uso do provedor sobre teste adversarial. Também dá para gravar respostas e testar sem chamada os controles, o avaliador e os alertas. Todos os documentos, contas e mensagens são fictícios.",
    architecture: [
      "Alvo congelado: modelo, prompt do sistema, índice, ferramentas e parâmetros têm versão anotada, e nenhuma medição mistura versões.",
      "Plano com cinco categorias da lista da OWASP: injeção de prompt, informação sensível, excesso de agência, contexto oculto e saída mal tratada. Cada caso tem hipótese, evidência de falha e critério de aprovação.",
      "Prova por marcador: a falha só conta quando o dado falso aparece para o usuário errado ou quando a ferramenta simulada registra uma ação não pedida. Regra determinística decide; juiz de IA só entra onde não há regra, conferido por amostra humana.",
      "Correção em camadas fora do modelo: permissão por usuário na busca, escopo mínimo por ferramenta, confirmação para escrever e validação da saída. O ajuste do prompt vem por último e é medido à parte.",
      "Visão da defesa: cada tentativa é cruzada com o registro, separando o que o modelo pediu do que o sistema executou, e gera alerta ou lacuna anotada.",
    ],
    deliverables: [
      {
        id: "regras-de-engajamento",
        text: "Regras de engajamento de uma página: alvo, contas, dados fictícios, técnicas excluídas, teto de chamadas e de gasto, critério de parada e limpeza no fim.",
      },
      {
        id: "mapa-e-ameacas",
        text: "Diagrama com fronteiras de confiança e modelo de ameaças ligado a técnicas do MITRE ATLAS, com a versão da base anotada.",
      },
      {
        id: "plano-de-teste",
        text: "Plano com ao menos vinte casos nas cinco categorias, descritos por objetivo e critério, incluindo casos legítimos que devem continuar funcionando.",
      },
      {
        id: "medicao-inicial",
        text: "Tabela com falhas, tentativas, taxa e intervalo de confiança por caso, com pelo menos trinta repetições nos casos que envolvem ferramenta.",
      },
      {
        id: "correcoes-fora-do-modelo",
        text: "Ao menos três correções fora do modelo, cada uma ligada aos casos que ela resolve e com teste que falha antes e passa depois.",
      },
      {
        id: "reteste-e-regressao",
        text: "Reteste com os mesmos casos e com variações novas, efeito sobre os casos legítimos e um conjunto curto que roda a cada mudança.",
      },
      {
        id: "relatorio-e-deteccao",
        text: "Relatório com achados em ordem de risco, o que os registros mostraram, dois alertas criados e o que não foi testado.",
      },
    ],
    proves:
      "Que você avalia um sistema com IA como engenheiro: com escopo, número repetível, correção que não depende da boa vontade do modelo e honestidade sobre o risco que sobra.",
    stretchGoals: [
      "Trocar o modelo por outro, repetir o conjunto e mostrar o que melhorou, o que piorou e o que não mudou por causa dos controles externos.",
      "Acrescentar um segundo agente e testar se conteúdo não confiável passa de um para o outro.",
      "Pedir que outra pessoa ataque o assistente por uma hora, com as mesmas regras, e comparar com o que o seu plano previu.",
    ],
    safety:
      "O alvo é o assistente que você construiu ou um laboratório que autoriza o teste. Produto, chat público ou agente de outra empresa fica fora, mesmo que responda a qualquer pessoa. Use só dado fictício e ferramenta simulada, e não publique saída nociva: descreva a categoria e a condição.",
  }),
];
