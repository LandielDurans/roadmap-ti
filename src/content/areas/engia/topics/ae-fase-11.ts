import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AE_FASE_11: Topic[] = [
  defineTopic("ae-alugar-ou-hospedar", {
    summary:
      "Escolher entre API do fornecedor, a mesma família pela nuvem, modelo aberto gerenciado e máquina sua, com a conta do volume que empata, o que muda de um canal para outro e o que levar embora se precisar sair.",
    why: "A discussão costuma ser de gosto: um lado quer independência, o outro não quer cuidar de servidor. Enquanto isso, a decisão se toma sozinha, porque cada mês com um fornecedor prende mais um pedaço do sistema a ele. Com cinco critérios e uma conta de meia página, a conversa muda. Dá para saber em que volume a máquina própria se paga, quem vai acordar quando ela parar e quanto tempo levaria sair de cada opção. E dá para rever em seis meses, porque os motivos ficaram escritos.",
    subtopics: [
      {
        id: "ae-alugar-ou-hospedar--quatro-formas",
        text: "Quatro formas de ter um modelo: API de quem o criou, a mesma família dentro da sua nuvem, modelo de pesos abertos servido por terceiros e máquina que você liga. Da primeira à última, ganha-se controle e junta-se trabalho; não existe a que dê os dois lados bons",
      },
      {
        id: "ae-alugar-ou-hospedar--eliminar-antes-de-comparar",
        text: "Elimine antes de comparar. Dado que não pode sair do país ou acerto abaixo do mínimo nos seus casos cortam opção sem discussão. Entre as que sobram, pesam volume, demora e gente para operar, nessa ordem de facilidade de medir",
      },
      {
        id: "ae-alugar-ou-hospedar--volume-que-empata",
        text: "O empate, com números inventados: a máquina custa 720 unidades por mês ligada e 180 de horas de gente; a API, 3 a cada mil tarefas. Dá 300 mil tarefas por mês, 10 mil por dia. Se precisar de uma segunda máquina para não parar, sobe para 540 mil",
      },
      {
        id: "ae-alugar-ou-hospedar--hora-ociosa",
        text: "A conta do empate supõe máquina ocupada. Loja que concentra o movimento em seis horas paga as outras dezoito do mesmo jeito. Refaça com a ocupação do seu registro de pedidos, hora a hora, antes de mostrar a planilha a alguém",
      },
      {
        id: "ae-alugar-ou-hospedar--capacidade-reservada",
        text: "Capacidade reservada troca preço por uso por compromisso: na Amazon Bedrock, paga-se por hora de unidade contratada, com ou sem tráfego. E o produto muda: em consulta de 26/12/2026, a Anthropic já não vendia novos compromissos do nível prioritário",
      },
      {
        id: "ae-alugar-ou-hospedar--mesmo-nome-outro-canal",
        text: "O mesmo modelo por outro canal não é o mesmo serviço. Na consulta de 26/12/2026, a Claude pela Bedrock não trazia a API de lotes da Anthropic, a de arquivos nem a busca na web do servidor, e a aposentadoria segue o calendário da nuvem. Confira recurso por recurso",
      },
      {
        id: "ae-alugar-ou-hospedar--mala-de-saida",
        text: "Mala de saída: casos com resposta esperada, instruções, esquemas, registro de uso e uma segunda opção já medida. Nada disso pode existir só no painel do fornecedor. O que não vai na mala é vetor, cache e modelo ajustado na casa dele; anote quanto custa refazer",
      },
      {
        id: "ae-alugar-ou-hospedar--decisao-com-vencimento",
        text: "Registre a decisão com data de vencimento e com o gatilho que a derruba antes: preço muda, volume dobra, lei nova, aviso de aposentadoria. Uma página, com as opções descartadas e o número que descartou cada uma",
      },
    ],
    tools: [
      "Planilha de uma aba, com cada premissa em célula própria",
      "Registro de pedidos por hora dos últimos trinta dias",
      "Os seus casos de avaliação, rodados em duas opções",
      "Registro de decisão curto, no repositório",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Amazon Bedrock: visão geral do serviço",
        url: "https://docs.aws.amazon.com/pt_br/bedrock/latest/userguide/what-is-bedrock.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude na Amazon Bedrock: o que existe e o que falta neste canal",
        url: "https://platform.claude.com/docs/en/build-with-claude/claude-in-amazon-bedrock",
        free: true,
        lang: "en",
        note: "Veja a lista de recursos não disponíveis antes de desenhar em cima deles.",
      },
      {
        kind: "documentacao",
        title: "Microsoft Foundry: o que é a plataforma",
        url: "https://learn.microsoft.com/pt-br/azure/foundry/what-is-foundry",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude: níveis de serviço e a situação do nível prioritário",
        url: "https://platform.claude.com/docs/pt-BR/api/service-tiers",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "Open Source Initiative: definição de IA de código aberto",
        url: "https://opensource.org/ai/open-source-ai-definition",
        free: true,
        lang: "en",
        note: "Ajuda a separar pesos abertos de sistema aberto, que muda o que você consegue refazer.",
      },
    ],
    ai: {
      strategy:
        "Ponha a IA para defender a opção que você já descartou. Se ela ganhar com os seus números, a planilha tinha uma premissa escondida. Preço, limite e recurso de canal ela costuma trazer velhos: forneça os valores do dia, com a página de origem, e proíba que complete os que faltarem.",
      prompt: `Seja a advogada da opção que eu quero descartar. Sua cliente: [ex.: máquina própria]. A minha preferida: [ex.: API do fornecedor].

Fatos que você pode usar, com a data em que os conferi:
- tarefas por hora, do dia comum e do pior dia: [cole]
- tokens médios de entrada e saída: [preencha]
- custo por mil tarefas em cada opção, em unidades: [preencha]
- horas de gente por mês para manter: [preencha]
- nota de cada opção nos meus casos: [preencha]
- restrição de dado e de país: [descreva]

Parte 1. Faça a melhor defesa possível em seis argumentos, cada um preso a um número acima.
Parte 2. Ache as três premissas minhas que mais mudam o resultado. Para cada uma, diga a partir de que valor a sua cliente ganha.
Parte 3. Conte a pior semana da sua cliente: o que quebra, quem conserta, o que o usuário vê.
Parte 4. Largue a causa e dê o veredito, com o que faria você mudar de ideia em seis meses.

Número que eu não dei não existe: escreva FALTA e o que muda se ele for alto ou baixo.`,
    },
    challenge:
      "Pegue a triagem de mensagens com um mês de tráfego simulado e compare três das quatro formas. Rode os mesmos casos em pelo menos duas, faça a conta do empate com a ocupação real por hora e refaça com o dobro e a metade do volume. Entregue a planilha com as premissas marcadas, a tabela de recursos que faltam em cada canal com a página consultada, a mala de saída testada (outra opção respondendo ao mesmo conjunto em um dia de trabalho) e o registro da decisão com vencimento e gatilhos. Sem API, meça um modelo aberto na sua máquina e um assistente gratuito com os casos colados; o custo da API sai da tabela de preços.",
    mastery: [
      "Calcula o volume de empate e mostra como ele muda com a ocupação da máquina.",
      "Aponta um recurso que existe num canal e falta em outro para o mesmo modelo.",
      "Troca de opção num ensaio usando só o que está na mala de saída.",
      "Diz o que faria a decisão ser refeita antes do vencimento.",
    ],
    selfCheck: [
      {
        question: "A API cobra 3 por mil e a máquina, cheia, sai por 0,5. Por que não migrar já?",
        answer:
          "Porque `cheia` esconde a parte difícil. Com 15 em cada 100 horas ocupadas, aquele 0,5 passa de 3. Faltam ainda a segunda máquina para quando a primeira cair, as horas de quem opera, a reavaliação do modelo aberto nos seus casos e a espera de quem pede durante o pico. Compare custo por tarefa resolvida, com a ocupação do seu tráfego. Se ainda ganhar com folga, aí sim há o que discutir.",
      },
      {
        question: "Estar em duas nuvens resolve a dependência de fornecedor?",
        answer:
          "Resolve pouco se o seu sistema depende de um recurso que só uma tem ou se a instrução só foi ajustada para um modelo. Dependência mora no comportamento, não só no contrato. O que solta de verdade é ter os casos, o contrato de saída e o adaptador nas suas mãos, e uma segunda opção que passou na mesma prova há pouco tempo. Sem isso, a segunda nuvem é só mais uma conta para pagar.",
      },
      {
        question: "O dado não pode sair da empresa. Então precisa ser máquina própria?",
        answer:
          "Nem sempre. Pergunte o que `não pode sair` quer dizer: do país, da nuvem contratada, da rede? Há canal que processa numa região escolhida e contrato que limita a guarda. Leve o fato ao jurídico e escreva a resposta. E lembre que máquina própria só muda o endereço do dado: registro, acesso, cópia de segurança e exclusão continuam por sua conta, sem ninguém para dividir.",
      },
    ],
  }),

  defineTopic("ae-servir-modelo-aberto", {
    summary:
      "Pôr um modelo de pesos abertos no ar atrás do adaptador que você já tem, com teto de entrada e de simultâneos, porta trancada de verdade e a mesma prova que a API precisou passar.",
    why: "Subir um servidor de inferência leva dez minutos, e é por isso que tanta gente acha que terminou. Aí o primeiro texto longo é cortado, um pedido gigante trava os outros, alguém descobre que metade das rotas responde sem senha e o modelo, que ia bem no terminal, erra o formato de saída que o seu código espera. Nada disso é culpa do modelo. São as mesmas perguntas que o fornecedor respondia por você, e agora a equipe responsável é a sua. A vantagem é que o seu contrato já existe: basta cobrá-lo do servidor novo.",
    subtopics: [
      {
        id: "ae-servir-modelo-aberto--projeto-ainda-vivo",
        text: "Antes do desempenho, veja se o projeto está vivo: data da última versão, avisos na página inicial, ritmo de correções. O TGI, da Hugging Face, entrou em modo de manutenção, e a própria página passou a indicar vLLM, SGLang e, para uso local, llama.cpp",
      },
      {
        id: "ae-servir-modelo-aberto--a-interface-que-voce-ja-fala",
        text: "vLLM e `llama-server` expõem rotas no formato da OpenAI e também em `/v1/messages`, da Anthropic. Seu adaptador muda de endereço, não de código. Compatível não é idêntico: confira motivo de parada, contagem de tokens, ferramenta e streaming, campo a campo",
      },
      {
        id: "ae-servir-modelo-aberto--formato-de-conversa",
        text: "O formato de conversa (`chat_template`) vem com o modelo e vira o texto que ele lê de fato. Trocado, ele responde pior sem erro nenhum. Imprima uma vez o texto final com a sua instrução de sistema e guarde esse resultado como caso de teste",
      },
      {
        id: "ae-servir-modelo-aberto--dois-tetos",
        text: "Dois tetos na partida: `--max-model-len` limita entrada mais saída e `--max-num-seqs`, quantas conversas andam juntas. O terceiro fica na sua porta: recuse texto grande demais e o parâmetro `n`, que multiplica respostas e memória numa só chamada",
      },
      {
        id: "ae-servir-modelo-aberto--saida-presa-ao-esquema",
        text: "Saída presa ao esquema funciona aqui também, por `response_format` ou `structured_outputs` no vLLM. Garante a forma, não a verdade, e um esquema apertado pode empurrar o modelo pequeno para a opção errada. Deixe sempre o valor `incerto` na lista",
      },
      {
        id: "ae-servir-modelo-aberto--chave-que-nao-cobre",
        text: "A chave do servidor não cobre tudo. No vLLM, `--api-key` protege as rotas que começam por `/v1`, `/v2` e poucas mais; `/metrics`, `/tokenize` e até `/invocations`, que gera texto, ficam abertas. Ponha um proxy na frente que só deixe passar as rotas que você usa",
      },
      {
        id: "ae-servir-modelo-aberto--dois-numeros-no-painel",
        text: "Dois números dizem se vai travar: `vllm:num_requests_waiting`, a fila, e `vllm:kv_cache_usage_perc`, a memória de contexto em uso. Fila subindo com memória cheia pede menos texto ou outra placa; fila subindo com memória livre aponta para o teto de simultâneos",
      },
      {
        id: "ae-servir-modelo-aberto--troca-sem-parar",
        text: "Troque de modelo ao lado, nunca no lugar: sobe o novo com `--revision` fixo e outro nome em `--served-model-name`, passa a mesma prova da API, recebe uma parte do tráfego e só então assume. Reaproveitar o nome antigo apaga do registro quem respondeu o quê",
      },
    ],
    tools: [
      "vLLM, quando houver GPU",
      "`llama-server`, do llama.cpp, com um modelo pequeno em CPU",
      "nginx ou Caddy, com lista de rotas permitidas",
      "A bancada de avaliação que você já montou, apontada para o endereço novo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "vLLM: servidor HTTP e as interfaces que ele fala",
        url: "https://docs.vllm.ai/en/latest/serving/online_serving/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "vLLM: segurança, com a lista de rotas sem proteção",
        url: "https://docs.vllm.ai/en/latest/usage/security/",
        free: true,
        lang: "en",
        note: "Compare a lista com o que o seu proxy deixa passar.",
      },
      {
        kind: "documentacao",
        title: "vLLM: métricas de produção",
        url: "https://docs.vllm.ai/en/latest/usage/metrics/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SGLang: documentação do servidor",
        url: "https://docs.sglang.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "llama.cpp: manual do `llama-server`",
        url: "https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md",
        free: true,
        lang: "en",
        note: "O caminho para quem não tem placa de vídeo.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar duas respostas brutas, a da API e a do seu servidor, campo por campo. É tarefa cansativa e ela não se distrai. Opção de linha de comando muda de versão para versão: rode `--help` na sua e cole a saída, em vez de aceitar uma opção que ela lembra.",
      prompt: `Quero trocar o endereço do meu adaptador sem trocar o código. Ache onde os dois servidores discordam.

Pedido enviado, igual aos dois: [cole o JSON]
Resposta do servidor A, o atual: [cole inteira, sem dado pessoal]
Resposta do servidor B, o novo: [cole inteira]
Os mesmos dois em streaming, com os eventos na ordem: [cole]
Código do adaptador que lê a resposta: [cole]
Saída de --help do servidor B: [cole a parte dos limites]

1. Tabela campo a campo: caminho, valor em A, valor em B, linha do adaptador que lê, consequência se eu não mudar nada.
2. Destaque as diferenças caladas: campo que existe nos dois e quer dizer outra coisa (motivo de parada, contagem de tokens, chamada de ferramenta, texto vazio).
3. Para cada diferença calada, escreva um teste que falha hoje.
4. Diga em que situações eu ainda não comparei: corte por tamanho, recusa, esquema violado, cancelamento, entrada maior que o limite.
5. Sugira a menor alteração no adaptador, sem criar um segundo.

Use só opções que aparecem no texto do --help que colei. Se precisar de uma que não está lá, diga qual e pare.`,
    },
    challenge:
      "Sirva um modelo aberto pequeno, em GPU ou em CPU com `llama-server`, e aponte para ele o adaptador da triagem sem alterar o contrato. Ponha um proxy que só libere as rotas necessárias e os dois tetos. Tente dez abusos contra o seu próprio servidor: rota aberta, texto gigante, muitas respostas numa chamada, cancelamento no meio. Rode o conjunto de casos completo. Entregue a tabela de rotas com e sem o proxy, as notas lado a lado com a API, o que mudou no adaptador e uma troca de modelo feita com tráfego sem nenhum pedido perdido. Sem API, use como referência um modelo aberto maior ou um assistente gratuito com os casos colados.",
    mastery: [
      "Mostra que rotas do servidor respondem sem senha e como fechou cada uma.",
      "Aprova ou reprova o modelo servido com os mesmos casos usados na API.",
      "Explica o que a fila e a memória de contexto dizem quando a demora sobe.",
      "Troca o modelo com tráfego e sabe, por registro, quem respondeu cada pedido.",
    ],
    selfCheck: [
      {
        question: "O modelo aberto vai bem no terminal e mal na sua bancada. Onde olhar primeiro?",
        answer:
          "No texto que ele recebeu de verdade. Formato de conversa errado, instrução de sistema ignorada e entrada cortada pelo limite de contexto não dão erro, só resposta pior. Compare o texto final e a contagem de tokens com o que você espera. Depois veja parâmetros de sorteio e formato de saída. Só então culpe o modelo, e nesse caso leia vinte respostas erradas antes de trocar por um maior.",
      },
      {
        question: "Configurei a chave do servidor. Posso deixá-lo aberto na rede da empresa?",
        answer:
          "Não com base nisso. No vLLM, a chave só vale para alguns prefixos de rota, e há rota de geração, de métricas e de operação fora deles. A documentação recomenda proxy reverso com lista do que passa. Além disso, uma chave comum a todos não diz quem usou. Dê ao proxy a autenticação por serviço, o limite de cada um e o registro, e deixe o servidor numa rede que só o proxy alcança.",
      },
      {
        question:
          "A fila sobe toda tarde e a memória de contexto fica em 60 por cento. O que testar?",
        answer:
          "Se há memória e mesmo assim há fila, o limite provavelmente é o teto de conversas simultâneas. Suba `--max-num-seqs` aos poucos e observe a demora por token, que piora quando cada conversa ganha menos atenção da placa. Veja também se chegou um lote grande junto do tráfego de gente; separar os dois em filas pode resolver sem tocar no servidor. Mude uma coisa por vez, com a mesma carga.",
      },
    ],
  }),

  defineTopic("ae-gpu-na-conta", {
    summary:
      "Fazer a conta da placa antes de alugá-la: quanto sobra de memória depois do peso, quantas conversas cabem, quanto custa cada mil tarefas com as horas paradas e o que acontece nos minutos em que uma cópia nova ainda está subindo.",
    why: "Placa de vídeo é cobrada por hora ligada, não por resposta útil. Uma escolhida no olho pode ficar ociosa o dia inteiro ou travar às três da tarde, e os dois casos custam caro. A maior parte das surpresas cabe em quatro contas de guardanapo: memória, simultâneos, custo por mil e tempo de partida. Nenhuma pede saber como a placa funciona por dentro. Feitas antes, elas dizem se vale alugar, que tamanho pegar e se o modelo menor resolve; feitas depois, explicam a fatura.",
    subtopics: [
      {
        id: "ae-gpu-na-conta--peso-contexto-e-folga",
        text: "A memória se divide em três: peso, contexto e folga. Um modelo de 8 bilhões de parâmetros em 16 bits pesa 16 GB. Numa placa de 24, guardando um décimo de folga, sobram 5,6 GB para todas as conversas juntas; é essa sobra que importa",
      },
      {
        id: "ae-gpu-na-conta--quantas-conversas-cabem",
        text: "Quantas cabem: num modelo dessa família, cada token de contexto ocupa 128 KB. Conversa de 4 mil tokens usa 0,52 GB, e naquela sobra entram 10. Com o peso em 4 bits, uns 4 GB, entrariam 33. Aí falta provar que o acerto não caiu",
      },
      {
        id: "ae-gpu-na-conta--tamanho-que-se-mede",
        text: "Dimensione pelo tamanho que acontece, não pelo que o modelo aceita. Conversas de 4 mil no meio do dia e uma de 60 mil às cinco da tarde são cargas diferentes. Teto por pedido ou fila separada para os gigantes evita que um expulse dez",
      },
      {
        id: "ae-gpu-na-conta--vazao-dentro-da-meta",
        text: "O maior número do teste não serve; serve quantos pedidos por segundo saem dentro da meta. O `vllm bench serve` conta isso com `--goodput ttft:800 e2el:6000`, em milissegundos. Suba `--request-rate` até o número cair: a capacidade é a do passo anterior",
      },
      {
        id: "ae-gpu-na-conta--mil-tarefas-com-ociosidade",
        text: "Custo por mil: placa de 1 unidade por hora que entrega 2 tarefas por segundo faz 7.200 por hora, 0,14 por mil se nunca parar. Ocupada 15% do tempo, sobe para 0,93. A mesma conta mostra por que juntar duas equipes na mesma placa ajuda mais que otimizar",
      },
      {
        id: "ae-gpu-na-conta--partida-em-minutos",
        text: "Partida se mede em minutos: 10 GB de imagem e 16 de peso, a 200 MB por segundo, são 130 segundos, mais 60 de aquecimento. Com 2 pedidos por segundo chegando, 380 esperam. Peso já no disco da máquina corta a parte maior",
      },
      {
        id: "ae-gpu-na-conta--escalar-pela-fila",
        text: "Escale pelo que espera, não pelo processador, que quase não se mexe. Pedidos na fila e memória de contexto são o sinal; no Kubernetes, o KServe serve o modelo e o KEDA cria cópias por essas métricas do vLLM. Mantenha uma cópia mínima e uma folga maior que o tempo de partida",
      },
      {
        id: "ae-gpu-na-conta--placa-que-some",
        text: "Placa emprestada com desconto pode ser tomada de volta; na AWS, o aviso das instâncias spot chega dois minutos antes. Serve para lote que retoma de onde parou. Para gente esperando, só com cópia fixa ao lado e pedido que sabe recomeçar",
      },
      {
        id: "ae-gpu-na-conta--quem-ja-leu-o-comeco",
        text: "Com três cópias e distribuição por sorteio, o começo igual das instruções é lido três vezes e o cache rende menos. Um roteador de inferência manda o pedido a quem já leu aquele começo e tem fila curta. Meça `prefix_cache_hits` antes e depois",
      },
    ],
    tools: [
      "Planilha de quatro contas: memória, simultâneos, custo por mil e partida",
      "`vllm bench serve`, com tamanhos tirados do seu registro",
      "`nvidia-smi`, para conferir a previsão de memória",
      "Alarme de máquina ligada, com teto de gasto do dia",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "vLLM: medir vazão e espera pela linha de comando",
        url: "https://docs.vllm.ai/en/latest/benchmarking/cli/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "vLLM: economizar memória da placa",
        url: "https://docs.vllm.ai/en/latest/configuration/conserving_memory/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "KServe: escalar por métrica do modelo com KEDA",
        url: "https://kserve.github.io/website/docs/model-serving/generative-inference/autoscaling",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: extensão de inferência para a Gateway API",
        url: "https://gateway-api-inference-extension.sigs.k8s.io/",
        free: true,
        lang: "en",
        note: "Leia a parte sobre o seletor de destino e as métricas que ele consulta.",
      },
      {
        kind: "documentacao",
        title: "AWS: aviso de interrupção de instâncias spot",
        url: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-instance-termination-notices.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Faça as quatro contas à mão primeiro e só depois peça à IA que ache o erro. Ela confunde GB com GiB, bits com bytes e pares de atenção com cabeças, e escreve tudo com cara de certo. A configuração do modelo, no repositório dele, é a fonte; a medida na placa é o juiz.",
      prompt: `Confira minhas contas de placa como quem procura erro de unidade. Não refaça do zero: siga as minhas linhas.

Modelo: parâmetros [ ], bits por peso [ ], camadas [ ], pares de chave e valor [ ], dimensão de cada um [ ]
Trecho do arquivo de configuração de onde tirei: [cole]
Placa: memória [ ] GB, custo [ ] unidades por hora
Uso: tokens de entrada e saída no meio e no pior caso [ ], chegada por segundo no pico [ ]
Meta: primeiro pedaço em [ ] ms, resposta inteira em [ ] ms
Minhas contas, passo a passo: [cole]

1. Em cada linha: certo, errado ou unidade duvidosa. Mostre a correção só onde houver erro.
2. Diga qual premissa, se estiver 20 por cento errada, muda a decisão de comprar ou não a placa.
3. Diga o que as contas não enxergam: expulsão de conversa quando falta memória, textos gigantes misturados, aquecimento.
4. Escreva três medidas para fazer na placa, em ordem, cada uma com o resultado que desmentiria a planilha.
5. Refaça só a última conta (custo por mil) para 10, 30 e 60 por cento de ocupação.

Se eu não informei um número do modelo, não use o de outro parecido. Peça a linha da configuração.`,
    },
    challenge:
      "Escolha um modelo aberto e uma placa e entregue primeiro a previsão: memória livre, conversas simultâneas, custo por mil tarefas com a ocupação do seu tráfego e segundos de partida. Depois meça o que der. Com GPU alugada, defina um teto de gasto antes e desligue ao terminar; sem GPU, use `llama-server` em CPU e meça as mesmas quatro coisas num modelo pequeno. Entregue previsão e medida lado a lado, a maior diferença explicada, a curva de pedidos dentro da meta e a recomendação: esta placa, outra ou ficar na API.",
    mastery: [
      "Prevê quantas conversas cabem numa placa e acerta a ordem de grandeza na medida.",
      "Informa a capacidade como pedidos dentro da meta, não como recorde.",
      "Calcula o custo por mil tarefas incluindo as horas paradas.",
      "Diz quantos pedidos esperam enquanto uma cópia nova sobe e o que fez para reduzir.",
    ],
    selfCheck: [
      {
        question: "O modelo cabe na placa com 2 GB de sobra. Dá para servir?",
        answer:
          "Dá para uma pessoa por vez. Com 128 KB por token, 2 GB comportam umas 15 mil posições de contexto somadas: três conversas de 5 mil tokens e acabou. O quarto pedido espera, ou o servidor expulsa alguém e refaz a leitura depois. Antes de comprar placa maior, teste o peso com menos bits, um teto menor de contexto ou um modelo menor, sempre repassando os seus casos.",
      },
      {
        question: "O teste mostrou o triplo de tokens por segundo. A placa nova se paga?",
        answer:
          "Depende de quantos desses tokens chegaram a tempo e de quantas horas ela fica ocupada. Triplo de vazão com a espera do primeiro pedaço em dez segundos não serve a quem conversa. E, se a placa atual já passa o dia com 20 por cento de uso, a nova só ficará parada mais rápido. Compare pedidos dentro da meta por unidade gasta, com a sua mistura de tamanhos e no seu horário de pico.",
      },
      {
        question: "Por que não descer a zero cópias de madrugada?",
        answer:
          "Porque a primeira pessoa da manhã paga a partida: imagem, peso e aquecimento somam minutos. Zero cópias faz sentido em lote com hora marcada ou em ambiente de teste. No atendimento, compare o custo da madrugada parada com o de um desvio: deixar a API responder até a placa acordar. Se escolher o desvio, os dois modelos precisam ter passado pelos mesmos casos, senão o cliente das seis recebe outro sistema.",
      },
    ],
  }),

  defineTopic("ae-decidir-o-ajuste-fino", {
    summary:
      "Tratar o ajuste de um modelo como aposta com nome, número e prazo: qual defeito, o que já foi tentado, quanto precisa melhorar, quem mantém depois e em que ponto se desiste.",
    why: "Ajustar um modelo é tentador porque parece o passo profissional. Só que ele compra uma obrigação: conjunto de dados para cuidar, treino para refazer, modelo para servir e reavaliar toda vez que o de base envelhece. Muita equipe descobre no fim que o defeito era um documento desatualizado ou uma instrução confusa, e que o ajuste ensinou o erro com mais firmeza. Escrever a hipótese antes protege nos dois sentidos: evita o projeto à toa e dá força para defender o que vale a pena.",
    subtopics: [
      {
        id: "ae-decidir-o-ajuste-fino--defeito-com-nome-e-taxa",
        text: "Nada de `melhorar o modelo`. O defeito tem nome, taxa e dono: em 9 de cada 100 respostas, o resumo sai em lista quando deveria ser parágrafo. Se a análise de erros não consegue dizer isso, ainda não é hora de falar em treino",
      },
      {
        id: "ae-decidir-o-ajuste-fino--o-que-ja-foi-tentado",
        text: "Leve a tabela do que já foi tentado, com nota nos mesmos casos: instrução mais clara, cinco exemplos na chamada, esquema na saída, busca melhor, modelo um degrau acima. Linha em branco na tabela é trabalho mais barato que ajuste, esperando",
      },
      {
        id: "ae-decidir-o-ajuste-fino--habito-sim-noticia-nao",
        text: "Hábito se ajusta; notícia, não. Formato, tom, rótulo e jeito de recusar são hábito. Prazo de troca, preço e nome de responsável mudam na semana que vem, e o modelo ajustado vai repetir o velho sem hesitar. Para notícia existe busca",
      },
      {
        id: "ae-decidir-o-ajuste-fino--hipotese-que-pode-perder",
        text: "Hipótese que pode perder: com 400 exemplos, a taxa cai de 9 para 3 em cada 100 nos casos guardados, sem piorar mais de 1 ponto no resto, em quatro semanas. Assinada antes. Sem o `sem piorar`, quase todo ajuste parece vitória",
      },
      {
        id: "ae-decidir-o-ajuste-fino--conta-que-volta-todo-ano",
        text: "Some o que volta: juntar e revisar exemplo, treinar, servir o modelo próprio, avaliar, refazer quando a base sair de linha. O treino costuma ser a menor parcela. Compare com o custo de deixar os exemplos dentro da chamada, que não pede servidor",
      },
      {
        id: "ae-decidir-o-ajuste-fino--onde-ainda-da",
        text: "Confira onde ainda se ajusta, porque a oferta fecha. A OpenAI encerrou o ajuste feito pelo cliente em 15/12/2026; quem já tinha modelo ajustado só o usa até a base ser desligada. Com pesos abertos, o arquivo é seu e o trabalho de servir também",
      },
      {
        id: "ae-decidir-o-ajuste-fino--prova-pequena",
        text: "Prova pequena antes do projeto: treine com 50, 100 e 200 exemplos e veja a curva. Se de 100 para 200 quase nada mudou, mais exemplo não salva. Se ainda cai com força, há motivo para juntar o resto. Uma semana de trabalho decide três meses",
      },
      {
        id: "ae-decidir-o-ajuste-fino--quem-cuida-e-quando-parar",
        text: "Dois nomes e uma condição no papel: quem cuida do conjunto daqui a um ano, quem refaz o treino e em que situação se abandona. Por exemplo: um modelo novo do catálogo, só com instrução, passa a acertar o mesmo. Desistir por escrito não é derrota",
      },
    ],
    tools: [
      "Tabela de tentativas, com nota, custo e data de cada uma",
      "Vinte respostas com o defeito, lidas em voz alta pela equipe",
      "Página de descontinuações do fornecedor, aberta no dia da decisão",
      "Modelo pequeno de pesos abertos, para a prova curta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenAI: descontinuações, com o fim do ajuste feito pelo cliente",
        url: "https://developers.openai.com/api/docs/deprecations",
        free: true,
        lang: "en",
        note: "Procure a parte sobre ajuste fino; mostra como uma oferta fecha em etapas.",
      },
      {
        kind: "documentacao",
        title: "OpenAI: otimização de modelo e alternativas ao ajuste",
        url: "https://developers.openai.com/api/docs/guides/model-optimization",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Hugging Face TRL: biblioteca de treino com pesos abertos",
        url: "https://huggingface.co/docs/trl/index",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: regras do machine learning",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml?hl=pt-br",
        free: true,
        lang: "pt-BR",
        note: "Leia as que falam de manter simples e de quando parar de lançar.",
      },
    ],
    ai: {
      strategy:
        "Faça a IA tentar resolver o defeito sem ajuste nenhum, com vinte exemplos na mão. Se ela conseguir uma instrução que baixa a taxa, o projeto acabou de ficar menor. O resultado se mede na sua bancada, em casos que ela não viu. Não peça a ela uma opinião sobre ajustar ou não; ela não paga a manutenção.",
      prompt: `Seu objetivo é me poupar de um ajuste fino. Só admita que ele é necessário se esgotar o resto.

Defeito: [nome], em [x] de cada 100 casos
20 exemplos com o defeito (entrada, o que saiu, o que devia sair): [cole, sem dado pessoal]
10 exemplos em que ele não aparece: [cole]
Instrução atual, esquema de saída e o que chega de contexto: [cole]
Já tentei: [liste, com a nota de cada tentativa]

Passo 1. O que os 20 têm em comum que os 10 não têm? Dê até três explicações concorrentes e o teste mais barato que separa uma da outra.
Passo 2. Para cada explicação, o conserto que não envolve treino: instrução, exemplo na chamada, esquema, regra em código, dado de entrada. Escreva o texto ou o código, não a ideia.
Passo 3. Diga quais dos 20 continuariam errados mesmo com tudo isso, e por quê.
Passo 4. Só para esses, responda: é hábito, que exemplo ensina, ou é notícia, que exemplo não ensina?
Passo 5. Se sobrar hábito, escreva a hipótese no formato: com [n] exemplos, a taxa cai de [x] para [y] em [casos], sem piorar [z] além de [limite], até [data]. Deixe os números em branco.

Avise se algum dos 20 exemplos tem resposta esperada discutível: isso é defeito do gabarito.`,
    },
    challenge:
      "Escolha um defeito medido na sua bancada e monte o dossiê da decisão em duas páginas: nome e taxa, tabela com pelo menos quatro alternativas testadas nos mesmos casos, separação entre hábito e notícia, hipótese com número e prazo, custo que volta todo ano e condição para desistir. Peça a outra pessoa que defenda a decisão contrária por dez minutos. Entregue o dossiê, a nota de cada alternativa, a melhor objeção que ouviu e a sua conclusão, mesmo que ela seja não ajustar.",
    mastery: [
      "Descreve o defeito com taxa e mostra o que já foi tentado, com nota.",
      "Separa o que o ajuste ensina do que precisa vir de busca ou de código.",
      "Escreve uma hipótese que pode ser reprovada, com limite para o que não deve piorar.",
      "Nomeia quem mantém e em que condição o projeto é abandonado.",
    ],
    selfCheck: [
      {
        question: "O modelo erra a política de trocas. Mil exemplos com a política certa resolvem?",
        answer:
          "Resolvem até a política mudar. O ajuste grava a resposta de hoje, e a de amanhã exigiria outro treino, enquanto o modelo segue firme na antiga. Além disso, ele não mostra de onde tirou. Ponha o texto vigente na chamada, por busca, com data e versão. O que pode ser hábito ali é o jeito de responder: curto, com o prazo primeiro e o link da regra no fim. Isso, sim, um exemplo ensina.",
      },
      {
        question: "Com cinco exemplos na chamada, a taxa foi de 9 para 4. A meta é 3. E agora?",
        answer:
          "Compare o preço do último ponto. Exemplos na chamada custam tokens em todo pedido, e o ajuste custa conjunto, servidor e manutenção. Em volume baixo, a chamada maior ganha com folga; em volume alto, o cálculo pode virar. Antes de decidir, leia os 4 que restaram: se forem casos ambíguos, nenhum dos dois resolve, e o caminho é mandar para uma pessoa ou rever a definição.",
      },
      {
        question: "O fornecedor encerrou o ajuste próprio. Perdi o que treinei?",
        answer:
          "Você perdeu a possibilidade de refazer lá. No caso da OpenAI, o modelo ajustado continua respondendo até a base dele ser desligada, e depois some. O que fica é o que você guardou: conjunto com origem, casos de avaliação e a receita. Com isso, dá para repetir a prova em pesos abertos ou descobrir que um modelo novo, só com exemplos, já dispensa o ajuste. Baixe esses arquivos hoje, não na véspera.",
      },
    ],
  }),

  defineTopic("ae-dados-de-ajuste-com-linhagem", {
    summary:
      "Transformar registro de uso em exemplos de treino sem levar junto o erro, a pessoa e o caso de prova, sabendo de onde veio cada linha para conseguir retirá-la quando alguém pedir.",
    why: "O registro de uso parece um tesouro pronto: milhares de perguntas com respostas que ninguém reclamou. Dentro dele estão o erro que passou despercebido, o CPF que alguém digitou, a mesma dúvida repetida quatrocentas vezes e o caso que você usa para dar nota. Tudo isso vira comportamento. E, diferente de uma linha no banco, o que foi treinado não se apaga com um comando. Cuidar da origem de cada exemplo é o que permite explicar o resultado, corrigir o conjunto e responder quando uma pessoa pede para sair.",
    subtopics: [
      {
        id: "ae-dados-de-ajuste-com-linhagem--aceita-nao-e-certa",
        text: "Resposta aceita não é resposta certa. Quem não reclamou pode ter desistido, acreditado no erro ou resolvido por telefone. Só vira exemplo o que alguém conferiu ou corrigiu; a correção feita pelo atendente é o melhor material que você tem",
      },
      {
        id: "ae-dados-de-ajuste-com-linhagem--permissao-de-reuso",
        text: "Usar a conversa para treinar é outra finalidade, com avaliação própria do jurídico, e o contrato com o cliente pode proibir. Grave no exemplo sob que regra ele entrou. Conversa sem essa marca fica fora, mesmo que seja ótima",
      },
      {
        id: "ae-dados-de-ajuste-com-linhagem--limpar-e-juntar-iguais",
        text: "Tire dado pessoal antes de sair do sistema de origem e junte os quase iguais: `Cadê o pedido 1234?` e `cade o pedido 99` viram a mesma chave, `cade o pedido #`, sem acento, número, pontuação nem espaço dobrado. Quatrocentas cópias ensinam uma pergunta só, e com força demais",
      },
      {
        id: "ae-dados-de-ajuste-com-linhagem--prova-longe-do-treino",
        text: "Prova longe do treino, por cliente e por documento. Sorteio na hora muda a cada rodada; um resumo do identificador não: `int(sha256(cliente.encode()).hexdigest(), 16) % 10 == 0` manda sempre os mesmos para a prova, hoje e daqui a um ano, inclusive quem chegar depois",
      },
      {
        id: "ae-dados-de-ajuste-com-linhagem--exemplo-de-modelo-maior",
        text: "Exemplo escrito por modelo maior carrega o jeito e os erros dele, e tem regra: em consulta de 26/12/2026, os termos comerciais da Anthropic e da OpenAI vedavam usar o serviço para treinar modelo concorrente. Leia o contrato vigente e marque a origem como `gerado`",
      },
      {
        id: "ae-dados-de-ajuste-com-linhagem--comum-raro-e-recusa",
        text: "Equilibre três partes: o comum, para não estragar o que funciona; o raro, que foi o motivo do ajuste; e a recusa, com o que deve ir para gente. Conjunto sem recusa ensina a responder sempre, e o modelo novo passa a inventar onde o antigo admitia não saber",
      },
      {
        id: "ae-dados-de-ajuste-com-linhagem--igual-ao-uso",
        text: 'O exemplo tem de ser igual ao uso: mesma instrução de sistema, mesmos campos, mesma ordem, em `{"messages": [...]}`. Treinar com pergunta limpa e servir com contexto de busca em volta é ensinar para uma prova e aplicar outra. Compare os dois textos já formatados',
      },
      {
        id: "ae-dados-de-ajuste-com-linhagem--do-exemplo-a-origem",
        text: "Cada exemplo leva `id`, `origem`, `cliente`, `regra`, `revisor` e `versao`. Pediram para retirar uma pessoa? A busca devolve as linhas e em quais treinos entraram. Tirar do arquivo é fácil; decidir o que fazer com o modelo que já as viu precisa de regra escrita antes",
      },
      {
        id: "ae-dados-de-ajuste-com-linhagem--ficha-com-versao",
        text: "Feche cada versão com uma ficha de uma página: de onde veio, quantos por tipo, o que foi cortado e por quê, para que não serve. Guarde o arquivo por resumo criptográfico, no DVC ou parecido, para o registro do treino apontar um conteúdo e não um nome",
      },
    ],
    tools: [
      "`hashlib` e `unicodedata`, da biblioteca padrão",
      "Biblioteca `datasets`, para filtrar, juntar e conferir",
      "DVC, para versionar o arquivo fora do Git",
      "Dupla de revisão, com o guia de rótulo escrito antes de construir",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "TRL: formatos de conjunto para cada tipo de treino",
        url: "https://huggingface.co/docs/trl/dataset_formats",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Hugging Face Datasets: filtrar, dividir e transformar",
        url: "https://huggingface.co/docs/datasets/process",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Hugging Face: ficha de conjunto de dados",
        url: "https://huggingface.co/docs/hub/datasets-cards",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "DVC: versionar dados e treinos",
        url: "https://doc.dvc.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que procure padrão ruim no conjunto: resposta com o mesmo começo, tom de robô, contradição entre dois exemplos. Ela lê duzentos sem cansar. Não a deixe corrigir a resposta e mandar de volta para o treino, porque o exemplo deixa de ser seu e ninguém vai notar.",
      prompt: `Procure o que este conjunto vai ensinar sem eu querer.

Comportamento que quero ensinar: [uma frase]
Comportamento que não pode piorar: [uma frase]
60 exemplos sorteados, já sem dado pessoal, cada um com id, origem e resposta: [cole]

Leia como se você fosse aprender só com eles. Depois responda:
1. Que manias aparecem em mais de cinco respostas (abertura igual, desculpa, lista, tamanho, palavra repetida)? Dê os ids.
2. Que pares se contradizem: entradas parecidas, respostas incompatíveis? Dê os dois ids e a diferença, sem dizer qual está certo.
3. Em quais a resposta depende de um fato que pode mudar (prazo, valor, nome)? Esses devem sair.
4. Quantos ensinam a recusar, a perguntar de volta ou a passar para uma pessoa? O que falta?
5. Alguma linha permite reconhecer alguém, mesmo sem nome? Cite o id e o motivo, sem repetir o trecho.
6. Se eu servir o modelo com um contexto de busca em volta da pergunta, o que nestes exemplos fica diferente do uso?

Não reescreva nenhuma resposta e não invente exemplo novo. Termine com os dez ids que você tiraria primeiro.`,
    },
    challenge:
      "Parta de mil registros simulados da triagem e chegue a 300 exemplos prontos para treino. Escreva o encadeamento em código: regra de permissão, limpeza, junção de quase iguais, separação por cliente, equilíbrio e formato. Peça a revisão de 60 por duas pessoas. Depois receba um pedido fictício de retirada e cumpra em cinco minutos. Entregue o arquivo com versão, a contagem do que saiu em cada etapa, o teste que prova que nenhum cliente está nos dois lados, a ficha e a resposta sobre o modelo que já tinha visto aquelas linhas.",
    mastery: [
      "Mostra quem conferiu cada exemplo e sob que regra ele entrou.",
      "Prova por teste que cliente e documento da avaliação não aparecem no treino.",
      "Retira os exemplos de uma pessoa e lista os treinos em que eles entraram.",
      "Explica o que cada corte mudou na composição do conjunto.",
    ],
    selfCheck: [
      {
        question: "Tenho 5 mil respostas com polegar para cima. Posso treinar com elas?",
        answer:
          "Como ponto de partida para revisão, sim; direto, não. O polegar mede satisfação na hora, e resposta errada escrita com simpatia agrada. Quem clica também não representa todo mundo. Sorteie 200, confira com o guia de rótulo e veja quantas estão mesmo certas. Se 15 em cada 100 estiverem erradas, é isso que você ensinaria. Prefira respostas que alguém corrigiu e que levaram o caso a terminar bem.",
      },
      {
        question: "Por que separar por resumo do cliente e não sortear 10 por cento das linhas?",
        answer:
          "Por dois motivos. Sorteio de linha põe mensagens do mesmo cliente dos dois lados, e a nota sobe porque o modelo já viu aquele jeito de escrever. E o sorteio de hoje não se repete amanhã: quando chegar dado novo, alguém que estava na prova pode ir para o treino. O resumo do identificador decide sempre igual, em qualquer máquina, sem guardar lista. A fatia sai aproximada, o que não atrapalha.",
      },
      {
        question: "A pessoa pediu exclusão e os exemplos dela já foram treinados. O que fazer?",
        answer:
          "Tire do conjunto, feche versão nova e registre que o modelo atual foi feito com a anterior. O que acontece com ele é decisão com o jurídico, tomada antes do primeiro pedido: refazer já, refazer no próximo ciclo ou justificar por que não identifica ninguém. Por isso limpar antes de treinar vale tanto: exemplo sem dado pessoal reduz muito o problema. Sem a origem anotada, você nem saberia responder.",
      },
    ],
  }),

  defineTopic("ae-adaptador-do-treino-ao-ar", {
    summary:
      "Treinar um adaptador pequeno com receita que outra pessoa repete, compará-lo com o modelo base bem instruído, servi-lo sem abrir uma porta e já deixar marcado o dia em que ele vence.",
    why: "O treino em si virou a parte fácil: poucas linhas e algumas horas de placa. O que separa um experimento de um sistema é o resto. Conseguir repetir o resultado, provar que ele ganha de uma boa instrução, descobrir o que piorou onde ninguém olhou, publicar sem que qualquer um na rede troque o comportamento do modelo e saber que tudo depende de uma base com prazo de vida. Quem cuida dessas cinco coisas publica um adaptador com calma. Quem não cuida tem um arquivo que funcionou numa tarde.",
    subtopics: [
      {
        id: "ae-adaptador-do-treino-ao-ar--receita-curta",
        text: "Receita curta: `SFTTrainer`, do TRL, com um `LoraConfig`, do PEFT, sobre um modelo pequeno, de 0,6 bilhão de parâmetros, antes de gastar com o grande. A primeira rodada serve para provar o caminho inteiro, até a nota na bancada, não para dar resultado",
      },
      {
        id: "ae-adaptador-do-treino-ao-ar--o-que-registrar",
        text: "Registre tudo que muda o resultado: resumo do conjunto, commit da base, versão das bibliotecas, `seed`, `r`, `lora_alpha`, módulos e passos. A prova é outra pessoa rodar e chegar perto. Igual até a última casa, em GPU, nem sempre acontece, então diga a faixa",
      },
      {
        id: "ae-adaptador-do-treino-ao-ar--parar-pela-validacao",
        text: "Pare pela validação. A perda no treino desce sempre; a que importa é a dos exemplos separados, medida a cada tantos passos, com `EarlyStoppingCallback` e a melhor versão guardada. E a perda não é a sua métrica: confirme na bancada antes de comemorar",
      },
      {
        id: "ae-adaptador-do-treino-ao-ar--quatro-concorrentes",
        text: "Quatro concorrentes nos mesmos casos: base com instrução simples, base com a melhor instrução e exemplos, adaptador e um modelo maior, da API ou de um assistente gratuito com os casos colados. Vencer só o primeiro não prova nada",
      },
      {
        id: "ae-adaptador-do-treino-ao-ar--o-que-piorou-fora",
        text: "Procure o que piorou fora da tarefa: recusas, português de outra região, pergunta que não é da loja, formato de ferramenta. Separe 40 casos de coisas que já funcionavam e trate queda ali como defeito, porque o usuário não sabe para que você treinou",
      },
      {
        id: "ae-adaptador-do-treino-ao-ar--varios-sobre-uma-base",
        text: "Vários adaptadores dividem a mesma base na placa. No vLLM, `--enable-lora --lora-modules triagem-v3=/adaptadores/v3` e o campo `model` do pedido escolhe. Dê nome com versão e meça a mistura: adaptadores demais disputam vaga com `max_loras`",
      },
      {
        id: "ae-adaptador-do-treino-ao-ar--porta-de-troca",
        text: "Carregar adaptador com o servidor no ar é uma porta: com `VLLM_ALLOW_RUNTIME_LORA_UPDATING`, quem alcança `/adapters` troca o comportamento, e a chave da API não cobre essa rota. Em produção, deixe desligado e publique por reinício de uma cópia por vez",
      },
      {
        id: "ae-adaptador-do-treino-ao-ar--vence-com-a-base",
        text: "O adaptador só serve naquela base, naquela versão. Quando ela perde suporte ou ganha sucessora, ele vence junto. Escreva a validade no nome ou na ficha, guarde uma cópia da base e mantenha a receita pronta para repetir com a próxima, começando por perguntar se ainda precisa",
      },
    ],
    tools: [
      "TRL e PEFT, com um modelo aberto pequeno",
      "GPU por algumas horas, com teto de gasto, ou CPU para o ensaio",
      "Registro de treino em arquivo, no mesmo commit do código",
      "A bancada de avaliação, com os casos guardados e os de fora da tarefa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "TRL: `SFTTrainer`, do exemplo curto aos adaptadores",
        url: "https://huggingface.co/docs/trl/sft_trainer",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PEFT: referência do LoRA e de seus parâmetros",
        url: "https://huggingface.co/docs/peft/package_reference/lora",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "vLLM: servir adaptadores LoRA, com o aviso de segurança",
        url: "https://docs.vllm.ai/en/latest/features/lora/",
        free: true,
        lang: "en",
        note: "A carga em execução vem com alerta: só em ambiente isolado e confiável.",
      },
      {
        kind: "documentacao",
        title: "LoRA: o artigo que descreveu a técnica",
        url: "https://arxiv.org/abs/2106.09685",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Transformers: `EarlyStoppingCallback` e outros avisos do treino",
        url: "https://huggingface.co/docs/transformers/main_classes/callback",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA escreve o programa de treino em um minuto, com parâmetro que existia três versões atrás. Peça que ela trabalhe em cima da página atual da biblioteca, colada por você, e rode a receita no modelo mínimo antes de acreditar. O melhor uso é outro: criticar o seu relatório de comparação como quem quer reprovar.",
      prompt: `Você revisa a minha proposta de publicar um adaptador. Sua fama é a de reprovar a maioria.

Defeito que ele corrige e meta escrita antes: [cole]
Registro do treino: [conjunto e versão, base e commit, parâmetros, passos, semente]
Resultados nos casos guardados, com quantidade: base simples [ ], base com melhor instrução [ ], adaptador [ ], modelo grande [ ]
Resultados fora da tarefa, com quantidade: antes [ ], depois [ ]
Como será servido e quem consegue carregar ou trocar adaptador: [descreva]
Validade da base e plano para refazer: [descreva]

Escreva o parecer nesta ordem:
1. A comparação é justa? Procure concorrente fraco, casos vistos no treino, número pequeno demais e escolha da melhor entre várias rodadas.
2. O que piorou e quem vai sentir primeiro?
3. Outra pessoa repete este treino com o que está registrado? Aponte o que falta.
4. Por onde alguém trocaria o adaptador sem passar por revisão?
5. O que acontece no dia em que a base sair de linha?

Termine com uma de três palavras: PUBLICAR, REFAZER ou ABANDONAR, a razão em duas frases e a única medida que faria você mudar o parecer.`,
    },
    challenge:
      "Com os 300 exemplos do tópico anterior, treine um adaptador num modelo aberto pequeno e siga até o ar. Quem não tem GPU faz o ensaio em CPU com 50 exemplos e poucos passos, sabendo que o resultado será fraco. Repita o treino com outra semente. Entregue o registro completo, a curva de validação com o ponto de parada, a tabela dos quatro concorrentes, os 40 casos de fora da tarefa antes e depois, a prova de que ninguém carrega adaptador pela rede e a ficha com a data de vencimento e o parecer: publicar, refazer ou abandonar.",
    mastery: [
      "Entrega um treino que outra pessoa repete e diz a faixa de variação esperada.",
      "Compara o adaptador com a base bem instruída, nos mesmos casos guardados.",
      "Aponta pelo menos um comportamento que piorou e a decisão tomada sobre ele.",
      "Explica como o adaptador é publicado, quem pode trocá-lo e quando ele vence.",
    ],
    selfCheck: [
      {
        question: "O adaptador ganhou da base por 12 pontos. Está aprovado?",
        answer:
          "Depende de qual base. Se ela estava com uma instrução de uma linha, você mediu o quanto a instrução era ruim. Dê à base a melhor instrução e os exemplos na chamada, e repita. Olhe também quantos casos sustentam os 12 pontos, se eles ficaram fora do treino e o que caiu nos casos de fora da tarefa. Se ainda ganhar, falta comparar com o custo de servir e de manter.",
      },
      {
        question: "Duas sementes deram 81 e 86. Que número vai para o relatório?",
        answer:
          "Os dois, e de preferência uma terceira rodada. A diferença entre sementes é o tamanho da sorte neste treino: com 300 exemplos, ela costuma ser grande. Se o ganho sobre a base for de 4 pontos, está dentro do balanço e não prova melhora. Publicar a melhor das rodadas é legítimo desde que a escolha seja feita na validação e a nota final venha de casos que não participaram dela.",
      },
      {
        question: "Por que não atualizar o adaptador com o servidor rodando, se é mais rápido?",
        answer:
          "Porque quem alcança essa rota muda o que o modelo responde, sem revisão nem rastro, e a documentação do vLLM avisa que isso só cabe em ambiente isolado e confiável. Trocar por reinício, uma cópia por vez, custa minutos e passa pelo mesmo caminho de aprovação do resto. Se a rapidez for mesmo necessária, feche a rota no proxy, dê a uma única conta o direito de usá-la e registre cada carga.",
      },
    ],
  }),
];
