import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AE_FASE_12: Topic[] = [
  defineTopic("ae-pacote-de-comportamento", {
    summary:
      "Juntar instrução, modelo, esquema, ferramentas e índice num conjunto fechado, com um número só, para saber o que está no ar, trocar por configuração e voltar sem adivinhar.",
    why: "A pergunta mais comum depois de uma resposta estranha é `o que mudou?`. Quando a instrução está no Git, o nome do modelo numa variável de ambiente, o índice em outro sistema e o limite de corte no meio do código, ninguém responde. Cada peça tem a própria história, e a combinação que falhou às nove da manhã não existe em lugar nenhum. Um pacote numerado acaba com a investigação: a resposta guarda o número, o número abre a lista completa, e voltar é apontar para o anterior.",
    subtopics: [
      {
        id: "ae-pacote-de-comportamento--instrucao-sozinha-nao-repete",
        text: "Guardar só o texto da instrução não repete nada. A mesma frase com outro modelo, outro esquema ou outro índice é outro sistema. O teste é simples: com o que está versionado hoje, você consegue refazer a resposta que saiu na terça passada?",
      },
      {
        id: "ae-pacote-de-comportamento--dentro-e-fora",
        text: "Dentro: instrução, nome exato do modelo, parâmetros, esquema de saída, ferramentas com suas descrições, índice da busca e limiares. Fora: chave, endereço, tamanho da máquina e cota. A regra é uma pergunta só: mudar isto pode mudar a resposta?",
      },
      {
        id: "ae-pacote-de-comportamento--resumo-que-nao-mente",
        text: "Gere o número a partir do conteúdo: `sha256(json.dumps(pacote, sort_keys=True).encode()).hexdigest()[:12]`. Mudou o esquema de 3 para 4, mudou o resumo. Ao lado, um nome de gente, como `triagem-15`, para a conversa; quem manda na dúvida é o resumo",
      },
      {
        id: "ae-pacote-de-comportamento--fechado-com-ponteiro",
        text: "Pacote publicado nunca se edita; corrige-se com outro. O que muda é o ponteiro, uma linha por ambiente dizendo qual vale. Voltar vira trocar essa linha, o que leva segundos e não espera construir imagem nem aprovar código",
      },
      {
        id: "ae-pacote-de-comportamento--nota-grudada",
        text: "O registro de mudança mora junto: o que mudou, por que, nota geral e por fatia, versão dos casos e quem aprovou. Quem abre `triagem-15` daqui a seis meses precisa entender a troca sem procurar uma conversa antiga em aplicativo nenhum",
      },
      {
        id: "ae-pacote-de-comportamento--quem-esta-no-meio",
        text: "Conversa aberta e trabalho na fila nasceram no pacote velho. Grave o número neles e deixe terminar onde começaram, com prazo. Campo novo no esquema entra em duas etapas: primeiro quem lê passa a aceitar os dois formatos, depois o pacote passa a enviar",
      },
      {
        id: "ae-pacote-de-comportamento--quem-aprova-o-que",
        text: "Aprovação conforme o estrago: ajuste de texto pede uma pessoa e o portão verde; modelo novo, duas; ferramenta que mexe com dinheiro ou dado, também o dono do processo. Escreva a tabela no repositório e deixe a esteira cobrar, não a memória",
      },
      {
        id: "ae-pacote-de-comportamento--o-que-esta-no-ar",
        text: "Saber o que está no ar leva dez segundos: uma rota `/versao`, a mesma etiqueta em cada linha do registro e um aviso quando cópias discordam. Instrução guardada no painel do fornecedor foge disso, e pode sumir: a OpenAI encerrou a dela em 30/11/2026",
      },
    ],
    tools: [
      "Uma pasta `pacotes/`, com um arquivo JSON por versão",
      "`hashlib` e `json`, da biblioteca padrão",
      "Biblioteca de chaves de configuração compatível com OpenFeature",
      "Tabela de aprovação, no mesmo repositório",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Versionamento semântico 2.0.0",
        url: "https://semver.org/lang/pt-BR/",
        free: true,
        lang: "pt-BR",
        note: "Bom ponto de partida para combinar o que é mudança que quebra quem consome a saída.",
      },
      {
        kind: "documentacao",
        title: "Mantenha um changelog: o que registrar em cada versão",
        url: "https://keepachangelog.com/pt-BR/1.1.0/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "OpenFeature: introdução às chaves de configuração",
        url: "https://openfeature.dev/docs/reference/intro/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: desenho de configuração",
        url: "https://sre.google/workbook/configuration-design/",
        free: true,
        lang: "en",
        note: "Leia a parte sobre validar o sentido e sobre poder voltar.",
      },
    ],
    ai: {
      strategy:
        "Dê o repositório à IA e peça a caça ao que muda a resposta e ficou fora do pacote: limiar no meio de um `if`, modelo com valor padrão, texto montado em três funções. Ela varre rápido, mas confunde configuração de máquina com comportamento. Passe a pergunta de corte pronta e confira cada item no arquivo.",
      prompt: `Faça um inventário do que decide a resposta deste sistema. Critério único: se este valor mudar, a mesma mensagem pode receber outra resposta?

Código da porta, da montagem da instrução e das regras: [cole os arquivos]
Variáveis de ambiente, só os nomes, nunca os valores secretos: [liste]
O que já está no pacote: [cole o JSON atual ou diga que não existe]

Monte uma tabela: item | onde está (arquivo e linha) | muda a resposta? | quem altera hoje | deixa rastro? | vai para o pacote?

Procure com atenção em seis esconderijos:
- valor padrão de função
- número solto em comparação
- texto juntado em pedaços
- descrição de ferramenta
- ordem dos trechos de busca
- dado que o fornecedor guarda por mim

Depois:
1. Escreva o JSON do pacote com os itens aprovados, usando valores de exemplo.
2. Aponte dois itens que, trocados separadamente, dariam uma combinação que ninguém testou.
3. Escreva um teste que falha quando alguém cria um valor novo fora do pacote.

Não classifique por palpite. Item sem arquivo e linha fica numa lista à parte, chamada NÃO ACHEI.`,
    },
    challenge:
      "Empacote a triagem. Reúna tudo o que muda a resposta, gere o resumo, publique duas versões e troque pelo ponteiro com o serviço atendendo. Deixe uma conversa aberta e um trabalho na fila durante a troca. Depois peça a alguém que mude, escondido, um valor qualquer do sistema e descubra o que foi só pelo registro. Entregue os dois arquivos, o registro de mudança com as notas, o tempo cronometrado da volta, a prova de que ninguém trocou de versão no meio da conversa e o relato da caça ao valor escondido.",
    mastery: [
      "Refaz uma resposta antiga a partir do número gravado nela.",
      "Diz por que cada peça está dentro ou fora do pacote.",
      "Volta à versão anterior em segundos, sem publicar código.",
      "Mostra o que acontece com a conversa que estava aberta na hora da troca.",
    ],
    selfCheck: [
      {
        question: "O código já tem versão no Git. Por que mais um número?",
        answer:
          "Porque o código e o comportamento mudam em ritmos diferentes. O mesmo commit atende com dois pacotes durante um teste, e o mesmo pacote atravessa dez commits que só mexeram em tela. Além disso, parte do que decide a resposta nem está no código: índice, modelo, limiar em configuração. O número do pacote responde à pergunta sobre a resposta; o do commit, à pergunta sobre o programa. Grave os dois.",
      },
      {
        question: "Corrigi uma vírgula na instrução. Precisa de pacote novo?",
        answer:
          "Precisa, e o resumo do conteúdo vai mudar de qualquer jeito. O que varia é o tamanho da cerimônia: mudança pequena pede uma pessoa, o portão curto e uma linha de registro. O perigo está em `era só uma vírgula` editada direto no que está no ar, porque duas respostas com o mesmo número passam a ter origens diferentes. Dali em diante, o registro deixa de servir como prova.",
      },
      {
        question: "Por que não deixar a instrução no painel do fornecedor, que já versiona?",
        answer:
          "Porque ela é só uma das peças e ficaria com história separada do esquema, do índice e da avaliação. Também some da revisão de código e depende de um serviço que pode acabar; a OpenAI fechou o dela em 30/11/2026 e mandou mover as instruções para o código. Se a equipe de produto gosta de editar por tela, tudo bem: a tela grava no seu repositório e o pacote nasce de lá.",
      },
    ],
  }),

  defineTopic("ae-publicar-aos-poucos", {
    summary:
      "Levar um pacote novo ao ar por degraus: primeiro à sombra, depois para poucas pessoas, com o que comparar, quando parar sozinho, o que dá para concluir com pouco movimento e a volta já ensaiada.",
    why: "A bancada tem os casos que você conhece; o tráfego tem os outros. Publicar para todo mundo de uma vez transforma cada cliente em testador, e uma piora de qualidade não aparece como erro no painel: a resposta chega bonita, rápida e errada. Subir por degraus limita quem é atingido e dá tempo de olhar. Só que degrau mal feito engana mais que nenhum. Se a pessoa muda de versão a cada mensagem, se a sombra manda e-mail de verdade ou se a média esconde o grupo novo, você conclui o contrário do que aconteceu.",
    subtopics: [
      {
        id: "ae-publicar-aos-poucos--sombra-muda",
        text: "Na sombra, o pacote novo recebe a cópia da mensagem, responde e ninguém vê. Serve para demora, custo, formato e recusa com texto de verdade. Não serve para conversa longa: a segunda pergunta do cliente reage à resposta velha, não à nova",
      },
      {
        id: "ae-publicar-aos-poucos--mao-amarrada",
        text: "Sombra de mão amarrada: toda ferramenta com efeito responde do simulado. Prove com um teste que conta estornos, e-mails e linhas gravadas e espera zero. Uma cópia de 10% do tráfego custa 10% a mais, com cota própria para não tirar vaga de quem atende",
      },
      {
        id: "ae-publicar-aos-poucos--por-pessoa",
        text: 'Sorteie a pessoa, não a mensagem: `int(sha256(f"{pacote}:{cliente}".encode()).hexdigest(), 16) % 100 < 5`. Ela fica do mesmo lado sempre; subir de 5 para 25 mantém quem já estava; e o próximo pacote pega outra gente, não as mesmas cobaias',
      },
      {
        id: "ae-publicar-aos-poucos--comparar-lado-a-lado",
        text: "Compare os dois grupos na mesma hora, nunca antes e depois. A média esconde: com 10% das pessoas no novo e a taxa de erro indo de 2 para 12, o total sobe só para 3. Separe por versão em todo gráfico e use janela menor que a duração do degrau",
      },
      {
        id: "ae-publicar-aos-poucos--pouco-movimento",
        text: "Com 400 mensagens por dia, 5% durante uma semana são 140. Se 6 em 60 lidas falham, a taxa real pode estar entre 5 e 20. Dá para achar desastre, não diferença de dois pontos. Alargue a fatia, espere mais ou assuma por escrito que decidiu no escuro",
      },
      {
        id: "ae-publicar-aos-poucos--quando-e-experimento",
        text: "Canário pergunta se quebrou; teste A/B pergunta se ajudou a pessoa. Para o segundo, escolha antes uma medida do fim da história, como problema resolvido sem novo contato em três dias, e desconfie da primeira semana, quando a novidade puxa cliques",
      },
      {
        id: "ae-publicar-aos-poucos--freio-sozinho",
        text: "Freio que age sem reunião: caso proibido no ar, custo por conversa em dobro, recusa ou repasse a atendente acima do piso. Bateu, o ponteiro volta e alguém é avisado depois. Poucos freios e com folga, ou todos aprendem a desligá-los",
      },
      {
        id: "ae-publicar-aos-poucos--volta-ensaiada",
        text: "Ensaie a volta com o canário ligado: quem está no meio da conversa, o que já foi gravado no formato novo, o cache que recomeça. Volta que só funciona de madrugada e com uma pessoa específica não é volta, é esperança",
      },
      {
        id: "ae-publicar-aos-poucos--terminar",
        text: "Termine: chegou a 100, marque a data de tirar a versão velha, a chave e o desvio no código. Chave esquecida vira caminho que ninguém testa. Se em um mês houver quatro pacotes vivos, cada defeito terá quatro histórias possíveis",
      },
    ],
    tools: [
      "Tabela de ponteiros com fatia por pacote",
      "Modelo simulado e ferramentas de mentira para a sombra",
      "Painel com todas as medidas separadas por versão",
      "Relógio, para cronometrar a volta no ensaio",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: versões canário",
        url: "https://sre.google/workbook/canarying-releases/",
        free: true,
        lang: "en",
        note: "Procure por que comparar antes e depois é arriscado e como escolher a janela.",
      },
      {
        kind: "documentacao",
        title: "OpenFeature: contexto de avaliação",
        url: "https://openfeature.dev/docs/reference/concepts/evaluation-context/",
        free: true,
        lang: "en",
        note: "É por ele que a chave sabe quem é a pessoa e a mantém do mesmo lado.",
      },
      {
        kind: "documentacao",
        title: "Argo Rollouts: análise que avança ou aborta a publicação",
        url: "https://argo-rollouts.readthedocs.io/en/stable/features/analysis/",
        free: true,
        lang: "en",
        note: "Mesmo sem Kubernetes, vale pela ideia de resultado inconclusivo.",
      },
      {
        kind: "documentacao",
        title: "OpenFeature: glossário, com chave de segmentação e avaliação fracionada",
        url: "https://openfeature.dev/specification/glossary/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA o plano de publicação e depois faça-a jogar contra ele: um defeito plantado por vez, e a pergunta de em que degrau ele apareceria. Se a resposta for `no painel`, exija qual gráfico e em quantas horas. As contas de tamanho, confira em Python, porque ela arredonda para o lado otimista.",
      prompt: `Vamos jogar batalha naval com o meu plano de publicação. Você esconde defeitos; eu só vejo o que o meu plano mostra.

Plano: degraus, fatia e duração [cole]
Medidas por versão e janela de cada uma: [cole]
Freios automáticos: [cole]
Movimento: [n] mensagens por dia, [m] pessoas, horário de pico
Ferramentas com efeito e como estão desligadas na sombra: [descreva]

Rodada 1. Esconda seis defeitos sem me dizer qual é o mais grave: um que só aparece na terceira mensagem, um em um assunto raro, um de custo, um de tom, um que atinge conversa já aberta e um que nasce da própria sombra.
Para cada um, diga: em que degrau apareceria, em qual medida, depois de quantas horas com o meu movimento, e quantas pessoas teriam sido atingidas até lá. Mostre a conta.

Rodada 2. Aponte os que passariam até o fim sem ninguém notar e proponha a menor mudança no plano que pega cada um.

Rodada 3. Agora finja que o canário apitou às 15h de sexta. Escreva, na ordem, o que o sistema faz sozinho e o que sobra para uma pessoa.

Se o meu movimento não basta para enxergar um defeito, diga isso com todas as letras em vez de sugerir esperar mais um pouco.`,
    },
    challenge:
      "Publique `triagem-15` por degraus contra tráfego simulado: sombra, 5, 25 e 100. Peça a outra pessoa que plante um defeito no pacote novo, sem dizer qual, e descubra em que degrau ele aparece. Faça a volta com conversas abertas e cronometre. Entregue o teste que prova zero efeito na sombra, a prova de que ninguém trocou de lado, os gráficos por versão ao lado da média geral, a conta do que o seu movimento permite enxergar, o disparo do freio registrado e o commit que apagou a versão velha.",
    mastery: [
      "Mostra que a sombra não executou nenhuma ação real.",
      "Mantém a mesma pessoa na mesma versão do começo ao fim.",
      "Diz que tamanho de piora o seu movimento consegue ou não revelar.",
      "Volta com conversa em curso em minutos e deixa o registro da volta.",
    ],
    selfCheck: [
      {
        question: "A média de erro subiu de 2 para 3 depois do canário de 10 por cento. É ruído?",
        answer:
          "Pode ser um desastre diluído. Se os outros 90 por cento continuam em 2, o grupo novo está em 12, seis vezes pior. A média geral nunca responde a essa pergunta; separe por versão, na mesma janela. Se o painel não permite separar, pare a subida até permitir, porque o próximo degrau multiplica o número de atingidos. E confira se há casos suficientes no grupo novo para confiar no 12.",
      },
      {
        question: "Meu sistema tem 60 mensagens por dia. Canário faz sentido?",
        answer:
          "Faz como proteção, não como medida. Com 60 por dia, uma fatia de 10 por cento traz seis mensagens, e leva semanas para enxergar piora moderada. Mude a estratégia: sombra em todo o tráfego, que o seu volume permite pagar, leitura humana de tudo o que diferir, e publicação para poucas pessoas que aceitaram avisar. O freio de caso proibido funciona em qualquer volume, porque um só já basta.",
      },
      {
        question: "Por que sortear por pessoa se por mensagem os grupos ficam mais parecidos?",
        answer:
          "Porque a mensagem não vive sozinha. Com sorteio por mensagem, a mesma pessoa recebe prazo de um pacote e regra de outro na mesma conversa, e a resposta do novo muda a pergunta que cai no velho. Os dois grupos se contaminam e a comparação perde o sentido. Por pessoa, cada história fica inteira de um lado. O preço é uma amostra menor de unidades independentes, e a conta deve ser feita sobre pessoas.",
      },
    ],
  }),

  defineTopic("ae-trocar-de-modelo", {
    summary:
      "Tratar a aposentadoria de um modelo como data marcada: saber onde ele é usado, medir o que muda além da nota, limpar a instrução antiga, esquentar cache e cota, e rodar os dois até ter certeza.",
    why: "Todo modelo que você usa hoje vai sair do ar, com aviso de meses ou de semanas. Quem descobre pelo erro 404 troca o nome, vê que responde e segue a vida, até a fatura subir, o formato quebrar num caso raro e alguém notar que as respostas ficaram secas. Trocar de modelo é trocar de funcionário numa função que já tem clientes: a prova de admissão é a mesma, mas os hábitos são outros. Com inventário, calendário e um período de convivência, isso vira rotina de duas semanas em vez de emergência.",
    subtopics: [
      {
        id: "ae-trocar-de-modelo--onde-ele-mora",
        text: "Inventário tirado do registro, não da memória: agrupe as chamadas por modelo e função nos últimos 60 dias e compare com uma busca no código. Aparecem o juiz, o modelo de vetores, o plano B, o relatório mensal e aquele programa que só uma pessoa conhece",
      },
      {
        id: "ae-trocar-de-modelo--calendario-com-folga",
        text: "Calendário com dono e folga. Em 26/12/2026, a Anthropic prometia ao menos 60 dias de aviso; a OpenAI, 6 meses para modelo geral e só 2 semanas para alguns de prévia. Pela nuvem, a data é outra. Leia a página num trabalho agendado e avise com 90 dias",
      },
      {
        id: "ae-trocar-de-modelo--alem-da-nota",
        text: "Meça além da nota: tamanho da resposta, recusas, ferramentas chamadas por conversa, demora, parâmetro que passa a ser recusado. E recontagem de tokens: na Claude, o mesmo texto dá cerca de 30% mais tokens a partir dos modelos 4.7. Teto e estimativa antigos deixam de valer",
      },
      {
        id: "ae-trocar-de-modelo--remendo-antigo",
        text: "Instrução velha carrega remendo para defeito que o modelo novo não tem. `Responda SEMPRE em JSON` repetido cinco vezes agora só ocupa espaço ou deixa o texto duro. Teste três versões: como está, sem os remendos e reescrita do zero. Fique com a menor que não perder em nenhum assunto",
      },
      {
        id: "ae-trocar-de-modelo--cache-frio-cota-nova",
        text: "No dia da troca, o cache está vazio e a cota, fria. Na Claude, gravar o começo da instrução custa 1,25 da entrada, e reler, 0,1 na maioria dos modelos. E há limite de subida por modelo: virar tudo num minuto dá 429 mesmo abaixo do teto. Suba em degraus",
      },
      {
        id: "ae-trocar-de-modelo--um-de-cada-vez",
        text: "Nunca troque o modelo e o juiz na mesma semana. Se a nota sobe três pontos, você não saberá se melhorou quem responde ou se afrouxou quem corrige. Primeiro o juiz, reconferido com rótulos de gente e dando nota de novo às respostas guardadas; depois o modelo",
      },
      {
        id: "ae-trocar-de-modelo--convivencia-com-data",
        text: "Convivência com data para acabar: os dois atendem, cada um com seu pacote, e a volta existe enquanto o antigo existir. Por isso a troca termina pelo menos um mês antes do desligamento. Migrar na última semana é migrar sem volta",
      },
      {
        id: "ae-trocar-de-modelo--servico-tambem-some",
        text: "Não é só modelo que se aposenta. Em 2026 a OpenAI desligou a API de assistentes, em agosto, e o painel e a API de avaliações, em novembro. Liste também painel, formato de arquivo e recurso em prévia, com a pergunta: se sumir, o que paro de conseguir fazer?",
      },
    ],
    tools: [
      "Consulta SQL por modelo e função no registro de chamadas",
      "Trabalho agendado que lê as páginas de aposentadoria",
      "A bancada de avaliação, com repetição e por fatia",
      "Contador de tokens do fornecedor, com o modelo novo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: aposentadoria de modelos e datas previstas",
        url: "https://platform.claude.com/docs/pt-BR/about-claude/model-deprecations",
        free: true,
        lang: "pt-BR",
        note: "Traz também como exportar o uso por chave e modelo.",
      },
      {
        kind: "documentacao",
        title: "OpenAI: descontinuações de modelos e de serviços",
        url: "https://developers.openai.com/api/docs/deprecations",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Gemini: descontinuações, com a data mais cedo possível",
        url: "https://aistudio.google.com/docs/deprecations",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: limites de uso, inclusive o de subida",
        url: "https://platform.claude.com/docs/en/api/rate-limits",
        free: true,
        lang: "en",
        note: "Procure por `ramp limits` antes de marcar o dia da virada.",
      },
      {
        kind: "documentacao",
        title: "Amazon Bedrock: ciclo de vida dos modelos",
        url: "https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O melhor serviço da IA aqui é ler cem pares de respostas, do modelo velho e do novo, e descrever o que mudou de jeito. Embaralhe a ordem e não diga qual é qual. Data de aposentadoria e nome de parâmetro ela traz de memória e erra: cole a página do fornecedor aberta no dia.",
      prompt: `Compare dois atendentes, X e Y, que responderam às mesmas mensagens. Não direi quem é o novo.

30 mensagens com as duas respostas, em ordem embaralhada: [cole, sem dado pessoal]
Para cada resposta: tokens de saída, motivo de parada, ferramentas chamadas: [cole]
Instrução que os dois receberam: [cole]

Etapa 1, sem julgar qualidade. Descreva os hábitos de cada um em até oito linhas, sempre com os números das mensagens: tamanho, abertura, ordem da informação, quando pergunta de volta, quando recusa, quando usa ferramenta sem precisar.
Etapa 2. Separe as diferenças em três montes: o usuário vai notar; o código vai notar (campo, formato, motivo de parada, tamanho); ninguém vai notar.
Etapa 3. Leia a instrução e marque frases que só fazem sentido para corrigir um hábito que um dos dois já não tem. Proponha a versão sem elas.
Etapa 4. Liste cinco mensagens que faltam nesta amostra e que podem revelar outra diferença: assunto raro, texto enorme, pedido ambíguo, ferramenta com erro, conversa já começada.

Não diga qual é melhor. Se uma diferença aparece em menos de três mensagens, escreva que pode ser acaso e quantos casos seriam necessários para saber.`,
    },
    challenge:
      "Simule um aviso de aposentadoria com 60 dias. Faça o inventário a partir do registro, escolha o sucessor, rode a bancada com três versões da instrução e publique com convivência. No simulado, faça o modelo novo gastar mais tokens, recusar um parâmetro e responder mais curto. Entregue o inventário com ao menos um uso que você não lembrava, o calendário com dono e folga, a tabela além da nota, o que saiu da instrução, a subida em degraus sem nenhum 429 e a data em que a volta deixou de ser possível.",
    mastery: [
      "Lista todos os usos de um modelo a partir do registro de chamadas.",
      "Explica o que mudou além da nota e o que isso causa no código e na conta.",
      "Mostra a nota da instrução antiga e da enxuta no modelo novo.",
      "Conclui a troca com semanas de folga e volta possível durante a convivência.",
    ],
    selfCheck: [
      {
        question: "O modelo novo fez dois pontos a mais na bancada. Posso só trocar o nome?",
        answer:
          "Ainda não. Dois pontos podem ser acaso, e a bancada costuma medir acerto, não hábito. Veja o tamanho da saída, que muda custo e demora; os parâmetros que o novo recusa; a taxa de recusa; e se o teto de tokens ainda comporta a resposta. Depois passe pela sombra e pelo canário como qualquer pacote. A troca de nome é a última linha do trabalho, e deve caber numa mudança de ponteiro.",
      },
      {
        question:
          "Usar um apelido que aponta sempre para o modelo mais recente evita esse trabalho?",
        answer:
          "Troca um trabalho marcado por uma surpresa. O comportamento muda num dia que você não escolheu, o registro mostra o mesmo nome antes e depois, e a avaliação que aprovou o sistema deixa de valer sem aviso. Fixe a versão exata em produção. O apelido serve bem num trabalho noturno que roda a bancada contra a versão mais nova e conta, com antecedência, o que vai dar problema.",
      },
      {
        question: "O fornecedor adiou o desligamento em seis meses. Adio também?",
        answer:
          "Adie a data final, não o começo. O inventário, a comparação e a limpeza da instrução continuam valendo, e fazê-los com calma é o que o adiamento comprou. A própria Anthropic avisa que modelo descontinuado tende a ser menos confiável que os ativos. Além disso, outro aviso virá; quem faz a troca em ritmo normal gasta menos do que quem junta duas gerações de diferença numa só corrida.",
      },
    ],
  }),

  defineTopic("ae-incidente-com-modelo", {
    summary:
      "Agir quando o sistema continua de pé e as respostas é que estão erradas: decidir que é incidente, estancar antes de entender, achar quem foi atingido, avisar no prazo e só encerrar com a barreira nova no lugar.",
    why: "O pior dia de um sistema com modelo costuma ter todos os painéis verdes. Nada caiu, a demora está ótima, e há três horas ele promete um estorno que não existe. Sem definição pronta, a equipe discute se aquilo é grave enquanto mais gente recebe a promessa. Depois vem a parte que servidor fora do ar não tem: alguém leu, acreditou e talvez tenha agido. Desligar resolve o futuro. O que já foi dito precisa ser encontrado, corrigido e, às vezes, comunicado a uma autoridade com prazo curto.",
    subtopics: [
      {
        id: "ae-incidente-com-modelo--o-que-conta",
        text: "Escreva antes o que conta: valor ou prazo inventado enviado a cliente, dado de uma conta na conversa de outra, ação sem confirmação, um grupo atendido pior. Para esses, um caso basta. Para o resto, um número: taxa em dobro por uma hora",
      },
      {
        id: "ae-incidente-com-modelo--estancar-primeiro",
        text: "Estanque em três alavancas, da mais estreita para a mais larga: desligar a ferramenta que faz o estrago, voltar o pacote, passar a modo reduzido. Meta de dez minutos e sem saber a causa. Se ninguém de plantão tem permissão para puxá-las, esse é o primeiro defeito",
      },
      {
        id: "ae-incidente-com-modelo--guardar-a-prova",
        text: "Guarde a prova antes que ela vença: suspenda o apagamento automático daquele período, copie as linhas para um lugar com acesso de poucos e discuta com identificador, nunca com o trecho colado no grupo. Registro de incidente também vaza",
      },
      {
        id: "ae-incidente-com-modelo--quem-ja-recebeu",
        text: "Quem já recebeu? `SELECT DISTINCT conversa FROM chamadas WHERE pacote = 'triagem-15' AND criada_em >= '...'` devolve 1.240; lidas por amostra, 6 em cada 100 erradas, umas 74 pessoas. Aí se procura uma a uma, porque a correção é por pessoa: o certo, o que muda e um caminho para gente",
      },
      {
        id: "ae-incidente-com-modelo--papeis-e-hora",
        text: "Três papéis: quem conduz, quem mexe e quem avisa. Em equipe pequena, uma pessoa acumula dois, mas quem conduz não digita. Todo aviso diz o que se sabe, o que não se sabe e a hora do próximo. Silêncio de duas horas gera mais trabalho que notícia ruim",
      },
      {
        id: "ae-incidente-com-modelo--tres-dias-uteis",
        text: "Dado pessoal exposto com risco ou dano relevante: a Resolução 15/2024 da ANPD dá três dias úteis, desde que o controlador soube do dado pessoal no meio, para avisar a autoridade e as pessoas. Empresa de pequeno porte tem o dobro, salvo em tratamento de alto risco. Jurídico na primeira hora",
      },
      {
        id: "ae-incidente-com-modelo--linha-do-tempo",
        text: "Linha do tempo com tudo o que variou: pacote, índice, mistura de assuntos, limite da porta e o fornecedor. Causas se sobrepõem. No relato da Anthropic sobre 2025, eram três defeitos juntos, o primeiro começou em 0,8% dos pedidos e as avaliações não mostraram a queda",
      },
      {
        id: "ae-incidente-com-modelo--so-fecha-com-barreira",
        text: "Só fecha com três coisas no ar: o caso no conjunto, reprovando o pacote ruim; uma barreira que teria segurado; e um relatório que explica por que a decisão pareceu boa na hora, sem nome de culpado. Ação sem dono e data não conta. `Ter mais atenção` também não",
      },
    ],
    tools: [
      "Página de alavancas: o que desligar, como e quem pode",
      "Consulta pronta que lista conversas por pacote e período",
      "Modelos de aviso: interno, para o cliente e para o jurídico",
      "Cronômetro e um roteiro de simulado por trimestre",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: resposta a incidentes",
        url: "https://sre.google/workbook/incident-response/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: cultura de relatório sem culpado",
        url: "https://sre.google/workbook/postmortem-culture/",
        free: true,
        lang: "en",
        note: "Compare o exemplo ruim com o bom; a diferença está nas ações.",
      },
      {
        kind: "norma",
        title: "ANPD: comunicado de incidente de segurança",
        url: "https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis",
        free: true,
        lang: "pt-BR",
        note: "Traz os critérios, o prazo e o que muda entre comunicado preliminar e completo.",
      },
      {
        kind: "documentacao",
        title: "Anthropic: relato de três problemas de qualidade em 2025",
        url: "https://www.anthropic.com/research/a-postmortem-of-three-recent-issues",
        free: true,
        lang: "en",
        note: "Leia a parte sobre por que foi difícil perceber.",
      },
    ],
    ai: {
      strategy:
        "Durante o incidente, a IA serve para montar a linha do tempo e rascunhar aviso, e você cuida da alavanca. Mascare antes de colar. No simulado ela rende mais: faz o papel do cliente, do chefe e do fornecedor, soltando informação aos poucos. A decisão sobre comunicar à ANPD é de gente, com o jurídico.",
      prompt: `Conduza um simulado de 40 minutos comigo. Você é o mundo; eu sou quem está de plantão.

Meu sistema: [descreva em seis linhas: o que faz, ferramentas, pacote no ar, o que o registro guarda]
Minhas alavancas e quem pode usá-las: [cole]
O que considero incidente: [cole]

Regras do jogo:
- Escolha em segredo uma causa e uma complicação. Sugestões: política antiga no índice, ferramenta sem confirmação, conversa trocada entre contas, mudança no fornecedor, assunto novo.
- Comece com uma única mensagem de cliente, vaga, como as de verdade. Todos os painéis estão verdes.
- A cada resposta minha, avance de 3 a 10 minutos e diga o que aconteceu. Dê dado só quando eu pedir a consulta certa.
- De vez em quando, interrompa como outra pessoa: a chefe querendo prazo, o atendimento perguntando o que dizer, um cliente bravo.
- Não me ajude nem elogie durante o jogo.

Quando eu declarar encerrado, pare e faça a revisão: minuto em que estanquei, o que perguntei tarde, quem ficou sem aviso, quantas pessoas continuaram com a informação errada, se havia dado pessoal e eu não notei. Feche com duas barreiras que teriam evitado a causa que você escondeu.

Se eu tentar resolver com uma alavanca que não listei, diga que ela não existe.`,
    },
    challenge:
      "Faça um simulado com outra pessoa no comando do modelo simulado: ela troca um documento do índice pela política antiga e deixa rodar por uma hora de tráfego. Você só pode agir a partir da reclamação de um cliente. Entregue a hora de cada passo, a alavanca usada e o tempo até estancar, a lista de conversas atingidas e o texto enviado a elas, a análise sobre haver ou não dado pessoal envolvido, a linha do tempo com tudo o que variou, o relatório de uma página e o caso novo reprovando o índice velho.",
    mastery: [
      "Declara o incidente com o critério escrito, mesmo com os painéis verdes.",
      "Estanca em minutos com uma alavanca que já existia.",
      "Lista quem recebeu a resposta errada e corrige com cada pessoa.",
      "Encerra só depois de ver a barreira nova reprovar o defeito antigo.",
    ],
    selfCheck: [
      {
        question: "A causa ainda é desconhecida. Vale voltar o pacote mesmo assim?",
        answer:
          "Vale, se o defeito começou perto da última troca e a volta é barata. Estancar não exige diagnóstico, e entender com gente sendo atingida custa mais. Antes de virar, garanta a prova: linhas do período protegidas e número do pacote anotado. Se a volta não resolver, você já aprendeu que a causa está em outra peça, como índice ou fornecedor, e passa à alavanca seguinte, mais larga.",
      },
      {
        question: "O sistema mostrou a conversa de um cliente a outro. O prazo da ANPD começou?",
        answer:
          "Trate como se sim e chame o jurídico agora. Há dado pessoal exposto; a dúvida é se existe risco ou dano relevante, e quem decide precisa de fatos: quantas pessoas, que dado, por quanto tempo, se alguém abriu. Os três dias úteis, salvo prazo próprio em outra lei, correm de quando o controlador soube que o incidente atingiu dado pessoal. Dobram para empresa de pequeno porte, menos a que faz tratamento de alto risco. Dá para mandar o comunicado preliminar enquanto se apura e completar em até 20 dias úteis depois dele. Se vocês operam para outra empresa, avisem-na sem demora, porque é ela quem comunica.",
      },
      {
        question: "O relatório conclui que alguém publicou sem rodar a bancada. Qual é a ação?",
        answer:
          "Não é conversar com a pessoa; é perguntar por que foi possível. Se a bancada demora quarenta minutos e a correção era urgente, pular pareceu sensato. As ações saem daí: rodada curta de cinco minutos obrigatória no caminho de publicação e saída de emergência que deixa registro. Quem escreve `seguir o processo` como ação terá o mesmo relatório de novo, com outro nome no lugar.",
      },
    ],
  }),

  defineTopic("ae-ciclo-de-melhoria", {
    summary:
      "Montar a rotina que leva a falha vista na segunda ao conserto no ar na sexta: fila única, pouco trabalho aberto, ordem do mais barato ao mais caro, previsão conferida e uma curva que não escolhe a semana.",
    why: "Equipe com boa avaliação e nenhum ritmo acumula planilha. Todo mundo sabe o que está errado, os defeitos vivem em cinco lugares e o que anda é o último a ter sido reclamado em voz alta. O sistema melhora aos trancos e piora em silêncio entre um tranco e outro. Uma rotina semanal curta muda isso porque força três perguntas: o que mais dói, o que vamos terminar e se o conserto anterior fez o que prometemos. Em três meses, isso costuma aparecer no número, e deixa registrado o porquê.",
    subtopics: [
      {
        id: "ae-ciclo-de-melhoria--trinta-minutos-com-caso-na-tela",
        text: "Trinta minutos por semana, com caso na tela e não com gráfico. Cinco conversas lidas em voz alta, uma decisão por conversa e quem fica com ela. Leve alguém do atendimento: é quem sabe se aquilo que parece esquisito já virou rotina",
      },
      {
        id: "ae-ciclo-de-melhoria--uma-fila-com-custo",
        text: "Uma fila só, com frequência, minutos que cada erro toma e etapa culpada. Na loja: 40 rótulos trocados por semana a 12 minutos dão 480; 9 prazos errados a 60, 540; 3 valores inventados a 200, 600. O mais raro é o mais caro, e só a conta mostra",
      },
      {
        id: "ae-ciclo-de-melhoria--poucos-e-ate-o-fim",
        text: "No máximo dois consertos abertos. Terminado quer dizer publicado, conferido no tráfego e com caso no conjunto, não `subi para revisão`. Dez coisas em 80% não melhoram nada para ninguém e ainda se atrapalham na hora de saber qual delas mexeu no número",
      },
      {
        id: "ae-ciclo-de-melhoria--do-barato-ao-caro",
        text: "Tente nesta ordem: corrigir o dado, pôr uma regra em código, apertar o contrato, mexer na instrução, trocar o modelo. Quem começa pelo fim muda o comportamento em todos os assuntos para consertar um. Documento com prazo errado não se resolve com instrução melhor",
      },
      {
        id: "ae-ciclo-de-melhoria--placar-das-previsoes",
        text: "Toda previsão vai para um placar: o que se esperava, o que veio, quando. Se em doze só cinco acertaram, a equipe ainda não entende bem o sistema, e isso vale mais que a nota da semana. Previsão errada para cima e para baixo contam igual",
      },
      {
        id: "ae-ciclo-de-melhoria--aposentar",
        text: "Uma vez por mês, tire alguma coisa: regra que não dispara há 90 dias, alerta que ninguém atendeu, caso repetido, frase da instrução cuja falta não muda nota. Teste a remoção como se testa a entrada. Se o alarme é de segurança e nunca tocou, provoque-o antes de apagar",
      },
      {
        id: "ae-ciclo-de-melhoria--divida-que-so-existe-aqui",
        text: "Dívida própria deste tipo de sistema: instrução com quarenta exceções, limiar que ninguém sabe de onde veio, juiz que não vê rótulo de gente há meses, saída que outro programa passou a consumir sem avisar. Dê a cada uma linha na fila, com custo, como qualquer defeito",
      },
      {
        id: "ae-ciclo-de-melhoria--curva-inteira",
        text: "Mostre doze semanas seguidas, com a mesma definição, o total de casos embaixo e uma linha vertical a cada publicação. Escolher a semana boa para a apresentação funciona uma vez. Se a definição mudou no meio, refaça o passado ou corte a linha ali e diga por quê",
      },
    ],
    tools: [
      "Uma tabela de defeitos, com frequência, minutos e etapa",
      "Placar de previsões, com data de conferência",
      "Consulta que lista regras e alertas sem disparo em 90 dias",
      "Gráfico semanal com as publicações marcadas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ML Test Score: roteiro para medir prontidão e dívida técnica",
        url: "https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/",
        free: true,
        lang: "en",
        note: "São 28 verificações; marque as que valem para um sistema que usa modelo pronto.",
      },
      {
        kind: "documentacao",
        title: "Google: 43 regras do machine learning",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml?hl=pt-br",
        free: true,
        lang: "pt-BR",
        note: "Comece pelas regras 10, 22 e 26: falha silenciosa, limpeza e padrão nos erros.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: eliminar trabalho repetitivo",
        url: "https://sre.google/sre-book/eliminating-toil/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes da reunião, a IA junta relatos repetidos e prepara a fila; na reunião, quem decide é gente. O pedido que mais rende é o de advogado da remoção: mostrar o que já não tem motivo para existir. Confira cada sugestão no registro, porque ela não sabe quais alarmes ficam calados de propósito.",
      prompt: `Prepare a pauta da reunião de melhoria desta semana. Ela dura 30 minutos e termina com no máximo dois consertos escolhidos.

Defeitos abertos (nome, ocorrências por semana, minutos por ocorrência, etapa, há quanto tempo): [cole]
Consertos publicados há duas semanas ou mais, com a previsão e o resultado: [cole]
Consertos ainda abertos: [cole]
Relatos novos, em texto livre e sem dado pessoal: [cole]
Regras, casos e alertas com a data do último disparo: [cole]

Entregue quatro blocos, cada um com no máximo oito linhas:
A. A fila. Junte os relatos novos aos defeitos existentes, diga quais juntou e por quê, e ordene por ocorrências vezes minutos. Mostre a conta.
B. O placar. Para cada previsão: acertou, errou para mais, errou para menos ou não dá para saber. Uma frase sobre o padrão dos erros.
C. Dois candidatos para a semana. Para cada um, o conserto mais barato que ainda não foi tentado, na ordem dado, regra, contrato, instrução, modelo.
D. Três coisas para aposentar, com o risco de tirar cada uma e o teste que prova que não faz falta.

Se dois defeitos parecem o mesmo mas têm etapas diferentes, não junte: pergunte.
Se um conserto está aberto há mais de três semanas, ponha-o no topo com a pergunta: terminar, dividir ou desistir?`,
    },
    challenge:
      "Rode o ciclo por quatro semanas com a triagem, real ou simulada, em que outra pessoa introduz um defeito novo por semana. Mantenha a fila única, no máximo dois consertos abertos e o placar das previsões. Em pelo menos uma semana, o conserto deve ser remover alguma coisa. Entregue a fila de cada semana com a conta de custo, as quatro atas de meia página, o placar com acertos e erros, a lista do que foi aposentado com o teste, e a curva das quatro semanas com as publicações marcadas e o total de casos.",
    mastery: [
      "Ordena os defeitos por custo e explica por que o mais citado não veio primeiro.",
      "Leva um conserto da reunião ao tráfego na mesma semana, com caso novo no conjunto.",
      "Mostra previsões que falharam e o que elas ensinaram.",
      "Remove algo do sistema com prova de que não fazia falta.",
    ],
    selfCheck: [
      {
        question: "O defeito mais reclamado é o tom seco. Por que ele não é o primeiro da fila?",
        answer:
          "Porque reclamação mede incômodo e a fila mede custo. Tom seco pode aparecer em muitas conversas e tomar zero minuto do atendimento, enquanto três valores inventados por semana ocupam uma tarde e arriscam um processo. Ponha os dois na mesma tabela e deixe a conta à vista. Se o tom faz gente desistir, isso também é custo; então meça a desistência e ele sobe por mérito, não por volume de voz.",
      },
      {
        question: "Seis semanas de trabalho e a curva não saiu do lugar. O ciclo falhou?",
        answer:
          "Olhe o placar antes de concluir. Consertos que acertaram a previsão com a curva parada sugerem que defeitos novos entram na mesma velocidade: assunto novo, documento sem dono, mudança do fornecedor. Então o trabalho é na entrada, não na fila. Se as previsões erraram, a causa apontada estava errada. E confira o denominador: se o volume mudou ou o conjunto ficou mais difícil, a linha reta pode esconder uma melhora.",
      },
      {
        question: "Vale automatizar o ciclo com um agente que lê a falha e propõe a mudança?",
        answer:
          "Vale para juntar relatos, sugerir a causa e abrir a proposta com os casos já rodados. O que não se entrega é a escolha do defeito, a resposta certa e a aprovação. Um agente que escreve o conserto e também o caso que o aprova melhora a nota sem melhorar o serviço. Limite: ele trabalha numa cópia, passa pelo mesmo portão, e as previsões dele entram no placar com nome próprio.",
      },
    ],
  }),
];
