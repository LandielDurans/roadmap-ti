import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const CS_FASE_00: Topic[] = [
  defineTopic("cs-etica-lei-e-autorizacao", {
    summary:
      "O que a lei brasileira trata como crime informático, o que é uma autorização de verdade e como registrar escopo, limites e contato antes de qualquer teste.",
    why: 'A mesma varredura de portas é trabalho profissional num contrato e problema policial fora dele: o que muda é a autorização, não a ferramenta. Muita gente curiosa se complica porque "só queria avisar" ou "não mexeu em nada". Quem aprende a regra primeiro estuda tranquilo, trabalha com contrato claro e consegue relatar falhas sem virar suspeito. Este tópico explica a lei em linguagem comum; não é aconselhamento jurídico, e caso concreto se leva a um advogado.',
    subtopics: [
      {
        id: "cs-etica-lei-e-autorizacao--artigo-154-a",
        text: "Art. 154-A do Código Penal, criado pela Lei 12.737/2012: invadir dispositivo de uso alheio, conectado ou não à rede, para obter, adulterar ou destruir dados sem autorização, ou instalar vulnerabilidade para obter vantagem ilícita",
      },
      {
        id: "cs-etica-lei-e-autorizacao--o-que-mudou-em-2021",
        text: 'O que a Lei 14.155/2021 mudou: pena maior e fim da exigência de "violação indevida de mecanismo de segurança". Conta sem senha ou painel aberto não é convite',
      },
      {
        id: "cs-etica-lei-e-autorizacao--quem-produz-ou-distribui",
        text: "Parágrafo 1º do art. 154-A: produzir, oferecer ou difundir programa com o intuito de permitir a invasão também é crime. A intenção e o contexto da ferramenta importam",
      },
      {
        id: "cs-etica-lei-e-autorizacao--outras-leis-que-se-cruzam",
        text: "Leis vizinhas: interceptar comunicação sem ordem judicial (art. 10 da Lei 9.296/1996), interromper serviço telemático ou de informação de utilidade pública (art. 266, parágrafo 1º) e fraude eletrônica (art. 171, parágrafo 2º-A)",
      },
      {
        id: "cs-etica-lei-e-autorizacao--marco-civil-e-lgpd",
        text: "Marco Civil da Internet (Lei 12.965/2014): sigilo das comunicações e guarda de registros. LGPD (Lei 13.709/2018): base legal, segurança dos dados pessoais e comunicação de incidente relevante à ANPD (Agência Nacional de Proteção de Dados) e aos titulares",
      },
      {
        id: "cs-etica-lei-e-autorizacao--convencao-de-budapeste",
        text: "Convenção sobre o Crime Cibernético (Budapeste), promulgada pelo Decreto 11.491/2023: definições comuns, preservação rápida de prova e cooperação entre países. Alvo no exterior não significa terra sem lei",
      },
      {
        id: "cs-etica-lei-e-autorizacao--autorizacao-de-verdade",
        text: "Autorização de verdade: por escrito, dada por quem tem poder sobre o sistema, com alvos, datas, técnicas permitidas e proibidas, contato de emergência e destino dos dados coletados",
      },
      {
        id: "cs-etica-lei-e-autorizacao--terceiros-e-nuvem",
        text: "Terceiros no caminho: hospedagem, provedor de nuvem e SaaS têm política própria de teste. A assinatura do cliente não autoriza testar a infraestrutura do fornecedor",
      },
      {
        id: "cs-etica-lei-e-autorizacao--achei-uma-falha-e-agora",
        text: "Encontrou uma falha sem querer: pare, não explore, não copie dados, registre o mínimo e reporte pelo canal oficial da organização; se não achar o canal, escreva ao contato de abuso da rede ou do domínio, com `cert@cert.br` em cópia",
      },
    ],
    tools: [
      "Modelo próprio de termo de autorização e escopo (uma página)",
      "Diário de testes com data, hora, origem e alvo",
      "Texto oficial das leis no portal do Planalto",
      "Lista de contatos: responsável pelo sistema, provedor e CERT.br",
    ],
    resources: [
      {
        kind: "norma",
        title: "Código Penal compilado (arts. 154-A, 154-B, 171 e 266)",
        url: "https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm",
        free: true,
        lang: "pt-BR",
        note: "Leia o art. 154-A inteiro, com os parágrafos.",
      },
      {
        kind: "norma",
        title: "Decreto 11.491/2023: promulga a Convenção sobre o Crime Cibernético",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/decreto/d11491.htm",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "Marco Civil da Internet (Lei 12.965/2014)",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "Lei Geral de Proteção de Dados Pessoais (Lei 13.709/2018)",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Nmap: questões legais da varredura de portas",
        url: "https://nmap.org/book/legal-issues.html",
        free: true,
        lang: "en",
        note: "O próprio autor da ferramenta discute riscos e boas práticas.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traduzir juridiquês e para achar buracos no seu termo de autorização, sempre com o texto oficial da lei colado na conversa. Ela pode citar artigo revogado ou inventar jurisprudência: confira tudo no Planalto. Decisão sobre caso real é de advogado, não de modelo.",
      prompt:
        'Você vai revisar um termo de autorização para teste de segurança em ambiente de estudo ou de cliente. Não dê aconselhamento jurídico definitivo: aponte lacunas e o que devo confirmar com um advogado.\n\nContexto: [quem autoriza, cargo e relação com o sistema]. Alvo: [endereços, domínios ou máquinas]. Período: [datas e horários]. Fornecedores envolvidos: [hospedagem, nuvem, SaaS].\n\nTexto do termo:\n[cole aqui]\n\nTrecho oficial do art. 154-A do Código Penal, copiado do Planalto:\n[cole aqui]\n\nTarefa:\n1. Liste o que o termo autoriza e o que ele NÃO autoriza, em duas colunas.\n2. Aponte ambiguidades que poderiam me deixar fora do escopo sem perceber.\n3. Verifique se há: quem autoriza e com que poder, alvos exatos, técnicas proibidas, janela, contato de emergência, tratamento e descarte de dados, terceiros.\n4. Sugira redação para cada lacuna.\nRegras: baseie-se só nos textos colados; se citar outra norma, marque como "a conferir" e diga onde eu confiro.',
    },
    challenge:
      'Escreva o seu termo de autorização de uma página para o seu próprio laboratório, como se fosse para um cliente: alvos por endereço, período, técnicas permitidas e proibidas, contato de emergência, dados que podem ser coletados e quando são apagados. Depois, escreva uma tabela com seis situações (rede do trabalho, Wi-Fi do vizinho, máquina do TryHackMe, site de um amigo que "liberou" por mensagem, programa de bug bounty, painel aberto que apareceu numa busca) e diga em cada uma: pode, não pode ou depende do quê, com o motivo. Guarde os dois no repositório do laboratório.',
    mastery: [
      "Explica, com suas palavras, o que o art. 154-A proíbe e por que não causar dano não afasta o crime.",
      "Escreve um termo com alvo, prazo, técnicas, contato e tratamento de dados, sem ambiguidade.",
      "Recusa um pedido de teste quando quem pede não tem poder para autorizar.",
      "Descreve o que fazer, passo a passo, ao topar com uma falha sem querer.",
    ],
    selfCheck: [
      {
        question:
          'Um conhecido pede para você testar o site da empresa em que ele trabalha e diz que "está liberado". Isso basta?',
        answer:
          "Não. A autorização precisa vir de quem tem poder sobre o sistema, por escrito, com alvos e prazo. Um funcionário sem essa atribuição não pode autorizar em nome da empresa, e a hospedagem pode ter regra própria. Peça o termo assinado pelo responsável antes do primeiro pacote.",
      },
      {
        question:
          "Um painel sem senha aparece numa busca. Entrar nele é permitido, já que não havia proteção?",
        answer:
          "Não conte com isso. Desde a Lei 14.155/2021, o art. 154-A não exige mais a violação de um mecanismo de segurança. Acessar dados de outro sem autorização, com o fim de obtê-los, pode configurar o crime mesmo com a porta aberta. O caminho é não navegar, não copiar nada e avisar pelo canal oficial.",
      },
      {
        question: "Por que o termo deve dizer o que acontece com os dados coletados?",
        answer:
          "Porque um teste pode esbarrar em dados pessoais ou sigilosos, e a LGPD cobra segurança e finalidade no tratamento. O termo define o mínimo necessário para a prova, quem guarda, por quanto tempo e como se apaga. Sem isso, o relatório vira um novo vazamento.",
      },
    ],
  }),

  defineTopic("cs-como-estudar-seguranca", {
    summary:
      "Um método de estudo para segurança: base antes de ferramenta, laboratório toda semana, anotações que viram portfólio e escolha de trilha sem pressa.",
    why: "Segurança tem assunto demais e vídeo demais. É fácil passar meses colecionando ferramentas sem saber explicar o que um comando fez. O jeito que funciona é o contrário: entender o sistema, quebrar no laboratório, corrigir e escrever o que aconteceu. Quem estuda assim aprende mais devagar no primeiro mês e muito mais rápido no resto do ano.",
    subtopics: [
      {
        id: "cs-como-estudar-seguranca--base-antes-de-ferramenta",
        text: "Base antes de ferramenta: redes, sistemas, programação e web explicam por que o ataque funciona. Ferramenta sem base vira apertar botão e não saber ler o erro",
      },
      {
        id: "cs-como-estudar-seguranca--ciclo-entender-quebrar-corrigir",
        text: "O ciclo de cada assunto: entender como deveria funcionar, reproduzir a falha no laboratório, corrigir, provar que a correção segurou e procurar o rastro que ficou no log",
      },
      {
        id: "cs-como-estudar-seguranca--caderno-e-writeups",
        text: "Caderno de laboratório: objetivo, comandos, o que não deu certo, hipótese seguinte e conclusão. É a matéria-prima de writeups e relatórios",
      },
      {
        id: "cs-como-estudar-seguranca--revisao-espacada",
        text: "Revisão espaçada: rever em 1, 3 e 8 semanas, com perguntas em vez de releitura. Portas, flags e siglas ficam bem em cartões; conceitos pedem explicação em voz alta",
      },
      {
        id: "cs-como-estudar-seguranca--plataformas-de-treino",
        text: "Plataformas legais e para que servem: OverTheWire (terminal), picoCTF (iniciação), PortSwigger Academy (web), TryHackMe (guiado), Hack The Box (menos guiado), pwn.college (baixo nível)",
      },
      {
        id: "cs-como-estudar-seguranca--escolher-frente-sem-pressa",
        text: "Escolher frente sem pressa: complete os níveis 0 a 2 antes de decidir entre defesa, ofensiva, web, nuvem, binários, inteligência ou governança. A base é a mesma",
      },
      {
        id: "cs-como-estudar-seguranca--fontes-confiaveis",
        text: "Fontes confiáveis: documentação do fabricante, RFC, NIST, OWASP, MITRE e CERT.br primeiro; vídeo e postagem servem para descobrir o assunto, não para encerrar a dúvida",
      },
    ],
    tools: [
      "Anki para cartões de revisão",
      "Editor de texto simples com arquivos Markdown no Git",
      "OverTheWire, picoCTF e PortSwigger Academy para prática legal",
      "Calendário com dois blocos fixos: um de teoria e um de laboratório",
    ],
    resources: [
      {
        kind: "curso",
        title: "OverTheWire: Bandit",
        url: "https://overthewire.org/wargames/bandit/",
        free: true,
        lang: "en",
        note: "Primeiro treino recomendado: terminal Linux por desafios curtos.",
      },
      {
        kind: "curso",
        title: "PortSwigger Web Security Academy: trilhas de aprendizado",
        url: "https://portswigger.net/web-security/learning-paths",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "The Missing Semester (MIT): terminal, Git e automação",
        url: "https://missing.csail.mit.edu/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Anki: repetição espaçada",
        url: "https://apps.ankiweb.net/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Cartilha de Segurança para Internet (CERT.br)",
        url: "https://cartilha.cert.br/",
        free: true,
        lang: "pt-BR",
        note: "Boa para conferir se você consegue explicar segurança a quem não é da área.",
      },
    ],
    ai: {
      strategy:
        "Use a IA como examinador, não como resumo. Estude primeiro, feche o material e peça perguntas difíceis sobre o que você acabou de ver. Quando travar num desafio, peça uma pista do conceito, nunca a resposta: a solução pronta acaba com o treino.",
      prompt:
        'Seja meu tutor de segurança. Eu estudei hoje: [assunto]. Fontes que usei: [links ou trechos]. O que fiz no laboratório: [resumo]. Meu nível: [iniciante/intermediário].\n\nTarefa:\n1. Faça 6 perguntas, uma por vez, esperando minha resposta. Comece pelo conceito, passe por "o que aconteceria se" e termine com um caso de defesa.\n2. Depois de cada resposta, diga o que está certo, o que está errado e o que está vago. Não elogie por educação.\n3. No fim, liste as 3 lacunas mais importantes e, para cada uma, um exercício de até 30 minutos que rode no meu laboratório isolado ou em plataforma de treino legal.\nRegras: se não tiver certeza de um fato, diga "confira na fonte" e aponte qual documento oficial consultar. Se eu pedir a resposta de um desafio, dê só uma pista do conceito.',
    },
    challenge:
      "Monte seu sistema de estudo em uma tarde: um repositório Git com as pastas `caderno`, `writeups` e `scripts`, um modelo de anotação com objetivo, passos, erros e conclusão, e um calendário de quatro semanas com dois blocos fixos por semana. Resolva os cinco primeiros níveis do Bandit e registre cada um no modelo, sem publicar senhas dos níveis. No fim da quarta semana, releia o caderno e escreva meia página sobre o que mudar no método.",
    mastery: [
      "Mantém um caderno em que outra pessoa consegue repetir o laboratório.",
      "Explica um conceito da semana sem consultar o material.",
      "Diz qual fonte oficial resolveu uma dúvida e o que ela afirma.",
      "Ajusta o plano de estudo com base no que o caderno mostra, não na vontade do dia.",
    ],
    selfCheck: [
      {
        question:
          "Por que estudar a falha e a correção juntas, mesmo querendo trabalhar no ataque?",
        answer:
          "Porque a correção mostra a causa. Quem só repete o ataque sabe que funcionou, mas não sabe por quê, e trava quando o cenário muda. Além disso, o cliente paga pelo conserto: um achado sem causa e sem recomendação vale pouco.",
      },
      {
        question: "Você travou num desafio há duas horas. O que fazer antes de abrir a solução?",
        answer:
          "Escreva o que já sabe, o que já testou e qual hipótese ainda falta testar. Volte à enumeração, que é onde a maioria das travas mora. Se seguir parado, busque uma pista sobre o conceito. Se abrir a solução, feche, refaça do zero e anote o que faltou no seu raciocínio.",
      },
    ],
  }),

  defineTopic("cs-panorama-da-ciberseguranca", {
    summary:
      "O vocabulário que organiza a área: ativo, ameaça, vulnerabilidade, risco e controle, quem ataca, quem defende e onde cada time entra.",
    why: "Sem esse mapa, tudo parece igualmente urgente: a manchete, o alerta e a falha antiga do servidor. O profissional pergunta sempre o que está sendo protegido, de quem e qual é o prejuízo se falhar. Com essas três respostas dá para decidir onde gastar tempo, conversar com a gestão e entender por que uma falha técnica grave às vezes é risco baixo, e uma falha boba às vezes derruba a empresa.",
    subtopics: [
      {
        id: "cs-panorama-da-ciberseguranca--tripe-cid",
        text: "Confidencialidade, integridade e disponibilidade (CID): o que cada uma protege, com um exemplo de falha em cada. Autenticidade e não repúdio completam o quadro",
      },
      {
        id: "cs-panorama-da-ciberseguranca--ativo-ameaca-vulnerabilidade-risco",
        text: "Ativo, ameaça, vulnerabilidade, impacto e risco: a porta sem tranca é a vulnerabilidade, o ladrão é a ameaça, o que há dentro é o ativo e o risco junta chance e prejuízo",
      },
      {
        id: "cs-panorama-da-ciberseguranca--controles-e-defesa-em-profundidade",
        text: "Controles preventivos, de detecção e de resposta, e defesa em profundidade: camadas que falham de formas diferentes. Dois controles que caem juntos contam como um",
      },
      {
        id: "cs-panorama-da-ciberseguranca--quem-ataca-e-por-que",
        text: "Quem ataca e por quê: oportunista, crime organizado, pessoa de dentro, ativista e grupo ligado a Estado. Recursos, paciência e objetivo mudam a defesa necessária",
      },
      {
        id: "cs-panorama-da-ciberseguranca--superficie-de-ataque",
        text: "Superfície de ataque: tudo que alguém de fora consegue tocar, de site e VPN a funcionário e fornecedor. Diminuir a superfície costuma valer mais que comprar ferramenta",
      },
      {
        id: "cs-panorama-da-ciberseguranca--fases-de-um-incidente",
        text: "Como um incidente se desenrola: acesso inicial, execução, persistência, movimento e impacto, lidos como táticas do MITRE ATT&CK. Cada etapa é uma chance de detectar",
      },
      {
        id: "cs-panorama-da-ciberseguranca--times-e-funcoes",
        text: "Times e funções: blue (defende), red (simula o adversário), purple (os dois juntos), SOC (monitora), resposta a incidentes, AppSec, nuvem, inteligência e GRC (governança, risco e conformidade)",
      },
      {
        id: "cs-panorama-da-ciberseguranca--funcoes-do-nist-csf",
        text: "NIST Cybersecurity Framework: governar, identificar, proteger, detectar, responder e recuperar. Serve para ver onde a organização é forte e onde não tem nada",
      },
    ],
    tools: [
      "Planilha de ativos com dono, valor e exposição",
      "MITRE ATT&CK Navigator para visualizar táticas",
      "Diagramas simples (diagrams.net ou papel)",
      "Glossário do NIST para tirar dúvida de termo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "NIST Cybersecurity Framework",
        url: "https://www.nist.gov/cyberframework",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MITRE ATT&CK: táticas e técnicas de adversários",
        url: "https://attack.mitre.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CERT.br: estatísticas, alertas e boas práticas no Brasil",
        url: "https://cert.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "NIST SP 800-30: guia de avaliação de riscos",
        url: "https://csrc.nist.gov/pubs/sp/800/30/r1/final",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST CSRC: glossário de termos de segurança",
        url: "https://csrc.nist.gov/glossary",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para questionar a sua análise de risco, não para fazê-la. Ela não conhece o valor dos seus ativos nem quem depende deles, e tende a listar ameaças genéricas. Dê o contexto, compare com a sua lista e descarte o que não se aplica, dizendo por quê.",
      prompt:
        'Atue como analista de risco cético. Organização de estudo (fictícia): [ramo, tamanho, o que ela não pode perder]. Ativos que listei: [ativo, dono, onde fica, quem acessa]. Riscos que listei, no formato "ameaça explora vulnerabilidade e causa impacto": [lista].\n\nTarefa:\n1. Aponte riscos mal formulados (faltou ameaça, vulnerabilidade ou impacto) e reescreva-os.\n2. Aponte até 5 riscos relevantes que esqueci para ESTE contexto. Para cada um, diga qual informação minha levou a ele. Não liste risco genérico.\n3. Para os 3 maiores, proponha um controle de prevenção, um de detecção e um de resposta, com o custo de operar cada um.\n4. Diga que informação falta para eu priorizar com segurança.\nRegras: não invente estatística nem probabilidade numérica; use alto, médio e baixo com justificativa. Separe fato que eu dei de suposição sua.',
    },
    challenge:
      'Escolha uma organização pequena que você conhece (padaria com delivery, consultório, escola) e trate-a como fictícia. Entregue uma página com: cinco ativos com dono e importância, cinco riscos no formato "ameaça explora vulnerabilidade e causa impacto", dois controles por risco (um que previne e um que detecta) e a ordem de prioridade com o motivo. Classifique os controles nas seis funções do NIST CSF e marque a função em que não sobrou nada. Nada de testar sistemas reais: é um exercício de papel.',
    mastery: [
      "Descreve um risco com ameaça, vulnerabilidade e impacto separados, sem confundir os três.",
      "Dá um exemplo de falha de confidencialidade, um de integridade e um de disponibilidade.",
      "Justifica por que duas camadas de defesa são independentes ou não.",
      "Explica o que faz cada time e quando um entrega o trabalho para o outro.",
    ],
    selfCheck: [
      {
        question:
          "Um servidor de teste tem uma falha crítica, mas está desligado e sem dados. O risco é crítico?",
        answer:
          "Não. A vulnerabilidade é grave, mas não há exposição nem ativo de valor, então o risco atual é baixo. Isso muda no instante em que alguém ligar o servidor numa rede acessível. O registro certo é: corrigir ou descartar antes de religar.",
      },
      {
        question:
          "Antivírus no computador e antivírus no servidor de e-mail são defesa em profundidade?",
        answer:
          "Em parte. São camadas em pontos diferentes, mas se usam o mesmo motor e as mesmas assinaturas, tendem a errar juntas. Profundidade de verdade combina mecanismos que falham por motivos diferentes, como filtro de e-mail, bloqueio de execução, conta sem privilégio e backup testado.",
      },
      {
        question: "Qual a diferença entre um evento e um incidente?",
        answer:
          "Evento é qualquer ocorrência observável, como um login ou um bloqueio de firewall. Incidente é o evento, ou o conjunto deles, que ameaça ou viola a segurança de fato. Boa parte do trabalho de um SOC é separar um do outro com critério e registro.",
      },
    ],
  }),

  defineTopic("cs-laboratorio-isolado", {
    summary:
      "Montar em casa um laboratório de máquinas virtuais que não encosta em ninguém, volta ao estado inicial em minutos e deixa registro do que foi feito.",
    why: "Toda prática deste roadmap precisa de um lugar onde errar não machuca ninguém. Máquina vulnerável ligada na rede de casa, com ponte para a internet, é um convite para outra pessoa entrar. Um laboratório bem montado protege a sua família, protege terceiros e ainda ensina rede, virtualização e documentação, que são o dia a dia da profissão.",
    subtopics: [
      {
        id: "cs-laboratorio-isolado--hipervisor-e-recursos",
        text: "Hipervisor e recursos: VirtualBox, VMware ou KVM/QEMU com virt-manager; conferir virtualização ativa na BIOS/UEFI e dividir RAM e disco sem sufocar a máquina real",
      },
      {
        id: "cs-laboratorio-isolado--modos-de-rede",
        text: "Modos de rede: NAT (a máquina sai para a internet), bridge (entra na rede de casa), host-only (só o computador e as máquinas) e rede interna (só as máquinas entre si)",
      },
      {
        id: "cs-laboratorio-isolado--topologia-segura",
        text: "Topologia segura: máquina atacante com duas placas, uma NAT para atualizar e uma na rede interna; alvo somente na rede interna, sem rota para casa nem para a internet",
      },
      {
        id: "cs-laboratorio-isolado--alvos-de-treino",
        text: "Alvos feitos para treino: OWASP Juice Shop, DVWA, Metasploitable 2 e máquinas do VulnHub. Baixe da fonte oficial e confira o hash da imagem quando for publicado",
      },
      {
        id: "cs-laboratorio-isolado--snapshots-e-reversao",
        text: "Snapshots: tirar um limpo antes de começar, nomear com data e motivo e voltar depois do exercício. Snapshot não é backup: depende do disco original",
      },
      {
        id: "cs-laboratorio-isolado--provar-o-isolamento",
        text: "Provar o isolamento em vez de supor: do alvo, tentar alcançar o roteador e um endereço externo e ver falhar; desligar área de transferência e pasta compartilhada",
      },
      {
        id: "cs-laboratorio-isolado--conteineres-no-laboratorio",
        text: "Contêiner para alvo web: sobe rápido, mas compartilha o kernel do hospedeiro. Publicar porta só em `127.0.0.1` e nunca usar contêiner como isolamento para malware",
      },
      {
        id: "cs-laboratorio-isolado--documentacao-reproduzivel",
        text: "Documentação reproduzível: diagrama, tabela de endereços, versões, passos de criação e de destruição. Se você não consegue refazer do zero, o laboratório é frágil",
      },
    ],
    tools: [
      "VirtualBox ou KVM/QEMU com virt-manager",
      "Kali Linux ou Debian como máquina de trabalho",
      "OWASP Juice Shop, DVWA e Metasploitable 2 como alvos",
      "Docker ou Podman para alvos web",
      "Git para versionar o diagrama e os roteiros",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Manual do VirtualBox",
        url: "https://www.virtualbox.org/manual/",
        free: true,
        lang: "en",
        note: "Leia o capítulo de redes virtuais antes de ligar o primeiro alvo.",
      },
      {
        kind: "documentacao",
        title: "Kali Linux: guias de virtualização",
        url: "https://www.kali.org/docs/virtualization/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "VulnHub: perguntas frequentes, com o isolamento da rede",
        url: "https://www.vulnhub.com/faq/",
        free: true,
        lang: "en",
        note: "Pede para não rodar as máquinas em rede de casa nem de produção.",
      },
      {
        kind: "ferramenta",
        title: "OWASP Juice Shop: aplicação vulnerável para treino",
        url: "https://owasp.org/projects/juice-shop",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Metasploitable 2: guia de exploração",
        url: "https://docs.rapid7.com/metasploit/metasploitable-2-exploitability-guide/",
        free: true,
        lang: "en",
        note: "O fabricante avisa para nunca expor a imagem a uma rede hostil.",
      },
    ],
    ai: {
      strategy:
        "A IA ajuda a escrever o roteiro de criação e a revisar a topologia, mas nomes de opção do hipervisor mudam entre versões. Peça sempre o teste que prova cada afirmação de isolamento e rode você mesmo. Se o comando sugerido abre porta para fora, entenda antes de executar.",
      prompt:
        "Revise o isolamento do meu laboratório doméstico de segurança. É meu, roda no meu computador e só tem alvos de treino.\n\nHipervisor e versão: [nome e versão]. Sistema do computador real: [sistema]. Máquinas: [nome, função, placas de rede e modo de cada uma]. Rede de casa: [faixa]. Contêineres e portas publicadas: [lista].\n\nTarefa:\n1. Desenhe a topologia em texto e diga quem alcança quem.\n2. Liste cada caminho pelo qual um alvo vulnerável poderia ser alcançado pela rede de casa ou pela internet, ou alcançá-las. Considere bridge, porta publicada, pasta compartilhada, área de transferência e encaminhamento de porta.\n3. Para cada caminho, dê a correção e um teste que eu rodo para provar que fechou, com o resultado esperado.\n4. Escreva um checklist de 10 linhas para eu conferir antes de ligar um alvo novo.\nRegras: se uma opção depender da versão do hipervisor, diga e aponte a seção do manual. Não sugira expor nenhum alvo.",
    },
    challenge:
      "Monte duas máquinas, uma de trabalho e um alvo de treino, ligadas por uma rede interna. Prove o isolamento com quatro testes registrados: o trabalho alcança o alvo; o alvo não alcança o roteador de casa; o alvo não resolve nem alcança a internet; outro aparelho da casa não alcança o alvo. Tire um snapshot limpo, estrague o alvo de propósito e volte ao estado inicial cronometrando. Entregue um README com o diagrama, a tabela de endereços, os quatro resultados e o tempo de recuperação.",
    mastery: [
      "Escolhe o modo de rede certo para cada máquina e justifica.",
      "Prova o isolamento com teste, não com a tela de configuração.",
      "Volta o laboratório ao estado limpo em minutos.",
      "Reconstrói o ambiente do zero seguindo só a própria documentação.",
    ],
    selfCheck: [
      {
        question: "Por que não usar o modo bridge no alvo vulnerável?",
        answer:
          "Porque em bridge a máquina ganha um endereço na rede de casa, como se fosse mais um aparelho. Qualquer dispositivo da rede consegue alcançá-la e ela alcança todos. Um alvo cheio de falhas conhecidas ali vira porta de entrada. Rede interna ou host-only resolve sem perder o treino.",
      },
      {
        question: "Um contêiner basta para estudar uma amostra de malware?",
        answer:
          "Não. O contêiner compartilha o kernel do computador real, então uma falha do kernel ou uma configuração frouxa pode levar o código para fora. Análise de malware pede máquina virtual dedicada, sem rede externa, sem pasta compartilhada e com snapshot, e aparece só no nível 8 deste roadmap.",
      },
    ],
  }),
];
