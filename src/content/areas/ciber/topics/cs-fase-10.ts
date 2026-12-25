import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const CS_FASE_10: Topic[] = [
  defineTopic("cs-governanca-riscos-e-normas", {
    summary:
      "Governança de segurança na prática: identificar e tratar riscos, escolher um framework, ligar controle técnico a requisito, cumprir a LGPD e provar com evidência que o que está escrito acontece.",
    why: "Sem governança, segurança vira uma pilha de ferramentas compradas depois de cada susto. Com ela, a empresa decide que risco aceita, quem responde por ele e como saber se o controle funciona. O técnico que entende essa conversa consegue aprovação para o que propõe, e o gestor que entende o controle não confunde documento com proteção. É o que liga a trilha inteira ao mundo real.",
    subtopics: [
      {
        id: "cs-governanca-riscos-e-normas--governanca-e-gestao",
        text: "Governança e gestão: quem define direção e apetite a risco, quem executa, quem verifica; política, norma interna, procedimento e registro",
      },
      {
        id: "cs-governanca-riscos-e-normas--gestao-de-riscos",
        text: "Gestão de riscos: ativo, ameaça, vulnerabilidade, probabilidade e impacto; reduzir, transferir, evitar ou aceitar, com dono e prazo; limites da matriz colorida e quando quantificar",
      },
      {
        id: "cs-governanca-riscos-e-normas--nist-csf",
        text: "NIST Cybersecurity Framework 2.0: funções governar, identificar, proteger, detectar, responder e recuperar; perfil atual, perfil desejado e plano para a diferença",
      },
      {
        id: "cs-governanca-riscos-e-normas--iso-27001",
        text: "ISO/IEC 27001:2022: sistema de gestão de segurança da informação, escopo, declaração de aplicabilidade, 93 controles do Anexo A em quatro temas, auditoria e melhoria; certificação não é prova de invulnerabilidade",
      },
      {
        id: "cs-governanca-riscos-e-normas--controles-e-mapeamento",
        text: "Controles e mapeamento: CIS Controls como ponto de partida prático, NIST SP 800-53 como catálogo e uma única evidência atendendo a vários requisitos",
      },
      {
        id: "cs-governanca-riscos-e-normas--lgpd",
        text: "LGPD para segurança: base legal, papéis de controlador, operador e encarregado, medidas de proteção (art. 46), comunicação de incidente (art. 48), relatório de impacto e a atuação da ANPD",
      },
      {
        id: "cs-governanca-riscos-e-normas--terceiros-e-setor",
        text: "Terceiros e setor: avaliação de fornecedor, cláusula de segurança, continuidade de negócios e regras de reguladores, como as do Banco Central para instituições financeiras",
      },
      {
        id: "cs-governanca-riscos-e-normas--evidencia-e-metricas",
        text: "Evidência e métricas: registro que prova o controle, teste de eficácia, indicador que muda decisão e detecção de controle que existe só no papel",
      },
    ],
    tools: [
      "Registro de riscos em planilha versionada, com dono, prazo e decisão",
      "NIST CSF 2.0 Reference Tool: consulta de funções e categorias",
      "CIS Controls e a autoavaliação correspondente",
      "Ferramenta aberta de GRC, como o CISO Assistant, em laboratório",
      "Modelo de política de uma página e de exceção com validade",
    ],
    resources: [
      {
        kind: "norma",
        title: "NIST Cybersecurity Framework (CSF) 2.0",
        url: "https://www.nist.gov/cyberframework",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Lei 13.709/2018 (LGPD)",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13709.htm",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "ANPD: materiais educativos e guias",
        url: "https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes",
        free: true,
        lang: "pt-BR",
        note: "Inclui guia de segurança para agentes de pequeno porte.",
      },
      {
        kind: "norma",
        title: "CIS Critical Security Controls",
        url: "https://www.cisecurity.org/controls",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "ISO/IEC 27001",
        url: "https://www.iso.org/standard/27001",
        free: false,
        lang: "en",
        note: "Documento pago; a página traz o resumo público.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para rascunhar política, comparar framework e transformar controle técnico em linguagem de gestão. O perigo é o documento bonito que ninguém segue: para cada frase da política, pergunte que evidência a comprova. Não aceite número de artigo ou de controle sem conferir no texto oficial.",
      prompt:
        'Atue como consultor de governança de segurança. Contexto: organização fictícia de [porte e setor], que trata [tipos de dado], com [n] pessoas em TI. Riscos que já listei:\n\n```text\n[cole ativo, ameaça, vulnerabilidade e controle atual]\n```\n\nTarefa:\n1. Reescreva cada risco no formato "causa, evento, consequência" e aponte os que são só vulnerabilidade ou só medo genérico.\n2. Proponha tratamento, dono, prazo e indicador para os cinco maiores, explicando o critério de ordem.\n3. Ligue cada controle à função do NIST CSF 2.0 e diga que evidência provaria que ele funciona.\n4. Aponte onde a LGPD exige algo mais, citando o artigo para eu conferir.\n5. Escreva a versão de uma página para a diretoria.\n\nRegras: não invente custo nem probabilidade numérica; quando faltar dado, diga qual coletar; não apresente isto como parecer jurídico.',
    },
    challenge:
      "Escolha uma organização pequena, real com permissão ou fictícia, e entregue um pacote mínimo de governança: escopo, inventário dos dez ativos mais importantes, registro com dez riscos tratados, perfil atual e desejado no CSF 2.0, política de uma página e plano de noventa dias. Escolha três controles e mostre a evidência de que funcionam, por exemplo a restauração de um backup. Aponte pelo menos um controle que estava só no papel e como você descobriu.",
    mastery: [
      "Escreve um risco com causa, evento e consequência e propõe tratamento com dono e prazo.",
      "Liga um controle técnico a um requisito de norma ou lei e mostra a evidência.",
      "Explica a diferença entre usar o NIST CSF e se certificar na ISO/IEC 27001.",
      "Detecta controle que existe só em documento e propõe como corrigir e medir.",
      "Resume a situação de risco para a diretoria em uma página que leva a uma decisão.",
    ],
    selfCheck: [
      {
        question: "Uma empresa certificada na ISO/IEC 27001 está segura?",
        answer:
          "Ela demonstrou, para um escopo definido, que tem um sistema de gestão que identifica riscos, aplica controles e melhora. Isso é valioso e não garante ausência de incidente. Vale perguntar qual é o escopo, o que diz a declaração de aplicabilidade e como os controles são testados. Um sistema fora do escopo pode estar abandonado mesmo com o certificado na parede.",
      },
      {
        question: "Quem pode aceitar um risco?",
        answer:
          'Quem responde pelo resultado do negócio afetado e tem autoridade definida para isso, não o analista que encontrou o problema. A área de segurança informa, recomenda e registra. A aceitação tem justificativa, prazo de validade e revisão. Risco "aceito" por silêncio, sem nome nem data, é só um problema esquecido.',
      },
      {
        question: "Cumprir a LGPD é o mesmo que ter boa segurança?",
        answer:
          "Não. A lei trata de dados pessoais: finalidade, base legal, direitos do titular, transparência e proteção. A segurança é um dos deveres, no art. 46. Uma empresa pode ter ótima proteção técnica e usar dado sem base legal, ou ter documentos perfeitos e um banco exposto. As duas frentes precisam andar juntas, com papéis claros.",
      },
    ],
  }),

  defineTopic("cs-certificacoes", {
    summary:
      "Como escolher certificações pelo cargo e pelo momento: o que cada organização certifica, a diferença entre prova teórica e prática, requisitos de experiência, custo total e o que nenhuma certificação substitui.",
    why: "Certificação ajuda a passar por um filtro, organizar o estudo e provar um mínimo. Também pode virar coleção cara que não muda o que a pessoa sabe fazer. A escolha certa começa pela vaga desejada e pela lacuna real. Quem entende o mapa evita gastar com um exame avançado antes da base, ou com um nome famoso que não conversa com o cargo que quer.",
    subtopics: [
      {
        id: "cs-certificacoes--para-que-serve",
        text: "Para que serve: filtro de seleção, exigência de contrato ou edital, roteiro de estudo; o que ela não prova e por que portfólio pesa junto",
      },
      {
        id: "cs-certificacoes--teorica-e-pratica",
        text: "Prova teórica, prova prática e exigência de experiência: como cada formato avalia e que preparo pede",
      },
      {
        id: "cs-certificacoes--entrada",
        text: "Entrada: Certified in Cybersecurity (CC, da ISC2) e Security+ (CompTIA); confira idioma da prova e condições vigentes, porque turmas gratuitas e versões em português acabam; saiba quando ir direto para prática em plataforma de treino",
      },
      {
        id: "cs-certificacoes--defesa",
        text: "Defesa e resposta: CySA+ (CompTIA), GCIH e GCFA (GIAC), OSDA (OffSec), CDSA (Hack The Box) e Security Operations Analyst (Microsoft)",
      },
      {
        id: "cs-certificacoes--ofensiva",
        text: "Ofensiva: PenTest+ (CompTIA), OSCP, OSWE e OSEP (OffSec), CPTS (Hack The Box) e GPEN (GIAC), sempre com base sólida antes",
      },
      {
        id: "cs-certificacoes--especialidades",
        text: "Especialidades: nuvem (CCSP da ISC2, com exigência de experiência, e AWS Certified Security - Specialty), Kubernetes (CKS, que exige o CKA antes), malware (GREM) e sistemas industriais (GICSP e GRID); confira os idiomas disponíveis antes de marcar a prova",
      },
      {
        id: "cs-certificacoes--gestao-e-auditoria",
        text: "Gestão e auditoria: CISSP (ISC2), CISM, CISA e CRISC (ISACA), todas com exigência de experiência comprovada para receber o título, e auditor líder da ISO/IEC 27001",
      },
      {
        id: "cs-certificacoes--plano-e-manutencao",
        text: "Plano: vaga, lacuna, uma certificação por vez, custo total com renovação, voucher e bolsa, e regra ética de não usar questões vazadas",
      },
    ],
    tools: [
      "Página oficial de cada certificação com objetivos do exame",
      "Planilha de lacunas: objetivo do exame, nível atual, evidência",
      "NICE Framework: tarefas, conhecimentos e habilidades por função",
      "Plataformas legais de treino para a parte prática",
      "Anki: revisão de termos e protocolos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ISC2: certificações",
        url: "https://www.isc2.org/certifications",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CompTIA: certificações",
        url: "https://www.comptia.org/en-us/certifications/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OffSec: cursos e certificações",
        url: "https://www.offsec.com/courses/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GIAC: certificações",
        url: "https://www.giac.org/certifications/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ISACA: certificações",
        url: "https://www.isaca.org/credentialing",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para transformar os objetivos oficiais do exame em plano de estudo e em questões originais. Cole os objetivos, porque de memória ela mistura versões antigas. Não peça nem use questões reais de prova: viola o termo assinado, pode anular o certificado e não ensina.",
      prompt:
        "Atue como orientador de carreira em segurança. Contexto: meu nível é [descreva], já fiz [projetos e laboratórios], quero atuar como [cargo] em [prazo], posso estudar [n] horas por semana. Abaixo estão os objetivos oficiais do exame [nome], copiados do site da organização.\n\n```text\n[cole os objetivos]\n```\n\nTarefa:\n1. Diga se esta certificação combina com o cargo e com o meu momento e cite duas alternativas a comparar, com o motivo.\n2. Monte uma tabela objetivo, meu nível provável, evidência que eu deveria produzir e laboratório legal para praticar.\n3. Faça um plano semanal com revisão espaçada e um simulado de questões originais a cada três semanas.\n4. Liste custos e regras que eu devo confirmar na página oficial antes de comprar.\n\nRegras: não use questões reais de prova; não prometa emprego; não cite valores; avise que nomes, versões e requisitos mudam.",
    },
    challenge:
      "Escolha três vagas reais do cargo que você quer e extraia os requisitos que se repetem. Compare com duas certificações, usando os objetivos publicados nas páginas oficiais. Entregue a tabela vaga, requisito, o que a certificação cobre, o que só o portfólio mostra e o que você já tem. Conclua com uma decisão justificada: qual fazer, quando, ou por que não fazer nenhuma agora. Inclua a data da consulta e o link de cada página.",
    mastery: [
      "Escolhe a próxima certificação a partir do cargo e da lacuna, com justificativa escrita.",
      "Diferencia exame teórico, exame prático e certificação com exigência de experiência.",
      "Associa cada certificação citada à organização correta e confere requisitos na fonte oficial.",
      "Produz evidência prática para os objetivos que a prova não mede, incluindo detecção e correção.",
    ],
    selfCheck: [
      {
        question: "Devo começar pela OSCP?",
        answer:
          "Só se a base já existir. O exame é prático e supõe redes, Linux, Windows, scripts, web e método. Quem chega sem isso aprende a copiar comandos e desiste. Um caminho mais sólido é construir laboratório, resolver máquinas com relatório próprio e então avaliar. E, se o objetivo é defesa ou governança, existem certificações que conversam melhor com o cargo.",
      },
      {
        question: "Posso fazer a prova da CISSP sem ter experiência?",
        answer:
          "É possível prestar o exame, mas o título exige anos de experiência comprovada em áreas do programa. Quem passa sem ter esse tempo pode ficar como associado da ISC2 até completar. Por isso ela faz mais sentido no meio da carreira. Confira a regra vigente no site da ISC2, porque requisitos e domínios são revisados.",
      },
      {
        question: "Um candidato sem certificação tem chance?",
        answer:
          "Tem, principalmente em times técnicos que olham trabalho feito: relatório claro, laboratório documentado, regra de detecção publicada, contribuição em projeto aberto. Alguns contratos e editais, porém, exigem um certificado específico, e aí ele é eliminatório. A decisão prática é olhar as vagas que interessam e ver se a certificação aparece como requisito ou só como desejável.",
      },
    ],
  }),

  defineTopic("cs-portfolio-e-comunidade", {
    summary:
      "Mostrar trabalho de segurança sem expor ninguém: o que publicar, como escrever writeup que ensina, higiene antes de abrir o repositório, participação em comunidade e reputação construída com ética.",
    why: "Em segurança, muita coisa boa não pode ser mostrada, e isso confunde quem está começando. A saída é produzir em ambiente próprio e publicar o raciocínio. Um repositório pequeno, com problema, método, detecção e correção, diz mais do que uma lista de ferramentas. E comunidade é por onde circulam ajuda, retorno sincero, convite para time de CTF e boa parte das oportunidades.",
    subtopics: [
      {
        id: "cs-portfolio-e-comunidade--o-que-mostrar",
        text: "O que mostrar: três a cinco trabalhos completos, cada um com problema, método, evidência, correção ou detecção e limite; qualidade vale mais que quantidade",
      },
      {
        id: "cs-portfolio-e-comunidade--writeup-que-ensina",
        text: "Writeup que ensina: hipótese, tentativa que falhou, causa da falha, como corrigir e como detectar; não ser só uma sequência de comandos",
      },
      {
        id: "cs-portfolio-e-comunidade--regras-das-plataformas",
        text: "Regras das plataformas: máquina ativa não se publica, desafio de seleção não se vaza, resposta de exame nunca; ler a política de cada site",
      },
      {
        id: "cs-portfolio-e-comunidade--higiene-antes-de-publicar",
        text: "Higiene antes de publicar: procurar segredo no histórico do Git, metadado de imagem, IP público, nome de cliente e captura com dado pessoal",
      },
      {
        id: "cs-portfolio-e-comunidade--portfolio-de-defesa",
        text: "Portfólio de defesa: regra Sigma com teste, painel de laboratório, relatório de incidente simulado, política comentada, correção enviada a projeto aberto",
      },
      {
        id: "cs-portfolio-e-comunidade--comunidade",
        text: "Comunidade: capítulos da OWASP, BSides, H2HC, CTF-BR, grupos de estudo e fóruns de CSIRTs; ajudar, perguntar bem e respeitar o código de conduta",
      },
      {
        id: "cs-portfolio-e-comunidade--reputacao",
        text: 'Reputação: divulgação responsável, crédito a quem ajudou, nenhum "print" de sistema alheio e separação entre perfil profissional e brincadeira',
      },
    ],
    tools: [
      "GitHub com README claro e GitHub Pages para os textos",
      "Gitleaks: procurar segredo no histórico antes de publicar",
      "ExifTool: remover metadados de imagem",
      "Modelo de writeup com seções fixas, incluindo detecção e correção",
      "Agenda de eventos e capítulos locais",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub Pages: documentação",
        url: "https://docs.github.com/pt/pages",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "OWASP: capítulos locais",
        url: "https://owasp.org/chapters/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CTF-BR: comunidade brasileira de CTF",
        url: "https://ctf-br.org/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "OverTheWire: wargames para praticar e documentar",
        url: "https://overthewire.org/wargames/",
        free: true,
        lang: "en",
        note: "A própria página traz as regras sobre publicar soluções.",
      },
      {
        kind: "documentacao",
        title: "ATT&CK: como contribuir",
        url: "https://attack.mitre.org/resources/engage-with-attack/contribute/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva primeiro com as suas palavras e use a IA como editora: clareza, ordem, trechos sem explicação e dado sensível esquecido. Texto gerado inteiro por modelo é fácil de perceber e não resiste a uma pergunta de entrevista. Diga no README quando usou IA e em quê.",
      prompt:
        "Atue como editor técnico e revisor de privacidade. Contexto: writeup meu sobre [máquina de treino aposentada, laboratório próprio ou projeto], para publicar no meu portfólio. Público: recrutador técnico e estudantes.\n\n```text\n[cole o texto]\n```\n\nTarefa:\n1. Aponte qualquer dado que não deveria ser público: segredo, IP, nome, metadado, trecho de prova ou de máquina ativa.\n2. Diga onde o texto só lista comandos e que pergunta faltou responder.\n3. Verifique se há causa da falha, correção e detecção. Se faltar, faça perguntas para eu completar.\n4. Sugira título, resumo de três frases e uma ordem melhor.\n5. Faça cinco perguntas que um entrevistador faria sobre este trabalho.\n\nRegras: não escreva a parte técnica por mim; não invente resultado; preserve minha voz.",
    },
    challenge:
      "Monte um portfólio público com três trabalhos já feitos nesta trilha: um ofensivo de laboratório, um de defesa e um de comunicação ou governança. Passe cada repositório por uma varredura de segredos no histórico inteiro e por uma lista de privacidade. Peça retorno a duas pessoas da comunidade e registre o que mudou. Entregue os links, o resultado da varredura, a lista preenchida e um parágrafo por trabalho dizendo o que ele prova sobre você. Participe também de um encontro ou CTF e escreva o que aprendeu.",
    mastery: [
      "Publica trabalho com método, evidência, causa, correção e detecção.",
      "Encontra e remove segredo do histórico do Git e troca a credencial afetada.",
      "Respeita as regras de publicação de cada plataforma e sabe apontá-las.",
      "Defende cada item do portfólio numa conversa técnica sem ler o texto.",
    ],
    selfCheck: [
      {
        question: "Só tenho máquinas de treino resolvidas. Isso serve de portfólio?",
        answer:
          "Serve como começo, se o texto mostrar raciocínio e não uma sequência de comandos que qualquer um acha pronta. Acrescente o que quase ninguém faz: explique a causa, corrija a máquina, escreva a detecção e prove que ela dispara. Assim o mesmo exercício mostra ataque, defesa e comunicação, e deixa de ser igual a centenas de outros.",
      },
      {
        question: "Achei uma falha real e o fornecedor corrigiu. Posso publicar?",
        answer:
          "Pode, se isso foi combinado ou se a política do programa permite. Confirme a data, avise o fornecedor, retire dados de terceiros e evite detalhe que ajude a atacar quem ainda não atualizou. Dê crédito ao time que corrigiu. Se o programa exige sigilo, respeite, e cite apenas o que for permitido, como o identificador da CVE.",
      },
      {
        question: "Apaguei a senha do código e fiz novo commit. Posso abrir o repositório?",
        answer:
          "Não ainda. A senha continua no histórico, e quem clonar vai vê-la. Primeiro troque a credencial, porque ela deve ser considerada vazada. Depois reescreva o histórico com ferramenta própria ou crie um repositório limpo, e rode uma varredura para confirmar. A troca é a parte que realmente protege.",
      },
    ],
  }),

  defineTopic("cs-entrevistas-de-seguranca", {
    summary:
      "Preparar entrevistas de segurança: triagem, conversa técnica, cenário ao vivo, desafio para casa e comportamental; como raciocinar em voz alta, admitir o que não sabe e contar o que fez com evidência.",
    why: "Muita gente capaz perde a vaga porque responde com lista de ferramentas ou trava quando não sabe. O entrevistador quer ver como a pessoa pensa: que pergunta faz antes de agir, como prioriza, o que considera risco e como trata os outros. Isso se treina. Preparar histórias verdadeiras, com número e consequência, e praticar cenários em voz alta muda o resultado.",
    subtopics: [
      {
        id: "cs-entrevistas-de-seguranca--etapas",
        text: "Etapas comuns: triagem, técnica, cenário, desafio para casa, gestão; o que cada pessoa avalia e o que perguntar em cada uma",
      },
      {
        id: "cs-entrevistas-de-seguranca--fundamentos-que-caem",
        text: "Fundamentos que sempre voltam: TCP e DNS, TLS, autenticação e autorização, hash e cifra, processo e permissão, OWASP e o que acontece ao abrir um site",
      },
      {
        id: "cs-entrevistas-de-seguranca--cenario-ao-vivo",
        text: "Cenário ao vivo: esclarecer, declarar suposição, agir em ordem, dizer que evidência procura e o que mudaria de ideia; funciona para alerta, pentest e arquitetura",
      },
      {
        id: "cs-entrevistas-de-seguranca--historia-com-evidencia",
        text: "Histórias com evidência: situação, tarefa, ação, resultado e aprendizado, incluindo um erro seu e o que passou a fazer diferente",
      },
      {
        id: "cs-entrevistas-de-seguranca--dizer-nao-sei",
        text: 'Dizer "não sei" bem: o que sei, onde procuraria, como testaria; nunca inventar resposta técnica',
      },
      {
        id: "cs-entrevistas-de-seguranca--etica-na-entrevista",
        text: 'Ética: não contar detalhe de cliente anterior, recusar teste sem autorização e notar quando o "desafio" é trabalho gratuito ou alvo de terceiros',
      },
      {
        id: "cs-entrevistas-de-seguranca--por-perfil",
        text: "Por perfil: SOC (triagem e log), resposta (ordem e evidência), ofensiva (método e relatório), aplicação (código e correção), governança (risco e controle)",
      },
      {
        id: "cs-entrevistas-de-seguranca--suas-perguntas",
        text: "Suas perguntas: como o time mede sucesso, como é o plantão, quem corrige o que se encontra, o que aconteceu no último incidente e o que aprenderam",
      },
    ],
    tools: [
      "Banco pessoal de histórias em uma página",
      "Gravador para ouvir as próprias respostas",
      "Laboratório pronto para demonstrar ao vivo",
      "Parceiro de simulação, com rodízio de papéis",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "NICE Framework: funções, tarefas e habilidades",
        url: "https://niccs.cisa.gov/tools/nice-framework",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ENISA: perfis profissionais em cibersegurança (ECSF)",
        url: "https://www.enisa.europa.eu/topics/skills-and-competences/skills-development/european-cybersecurity-skills-framework-ecsf",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: projeto Top 10",
        url: "https://owasp.org/www-project-top-ten/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MITRE ATT&CK: primeiros passos",
        url: "https://attack.mitre.org/resources/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Treine com a IA como entrevistadora que interrompe, pede evidência e muda o cenário. Peça crítica do raciocínio, não resposta pronta. Durante a entrevista real, siga a regra do processo: usar assistência escondida é desonesto, e a primeira pergunta de aprofundamento revela.",
      prompt:
        'Atue como entrevistador técnico de segurança para a vaga de [cargo e nível]. Contexto: vou responder por escrito, como se falasse. Meus projetos: [liste em duas linhas cada].\n\nTarefa:\n1. Faça uma pergunta por vez, na ordem: um fundamento, um cenário com informação incompleta, uma pergunta sobre um projeto meu e uma comportamental.\n2. Depois de cada resposta, aprofunde uma vez no ponto mais fraco, sem dar a solução.\n3. No fim de cada bloco, avalie em quatro critérios: correção, raciocínio, clareza e consciência de risco, citando a minha frase que justifica a nota.\n4. No encerramento, liste as três lacunas mais importantes e um exercício de laboratório para cada uma.\n\nRegras: se eu afirmar algo errado, peça a evidência antes de corrigir; não invente fato sobre a minha experiência; não aceite "depende" sem o critério.',
    },
    challenge:
      "Faça três entrevistas simuladas de quarenta minutos, com pessoas diferentes ou com IA, uma técnica, uma de cenário e uma comportamental, todas gravadas com consentimento. Transcreva as respostas mais fracas e reescreva-as. Entregue seu banco com seis histórias reais, cada uma com evidência que possa ser mostrada, a lista das dez perguntas que mais derrubaram você com resposta corrigida e fonte, e a comparação entre a primeira e a última simulação.",
    mastery: [
      "Conduz um cenário fazendo perguntas, declarando suposições e priorizando ações.",
      "Explica um fundamento para alguém técnico e para alguém leigo.",
      "Conta uma história real com evidência, resultado e aprendizado, sem expor terceiros.",
      "Reconhece o que não sabe e descreve como descobriria.",
      "Inclui detecção e correção mesmo quando a pergunta é ofensiva.",
    ],
    selfCheck: [
      {
        question: "O entrevistador pergunta algo que você nunca viu. Como responder?",
        answer:
          "Diga com franqueza que não conhece e mostre o caminho: ligue ao que você sabe, levante uma hipótese marcada como hipótese e explique como testaria e que documentação abriria. Isso demonstra método, que é o que o trabalho exige. Inventar é o pior resultado, porque em segurança uma afirmação errada dita com confiança causa dano.",
      },
      {
        question:
          'Pediram como desafio "ache falhas no nosso site" sem documento nenhum. O que fazer?',
        answer:
          "Pedir autorização por escrito com escopo, período e contato antes de qualquer teste, ou propor um ambiente de treino. Testar sem isso pode ser crime e coloca você e a empresa em risco. A reação ao pedido também informa: uma empresa séria entende e agradece. Se insistirem sem documento, é um bom motivo para recusar.",
      },
      {
        question: 'Como responder "conte um erro seu" numa área em que erro é grave?',
        answer:
          "Escolha um erro verdadeiro, de consequência controlada, e conte com clareza o que aconteceu, quem foi afetado, o que você fez para corrigir e que mudança de processo impediu a repetição. Assuma sua parte sem culpar os outros. O entrevistador quer saber se você avisa cedo, aprende e melhora o sistema, porque esconder erro é o comportamento realmente perigoso.",
      },
    ],
  }),

  defineTopic("cs-carreira-em-seguranca-no-brasil", {
    summary:
      "Caminhos profissionais em segurança no Brasil: iniciativa privada, governo, Forças Armadas, resposta a incidentes nacional, pesquisa e trabalho remoto; como escolher, por onde entrar e como crescer sem perder a ética.",
    why: "A área é larga e os anúncios de vaga confundem: o mesmo título significa trabalhos diferentes em cada empresa. Conhecer os caminhos, as exigências formais de cada um e as portas públicas de formação evita anos numa direção que não combina com você. Também mostra que defesa nacional não é filme: é gente em SOC, CSIRT, laboratório e sala de crise fazendo trabalho metódico.",
    subtopics: [
      {
        id: "cs-carreira-em-seguranca-no-brasil--mapa-de-funcoes",
        text: "Mapa de funções: análise de SOC, resposta, detecção, pentest, aplicação, nuvem, identidade, malware, inteligência, OT, governança e privacidade; usar NICE e ECSF para traduzir títulos",
      },
      {
        id: "cs-carreira-em-seguranca-no-brasil--portas-de-entrada",
        text: "Portas de entrada: suporte, redes, desenvolvimento, estágio e SOC; o que levar de cada experiência anterior e como ler uma vaga que pede de tudo",
      },
      {
        id: "cs-carreira-em-seguranca-no-brasil--setor-privado",
        text: "Setor privado: bancos, telecomunicações, varejo, indústria, consultorias e provedores de serviço gerenciado; diferença de ritmo, plantão e profundidade",
      },
      {
        id: "cs-carreira-em-seguranca-no-brasil--setor-publico",
        text: "Setor público: concursos e cargos em tecnologia, Polícia Federal, órgãos de controle e empresas públicas de TI; ler o edital, porque formação e requisitos variam",
      },
      {
        id: "cs-carreira-em-seguranca-no-brasil--defesa-nacional",
        text: "Defesa nacional: carreira militar e ComDCiber, CTIR Gov, equipes setoriais e CERT.br; o que se pode acompanhar de fora, como o Guardião Cibernético e os materiais públicos",
      },
      {
        id: "cs-carreira-em-seguranca-no-brasil--formacao-aberta",
        text: "Formação aberta: programa Hackers do Bem, Escola Superior de Redes da RNP, materiais do CERT.br, universidades, iniciação científica e grupos de CTF",
      },
      {
        id: "cs-carreira-em-seguranca-no-brasil--crescimento-e-saude",
        text: "Crescimento e saúde: especialista ou gestão, trabalho remoto para fora, inglês técnico, limites no plantão e sinais de esgotamento",
      },
      {
        id: "cs-carreira-em-seguranca-no-brasil--etica-de-carreira",
        text: "Ética de carreira: proposta que pede acesso indevido, informação de ex-empregador, conflito de interesse e o efeito de um antecedente criminal nas portas que se fecham",
      },
    ],
    tools: [
      "Planilha de vagas com requisito, frequência e lacuna",
      "NICE Framework e ECSF: comparar funções",
      "Plano de doze meses com um projeto por trimestre",
      "Lista de editais, programas e eventos, com data da consulta",
    ],
    resources: [
      {
        kind: "curso",
        title: "Programa Hackers do Bem",
        url: "https://hackersdobem.org.br/",
        free: true,
        lang: "pt-BR",
        note: "Formação pública; confira turmas e requisitos na página.",
      },
      {
        kind: "curso",
        title: "Escola Superior de Redes (RNP)",
        url: "https://esr.rnp.br/",
        free: true,
        lang: "pt-BR",
        note: "Alguns cursos são pagos.",
      },
      {
        kind: "documentacao",
        title: "CERT.br: publicações e materiais",
        url: "https://cert.br/docs/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GSI: segurança da informação e cibernética",
        url: "https://www.gov.br/gsi/pt-br/seguranca-da-informacao-e-cibernetica",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "NIST: NICE Framework",
        url: "https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        'Use a IA para comparar vagas que você colou, achar requisito repetido e montar um plano com base no que você já fez. Não use para "prever" mercado nem para escrever currículo com experiência que não existe. Edital, prazo e requisito se conferem na página oficial, sempre.',
      prompt:
        "Atue como mentor de carreira em segurança no Brasil. Contexto: minha experiência é [descreva], meus projetos são [liste], moro em [região ou remoto], posso dedicar [n] horas por semana. Colei abaixo cinco descrições de vaga ou editais que me interessam.\n\n```text\n[cole os textos, sem dados pessoais]\n```\n\nTarefa:\n1. Traduza cada vaga para uma função do NICE Framework e diga o que a pessoa realmente faria no dia a dia.\n2. Monte a tabela requisito, em quantas vagas aparece, minha evidência atual e a lacuna.\n3. Sugira dois caminhos possíveis, com o que cada um abre e fecha.\n4. Faça um plano de doze meses com um projeto verificável por trimestre.\n5. Liste o que devo confirmar em fonte oficial.\n\nRegras: não prometa contratação, não cite valores de remuneração, não invente requisito de edital; diga quando faltar informação.",
    },
    challenge:
      "Converse com duas pessoas que trabalham em funções diferentes de segurança e faça as mesmas seis perguntas às duas: rotina, pior dia, habilidade que mais usa, como entrou, o que estudaria hoje e o que evitar. Junte com a análise de dez vagas ou editais. Entregue o mapa de funções comparado, sua escolha justificada, o plano de doze meses com projetos desta trilha e a lista de portas públicas de formação com link e data da consulta. Revise o plano a cada trimestre.",
    mastery: [
      "Traduz um título de vaga em tarefas reais e identifica o que é requisito e o que é desejo.",
      "Escolhe um caminho com base em conversa, evidência e lacunas, não em moda.",
      "Explica as exigências formais dos caminhos público e militar e confere no edital.",
      "Mantém um plano com projetos verificáveis, incluindo pelo menos um de defesa.",
      "Reconhece proposta antiética e sabe como recusar e a quem recorrer.",
    ],
    selfCheck: [
      {
        question: "Preciso de faculdade para trabalhar com segurança?",
        answer:
          "Depende do caminho. Em muitas empresas, projetos, experiência e boa comunicação abrem a porta. Já concursos, carreira militar, perícia e algumas empresas grandes exigem diploma, às vezes em área específica. A faculdade também ajuda com fundamentos e contatos. Leia os editais e as vagas que interessam a você antes de decidir, e não confie em resposta única para todos.",
      },
      {
        question: "Venho de suporte ou de desenvolvimento. Perdi tempo?",
        answer:
          "Pelo contrário. Quem fez suporte conhece usuário, sistema e pressão, e isso é valioso num SOC. Quem programa entende por que a falha nasce e consegue corrigir, o que é raro em segurança de aplicações. O passo é mostrar a ponte: um projeto que use o que você já sabe para resolver um problema de segurança e o explique com clareza.",
      },
      {
        question: "Como alguém chega a trabalhar com defesa cibernética nacional?",
        answer:
          "Não há um caminho só. Existem a carreira militar, cargos civis por concurso ou contratação em órgãos públicos, equipes de resposta setoriais, operadoras de infraestrutura crítica, universidades e empresas que participam de exercícios. O ponto comum é base técnica, histórico limpo, capacidade de escrever e trabalhar em equipe. Comece pelos materiais públicos, pela comunidade de CSIRTs e por um setor que você queira proteger.",
      },
    ],
  }),
];
