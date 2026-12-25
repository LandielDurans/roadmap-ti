import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const CS_FASE_04: Topic[] = [
  defineTopic("cs-owasp-top-10", {
    summary:
      "O que o OWASP Top 10 é e não é, as categorias da edição vigente e um roteiro de teste web que cobre a aplicação inteira, sem depender de palpite.",
    why: "O Top 10 virou senha de entrevista e cláusula de contrato, mas pouca gente lembra que ele é um documento de conscientização, não uma lista de teste. Quem testa só dez itens deixa buraco. O caminho é usar o Top 10 para conversar, o WSTG para testar e o ASVS para exigir. Com os três, dá para dizer o que foi coberto e o que não foi.",
    subtopics: [
      {
        id: "cs-owasp-top-10--o-que-e-o-top-10",
        text: "O que é: consenso sobre os riscos mais críticos em aplicações web, revisto a cada poucos anos com dados e pesquisa da comunidade. Categoria não é falha única: agrupa vários CWEs",
      },
      {
        id: "cs-owasp-top-10--acesso-e-configuracao",
        text: "As categorias de 2025, parte 1: A01 Broken Access Control (que passou a incluir SSRF), A02 Security Misconfiguration e A03 Software Supply Chain Failures, sobre dependências e construção do software",
      },
      {
        id: "cs-owasp-top-10--cripto-injecao-e-desenho",
        text: "Parte 2: A04 Cryptographic Failures, A05 Injection (que inclui XSS) e A06 Insecure Design. Desenho inseguro não se corrige com biblioteca melhor",
      },
      {
        id: "cs-owasp-top-10--autenticacao-integridade-log-e-excecao",
        text: "Parte 3: A07 Authentication Failures, A08 Software or Data Integrity Failures, A09 Security Logging and Alerting Failures e A10 Mishandling of Exceptional Conditions",
      },
      {
        id: "cs-owasp-top-10--wstg-como-roteiro",
        text: "WSTG como roteiro de teste: informação, configuração, identidade, autenticação, autorização, sessão, entrada, erro, criptografia, lógica de negócio, cliente e API",
      },
      {
        id: "cs-owasp-top-10--asvs-como-requisito",
        text: "ASVS como requisito: três níveis de exigência e itens que podem ser verificados. Serve para escrever critério de aceite e para contratar teste",
      },
      {
        id: "cs-owasp-top-10--mapear-antes-de-testar",
        text: "Mapear antes de testar: papéis, funções, entradas, fluxos e dados sensíveis. Sem mapa, o teste cobre a tela inicial e esquece a rota que ninguém linka",
      },
      {
        id: "cs-owasp-top-10--ferramenta-e-olho-humano",
        text: "Scanner acha cabeçalho, versão e injeção simples; quase não acha controle de acesso nem lógica. Combinar os dois e registrar o que ficou de fora",
      },
    ],
    tools: [
      "Burp Suite Community ou ZAP",
      "OWASP Juice Shop e WebGoat",
      "Planilha de cobertura com itens do WSTG",
      "ASVS em formato CSV",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP Top 10: edição de 2025",
        url: "https://top10.owasp.org/2025/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP Top 10: página do projeto",
        url: "https://owasp.org/projects/top-ten",
        free: true,
        lang: "en",
        note: "Confira aqui qual é a edição vigente.",
      },
      {
        kind: "documentacao",
        title: "OWASP WSTG: guia de teste, versão estável",
        url: "https://wstg.owasp.org/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "OWASP ASVS: padrão de verificação",
        url: "https://asvs.owasp.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PortSwigger Academy: todos os assuntos",
        url: "https://portswigger.net/web-security/all-topics",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Muita resposta de IA mistura edições do Top 10. Diga qual edição quer, cole a lista oficial e peça a ligação entre um achado e a categoria, com o CWE. Use-a para montar a planilha de cobertura e para lembrar o que falta testar, nunca para declarar a aplicação segura.",
      prompt:
        'Monte comigo um plano de teste para uma aplicação web de laboratório ou autorizada por escrito: [nome e onde roda].\n\nPapéis: [visitante, usuário, administrador]. Funções: [lista]. Dados sensíveis: [lista]. Tecnologia: [o que sei]. Tempo: [horas].\nCategorias da edição vigente do OWASP Top 10, copiadas do site oficial:\n```text\n[cole aqui]\n```\n\nTarefa:\n1. Faça uma matriz de função x papel x dado e marque onde o controle de acesso mais importa.\n2. Crie a planilha de cobertura: item, referência no WSTG, função alvo, o que observar, resultado, evidência.\n3. Ordene por risco para caber no tempo e diga claramente o que ficará sem teste.\n4. Para cada item, indique se ferramenta resolve ou se exige análise manual, e por quê.\n5. Para cada categoria do Top 10, diga que log ou alerta a aplicação deveria produzir.\nRegras: não escreva payload. Não invente número de seção: se não tiver certeza da referência, escreva "conferir no WSTG".',
    },
    challenge:
      "Instale a OWASP Juice Shop no laboratório e faça o mapa: papéis, funções, entradas e dados. Monte uma planilha com ao menos 25 itens do WSTG, teste em até seis horas e marque cada um como testado, não se aplica ou sem tempo. Entregue a planilha, três achados com evidência, CWE, categoria do Top 10 e correção, e uma nota de cobertura de meia página dizendo o que você não olhou. Compare com o relatório automático do ZAP e liste o que só você achou e o que só ele achou.",
    mastery: [
      'Explica por que "passou no Top 10" não significa que a aplicação foi testada.',
      "Classifica um achado na categoria e no CWE certos.",
      "Usa o WSTG como roteiro e registra a cobertura.",
      "Diz o que o scanner não encontra e testa isso à mão.",
    ],
    selfCheck: [
      {
        question: 'Um contrato pede "aplicação aderente ao OWASP Top 10". Qual o problema?',
        answer:
          "O Top 10 não tem requisitos que se possam verificar: é um documento de conscientização. Melhor pedir um nível do ASVS e um teste baseado no WSTG, com planilha de cobertura. Aí as duas partes sabem o que foi exigido e o que foi conferido.",
      },
      {
        question: "Onde o XSS e a SSRF se encaixam na edição de 2025?",
        answer:
          "XSS está em A05 Injection, porque é dado interpretado como código pelo navegador. SSRF, que tinha categoria própria em 2021, foi incorporada em A01 Broken Access Control. Citar a edição evita confusão, pois a numeração muda.",
      },
    ],
  }),

  defineTopic("cs-injecoes", {
    summary:
      "Por que dado vira comando em SQL, no shell e em templates, como achar isso no código e em laboratório, e como fechar a classe inteira em vez de um campo.",
    why: "Injeção acontece quando o programa monta uma instrução colando texto de fora. O interpretador não sabe onde acaba a instrução e começa o dado. O resultado vai de lista vazada a controle do servidor. A boa notícia é que a correção é conhecida e barata: manter instrução e dado separados. Quem entende a causa corrige a classe inteira, e não só o campo que apareceu no relatório.",
    subtopics: [
      {
        id: "cs-injecoes--a-causa-comum",
        text: "A causa comum: dado e instrução no mesmo texto. Vale para SQL, NoSQL, LDAP, shell, template, XPath e até para prompt de modelo de linguagem",
      },
      {
        id: "cs-injecoes--sql-injection",
        text: "Injeção de SQL (CWE-89): resposta visível, por erro e às cegas, por diferença de conteúdo ou de tempo. O que cada uma revela e por que esconder o erro não resolve",
      },
      {
        id: "cs-injecoes--consulta-parametrizada",
        text: "Consulta parametrizada: o banco recebe a estrutura antes e o valor depois. Nome de coluna e direção de ordenação não aceitam parâmetro, então pedem lista permitida",
      },
      {
        id: "cs-injecoes--orm-nao-e-magica",
        text: "ORM não é mágica: consulta crua, trecho concatenado e filtro montado com texto trazem a falha de volta. Procurar essas portas na revisão",
      },
      {
        id: "cs-injecoes--injecao-de-comando",
        text: "Injeção de comando (CWE-78): evitar o shell, usar a biblioteca da linguagem ou passar lista de argumentos. Escapar caractere na mão falha cedo ou tarde",
      },
      {
        id: "cs-injecoes--injecao-de-template",
        text: "Injeção de template no servidor (CWE-1336): texto do usuário usado como modelo, e não como valor. Nunca compilar modelo vindo de fora; se for requisito, motor sem lógica e isolado",
      },
      {
        id: "cs-injecoes--limitar-o-dano",
        text: "Limitar o dano: conta de banco com permissão mínima, processo sem privilégio e saída de rede filtrada. Não corrige, mas decide o tamanho do incidente",
      },
      {
        id: "cs-injecoes--achar-e-detectar",
        text: "Achar e detectar: no código, seguir da entrada até o interpretador; em execução, erro de sintaxe no log do banco, consulta fora do padrão e processo filho inesperado no servidor web",
      },
    ],
    tools: [
      "Laboratórios de injeção da PortSwigger Academy",
      "OWASP Juice Shop e DVWA",
      "Semgrep ou CodeQL para achar o padrão no código",
      "Log de consultas do PostgreSQL em laboratório",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP: prevenção de injeção de SQL",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PortSwigger Academy: injeção de SQL",
        url: "https://portswigger.net/web-security/sql-injection",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PortSwigger Academy: injeção de comando",
        url: "https://portswigger.net/web-security/os-command-injection",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PortSwigger Academy: injeção de template",
        url: "https://portswigger.net/web-security/server-side-template-injection",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CWE-89: definição, exemplos e mitigação",
        url: "https://cwe.mitre.org/data/definitions/89.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        'Use a IA para seguir o dado da entrada ao interpretador e para sugerir a correção e o teste. Ela tende a declarar seguro qualquer código com ORM e a propor "limpar" a entrada em vez de separar dado e instrução. Exija a linha exata em que a separação acontece.',
      prompt:
        "Revise este código em busca de injeção. É meu, de laboratório ou estou autorizado a revisá-lo. Quero achar a causa e corrigir.\n\nLinguagem, framework e biblioteca de banco: [versões]. De onde vem cada entrada: [parâmetro, cabeçalho, arquivo, banco].\n```text\n[cole o código]\n```\n\nTarefa:\n1. Trace cada entrada até o ponto em que ela é interpretada (SQL, shell, template, outro). Mostre o caminho por linha.\n2. Em cada ponto, diga se dado e instrução estão separados. Se sim, cite a linha que garante. Se não, explique a consequência em uma frase, sem escrever o ataque.\n3. Corrija com a construção nativa da biblioteca. Para nome de coluna ou de tabela, use lista permitida.\n4. Escreva um teste automatizado: um valor com caractere especial deve ser tratado como dado comum, e o resultado precisa ser o esperado.\n5. Diga que outro ponto do sistema merece a mesma busca e um padrão de busca para o repositório.\nRegras: filtrar palavra proibida não conta como correção. Se o trecho não mostra a origem do dado, pergunte.",
    },
    challenge:
      "Resolva ao menos seis laboratórios de injeção da PortSwigger Academy, cobrindo SQL, comando e template. Depois escreva uma aplicação mínima com três pontos vulneráveis no seu laboratório, um de cada tipo, confirme cada falha localmente e corrija. Entregue o código antes e depois, um teste que falha antes e passa depois para cada ponto, uma regra de análise estática que encontra o padrão no repositório e o trecho de log que denunciaria a tentativa. Não publique passo a passo contra nenhum sistema real.",
    mastery: [
      "Explica a causa da injeção sem falar em caractere proibido.",
      "Corrige com parâmetro ou lista permitida e prova com teste.",
      "Acha no código os pontos em que o ORM não protege.",
      "Mostra o rastro da tentativa no log do banco ou do servidor.",
    ],
    selfCheck: [
      {
        question: "Validar a entrada resolve injeção de SQL?",
        answer:
          "Ajuda, mas não é a correção. Um nome legítimo pode ter apóstrofo, e uma lista de proibições sempre esquece um caso. O que resolve é a consulta parametrizada, em que o valor nunca é lido como parte da instrução. A validação fica como segunda camada e para garantir qualidade do dado.",
      },
      {
        question:
          "A tela precisa ordenar por uma coluna escolhida pelo usuário. Como fazer sem abrir injeção?",
        answer:
          "Nome de coluna não pode ser parâmetro. Receba um código simples, como `preco` ou `data`, procure numa lista permitida dentro do servidor e use o nome que está no seu código. O texto do usuário nunca entra na consulta.",
      },
      {
        question: "A conta do banco usada pelo site só tem leitura. A injeção deixa de importar?",
        answer:
          "Não. O invasor ainda pode ler tudo o que essa conta lê, o que costuma incluir dados pessoais. A permissão mínima evita alteração e reduz o alcance, então vale a pena, mas a falha continua precisando de correção.",
      },
    ],
  }),

  defineTopic("cs-xss-csrf-e-navegador", {
    summary:
      "Como o navegador é usado contra o usuário (XSS, CSRF, clickjacking) e quais defesas funcionam: codificar na saída, política de conteúdo, cookies e token.",
    why: "O navegador confia no que o site entrega. Se o site devolve texto de um usuário como se fosse código, o invasor passa a agir com a sessão da vítima: lê, altera, compra. São falhas comuns porque aparecem na borda entre servidor, template e JavaScript, onde cada time acha que o outro tratou. As defesas existem, mas só funcionam combinadas e na camada certa.",
    subtopics: [
      {
        id: "cs-xss-csrf-e-navegador--tres-formas-de-xss",
        text: "XSS (CWE-79) refletido, armazenado e no DOM: onde o texto entra, onde é escrito e por que o do DOM pode nunca passar pelo servidor",
      },
      {
        id: "cs-xss-csrf-e-navegador--codificar-por-contexto",
        text: "Codificar na saída, por contexto: corpo HTML, atributo, URL, JavaScript e CSS pedem tratamentos diferentes. O template que escapa por padrão resolve a maior parte",
      },
      {
        id: "cs-xss-csrf-e-navegador--pontos-perigosos",
        text: "Pontos perigosos: `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `eval` e URL de link vinda do usuário. Se HTML é requisito, sanear com biblioteca mantida e testada",
      },
      {
        id: "cs-xss-csrf-e-navegador--politica-de-conteudo",
        text: "Content Security Policy: segunda camada. Prefira nonce ou hash a lista de domínios, comece em modo de relatório e evite `unsafe-inline`. Trusted Types fecha pontos do DOM",
      },
      {
        id: "cs-xss-csrf-e-navegador--csrf",
        text: "CSRF: outro site faz o navegador enviar uma ação com o cookie da vítima. Defesa: token por sessão ou requisição, conferir `Origin` e `Sec-Fetch-Site`, e `SameSite` como reforço",
      },
      {
        id: "cs-xss-csrf-e-navegador--cors-mal-configurado",
        text: "CORS mal configurado: devolver qualquer origem junto com credenciais permite leitura por site alheio. CORS não protege contra CSRF: controla quem lê a resposta",
      },
      {
        id: "cs-xss-csrf-e-navegador--clickjacking-e-mensagens",
        text: "Clickjacking e mensagens entre janelas: `frame-ancestors` controla quem pode embutir a página; `postMessage` exige conferir a origem de quem envia",
      },
      {
        id: "cs-xss-csrf-e-navegador--detectar-e-responder",
        text: "Detectar e responder: relatórios da CSP, conteúdo suspeito gravado, sessão usada de dois lugares. Ao corrigir XSS armazenado, limpar também o que já está no banco",
      },
    ],
    tools: [
      "Laboratórios de XSS e CSRF da PortSwigger Academy",
      "Ferramentas do navegador, com o painel de segurança e o console",
      "DOMPurify para sanear HTML",
      "Relatórios de CSP em modo de observação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP: prevenção de XSS",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: prevenção de CSRF",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PortSwigger Academy: XSS",
        url: "https://portswigger.net/web-security/cross-site-scripting",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PortSwigger Academy: CSRF",
        url: "https://portswigger.net/web-security/csrf",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: Content Security Policy",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        'Peça à IA para dizer em que contexto o dado é escrito e qual codificação cabe ali. Ela confunde com frequência as defesas de XSS e de CSRF e sugere CSP frouxa para "não quebrar". Teste a política no navegador e leia o console, que mostra o que foi bloqueado.',
      prompt:
        "Revise as defesas de navegador de uma aplicação minha ou de laboratório.\n\nFramework do servidor e da tela: [versões]. Autenticação: [cookie de sessão ou token, onde fica].\nCabeçalhos de resposta atuais:\n```http\n[cole aqui, com valores sensíveis trocados]\n```\nTrechos que escrevem dado do usuário na página:\n```text\n[cole aqui]\n```\n\nTarefa:\n1. Para cada trecho, diga o contexto (corpo, atributo, URL, script, DOM) e se o framework já codifica. Aponte onde a proteção foi contornada.\n2. Avalie CSRF: que ações mudam estado, o que acompanha a requisição sozinho e qual defesa está ativa.\n3. Avalie a CSP diretiva por diretiva, diga o que ela não impede e proponha uma versão em modo de relatório para começar.\n4. Revise CORS, `frame-ancestors` e atributos de cookie.\n5. Escreva testes: texto com marcação deve aparecer como texto; ação sem token deve ser negada; origem estranha não recebe credencial.\nRegras: não escreva payload de ataque. Diga quando o comportamento depende do navegador e aponte a página do MDN.",
    },
    challenge:
      "Resolva ao menos seis laboratórios de XSS e três de CSRF na PortSwigger Academy. Depois crie no seu laboratório um mural de recados com nome, recado e link. Faça primeiro a versão frágil, confirme localmente que o texto é interpretado e corrija em camadas: codificação na saída, validação do link, CSP com nonce, token contra CSRF e atributos do cookie. Entregue testes automatizados para cada camada e uma tabela que mostra o que aconteceria se só aquela camada falhasse.",
    mastery: [
      "Classifica um XSS pelo caminho do dado e escolhe a codificação certa.",
      "Explica por que CSP reduz o dano, mas não substitui a correção.",
      "Protege uma ação contra CSRF e prova com teste.",
      "Aponta uma configuração de CORS que expõe dados e corrige.",
    ],
    selfCheck: [
      {
        question: "Por que `HttpOnly` no cookie não resolve o XSS?",
        answer:
          "Ele impede que o script leia o cookie, o que é útil. Mas o código injetado roda dentro da página e pode fazer requisições com a sessão da vítima sem precisar ler nada. A correção continua sendo não deixar dado virar código.",
      },
      {
        question: "A API usa token no cabeçalho `Authorization`, e não cookie. Ainda existe CSRF?",
        answer:
          "No caso clássico, não: o navegador não acrescenta esse cabeçalho sozinho em pedido vindo de outro site. O risco muda de lugar, porque um token guardado onde o JavaScript alcança pode ser levado por XSS. É uma troca de riscos, não uma eliminação.",
      },
      {
        question: "`SameSite=Lax` basta contra CSRF?",
        answer:
          "É um bom reforço, mas não deve ser a única defesa. Navegação de topo com `GET` ainda leva o cookie, subdomínios contam como o mesmo site e o comportamento tem exceções entre navegadores. Mantenha token e conferência de origem.",
      },
    ],
  }),

  defineTopic("cs-autenticacao-e-acesso-na-web", {
    summary:
      "Testar e corrigir login, recuperação de conta, sessão, token e, principalmente, a pergunta que mais falha: este usuário pode fazer isto com este objeto?",
    why: "Controle de acesso quebrado é a categoria número um do OWASP porque ferramenta nenhuma sabe a regra do seu negócio. O sistema funciona, os testes passam, e basta trocar um número no endereço para ver o pedido de outra pessoa. Login forte não ajuda aqui: o usuário entrou de verdade, só está mexendo no que não é dele.",
    subtopics: [
      {
        id: "cs-autenticacao-e-acesso-na-web--login-e-tentativas",
        text: "Login: mensagem igual para usuário inexistente e senha errada, limite por conta e por origem, detecção de senha vazada reutilizada e segundo fator que não se pula trocando de página",
      },
      {
        id: "cs-autenticacao-e-acesso-na-web--recuperacao-de-conta",
        text: "Recuperação de conta: token aleatório, de uso único, com prazo curto e guardado como hash. Não revelar se o e-mail existe e encerrar as sessões depois da troca",
      },
      {
        id: "cs-autenticacao-e-acesso-na-web--ciclo-da-sessao",
        text: "Sessão: identificador novo no login e na elevação, prazo por inatividade e absoluto, saída que invalida no servidor e lista de sessões ativas para o usuário",
      },
      {
        id: "cs-autenticacao-e-acesso-na-web--jwt-com-cuidado",
        text: "JWT: assinado não é cifrado. Fixar o algoritmo no servidor, conferir emissor, público e validade, planejar revogação e não pôr segredo no conteúdo",
      },
      {
        id: "cs-autenticacao-e-acesso-na-web--acesso-a-objetos",
        text: "Acesso a objeto (IDOR): conferir o dono em toda leitura e escrita, no servidor, dentro da consulta. Identificador difícil de adivinhar ajuda, mas não substitui a conferência",
      },
      {
        id: "cs-autenticacao-e-acesso-na-web--acesso-a-funcoes",
        text: "Acesso a função: rota de administração, método diferente na mesma rota e etapa de um fluxo chamada direto. Negar por padrão num ponto central",
      },
      {
        id: "cs-autenticacao-e-acesso-na-web--teste-com-matriz",
        text: "Teste com matriz: dois usuários por papel, cada ação repetida com a sessão do outro e sem sessão. Automatizar no pipeline, porque a falha volta a cada rota nova",
      },
      {
        id: "cs-autenticacao-e-acesso-na-web--registrar-e-alertar",
        text: "Registrar e alertar: acesso negado com usuário, objeto e ação; alerta para muitos negados em sequência, objetos percorridos em ordem e troca de fator seguida de saque",
      },
    ],
    tools: [
      "Burp Suite com duas sessões, ou ZAP com contextos",
      "Laboratórios de controle de acesso da PortSwigger Academy",
      "`pytest` ou o teste do seu framework para a matriz de papéis",
      "OWASP Juice Shop",
    ],
    resources: [
      {
        kind: "curso",
        title: "PortSwigger Academy: controle de acesso",
        url: "https://portswigger.net/web-security/access-control",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PortSwigger Academy: autenticação",
        url: "https://portswigger.net/web-security/authentication",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: gestão de sessão",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: prevenção de IDOR",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 8725: boas práticas para JWT",
        url: "https://www.rfc-editor.org/info/rfc8725/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA não conhece a sua regra de negócio, então escreva a matriz de permissões antes e peça que ela gere os testes. Em revisão, peça para achar a rota em que falta a conferência, comparando todas entre si. Rejeite resposta que resolva acesso escondendo botão ou trocando o identificador por um aleatório.",
      prompt:
        "Revise autenticação e controle de acesso de uma aplicação minha ou de laboratório.\n\nMatriz de permissões:\n```text\n[papel | ação | sobre qual objeto | condição, ex.: só os próprios]\n```\nRotas e código relevante:\n```text\n[método, rota, trecho que autentica, trecho que autoriza, consulta ao banco]\n```\nSessão ou token: [como é criado, onde fica, quanto dura, como é revogado].\n\nTarefa:\n1. Para cada rota, diga onde a identidade é conferida e onde a permissão sobre o OBJETO é conferida. Marque as que não têm a segunda.\n2. Compare rotas parecidas e aponte a que ficou diferente.\n3. Avalie recuperação de conta e troca de e-mail, senha e segundo fator: qual é o caminho mais fraco?\n4. Proponha a correção no servidor, de preferência num ponto central que negue por padrão, com o filtro de dono dentro da consulta.\n5. Gere testes automatizados: usuário A tentando objeto de B, papel menor em função maior, sem sessão, sessão encerrada.\n6. Diga o que registrar e que padrão deve gerar alerta.\nRegras: não presuma regra que não está na matriz; pergunte. Não aceite identificador aleatório como controle.",
    },
    challenge:
      "Resolva ao menos oito laboratórios de controle de acesso e autenticação da PortSwigger Academy. Depois pegue uma aplicação sua, ou escreva uma pequena de pedidos com três papéis, faça a matriz de permissões e gere testes que cruzam todos os papéis com todas as ações, inclusive sem sessão. Introduza de propósito a falta de conferência em uma rota e mostre que o teste pega. Entregue a matriz, os testes no pipeline, a correção num ponto central e um alerta que dispara quando alguém percorre pedidos em sequência.",
    mastery: [
      "Diferencia falha de autenticação, de sessão e de autorização num caso concreto.",
      "Escreve a matriz de permissões e a transforma em testes automatizados.",
      "Corrige IDOR com a conferência de dono dentro da consulta.",
      "Explica o que um JWT garante e como revogá-lo.",
    ],
    selfCheck: [
      {
        question: "Trocar o identificador numérico por um UUID corrige o IDOR?",
        answer:
          "Não. Fica mais difícil adivinhar, mas o identificador aparece em links, logs e respostas da API. Se o servidor não confere o dono, quem tiver o valor acessa. Use UUID se quiser, e mantenha a conferência em toda operação.",
      },
      {
        question: "O conteúdo de um JWT pode levar o CPF do usuário?",
        answer:
          "Não é boa ideia. O JWT comum é apenas assinado: qualquer um que o tenha lê o conteúdo, sem chave nenhuma. Guarde só o necessário, como identificador e validade, e busque o resto no servidor.",
      },
      {
        question:
          "O usuário clicou em sair, mas o token antigo continua funcionando. Onde está a falha?",
        answer:
          "A saída só apagou o token do navegador. Como o servidor não guarda estado, ele aceita o token até vencer. As opções são validade curta com renovação controlada, lista de revogação ou sessão no servidor para ações sensíveis.",
      },
    ],
  }),

  defineTopic("cs-ssrf-desserializacao-e-logica", {
    summary:
      "Falhas em que o servidor é convencido a agir por conta de outro: buscar um endereço, reconstruir um objeto, aceitar um arquivo ou seguir uma regra pela metade.",
    why: "Estas falhas escapam da lista básica porque dependem do contexto. O servidor faz exatamente o que foi programado para fazer, só que com um destino, um objeto, um arquivo ou uma ordem de passos que ninguém previu. São também as que mais dependem de desenho: a correção costuma ser restringir o que é possível, em vez de filtrar o que é estranho.",
    subtopics: [
      {
        id: "cs-ssrf-desserializacao-e-logica--ssrf-causa",
        text: "SSRF: o servidor busca uma URL escolhida pelo usuário e alcança a rede interna ou o serviço de metadados da nuvem. Pré-visualização de link, importação por URL e webhook são os casos típicos",
      },
      {
        id: "cs-ssrf-desserializacao-e-logica--ssrf-defesa",
        text: "Defesa contra SSRF: lista de destinos permitidos, conferir o endereço depois de resolver o nome, recusar redirecionamento, isolar quem busca e filtrar a saída. Na AWS, exigir IMDSv2",
      },
      {
        id: "cs-ssrf-desserializacao-e-logica--desserializacao",
        text: "Desserialização insegura: reconstruir objeto a partir de dado de fora pode executar código. Preferir formato só de dados, como JSON com esquema; nunca `pickle` ou serialização nativa de origem desconhecida",
      },
      {
        id: "cs-ssrf-desserializacao-e-logica--xxe",
        text: "XML com entidade externa (XXE): o leitor de XML pode abrir arquivo local ou fazer requisição. Desligar entidades externas e DTD, e conferir o padrão da biblioteca usada",
      },
      {
        id: "cs-ssrf-desserializacao-e-logica--upload-de-arquivos",
        text: "Upload: validar tipo pelo conteúdo, limitar tamanho, gerar o nome no servidor, guardar fora da pasta servida pelo site e entregar por outro domínio, com tipo definido",
      },
      {
        id: "cs-ssrf-desserializacao-e-logica--logica-de-negocio",
        text: "Lógica de negócio: preço vindo do cliente, quantidade negativa, cupom reaproveitado, etapa pulada. Escrever as regras que nunca podem ser violadas e testar cada uma",
      },
      {
        id: "cs-ssrf-desserializacao-e-logica--condicao-de-corrida",
        text: "Condição de corrida: duas requisições ao mesmo tempo passam pela mesma conferência. Resolver com transação, trava, restrição única no banco ou chave de idempotência",
      },
      {
        id: "cs-ssrf-desserializacao-e-logica--sinais-de-abuso",
        text: "Sinais: servidor web falando com endereço interno, erro de desserialização, arquivo executável na pasta de envio e sequência de passos impossível para uma pessoa",
      },
    ],
    tools: [
      "Laboratórios da PortSwigger Academy sobre SSRF, upload, lógica e corrida",
      "OWASP Juice Shop",
      "Contêiner isolado para simular serviço interno",
      "Teste de concorrência no framework que você usa",
    ],
    resources: [
      {
        kind: "curso",
        title: "PortSwigger Academy: SSRF",
        url: "https://portswigger.net/web-security/ssrf",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: prevenção de SSRF",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: desserialização",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: envio de arquivos",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PortSwigger Academy: falhas de lógica",
        url: "https://portswigger.net/web-security/logic-flaws",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva a regra de negócio e peça à IA as maneiras de violá-la: nisso ela é ótima para puxar ideia. Em SSRF e desserialização, ela costuma sugerir bloquear endereço por lista negra, que falha. Cobre lista permitida, conferência depois da resolução do nome e isolamento de rede.",
      prompt:
        "Revise o desenho e o código de uma função de risco em uma aplicação minha ou de laboratório: [importar por URL / receber arquivo / ler objeto serializado / fluxo de compra].\n\nComo funciona hoje: [passos]. Regras que nunca podem ser violadas: [ex.: total nunca negativo, cupom usado uma vez]. Rede em volta do servidor: [o que ele alcança].\n```text\n[cole o código]\n```\n\nTarefa:\n1. Liste o que o usuário controla e em qual decisão cada valor influencia.\n2. Para cada regra, tente quebrá-la em conceito: valor extremo, passo pulado, passo repetido, duas requisições juntas. Diga se o código impede e em qual linha.\n3. Se houver busca de URL: avalie destino permitido, resolução de nome, redirecionamento e rede de saída.\n4. Se houver arquivo ou objeto: avalie tipo, tamanho, nome, local, permissão e formato.\n5. Proponha a correção de desenho antes da correção de código, com testes para cada regra, inclusive de concorrência.\n6. Diga que log mostraria o abuso.\nRegras: não escreva payload nem cadeia de ataque. Rejeite lista de proibições como solução única e explique por quê.",
    },
    challenge:
      "Resolva ao menos dois laboratórios da PortSwigger Academy de cada assunto: SSRF, envio de arquivo, lógica e condição de corrida. Depois escreva uma função que baixa a imagem de uma URL informada pelo usuário e proteja-a em camadas: destinos permitidos, conferência do endereço resolvido, sem redirecionamento, limite de tamanho e tempo, tipo pelo conteúdo e contêiner sem acesso à rede interna. No laboratório, prove com testes que ela não alcança um serviço interno de mentira. Inclua um teste em que duas compras simultâneas disputam o último item do estoque.",
    mastery: [
      "Explica por que lista de endereços proibidos falha contra SSRF.",
      "Troca uma desserialização insegura por formato de dados com esquema.",
      "Escreve as regras de negócio invioláveis e um teste para cada uma.",
      "Corrige uma condição de corrida no banco, não na tela.",
    ],
    selfCheck: [
      {
        question:
          "Por que conferir o endereço IP depois de resolver o nome, e não só o texto da URL?",
        answer:
          "Porque um nome aparentemente inofensivo pode apontar para um endereço interno, e pode mudar entre a conferência e o uso. O certo é resolver, conferir o endereço e conectar exatamente nele. O isolamento de rede segura o que passar.",
      },
      {
        question: "O upload aceita só arquivos terminados em `.jpg`. Está protegido?",
        answer:
          "Não. A extensão é só texto escolhido por quem envia. Confira o conteúdo, gere um nome novo, guarde fora da pasta que o servidor executa e entregue com tipo fixo. Se for imagem, gravar de novo com uma biblioteca atualizada remove conteúdo escondido.",
      },
      {
        question: "O sistema confere o saldo e depois debita. Por que isso falha sob carga?",
        answer:
          "Porque duas requisições podem conferir ao mesmo tempo, ver o mesmo saldo e debitar as duas. Conferência e débito precisam ser uma operação só, com transação e trava ou atualização condicional no banco. Testar um pedido por vez nunca mostra esse defeito.",
      },
    ],
  }),

  defineTopic("cs-seguranca-de-apis", {
    summary:
      "Proteger e testar APIs com a lista específica do OWASP: acesso por objeto, por campo e por função, consumo de recursos, inventário e integrações.",
    why: "O aplicativo do celular e o site novo são só telas sobre uma API, e a API conversa com quem quiser falar com ela. Tudo que a tela esconde continua lá. Versões antigas ficam no ar, campos internos vazam na resposta e ninguém conta quantas chamadas uma pessoa pode fazer. O time que documenta, limita e testa a API fecha a maior parte disso.",
    subtopics: [
      {
        id: "cs-seguranca-de-apis--lista-propria-para-apis",
        text: "A lista própria: OWASP API Security Top 10, edição de 2023. As cinco primeiras tratam de acesso a objeto, autenticação, propriedade do objeto, consumo sem limite e acesso a função",
      },
      {
        id: "cs-seguranca-de-apis--acesso-por-objeto-e-funcao",
        text: "Acesso por objeto (BOLA) e por função (BFLA): conferir dono e papel em cada operação. É o achado mais comum e o mais fácil de testar com dois usuários",
      },
      {
        id: "cs-seguranca-de-apis--campos-demais",
        text: "Campos demais: resposta que devolve a linha inteira do banco e escrita que aceita campo que não deveria, como `papel` ou `saldo`. Definir esquema de entrada e de saída",
      },
      {
        id: "cs-seguranca-de-apis--consumo-e-limites",
        text: "Consumo: limite por usuário, tamanho de página, profundidade de consulta em GraphQL, custo de SMS e de processamento. Sem limite, a conta e a disponibilidade sofrem",
      },
      {
        id: "cs-seguranca-de-apis--fluxos-sensiveis",
        text: "Fluxos de negócio sensíveis: compra em massa, cadastro automático e reserva abusiva. A requisição é válida; o problema é o volume e a intenção",
      },
      {
        id: "cs-seguranca-de-apis--inventario-e-versoes",
        text: "Inventário: OpenAPI como fonte da verdade, versão antiga com data para sair, ambiente de teste fora da internet e rota descoberta comparada com a documentada",
      },
      {
        id: "cs-seguranca-de-apis--chaves-e-integracoes",
        text: "Chaves e integrações: OAuth com escopo mínimo, chave por cliente com rotação, webhook assinado e resposta de terceiro tratada como entrada não confiável",
      },
      {
        id: "cs-seguranca-de-apis--testar-e-observar",
        text: "Testar e observar: testes de contrato e de autorização no pipeline, erro sem detalhe interno, registro por cliente e alerta para varredura de identificadores",
      },
    ],
    tools: [
      "Burp Suite ou ZAP com arquivo OpenAPI importado",
      "OWASP crAPI como API vulnerável de treino",
      "Postman ou `curl`",
      "Validador de esquema JSON",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP API Security Top 10: edição de 2023",
        url: "https://api-security.owasp.org/editions/2023/en/0x11-t10/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PortSwigger Academy: teste de APIs",
        url: "https://portswigger.net/web-security/api-testing",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: segurança de REST",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "OWASP crAPI: API vulnerável para laboratório",
        url: "https://owasp.org/projects/crapi",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 9700: boas práticas de segurança para OAuth 2.0",
        url: "https://www.rfc-editor.org/info/rfc9700/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Entregue à IA o arquivo OpenAPI e peça incoerências: rota sem autenticação, campo sensível na resposta, lista sem limite. Ela trabalha bem em cima de contrato e mal em cima de suposição. A regra de quem acessa o quê vem de você. Não cole chave nem resposta com dado real.",
      prompt:
        "Revise a segurança de uma API minha, de laboratório ou autorizada por escrito.\n\nO que ela faz e quem consome: [descreva]. Autenticação: [método e escopos]. Regra de acesso por papel: [matriz].\nOpenAPI ou lista de rotas:\n```text\n[cole aqui]\n```\nExemplo de resposta, com dados falsos:\n```json\n[cole aqui]\n```\n\nTarefa:\n1. Para cada rota, responda em tabela: exige identidade? confere o dono do objeto? confere o papel? tem limite? devolve ou aceita campo demais?\n2. Ligue cada problema ao item do OWASP API Security Top 10 de 2023, sem forçar encaixe.\n3. Aponte rotas parecidas com proteção diferente e versões antigas ainda no ar.\n4. Proponha o esquema de entrada e de saída corrigido para as 3 rotas mais sensíveis.\n5. Gere casos de teste com dois usuários e dois papéis, incluindo objeto de outro, campo proibido e excesso de chamadas.\n6. Diga o que registrar por cliente e que padrão deve gerar alerta.\nRegras: se a regra de acesso não estiver clara, pergunte. Não escreva ferramenta de abuso.",
    },
    challenge:
      "Suba a OWASP crAPI no laboratório isolado, ou uma API sua, e faça a auditoria: inventário de rotas comparado com a documentação, tabela de acesso por objeto, função e campo, e teste de limite dentro do seu ambiente. Entregue ao menos cinco achados com evidência mínima, item do OWASP API Top 10 e correção. Escolha dois, reproduza numa API sua, corrija com esquema de entrada e saída e filtro de dono, e deixe os testes de autorização rodando no pipeline.",
    mastery: [
      "Encontra acesso indevido a objeto usando dois usuários comuns.",
      "Define esquema de entrada e saída que impede campo sobrando nos dois sentidos.",
      "Mantém o inventário de rotas e desliga versão antiga com plano.",
      "Escreve alerta para quem percorre identificadores ou estoura limite.",
    ],
    selfCheck: [
      {
        question:
          "O aplicativo só mostra três campos do perfil. A API devolve vinte. Isso é problema?",
        answer:
          "É. Qualquer um lê a resposta completa fora do aplicativo. Se entre os vinte há documento, telefone ou marca interna, já houve exposição. A API deve devolver só o que aquele cliente precisa, com um esquema de saída definido no servidor.",
      },
      {
        question: "O limite de chamadas é por endereço IP. Resolve?",
        answer:
          "Em parte. Pessoas atrás da mesma rede dividem o limite, e quem abusa usa muitos endereços. Combine limite por usuário, por chave, por ação cara e por recurso, e observe o comportamento. Um cadastro em massa pode respeitar cada limite isolado e ainda ser abuso.",
      },
    ],
  }),

  defineTopic("cs-bug-bounty-e-divulgacao-responsavel", {
    summary:
      "Encontrar e relatar falhas de forma legal: ler a política do programa, ficar no escopo, provar com o mínimo e escrever um relatório que se resolve sozinho.",
    why: "Existe um caminho legítimo para testar sistema de empresa real: o programa que diz por escrito o que pode. Fora dele, boa intenção não é autorização. E mesmo dentro dele, um relatório confuso ou uma prova exagerada azeda a relação. Quem reporta bem vira referência; quem ameaça publicar em troca de dinheiro vira caso de polícia.",
    subtopics: [
      {
        id: "cs-bug-bounty-e-divulgacao-responsavel--tres-canais",
        text: "Três canais: programa com recompensa, política de divulgação sem recompensa (VDP) e aviso coordenado quando não há nada publicado. Só os dois primeiros trazem autorização, e no limite do texto",
      },
      {
        id: "cs-bug-bounty-e-divulgacao-responsavel--ler-a-politica",
        text: "Ler a política: domínios, tipos de falha excluídos, técnicas proibidas, uso de automação, dados pessoais, proteção legal oferecida (safe harbor) e regra de publicação",
      },
      {
        id: "cs-bug-bounty-e-divulgacao-responsavel--escolher-e-aprofundar",
        text: "Escolher um alvo e aprofundar: entender o produto como usuário e testar regra de acesso e lógica rende mais que rodar ferramenta em mil domínios",
      },
      {
        id: "cs-bug-bounty-e-divulgacao-responsavel--prova-minima-e-dados",
        text: "Prova mínima: usar contas próprias, parar no primeiro registro alheio, não baixar base, não criar persistência e apagar o que coletou",
      },
      {
        id: "cs-bug-bounty-e-divulgacao-responsavel--relatorio-que-se-resolve",
        text: "Relatório que se resolve: título com impacto, passos curtos e reproduzíveis, resultado esperado e obtido, gravidade justificada, correção sugerida e ambiente testado",
      },
      {
        id: "cs-bug-bounty-e-divulgacao-responsavel--divulgacao-coordenada",
        text: "Divulgação coordenada: prazo combinado, `security.txt` para achar o contato, CVE pedido ao responsável (CNA) e apoio do CERT.br quando ninguém responde",
      },
      {
        id: "cs-bug-bounty-e-divulgacao-responsavel--expectativa-e-saude",
        text: "Expectativa e saúde: duplicado e recusa são rotina, ganho é incerto e não substitui renda. Guardar aprendizado, declarar o que receber e respeitar o silêncio pedido",
      },
    ],
    tools: [
      "Página de política do programa, salva com data",
      "Contas de teste próprias",
      "Burp Suite Community ou ZAP",
      "Modelo de relatório e de linha do tempo",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 9116: `security.txt`",
        url: "https://www.rfc-editor.org/info/rfc9116/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: divulgação de vulnerabilidades",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Vulnerability_Disclosure_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "HackerOne: regras de divulgação",
        url: "https://www.hackerone.com/terms/disclosure-guidelines",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Bugcrowd: taxonomia de gravidade",
        url: "https://bugcrowd.com/vulnerability-rating-taxonomy",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CERT.br: contato e tratamento de incidentes no Brasil",
        url: "https://cert.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        'Use a IA para resumir a política em "pode, não pode, perguntar", e para deixar o relatório claro. Não envie achado gerado por IA sem reproduzir você mesmo: programas recebem muito relatório inventado e bloqueiam quem manda. Não cole dado de cliente nem falha ainda não corrigida em serviço sem confidencialidade.',
      prompt:
        "Revise meu relatório de vulnerabilidade antes do envio.\n\nPrograma: [nome]. Política vigente, copiada hoje:\n```text\n[cole os trechos de escopo, exclusões, técnicas proibidas e divulgação]\n```\nMeu relatório, com dados sensíveis cobertos:\n```text\n[cole aqui]\n```\n\nTarefa:\n1. Verifique, citando o trecho da política, se o alvo e a técnica estavam no escopo. Se não, diga para eu não enviar como achado e o que fazer.\n2. Tente reproduzir pela leitura: que passo falta, que condição não foi dita?\n3. Avalie o impacto declarado: o que a evidência prova e o que é exagero?\n4. Aponte dado pessoal, credencial ou detalhe desnecessário a remover.\n5. Reescreva só o título e o resumo de 4 linhas, em tom respeitoso.\n6. Liste as 3 perguntas que o time de triagem faria e me peça as respostas.\nRegras: não aumente a gravidade. Não sugira mais testes fora da política nem pressão por pagamento.",
    },
    challenge:
      "Escolha três programas públicos e resuma a política de cada um em uma tabela: no escopo, fora, técnicas proibidas, automação, dados, divulgação e proteção legal. Não teste nada ainda. Depois escreva um relatório completo de uma falha que você encontrou na OWASP Juice Shop, como se fosse para um deles, e peça a alguém para reproduzir só pelo texto. Por fim, publique um `security.txt` válido em um site seu, com contato e validade, e escreva a política de divulgação de uma página que o acompanha.",
    mastery: [
      "Diz, citando a política, se um alvo e uma técnica estão autorizados.",
      "Escreve um relatório que outra pessoa reproduz sem perguntar.",
      "Prova impacto sem tocar em dado de terceiros.",
      "Conduz uma divulgação coordenada com prazo, registro e respeito.",
    ],
    selfCheck: [
      {
        question: "Você achou uma falha num site sem programa nem política. O que pode fazer?",
        answer:
          "Não continue testando, porque não há autorização. Registre só o que já viu, procure o contato em `security.txt` ou na página oficial, descreva o problema e ofereça ajuda. Se não houver resposta, o CERT.br pode ajudar no contato. Não peça pagamento como condição para contar.",
      },
      {
        question: "O programa oferece safe harbor. Estou livre de qualquer risco legal?",
        answer:
          "Não por completo. É um compromisso da empresa de não agir contra quem segue a política. Ele vale dentro das regras escritas, não obriga terceiros afetados e não muda a lei. Sair do escopo derruba essa proteção.",
      },
    ],
  }),

  defineTopic("cs-revisao-de-codigo-e-devsecops", {
    summary:
      "Colocar segurança no caminho normal do desenvolvimento: revisão de código com método, verificações no pipeline, dependências sob controle e regra de bloqueio que o time respeita.",
    why: "Achar falha em produção é caro e chega tarde. Achar na revisão é uma conversa de cinco minutos. Mas despejar mil alertas no time ensina todo mundo a ignorar alerta. O trabalho aqui é escolher poucas verificações que acertam, ligar cada uma a uma correção e deixar o caminho seguro mais fácil que o inseguro.",
    subtopics: [
      {
        id: "cs-revisao-de-codigo-e-devsecops--revisar-com-metodo",
        text: "Revisar com método: começar pelo que mudou de fronteira, seguir da entrada ao ponto perigoso e conferir acesso, erro, segredo e registro. Ler o que falta, não só o que está escrito",
      },
      {
        id: "cs-revisao-de-codigo-e-devsecops--tipos-de-verificacao",
        text: "Tipos de verificação: SAST lê o código, DAST testa a aplicação rodando, SCA olha dependências, e há busca de segredos e de configuração. O que cada um acha e onde costuma errar",
      },
      {
        id: "cs-revisao-de-codigo-e-devsecops--segredos-no-codigo",
        text: "Segredos: bloquear antes do commit, procurar no histórico, trocar a credencial vazada e guardar em cofre. Apagar o commit não desfaz o vazamento",
      },
      {
        id: "cs-revisao-de-codigo-e-devsecops--dependencias-e-sbom",
        text: "Dependências: versão travada, atualização automática com teste, SBOM (lista de componentes), pacote parecido com nome trocado e critério para adotar biblioteca nova",
      },
      {
        id: "cs-revisao-de-codigo-e-devsecops--proteger-o-pipeline",
        text: "Proteger o próprio pipeline: permissão mínima do robô, credencial de curta duração, ação de terceiro fixada por hash, revisão obrigatória e artefato assinado com origem comprovada (SLSA)",
      },
      {
        id: "cs-revisao-de-codigo-e-devsecops--portao-que-funciona",
        text: "Portão que funciona: bloquear só o que é grave, novo e com correção; o resto vira tarefa com prazo. Exceção tem dono, motivo e data. Medir tempo de correção e falso positivo",
      },
      {
        id: "cs-revisao-de-codigo-e-devsecops--padroes-seguros",
        text: "Padrões seguros: biblioteca interna, modelo de projeto e regra própria de análise que impede a falha de voltar. ASVS e NIST SSDF ajudam a escrever o requisito",
      },
      {
        id: "cs-revisao-de-codigo-e-devsecops--registro-e-excecoes",
        text: "Erros e registro no código: falhar fechado, mensagem genérica para fora e detalhe no log, sem senha nem dado pessoal. É a ponte com o time de defesa",
      },
    ],
    tools: [
      "Semgrep ou CodeQL",
      "Gitleaks para segredos",
      "Dependabot, Renovate ou OWASP Dependency-Check",
      "Trivy para imagens e configuração",
      "Syft para gerar SBOM",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP: revisão de código seguro",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-218: SSDF, desenvolvimento seguro",
        url: "https://csrc.nist.gov/pubs/sp/800/218/final",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub: segurança de código, em português",
        url: "https://docs.github.com/pt/code-security",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "SLSA: níveis de confiança na cadeia de construção",
        url: "https://slsa.dev/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "OWASP ASVS: requisitos verificáveis",
        url: "https://asvs.owasp.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como segundo revisor: ela lê o diff e faz perguntas, você decide. Peça que aponte linha, caminho do dado e condição para o problema existir, e descarte o que ela não consegue sustentar. Código gerado por IA passa pela mesma revisão e pelos mesmos testes. Confira se a política da empresa permite enviar o código.",
      prompt:
        "Faça uma revisão de segurança deste diff. O código é meu ou tenho autorização para enviá-lo a este serviço.\n\nContexto: [o que a mudança faz, quem usa, que dado toca]. Framework: [versão]. Requisitos de segurança do projeto: [itens do ASVS ou regras internas]. O que os testes já cobrem: [resumo].\n```diff\n[cole o diff]\n```\n\nTarefa:\n1. Resuma em 3 linhas o que mudou do ponto de vista de confiança: entrada nova, permissão nova, dado novo, saída nova.\n2. Liste achados, do mais grave ao mais leve, com: linha, caminho do dado, condição para explorar em conceito, consequência, correção em diff e teste.\n3. Marque a confiança de cada achado (alta, média, baixa) e o que eu verifico para confirmar.\n4. Aponte o que FALTA no diff: conferência de acesso, limite, registro, tratamento de erro, teste negativo.\n5. Diga que regra automática evitaria esse erro no futuro.\nRegras: não comente estilo. Não invente função que não está no diff; se precisar ver outro arquivo, peça. Se não houver achado, diga isso e o que você não conseguiu avaliar.",
    },
    challenge:
      "Pegue um repositório seu e monte um pipeline com quatro verificações: análise estática, segredos, dependências e imagem ou configuração. Ajuste até que tudo o que bloqueia seja verdadeiro, grave e corrigível, e registre cada exceção com dono e prazo. Escreva uma regra própria do Semgrep para um erro que você já cometeu. Abra um pedido de mudança com uma falha proposital de controle de acesso e mostre o que as ferramentas pegaram, o que só a revisão humana pegou e quanto tempo o pipeline acrescentou.",
    mastery: [
      "Revisa um diff pelo caminho do dado e acha o que está faltando.",
      "Explica o que SAST, DAST e SCA encontram e o que cada um perde.",
      "Responde a um segredo vazado trocando a credencial antes de limpar o histórico.",
      "Mantém um portão com poucos bloqueios, todos justificados.",
      "Transforma um achado repetido em regra automática.",
    ],
    selfCheck: [
      {
        question:
          "Uma chave foi enviada ao repositório e o commit foi apagado minutos depois. Qual a primeira ação?",
        answer:
          "Trocar a chave. Ela pode ter sido copiada, está em clones e em cache, e robôs vigiam repositórios públicos. Depois confira o uso da chave no período, limpe o histórico se fizer sentido e ligue a verificação que impede o próximo caso.",
      },
      {
        question: "O scanner apontou 800 problemas no primeiro dia. Como não perder o time?",
        answer:
          "Não bloqueie tudo. Registre o estado atual como ponto de partida, bloqueie apenas problema novo, grave e com correção, e ataque o acumulado por classe, começando pelo que está exposto. Desligue regra que erra muito. A confiança do time vale mais que a cobertura no papel.",
      },
      {
        question:
          "A biblioteca tem uma vulnerabilidade, mas o seu código não chama a função afetada. Precisa corrigir?",
        answer:
          "A urgência cai, porém não some. Confirme que a função não é alcançada, inclusive por outra dependência, registre a análise e atualize no ciclo normal. A situação muda quando alguém usar a função no mês seguinte sem lembrar do aviso.",
      },
    ],
  }),
];
