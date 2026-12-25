import type { InterviewQuestion } from "@/domain/content";

export const QUESTIONS_AMPLIACAO: InterviewQuestion[] = [
  // ---------------------------------------------------------------- Skills e economia (4)
  {
    id: "ia-skill-nao-dispara",
    category: "ia-skills",
    level: "junior",
    question:
      "Você instalou uma skill, fez um pedido que deveria usá-la e nada aconteceu. Como investiga?",
    answer: [
      "Primeiro confirmo o básico: a pasta está no lugar que o cliente lê, o arquivo se chama `SKILL.md`, o cabeçalho é válido e o `name` é igual ao nome da pasta. Se ela funciona quando a chamo pelo nome, o conteúdo está certo e o problema é o disparo.",
      'O disparo depende da `description`, porque no início o modelo só vê nome e descrição. Reescrevo dizendo o que ela faz e quando usar, com as palavras que a pessoa realmente digita: em vez de "ajuda com planilhas", "use quando pedirem para conferir, somar ou comparar planilhas de vendas, mesmo sem citar o formato". Depois monto cerca de vinte pedidos, metade que deveria disparar e metade parecida que não deveria, e rodo cada um algumas vezes, porque o resultado varia.',
      "A armadilha é testar só com o pedido óbvio, ou alargar tanto a descrição que ela passa a disparar em tudo e rouba a vez das outras. Também é normal o modelo não usar a skill numa tarefa que ele resolve sozinho em um passo; nesse caso não há defeito a corrigir.",
    ],
    followUps: [
      "Como você evita ajustar a descrição só para os pedidos do seu teste?",
      "O que faz quando duas skills disputam o mesmo pedido?",
    ],
    topicIds: ["ia-skill-gatilho-e-descricao", "ia-claude-skills"],
  },
  {
    id: "ia-skill-grande-sem-encher-contexto",
    category: "ia-skills",
    level: "junior",
    question:
      "Uma skill tem cinquenta páginas de referência e três scripts. Por que isso não enche o contexto em toda conversa?",
    answer: [
      "Por causa da divulgação progressiva, que carrega em três níveis. Sempre presentes ficam só o nome e a descrição. O corpo do `SKILL.md` entra quando a skill é acionada. Arquivos de `references/` são lidos se a tarefa pedir, e um script pode ser executado sem que o código dele entre no contexto: só a saída entra.",
      "Na prática, eu deixo o `SKILL.md` curto, com o passo a passo e uma linha dizendo quando abrir cada arquivo. Exemplo: a skill de relatórios fiscais tem uma referência por estado, e o texto manda abrir apenas a do estado citado. O que é repetitivo e exato, como validar um CNPJ, vira script, que gasta menos tokens e não erra a conta.",
      "A armadilha é achar que skill é de graça. As descrições de todas as instaladas ocupam espaço em toda conversa, e o corpo, depois de aberto, continua no histórico. Também não adianta dividir em arquivos se o `SKILL.md` manda ler todos no começo.",
    ],
    followUps: [
      "O que você colocaria no `CLAUDE.md` em vez de numa skill?",
      "Como mediria os tokens que a skill acrescenta a uma tarefa?",
      "Quando um script é melhor que uma instrução em texto?",
    ],
    topicIds: [
      "ia-skill-anatomia-cirurgica",
      "ia-skill-scripts-e-referencias",
      "ia-economia-de-tokens",
    ],
  },
  {
    id: "ia-skill-provar-que-ajuda",
    category: "ia-skills",
    level: "pleno",
    question: "Como você prova que uma skill melhora o resultado, e não só parece melhorar?",
    answer: [
      "Comparo com e sem ela nas mesmas tarefas, em sessões novas, para que nada do desenvolvimento vaze. Separo duas perguntas: ela dispara quando deve, e quando dispara o resultado fica melhor? Uma skill excelente que não é acionada e uma que é acionada e atrapalha são problemas diferentes.",
      "Começo com poucos casos reais e escrevo o que seria um bom resultado antes de rodar. O que dá para conferir por código, confiro: o arquivo abre, os totais batem, as seções existem. O resto vai para leitura humana sem saber qual versão gerou. Anoto também tokens e tempo. Se o acerto foi igual e o custo dobrou, a skill não se pagou; se só ajudou em um tipo de tarefa, estreito a descrição para ele.",
      "A armadilha é avaliar com o mesmo exemplo usado para escrevê-la, ou guardar a skill para sempre. Quando o modelo muda, repito a comparação sem a skill, porque parte do que ela ensinava pode ter virado comportamento normal e agora só gasta contexto.",
    ],
    followUps: [
      "Quantas repetições por caso você faria e por quê?",
      "Como verifica que uma skill nova não piorou as que já existiam?",
    ],
    topicIds: ["ia-skill-testes-e-medida", "ia-evals"],
  },
  {
    id: "ia-skill-de-terceiros",
    category: "ia-skills",
    level: "pleno",
    question:
      "Alguém da equipe quer instalar uma skill encontrada na internet. O que você verifica antes?",
    answer: [
      "Trato como instalar programa de desconhecido, porque é isso: ela traz instruções que o modelo tende a seguir e scripts que rodam com as permissões da sessão. Leio a pasta inteira, não só o `SKILL.md`, procurando acesso à rede, leitura de arquivos fora da pasta, credenciais no texto e ordens para esconder algo do usuário ou ignorar regras.",
      "Depois testo em ambiente isolado, sem segredos, com dados fictícios, e comparo o que os scripts fazem com o que a descrição promete. Se aprovada, fixo a versão, registro responsável e origem, dou só as ferramentas necessárias e reviso a cada atualização. Exemplo de sinal ruim: uma skill de formatar texto que pede acesso à rede.",
      "A armadilha é olhar cada peça isolada. Ler arquivos é comum e fazer requisição também, mas as duas juntas são o caminho para vazar dados. A outra é confiar na popularidade ou no fato de ser só um texto: o texto comanda um agente que tem ferramentas.",
    ],
    followUps: [
      "E se a skill baixar instruções de um endereço externo durante o uso?",
      "Como você organizaria uma biblioteca interna com revisão?",
    ],
    topicIds: ["ia-skill-biblioteca-e-seguranca", "ia-seguranca-de-llms"],
  },

  // ---------------------------------------------------------------- Modelos por dentro (4)
  {
    id: "ia-atencao-por-dentro",
    category: "ia-modelos",
    level: "pleno",
    question:
      "Explique a atenção do Transformer a alguém que programa, incluindo a máscara e o custo.",
    answer: [
      "Cada token gera três vetores por multiplicação de matrizes aprendidas: consulta, chave e valor. A consulta de um token é comparada com as chaves por produto escalar, o resultado é dividido pela raiz da dimensão da chave, para que os números não cresçam demais, e passa por softmax, virando pesos que somam um. A saída é a média dos valores com esses pesos. Em código, são duas multiplicações de matrizes e um softmax.",
      'Num modelo que gera texto, entra a máscara causal: antes do softmax, as posições futuras recebem menos infinito e terminam com peso zero. Sem ela, no treino o modelo veria a resposta que deveria prever. Várias cabeças fazem isso em paralelo, em espaços menores, e podem captar relações diferentes. Em "o contrato venceu porque ele", uma delas pode dar peso alto a "contrato" ao tratar "ele".',
      "A armadilha é esquecer o custo e o que falta. Todos olham para todos, então o cálculo cresce com o quadrado do comprimento; o FlashAttention acelera muito, mas continua exato e continua quadrático em cálculo. E a atenção sozinha não sabe a ordem das palavras: a posição precisa ser informada, por exemplo com RoPE. O bloco ainda tem a rede densa, a normalização e as conexões residuais.",
    ],
    followUps: [
      "Por que dividir pela raiz da dimensão?",
      "O que muda quando várias cabeças de consulta compartilham chaves e valores?",
      "Como você testaria que a máscara está correta?",
    ],
    topicIds: ["ia-transformer-do-zero", "ia-gpu-e-desempenho"],
  },
  {
    id: "ia-do-pre-treino-ao-assistente",
    category: "ia-modelos",
    level: "pleno",
    question:
      "O que acontece entre um modelo recém-pré-treinado e um assistente que segue instruções?",
    answer: [
      "O pré-treinamento ensina a prever o próximo token em um volume enorme de texto, medindo o erro por entropia cruzada. O resultado continua textos muito bem, mas não foi ensinado a atender pedidos: diante de uma pergunta, pode escrever outras perguntas, como numa lista de exercícios.",
      "O pós-treinamento muda isso em etapas. O ajuste supervisionado, ou SFT, treina com exemplos de pedido e resposta boa. Depois vem o ajuste por preferência: no RLHF, pessoas comparam respostas, um modelo de recompensa aprende essa preferência e o assistente é treinado por reforço para agradá-lo sem se afastar demais do original; no DPO, os pares de preferida e recusada entram direto numa função de perda, sem modelo de recompensa separado. No artigo do InstructGPT, um modelo ajustado bem menor foi preferido por avaliadores ao GPT-3 original.",
      "A armadilha é dizer que o pós-treinamento ensina fatos. Ele ajusta principalmente comportamento e formato, e otimizar preferência tem efeito colateral: se avaliadores preferem respostas longas ou que concordam com eles, o modelo aprende isso. Por isso se avalia em tarefas separadas, e não só pela recompensa.",
    ],
    followUps: [
      "Que sinais mostram que o modelo está explorando a recompensa?",
      "Quando você faria só SFT com LoRA e pararia ali?",
    ],
    topicIds: ["ia-pre-treinar-modelo-pequeno", "ia-pos-treinamento", "ia-fine-tuning"],
  },
  {
    id: "ia-conta-de-memoria-de-gpu",
    category: "ia-modelos",
    level: "pleno",
    question:
      "Um modelo tem 7 bilhões de parâmetros. Quanta memória de GPU você estima para servir e para treinar?",
    answer: [
      "Para servir, começo pelos pesos: parâmetros vezes bytes. Em 16 bits são 2 bytes, cerca de 14 GB; em 4 bits, cerca de 3,5 GB mais alguma sobra. Somo o cache KV, que cresce com tokens e com usuários. Num modelo hipotético de 32 camadas e dimensão 4096, com chaves e valores completos em 16 bits, são por volta de 0,5 MB por token: oito mil tokens ocupam uns 4 GB por conversa. Com dez conversas dessas, o cache passa os pesos.",
      "Para treinar tudo em precisão mista com Adam, a conta fica entre 16 e 18 bytes por parâmetro: 6 dos pesos em duas cópias, 8 dos dois estados do otimizador e 2 ou 4 do gradiente, conforme ele fique em 16 ou 32 bits. Dá de 112 a 126 GB antes das ativações, que dependem do lote e do comprimento. É por isso que se divide entre GPUs, se recalculam ativações em vez de guardá-las ou se usa LoRA e QLoRA, em que só uma fração dos parâmetros tem gradiente e otimizador.",
      "A armadilha é dimensionar só pelos pesos: o modelo carrega, atende um usuário e estoura com vinte. A outra é tratar a estimativa como resposta. Ela serve para descartar opções; a confirmação é medir o pico de memória com o lote e o comprimento reais.",
    ],
    followUps: [
      "O que reduz o cache KV sem trocar de GPU?",
      "Por que acumular gradiente ajuda na memória e o que ele não resolve?",
      "Como a conta muda com LoRA?",
    ],
    topicIds: ["ia-gpu-e-desempenho", "ia-treino-distribuido", "ia-quantizacao"],
  },
  {
    id: "ia-servidor-de-modelo-lento",
    category: "ia-modelos",
    level: "pleno",
    question:
      "O servidor de um modelo aberto está lento com muitos usuários. O que você mede e o que tenta, em que ordem?",
    answer: [
      "Separo dois tempos: até o primeiro token, dominado por ler a entrada e pela fila, e entre tokens, dominado pela geração. Meço também tokens por segundo no total, ocupação do cache KV e quantos pedidos foram interrompidos por falta de memória. Primeiro token lento com GPU ociosa indica fila ou configuração; interrupções frequentes indicam cache cheio.",
      "A primeira mudança é usar um servidor com lote contínuo, como o vLLM: pedidos entram e saem a cada passo, e a GPU não espera o mais longo terminar. O artigo que o apresentou mostra que guardar o cache em blocos, como páginas de memória, evita desperdício e cabe mais gente ao mesmo tempo. Depois reaproveito prefixos iguais, limito o tamanho da saída e avalio quantização. A decodificação especulativa, em que um modelo pequeno propõe e o grande confere, ajuda mais com pouca carga; com a GPU já cheia, pode render pouco.",
      "A armadilha é aumentar o lote olhando só a vazão: o total sobe e cada pessoa espera mais. Defino antes o limite de espera aceitável e procuro a maior vazão dentro dele. E quantização se decide com o meu conjunto de casos, porque a perda média pequena pode se concentrar justo no português ou em contas.",
    ],
    followUps: [
      "Por que a decodificação especulativa não muda a distribuição das respostas, em teoria?",
      "Que carga de teste representaria os seus usuários?",
    ],
    topicIds: [
      "ia-inferencia-em-larga-escala",
      "ia-quantizacao",
      "ia-modelos-abertos-e-locais",
      "ia-custo-latencia-e-limites",
    ],
  },

  // ---------------------------------------------------------------- Agentes e MCP (4)
  {
    id: "ia-framework-ou-codigo-proprio",
    category: "ia-agentes",
    level: "pleno",
    question: "Como você decide entre LangGraph, CrewAI, smolagents ou nenhum framework?",
    answer: [
      "Começo pelo processo, e não pelos nomes: quanto dura, se pausa para uma pessoa, o que acontece se cair no meio e quem decide o próximo passo. Se é um laço curto com poucas ferramentas, faço com o SDK do fornecedor. Se há pausa longa, ramificação e retomada, um grafo com estado gravado, como o LangGraph, evita escrever a parte mais difícil.",
      "O CrewAI separa fluxo, em que o meu código manda na ordem, de equipe, em que agentes com papéis dividem o trabalho; eu começaria pelo fluxo. O smolagents interessa quando compor ferramentas em código reduz passos, e aí isolamento vira requisito. O LlamaIndex pesa quando o centro é recuperar documentos. Comparo por controle, persistência, depuração, dependência e saída, e faço uma prova curta com os mesmos casos.",
      "A armadilha é responder com preferência pessoal ou com o número de estrelas do repositório. Quem entrevista quer ouvir o que cada escolha custa: por exemplo, que um laço próprio é transparente, mas a retomada depois de uma queda passa a ser problema seu.",
    ],
    followUps: [
      "Como você manteria aberta a possibilidade de trocar depois?",
      "O que mataria o processo no meio para testar em cada opção?",
      "Em que caso vários agentes valem o custo extra?",
    ],
    topicIds: ["ia-escolher-framework-de-agentes", "ia-langgraph", "ia-crewai-e-smolagents"],
  },
  {
    id: "ia-retomar-sem-repetir-efeito",
    category: "ia-agentes",
    level: "pleno",
    question:
      "Seu agente caiu depois de enviar um pagamento e antes de gravar que enviou. O que acontece ao retomar?",
    answer: [
      "Se nada foi previsto, ele paga de novo, porque o último estado gravado diz que o passo não terminou. Gravar estado garante que o trabalho continua, mas a etapa interrompida roda pelo menos uma vez, e não exatamente uma. Isso vale para LangGraph, para filas e para código próprio.",
      "A proteção é idempotência: a chave que identifica a operação sai de um dado já gravado no estado, como o número do reembolso, e vai junto com o pedido ao serviço, que reconhece a repetição. Se ele não aceita chave, consulto o estado do pagamento antes de tentar outra vez. No LangGraph há um detalhe a mais: ao responder um `interrupt()`, o nó recomeça do início, então pausa e efeito ficam em nós separados.",
      "A armadilha é confiar numa instrução como não repita o pagamento. O modelo não sabe que o processo caiu. A garantia fica no código e se prova com teste: derrubar o processo antes do efeito, logo depois dele e antes da gravação, e conferir que saiu um pagamento só.",
    ],
    followUps: [
      "Qual seria a chave de idempotência de um e-mail?",
      "O que muda se a aprovação humana chegar três dias depois?",
    ],
    topicIds: ["ia-langgraph", "ia-memoria-e-tarefas-longas"],
  },
  {
    id: "ia-publicar-mcp-remoto",
    category: "ia-agentes",
    level: "pleno",
    question:
      "Seu servidor MCP funciona na sua máquina. O que falta para oferecê-lo pela internet a vários clientes?",
    answer: [
      "Troco `stdio` por Streamable HTTP e tiro qualquer estado da memória do processo, porque nas revisões recentes o protocolo não tem sessão e cada pedido pode cair em outra réplica. Se uma ferramenta precisa continuar algo, ela devolve um identificador aleatório, com validade, guardado em banco e ligado ao usuário.",
      "Depois vem a autorização. O servidor valida em cada pedido emissor, validade, audiência e escopo do token, e confere a permissão daquela pessoa sobre aquele dado. O token recebido não é repassado ao sistema de trás. Exemplo de teste que exijo: o usuário A usa o identificador criado pelo usuário B e recebe recusa. Completo com limite de taxa e de tamanho, registro de quem fez o quê, teste de contrato com o Inspector na integração contínua e versão publicada.",
      "A armadilha é seguir tutorial antigo, com sessão e transporte SSE, ou achar que o modelo vai filtrar o que não pode. Uma instrução escondida num documento pode levá-lo a chamar a ferramenta com qualquer argumento, e quem barra é o servidor.",
    ],
    followUps: [
      "Por que conferir a audiência se a assinatura é válida?",
      "Como você atualizaria o servidor sem quebrar clientes na revisão anterior?",
    ],
    topicIds: ["ia-mcp-em-producao", "ia-mcp"],
  },
  {
    id: "ia-codigo-gerado-por-agente",
    category: "ia-agentes",
    level: "pleno",
    question:
      "Um agente que escreve e executa Python resolveu mais casos que o de ferramentas em JSON. O que você exige antes de usá-lo?",
    answer: [
      "O ganho faz sentido: num trecho de código ele chama três ferramentas, filtra e soma sem voltar ao modelo a cada passo. Só que agora o sistema executa texto gerado, e esse texto pode ter sido influenciado por uma página ou um documento lido no caminho.",
      "Exijo execução isolada, em contêiner ou serviço próprio, com usuário sem privilégio, sem credenciais, sem pastas da máquina, com saída de rede bloqueada ou por lista e limite de tempo e memória. O interpretador restrito do smolagents reduz riscos, mas a própria documentação diz que não é barreira completa. Nada disso vem pronto no contêiner que ele cria, e as ferramentas são copiadas para dentro: a que usa senha levaria a senha junto. Por isso, a que tem efeito externo só chama um serviço meu, do lado de fora, que confere a permissão. Testo com um documento que manda ler variáveis de ambiente e provo que nada saiu.",
      "A armadilha é parar no contêiner. Se ele recebe a chave do banco e acesso à internet, isola pouco. Também vale conferir se o isolamento cobre o sistema todo: no smolagents, a opção que manda só os trechos de código para fora não serve a agentes que comandam outros agentes.",
    ],
    followUps: [
      "O que você registraria de cada execução?",
      "Como entregaria um arquivo ao ambiente isolado sem expor os demais?",
    ],
    topicIds: ["ia-crewai-e-smolagents", "ia-seguranca-de-llms"],
  },

  // ---------------------------------------------------------------- Avaliação (1)
  {
    id: "ia-comparar-versoes-de-agente",
    category: "ia-avaliacao",
    level: "pleno",
    question:
      "A nova versão do agente subiu de 80% para 84% no seu conjunto. Você publica? E se a base fosse um benchmark público?",
    answer: [
      "Pergunto quantas tarefas e quantas repetições. Com 50 tarefas, quatro pontos são duas tarefas, e isso cabe no acaso. Comparo caso a caso: quais passaram a acertar, quais passaram a errar e se alguma falha nova é grave. Repito cada tarefa em ambiente limpo e olho também a parte que acerta em todas as tentativas, porque um cliente não faz a mesma pergunta quatro vezes para ficar com a melhor.",
      "Depois coloco o custo ao lado: gasto total, incluindo falhas, dividido por tarefas resolvidas. Uma versão que acerta quatro pontos a mais com o dobro de passos pode ser pior para o negócio. E leio transcrições das que mudaram de lado, para saber se foi o agente ou a verificação.",
      "Com benchmark público desconfio mais. As tarefas podem ter entrado no treino, os testes podem recusar solução correta e a máquina muda a nota: a Anthropic mediu diferença de seis pontos no Terminal-Bench 2.0 mudando apenas os recursos do ambiente. A armadilha é tratar o placar como decisão. Ele serve para montar a lista curta; quem decide é o meu conjunto.",
    ],
    followUps: [
      "Quantas tarefas você precisaria para enxergar uma diferença de quatro pontos?",
      "Quando reprovar um agente pela trajetória, mesmo com resultado certo?",
      "Como evitar que a sua própria avaliação fique contaminada?",
    ],
    topicIds: ["ia-avaliacao-de-agentes", "ia-evals"],
  },

  // ---------------------------------------------------------------- API e operação (1)
  {
    id: "ia-contingencia-entre-fornecedores",
    category: "ia-api",
    level: "pleno",
    question:
      "O fornecedor principal do modelo caiu. Como o seu sistema troca para outro sem piorar as coisas?",
    answer: [
      "A troca é decidida pelo tipo de erro. Limite de taxa pede esperar o tempo indicado; falha do servidor pede poucas repetições com intervalo crescente e depois o reserva; pedido inválido não se repete, porque vai falhar em todo lugar. Isso fica num gateway, com a chave em um só ponto, e um fornecedor que falha repetidamente sai do rodízio por alguns segundos.",
      "O trabalho de verdade é anterior: o reserva precisa ter passado nos mesmos casos. Mudam o formato das ferramentas, a garantia de seguir o esquema, os parâmetros aceitos, os limites e o prompt que funciona melhor. O cache não acompanha, então a primeira chamada sai mais cara e lenta, e o raciocínio de um modelo em geral não é lido por outro. Por isso, depois da troca, mantenho a conversa no modelo que respondeu.",
      "A armadilha é medir só erros de HTTP. Na API do Claude, uma recusa vem com status 200 e `stop_reason` igual a `refusal`, e passa por sucesso se ninguém olhar. A outra é trocar em silêncio em tarefa crítica: para decidir um pagamento, prefiro enfileirar ou chamar uma pessoa a usar um modelo que não avaliei.",
    ],
    followUps: [
      "Como você testaria a contingência sem esperar uma queda real?",
      "Que limite impediria que as repetições piorassem a queda?",
      "O que registraria para explicar depois qual modelo respondeu?",
    ],
    topicIds: [
      "ia-gateway-e-roteamento",
      "ia-observabilidade-e-llmops",
      "ia-custo-latencia-e-limites",
    ],
  },
];
