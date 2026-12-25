import type { Course } from "@/domain/content";

/** Site de quem oferece o curso. Vale só para cursos: não libera o domínio nos tópicos. */
export const COURSE_DOMAINS: readonly string[] = [
  "ost2.fyi", // OpenSecurityTraining2: material aberto de baixo nível (organização sem fins lucrativos).
  "pwnedlabs.io", // Pwned Labs: laboratórios autorizados de segurança em nuvem.
  "tcm-sec.com", // TCM Security: página oficial das certificações práticas PJPT e PNPT.
  "zeropointsecurity.co.uk", // Zero-Point Security: página oficial do curso Red Team Ops.
  "alteredsecurity.com", // Altered Security: página oficial do laboratório e da certificação CRTP.
  "solyd.com.br", // Solyd Offensive Security: curso gratuito de introdução em português.
];

/** Cursos, formações e certificações da área. Sem preço: a página oficial é a fonte. */
export const COURSES: Course[] = [
  {
    id: "cs-curso-portswigger-web-security-academy",
    kind: "curso",
    title: "Web Security Academy",
    provider: "PortSwigger",
    url: "https://portswigger.net/web-security",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Texto explicativo e laboratórios interativos por classe de falha web: injeção de SQL, XSS, CSRF, SSRF, controle de acesso, autenticação, desserialização, teste de API, além de temas recentes como contrabando de requisições, engano de cache, ataques a LLM na web e falhas em servidores MCP.",
    bestFor:
      "Quem já entende HTTP, cookies e sessão e quer aprender teste web fazendo. Serve do primeiro laboratório ao nível Expert e aos Mystery Labs, em que a falha não é revelada de antemão.",
    caveat:
      "Só em inglês e restrita à camada web e de API: redes, Active Directory e binários ficam de fora. Alguns laboratórios pedem recursos que só existem na versão paga do Burp Suite; a versão Community resolve boa parte, com mais trabalho manual.",
    topicIds: [
      "cs-como-a-web-funciona",
      "cs-owasp-top-10",
      "cs-injecoes",
      "cs-xss-csrf-e-navegador",
      "cs-autenticacao-e-acesso-na-web",
      "cs-ssrf-desserializacao-e-logica",
      "cs-seguranca-de-apis",
      "cs-seguranca-de-ia",
    ],
  },
  {
    id: "cs-cert-burp-suite-certified-practitioner",
    kind: "certificacao",
    title: "Burp Suite Certified Practitioner (BSCP)",
    provider: "PortSwigger",
    url: "https://portswigger.net/web-security/certification",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Exame prático de quatro horas com duas aplicações cheias de falhas propositais. Em cada uma é preciso vencer três estágios: entrar em uma conta qualquer, chegar à área administrativa e, por fim, ler um arquivo no servidor.",
    bestFor:
      "Quem já resolve laboratórios da Web Security Academy no nível Practitioner e quer uma prova de competência em teste web reconhecida por quem contrata pentest.",
    caveat:
      "Todo o material do exame é em inglês. A prova exige assinatura ativa do Burp Suite Professional e passa por verificação automática de identidade com documento oficial e webcam. A certificação vale cinco anos, e a prova é comprada à parte da assinatura.",
    topicIds: [
      "cs-owasp-top-10",
      "cs-injecoes",
      "cs-xss-csrf-e-navegador",
      "cs-autenticacao-e-acesso-na-web",
      "cs-ssrf-desserializacao-e-logica",
      "cs-certificacoes",
    ],
  },
  {
    id: "cs-curso-pwn-college",
    kind: "curso",
    title: "pwn.college",
    provider: "Arizona State University",
    url: "https://pwn.college/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Plataforma de ensino em dojos progressivos, do terminal Linux e da linha de comando até programação em C, montagem, segurança de programas e exploração de software, sempre com desafios no próprio navegador.",
    bestFor:
      "Quem quer base real de baixo nível antes de encarar engenharia reversa, pesquisa de falhas ou competições. Começa do zero no Linux e vai até exploração de binários.",
    caveat:
      "Só em inglês e com curva íngreme: cada faixa pede muitas horas. A equipe pede que soluções não sejam publicadas, porque os desafios também avaliam alunos de universidades, então o aprendizado aqui não vira writeup de portfólio.",
    topicIds: [
      "cs-linux-para-seguranca",
      "cs-c-memoria-e-arquitetura",
      "cs-assembly-e-depuracao",
      "cs-corrupcao-de-memoria-e-mitigacoes",
      "cs-engenharia-reversa",
      "cs-ctfs-e-writeups",
    ],
  },
  {
    id: "cs-curso-opensecuritytraining2",
    kind: "curso",
    title: "OpenSecurityTraining2",
    provider: "OpenSecurityTraining2",
    url: "https://p.ost2.fyi/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Aulas longas e abertas de arquitetura x86-64 e RISC-V, internos de sistema operacional, depuradores (GDB, WinDbg, Ghidra, IDA), engenharia reversa de binários C e C++, fuzzing com AFL++, firmware, UEFI e TPM.",
    bestFor:
      "Quem já programa em C e quer profundidade de sistema: analista de malware, pesquisador de falhas, engenheiro de segurança de produto ou firmware.",
    caveat:
      "Só em inglês, sem tradução. O material é denso e as trilhas ainda estão em construção, com algumas áreas mais completas que outras. Pede ambiente próprio para praticar e tempo longo de estudo; não é introdução à segurança.",
    topicIds: [
      "cs-c-memoria-e-arquitetura",
      "cs-assembly-e-depuracao",
      "cs-engenharia-reversa",
      "cs-analise-de-malware",
      "cs-fuzzing-e-pesquisa-de-falhas",
      "cs-kernel-e-virtualizacao",
    ],
  },
  {
    id: "cs-curso-cryptohack",
    kind: "curso",
    title: "CryptoHack: cursos de criptografia",
    provider: "CryptoHack",
    url: "https://cryptohack.org/courses/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Cinco cursos em sequência, do nível iniciante ao difícil: introdução, aritmética modular, criptografia simétrica com AES, criptografia de chave pública com RSA e Diffie-Hellman, e curvas elípticas, cada lição resolvida com código.",
    bestFor:
      "Quem sabe um pouco de Python e quer entender por dentro o que faz uma implementação de criptografia falhar, em vez de só decorar nomes de algoritmo.",
    caveat:
      "Só em inglês e com exigência de matemática crescente nas partes de curvas elípticas e reticulados. Ensina a quebrar implementações frágeis em laboratório, não a projetar criptografia para produção.",
    topicIds: ["cs-criptografia-aplicada", "cs-criptoanalise-e-pos-quantica", "cs-ctfs-e-writeups"],
  },
  {
    id: "cs-formacao-hackers-do-bem",
    kind: "formacao",
    title: "Hackers do Bem",
    provider: "RNP, Senai e Softex, com apoio do MCTI",
    url: "https://hackersdobem.org.br/formacao",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Formação pública em cibersegurança em etapas. As duas primeiras são gravadas: nivelamento de 80 horas (hardware, redes, sistemas operacionais e lógica) e básico de 64 horas (nuvem, ameaças, vulnerabilidades, criptografia e governança). As seguintes dependem de turma: fundamental de 96 horas, especializado de 80 horas (Red Team, Blue Team, GRC, DevSecOps ou CSIRT) e residência tecnológica.",
    bestFor:
      "Quem está começando em segurança no Brasil e quer uma base gratuita, em português, com certificado por etapa concluída. Aberta a quem concluiu ou cursa o ensino médio.",
    caveat:
      "Em dezembro de 2026, o portal mostra só o Nivelamento e o Básico em andamento, para fazer no seu ritmo. As turmas do Fundamental e do Especializado aparecem como finalizadas, sem data de nova turma: conte com as duas primeiras etapas e trate as outras como possibilidade. Elas têm poucas vagas, aulas ao vivo e seleção por desempenho. Confira no portal se a inscrição está aberta.",
    topicIds: [
      "cs-panorama-da-ciberseguranca",
      "cs-redes-tcp-ip",
      "cs-linux-para-seguranca",
      "cs-windows-para-seguranca",
      "cs-governanca-riscos-e-normas",
      "cs-carreira-em-seguranca-no-brasil",
    ],
  },
  {
    id: "cs-curso-solyd-introducao-ao-hacking-e-pentest",
    kind: "curso",
    title: "Introdução ao Hacking e Pentest 3.0",
    provider: "Solyd Offensive Security",
    url: "https://solyd.com.br/p/introducao-ao-hacking-e-pentest-3/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Sete aulas e oito laboratórios guiados: autorização, escopo e metodologia de pentest, laboratório com Kali Linux, reconhecimento com DNS e fuzzing, varredura com Nmap, falhas web clássicas (injeção de SQL, XSS, upload e inclusão de arquivo), shell reversa, escalação de privilégios e pivoteamento.",
    bestFor:
      "Quem quer o primeiro contato prático com pentest em português, com alvos de treino prontos e sem precisar montar a infraestrutura sozinho.",
    caveat:
      "São cerca de 16 horas: dá o panorama, não a profundidade de redes, Active Directory ou relatório profissional. O curso é a porta de entrada do catálogo pago da escola, e parte das aulas termina falando de mercado e carreira. Para web, a Web Security Academy vai muito mais fundo, em inglês.",
    topicIds: [
      "cs-etica-lei-e-autorizacao",
      "cs-laboratorio-isolado",
      "cs-metodologia-de-pentest",
      "cs-varredura-e-enumeracao",
      "cs-injecoes",
      "cs-escalacao-de-privilegios",
    ],
  },
  {
    id: "cs-formacao-evg-privacidade-e-seguranca-da-informacao",
    kind: "formacao",
    title: "Programa Privacidade e Segurança da Informação",
    provider: "Escola Virtual de Governo (Enap)",
    url: "https://www.escolavirtual.gov.br/programa/246",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Programa de 212 horas em seis eixos: legislação de proteção de dados pessoais, governança e medidas de proteção, atribuições do encarregado de dados, estrutura básica de segurança da informação (com cursos dedicados aos CIS Controls), proteção dos ativos e do ambiente tecnológico, e resposta a incidentes.",
    bestFor:
      "Quem quer governança, LGPD e controles de segurança em português, com certificado. Pensado para agente público e encarregado de dados, mas aberto a qualquer pessoa.",
    caveat:
      "O foco é a administração pública brasileira e o programa de privacidade e segurança do governo: a parte prática de ataque e defesa não existe aqui. O conteúdo é autoinstrucional, cada eixo exige nota mínima no questionário e o programa inteiro precisa ser concluído dentro do prazo informado na inscrição.",
    topicIds: [
      "cs-governanca-riscos-e-normas",
      "cs-hardening",
      "cs-vulnerabilidades-cve-e-cvss",
      "cs-resposta-a-incidentes",
      "cs-identidade-e-acesso",
    ],
  },
  {
    id: "cs-curso-openssf-desenvolvimento-seguro",
    kind: "curso",
    title: "Developing Secure Software (LFD121)",
    provider: "OpenSSF e Linux Foundation",
    url: "https://openssf.org/training/courses/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Fundamentos de software seguro: requisitos e princípios de projeto, escolha e uso de dependências, validação de entrada, tratamento seguro de dados, chamadas a outros programas, saída e erros, verificação com análise estática e dinâmica, modelagem de ameaças e criptografia.",
    bestFor:
      "Quem programa e quer entender o lado defensivo do código, e para quem vai atuar em AppSec ou DevSecOps revisando o trabalho de times de desenvolvimento.",
    caveat:
      "Só em inglês (há versão em japonês), com prova final ao fim do programa. O curso e o certificado de conclusão são gratuitos, mas o certificado tem validade de dois anos. É conceitual e cobre várias linguagens: não substitui prática em uma pilha específica.",
    topicIds: [
      "cs-revisao-de-codigo-e-devsecops",
      "cs-modelagem-de-ameacas",
      "cs-cadeia-de-suprimentos",
      "cs-vulnerabilidades-cve-e-cvss",
    ],
  },
  {
    id: "cs-curso-mitre-attack-training",
    kind: "curso",
    title: "Treinamentos oficiais do MITRE ATT&CK",
    provider: "MITRE",
    url: "https://attack.mitre.org/resources/learn-more-about-attack/training/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Conjunto de treinamentos da própria equipe do ATT&CK: fundamentos da matriz, inteligência de ameaças aplicada, emulação de adversários, fundamentos de purple team, avaliação de SOC com base em ATT&CK e caça e engenharia de detecção orientadas a comportamento.",
    bestFor:
      "Analista de SOC, de inteligência ou de detecção que já lê alertas e quer um vocabulário comum entre ataque e defesa, mapeando técnica a técnica.",
    caveat:
      "Só em inglês e sem laboratório pronto: o material ensina o método, a prática você monta no seu ambiente. Confira na página quais treinamentos estão abertos no momento, porque a lista muda conforme a equipe publica novas versões.",
    topicIds: [
      "cs-emulacao-de-adversarios",
      "cs-engenharia-de-deteccao",
      "cs-threat-hunting",
      "cs-inteligencia-de-ameacas",
      "cs-purple-team",
    ],
  },
  {
    id: "cs-curso-microsoft-ai-red-teaming-101",
    kind: "curso",
    title: "AI Red Teaming 101",
    provider: "Microsoft",
    url: "https://learn.microsoft.com/en-us/security/ai-red-team/training",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Série em dez episódios sobre teste adversarial de sistemas generativos: o que é red team de IA, como o modelo funciona, injeção de prompt direta e indireta, ataques de um turno e de vários turnos, defesas e marcação de conteúdo, e automação com o PyRIT.",
    bestFor:
      "Quem já faz teste de segurança ou constrói com modelos e quer começar em red team de IA com método, casos reais e ferramenta aberta.",
    caveat:
      "Só em inglês e fortemente ancorado nas ferramentas e no vocabulário da Microsoft. É introdução: não cobre ataques adversariais por gradiente nem envenenamento de dados. Vale lembrar que tudo deve ser testado em sistema próprio ou com autorização por escrito.",
    topicIds: [
      "cs-red-team-de-ia",
      "cs-seguranca-de-ia",
      "cs-modelagem-de-ameacas",
      "cs-relatorio-e-comunicacao",
    ],
  },
  {
    id: "cs-curso-cisa-ics-ot",
    kind: "curso",
    title: "Treinamento em segurança de ICS e OT",
    provider: "CISA e Idaho National Laboratory",
    url: "https://www.cisa.gov/resources-tools/programs/industrial-control-systems-and-operational-technology-cybersecurity-training",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Cursos curtos no portal de ensino virtual sobre diferenças entre TI e sistemas de controle industrial, componentes de ICS, risco, vulnerabilidades e consequências, visão do atacante e defesa em profundidade aplicada a OT, além de turmas presenciais com exercício vermelho contra azul.",
    bestFor:
      "Quem trabalha ou quer trabalhar com infraestrutura crítica, automação industrial, energia, saneamento ou saúde e precisa da diferença entre proteger TI e proteger processo físico.",
    caveat:
      "Só em inglês. O cadastro no portal exige endereço de e-mail corporativo, governamental, militar ou educacional, e as turmas presenciais acontecem nos Estados Unidos, com pré-requisito de curso on-line e seleção de participantes. O material é voltado ao contexto regulatório norte-americano.",
    topicIds: [
      "cs-infraestrutura-critica-e-ot",
      "cs-hardening",
      "cs-firewall-segmentacao-e-vpn",
      "cs-resposta-a-incidentes",
    ],
  },
  {
    id: "cs-curso-pwned-labs",
    kind: "curso",
    title: "Pwned Labs: laboratórios de segurança em nuvem",
    provider: "Pwned Labs",
    url: "https://pwnedlabs.io/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Laboratórios guiados em contas reais de AWS, Azure e Microsoft 365, Google Cloud e Kubernetes: SSRF até metadados de instância, abuso de identidades e federação, chaves expostas, pipelines de CI e caminhos de escalada, sempre com o que registrar e o que corrigir depois.",
    bestFor:
      "Quem já entende nuvem no básico e quer praticar ataque e defesa sem criar conta própria nem correr risco de cobrança por recurso esquecido ligado.",
    caveat:
      "Só em inglês. A conta gratuita dá acesso a uma parte do catálogo; o restante, os campos de treino e as certificações da plataforma são pagos. É específico de nuvem e contêiner: não cobre rede corporativa nem Active Directory local.",
    topicIds: [
      "cs-seguranca-em-nuvem",
      "cs-conteineres-e-kubernetes",
      "cs-identidade-e-acesso",
      "cs-escalacao-de-privilegios",
    ],
  },
  {
    id: "cs-curso-tryhackme-soc-level-1",
    kind: "curso",
    title: "Trilha SOC Level 1",
    provider: "TryHackMe",
    url: "https://tryhackme.com/path/outline/soclevel1",
    lang: "en",
    cost: "pago",
    level: "base",
    focus:
      "Trilha defensiva reconstruída em módulos: introdução ao blue team, modelos de ataque e defesa, análise de phishing, tráfego de rede, monitoramento de Windows, Linux e endpoint, ferramentas de SOC (SIEM, SOAR e EDR), triagem em SIEM, rotina de equipe e desafios finais de ponta a ponta.",
    bestFor:
      "Quem mira a primeira vaga de analista de SOC e quer treinar triagem de alerta em ambiente pronto, sem montar laboratório. Pede noção de redes e de sistemas operacionais.",
    caveat:
      "Só em inglês. As salas de introdução são gratuitas, mas a trilha completa e o certificado de conclusão exigem assinatura, e o exame prático SAL1 é comprado à parte. Os laboratórios rodam no navegador: ensinam a ferramenta, não a montar e manter a infraestrutura.",
    topicIds: [
      "cs-soc-e-triagem",
      "cs-logs-e-siem",
      "cs-engenharia-social-e-phishing",
      "cs-engenharia-de-deteccao",
      "cs-resposta-a-incidentes",
    ],
  },
  {
    id: "cs-cert-htb-cpts",
    kind: "certificacao",
    title: "HTB Certified Penetration Testing Specialist (CPTS)",
    provider: "Hack The Box",
    url: "https://academy.hackthebox.com/preview/certifications/htb-certified-penetration-testing-specialist",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Prova prática de pentest externo, web e interno contra uma rede com Active Directory: reconhecimento, exploração manual e automatizada, pivoteamento, movimentação lateral, escalação de privilégios no Windows e no Linux e encadeamento de falhas para mostrar impacto.",
    bestFor:
      "Quem já tem base de web, rede e sistema e quer provar que faz um teste completo e escreve o laudo. A trilha preparatória leva do intermediário ao exame, com avaliação em cada módulo.",
    caveat:
      "Só em inglês e com pré-requisito explícito: é preciso concluir cem por cento da trilha Penetration Tester antes de usar o voucher. O laboratório fica aberto por dez dias e o relatório de padrão comercial é entregue no mesmo prazo; sem relatório aprovado não há certificação. Cada voucher dá duas tentativas e expira em um ano. Sem entregar o relatório no prazo, você perde também a segunda tentativa; depois do retorno do avaliador, há 14 dias para recomeçar. O voucher cobre só a prova, não o acesso à trilha, e há plano anual que já o inclui.",
    topicIds: [
      "cs-metodologia-de-pentest",
      "cs-varredura-e-enumeracao",
      "cs-exploracao-em-laboratorio",
      "cs-active-directory",
      "cs-movimento-lateral-e-persistencia",
      "cs-relatorio-e-comunicacao",
      "cs-certificacoes",
    ],
  },
  {
    id: "cs-cert-htb-cdsa",
    kind: "certificacao",
    title: "HTB Certified Defensive Security Analyst (CDSA)",
    provider: "Hack The Box",
    url: "https://academy.hackthebox.com/preview/certifications/htb-certified-defensive-security-analyst",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Prova prática de análise defensiva em redes heterogêneas: processo de SOC, operação de SIEM com Elastic e Splunk, análise de logs e de tráfego, caça a ameaças, investigação de ataque a Active Directory, análise de malware e atividades de resposta a incidentes.",
    bestFor:
      "Analista de SOC ou de resposta a incidentes que quer uma certificação sem múltipla escolha e com relatório de incidente avaliado por instrutor.",
    caveat:
      "Só em inglês e exige concluir cem por cento da trilha SOC Analyst antes de usar o voucher. O laboratório e a entrega do relatório cabem em sete dias; o voucher dá duas tentativas e expira em um ano. Sem entregar o relatório no prazo, você perde também a segunda tentativa; depois do retorno do avaliador, há 14 dias para recomeçar. O voucher cobre só a prova, não o acesso à trilha, e há plano anual que já o inclui. Cobre ferramentas da plataforma, não o ferramental específico da empresa onde você vai trabalhar.",
    topicIds: [
      "cs-soc-e-triagem",
      "cs-logs-e-siem",
      "cs-threat-hunting",
      "cs-forense-digital",
      "cs-resposta-a-incidentes",
      "cs-analise-de-malware",
      "cs-certificacoes",
    ],
  },
  {
    id: "cs-cert-htb-coae",
    kind: "certificacao",
    title: "HTB Certified Offensive AI Expert (COAE)",
    provider: "Hack The Box, com o Google",
    url: "https://academy.hackthebox.com/preview/certifications/htb-certified-offensive-ai-expert",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Red team de sistemas de IA: injeção de prompt e jailbreak, exploração da saída do modelo (XSS, injeção de SQL e de código), segurança da aplicação e do protocolo MCP, ataques de evasão por gradiente e por esparsidade, ataques a dados de treino, privacidade (inferência de associação) e defesas como guardrails e treino adversarial.",
    bestFor:
      "Pentester de web ou pesquisador que já programa em Python, conhece PyTorch e quer trabalhar com teste ofensivo de modelos, pipelines e agentes.",
    caveat:
      "Só em inglês e dos mais exigentes: a trilha preparatória é classificada como difícil, pede conforto com aprendizado de máquina e matemática de gradientes e recomenda ter o conhecimento da trilha de web antes. O exame dura sete dias, exige relatório de padrão comercial e precisa de computador próprio, porque o ambiente no navegador não dá conta das tarefas. É preciso concluir a trilha AI Red Teamer; o voucher dá duas tentativas e expira em um ano. Sem entregar o relatório no prazo, você perde também a segunda tentativa; depois do retorno do avaliador, há 14 dias para recomeçar. O voucher cobre só a prova, não o acesso à trilha, e há plano anual que já o inclui.",
    topicIds: [
      "cs-red-team-de-ia",
      "cs-seguranca-de-ia",
      "cs-operacoes-de-red-team",
      "cs-relatorio-e-comunicacao",
      "cs-certificacoes",
    ],
  },
  {
    id: "cs-cert-offsec-oscp",
    kind: "certificacao",
    title: "PEN-200 e certificação OSCP",
    provider: "OffSec",
    url: "https://www.offsec.com/courses/pen-200/",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Curso e exame de pentest com Kali Linux: enumeração, falhas web, ataques do lado do cliente, ataques a senhas, escalação de privilégios no Windows e no Linux, pivoteamento, Active Directory e noções de nuvem, com laboratórios de desafio que imitam o formato da prova.",
    bestFor:
      "Quem já administra Linux e Windows, entende TCP/IP e escreve scripts em Bash ou Python e quer uma prova longa, supervisionada e com relatório, no formato que muitas consultorias usam como referência.",
    caveat:
      "Só em inglês. Antes de comprar, compare os pacotes: o do curso dá 90 dias de acesso e uma tentativa; o anual, um ano e duas; e dá para comprar só a prova. A prova dura 23 horas e 45 minutos com supervisão remota, mais 24 horas para o relatório, e é pontuada por três máquinas isoladas e um conjunto de Active Directory. A sigla OSCP não expira, mas a variante OSCP+ vence em três anos e exige recertificação ou outro exame para manter o sinal.",
    topicIds: [
      "cs-metodologia-de-pentest",
      "cs-exploracao-em-laboratorio",
      "cs-escalacao-de-privilegios",
      "cs-active-directory",
      "cs-relatorio-e-comunicacao",
      "cs-certificacoes",
    ],
  },
  {
    id: "cs-cert-tcm-pnpt",
    kind: "certificacao",
    title: "Practical Network Penetration Tester (PNPT)",
    provider: "TCM Security",
    url: "https://certifications.tcm-sec.com/pnpt/",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Simulação de consultoria de ponta a ponta: coleta de informações públicas (OSINT), pentest externo, comprometimento do domínio Active Directory por caminhos realistas, relatório profissional e defesa oral do trabalho diante de avaliadores.",
    bestFor:
      "Quem quer treinar o ofício de consultor, e não a mecânica de capturar bandeiras. A apresentação ao vivo de quinze minutos é o diferencial que mais se parece com reunião de entrega de cliente.",
    caveat:
      "Só em inglês. São cinco dias de prova e mais dois para o relatório, com uma repetição gratuita incluída; o voucher vale doze meses e vem com o treinamento gravado. O laboratório de Active Directory roda na sua máquina, então o requisito de memória informado na página é real. Para quem nunca fez pentest interno, a recomendação oficial é começar pela certificação júnior da mesma escola.",
    topicIds: [
      "cs-osint-e-reconhecimento",
      "cs-metodologia-de-pentest",
      "cs-active-directory",
      "cs-escalacao-de-privilegios",
      "cs-relatorio-e-comunicacao",
      "cs-certificacoes",
    ],
  },
  {
    id: "cs-cert-altered-security-crtp",
    kind: "certificacao",
    title: "Certified Red Team Professional (CRTP)",
    provider: "Altered Security",
    url: "https://www.alteredsecurity.com/adlab",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Laboratório e exame focados em Active Directory: enumeração, mapeamento de relações de confiança, escalação de privilégio no domínio, persistência, ataques baseados em Kerberos, abuso de listas de controle de acesso e de confianças de SQL Server, além de defesas e de como contorná-las.",
    bestFor:
      "Quem já usa Windows com desenvoltura e quer entender ataque e defesa de domínio abusando de recursos legítimos, sem depender de falha corrigível.",
    caveat:
      "Só em inglês, com curso em vídeo e manuais de laboratório. A prova dura 24 horas e exige enviar a solução de cada desafio junto com a mitigação prática correspondente. O certificado vence em três anos, com exame de renovação sem custo adicional antes do vencimento, e o laboratório é compartilhado, com máquinas fora de escopo. O acesso a ele é vendido por 30, 60 ou 90 dias, com uma tentativa de prova; repetir é pago à parte. Dá para ativar até 90 dias depois da compra: espere ter tempo livre.",
    topicIds: [
      "cs-active-directory",
      "cs-windows-para-seguranca",
      "cs-movimento-lateral-e-persistencia",
      "cs-escalacao-de-privilegios",
      "cs-certificacoes",
    ],
  },
  {
    id: "cs-curso-zero-point-red-team-ops",
    kind: "curso",
    title: "Red Team Ops e certificação Red Team Operator",
    provider: "Zero-Point Security",
    url: "https://www.zeropointsecurity.co.uk/course/red-team-ops",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Simulação e emulação de adversários com Cobalt Strike: montagem da operação, comando e controle, movimentação lateral, persistência e cuidados de furtividade, em mais de vinte laboratórios sem prazo de expiração.",
    bestFor:
      "Quem já faz pentest interno com segurança e quer entrar em operações de red team praticando com uma ferramenta comercial de comando e controle sem precisar comprar a licença.",
    caveat:
      "Só em inglês. A licença de treino do Cobalt Strike vem com os laboratórios, mas o exame só pode ser tentado sete dias depois da compra; em compensação, as tentativas não têm custo extra e a certificação não expira. O preço base é ajustado por paridade de poder de compra apenas no fechamento da compra. É conteúdo ofensivo avançado: sem base de Active Directory, não rende.",
    topicIds: [
      "cs-operacoes-de-red-team",
      "cs-emulacao-de-adversarios",
      "cs-movimento-lateral-e-persistencia",
      "cs-active-directory",
      "cs-purple-team",
    ],
  },
  {
    id: "cs-cert-comptia-security-plus",
    kind: "certificacao",
    title: "CompTIA Security+",
    provider: "CompTIA",
    url: "https://www.comptia.org/en-us/certifications/security/",
    lang: "en",
    cost: "pago",
    level: "base",
    focus:
      "Prova de base ampla em segurança: conceitos gerais e criptografia, ameaças e vulnerabilidades, arquitetura segura e proteção de dados, operações (gestão de ativos, monitoramento, identidade e acesso, automação e resposta a incidentes) e gestão de programa de segurança.",
    bestFor:
      "Quem vem de suporte, redes ou administração de sistemas e precisa de uma credencial de entrada aceita em processos formais, inclusive em contratos públicos e empresas grandes.",
    caveat:
      "Há duas versões no ar: a nova (SY0-801), só em inglês, e a anterior (SY0-701), que segue em português até 13 de agosto de 2027 e em inglês até 11 de junho. Escolha a versão antes de comprar material, porque o conteúdo muda. São até noventa questões em noventa minutos, com itens baseados em desempenho, e a experiência recomendada é de cerca de dois anos na área. Prova de conceitos: não comprova prática ofensiva nem defensiva.",
    topicIds: [
      "cs-panorama-da-ciberseguranca",
      "cs-identidade-e-acesso",
      "cs-hardening",
      "cs-governanca-riscos-e-normas",
      "cs-certificacoes",
    ],
  },
  {
    id: "cs-cert-isc2-cissp",
    kind: "certificacao",
    title: "CISSP",
    provider: "ISC2",
    url: "https://www.isc2.org/certifications/cissp",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Exame de amplitude gerencial sobre os oito domínios do programa: risco e segurança, segurança de ativos, arquitetura e engenharia, comunicação e redes, identidade e acesso, avaliação e teste, operações e segurança de desenvolvimento de software.",
    bestFor:
      "Quem já tem anos de estrada e vai liderar área, falar com auditoria e responder por programa de segurança, não para quem está começando.",
    caveat:
      "Exige cinco anos de experiência paga em pelo menos dois domínios, com abatimento de até um ano por diploma ou credencial aceita; sem isso, quem passa vira associado e tem prazo para completar a experiência. O exame dura três horas, é adaptativo e está disponível em inglês, alemão, espanhol, japonês e chinês, sem versão em português. O conteúdo da prova muda em 15 de abril de 2027: confira se o seu material segue a versão da data em que você vai fazer.",
    topicIds: [
      "cs-governanca-riscos-e-normas",
      "cs-modelagem-de-ameacas",
      "cs-identidade-e-acesso",
      "cs-resposta-a-incidentes",
      "cs-certificacoes",
    ],
  },
  {
    id: "cs-cert-microsoft-sc-200",
    kind: "certificacao",
    title: "Analista de Operações de Segurança (SC-200)",
    provider: "Microsoft",
    url: "https://learn.microsoft.com/pt-br/credentials/certifications/security-operations-analyst/",
    lang: "pt-BR",
    cost: "pago",
    level: "intermediario",
    focus:
      "Operação defensiva no ecossistema Microsoft: gerenciar o ambiente de operações de segurança, responder a incidentes com Defender XDR e Defender para Nuvem, caçar ameaças com consultas KQL no Sentinel e automatizar resposta.",
    bestFor:
      "Analista de SOC em empresa que usa Microsoft 365 e Azure, e para quem quer uma certificação de operações com prova disponível em português do Brasil.",
    caveat:
      "O exame é agendado em português do Brasil entre outros idiomas, mas o material de estudo mais atual costuma sair primeiro em inglês. A trilha de preparação é gratuita no Microsoft Learn; a prova é paga, supervisionada, dura cerca de cem minutos e a credencial precisa ser renovada a cada doze meses. É específico de produtos Microsoft: pouco aproveitável em ambiente com outro SIEM. A prova em inglês muda em 19 de janeiro de 2027, com ajustes pequenos; as traduções costumam mudar cerca de oito semanas depois, sem data garantida.",
    topicIds: [
      "cs-soc-e-triagem",
      "cs-logs-e-siem",
      "cs-threat-hunting",
      "cs-resposta-a-incidentes",
      "cs-seguranca-em-nuvem",
      "cs-certificacoes",
    ],
  },
  {
    id: "cs-cert-cks-kubernetes",
    kind: "certificacao",
    title: "Certified Kubernetes Security Specialist (CKS)",
    provider: "Linux Foundation e CNCF",
    url: "https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Prova prática de duas horas em linha de comando: configuração do cluster com políticas de rede e revisão pelo CIS Benchmark, endurecimento de cluster e de sistema, redução de vulnerabilidades em microsserviços, segurança da cadeia de suprimentos e monitoramento com segurança em tempo de execução.",
    bestFor:
      "Quem já opera Kubernetes no dia a dia e precisa provar que sabe fechar o cluster, assinar e validar artefatos e detectar comportamento malicioso.",
    caveat:
      "Sem versão em português e com pré-requisito formal: é preciso ter sido aprovado antes no exame de administrador (CKA). A certificação vale só dois anos. A prova acompanha uma versão específica do Kubernetes, atualizada poucas semanas depois de cada versão nova, então o estudo envelhece rápido. O registro inclui prazo para agendar e tentativas no simulador.",
    topicIds: [
      "cs-conteineres-e-kubernetes",
      "cs-hardening",
      "cs-cadeia-de-suprimentos",
      "cs-seguranca-em-nuvem",
      "cs-certificacoes",
    ],
  },
  {
    id: "cs-curso-esr-analise-forense",
    kind: "curso",
    title: "Análise Forense",
    provider: "Escola Superior de Redes (RNP)",
    url: "https://esr.rnp.br/curso/analise-forense-seg28/",
    lang: "pt-BR",
    cost: "pago",
    level: "intermediario",
    focus:
      "Curso de 40 horas com laboratório a cada módulo: ciclo de resposta a incidentes, cadeia de custódia e integridade por hash, coleta de disco, memória e rede, análise de sistema de arquivos e de artefatos, exame de e-mail, navegador e logs, encerrando com estudo de caso de ransomware e relatório forense.",
    bestFor:
      "Profissional de TI ou de segurança que quer entrar em forense e resposta a incidentes estudando em português, com acompanhamento de instrutor.",
    caveat:
      "É pago. A versão online é ao vivo, com dez encontros de duas horas em dia útil e horário comercial, e tem turmas marcadas para abril, maio e agosto de 2027; a presencial hoje só registra interesse. Confirme a data na página antes de planejar. Exige máquina capaz de rodar três máquinas virtuais e Docker com as ferramentas indicadas, e o certificado é de conclusão, não uma certificação com prova prática independente.",
    topicIds: [
      "cs-forense-digital",
      "cs-resposta-a-incidentes",
      "cs-analise-de-malware",
      "cs-logs-e-siem",
      "cs-relatorio-e-comunicacao",
    ],
  },
];
