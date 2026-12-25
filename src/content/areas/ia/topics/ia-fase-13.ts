import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_13: Topic[] = [
  defineTopic("ia-gpu-e-desempenho", {
    summary:
      "Descobrir por que um modelo está lento antes de mexer nele: contar operações e bytes, comparar com o que a placa entrega e confirmar com um perfil qual é o gargalo.",
    why: "Quase toda otimização errada nasce de um palpite. A pessoa troca de placa quando o problema era o carregamento de dados, ou reescreve uma conta quando a GPU só estava esperando memória. Uma GPU tem dois limites principais: quantas operações faz por segundo e quantos bytes consegue buscar por segundo. Uma conta de papel diz qual dos dois pesa no seu caso, e o perfil confirma ou derruba a hipótese. Esse hábito vale para treinar, servir e escrever kernel, e os próximos tópicos dependem dele.",
    subtopics: [
      {
        id: "ia-gpu-e-desempenho--flops-e-bytes",
        text: "Conta de papel: FLOPs (operações de ponto flutuante) medem trabalho e FLOP/s mede velocidade; multiplicar uma matriz B×D por uma D×K custa 2·B·D·K FLOPs, e o tempo nunca é menor que o maior entre FLOPs ÷ pico e bytes ÷ largura de banda",
      },
      {
        id: "ia-gpu-e-desempenho--hierarquia-de-memoria",
        text: "Hierarquia de memória: registradores e memória compartilhada dentro de cada SM (o bloco de processamento da GPU NVIDIA), cache L2 comum a todos e a memória global da placa; quanto mais longe do cálculo, maior o espaço e menor a velocidade",
      },
      {
        id: "ia-gpu-e-desempenho--modelo-de-execucao",
        text: "Modelo de execução: a CPU lança um kernel (função que roda na GPU) sobre uma grade de blocos; cada bloco fica em um SM e executa em grupos de 32 threads, os warps, que perdem eficiência quando as threads seguem caminhos diferentes",
      },
      {
        id: "ia-gpu-e-desempenho--intensidade-e-roofline",
        text: "Intensidade aritmética e roofline: divida FLOPs por bytes movidos e compare com pico ÷ largura de banda da placa; abaixo desse ponto a memória limita, acima dele o cálculo limita, e a distância até o teto mostra quanto ainda dá para ganhar",
      },
      {
        id: "ia-gpu-e-desempenho--gargalo-fora-da-gpu",
        text: "Gargalo fora da placa: `DataLoader` com `num_workers=0` carrega dados no processo principal, e `.item()`, `.cpu()` ou um `if` sobre tensor da GPU obrigam a CPU a esperar; nenhum kernel mais rápido resolve isso",
      },
      {
        id: "ia-gpu-e-desempenho--medir-tempo-certo",
        text: "Medir tempo do jeito certo: as operações na GPU são assíncronas, então aqueça, chame `torch.cuda.synchronize()` antes de ler o relógio (ou use `torch.cuda.Event`), repita e informe mediana e variação",
      },
      {
        id: "ia-gpu-e-desempenho--perfil-em-camadas",
        text: "Perfil do geral para o detalhe: `torch.profiler` aponta a operação cara, o Nsight Systems mostra a linha do tempo de CPU e GPU com os buracos, e o Nsight Compute examina um kernel de cada vez",
      },
      {
        id: "ia-gpu-e-desempenho--metricas-que-enganam",
        text: "Métricas que enganam: a utilização do `nvidia-smi` só diz que havia algum kernel rodando, não quanto da placa ele usou; MFU (FLOP/s útil ÷ FLOP/s prometido) e as métricas de SM e de memória do DCGM respondem melhor",
      },
      {
        id: "ia-gpu-e-desempenho--memoria-alocada",
        text: "Memória alocada × reservada: o PyTorch guarda blocos em cache, e o `nvidia-smi` mostra essa reserva como uso; confira `max_memory_allocated()` e `memory_reserved()` e grave um retrato da memória antes de culpar um vazamento",
      },
    ],
    tools: [
      "`torch.profiler` para achar a operação cara",
      "NVIDIA Nsight Systems (`nsys`) para a linha do tempo",
      "NVIDIA Nsight Compute (`ncu`) para um kernel e o gráfico roofline",
      "NumPy e um cronômetro, para repetir o raciocínio na CPU",
      "Planilha ou script com a conta de FLOPs e bytes",
    ],
    resources: [
      {
        kind: "curso",
        title: "Stanford CS336: Language Modeling from Scratch",
        url: "https://cs336.stanford.edu/",
        free: true,
        lang: "en",
        note: "Aulas de contabilidade de recursos e de GPUs, com material aberto.",
      },
      {
        kind: "documentacao",
        title: "NVIDIA: modelo de programação CUDA",
        url: "https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch: receita do profiler",
        url: "https://docs.pytorch.org/tutorials/recipes/recipes/profiler_recipe.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch: semântica de CUDA (execução assíncrona e memória)",
        url: "https://docs.pytorch.org/docs/stable/notes/cuda.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NVIDIA Nsight Systems: guia do usuário",
        url: "https://docs.nvidia.com/nsight-systems/UserGuide/index.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Faça a conta de papel sozinho e escreva a hipótese antes de abrir o perfil. Depois use a IA para revisar a conta e sugerir o experimento que derrubaria a hipótese. Especificação de placa vem da ficha do fabricante, não da memória do modelo.",
      prompt:
        "Você é meu revisor de desempenho em GPU. Não proponha otimização antes de provar o gargalo.\n\nOperação ou trecho de código: [cole aqui]\nFormas e tipos dos tensores: [ex.: 4096×4096, bf16]\nPlaca: [nome]\nPico de FLOP/s no tipo usado e largura de banda da memória, copiados da ficha oficial: [valores]\nMinha conta: [FLOPs, bytes, intensidade e tempo mínimo estimado]\nMinha hipótese de gargalo: [cálculo, memória, dados ou sincronização]\nTempo medido e como medi: [valor, aquecimento, repetições, sincronização]\nTabela do profiler: [cole as 10 primeiras linhas]\n\nTarefas:\n1. Refaça a minha conta mostrando cada passo e aponte o primeiro erro.\n2. Compare o tempo mínimo com o medido e diga quanto falta explicar.\n3. Diga se a tabela apoia ou contraria a minha hipótese, citando as linhas.\n4. Proponha um único experimento barato que separe as duas explicações mais prováveis.\n5. Aponte falhas no meu método de medição.\n\nNão invente especificação de hardware. Se faltar número, escreva `conferir na ficha do fabricante`.\n\nPronto quando: a conta fecha com unidades, a hipótese está confirmada ou derrubada por uma linha do perfil e existe um próximo experimento definido.",
    },
    challenge:
      "Escolha duas operações: soma elemento a elemento e produto de matrizes. Para cada uma, calcule FLOPs, bytes e intensidade, e preveja qual será limitada pela memória. Depois meça em cinco tamanhos, com aquecimento e repetições. Sem GPU, faça na CPU com NumPy: a soma de vetores bem maiores que o cache estima a largura de banda, e o produto de matrizes estima o pico. Use o mesmo número de núcleos nas duas medidas: a soma do NumPy usa um só e o produto usa vários, então rode tudo com `OPENBLAS_NUM_THREADS=1` (o `np.show_config()` diz se o seu NumPy usa o OpenBLAS). Grave em um vetor já criado, com `np.add(a, b, out=c)`, e anote que a escrita pode custar uma leitura extra. Desenhe o seu roofline com esses dois números e marque as operações nele. Se alugar uma GPU, ela é paga: defina um teto de gasto antes e desligue a máquina ao terminar. Entregue o script, o gráfico, a sua largura de banda medida e a maior diferença entre previsão e medida, com a explicação.",
    mastery: [
      "Calcula FLOPs, bytes e tempo mínimo de uma operação antes de rodar.",
      "Diz se uma operação é limitada por memória ou por cálculo e mostra a conta.",
      "Mede tempo em GPU com aquecimento, sincronização e repetições.",
      "Lê um perfil e aponta a linha que confirma ou derruba a hipótese.",
      "Explica por que utilização alta no `nvidia-smi` não prova eficiência.",
    ],
    selfCheck: [
      {
        question:
          "Uma placa tem pico de 989 TFLOP/s em bf16 e 3,35 TB/s de memória. Somar dois vetores de 1 bilhão de elementos em bf16 é limitado por quê?",
        answer:
          "Pela memória, e de longe. São 1 bilhão de FLOPs e 6 GB movidos: dois vetores lidos e um escrito, a 2 bytes por elemento. Buscar os bytes leva no mínimo cerca de 1,8 milissegundo; as operações, no pico, levariam perto de 1 microssegundo. A intensidade é 1/6 de FLOP por byte, e essa placa só fica limitada por cálculo perto de 295. Mais FLOP/s não ajudaria em nada. O que ajuda é mover menos bytes, por exemplo juntando várias operações em um kernel só.",
      },
      {
        question:
          "Na mesma placa, por que o produto de duas matrizes 4096×4096 em bf16 se comporta ao contrário?",
        answer:
          "Porque o trabalho cresce com n³ e os dados com n². São cerca de 137 bilhões de FLOPs para 100 MB movidos, contando duas matrizes lidas e uma escrita. A intensidade fica perto de n/3, ou 1.365 FLOPs por byte, bem acima de 295. No limite, o cálculo leva 0,14 milissegundo e a memória, 0,03. Por isso produto de matriz grande é o caso em que a placa chega mais perto do pico, desde que os blocos sejam reaproveitados no cache.",
      },
      {
        question:
          "O `nvidia-smi` mostra 100% de utilização, mas o treino está lento. O que isso prova?",
        answer:
          "Só que havia ao menos um kernel rodando durante quase todo o período de amostragem. Um kernel minúsculo, que ocupa um pedaço da placa ou passa o tempo esperando memória, também marca 100%. Calcule a MFU: FLOPs do modelo por segundo divididos pelo pico no mesmo tipo numérico. Se ela for baixa, abra o perfil e procure muitos kernels curtos, espera por memória e buracos entre lançamentos.",
      },
    ],
  }),
  defineTopic("ia-kernels-de-gpu", {
    summary:
      "Ler um kernel existente, escrever os três casos que ensinam quase tudo (soma, redução e produto de matrizes em blocos), conferir contra uma referência e só então medir velocidade.",
    why: "Um kernel é a função que roda na GPU, repetida em paralelo sobre pedaços dos dados. A maioria das pessoas nunca vai precisar escrever um, porque as bibliotecas prontas são muito boas. Saber ler muda o resultado mesmo assim: você entende por que juntar operações acelera, por que um tamanho de bloco derruba a velocidade e onde procurar quando o número sai errado. E kernel errado raramente quebra. Ele devolve um valor parecido, que passa despercebido até estragar um treino.",
    subtopics: [
      {
        id: "ia-kernels-de-gpu--quando-escrever",
        text: "Quando escrever: tente antes a operação pronta do PyTorch, o `torch.compile` (que junta operações e gera kernels) e as rotinas do cuBLAS; kernel próprio se justifica quando o perfil mostra um gargalo que nenhum deles cobre",
      },
      {
        id: "ia-kernels-de-gpu--ler-cuda",
        text: "Ler um kernel CUDA: ache o índice global (`threadIdx.x + blockIdx.x * blockDim.x`), o teste que impede passar do fim do vetor, o que cada thread lê e escreve e o tamanho da grade no lançamento",
      },
      {
        id: "ia-kernels-de-gpu--modelo-do-triton",
        text: "Triton pensa em blocos, não em threads: `tl.program_id` diz qual é o bloco, `tl.arange` gera os deslocamentos, a máscara protege a última fatia incompleta e `tl.load` e `tl.store` movem o bloco inteiro",
      },
      {
        id: "ia-kernels-de-gpu--reducao-e-fusao",
        text: "Redução e fusão: `tl.sum` e `tl.max` reduzem dentro do bloco, e uma linha maior que ele pede acumulador e laço; um softmax em um kernel só evita gravar e reler na memória global cada resultado intermediário",
      },
      {
        id: "ia-kernels-de-gpu--matmul-em-blocos",
        text: "Produto de matrizes em blocos: cada instância calcula um ladrilho da saída, percorre a dimensão interna somando `tl.dot` em um acumulador fp32 e só converte no fim; a ordem dos ladrilhos muda o reaproveitamento do cache L2",
      },
      {
        id: "ia-kernels-de-gpu--acesso-e-sincronizacao",
        text: "Acesso e sincronização: endereços vizinhos no mesmo warp viram poucas transações de 32 bytes, e saltos grandes desperdiçam banda; blocos rodam em qualquer ordem, e `__syncthreads()` só sincroniza threads do mesmo bloco",
      },
      {
        id: "ia-kernels-de-gpu--conferir-com-referencia",
        text: "Conferir contra referência: compare com o PyTorch em fp32 ou fp64, em tamanhos que não dividem o bloco, com zeros, valores enormes e `NaN`; a tolerância sai do tipo numérico e do número de somas, e fica escrita no teste",
      },
      {
        id: "ia-kernels-de-gpu--medir-e-ajustar",
        text: "Medir e ajustar: `triton.testing.do_bench` para tempo, `triton.autotune` para experimentar tamanhos de bloco e comparação com a operação pronta em vários tamanhos; a primeira chamada inclui compilação e não conta",
      },
    ],
    tools: [
      "Triton para escrever kernels em Python",
      "CUDA e Numba (`@cuda.jit`) para ver o nível de thread",
      "`TRITON_INTERPRET=1` para simular o kernel na CPU",
      "`compute-sanitizer` para corrida de dados e acesso inválido",
      "`pytest` com `torch.allclose` para a conferência",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Triton: tutorial de soma de vetores",
        url: "https://triton-lang.org/main/getting-started/tutorials/01-vector-add.html",
        free: true,
        lang: "en",
        note: "Siga com os tutoriais de softmax fundido e de produto de matrizes, no mesmo menu.",
      },
      {
        kind: "documentacao",
        title: "Triton: produto de matrizes",
        url: "https://triton-lang.org/main/getting-started/tutorials/03-matrix-multiplication.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Triton: depuração e modo interpretador",
        url: "https://triton-lang.org/main/programming-guide/chapter-3/debugging.html",
        free: true,
        lang: "en",
        note: "Mostra como rodar o kernel na CPU e quais são as limitações.",
      },
      {
        kind: "documentacao",
        title: "NVIDIA: escrever kernels CUDA",
        url: "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch: `torch.allclose`",
        url: "https://docs.pytorch.org/docs/stable/generated/torch.allclose.html",
        free: true,
        lang: "en",
        note: "Veja a fórmula: a tolerância relativa e a absoluta são somadas.",
      },
    ],
    ai: {
      strategy:
        "Escreva a primeira versão do kernel à mão e peça à IA uma revisão linha a linha. Quando ela escrever o kernel, você escreve o teste, sem mostrar a ela os casos difíceis. Código de kernel gerado compila e erra em silêncio na borda: quem decide é a comparação com a referência.",
      prompt:
        "Revise um kernel de GPU como quem procura erro silencioso. Não reescreva tudo: aponte, explique e proponha a menor correção.\n\nLinguagem: [Triton ou CUDA]\nO que o kernel deve calcular, em uma fórmula: [fórmula]\nCódigo do kernel e do lançamento: [cole aqui]\nFormas, tipos e passos (strides) dos tensores: [liste]\nImplementação de referência: [função e tipo numérico]\nTolerância que escolhi e o motivo: [valor e motivo]\nCasos que já testei: [liste]\n\nTarefas:\n1. Explique o que um bloco faz com um exemplo pequeno, com índices reais.\n2. Verifique borda: tamanho que não divide o bloco, máscara em cada leitura e escrita, vetor de um elemento.\n3. Verifique precisão: onde acumula, em que tipo e onde converte.\n4. Procure dependência entre blocos e corrida de dados.\n5. Diga se a tolerância é justificável ou se esconde um erro. Mostre a conta.\n6. Liste cinco entradas de teste que eu não cobri, da mais provável de falhar para a menos.\n\nSe citar função da linguagem, diga em que página da documentação eu confirmo. Não estime ganho de velocidade.\n\nPronto quando: cada leitura e escrita do kernel foi conferida quanto a limite, e a tolerância tem uma justificativa numérica.",
    },
    challenge:
      "Escreva em Triton três kernels: soma de vetores, softmax por linha e produto de matrizes em blocos. Para cada um, monte testes com tamanhos que não dividem o bloco, valores extremos e tolerância justificada em uma frase. Sem GPU, rode com `TRITON_INTERPRET=1`, que simula o kernel na CPU, e troque a medida de velocidade pela contagem de bytes lidos e escritos na versão fundida e na ingênua. Com GPU, meça depois de aquecer e compare com a operação do PyTorch em cinco tamanhos. GPU alugada é paga: defina o teto e desligue ao terminar. Estrague de propósito a máscara de um kernel e prove que o teste pega. Na soma, comparar com a referência não basta: sem máscara, os valores válidos saem certos e só a memória vizinha é estragada. Aloque a saída maior que o necessário, preencha a sobra com um valor sentinela e confira que ela não mudou; dê folga também às entradas, para a leitura indevida não derrubar o programa. Entregue o repositório, a tabela de erro máximo por kernel e o número que você mediu: tempo ou bytes.",
    mastery: [
      "Lê um kernel desconhecido e descreve o que cada bloco lê, calcula e grava.",
      "Escreve soma, redução e produto de matrizes em blocos com tratamento de borda.",
      "Justifica a tolerância pelo tipo numérico e pelo número de operações acumuladas.",
      "Mede com aquecimento e sincronização e compara com a operação pronta.",
      "Decide, com um perfil na mão, se vale a pena escrever um kernel próprio.",
    ],
    selfCheck: [
      {
        question:
          "O teste usa `atol=1e-2` e passa. Quando essa tolerância é aceitável e quando esconde um erro?",
        answer:
          "Depende da escala dos valores e do tipo. O tutorial de produto de matrizes do Triton usa esse valor para matrizes 512×512 em fp16, em que cada saída soma 512 produtos e as entradas ficam entre -0,5 e 0,5. Se as suas saídas ficam perto de 0,001, a mesma tolerância aceitaria uma matriz de zeros. Compare com a referência em precisão maior, olhe o erro relativo e teste a sensibilidade: introduza um erro de propósito e veja se o teste falha.",
      },
      {
        question: "Por que um softmax em um kernel só pode ganhar de cinco operações separadas?",
        answer:
          "Porque cada operação separada lê da memória global e grava o resultado para a próxima reler. Essas operações são simples, com poucos FLOPs por byte, então quem manda no tempo é a memória. O kernel fundido carrega a linha uma vez, faz máximo, exponencial, soma e divisão nos registradores e grava uma vez. A conta de FLOPs é quase a mesma; a de bytes cai bastante. O `torch.compile` faz esse tipo de fusão sozinho em muitos casos, por isso ele é a primeira tentativa.",
      },
      {
        question:
          "O kernel acerta com 1.024 elementos e erra com 1.000. O bloco tem 256. Onde olhar primeiro?",
        answer:
          "Na borda. Mil elementos ocupam quatro blocos, e o último só tem 232 válidos. Verifique se a grade foi arredondada para cima e se a máscara aparece em todas as leituras e na escrita. Sem máscara, o bloco lê ou grava memória vizinha, e o sintoma muda a cada execução. Em redução, confira também o valor posto nas posições mascaradas: zero serve para soma, mas estraga um máximo de números negativos, que precisa de menos infinito.",
      },
    ],
  }),
  defineTopic("ia-treino-distribuido", {
    summary:
      "Dividir o treino entre várias GPUs sabendo o que está sendo dividido (dados, estado, tensores ou camadas), quanto custa a comunicação e como voltar quando uma máquina cai no meio.",
    why: "Treinar em mais de uma GPU resolve dois problemas diferentes: o modelo não cabe, ou cabe e demora demais. Cada um pede uma divisão diferente, e escolher a errada paga comunicação sem ganhar nada. O treino grande também falha: placa com defeito, rede instável, processo travado sem mensagem. Quem só testou o caminho feliz descobre isso com dias de trabalho perdidos. A boa notícia é que a lógica pode ser estudada com quatro processos na CPU do seu computador.",
    subtopics: [
      {
        id: "ia-treino-distribuido--conta-de-memoria-do-treino",
        text: "Conta de memória do treino: com Adam em precisão mista são 16 a 18 bytes por parâmetro: 6 dos pesos em duas cópias (16 e 32 bits), 8 dos dois estados do Adam e o gradiente, com 2 em 16 bits, como no artigo do ZeRO, ou 4 em 32 bits; 7,5 bilhões de parâmetros pedem de 120 a 135 GB antes das ativações",
      },
      {
        id: "ia-treino-distribuido--operacoes-coletivas",
        text: "Operações coletivas: all-reduce soma algo de todos e devolve a todos, all-gather junta os pedaços, reduce-scatter soma e reparte; um all-reduce equivale a reduce-scatter seguido de all-gather",
      },
      {
        id: "ia-treino-distribuido--ddp",
        text: "Paralelismo de dados com DDP: cada processo tem o modelo inteiro e um pedaço do lote, e os gradientes são trocados em grupos enquanto a volta acontece; acelera, mas não ajuda se o modelo não cabe em uma placa",
      },
      {
        id: "ia-treino-distribuido--zero-e-fsdp2",
        text: "ZeRO e FSDP2: repartem estado do otimizador, gradientes e parâmetros, e juntam cada camada só na hora de usar; com `fully_shard`, aplique às camadas e depois à raiz, e crie o otimizador só depois disso",
      },
      {
        id: "ia-treino-distribuido--tensor-e-pipeline",
        text: "Paralelismo de tensor e de pipeline: o primeiro corta as matrizes e conversa em toda camada, por isso fica nas placas ligadas pela rede mais rápida; o segundo corta por camadas e deixa placas ociosas numa bolha de (p − 1)/m do tempo ideal, com p estágios e m microlotes",
      },
      {
        id: "ia-treino-distribuido--recalcular-ativacoes",
        text: "Recalcular ativações (checkpointing de ativação): guardar só algumas e refazer o resto na volta troca memória por tempo; não confunda com o checkpoint em disco, que serve para retomar o treino",
      },
      {
        id: "ia-treino-distribuido--falha-e-retomada",
        text: "Falha e retomada: quando um processo cai, o `torchrun` encerra todos e sai; só recomeça sozinho com `--max-restarts`, que por padrão é zero. Salve modelo, otimizador, passo, posição nos dados e geradores aleatórios; o checkpoint distribuído carrega em outro número de GPUs",
      },
      {
        id: "ia-treino-distribuido--travamento-e-escala",
        text: "Travamento e eficiência: um processo que pula uma operação coletiva deixa os outros esperando em silêncio até estourar o tempo limite, que por padrão é de minutos; no `gloo`, `monitored_barrier()` diz quem faltou, e o Flight Recorder registra as operações de cada um. Meça vazão com 1, 2 e 4 processos antes de pedir mais placas",
      },
    ],
    tools: [
      "`torch.distributed` com `gloo` (CPU) ou `nccl` (GPU)",
      "DDP e FSDP2 (`fully_shard`) do PyTorch",
      "`torchrun` para lançar os processos e, com `--max-restarts`, reiniciá-los",
      "`torch.distributed.checkpoint` para salvar e retomar",
      "Planilha de memória por processo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PyTorch: visão geral de treino distribuído",
        url: "https://docs.pytorch.org/tutorials/beginner/dist_overview.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch: tutorial de FSDP2",
        url: "https://docs.pytorch.org/tutorials/intermediate/FSDP_tutorial.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch: checkpoint distribuído",
        url: "https://docs.pytorch.org/docs/stable/distributed/checkpoint.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ZeRO: otimizações de memória (artigo original)",
        url: "https://arxiv.org/abs/1910.02054",
        free: true,
        lang: "en",
        note: "A conta de 16 bytes por parâmetro, com gradiente em 16 bits, e os três estágios vêm daqui.",
      },
      {
        kind: "documentacao",
        title: "Megatron-LM: treino em larga escala em cluster de GPUs",
        url: "https://arxiv.org/abs/2104.04473",
        free: true,
        lang: "en",
        note: "Combina dados, tensores e pipeline e mostra a conta da bolha.",
      },
    ],
    ai: {
      strategy:
        "Desenhe no papel o que cada processo guarda e o que ele envia, e só depois peça código. A IA costuma misturar a API antiga do FSDP com a nova: exija o nome da página da documentação para cada chamada. O teste que vale é o resultado com quatro processos bater com o de um.",
      prompt:
        'Ajude a planejar um treino distribuído. Primeiro o desenho e a conta, depois o código.\n\nModelo: [parâmetros, camadas, dimensão, comprimento da sequência]\nLote global desejado: [valor]\nMáquinas: [quantidade de GPUs, memória de cada uma, ligação entre elas, ou `CPU com gloo`]\nOtimizador e precisão: [ex.: AdamW, bf16 com pesos em fp32]\nProblema real: [não cabe ou demora demais, com o número medido]\nVersão do PyTorch instalada: [saída de `python -c "import torch; print(torch.__version__)"`]\n\nTarefas:\n1. Faça a conta de memória por processo: pesos, gradientes, estado do otimizador e ativações, com a fórmula.\n2. Compare dados, FSDP2, tensores e pipeline para este caso. Diga o que cada um divide, o que comunica por passo e quando não serve.\n3. Recomende a opção mais simples que resolve e diga o que me faria mudar.\n4. Escreva o plano de prova: mesmo resultado com 1 e 4 processos, tolerância e semente.\n5. Escreva o plano de falha: matar um processo no meio, retomar e comparar a curva de perda.\n\nPara cada API do PyTorch, cite a página da documentação oficial e marque `confirmar` se não tiver certeza de que existe na minha versão.\n\nPronto quando: a conta de memória mostra cada parcela, a escolha é a mais simples que resolve o problema medido e há um teste de falha descrito passo a passo.',
    },
    challenge:
      "Treine um modelo pequeno com um processo e depois com quatro, usando `torchrun` e o backend `gloo` na CPU, sem GPU. Implemente primeiro a troca de gradientes à mão, com all-reduce e média, e compare os pesos finais com os do treino de um processo no mesmo lote global. Depois troque pela versão com DDP. No meio do treino, mate um processo: o `torchrun` encerra os outros e sai com erro. Rode o mesmo comando de novo, confirme que ele retoma do último checkpoint e sobreponha as curvas de perda. O reinício automático com `--max-restarts=1` é um extra: com `gloo`, os processos podem travar ao recomeçar, um defeito relatado na issue 201560 do PyTorch, que também mostra o contorno, `TORCH_DISABLE_SHARE_RDZV_TCP_STORE=1`. Fixe `OMP_NUM_THREADS=1` em todas as medições de vazão: com mais de um processo o `torchrun` já faz isso, mas com um só o PyTorch usa vários núcleos e a comparação fica injusta. A eficiência é a vazão com N processos dividida por N vezes a vazão com um. Se usar GPUs alugadas, elas são pagas: defina o teto, programe o desligamento e confirme que a máquina parou. Entregue o código, a maior diferença entre os pesos, a vazão com 1, 2 e 4 processos, a eficiência calculada e quantos passos foram perdidos na falha.",
    mastery: [
      "Faz a conta de memória por processo antes de escolher a estratégia.",
      "Explica o que dados, FSDP2, tensor e pipeline dividem e o que cada um comunica.",
      "Prova que o treino com vários processos dá o mesmo resultado que com um.",
      "Retoma um treino interrompido sem repetir nem pular dados.",
      "Calcula a eficiência ao escalar e aponta quem a derruba.",
    ],
    selfCheck: [
      {
        question:
          "Um modelo de 7,5 bilhões de parâmetros com Adam não cabe em uma GPU. Usar DDP em oito GPUs resolve?",
        answer:
          "Não. O DDP copia o modelo inteiro, os gradientes e o estado do otimizador em cada placa: pela conta do ZeRO, com gradiente em 16 bits, 120 GB em cada uma, sem contar ativações. Ele só divide o lote. Para caber é preciso dividir o estado. Com FSDP2 ou ZeRO repartindo tudo entre oito placas, seriam cerca de 15 GB por placa, mais as ativações e a camada que está sendo usada no momento. O preço é comunicação extra em cada passo.",
      },
      {
        question:
          "O treino parou de avançar sem mensagem de erro, e nenhum processo caiu. O que suspeitar?",
        answer:
          "De um processo que não entrou em uma operação coletiva que os outros já chamaram. Acontece com um `if` que só vale em um processo, um lote a menos em um deles ou uma exceção engolida. Os demais esperam em silêncio até o tempo limite, que por padrão é de 10 minutos no NCCL e de 30 nos outros. Compare em que ponto do código cada processo está e use o Flight Recorder do PyTorch para ver a última operação de cada um. Para prevenir, faça todos passarem pela mesma sequência de chamadas e garanta o mesmo número de lotes.",
      },
      {
        question:
          "Pipeline com 4 estágios: qual é a bolha com 4 e com 16 microlotes, e por que não usar mil?",
        answer:
          "A bolha é (p − 1)/m do tempo ideal, com p estágios e m microlotes. Com 4 estágios e 4 microlotes dá 3/4, um desperdício enorme; com 16, dá 3/16. Mais microlotes diluem a espera, mas o lote global tem tamanho limitado, e microlotes minúsculos usam mal a placa, porque o produto de matrizes perde intensidade. O ponto bom sai de medição. O Megatron-LM também descreve estágios intercalados, que reduzem a bolha em troca de mais comunicação.",
      },
    ],
  }),
  defineTopic("ia-quantizacao", {
    summary:
      "Entender o que a quantização faz com os números, escolher formato e método pelo que vai rodar na sua máquina e medir a perda com três réguas: distribuição, perplexidade e a sua tarefa.",
    why: "Guardar pesos com menos bits é o jeito mais direto de fazer um modelo caber e ler menos memória por token. O risco é tratar isso como botão de tamanho. Dois arquivos com o mesmo rótulo de quatro bits podem ter sido feitos por métodos diferentes, com perdas diferentes. Uma conversa simpática não mostra o estrago, que costuma aparecer em números, código e idiomas menos presentes na calibração. Aqui você aprende a ler o formato, prever o tamanho e provar quanto perdeu.",
    subtopics: [
      {
        id: "ia-quantizacao--bits-por-peso",
        text: "Bits efetivos por peso: tamanho ≈ parâmetros × bits ÷ 8, mas o rótulo engana, porque escalas e tensores mantidos em mais bits também ocupam espaço; no Llama 3.1 8B, o README do `llama.cpp` mede 4,89 bits para `Q4_K_M` e 8,5 para `Q8_0`",
      },
      {
        id: "ia-quantizacao--escala-e-zero",
        text: "Quantização afim: divida pela escala, some o ponto zero e arredonde; o erro de arredondamento vai até meia escala, então um único valor extremo no grupo aumenta a escala e piora todos os vizinhos",
      },
      {
        id: "ia-quantizacao--granularidade",
        text: "Granularidade: uma escala por tensor, por canal ou por grupo de pesos (por exemplo, 32); grupos menores seguem melhor os valores e cobram mais espaço para guardar as escalas",
      },
      {
        id: "ia-quantizacao--formatos-numericos",
        text: "Formatos numéricos: bf16 tem a faixa do fp32 com menos resolução, e o fp16, comparado ao bf16, tem mais resolução e faixa bem menor; em 8 bits de ponto flutuante, E4M3 vai até 448 e serve para pesos e ativações, e E5M2 vai até 57.344 e foi proposto para gradientes",
      },
      {
        id: "ia-quantizacao--pesos-ativacoes-e-cache",
        text: "O que está quantizado: W4A16 significa pesos em 4 bits e ativações em 16, W8A8 significa os dois em 8, e o cache KV é uma terceira escolha; ativações têm valores atípicos, por isso são mais difíceis que pesos",
      },
      {
        id: "ia-quantizacao--metodos-com-calibracao",
        text: "Métodos com calibração: o GPTQ corrige os pesos restantes usando informação de segunda ordem, o AWQ protege os canais que as ativações mostram ser importantes e o SmoothQuant passa a dificuldade das ativações para os pesos",
      },
      {
        id: "ia-quantizacao--depois-ou-durante-o-treino",
        text: "Depois ou durante o treino: PTQ quantiza o modelo pronto, QAT treina simulando o arredondamento, e QLoRA mantém a base em 4 bits só para ajustar um adaptador; comece pelo PTQ e suba se a perda medida não servir",
      },
      {
        id: "ia-quantizacao--ferramentas-e-compatibilidade",
        text: "Ferramenta e compatibilidade: GGUF é o arquivo de modelo do `llama.cpp`, e o LLM Compressor grava para o vLLM; confira se a sua placa tem kernel para o formato, porque arquivo menor sem kernel rápido economiza memória e pode não acelerar",
      },
      {
        id: "ia-quantizacao--medir-a-perda",
        text: "Medir a perda em três níveis: divergência KL contra o modelo original (zero quer dizer igual), perplexidade no mesmo texto e acerto na sua tarefa, com casos separados de português, números, código e contexto longo",
      },
    ],
    tools: [
      "`llama.cpp`: `llama-quantize`, `llama-imatrix`, `llama-perplexity` e `llama-bench`",
      "LLM Compressor para gerar modelos para o vLLM",
      "`torchao.quantization` para experimentar dentro do PyTorch",
      "NumPy, para escrever a quantização afim à mão",
      "A sua suíte de evals, com os mesmos casos em todas as versões",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "llama.cpp: ferramenta de quantização",
        url: "https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md",
        free: true,
        lang: "en",
        note: "Tem a tabela de bits por peso e velocidade por formato.",
      },
      {
        kind: "documentacao",
        title: "llama.cpp: perplexidade e divergência KL",
        url: "https://github.com/ggml-org/llama.cpp/blob/master/tools/perplexity/README.md",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "vLLM: formatos de quantização e hardware compatível",
        url: "https://docs.vllm.ai/en/latest/features/quantization/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GPTQ (artigo original)",
        url: "https://arxiv.org/abs/2210.17323",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWQ (artigo original)",
        url: "https://arxiv.org/abs/2306.00978",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para montar o plano de medição e escrever o script que compara as versões. Não peça qual quantização é a melhor: a resposta depende da sua placa, da versão da ferramenta e da sua tarefa. Nome de formato e de flag só entra depois de conferido no README da versão instalada.",
      prompt:
        "Monte comigo um experimento de quantização que dê para defender numa revisão.\n\nModelo e licença: [nome, parâmetros, formato original]\nMáquina que vai servir: [placa e memória, ou CPU]\nFerramenta e versão instalada: [ex.: commit do llama.cpp ou versão do vLLM]\nVersões que quero comparar: [liste os formatos]\nTarefa real e métrica: [descrição e como medir acerto]\nCasos de teste: [quantidade por grupo: português, números, código, texto longo]\nPerda máxima aceitável, definida antes: [valor por grupo]\n\nTarefas:\n1. Estime o tamanho de cada versão com parâmetros × bits efetivos ÷ 8 e diga o que pode desviar da conta.\n2. Escreva o protocolo: mesmos textos, mesma amostragem, mesma semente, ordem das execuções e o que registrar da máquina.\n3. Separe três medidas: divergência contra o original, perplexidade e acerto na tarefa. Explique o que cada uma não enxerga.\n4. Diga como escolher o texto de calibração sem usar os meus casos de teste.\n5. Escreva a tabela final vazia e a regra de decisão.\n\nNão invente resultado nem flag. Marque `conferir no README` quando não tiver certeza.\n\nPronto quando: a regra de decisão foi escrita antes dos resultados, cada grupo de casos tem limite próprio e outra pessoa consegue repetir o experimento.",
    },
    challenge:
      "Em duas partes, sem precisar de GPU. Primeiro, escreva em NumPy a quantização afim de uma matriz em 8 e 4 bits, por tensor, por canal e por grupo de 32. Meça o erro médio de cada uma, depois multiplique um único valor por 100 e meça de novo. Segundo, pegue um modelo pequeno em GGUF de precisão alta, gere duas versões com `llama-quantize` a partir dele, nunca de um arquivo já quantizado, e compare tamanho, tokens por segundo no `llama-bench`, perplexidade, divergência KL e acerto em 40 casos seus. O arquivo de referência da divergência pode ocupar muitos gigabytes: use um texto curto e confira o espaço em disco. Entregue os comandos, a tabela com os bits efetivos calculados por você, o pior grupo de casos e a decisão.",
    mastery: [
      "Prevê o tamanho do arquivo pelos bits efetivos e explica a diferença para o rótulo.",
      "Mostra com números como um valor extremo estraga a escala do grupo.",
      "Diferencia GPTQ, AWQ e SmoothQuant pelo problema que cada um ataca.",
      "Mede a perda por grupo de casos, com o limite definido antes.",
      "Confere se a placa tem kernel para o formato antes de prometer velocidade.",
    ],
    selfCheck: [
      {
        question:
          "Duas versões do modelo têm perplexidade quase igual. Dá para dizer que são equivalentes?",
        answer:
          "Não. A perplexidade é uma média sobre um texto e pode esconder perdas concentradas, que se compensam ou somem no meio de tokens fáceis. A divergência KL contra o original é mais sensível, porque compara a distribuição inteira a cada token. Nenhuma das duas diz se a sua extração de datas continua certa. Rode a tarefa real, separada por grupo de casos, e olhe os erros novos um a um. Perplexidade também não serve para comparar modelos diferentes, sobretudo com tokenizadores diferentes.",
      },
      {
        question:
          "Por que quantizar um arquivo que já está em 4 bits para outro formato é má ideia?",
        answer:
          "Porque a informação perdida no primeiro arredondamento não volta, e o segundo arredonda valores que já estão errados. As escalas novas são calculadas sobre os degraus da versão anterior, não sobre os pesos reais. O `llama-quantize` exige uma opção explícita para permitir isso e avisa que a qualidade pode cair muito. Parta sempre do original em 16 ou 32 bits e guarde qual arquivo deu origem a cada versão.",
      },
      {
        question:
          "O modelo em 4 bits cabe com folga, mas gera na mesma velocidade que o de 8. Como investigar?",
        answer:
          "Na geração, um token por vez, o tempo costuma ser dominado por ler os pesos da memória, então menos bytes deveriam ajudar. Se não ajudou, veja se há kernel otimizado para esse formato na sua placa ou se a ferramenta caiu em um caminho genérico. Confira se todas as camadas ficaram na GPU, se o limite passou a ser a amostragem ou a CPU e se a medida teve aquecimento e repetição. Separe leitura do prompt e geração: a primeira depende mais de cálculo e pode nem mudar.",
      },
    ],
  }),
  defineTopic("ia-inferencia-em-larga-escala", {
    summary:
      "Servir um modelo para muita gente ao mesmo tempo: calcular quantas conversas cabem na memória, entender como o servidor monta os lotes e ajustar por metas de latência, com teste de carga honesto.",
    why: "Um modelo que responde rápido para você pode travar com cinquenta pessoas, e o motivo quase nunca é o modelo. Cada conversa ocupa memória que cresce a cada token, e o servidor precisa decidir quem entra no lote, quem espera e quem perde o lugar. Vazão alta e resposta rápida puxam para lados opostos. Sem a conta da memória e sem metas escritas, o ajuste vira tentativa e erro numa máquina cara. Com elas, você sabe qual opção mexer e quando a resposta é mais uma placa.",
    subtopics: [
      {
        id: "ia-inferencia-em-larga-escala--prefill-e-geracao",
        text: "Duas fases com gargalos diferentes: o prefill lê o prompt inteiro de uma vez e tende a ser limitado por cálculo; a geração produz um token por passo, relê os pesos e o cache e tende a ser limitada por memória",
      },
      {
        id: "ia-inferencia-em-larga-escala--conta-do-cache-kv",
        text: "Conta do cache KV: tokens × camadas × pares KV × dimensão de cada um × 2 (chave e valor) × bytes por número; no OPT-13B, o artigo do PagedAttention chega a 800 KB por token, e é isso que limita quantas conversas cabem. Modelos com MLA, como os DeepSeek, comprimem o cache e pedem outra conta",
      },
      {
        id: "ia-inferencia-em-larga-escala--metricas-de-latencia",
        text: "Métricas de latência: TTFT é o tempo até o primeiro token, ITL é o intervalo entre tokens e TPOT é a média por token depois do primeiro; olhe p95 e p99, e conte como vazão útil só o que cumpriu a meta",
      },
      {
        id: "ia-inferencia-em-larga-escala--lote-continuo",
        text: "Lote contínuo: em vez de esperar a resposta mais longa do lote terminar, o servidor decide a cada passo quem sai e quem entra; é o que mantém a placa ocupada quando as respostas têm tamanhos diferentes",
      },
      {
        id: "ia-inferencia-em-larga-escala--paginas-prefixo-e-preempcao",
        text: "Páginas, prefixo e preempção: o PagedAttention guarda o cache em blocos não contíguos, e prompts com o mesmo começo compartilham blocos; quando falta espaço, o servidor expulsa uma conversa e recalcula depois, com pico de latência",
      },
      {
        id: "ia-inferencia-em-larga-escala--prefill-em-pedacos",
        text: "Prefill em pedaços ou separado: um prompt enorme trava a geração dos outros, então o servidor o divide entre os passos; outra saída é pôr as duas fases em GPUs diferentes, pagando a transferência do cache",
      },
      {
        id: "ia-inferencia-em-larga-escala--decodificacao-especulativa",
        text: "Decodificação especulativa: um modelo menor propõe tokens e o grande confere vários de uma vez, mantendo em teoria a mesma distribuição; o ganho depende da taxa de aceitação e encolhe com a placa já cheia",
      },
      {
        id: "ia-inferencia-em-larga-escala--teste-de-carga",
        text: "Teste de carga: use tamanhos de entrada e saída do seu uso real, aumente a taxa de chegada até a meta quebrar e troque a semente entre rodadas, porque repetir prompts aproveita o cache de prefixo e infla o resultado",
      },
    ],
    tools: [
      "vLLM (`vllm serve` e `vllm bench serve`)",
      "SGLang, para comparar em cargas com muito prefixo repetido",
      "`llama-server` e `llama-batched-bench` para testar sem GPU grande",
      "Prometheus ou similar para as métricas do servidor",
      "Planilha da memória: pesos, cache KV e folga",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "vLLM: otimização e ajuste",
        url: "https://docs.vllm.ai/en/latest/configuration/optimization/",
        free: true,
        lang: "en",
        note: "Explica preempção e prefill em pedaços, com as opções de cada um.",
      },
      {
        kind: "documentacao",
        title: "vLLM: ferramenta de benchmark",
        url: "https://docs.vllm.ai/en/latest/benchmarking/cli/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PagedAttention e vLLM (artigo original)",
        url: "https://arxiv.org/abs/2309.06180",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Decodificação especulativa (artigo original)",
        url: "https://arxiv.org/abs/2211.17192",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SGLang: repositório oficial",
        url: "https://github.com/sgl-project/sglang",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva as metas de latência e faça a conta de memória antes de abrir a lista de opções do servidor. Use a IA para interpretar métricas coladas e propor uma mudança por vez. Valor padrão de opção muda entre versões: confira com `--help` na versão instalada.",
      prompt:
        "Ajude a ajustar um servidor de modelo de linguagem com base em medidas. Uma mudança por vez.\n\nModelo: [parâmetros, camadas, tipo de atenção, pares KV, dimensão por par, precisão dos pesos; se for MLA, `kv_lora_rank` e `qk_rope_head_dim`]\nGPU e memória: [placa, quantidade, memória]\nServidor e versão: [ex.: vLLM, saída de `pip show vllm`]\nComando atual: [cole aqui, sem chaves nem segredos]\nCarga real: [requisições por segundo, tokens de entrada e de saída em p50 e p95, quanto do prompt se repete]\nMetas: [TTFT p95 e tempo por token p95]\nMétricas medidas: [TTFT, ITL, vazão, uso do cache KV, fila e preempções]\n\nTarefas:\n1. Calcule o cache KV por token e por conversa e diga quantas conversas cabem, com a fórmula e a folga.\n2. Diga qual é o limite agora: memória, cálculo no prefill, banda na geração ou fila. Cite a métrica que sustenta.\n3. Proponha a próxima mudança, uma só, com o efeito esperado em cada métrica e o que pode piorar.\n4. Diga que resultado me faria desfazer a mudança.\n5. Aponte falhas no meu teste de carga: cache de prefixo, aquecimento, poucos pedidos, tamanhos irreais.\n\nNão cite valor padrão de opção de memória: peça para eu conferir no `--help`.\n\nPronto quando: a conta de memória fecha com o uso observado e existe uma única mudança proposta com critério de sucesso e de volta.",
    },
    challenge:
      "Preveja e depois meça quantas conversas simultâneas um servidor aguenta. Calcule o cache KV por token do modelo escolhido, com a fórmula do tipo de atenção dele, e o máximo teórico de conversas para o seu tamanho de contexto. Com GPU, suba o vLLM e rode `vllm bench serve` com `--metric-percentiles 95,99` e taxas crescentes até a meta de TTFT p95 quebrar. Sem GPU, use `llama-server` ou `llama-batched-bench` com um modelo pequeno na CPU e varie o número de sequências em paralelo. Repita com e sem prefixo comum nos prompts. GPU alugada é paga: defina o teto de gasto antes, não exponha o servidor na internet sem autenticação e desligue a máquina no fim. Entregue os comandos, o gráfico de vazão contra latência, o ponto em que a meta quebra, a diferença entre previsão e medida e a primeira mudança que você faria.",
    mastery: [
      "Calcula o cache KV por conversa e o número de conversas que cabem.",
      "Diz qual fase está lenta olhando TTFT e tempo por token em separado.",
      "Explica por que lote maior aumenta a vazão e piora a espera individual.",
      "Prevê quando a decodificação especulativa compensa, com a taxa de aceitação.",
      "Conduz um teste de carga com tamanhos reais e sem inflar por cache.",
    ],
    selfCheck: [
      {
        question:
          "Um modelo tem 13 bilhões de parâmetros, 40 camadas e 40 pares KV de dimensão 128, tudo em 16 bits. Quantas conversas de 1.024 tokens cabem em 80 GB?",
        answer:
          "Os pesos ocupam cerca de 26 GB. Cada token de cache usa 40 × 40 × 128 × 2 × 2 bytes, perto de 819 mil bytes; com 1.024 tokens, 0,84 GB por conversa. Sobram 54 GB, o que dá no máximo 64 conversas, sem descontar ativações, memória do próprio servidor e fragmentação. O número real é menor. Dobrar o contexto corta o total pela metade, e um modelo com menos pares KV multiplica a capacidade.",
      },
      {
        question:
          "O modelo rascunho propõe 4 tokens por vez. Com aceitação de 0,8 e de 0,5, quantos tokens saem por passo do modelo grande?",
        answer:
          "A conta do artigo é (1 − α^(γ + 1)) / (1 − α), com α para a taxa de aceitação e γ para os tokens propostos. Com 0,8 saem cerca de 3,4 tokens por passo; com 0,5, cerca de 1,9. Isso não é o ganho final, porque o rascunho e a conferência também custam tempo. Com o servidor cheio, os tokens rejeitados ocupam uma capacidade que atenderia outra pessoa. Meça a aceitação no seu tipo de texto, porque ela muda com a tarefa e com o modelo rascunho.",
      },
      {
        question:
          "A vazão está ótima, mas alguns usuários reclamam de pausas no meio da resposta. O que olhar?",
        answer:
          "Preempção e prompts longos. Se o cache KV encheu, o servidor expulsa uma conversa e recalcula depois, e a pessoa vê a resposta congelar: confira o uso do cache e o contador de preempções. Se não houver preempção, veja se um prompt enorme entrou no lote na mesma hora e atrasou a geração dos demais. As saídas são limitar conversas simultâneas, reduzir o contexto máximo ou ajustar o tamanho dos pedaços do prefill. A média esconde isso; olhe o p99 do intervalo entre tokens.",
      },
    ],
  }),
  defineTopic("ia-arquiteturas-eficientes", {
    summary:
      "Ler a ficha de um modelo moderno e prever o que ela custa: atenção com menos cache, mistura de especialistas, atenção exata mais rápida, alternativas de custo linear e extensão de contexto.",
    why: "Dois modelos com o mesmo número de parâmetros podem custar valores bem diferentes para servir. A diferença está em escolhas de arquitetura que aparecem na ficha em três letras: GQA, MLA, MoE, RoPE. Cada uma troca uma coisa por outra, como memória por qualidade ou cálculo por comunicação. Quem entende a troca evita duas armadilhas comuns: achar que especialista inativo não ocupa memória e acreditar que contexto anunciado é contexto bem usado. As contas são curtas e cabem em um caderno.",
    subtopics: [
      {
        id: "ia-arquiteturas-eficientes--menos-pares-kv",
        text: "Menos cache na atenção: MQA usa um par de chave e valor para todas as cabeças, GQA usa um par por grupo de cabeças e divide o cache pelo número de cabeças por grupo, e MLA guarda uma versão comprimida, com conta própria; compare sempre com a qualidade medida",
      },
      {
        id: "ia-arquiteturas-eficientes--roteamento-de-especialistas",
        text: "Mistura de especialistas (MoE): um roteador escolhe poucos blocos densos para cada token; o Mixtral 8x7B tem 47 bilhões de parâmetros e usa cerca de 13 bilhões por token, porque cada camada tem oito especialistas e escolhe dois",
      },
      {
        id: "ia-arquiteturas-eficientes--custo-dos-especialistas",
        text: "O custo escondido do MoE: todos os especialistas precisam estar na memória, a carga entre eles desequilibra, e o treino usa uma perda auxiliar para espalhar os tokens; no Switch, quem passa da capacidade pula o especialista",
      },
      {
        id: "ia-arquiteturas-eficientes--atencao-exata-em-blocos",
        text: "FlashAttention: calcula a mesma atenção em blocos e não grava a matriz inteira na memória global, então a memória cresce de forma linear e não quadrática; muda o acesso aos dados, não o resultado, a menos de arredondamento",
      },
      {
        id: "ia-arquiteturas-eficientes--janela-e-custo-linear",
        text: "Janela deslizante e espaço de estados: atenção local limita o cache ao tamanho da janela, e modelos como o Mamba crescem de forma linear com a sequência; intercalar camadas globais ajuda quando a informação está longe",
      },
      {
        id: "ia-arquiteturas-eficientes--posicao-e-extensao",
        text: "Posição e extensão de contexto: o RoPE gira consultas e chaves conforme a posição, e o produto entre elas passa a depender da distância; interpolação de posição e YaRN reajustam essas rotações para textos maiores que os do treino",
      },
      {
        id: "ia-arquiteturas-eficientes--avaliar-contexto-longo",
        text: "Avaliar contexto longo: teste a informação no começo, no meio e no fim e inclua tarefas que juntam vários trechos; achar uma frase plantada é o caso mais fácil, e o RULER foi criado para cobrar mais que isso",
      },
    ],
    tools: [
      "O `config.json` do modelo, para ler camadas, cabeças e pares KV",
      "`torch.nn.functional.scaled_dot_product_attention` para comparar implementações",
      "Planilha ou script de memória por token e por contexto",
      "Um teste próprio de contexto longo com posições variadas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GQA: atenção com consultas agrupadas (artigo original)",
        url: "https://arxiv.org/abs/2305.13245",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Mixtral of Experts (artigo original)",
        url: "https://arxiv.org/abs/2401.04088",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FlashAttention (artigo original)",
        url: "https://arxiv.org/abs/2205.14135",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "RoFormer: codificação de posição rotativa (artigo original)",
        url: "https://arxiv.org/abs/2104.09864",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "RULER: qual é o contexto real do seu modelo?",
        url: "https://arxiv.org/abs/2404.06654",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leia o resumo e as figuras do artigo antes de pedir explicação, e use a IA para testar a sua compreensão com contas pequenas. Ela inventa detalhes de modelos recentes com facilidade: cole o `config.json` e trabalhe só com o que está nele.",
      prompt:
        "Quero entender o custo de uma arquitetura a partir da ficha dela. Use só os dados que eu colar.\n\n`config.json` do modelo: [cole aqui]\nTotal de parâmetros informado na ficha: [valor]\nUso pretendido: [tamanho típico do texto, conversas simultâneas, idioma]\nGPU disponível: [memória]\nO que acho que entendi: [explique com as suas palavras GQA, MoE ou RoPE, conforme o caso]\n\nTarefas:\n1. Corrija a minha explicação: aponte a primeira frase errada e o porquê.\n2. Liste os campos do arquivo que definem cabeças, pares KV, dimensão por cabeça, camadas, especialistas e contexto máximo, e diga o tipo de atenção: `kv_lora_rank` indica MLA, e `sliding_window` preenchido indica janela. Se um campo não existir, diga isso.\n3. Calcule o cache KV por token e para o meu tamanho de texto, com a fórmula que vale para o tipo de atenção. Em MLA, use camadas × (`kv_lora_rank` + `qk_rope_head_dim`) × bytes, e não os pares KV; com janela, limite os tokens ao tamanho dela. Refaça supondo um par KV completo por cabeça e compare.\n4. Se houver especialistas, separe parâmetros guardados de parâmetros usados por token.\n5. Diga o que essa arquitetura provavelmente faz pior e que teste mostraria isso.\n6. Faça três perguntas com conta para eu responder, sem dar o gabarito antes.\n\nNão complete lacunas com o que você lembra do modelo.\n\nPronto quando: cada número aponta para um campo do arquivo e eu acertei as três perguntas sem ajuda.",
    },
    challenge:
      "Compare três modelos de pesos abertos só pela ficha, sem baixar os pesos. Leia o `config.json` de cada um e monte uma tabela com tipo de atenção, pares KV, cache por token, cache em 8 mil e em 128 mil tokens, parâmetros guardados e parâmetros usados por token. Inclua um modelo com especialistas. Antes da conta, veja o tipo de atenção: se houver `kv_lora_rank`, o modelo usa MLA, e o cache por token é camadas × (`kv_lora_rank` + `qk_rope_head_dim`) × bytes por número, não a fórmula dos pares KV, que no DeepSeek-V3 daria 25 vezes mais. Se `sliding_window` estiver preenchido, o cache dessas camadas para de crescer no tamanho da janela. Depois, em CPU, implemente uma atenção pequena com o número de pares KV configurável, confira que o caso completo bate com `scaled_dot_product_attention` dentro de uma tolerância justificada e meça o tamanho real do cache em cada configuração. Por fim, teste um modelo local ou por API com a mesma informação em cinco posições de um texto longo. Entregue a tabela, o código, o acerto por posição e uma recomendação de uma frase para o seu uso.",
    mastery: [
      "Calcula o cache KV a partir do `config.json` e explica o efeito da GQA.",
      "Separa parâmetros guardados de parâmetros usados em um modelo com especialistas.",
      "Explica por que o FlashAttention acelera sem mudar a atenção calculada.",
      "Descreve o que o RoPE faz e o que muda ao estender o contexto.",
      "Mede o uso real do contexto em várias posições e tarefas.",
    ],
    selfCheck: [
      {
        question:
          "Um modelo com especialistas guarda 47 bilhões de parâmetros e usa 13 bilhões por token. Quanta memória os pesos pedem em 16 bits?",
        answer:
          "Cerca de 94 GB: a conta usa todos os parâmetros, porque o próximo token pode ir para qualquer especialista. O que cai é o cálculo por token, próximo ao de um modelo denso de 13 bilhões. Por isso MoE é bom negócio quando há memória sobrando e muita gente usando, e mau negócio quando a placa mal comporta os pesos. Com pouca carga, você paga a memória inteira para manter ocupada só uma parte dela.",
      },
      {
        question:
          "Um modelo de 32 camadas tem 32 cabeças de dimensão 128 e 8 pares KV, com cache em 16 bits. Quanto cache pede um texto de 131.072 tokens?",
        answer:
          "Por token: 32 × 8 × 128 × 2 × 2 bytes, que dá 128 KiB. Vezes 131.072 tokens, 16 GiB para uma única conversa. Com um par KV por cabeça, seriam 64 GiB, porque a GQA com 8 grupos divide o cache por 4. Note que os pesos do modelo nem entraram na conta. É por isso que contexto anunciado e contexto que cabe na sua placa são números diferentes.",
      },
      {
        question:
          "O modelo aceita 128 mil tokens e acha a frase plantada no texto. Posso confiar nele para comparar três contratos longos?",
        answer:
          "Ainda não. Achar uma frase isolada é busca, e muitos modelos acertam isso. Comparar contratos exige juntar trechos distantes, notar o que falta e não misturar as fontes. O RULER mostrou modelos que passam no teste simples e caem em tarefas mais exigentes conforme o texto cresce, e outro estudo encontrou desempenho melhor com a informação no começo ou no fim. Monte casos seus, com respostas conhecidas, e varie posição e tamanho. Se cair, divida o trabalho ou recupere só os trechos necessários.",
      },
    ],
  }),
];
