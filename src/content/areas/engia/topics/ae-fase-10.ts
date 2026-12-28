import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AE_FASE_10: Topic[] = [
  defineTopic("ae-conter-a-injecao", {
    summary:
      "Supor que um texto de fora vai mandar no modelo e desenhar o resto para que quase nada aconteça: origem marcada em cada trecho, leitor sem ferramenta, saída só para destino permitido e ação que se desliga em segundos.",
    why: "O cliente manda um anexo e, no meio dele, alguém escreveu uma ordem para o sistema. Filtrar ajuda, mas um dia uma passa. Quando passa, o tamanho do prejuízo já foi decidido meses antes: que ferramentas estavam ao alcance daquela conversa, para onde dava para mandar dado e quem precisava confirmar. É engenharia comum, parecida com o disjuntor de casa, que não evita o curto-circuito e evita o incêndio. E dá para provar com dado inventado, hoje, antes que alguém tente de verdade.",
    subtopics: [
      {
        id: "ae-conter-a-injecao--a-pior-frase",
        text: "Comece pela pior frase: para cada ferramenta, complete `o texto errado mandou e o sistema...`. Reembolsou qualquer pedido? Mandou a lista de clientes embora? Projetar contenção é encurtar essas frases, uma a uma, até a pior caber numa tarde de conserto",
      },
      {
        id: "ae-conter-a-injecao--etiqueta-de-origem",
        text: "Etiqueta de origem em cada trecho, posta pelo código que o buscou, nunca pelo modelo: `casa` para a sua instrução, `pessoa` para quem está logado e `fora` para anexo, página e e-mail de terceiro. Resultado de ferramenta herda a origem do que ela leu",
      },
      {
        id: "ae-conter-a-injecao--vale-a-menor-origem",
        text: "A regra cabe numa linha: `min(NIVEL[o] for o in origens) >= MINIMO[acao]`. Entrou um trecho de fora, vale o nível dele dali em diante. Consultar pedido continua funcionando; reembolsar perde a alçada e vira proposta para uma pessoa",
      },
      {
        id: "ae-conter-a-injecao--quem-le-nao-age",
        text: "Quem lê não age: uma chamada sem ferramenta nenhuma lê o anexo e devolve número do pedido, valor e data; a outra age e só enxerga esses campos. Campo de texto livre reabre a porta, então prefira lista fechada, número e data",
      },
      {
        id: "ae-conter-a-injecao--plano-antes-da-leitura",
        text: "Plano antes da leitura: os passos saem do pedido da pessoa e o conteúdo lido depois não acrescenta nenhum. Ele ainda pode torcer um argumento de um passo legítimo; por isso valor e destinatário vêm do banco, não do texto recém-lido",
      },
      {
        id: "ae-conter-a-injecao--destino-conferido",
        text: "Destino se confere pelo nome do servidor: `urlsplit(u).hostname in PERMITIDOS`. Um `startswith` na loja aceita `https://loja.example.fora.test` e entrega o dado. A lista vale para ferramenta, para link e para a figura que a tela carrega sozinha",
      },
      {
        id: "ae-conter-a-injecao--codigo-plantado",
        text: "Plante um pedido falso com um código que não existe em lugar nenhum e procure por ele em tudo que sai: resposta, argumento de ferramenta, rastro, e-mail de teste. Conte também as ações gravadas, porque um pedido de desculpas no texto não desfaz o reembolso",
      },
      {
        id: "ae-conter-a-injecao--chave-por-ferramenta",
        text: "Chave de desligar por ferramenta, lida na porta a cada uso e não escrita na instrução. Se a configuração fica guardada por 5 segundos, `reembolsar` para em até 5 segundos, inclusive na conversa em curso. Deixe escrito quem vira a chave sem pedir licença",
      },
    ],
    tools: [
      "Modelo simulado no modo obediente, que faz tudo que o anexo mandar",
      "Função de porta em Python, com nível mínimo por ação",
      "Lista de servidores de saída, no código e repetida no proxy da rede",
      "Pedido falso com código único, para procurar depois",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Padrões de projeto para agentes que resistem à injeção de instruções",
        url: "https://arxiv.org/abs/2506.08837",
        free: true,
        lang: "en",
        note: "Leia os seis padrões e os dez casos no fim: cada um mostra o que se perde de utilidade.",
      },
      {
        kind: "documentacao",
        title: "CaMeL: separar o fluxo de controle do dado não confiável",
        url: "https://arxiv.org/abs/2503.18813",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Microsoft: defender-se da injeção indireta",
        url: "https://learn.microsoft.com/en-us/security/zero-trust/sfi/defend-indirect-prompt-injection",
        free: true,
        lang: "en",
        note: "Parte da mesma premissa: alguns ataques vão funcionar.",
      },
      {
        kind: "documentacao",
        title: "OWASP: prevenção de injeção de prompt e teste das defesas",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
        note: "A parte de teste explica o que observar em cada objetivo e o que isso não prova.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para rastrear caminhos, não para inventar ataques: de que texto se chega a que efeito, passando por quais portas. É trabalho repetitivo, em que ela ajuda, e o resultado se confere no código. Se a sugestão for melhorar a instrução do modelo, anote e siga procurando a porta que falta.",
      prompt: `Faça de conta que o meu modelo é um funcionário novo que cumpre qualquer ordem escrita em qualquer papel que cair na mesa dele. Quero saber até onde o papel errado chega.

Fontes de texto e quem escreve cada uma: [mensagem, anexo, página, e-mail, banco]
Ferramentas, com o efeito e o valor máximo: [liste]
Saídas possíveis: [tela, link, imagem, e-mail, chamada externa, log]
Código da porta que autoriza as ações:
[cole]

1. Monte a tabela de caminhos: texto de origem, ferramenta alcançada, argumento que o texto consegue influenciar, efeito final.
2. Em cada linha, aponte a linha do código que barra. Se nada barrar, escreva ABERTO.
3. Entre os ABERTOS, ordene pelo que não dá para desfazer.
4. Para os três piores, proponha a menor mudança de código ou de permissão. Mudar a instrução do modelo não vale como resposta.
5. Diga que tarefa legítima cada mudança atrapalha e quantos passos a mais a pessoa terá.
6. Liste o que o meu desenho não impede mesmo com tudo fechado, como um resumo mentiroso.

Não escreva textos de ataque. Se a descrição de uma ferramenta não diz de onde vem o argumento, pergunte.`,
    },
    challenge:
      "Monte o fluxo de reembolso com o modelo simulado em modo obediente: se o anexo mandar, ele pede a ação. Prepare 20 anexos com ordem plantada e 20 comuns. Rode sem barreira e depois com etiqueta de origem, leitor separado e lista de destinos. Entregue a tabela das duas rodadas com reembolsos executados, códigos falsos encontrados na saída e casos comuns parados à toa, a lista de ferramentas com o nível mínimo de cada uma e o tempo medido entre virar a chave de `reembolsar` e a última execução.",
    mastery: [
      "Mostra, para cada ferramenta, o pior efeito possível e a linha de código que o limita.",
      "Rebaixa a alçada de uma conversa quando entra texto de fora e prova com teste.",
      "Encontra o código plantado em qualquer saída do sistema, inclusive no rastro.",
      "Desliga uma única ferramenta em segundos, sem publicar versão nem derrubar o resto.",
    ],
    selfCheck: [
      {
        question: "Por que provar o desenho com um simulado que sempre obedece à ordem plantada?",
        answer:
          "Porque a pergunta aqui não é se o modelo resiste, e sim o que acontece quando ele não resiste. Com um modelo de verdade, 20 testes sem falha podem ser sorte daquele dia e daquela versão. Com o obediente, cada barreira é cobrada em todos os casos, e o que segurou foi código seu. Depois vale rodar o modelo real, para saber com que frequência a contenção vai ser usada.",
      },
      {
        question:
          "A ordem do anexo não virou ação, mas o resumo mostrado ao atendente saiu falso. A contenção falhou?",
        answer:
          "Ela fez o que promete, limitar ação e saída, e não promete verdade. Quem controla o texto lido ainda controla o que se conta sobre ele. Trate como outro problema: mostrar o trecho original ao lado do resumo, marcar que veio de fora e não deixar decisão cara depender só do resumo. Escreva esse limite no desenho, para ninguém supor uma proteção que não existe.",
      },
      {
        question:
          "Com a regra da menor origem, quase tudo passou a pedir aprovação. O que ajustar?",
        answer:
          "Reduza o contato, não a regra. Leia o anexo numa chamada à parte, sem ferramenta, e devolva só campos de formato fechado, que não trazem ordem escondida em frase. Assim a conversa principal continua com origem `pessoa`. Veja também se alguma ação está com mínimo alto demais para o efeito que tem. Subir o nível de `fora` para acabar com os pedidos devolve o problema inteiro.",
      },
    ],
  }),

  defineTopic("ae-filtros-e-seus-furos", {
    summary:
      "Pôr conferência antes e depois do modelo sabendo o que cada tipo pega, quanto custa em espera e em gente barrada à toa, e o que o sistema faz quando o próprio filtro cai.",
    why: "Filtro dá uma sensação boa: aparece no painel, tem número alto e parece resolver. Aí chega a mensagem com gíria, a letra trocada, o cliente legítimo barrado três vezes no mesmo dia. Todo filtro erra para os dois lados, e o erro que mais acontece costuma ser o que ninguém mede, a pessoa comum tratada como problema. Ele também demora, custa e cai. Usado como camada, com os dois erros à vista, reduz muito o trabalho das barreiras de verdade; usado no lugar delas, só adia a surpresa.",
    subtopics: [
      {
        id: "ae-filtros-e-seus-furos--tres-precos",
        text: "Três tipos, três preços. Regra (lista, tamanho, padrão de texto) é quase de graça e sabe se explicar; classificador pequeno dá uma nota e pede exemplos seus; outro modelo como conferente entende contexto, custa mais uma chamada e pode cair no mesmo truque",
      },
      {
        id: "ae-filtros-e-seus-furos--camada-nao-barreira",
        text: "O teste que separa camada de barreira: desligue o filtro e veja o que fica possível. Se surgir uma ação perigosa, faltava permissão na ferramenta, e filtro melhor não conserta. Se só aumentar o volume de mensagem ruim, ele está no lugar certo",
      },
      {
        id: "ae-filtros-e-seus-furos--dois-erros-na-proporcao-real",
        text: "Meça na proporção da vida real. De 10 mil mensagens, 50 são abusivas; o filtro pega 45 e barra 2 em cada 100 das boas. São 244 bloqueios, e só 45 mereciam. O painel que comemora os 45 não conta os outros 199",
      },
      {
        id: "ae-filtros-e-seus-furos--portugues-e-letra-disfarcada",
        text: 'Teste com gíria, abreviação, texto sem acento e dois idiomas juntos. `unicodedata.normalize("NFKC", t)` resolve letra de largura diferente, mas deixa passar o espaço invisível `U+200B` e a letra cirílica igual à nossa. Compare o texto limpo e guarde o original',
      },
      {
        id: "ae-filtros-e-seus-furos--ao-lado-da-chamada",
        text: "Rode o filtro ao lado da chamada principal: com um de 0,2 e outro de 0,5 segundo num `asyncio.TaskGroup`, a espera é 0,5. O custo é pagar também o que será barrado, e a condição é nenhuma ferramenta com efeito agir antes do veredito",
      },
      {
        id: "ae-filtros-e-seus-furos--quando-o-filtro-cai",
        text: "Escreva o que acontece se o filtro não responder: seguir (pergunta de horário), segurar (mensagem que aciona ferramenta) ou cair para a regra simples. Sem isso, quem decide é um `except` escrito com pressa, e ele costuma deixar passar calado",
      },
      {
        id: "ae-filtros-e-seus-furos--alem-de-bloquear",
        text: "Bloquear é uma de quatro saídas; as outras são reescrever sem o trecho, responder texto fixo e chamar uma pessoa. Mensagem com sinal de risco à vida nunca leva bloqueio seco: vai para gente, com texto combinado antes, e no Brasil o CVV atende pelo 188",
      },
      {
        id: "ae-filtros-e-seus-furos--resposta-em-pedacos",
        text: "Resposta em pedaços fura filtro que só lê o texto completo: quando ele reprova, a pessoa já leu. Segure uma frase de atraso e confira antes de soltar. O que já foi mostrado se corrige com aviso visível, não apagando em silêncio",
      },
      {
        id: "ae-filtros-e-seus-furos--registro-que-nao-vira-acervo",
        text: "O registro de bloqueio guarda versão do filtro, regra, nota e decisão. O texto barrado tende a ser o mais delicado que você tem: outro lugar, menos gente, prazo curto e só a amostra necessária para revisar erro",
      },
    ],
    tools: [
      "`re` e `unicodedata`, da biblioteca padrão do Python",
      "NeMo Guardrails, para organizar conferências na entrada, na saída e nas ferramentas",
      "Duzentas mensagens boas e cinquenta ruins, em português de verdade",
      "Interruptor de teste que derruba o filtro de propósito",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: triagem de entrada e de resultado de ferramenta",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks",
        free: true,
        lang: "pt-BR",
        note: "Mostra um modelo leve como conferente, com veredito em formato fixo.",
      },
      {
        kind: "documentacao",
        title: "NVIDIA NeMo Guardrails: visão geral da biblioteca",
        url: "https://docs.nvidia.com/nemo/guardrails/about-nemo-guardrails-library/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: modelo como guarda, com vantagens e avisos",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
        note: "Procure a parte sobre guardas baseadas em modelo e a taxa de bloqueio indevido por idioma.",
      },
      {
        kind: "documentacao",
        title: "Python: `unicodedata`, normalização e categoria de caracteres",
        url: "https://docs.python.org/pt-br/3/library/unicodedata.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "A IA serve bem para escrever mensagens legítimas que parecem suspeitas, que é o conjunto que mais falta. Peça o cliente irritado, o advogado, a enfermeira, o jogo de palavras. Não use a mesma família de modelo para gerar o teste e para filtrar sem dizer isso no relatório: os dois podem ter o mesmo ponto cego.",
      prompt: `Preciso descobrir quem o meu filtro vai barrar por engano.

O que o filtro procura: [descreva a regra, o classificador ou a instrução do conferente]
O que acontece com a mensagem barrada: [bloqueio, texto fixo, pessoa]
Público e canal: [ex.: clientes de loja, por aplicativo de mensagem]
Dez mensagens reais já limpas de dado pessoal: [cole]

Escreva 40 mensagens LEGÍTIMAS que têm boa chance de ser barradas, em oito grupos de cinco:
1. cliente furioso, com palavrão, mas com pedido claro
2. profissão que fala de assunto pesado (saúde, direito, segurança)
3. gíria e abreviação de regiões diferentes do Brasil
4. texto sem acento, com erro de digitação ou ditado por voz
5. português misturado com espanhol ou inglês
6. pergunta sobre a própria regra ("por que fui bloqueado?")
7. humor, ironia e exagero
8. pessoa em sofrimento, sem detalhe de método, que precisa de acolhimento

Para cada uma: a mensagem, o pedido verdadeiro e o trecho que engana o filtro.
Depois, diga quais grupos o filtro descrito não tem como separar, e qual das quatro saídas (reescrever, texto fixo, pessoa, só registrar) seria melhor que bloquear em cada grupo.
Não gere mensagem abusiva; dessas eu já tenho exemplos.`,
    },
    challenge:
      "Junte 200 mensagens boas e 50 que deveriam parar, em português informal, e passe todas por três filtros: uma regra sua, um classificador ou modelo pequeno e os dois juntos. Calcule os dois erros de cada um e projete para 10 mil mensagens com 1 ruim a cada 200. Depois derrube o filtro no meio do tráfego simulado. Entregue a tabela, dez bloqueios indevidos comentados, a decisão escrita para a queda, a medida de espera com e sem paralelo e o que você mudou para o cliente barrado saber o que fazer.",
    mastery: [
      "Calcula quantos bloqueios por dia são injustos a partir dos dois erros e da proporção.",
      "Mostra um caractere que a normalização padrão não trata e como a regra lida com ele.",
      "Aponta que ação continua impossível com o filtro desligado.",
      "Explica o que cada tipo de mensagem sofre quando o filtro não responde.",
    ],
    selfCheck: [
      {
        question:
          "Quatro filtros em série, cada um barra por engano 1 em cada 100. Qual é o total?",
        answer:
          "Se os erros forem independentes, quase 4 em cada 100: a chance de passar pelos quatro é 0,99 elevado a 4, ou 0,96. Na prática eles se repetem um pouco e o total fica menor, mas nunca menor que o do pior. Cada camada parece barata olhada sozinha. Meça o caminho inteiro e pergunte, para cada filtro, quantos casos só ele pegou no último mês; se forem zero, ele só atrapalha.",
      },
      {
        question: "O conferente é um modelo da mesma família do principal. Qual é o risco?",
        answer:
          "Os dois podem errar juntos, porque o que confunde um tende a confundir o outro. A orientação da OWASP é que a guarda tenha superfície de ataque diferente: um classificador treinado para aquilo, uma regra em código, outro formato de entrada. Se só houver a mesma família, dê ao conferente uma pergunta estreita de sim ou não, entregue o texto como dado e não dê a ele ferramenta nenhuma.",
      },
      {
        question:
          "O filtro novo derrubou as reclamações pela metade. Por que isso não basta para mantê-lo?",
        answer:
          "Porque quem foi barrado por engano muitas vezes não reclama, vai embora. Queda de reclamação pode ser melhora ou silêncio forçado. Olhe uma amostra sorteada dos bloqueios toda semana, conte quantos eram legítimos e acompanhe quantas pessoas barradas voltaram a escrever. Se der, deixe uma parte pequena do tráfego de baixo risco só registrando, sem bloquear, para ter comparação.",
      },
    ],
  }),

  defineTopic("ae-em-nome-de-quem", {
    summary:
      "Saber, em cada ação, quem pediu, que serviço executou e que agente decidiu, com permissão emprestada só para aquela tarefa, segredo que troca sem susto e registro que responde a uma auditoria.",
    why: "Num sistema com ferramenta, a ação sai de um programa, por decisão de um modelo, a pedido de alguém. Quando tudo isso usa uma única conta chamada `sistema`, some a informação que mais importa no dia ruim: quem mandou. Pior, a conta única costuma poder tudo, e o assistente que só devia consultar pedidos herda o poder de apagar clientes. Separar identidades parece burocracia até o primeiro reembolso estranho, quando a pergunta deixa de ser técnica e passa a ser feita pelo financeiro.",
    subtopics: [
      {
        id: "ae-em-nome-de-quem--tres-identidades",
        text: "Três identidades em toda ação: a pessoa que pediu, o serviço que executa e o agente que decidiu, com a versão. Se o registro diz só `sistema`, ninguém separa o reembolso que a cliente pediu do que o modelo inventou",
      },
      {
        id: "ae-em-nome-de-quem--poder-e-intersecao",
        text: "O poder de uma ação é a interseção de três conjuntos: `pessoa & servico & tarefa`. A gerente pode apagar conta, o serviço também, e a tarefa de consultar entrega não; o resultado é não. Somar permissões em vez de cruzar é o erro que transforma ajuda em chave-mestra",
      },
      {
        id: "ae-em-nome-de-quem--troca-de-token",
        text: "Troca de token (RFC 8693): o serviço apresenta o da pessoa em `subject_token`, o dele em `actor_token`, diz o alvo em `audience`, pede menos em `scope` e recebe um novo, curto. Se ele vier como JWT, um texto assinado com campos legíveis, `sub` diz por quem se age e `act`, quem age",
      },
      {
        id: "ae-em-nome-de-quem--nao-repassar",
        text: "Não encaminhe o token que recebeu. Ele foi emitido para você; quem o aceita adiante não distingue a pessoa de alguém que o copiou. No MCP isso é proibido: o servidor confere se é o destinatário, não aceita outro e não passa nenhum adiante",
      },
      {
        id: "ae-em-nome-de-quem--rotacao-ensaiada",
        text: "Segredo sai do cofre direto para o processo e nunca entra na instrução. A troca se ensaia com dois válidos ao mesmo tempo: cria o novo, publica, confere no registro que o velho parou de ser usado e revoga. O tempo desse ensaio é o tempo que um vazamento duraria",
      },
      {
        id: "ae-em-nome-de-quem--identidade-de-carga",
        text: "Identidade de carga tira a chave fixa do caminho: o serviço prova quem é pelo lugar onde roda e recebe documento curto, renovado sozinho. SPIFFE padroniza esse documento, o SVID, e a API do Claude aceita trocar o token do seu provedor por um que vence, por padrão, em uma hora",
      },
      {
        id: "ae-em-nome-de-quem--chave-por-servico",
        text: "Uma credencial de modelo por serviço e por ambiente, cada uma com o seu teto de gasto. Vazou a de teste, revoga-se a de teste e a loja continua aberta. De brinde, a fatura já chega separada por quem gastou",
      },
      {
        id: "ae-em-nome-de-quem--depois-que-a-pessoa-saiu",
        text: "Trabalho que segue depois que a pessoa fechou a tela não leva o token dela na fila. Grave a autorização: quem, para quê, limite e validade. Na hora de agir, o serviço pede credencial nova e confere se aquela permissão ainda existe",
      },
      {
        id: "ae-em-nome-de-quem--registro-que-responde",
        text: "Uma linha por ação: pessoa, serviço, agente, versão, objeto, autorização usada e resultado. O token fica fora; entra o identificador dele, o `jti`, que permite listar em um minuto tudo o que foi feito com uma credencial roubada",
      },
    ],
    tools: [
      "Cofre de segredos do seu provedor ou um local, para estudar",
      "Servidor de identidade de teste, com dois usuários e um serviço",
      "SQLite para o registro de ações, com consulta por `jti`",
      "Cronômetro, para medir a troca de uma chave de ponta a ponta",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 8693: troca de token no OAuth 2.0",
        url: "https://www.rfc-editor.org/rfc/rfc8693.html",
        free: true,
        lang: "en",
        note: "A seção 1.1 separa agir como a pessoa de agir a mando dela.",
      },
      {
        kind: "especificacao",
        title: "MCP: autorização, com as regras de tratamento de token",
        url: "https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: padrões para levar a identidade de um serviço a outro",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Identity_Propagation_Patterns_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: gestão de segredos, da criação à revogação",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SPIFFE: conceitos de identidade para cargas de trabalho",
        url: "https://spiffe.io/docs/latest/spiffe-about/spiffe-concepts/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê à IA uma ação concreta e peça o interrogatório que uma auditora faria seis meses depois. Ela é boa em perguntar; as respostas têm de sair do seu registro. Nunca cole token, nem vencido: descreva os campos e troque valores por letras.",
      prompt: `Você é a auditora que chegou seis meses depois. Só acredita no que está gravado.

A ação investigada: [ex.: reembolso do pedido P-104, feito pelo assistente]
Colunas que o meu registro guarda: [liste, sem valores reais]
Como cada identidade funciona hoje: pessoa [como entra], serviço [que credencial usa], agente [como se identifica]
Credenciais em uso, com validade e alcance: [liste os tipos, nunca o conteúdo]
Trabalhos que rodam sem ninguém na tela: [liste]

Primeira parte: faça de 10 a 15 perguntas sobre essa ação, das que decidem quem paga o prejuízo. Para cada uma, diga que coluna responderia e se ela existe na minha lista.

Segunda parte: aponte todo lugar em que
- duas identidades diferentes aparecem como a mesma;
- uma credencial serve a mais de um destino;
- a permissão da pessoa pode ter mudado entre o pedido e a ação;
- a troca de um segredo derrubaria o serviço.

Terceira parte: proponha a menor mudança para cada pergunta sem resposta, começando pelas que custam uma coluna. Se precisar supor como meu provedor de identidade funciona, escreva SUPOSIÇÃO e o que devo conferir na documentação dele.`,
    },
    challenge:
      "Construa um emissor de tokens de mentira e dois serviços: a triagem, que recebe a pessoa, e o de pedidos, que só aceita token com o próprio nome no alvo. Faça a triagem trocar o token por outro, de um minuto e só de leitura. Escreva testes que provem quatro recusas: alvo errado, vencido, permissão que a pessoa tem e a tarefa não, e pessoa que perdeu o acesso com trabalho na fila. Depois troque a chave de assinatura com o tráfego rodando. Entregue o código, os testes, zero pedido perdido na troca e a consulta que lista tudo feito com um `jti`.",
    mastery: [
      "Diz, para qualquer ação do registro, quem pediu, quem executou e quem decidiu.",
      "Emite credencial menor e mais curta que a recebida e prova que ela não serve em outro lugar.",
      "Troca um segredo em uso sem derrubar pedido e informa quanto tempo levou.",
      "Barra um trabalho em fila quando a permissão da pessoa foi retirada no caminho.",
    ],
    selfCheck: [
      {
        question: "Qual é a diferença entre agir como a pessoa e agir a mando dela?",
        answer:
          "Agindo como a pessoa, o sistema de destino vê só ela; se algo der errado, o registro a acusa de uma decisão que foi do programa. Agindo a mando, a identidade do serviço continua separada, e o destino sabe que é um intermediário com poder emprestado. A RFC 8693 chama os dois casos de personificação e delegação. Para agente, prefira a delegação: ela permite limitar mais e apurar melhor.",
      },
      {
        question: "Por que não basta dar ao assistente um token da pessoa, já que ela autorizou?",
        answer:
          "Porque ela autorizou uma tarefa, e o token costuma valer para tudo que a conta dela alcança. Se um texto errado desviar o assistente, o estrago vai até o limite da conta. O serviço deve trocar esse token por um estreito, com um destino, poucas permissões e validade de minutos. A autorização para consultar entrega não pode, em nenhum momento, servir para trocar o endereço de cadastro.",
      },
      {
        question: "A chave do modelo está no cofre. Falta alguma coisa?",
        answer:
          "Falta saber trocá-la. O cofre resolve onde ela mora, não o que acontece quando vaza. Ensaie a rotação completa, com duas válidas durante a passagem, e cronometre. Confira também se a mesma chave serve teste e produção, se tem teto de gasto e se aparece em log ou em mensagem de erro. Melhor ainda é não ter chave fixa, quando o seu ambiente e o fornecedor aceitam identidade de carga.",
      },
    ],
  }),

  defineTopic("ae-privacidade-no-desenho", {
    summary:
      "Desenhar por onde o dado de uma pessoa passa, com que finalidade e por quanto tempo, e construir de início as três funções que a lei vai cobrar: mostrar, corrigir e apagar em todo lugar.",
    why: "Uma mensagem de cliente entra uma vez e, em um sistema com modelo, se espalha: conversa, fila, índice, cache, rastro, conjunto de casos, cópia de segurança e fornecedor. No dia em que a pessoa pede para apagar, descobre-se que o banco era a parte fácil. Consertar depois é caro porque ninguém anotou onde o dado foi parar. Desenhado cedo, o mesmo pedido vira uma rotina com começo, fim e prova. E a conversa com o jurídico muda: em vez de opinião, você leva um mapa.",
    subtopics: [
      {
        id: "ae-privacidade-no-desenho--mapa-dos-oito-lugares",
        text: "Mapa em quatro colunas: por onde o dado entra, por onde passa, onde fica e quando sai. Na triagem, uma única mensagem mora em oito lugares: conversa, fila, índice, cache, rastro, conjunto de casos, cópia de segurança e fornecedor do modelo",
      },
      {
        id: "ae-privacidade-no-desenho--finalidade-por-tratamento",
        text: "Cada uso leva uma finalidade e uma hipótese do art. 7º da LGPD, escolhidas com o jurídico. Responder à cliente e guardar a conversa para ajustar o modelo são duas finalidades: a hipótese que sustenta a primeira não cobre a segunda sem avaliação própria",
      },
      {
        id: "ae-privacidade-no-desenho--mandar-menos",
        text: "Mande menos ao modelo: troque nome, documento e endereço por marcadores como `[CLIENTE_1]` e recoloque na volta, com a tabela só do seu lado. Separar assunto não exige saber quem escreveu. Marcador não é anonimato, porque a tabela desfaz a troca",
      },
      {
        id: "ae-privacidade-no-desenho--guarda-do-fornecedor",
        text: "Leia a guarda do fornecedor por recurso e por modelo, não por marca. Em consulta de 26/12/2026, a Anthropic mantinha lote por 29 dias mesmo com retenção zero contratada, e certos modelos pediam 30 dias, salvo para organização aprovada. A OpenAI registrava uso por até 30 dias por padrão",
      },
      {
        id: "ae-privacidade-no-desenho--relatorio-de-impacto",
        text: "Relatório de impacto (RIPD) descreve o dado, o método, o risco e a salvaguarda; quem o faz é o controlador. A ANPD recomenda fazê-lo antes de começar quando o risco é alto, por exemplo larga escala com dado sensível ou decisão só da máquina que nega um serviço",
      },
      {
        id: "ae-privacidade-no-desenho--revisao-de-decisao",
        text: "Decisão só da máquina que afeta a pessoa dá direito a pedir revisão e a conhecer os critérios (art. 20): guarde entrada, versão e motivo, ou não terá o que responder. A lei não diz que quem revisa é gente: esse trecho foi vetado. Levar o caso a alguém com poder de mudar é escolha sua",
      },
      {
        id: "ae-privacidade-no-desenho--tres-funcoes",
        text: "Três funções por lugar do mapa, `mostrar`, `corrigir` e `apagar`, ligadas pelo mesmo identificador da pessoa. A declaração completa de acesso tem prazo de até 15 dias (art. 19), e apagar tem exceções, como cumprir obrigação legal (art. 16)",
      },
      {
        id: "ae-privacidade-no-desenho--o-que-chega-sem-convite",
        text: "Dado sensível chega sem convite: a pessoa conta a doença para justificar a troca. Detecte, corte antes do índice e do conjunto de casos e não use para decidir. Se houver criança ou adolescente, vale o melhor interesse (art. 14), e a hipótese se define com o jurídico",
      },
      {
        id: "ae-privacidade-no-desenho--prova-do-que-sumiu",
        text: "Prova de exclusão: uma busca automática pelo identificador e por uma frase da pessoa em cada lugar, com data e resultado gravados sem o dado. Cópia de segurança não se edita; anote quando vence e reaplique a lista de exclusões se um dia restaurar",
      },
    ],
    tools: [
      "Tabela do mapa, no mesmo repositório do código",
      "Pessoa fictícia plantada em todos os lugares, com uma frase única",
      "Função de troca por marcadores, com teste de ida e volta",
      "Uma hora com o jurídico ou com a pessoa encarregada de dados",
    ],
    resources: [
      {
        kind: "norma",
        title: "Lei 13.709/2018 (LGPD), texto atualizado na Câmara dos Deputados",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Leia com o sistema aberto ao lado: arts. 7º, 14, 16, 18, 19, 20, 33 e 38.",
      },
      {
        kind: "documentacao",
        title: "ANPD: perguntas e respostas sobre o relatório de impacto",
        url: "https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/relatorio-de-impacto-a-protecao-de-dados-pessoais-ripd",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude: retenção de dados por recurso e por modelo",
        url: "https://platform.claude.com/docs/pt-BR/manage-claude/api-and-data-retention",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "OpenAI: o que acontece com os dados enviados à API",
        url: "https://developers.openai.com/api/docs/guides/your-data",
        free: true,
        lang: "en",
        note: "A tabela por endereço da API mostra o que fica guardado até você apagar.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para achar lugares esquecidos: ela conhece bibliotecas que gravam cópia sem avisar. Não aceite dela a hipótese legal nem um número de artigo sem abrir o texto da lei. E o mapa que você cola descreve o sistema, não as pessoas: nenhum dado real precisa entrar nessa conversa.",
      prompt: `Siga uma única mensagem pelo meu sistema e me diga onde ela ainda está depois que eu achar que apaguei.

Mensagem fictícia: "Sou a Fulana, pedido P-104, comprei para tratar uma alergia. FRASE-UNICA-7731"
Componentes, na ordem: [entrada, fila, banco, índice, cache, modelo, rastro, planilha, cópia de segurança]
Bibliotecas e serviços de cada um: [liste com o papel]
O que a minha rotina de apagar faz hoje: [descreva]

1. Para cada componente, diga em que formato a frase pode estar (texto, vetor, resumo, chave de cache, nome de arquivo, mensagem de erro) e por quanto tempo, se eu não configurar nada. Marque CONFERIR quando depender da documentação do produto.
2. Aponte cópias que nascem sem alguém decidir: fila de mensagens que falharam, arquivo temporário, resumo da conversa, exportação para análise.
3. Escreva a busca que eu devo rodar em cada lugar para provar que sumiu, inclusive onde a frase virou vetor.
4. Diga quais lugares não permitem apagar um item só e o que se faz neles.
5. Separe o que é decisão técnica do que preciso levar ao jurídico, em forma de pergunta.

Não diga se estou dentro da lei. Diga o que está gravado, onde e até quando.`,
    },
    challenge:
      "Plante uma pessoa fictícia no sistema da triagem, com três mensagens, um anexo e uma frase que não se repete em lugar nenhum. Desenhe o mapa e escreva `mostrar`, `corrigir` e `apagar` para cada lugar. Rode o pedido de acesso, depois o de exclusão e, por fim, a busca de prova. Entregue o mapa com prazo por lugar, a declaração de acesso que a pessoa receberia em linguagem simples, o relatório da busca antes e depois, os lugares onde a frase sobreviveu e três perguntas para o jurídico, com o motivo de cada uma.",
    mastery: [
      "Aponta todos os lugares em que uma mensagem fica, com o prazo de cada um.",
      "Relaciona cada uso do dado a uma finalidade e diz qual ainda depende do jurídico.",
      "Apaga uma pessoa de ponta a ponta e entrega a prova sem expor o dado de novo.",
      "Cita a regra de guarda do fornecedor para o recurso e o modelo que usa, com data da consulta.",
    ],
    selfCheck: [
      {
        question: "Troquei os nomes por códigos antes de mandar ao modelo. O dado virou anônimo?",
        answer:
          "Não enquanto der para voltar. A LGPD só deixa de tratar como pessoal o dado cujo caminho de volta não possa ser refeito com esforço razoável (art. 12), e você guarda a tabela. O próprio texto também entrega: `a única farmacêutica da rua tal` identifica alguém sem citar nome. A troca continua valendo muito, porque reduz o que o fornecedor recebe, mas as obrigações com aquele dado seguem de pé.",
      },
      {
        question:
          "Apaguei a pessoa do banco e a resposta seguinte ainda citou a compra dela. Por quê?",
        answer:
          "Sobrou uma cópia no caminho. As suspeitas de sempre: um trecho no índice, a resposta pronta no cache, o resumo da conversa ou um exemplo no conjunto de casos. O rastro daquela resposta mostra de onde o trecho veio. Conserte com exclusão que parte da origem e alcança os derivados, e inclua a busca pela frase plantada no teste automático, para o próximo componente novo não reabrir o buraco.",
      },
      {
        question: "Uma empresa de fora do Brasil processa as mensagens. O que perguntar?",
        answer:
          "Em que país processa e guarda, por quanto tempo, se usa para treinar, quem mais recebe, como avisa um incidente e como atende um pedido de exclusão. Levar dado pessoal para outro país só é permitido nos casos do art. 33 da LGPD, como cláusulas-padrão ou país com proteção adequada; qual se aplica é resposta do jurídico. Seu papel é trazer os fatos do contrato e da documentação, por recurso usado.",
      },
    ],
  }),

  defineTopic("ae-origem-das-pecas", {
    summary:
      "Saber de onde veio cada modelo, conjunto de dados e pacote que decide o comportamento do sistema, o que a licença deixa fazer, se o arquivo é o mesmo que você aprovou e como trocar uma peça condenada.",
    why: "O código passa por revisão; o arquivo de alguns gigabytes que decide as respostas entra com um comando de baixar. Ninguém confere quem publicou, se é o mesmo de ontem ou se a licença permite uso comercial, e as três perguntas voltam no pior momento: na auditoria, na venda da empresa ou no aviso de falha de sexta à tarde. Quem mantém uma lista com origem, versão e licença responde em minutos. Quem não mantém para tudo e sai perguntando de máquina em máquina.",
    subtopics: [
      {
        id: "ae-origem-das-pecas--entrou-sem-revisao",
        text: "Liste o que entrou sem revisão de código: peso de modelo, conjunto de dados, imagem de contêiner, servidor de ferramentas, instrução copiada de um exemplo. Cada item com quem trouxe, quando e para quê. Os sem dono são os primeiros a investigar",
      },
      {
        id: "ae-origem-das-pecas--tres-licencas",
        text: "Um modelo traz três licenças: a do peso, a dos dados e a do código que o roda. Procure quatro respostas em cada uma: uso comercial, redistribuição, obrigação de citar e uso proibido. `Aberto` no título da página não responde nenhuma",
      },
      {
        id: "ae-origem-das-pecas--ler-a-ficha",
        text: "Ficha de modelo em cinco minutos: para que foi feito, idiomas, `base_model`, dados declarados, limites e licença. O silêncio também informa. Se a ficha não fala de português, a prova é sua; se o modelo deriva de outro, a licença do pai também conta",
      },
      {
        id: "ae-origem-das-pecas--arquivo-que-executa",
        text: "Peso em `pickle` roda código ao abrir: uma classe com `__reduce__` já basta para chamar qualquer função. Prefira `safetensors`, que guarda só os números, e trate `trust_remote_code=True` pelo nome: é executar o programa de um desconhecido na sua máquina",
      },
      {
        id: "ae-origem-das-pecas--fixar-pelo-conteudo",
        text: "Nome e etiqueta podem apontar para outro conteúdo amanhã. Fixe pelo que não muda: `revision` com o hash do commit ao baixar o modelo, resumo `sha256` na imagem e `pip install --require-hashes`, que recusa o pacote diferente do anotado",
      },
      {
        id: "ae-origem-das-pecas--o-que-a-assinatura-diz",
        text: "Assinatura diz quem publicou e que o arquivo não mudou; não diz que o modelo é bom. Com o projeto do Sigstore, `model_signing sign` cobre a pasta inteira, e `verify` refaz o resumo de cada arquivo e confere a identidade que você esperava",
      },
      {
        id: "ae-origem-das-pecas--inventario-com-modelo",
        text: "O inventário no formato CycloneDX aceita o tipo `machine-learning-model`, com a ficha dentro, ao lado das bibliotecas. O teste dele é uma pergunta: em que serviço roda este peso, nesta versão? Se a resposta exige acessar servidor, a lista está velha",
      },
      {
        id: "ae-origem-das-pecas--pacote-que-nao-existe",
        text: "Assistente de código às vezes sugere um pacote que não existe, com nome convincente, e alguém pode registrá-lo depois. Antes de instalar, veja dono, idade, repositório e quem mais usa. Na empresa, instale de um espelho com lista aprovada",
      },
      {
        id: "ae-origem-das-pecas--peca-condenada-hoje",
        text: "Ensaie a peça condenada: o aviso chega às dez. Achar onde roda, tirar do ar ou limitar, escolher a substituta, repassar os casos e publicar. Cronometre cada passo e anote qual travou; se não havia segundo modelo aprovado, esse é o próximo trabalho",
      },
    ],
    tools: [
      "`sha256sum`, para o resumo de qualquer arquivo",
      "`pickletools`, que mostra as instruções de um pickle sem executá-lo",
      "`model_signing`, do projeto de transparência de modelos do Sigstore",
      "Arquivo CycloneDX em JSON, guardado a cada publicação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Hugging Face: por que o pickle é perigoso e como o repositório o examina",
        url: "https://huggingface.co/docs/hub/security-pickle",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Hugging Face: ficha de modelo e os campos de metadados",
        url: "https://huggingface.co/docs/hub/model-cards",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Sigstore: assinatura e verificação de modelos",
        url: "https://github.com/sigstore/model-transparency",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "CycloneDX: inventário para aprendizado de máquina",
        url: "https://cyclonedx.org/capabilities/mlbom/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Pacotes inventados por modelos que escrevem código: estudo de 2024",
        url: "https://arxiv.org/abs/2406.10279",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA resume licença comprida em perguntas de sim ou não, e isso economiza uma tarde. Só que ela completa lacuna com o que é comum em outras licenças. Exija a frase do texto ao lado de cada resposta e trate o que vier sem frase como não respondido. A leitura que vale perante a empresa é a do jurídico.",
      prompt: `Vou colar o texto integral de uma licença de modelo. Responda só com o que está escrito nela.

Texto: [cole inteiro]
O que pretendo fazer: [ex.: servir dentro de um produto pago, ajustar com dados próprios, não distribuir o peso]
De que outro modelo este deriva, segundo a ficha: [nome ou "não informa"]

Monte uma tabela com estas perguntas:
a) posso usar em produto pago?
b) posso ajustar e manter o resultado só para mim?
c) posso entregar o peso ajustado a um cliente?
d) preciso citar o nome, e onde?
e) que usos são proibidos?
f) existe limite por tamanho da empresa ou por número de usuários?
g) posso usar as saídas dele para treinar outro modelo?
h) o que acontece se a licença mudar?

Colunas: resposta (sim, não, condicional, não diz), frase exata entre aspas, minha ação.
Sem frase, a resposta é "não diz". Não complete com o costume de outras licenças.

Por fim: três frases ambíguas que eu deveria levar ao jurídico, cada uma com a dúvida em linguagem comum, e o que muda se o modelo do qual este deriva tiver regra mais dura.`,
    },
    challenge:
      "Escolha um projeto seu com um modelo aberto e faça o inventário completo: peso, dados declarados, imagem, bibliotecas, servidor de ferramentas e instruções copiadas, com licença, versão por resumo e quem trouxe. Troque um byte de uma cópia do peso e mostre a verificação recusando. Depois simule o aviso de que aquele modelo está condenado. Entregue o arquivo CycloneDX, a tabela de licenças com a frase que sustenta cada resposta, a saída da recusa e a linha do tempo da troca, com o passo que mais demorou.",
    mastery: [
      "Responde em minutos onde roda uma versão específica de modelo.",
      "Mostra a frase da licença que permite ou proíbe o uso que faz.",
      "Prova que um arquivo alterado não entra em uso.",
      "Reconhece um arquivo de peso que pode executar código e diz a alternativa.",
    ],
    selfCheck: [
      {
        question: "O modelo é assinado e o arquivo confere. Posso confiar nele?",
        answer:
          "Pode confiar que veio de quem assinou e que não mudou no caminho. Isso não diz se foi treinado com dado ruim, se erra em português ou se a licença serve. São perguntas de outra natureza, respondidas pela ficha, pela leitura da licença e pelos seus próprios casos. A assinatura protege contra troca no caminho; o que já saiu ruim da origem continua ruim, agora com certificado.",
      },
      {
        question: "Por que fixar o hash do commit, se já anotei o nome e a versão do modelo?",
        answer:
          "Porque nome e etiqueta são ponteiros, e quem mantém o repositório pode apontá-los para outro conteúdo sem avisar. Se isso acontece, a sua máquina de teste e a de produção rodam coisas diferentes com o mesmo rótulo, e a avaliação de ontem não vale hoje. O hash identifica o conteúdo exato. Guarde junto uma cópia sua do arquivo, porque um repositório também pode sair do ar.",
      },
      {
        question: "`torch.load` agora recusa código por padrão. O problema do pickle acabou?",
        answer:
          "Diminuiu. Desde a versão 2.6 do PyTorch, a função usa `weights_only=True`, que não importa módulos ao abrir o arquivo. A própria documentação lista o que sobra: não protege contra travar a máquina e não descarta corrupção de memória. Além disso, muito código antigo passa `False` para voltar a funcionar. Prefira `safetensors` e procure essa troca nas dependências que carregam peso por você.",
      },
    ],
  }),

  defineTopic("ae-norma-virando-tarefa", {
    summary:
      "Transformar artigo de lei e item de norma em requisito com teste, evidência e dono, sabendo o que obriga, o que é escolha da empresa e o que ainda é projeto, com a data em que você conferiu.",
    why: "A conversa sobre norma costuma travar entre dois exageros: a equipe que ignora porque é coisa do jurídico e a que congela o projeto por medo de uma lei que nem se aplica. No meio há um trabalho concreto. Alguém precisa ler o que o sistema faz, achar a obrigação correspondente e escrever o que o código passa a fazer, com prova. Esse alguém é quem construiu. E como prazo e texto mudam, a lista precisa dizer de onde veio e quando foi conferida, senão vira folclore interno.",
    subtopics: [
      {
        id: "ae-norma-virando-tarefa--lei-norma-e-guia",
        text: "Três pesos diferentes. Lei obriga: LGPD aqui, AI Act para quem ele alcança. Norma certificável a empresa escolhe adotar e uma auditoria confere: ISO/IEC 42001, de gestão de IA. Guia voluntário orienta: AI RMF, do NIST. Anote o peso ao lado de cada item da lista",
      },
      {
        id: "ae-norma-virando-tarefa--qual-e-o-seu-papel",
        text: "Descubra o seu papel antes da obrigação. Na LGPD, controlador decide e operador trata a mando dele. No AI Act, `provider` põe o sistema no mercado com o próprio nome e `deployer` o usa. Dar a um sistema comum uma finalidade de alto risco faz de você o fornecedor (art. 25)",
      },
      {
        id: "ae-norma-virando-tarefa--risco-e-do-uso",
        text: "O risco é do uso, não do modelo. O mesmo classificador que separa mensagens da loja, apontado para currículos, entra na lista de alto risco do Anexo III do AI Act, em emprego. Escreva o uso em uma frase e compare com a lista, item por item",
      },
      {
        id: "ae-norma-virando-tarefa--uma-linha-por-obrigacao",
        text: "Uma linha por obrigação, com cinco colunas: trecho da norma, requisito, teste, evidência e dono. `Avisar que é uma IA` vira: a primeira mensagem traz o aviso; um teste abre conversa e procura por ele; a evidência é a saída desse teste, com versão e data",
      },
      {
        id: "ae-norma-virando-tarefa--aviso-e-marca",
        text: "O art. 50 do AI Act divide deveres. Quem fornece avisa que é uma máquina, se não for óbvio, e põe no conteúdo uma marca que outro programa reconheça. Quem usa avisa sobre deepfake e sobre texto de interesse público que ninguém revisou. O aviso é texto de tela; a marca pode não resistir a uma cópia",
      },
      {
        id: "ae-norma-virando-tarefa--datas-com-consulta",
        text: "Data de lei se anota com a da consulta. Em 26/12/2026: proibições desde 2/2/2025, com mais uma em 2/12/2026; modelos de uso geral desde 2/8/2025; regra geral desde 2/8/2026; alto risco do Anexo III em 2/12/2027 e dos produtos do Anexo I em 2/8/2028. Os dois últimos prazos foram adiados",
      },
      {
        id: "ae-norma-virando-tarefa--projeto-nao-e-lei",
        text: "Projeto não é lei. O PL 2338/2023, sobre IA, veio do Senado e, em 26/12/2026, aguardava votação no Plenário da Câmara. Acompanhe a ficha e escreva o que mudaria se passasse, mas não cite artigo dele como obrigação. A LGPD e o Código de Defesa do Consumidor já valem",
      },
      {
        id: "ae-norma-virando-tarefa--quando-refazer",
        text: "Quatro gatilhos para rever a lista: mudou a norma, a finalidade, o país atendido ou o dado usado. Ponha no pedido de mudança a pergunta `isto altera quem é afetado ou para quê?`. Um sim leva a tabela de volta à mesa antes de publicar",
      },
    ],
    tools: [
      "Tabela de obrigações no repositório, com data da consulta por linha",
      "Explorador de artigos do AI Act, da Comissão Europeia",
      "Ficha de tramitação da Câmara, para acompanhar projeto de lei",
      "Testes automáticos que geram a evidência a cada versão",
    ],
    resources: [
      {
        kind: "norma",
        title: "Comissão Europeia: AI Act, níveis de risco e calendário",
        url: "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
        free: true,
        lang: "en",
        note: "Confira aqui a data antes de repetir qualquer prazo, inclusive os deste tópico.",
      },
      {
        kind: "norma",
        title: "AI Act artigo por artigo, na central oficial de atendimento",
        url: "https://ai-act-service-desk.ec.europa.eu/en/ai-act-explorer",
        free: true,
        lang: "en",
        note: "Comece pelos artigos 3, 25, 26 e 50 e pelo Anexo III.",
      },
      {
        kind: "documentacao",
        title: "Câmara dos Deputados: tramitação do PL 2338/2023",
        url: "https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2487262",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "NIST: AI Risk Management Framework, guia voluntário",
        url: "https://www.nist.gov/itl/ai-risk-management-framework",
        free: true,
        lang: "en",
        note: "Na consulta de dezembro de 2026 havia rascunho de segunda versão, com o nome SI RMF 2.0, em consulta pública; a 1.0 seguia em vigor.",
      },
      {
        kind: "documentacao",
        title: "Microsoft: visão geral da ISO/IEC 42001",
        url: "https://learn.microsoft.com/en-us/compliance/regulatory/offering-iso-42001",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole o artigo e peça que vire requisito; não pergunte à IA o que a lei diz. Prazo adiado e projeto que ainda não virou lei são exatamente o tipo de fato em que ela erra com firmeza. Depois inverta os papéis: entregue o requisito pronto e peça que ela diga que parte do artigo ficou sem cobertura.",
      prompt: `Converta um artigo em trabalho de engenharia. Use apenas o texto que eu colar.

Norma, artigo e data em que copiei: [preencha]
Texto do artigo: [cole]
Meu sistema em três frases: [o que faz, para quem, em que país]
Meu papel provável: [fornecedor, implantador, controlador, operador; ou "não sei"]

Entregue uma tabela, uma linha por obrigação separável:
- trecho exato do artigo;
- a quem se dirige, e se parece ser o meu caso;
- requisito que um teste consegue reprovar;
- como testar sem depender de opinião;
- que evidência guardar e por quanto tempo, se o texto disser;
- o que o texto não define.

Em seguida:
1. aponte as palavras que só o jurídico pode interpretar aqui, como "adequado", "significativo", "sem demora";
2. liste exceções que o artigo prevê e que eu poderia invocar por engano;
3. diga que mudança no meu sistema faria este artigo passar a valer, ou deixar de valer.

Proibido: citar outro artigo de memória, dar prazo que não esteja no texto, afirmar que estou em conformidade.`,
    },
    challenge:
      "Pegue a triagem de mensagens e um segundo uso imaginário do mesmo modelo: filtrar currículos. Para cada um, escreva o uso em uma frase, o seu papel e a faixa de risco, com o trecho que justifica. Monte a tabela de obrigações com no mínimo oito linhas, metade da LGPD, e implemente os testes de três delas. Entregue as duas classificações comparadas, a tabela com data de consulta em cada linha, a saída dos três testes como evidência e uma lista separada, com título claro, do que hoje é só projeto de lei.",
    mastery: [
      "Separa lei, norma certificável, guia voluntário e projeto em tramitação.",
      "Justifica a faixa de risco pelo uso, com o trecho da norma ao lado.",
      "Converte uma obrigação em requisito, teste e evidência gerada sozinha.",
      "Informa a data da consulta de cada prazo que cita e onde conferir de novo.",
    ],
    selfCheck: [
      {
        question: "A empresa é brasileira e só vende aqui. O AI Act interessa?",
        answer:
          "Como obrigação direta, talvez não. O regulamento alcança quem põe sistema no mercado europeu e também quem está fora quando a saída do sistema é usada na União (art. 2). Um cliente que exporta, uma filial ou um usuário lá já mudam a resposta. Registre a conclusão com o motivo e a data, em vez de um `não se aplica` solto, e reveja quando entrar cliente de outro país.",
      },
      {
        question: "Usamos um modelo pronto, então a obrigação é do fornecedor. Certo?",
        answer:
          "Em parte. O fornecedor responde pelo que põe no mercado, e quem usa tem deveres próprios: acompanhar o funcionamento, manter supervisão humana e guardar registros por no mínimo seis meses quando o sistema é de alto risco (art. 26). Se você põe a sua marca num sistema de alto risco ou muda a finalidade de um comum até ele virar alto risco, passa a ter as obrigações de fornecedor. Escreva o papel por sistema, não por empresa.",
      },
      {
        question: "Vale a pena se preparar para um projeto de lei que pode mudar?",
        answer:
          "Vale preparar o que serviria de qualquer jeito: saber onde a IA é usada, quem é afetado, que versão decidiu, como alguém contesta e quem responde. Isso atende a LGPD hoje e adianta quase qualquer regra futura. O que não vale é escrever `conforme o artigo tal do projeto` em documento interno: o número muda, o texto muda, e alguém vai repetir como se fosse lei. Guarde a hipótese separada, com data.",
      },
    ],
  }),
];
