import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética por `term` (sem acentos e em minúsculas); o teste confere.
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "cs-active-directory",
    term: "Active Directory",
    definition:
      "Serviço de diretório da Microsoft que guarda usuários, computadores, grupos e políticas de uma rede corporativa. Quem controla o domínio controla quase tudo nele, por isso ele é o alvo central em ataques a empresas e a prioridade na defesa.",
    topicIds: ["cs-active-directory"],
    seeAlso: ["cs-kerberos", "cs-laps", "cs-privilegio-minimo"],
  },
  {
    id: "cs-apt",
    term: "APT",
    expansion: "Advanced Persistent Threat",
    definition:
      'Ameaça persistente avançada: adversário com objetivo definido, recursos e paciência para ficar meses numa rede. O "avançada" está mais na organização e na persistência do que na ferramenta; muitos começam com phishing comum.',
    topicIds: ["cs-apts-e-operacoes-de-estado"],
    seeAlso: ["cs-atribuicao", "cs-ttp", "cs-movimento-lateral"],
  },
  {
    id: "cs-aslr",
    term: "ASLR",
    expansion: "Address Space Layout Randomization",
    definition:
      "Sorteio das posições de memória de um programa a cada execução, para que o invasor não saiba onde estão código e dados. Dificulta o abuso de corrupção de memória, mas um vazamento de endereço reduz a proteção.",
    topicIds: ["cs-c-memoria-e-arquitetura", "cs-corrupcao-de-memoria-e-mitigacoes"],
    seeAlso: ["cs-canario-de-pilha", "cs-buffer-overflow"],
  },
  {
    id: "cs-atribuicao",
    term: "Atribuição",
    definition:
      'Avaliação de quem está por trás de um ataque. É um julgamento com grau de confiança, não uma certeza técnica: ferramenta, horário e idioma podem ser imitados. Escreva sempre "atribuído por X".',
    topicIds: ["cs-inteligencia-de-ameacas", "cs-apts-e-operacoes-de-estado"],
    seeAlso: ["cs-apt", "cs-inteligencia-de-ameacas", "cs-ioc"],
  },
  {
    id: "cs-autenticacao-multifator",
    term: "Autenticação multifator",
    expansion: "MFA",
    definition:
      "Exigir provas de tipos diferentes, como algo que a pessoa sabe, tem ou é. Código por mensagem ou aplicativo pode ser repassado por página falsa; passkey e chave de segurança resistem porque conferem o endereço do site.",
    topicIds: ["cs-identidade-e-acesso"],
    seeAlso: ["cs-passkey", "cs-phishing"],
  },
  {
    id: "cs-blue-team",
    term: "Blue team",
    definition:
      "Time que defende: endurece sistemas, monitora, detecta e responde. Mede sucesso por tempo até perceber e conter, não por número de alertas.",
    topicIds: ["cs-panorama-da-ciberseguranca", "cs-soc-e-triagem"],
    seeAlso: ["cs-red-team", "cs-purple-team", "cs-soc"],
  },
  {
    id: "cs-bola",
    term: "BOLA",
    expansion: "Broken Object Level Authorization",
    definition:
      "Falha em que a API não confere se o objeto pedido pertence a quem pediu. Basta trocar o identificador para ver dado de outro. Corrige-se no servidor, com o filtro de dono dentro da consulta.",
    topicIds: ["cs-seguranca-de-apis"],
    seeAlso: ["cs-idor", "cs-controle-de-acesso"],
  },
  {
    id: "cs-buffer-overflow",
    term: "Buffer overflow",
    definition:
      "Escrever além do espaço reservado na memória, atingindo dados vizinhos ou o endereço de retorno. A correção é conferir o tamanho; canário, ASLR e pilha não executável só dificultam o abuso.",
    topicIds: ["cs-c-memoria-e-arquitetura", "cs-corrupcao-de-memoria-e-mitigacoes"],
    seeAlso: ["cs-aslr", "cs-canario-de-pilha", "cs-use-after-free"],
  },
  {
    id: "cs-bug-bounty",
    term: "Bug bounty",
    definition:
      "Programa em que uma organização autoriza testes dentro de regras escritas e recompensa falhas válidas. A autorização vale só para o escopo publicado.",
    topicIds: ["cs-bug-bounty-e-divulgacao-responsavel"],
    seeAlso: ["cs-divulgacao-coordenada", "cs-safe-harbor", "cs-escopo"],
  },
  {
    id: "cs-c2",
    term: "C2",
    expansion: "Command and Control",
    definition:
      "Comando e controle: o canal pelo qual um invasor conversa com máquinas comprometidas. A defesa procura conexões regulares, destinos novos e volume estranho, e reduz o problema filtrando a saída da rede.",
    topicIds: ["cs-movimento-lateral-e-persistencia", "cs-threat-hunting"],
    seeAlso: ["cs-ioc", "cs-persistencia"],
  },
  {
    id: "cs-cadeia-de-custodia",
    term: "Cadeia de custódia",
    definition:
      "Registro de quem coletou, guardou e acessou uma evidência, quando e como, com hash para provar que ela não mudou. Sem isso, a prova perde valor numa investigação ou num processo.",
    topicIds: ["cs-forense-digital", "cs-resposta-a-incidentes"],
    seeAlso: ["cs-hash"],
  },
  {
    id: "cs-canario-de-pilha",
    term: "Canário de pilha",
    definition:
      "Valor secreto que o compilador põe antes do endereço de retorno e confere na saída da função. Se mudou, o programa é encerrado. Pega estouro sequencial, não escrita precisa em outro ponto.",
    topicIds: ["cs-corrupcao-de-memoria-e-mitigacoes", "cs-c-memoria-e-arquitetura"],
    seeAlso: ["cs-buffer-overflow", "cs-aslr"],
  },
  {
    id: "cs-cert-br",
    term: "CERT.br",
    expansion: "Centro de Estudos, Resposta e Tratamento de Incidentes de Segurança no Brasil",
    definition:
      "Grupo de resposta de responsabilidade nacional, mantido pelo NIC.br. Recebe notificações, apoia a coordenação entre os envolvidos e publica estatísticas, cartilhas e boas práticas.",
    topicIds: ["cs-panorama-da-ciberseguranca", "cs-defesa-cibernetica-nacional"],
    seeAlso: ["cs-csirt", "cs-ctir-gov"],
  },
  {
    id: "cs-certificado-digital",
    term: "Certificado digital",
    definition:
      "Documento que liga uma chave pública a um nome, assinado por uma autoridade. O navegador confere a cadeia, o nome e a validade; ignorar esse aviso anula a proteção do TLS.",
    topicIds: ["cs-criptografia-aplicada"],
    seeAlso: ["cs-tls", "cs-criptografia-assimetrica"],
  },
  {
    id: "cs-cifra-autenticada",
    term: "Cifra autenticada",
    expansion: "AEAD",
    definition:
      "Modo que protege sigilo e integridade juntos, como AES-GCM e ChaCha20-Poly1305: mensagem alterada é recusada. O nonce não pode se repetir com a mesma chave.",
    topicIds: ["cs-criptografia-aplicada"],
    seeAlso: ["cs-nonce", "cs-criptografia-simetrica"],
  },
  {
    id: "cs-confianca-zero",
    term: "Confiança zero",
    expansion: "Zero trust",
    definition:
      "Arquitetura em que estar na rede não dá acesso a nada: cada pedido é avaliado por identidade, dispositivo e contexto. É um conjunto de decisões de desenho, não um produto.",
    topicIds: ["cs-firewall-segmentacao-e-vpn", "cs-identidade-e-acesso"],
    seeAlso: ["cs-segmentacao", "cs-privilegio-minimo"],
  },
  {
    id: "cs-controle-de-acesso",
    term: "Controle de acesso",
    definition:
      "Regras que dizem quem pode fazer o quê com qual recurso, conferidas no servidor a cada operação. Papéis (RBAC) e atributos (ABAC) são jeitos de organizar essas regras.",
    topicIds: ["cs-identidade-e-acesso", "cs-autenticacao-e-acesso-na-web"],
    seeAlso: ["cs-privilegio-minimo", "cs-idor", "cs-bola"],
  },
  {
    id: "cs-cors",
    term: "CORS",
    expansion: "Cross-Origin Resource Sharing",
    definition:
      "Cabeçalhos com que um servidor permite que páginas de outras origens leiam suas respostas. É uma exceção à política de mesma origem, não uma proteção contra requisição forjada.",
    topicIds: ["cs-como-a-web-funciona", "cs-xss-csrf-e-navegador"],
    seeAlso: ["cs-mesma-origem", "cs-csrf"],
  },
  {
    id: "cs-criptografia-assimetrica",
    term: "Criptografia assimétrica",
    definition:
      "Usa um par de chaves: a pública pode ser divulgada, a privada fica com o dono. Serve para combinar chaves e assinar. É lenta para muito dado, então costuma proteger uma chave simétrica.",
    topicIds: ["cs-criptografia-aplicada"],
    seeAlso: ["cs-criptografia-simetrica", "cs-certificado-digital", "cs-pos-quantica"],
  },
  {
    id: "cs-criptografia-simetrica",
    term: "Criptografia simétrica",
    definition:
      "A mesma chave cifra e decifra. É rápida e protege grandes volumes; a dificuldade é entregar e guardar a chave. O modo de uso importa tanto quanto o algoritmo: ECB, por exemplo, deixa padrões visíveis.",
    topicIds: ["cs-criptografia-aplicada"],
    seeAlso: ["cs-cifra-autenticada", "cs-criptografia-assimetrica"],
  },
  {
    id: "cs-csirt",
    term: "CSIRT",
    expansion: "Computer Security Incident Response Team",
    definition:
      "Equipe responsável por receber, analisar e responder a incidentes. Precisa de contato conhecido, autoridade para agir e canal alternativo quando a rede principal está comprometida.",
    topicIds: ["cs-resposta-a-incidentes"],
    seeAlso: ["cs-cert-br", "cs-ctir-gov", "cs-soc"],
  },
  {
    id: "cs-csp",
    term: "CSP",
    expansion: "Content Security Policy",
    definition:
      "Cabeçalho que diz ao navegador de onde a página pode carregar e executar conteúdo. Reduz o estrago de um XSS, principalmente com nonce ou hash, mas não substitui a codificação na saída.",
    topicIds: ["cs-xss-csrf-e-navegador"],
    seeAlso: ["cs-xss"],
  },
  {
    id: "cs-csrf",
    term: "CSRF",
    expansion: "Cross-Site Request Forgery",
    definition:
      "Falha em que outro site faz o navegador da vítima enviar uma ação autenticada. Defende-se com token, conferência de origem e `SameSite` no cookie.",
    topicIds: ["cs-xss-csrf-e-navegador"],
    seeAlso: ["cs-xss", "cs-cors", "cs-mesma-origem"],
  },
  {
    id: "cs-ctf",
    term: "CTF",
    expansion: "Capture The Flag",
    definition:
      "Competição ou treino em que se resolvem desafios de segurança para obter um código, a flag. Ensina persistência e técnica; não treina escopo, relatório nem cuidado com produção.",
    topicIds: ["cs-ctfs-e-writeups"],
    seeAlso: ["cs-pentest", "cs-bug-bounty"],
  },
  {
    id: "cs-ctir-gov",
    term: "CTIR Gov",
    expansion: "Centro de Prevenção, Tratamento e Resposta a Incidentes Cibernéticos de Governo",
    definition:
      "Equipe ligada ao Gabinete de Segurança Institucional que coordena a resposta a incidentes nos órgãos do governo federal e publica alertas e recomendações.",
    topicIds: ["cs-defesa-cibernetica-nacional"],
    seeAlso: ["cs-cert-br", "cs-csirt"],
  },
  {
    id: "cs-cve",
    term: "CVE",
    expansion: "Common Vulnerabilities and Exposures",
    definition:
      "Identificador público e único de uma vulnerabilidade conhecida em um produto. Diz de qual falha se fala, não quão grave ela é para você.",
    topicIds: ["cs-vulnerabilidades-cve-e-cvss"],
    seeAlso: ["cs-cwe", "cs-cvss", "cs-epss", "cs-kev"],
  },
  {
    id: "cs-cvss",
    term: "CVSS",
    expansion: "Common Vulnerability Scoring System",
    definition:
      "Padrão do FIRST que descreve a gravidade técnica de uma vulnerabilidade, de 0 a 10. Gravidade não é risco: a nota base não sabe se o sistema está exposto nem o que ele guarda.",
    topicIds: ["cs-vulnerabilidades-cve-e-cvss"],
    seeAlso: ["cs-cve", "cs-epss", "cs-kev", "cs-risco"],
  },
  {
    id: "cs-cwe",
    term: "CWE",
    expansion: "Common Weakness Enumeration",
    definition:
      "Catálogo de tipos de defeito, como injeção de SQL (CWE-89). Um CVE é um caso; o CWE é a classe. Agrupar por CWE mostra o que o time precisa aprender a evitar.",
    topicIds: ["cs-vulnerabilidades-cve-e-cvss"],
    seeAlso: ["cs-cve", "cs-injecao"],
  },
  {
    id: "cs-defesa-em-profundidade",
    term: "Defesa em profundidade",
    definition:
      "Várias camadas de controle que falham por motivos diferentes, para que um erro só não vire desastre. Duas camadas que caem juntas contam como uma.",
    topicIds: ["cs-panorama-da-ciberseguranca"],
    seeAlso: ["cs-segmentacao", "cs-hardening"],
  },
  {
    id: "cs-divulgacao-coordenada",
    term: "Divulgação coordenada",
    definition:
      "Relatar a falha a quem pode corrigi-la, combinar prazo e só publicar depois. Protege os usuários e dá ao fornecedor tempo justo de reação.",
    topicIds: ["cs-bug-bounty-e-divulgacao-responsavel"],
    seeAlso: ["cs-bug-bounty", "cs-safe-harbor", "cs-cve"],
  },
  {
    id: "cs-edr",
    term: "EDR",
    expansion: "Endpoint Detection and Response",
    definition:
      "Agente que registra o comportamento de cada computador, detecta padrão suspeito e permite isolar ou investigar à distância. Precisa de gente para triar e de cobertura completa: a máquina sem agente é o ponto cego.",
    topicIds: ["cs-soc-e-triagem"],
    seeAlso: ["cs-siem"],
  },
  {
    id: "cs-emulacao-de-adversario",
    term: "Emulação de adversário",
    definition:
      "Reproduzir em ambiente autorizado o comportamento documentado de um grupo real, para medir o que a defesa enxerga. O resultado útil é a lista de lacunas, não a invasão em si.",
    topicIds: ["cs-emulacao-de-adversarios"],
    seeAlso: ["cs-red-team", "cs-mitre-attack", "cs-purple-team"],
  },
  {
    id: "cs-engenharia-social",
    term: "Engenharia social",
    definition:
      "Manipular pessoas para obter acesso, dado ou ação, explorando pressa, autoridade ou vontade de ajudar. A defesa combina processo que exige confirmação, barreira técnica e canal fácil para avisar.",
    topicIds: ["cs-engenharia-social-e-phishing"],
    seeAlso: ["cs-phishing"],
  },
  {
    id: "cs-envenenamento-de-contexto",
    term: "Envenenamento de contexto",
    definition:
      "Plantar informação ou instrução na memória, no histórico ou na base de busca de um agente para influenciar sessões futuras. É pior que uma injeção isolada porque persiste: a defesa guarda a origem de cada lembrança, limita quem escreve e permite apagar.",
    topicIds: ["cs-red-team-de-ia", "cs-seguranca-de-ia"],
    seeAlso: ["cs-injecao-de-prompt-indireta", "cs-persistencia"],
  },
  {
    id: "cs-epss",
    term: "EPSS",
    expansion: "Exploit Prediction Scoring System",
    definition:
      "Modelo do FIRST que estima a probabilidade de uma vulnerabilidade ser explorada nos próximos 30 dias. Não mede impacto nem conhece o seu ambiente; ajuda a ordenar a fila de correção.",
    topicIds: ["cs-vulnerabilidades-cve-e-cvss"],
    seeAlso: ["cs-cvss", "cs-kev", "cs-cve"],
  },
  {
    id: "cs-escalacao-de-privilegios",
    term: "Escalação de privilégios",
    definition:
      "Passar de um acesso limitado para um com mais poder, ou para a conta de outra pessoa. Quase sempre nasce de configuração: permissão a mais, segredo esquecido ou serviço mal instalado.",
    topicIds: ["cs-escalacao-de-privilegios"],
    seeAlso: ["cs-suid", "cs-privilegio-minimo"],
  },
  {
    id: "cs-escopo",
    term: "Escopo",
    definition:
      "Lista exata do que pode ser testado, quando, como e por quem, dentro de uma autorização por escrito. O que não está nela está proibido, mesmo que pareça da mesma empresa.",
    topicIds: ["cs-metodologia-de-pentest", "cs-etica-lei-e-autorizacao"],
    seeAlso: ["cs-regras-de-engajamento", "cs-pentest"],
  },
  {
    id: "cs-excesso-de-agencia",
    term: "Excesso de agência",
    definition:
      "Dar a um sistema com IA mais ferramentas, permissão ou autonomia do que a tarefa pede. É o que transforma uma resposta errada em ação errada, e se corrige fora do modelo: menos ferramentas, escopo do próprio usuário e confirmação para o que não se desfaz.",
    topicIds: ["cs-seguranca-de-ia", "cs-red-team-de-ia"],
    seeAlso: ["cs-privilegio-minimo", "cs-owasp-top-10-llm"],
  },
  {
    id: "cs-exploit",
    term: "Exploit",
    definition:
      "Código ou sequência que aproveita uma vulnerabilidade para produzir um efeito não previsto. A existência de exploit público muda a prioridade de correção; usá-lo fora de laboratório ou sem autorização pode ser crime (art. 154-A do Código Penal).",
    topicIds: ["cs-exploracao-em-laboratorio"],
    seeAlso: ["cs-vulnerabilidade", "cs-zero-day"],
  },
  {
    id: "cs-firewall",
    term: "Firewall",
    definition:
      "Controle que permite ou nega comunicação segundo regras. O valor está na política: negar por padrão, nos dois sentidos, e liberar só o que tem motivo e dono.",
    topicIds: ["cs-firewall-segmentacao-e-vpn"],
    seeAlso: ["cs-segmentacao"],
  },
  {
    id: "cs-fuzzing",
    term: "Fuzzing",
    definition:
      "Enviar grande quantidade de entradas geradas automaticamente a um programa para fazê-lo falhar. Com sanitizers e medida de cobertura, encontra defeitos de memória que revisão e teste comum não pegam.",
    topicIds: ["cs-fuzzing-e-pesquisa-de-falhas"],
    seeAlso: ["cs-buffer-overflow", "cs-use-after-free"],
  },
  {
    id: "cs-garak",
    term: "garak",
    definition:
      "Ferramenta aberta, mantida no GitHub da NVIDIA, que envia sondas a um modelo ou aplicação e usa detectores para contar em quantas tentativas ele falhou. Serve de varredura inicial do que é seu; a falha apontada precisa ser confirmada e o silêncio não prova segurança.",
    topicIds: ["cs-red-team-de-ia"],
    seeAlso: ["cs-pyrit", "cs-red-team"],
  },
  {
    id: "cs-hardening",
    term: "Hardening",
    definition:
      "Reduzir o que um sistema oferece a quem ataca: retirar serviço, conta e permissão desnecessários, configurar e atualizar. Só vale se medido antes e depois.",
    topicIds: ["cs-hardening"],
    seeAlso: ["cs-linha-de-base", "cs-superficie-de-ataque"],
  },
  {
    id: "cs-hash",
    term: "Hash",
    definition:
      "Função que resume qualquer dado em um valor de tamanho fixo, sem volta. Serve para conferir integridade; para senha é preciso função lenta e própria, como Argon2id. Não é criptografia: não há chave nem decifração.",
    topicIds: ["cs-criptografia-aplicada"],
    seeAlso: ["cs-cadeia-de-custodia"],
  },
  {
    id: "cs-ics-ot",
    term: "ICS/OT",
    expansion: "Industrial Control Systems / Operational Technology",
    definition:
      "Sistemas que controlam processos físicos, como energia, água e fábrica. A prioridade é a segurança das pessoas e a continuidade; varredura ou reinício banais em escritório podem parar uma planta.",
    topicIds: ["cs-infraestrutura-critica-e-ot"],
    seeAlso: ["cs-segmentacao"],
  },
  {
    id: "cs-idor",
    term: "IDOR",
    expansion: "Insecure Direct Object Reference",
    definition:
      "Acesso a objeto de outra pessoa trocando o identificador na requisição, porque o servidor não confere o dono. Identificador aleatório dificulta, mas não corrige.",
    topicIds: ["cs-autenticacao-e-acesso-na-web"],
    seeAlso: ["cs-bola", "cs-controle-de-acesso"],
  },
  {
    id: "cs-injecao",
    term: "Injeção",
    definition:
      "Classe de falhas em que dado de fora é interpretado como instrução, em SQL, shell, template e outros. A correção é manter instrução e dado separados, com parâmetros, em vez de filtrar caracteres.",
    topicIds: ["cs-injecoes"],
    seeAlso: ["cs-sql-injection", "cs-xss", "cs-prompt-injection"],
  },
  {
    id: "cs-injecao-de-prompt-indireta",
    term: "Injeção de prompt indireta",
    definition:
      "Instrução que chega ao modelo por conteúdo de terceiros, como página, e-mail, documento ou resposta de ferramenta, sem que o usuário a escreva ou veja. O sistema age com a permissão da vítima, por isso a contenção está nas ferramentas e na autorização.",
    topicIds: ["cs-seguranca-de-ia", "cs-red-team-de-ia"],
    seeAlso: ["cs-prompt-injection", "cs-envenenamento-de-contexto", "cs-excesso-de-agencia"],
  },
  {
    id: "cs-inteligencia-de-ameacas",
    term: "Inteligência de ameaças",
    expansion: "CTI",
    definition:
      "Informação analisada sobre adversários, com contexto e grau de confiança, que ajuda alguém a decidir. Lista de endereços sem contexto é dado, não inteligência.",
    topicIds: ["cs-inteligencia-de-ameacas"],
    seeAlso: ["cs-ioc", "cs-ttp", "cs-atribuicao", "cs-tlp"],
  },
  {
    id: "cs-ioc",
    term: "IoC",
    expansion: "Indicator of Compromise",
    definition:
      "Indicador de comprometimento: hash, domínio, endereço ou nome de arquivo ligado a um incidente. É útil e fácil de trocar pelo adversário; comportamento (TTP) dura mais.",
    topicIds: ["cs-inteligencia-de-ameacas", "cs-engenharia-de-deteccao"],
    seeAlso: ["cs-ttp", "cs-yara"],
  },
  {
    id: "cs-jailbreak",
    term: "Jailbreak",
    definition:
      "Em IA, levar o modelo a descumprir as próprias regras de segurança. A OWASP o trata como um tipo de injeção de prompt. Quem opera a aplicação reduz o efeito com filtros e limites, mas parte da correção depende de quem treina o modelo.",
    topicIds: ["cs-seguranca-de-ia", "cs-red-team-de-ia"],
    seeAlso: ["cs-prompt-injection", "cs-red-team"],
  },
  {
    id: "cs-jwt",
    term: "JWT",
    expansion: "JSON Web Token",
    definition:
      "Formato de token com dados assinados. O JWT comum não é cifrado: qualquer um lê o conteúdo. O servidor deve fixar o algoritmo e conferir emissor, público e validade.",
    topicIds: ["cs-autenticacao-e-acesso-na-web", "cs-seguranca-de-apis"],
    seeAlso: ["cs-oauth"],
  },
  {
    id: "cs-kerberos",
    term: "Kerberos",
    definition:
      "Protocolo de autenticação por tíquetes usado em domínios Active Directory. Evita enviar a senha, mas conta de serviço com senha fraca e delegação ampla viram caminhos de ataque.",
    topicIds: ["cs-active-directory", "cs-identidade-e-acesso"],
    seeAlso: ["cs-active-directory"],
  },
  {
    id: "cs-kev",
    term: "KEV",
    expansion: "Known Exploited Vulnerabilities",
    definition:
      "Catálogo da CISA com vulnerabilidades que comprovadamente foram exploradas e têm correção clara. Excelente critério para furar a fila; estar fora dele não significa estar segura.",
    topicIds: ["cs-vulnerabilidades-cve-e-cvss"],
    seeAlso: ["cs-epss", "cs-cvss", "cs-cve"],
  },
  {
    id: "cs-laps",
    term: "LAPS",
    expansion: "Local Administrator Password Solution",
    definition:
      "Recurso do Windows que gera e troca uma senha de administrador local diferente para cada máquina e a guarda com acesso controlado. Impede que uma credencial abra todas as estações.",
    topicIds: ["cs-hardening", "cs-active-directory"],
    seeAlso: ["cs-movimento-lateral", "cs-active-directory"],
  },
  {
    id: "cs-lgpd",
    term: "LGPD",
    expansion: "Lei Geral de Proteção de Dados Pessoais",
    definition:
      "Lei 13.709/2018, que define quando e como dados pessoais podem ser tratados. Exige medidas de segurança e a comunicação à ANPD (Agência Nacional de Proteção de Dados) e aos titulares de incidente com risco ou dano relevante.",
    topicIds: ["cs-etica-lei-e-autorizacao", "cs-governanca-riscos-e-normas"],
    seeAlso: ["cs-vazamento-de-dados"],
  },
  {
    id: "cs-linha-de-base",
    term: "Linha de base",
    expansion: "Baseline",
    definition:
      "Retrato do estado normal de um sistema: serviços, contas, conexões e configuração. Sem ela, não dá para saber se o que você encontrou é invasão ou costume da casa.",
    topicIds: ["cs-hardening", "cs-linux-para-seguranca", "cs-threat-hunting"],
    seeAlso: ["cs-hardening"],
  },
  {
    id: "cs-malware",
    term: "Malware",
    definition:
      "Programa feito para causar dano ou agir contra o dono do sistema, como ransomware, ladrão de senha e espião. Classifica-se melhor pelo comportamento do que pelo nome dado por cada antivírus.",
    topicIds: ["cs-analise-de-malware"],
    seeAlso: ["cs-ransomware", "cs-yara"],
  },
  {
    id: "cs-marcador-canario",
    term: "Marcador canário",
    expansion: "Canary token",
    definition:
      "Dado falso e único, plantado onde ninguém deveria chegar. Se ele aparece numa resposta, num log ou fora da rede, houve vazamento, e dá para provar isso sem usar dado real. Não confundir com o canário de pilha, que protege memória.",
    topicIds: ["cs-red-team-de-ia", "cs-seguranca-de-ia"],
    seeAlso: ["cs-canario-de-pilha", "cs-vazamento-de-dados"],
  },
  {
    id: "cs-mesma-origem",
    term: "Mesma origem",
    expansion: "Same-Origin Policy",
    definition:
      "Regra do navegador que impede uma página de ler dados de outra origem, definida por esquema, host e porta. Ela limita a leitura, não o envio, e por isso o CSRF existe.",
    topicIds: ["cs-como-a-web-funciona"],
    seeAlso: ["cs-cors", "cs-csrf"],
  },
  {
    id: "cs-mitre-atlas",
    term: "MITRE ATLAS",
    expansion: "Adversarial Threat Landscape for AI Systems",
    definition:
      "Base pública de táticas, técnicas, mitigações e casos reais de ataques a sistemas de IA, no estilo do ATT&CK. Ajuda a montar o modelo de ameaça e a dar nome comum ao achado; nomes e ids são revistos com frequência, então anote a versão.",
    topicIds: ["cs-red-team-de-ia", "cs-seguranca-de-ia"],
    seeAlso: ["cs-mitre-attack", "cs-modelagem-de-ameacas"],
  },
  {
    id: "cs-mitre-attack",
    term: "MITRE ATT&CK",
    definition:
      "Base pública de táticas (o objetivo) e técnicas (o como) observadas em ataques reais, com mitigação e detecção. Boa para falar a mesma língua e medir cobertura; não é lista de tarefas a completar.",
    topicIds: ["cs-engenharia-de-deteccao", "cs-emulacao-de-adversarios"],
    seeAlso: ["cs-ttp", "cs-emulacao-de-adversario", "cs-sigma"],
  },
  {
    id: "cs-modelagem-de-ameacas",
    term: "Modelagem de ameaças",
    definition:
      "Análise do desenho de um sistema para achar o que pode dar errado antes de construir. Começa por um diagrama com fronteiras de confiança e termina em requisito, teste e alerta.",
    topicIds: ["cs-modelagem-de-ameacas"],
    seeAlso: ["cs-stride"],
  },
  {
    id: "cs-movimento-lateral",
    term: "Movimento lateral",
    definition:
      "Passagem do invasor de uma máquina a outra dentro da rede, em geral com credencial válida. Segmentação, senha local única por máquina e alerta de logon incomum são as respostas mais eficazes.",
    topicIds: ["cs-movimento-lateral-e-persistencia", "cs-active-directory"],
    seeAlso: ["cs-laps", "cs-segmentacao", "cs-persistencia"],
  },
  {
    id: "cs-nonce",
    term: "Nonce",
    expansion: "Number used once",
    definition:
      "Valor que não pode se repetir com a mesma chave ou na mesma resposta. Em AES-GCM, repetir o nonce quebra sigilo e integridade; em CSP, ele autoriza um script específico daquela página.",
    topicIds: ["cs-criptografia-aplicada", "cs-xss-csrf-e-navegador"],
    seeAlso: ["cs-cifra-autenticada", "cs-csp"],
  },
  {
    id: "cs-oauth",
    term: "OAuth 2.0",
    definition:
      "Padrão que dá a um aplicativo acesso limitado a um recurso, sem entregar a senha. É autorização; para provar quem é o usuário, usa-se o OpenID Connect por cima.",
    topicIds: ["cs-identidade-e-acesso", "cs-seguranca-de-apis"],
    seeAlso: ["cs-jwt", "cs-controle-de-acesso"],
  },
  {
    id: "cs-osint",
    term: "OSINT",
    expansion: "Open Source Intelligence",
    definition:
      "Coleta e análise de informação de fontes públicas, com finalidade definida. Dado público também pode ser dado pessoal, então valem necessidade, proteção e descarte.",
    topicIds: ["cs-osint-e-reconhecimento"],
    seeAlso: ["cs-superficie-de-ataque", "cs-lgpd"],
  },
  {
    id: "cs-owasp-top-10",
    term: "OWASP Top 10",
    definition:
      "Documento de conscientização com as categorias de risco mais críticas em aplicações web, revisto periodicamente. Não é roteiro de teste nem requisito: para isso existem o WSTG e o ASVS.",
    topicIds: ["cs-owasp-top-10"],
    seeAlso: ["cs-injecao", "cs-controle-de-acesso"],
  },
  {
    id: "cs-owasp-top-10-agentes",
    term: "OWASP Top 10 para aplicações agênticas",
    definition:
      "Lista da OWASP com os riscos de agentes que planejam e usam ferramentas, numerados de ASI01 a ASI10: objetivo sequestrado, ferramenta mal usada, abuso de identidade, memória envenenada, falha em cascata e outros. Complementa a lista para LLM, não a substitui.",
    topicIds: ["cs-red-team-de-ia"],
    seeAlso: ["cs-owasp-top-10-llm", "cs-envenenamento-de-contexto"],
  },
  {
    id: "cs-owasp-top-10-llm",
    term: "OWASP Top 10 para LLM",
    definition:
      "Lista da OWASP com os riscos de aplicações que usam modelos de linguagem, de LLM01 a LLM10, com a injeção de prompt em primeiro lugar. A ordem e os números mudam entre edições, então o relatório cita a edição. Orienta o plano de teste, mas não é o plano.",
    topicIds: ["cs-seguranca-de-ia", "cs-red-team-de-ia"],
    seeAlso: ["cs-owasp-top-10", "cs-owasp-top-10-agentes", "cs-excesso-de-agencia"],
  },
  {
    id: "cs-passkey",
    term: "Passkey",
    definition:
      "Credencial FIDO2 com par de chaves ligado ao endereço do site, usada no lugar da senha. Resiste a phishing porque o navegador não a oferece a um site falso; a recuperação de conta precisa ser igualmente forte.",
    topicIds: ["cs-identidade-e-acesso"],
    seeAlso: ["cs-autenticacao-multifator", "cs-phishing"],
  },
  {
    id: "cs-pentest",
    term: "Pentest",
    definition:
      "Teste de invasão autorizado, com escopo e prazo, que busca o máximo de falhas exploráveis e entrega evidência e correção. Difere da varredura, que é automática, e do red team, que persegue um objetivo.",
    topicIds: ["cs-metodologia-de-pentest"],
    seeAlso: ["cs-escopo", "cs-regras-de-engajamento", "cs-red-team"],
  },
  {
    id: "cs-persistencia",
    term: "Persistência",
    definition:
      "O que o invasor deixa para voltar depois de reinício ou troca de senha: conta, tarefa agendada, serviço, chave. Detecta-se comparando com a linha de base e vigiando a criação desses itens.",
    topicIds: ["cs-movimento-lateral-e-persistencia"],
    seeAlso: ["cs-linha-de-base", "cs-c2"],
  },
  {
    id: "cs-phishing",
    term: "Phishing",
    definition:
      "Mensagem que se passa por alguém confiável para obter credencial, dinheiro ou execução de arquivo. A melhor defesa junta filtro, autenticação resistente, confirmação por outro canal e aviso rápido sem punição.",
    topicIds: ["cs-engenharia-social-e-phishing"],
    seeAlso: ["cs-engenharia-social", "cs-passkey", "cs-autenticacao-multifator"],
  },
  {
    id: "cs-pos-quantica",
    term: "Pós-quântica",
    expansion: "PQC",
    definition:
      "Criptografia feita para resistir a computadores quânticos. O NIST padronizou ML-KEM (FIPS 203), ML-DSA (FIPS 204) e SLH-DSA (FIPS 205). Dado que precisa de sigilo por décadas é o motivo para começar pelo inventário já.",
    topicIds: ["cs-criptoanalise-e-pos-quantica"],
    seeAlso: ["cs-criptografia-assimetrica"],
  },
  {
    id: "cs-privilegio-minimo",
    term: "Privilégio mínimo",
    definition:
      "Dar a cada pessoa, conta e programa apenas o acesso necessário, pelo tempo necessário. Não impede a primeira falha, mas define o tamanho do prejuízo.",
    topicIds: ["cs-identidade-e-acesso", "cs-hardening"],
    seeAlso: ["cs-controle-de-acesso", "cs-confianca-zero"],
  },
  {
    id: "cs-prompt-injection",
    term: "Prompt injection",
    definition:
      "Instrução escondida em texto que um modelo de linguagem lê, para desviá-lo do que foi pedido. Não há correção definitiva: limite permissões, separe dados de instruções e exija aprovação humana para ação sensível.",
    topicIds: ["cs-seguranca-de-ia", "cs-red-team-de-ia"],
    seeAlso: ["cs-injecao-de-prompt-indireta", "cs-injecao", "cs-privilegio-minimo"],
  },
  {
    id: "cs-purple-team",
    term: "Purple team",
    definition:
      "Trabalho conjunto de ataque e defesa: executa-se uma técnica, confere-se o que foi detectado e corrige-se na hora. É um jeito de trabalhar, não necessariamente um time separado.",
    topicIds: ["cs-purple-team"],
    seeAlso: ["cs-red-team", "cs-blue-team", "cs-emulacao-de-adversario"],
  },
  {
    id: "cs-pyrit",
    term: "PyRIT",
    expansion: "Python Risk Identification Tool",
    definition:
      "Ferramenta aberta da Microsoft para red team de IA: combina alvos, conversores de texto, avaliadores e conversas de vários turnos, por comando ou em Python. É útil para repetir o mesmo plano muitas vezes contra um sistema seu e guardar cada resultado.",
    topicIds: ["cs-red-team-de-ia"],
    seeAlso: ["cs-garak", "cs-red-team"],
  },
  {
    id: "cs-ransomware",
    term: "Ransomware",
    definition:
      "Malware que cifra ou ameaça publicar dados para cobrar resgate. Cópia de segurança isolada e testada, segmentação e resposta rápida valem mais que negociar; pagar não garante recuperação.",
    topicIds: ["cs-resposta-a-incidentes", "cs-analise-de-malware"],
    seeAlso: ["cs-malware", "cs-vazamento-de-dados", "cs-segmentacao"],
  },
  {
    id: "cs-red-team",
    term: "Red team",
    definition:
      "Time que simula um adversário, com autorização e objetivo definido, para testar prevenção, detecção e resposta. Faz sentido onde já existe defesa para medir.",
    topicIds: ["cs-operacoes-de-red-team", "cs-panorama-da-ciberseguranca"],
    seeAlso: ["cs-blue-team", "cs-purple-team", "cs-pentest"],
  },
  {
    id: "cs-regras-de-engajamento",
    term: "Regras de engajamento",
    expansion: "RoE",
    definition:
      "Documento que define como um teste autorizado acontece: alvos, janela, técnicas proibidas, contatos, tratamento de dados e critério de parada. Protege quem testa, quem contrata e terceiros.",
    topicIds: ["cs-metodologia-de-pentest", "cs-operacoes-de-red-team"],
    seeAlso: ["cs-escopo", "cs-pentest"],
  },
  {
    id: "cs-risco",
    term: "Risco",
    definition:
      "Combinação da chance de algo ruim acontecer com o tamanho do prejuízo. Uma falha grave em sistema isolado pode ser risco baixo; uma falha média em sistema exposto e vital pode ser alto.",
    topicIds: ["cs-panorama-da-ciberseguranca", "cs-governanca-riscos-e-normas"],
    seeAlso: ["cs-vulnerabilidade", "cs-cvss"],
  },
  {
    id: "cs-safe-harbor",
    term: "Safe harbor",
    definition:
      "Compromisso escrito de uma organização de não agir contra quem pesquisa falhas dentro da política publicada. Vale só no escopo, não obriga terceiros e não altera a lei.",
    topicIds: ["cs-bug-bounty-e-divulgacao-responsavel"],
    seeAlso: ["cs-bug-bounty", "cs-divulgacao-coordenada"],
  },
  {
    id: "cs-sast",
    term: "SAST e DAST",
    expansion: "Static / Dynamic Application Security Testing",
    definition:
      "SAST lê o código sem executar; DAST testa a aplicação rodando. O primeiro mostra a linha, com mais alarme falso; o segundo mostra o efeito, sem dizer a causa. Nenhum dos dois entende regra de negócio.",
    topicIds: ["cs-revisao-de-codigo-e-devsecops"],
    seeAlso: ["cs-sbom"],
  },
  {
    id: "cs-sbom",
    term: "SBOM",
    expansion: "Software Bill of Materials",
    definition:
      "Lista de componentes de um software, com versões e origem. Quando sai uma falha grave numa biblioteca, permite responder em minutos onde ela está.",
    topicIds: ["cs-cadeia-de-suprimentos", "cs-revisao-de-codigo-e-devsecops"],
    seeAlso: ["cs-sast", "cs-cve"],
  },
  {
    id: "cs-segmentacao",
    term: "Segmentação",
    definition:
      "Dividir a rede em zonas com regra entre elas, para que o comprometimento de uma não alcance as outras. VLAN sem filtro no meio não é segmentação.",
    topicIds: ["cs-firewall-segmentacao-e-vpn"],
    seeAlso: ["cs-firewall", "cs-movimento-lateral", "cs-confianca-zero"],
  },
  {
    id: "cs-siem",
    term: "SIEM",
    expansion: "Security Information and Event Management",
    definition:
      "Sistema que reúne logs de várias origens, normaliza, correlaciona e gera alertas. Sem regra testada e gente para triar, vira só um depósito caro de logs.",
    topicIds: ["cs-logs-e-siem"],
    seeAlso: ["cs-soc", "cs-sigma"],
  },
  {
    id: "cs-sigma",
    term: "Sigma",
    definition:
      "Formato aberto de regra de detecção em YAML, independente do fornecedor, convertido para a consulta de cada SIEM. Boa regra traz teste, falso positivo conhecido e técnica do ATT&CK.",
    topicIds: ["cs-engenharia-de-deteccao"],
    seeAlso: ["cs-siem", "cs-yara", "cs-mitre-attack"],
  },
  {
    id: "cs-soc",
    term: "SOC",
    expansion: "Security Operations Center",
    definition:
      "Centro que monitora, tria e encaminha alertas de segurança. O trabalho central é decidir com evidência o que é ruído e o que é incidente, e registrar o porquê.",
    topicIds: ["cs-soc-e-triagem"],
    seeAlso: ["cs-siem", "cs-csirt", "cs-blue-team"],
  },
  {
    id: "cs-sql-injection",
    term: "SQL injection",
    definition:
      "Injeção em que texto do usuário altera a estrutura de uma consulta ao banco. Resolve-se com consulta parametrizada; nome de coluna ou de tabela pede lista permitida.",
    topicIds: ["cs-injecoes"],
    seeAlso: ["cs-injecao"],
  },
  {
    id: "cs-ssrf",
    term: "SSRF",
    expansion: "Server-Side Request Forgery",
    definition:
      "Falha em que o servidor é levado a buscar um endereço escolhido pelo atacante, alcançando rede interna ou metadados da nuvem. Lista de destinos permitidos e isolamento de rede são a base da defesa.",
    topicIds: ["cs-ssrf-desserializacao-e-logica"],
    seeAlso: ["cs-injecao", "cs-segmentacao"],
  },
  {
    id: "cs-stride",
    term: "STRIDE",
    definition:
      "Lista de seis tipos de ameaça para percorrer um diagrama: falsificar identidade, adulterar, negar autoria, vazar informação, negar serviço e elevar privilégio.",
    topicIds: ["cs-modelagem-de-ameacas"],
    seeAlso: ["cs-modelagem-de-ameacas"],
  },
  {
    id: "cs-suid",
    term: "SUID",
    expansion: "Set User ID",
    definition:
      "Permissão do Linux que faz um programa rodar com o poder do dono do arquivo, e não de quem o executa. Necessária em poucos programas do sistema; qualquer outra merece explicação.",
    topicIds: ["cs-linux-para-seguranca", "cs-escalacao-de-privilegios"],
    seeAlso: ["cs-escalacao-de-privilegios"],
  },
  {
    id: "cs-superficie-de-ataque",
    term: "Superfície de ataque",
    definition:
      "Tudo o que alguém de fora consegue tocar: serviços, contas, APIs, pessoas e fornecedores. Diminuí-la costuma proteger mais que acrescentar ferramenta.",
    topicIds: ["cs-panorama-da-ciberseguranca", "cs-hardening"],
    seeAlso: ["cs-hardening", "cs-osint"],
  },
  {
    id: "cs-threat-hunting",
    term: "Threat hunting",
    definition:
      "Busca ativa, guiada por hipótese, de atividade que nenhum alerta apontou. Mesmo sem achar invasor, deve terminar em algo: regra nova, lacuna de log ou correção.",
    topicIds: ["cs-threat-hunting"],
    seeAlso: ["cs-ttp", "cs-linha-de-base"],
  },
  {
    id: "cs-tlp",
    term: "TLP",
    expansion: "Traffic Light Protocol",
    definition:
      "Rótulos do FIRST que dizem até onde uma informação pode circular: RED, AMBER, GREEN e CLEAR, com a variação AMBER+STRICT. Respeitar o rótulo é condição para continuar recebendo.",
    topicIds: ["cs-inteligencia-de-ameacas"],
    seeAlso: ["cs-inteligencia-de-ameacas", "cs-ioc"],
  },
  {
    id: "cs-tls",
    term: "TLS",
    expansion: "Transport Layer Security",
    definition:
      "Protocolo que cifra e autentica a comunicação, usado no HTTPS. Protege o caminho, não as pontas: o site pode ser malicioso e ter TLS válido.",
    topicIds: ["cs-criptografia-aplicada", "cs-redes-tcp-ip"],
    seeAlso: ["cs-certificado-digital", "cs-cifra-autenticada"],
  },
  {
    id: "cs-ttp",
    term: "TTP",
    expansion: "Tactics, Techniques and Procedures",
    definition:
      "O comportamento de um adversário: o que busca, como faz e com que detalhes. Mudar comportamento custa caro, então detecção baseada em TTP dura mais que lista de endereços.",
    topicIds: ["cs-inteligencia-de-ameacas", "cs-emulacao-de-adversarios"],
    seeAlso: ["cs-mitre-attack", "cs-ioc", "cs-apt"],
  },
  {
    id: "cs-use-after-free",
    term: "Use-after-free",
    definition:
      "Usar memória que já foi liberada e pode pertencer a outra coisa. Leva a travamento ou a controle do programa. Evita-se com dono claro da memória, sanitizers nos testes e linguagens com segurança de memória.",
    topicIds: ["cs-corrupcao-de-memoria-e-mitigacoes", "cs-c-memoria-e-arquitetura"],
    seeAlso: ["cs-buffer-overflow", "cs-fuzzing"],
  },
  {
    id: "cs-vazamento-de-dados",
    term: "Vazamento de dados",
    definition:
      "Exposição de informação a quem não deveria vê-la, por invasão, erro ou descuido. Havendo dado pessoal e risco relevante, a LGPD exige comunicar a ANPD e os titulares.",
    topicIds: ["cs-resposta-a-incidentes", "cs-governanca-riscos-e-normas"],
    seeAlso: ["cs-lgpd"],
  },
  {
    id: "cs-vulnerabilidade",
    term: "Vulnerabilidade",
    definition:
      "Fraqueza em sistema, configuração ou processo que pode ser aproveitada para causar dano. Só vira risco quando há ameaça capaz e algo de valor em jogo.",
    topicIds: ["cs-panorama-da-ciberseguranca", "cs-vulnerabilidades-cve-e-cvss"],
    seeAlso: ["cs-risco", "cs-cve", "cs-exploit"],
  },
  {
    id: "cs-xss",
    term: "XSS",
    expansion: "Cross-Site Scripting",
    definition:
      "Injeção em que texto de um usuário é executado como código no navegador de outro. Evita-se codificando na saída conforme o contexto; CSP é a segunda camada.",
    topicIds: ["cs-xss-csrf-e-navegador"],
    seeAlso: ["cs-csp", "cs-injecao", "cs-csrf"],
  },
  {
    id: "cs-yara",
    term: "YARA",
    definition:
      "Linguagem de regras para reconhecer arquivos por texto, bytes e estrutura, muito usada em malware. Regra ampla demais acusa programa legítimo: teste contra um conjunto de arquivos limpos.",
    topicIds: ["cs-engenharia-de-deteccao", "cs-analise-de-malware"],
    seeAlso: ["cs-sigma", "cs-malware", "cs-ioc"],
  },
  {
    id: "cs-zero-day",
    term: "Zero-day",
    definition:
      "Vulnerabilidade explorada ou conhecida antes de existir correção. Raramente é a causa do incidente comum; contra ela contam segmentação, privilégio mínimo e detecção por comportamento.",
    topicIds: ["cs-fuzzing-e-pesquisa-de-falhas", "cs-apts-e-operacoes-de-estado"],
    seeAlso: ["cs-exploit", "cs-defesa-em-profundidade"],
  },
];
