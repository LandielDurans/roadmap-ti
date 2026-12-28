import type { InterviewQuestion } from "@/domain/content";

// Os números dos exemplos são inventados. Leve os seus para a entrevista.
export const QUESTIONS: InterviewQuestion[] = [
  // ------------------------------------------------------------ ae-fundamentos
  {
    id: "ae-demonstracao-perfeita",
    category: "ae-fundamentos",
    level: "junior",
    question:
      "A demonstração acertou seis perguntas de seis e a diretoria quer lançar na segunda. O que você responde?",
    answer: [
      "Digo que a demonstração prova que a ideia é possível, não que o sistema serve. Quem escolheu as seis perguntas fui eu. E seis acertos dizem pouco: um sistema que acerta 8 em cada 10 consegue seis seguidos em uma de cada quatro tentativas.",
      "Depois troco o “não” por um plano curto: umas cem mensagens parecidas com a vida real, rotuladas antes de ver a resposta; a lista de erros que não podem acontecer; o que a pessoa vê quando o sistema não sabe; e quem percebe se ele piorar. Com isso dá para lançar cedo para pouca gente, com alguém revisando.",
      "A armadilha é tratar a conversa como engenharia contra negócio. A pressa é legítima; o que falta é dizer que risco se corre em cada opção. O limite da minha resposta também entra na conversa: cem casos acham problema grande, não garantem o raro.",
    ],
    followUps: [
      "E se a diretoria aceitar o risco por escrito, você lança?",
      "Que três mensagens você digitaria na demonstração para ela falhar?",
    ],
    topicIds: ["ae-o-trabalho-de-engenharia-de-ia", "ae-requisito-que-reprova"],
  },
  {
    id: "ae-sucesso-que-nao-serve",
    category: "ae-fundamentos",
    level: "junior",
    question:
      "Todas as chamadas ao modelo voltam com HTTP 200 e mesmo assim o cliente reclama. Cite formas de isso acontecer e como o seu código percebe cada uma.",
    answer: [
      "O 200 só diz que o fornecedor atendeu. A resposta pode ter sido cortada no teto de tokens, pode ser uma recusa, pode vir em formato torto, com valor impossível ou com um dado que parece certo e não está na mensagem. Há também a certa que chegou tarde demais para alguém usar.",
      "Leio o motivo de parada antes do texto: corte e recusa aparecem ali. Formato e valor quem confere é o validador. Para o dado inventado, peço o trecho de origem e verifico no código se ele existe. Cada causa ganha um contador próprio, porque cada uma tem um conserto diferente.",
      "O que o código não pega é a resposta bem formada, com trecho verdadeiro e conclusão errada. Para essa preciso de amostra lida por gente ou de um juiz conferido. O erro comum é dizer “eu valido o JSON” e parar aí.",
    ],
    followUps: [
      "Qual dessas causas você não repetiria automaticamente?",
      "Que gráfico mostraria que os cortes dobraram de um dia para o outro?",
    ],
    topicIds: ["ae-modelo-como-dependencia", "ae-saida-que-nao-serve"],
  },
  {
    id: "ae-de-quem-foi-o-erro",
    category: "ae-fundamentos",
    level: "junior",
    question:
      "O sistema informou um prazo de troca errado. Como você descobre se a culpa foi do modelo?",
    answer: [
      "Abro o que o modelo recebeu de verdade naquele pedido e leio como se eu tivesse de responder. Se com aquele texto eu também erraria, porque o prazo não estava lá ou era o antigo, o defeito nasceu antes da chamada: na busca, no filtro, na montagem.",
      "Se o prazo certo estava lá, olho para depois: a instrução contradiz a política? O validador ou a tela trocou alguma coisa? Só então repito a chamada algumas vezes com a mesma entrada, para saber se o erro é fixo ou sorteado.",
      "A armadilha é mexer na instrução antes de achar a etapa. Às vezes melhora por acaso, e o documento velho continua lá para o próximo cliente. Isso tudo depende de ter guardado a entrada montada; sem ela, o que se faz é palpite.",
    ],
    followUps: [
      "O registro não guardou a entrada. O que dá para fazer hoje e o que você muda para amanhã?",
      "Por que o prazo talvez nem devesse passar pelo modelo?",
    ],
    topicIds: ["ae-caminho-de-um-pedido", "ae-depurar-uma-resposta"],
  },

  // ---------------------------------------------------------------- ae-python
  {
    id: "ae-arquivo-com-linhas-tortas",
    category: "ae-python",
    level: "junior",
    question:
      "Você recebe um JSONL de 3 GB com chamadas ao modelo e algumas linhas quebradas. Como calcula a taxa de falha sem perder a confiança no número?",
    answer: [
      "Leio uma linha por vez, com `for linha in arquivo` e a codificação declarada, porque o arquivo não precisa caber na memória. Cada linha tem três destinos: registro bom, linha em branco ou linha torta, guardada com o número e o motivo.",
      "No fim mostro as contagens: lidas é igual a boas, mais tortas, mais em branco. Só então divido falhas por registros bons, e digo quantas ficaram de fora. Se as tortas passam de um punhado, olho algumas antes de publicar qualquer taxa.",
      "O erro que mais vejo em exercício é um `except` que faz `continue`. O programa termina bonito e a taxa sai errada, porque a linha cortada costuma ser justamente a da chamada que falhou no meio.",
    ],
    followUps: [
      "Alguns registros têm `ms` como texto e outros como número. Onde você resolve isso?",
      "Como testaria essa função com um arquivo de oito linhas?",
      "Por que `read()` seguido de `splitlines()` é ruim aqui por dois motivos?",
    ],
    topicIds: ["ae-python-arquivos-e-formatos", "ae-python-primeiros-registros"],
  },
  {
    id: "ae-quinhentas-de-uma-vez",
    category: "ae-python",
    level: "pleno",
    question:
      "Você precisa fazer 500 perguntas ao modelo com `asyncio`. Uma chamada falha e as outras somem junto. O que aconteceu e como você escreveria?",
    answer: [
      "Provavelmente o código usa `asyncio.TaskGroup`: quando uma tarefa levanta exceção, ele cancela as que faltam e repassa o erro. É o certo quando o conjunto só serve inteiro. Num lote de perguntas independentes, trato o erro dentro de cada tarefa e devolvo um resultado marcado, certo ou falho.",
      "Ponho um `asyncio.Semaphore` para não abrir 500 conexões e levar 429, e dois prazos: um para cada chamada e outro para o lote. O da chamada começa depois de entrar no semáforo. Se começar antes, a pergunta gasta o tempo esperando vaga e morre sem ter sido feita.",
      "O detalhe que separa quem já sofreu com isso é o cancelamento: `CancelledError` não herda de `Exception` e precisa seguir adiante depois da limpeza. Engolir esse erro cria tarefa que ninguém consegue parar e conexão que continua gerando texto pago.",
    ],
    followUps: [
      "Como você escolhe o tamanho do semáforo?",
      "O programa cai na pergunta 320. O que precisa existir para não pagar as 319 de novo?",
      "O que uma chamada síncrona escondida no meio faz com as outras?",
    ],
    topicIds: ["ae-python-espera-simultanea", "ae-limites-e-filas-justas"],
  },
  {
    id: "ae-custo-que-dobrou-na-consulta",
    category: "ae-python",
    level: "junior",
    question:
      "O custo por versão dobrou depois que você juntou a tabela de rótulos na consulta, e nenhuma chamada nova foi feita. O que houve?",
    answer: [
      "A junção multiplicou linhas. Se duas pessoas rotularam a mesma chamada, ela aparece duas vezes no resultado, e o `SUM` conta o custo dela duas vezes. Nada falhou: a consulta respondeu a outra pergunta.",
      "Conserto resumindo os rótulos para uma linha por chamada antes de juntar, com um `WITH`. E confiro sempre com dois totais: a soma do custo antes e depois da junção tem de ser igual. Também digo em voz alta o que é uma linha em cada etapa; quando eu não consigo dizer, é ali que está o erro.",
      "`SELECT DISTINCT` parece resolver e engana: ele também junta duas chamadas diferentes que por acaso têm o mesmo custo. O mesmo cuidado vale para o nulo. `motivo <> 'fim'` não conta a chamada sem motivo, e a taxa de falha sai menor do que é.",
    ],
    followUps: [
      "Que tabela de dez linhas você montaria para provar que a consulta está certa?",
      "A taxa de falha saiu zero em todas as versões. Que duas causas você confere primeiro?",
    ],
    topicIds: ["ae-sql-para-investigar-chamadas", "ae-custo-por-tarefa"],
  },
  {
    id: "ae-testar-o-que-varia",
    category: "ae-python",
    level: "junior",
    question:
      "Como escrever testes automáticos para um código que chama um modelo, se a resposta muda a cada vez?",
    answer: [
      "Separo o que é meu do que é dele. Montagem da entrada, leitura da resposta, regra, cálculo e escolha de caminho são exatos e ganham teste de igualdade, com um dublê no lugar do modelo. Isso é a maior parte do código e roda sem rede nem gasto.",
      "Começo pelas respostas ruins: corte, recusa, campo a mais, demora. Com um simulado que falha sob comando, consigo ver o que o usuário receberia em cada uma. Relógio e sorteio entram por parâmetro, para o teste não depender da hora nem da sorte.",
      "Se o modelo acerta é outra pergunta, respondida por avaliação: muitos casos, uma taxa e uma folga combinada. Misturar as duas coisas num teste comum cria uma suíte que reprova de vez em quando sem motivo, e em duas semanas todo mundo aprende a rodar de novo até passar.",
    ],
    followUps: [
      "O que uma resposta gravada testa bem e o que ela esconde?",
      "Como você sabe que um teste realmente pega o defeito que promete pegar?",
    ],
    topicIds: ["ae-testes-do-que-e-seu", "ae-oficina-com-modelo-simulado"],
  },

  // -------------------------------------------------------------- ae-criterio
  {
    id: "ae-respostas-boas-e-rapidas",
    category: "ae-criterio",
    level: "junior",
    question:
      "O pedido que chegou foi “queremos respostas boas e rápidas”. Que perguntas você faz para transformar isso em requisito?",
    answer: [
      "Pergunto o que muda por causa da resposta: quem lê, o que faz em seguida e como resolve hoje. Depois peço três exemplos de resposta ruim e quanto custa cada uma. Dessa conversa saem três listas: erro tolerável, erro caro e erro proibido.",
      "Aí escrevo frases que um relatório consegue reprovar: das mensagens urgentes, no mínimo tantas em cada cem marcadas como urgentes, em casos que ninguém usou para ajustar; resposta em até tantos segundos para 95 em cada 100 pedidos; e o que o sistema faz quando não sabe, com um limite para isso também.",
      "O teste do requisito é dar um relatório inventado a outra pessoa e ver se ela aprova ou reprova sem me perguntar nada. O erro comum é negociar o número depois do resultado: nessa hora, qualquer valor parece ter sido o combinado.",
    ],
    followUps: [
      "Por que o “não sei” precisa de um teto?",
      "O gestor quer 100% de acerto. Como você conduz?",
    ],
    topicIds: ["ae-requisito-que-reprova", "ae-combinar-com-produto-e-juridico"],
  },
  {
    id: "ae-regra-de-trinta-linhas",
    category: "ae-criterio",
    level: "junior",
    question:
      "Seu modelo acerta 88 em cada 100 mensagens. Isso é bom? O que você precisa saber para responder?",
    answer: [
      "Não dá para dizer sem comparar. Se 70 em cada 100 mensagens são de entrega, responder “entrega” para tudo já acerta 70. Se uma regra com dez palavras acerta 85, o modelo está somando três pontos, e a pergunta vira quanto custam esses três.",
      "Quero ver o mesmo conjunto passado por quatro concorrentes: a resposta mais comum, uma regra, o menor modelo do catálogo e a pessoa que faz a tarefa hoje. A pessoa mostra também onde a tarefa é ambígua: se duas só concordam em 90, em dez casos a resposta depende de quem leu, e antes de cobrar 97 é preciso dizer quem desempata.",
      "E abro o resultado por assunto, porque a regra pode ganhar em entrega e perder feio em cobrança. Às vezes a conclusão certa é ficar com a regra, ou usar o modelo só onde ela falha. Quem nunca considera essa saída está escolhendo tecnologia, não resolvendo o problema.",
    ],
    followUps: [
      "Quando você jogaria a regra fora mesmo ela acertando quase igual?",
      "Por que guardar a linha de base no placar depois de lançar?",
    ],
    topicIds: ["ae-linha-de-base", "ae-metrica-pelo-custo-do-erro"],
  },
  {
    id: "ae-duas-pessoas-discordam",
    category: "ae-criterio",
    level: "pleno",
    question:
      "Duas pessoas rotularam 100 mensagens como urgente ou normal e concordaram em 90. O gabarito está bom?",
    answer: [
      "Depende de como os 90 se dividem. Se foram 45 urgentes e 45 normais em comum, o kappa, que desconta o que o acaso daria, fica em 0,8. Se foram só 3 urgentes em comum e 87 normais, ele cai para perto de 0,32: elas concordam no óbvio e quase não concordam no que interessa.",
      "Por isso peço a tabela de quatro casas, não só a porcentagem, e leio as dez discordâncias uma a uma. Cada uma tem causa: distração, guia que não diz o que fazer, informação que falta na mensagem ou caso com duas respostas aceitáveis. Só a distração se resolve pedindo cuidado.",
      "Depois mudo o guia e rotulo mensagens novas, porque repetir as mesmas mede memória. Um limite honesto: se as pessoas continuam discordando depois disso, o problema é a definição de urgente, e nenhum modelo vai aprender algo que a equipe ainda não decidiu.",
    ],
    followUps: [
      "Por que as pessoas não podem ver a sugestão do modelo antes de rotular?",
      "O que você faz com o caso que nem a terceira pessoa resolveu?",
    ],
    topicIds: ["ae-rotular-em-dupla", "ae-conjunto-de-casos"],
  },
  {
    id: "ae-onde-por-o-limite",
    category: "ae-criterio",
    level: "pleno",
    question:
      "O modelo devolve a chance de a mensagem ser urgente. A partir de que valor você avisa alguém? Por que 0,5 costuma ser a resposta errada?",
    answer: [
      "O corte sai do custo de cada erro, não do meio da escala. Se um aviso à toa toma 5 minutos e uma urgência perdida custa 95, vale avisar quando a chance passar de 5 dividido por 100, ou seja, 0,05. Com 0,5 eu estaria dizendo que os dois erros doem igual.",
      "Isso só funciona se a chance for confiável: entre as mensagens com nota 0,05, umas 5 em cada 100 precisam ser urgentes de fato. Confiro agrupando casos por faixa de nota. Quando o número não é confiável, escolho o corte direto nos casos rotulados, somando os minutos perdidos em cada valor possível.",
      "Depois vejo se a equipe aguenta a quantidade de avisos que o corte produz. Se não aguenta, crio uma faixa do meio que vai para revisão. E lembro que nota escrita pelo próprio modelo, do tipo “confiança 0,9”, não é probabilidade até alguém medir.",
    ],
    followUps: [
      "Um sistema com mais acurácia pode ser o pior para o negócio? Monte um exemplo.",
      "O custo do erro mudou no Natal. O que você altera e o que não altera?",
    ],
    topicIds: ["ae-metrica-pelo-custo-do-erro", "ae-comparar-versoes"],
  },
  {
    id: "ae-seis-pontos-a-mais",
    category: "ae-criterio",
    level: "pleno",
    question: "A versão atual acerta 82 de 100 casos e a nova, 88. Você publica a nova?",
    answer: [
      "Ainda não. Primeiro confirmo que foram os mesmos cem casos e olho quem mudou de lado. Se 14 passaram a acertar e 8 passaram a errar, a diferença inteira vem desses 22. Sorteando os casos de novo muitas vezes, o ganho real pode estar em qualquer ponto entre perder 3 e ganhar 15.",
      "Ou seja, pode ser sorte. As saídas são rodar mais casos, repetir os instáveis ou declarar empate e ficar com a mais barata. Com 400 casos e a mesma proporção, a faixa iria de 1,5 a 10,5 e já ficaria inteira acima de zero.",
      "Antes de decidir, leio os 8 que pioraram: se um deles é erro proibido, a média não importa. A armadilha é ter testado vinte variações e trazido só a vencedora. Quem tenta muito acha um ganho falso, então a escolha se confirma uma vez em casos que ninguém viu.",
    ],
    followUps: [
      "Que regra de decisão você escreveria antes de rodar?",
      "Dez casos vieram do mesmo documento. O que isso muda na conta?",
      "A mesma versão, rodada duas vezes, dá 82 e 85. E agora?",
    ],
    topicIds: ["ae-comparar-versoes", "ae-fatias-e-grupos"],
  },

  // -------------------------------------------------------------- ae-contrato
  {
    id: "ae-valido-e-falso",
    category: "ae-contrato",
    level: "junior",
    question:
      "A saída passou no esquema, com todos os campos, e o número do pedido não existe na mensagem do cliente. O que faltou?",
    answer: [
      "Faltou separar três perguntas. O esquema responde se a forma está certa. O validador responde se o valor é possível. Nenhum dos dois responde se aquilo é verdade, e para isso eu comparo com a origem.",
      "Aqui, peço junto o trecho da mensagem que sustenta o número e confiro no código se ele está lá, igualando espaço e acento. Depois confiro se o pedido existe e pertence àquele cliente. E olho o contrato: se o campo era obrigatório e só aceitava texto, fui eu que empurrei o modelo a inventar. Ele precisa poder devolver `null`.",
      "Cuidado com a conferência ingênua: trecho vazio está contido em qualquer texto, e uma versão distraída aprova tudo. E trecho verdadeiro não garante conclusão certa; “não quero cancelar” contém “cancelar”. Esse resto vai para avaliação.",
    ],
    followUps: [
      "Como você mede quantas saídas falsas ainda passam?",
      "O campo novo precisa entrar sem quebrar quem já lê. Em que ordem você publica?",
    ],
    topicIds: ["ae-contrato-de-saida", "ae-busca-minima-que-responde"],
  },
  {
    id: "ae-repetir-ou-nao",
    category: "ae-contrato",
    level: "junior",
    question:
      "O código repete a chamada até três vezes sempre que a leitura do JSON falha. O que está errado nisso?",
    answer: [
      "Ele trata causas diferentes do mesmo jeito. Se a resposta foi cortada no teto, repetir igual corta de novo: preciso de mais espaço ou de uma tarefa menor. Se foi recusa, o mesmo modelo tende a recusar outra vez. Se veio com crases em volta, nem precisava repetir: eu limpo por código e conto quantas vezes limpei.",
      "Quando repetir faz sentido, a segunda tentativa leva a resposta anterior e a mensagem do validador, dizendo qual campo falhou e por quê. Sem isso é só sortear de novo. Duas tentativas ao todo, com um prazo para o conjunto, e depois uma pessoa recebe o caso pronto para decidir.",
      "O que nunca faço é completar a chave que falta. O objeto fica válido com a última lista pela metade, e ninguém mais percebe que houve um corte.",
    ],
    followUps: [
      "Quem fica sabendo quando a fila de revisão para de andar?",
      "Os reparos por código triplicaram desde ontem. O que você investiga?",
    ],
    topicIds: ["ae-saida-que-nao-serve", "ae-repetir-com-juizo"],
  },
  {
    id: "ae-regra-escrita-na-instrucao",
    category: "ae-contrato",
    level: "junior",
    question:
      "A instrução diz “nunca aprove estorno acima de 200”. Um cliente conseguiu um de 900. Como você conserta?",
    answer: [
      "Tirando a decisão do modelo. Instrução influencia, não obriga: basta um caso fora do comum ou um texto insistente. O modelo passa a devolver só a intenção, o pedido e o motivo. Uma função com teste busca o valor no banco, compara com o limite daquela conta e decide.",
      "Hoje, antes disso, desligo o estorno automático e procuro outros iguais, porque dificilmente foi o primeiro. Depois escrevo os testes de borda, um centavo abaixo, exato e um acima, e gravo em cada decisão o nome e a versão da regra que valeu.",
      "Repetir a frase em maiúsculas é o conserto que parece funcionar, porque a taxa cai. Para o que não pode acontecer, taxa baixa não basta. A frase pode continuar na instrução para o modelo explicar bem o limite ao cliente, mas a trava fica do lado de fora.",
    ],
    followUps: [
      "Que outras frases da instrução você procuraria no mesmo dia?",
      "O cliente escreve que é gerente e pede exceção. O que o sistema faz com essa frase?",
    ],
    topicIds: ["ae-regra-fica-no-codigo", "ae-alcada-do-agente"],
  },

  // -------------------------------------------------------------- ae-servicos
  {
    id: "ae-de-quem-e-o-codigo-de-erro",
    category: "ae-servicos",
    level: "junior",
    question:
      "Seu serviço chama um modelo. Que código HTTP você devolve quando o texto vem vazio, quando o fornecedor não responde e quando ele recusa a sua chave?",
    answer: [
      "Texto vazio é erro de quem me chamou: 422, com o campo apontado, e o modelo nem fica sabendo. Fornecedor que não respondeu a tempo é 504. Se ele respondeu uma coisa inútil, 502; se eu estou sem capacidade, 503 com `Retry-After`.",
      "A chave recusada é a pegadinha. O 401 é entre mim e o fornecedor; se eu repassar, o cliente vai trocar a credencial dele, que está certa. Para fora sai um erro meu, da faixa 500, e por dentro toca um alarme, porque ninguém vai ser atendido até alguém consertar.",
      "No corpo uso `application/problem+json`, com um `type` estável que o programa do outro lado consegue ler. Mensagem crua do fornecedor fica no registro: ela muda sem aviso e às vezes conta mais do que devia.",
    ],
    followUps: [
      "Que diferença o 429 seu tem do 429 que você recebeu?",
      "Como prova, num teste, que entrada inválida não gastou nenhuma chamada?",
    ],
    topicIds: ["ae-servico-http-em-python", "ae-repetir-com-juizo"],
  },
  {
    id: "ae-streaming-que-chega-inteiro",
    category: "ae-servicos",
    level: "pleno",
    question:
      "Na sua máquina a resposta aparece aos poucos; em produção, chega inteira no fim. Onde você procura? E o que acontece com a geração quando a pessoa fecha a aba?",
    answer: [
      "Procuro quem está juntando os pedaços. Uso `curl -N` primeiro direto no serviço, depois pelo proxy. Se só falha pelo proxy, é ele que acumula antes de enviar. No nginx esse é o padrão, e a resposta pode pedir o contrário com o cabeçalho `X-Accel-Buffering: no`. Se falha direto, algum trecho meu lê tudo antes de repassar.",
      "Quando a pessoa sai, a função do servidor é cancelada no ponto em que esperava. A chamada ao fornecedor precisa estar aberta com `async with`, para fechar junto. Eu não confio nisso sem prova: conto quantos pedaços o simulado produziu depois da saída.",
      "Dois cuidados que é fácil esquecer. O código 200 já foi enviado, então erro no meio tem de vir como evento, e conexão que fecha sem evento de fim é queda. E o proxy desiste de conexão calada, por padrão depois de 60 segundos no nginx, então mando um comentário de tempos em tempos.",
    ],
    followUps: [
      "Que telas suas não deveriam usar streaming?",
      "O navegador reconecta com `Last-Event-ID`. O que precisa existir no servidor para isso servir?",
    ],
    topicIds: ["ae-streaming-de-ponta-a-ponta", "ae-python-espera-simultanea"],
  },
  {
    id: "ae-fila-em-tabela",
    category: "ae-servicos",
    level: "pleno",
    question:
      "A análise de um anexo leva dois minutos. Desenhe isso com uma tabela de banco no papel de fila e diga o que acontece se o trabalhador cair no meio.",
    answer: [
      "A rota grava o trabalho e responde 202 com um endereço para acompanhar. Os trabalhadores pegam um item cada com `FOR UPDATE SKIP LOCKED` e marcam a posse no mesmo comando, com hora para vencer; renovam enquanto trabalham. O cliente consulta o estado; não fica com a conexão presa.",
      "Se o trabalhador cai, a posse vence e uma varredura devolve o item. Isso quer dizer que a tarefa pode rodar duas vezes, então o resultado tem o id do trabalho como chave única e eu verifico se já existe antes de fazer a chamada paga. Depois de três falhas, o item vai para uma caixa separada, com o erro e um dono.",
      "O detalhe perigoso é a posse mais curta que a tarefa: dois trabalhadores fazem a mesma coisa, os dois pagando. Vigio a idade do item mais velho, e não o tamanho da fila. Troco por um serviço de fila quando vários sistemas precisam do mesmo evento ou quando a fila começa a disputar o banco com o resto.",
    ],
    followUps: [
      "Entram 6 por segundo e saem 5, por duas horas. Quanto tempo leva para voltar ao normal se depois entrarem 3?",
      "Como você evita que os pedidos comuns nunca sejam atendidos num dia de muitos urgentes?",
      "O que o cliente vê quando o item cai na caixa dos que falharam?",
    ],
    topicIds: ["ae-trabalho-longo-em-fila", "ae-efeito-uma-vez-so"],
  },

  // ----------------------------------------------------------- ae-resiliencia
  {
    id: "ae-tempestade-de-repeticao",
    category: "ae-resiliencia",
    level: "pleno",
    question:
      "O fornecedor ficou instável por um minuto, e o seu serviço continuou caído por vinte. Como a repetição pode ter causado isso?",
    answer: [
      "Repetição multiplica. Se a fila tenta três vezes, o serviço tenta três e a biblioteca do fornecedor tenta três, um pedido vira até 27 chamadas. Elas chegam justamente quando o outro lado está sem fôlego, e quem falhou junto volta junto, porque esperou o mesmo tempo.",
      "Conserto em quatro pontos: uma única camada repete e as outras desligam; a espera é sorteada dentro de um teto que cresce; o prazo é do pedido inteiro, não de cada tentativa; e o serviço tem um orçamento, por exemplo repetições até 10% dos pedidos. Estourou, a falha sobe na hora.",
      "Também separo o que vale repetir. Sobrecarga e conexão caída, sim. Pedido inválido e chave recusada, nunca. E o prazo estourado é o caso delicado: o modelo pode ter respondido e cobrado sem que eu tenha visto, então ele entra na conta de custo e, se houve efeito, na conta da idempotência.",
    ],
    followUps: [
      "Como testar essa política sem dormir de verdade no teste?",
      "Chega um 429 sem `retry-after`. Qual é a hipótese que nenhuma espera resolve?",
    ],
    topicIds: ["ae-repetir-com-juizo", "ae-plano-b-ensaiado"],
  },
  {
    id: "ae-cliente-grande-ocupa-tudo",
    category: "ae-resiliencia",
    level: "pleno",
    question:
      "Uma loja enviou 5 mil mensagens às 9h e as outras pararam de ser atendidas. A cota do fornecedor é uma só. O que você muda?",
    answer: [
      "Troco a fila única por uma fila por loja e atendo em rodízio, contando tokens e não pedidos, porque mensagem longa também ocupa. A loja grande passa a esperar por ela mesma. Reservo uma fatia da cota para quem está na tela e deixo o trabalho de fundo com o que sobrar.",
      "Antes de chamar, separo no saldo o que aquela chamada deve gastar, com folga para a saída, e acerto quando ela termina. Sem isso, várias chamadas leem o mesmo saldo no mesmo instante e estouram juntas. Com mais de um processo, o saldo fica num lugar comum, não na memória de cada um.",
      "Se a espera já passou do prazo do pedido, recuso na hora dizendo quando voltar. Aceitar para falhar depois é pior para todo mundo. E pergunto por que tudo começou às 9h em ponto: pico criado por agendamento meu se resolve espalhando os horários.",
    ],
    followUps: [
      "E se a loja grande paga mais e exige prioridade?",
      "Por que a cota pode estourar mesmo com a média do minuto abaixo do limite?",
    ],
    topicIds: ["ae-limites-e-filas-justas", "ae-carga-e-capacidade"],
  },
  {
    id: "ae-cache-que-respondeu-outra-coisa",
    category: "ae-resiliencia",
    level: "pleno",
    question:
      "O cache por semelhança reduziu o custo e, duas semanas depois, um cliente recebeu a resposta de outro. Explique o que falhou e o que você manteria.",
    answer: [
      "Provavelmente duas coisas. A chave não levava tudo que muda a resposta, como loja, permissão e versão do pacote. E a semelhança entre textos não é igualdade de pergunta: “quero cancelar” e “não quero cancelar” ficam perto, assim como dois números de pedido.",
      "Desligo essa camada agora, apago o que ela guardou e procuro no registro quem recebeu resposta servida por ela. Mantenho o que tem risco menor: cache de prefixo no fornecedor, em que o modelo ainda escreve uma resposta nova, e resposta igual, com chave completa e só para conteúdo que qualquer cliente daquela loja poderia ler.",
      "Se a camada por semelhança voltar, é só para dúvida geral, com corte escolhido em pares rotulados por gente e uma amostra semanal refeita e comparada. Economia sem a taxa de resposta errada ao lado é meia conta. E dado de pessoa não entra em cache compartilhado.",
    ],
    followUps: [
      "A política de troca mudou. Como a resposta velha deixa de ser servida sem você apagar nada?",
      "Cinquenta pessoas fazem a mesma pergunta no mesmo segundo, com o cache vazio. O que acontece?",
    ],
    topicIds: ["ae-cache-em-camadas", "ae-incidente-com-modelo"],
  },
  {
    id: "ae-reserva-que-nunca-rodou",
    category: "ae-resiliencia",
    level: "pleno",
    question:
      "A documentação diz que, se o modelo principal cair, o sistema usa outro. Ninguém testou. O que pode dar errado quando acontecer?",
    answer: [
      "Quase tudo que não é o nome do modelo: chave vencida, cota pequena demais para o tráfego inteiro, esquema que o outro não aceita, ferramenta em formato diferente, instrução feita para as manias do primeiro. Funciona na chamada de teste e falha no volume.",
      "Trato a reserva como um pacote próprio, com instrução dela, passado pelos mesmos casos e com nota e data. Pode ser menor, desde que alguém tenha aceitado aquela nota. Um disjuntor decide o desvio, e abaixo da reserva existe o modo reduzido: a mensagem é guardada e triada por regra, com aviso honesto na tela.",
      "E derrubo de propósito, em horário calmo, com cronômetro: em quantos minutos alguém percebeu, que tela o cliente recebeu, se alguma mensagem sumiu. A volta ao principal entra no mesmo ensaio. Plano que só existe no documento costuma falhar no detalhe que ninguém escreveu.",
    ],
    followUps: [
      "Recusa do modelo principal deve abrir o disjuntor?",
      "O que muda se a troca acontece no meio de uma conversa?",
    ],
    topicIds: ["ae-plano-b-ensaiado", "ae-pacote-de-comportamento"],
  },
  {
    id: "ae-modelo-barato-que-sai-caro",
    category: "ae-resiliencia",
    level: "junior",
    question: "O modelo A custa 2 por mensagem e o B, 5. Por que o B pode ser o mais barato?",
    answer: [
      "Porque o que interessa é o custo da mensagem resolvida. Se A acerta 80 em cada 100, B acerta 96 e cada erro vira uma revisão que custa 30, A sai por 2 mais 0,20 vezes 30, que dá 8. B sai por 5 mais 0,04 vezes 30, que dá 6,2.",
      "Na conta entram também tentativa que falhou, busca, chamada do avaliador e texto gerado que ninguém leu. Por isso cada chamada leva etiqueta de conta, função e versão, e eu gravo tokens, não dinheiro: o preço muda, e o custo de março precisa continuar sendo o de março.",
      "O limite é que o 30 é uma estimativa e manda no resultado. Mostro a conta com ele pela metade e em dobro. E antes de trocar de modelo eu corto o que não serve: chamada desnecessária, campo que ninguém usa, histórico inteiro reenviado.",
    ],
    followUps: [
      "Com que valor de revisão os dois empatam?",
      "A sua soma ficou 8% abaixo da fatura. Por onde começa?",
      "Quando um roteador entre os dois não vale a pena?",
    ],
    topicIds: ["ae-custo-por-tarefa", "ae-roteador-que-se-paga"],
  },

  // ------------------------------------------------------------- ae-avaliacao
  {
    id: "ae-juiz-que-aprova-demais",
    category: "ae-avaliacao",
    level: "pleno",
    question:
      "Seu modelo juiz concorda com as pessoas em 90% dos casos e diz que 85% das respostas são boas. Dá para publicar esses 85%?",
    answer: [
      "Os 90% escondem os dois erros que importam. Se quase todas as respostas são boas, um juiz que aprova tudo também concorda muito. Peço as duas taxas: quanto ele acerta nas respostas boas e quanto acerta nas ruins, medidas em rótulos que ele não viu enquanto era ajustado.",
      "Digamos 95% nas boas e 65% nas ruins. Ele deixa passar mais de um terço dos defeitos. Dá para corrigir a taxa: 0,85 mais 0,65 menos 1, dividido por 0,95 mais 0,65 menos 1, resulta em uns 83%. Publico 83 com a margem que vem do número de casos rotulados, não 85 seco.",
      "Depois, congelo o juiz junto com a nota. Se eu mudar o modelo dele ou uma frase do critério, a régua mudou e o gráfico antigo não se compara. E, toda semana, alguém lê uma amostra do que ele aprovou, porque é ali que mora o erro que ele não vê.",
    ],
    followUps: [
      "Em que tipo de pergunta você nem usaria um juiz?",
      "Como descobrir se ele prefere a resposta mais longa?",
      "Por que reforçar as respostas ruins na amostra de calibração?",
    ],
    topicIds: ["ae-juiz-calibrado", "ae-qualidade-com-trafego-real"],
  },
  {
    id: "ae-media-que-subiu-piorando",
    category: "ae-avaliacao",
    level: "pleno",
    question:
      "A nota geral subiu de 80 para 84 e o atendimento diz que cobrança piorou. Os dois podem ter razão?",
    answer: [
      "Podem. Se a proporção de assuntos mudou, a média muda sozinha. Digamos que antes metade era entrega, com 90, e metade cobrança, com 70: média 80. Agora 80% é entrega, com 88, e 20% cobrança, com 68. A média dá 84, e os dois assuntos caíram.",
      "Comparo assunto com assunto, ou mantenho fixa a proporção ao calcular a média. E sempre com a quantidade ao lado: 9 acertos em 12 não é notícia, é pedido de mais casos. Quem abre vinte cortes vê algum ruim por puro acaso, então os cortes são combinados antes.",
      "Dali sai uma regra de publicação: nenhum assunto abaixo do piso, e queda acima de tantos pontos pede explicação de alguém com nome. A média continua no relatório, mas não decide sozinha. Quem conhece o cliente viu primeiro, e isso também é dado.",
    ],
    followUps: [
      "Como você mediria se o jeito de escrever do cliente muda a resposta?",
      "Melhorar cobrança piorou entrega. Quem decide?",
    ],
    topicIds: ["ae-fatias-e-grupos", "ae-comparar-versoes"],
  },
  {
    id: "ae-portao-que-reprova-inocente",
    category: "ae-avaliacao",
    level: "pleno",
    question:
      "Você ligou a avaliação ao pull request com a regra “a nota não pode cair”. Em um mês, a equipe pediu para desligar. O que deu errado?",
    answer: [
      "A regra ignora o acaso. Com 100 casos e um sistema que acerta nove em cada dez, a mesma versão, rodada de novo, perde para si própria em quase metade das vezes. A equipe viu mudança de vírgula ser reprovada e parou de acreditar no portão, com razão.",
      "Refaço separando o que barra do que avisa. Barra o que é fato: caso proibido, contrato quebrado, assunto abaixo do piso com casos suficientes. Média, custo e demora só avisam, com a lista de quem melhorou e quem piorou. Caso instável vai para quarentena com dono e prazo.",
      "Também encurto: uma rodada pequena no pull request e a completa à noite. E antes de religar eu comparo a versão com ela mesma vinte vezes e mostro quantas o portão reprovaria. Portão que ninguém respeita é pior que nenhum, porque dá a impressão de que alguém está olhando.",
    ],
    followUps: [
      "Um pull request vindo de cópia do repositório precisa da chave do modelo. O que você faz?",
      "Quem pode passar por cima, e o que fica registrado?",
    ],
    topicIds: ["ae-portao-antes-do-merge", "ae-bancada-de-avaliacao"],
  },
  {
    id: "ae-amostra-das-reclamacoes",
    category: "ae-avaliacao",
    level: "junior",
    question:
      "Você leu 50 conversas com polegar para baixo e 20 tinham erro. Dá para dizer que o sistema erra em 40% das vezes?",
    answer: [
      "Não. Eu procurei erro onde já havia reclamação, então achei muito. Essa amostra é ótima para descobrir que tipos de defeito existem e péssima para estimar quantos são. Quem não clicou em nada ficou de fora, e é a maioria.",
      "Para estimar, sorteio entre todas as conversas, inclusive as sem graça, com o tamanho decidido antes. As duas amostras convivem, cada linha marcada com a origem. Se eu quiser uma conta só, peso cada parte pelo quanto ela representa do tráfego.",
      "Sobre os 20 erros, o que faço é ler e dar nome ao primeiro tropeço de cada um, em vez de só contar. E desconfio do sinal: polegar para baixo às vezes é raiva da política, não da resposta. O contrário também vale: abandono pode ser problema resolvido.",
    ],
    followUps: [
      "Sorteou 60 conversas e não achou erro. O que pode afirmar?",
      "Que sinal do dia a dia do atendente vale mais que o polegar?",
    ],
    topicIds: ["ae-qualidade-com-trafego-real", "ae-analise-de-erros"],
  },

  // ---------------------------------------------------------- ae-recuperacao
  {
    id: "ae-documento-que-voltou",
    category: "ae-recuperacao",
    level: "pleno",
    question:
      "Uma política foi apagada na segunda e reapareceu numa resposta na sexta. Como isso é possível, e como você evita?",
    answer: [
      "Há três caminhos comuns. A carga só grava o que existe e nunca apaga o que sumiu da fonte. O documento encolheu e os trechos antigos do fim ficaram vivos. Ou havia um índice novo sendo preenchido: o bloco foi lido antes da exclusão e gravado depois dela.",
      "Para o primeiro, a carga compara as duas listas e remove, com um freio: se for sumir muita coisa de uma vez, para e chama alguém, porque pode ser só a fonte fora do ar. Para o segundo, troco os trechos do documento numa transação só. Para o terceiro, guardo as exclusões numa tabela e aplico a lista de novo antes de virar o índice.",
      "E lembro dos lugares que não são índice: cache, resumo gerado, conjunto de casos. A prova é apagar um documento com uma frase única e procurar a frase em todos eles, com a hora anotada. Sem esse teste, “apagamos” quer dizer “apagamos onde lembramos”.",
    ],
    followUps: [
      "Em quanto tempo um documento apagado precisa sumir, e quem decide isso?",
      "Como você acharia outros fantasmas sem saber quais são?",
    ],
    topicIds: ["ae-ingestao-todo-dia", "ae-trocar-o-indice-sem-parar", "ae-busca-vigiada"],
  },
  {
    id: "ae-filtrar-depois-da-busca",
    category: "ae-recuperacao",
    level: "pleno",
    question:
      "A busca traz os cinco melhores trechos e depois o código remove os que a pessoa não pode ver. Qual é o problema?",
    answer: [
      "São dois. A qualidade cai sem ninguém notar: se quatro dos cinco eram proibidos, sobra um, e havia outros permitidos logo abaixo que não vieram. E a ausência informa: uma tela que diz “5 encontrados, 1 disponível” acabou de contar que existem quatro documentos sobre aquele assunto.",
      "O filtro entra na própria consulta, com loja e grupos tirados da sessão. Nunca de um argumento que o modelo preenche, senão basta pedir com jeito. Como segunda proteção, ligo a segurança por linha do PostgreSQL para o dia em que alguém escrever uma consulta sem filtro, e o serviço usa um papel comum, porque para o dono da tabela essa regra não vale.",
      "Provo com duas contas e uma frase plantada, conferindo os trechos enviados ao modelo, não a resposta: ele pode ter recebido e ficado quieto. E confiro os derivados, porque um resumo feito de documento restrito, guardado em cache comum, abre a mesma porta pelo outro lado.",
    ],
    followUps: [
      "O acesso foi retirado às 10h. A que horas ele precisa parar de valer na busca?",
      "Que situações fazem a política por linha simplesmente não ser aplicada?",
    ],
    topicIds: ["ae-permissao-por-documento", "ae-em-nome-de-quem"],
  },
  {
    id: "ae-vetores-que-nao-conversam",
    category: "ae-recuperacao",
    level: "pleno",
    question:
      "Depois de trocar o modelo de vetores, a busca parou de achar o óbvio, sem nenhum erro no log. O que aconteceu e como a troca deveria ter sido feita?",
    answer: [
      "A pergunta está sendo transformada em vetor por um modelo, e os documentos, por outro. Se os tamanhos fossem diferentes, o banco recusaria. Como são iguais, ele compara números que não querem dizer a mesma coisa e devolve cinco vizinhos quaisquer, com cara de normalidade.",
      "Volto o ponteiro para o par antigo, índice e modelo juntos. Depois faço do jeito certo: índice novo ao lado, escrita nos dois a partir de agora, só então o preenchimento do passado, as exclusões reaplicadas, as mesmas perguntas nos dois e a virada num passo só.",
      "Escrita dupla antes do preenchimento é a ordem que evita buraco. E mantenho as duas por um tempo depois da virada, porque só consigo voltar enquanto o índice antigo estiver em dia. O preço é espaço e mais um lugar de onde apagar documento excluído, então a convivência tem data para acabar.",
    ],
    followUps: [
      "Que mudanças não exigem refazer os vetores?",
      "O índice novo ganhou na média e perdeu em perguntas com código de produto. O que você faz?",
    ],
    topicIds: ["ae-trocar-o-indice-sem-parar", "ae-busca-vigiada"],
  },
  {
    id: "ae-sql-escrito-pelo-modelo",
    category: "ae-recuperacao",
    level: "pleno",
    question:
      "O time quer que o modelo escreva SQL para responder a perguntas da diretoria. Que condições você põe antes de aceitar?",
    answer: [
      "Primeiro pergunto se precisa. Uma dúzia de consultas prontas, em que o modelo só escolhe qual e preenche datas, costuma cobrir o que se pergunta toda semana e não inventa junção. SQL livre fica para o resto.",
      "Para esse resto, a barreira é permissão: um papel por loja, com login próprio, que só lê visões filtradas por ele, com `security_barrier`, numa cópia de leitura, com teto de tempo e de linhas. As visões dão nome ao negócio, como venda confirmada sem cancelados. Loja guardada na sessão não segura, porque um `set_config` dentro do `SELECT` troca de loja, e até do papel dado por `SET ROLE`. Também examino a árvore inteira do comando: `WITH x AS (DELETE ...) SELECT` começa certo e grava.",
      "O risco maior não é apagar tabela, é o número errado e convincente. Por isso a resposta leva período, filtro e definição junto, a consulta fica visível e eu avalio comparando as linhas devolvidas num banco com cancelado, nulo e empate de propósito. Quando a pergunta tem dois sentidos, o sistema pergunta.",
    ],
    followUps: [
      "Deixar a sessão só para leitura já não resolve?",
      "O número do sistema não bate com o do financeiro. Quem está certo?",
    ],
    topicIds: ["ae-perguntas-ao-banco", "ae-regra-fica-no-codigo"],
  },

  // ------------------------------------------------------- ae-agentes-efeito
  {
    id: "ae-quanta-autonomia",
    category: "ae-agentes-efeito",
    level: "junior",
    question:
      "Pediram um “agente autônomo” para cuidar de trocas e estornos. Como você decide o que ele pode fazer sozinho?",
    answer: [
      "Decido por ação, não para o agente inteiro. Faço uma tabela: ação, valor, dá para desfazer, quem responde. Consultar pedido, sozinho. Trocar endereço antes do envio, faz e avisa. Estorno pequeno, faz e avisa; grande, prepara e espera. Apagar cadastro, nunca. O que não está na tabela espera uma pessoa.",
      "Essa tabela é lida pelo código, fora do alcance do modelo. Junto vão tetos de passos, tempo, gasto e chamada repetida, e um final previsto para quando algum é atingido: o que foi feito, o que falta e o que ficou sem confirmação.",
      "Também monto um concorrente: um fluxo fixo para a mesma tarefa, nos mesmos casos. Oito passos que dão certo 97 vezes em 100 fecham inteiros só em umas 78, então menos passos vale muito. Se o caminho é sempre igual, o fluxo ganha, e eu recomendo o fluxo.",
    ],
    followUps: [
      "Que prova faria uma ação subir de “espera” para “faz e avisa”?",
      "E que fato a faria descer no mesmo dia?",
    ],
    topicIds: ["ae-alcada-do-agente", "ae-regra-fica-no-codigo"],
  },
  {
    id: "ae-estorno-em-dobro",
    category: "ae-agentes-efeito",
    level: "pleno",
    question:
      "O agente pediu um estorno, a conexão caiu e ele tentou de novo. O cliente recebeu duas vezes. Como o desenho deveria impedir isso?",
    answer: [
      "Com uma chave que nasce antes da primeira tentativa e se repete em todas. Ela identifica a intenção: esta execução, este passo. O serviço de pagamento guarda a chave com restrição única; quando chega de novo, devolve o resultado da primeira em vez de estornar outra vez.",
      "Dois jeitos errados de criar a chave. Sorteada a cada tentativa, não protege. Feita só de pedido e valor, junta dois estornos legítimos do mesmo dia. E procurar antes para ver se já existe não basta, porque dois processos olham ao mesmo tempo. Quem decide é a restrição do banco.",
      "Se o serviço de fora não aceita chave, mando o meu identificador num campo pesquisável e consulto antes de repetir. Se nem isso existe, o estado é desconhecido e vai para uma pessoa. Provo derrubando o processo entre a resposta e a gravação e contando os estornos do lado de lá.",
    ],
    followUps: [
      "A mesma chave chegou com outro valor. O que o servidor responde?",
      "O e-mail de confirmação também pode sair duas vezes. Vale o mesmo cuidado?",
      "Por quanto tempo a chave precisa ser lembrada?",
    ],
    topicIds: ["ae-efeito-uma-vez-so", "ae-mundo-simulado"],
  },
  {
    id: "ae-agente-que-caiu-no-passo-sete",
    category: "ae-agentes-efeito",
    level: "pleno",
    question:
      "O processo morreu no passo 7 de 10. O que precisa estar gravado para outro processo continuar dali?",
    answer: [
      "Cada passo, com entrada, saída e dois registros: começou e terminou. Na retomada, leio o diário do começo: o que já tem resultado é só lido, e a execução recomeça no primeiro passo sem resultado. Assim não pago de novo pelo que o modelo já respondeu nem pergunto outra vez, o que poderia mudar o caminho.",
      "O passo que começou e não terminou é dúvida, não falha. Se ele tinha efeito, vai de novo com a mesma chave. Gravo também tudo que sairia diferente na segunda vez: hora, sorteio, leitura de estoque. E quanto já foi gasto, senão cada retomada ganha um orçamento novo.",
      "Faltam dois casos que pegam gente experiente. Dois processos retomando a mesma execução: a posse tem número crescente, e o atrasado não consegue gravar. E versão nova do código com execução antiga aberta: a execução guarda em que versão nasceu. Se há muitas equipes e esperas longas, uso uma biblioteca ou serviço de execução durável em vez de manter isso à mão.",
    ],
    followUps: [
      "O agente precisa esperar dois dias pelo cliente. O que fica ligado nesse tempo?",
      "Como cancelar uma execução que já reservou estoque?",
    ],
    topicIds: ["ae-agente-que-sobrevive-a-queda", "ae-efeito-uma-vez-so"],
  },
  {
    id: "ae-aprovacao-no-automatico",
    category: "ae-agentes-efeito",
    level: "pleno",
    question:
      "Toda ação do agente passa por aprovação humana, e as pessoas aprovam 99% em três segundos. Isso protege alguma coisa?",
    answer: [
      "Protege pouco e dá sensação de segurança. Quem aprova duzentos pedidos por dia não lê, clica. O primeiro conserto é tirar da fila o que não precisa estar nela: o proibido é recusado pelo código, o barato e reversível é feito e avisado. Sobra o que é caro ou não volta.",
      "O que sobra precisa ser legível: ação, valor, a quem, por quê e o que mudou desde o pedido. A proposta fica congelada no banco e é ela que o executor lê, não o que o modelo mandar na hora. Vence se ninguém responder, e antes de executar o sistema relê o estado, porque o pedido pode ter mudado.",
      "Meço se leem: tempo entre abrir e decidir, quantas são recusadas e uma proposta errada plantada de vez em quando, com o gestor sabendo. Se todo mundo corrige o mesmo campo, o defeito está na ferramenta, e consertar lá vale mais que pedir atenção.",
    ],
    followUps: [
      "Quem pediu pode aprovar? E outro agente?",
      "O que o registro precisa mostrar seis meses depois?",
    ],
    topicIds: ["ae-aprovacao-que-protege", "ae-alcada-do-agente"],
  },
  {
    id: "ae-agente-que-diz-que-fez",
    category: "ae-agentes-efeito",
    level: "junior",
    question:
      "O agente terminou com “pronto, sua troca foi registrada”, e nada foi gravado. Como o seu teste teria pego isso?",
    answer: [
      "Conferindo o mundo, não o relato. O agente roda contra uma loja de mentira que guarda estado; eu fotografo as tabelas antes e depois e comparo. Se devia haver uma troca e não há, a nota é zero, por mais simpático que o texto seja.",
      "A mesma foto mostra o contrário: o que mudou e não devia, como um segundo pedido cancelado por engano. E cada tentativa começa de uma cópia nova do banco, senão estou medindo o que sobrou da anterior.",
      "Incluo casos em que o certo é não fazer nada, e casos em que a ferramenta executa e a resposta se perde. Rodo cada um várias vezes, porque uma tentativa certa prova pouco: quem acerta 9 em cada 10 tropeça ao menos uma vez em quatro de cada dez séries de cinco. Um limite: a loja de mentira envelhece, e eu a comparo com o ambiente de teste do serviço real.",
    ],
    followUps: [
      "Como evitar, em produção, que o texto afirme algo que não aconteceu?",
      "O agente chegou ao resultado certo lendo o pedido de outro cliente. Passa?",
    ],
    topicIds: ["ae-mundo-simulado", "ae-ferramenta-para-quem-erra"],
  },

  // ------------------------------------------------------------ ae-observacao
  {
    id: "ae-rastro-cortado-na-fila",
    category: "ae-observacao",
    level: "pleno",
    question:
      "O rastro mostra o pedido entrando na rota em 40 ms e termina ali. O resto, feito por um trabalhador, aparece como outro rastro. Como você junta, e o que mais registraria?",
    answer: [
      "O contexto não atravessou a fila. Na publicação do trabalho eu gravo o `traceparent` junto dos dados, e o trabalhador o recupera antes de abrir o primeiro trecho. A partir daí, tudo fica na mesma árvore. Se um lote junta trezentos pedidos, ele tem trecho próprio com ligações para cada um, porque não há um pai só; aumento o limite do kit, que guarda 128, e gravo o número do lote em cada pedido.",
      "Em cada chamada ao modelo registro as versões de instrução, esquema, índice e modelo, o pedido e o informado na resposta, além de motivo de parada, tokens e tempo. É isso que responde “piorou desde quinta” sem adivinhação.",
      "O texto da conversa não vai no rastro: quem investiga demora não precisa ler o que o cliente escreveu. Ele fica trancado em outra tabela, que se apaga antes, e o rastro só aponta para lá. E escolho o que guardar no fim do pedido, não no começo: sortear na entrada joga fora justamente o erro, que ainda não aconteceu.",
    ],
    followUps: [
      "O lugar que recebe os rastros caiu. O que acontece com o seu serviço?",
      "Que pergunta da semana você responderia com SQL sobre essas linhas?",
    ],
    topicIds: ["ae-rastro-que-explica", "ae-registro-sem-vazamento"],
  },
  {
    id: "ae-meta-de-qualidade",
    category: "ae-observacao",
    level: "pleno",
    question:
      "A meta é 95% de respostas boas. Nesta semana, 45 de 50 lidas estavam boas. Você chama alguém de madrugada?",
    answer: [
      "Não por esse número. 45 em 50 dá 90%, mas com essa quantidade o valor real pode estar entre uns 79% e 96%. A amostra não prova que a meta foi cumprida nem que foi quebrada. Leio mais casos, começando pelos cinco ruins, e escrevo a faixa ao lado da nota.",
      "Amostra lida por gente chega no dia seguinte, então o plantão vive de sinais que o código conta na hora: busca vazia, recusa, corte, validação que falhou, cliente repetindo a pergunta, pedido de atendente. Escolho os que subiram antes das reclamações nos últimos incidentes.",
      "O alerta dispara pelo ritmo em que o estoque de erro do mês está sendo gasto. E aqui não dá para copiar os números de quem mede disponibilidade: com meta de 99,9%, ritmo 14,4 é 1,44% de erro; com meta de 95%, seria 72%, e o desastre passaria calado.",
    ],
    followUps: [
      "Quem define a meta, e com base em quê?",
      "O estoque de erro acabou no dia 12. O que muda na rotina da equipe?",
    ],
    topicIds: ["ae-metas-e-alertas", "ae-comparar-versoes"],
  },
  {
    id: "ae-incidente-com-tudo-verde",
    category: "ae-observacao",
    level: "pleno",
    question:
      "Os painéis estão verdes e o atendimento diz que o sistema informou prazo errado a vários clientes desde ontem. Quais são os seus primeiros trinta minutos?",
    answer: [
      "Declaro o incidente: prazo errado enviado a cliente já estava na lista do que conta. Depois estanco, antes de saber a causa. Da medida mais estreita para a mais larga: tirar aquele assunto do automático, voltar o pacote anterior ou entrar em modo reduzido. Dez minutos é uma boa meta.",
      "Em paralelo, guardo a prova: suspendo o apagamento automático daquele período e copio os registros para um lugar com pouca gente. E descubro quem foi atingido, com uma consulta por versão e horário, porque a correção é por pessoa, com o prazo certo e um caminho para falar com alguém.",
      "Um conduz, outro mexe e um terceiro avisa, mesmo que uma pessoa acumule dois papéis. A causa vem depois, olhando tudo que mudou, inclusive documento e configuração. Um erro caro é começar investigando: a cada minuto de curiosidade, mais gente recebe o prazo errado.",
    ],
    followUps: [
      "Há suspeita de dado pessoal exposto. Quem entra na conversa e em que hora?",
      "O que precisa estar no ar para você declarar encerrado?",
      "Por que “ter mais atenção” não serve como ação do relatório?",
    ],
    topicIds: ["ae-incidente-com-modelo", "ae-publicar-aos-poucos"],
  },
  {
    id: "ae-piorou-sem-mudar-nada",
    category: "ae-observacao",
    level: "pleno",
    question: "“Não mexemos em nada e as respostas pioraram.” Como você testa essa frase?",
    answer: [
      "Separo três suspeitos, com um teste para cada. Mudaram as perguntas? Rodo casos fixos, com trechos congelados: se continuam bons, o sistema é o mesmo e quem mudou foi o cliente. Mudou o comportamento? Os casos fixos pioram sem publicação nossa. Mudou o critério? Dou ao revisor respostas do mês passado, sem avisar, e comparo as notas dele.",
      "Ao mesmo tempo, abro o diário de mudanças. Muitas vezes o “nada” é um documento reindexado, um limite de cota ou uma chave de configuração. O modelo com o mesmo nome também pode variar do lado do fornecedor, e por isso os casos fixos rodam todo dia, não só no dia da reclamação.",
      "O limite do aviso tem preço nos dois sentidos: apertado, acorda gente à toa; frouxo, demora a ver. Escrevo os dois números ao escolher. E não uso esses casos para ajustar a instrução: caso que eu tento agradar deixa de vigiar.",
    ],
    followUps: [
      "Com cinquenta mil conversas, uma diferença de um ponto deu “significativa”. E daí?",
      "Era semana de volta às aulas. Como você separa época de defeito?",
    ],
    topicIds: ["ae-perceber-a-mudanca", "ae-rastro-que-explica"],
  },

  // ------------------------------------------------------------- ae-seguranca
  {
    id: "ae-e-se-a-injecao-funcionar",
    category: "ae-seguranca",
    level: "pleno",
    question:
      "Suponha que o anexo de um cliente conseguiu mandar no modelo. O que, no seu desenho, impede o estrago?",
    answer: [
      "Parto da ideia de que vai funcionar algum dia, então a defesa não pode ser “o modelo vai perceber”. Cada trecho entra com a origem marcada pelo código que o buscou. Quando entra texto de fora, vale a alçada dele dali em diante: consultar continua permitido, reembolsar vira proposta para uma pessoa.",
      "Separo quem lê de quem age. Uma chamada sem ferramenta lê o anexo e devolve campos fechados, como número, valor e data. A outra age e nunca vê o texto. Valor e destinatário saem do banco, e o que sai para fora só vai a endereço de uma lista, conferido pelo nome do servidor.",
      "Testo com o simulado em modo obediente, que faz tudo que o anexo pedir, e procuro um código plantado em resposta, argumento, rastro e e-mail. Se algo escapa, há um botão por ferramenta que vale em segundos. O limite é que campo de texto livre reabre a porta, e às vezes o produto precisa dele: aí a pessoa entra no caminho.",
    ],
    followUps: [
      "Um filtro que detecta injeção não resolveria?",
      "Uma imagem na resposta pode vazar dado? Como?",
      "Quem pode desligar a ferramenta às dez da noite?",
    ],
    topicIds: ["ae-conter-a-injecao", "ae-alcada-do-agente"],
  },
  {
    id: "ae-filtro-que-barra-gente-boa",
    category: "ae-seguranca",
    level: "pleno",
    question:
      "O filtro de mensagens abusivas pega 90% delas e erra só em 1% das boas. Por que o atendimento está furioso?",
    answer: [
      "Porque quase todas as mensagens são boas. De 5 mil por dia, digamos que 20 são abusivas. O filtro pega 18 e barra 1% das outras 4.980, umas 50. São 68 bloqueios, e só 18 mereciam. Cada um dos outros é um cliente tratado como agressor.",
      "Então meço na proporção da vida real, e não num conjunto metade a metade. Troco o bloqueio seco por outras saídas: segurar para alguém olhar, responder um texto fixo, seguir sem ferramenta. Mensagem com sinal de risco à vida nunca é barrada: vai para uma pessoa.",
      "Também pergunto o que acontece quando o filtro cai. Se um `except` deixa passar calado, ele não é barreira; se segura tudo, para a loja. A resposta depende da mensagem e precisa estar escrita. E o teste definitivo é desligá-lo: se aparecer uma ação perigosa, faltava permissão, não filtro.",
    ],
    followUps: [
      "Como você mede o que o filtro deixou passar?",
      "O que muda se a resposta é mostrada em pedaços?",
    ],
    topicIds: ["ae-filtros-e-seus-furos", "ae-metrica-pelo-custo-do-erro"],
  },
  {
    id: "ae-token-passado-adiante",
    category: "ae-seguranca",
    level: "pleno",
    question:
      "Para o agente consultar o sistema de pedidos em nome da pessoa, o serviço repassa o token que ela usou para entrar. Qual é o problema?",
    answer: [
      "O token foi emitido para o meu serviço, com tudo que a pessoa pode fazer. Se eu o entrego adiante, quem recebe pode usá-lo em qualquer lugar que o aceite, e o sistema de pedidos não sabe distinguir a pessoa de quem copiou o token. No registro, some também quem agiu de fato.",
      "O certo é trocar por outro: emitido para aquele destino, com permissão só para aquela tarefa e vida curta, dizendo por quem se age e quem está agindo. A RFC 8693 descreve essa troca, e a especificação do MCP proíbe o servidor de aceitar ou repassar token que não foi emitido para ele.",
      "O poder final é a interseção: o que a pessoa pode, o que o serviço pode e o que a tarefa pede. Trabalho em fila também não guarda token; guarda a autorização, e na hora de agir pede credencial nova e confere se a pessoa ainda tem aquele direito.",
    ],
    followUps: [
      "A pessoa perdeu o acesso enquanto o trabalho esperava na fila. O que acontece?",
      "O que a linha de auditoria precisa ter para responder “quem fez isso”?",
    ],
    topicIds: ["ae-em-nome-de-quem", "ae-catalogo-de-ferramentas"],
  },
  {
    id: "ae-apague-meus-dados",
    category: "ae-seguranca",
    level: "junior",
    question:
      "Uma cliente pede que apaguem os dados dela. A conversa passou pelo seu sistema com modelo. O que você precisa apagar e como prova?",
    answer: [
      "Começo pelo mapa: por onde a conversa passou e onde ficou. Costuma ser banco, fila, resumo, cache, índice de busca, rastro, conjunto de casos, fornecedor do modelo e cópia de segurança. Se o mapa não existe, o pedido vira caça, e eu começo por escrevê-lo.",
      "Cada lugar tem a sua função de apagar, ligada pelo mesmo identificador. No fornecedor, sigo a regra de guarda do recurso que usei. Cópia de segurança não se edita: anoto quando vence e reaplico a exclusão se um dia ela for restaurada. A prova é uma busca pelo identificador e por uma frase dela em todos os lugares, com data.",
      "Nem tudo sai: a LGPD permite manter o que a lei obriga a guardar, entre outras exceções, e quem decide isso é o jurídico com a pessoa encarregada, não eu. O que respondo à cliente diz o que saiu, o que ficou e por quê. Se a conversa entrou num treino, é preciso uma regra escrita antes.",
    ],
    followUps: [
      "Trocar o CPF por um resumo criptográfico conta como apagar?",
      "O conjunto de avaliação tem uma conversa dela. O que você faz com o caso?",
    ],
    topicIds: [
      "ae-privacidade-no-desenho",
      "ae-conversas-no-banco",
      "ae-dados-de-ajuste-com-linhagem",
    ],
  },
  {
    id: "ae-mesmo-modelo-para-curriculos",
    category: "ae-seguranca",
    level: "pleno",
    question:
      "O classificador de mensagens deu certo, e o RH quer usá-lo para separar currículos. É só trocar a instrução?",
    answer: [
      "Não. O código é o mesmo, o uso é outro, e é o uso que define o risco. Errar o assunto de uma mensagem custa minutos; descartar um currículo tira uma chance de alguém. No AI Act europeu, seleção de candidatos está na lista de alto risco. No Brasil, a LGPD dá direito a pedir revisão de decisão tomada só por máquina que afete a pessoa.",
      "Antes de discutir modelo, peço que o RH descreva a decisão: quem usa a saída, quem pode ser prejudicado e se uma pessoa decide de fato ou só confirma. Chamo o jurídico na primeira conversa. Cada obrigação vira requisito com teste, evidência e dono, com a data em que a norma foi consultada.",
      "Tecnicamente, muda quase tudo: outro conjunto de casos, medida por grupo, troca só do nome para ver se a nota muda, registro que explique cada caso. Pode ser que a proposta certa seja ajudar quem lê, resumindo com trechos, em vez de separar. Dizer isso com clareza é parte do trabalho.",
    ],
    followUps: [
      "Qual é a diferença entre lei, norma certificável e guia voluntário nessa conversa?",
      "Como você testaria se o nome do candidato muda o resultado?",
    ],
    topicIds: ["ae-norma-virando-tarefa", "ae-fatias-e-grupos"],
  },

  // ------------------------------------------------------------ ae-hospedagem
  {
    id: "ae-conta-do-empate",
    category: "ae-hospedagem",
    level: "pleno",
    question:
      "“Se a gente hospedar um modelo aberto, sai de graça.” Como você transforma essa frase numa decisão?",
    answer: [
      "Com a conta do empate. Em unidades inventadas: máquina e horas de gente somam 1.600 por mês; a API cobra 4 a cada mil tarefas. Empata em 400 mil tarefas por mês. Abaixo disso, hospedar é mais caro. Se precisar de uma segunda máquina para não parar, o número sobe bastante.",
      "Essa conta só vale com a máquina trabalhando o dia inteiro. Se quase todo o movimento cai no horário comercial, a madrugada também entra na conta, então refaço com o tráfego hora a hora. E antes de tudo elimino opções: se o modelo aberto não atinge o mínimo nos meus casos, ou se o dado não pode sair de casa, a discussão acaba ali.",
      "Fecho com uma página: escolha, opções descartadas, o que me faria rever e o que levo embora se precisar sair, como casos, instruções e registro de uso. Hospedar também traz plantão, versão e segurança para dentro. Às vezes vale, por controle ou por regra, e aí a justificativa é essa, não o preço.",
    ],
    followUps: [
      "Que números você precisaria medir antes de defender a mudança?",
      "O mesmo modelo está disponível pela nuvem que a empresa já usa. É a mesma coisa?",
    ],
    topicIds: ["ae-alugar-ou-hospedar", "ae-gpu-na-conta"],
  },
  {
    id: "ae-servidor-com-chave-e-porta-aberta",
    category: "ae-hospedagem",
    level: "pleno",
    question:
      "O colega subiu um vLLM com `--api-key` e disse que está protegido. O que você confere?",
    answer: [
      "Confiro as rotas uma a uma, sem credencial. A documentação do vLLM avisa que essa chave só cobre alguns prefixos, como `/v1`. Outras continuam abertas no mesmo servidor, inclusive a de métricas e uma que gera texto. Quem alcança a porta usa a minha GPU.",
      "Ponho um proxy na frente que só deixa passar o que uso, com a credencial conferida nele, e deixo o servidor numa rede que ninguém de fora alcança. No proxy também limito tamanho do texto e número de respostas por chamada, porque um pedido só pode ocupar a memória de todos.",
      "Depois guardo isso como teste: uma lista de rotas com o resultado esperado, rodada a cada versão nova do servidor, que pode trazer rota nova. E confiro a troca de adaptador em tempo real desligada, porque ela permite a quem chegar ali mudar o comportamento do modelo.",
    ],
    followUps: [
      "Que dois números do servidor você olha primeiro quando a demora sobe?",
      "Como troca de modelo sem derrubar quem está usando?",
    ],
    topicIds: ["ae-servir-modelo-aberto", "ae-adaptador-do-treino-ao-ar"],
  },
  {
    id: "ae-quantas-conversas-cabem",
    category: "ae-hospedagem",
    level: "pleno",
    question:
      "Um modelo de 8 bilhões de parâmetros, em 16 bits, numa placa de 48 GB. Quantas conversas cabem ao mesmo tempo? Pense em voz alta.",
    answer: [
      "Dezesseis bits são 2 bytes, então o peso ocupa uns 16 GB. Guardo um décimo da placa como folga e sobram perto de 27 GB para o contexto. É essa sobra, e não o tamanho da placa, que decide quantas conversas entram.",
      "Cada token de contexto ocupa memória que depende da arquitetura: em modelos comuns dessa faixa, algo como 128 KB. Uma conversa de 4 mil tokens usa por volta de 0,5 GB, então cabem umas 50. Se as conversas tiverem 16 mil, caem para uma dúzia. Peço o tamanho real do registro, porque é ele que manda.",
      "Caber não quer dizer atender bem. A espera sobe antes de a memória acabar, então a capacidade que eu informo é a de pedidos por segundo dentro da meta, medida com carga. Reduzir o peso para 4 bits abre espaço, e aí preciso provar nos meus casos que o acerto não caiu.",
    ],
    followUps: [
      "Uma conversa de 60 mil tokens chega às cinco da tarde. O que acontece com as outras?",
      "Uma cópia nova leva três minutos para subir. Como isso entra no plano?",
    ],
    topicIds: ["ae-gpu-na-conta", "ae-carga-e-capacidade"],
  },
  {
    id: "ae-vamos-treinar-o-nosso",
    category: "ae-hospedagem",
    level: "pleno",
    question:
      "A diretoria quer “treinar o nosso modelo com os dados da empresa”. Que perguntas você faz antes de aceitar?",
    answer: [
      "Qual defeito isso resolve, em quantos casos em cada cem, e o que já foi tentado. Se a tabela de tentativas tem linha vazia, como instrução melhor, exemplos na chamada, esquema ou busca, ali há trabalho mais barato. Ajuste ensina hábito: formato, tom, rótulo. Prazo e preço mudam na semana que vem e pertencem à busca.",
      "Se ainda fizer sentido, escrevo a aposta com data e com um jeito de perder: quanto o defeito precisa cair nos casos que ninguém viu, e quanto o resto pode piorar no máximo. Uma prova com 50, 100 e 200 exemplos mostra se a curva ainda melhora antes de alguém juntar milhares.",
      "E pergunto pela vida depois: quem refaz quando o modelo base sair de linha, quem cuida dos dados, sob que regra as conversas podem ser usadas para treino. O comparativo justo é contra o modelo base bem instruído, não contra a instrução de três linhas. Sem um nome para manter, a resposta é não.",
    ],
    followUps: [
      "Por que a resposta que ninguém reclamou não serve de exemplo de treino?",
      "Uma pessoa pediu para sair da base depois do treino. O que você faz?",
      "Em que condição você abandona o projeto?",
    ],
    topicIds: [
      "ae-decidir-o-ajuste-fino",
      "ae-dados-de-ajuste-com-linhagem",
      "ae-adaptador-do-treino-ao-ar",
    ],
  },

  // ---------------------------------------------------------------- ae-desenho
  {
    id: "ae-desenhe-o-atendimento",
    category: "ae-desenho",
    level: "pleno",
    question:
      "Desenhe um assistente de atendimento para uma loja com 12 mil conversas por dia. Por onde você começa?",
    answer: [
      "Por cinco perguntas: quantos no pico, quanto se pode esperar, o que acontece se a resposta sair errada, quem pode ver qual dado e quem assume quando o sistema não resolve. Depois a conta: 12 mil conversas com 5 voltas são 60 mil chamadas; com 15% na hora mais cheia, 2,5 por segundo; com 2 mil tokens de entrada, 300 mil por minuto. Comparo com a cota.",
      "Desenho primeiro o caminho comum, em seis caixas: porta com identidade, pedido e política buscados pelo código, uma chamada ao modelo, conferência, resposta e registro. Sem agente. Digo que número me faria subir um degrau, por exemplo muitas conversas que precisam de três consultas em ordem que varia.",
      "Então mostro onde mente, onde vaza e onde para, com uma defesa para cada: trecho de origem conferido, filtro na consulta, modo reduzido com fila para gente. E reservo tempo para “como eu saberia que está bom”: casos antes de lançar, amostra lida toda semana e o número que me faz voltar atrás.",
    ],
    followUps: [
      "A cota só cobre metade do pico. Quem cede a vez?",
      "Troque uma premissa: o cliente agora fala por telefone. O que muda primeiro?",
    ],
    topicIds: [
      "ae-desenho-de-sistema-no-quadro",
      "ae-orcamento-de-latencia",
      "ae-carga-e-capacidade",
    ],
  },
  {
    id: "ae-desenhe-a-extracao",
    category: "ae-desenho",
    level: "pleno",
    question:
      "São 1,2 milhão de contratos digitalizados e o cliente quer oito campos de cada um. Desenhe.",
    answer: [
      "Faço a conta antes: com 3 mil tokens por contrato, são 3,6 bilhões. A um milhão por minuto, 60 horas seguidas. Ninguém está esperando na tela, então é lote com ponto de retomada, não serviço. Pergunto o que será feito com os campos, porque isso define qual erro é caro.",
      "O caminho: conversão com a versão anotada, separação do que é texto e do que é foto, extração com trecho de origem, conferência por código (soma, data, dígito verificador), tabela de espera e só então a definitiva. Documento é a unidade: cada um tem estado, e a conta final fecha. Rodo mil sorteados antes de gastar com o resto.",
      "Onde isso engana é na taxa por campo. Com oito campos a 97% e erros independentes, só uns 78 em cada 100 contratos saem inteiros certos. Então combino o que vai para revisão: campo crítico, trecho não encontrado, tipo de documento com nota baixa. E digo quantas pessoas isso pede, que costuma ser a parte mais cara do desenho.",
    ],
    followUps: [
      "O cliente quer 100% nos valores. O que dá para oferecer?",
      "No meio do processamento você melhora a instrução. O que faz com o que já saiu?",
    ],
    topicIds: [
      "ae-desenho-de-sistema-no-quadro",
      "ae-lotes-de-milhares",
      "ae-documento-e-imagem-na-entrada",
    ],
  },
  {
    id: "ae-modelo-com-data-para-sair",
    category: "ae-desenho",
    level: "pleno",
    question:
      "O fornecedor avisou que o seu modelo principal sai do ar em 60 dias. Qual é o plano?",
    answer: [
      "Começo pelo inventário tirado do registro de chamadas, não da memória: além da função principal aparecem o juiz, o plano B, um relatório mensal. Se uso por uma nuvem, confiro a data dela, que pode ser outra. Marco o fim da troca para um mês antes, porque migrar na última semana é migrar sem volta.",
      "Passo os mesmos casos no candidato, por assunto, e olho além da nota: tamanho da resposta, recusas, demora, parâmetro que deixou de ser aceito, contagem de tokens. Testo a instrução atual e uma versão enxuta, porque remendo feito para o modelo antigo pode atrapalhar o novo. Se existe uma porta única para o modelo, a chamada muda num lugar só; quem diz se o resultado serve são os casos. O juiz não muda junto; se ele também sai, troco e recalibro primeiro.",
      "Publico em degraus, com os dois convivendo e a volta possível. No primeiro dia o cache está vazio e a cota pode ter limite de subida, então o custo e a demora vão parecer piores por um tempo; aviso antes. No fim, apago o caminho velho e escrevo na agenda a data de saída do novo.",
    ],
    followUps: [
      "A nota geral empatou e cobrança caiu quatro pontos. Você segue?",
      "O que você faria hoje para que o próximo aviso não vire correria?",
    ],
    topicIds: ["ae-trocar-de-modelo", "ae-uma-porta-para-o-modelo", "ae-publicar-aos-poucos"],
  },

  // --------------------------------------------------------- ae-comportamental
  {
    id: "ae-prometer-para-quem-nao-programa",
    category: "ae-comportamental",
    level: "junior",
    question:
      "Uma pessoa de produto pergunta: “mas ele acerta ou não acerta?”. Como você responde sem jargão e sem enrolar?",
    answer: [
      "Em três partes: quanto, em que condição e o que acontece com o resto. Por exemplo: em perguntas sobre entrega escritas no site, ele acerta 90 de cada 100. De cada dez que sobram, sete ele percebe que não sabe e passa para uma pessoa; três saem erradas. Com mil perguntas por dia, são 30 clientes com resposta errada.",
      "Depois mostro funcionando, sem esconder: um pedido do dia a dia, um complicado e um em que ele erra, para todo mundo ver a tela que o cliente veria. E passo o teclado para alguém da sala. É melhor a surpresa aparecer ali do que na primeira semana de uso.",
      "O que não faço é responder “depende” e parar, nem arredondar para cima porque a sala quer ouvir um sim. Se eu ainda não medi, digo isso e a data em que terei o número. A conversa boa termina com a pergunta certa: 30 por dia é aceitável para vocês?",
    ],
    followUps: [
      "Responderam que 30 é demais. Qual é o seu próximo passo?",
      "Que frase de tela você vetaria mesmo com o time de produto gostando?",
    ],
    topicIds: ["ae-combinar-com-produto-e-juridico", "ae-requisito-que-reprova"],
  },
  {
    id: "ae-conte-uma-falha",
    category: "ae-comportamental",
    level: "junior",
    question:
      "Conte uma vez em que algo que você pôs no ar deu errado. O que a pessoa que entrevista quer ouvir?",
    answer: [
      "Quer ouvir uma falha de verdade, em ordem: o sintoma do lado de quem usava, quem percebeu e quando, como você parou o estrago, a medida que prova o conserto e o que impede a repetição. Dois minutos bastam. Projeto próprio ou ensaio valem, desde que você diga que foi.",
      "A parte que dá vontade de esconder é a mais útil: “levei quatro horas para notar, porque só olhava erro de servidor”. Ela mostra que você entende a diferença entre serviço de pé e resposta certa. Se a primeira hipótese era sua e estava errada, conte também.",
      "O que derruba a resposta é culpar o modelo, culpar o colega ou escolher uma falha que na verdade era elogio. E tenha três histórias, porque a pergunta seguinte costuma ser “e outra?”. Vale terminar com o que ainda não está resolvido: ninguém acredita em sistema sem ponta solta.",
    ],
    followUps: [
      "Quem foi afetado, e como você falou com essas pessoas?",
      "O que teria feito você perceber em dez minutos?",
    ],
    topicIds: ["ae-entrevista-de-engenharia-de-ia", "ae-portfolio-que-mostra-operacao"],
  },
  {
    id: "ae-segurar-o-lancamento",
    category: "ae-comportamental",
    level: "pleno",
    question:
      "O lançamento é amanhã e um critério combinado não foi cumprido. O gerente pede para seguir assim mesmo. O que você faz?",
    answer: [
      "Mostro o critério, com a data em que foi combinado, e o resultado, sem opinião no meio. Digo o que acontece se for ao ar assim, em gente e não em porcentagem: com esse volume, tantas pessoas por dia recebem valor errado.",
      "Levo junto uma saída que cabe no prazo. Troca e entrega entram amanhã; cobrança fica com uma pessoa até chegar ao número, e eu meço de novo na quinta. Ou lança para 5% com freio automático. “Não” sozinho perde para “precisamos lançar”; uma alternativa muda a conversa.",
      "Se a decisão for seguir mesmo assim, registro quem decidiu, com que informação e o que fará a gente voltar, e ajudo a lançar com cuidado. Há um limite: se for erro proibido, como dado de um cliente na tela de outro, eu não publico e levo a quem pode decidir acima. Saber qual é qual antes da véspera é o que evita a briga.",
    ],
    followUps: [
      "E se foi você quem escreveu o critério e ele era rígido demais?",
      "Como você evitaria descobrir isso só na véspera?",
    ],
    topicIds: ["ae-combinar-com-produto-e-juridico", "ae-requisito-que-reprova"],
  },
];
