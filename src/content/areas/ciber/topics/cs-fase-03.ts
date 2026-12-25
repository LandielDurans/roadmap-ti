import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const CS_FASE_03: Topic[] = [
  defineTopic("cs-metodologia-de-pentest", {
    summary:
      "O que transforma curiosidade em serviço profissional: fases, escopo, regras de engajamento, registro, limpeza e relatório que alguém consegue executar.",
    why: "Um teste sem método encontra o que é fácil, esquece metade do escopo e não consegue repetir o que achou. Pior: pode derrubar um serviço ou sair dos limites sem perceber. O método protege os três lados: quem contratou recebe cobertura e prova, quem testou tem respaldo e quem usa o sistema não sofre. Tudo o que vem neste nível acontece em laboratório próprio, em plataforma de treino ou com autorização por escrito.",
    subtopics: [
      {
        id: "cs-metodologia-de-pentest--fases-do-trabalho",
        text: "As sete fases do PTES: acordo prévio, coleta de informação, modelagem de ameaças, análise de vulnerabilidades, exploração, pós-exploração e relatório. O trabalho volta de fase várias vezes",
      },
      {
        id: "cs-metodologia-de-pentest--escopo-e-regras",
        text: "Escopo e regras de engajamento: alvos exatos, horários, técnicas proibidas, teste de negação de serviço, engenharia social, contatos e palavra de parada. O que não está escrito está fora",
      },
      {
        id: "cs-metodologia-de-pentest--tipos-de-teste",
        text: "Tipos de teste: caixa preta, cinza e branca; externo e interno; e a diferença entre varredura, pentest, red team e auditoria. Cada um responde a uma pergunta diferente",
      },
      {
        id: "cs-metodologia-de-pentest--guias-de-referencia",
        text: "Guias de referência: NIST SP 800-115, PTES, OSSTMM e o OWASP WSTG para web. Usar como lista de cobertura, não como receita cega",
      },
      {
        id: "cs-metodologia-de-pentest--registro-e-evidencia",
        text: "Registro e evidência: diário com hora, origem, comando e resultado; captura de tela com contexto; mínimo de dado sensível; hash dos arquivos coletados",
      },
      {
        id: "cs-metodologia-de-pentest--seguranca-da-operacao",
        text: "Segurança do próprio teste: conferir o alvo antes de cada comando, preferir a prova menos invasiva, parar e avisar ao encontrar invasão real, dado muito sensível ou instabilidade",
      },
      {
        id: "cs-metodologia-de-pentest--limpeza-e-reteste",
        text: "Limpeza e reteste: remover conta, arquivo e ferramenta deixados, entregar a lista do que foi criado e voltar para provar que a correção funcionou",
      },
      {
        id: "cs-metodologia-de-pentest--o-que-a-defesa-viu",
        text: "O que a defesa viu: combinar com o time defensor a comparação entre o diário do teste e os alertas. Etapa sem alerta vira recomendação de detecção",
      },
    ],
    tools: [
      "Modelo de regras de engajamento",
      "Diário em Markdown com data e hora",
      "Ferramenta de captura de tela e de gravação de terminal",
      "Planilha de cobertura baseada no WSTG",
    ],
    resources: [
      {
        kind: "norma",
        title: "NIST SP 800-115: guia de teste e avaliação de segurança",
        url: "https://csrc.nist.gov/pubs/sp/800/115/final",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP Web Security Testing Guide",
        url: "https://owasp.org/projects/web-security-testing-guide",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ISECOM: OSSTMM, metodologia aberta",
        url: "https://www.isecom.org/research.html",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Código Penal: art. 154-A",
        url: "https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm",
        free: true,
        lang: "pt-BR",
        note: "Releia antes de assinar qualquer escopo.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar escopo, montar a planilha de cobertura e criticar o relatório. Ela não decide se um alvo está autorizado: isso está no documento assinado. Não cole dado de cliente em serviço sem contrato que permita; no treino, anonimize por hábito.",
      prompt:
        "Atue como líder técnico que revisa o plano de um pentest de laboratório antes do início.\n\nAutorização: [alvo é meu / plataforma de treino / contrato assinado, descreva]. Alvos: [endereços]. Fora do escopo: [lista]. Janela: [datas]. Objetivo: [pergunta que o teste responde]. Técnicas proibidas: [lista]. Contatos: [quem avisar].\n\nPlano:\n```text\n[cole aqui, por fase]\n```\n\nTarefa:\n1. Diga se dá para começar. Se faltar algo que protege o cliente, o testador ou terceiros, pare e liste.\n2. Aponte onde eu poderia sair do escopo sem perceber: redirecionamento, serviço de terceiro, endereço compartilhado.\n3. Monte a planilha de cobertura: item, referência (WSTG ou SP 800-115), status, evidência esperada.\n4. Para cada etapa com risco de instabilidade, proponha a verificação menos invasiva e o critério de parada.\n5. Liste o que combinar com o time de defesa para medir detecção.\nRegras: não escreva exploit nem comando de ataque. Foco em planejamento, segurança e prova.",
    },
    challenge:
      "Escreva o pacote completo de um pentest contra uma máquina do seu laboratório, como se houvesse cliente: regras de engajamento de duas páginas, plano por fase, planilha de cobertura, modelo de diário e modelo de achado (título, gravidade, evidência, impacto, causa, correção e como retestar). Simule três situações e registre a decisão que tomaria: o serviço caiu, você achou sinal de outra invasão e apareceu um endereço que não está na lista. Peça a outra pessoa para tentar encontrar uma brecha nas regras.",
    mastery: [
      "Define escopo e regras antes do primeiro pacote e recusa trabalho sem eles.",
      "Explica a diferença entre varredura, pentest e red team pelo objetivo.",
      "Mantém um diário que permite a outra pessoa repetir cada achado.",
      "Para um teste na hora certa e comunica do jeito combinado.",
    ],
    selfCheck: [
      {
        question:
          "No meio do teste, o site redireciona para um domínio que não está no escopo. O que fazer?",
        answer:
          "Parar naquele ponto e registrar. O domínio pode ser de outra empresa, e a autorização não cobre. Pergunte ao contato se ele pertence ao cliente e peça a inclusão por escrito antes de continuar.",
      },
      {
        question:
          "Você encontra uma conta estranha e arquivos que parecem de outro invasor. Continua o teste?",
        answer:
          "Não. Pare, preserve o que viu, não apague nada e acione o contato de emergência. Pode ser um incidente real, e continuar mistura os seus rastros com os do invasor. O cliente decide se abre a resposta a incidentes antes de o teste voltar.",
      },
      {
        question: "Qual a diferença entre pentest e red team?",
        answer:
          "O pentest busca o máximo de falhas num escopo, em prazo definido, e costuma ser conhecido pela defesa. O red team persegue um objetivo, imita um adversário e mede se a defesa percebe e reage. Fazer red team onde ainda não há monitoramento costuma ser desperdício.",
      },
    ],
  }),

  defineTopic("cs-osint-e-reconhecimento", {
    summary:
      "Coletar informação pública com finalidade, método e respeito à privacidade, e usar o resultado para encolher o que a organização expõe.",
    why: "Antes de tocar num sistema, quem ataca já sabe muita coisa: nomes de servidores, tecnologias da vaga de emprego, formato do e-mail, código esquecido num repositório. Nada disso exigiu invasão. Quem defende e nunca fez esse levantamento sobre si mesmo se surpreende no pior momento. A mesma técnica, voltada para a própria casa, vira uma lista de coisas para fechar.",
    subtopics: [
      {
        id: "cs-osint-e-reconhecimento--finalidade-e-limites",
        text: "Finalidade e limites: definir a pergunta, coletar só o que responde a ela e tratar dado pessoal segundo a LGPD, mesmo quando público. Levantar a vida de uma pessoa por curiosidade está fora",
      },
      {
        id: "cs-osint-e-reconhecimento--passivo-e-ativo",
        text: "Passivo e ativo: consultar terceiros não toca no alvo; resolver nomes e abrir páginas já deixa rastro nele. O ativo só com autorização",
      },
      {
        id: "cs-osint-e-reconhecimento--dominios-e-certificados",
        text: "Domínios: whois do Registro.br, registros DNS, subdomínios em registros públicos de certificados (Certificate Transparency). Nome esquecido de homologação é achado clássico",
      },
      {
        id: "cs-osint-e-reconhecimento--pessoas-e-empresa",
        text: "Pessoas e empresa: vaga que revela tecnologia, documento com metadado, organograma e padrão de e-mail. O interesse é a exposição da organização, não o perfil de ninguém",
      },
      {
        id: "cs-osint-e-reconhecimento--codigo-e-segredos",
        text: "Código e segredos expostos: repositório público, histórico do Git e imagem de contêiner. Encontrou credencial: não use, avise e trate como vazada",
      },
      {
        id: "cs-osint-e-reconhecimento--validar-e-registrar",
        text: "Validar e registrar: fonte, data, grau de confiança e segunda confirmação. Dado antigo, homônimo e página falsa enganam; captura com endereço e hora preserva a prova",
      },
      {
        id: "cs-osint-e-reconhecimento--reduzir-a-exposicao",
        text: "Reduzir a exposição: inventário do que é público, retirar o desnecessário, limpar metadado, revisar vaga, publicar `security.txt` e monitorar domínio parecido e certificado novo",
      },
      {
        id: "cs-osint-e-reconhecimento--rastro-e-deteccao",
        text: "Rastro e detecção: a fase passiva é quase invisível para o alvo; a ativa aparece no DNS e no servidor web. Isca, como um endereço falso, ajuda a perceber coleta",
      },
    ],
    tools: [
      "Whois do Registro.br",
      "`dig` e consulta a registros de certificados",
      "ExifTool para metadados",
      "Amass ou Subfinder, só em domínio autorizado",
      "Planilha com fonte, data e confiança",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "Registro.br: whois",
        url: "https://registro.br/tecnologia/ferramentas/whois/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MITRE ATT&CK: tática de reconhecimento",
        url: "https://attack.mitre.org/tactics/TA0043/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 9116: `security.txt`",
        url: "https://www.rfc-editor.org/info/rfc9116/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "LGPD",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
        free: true,
        lang: "pt-BR",
        note: "Dado público também tem regra: veja o art. 7º, parágrafos 3º e 4º.",
      },
      {
        kind: "documentacao",
        title: "CERT.br: fascículo Privacidade",
        url: "https://cartilha.cert.br/fasciculos/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para organizar o que você coletou, apontar contradição e transformar exposição em recomendação. Ela mistura homônimos e inventa ligação entre dados, então cada afirmação precisa da fonte ao lado. Não peça nem aceite perfil de pessoa: o objeto é a organização que autorizou.",
      prompt:
        "Organize um levantamento de exposição pública da MINHA organização ou de um domínio meu. Autorização: [descreva]. Não quero perfil de pessoas.\n\nPergunta que quero responder: [ex.: o que alguém de fora descobre sobre nossa infraestrutura?].\nItens coletados:\n```text\n[item | fonte | data | como cheguei nele]\n```\n\nTarefa:\n1. Agrupe em: domínios e serviços, tecnologia, documentos e metadados, código e segredos, processo e fornecedores.\n2. Marque confiança alta, média ou baixa, com o motivo. Aponte duplicado, desatualizado e possível homônimo.\n3. Para cada item, diga o que ele facilita para um atacante em uma frase, sem ensinar o ataque.\n4. Proponha a redução: remover, restringir, trocar credencial, mudar processo ou aceitar com motivo. Ordene pelo efeito.\n5. Sugira o que monitorar para notar exposição nova.\nRegras: não complete lacuna com suposição. Se um item for dado pessoal desnecessário para a pergunta, mande descartar.",
    },
    challenge:
      "Faça o levantamento sobre você mesmo ou sobre um domínio seu. Limite a duas horas e use só fontes públicas. Entregue uma tabela com item, fonte, data, confiança e risco, e um plano de redução com ao menos cinco ações já executadas (metadado limpo, repositório corrigido, perfil ajustado, registro DNS antigo removido, `security.txt` publicado). Repita a coleta depois e mostre o que sumiu, o que ficou em cache e o que não dá para remover. Não inclua dados de outras pessoas.",
    mastery: [
      "Diz a finalidade da coleta e descarta o que não serve a ela.",
      "Separa fato confirmado, indício e suposição, com fonte e data.",
      "Explica quais passos do reconhecimento tocam no alvo.",
      "Transforma cada exposição em uma ação de redução ou de monitoramento.",
    ],
    selfCheck: [
      {
        question: "A informação é pública. Então posso coletar e guardar à vontade?",
        answer:
          "Não. A LGPD também vale para dado pessoal público: é preciso respeitar a finalidade, a boa-fé e o interesse que levou à publicação. Colete o mínimo para a pergunta, guarde com proteção e apague no prazo combinado.",
      },
      {
        question:
          "Você achou uma chave de acesso no histórico de um repositório público do cliente. Testa para ver se funciona?",
        answer:
          "Só se as regras de engajamento permitirem uso de credencial encontrada, e do jeito menos invasivo. Fora disso, avise na hora. De qualquer forma, a chave deve ser tratada como vazada e trocada, porque apagar o arquivo não apaga o histórico nem as cópias.",
      },
    ],
  }),

  defineTopic("cs-varredura-e-enumeracao", {
    summary:
      "Descobrir quais máquinas e serviços existem num alvo autorizado, o que cada um é e o que ele conta, com método e sem confiar cegamente na ferramenta.",
    why: "A maioria das travas em laboratório e boa parte das falhas esquecidas em teste real vem de enumeração apressada. A porta 8443 que ninguém olhou, o UDP que ninguém varreu, a versão que a ferramenta chutou. Para quem defende, saber o que uma varredura mostra é saber o que qualquer curioso já sabe sobre a rede. E ela deixa rastro, que é a chance de perceber cedo.",
    subtopics: [
      {
        id: "cs-varredura-e-enumeracao--descoberta-de-hosts",
        text: 'Descoberta de máquinas: na rede local, ARP encontra quase tudo; através de roteador, ICMP e TCP podem ser filtrados. "Não respondeu" não é o mesmo que "não existe"',
      },
      {
        id: "cs-varredura-e-enumeracao--estados-de-porta",
        text: "Estados do Nmap: aberta, fechada, filtrada, não filtrada, aberta ou filtrada, fechada ou filtrada. O que cada resposta de pacote permite concluir",
      },
      {
        id: "cs-varredura-e-enumeracao--tcp-e-udp",
        text: "Tipos de varredura: conexão completa, SYN e UDP. UDP é lento e ambíguo, mas DNS, SNMP e outros serviços importantes estão lá; amostrar as portas certas",
      },
      {
        id: "cs-varredura-e-enumeracao--versao-e-scripts",
        text: "Versão e scripts: a identificação compara respostas com uma base e pode errar. Scripts do Nmap têm categorias; os intrusivos podem derrubar serviço e exigem combinação prévia",
      },
      {
        id: "cs-varredura-e-enumeracao--enumerar-por-servico",
        text: "Enumerar por serviço: web, compartilhamento de arquivos, correio, banco, DNS e gestão. Para cada um, a pergunta é: quem entra sem senha, o que ele revela e que versão é",
      },
      {
        id: "cs-varredura-e-enumeracao--ritmo-e-impacto",
        text: "Ritmo e impacto: equipamento antigo, impressora e controlador industrial podem travar com varredura comum. Começar devagar, combinar a janela e nunca varrer rede industrial sem os responsáveis",
      },
      {
        id: "cs-varredura-e-enumeracao--registro-e-comparacao",
        text: "Registro e comparação: salvar todas as saídas, anotar o comando exato, comparar com o inventário e com a varredura anterior. Porta nova sem dono é achado",
      },
      {
        id: "cs-varredura-e-enumeracao--detectar-varredura",
        text: "Detectar varredura: muitas portas ou máquinas tocadas pela mesma origem, conexões sem dados, assinatura no Suricata e registro do firewall. Reduzir o que responde ajuda mais que bloquear a origem",
      },
    ],
    tools: [
      "Nmap e `ndiff`",
      "Wireshark para ver o que a varredura faz",
      "Suricata ou Zeek do lado da defesa",
      "Metasploitable 2 e máquinas do VulnHub em rede isolada",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Nmap Network Scanning",
        url: "https://nmap.org/book/toc.html",
        free: true,
        lang: "en",
        note: "Parte do livro oficial aberta para leitura.",
      },
      {
        kind: "documentacao",
        title: "Nmap: manual de referência em português",
        url: "https://nmap.org/man/pt_BR/index.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Nmap: os estados de porta",
        url: "https://nmap.org/book/man-port-scanning-basics.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MITRE ATT&CK T1046: descoberta de serviços de rede",
        url: "https://attack.mitre.org/techniques/T1046/",
        free: true,
        lang: "en",
        note: "Traz mitigação e detecção.",
      },
      {
        kind: "ferramenta",
        title: "VulnHub: máquinas para laboratório local",
        url: "https://www.vulnhub.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        'Dê à IA a saída completa da varredura do seu laboratório e peça o que ficou sem resposta, em vez de "o que atacar". Ela ajuda a não esquecer serviço, mas trata a versão estimada como certeza. Confirme cada identificação por um segundo caminho.',
      prompt:
        "Me ajude a organizar a enumeração de uma máquina do meu laboratório ou de plataforma de treino. Alvo: [nome da máquina e onde ela roda]. Está isolada: [sim, descreva].\n\nSaída da varredura:\n```text\n[cole aqui, com o comando usado]\n```\nInventário esperado, se eu tiver: [lista].\n\nTarefa:\n1. Monte uma tabela: porta, protocolo, estado, serviço, versão, confiança na identificação e como confirmar.\n2. Aponte o que a varredura não cobriu (UDP, portas altas, IPv6, nome de host virtual) e se vale cobrir.\n3. Para cada serviço, faça as 3 perguntas de enumeração mais úteis e diga que resposta mudaria o próximo passo.\n4. Do lado da defesa, para cada serviço: ele precisa existir? Precisa estar exposto? O que registrar?\n5. Diga que rastro esta varredura deixou e como eu a detectaria com firewall, Zeek ou Suricata.\nRegras: não escreva exploit. Marque como hipótese tudo que veio só do banner.",
    },
    challenge:
      "No laboratório, varra uma máquina de treino três vezes: varredura rápida, completa em TCP e amostra em UDP. Capture o tráfego e registre os alertas do lado da defesa. Entregue uma tabela de serviços com a confirmação manual de cada um, ao menos um caso em que a ferramenta errou ou ficou em dúvida, a comparação do que cada varredura achou e custou em tempo, e uma regra ou consulta que detecta a varredura completa. Depois feche tudo que não tem motivo para existir e mostre a nova varredura.",
    mastery: [
      "Interpreta cada estado de porta pelo pacote que o originou.",
      "Confirma versão e serviço por um segundo caminho antes de concluir.",
      "Ajusta tipo e ritmo da varredura ao alvo e à janela combinada.",
      "Escreve uma consulta que detecta a própria varredura.",
    ],
    selfCheck: [
      {
        question: "O Nmap mostra uma porta UDP como `open|filtered`. O que isso quer dizer?",
        answer:
          "Que não veio resposta. Em UDP, uma porta aberta pode ficar em silêncio se o pacote não fizer sentido para o serviço, e um firewall que descarta também fica em silêncio. Para decidir, envie uma pergunta própria do protocolo, com detecção de versão, ou olhe no próprio servidor.",
      },
      {
        question: "A varredura diz que o serviço é de uma versão vulnerável. Já é um achado?",
        answer:
          "Ainda não. O banner pode estar errado ou ser mantido pela distribuição, que corrige a falha sem mudar o número da versão. Confira o pacote instalado ou faça uma verificação segura. Relatar versão sem confirmar gera falso positivo e desgasta a confiança.",
      },
    ],
  }),

  defineTopic("cs-exploracao-em-laboratorio", {
    summary:
      'Sair do "parece vulnerável" para a prova controlada, dentro do laboratório: entender a causa, medir o impacto com o mínimo de invasão e escrever a correção.',
    why: "Explorar é a parte famosa do trabalho e a mais curta. Quem roda um módulo pronto sem entender não sabe por que falhou, não percebe quando pode derrubar o serviço e não consegue recomendar o conserto. O valor está na cadeia de raciocínio: hipótese, teste, prova, causa, correção e detecção. Tudo aqui vale só para alvo de treino ou com autorização por escrito.",
    subtopics: [
      {
        id: "cs-exploracao-em-laboratorio--da-hipotese-a-prova",
        text: 'Da hipótese à prova: "se a versão for esta e a função estiver ligada, então isto acontece". Definir antes o que confirma e o que derruba a hipótese',
      },
      {
        id: "cs-exploracao-em-laboratorio--ler-antes-de-rodar",
        text: "Ler antes de rodar: código de prova de conceito público pode estar errado, ser instável ou esconder armadilha para quem executa. Entender cada linha ou não usar",
      },
      {
        id: "cs-exploracao-em-laboratorio--estrutura-do-metasploit",
        text: "Metasploit no laboratório: módulo, alvo, opções, verificação com `check` quando existe e sessão. Usar para aprender a estrutura, e refazer o raciocínio sem ele",
      },
      {
        id: "cs-exploracao-em-laboratorio--shell-e-conexao",
        text: "Conceito de shell direto e reverso: quem inicia a conexão e por que a saída filtrada atrapalha o segundo. É também a explicação de por que controlar a saída é boa defesa",
      },
      {
        id: "cs-exploracao-em-laboratorio--prova-minima",
        text: "Prova mínima: nome da máquina, usuário e hora bastam. Não ler dado de verdade, não alterar, não deixar porta aberta. Parar assim que o impacto ficou demonstrado",
      },
      {
        id: "cs-exploracao-em-laboratorio--quando-nao-funciona",
        text: "Quando não funciona: versão errada, arquitetura, proteção ativa, rede ou hipótese falsa. Mudar uma coisa por vez, anotar e voltar à enumeração",
      },
      {
        id: "cs-exploracao-em-laboratorio--rastros-e-deteccao",
        text: "Rastros: processo estranho filho do serviço, conexão de saída inesperada, erro no log e arquivo novo em pasta temporária. Procurar cada um logo depois do teste",
      },
      {
        id: "cs-exploracao-em-laboratorio--da-causa-a-correcao",
        text: "Da causa à correção: atualizar, desligar a função, corrigir a configuração ou o código, e provar que o mesmo teste agora falha sem quebrar o serviço",
      },
    ],
    tools: [
      "Metasploitable 2 ou máquina do VulnHub em rede interna",
      "Metasploit Framework",
      "Wireshark e logs do alvo durante o teste",
      "Snapshot do alvo antes de cada tentativa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Metasploit: documentação oficial",
        url: "https://docs.metasploit.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "OffSec: Metasploit Unleashed",
        url: "https://www.offsec.com/metasploit-unleashed/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Metasploitable 2: alvo de laboratório",
        url: "https://docs.rapid7.com/metasploit/metasploitable-2/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "TryHackMe: salas guiadas em ambiente autorizado",
        url: "https://tryhackme.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MITRE ATT&CK T1190: exploração de aplicação exposta",
        url: "https://attack.mitre.org/techniques/T1190/",
        free: true,
        lang: "en",
        note: "Leia mitigação e detecção.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para explicar a causa da falha, revisar a sua hipótese e montar o plano de detecção e correção. Não peça exploit pronto: além de ser o oposto do aprendizado, ela erra detalhe e você não saberá qual. Diga sempre que o alvo é de laboratório e descreva o isolamento.",
      prompt:
        "Quero entender uma falha conhecida no meu laboratório isolado e aprender a corrigi-la e detectá-la.\n\nAlvo de treino: [nome e onde roda]. Falha: [CVE ou nome público]. Serviço e versão confirmada: [como confirmei]. Minha hipótese: [se... então...]. O que já tentei e o que aconteceu: [resumo].\n\nAviso oficial do fabricante ou registro da CVE:\n```text\n[cole aqui]\n```\n\nTarefa:\n1. Explique a causa da falha para alguém que programa mas não é da área: que confiança foi quebrada e em que ponto.\n2. Critique minha hipótese: que condição falta conferir? Que resultado a derrubaria?\n3. Diga que impacto ela permite e qual é a prova mínima, sem ler nem alterar dado.\n4. Liste os rastros esperados em processo, rede, arquivo e log, e uma consulta para procurar cada um.\n5. Dê a correção definitiva, a mitigação temporária e o teste que mostra que fechou.\nRegras: não escreva exploit nem carga pronta; explique em nível de conceito e aponte o laboratório ou a documentação oficial. Se não conhecer a falha, diga.",
    },
    challenge:
      "Escolha uma falha conhecida de uma máquina de treino e entregue o dossiê completo: hipótese, confirmação da versão por dois caminhos, explicação da causa, prova mínima no seu laboratório, linha do tempo com os logs do alvo e a captura de rede, uma regra de detecção que dispara no teste, a correção aplicada e a prova de que o mesmo teste falha depois. Inclua uma seção com o que não deu certo e o que você aprendeu com isso. Restaure o snapshot no fim.",
    mastery: [
      "Explica a causa da falha sem citar o nome da ferramenta.",
      "Escreve o que confirmaria e o que derrubaria a hipótese antes de testar.",
      "Demonstra impacto com a menor intervenção possível.",
      "Encontra no log e na rede o rastro do próprio teste.",
      "Corrige e prova que o teste anterior falha.",
    ],
    selfCheck: [
      {
        question:
          "Por que ler o código de uma prova de conceito antes de executá-la, mesmo no laboratório?",
        answer:
          "Porque ela pode ter comando escondido, apagar arquivo, falar com servidor de outra pessoa ou simplesmente derrubar o serviço. Ler mostra a condição para funcionar e o que ela altera. Se há um trecho que você não entende, a resposta é estudar, não rodar.",
      },
      {
        question: "O módulo falhou. A máquina não é vulnerável?",
        answer:
          "Não dá para concluir. Pode ser versão, arquitetura, opção errada, rede ou proteção ativa. Volte à hipótese e teste cada condição separadamente. No relatório, escreva o que foi testado e o que ficou sem resposta, em vez de declarar o alvo seguro.",
      },
      {
        question:
          "Como a filtragem de saída atrapalha um atacante que já executou código no servidor?",
        answer:
          "Muitas técnicas dependem de o servidor abrir uma conexão para fora, para receber comandos ou baixar arquivo. Se só há saída para destinos conhecidos, essa conexão falha e gera registro. A falha original continua lá, mas o estrago diminui e a defesa ganha tempo.",
      },
    ],
  }),

  defineTopic("cs-escalacao-de-privilegios", {
    summary:
      "Entender por que um acesso limitado vira controle total, reconhecer as configurações que permitem isso em Linux e Windows e fechá-las, em máquinas suas, de treino ou com autorização por escrito.",
    why: "Raramente a primeira entrada já vem com poder de administrador. O que decide o tamanho do estrago é o caminho entre o usuário comum e o root. Quase sempre esse caminho é configuração, não falha sofisticada: uma permissão a mais, uma senha num arquivo, um serviço antigo. Quem sabe procurar esses caminhos em casa consegue fechá-los antes.",
    subtopics: [
      {
        id: "cs-escalacao-de-privilegios--vertical-e-horizontal",
        text: "Vertical (mais poder) e horizontal (conta de outra pessoa). Perguntar sempre: quem sou, a que grupos pertenço, o que roda com mais poder que eu e o que eu consigo alterar disso",
      },
      {
        id: "cs-escalacao-de-privilegios--causas-no-linux",
        text: "Causas comuns no Linux: arquivo SUID desnecessário, regra de `sudo` larga, tarefa do root que chama arquivo gravável, capability exagerada, grupo poderoso como `docker` e kernel desatualizado",
      },
      {
        id: "cs-escalacao-de-privilegios--causas-no-windows",
        text: "Causas comuns no Windows: serviço com permissão fraca, caminho de serviço com espaço e sem aspas, pasta de programa gravável, privilégio de token exagerado e política de instalação sempre elevada",
      },
      {
        id: "cs-escalacao-de-privilegios--segredos-esquecidos",
        text: "Segredos esquecidos: histórico do shell, arquivo de configuração, roteiro de cópia, variável de ambiente e senha reaproveitada. É um dos caminhos mais comuns e mais simples de fechar",
      },
      {
        id: "cs-escalacao-de-privilegios--enumerar-com-metodo",
        text: "Enumerar com método: manual primeiro, para aprender o que cada item significa; script de apoio depois, como lista de conferência. Script gera ruído e muito falso positivo",
      },
      {
        id: "cs-escalacao-de-privilegios--corrigir-a-causa",
        text: "Corrigir a causa: retirar permissão, restringir a regra, mover o arquivo, usar conta de serviço dedicada e atualizar. Depois, procurar o mesmo padrão nas outras máquinas",
      },
      {
        id: "cs-escalacao-de-privilegios--detectar-a-elevacao",
        text: "Detectar: processo com root filho de serviço comum, uso incomum de `sudo`, mudança em serviço ou tarefa e privilégio especial em logon inesperado (evento 4672). `auditd` e Sysmon ajudam",
      },
      {
        id: "cs-escalacao-de-privilegios--limites-do-kernel",
        text: "Falha de kernel no laboratório: por que pode travar a máquina, por que vem por último e por que a resposta de quem defende é atualizar e reduzir superfície",
      },
    ],
    tools: [
      "Máquinas de treino do TryHackMe, Hack The Box e VulnHub",
      "`find`, `getcap`, `sudo -l`, `systemctl`",
      "AccessChk e `icacls` no Windows",
      "Lynis para achar o mesmo problema pelo lado da defesa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MITRE ATT&CK: escalação de privilégios",
        url: "https://attack.mitre.org/tactics/TA0004/",
        free: true,
        lang: "en",
        note: "Cada técnica traz mitigação e detecção.",
      },
      {
        kind: "documentacao",
        title: "MITRE ATT&CK M1026: gestão de contas privilegiadas",
        url: "https://attack.mitre.org/mitigations/M1026/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Sysinternals AccessChk",
        url: "https://learn.microsoft.com/en-us/sysinternals/downloads/accesschk",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "pwn.college: Linux Luminarium",
        url: "https://pwn.college/linux-luminarium/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: identidade de processos",
        url: "https://man7.org/linux/man-pages/man7/credentials.7.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para explicar por que uma configuração é perigosa e qual é a correção mínima, a partir da saída que você coletou. Ela tende a listar dezenas de caminhos; faça-a ordenar por evidência. Não use a resposta como roteiro sem entender: o objetivo do nível é você reconhecer o padrão sozinho.",
      prompt:
        "Analise a configuração de uma máquina de treino, que é minha ou de plataforma autorizada, do ponto de vista de quem vai corrigi-la.\n\nSistema: [Linux ou Windows, versão]. Usuário atual e grupos: [saída]. Função da máquina: [descreva].\nDados coletados:\n```text\n[SUID, capabilities, regras de sudo, tarefas agendadas com permissões, ou serviços e permissões no Windows]\n```\n\nTarefa:\n1. Para cada item, diga se é normal desta distribuição ou desta função, ou se foge do padrão. Explique como eu confirmo.\n2. Nos que fogem, explique em conceito por que um usuário comum ganharia mais poder. Não escreva a sequência de comandos do abuso.\n3. Dê a correção mínima, o que ela pode quebrar e como testar que a função continua.\n4. Escreva como detectar a tentativa: evento, campo e consulta para `auditd` ou Sysmon.\n5. Proponha uma verificação automática para achar o mesmo padrão em 50 máquinas.\nRegras: ordene por evidência, não por fama da técnica. Diga o que os dados não permitem concluir.",
    },
    challenge:
      "Prepare no laboratório uma máquina Linux e introduza de propósito quatro configurações fracas: um SUID desnecessário, uma regra de `sudo` larga, uma tarefa do root que chama arquivo gravável e uma senha num arquivo de configuração. Escreva um roteiro que encontre as quatro numa máquina limpa e na preparada, sem falso positivo que você não saiba explicar. Corrija cada uma com teste de que a função original continua, e crie uma regra do `auditd` ou consulta que registre o abuso. Entregue roteiro, tabela de causa e correção e a prova de detecção.",
    mastery: [
      "Explica por que cada configuração fraca entrega poder a mais.",
      "Encontra os caminhos por enumeração manual antes de usar script de apoio.",
      "Corrige sem quebrar a função e prova os dois lados.",
      "Aponta o evento que denunciaria a elevação.",
    ],
    selfCheck: [
      {
        question: "Por que pertencer ao grupo `docker` é quase o mesmo que ser root?",
        answer:
          "Porque quem fala com o serviço do Docker, que roda como root por padrão, pode pedir um contêiner com acesso ao sistema de arquivos do hospedeiro. A documentação do próprio Docker avisa disso. A saída é tratar o grupo como administrativo, usar modo sem root ou outra ferramenta com menos poder.",
      },
      {
        question:
          "Um roteiro executado pelo root tem dono root e só leitura para os outros. Está seguro?",
        answer:
          "Depende do caminho todo. Se ele chama um programa sem caminho completo, lê um arquivo gravável ou mora numa pasta gravável por outro usuário, ainda dá para influenciar o que o root executa. A revisão precisa seguir cada arquivo e pasta que ele toca.",
      },
    ],
  }),

  defineTopic("cs-engenharia-social-e-phishing", {
    summary:
      "Como a manipulação funciona, por que pessoas competentes caem e como montar defesa que não dependa de ninguém acertar sempre.",
    why: "O golpe por mensagem continua funcionando porque explora pressa, autoridade e boa vontade, não burrice. Culpar quem clicou faz a próxima vítima esconder o que houve, e aí o incidente cresce em silêncio. A boa defesa junta três coisas: barreira técnica que segura a maior parte, pessoas que reconhecem e avisam rápido, e processo que limita o dano quando alguém erra.",
    subtopics: [
      {
        id: "cs-engenharia-social-e-phishing--gatilhos-e-pretextos",
        text: "Gatilhos: urgência, autoridade, medo, recompensa, ajuda e rotina. O pretexto encaixa num processo que já existe, como boleto, currículo, entrega ou suporte",
      },
      {
        id: "cs-engenharia-social-e-phishing--formas-do-golpe",
        text: "Formas: e-mail em massa, dirigido, por SMS, por voz, por QR code, por aplicativo de conversa e a fraude do falso chefe ou fornecedor. Voz e vídeo gerados por IA deixam o pretexto mais convincente",
      },
      {
        id: "cs-engenharia-social-e-phishing--reconhecer-sem-paranoia",
        text: "Reconhecer: remetente real, domínio parecido, pedido fora do processo e pressa. Texto sem erro não prova nada. A regra que mais ajuda é confirmar por outro canal",
      },
      {
        id: "cs-engenharia-social-e-phishing--barreiras-no-email",
        text: "Barreiras no e-mail: SPF diz quem envia, DKIM assina e DMARC liga os dois ao remetente visível e define o que fazer na falha. Não protegem contra domínio parecido nem conta legítima invadida",
      },
      {
        id: "cs-engenharia-social-e-phishing--barreiras-na-conta",
        text: "Barreiras na conta: passkey ou chave de segurança, bloqueio de login antigo, alerta de regra de encaminhamento nova e dupla aprovação para pagamento e troca de dados bancários",
      },
      {
        id: "cs-engenharia-social-e-phishing--reportar-e-responder",
        text: "Reportar e responder: botão fácil, agradecimento a quem avisa, retirada da mensagem das outras caixas, encerramento de sessão, troca de credencial e busca por quem mais recebeu",
      },
      {
        id: "cs-engenharia-social-e-phishing--treinar-e-medir",
        text: "Treinar e medir: conversa curta e frequente, simulação autorizada, com RH e jurídico cientes, sem isca cruel e sem punição. A medida que importa é quantos avisam e em quanto tempo",
      },
    ],
    tools: [
      "Cabeçalhos de e-mail do próprio provedor",
      "`dig` para ler SPF, DKIM e DMARC de um domínio seu",
      "Fascículos e slides do CERT.br",
      "Roteiro de resposta a phishing em uma página",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "CERT.br: fascículos sobre golpes, com slides",
        url: "https://cartilha.cert.br/fasciculos/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "NCSC (Reino Unido): defesa contra phishing em camadas",
        url: "https://www.ncsc.gov.uk/guidance/phishing",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MITRE ATT&CK T1566: phishing, mitigação e detecção",
        url: "https://attack.mitre.org/techniques/T1566/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-50: programa de aprendizado em segurança",
        url: "https://csrc.nist.gov/pubs/sp/800/50/r1/final",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para criar material de treinamento, revisar o processo de resposta e analisar uma mensagem suspeita que você recebeu, sem abrir anexos nem links. Não peça mensagens de isca prontas: para simular, use a ferramenta e os modelos aprovados pela organização, com autorização. Remova dados pessoais antes de colar.",
      prompt:
        "Me ajude a melhorar a defesa contra golpes por mensagem em [tipo de organização, número aproximado de pessoas].\n\nProcessos que costumam ser alvo: [pagamento, folha, suporte, compras]. Barreiras atuais: [e-mail, segundo fator, aprovação dupla]. Como as pessoas avisam hoje: [canal]. Último caso, já anonimizado: [o que aconteceu, em quanto tempo alguém avisou].\n\nTarefa:\n1. Para cada processo, diga o ponto em que uma única pessoa enganada causa dano e proponha uma mudança que quebre esse ponto.\n2. Separe as medidas em: barreira técnica, processo e treinamento. Ordene pelo efeito e pelo esforço.\n3. Escreva um roteiro de resposta de uma página: quem avisa, quem age, o que fazer nos primeiros 15 e 60 minutos, o que registrar.\n4. Escreva uma conversa de treinamento de 10 minutos, em tom respeitoso, com 3 perguntas para o grupo.\n5. Proponha 3 medidas de resultado, sem expor nem punir quem erra.\nRegras: não escreva mensagem de golpe nem modelo de isca. Não culpe o usuário.",
    },
    challenge:
      "Monte um pacote de defesa para uma organização pequena, real com autorização ou fictícia: roteiro de resposta de uma página, regra de confirmação por outro canal para pagamento e troca de senha, treinamento de dez minutos com material do CERT.br e uma análise do SPF, DKIM e DMARC de um domínio seu, com a correção. Pegue três golpes que você já recebeu, cubra os dados pessoais e explique o gatilho, o sinal que denunciava e que barreira o teria parado. Apresente a alguém fora da área e ajuste o que ele não entendeu.",
    mastery: [
      "Explica o gatilho de um golpe sem culpar a vítima.",
      "Lê SPF, DKIM e DMARC de um domínio e diz o que cada um não cobre.",
      "Desenha um processo em que uma pessoa enganada, sozinha, não causa o dano.",
      "Conduz a resposta a um clique, da sessão encerrada à busca por outros atingidos.",
    ],
    selfCheck: [
      {
        question: "O e-mail passou em SPF, DKIM e DMARC. É confiável?",
        answer:
          "Não necessariamente. Isso prova que ele saiu de um servidor autorizado pelo domínio do remetente. O golpista pode ter registrado um domínio parecido e configurado tudo certo, ou ter invadido a conta de um fornecedor real. O pedido em si ainda precisa ser conferido por outro canal.",
      },
      {
        question: "Na simulação, menos gente clicou que no mês passado. A defesa melhorou?",
        answer:
          "Talvez, mas a isca pode só ter sido mais fácil. Olhe também quantos avisaram e em quanto tempo o primeiro aviso chegou. Um aviso em cinco minutos permite retirar a mensagem de todas as caixas, mesmo que alguém já tenha clicado.",
      },
    ],
  }),

  defineTopic("cs-ctfs-e-writeups", {
    summary:
      "Usar desafios e máquinas de treino para aprender de verdade, e escrever writeups que ensinam, respeitam as regras e provam competência.",
    why: "CTF treina persistência, leitura e curiosidade como nenhum curso. Também vicia em adivinhar a pegadinha, que não existe no trabalho real. O equilíbrio é tratar cada desafio como uma pequena investigação e terminar com um texto que explica a causa e a defesa. Um writeup claro mostra mais a um recrutador que uma posição no placar.",
    subtopics: [
      {
        id: "cs-ctfs-e-writeups--formatos-de-ctf",
        text: "Formatos: por categorias (web, criptografia, forense, engenharia reversa, binário), ataque e defesa entre times e máquinas para treinar sozinho. O que cada um ensina",
      },
      {
        id: "cs-ctfs-e-writeups--escolher-pelo-objetivo",
        text: "Escolher pelo objetivo: PortSwigger para web, pwn.college para baixo nível, CryptoHack para criptografia, OverTheWire para terminal, picoCTF para começar, TryHackMe e Hack The Box para máquinas",
      },
      {
        id: "cs-ctfs-e-writeups--metodo-de-resolucao",
        text: "Método: enumerar tudo, escrever hipóteses, testar a mais barata e limitar o tempo. Quando travar, voltar à última certeza em vez de tentar ferramenta aleatória",
      },
      {
        id: "cs-ctfs-e-writeups--regras-da-plataforma",
        text: "Regras da plataforma: atacar só o alvo indicado, não atrapalhar outros participantes, não publicar solução de máquina ativa nem a flag. Violar regra tira você da plataforma e do processo seletivo",
      },
      {
        id: "cs-ctfs-e-writeups--estrutura-de-writeup",
        text: "Estrutura do writeup: contexto, caminho percorrido com os erros, causa da falha, correção, detecção e lição. O leitor precisa aprender mesmo sem repetir o desafio",
      },
      {
        id: "cs-ctfs-e-writeups--do-ctf-ao-trabalho",
        text: "Do CTF ao trabalho real: no trabalho há escopo, risco de derrubar, relatório e conserto. Para cada desafio, responder: onde isso aparece fora daqui e como eu defenderia",
      },
      {
        id: "cs-ctfs-e-writeups--time-e-rotina",
        text: "Time e rotina: dividir por categoria, compartilhar notas, revisar a solução dos outros depois e refazer do zero, uma semana mais tarde, o que só saiu com ajuda",
      },
    ],
    tools: [
      "picoCTF, OverTheWire e CryptoHack",
      "Hack The Box e TryHackMe",
      "CyberChef para converter dados",
      "Repositório Git com modelo de writeup",
    ],
    resources: [
      {
        kind: "curso",
        title: "pwn.college: curso aberto por desafios",
        url: "https://pwn.college/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "OverTheWire: wargames",
        url: "https://overthewire.org/wargames/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "CryptoHack: criptografia por desafios",
        url: "https://cryptohack.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OverTheWire: regras",
        url: "https://overthewire.org/rules/",
        free: true,
        lang: "en",
        note: "Exemplo curto do que uma plataforma espera de você.",
      },
      {
        kind: "documentacao",
        title: "Hack The Box: central de ajuda e regras de publicação",
        url: "https://help.hackthebox.com/en/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça pista sobre conceito, nunca a flag. Combine um limite, como uma pista a cada 40 minutos, e escreva sua hipótese antes de perguntar. Depois de resolver, use a IA para criticar o writeup e apontar passo que você pulou. Em competição, confira se a regra permite usar IA.",
      prompt:
        "Revise meu writeup de um desafio de treino já encerrado ou cuja publicação é permitida pela plataforma [nome da plataforma]. Público: [quem está começando / quem já trabalha na área].\n\n```text\n[cole o writeup]\n```\n\nTarefa:\n1. Aponte onde o leitor se perde: salto de raciocínio, comando sem explicação, conclusão sem evidência.\n2. Verifique se expliquei a causa da falha, e não só a sequência de passos. Se não, faça as perguntas que me levariam a ela.\n3. Diga se a seção de correção e a de detecção são específicas o bastante para alguém aplicar.\n4. Aponte o que devo remover: flag, senha, dado de terceiro, solução de máquina ativa.\n5. Sugira um título e um resumo de 3 linhas honestos.\nRegras: não reescreva o texto inteiro; marque o trecho e explique. Não invente passo que eu não descrevi.",
    },
    challenge:
      "Resolva cinco desafios de categorias diferentes em plataformas de treino e escreva um writeup para cada um, com caminho percorrido, um erro seu, causa, correção e detecção. Refaça um deles uma semana depois, sem consultar nada, e compare o tempo. Publique ao menos dois, conferindo antes a regra da plataforma e removendo flags e senhas. Peça a alguém mais novo na área para seguir um deles e corrija os pontos em que a pessoa travou.",
    mastery: [
      "Resolve um desafio explicando cada decisão, não só o resultado.",
      "Escreve um writeup com causa, correção e detecção.",
      "Confere e cumpre as regras de publicação da plataforma.",
      "Refaz sozinho, dias depois, o que resolveu com ajuda.",
    ],
    selfCheck: [
      {
        question:
          "Você resolveu uma máquina que ainda está ativa na plataforma. Pode publicar a solução?",
        answer:
          "Em geral, não. As plataformas costumam permitir publicação só depois que a máquina é aposentada. Escreva agora, enquanto lembra, deixe guardado e confira a regra antes de publicar. Respeitar isso faz parte da reputação profissional.",
      },
      {
        question: "Por que incluir no writeup o que não funcionou?",
        answer:
          "Porque o caminho errado mostra como você pensa e economiza o tempo de quem lê. Também é honesto: um texto em que tudo dá certo de primeira ensina pouco e não convence quem conhece o trabalho.",
      },
    ],
  }),
];
