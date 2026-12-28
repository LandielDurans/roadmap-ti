import type { InterviewQuestion } from "@/domain/content";

// Primeiro parágrafo: o que se fala em um minuto. Segundo: o que se mostra se pedirem mais.
export const QUESTIONS: InterviewQuestion[] = [
  // ------------------------------------------------------------ dv-terminal-e-automacao
  {
    id: "dv-q-script-disse-que-deu-certo",
    category: "dv-terminal-e-automacao",
    level: "junior",
    question:
      "O script de publicação terminou sem erro, mas o serviço está fora do ar. Como isso acontece, e o que falta no script?",
    answer: [
      "O script conferiu o comando, não o serviço. `systemctl start` pode devolver 0 e o programa cair meio segundo depois, por configuração torta ou porta ocupada. Falta perguntar ao próprio serviço: pedir `/versao` por um prazo e só declarar sucesso se a resposta for a versão nova.",
      "Se a resposta não vier, o script volta ao ponteiro anterior e confere a antiga do mesmo jeito. A saída precisa separar “não publiquei, a antiga está no ar” de “nem a antiga respondeu”, porque só o segundo caso acorda alguém.",
    ],
    followUps: [
      "Por que conferir a versão, e não só o código 200?",
      "O que acontece se duas pessoas rodarem o script juntas?",
    ],
    topicIds: ["dv-script-de-publicacao", "dv-programa-no-ar"],
  },
  {
    id: "dv-q-tres-jeitos-de-nao-responder",
    category: "dv-terminal-e-automacao",
    level: "junior",
    question:
      "Um pedido dá `Connection refused`, outro dá 503 e um terceiro dá 404. O que cada um já descarta?",
    answer: [
      "`Connection refused` diz que cheguei à máquina e ninguém escuta naquela porta: olho se o processo está de pé e em que endereço escuta. 503 diz que alguém respondeu e não pode atender agora: um intermediário sem serviço atrás, ou o próprio serviço cheio. 404 diz que há serviço, mas não aquele caminho.",
      "A ordem importa. No primeiro, ler o registro da aplicação pode não render nada, porque o pedido nunca entrou. No terceiro, reiniciar não ajuda. Silêncio até o prazo estourar é um quarto caso, e costuma ser rede ou regra de firewall.",
    ],
    followUps: [
      "O serviço escuta em `127.0.0.1` dentro do contêiner. Qual dos sintomas aparece do lado de fora?",
      "Quem pode ter gerado o 503, se o registro da aplicação está vazio?",
    ],
    topicIds: ["dv-programa-no-ar", "dv-conteiner-sem-misterio"],
  },
  {
    id: "dv-q-faxina-que-rodou-duas-vezes",
    category: "dv-terminal-e-automacao",
    level: "pleno",
    question:
      "Você herda um script que apaga versões antigas toda noite. O que confere antes de deixá-lo rodar em produção?",
    answer: [
      "Quero saber como ele descobre a versão em uso, porque essa é a que não pode sumir. Se o serviço não responder, ele tem de parar, não supor. Depois rodo o ensaio, que precisa usar o mesmo cálculo da execução, e olho a ordenação: como texto, `1.10.0` fica antes de `1.9.0` e a mais nova vira lixo.",
      "Também procuro caminho vazio e `cd` sem conferência antes de `rm`, rodo duas vezes para ver se a segunda não muda nada e ponho um teto por execução. Pedir para apagar dezoito de vinte é sinal de defeito, e o script deve recusar.",
    ],
    followUps: [
      "Como você testaria isso sem arriscar um servidor?",
      "Onde guardaria a prova do que foi apagado?",
    ],
    topicIds: ["dv-rodar-duas-vezes", "dv-ferramenta-da-equipe"],
  },
  {
    id: "dv-q-repetir-qual-erro",
    category: "dv-terminal-e-automacao",
    level: "junior",
    question:
      "Seu programa chama uma API e recebe 401, 429, 503 e um estouro de prazo. Em quais casos ele tenta de novo?",
    answer: [
      "401 não se repete: a credencial não vai melhorar sozinha. 429 e 503 sim, respeitando `Retry-After` quando ele vier, com espera crescente e limite de tentativas. O estouro de prazo é o delicado, porque o pedido pode ter sido executado e só a resposta ter se perdido.",
      "Repetir uma leitura é seguro. Repetir uma criação pede uma chave que o outro lado reconheça, ou uma consulta antes. E o prazo tem de ser do conjunto: em Python, o `timeout` do `urllib` vale para cada operação de rede, então uma resposta que pinga devagar pode durar muito mais.",
    ],
    followUps: [
      "Cem clientes recebem 503 no mesmo segundo. Como evitar que voltem todos juntos?",
      "A API pagina os resultados. Como você sabe que leu tudo?",
    ],
    topicIds: ["dv-conversar-com-api", "dv-python-para-operar"],
  },

  // ------------------------------------------------------------ dv-fluxo-e-medidas
  {
    id: "dv-q-cem-horas-para-tres-linhas",
    category: "dv-fluxo-e-medidas",
    level: "junior",
    question:
      "Uma mudança de três linhas leva quatro dias para chegar a quem usa. Por onde você começa a melhorar?",
    answer: [
      "Pela medição do caminho. Marco a hora de cada etapa e separo trabalho de espera. Se são menos de três horas de trabalho em cem, acelerar o pipeline de vinte para dez minutos não muda nada para quem espera: o tempo está na fila de revisão, na janela de publicação ou na aprovação.",
      "Ataco a maior espera com uma mudança pequena e meço de novo. Fila de revisão melhora com mudança menor e hora combinada; janela semanal, com publicação que volta sozinha. A armadilha é comprar ferramenta antes de saber onde a mudança dorme.",
    ],
    followUps: [
      "Por que usar a mediana, e não a média, desse tempo?",
      "O que você faria se a espera fosse uma exigência de auditoria?",
    ],
    topicIds: ["dv-caminho-da-mudanca", "dv-medir-a-entrega"],
  },
  {
    id: "dv-q-duas-mudancas-boas",
    category: "dv-fluxo-e-medidas",
    level: "pleno",
    question:
      "Duas mudanças passaram em todos os testes, entraram sem conflito e o ramo principal quebrou. O que houve?",
    answer: [
      "Cada uma foi testada sobre uma base que não tinha a outra. Uma troca o nome de uma função e a outra passa a chamá-la pelo nome velho: o Git não vê conflito, porque as linhas são diferentes, e o conjunto não funciona.",
      "Uma saída é exigir o ramo atualizado antes de juntar, o que serializa a equipe. Com muito movimento, a fila de junção testa a combinação que de fato vai entrar. Ramo que dura horas também reduz a chance. Primeiro, porém, desfaço uma das duas com `git revert`, para os outros voltarem a trabalhar.",
    ],
    followUps: [
      "Quando a fila de junção atrapalha mais do que ajuda?",
      "Por que `git revert`, e não `git reset`, num ramo compartilhado?",
    ],
    topicIds: ["dv-tronco-publicavel", "dv-historico-da-mudanca"],
  },
  {
    id: "dv-q-ranking-de-equipes",
    category: "dv-fluxo-e-medidas",
    level: "pleno",
    question:
      "A direção quer um ranking das equipes por número de publicações. O que você responde?",
    answer: [
      "Que a medida serve para a equipe se comparar com ela mesma, e o ranking a estraga. Quem é cobrado por quantidade divide uma mudança em cinco. Ofereço as cinco medidas juntas, por serviço e por período, com a quantidade de casos ao lado: frequência sem taxa de falha conta só meia história.",
      "Também pergunto que decisão o ranking apoiaria. Se é onde investir, tempo até o ar e recuperação respondem melhor. E combino por escrito o que conta como falha, porque duas equipes com definições diferentes não são comparáveis nem que se queira.",
    ],
    followUps: [
      "Uma equipe tem 0% de falha. Que perguntas você faz?",
      "O que é retrabalho nessa conta?",
    ],
    topicIds: ["dv-medir-a-entrega"],
  },
  {
    id: "dv-q-republicar-a-mesma-versao",
    category: "dv-fluxo-e-medidas",
    level: "junior",
    question:
      "A versão 2.3.0 saiu com defeito há dez minutos. Um colega quer corrigir e publicar 2.3.0 de novo. Você aceita?",
    answer: [
      "Não. Alguém já pode ter baixado a primeira, e a partir daí o mesmo número nomeia dois conteúdos: ninguém consegue dizer qual está em uso, e o cache de uns entrega a velha. O conserto sai como 2.3.1, com a nota dizendo o que corrige.",
      "A 2.3.0 fica marcada como ruim, sem sumir, porque apagar quebra a construção de quem já depende dela. O número comunica: correção muda o último, novidade compatível muda o do meio, e quebra muda o primeiro.",
    ],
    followUps: [
      "Tirar um campo opcional da resposta muda qual número?",
      "Como o histórico pode gerar as notas da versão?",
    ],
    topicIds: ["dv-versao-e-notas"],
  },

  // ------------------------------------------------------------ dv-pipelines
  {
    id: "dv-q-teste-que-oscila",
    category: "dv-pipelines",
    level: "pleno",
    question:
      "Um teste falha às vezes. A equipe propõe rodar até três vezes e aceitar se passar em uma. Você concorda?",
    answer: [
      "Como regra permanente, não. Um defeito que aparece em metade das execuções passa em sete de cada oito mudanças com três tentativas. A repetição esconde justamente a corrida ou o prazo curto que vai aparecer em produção.",
      "Separo o teste para ele não travar a equipe, com dono e data para consertar, e registro cada oscilação. O conserto costuma estar em relógio, ordem, dado dividido entre testes ou espera fixa. A soma também pesa: quarenta testes que falham 1% das vezes cada reprovam uma em cada três rodadas boas.",
    ],
    followUps: [
      "Como você descobre se o defeito é do teste ou do programa?",
      "Quando apagar o teste é a decisão certa?",
    ],
    topicIds: ["dv-ordem-das-conferencias"],
  },
  {
    id: "dv-q-mudanca-de-fora-com-segredo",
    category: "dv-pipelines",
    level: "pleno",
    question:
      "O repositório é público e o pipeline das contribuições de fora falha por falta de um segredo. Alguém sugere trocar o gatilho para `pull_request_target`. Qual é o risco?",
    answer: [
      "Esse gatilho roda no contexto do repositório de destino, com acesso a segredo. Se o fluxo baixar e executar o código da contribuição, entreguei a chave a um desconhecido: basta ele mudar um script de teste ou de instalação.",
      "Divido em dois: a conferência da contribuição roda sem segredo, e o passo que precisa dele acontece depois da junção, ou num fluxo que não executa nada vindo de fora. Também tiro título e nome de ramo de dentro do comando, passo por variável de ambiente e começo com permissão só de leitura.",
    ],
    followUps: [
      "Como o título de um pedido vira comando?",
      "Por que prender uma ação de terceiro ao hash, e não à etiqueta?",
    ],
    topicIds: ["dv-pipeline-com-pouco-poder"],
  },
  {
    id: "dv-q-pipeline-de-dezesseis-minutos",
    category: "dv-pipelines",
    level: "junior",
    question:
      "O pipeline leva 16 minutos, com etapas de 2, 9 e 5 em sequência. Onde você mexe, e quanto espera ganhar?",
    answer: [
      "No caminho mais comprido, e só nele. A etapa de 9 é a primeira candidata: se der para dividir em duas de 5 que rodam juntas, o total cai para 12. Melhorar algo que roda em paralelo e termina antes não tira um segundo da espera.",
      "Antes de dividir, vejo o que custa a preparação, porque cada máquina nova baixa tudo de novo. Aí entra o cache, com chave feita do arquivo de trava das dependências. E ponho primeiro o que reprova rápido, para quem errou uma vírgula saber em segundos.",
    ],
    followUps: [
      "Quando o cache faz uma mudança ruim passar?",
      "São quarenta execuções por hora de nove minutos. Quantas máquinas bastam?",
    ],
    topicIds: ["dv-pipeline-rapido", "dv-ordem-das-conferencias"],
  },
  {
    id: "dv-q-verde-sem-rodar",
    category: "dv-pipelines",
    level: "pleno",
    question:
      "Uma mudança com teste quebrado entrou no ramo principal, e o pipeline aparecia aprovado. Onde você procura?",
    answer: [
      "No que era obrigatório. Um trabalho pulado por condição pode contar como aprovado na proteção do ramo. Se o trabalho final depende dos testes e não tem `if: always()`, ele é pulado quando eles falham, e o pulo passa por sucesso.",
      "O conserto é um trabalho final que sempre roda, recebe o resultado dos demais e só passa se cada um for `success`. Procuro ainda comando que engole a falha, como `|| true` ou um cano sem `pipefail`, e quem tem poder de juntar por cima da regra. Depois provo com uma mudança quebrada de propósito.",
    ],
    followUps: [
      "Por que testar o pipeline com mudança ruim faz parte do trabalho?",
      "Quem administra o repositório deveria poder pular a regra?",
    ],
    topicIds: ["dv-primeiro-pipeline", "dv-tronco-publicavel"],
  },

  // ------------------------------------------------------------ dv-imagens
  {
    id: "dv-q-uma-imagem-por-ambiente",
    category: "dv-imagens",
    level: "junior",
    question:
      "A equipe constrói uma imagem para homologação e outra para produção, do mesmo commit. Qual é o problema?",
    answer: [
      "O que foi testado não é o que vai ao ar. Entre as duas construções a imagem de base ou uma dependência pode ter mudado, e a diferença só aparece em produção. Construo uma vez, guardo o resumo e promovo o mesmo resumo de ambiente em ambiente.",
      "O que varia fica fora do pacote: endereço, limite e segredo entram na partida. Promover vira mudar uma linha num arquivo por ambiente, com revisão, e o histórico responde quem pôs o quê no ar. Se a imagem precisa saber em que ambiente está para ser construída, a configuração vazou para dentro dela.",
    ],
    followUps: [
      "Qual é a diferença entre etiqueta e resumo?",
      "Um pacote parado há dois meses em homologação pode ir para produção?",
    ],
    topicIds: ["dv-um-pacote-para-todos", "dv-configuracao-por-ambiente"],
  },
  {
    id: "dv-q-apaguei-a-chave-da-imagem",
    category: "dv-imagens",
    level: "junior",
    question:
      "O Dockerfile copia uma chave, instala um pacote privado e apaga a chave na linha seguinte. A imagem é segura?",
    answer: [
      "Não. Cada instrução cria uma camada, e apagar numa camada só esconde o que a anterior guardou. Quem baixa a imagem tira a chave de lá em poucos comandos. O mesmo vale para argumento de construção, que fica no histórico.",
      "A forma certa é montar o segredo durante a instrução, com `--mount=type=secret`, que não grava nada na camada. Construir em etapas ajuda, mas não basta se a chave entrou na etapa final. E a chave que já foi para um registro está vazada: troco, não só refaço a imagem.",
    ],
    followUps: [
      "Como você provaria que a imagem nova está limpa?",
      "Para que serve o `.dockerignore` aqui?",
    ],
    topicIds: ["dv-imagem-enxuta", "dv-segredo-cifrado"],
  },
  {
    id: "dv-q-dez-segundos-para-parar",
    category: "dv-imagens",
    level: "pleno",
    question:
      "Todo contêiner de um serviço leva dez segundos para parar, e alguns pedidos se perdem na publicação. O que você investiga?",
    answer: [
      "Se o programa recebe o aviso de parada. Com o `CMD` escrito como texto, quem recebe o SIGTERM é o shell, que pode não repassar; o programa segue até o prazo acabar e ser morto. Escrever o comando em lista põe o programa como processo principal.",
      "Receber não basta: ele precisa parar de aceitar, terminar o que começou e sair. Provo com um pedido demorado em andamento durante a parada. Saída 137 indica morte à força, e `OOMKilled` separa falta de memória de prazo estourado.",
    ],
    followUps: [
      "O prazo de parada deve ser maior que qual outro número?",
      "Por que, num cluster, ainda se espera um pouco antes de parar?",
    ],
    topicIds: ["dv-conteiner-sem-misterio", "dv-trocar-sem-perder-pedido"],
  },
  {
    id: "dv-q-o-que-esta-no-ar",
    category: "dv-imagens",
    level: "junior",
    question:
      "Produção usa a etiqueta `latest`. Perguntam qual código está no ar agora. Você consegue responder?",
    answer: [
      "Com segurança, não. `latest` é só um nome que alguém move, e nem precisa apontar para a mais nova. Duas máquinas que baixaram em horas diferentes podem rodar conteúdos diferentes com o mesmo nome. O que identifica é o resumo do que está rodando.",
      "Passo a citar versão e resumo na configuração, a gravar o commit como rótulo da imagem e a expor a versão no próprio serviço. A faxina do registro também depende disso: ela apaga pela lista do que está em uso, não pela idade, ou leva embora a imagem para a qual você ia voltar.",
    ],
    followUps: [
      "Como tornar uma etiqueta imutável no registro?",
      "Quantas versões antigas você guardaria, e por quê?",
    ],
    topicIds: ["dv-registro-de-imagens", "dv-um-pacote-para-todos"],
  },

  // ------------------------------------------------------------ dv-segredos-e-origem
  {
    id: "dv-q-chave-no-historico",
    category: "dv-segredos-e-origem",
    level: "junior",
    question:
      "Você percebe que enviou uma chave ao repositório há uma hora. O que faz, e em que ordem?",
    answer: [
      "Primeiro invalido a chave na origem, porque cópia, clone e robô não esperam. Crio a nova, distribuo, confiro que os serviços já a usam e revogo a velha; se há sinal de uso por estranho, revogo antes e aceito a falha. Aviso a equipe logo, sem suavizar.",
      "Reescrever o histórico vem por último e não substitui a troca. Depois olho o registro de uso daquela chave no período e encerro sessões abertas com ela. Fecho com uma conferência que barre o próximo caso no computador de quem escreve e no pipeline.",
    ],
    followUps: [
      "O repositório é privado. Muda alguma coisa?",
      "Como saber se alguém usou a chave nessa hora?",
    ],
    topicIds: ["dv-segredo-cifrado", "dv-trocar-segredo-no-ar"],
  },
  {
    id: "dv-q-base64-no-manifesto",
    category: "dv-segredos-e-origem",
    level: "junior",
    question:
      "Um colega guardou o Secret do Kubernetes no Git e disse que está protegido, porque o valor aparece embaralhado. O que você explica?",
    answer: [
      "Que aquilo é base64: troca de alfabeto, sem chave nenhuma. Qualquer pessoa com o arquivo lê o valor em um comando. Para ficar no Git, o valor precisa ser cifrado, com SOPS por exemplo, e só o pipeline e poucas pessoas têm como abrir.",
      "Quem sai da equipe já leu os valores, então trocar a lista de leitores não basta: cifro de novo e troco o segredo na origem. Dentro do cluster a conversa é outra: quem pode criar uma cópia num espaço pode ligar nela qualquer segredo dali, mesmo sem permissão de leitura.",
    ],
    followUps: [
      "Como o pipeline confere que ninguém enviou o arquivo aberto, sem ter a chave?",
      "Quando um cofre compensa o trabalho a mais?",
    ],
    topicIds: ["dv-segredo-cifrado", "dv-cluster-cercado"],
  },
  {
    id: "dv-q-trocar-senha-sem-parar",
    category: "dv-segredos-e-origem",
    level: "pleno",
    question: "A senha do banco precisa ser trocada e o serviço não pode parar. Como você conduz?",
    answer: [
      "Com dois acessos válidos ao mesmo tempo. Crio o segundo, com as mesmas permissões, distribuo às cópias aos poucos, confirmo no banco que ninguém mais entra pelo primeiro e só então o revogo. Trocar a senha de um acesso único derruba quem ainda tem a antiga na memória.",
      "No PostgreSQL, os dois são membros de um papel comum, que tem a permissão nas tabelas e assume a sessão; sem isso, o acesso novo não mexe no que o velho criou. Revogar não fecha conexão aberta: encerro as sessões. E a prova só vale se o banco de fato pede senha: com `trust`, qualquer uma entra.",
    ],
    followUps: [
      "Como você confere que ninguém usa mais o acesso antigo?",
      "O serviço lê a senha só na partida. O que muda no plano?",
    ],
    topicIds: ["dv-trocar-segredo-no-ar", "dv-cofre-de-segredos"],
  },
  {
    id: "dv-q-assinada-entao-segura",
    category: "dv-segredos-e-origem",
    level: "pleno",
    question:
      "Todas as imagens são assinadas. Isso quer dizer que o que entra em produção é seguro?",
    answer: [
      "Quer dizer que dá para saber quem assinou e que o conteúdo não mudou desde então. Não diz que o código é bom, que não há falha conhecida, nem que é a versão certa: uma imagem de um ano atrás continua com assinatura válida.",
      "A conferência também precisa exigir a identidade completa, repositório, fluxo e ramo. Aceitar qualquer assinatura válida deixa entrar a de um estranho. Junto vai o inventário, que responde em minutos se a biblioteca com a falha de hoje está em alguma imagem, e em qual ambiente.",
    ],
    followUps: [
      "Saiu uma falha crítica numa biblioteca. Quais são suas quatro primeiras perguntas?",
      "Você barraria uma falha que ainda não tem conserto?",
    ],
    topicIds: ["dv-origem-provada", "dv-inventario-do-pacote"],
  },

  // ------------------------------------------------------------ dv-infra-como-codigo
  {
    id: "dv-q-plano-que-recria-o-banco",
    category: "dv-infra-como-codigo",
    level: "junior",
    question:
      "O plano de uma mudança simples mostra `-/+` no recurso do banco. O que isso significa, e o que você faz?",
    answer: [
      "Que ele será destruído e criado de novo, e o dado pode ir junto. Não aplico. Procuro a linha marcada com `# forces replacement`, que diz qual campo causou, e vejo se a mudança era necessária ou se foi só um nome.",
      "Se era renome ou mudança de lugar no código, um bloco `moved` conta à ferramenta que é o mesmo recurso. Se for inevitável, vira migração: recurso novo ao lado, cópia, troca e só depois a remoção. `prevent_destroy` ajuda, mas some junto se alguém apagar o bloco inteiro; por isso uma regra no pipeline também lê o plano.",
    ],
    followUps: [
      "Por que aplicar o plano guardado, e não rodar de novo?",
      "O que é perigoso guardar junto com esse plano?",
    ],
    topicIds: ["dv-infra-em-arquivo", "dv-mudar-sem-destruir"],
  },
  {
    id: "dv-q-trava-presa",
    category: "dv-infra-como-codigo",
    level: "junior",
    question:
      "A ferramenta diz que o estado está travado por uma colega desde ontem. Você roda `force-unlock`?",
    answer: [
      "Só depois de falar com ela. A mensagem mostra quem segura, desde quando e em que operação. Pode ser um processo que caiu, e aí soltar está certo; pode ser uma aplicação demorada, e soltar deixa duas pessoas escrevendo no mesmo estado.",
      "Confirmado que nada roda, solto, faço um plano e leio com calma, porque uma aplicação interrompida deixa parte criada. Se acontece toda semana, o problema é gente aplicando do próprio computador: a aplicação deve passar para um lugar só, em fila.",
    ],
    followUps: [
      "O arquivo de estado sumiu. A infraestrutura sumiu também?",
      "Quem deveria conseguir ler o estado?",
    ],
    topicIds: ["dv-estado-e-trava"],
  },
  {
    id: "dv-q-mudanca-da-madrugada",
    category: "dv-infra-como-codigo",
    level: "pleno",
    question:
      "O plano da manhã quer desfazer um limite que alguém aumentou à mão durante a pane da madrugada. O que você faz?",
    answer: [
      "Não aplico no automático, porque aquele ajuste pode ser o que mantém o serviço de pé. Descubro quem fez e por quê, e decido item por item: levo para o código o que deve ficar, desfaço o que era provisório e anoto o motivo.",
      "Mudar à mão em emergência é aceitável, desde que vire código no dia seguinte. Uma conferência agendada mostra o desvio cedo; `-detailed-exitcode` devolve 2 quando há diferença, então ela só avisa nesse caso. E o plano não vê o que está fora do estado, como um recurso criado ao lado.",
    ],
    followUps: [
      "Quando `ignore_changes` é a resposta certa?",
      "Como achar o que foi criado por fora e nunca esteve no código?",
    ],
    topicIds: ["dv-desvio-e-conserto", "dv-infra-no-pipeline"],
  },
  {
    id: "dv-q-plano-de-gente-de-fora",
    category: "dv-infra-como-codigo",
    level: "pleno",
    question:
      "A equipe quer rodar o plano automaticamente em todo pedido de mudança, inclusive de fora. “É só leitura”, dizem. É?",
    answer: [
      "Não é. O plano baixa e executa provedores e pode rodar programa por fontes de dados, como a `external`. Quem escreve o arquivo escolhe o que executa, com as credenciais que estiverem ali. Plano de gente de fora com credencial entrega a credencial.",
      "Para contribuição externa rodo só forma e validação, sem segredo, com a preparação feita por `tofu init -backend=false`. O plano com acesso vem depois da revisão, com uma credencial que só lê; a que escreve fica restrita à aplicação, no ramo principal e com aprovação. E o texto do plano pode mostrar valor secreto na página do pedido.",
    ],
    followUps: [
      "Que regras em código você poria sobre o plano?",
      "A aplicação falhou no meio. Qual é o próximo passo?",
    ],
    topicIds: ["dv-infra-no-pipeline"],
  },

  // ------------------------------------------------------------ dv-kubernetes
  {
    id: "dv-q-precisa-de-cluster",
    category: "dv-kubernetes",
    level: "pleno",
    question:
      "Uma empresa com três serviços e quatro pessoas quer adotar Kubernetes. Que perguntas você faz antes de opinar?",
    answer: [
      "Qual dor eles querem resolver, quem cuida do cluster quando ele falhar e o que já não cabe num servidor com contêineres. Se a dor é publicar com medo, script com volta e pipeline resolvem antes, com muito menos peça para atualizar.",
      "O cluster começa a valer quando muitas equipes dividem máquinas, a carga varia ou é preciso sobreviver à perda de uma máquina sem gente acordar. Escrevo a decisão com o que foi descartado e o sinal que nos faria mudar de ideia. A armadilha é responder pela moda, para qualquer lado.",
    ],
    followUps: [
      "O que um cluster gerenciado tira das suas mãos, e o que não tira?",
      "Se o controle do cluster cair, os serviços param?",
    ],
    topicIds: ["dv-quando-usar-cluster", "dv-cluster-por-dentro"],
  },
  {
    id: "dv-q-sonda-que-derruba",
    category: "dv-kubernetes",
    level: "pleno",
    question:
      "O banco ficou lento por um minuto e todas as cópias de um serviço começaram a reiniciar em círculo. Qual é a sua suspeita?",
    answer: [
      "Que a sonda de vida consulta o banco. Ela responde “só reiniciando resolve”, e reiniciar não conserta o vizinho: as cópias morrem, sobem frias, abrem conexões todas juntas e pioram a lentidão.",
      "A sonda de vida olha só o próprio processo, ou nem existe no começo. A de prontidão pode tirar a cópia da lista sem matar, mas se depender do banco tira todas de uma vez, e aí é melhor responder erro claro do que sumir. Partida demorada tem a sonda de início.",
    ],
    followUps: [
      "Como você provaria a suspeita em dois comandos?",
      "O que a pessoa vê quando nenhuma cópia está pronta?",
    ],
    topicIds: ["dv-servico-no-cluster", "dv-investigar-no-cluster"],
  },
  {
    id: "dv-q-crashloop",
    category: "dv-kubernetes",
    level: "junior",
    question: "Uma cópia está em `CrashLoopBackOff`. Quais são os seus primeiros passos?",
    answer: [
      "Lembrar que isso é sintoma: o contêiner sai, e o cluster espera cada vez mais para tentar de novo. Vejo `kubectl describe` para eventos e código de saída, e `kubectl logs --previous`, porque o registro útil é o da execução que morreu.",
      "O código direciona: 137 com `OOMKilled` é memória; 1 costuma ser o programa reclamando, por exemplo de variável obrigatória. Comparo com a última versão que funcionou. O que não faço é apagar a cópia para ver se passa: perco a prova, e a nova nasce igual.",
    ],
    followUps: [
      "E se o registro anterior vier vazio?",
      "Como manter uma cópia doente para estudo sem ela receber pedidos?",
    ],
    topicIds: ["dv-investigar-no-cluster"],
  },
  {
    id: "dv-q-no-cheio-e-parado",
    category: "dv-kubernetes",
    level: "pleno",
    question:
      "Uma cópia nova fica `Pending` por falta de espaço, mas o painel mostra o nó com 20% de processador em uso. Como explica?",
    answer: [
      "O cluster agenda pelo que foi pedido, não pelo que é usado. Se as cópias reservaram quase tudo e usam pouco, o nó está cheio no papel. Comparo reserva e uso de cada serviço e corrijo os pedidos exagerados.",
      "Pedido e limite fazem coisas diferentes: o primeiro reserva; o segundo corta. Passar do limite de memória mata o contêiner; passar do de processador só o deixa lento. Se nem a cópia aparece, olho o ReplicaSet: cota atingida recusa ali. E reduzir reserva só baixa a fatura quando um nó pode sair.",
    ],
    followUps: [
      "Como você escolhe o pedido de memória de um serviço novo?",
      "Faz sentido um serviço sem limite de processador?",
    ],
    topicIds: ["dv-espaco-para-todos", "dv-gastar-menos"],
  },

  // ------------------------------------------------------------ dv-observar
  {
    id: "dv-q-media-de-percentis",
    category: "dv-observar",
    level: "pleno",
    question:
      "Uma cópia mostra p95 de 70 ms e outra, de 2 s. O painel exibe a média das duas. Qual é o problema?",
    answer: [
      "Percentil não se tira média. O número não corresponde a pedido nenhum e ignora quanto cada cópia atendeu. Se a lenta recebeu quase nada, o p95 do conjunto pode continuar em 70 ms; se recebeu metade, fica perto de 2 s. Com os dois p95 não dá para saber.",
      "O caminho é somar as faixas do histograma entre as cópias e só então calcular. A precisão depende das faixas: sem uma divisão perto do limite que interessa, o resultado é um chute. E ponho a quantidade de pedidos ao lado, porque p95 de vinte pedidos é ruído.",
    ],
    followUps: [
      "Por que aplicar `rate` antes de somar contadores?",
      "O que muda para quem usa quando o p95 sobe e a mediana não?",
    ],
    topicIds: ["dv-metricas-de-muitos", "dv-registro-vira-numero"],
  },
  {
    id: "dv-q-rotulo-com-pedido",
    category: "dv-observar",
    level: "junior",
    question:
      "Alguém acrescentou o número do pedido como rótulo de uma métrica, para achar casos específicos. O que acontece?",
    answer: [
      "Cada valor novo de rótulo cria uma série nova. Com milhares de compras por dia, a memória do servidor de métricas cresce sem parar, até cair e deixar todo mundo cego. E ninguém vai somar por número de pedido.",
      "Métrica responde quantos; caso específico é trabalho do registro e do rastro. O número do pedido e o `trace_id` vão como campos no registro. Na métrica ficam rótulos com poucos valores conhecidos, como serviço, rota sem número e resultado. Combino um teto de séries por serviço e um alerta sobre ele.",
    ],
    followUps: [
      "O mesmo cuidado vale para os rótulos do Loki?",
      "Como descobrir qual métrica está crescendo?",
    ],
    topicIds: ["dv-metricas-de-muitos", "dv-registros-num-lugar"],
  },
  {
    id: "dv-q-painel-calmo",
    category: "dv-observar",
    level: "pleno",
    question:
      "O gráfico de erros está em zero, e pessoas reclamam que não conseguem comprar. Que explicações você testa?",
    answer: [
      "Que o zero não é zero. O serviço pode ter parado de mandar métrica, e série ausente não dispara alerta de limite. O erro pode ocorrer antes dele, na entrada ou no DNS. Ou ele responde 200 com uma página de erro. Olho primeiro a quantidade de compras concluídas, não a de erros.",
      "Uma sonda de fora que confere texto, tempo e certificado pega os três. No servidor, alerto para ausência com `up` e `absent`. Depois do conserto, acrescento o sinal que teria respondido antes da reclamação, em vez de mais um gráfico.",
    ],
    followUps: [
      "Onde a sonda não pode ficar?",
      "Compras caíram à metade às três da manhã. Isso é alerta?",
    ],
    topicIds: ["dv-painel-e-sonda", "dv-pergunta-antes-do-painel"],
  },
  {
    id: "dv-q-qual-sinal-usar",
    category: "dv-observar",
    level: "junior",
    question:
      "Uma compra passa por quatro serviços e às vezes leva oito segundos. Como você acha o culpado?",
    answer: [
      "A métrica diz desde quando, em que rota e com que frequência. O rastro de um pedido lento mostra em qual trecho o tempo foi gasto. O registro daquele trecho, achado pelo mesmo identificador, explica o motivo. Vou do geral ao particular.",
      "No rastro, sigo o caminho que define a demora: trechos em paralelo não somam. Um vazio entre dois trechos costuma ser fila, espera por conexão ou serviço sem medição. E, se a escolha do que guardar é feita no começo do pedido, o lento pode ter sido descartado; decidir no fim guarda falha e lentidão.",
    ],
    followUps: [
      "O rastro quebra ao passar pela fila de mensagens. O que faltou?",
      "O que se perde se o coletor reiniciar com a fila em memória?",
    ],
    topicIds: ["dv-rastro-entre-servicos", "dv-coletor-no-meio"],
  },

  // ------------------------------------------------------------ dv-publicar
  {
    id: "dv-q-canario-com-pouco-dado",
    category: "dv-publicar",
    level: "pleno",
    question:
      "O canário recebeu 100 pedidos, 2 falharam, e a versão antiga falha em 0,5%. Você libera, volta ou espera?",
    answer: [
      "Espero, com prazo. Dois erros em cem podem ser azar ou uma versão várias vezes pior: a amostra não separa os dois. A conta se faz antes de publicar. Com medo de uma versão que falhe em 3%, cem pedidos deixam escapar muitos casos; trezentos, com parada em cinco falhas, pegam cerca de 95 em cada 100.",
      "Por isso a regra tem três saídas: segue, volta e inconclusivo. Canário sem tráfego não é aprovado. Comparo com cópias antigas no mesmo período, porque uma pane no banco reprova as duas, e olho compra concluída além de erro.",
    ],
    followUps: [
      "Madrugada com dez pedidos por hora: como publicar?",
      "Que tipo de defeito o canário não pega?",
    ],
    topicIds: ["dv-canario-que-decide"],
  },
  {
    id: "dv-q-renomear-coluna",
    category: "dv-publicar",
    level: "pleno",
    question:
      "Você precisa renomear uma coluna muito usada, sem parar o serviço. Como divide o trabalho?",
    answer: [
      "Em publicações separadas, porque durante a troca as duas versões do programa usam o mesmo banco. Acrescento a coluna nova; o programa escreve nas duas; preencho o passado em lotes; a leitura muda; e só quando nenhuma versão usa a velha, e não vou mais voltar, ela sai.",
      "Cada passo precisa funcionar com a versão anterior. A migração roda numa tarefa única, não na partida de cada cópia, com `lock_timeout`: um comando esperando trava atrás de um relatório para todas as vendas. O papel que altera tabela não é o mesmo que o serviço usa.",
    ],
    followUps: [
      "Como saber que ninguém lê mais a coluna velha?",
      "A migração parou no meio do preenchimento. E agora?",
    ],
    topicIds: ["dv-banco-na-publicacao", "dv-servicos-que-combinam"],
  },
  {
    id: "dv-q-volta-que-se-desfez",
    category: "dv-publicar",
    level: "junior",
    question:
      "Com entrega por Git, você roda `kubectl rollout undo` numa emergência e, segundos depois, a versão ruim volta. Por quê?",
    answer: [
      "Porque o controlador compara o cluster com o repositório e desfaz a diferença, e o repositório ainda pede a versão ruim. A volta certa é `git revert` da promoção: o histórico mostra quem voltou e quando, e o controlador leva o cluster junto.",
      "Se o Git estiver fora do ar, a regra de emergência tem de existir e ter sido ensaiada: suspender a sincronização daquele serviço, conferir que ela ficou suspensa, porque um `ApplicationSet` pode religá-la na hora, agir à mão, avisar e acertar o repositório em seguida. Também não confundo `Synced` com funcionando: quer dizer que o cluster está igual ao arquivo, não que a venda acontece.",
    ],
    followUps: [
      "A volta precisa passar por homologação de novo?",
      "O que `git revert` não traz de volta?",
    ],
    topicIds: ["dv-entregar-por-git", "dv-voltar-em-minutos"],
  },
  {
    id: "dv-q-falhas-na-troca",
    category: "dv-publicar",
    level: "pleno",
    question:
      "Toda publicação causa algumas dezenas de erros por poucos segundos. O que você confere, na ordem?",
    answer: [
      "A entrada e a saída das cópias. Na entrada: há sonda de prontidão, ou a cópia nova recebe pedido antes de escutar? Na saída: o programa trata o aviso de parada e termina o que começou? Esses dois resolvem a maior parte, mas não tudo.",
      "Sobra a corrida: o aviso de parada chega antes de a entrada tirar a cópia da lista, e ainda vêm pedidos novos. Uma espera curta em `preStop` cobre esse intervalo. Meço cada ajuste com carga constante, contando falhas do lado de quem pede, inclusive com conexão reaproveitada.",
    ],
    followUps: [
      "Uma cópia tem pedidos de oito segundos. Que prazo de saída você põe?",
      "Por que medir de fora, e não pelo registro do serviço?",
    ],
    topicIds: ["dv-trocar-sem-perder-pedido"],
  },
  {
    id: "dv-q-publicar-sem-lancar",
    category: "dv-publicar",
    level: "junior",
    question: "O preço novo precisa valer às 8h, em quatro serviços. Você publica os quatro às 8h?",
    answer: [
      "Não. Publico antes, com a novidade desligada por uma chave, e às 8h só mudo a chave. Assim o risco da publicação fica longe da hora marcada, e desligar leva segundos, sem nova versão.",
      "O cuidado é a decisão ser uma só. Se cada serviço sorteia ou lê a chave por conta própria, a tela mostra um preço e a cobrança faz outro. Decido na entrada e levo a decisão junto do pedido. A chave nasce com dono e data para sair, porque a esquecida vira um caminho que ninguém testa.",
    ],
    followUps: [
      "O serviço de chaves caiu. Que valor cada serviço usa?",
      "Quando a chave não serve como volta?",
    ],
    topicIds: ["dv-publicar-nao-e-lancar"],
  },

  // ------------------------------------------------------------ dv-metas-e-carga
  {
    id: "dv-q-conta-do-orcamento",
    category: "dv-metas-e-carga",
    level: "pleno",
    question:
      "A meta é 99,5% de compras boas em 30 dias, com 50 mil tentativas. Uma pane de 46 minutos fez falhar 30% de 100 tentativas por minuto. Sobrou orçamento?",
    answer: [
      "Não. A meta permite 0,5% de 50 mil, ou 250 falhas. A pane causou 46 × 100 × 30%, que dá 1.380: mais de cinco vezes o orçamento do mês. Em minutos pareceria pouco, 14 de 216 (30% de 46), porque a conta de tempo ignora que era o pico.",
      "O número só serve se já estiver combinado o que acontece: por exemplo, pausar novidade e dar prioridade ao conserto da causa, com exceção para correção de segurança. Se a meta estoura todo mês e ninguém reclama, ou ela está alta demais, ou o indicador mede outra coisa.",
    ],
    followUps: ["Cartão recusado conta como falha?", "Por que não prometer 100%?"],
    topicIds: ["dv-meta-e-orcamento", "dv-indicador-do-usuario"],
  },
  {
    id: "dv-q-alarme-de-processador",
    category: "dv-metas-e-carga",
    level: "junior",
    question: "O plantão é acordado quando o processador passa de 90%. Você manteria esse alarme?",
    answer: [
      "Não para acordar gente. Processador alto pode ser só uma máquina bem usada, e a pessoa levanta sem ter o que fazer. Acordo por sintoma: compra falhando num ritmo que gasta o orçamento depressa. O processador fica no painel, para explicar.",
      "Uso duas janelas: a longa prova que é sério, e a curta faz o alarme calar logo depois do conserto. Com pouco movimento, exijo uma quantidade mínima de pedidos, ou uma falha em três toca de madrugada. Consumo lento vira tarefa do dia seguinte. Todo alarme leva o roteiro junto.",
    ],
    followUps: ["Disco em 80% merece o quê?", "Como testar a regra sem esperar uma pane?"],
    topicIds: ["dv-alerta-que-acorda"],
  },
  {
    id: "dv-q-insistencia-que-derruba",
    category: "dv-metas-e-carga",
    level: "pleno",
    question:
      "Um pico de um minuto passou, mas o sistema continuou fora por meia hora. O que manteve a pane?",
    answer: [
      "Provavelmente a insistência. Quem desistiu tenta de novo, a carga oferecida passa do normal e o serviço gasta tempo com pedido que ninguém mais espera. A causa foi embora e o ciclo se sustenta sozinho.",
      "Quebro o ciclo recusando cedo o que não vai dar tempo de atender, limitando novas tentativas e espalhando-as com sorteio, e ordenando o que se sacrifica primeiro. No meio da pane, cortar tráfego por alguns minutos costuma recuperar mais rápido que somar cópias, que ainda abrem mais conexões no banco.",
    ],
    followUps: [
      "Em que serviço da cadeia a repetição deve ficar?",
      "Como você ensaiaria isso antes do feriado?",
    ],
    topicIds: ["dv-disponibilidade-em-cadeia", "dv-carga-antes-do-feriado"],
  },
  {
    id: "dv-q-temos-replica",
    category: "dv-metas-e-carga",
    level: "junior",
    question:
      "“Temos réplica do banco em outra máquina, então estamos cobertos.” O que falta nessa frase?",
    answer: [
      "A réplica cobre a morte da máquina. Uma tabela apagada por engano é apagada nela também, em instantes. Contra isso é preciso cópia separada, que volte a um ponto antes do erro, guardada onde a mesma falha não alcance.",
      "E faltam dois números combinados: quanto dado se aceita perder e em quanto tempo o serviço volta. Eles só valem depois de um ensaio com relógio, num lugar vazio, com contagem antes e depois. É aí que aparece a peça que não estava no repositório, que costuma ser um segredo.",
    ],
    followUps: [
      "Em que ordem você refaz ambiente, segredo e dado?",
      "Como sabe que a cópia de ontem presta?",
    ],
    topicIds: ["dv-perder-tudo-e-voltar", "dv-dado-no-cluster"],
  },

  // ------------------------------------------------------------ dv-incidente
  {
    id: "dv-q-primeiros-dez-minutos",
    category: "dv-incidente",
    level: "junior",
    question: "Você está de plantão e 30% das compras falham. O que faz nos primeiros dez minutos?",
    answer: [
      "Confirmo o impacto, declaro o incidente e abro um registro com hora. Digo quem conduz, quem mexe e quem avisa, mesmo que no começo seja eu nos três papéis. O alvo é reduzir o dano, não achar a causa: se algo foi publicado há pouco, voltar é a primeira opção.",
      "Faço uma mudança por vez, com o efeito esperado dito antes, para saber o que funcionou. Mando o primeiro aviso cedo, com impacto e a hora do próximo. Chamar ajuda antes de precisar não é fraqueza; declarar tarde custa mais do que declarar à toa.",
    ],
    followUps: ["Quem conduz deve digitar comando?", "Quando você encerra?"],
    topicIds: ["dv-conduzir-o-incidente", "dv-plantao-que-se-sustenta"],
  },
  {
    id: "dv-q-voltei-e-nao-resolveu",
    category: "dv-incidente",
    level: "pleno",
    question:
      "O alarme tocou sete minutos depois de uma publicação. Você voltou a versão e a falha continuou igual. E agora?",
    answer: [
      "A hipótese caiu, e isso é informação: anoto e não volto a ela. A hora do alarme não é a do começo. Procuro a primeira falha e listo tudo o que mudou pouco antes dela: configuração, chave, dado, tráfego, fornecedor. Publicação é só um dos itens.",
      "Comparo o que falha com o que funciona, por cópia, rota e horário, e corto a busca ao meio. Num caso inventado que uso para treinar, o limite de entrada da `fila` dobrou quinze minutos antes da publicação, e o banco não aguentou tanta gente junta. Devolver a configuração resolveu; a versão era inocente.",
    ],
    followUps: [
      "Coincidência de horário prova a causa?",
      "Como `git bisect` ajuda quando ninguém sabe qual mudança foi?",
    ],
    topicIds: ["dv-achar-o-que-mudou", "dv-voltar-em-minutos"],
  },
  {
    id: "dv-q-causa-erro-humano",
    category: "dv-incidente",
    level: "junior",
    question:
      "A análise de um incidente termina em “causa: erro humano; ação: ter mais atenção”. O que você pede para mudar?",
    answer: [
      "Pergunto por que fazer aquilo parecia certo na hora. O roteiro estava velho? O limite do banco não estava escrito? Nada conferiu o valor? Essas condições dá para consertar; atenção, não. Tiro o julgamento e deixo o fato, com hora.",
      "As ações passam a ter dono, data e prova: “a conferência recusa soma de conexões acima do limite, e o teste mostra a recusa”. Poucas, para serem feitas. Sem culpa não é sem responsabilidade: quem mexeu participa e é quem melhor explica. Meses depois, repito o teste.",
    ],
    followUps: [
      "E se a direção insistir em saber quem foi?",
      "Como escolher três ações entre quinze?",
    ],
    topicIds: ["dv-analise-sem-culpa"],
  },
  {
    id: "dv-q-reiniciar-sozinho",
    category: "dv-incidente",
    level: "pleno",
    question: "A equipe reinicia o mesmo serviço todo dia e quer automatizar. Você automatiza?",
    answer: [
      "Primeiro pergunto se a tarefa deveria existir. Automatizar o reinício pode esconder um vazamento por meses. Se o conserto de verdade demora, automatizo com freio e com data para rever: até três por hora, e na quarta ele se recusa e chama alguém.",
      "Conto a tentativa antes de agir, para uma queda no meio não zerar a conta, e uso trava, para duas chamadas simultâneas não passarem juntas. Cada uso fica registrado, porque o número é o argumento para priorizar a causa. E faço a conta: vezes no mês, minutos, manutenção.",
    ],
    followUps: [
      "Que tarefas você nunca deixaria sem uma pessoa confirmar?",
      "Como um roteiro escrito vira botão aos poucos?",
    ],
    topicIds: ["dv-do-roteiro-ao-botao"],
  },

  // ------------------------------------------------------------ dv-comportamental
  {
    id: "dv-q-publicar-sem-orcamento",
    category: "dv-comportamental",
    level: "pleno",
    question:
      "O orçamento de erro acabou e a área comercial insiste em publicar uma promoção já anunciada. Como você conduz a conversa?",
    answer: [
      "Abro o combinado, não uma discussão nova. Se ele prevê exceção, mostro quem decide e o que ela custa. Levo alternativas: publicar desligado, para uma fatia, fora do pico e com volta ensaiada. Não sou eu quem veta, mas o risco vai escrito, em compras, para quem assina.",
      "Se a decisão for publicar, ajudo a dar certo. Depois proponho rever o acordo, porque exceção repetida mostra que ele não vale. Conte um caso seu em que perdeu a discussão e trabalhou bem mesmo assim: é isso que a pergunta procura.",
    ],
    followUps: [
      "E se não existir acordo nenhum?",
      "Conte uma vez em que você mudou de ideia nesse tipo de conversa.",
    ],
    topicIds: ["dv-meta-e-orcamento", "dv-entrevista-de-devops"],
  },
  {
    id: "dv-q-erro-que-voce-causou",
    category: "dv-comportamental",
    level: "junior",
    question: "Conte uma vez em que você quebrou alguma coisa. O que fez em seguida?",
    answer: [
      "Escolha um caso real, de trabalho ou de laboratório, e conte em ordem: o que eu mudei, como percebi, a quem avisei, como voltei e o que ficou diferente. Diga o seu erro na primeira pessoa e com número: “por doze minutos, uma em cada dez compras falhou”.",
      "O final é a parte avaliada. “Passei a ter cuidado” não serve; “a conferência agora recusa esse valor, e eu testei a recusa” serve. Fuja do erro que é elogio disfarçado e do caso em que a culpa era de outro. Se for de estudo, diga que era.",
    ],
    followUps: [
      "Quanto tempo você levou para avisar, e por quê?",
      "O que faria diferente sabendo só o que sabia na hora?",
    ],
    topicIds: ["dv-entrevista-de-devops", "dv-analise-sem-culpa"],
  },
  {
    id: "dv-q-plataforma-que-ninguem-usa",
    category: "dv-comportamental",
    level: "pleno",
    question:
      "Sua equipe fez um modelo de serviço completo, e as outras continuam copiando repositório antigo. O que você faz?",
    answer: [
      "Trato como produto sem usuário: converso com quem não usou e peço que me mostre a última vez em que criou um serviço. Costuma aparecer uma trava concreta, como um passo que só funciona para quem escreveu. Resolvo uma e meço de novo.",
      "Resisto a tornar obrigatório, porque aí o uso deixa de medir valor. Prefiro um caminho que economize dias e aceite saída, dizendo o que quem sai passa a cuidar. Conto adoção sem ninguém mandar e tempo até o primeiro acesso, não a quantidade de recursos que entregamos.",
    ],
    followUps: [
      "O modelo melhorou. Como a melhoria chega aos serviços já criados?",
      "Que pedido de outra equipe você recusaria?",
    ],
    topicIds: ["dv-plataforma-como-produto", "dv-caminho-pronto"],
  },
  {
    id: "dv-q-cortar-vinte-por-cento",
    category: "dv-comportamental",
    level: "pleno",
    question:
      "Pedem para cortar 20% da conta de infraestrutura até o fim do trimestre. Por onde você começa?",
    answer: [
      "Por saber de quem é cada gasto e qual parte está ociosa. Corto na ordem do risco: disco sem dono, ambiente de teste ligado à noite, registro guardado muito além do que se consulta. Desligo antes de apagar e espero duas semanas, porque disco e registro apagados não voltam. Folga do serviço que vende fica para o fim, com ensaio de carga.",
      "Dou uma previsão por corte e confiro na fatura seguinte, porque reduzir reserva no cluster não baixa nada enquanto o mesmo número de máquinas estiver ligado. Acompanho o custo por unidade útil, como mil passagens: a conta pode subir com a venda e ainda assim ter melhorado.",
    ],
    followUps: [
      "Como repartir o que é de todos, como a entrada e o painel?",
      "Que corte você se recusaria a fazer antes de um feriado?",
    ],
    topicIds: ["dv-gastar-menos", "dv-conta-com-dono"],
  },
  {
    id: "dv-q-agente-com-chave",
    category: "dv-comportamental",
    level: "pleno",
    question:
      "Querem ligar um assistente de IA ao cluster de produção para ajudar nos incidentes. Em que condições você aceita?",
    answer: [
      "Com identidade própria, só leitura, num espaço definido e sem acesso a segredo. Escrever “não altere nada” na instrução não é barreira; a permissão é. Ele propõe por revisão, e quem aplica responde pela mudança.",
      "O registro que ele lê pode trazer uma ordem escondida, por exemplo no nome de um passageiro, então o que ele consegue fazer precisa ser inofensivo mesmo se obedecer. Antes de confiar, rodo incidentes antigos sem dado pessoal e conto quantas causas acertou, quantas linhas inventou e quanto tempo poupou.",
    ],
    followUps: [
      "Como você confere uma hipótese que ele deu com muita segurança?",
      "O que muda se o modelo rodar fora da empresa?",
    ],
    topicIds: ["dv-agente-na-operacao"],
  },
];
