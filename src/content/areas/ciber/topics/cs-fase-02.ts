import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const CS_FASE_02: Topic[] = [
  defineTopic("cs-criptografia-aplicada", {
    summary:
      "Escolher a peça criptográfica certa (hash, cifra, assinatura, derivação de chave), usá-la por biblioteca confiável e reconhecer o uso errado num código ou numa configuração.",
    why: "Quase ninguém quebra o AES: o que cai é o uso. Senha guardada com hash rápido, chave no repositório, nonce repetido, certificado aceito sem conferir. São erros que passam no teste funcional e só aparecem quando alguém procura. Quem sabe o que cada peça promete e o que não promete encontra esses erros em minutos de leitura.",
    subtopics: [
      {
        id: "cs-criptografia-aplicada--codificar-hash-cifrar",
        text: "Codificar, resumir e cifrar são coisas diferentes: Base64 qualquer um desfaz, hash não volta, cifra volta com a chave. Chamar Base64 de criptografia é achado de auditoria",
      },
      {
        id: "cs-criptografia-aplicada--hash-e-integridade",
        text: "Hash (SHA-256, SHA-3): mesma entrada, mesma saída, sem segredo. Serve para conferir integridade contra acidente; contra adulteração é preciso HMAC ou assinatura. MD5 e SHA-1 não servem para isso",
      },
      {
        id: "cs-criptografia-aplicada--senhas-com-hash-lento",
        text: "Senha pede função lenta com sal único: Argon2id de preferência, depois scrypt, bcrypt ou PBKDF2, com custo revisado de tempos em tempos. SHA-256 puro é rápido demais e facilita a tentativa em massa",
      },
      {
        id: "cs-criptografia-aplicada--cifra-simetrica-e-modos",
        text: "Cifra simétrica e modos: ECB repete padrão e não deve ser usado; CBC sozinho não protege integridade; prefira cifra autenticada como AES-GCM ou ChaCha20-Poly1305",
      },
      {
        id: "cs-criptografia-aplicada--nonce-e-chave",
        text: "Nonce e chave: em GCM, repetir o nonce com a mesma chave revela relação entre mensagens e permite forjar outras. Contador controlado ou biblioteca que cuida disso",
      },
      {
        id: "cs-criptografia-aplicada--assimetrica-e-assinatura",
        text: "Chave pública: troca de chaves (X25519, e a híbrida X25519MLKEM768 no TLS 1.3 atual), assinatura (Ed25519, ECDSA, RSA-PSS). Cifrar esconde; assinar prova origem e integridade. Qual chave faz o quê em cada caso",
      },
      {
        id: "cs-criptografia-aplicada--tls-e-certificados",
        text: "TLS e certificados: cadeia até a raiz, nome conferido, validade e renovação automática. O que o TLS 1.3 retirou de antigo e por que ignorar erro de certificado anula a proteção",
      },
      {
        id: "cs-criptografia-aplicada--gestao-de-chaves",
        text: "Gestão de chaves: gerar com o sistema operacional, guardar em cofre ou módulo próprio, separar por finalidade, trocar e revogar. Chave no Git conta como vazada, mesmo depois de apagada",
      },
      {
        id: "cs-criptografia-aplicada--erros-que-se-repetem",
        text: "Erros que se repetem: algoritmo inventado, chave derivada de senha curta, comparação que para no primeiro byte diferente, mensagem de erro que serve de oráculo e JWT tratado como se fosse cifrado",
      },
    ],
    tools: [
      "OpenSSL na linha de comando",
      "Biblioteca `cryptography` do Python",
      "CryptoHack e Cryptopals para treino legal",
      "Navegador para inspecionar certificados",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP: armazenamento de senhas",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html",
        free: true,
        lang: "en",
        note: "Traz os parâmetros recomendados; consulte a página em vez de decorar números.",
      },
      {
        kind: "documentacao",
        title: "OWASP: armazenamento criptográfico",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "CryptoHack: cursos e desafios",
        url: "https://cryptohack.org/courses/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-38D: modo GCM",
        url: "https://csrc.nist.gov/pubs/sp/800/38/d/final",
        free: true,
        lang: "en",
        note: "A exigência de nonce único está aqui.",
      },
      {
        kind: "especificacao",
        title: "RFC 9846: TLS 1.3",
        url: "https://www.rfc-editor.org/info/rfc9846/",
        free: true,
        lang: "en",
        note: "Substituiu a RFC 8446, citada em muito material.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para explicar por que um uso é errado e para revisar a escolha da peça, nunca para inventar um esquema. Ela às vezes sugere modo antigo, nonce fixo ou biblioteca abandonada. Confira a recomendação na folha do OWASP e na documentação da biblioteca antes de aceitar.",
      prompt:
        "Revise o uso de criptografia neste trecho. É código meu ou de laboratório, e quero corrigir, não quebrar.\n\nObjetivo do código: [ex.: guardar senha, cifrar arquivo, assinar mensagem]. Quem é o adversário: [ex.: quem ler o banco, quem alterar o arquivo]. Linguagem e biblioteca: [nome e versão].\n\n```text\n[cole o trecho, sem chaves reais]\n```\n\nTarefa:\n1. Diga qual propriedade o objetivo pede (sigilo, integridade, autenticidade, resistência a tentativa em massa) e qual o código entrega de fato.\n2. Aponte cada erro: algoritmo, modo, nonce, sal, derivação de chave, fonte de aleatoriedade, comparação, tratamento de erro. Explique a consequência prática em uma frase.\n3. Reescreva usando a função de nível mais alto que a biblioteca oferece.\n4. Escreva testes: mensagem alterada precisa falhar, nonce não se repete, senha igual gera registros diferentes.\n5. Diga onde a chave deve morar e como trocá-la.\nRegras: não proponha algoritmo próprio. Para cada parâmetro numérico, aponte a fonte oficial onde eu confiro.",
    },
    challenge:
      "Escreva em Python, com a biblioteca `cryptography` e uma de Argon2, um cofre de arquivo em linha de comando: deriva a chave de uma senha, cifra com modo autenticado e recusa arquivo alterado. Prove com testes que trocar um único byte faz a leitura falhar e que cifrar duas vezes o mesmo arquivo gera saídas diferentes. Depois cifre uma imagem simples em bloco com ECB e outra com GCM e mostre lado a lado por que o ECB vaza o desenho. Entregue o código, os testes, as imagens e meia página sobre o que o cofre não protege.",
    mastery: [
      "Escolhe entre hash, HMAC, cifra e assinatura a partir do problema, e justifica.",
      "Aponta num trecho de código hash rápido de senha, ECB, nonce fixo ou chave exposta.",
      "Lê uma cadeia de certificados e explica cada elo.",
      "Descreve como trocar uma chave vazada sem perder os dados.",
    ],
    selfCheck: [
      {
        question: "Um sistema guarda senhas com SHA-256 e um sal por usuário. Está bom?",
        answer:
          "Não. O sal impede tabela pronta e evita que senhas iguais tenham o mesmo resumo, mas SHA-256 é feito para ser rápido, e a placa de vídeo testa muitas senhas por segundo. O certo é uma função lenta e, de preferência, que use bastante memória, como Argon2id, migrando cada conta no próximo login.",
      },
      {
        question:
          "O que acontece se o mesmo nonce for usado duas vezes com a mesma chave em AES-GCM?",
        answer:
          "O fluxo que cifra as mensagens se repete, então combinar os dois textos cifrados revela a relação entre os originais. Além disso, a parte que garante a integridade pode ser recuperada, e aí é possível forjar mensagem. É falha grave, não um detalhe.",
      },
      {
        question:
          "Um arquivo veio com seu SHA-256 publicado na mesma página de download. Isso prova que ele não foi adulterado?",
        answer:
          "Prova que o arquivo é igual ao que a página descreve. Se alguém trocou o arquivo e a página, o hash trocado também bate. Para provar origem é preciso uma assinatura verificada com uma chave pública obtida por outro caminho confiável.",
      },
    ],
  }),

  defineTopic("cs-identidade-e-acesso", {
    summary:
      "Como um sistema decide quem é você e o que pode fazer: senha, segundo fator, passkey, login único, papéis e o ciclo de vida de cada conta.",
    why: "Entrar com uma credencial válida é mais fácil do que explorar uma falha, e faz menos barulho. Por isso, identidade virou o novo perímetro. A maior parte da defesa aqui é rotina bem feita: segundo fator resistente a phishing, permissão mínima e conta desligada no dia em que a pessoa sai. Nada disso é glamouroso, e tudo isso evita incidente.",
    subtopics: [
      {
        id: "cs-identidade-e-acesso--autenticar-e-autorizar",
        text: "Identificar, autenticar e autorizar: dizer quem é, provar e receber permissão. Muito vazamento vem de sistema que faz as duas primeiras e esquece a terceira",
      },
      {
        id: "cs-identidade-e-acesso--senhas-hoje",
        text: "Senha segundo o NIST SP 800-63B: comprimento vale mais que símbolo obrigatório, conferir contra lista de senhas vazadas e não forçar troca periódica sem indício de comprometimento",
      },
      {
        id: "cs-identidade-e-acesso--fatores-e-phishing",
        text: "Segundo fator: SMS é o mais frágil, código de aplicativo (TOTP) melhora, aviso no celular cansa e a pessoa aprova. Nenhum desses resiste a uma página falsa em tempo real",
      },
      {
        id: "cs-identidade-e-acesso--passkeys-e-webauthn",
        text: "Passkeys e chaves de segurança (FIDO2/WebAuthn): par de chaves ligado ao endereço do site, então a página falsa não recebe nada útil. Planejar a recuperação de conta para não reabrir a porta",
      },
      {
        id: "cs-identidade-e-acesso--login-unico",
        text: "Login único: SAML e OpenID Connect para autenticar, OAuth 2.0 para delegar acesso a recurso. Usar OAuth sozinho como prova de identidade é erro comum",
      },
      {
        id: "cs-identidade-e-acesso--modelos-de-permissao",
        text: "Modelos de permissão: por papel (RBAC), por atributo (ABAC) e por relação. Privilégio mínimo, separação de funções e negar por padrão",
      },
      {
        id: "cs-identidade-e-acesso--contas-privilegiadas",
        text: "Contas privilegiadas e de serviço: conta de administração separada da de e-mail, elevação por tempo limitado, segredo em cofre com rotação e nenhum login interativo para serviço",
      },
      {
        id: "cs-identidade-e-acesso--ciclo-de-vida",
        text: "Ciclo de vida: entrada, mudança de área e saída. Revisão periódica de acesso com o dono do sistema e conta órfã encontrada por comparação com a lista de pessoas ativas",
      },
    ],
    tools: [
      "Keycloak em contêiner para estudar login único",
      "Gerenciador de senhas",
      "Chave de segurança ou passkey do próprio celular",
      "Planilha de papéis e permissões",
    ],
    resources: [
      {
        kind: "norma",
        title: "NIST SP 800-63B: autenticação",
        url: "https://pages.nist.gov/800-63-4/sp800-63b.html",
        free: true,
        lang: "en",
        note: "Procure os requisitos de senha e de resistência a phishing.",
      },
      {
        kind: "documentacao",
        title: "OWASP: autenticação multifator",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: autorização",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FIDO Alliance: passkeys",
        url: "https://fidoalliance.org/passkeys/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CERT.br: fascículo Autenticação",
        url: "https://cartilha.cert.br/fasciculos/",
        free: true,
        lang: "pt-BR",
        note: "Material pronto para treinar pessoas não técnicas.",
      },
    ],
    ai: {
      strategy:
        "Dê à IA uma matriz de papéis e peça para achar combinações perigosas e permissões sem uso. Ela é boa em comparar tabelas e não sabe quem deveria ter o quê: isso é decisão do dono do sistema. Nunca cole credencial, token ou lista real de funcionários.",
      prompt:
        "Revise o desenho de identidade e acesso de um sistema fictício ou de laboratório.\n\nSistema: [o que faz e que dados guarda]. Tipos de usuário: [lista]. Autenticação atual: [senha, segundo fator, login único]. Recuperação de conta: [como é]. Contas de serviço: [quais, onde fica o segredo].\nMatriz de permissões:\n```text\n[papel | recurso | ação | motivo]\n```\n\nTarefa:\n1. Aponte permissão excessiva, papel que acumula funções que deveriam ser separadas e ação sem dono.\n2. Percorra o caminho de recuperação de conta e diga se ele é mais fraco que o login.\n3. Classifique a autenticação quanto a: reuso de senha, tentativa em massa, página falsa em tempo real, roubo de sessão. Diga o que cada ameaça ainda consegue.\n4. Proponha mudanças em ordem de efeito, com o incômodo para o usuário e o que registrar em log.\n5. Escreva 8 casos de teste de autorização, incluindo negar por padrão e usuário que mudou de área.\nRegras: diferencie exigência de norma, boa prática e opinião. Pergunte o que faltar antes de concluir.",
    },
    challenge:
      "Desenhe a matriz de acesso de um sistema fictício de clínica com cinco papéis (recepção, médico, financeiro, suporte e administrador): recurso, ação, permitido ou não e motivo. Implemente a decisão em um módulo pequeno, que nega por padrão, e escreva ao menos doze testes, incluindo médico tentando ver paciente que não atende e pessoa que trocou de área. Escreva também o roteiro de saída de um funcionário: o que desligar, em que ordem, em quanto tempo e como provar que não sobrou acesso.",
    mastery: [
      "Separa autenticação de autorização ao descrever uma falha.",
      "Explica por que uma passkey resiste à página falsa e o código por aplicativo não.",
      "Monta uma matriz de papéis que nega por padrão e a prova com testes.",
      "Encontra conta órfã, conta de serviço exagerada e recuperação fraca numa revisão.",
    ],
    selfCheck: [
      {
        question:
          "O usuário tem segundo fator por código no aplicativo e mesmo assim a conta foi tomada por phishing. Como?",
        answer:
          "A página falsa pode repassar senha e código ao site verdadeiro na hora, enquanto o código ainda vale, e ficar com a sessão. O código prova posse do aparelho, mas não prova que a pessoa está no site certo. Passkey e chave de segurança conferem o endereço do site, e por isso quebram esse golpe.",
      },
      {
        question: "Por que trocar a senha de todos a cada 60 dias deixou de ser recomendação?",
        answer:
          "Porque leva a senha previsível, com um número a mais no fim, e a senha anotada. O NIST orienta trocar quando há sinal de comprometimento, conferir contra listas de senhas vazadas e apostar em comprimento e segundo fator.",
      },
      {
        question: "Qual a diferença entre OAuth 2.0 e OpenID Connect?",
        answer:
          "OAuth 2.0 dá a um aplicativo permissão limitada para acessar um recurso em seu nome. Ele não define como provar quem é o usuário. O OpenID Connect acrescenta essa parte, com um token de identidade assinado que o aplicativo precisa validar.",
      },
    ],
  }),

  defineTopic("cs-vulnerabilidades-cve-e-cvss", {
    summary:
      "Ler um aviso de vulnerabilidade, entender o que CVE, CWE, CVSS, EPSS e KEV medem de verdade e decidir o que corrigir primeiro.",
    why: "Uma varredura numa rede média devolve milhares de itens, e o time corrige alguns por semana. Quem ordena só pela nota mais alta gasta esforço no servidor isolado e deixa aberto o que já está sendo explorado na internet. Priorizar bem é cruzar gravidade, exploração real, exposição e importância do ativo, e saber explicar a decisão.",
    subtopics: [
      {
        id: "cs-vulnerabilidades-cve-e-cvss--cve-e-seus-limites",
        text: "CVE: identificador único de uma vulnerabilidade divulgada. Não é nota nem análise. Falha em sistema próprio ou má configuração em geral não ganha CVE, e a ausência de CVE não prova segurança",
      },
      {
        id: "cs-vulnerabilidades-cve-e-cvss--cwe-a-causa",
        text: "CWE: a classe do defeito, como injeção de SQL (CWE-89) ou escrita fora do limite (CWE-787). Agrupar achados por CWE mostra o que ensinar ao time, não só o que remendar",
      },
      {
        id: "cs-vulnerabilidades-cve-e-cvss--cvss-gravidade-nao-risco",
        text: "CVSS: gravidade técnica de 0 a 10. A nota base não conhece o seu ambiente. A versão 4.0 separa os grupos base, ameaça, ambiental e suplementar, e pede rotular a nota (CVSS-B, CVSS-BTE)",
      },
      {
        id: "cs-vulnerabilidades-cve-e-cvss--epss-e-kev",
        text: "EPSS: probabilidade estimada de exploração nos próximos 30 dias, sem dizer o impacto. KEV, da CISA: lista do que já foi explorado de verdade, com correção conhecida. Estar fora dela não garante nada",
      },
      {
        id: "cs-vulnerabilidades-cve-e-cvss--priorizar-com-contexto",
        text: "Priorizar com contexto: exposto à internet, precisa de login, ativo crítico, dado sensível, controle compensatório. Árvore de decisão como a SSVC deixa o raciocínio registrado",
      },
      {
        id: "cs-vulnerabilidades-cve-e-cvss--ciclo-de-correcao",
        text: "Ciclo de correção: inventário, varredura autenticada, triagem, dono, prazo, teste, implantação, nova varredura e exceção com data para vencer. Sem inventário, o resto é chute",
      },
      {
        id: "cs-vulnerabilidades-cve-e-cvss--ler-um-aviso",
        text: "Ler um aviso de fabricante: versões afetadas, condição para explorar, correção, mitigação temporária e indicador de comprometimento. Conferir se a sua configuração se enquadra",
      },
      {
        id: "cs-vulnerabilidades-cve-e-cvss--correcao-e-mitigacao",
        text: "Corrigir, mitigar, transferir ou aceitar: desligar a função, segmentar ou criar regra compra tempo. Se havia exploração ativa, corrigir não basta: é preciso procurar sinal de invasão",
      },
    ],
    tools: [
      "Catálogo KEV da CISA e API do EPSS",
      "NVD e registros da CVE",
      "Scanner aberto (OpenVAS/Greenbone ou Trivy) no laboratório",
      "Calculadora CVSS do FIRST",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "FIRST: especificação do CVSS 4.0",
        url: "https://www.first.org/cvss/v4.0/specification-document",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FIRST: EPSS",
        url: "https://www.first.org/epss/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "CISA: catálogo KEV",
        url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Programa CVE: visão geral",
        url: "https://www.cve.org/About/Overview",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-40: gestão de correções",
        url: "https://csrc.nist.gov/pubs/sp/800/40/r4/final",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA resume avisos longos e ajuda a montar a planilha, mas inventa número de CVE e nota com muita facilidade. Dê o texto do aviso e o contexto do ativo, e confira cada número no registro oficial. A ordem final é sua, porque só você sabe o que para o negócio.",
      prompt:
        'Me ajude a priorizar correções num ambiente de laboratório ou fictício.\n\nAtivos: [nome, função, exposto à internet?, dado sensível?, dono]. Achados, copiados das fontes oficiais:\n```text\n[CVE | produto e versão | CVSS e vetor | EPSS | está no KEV? | ativo | condição para explorar]\n```\nCapacidade: [quantas correções por semana e janela de manutenção].\n\nTarefa:\n1. Verifique se cada achado se aplica: versão, função ligada, caminho de rede. Marque "não aplicável" só com motivo.\n2. Ordene o que corrigir, com uma frase por item que explique a posição. Use exploração real, exposição e importância do ativo; o CVSS desempata.\n3. Para o que não couber na semana, proponha mitigação, prazo e como detectar tentativa.\n4. Para item no KEV que ficou exposto, liste o que procurar para saber se já houve invasão.\n5. Escreva o resumo para a gestão em 6 linhas, sem sigla solta.\nRegras: não invente CVE, nota ou probabilidade. Se faltar dado, escreva "conferir em" e a fonte.',
    },
    challenge:
      "Rode um scanner contra duas máquinas do seu laboratório e escolha vinte achados. Monte uma planilha com CVE, CWE, vetor CVSS, EPSS, presença no KEV, exposição e importância do ativo (invente a função de cada máquina e escreva). Produza duas filas de correção: uma só pela nota e outra com contexto. Explique em uma página as cinco maiores diferenças. Corrija três itens, varra de novo e anexe a prova. Registre ao menos um falso positivo e como você o confirmou.",
    mastery: [
      "Explica o que CVSS, EPSS e KEV medem e o que cada um não diz.",
      "Lê um vetor CVSS e descreve o ataque em português.",
      "Defende por que uma falha de nota média entrou na frente de uma crítica.",
      "Fecha um achado com nova varredura ou com exceção registrada e com prazo.",
    ],
    selfCheck: [
      {
        question:
          "Falha A tem CVSS 9.8, num servidor interno isolado. Falha B tem 7.5, está no KEV e fica num serviço exposto. Qual vem primeiro?",
        answer:
          "A falha B. Há prova de exploração real e ela está ao alcance de qualquer um na internet. A falha A é mais grave no papel, mas depende de alguém já estar dentro e de alcançar aquele servidor. Ela continua na fila, com prazo e segmentação conferida.",
      },
      {
        question: "Um EPSS baixo permite ignorar a vulnerabilidade?",
        answer:
          "Não. Ele estima a chance de exploração em geral, nos próximos 30 dias, e muda todo dia. Não conhece o seu ambiente nem o impacto. Um adversário interessado em você pode usar uma falha de probabilidade baixa. Serve para ordenar, não para descartar.",
      },
      {
        question:
          "A correção foi instalada num servidor cuja falha já era explorada havia duas semanas. Acabou?",
        answer:
          "Não. A correção fecha a porta, mas não expulsa quem já entrou. É preciso procurar conta nova, tarefa agendada, arquivo alterado e conexão estranha desde a data da exposição e, se houver sinal, abrir incidente.",
      },
    ],
  }),

  defineTopic("cs-hardening", {
    summary:
      "Reduzir o que um sistema oferece a quem ataca: menos serviço, menos permissão, configuração conferida, com medida antes e depois.",
    why: "Um sistema recém-instalado vem pronto para funcionar em qualquer lugar, não para resistir no seu. Sobra serviço, conta, porta e permissão. Fechar esse excesso é barato, vale contra ataques que ninguém conhece ainda e transforma muito incidente grave em tentativa frustrada. Só que endurecer sem medir derruba serviço ou dá falsa segurança.",
    subtopics: [
      {
        id: "cs-hardening--linha-de-base",
        text: "Linha de base: escolher uma referência (CIS Benchmarks ou guia do fabricante), registrar o estado atual e o desejado. Exceção precisa de motivo, dono e data",
      },
      {
        id: "cs-hardening--reduzir-superficie",
        text: "Reduzir a superfície: remover pacote, desligar serviço e fechar porta que ninguém usa. O que não existe não precisa de correção",
      },
      {
        id: "cs-hardening--atualizacao-automatica",
        text: "Atualização: correção de segurança automática, reinício planejado, inventário de versão e o que fazer com sistema sem suporte. Testar em uma máquina antes do resto",
      },
      {
        id: "cs-hardening--ssh-endurecido",
        text: "SSH: entrar só com chave, negar login direto de root, limitar quem entra, validar com `sshd -t` e manter uma sessão aberta enquanto muda, para não se trancar para fora",
      },
      {
        id: "cs-hardening--servico-com-pouco-poder",
        text: "Serviço com pouco poder: usuário próprio, sistema de arquivos só leitura, capabilities mínimas e isolamento do systemd. `systemd-analyze security` mostra onde melhorar",
      },
      {
        id: "cs-hardening--controle-obrigatorio",
        text: "Controle de acesso obrigatório: AppArmor e SELinux limitam o programa mesmo quando ele roda como root. Ajustar a política com o log em vez de desligar",
      },
      {
        id: "cs-hardening--windows-na-pratica",
        text: "No Windows: linhas de base da Microsoft, LAPS para senha de administrador local, controle de quais programas rodam, regras de redução de superfície e macros da internet bloqueadas",
      },
      {
        id: "cs-hardening--medir-e-manter",
        text: "Medir e manter: auditoria antes e depois, teste funcional do serviço, configuração como código e nova medição periódica, porque a configuração muda com o tempo",
      },
    ],
    tools: [
      "Lynis e OpenSCAP para auditoria",
      "CIS Benchmarks",
      "Ansible para configuração como código",
      "`systemd-analyze security`, AppArmor ou SELinux",
      "Microsoft Security Compliance Toolkit",
    ],
    resources: [
      {
        kind: "norma",
        title: "CIS Benchmarks",
        url: "https://www.cisecurity.org/cis-benchmarks",
        free: true,
        lang: "en",
        note: "O PDF pede cadastro; o uso não comercial é aberto.",
      },
      {
        kind: "norma",
        title: "NIST SP 800-123: segurança de servidores",
        url: "https://csrc.nist.gov/pubs/sp/800/123/final",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "systemd: opções de isolamento de serviço",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Windows LAPS",
        url: "https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do `sshd_config`",
        url: "https://man7.org/linux/man-pages/man5/sshd_config.5.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para explicar o motivo de cada regra e o que ela pode quebrar, antes de aplicar. Ela costuma despejar listas longas copiadas de versões antigas do sistema. Aplique uma mudança por vez, teste o serviço e confira a opção no manual da sua versão.",
      prompt:
        "Me ajude a endurecer um servidor do meu laboratório com método.\n\nSistema e versão: [nome]. Função: [ex.: servidor web interno]. Serviços que precisam continuar: [lista com porta]. Quem administra e de onde: [origem]. Resultado da auditoria atual:\n```text\n[cole o resumo do Lynis, OpenSCAP ou systemd-analyze security]\n```\n\nTarefa:\n1. Agrupe os itens em: fazer agora, fazer com teste e não se aplica a esta função. Justifique cada um em uma frase.\n2. Para cada mudança, dê: o que ela impede, o arquivo ou comando, o risco de quebrar o quê, como desfazer e o teste que prova que o serviço segue funcionando.\n3. Ordene para que eu não me tranque para fora do servidor.\n4. Diga que log vou olhar para saber se a mudança bloqueou algo legítimo.\n5. Liste o que esta auditoria não mede.\nRegras: se a opção mudou de nome entre versões, avise e aponte o manual. Não sugira desligar AppArmor ou SELinux como solução.",
    },
    challenge:
      "Escolha um servidor Linux do laboratório com um serviço web. Meça o estado inicial com o Lynis, com `ss -tulpn` e com `systemd-analyze security` no serviço. Aplique ao menos dez mudanças, uma por vez, em um roteiro ou playbook do Ansible, com teste do serviço depois de cada uma. Meça de novo. Entregue o playbook, a tabela antes e depois, duas mudanças que você desistiu de aplicar e o motivo, e a prova de que uma máquina nova chega ao mesmo estado só rodando o playbook.",
    mastery: [
      "Mostra a diferença antes e depois com medida, não com impressão.",
      "Justifica cada exceção à linha de base, com dono e prazo.",
      "Endurece o SSH sem perder o acesso e explica cada opção usada.",
      "Recria a configuração do zero a partir do código.",
    ],
    selfCheck: [
      {
        question: "Mudar a porta do SSH é hardening?",
        answer:
          "Reduz o ruído de robôs nos logs, mas não protege: uma varredura acha a porta nova em segundos. O que protege é entrar só com chave, restringir a origem, limitar usuários e atualizar. Se mudar, trate como redução de ruído, não como controle.",
      },
      {
        question: "O AppArmor bloqueou o serviço depois de uma atualização. O que fazer?",
        answer:
          "Ler o log para ver o que foi negado e decidir se o acesso é legítimo. Se for, ajustar o perfil com a permissão mínima, usando o modo de aviso durante o ajuste. Desligar o controle resolve o sintoma e tira a barreira que limitaria uma invasão.",
      },
      {
        question: "Nota alta no Lynis significa servidor seguro?",
        answer:
          "Significa que muitos itens da lista estão atendidos. A ferramenta não vê falha na aplicação, senha fraca de um sistema interno, permissão errada no banco nem quem tem acesso. É um indicador de progresso, não uma garantia.",
      },
    ],
  }),

  defineTopic("cs-firewall-segmentacao-e-vpn", {
    summary:
      "Decidir quem fala com quem: firewall com negar por padrão, redes separadas, acesso remoto cifrado e a ideia de confiança zero sem propaganda.",
    why: "Numa rede plana, uma única estação infectada alcança o servidor de backup, o banco e a impressora. A separação não impede a primeira invasão, mas decide se ela vira um susto ou uma paralisação. Regras de rede também são a forma mais barata de ganhar tempo quando sai uma falha grave e ainda não há correção.",
    subtopics: [
      {
        id: "cs-firewall-segmentacao-e-vpn--firewall-com-estado",
        text: "Firewall com estado: conexão nova, estabelecida e relacionada; ordem das regras; descartar ou rejeitar. Negar por padrão na entrada e liberar com origem, destino, porta e motivo",
      },
      {
        id: "cs-firewall-segmentacao-e-vpn--filtrar-a-saida",
        text: "Filtrar a saída: servidor raramente precisa falar com a internet inteira. Limitar destino dificulta baixar ferramenta e enviar dado para fora, e gera um alerta excelente",
      },
      {
        id: "cs-firewall-segmentacao-e-vpn--segmentacao-e-dmz",
        text: "Segmentação: VLAN, sub-redes e zona intermediária (DMZ) para o que é público. Separar usuários, servidores, administração, visitantes e dispositivos; VLAN sem regra entre elas não separa nada",
      },
      {
        id: "cs-firewall-segmentacao-e-vpn--rede-de-administracao",
        text: "Rede de administração: painéis, hipervisor e backup acessíveis só por uma máquina de salto com segundo fator. Interface de gestão na internet é porta de entrada conhecida",
      },
      {
        id: "cs-firewall-segmentacao-e-vpn--vpn-e-wireguard",
        text: "VPN: WireGuard (par de chaves e endereços permitidos), IPsec e TLS. Túnel cifra o caminho, não limpa o computador da ponta. `AllowedIPs` amplo demais entrega a rede toda",
      },
      {
        id: "cs-firewall-segmentacao-e-vpn--confianca-zero",
        text: "Confiança zero (NIST SP 800-207): estar na rede não concede acesso. Cada pedido é avaliado por identidade, estado do dispositivo e contexto. É arquitetura, não um produto que se compra",
      },
      {
        id: "cs-firewall-segmentacao-e-vpn--deteccao-na-rede",
        text: "Detecção na rede: Suricata compara com assinaturas, Zeek registra conversas. Onde colocar o sensor, o que o TLS esconde e o que ainda se vê por metadados",
      },
      {
        id: "cs-firewall-segmentacao-e-vpn--revisar-regras",
        text: 'Revisar regras: remover as sem uso, as largas demais e as "temporárias" antigas; testar pelos dois lados e guardar a configuração em Git',
      },
    ],
    tools: [
      "`nftables` ou `ufw` em Linux",
      "OPNsense ou pfSense em máquina virtual",
      "WireGuard",
      "Suricata e Zeek",
      "Nmap para testar as próprias regras",
    ],
    resources: [
      {
        kind: "norma",
        title: "NIST SP 800-41: firewalls e políticas",
        url: "https://csrc.nist.gov/pubs/sp/800/41/r1/final",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-207: arquitetura de confiança zero",
        url: "https://csrc.nist.gov/pubs/sp/800/207/final",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "WireGuard: início rápido",
        url: "https://www.wireguard.com/quickstart/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Debian: nftables",
        url: "https://wiki.debian.org/nftables",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Suricata: documentação",
        url: "https://docs.suricata.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para ler um conjunto de regras e dizer em português o que ele permite, e compare com a sua intenção. Ela erra em ordem de avaliação e em regra herdada, então o teste com pacote real é o juiz. Não cole endereço público ou topologia de empresa.",
      prompt:
        'Revise as regras de rede do meu laboratório.\n\nSegmentos: [nome, faixa e o que há em cada um]. Intenção, em frases: [ex.: "visitante só navega", "só a administração chega ao hipervisor"].\nRegras atuais ([nftables, ufw, OPNsense]):\n```text\n[cole aqui]\n```\n\nTarefa:\n1. Traduza as regras em uma matriz de origem x destino x porta: permitido ou negado.\n2. Compare com a intenção e aponte: o que está liberado sem motivo, o que falta liberar, regra que nunca é alcançada por causa da ordem e IPv6 esquecido.\n3. Avalie a saída: quais segmentos falam com a internet inteira e se precisam.\n4. Proponha a versão corrigida, com um comentário de motivo por regra.\n5. Escreva um plano de teste: de onde, para onde, comando e resultado esperado, com ao menos 3 testes que devem FALHAR.\nRegras: não assuma comportamento do firewall; se depender da versão ou da ordem de avaliação, diga. Inclua como voltar atrás se eu perder o acesso.',
    },
    challenge:
      "Monte no laboratório três segmentos com um firewall virtual no meio: usuários, servidores e administração. Escreva a política em frases, traduza em regras com negar por padrão nos dois sentidos e acrescente um acesso remoto por WireGuard que só chega à administração. Teste com ao menos dez combinações, metade delas esperando bloqueio. Entregue o diagrama, as regras comentadas, a matriz de testes com o resultado e uma simulação: supondo uma máquina de usuário tomada, liste exatamente o que ela ainda alcança.",
    mastery: [
      "Escreve uma política de rede em frases e a traduz em regras com negar por padrão.",
      "Prova um bloqueio com teste dos dois lados e com o log do firewall.",
      "Explica o que muda e o que não muda para quem já está dentro da VPN.",
      "Diz o que uma máquina comprometida alcança em cada segmento.",
    ],
    selfCheck: [
      {
        question: "As redes de usuários e servidores estão em VLANs diferentes. Estão segmentadas?",
        answer:
          "Só se houver regra entre elas. A VLAN separa o domínio de difusão, mas o roteador que liga as duas pode deixar passar tudo. A segmentação está na política aplicada nesse ponto, e se comprova tentando atravessar.",
      },
      {
        question: "Por que filtrar o que sai de um servidor?",
        answer:
          "Porque quase toda invasão precisa falar com fora: buscar arquivo, receber ordem ou enviar dado. Se o servidor só pode falar com três destinos conhecidos, a tentativa falha e aparece no log. É um dos alertas com menos falso positivo que existem.",
      },
      {
        question: "Colocar uma VPN na entrada é o mesmo que ter confiança zero?",
        answer:
          'Não. A VPN tradicional troca "está no prédio" por "está no túnel" e, depois disso, costuma liberar muita coisa. Na confiança zero, cada acesso é decidido por identidade, dispositivo e contexto, para um recurso específico, e a decisão pode mudar no meio da sessão.',
      },
    ],
  }),

  defineTopic("cs-modelagem-de-ameacas", {
    summary:
      "Pensar no ataque antes de o sistema existir: desenhar o fluxo de dados, perguntar o que pode dar errado e transformar a resposta em requisito e teste.",
    why: "Falha de desenho não se corrige com atualização. Se o sistema confia no valor que o cliente manda, o código pode estar perfeito e o prejuízo vem igual. Uma conversa de uma hora diante de um diagrama encontra esse tipo de problema enquanto ele ainda custa uma mudança no papel. É também a melhor ferramenta para ensinar um time a pensar em segurança.",
    subtopics: [
      {
        id: "cs-modelagem-de-ameacas--quatro-perguntas",
        text: "As quatro perguntas: no que estamos trabalhando, o que pode dar errado, o que vamos fazer a respeito e se fizemos um bom trabalho. O método pode mudar, elas não",
      },
      {
        id: "cs-modelagem-de-ameacas--diagrama-e-fronteiras",
        text: "Diagrama de fluxo de dados: atores, processos, armazenamentos e fluxos, com as fronteiras de confiança marcadas. Todo fluxo que cruza uma fronteira merece pergunta",
      },
      {
        id: "cs-modelagem-de-ameacas--stride",
        text: "STRIDE: falsificar identidade, adulterar, negar autoria, vazar informação, negar serviço e elevar privilégio. Aplicar por elemento do diagrama evita listar só o ataque da moda",
      },
      {
        id: "cs-modelagem-de-ameacas--casos-de-abuso-e-arvores",
        text: "Casos de abuso e árvores de ataque: escrever o objetivo de quem ataca e os caminhos até ele. Bom para fraude e lógica de negócio, que ferramenta não enxerga",
      },
      {
        id: "cs-modelagem-de-ameacas--privacidade-no-desenho",
        text: "Privacidade no desenho: que dado pessoal entra, por que, por quanto tempo e quem vê. LINDDUN organiza ameaças à privacidade, e a LGPD cobra necessidade e segurança",
      },
      {
        id: "cs-modelagem-de-ameacas--priorizar-e-tratar",
        text: "Priorizar e tratar: eliminar, reduzir, transferir ou aceitar. Cada ameaça aceita tem dono e data; cada controle vira tarefa, com critério de pronto",
      },
      {
        id: "cs-modelagem-de-ameacas--manter-vivo",
        text: "Manter vivo: revisar a cada mudança de fronteira, guardar o modelo junto do código e ligar cada ameaça a um teste ou a um alerta",
      },
    ],
    tools: [
      "OWASP Threat Dragon",
      "Microsoft Threat Modeling Tool",
      "Papel, quadro branco ou diagrams.net",
      "Cartas ou lista STRIDE para puxar a conversa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP: guia rápido de modelagem de ameaças",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: processo de modelagem de ameaças",
        url: "https://community.owasp.org/Threat_Modeling_Process",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "OWASP Threat Dragon",
        url: "https://owasp.org/projects/threat-dragon",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Microsoft Threat Modeling Tool e STRIDE",
        url: "https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-154: modelagem centrada em dados",
        url: "https://csrc.nist.gov/pubs/sp/800/154/ipd",
        free: true,
        lang: "en",
        note: "Rascunho público; use como leitura de apoio.",
      },
    ],
    ai: {
      strategy:
        "Faça o seu modelo primeiro e use a IA como o colega chato que pergunta o que você esqueceu. Sozinha, ela produz uma lista enorme e genérica que ninguém lê. Dê o diagrama em texto, peça ameaças ligadas a um elemento específico e corte sem dó o que não se aplica.",
      prompt:
        "Seja o participante crítico de uma sessão de modelagem de ameaças.\n\nSistema: [o que faz e para quem]. Dados: [quais, com dado pessoal marcado]. Diagrama em texto:\n```text\n[ator -> processo -> armazenamento, com protocolo e autenticação de cada fluxo]\nFronteiras de confiança: [liste]\n```\nAmeaças que já encontrei: [lista]. Premissas: [ex.: provedor de nuvem confiável, administrador interno não].\n\nTarefa:\n1. Faça até 5 perguntas sobre o que não está claro no diagrama. Espere minha resposta antes de seguir.\n2. Para cada fluxo que cruza uma fronteira, aplique STRIDE e traga só ameaças novas, no formato: elemento, quem ataca, o que faz, consequência.\n3. Desafie minhas premissas: qual delas, se falsa, derruba mais coisa?\n4. Para as 5 ameaças maiores, proponha controle, teste que o comprova e log que mostra a tentativa.\n5. Diga o que você descartou e por quê.\nRegras: nada de ameaça genérica sem elemento do diagrama. Não detalhe passo de ataque; o foco é requisito e detecção.",
    },
    challenge:
      "Escolha um sistema simples (aplicativo de entrega de bairro, agendamento de clínica ou um projeto seu) e faça o modelo completo: diagrama com fronteiras de confiança, ao menos doze ameaças ligadas a elementos do diagrama, tratamento de cada uma e cinco transformadas em requisito com teste. Depois, altere uma parte do desenho, como trocar o provedor de login, e atualize o modelo mostrando que ameaças surgiram, mudaram ou sumiram. Entregue tudo em um arquivo versionado, com no máximo três páginas.",
    mastery: [
      "Desenha fluxo de dados com fronteiras de confiança que outra pessoa entende.",
      "Encontra uma falha de desenho que nenhuma varredura encontraria.",
      "Transforma uma ameaça em requisito com teste e com alerta.",
      "Registra o risco aceito com dono, motivo e data de revisão.",
    ],
    selfCheck: [
      {
        question: "Qual a diferença entre modelagem de ameaças e varredura de vulnerabilidades?",
        answer:
          "A varredura procura defeitos conhecidos em algo que já existe. A modelagem analisa o desenho e pergunta o que pode dar errado, mesmo antes do código. A primeira acha a biblioteca desatualizada; a segunda acha que qualquer cliente pode cancelar o pedido de outro.",
      },
      {
        question: "O time gerou uma lista de cem ameaças e parou aí. O que faltou?",
        answer:
          "Decidir e agir. Sem prioridade, dono e tarefa, a lista vira arquivo morto. É melhor sair com cinco ameaças tratadas, cada uma com requisito e teste, do que com cem frases. As demais ficam registradas como aceitas ou para a próxima rodada.",
      },
    ],
  }),
];
