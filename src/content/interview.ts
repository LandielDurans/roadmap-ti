import type { InterviewQuestion, QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "c-memoria", label: "C e memória" },
  { id: "arquitetura-mcu", label: "Arquitetura de MCU" },
  { id: "eletronica", label: "Eletrônica" },
  { id: "protocolos-perifericos", label: "Protocolos e periféricos" },
  { id: "rtos-concorrencia", label: "RTOS e concorrência" },
  { id: "linux", label: "Linux" },
  { id: "redes-iot", label: "Redes e IoT" },
  { id: "seguranca", label: "Segurança" },
  { id: "qualidade-git", label: "Qualidade e Git" },
  { id: "ia-edge", label: "IA e Edge AI" },
  { id: "comportamental", label: "Comportamental" },
];

// Escrito no passo E11.
export const QUESTIONS: InterviewQuestion[] = [
  // ---------------------------------------------------------------- C e memória (8)
  {
    id: "volatile-x-atomic",
    category: "c-memoria",
    level: "junior",
    question:
      "Para que serve o qualificador `volatile` em C embarcado? Ele resolve uma condição de corrida entre uma ISR e o código principal?",
    answer: [
      "`volatile` diz ao compilador que cada leitura e cada escrita daquele objeto é um efeito observável: ele não pode guardar o valor num registrador, eliminar acessos que parecem redundantes nem reordenar acessos `volatile` entre si. Os usos legítimos são registradores de periférico mapeados em memória (MMIO) e flags compartilhadas com uma ISR cujo tamanho o processador lê e escreve numa única instrução, como um `uint8_t` ou um `uint32_t` alinhado num Cortex-M.",
      "O bug clássico: a main fica em `while (!dado_pronto) {}` e a ISR faz `dado_pronto = 1;`. Sem `volatile`, com otimização ligada (`-O2`), o compilador pode ler a variável uma única vez e transformar o laço num laço infinito.",
      "O ponto que a entrevista quer ouvir: `volatile` não garante atomicidade nem ordenação entre threads ou núcleos. Um `contador++` numa variável `volatile` continua sendo ler-modificar-escrever e perde incrementos se uma ISR ou outra task entrar no meio; um `uint64_t` num MCU de 32 bits pode ser lido pela metade; e acessos não voláteis ainda podem ser reordenados em volta dele, sem nenhuma barreira de memória.",
      "Para concorrência de verdade existem `_Atomic` e `<stdatomic.h>` (C11) com a ordem de memória adequada, uma seção crítica curta (desabilitar interrupções ou usar as macros de seção crítica do RTOS) e as primitivas do RTOS (filas, notificações, mutex). Resumo: `volatile` cuida de o acesso acontecer de fato; a correção da concorrência vem dessas ferramentas.",
    ],
    followUps: [
      "Por que ler um `uint64_t` compartilhado com uma ISR num MCU de 32 bits é perigoso mesmo com `volatile`, e como você faria a leitura com segurança?",
      "No Cortex-M0, que não tem as instruções exclusivas LDREX/STREX, como um `atomic_fetch_add` pode ser implementado?",
      "Quando um ponteiro `volatile` para registrador ainda não basta e você precisa de uma barreira como `__DSB()`?",
    ],
    topicIds: [
      "c-para-embarcados",
      "sistemas-operacionais-e-concorrencia",
      "rtos-freertos-e-zephyr",
    ],
    legacyIndex: 1,
  },
  {
    id: "stack-x-heap-malloc",
    category: "c-memoria",
    level: "junior",
    question:
      "Qual a diferença prática entre stack e heap num sistema embarcado? Por que tantos padrões de firmware evitam `malloc()`?",
    answer: [
      "A stack guarda variáveis locais, parâmetros, endereços de retorno e registradores salvos. Alocar nela é só mover o ponteiro de pilha, então é rápido e determinístico, mas o tamanho é fixo (definido no linker script ou na criação de cada task) e um estouro corrompe silenciosamente a memória vizinha se não houver proteção como MPU, canário ou preenchimento com padrão conhecido.",
      "O heap atende `malloc`/`free` em tempo de execução. O tempo de cada alocação depende do alocador e do histórico, cada bloco tem cabeçalho, e com alocações e liberações de tamanhos variados surge fragmentação: há memória livre somada suficiente, mas nenhum bloco contíguo do tamanho pedido.",
      "Fragmentação acontece com ou sem MMU. Num sistema com MMU o sistema operacional pode remapear páginas físicas e o espaço de endereços é grande, o que amortece o problema; num MCU sem MMU não existe remapeamento, e um `malloc` que devolve `NULL` depois de dias em campo costuma ser fatal, porque raramente há caminho de recuperação razoável.",
      "Por isso o padrão é alocação estática (tudo dimensionado em tempo de compilação e visível no arquivo map), pools de blocos de tamanho fixo ou alocar só na inicialização e nunca liberar. Se o heap for inevitável, use um alocador de comportamento conhecido (como os esquemas `heap_4` ou `heap_5` do FreeRTOS), monitore o mínimo livre histórico e trate `NULL` em todo lugar. As diretrizes MISRA C também restringem memória dinâmica.",
    ],
    followUps: [
      "Como você mede o pico de uso de stack de uma task ou do programa todo?",
      "Como implementaria um pool de blocos de tamanho fixo com alocação e liberação em tempo constante?",
      "Onde stack e heap ficam no mapa de memória e como o linker script define seus tamanhos?",
    ],
    topicIds: ["c-para-embarcados", "estruturas-de-dados-e-memoria", "toolchain-build-e-linker"],
    legacyIndex: 2,
  },
  {
    id: "manipular-bits",
    category: "c-memoria",
    level: "junior",
    question:
      "Como setar o bit 3, limpar o bit 5, inverter o bit 0 e testar o bit 4 de um registrador `uint32_t REG` em C?",
    answer: [
      "Setar: `REG |= (1u << 3);`. Limpar: `REG &= ~(1u << 5);`. Inverter: `REG ^= (1u << 0);`. Testar: `if (REG & (1u << 4)) { ... }`. O sufixo `u` faz o deslocamento acontecer em `unsigned int`; com `int` de 32 bits, `1 << 31` é comportamento indefinido.",
      "Para um campo de vários bits, limpe com máscara e depois faça o OR já deslocado: `REG = (REG & ~(0x7u << 4)) | ((valor & 0x7u) << 4);`. Definir macros ou constantes nomeadas para máscara e posição (como fazem os headers CMSIS) evita números mágicos.",
      "Em registrador de hardware há dois cuidados. Primeiro, `|=` é ler-modificar-escrever e não é atômico: uma ISR que altere o mesmo registrador no meio perde a alteração. Segundo, registradores com bits write-1-to-clear ou que limpam na leitura podem ter efeito colateral numa leitura-escrita ingênua. Muitos MCUs oferecem registradores de set/reset atômicos, como o BSRR do GPIO nos STM32, e alguns Cortex-M3/M4 implementam bit-banding.",
    ],
    followUps: [
      "Por que `REG |= FLAG` num registrador de status com bits write-1-to-clear pode limpar flags que você não queria tocar?",
      "Bitfields de struct são uma boa forma de mapear registradores? Quais os riscos de portabilidade?",
      "Como contar os bits setados de uma palavra de forma eficiente?",
    ],
    topicIds: ["c-para-embarcados", "microcontroladores-na-pratica"],
    legacyIndex: 3,
  },
  {
    id: "struct-padding",
    category: "c-memoria",
    level: "junior",
    question:
      "O que é padding de struct e por que `sizeof` de uma struct pode ser maior que a soma dos campos?",
    answer: [
      "Cada tipo tem um requisito de alinhamento definido pela ABI: num Cortex-M, por exemplo, `uint32_t` fica em endereços múltiplos de 4. Para respeitar isso, o compilador insere bytes de preenchimento entre campos e no fim da struct, de modo que elementos de um array também fiquem alinhados.",
      "Exemplo numa ABI típica de 32 bits: `struct { uint8_t a; uint32_t b; uint8_t c; }` ocupa 12 bytes (1 + 3 de padding + 4 + 1 + 3 no fim). Reordenando para `uint32_t b; uint8_t a; uint8_t c;` cai para 8. Ordenar do maior alinhamento para o menor economiza RAM em arrays grandes.",
      "Alinhamento não é só desempenho: no Cortex-M0/M0+ um acesso desalinhado gera HardFault, e mesmo no M3/M4/M7 algumas instruções exigem alinhamento. Por isso `__attribute__((packed))` deve ser usado com cuidado: remove o padding, mas o compilador passa a gerar acessos mais lentos, e pegar o endereço de um membro empacotado e acessá-lo por ponteiro comum pode falhar.",
      "Para enviar dados por serial, rádio ou rede, não faça `memcpy` da struct inteira: serialize campo a campo com tamanho e ordem de bytes definidos. Os bytes de padding têm valor indeterminado (podem até vazar dados antigos da memória) e o layout muda entre compiladores e arquiteturas. `offsetof` e `_Static_assert(sizeof(...) == N, ...)` ajudam a travar o layout quando ele importa.",
    ],
    followUps: [
      "Qual o `sizeof` de `struct { char c; double d; }`? Por que a resposta depende da ABI?",
      "Como garantir em tempo de compilação que o layout de uma struct de protocolo não mudou?",
      "Por que acessar por ponteiro um membro `uint32_t` de uma struct `packed` pode dar HardFault num Cortex-M0?",
    ],
    topicIds: ["c-para-embarcados", "arm-cortex-m-em-profundidade"],
    legacyIndex: 4,
  },
  {
    id: "const-e-ponteiros",
    category: "c-memoria",
    level: "junior",
    question:
      "Explique a diferença entre `const int *p`, `int *const p` e `const int *const p`. Onde `const` faz diferença num firmware?",
    answer: [
      "Leia da direita para a esquerda. `const int *p` é um ponteiro para `int` constante: não dá para alterar o valor através de `p`, mas `p` pode apontar para outro lugar. `int *const p` é um ponteiro constante: o endereço é fixo, o valor apontado pode mudar. `const int *const p` trava as duas coisas.",
      "Em firmware, `const` em parâmetros documenta o contrato (a função não altera o buffer) e deixa o compilador apontar erros. Tabelas `const` com duração estática (globais ou `static`) normalmente vão para `.rodata`, que nos MCUs fica em flash, economizando RAM. Uma tabela `const` local sem `static` pode ser montada na stack a cada chamada.",
      "`const volatile` é comum para registradores somente leitura: o programa não escreve, mas o hardware muda o valor. E vale lembrar que `const` em C não cria constante de compilação: um `const int N = 8;` não serve como tamanho de array em escopo de arquivo; use `enum`, `#define` ou, em C23, `constexpr`.",
    ],
    followUps: [
      "O que significa `const volatile uint32_t *` e em que tipo de registrador você usaria?",
      "Por que remover `const` com cast e escrever no objeto pode ser comportamento indefinido?",
      "Como verificar no arquivo map se uma tabela grande foi parar em flash ou em RAM?",
    ],
    topicIds: ["c-para-embarcados", "toolchain-build-e-linker"],
  },
  {
    id: "static-em-escopos",
    category: "c-memoria",
    level: "junior",
    question: "O que `static` significa dentro de uma função, numa variável global e numa função?",
    answer: [
      "Dentro de uma função, `static` muda a duração de armazenamento: a variável existe durante todo o programa, fica em `.data` (se tiver inicializador diferente de zero) ou em `.bss`, é inicializada uma única vez antes de `main` pelo código de startup e mantém o valor entre chamadas. O nome continua visível só dentro da função.",
      "Numa variável global ou numa função, `static` muda a ligação (linkage) para interna: o símbolo só é visível naquele arquivo `.c`. Isso encapsula o módulo, evita colisão de nomes entre arquivos e ajuda o compilador a otimizar (por exemplo, fazer inline de uma função que ninguém mais chama).",
      "O custo do `static` local é a reentrância: uma função que guarda estado num `static` não pode ser chamada ao mesmo tempo por uma task e por uma ISR, ou por duas tasks, sem proteção. Em código concorrente, prefira passar o estado por parâmetro (um contexto) ou proteger o acesso.",
    ],
    followUps: [
      "Por que uma função com variável `static` interna não é reentrante e que bug isso causa com ISRs?",
      "Qual a diferença entre `.data` e `.bss` e quem inicializa essas seções?",
      "Duas variáveis globais com o mesmo nome em arquivos diferentes, sem `static`: o que acontece no link?",
    ],
    topicIds: ["c-para-embarcados", "toolchain-build-e-linker"],
  },
  {
    id: "comportamento-indefinido",
    category: "c-memoria",
    level: "pleno",
    question:
      "O que é comportamento indefinido em C? Dê exemplos comuns em firmware e explique por que ele é perigoso com otimização ligada.",
    answer: [
      "Comportamento indefinido (undefined behavior) é qualquer construção para a qual o padrão não impõe requisito: o programa pode funcionar, travar ou fazer algo sem relação aparente. Exemplos frequentes: overflow de inteiro com sinal, acesso fora dos limites de um array, desreferenciar ponteiro nulo ou já liberado, usar variável local não inicializada, deslocar por um valor maior ou igual à largura do tipo, violar a regra de aliasing estrito e corrida de dados entre threads.",
      "O perigo é que o otimizador assume que UB nunca acontece. Assim, `if (x + 1 < x)` com `int` pode ser removido, e um teste `if (p == NULL)` depois de `*p` pode sumir porque, se `p` fosse nulo, o programa já estaria indefinido. O código funciona em `-O0` e quebra em `-O2`, ou muda de comportamento ao trocar a versão do compilador.",
      "Convém distinguir de comportamento definido pela implementação (o compilador escolhe e documenta, como o tamanho de `int` ou o deslocamento à direita de negativo) e não especificado (há opções válidas e nenhuma é garantida, como a ordem de avaliação dos argumentos de uma função).",
      "Defesas: avisos fortes (`-Wall -Wextra -Wconversion`), análise estática, MISRA C e rodar a lógica em testes no PC com `-fsanitize=undefined,address`, já que os sanitizers raramente estão disponíveis no MCU.",
    ],
    followUps: [
      "Por que um teste `if (p == NULL)` colocado depois de `*p` pode ser removido pelo compilador?",
      "Como você usaria UBSan e ASan se o alvo é um Cortex-M?",
      "O que é aliasing estrito e por que fazer cast de `uint8_t *` para `uint32_t *` pode violá-lo?",
    ],
    topicIds: ["c-para-embarcados", "padroes-de-codigo-e-analise-estatica", "testes-de-firmware"],
  },
  {
    id: "ring-buffer-spsc",
    category: "c-memoria",
    level: "pleno",
    question:
      "Como implementar um ring buffer sem lock para um produtor (uma ISR de UART) e um consumidor (a main ou uma task)?",
    answer: [
      "Com exatamente um produtor e um consumidor (SPSC), cada índice tem um único escritor: o produtor só escreve `head` e o consumidor só escreve `tail`. Com capacidade em potência de 2 e índices sem sinal que crescem livremente, a posição é `idx & (N - 1)`, o buffer está cheio quando `head - tail == N` e vazio quando `head == tail`; o wrap-around do inteiro sem sinal é bem definido.",
      "A ordem importa. O produtor grava o dado no slot e só depois publica o novo `head`; o consumidor lê `head`, lê o dado e só depois publica o novo `tail`. Em C11, declare os índices como `_Atomic` e use `atomic_store_explicit(..., memory_order_release)` ao publicar e `memory_order_acquire` ao ler o índice do outro lado.",
      "Num Cortex-M de núcleo único, entre ISR e main, o risco maior é o compilador reordenar ou guardar valores em registrador; `_Atomic` com release/acquire resolve isso de forma portátil. Em chips de dois núcleos ou com DMA envolvido, barreiras de hardware passam a importar, e a ordem de memória correta cuida delas. Os índices precisam ter largura que o processador acessa atomicamente (32 bits num MCU de 32 bits, não 64).",
      "O que quebra o desenho: dois produtores (duas ISRs) ou dois consumidores, porque passam a disputar o mesmo índice; aí é preciso seção crítica ou compare-and-swap. Para testar, rode produtor e consumidor em threads no PC sob estresse, com ThreadSanitizer.",
    ],
    followUps: [
      "Por que a capacidade em potência de 2 simplifica o código e o que acontece quando os índices dão a volta?",
      "O que muda se duas ISRs diferentes precisarem produzir no mesmo buffer?",
      "Qual a política quando o buffer enche: descartar o mais novo, o mais antigo ou bloquear? Como decidir?",
    ],
    topicIds: [
      "estruturas-de-dados-e-memoria",
      "c-para-embarcados",
      "sistemas-operacionais-e-concorrencia",
    ],
  },

  // ---------------------------------------------------------------- Arquitetura de MCU (6)
  {
    id: "mmio",
    category: "arquitetura-mcu",
    level: "junior",
    question:
      "O que é I/O mapeado em memória (MMIO) e como o firmware acessa um periférico desse jeito?",
    answer: [
      "Em MMIO, os registradores de cada periférico (GPIO, UART, timer) ocupam endereços fixos do mesmo mapa de memória usado para flash e RAM. Ler ou escrever nesses endereços com instruções comuns de load/store configura e opera o hardware. Os endereços estão no reference manual do chip.",
      "Em C, o acesso é feito por ponteiro para `volatile`, normalmente encapsulado em headers do fabricante no padrão CMSIS, que definem structs com o layout dos registradores e um ponteiro para o endereço base, permitindo escrever `GPIOA->ODR`. O `volatile` garante que cada acesso realmente aconteça e na ordem escrita.",
      "Cuidados práticos: o clock do periférico geralmente precisa ser habilitado antes do acesso, senão as escritas não têm efeito; alguns registradores têm efeito colateral na leitura (limpar flag, retirar byte de FIFO), então nem o depurador deveria lê-los à toa; e escritas podem passar por buffers do barramento, o que às vezes exige uma leitura de volta ou uma barreira antes de depender do efeito.",
    ],
    followUps: [
      "Por que o ponteiro para registrador precisa ser `volatile`?",
      "O que são os tipos de memória Normal e Device no modelo de memória ARM e por que periféricos usam Device?",
      "Por que a janela de registradores do depurador pode alterar o comportamento do periférico?",
    ],
    topicIds: ["arquitetura-de-computadores-e-mcus", "microcontroladores-na-pratica"],
  },
  {
    id: "ciclo-de-vida-interrupcao-nvic",
    category: "arquitetura-mcu",
    level: "pleno",
    question:
      "Descreva o ciclo de vida de uma interrupção num Cortex-M, do evento no periférico ao retorno da ISR.",
    answer: [
      "O periférico detecta o evento e seta uma flag. Se a interrupção estiver habilitada no próprio periférico e no NVIC, ela fica pendente; o núcleo a atende se a prioridade for mais alta que a prioridade de execução atual e não estiver mascarada por PRIMASK ou BASEPRI. No Cortex-M, número menor significa prioridade maior, e a quantidade de bits de prioridade implementados varia por fabricante.",
      "Na entrada da exceção, o hardware empilha automaticamente oito registradores (R0 a R3, R12, LR, PC e xPSR), mais o contexto de ponto flutuante quando a FPU está em uso, busca o endereço da ISR na tabela de vetores e coloca em LR um valor especial EXC_RETURN. Por isso uma ISR pode ser uma função C comum. Em condições ideais, a latência no M3/M4 é de cerca de 12 ciclos.",
      "A ISR precisa limpar a flag do periférico, senão a interrupção volta a ficar pendente assim que sai. No retorno, o hardware desempilha o contexto. Se outra interrupção estiver pendente, ocorre tail-chaining (vai direto para a próxima sem desempilhar); se uma de prioridade maior chegar durante o empilhamento, ocorre late-arrival.",
      "Com RTOS, há uma regra extra: no FreeRTOS, ISRs que chamam APIs `FromISR` precisam ter prioridade lógica igual ou menor que `configMAX_SYSCALL_INTERRUPT_PRIORITY`; ISRs acima disso têm latência mínima, mas não podem chamar o kernel.",
    ],
    followUps: [
      "Por que limpar a flag do periférico na última instrução da ISR pode causar uma reentrada espúria?",
      "O que são prioridade de preempção e subprioridade no agrupamento do NVIC?",
      "Como você mediria a latência real de interrupção na bancada?",
    ],
    topicIds: [
      "arm-cortex-m-em-profundidade",
      "arquitetura-de-computadores-e-mcus",
      "rtos-freertos-e-zephyr",
    ],
  },
  {
    id: "dma",
    category: "arquitetura-mcu",
    level: "pleno",
    question: "O que é DMA, quando usar e quais armadilhas aparecem ao usá-lo?",
    answer: [
      "DMA (Direct Memory Access) é um controlador que move dados entre periférico e memória, ou memória e memória, sem a CPU copiar byte a byte. Você configura origem, destino, largura, quantidade, incremento de endereço e modo (normal ou circular), e o periférico dispara as transferências por requisição. A CPU só é avisada por interrupção de meia transferência, fim ou erro.",
      "É o caminho natural para fluxos contínuos: ADC amostrando por timer, áudio por I2S, recepção UART de tamanho variável, SPI para display. Com double buffering (ping-pong), a CPU processa uma metade enquanto o DMA enche a outra, usando as interrupções de meia transferência e transferência completa.",
      "Armadilhas: no Cortex-M7 com cache de dados, é preciso limpar a cache antes de um DMA de transmissão e invalidar depois de uma recepção (com buffers alinhados à linha de cache), ou colocar os buffers numa região não cacheável configurada pela MPU. Nem toda RAM é alcançável por todo controlador DMA: confira a matriz de barramentos no reference manual. E o buffer precisa viver durante toda a transferência; um array local de uma função que já retornou é corrupção garantida.",
    ],
    followUps: [
      "No Cortex-M7 com D-cache, o que fazer antes de um DMA de transmissão e depois de uma recepção?",
      "Como receber mensagens UART de tamanho variável com DMA circular e detecção de linha ociosa?",
      "Quando DMA não compensa?",
    ],
    topicIds: [
      "arquitetura-de-computadores-e-mcus",
      "microcontroladores-na-pratica",
      "arm-cortex-m-em-profundidade",
    ],
  },
  {
    id: "harvard-modificada",
    category: "arquitetura-mcu",
    level: "junior",
    question:
      "O que significam arquitetura Von Neumann, Harvard e Harvard modificada? Onde os Cortex-M se encaixam?",
    answer: [
      "Na Von Neumann, instruções e dados compartilham o mesmo barramento e o mesmo espaço de endereços, então busca de instrução e acesso a dado disputam o caminho. Na Harvard pura, memórias e barramentos são separados, com espaços de endereços distintos.",
      "Cortex-M3, M4 e M7 usam barramentos separados de instrução e de dados (mais um barramento de sistema), o que permite buscar instrução e acessar dado ao mesmo tempo, mas dentro de um único mapa de memória unificado de 4 GB. É o que se chama Harvard modificada: o programa pode ler tabelas constantes da flash como dado comum e até executar código a partir da RAM. Cortex-M0 e M0+ têm um único barramento: Von Neumann.",
      "A consequência prática aparece em outras famílias: nos AVR clássicos, a flash e a RAM estão em espaços de endereços separados, por isso uma string constante precisa de `PROGMEM` e de funções como `pgm_read_byte` para não ser copiada para a RAM. Num Cortex-M, basta declará-la `const`.",
    ],
    followUps: [
      "Executar código da SRAM num Cortex-M4 é mais rápido ou mais lento que da flash? Depende de quê?",
      "Para que servem as memórias TCM do Cortex-M7?",
      "Por que no AVR uma string `const` sem `PROGMEM` ainda ocupa RAM?",
    ],
    topicIds: ["arquitetura-de-computadores-e-mcus", "arm-cortex-m-em-profundidade"],
  },
  {
    id: "boot-startup-data-bss",
    category: "arquitetura-mcu",
    level: "pleno",
    question: "O que acontece entre o reset de um Cortex-M e a primeira linha de `main()`?",
    answer: [
      "No reset, o núcleo lê da tabela de vetores (no início da flash ou no endereço que o chip mapeia como boot) duas palavras: o valor inicial do ponteiro de pilha e o endereço do `Reset_Handler`. Não há nada de mágico antes disso; a CPU começa a executar o código de startup.",
      "O startup, em assembly ou C, normalmente: chama uma rotina de inicialização do sistema (clocks, habilitar a FPU nos núcleos que têm); copia os valores iniciais de `.data` da flash (endereço de carga, LMA) para a RAM (endereço de execução, VMA); zera `.bss`; chama construtores estáticos de C++ e inicializações da biblioteca C; e só então chama `main`. Os limites de cada seção vêm de símbolos definidos no linker script.",
      "Saber isso resolve bugs reais: global inicializada com valor errado indica `.data` não copiada; variável que não começa em zero indica `.bss` não zerada; travamento antes de `main` costuma ser clock mal configurado ou stack apontando para memória inexistente. Um bootloader que salta para a aplicação precisa ajustar o VTOR, carregar o MSP da tabela da aplicação e pular para o reset handler dela.",
    ],
    followUps: [
      "Onde aparecem LMA e VMA no arquivo map e como conferir o tamanho de `.data`?",
      "Que passos um bootloader executa para transferir o controle para a aplicação num Cortex-M?",
      "Por que uma variável que precisa sobreviver a um reset por software não pode ficar em `.bss`?",
    ],
    topicIds: ["toolchain-build-e-linker", "arm-cortex-m-em-profundidade", "bootloaders-e-ota"],
  },
  {
    id: "endianness",
    category: "arquitetura-mcu",
    level: "junior",
    question: "O que é endianness e onde ela causa bugs em firmware?",
    answer: [
      "Endianness é a ordem dos bytes de um valor multibyte na memória. Em little-endian, o byte menos significativo fica no endereço menor; em big-endian, o mais significativo. Praticamente todos os Cortex-M e os PCs x86 operam em little-endian; a ordem de rede dos protocolos da internet é big-endian.",
      "Os bugs aparecem nas fronteiras: um sensor I2C ou SPI que envia o registrador com o byte mais significativo primeiro, um protocolo como Modbus (registradores big-endian), sinais CAN que podem estar no formato Intel ou Motorola, ou uma struct copiada direto para um buffer e lida em outro processador.",
      "A forma portátil é montar o valor com deslocamentos, independente da máquina: `uint16_t v = (uint16_t)((b[0] << 8) | b[1]);` para dados big-endian. Fazer `*(uint16_t *)b` depende da endianness do processador e ainda arrisca acesso desalinhado e violação de aliasing; `memcpy` resolve o alinhamento, mas não a ordem.",
    ],
    followUps: [
      "Por que `*(uint32_t *)buf` é perigoso além da ordem dos bytes?",
      "O que muda na extração de um sinal CAN em formato Motorola em relação ao Intel?",
      "Para que servem `htonl` e `ntohl` e quando você não precisa delas?",
    ],
    topicIds: [
      "arquitetura-de-computadores-e-mcus",
      "protocolos-de-comunicacao-embarcada",
      "c-para-embarcados",
    ],
  },

  // ---------------------------------------------------------------- Eletrônica (6)
  {
    id: "pull-ups-i2c",
    category: "eletronica",
    level: "junior",
    question:
      "Por que o barramento I2C precisa de resistores pull-up e o que acontece se eles forem grandes ou pequenos demais?",
    answer: [
      "SDA e SCL são linhas open-drain (ou open-collector): os dispositivos só conseguem puxar a linha para nível baixo, nunca forçar nível alto. O pull-up é quem traz a linha de volta a VDD quando ninguém está puxando. Isso permite que vários dispositivos compartilhem as linhas sem curto e viabiliza o ACK e o clock stretching.",
      "Resistor grande demais: a subida é uma curva RC formada pelo resistor e pela capacitância do barramento (trilhas, cabos, pinos). A borda fica lenta e arredondada e pode violar o tempo de subida máximo do modo usado (a especificação UM10204 da NXP define 1000 ns para Standard-mode e 300 ns para Fast-mode), gerando leituras erradas ou falhas intermitentes.",
      "Resistor pequeno demais: quando um dispositivo puxa a linha para baixo, a corrente passa do limite de dreno do pino e a tensão em nível baixo não chega abaixo do VOL máximo, então o nível lógico 0 pode não ser reconhecido, além de aumentar o consumo.",
      "A UM10204 dá as fórmulas: o mínimo vem de `(VDD - VOL) / IOL` e o máximo vem do tempo de subida e da capacitância do barramento. Na prática, valores entre 2,2 kΩ e 10 kΩ são comuns, e os pull-ups internos dos MCUs (dezenas de kΩ) costumam ser fracos demais. Cuidado com vários módulos prontos no mesmo barramento, cada um com seus pull-ups: eles ficam em paralelo.",
    ],
    followUps: [
      "Três módulos com pull-ups de 4,7 kΩ cada estão no mesmo barramento de 3,3 V. Qual o resistor equivalente e isso é um problema?",
      "Como medir o tempo de subida no osciloscópio e como ele aparece numa forma de onda com pull-up fraco demais?",
      "Como ligar um dispositivo de 5 V e um de 3,3 V no mesmo barramento I2C?",
    ],
    topicIds: ["eletronica-essencial-para-firmware", "protocolos-de-comunicacao-embarcada"],
    legacyIndex: 5,
  },
  {
    id: "capacitor-de-desacoplamento",
    category: "eletronica",
    level: "junior",
    question:
      "Para que servem os capacitores de desacoplamento (por exemplo, 100 nF) junto aos pinos de alimentação de um CI e por que a posição deles importa?",
    answer: [
      "Circuitos digitais chaveiam em nanossegundos e puxam picos rápidos de corrente. A indutância das trilhas e vias entre o CI e a fonte impede que essa corrente chegue a tempo, então a tensão local afunda e ruído se espalha pela alimentação. O capacitor de desacoplamento é um reservatório local de baixa impedância que fornece esses picos e fecha o caminho de alta frequência perto do CI.",
      "A posição importa porque o que conta é a indutância do laço formado por pino de alimentação, capacitor e retorno de terra. O capacitor deve ficar o mais próximo possível do pino, com trilhas curtas e via para o plano de GND logo ao lado. Um capacitor de 100 nF a alguns centímetros perde boa parte do efeito em alta frequência.",
      "A prática comum é um capacitor cerâmico (tipicamente 100 nF) por pino de alimentação mais um capacitor bulk (alguns µF) por região ou regulador, seguindo o projeto de referência do fabricante, que às vezes exige valores específicos (como pinos de capacitor do regulador interno). Capacitores cerâmicos X5R/X7R perdem capacitância com a tensão DC aplicada, e cada capacitor tem uma frequência de ressonância própria por causa da indutância parasita (ESL).",
    ],
    followUps: [
      "Por que um capacitor de 10 µF em encapsulamento pequeno especificado para 6,3 V pode ter bem menos capacitância a 5 V?",
      "Qual o papel do capacitor bulk em relação aos de 100 nF?",
      "Como você investigaria no osciloscópio se o desacoplamento de uma placa está ruim?",
    ],
    topicIds: [
      "eletronica-essencial-para-firmware",
      "esquematicos-e-pcb-kicad",
      "fontes-de-alimentacao-e-potencia",
    ],
    legacyIndex: 7,
  },
  {
    id: "mosfet-rdson-vgs",
    category: "eletronica",
    level: "pleno",
    question:
      "Você precisa ligar uma carga de 2 A com um GPIO de 3,3 V usando um MOSFET canal N. Como escolhe o componente e monta o circuito?",
    answer: [
      "Topologia low-side: source no GND, dreno na carga, carga no positivo. No gate, um resistor série (dezenas a centenas de ohms) para limitar o pico de corrente e amortecer oscilação, e um pull-down (por exemplo, 10 kΩ a 100 kΩ) para manter o MOSFET desligado durante o reset, quando o pino do MCU está em alta impedância.",
      "O erro clássico é olhar só o `VGS(th)`. A tensão de limiar é onde o MOSFET mal começa a conduzir (uma corrente pequena especificada no datasheet), não onde ele está totalmente ligado. O que importa é o RDS(on) especificado no VGS que o MCU realmente fornece, ou seja, até 3,3 V descontada a queda do pino. Muitos componentes vendidos como logic-level só especificam RDS(on) a 4,5 V; se o datasheet não garante RDS(on) a 2,5 V ou 3,3 V, use outro componente ou um driver de gate.",
      "Depois, verifique dissipação: P = I² × RDS(on). Com 2 A e 50 mΩ, são 0,2 W, que precisam ser comparados com a resistência térmica do encapsulamento e o layout. Confira também VDS máximo com margem e, se houver PWM, a carga de gate (Qg): um GPIO fornece pouca corrente, a comutação fica lenta e a perda de chaveamento cresce com a frequência.",
      "Se a carga for indutiva (relé, motor, solenoide), inclua o caminho de recirculação (diodo flyback ou TVS). Com alta corrente, use trilhas largas, conectores dimensionados e proteção (fusível), e nunca teste sem limite de corrente na fonte de bancada.",
    ],
    followUps: [
      "Por que `VGS(th)` não indica que o MOSFET está totalmente ligado?",
      "Quando você usaria high-side com MOSFET canal P ou um driver dedicado em vez de low-side?",
      "Como a carga de gate limita a frequência de PWM se você aciona direto pelo GPIO?",
    ],
    topicIds: [
      "eletronica-essencial-para-firmware",
      "fontes-de-alimentacao-e-potencia",
      "motores-e-acionamentos",
    ],
  },
  {
    id: "diodo-flyback",
    category: "eletronica",
    level: "junior",
    question:
      "Para que serve o diodo flyback numa bobina de relé ou motor e o que acontece sem ele?",
    answer: [
      "Um indutor resiste a variações bruscas de corrente (V = L × di/dt). Quando o transistor que alimenta a bobina desliga, a corrente tenta cair a zero quase instantaneamente e a bobina gera um pico de tensão alto, de polaridade invertida, que pode passar do VDS ou VCE máximo do transistor e destruí-lo, além de injetar ruído no resto do circuito.",
      "O diodo flyback, ligado em antiparalelo com a bobina (catodo no lado positivo da alimentação), dá um caminho para a corrente continuar circulando e decair pela resistência da própria bobina. A tensão no transistor fica limitada à alimentação mais a queda do diodo.",
      "O efeito colateral é que a corrente demora mais para morrer, então o relé abre mais devagar. Quando o tempo de desligamento importa, usa-se diodo em série com zener ou um TVS, que permitem uma tensão de grampeamento maior e um decaimento mais rápido. Em motores com PWM e pontes H, a recirculação passa por diodos rápidos ou pelos diodos intrínsecos dos MOSFETs, e o diodo precisa suportar a corrente da carga.",
      "Segurança: se o relé comuta tensão da rede elétrica, o lado da carga exige isolação e distâncias adequadas, montagem em gabinete e nenhum teste energizado sem orientação de alguém qualificado.",
    ],
    followUps: [
      "Por que o diodo flyback simples atrasa o desligamento do relé e como acelerar?",
      "Que tipo de diodo usar num acionamento PWM de motor DC e por quê?",
      "Onde exatamente a corrente circula durante o intervalo de recirculação?",
    ],
    topicIds: ["eletronica-essencial-para-firmware", "motores-e-acionamentos"],
  },
  {
    id: "divisor-adc-impedancia",
    category: "eletronica",
    level: "pleno",
    question:
      "Como medir a tensão de uma bateria de até 15 V com o ADC de 3,3 V de um MCU? Que cuidados com impedância você toma?",
    answer: [
      "Um divisor resistivo reduz a tensão: `Vout = Vin × R2 / (R1 + R2)`. Com R1 = 100 kΩ e R2 = 27 kΩ, 15 V vira cerca de 3,19 V, abaixo do fundo de escala, e a corrente drenada a 15 V fica perto de 118 µA.",
      "O limite para aumentar os resistores e drenar menos é a impedância da fonte vista pelo ADC. Um ADC SAR carrega um capacitor de amostragem durante o tempo de amostragem; se a fonte for de alta impedância, ele não carrega a tempo e a leitura sai baixa ou dependente do canal lido antes. O datasheet informa a impedância máxima de fonte para cada tempo de amostragem.",
      "Soluções: aumentar o tempo de amostragem, colocar um capacitor na entrada do ADC (por exemplo, 100 nF), que funciona como reservatório de carga e forma um filtro passa-baixa com o divisor (bom para tensão de bateria, ruim para sinais rápidos), ou bufferizar com um amplificador operacional. Para não drenar a bateria em sono, o divisor pode ser chaveado por um MOSFET.",
      "Precisão e proteção: a tolerância dos resistores e da referência do ADC entra no erro, então calibre com uma tensão conhecida. Picos acima de VDDA exigem resistor série e grampeamento, porque o diodo de proteção interno do pino não foi feito para conduzir corrente contínua.",
    ],
    followUps: [
      "Por que o capacitor na entrada do ADC ajuda numa medição de bateria e atrapalha num sinal de áudio?",
      "Como você calibraria o divisor para compensar a tolerância dos resistores?",
      "Como evitar que o divisor descarregue a bateria com o dispositivo dormindo?",
    ],
    topicIds: [
      "analise-de-circuitos",
      "amplificadores-operacionais-e-condicionamento",
      "eletronica-essencial-para-firmware",
    ],
  },
  {
    id: "ldo-x-buck",
    category: "eletronica",
    level: "junior",
    question: "Quando usar um regulador linear (LDO) e quando usar um conversor buck?",
    answer: [
      "O LDO regula dissipando a diferença de tensão como calor: a perda é `(Vin - Vout) × I` e a eficiência fica perto de `Vout / Vin`. Em troca, ele é simples, tem poucos componentes, saída de baixo ruído e não gera interferência de chaveamento. Precisa de uma tensão mínima de folga entre entrada e saída (dropout).",
      "O buck é um conversor chaveado: usa transistor, indutor e capacitores para converter tensão com eficiência muito maior quando a diferença entre entrada e saída é grande. O custo é ripple na saída, interferência eletromagnética, mais componentes e um layout crítico.",
      "Exemplo: de 12 V para 3,3 V com 200 mA, um LDO dissiparia cerca de 1,7 W, o que exige atenção térmica; um buck é a escolha óbvia. De uma bateria de lítio (3,0 V a 4,2 V) para 3,3 V com poucas dezenas de mA, um LDO de baixo dropout e baixa corrente quiescente pode ser melhor. Para circuitos analógicos sensíveis, é comum um buck seguido de um LDO de baixo ruído.",
      "Em dispositivos a bateria, a corrente quiescente do regulador e a eficiência em carga leve pesam tanto quanto a eficiência em carga plena. E baterias de lítio exigem carregador dedicado e circuito de proteção: nunca improvise carga ou curto-circuito com elas.",
    ],
    followUps: [
      "Calcule a potência dissipada por um LDO de 5 V para 3,3 V entregando 300 mA. O encapsulamento aguenta?",
      "O que é tensão de dropout e por que ela importa com a bateria descarregando?",
      "Por que alimentar a referência do ADC direto da saída de um buck pode piorar as medições?",
    ],
    topicIds: ["fontes-de-alimentacao-e-potencia", "baixo-consumo-de-energia"],
  },

  // ---------------------------------------------------------------- Protocolos e periféricos (6)
  {
    id: "uart-i2c-spi",
    category: "protocolos-perifericos",
    level: "junior",
    question:
      "Compare UART, I2C e SPI em fios, sincronismo, topologia, velocidade e cuidados elétricos.",
    answer: [
      "UART: assíncrona, sem clock. Dois fios de dados cruzados (TX de um no RX do outro), full-duplex, ponto a ponto. Os dois lados precisam combinar taxa (baud rate) e formato do quadro, como 8N1, e o erro de clock somado entre eles precisa ficar pequeno. Os níveis no pino são TTL (3,3 V ou 5 V); RS-232 e RS-485 exigem transceptor e nunca vão direto ao pino do MCU.",
      "I2C: síncrono, duas linhas (SDA e SCL) open-drain com pull-up, half-duplex, vários dispositivos endereçados (7 bits é o comum), ACK/NACK a cada byte e clock stretching. Pela especificação UM10204 da NXP: Standard-mode 100 kHz, Fast-mode 400 kHz, Fast-mode Plus 1 MHz e High-speed mode 3,4 MHz, todos bidirecionais; o Ultra Fast-mode, de 5 MHz, é unidirecional (só escrita, sem ACK). A especificação atual usa os termos controlador e alvo no lugar dos antigos mestre e escravo.",
      "SPI: síncrono, full-duplex, push-pull, sem endereçamento e sem ACK. Usa clock (SCLK), uma linha de dados do controlador para o alvo, uma do alvo para o controlador e um chip select por alvo. Os nomes atuais são SDO, SDI e CS (os antigos MOSI, MISO e SS ainda aparecem em muitos datasheets). SDO/SDI são relativos a cada dispositivo: o SDO do controlador liga no SDI do alvo (alguns documentos usam COPI/CIPO ou PICO/POCI). Chega facilmente a dezenas de MHz, limitado pelos dispositivos e pelo layout, e tem quatro modos de clock (CPOL/CPHA).",
      "Em todos eles, GND comum entre os dispositivos é obrigatório, porque os níveis lógicos são medidos em relação ao terra, e os níveis de tensão precisam ser compatíveis: ligar 5 V num pino de 3,3 V sem tolerância exige tradutor de nível.",
    ],
    followUps: [
      "Por que o Ultra Fast-mode do I2C abre mão do ACK?",
      "Quando você escolheria SPI em vez de I2C para um sensor?",
      "Que erro de baud rate uma UART tolera e de onde vem esse limite?",
    ],
    topicIds: ["protocolos-de-comunicacao-embarcada", "eletronica-essencial-para-firmware"],
    legacyIndex: 6,
  },
  {
    id: "diagnostico-i2c-sem-resposta",
    category: "protocolos-perifericos",
    level: "junior",
    question:
      "Um sensor I2C não responde numa placa nova. Qual o seu passo a passo de diagnóstico?",
    answer: [
      "Começo pelo que é barato e elimina mais hipóteses. Esquema e montagem: SDA e SCL não estão trocados, os pinos de endereço (ADDR, SA0) estão no nível esperado, e pinos auxiliares (RESET, CS em sensores que também falam SPI) estão como o datasheet pede. Alimentação: meço VCC e GND no pino do próprio sensor com multímetro.",
      "Barramento em repouso: SDA e SCL devem estar em nível alto, perto de VDD. Se uma linha está presa em baixo, há curto ou um dispositivo segurando SDA no meio de uma transação interrompida, o que se resolve com a recuperação de barramento (pulsos de clock até o alvo liberar SDA, seguidos de STOP).",
      "Firmware: pinos na função alternativa certa e em open-drain, clock do periférico habilitado, velocidade compatível com o barramento. Endereço: muitos datasheets mostram o endereço já deslocado com o bit de leitura/escrita (0xD0 em vez de 0x68), então confirmo qual forma a minha biblioteca espera e rodo um scanner de endereços. Alguns sensores também precisam de tempo após ligar antes de responder.",
      "Por fim, olho o sinal: com um analisador lógico (por exemplo, um baseado em FX2 com firmware livre `fx2lafw` e sigrok/PulseView com decodificador I2C) vejo START, o byte de endereço e se vem ACK ou NACK; com osciloscópio confiro níveis e tempo de subida, que o analisador lógico não mostra.",
    ],
    followUps: [
      "O SDA fica preso em nível baixo depois de um reset do MCU no meio de uma transação. Por que e como recuperar?",
      "O datasheet diz endereço 0xD0 e o scanner encontra 0x68. Quem está certo?",
      "O que o osciloscópio mostra nesse problema que o analisador lógico não mostra?",
    ],
    topicIds: [
      "protocolos-de-comunicacao-embarcada",
      "instrumentacao-e-diagnostico",
      "debug-profissional",
    ],
    legacyIndex: 8,
  },
  {
    id: "cpol-cpha",
    category: "protocolos-perifericos",
    level: "pleno",
    question: "O que são CPOL e CPHA no SPI e como você descobre o modo certo para um dispositivo?",
    answer: [
      "CPOL define o nível do clock em repouso: 0 é baixo, 1 é alto. CPHA define em qual borda o dado é amostrado: com CPHA = 0, na primeira borda após o CS ser ativado (o dado já precisa estar estável antes dela); com CPHA = 1, na segunda borda. Daí os quatro modos: modo 0 (CPOL 0, CPHA 0) amostra na subida; modo 1 (0, 1) na descida; modo 2 (1, 0) na descida; modo 3 (1, 1) na subida.",
      "Para descobrir, leia o diagrama de temporização do datasheet do dispositivo, e não só o número do modo, porque nem todo fabricante usa a mesma convenção de nomes. Veja o nível do clock em repouso e em qual borda o dado de entrada precisa estar estável. Muitos dispositivos aceitam os modos 0 e 3.",
      "Os sintomas de modo errado são característicos: dados deslocados de um bit, funcionamento só em clock baixo ou falhas intermitentes. Além do modo, confira ordem dos bits (MSB ou LSB primeiro), tamanho da palavra e o comportamento do CS: alguns dispositivos exigem CS ativo durante a transação inteira, outros precisam de CS alternando a cada palavra.",
    ],
    followUps: [
      "Os dados chegam deslocados de um bit. Qual a suspeita principal e como confirmar com um analisador lógico?",
      "Por que alguns periféricos exigem CS ativo durante toda a transação?",
      "Como o atraso de propagação do dado de retorno limita a frequência máxima de SPI numa placa?",
    ],
    topicIds: ["protocolos-de-comunicacao-embarcada", "microcontroladores-na-pratica"],
  },
  {
    id: "can-arbitragem",
    category: "protocolos-perifericos",
    level: "pleno",
    question:
      "Como funciona a arbitragem no barramento CAN e que consequências ela tem no projeto?",
    answer: [
      "CAN usa um par diferencial (CAN_H e CAN_L) com dois estados: dominante (bit 0) e recessivo (bit 1). Se qualquer nó transmite dominante, o barramento fica dominante. Todo nó que transmite também lê o barramento bit a bit.",
      "Na arbitragem, vários nós podem começar a transmitir ao mesmo tempo e enviam o identificador. Um nó que transmite recessivo e lê dominante sabe que perdeu, para de transmitir e tenta de novo depois. O identificador numericamente menor vence, e a arbitragem é não destrutiva: o quadro do vencedor segue intacto, sem retransmissão.",
      "Consequências: o identificador é a prioridade, então a atribuição de IDs é uma decisão de projeto de tempo real; com o barramento carregado, mensagens de ID alto podem sofrer atrasos longos, o que exige análise de pior caso. O protocolo ainda traz CRC, slot de ACK, bit stuffing (um bit invertido após cinco iguais), contadores de erro e os estados error-active, error-passive e bus-off. O CAN FD aumenta a taxa na fase de dados e o payload até 64 bytes.",
      "Na parte física, o barramento leva um terminador de 120 Ω em cada extremidade: com tudo desligado, medindo entre CAN_H e CAN_L, o esperado é cerca de 60 Ω.",
    ],
    followUps: [
      "Medindo entre CAN_H e CAN_L com tudo desligado você lê 120 Ω. O que isso indica?",
      "O que leva um nó ao estado bus-off e como ele volta a participar?",
      "Para que serve o bit stuffing?",
    ],
    topicIds: ["barramentos-industriais-e-automotivos", "protocolos-de-comunicacao-embarcada"],
  },
  {
    id: "rs485-terminacao",
    category: "protocolos-perifericos",
    level: "pleno",
    question:
      "Quais os cuidados de projeto para uma rede RS-485 com vários nós funcionar de forma confiável?",
    answer: [
      "RS-485 é uma camada física diferencial (linhas A e B), normalmente half-duplex em dois fios, com vários nós no mesmo par e alcance da ordem de mil metros em taxas baixas. Protocolos como Modbus RTU rodam por cima.",
      "Topologia em linha (daisy chain), com derivações curtas; estrela causa reflexões. Terminação com resistor igual à impedância característica do cabo (tipicamente 120 Ω) nas duas extremidades, e só nelas. Polarização de failsafe (pull-up em uma linha, pull-down na outra) para que o barramento ocioso, sem nenhum driver ativo, fique num estado definido e não gere bytes fantasma.",
      "No firmware, o controle do pino de habilitação do driver (DE/RE) é a armadilha clássica: desligar o driver no evento de registrador de transmissão vazio corta o último byte, porque ele ainda está saindo no shift register. É preciso esperar o evento de transmissão completa ou usar o controle de DE por hardware que muitos UARTs oferecem.",
      "Mesmo sendo diferencial, o sinal tem uma faixa de modo comum limitada, então os nós precisam de uma referência comum (fio de referência ou GND) ou de transceptores isolados em instalações com diferenças de potencial. Atenção também à nomenclatura de A e B, que varia entre fabricantes.",
    ],
    followUps: [
      "Por que desligar o DE no evento de buffer de transmissão vazio corta o último byte?",
      "Quando a polarização de failsafe é necessária e onde ela fica?",
      "Por que a topologia em estrela causa problemas em RS-485?",
    ],
    topicIds: ["barramentos-industriais-e-automotivos", "protocolos-de-comunicacao-embarcada"],
  },
  {
    id: "watchdog",
    category: "protocolos-perifericos",
    level: "junior",
    question: "Para que serve o watchdog e qual a forma correta de alimentá-lo?",
    answer: [
      "O watchdog é um temporizador de hardware que reinicia o MCU se o firmware não o recarregar dentro do prazo. O watchdog independente roda com clock próprio e pega travamentos totais; o watchdog de janela também reinicia se a recarga vier cedo demais, o que detecta laços que rodam rápido demais por pularem trabalho.",
      "O antipadrão é recarregar numa interrupção de timer: a interrupção continua disparando mesmo com a aplicação travada, e o watchdog nunca age. A recarga deve acontecer no fluxo principal, e só depois de verificar a saúde do sistema. Com RTOS, cada task relevante faz um check-in periódico e uma task supervisora só recarrega o watchdog se todas tiverem se reportado dentro do prazo.",
      "Complementos: escolha o timeout acima do pior caso legítimo (apagar setor de flash, handshake TLS); leia o registrador de causa do reset no boot e registre quando foi watchdog, de preferência com algum contexto salvo; e configure o watchdog para parar durante a depuração, se o chip permitir. Em muitos MCUs, depois de ligado, o watchdog independente não pode ser desligado por software.",
    ],
    followUps: [
      "Por que alimentar o watchdog numa interrupção de timer é um antipadrão?",
      "Como estruturar o watchdog num sistema com várias tasks de RTOS?",
      "Como descobrir, logo após o boot, que o último reset foi causado pelo watchdog, e o que registrar?",
    ],
    topicIds: [
      "microcontroladores-na-pratica",
      "arquitetura-de-firmware",
      "rtos-freertos-e-zephyr",
    ],
  },

  // ---------------------------------------------------------------- RTOS e concorrência (6)
  {
    id: "mutex-x-semaforo",
    category: "rtos-concorrencia",
    level: "junior",
    question:
      "Qual a diferença entre mutex e semáforo binário no FreeRTOS? O que é inversão de prioridade?",
    answer: [
      "O semáforo binário serve para sinalização: uma ISR ou task avisa outra que algo aconteceu. Ele não tem dono; quem dá não precisa ser quem pegou. O semáforo contador estende a ideia para contar eventos ou recursos disponíveis.",
      "O mutex serve para exclusão mútua de um recurso compartilhado, como um barramento SPI. Ele tem dono (só quem pegou devolve) e, no FreeRTOS, implementa herança de prioridade. Não deve ser usado em ISR.",
      "Inversão de prioridade: uma task de alta prioridade (H) espera um mutex que está com uma task de baixa prioridade (L). Uma task de prioridade média (M), que não usa o recurso, preempta L, que então não consegue terminar e liberar o mutex. Resultado: H fica esperando M por tempo indeterminado. O caso da sonda Mars Pathfinder, em 1997, é o exemplo famoso.",
      "A herança de prioridade eleva L temporariamente à prioridade de H enquanto segura o mutex, então M não consegue preemptá-la. A alternativa é o protocolo de teto de prioridade. E para o caso simples de uma ISR acordar uma task, no FreeRTOS as notificações diretas de task costumam ser mais leves que um semáforo.",
    ],
    followUps: [
      "Herança de prioridade resolve todos os casos? E com mutexes aninhados?",
      "Por que não usar mutex dentro de uma ISR?",
      "O que é o protocolo de teto de prioridade (priority ceiling)?",
    ],
    topicIds: ["rtos-freertos-e-zephyr", "sistemas-operacionais-e-concorrencia"],
    legacyIndex: 9,
  },
  {
    id: "o-que-nao-fazer-em-isr",
    category: "rtos-concorrencia",
    level: "junior",
    question: "O que nunca se deve fazer dentro de uma rotina de interrupção (ISR)?",
    answer: [
      "Nada que bloqueie ou demore: `vTaskDelay`, esperar mutex ou semáforo, enviar para fila com tempo de bloqueio, laços de espera por flag de periférico ou processamento pesado. Enquanto a ISR roda, tasks e interrupções de prioridade igual ou menor ficam paradas, e a latência do sistema inteiro piora.",
      "Também evite `printf` e logs extensos (lentos e muitas vezes não reentrantes), `malloc`/`free` e qualquer função que use locks internos. Ponto flutuante tem custo extra de contexto em núcleos com FPU e deve ser pensado com cuidado.",
      "Com RTOS, só chame as variantes próprias para interrupção, como `xQueueSendFromISR` ou `vTaskNotifyGiveFromISR`, respeitando a prioridade máxima permitida para chamadas ao kernel, e use `portYIELD_FROM_ISR(xHigherPriorityTaskWoken)` para trocar de contexto imediatamente se uma task mais prioritária foi acordada.",
      "O padrão é o processamento adiado: a ISR limpa a flag, captura o dado mínimo (para um buffer) e sinaliza uma task, que faz o trabalho pesado fora da interrupção. Dados compartilhados com a ISR precisam de acesso atômico ou seção crítica.",
    ],
    followUps: [
      "Para que serve o parâmetro `xHigherPriorityTaskWoken`?",
      "Como você mediria a duração de uma ISR na bancada?",
      "Que mecanismos existem para passar dados de uma ISR para uma task sem perder eventos?",
    ],
    topicIds: ["rtos-freertos-e-zephyr", "arquitetura-de-firmware", "arm-cortex-m-em-profundidade"],
    legacyIndex: 10,
  },
  {
    id: "dimensionar-stack-de-task",
    category: "rtos-concorrencia",
    level: "pleno",
    question: "Como você dimensiona a stack de uma task de RTOS e como detecta estouro?",
    answer: [
      "Estimativa: o GCC com `-fstack-usage` gera o consumo por função e, junto com o grafo de chamadas, dá uma noção do pior caminho. Somam-se arrays locais, funções da família `printf` (que costumam ser vorazes) e o quadro que o hardware empilha na entrada de cada interrupção: no Cortex-M, a ISR roda na MSP, mas esse quadro (oito palavras, ou bem mais com contexto de FPU) vai para a stack da task interrompida.",
      "Medição: o FreeRTOS preenche a stack com um padrão conhecido na criação, e `uxTaskGetStackHighWaterMark` informa o mínimo livre já observado. Rode os cenários de pior caso (todas as funcionalidades, erros, reconexões) e só então defina o tamanho com margem. No Zephyr, o thread analyzer cumpre papel parecido.",
      "Detecção: `configCHECK_FOR_STACK_OVERFLOW` com o hook `vApplicationStackOverflowHook` pega muitos casos, mas não todos, porque só verifica na troca de contexto. Uma região de guarda na MPU pega o estouro no momento em que acontece.",
      "Armadilha clássica: no FreeRTOS padrão, o tamanho passado a `xTaskCreate` é em palavras (`StackType_t`), não em bytes; já no port do ESP-IDF é em bytes. Sempre confira a documentação do port que você usa.",
    ],
    followUps: [
      "Onde o Cortex-M empilha o contexto quando uma interrupção chega durante uma task e o que isso implica no dimensionamento?",
      "Qual a diferença entre os métodos 1 e 2 de `configCHECK_FOR_STACK_OVERFLOW` e por que nenhum é garantia?",
      "Como usar a MPU para pegar estouro de stack na hora em que ele acontece?",
    ],
    topicIds: ["rtos-freertos-e-zephyr", "debug-profissional", "arm-cortex-m-em-profundidade"],
  },
  {
    id: "deadlock",
    category: "rtos-concorrencia",
    level: "pleno",
    question: "O que é deadlock, como ele acontece num firmware com RTOS e como você o previne?",
    answer: [
      "Deadlock é quando tasks ficam bloqueadas para sempre, cada uma esperando um recurso que outra segura. Ele exige quatro condições simultâneas: exclusão mútua, posse e espera (segurar um recurso enquanto espera outro), ausência de preempção do recurso e espera circular.",
      "Exemplo típico: a task A pega o mutex do SPI e depois o do I2C; a task B pega o do I2C e depois o do SPI. Se cada uma pegar o primeiro ao mesmo tempo, as duas param. Variantes: pegar duas vezes um mutex não recursivo, ou uma task esperando algo que só outra task bloqueada poderia sinalizar.",
      "Prevenção: impor uma ordem global de aquisição de locks; evitar segurar mais de um lock; reduzir o trecho protegido; e usar uma gatekeeper task, dona exclusiva do recurso, que recebe pedidos por fila, eliminando os locks compartilhados. Tempo limite na aquisição, com tratamento e registro da falha, ajuda a detectar o problema, mas não corrige o desenho.",
      "Diagnóstico: depurador com suporte ao RTOS mostrando o estado e o objeto que bloqueia cada task, ou uma ferramenta de trace do RTOS que mostre a linha do tempo de aquisições.",
    ],
    followUps: [
      "O que é uma gatekeeper task e por que ela elimina essa classe de deadlock?",
      "Um timeout em `xSemaphoreTake` resolve o deadlock ou só o esconde?",
      "Como diferenciar deadlock de starvation olhando um trace?",
    ],
    topicIds: [
      "rtos-freertos-e-zephyr",
      "sistemas-operacionais-e-concorrencia",
      "debug-profissional",
    ],
  },
  {
    id: "filas-x-notificacoes",
    category: "rtos-concorrencia",
    level: "pleno",
    question:
      "No FreeRTOS, quando usar fila, notificação direta de task, event group ou stream buffer?",
    answer: [
      "Fila: passa dados por cópia, com vários produtores e consumidores possíveis, tamanho fixo definido na criação e bloqueio com timeout dos dois lados. É a escolha para comandos e mensagens com conteúdo.",
      "Notificação direta de task: cada task tem um valor de notificação de 32 bits que outra task ou uma ISR pode atualizar (incrementar, setar bits, sobrescrever). É mais leve que semáforo ou fila e serve como semáforo binário ou contador, flags ou caixa de correio de um valor. Limites: só a task dona recebe, não há fila de valores e quem envia não bloqueia esperando espaço.",
      "Event group: espera por combinações de flags (qualquer uma ou todas), útil para sincronizar condições como Wi-Fi conectado e hora válida. Stream buffer e message buffer: fluxos de bytes ou mensagens de tamanho variável com um escritor e um leitor, bons para levar dados de uma ISR de UART para uma task.",
      "No Zephyr existem equivalentes (`k_msgq`, `k_sem`, `k_event`, `k_pipe`); a lógica de escolha é a mesma: quanto dado passa, quantos produtores e consumidores existem e qual o custo aceitável.",
    ],
    followUps: [
      "Quando passar um ponteiro na fila em vez de copiar a struct, e qual o risco?",
      "Como uma ISR acorda uma task usando notificação?",
      "Por que notificação não serve quando há vários consumidores?",
    ],
    topicIds: ["rtos-freertos-e-zephyr", "zephyr-rtos-em-profundidade", "arquitetura-de-firmware"],
  },
  {
    id: "superloop-x-rtos",
    category: "rtos-concorrencia",
    level: "junior",
    question: "Quando um superloop com interrupções basta e quando vale adotar um RTOS?",
    answer: [
      "Superloop (bare-metal): um laço principal que chama módulos em sequência, com interrupções para eventos urgentes e máquinas de estado para operações longas. É simples, ocupa pouca memória, é fácil de analisar e não tem troca de contexto. O ponto fraco: o tempo de resposta de cada módulo depende da soma de todos, e qualquer operação bloqueante trava tudo, então todo código precisa ser não bloqueante.",
      "RTOS: escalonamento preemptivo por prioridade, cada atividade numa task com seu próprio ritmo, APIs bloqueantes com timeout e isolamento de requisitos de tempo. O custo é RAM para a stack de cada task, overhead do kernel e uma nova classe de bugs (corridas, inversão de prioridade, deadlock).",
      "Critérios de decisão: quantas atividades concorrentes com ritmos diferentes existem, a exigência de latência, se há pilhas de conectividade (TCP/IP, BLE e afins costumam pressupor um RTOS), consumo (tickless idle) e experiência do time. Um meio-termo é a arquitetura orientada a eventos com objetos ativos (active objects), que mantém determinismo com estrutura clara.",
    ],
    followUps: [
      "Como evitar que uma escrita lenta em flash trave um superloop?",
      "O que é tickless idle e por que ele importa para baixo consumo?",
      "Como você migraria gradualmente um superloop para RTOS?",
    ],
    topicIds: ["arquitetura-de-firmware", "rtos-freertos-e-zephyr"],
  },

  // ---------------------------------------------------------------- Linux (5)
  {
    id: "componentes-embedded-linux",
    category: "linux",
    level: "junior",
    question: "Quais são os quatro componentes principais de um sistema Linux embarcado?",
    answer: [
      "Toolchain: compilador cruzado, binutils, biblioteca C (glibc, musl ou uClibc-ng) e sysroot para a arquitetura alvo, permitindo compilar no PC para a placa.",
      "Bootloader: frequentemente em estágios (código na ROM do SoC, um primeiro estágio pequeno como o SPL e depois o U-Boot). Inicializa clocks e DRAM, carrega o kernel, o device tree e, se houver, um initramfs, e passa a linha de comando do kernel (bootargs).",
      "Kernel Linux com device tree: o kernel gerencia processos, memória, sistemas de arquivos, rede e drivers; o device tree descreve o hardware que não pode ser descoberto sozinho (periféricos, endereços, interrupções, pinos).",
      "Sistema de arquivos raiz (rootfs): processo init (systemd ou o init do BusyBox), bibliotecas, utilitários, configurações e a sua aplicação. Na prática, esses componentes são gerados e integrados por ferramentas como Buildroot ou Yocto Project.",
    ],
    followUps: [
      "O que acontece entre o código de ROM do SoC e o U-Boot?",
      "Quais os trade-offs entre glibc e musl num sistema embarcado?",
      "Como o kernel descobre qual é o rootfs que deve montar?",
    ],
    topicIds: ["embedded-linux", "buildroot-e-yocto"],
    legacyIndex: 11,
  },
  {
    id: "device-tree",
    category: "linux",
    level: "pleno",
    question: "O que é o device tree e como ele se conecta aos drivers no Linux?",
    answer: [
      "O device tree é uma estrutura de dados que descreve o hardware que o kernel não consegue descobrir sozinho: mapa de memória, periféricos e seus endereços (`reg`), interrupções, clocks, reguladores e configuração de pinos. Os fontes `.dts` e `.dtsi` são compilados pelo `dtc` num binário `.dtb`, que o bootloader entrega ao kernel.",
      'A ligação com o driver é feita pela propriedade `compatible`: o kernel compara o valor do nó com a tabela de compatíveis registrada por cada driver e chama o `probe` do driver correspondente, que lê as demais propriedades do nó. Um nó com `status = "disabled"` é ignorado; `"okay"` habilita.',
      "As propriedades esperadas por cada tipo de dispositivo são documentadas nos bindings, dentro da árvore do kernel em `Documentation/devicetree/bindings`. Overlays (`.dtbo`) permitem acrescentar hardware, como uma placa de expansão, sem recompilar o device tree base.",
      "Para depurar, o device tree efetivamente carregado pode ser lido em `/proc/device-tree` ou `/sys/firmware/devicetree/base`. No Zephyr, o devicetree também existe, mas é processado em tempo de compilação e vira headers gerados, sem análise em tempo de execução.",
    ],
    followUps: [
      "Como o kernel associa um nó do device tree ao driver certo?",
      "Qual a diferença de uso do devicetree no Linux e no Zephyr?",
      "Seu driver não chama `probe`. Que verificações você faz no device tree carregado?",
    ],
    topicIds: ["device-tree-e-drivers-de-kernel", "embedded-linux", "zephyr-rtos-em-profundidade"],
  },
  {
    id: "cross-compilation",
    category: "linux",
    level: "junior",
    question:
      "O que é compilação cruzada e que problemas aparecem quando ela é configurada errado?",
    answer: [
      "É compilar num computador (host, geralmente x86_64) um binário para outra arquitetura (alvo, como ARM, AArch64 ou RISC-V). O compilador é identificado por um prefixo de tripla: `aarch64-linux-gnu-gcc` gera binários para Linux em AArch64; `arm-none-eabi-gcc` gera código bare-metal, sem sistema operacional. O sysroot reúne os headers e bibliotecas do alvo.",
      "Problemas típicos: ABI diferente (por exemplo, hard-float contra soft-float em ARM de 32 bits), binário ligado contra uma glibc mais nova que a da placa (o erro de versão de símbolo GLIBC não encontrada), bibliotecas do host misturadas por engano e build system que detecta características do host em vez do alvo.",
      "A configuração correta passa pelo build system: arquivo de toolchain do CMake (`CMAKE_TOOLCHAIN_FILE`), `--host` no Autotools, arquivo cross no Meson, ou o SDK gerado pelo Yocto ou pela toolchain do Buildroot, que já casam versões com a imagem. Para conferir o resultado, `file` mostra a arquitetura do binário; para testar sem placa, o modo usuário do QEMU executa binários do alvo no PC; para depurar, `gdbserver` na placa e um GDB multiarquitetura no host.",
    ],
    followUps: [
      "Seu binário falha na placa com erro de versão de GLIBC não encontrada. O que aconteceu e como corrigir?",
      "Qual a diferença entre `arm-none-eabi` e `arm-linux-gnueabihf`?",
      "Como executar e testar um binário ARM no seu PC sem a placa?",
    ],
    topicIds: ["embedded-linux", "toolchain-build-e-linker", "buildroot-e-yocto"],
  },
  {
    id: "systemd-journalctl",
    category: "linux",
    level: "junior",
    question:
      "Como você faria a sua aplicação iniciar no boot de um Linux embarcado com systemd, reiniciar se cair e ter logs consultáveis?",
    answer: [
      "Crio uma unidade de serviço em `/etc/systemd/system/app.service`. Em `[Unit]`: descrição e dependências, como `After=network-online.target` com `Wants=network-online.target` se precisar de rede. Em `[Service]`: `ExecStart` com o caminho absoluto, `Restart=on-failure`, `RestartSec`, `User=` com um usuário sem privilégios. Em `[Install]`: `WantedBy=multi-user.target`.",
      "Depois: `systemctl daemon-reload`, `systemctl enable --now app` e `systemctl status app`. Os logs da saída padrão vão para o journal: `journalctl -u app -f` acompanha ao vivo, `-b` limita ao boot atual e `--since` filtra por tempo.",
      "Refinamentos de produção: `WatchdogSec` com notificações `sd_notify` para o systemd reiniciar um serviço travado, não só um que morreu; opções de endurecimento como `NoNewPrivileges` e `ProtectSystem`; e cuidado com o journal persistente em flash, limitando tamanho ou mantendo em RAM para não desgastar o armazenamento.",
    ],
    followUps: [
      "Qual a diferença entre `After=` e `Wants=` ou `Requires=`?",
      "Como usar o watchdog do systemd para reiniciar um serviço travado, e não apenas encerrado?",
      "Como evitar que logs persistentes desgastem o eMMC ou o cartão SD?",
    ],
    topicIds: [
      "programacao-de-sistemas-linux",
      "atualizacao-e-operacao-de-linux-embarcado",
      "linux-e-terminal",
    ],
  },
  {
    id: "permissoes-dev",
    category: "linux",
    level: "junior",
    question:
      "Sua aplicação dá permissão negada ao abrir `/dev/ttyUSB0` ou `/dev/i2c-1`. Como resolver do jeito certo?",
    answer: [
      "Os nós de dispositivo têm dono, grupo e permissões como qualquer arquivo; `ls -l /dev/ttyUSB0` mostra que normalmente pertencem ao root e a um grupo como `dialout` (serial) ou `i2c`, conforme a distribuição. O jeito certo é colocar o usuário da aplicação no grupo: `sudo usermod -aG dialout $USER`. A mudança só vale numa nova sessão de login.",
      "O que não fazer: rodar a aplicação como root ou aplicar `chmod 666` no dispositivo, que some no próximo boot e abre acesso a todos. Para controle fino e permanente, uma regra udev em `/etc/udev/rules.d/` pode definir grupo, modo e um link simbólico estável, como `/dev/meusensor`, casando o fabricante e o produto do adaptador USB; `udevadm info` mostra os atributos e `udevadm control --reload` recarrega as regras.",
      "Em serviços systemd, `User=` e `SupplementaryGroups=` aplicam o mesmo princípio de menor privilégio. Para GPIO, use a interface de dispositivo de caractere com a libgpiod (`gpiodetect`, `gpioset`) em vez da antiga interface sysfs, que está obsoleta.",
    ],
    followUps: [
      "Por que adicionar o usuário ao grupo não tem efeito no terminal que já estava aberto?",
      "Como escrever uma regra udev que crie `/dev/meusensor` só para um adaptador USB específico?",
      "Por que a interface sysfs de GPIO foi substituída pelo dispositivo de caractere?",
    ],
    topicIds: [
      "linux-e-terminal",
      "programacao-de-sistemas-linux",
      "device-tree-e-drivers-de-kernel",
    ],
  },

  // ---------------------------------------------------------------- Redes e IoT (5)
  {
    id: "tcp-x-udp",
    category: "redes-iot",
    level: "junior",
    question: "Quais as diferenças entre TCP e UDP e quando cada um faz sentido em IoT?",
    answer: [
      "TCP é orientado a conexão (handshake de três vias), entrega um fluxo de bytes confiável e ordenado, com retransmissão, controle de fluxo e de congestionamento. O preço: mais estado e memória, latência de conexão e bloqueio de cabeça de fila (um segmento perdido segura os seguintes). Por ser fluxo de bytes, não preserva limites de mensagem: a aplicação precisa de framing.",
      "UDP envia datagramas independentes, sem garantia de entrega, ordem ou ausência de duplicatas, com cabeçalho mínimo. Preserva os limites de cada mensagem e suporta broadcast e multicast. Confiabilidade, se necessária, fica por conta da aplicação.",
      "Em IoT: MQTT roda sobre TCP; CoAP roda sobre UDP e implementa confirmação própria com mensagens confirmáveis; DNS e descoberta local costumam usar UDP; telemetria em que só o dado mais recente importa tolera perdas e se dá bem com UDP. Em MCUs, as janelas e buffers do TCP pesam na RAM. E conexões longas atrás de NAT precisam de keepalive, senão o mapeamento expira e a conexão morre sem aviso.",
    ],
    followUps: [
      "Por que você precisa de framing ao mandar mensagens sobre TCP?",
      "Como o CoAP obtém confiabilidade sobre UDP?",
      "O que acontece com uma conexão TCP ociosa atrás de um NAT doméstico?",
    ],
    topicIds: ["redes-de-computadores", "mqtt-coap-e-protocolos-iot"],
  },
  {
    id: "mqtt-qos-e-lwt",
    category: "redes-iot",
    level: "junior",
    question:
      "Explique os níveis de QoS do MQTT, mensagens retidas e Last Will and Testament (LWT).",
    answer: [
      "MQTT é publish/subscribe com um broker no meio. Tópicos são hierárquicos (`fabrica/linha1/temperatura`) e assinaturas aceitam curingas `+` (um nível) e `#` (vários níveis no fim).",
      "QoS 0: no máximo uma vez, sem confirmação. QoS 1: pelo menos uma vez, com PUBACK; duplicatas são possíveis, então o consumidor precisa ser idempotente. QoS 2: exatamente uma vez, com quatro mensagens (PUBLISH, PUBREC, PUBREL, PUBCOMP), mais lento e com mais estado. O QoS vale por trecho (publicador e broker, broker e assinante); a entrega final usa o menor entre o QoS da publicação e o da assinatura.",
      "Mensagem retida: o broker guarda a última mensagem retida do tópico e a entrega imediatamente a quem assinar, útil para estado atual. LWT: no CONNECT o cliente registra uma mensagem de testamento; se ele desconectar sem DISCONNECT limpo (queda de rede, keepalive expirado), o broker a publica. O padrão de status é LWT retido com offline e, ao conectar, o próprio dispositivo publica online retido.",
      "Segurança: TLS, autenticação por cliente e ACL por tópico. Brokers públicos de teste expõem os dados a qualquer um e só servem para experimentos sem dado real; para desenvolvimento, prefira um Mosquitto local em Docker.",
    ],
    followUps: [
      "O dispositivo publica com QoS 1 e o assinante assinou com QoS 0. Com que QoS a mensagem chega?",
      "Como combinar LWT e mensagem retida para mostrar status online e offline confiável?",
      "Por que QoS 1 exige que o consumidor seja idempotente?",
    ],
    topicIds: ["mqtt-coap-e-protocolos-iot", "conectividade-iot-e-telemetria"],
  },
  {
    id: "reconexao-com-backoff",
    category: "redes-iot",
    level: "pleno",
    question: "Como um dispositivo IoT deve se reconectar quando perde a rede ou o servidor cai?",
    answer: [
      "Com backoff exponencial limitado e jitter: a espera cresce a cada falha (por exemplo, dobrando) até um teto, e um componente aleatório espalha as tentativas. Sem jitter, quando o servidor volta, milhares de dispositivos tentam no mesmo instante (efeito manada) e o derrubam de novo. Depois de um período estável conectado, o backoff volta ao valor inicial.",
      "Cada camada tem sua máquina de estados: associação Wi-Fi ou registro na rede celular, IP (DHCP), DNS, TLS e a sessão MQTT. Diagnosticar e registrar em que camada falhou ajuda muito em campo. Tudo deve ser não bloqueante para o restante do firmware seguir funcionando.",
      "Enquanto offline: buffer local limitado (RAM ou flash) com política de descarte explícita, como manter os mais recentes ou subamostrar; não recarregar o watchdog às cegas durante a espera nem ficar preso num laço de tentativas. Em dispositivos a bateria, tentativas agressivas esgotam a carga, então o teto do backoff e o sono entre tentativas fazem parte do orçamento de energia.",
      "Para testar sem hardware: rode o broker localmente em Docker, derrube e suba o contêiner, bloqueie a porta no firewall e simule latência, observando os logs do cliente.",
    ],
    followUps: [
      "Por que o jitter é essencial quando há milhares de dispositivos?",
      "Que dados você guardaria offline e qual política usaria quando o buffer enchesse?",
      "Como testar a reconexão de forma reproduzível no seu computador?",
    ],
    topicIds: [
      "conectividade-iot-e-telemetria",
      "mqtt-coap-e-protocolos-iot",
      "arquitetura-de-firmware",
    ],
  },
  {
    id: "tls-no-mcu",
    category: "redes-iot",
    level: "pleno",
    question: "Quais os custos e cuidados de rodar TLS num microcontrolador?",
    answer: [
      "Memória: o TLS permite registros de até 16 KB de texto, então os buffers de entrada e saída podem consumir muito da RAM de um MCU; extensões que reduzem o tamanho máximo do fragmento ajudam, mas dependem do suporte do servidor. A biblioteca (mbedTLS e wolfSSL são exemplos comuns) também ocupa flash considerável, e o handshake precisa de memória para certificados e criptografia assimétrica.",
      "Tempo e energia: o handshake usa criptografia assimétrica, que pode levar muito tempo num MCU sem acelerador. ECDHE com ECDSA costuma ser mais leve que RSA em memória e processamento; aceleradores de hardware e retomada de sessão evitam handshakes completos a cada conexão.",
      "Certificados: valide a cadeia do servidor contra CAs raiz embarcadas e verifique o nome do host; nunca desligue a verificação para testar e esqueça assim em produção. Validar a validade exige hora correta, obtida por RTC ou SNTP, o que cria um problema de primeiro boot que precisa ser pensado. Planeje a rotação: CAs expiram ou mudam, então embarque mais de uma raiz e tenha um caminho de atualização.",
      "Autenticação do dispositivo: TLS mútuo com chave privada única por dispositivo, idealmente gerada e guardada num elemento seguro ou em armazenamento protegido, nunca uma chave compartilhada pela frota inteira. Prefira TLS 1.3 quando os dois lados suportam.",
    ],
    followUps: [
      "Por que o dispositivo precisa saber a hora certa para validar um certificado e o que fazer no primeiro boot?",
      "O que acontece com a frota se a CA raiz embarcada expirar ou for trocada?",
      "Quais as vantagens de ECDSA sobre RSA num MCU?",
    ],
    topicIds: [
      "tls-e-certificados-em-dispositivos",
      "modelagem-de-ameacas-e-criptografia",
      "conectividade-iot-e-telemetria",
    ],
  },
  {
    id: "ble-gatt",
    category: "redes-iot",
    level: "junior",
    question: "Como os dados são organizados e trocados numa conexão Bluetooth Low Energy (GATT)?",
    answer: [
      "GAP cuida de anúncio, varredura e conexão (papéis periférico e central). Depois de conectados, os dados seguem o GATT, construído sobre o protocolo ATT: o servidor expõe serviços, cada serviço contém características, e cada característica tem valor, propriedades (leitura, escrita, notify, indicate) e descritores.",
      "Serviços e características são identificados por UUID: 16 bits para os definidos pelo Bluetooth SIG (Battery Service é 0x180F, Heart Rate é 0x180D) e 128 bits para os próprios. O cliente só recebe notificações depois de escrever no descritor CCCD da característica.",
      "Notify envia sem confirmação; indicate exige confirmação no nível ATT, é mais confiável e mais lento. A vazão real fica bem abaixo da taxa do rádio e depende do intervalo de conexão, do MTU negociado, da extensão de tamanho de dados e de quantos pacotes cabem por evento de conexão. Os parâmetros de conexão também definem o compromisso entre consumo e latência.",
      "Segurança: pareamento e bonding com LE Secure Connections, e características sensíveis exigindo criptografia ou autenticação para leitura e escrita.",
    ],
    followUps: [
      "Qual a diferença entre notify e indicate e quando usar cada um?",
      "Como o intervalo de conexão afeta consumo e latência?",
      "Por que a vazão BLE do seu projeto é muito menor que a taxa nominal do rádio?",
    ],
    topicIds: ["bluetooth-low-energy", "conectividade-iot-e-telemetria"],
  },

  // ---------------------------------------------------------------- Segurança (4)
  {
    id: "ota-segura-queda-de-energia",
    category: "seguranca",
    level: "pleno",
    question:
      "Como funciona uma atualização OTA que sobrevive a queda de energia em qualquer momento?",
    answer: [
      "A base é nunca sobrescrever a única imagem que funciona. Com dois slots (A/B, ou primário e secundário), o firmware atual baixa a nova imagem no slot inativo. Queda de energia durante o download apenas deixa um slot incompleto, que é descartado ou retomado.",
      "Antes de marcar a imagem como candidata, verifica-se integridade (hash) e autenticidade (assinatura digital, com a chave pública guardada no bootloader). O bootloader verifica de novo antes de executar, porque não pode confiar na aplicação que baixou a imagem.",
      "A nova imagem é marcada como pendente e o sistema reinicia. O bootloader a executa em modo de teste; a aplicação roda um autoteste (periféricos, conectividade, capacidade de receber a próxima atualização) e só então se confirma como válida. Se houver reset antes da confirmação (travamento, watchdog, falta de energia), o bootloader volta para a imagem anterior. O ESP-IDF, com partições `ota_0` e `ota_1` e rollback, e o MCUboot, com troca de slots, são exemplos dessa abordagem.",
      "Detalhes que separam um projeto robusto: metadados atualizados de forma atômica (registros com contador e CRC, nunca apagar a única cópia), algoritmo de troca que pode ser retomado após queda no meio, e proteção contra downgrade com contador de versão monotônico, para que ninguém instale uma versão antiga e vulnerável assinada legitimamente.",
    ],
    followUps: [
      "Por que verificar a assinatura no bootloader, e não só na aplicação que baixou a imagem?",
      "Como impedir a instalação de uma versão antiga e vulnerável, mas legitimamente assinada?",
      "O que acontece se faltar energia no meio da troca de slots?",
    ],
    topicIds: ["bootloaders-e-ota", "seguranca-de-firmware", "memoria-flash-e-armazenamento"],
    legacyIndex: 12,
  },
  {
    id: "secure-boot",
    category: "seguranca",
    level: "pleno",
    question: "O que é secure boot, o que ele garante e o que ele não garante?",
    answer: [
      "Secure boot é uma cadeia de confiança: um primeiro estágio imutável (ROM do chip ou bootloader travado) verifica a assinatura do próximo estágio com uma chave pública, ou o hash dela, gravada em memória OTP ou eFuses; cada estágio verifica o seguinte antes de executá-lo. Só roda código assinado pela chave privada do fabricante do produto.",
      "Ele garante autenticidade e integridade, não confidencialidade: o firmware continua legível na flash. Para impedir leitura e cópia é preciso criptografia de flash e proteção de leitura, que são recursos separados.",
      "Pontos que costumam derrubar a proteção: portas de depuração (SWD/JTAG) abertas em produção, que permitem contornar tudo; chave privada mal guardada (ela deve ficar offline, num HSM ou serviço de assinatura com acesso controlado, nunca no repositório nem em logs de CI); ausência de plano de revogação de chave; e confundir chaves de desenvolvimento e de produção. Gravar eFuses é irreversível, então o procedimento precisa ser testado antes.",
      "Ataques físicos como injeção de falhas (glitching) podem pular verificações; se fazem parte do modelo de ameaças, exigem contramedidas específicas. Exemplos de implementações: o secure boot do ESP32, o MCUboot e as soluções dos fabricantes de MCU com TrustZone.",
    ],
    followUps: [
      "Qual a diferença entre secure boot e criptografia de flash?",
      "Onde fica a chave privada de assinatura e quem pode usá-la?",
      "Por que deixar a SWD aberta anula o secure boot?",
    ],
    topicIds: ["seguranca-de-firmware", "bootloaders-e-ota", "modelagem-de-ameacas-e-criptografia"],
  },
  {
    id: "armazenamento-de-segredos",
    category: "seguranca",
    level: "pleno",
    question: "Como um dispositivo deve guardar chaves, senhas e certificados?",
    answer: [
      "Primeiro, o que não fazer: segredo fixo no código-fonte ou idêntico em toda a frota. Basta extrair a flash de uma unidade para comprometer todas. O ideal é credencial única por dispositivo, provisionada na produção, de preferência com criptografia assimétrica para que o dispositivo guarde apenas a própria chave privada.",
      "Opções de armazenamento, da mais forte para a mais simples: elemento seguro externo, que gera e guarda a chave sem permitir exportá-la e faz as operações criptográficas internamente; recursos do próprio MCU, como TrustZone-M com armazenamento protegido, OTP e criptografia de flash com chave em eFuse; e, em Linux embarcado, TPM ou um ambiente de execução confiável. Tudo isso perde valor se a depuração ficar aberta e a proteção de leitura desligada.",
      "Ciclo de vida: plano de rotação e revogação, tokens de curta duração quando possível e registro de qual credencial está em qual dispositivo. No desenvolvimento: segredos fora do Git (`.gitignore`, varredura de segredos no repositório) e guardados no cofre de segredos do CI.",
    ],
    followUps: [
      "Por que uma chave simétrica igual em toda a frota é um risco sistêmico?",
      "Como funciona o provisionamento de credenciais únicas na linha de produção?",
      "O que um elemento seguro faz que a flash criptografada não faz?",
    ],
    topicIds: [
      "seguranca-de-firmware",
      "modelagem-de-ameacas-e-criptografia",
      "tls-e-certificados-em-dispositivos",
    ],
  },
  {
    id: "modelagem-de-ameacas-de-dispositivo",
    category: "seguranca",
    level: "pleno",
    question: "Como você faria a modelagem de ameaças de um dispositivo IoT?",
    answer: [
      "Começo pelo sistema inteiro, não só pelo firmware: diagrama de fluxo de dados com dispositivo, aplicativo, nuvem, servidor de atualização, linha de produção e portas físicas. Listo os ativos (chaves, dados do usuário, firmware, disponibilidade do serviço, funções de segurança física), as fronteiras de confiança e os pontos de entrada (rádio, USB, UART de debug, OTA, acesso físico).",
      "Para enumerar ameaças, uso STRIDE em cada elemento e fluxo: falsificação de identidade (Spoofing), adulteração (Tampering), repúdio, vazamento de informação, negação de serviço e elevação de privilégio. Cada ameaça recebe uma estimativa de probabilidade e impacto para priorizar.",
      "Para as prioritárias, defino mitigações concretas (secure boot, OTA assinada, TLS mútuo, depuração travada, validação de entrada e fuzzing, limitação de tentativas, menor privilégio) e registro explicitamente o risco residual aceito. O modelo é revisado a cada mudança relevante.",
      "Como referências: o OWASP IoT, a ETSI EN 303 645 (base para IoT de consumo, com itens como não usar senha padrão universal, ter política de divulgação de vulnerabilidades e manter o software atualizado) e o panorama do Regulamento (UE) 2024/2847, o Cyber Resilience Act. Isso orienta o trabalho; conformidade é uma avaliação formal à parte.",
    ],
    followUps: [
      "Aplique STRIDE à porta UART de debug deixada acessível na placa de produção.",
      "Como priorizar ameaças com orçamento e prazo limitados?",
      "Que exigências básicas a ETSI EN 303 645 traz para IoT de consumo?",
    ],
    topicIds: [
      "modelagem-de-ameacas-e-criptografia",
      "seguranca-de-firmware",
      "normas-e-regulamentacao",
    ],
  },

  // ---------------------------------------------------------------- Qualidade e Git (4)
  {
    id: "testar-firmware-sem-hardware",
    category: "qualidade-git",
    level: "junior",
    question: "Como você testa firmware sem ter a placa em mãos?",
    answer: [
      "Pela arquitetura: separo a lógica pura (parsers, máquinas de estado, filtros, codificação de protocolo, regras de negócio) do acesso ao hardware, que fica atrás de uma camada fina de abstração. A lógica compila e roda no PC.",
      "Testes unitários no host com frameworks como Unity com CMock, GoogleTest ou o ztest do Zephyr, usando dublês (mocks e fakes) no lugar da HAL e do tempo. No PC dá para usar sanitizers e medir cobertura com gcov, o que encontra bugs que no alvo passariam despercebidos.",
      "Para o firmware inteiro: emuladores e simuladores. O QEMU e o Renode executam o binário real em placas suportadas, e o Renode permite roteirizar periféricos; o Wokwi simula placas populares e componentes; o Zephyr tem o alvo `native_sim`, que roda a aplicação como processo do PC. Dados reais gravados (capturas de sensor ou do analisador lógico) podem ser reproduzidos nos testes.",
      "O que sobra, como temporização real, analógico e interação elétrica, fica para testes em hardware (HIL), que entram no fim da pirâmide, não no começo.",
    ],
    followUps: [
      "Como isolar uma chamada `HAL_GPIO_ReadPin` para testar a lógica que depende dela?",
      "O que um emulador como o Renode cobre que testes unitários no host não cobrem?",
      "Por que testes no host com sanitizers encontram bugs que o alvo não mostra?",
    ],
    topicIds: ["testes-de-firmware", "hil-e-automacao-de-testes", "arquitetura-de-firmware"],
  },
  {
    id: "merge-x-rebase",
    category: "qualidade-git",
    level: "junior",
    question: "Qual a diferença entre `git merge` e `git rebase` e quando usar cada um?",
    answer: [
      "`git merge` junta dois históricos criando um commit de merge, preservando a história como aconteceu (não linear). É seguro em branches compartilhados porque não reescreve commits existentes.",
      "`git rebase` reaplica os seus commits sobre uma nova base, gerando commits novos (novos hashes) e um histórico linear. Conflitos são resolvidos commit a commit. O rebase interativo (`git rebase -i`) serve para organizar commits locais antes de abrir o pull request: juntar, reordenar e reescrever mensagens.",
      "A regra de ouro: não faça rebase de commits que outras pessoas já baixaram e usam, a menos que todos combinem; se precisar publicar um branch reescrito, use `git push --force-with-lease`, que se recusa a sobrescrever trabalho remoto que você não viu. A escolha entre merge, rebase ou squash é política do time; o que importa é consistência e commits atômicos, que facilitam revisão e `git bisect`.",
    ],
    followUps: [
      "O que `git push --force-with-lease` protege que `--force` não protege?",
      "Como recuperar um branch depois de um rebase que deu errado?",
      "Por que commits pequenos e atômicos ajudam o `git bisect`?",
    ],
    topicIds: ["git-e-github"],
  },
  {
    id: "o-que-um-ci-de-firmware-roda",
    category: "qualidade-git",
    level: "pleno",
    question:
      "O que um pipeline de CI para firmware deveria rodar a cada pull request e a cada release?",
    answer: [
      "Build reprodutível: contêiner com a toolchain em versão fixada, compilando todas as placas e configurações relevantes (debug e release) com avisos tratados como erro. Checagem de formatação e análise estática (avisos do compilador, cppcheck, clang-tidy ou equivalentes).",
      "Testes: unitários no host com sanitizers e cobertura; testes em emulador (Renode, QEMU ou `native_sim` do Zephyr) para o binário real; e, quando houver bancada, um estágio HIL num runner próprio que grava a placa, executa a suíte e controla a alimentação.",
      "Orçamento de memória: relatório de flash e RAM a partir do `size` ou do arquivo map, falhando o PR que ultrapassar um limite definido. Isso pega regressões que ninguém nota na revisão.",
      "Na release: artefatos versionados (binário, ELF com símbolos, arquivo map, versão gerada a partir do Git, checksums e SBOM) e assinatura num job protegido, com a chave num cofre ou HSM, nunca no repositório. O ELF e o map guardados permitem decodificar crash dumps de campo depois.",
    ],
    followUps: [
      "Por que guardar o ELF com símbolos e o arquivo map de cada release?",
      "Como evitar que a chave de assinatura vaze pelo CI?",
      "Como detectar automaticamente que um PR aumentou demais o uso de RAM?",
    ],
    topicIds: ["ci-cd-para-firmware", "testes-de-firmware", "hil-e-automacao-de-testes"],
  },
  {
    id: "analise-estatica-e-misra",
    category: "qualidade-git",
    level: "pleno",
    question: "O que é análise estática e o que significa seguir MISRA C num projeto?",
    answer: [
      "Análise estática examina o código sem executá-lo e aponta classes de defeitos: desreferência de ponteiro nulo, acesso fora dos limites, variável não inicializada, comportamento indefinido, conversões perigosas e código morto. Vai dos avisos do compilador (`-Wall -Wextra -Wconversion`, `-fanalyzer` no GCC) a ferramentas como cppcheck e clang-tidy, além de analisadores comerciais.",
      "MISRA C é um conjunto de diretrizes que define um subconjunto mais seguro de C para sistemas críticos. Nasceu na indústria automotiva e hoje aparece em vários setores, muitas vezes junto de normas de segurança funcional como ISO 26262 e IEC 61508. As regras se dividem em obrigatórias, requeridas e consultivas, e restringem, por exemplo, memória dinâmica e conversões implícitas.",
      "Seguir MISRA é um processo, não só uma ferramenta: matriz de conformidade, desvios justificados e aprovados formalmente quando uma regra requerida não pode ser cumprida, e verificação por ferramenta somada à revisão, já que algumas regras não são verificáveis automaticamente de forma completa.",
      "Em código legado com milhares de alertas, a estratégia realista é registrar uma linha de base, impedir alertas novos no CI e reduzir o estoque aos poucos, priorizando as classes mais perigosas.",
    ],
    followUps: [
      "O que é um desvio MISRA e como documentá-lo?",
      "Como introduzir análise estática num código legado com milhares de alertas?",
      "Por que nenhuma ferramenta sozinha garante conformidade total com MISRA?",
    ],
    topicIds: [
      "padroes-de-codigo-e-analise-estatica",
      "ci-cd-para-firmware",
      "normas-e-regulamentacao",
    ],
  },

  // ---------------------------------------------------------------- IA e Edge AI (5)
  {
    id: "quantizacao-int8",
    category: "ia-edge",
    level: "pleno",
    question: "O que é quantização INT8 em TinyML e por que ela é tão usada em microcontroladores?",
    answer: [
      "Quantização representa pesos e ativações em inteiros de 8 bits em vez de float32, por um mapeamento afim: `real = escala × (q - zero_point)`. Os pesos costumam ser quantizados por canal e as ativações por tensor. Na quantização pós-treinamento, um conjunto de dados representativo calibra as faixas das ativações; se a perda for grande, parte-se para treinamento ciente de quantização (quantization-aware training).",
      "Benefícios: os pesos ficam cerca de quatro vezes menores que em float32, cabendo na flash; as ativações ocupam menos RAM (a tensor arena); e a aritmética inteira é rápida em MCUs sem FPU ou com instruções SIMD inteiras. A perda de acurácia geralmente é pequena, mas é preciso medir sempre: no conjunto de teste e no próprio dispositivo, comparando as saídas do modelo quantizado no PC e no MCU.",
      "A aceleração SIMD inteira depende do núcleo: Cortex-M4 e M7 têm a extensão DSP, o M33 tem quando implementado com ela, e o M55 traz Helium (MVE). Cortex-M0 e M0+ não têm essas instruções; neles o ganho vem principalmente de evitar ponto flutuante emulado e de economizar memória. Bibliotecas de kernels otimizados, como a CMSIS-NN usada pelo LiteRT para microcontroladores (antigo TensorFlow Lite for Microcontrollers), exploram essas extensões.",
      "Confira também se todos os operadores do modelo têm versão INT8 no runtime escolhido; um operador sem suporte pode inviabilizar a conversão.",
    ],
    followUps: [
      "O que é o zero-point e por que ele existe?",
      "Quando você partiria para quantization-aware training?",
      "Como verificar que o modelo no MCU produz as mesmas saídas que no PC?",
    ],
    topicIds: ["edge-ai-e-tinyml", "arm-cortex-m-em-profundidade", "dados-e-avaliacao-de-modelos"],
    legacyIndex: 13,
  },
  {
    id: "llm-em-firmware-critico",
    category: "ia-edge",
    level: "pleno",
    question:
      "Como você garante qualidade e segurança ao usar LLMs no desenvolvimento de firmware crítico?",
    answer: [
      "A IA é copiloto, não fonte de verdade, e a responsabilidade pelo código continua sendo do engenheiro. Dou contexto preciso (trechos do datasheet e do reference manual, mapa de registradores, padrão de código do projeto) e peço mudanças pequenas e revisáveis. Endereços de registradores, campos de bits e temporizações gerados por LLM são conferidos sempre no documento oficial, porque alucinação nesses detalhes é comum e silenciosa.",
      "Verificação igual à de qualquer código, ou mais rigorosa: compilação com avisos fortes (`-Wall -Wextra -Werror`), análise estática e checagem de MISRA quando aplicável, testes unitários com casos de borda revisados por humano e medição em bancada (analisador lógico, osciloscópio) para temporização e protocolos.",
      "Revisão humana com atenção redobrada a concorrência, gestão de memória, caminhos de erro e segurança. Em contextos com normas de segurança funcional, o código gerado passa pela mesma rastreabilidade de requisito a teste e pelo mesmo processo de verificação exigido do resto.",
      "Política e dados: siga a política da empresa sobre uso de IA, não cole código proprietário, segredos ou dados pessoais em serviços externos sem autorização (lembrando da LGPD) e fique atento a questões de licença do código sugerido.",
    ],
    followUps: [
      "Como você detectaria que o LLM inventou um bit de registrador?",
      "Que informações da empresa você não colocaria num prompt de serviço externo?",
      "Como usar IA para gerar testes sem que os testes apenas confirmem um código errado?",
    ],
    topicIds: [
      "ia-como-copiloto-de-engenharia",
      "etica-privacidade-e-lgpd-com-ia",
      "testes-de-firmware",
    ],
    legacyIndex: 14,
  },
  {
    id: "overfitting-e-validacao",
    category: "ia-edge",
    level: "junior",
    question:
      "O que é overfitting, como detectá-lo e qual armadilha é típica em dados de sensores?",
    answer: [
      "Overfitting é quando o modelo memoriza o conjunto de treino, inclusive ruído, e não generaliza: o desempenho no treino é alto e na validação é bem pior. Detecta-se separando treino, validação e teste, acompanhando curvas de aprendizado e, com poucos dados, usando validação cruzada. O conjunto de teste só é usado no fim, uma vez.",
      "A armadilha típica com sensores é o vazamento de dados (data leakage): janelas sobrepostas da mesma gravação, da mesma máquina ou da mesma pessoa caem tanto no treino quanto no teste, e o modelo parece ótimo porque reconhece a sessão, não o fenômeno. A divisão precisa ser por sessão, dispositivo, máquina ou pessoa.",
      "Remédios: mais dados e mais variados (outras unidades, condições e posições de montagem), aumento de dados, regularização (L2, dropout), modelo menor e parada antecipada. E validar com dados do dispositivo real, porque a distribuição em campo costuma diferir da coleta de laboratório.",
    ],
    followUps: [
      "Por que dividir janelas sobrepostas aleatoriamente entre treino e teste infla as métricas?",
      "Quando usar validação cruzada em vez de um único conjunto de validação?",
      "O que é deriva de dados depois do deploy e como monitorá-la num dispositivo?",
    ],
    topicIds: ["fundamentos-de-machine-learning", "dados-e-avaliacao-de-modelos"],
  },
  {
    id: "matriz-de-confusao-e-recall",
    category: "ia-edge",
    level: "junior",
    question:
      "Explique matriz de confusão, precisão e recall. Por que acurácia pode enganar num detector de falhas?",
    answer: [
      "A matriz de confusão cruza a classe real com a prevista: verdadeiros positivos (VP), falsos positivos (FP), falsos negativos (FN) e verdadeiros negativos (VN). Precisão = VP / (VP + FP): das vezes que o modelo disse falha, quantas eram falha. Recall = VP / (VP + FN): das falhas reais, quantas ele pegou. O F1 é a média harmônica das duas.",
      "Acurácia engana com classes desbalanceadas: se só 1 em cada 100 amostras é falha, um modelo que sempre responde normal acerta 99 de cada 100 e não detecta nenhuma falha, com recall zero.",
      "A escolha do limiar depende do custo de cada erro. Em manutenção preditiva, perder uma falha (FN) pode ser caro, o que puxa para recall alto; alarmes falsos demais (FP) fazem a equipe ignorar o sistema, o que puxa para precisão. Curvas precisão-recall ajudam a escolher o ponto de operação e são mais informativas que a ROC quando a classe positiva é rara. Em problemas multiclasse, olhe as métricas por classe.",
    ],
    followUps: [
      "Num detector de falha de rolamento, você priorizaria precisão ou recall? Justifique.",
      "Como o limiar de decisão troca precisão por recall?",
      "Por que a curva precisão-recall é mais informativa que a ROC com classes muito desbalanceadas?",
    ],
    topicIds: [
      "dados-e-avaliacao-de-modelos",
      "fundamentos-de-machine-learning",
      "estatistica-e-probabilidade-aplicadas",
    ],
  },
  {
    id: "nyquist-e-aliasing-na-coleta",
    category: "ia-edge",
    level: "pleno",
    question:
      "Você vai coletar vibração de uma máquina para treinar um modelo. Como escolhe a taxa de amostragem e evita aliasing?",
    answer: [
      "Pelo teorema da amostragem, a taxa precisa ser maior que o dobro da maior frequência presente no sinal; metade da taxa é a frequência de Nyquist. Componentes acima dela não desaparecem: dobram para dentro da banda e aparecem como frequências falsas mais baixas (aliasing), e não podem ser removidos depois de amostrados.",
      "Por isso o fenômeno define a taxa. Falhas de rolamento e engrenagem geram componentes da ordem de kHz, então a amostragem também precisa estar na faixa de kHz (o ADXL345, por exemplo, tem taxa de saída configurável até 3,2 kHz). Amostrar a 100 Hz dá Nyquist de 50 Hz: inútil para rolamentos, e a energia de alta frequência ainda contamina a banda baixa.",
      "Antes do ADC entra um filtro anti-aliasing passa-baixa; em sensores MEMS digitais, configure taxa de saída e largura de banda do filtro interno de forma coerente. Como filtros reais não são ideais, use margem: taxa algumas vezes maior que a banda de interesse.",
      "Na implementação, dispare o ADC por timer com DMA, e não com `delay` num laço, para ter intervalo de amostragem estável; registre a taxa junto com os dados; e use exatamente a mesma configuração na coleta e no dispositivo em produção.",
    ],
    followUps: [
      "Um motor gira a 3000 rpm. Qual a frequência fundamental de rotação e que taxa você usaria para ver até a décima harmônica?",
      "Por que disparar o ADC por timer com DMA é melhor que `delay` num laço?",
      "Se o sensor já tem filtro digital interno, ainda é preciso se preocupar com aliasing?",
    ],
    topicIds: ["sinais-e-sistemas", "dsp-pratico", "edge-ai-e-tinyml"],
  },

  // ---------------------------------------------------------------- Comportamental (5)
  {
    id: "star-bug-dificil",
    category: "comportamental",
    level: "junior",
    question: "Conte sobre o bug mais difícil que você já resolveu.",
    answer: [
      "Estruture com STAR (Situação, Tarefa, Ação, Resultado) e use um caso real seu: projeto de faculdade, pessoal ou de estágio servem. Situação em uma ou duas frases: o sistema, o sintoma e o impacto (por exemplo, travava de forma intermitente depois de horas ligado). Tarefa: qual era a sua responsabilidade.",
      "A Ação é o centro da resposta e deve mostrar método: como você reproduziu o problema, que hipóteses levantou e como descartou cada uma, que instrumentos usou (depurador, analisador lógico, logs, `git bisect`) e o que aprendeu no caminho. Diga eu para o que você fez e nós para o que foi do time; o entrevistador quer saber a sua parte.",
      "Resultado: a causa raiz, a correção, como você verificou que resolveu a causa e não só o sintoma, e o que mudou para o problema não voltar (teste de regressão, alerta, revisão de processo). Se citar números, use apenas os que você realmente mediu.",
      "Prepare de três a quatro histórias assim antes da entrevista, cada uma com cerca de dois minutos, e ensaie em voz alta. Evite histórias sem método, do tipo era só um erro de digitação.",
    ],
    followUps: [
      "Como você soube que a correção resolveu a causa e não só o sintoma?",
      "O que você faria diferente hoje?",
      "Que teste ou alerta você adicionou para o bug não voltar?",
    ],
    topicIds: [
      "simulacao-de-entrevistas",
      "debug-profissional",
      "comunicacao-tecnica-e-documentacao",
    ],
  },
  {
    id: "erro-que-voce-cometeu",
    category: "comportamental",
    level: "junior",
    question: "Fale de um erro que você cometeu e do que aprendeu com ele.",
    answer: [
      "A pergunta avalia responsabilidade, honestidade e capacidade de aprender. Escolha um erro real, de impacto moderado: nem catastrófico, nem falso (respostas como sou perfeccionista demais soam ensaiadas e evasivas).",
      "Roteiro: o que aconteceu, descrito de forma objetiva; a sua parte, assumida sem culpar terceiros; como o erro foi descoberto e o que você fez para conter o impacto, com destaque para comunicar cedo; por que ele aconteceu (qual lacuna de processo, conhecimento ou verificação permitiu o erro).",
      "Feche com a mudança concreta que você adotou (checklist, teste automatizado, revisão antes de gravar uma placa, conferir o datasheet antes de assumir um limite) e com a evidência de que funcionou. Temas típicos para escolher entre os seus casos reais: subestimar uma tarefa, publicar uma mudança sem testar no hardware, deixar de ler uma nota de errata.",
    ],
    followUps: [
      "Como você comunicou o problema para o time ou para o cliente?",
      "Que mudança de processo você adotou depois?",
      "Esse tipo de erro voltou a acontecer?",
    ],
    topicIds: ["simulacao-de-entrevistas", "comunicacao-tecnica-e-documentacao"],
  },
  {
    id: "aprender-algo-novo-rapido",
    category: "comportamental",
    level: "junior",
    question: "Conte sobre uma vez em que você precisou aprender algo novo rapidamente.",
    answer: [
      "O que se avalia aqui é o seu método de aprendizado. Use STAR com um caso real (uma família de MCU nova, um protocolo, uma ferramenta, um RTOS) e deixe claro o objetivo e o prazo.",
      "Na Ação, mostre a sequência: partir do objetivo concreto; ir à documentação oficial e ao datasheet; montar o menor exemplo funcionando (piscar um LED, um loopback, um teste mínimo); comparar com uma implementação de referência; fazer perguntas específicas a quem sabe ou à comunidade; e registrar notas. Se usou IA como tutor, diga como conferiu as respostas na fonte oficial.",
      "No Resultado, mostre a entrega e o que ficou de aprendizado reutilizável. Também vale mostrar que você sabe identificar o que ainda não sabe e quando pedir ajuda em vez de insistir sozinho.",
    ],
    followUps: [
      "Como você sabe quando já aprendeu o suficiente para entregar?",
      "Como usa IA para aprender sem absorver erros?",
      "Qual foi a última coisa técnica que você aprendeu por conta própria?",
    ],
    topicIds: [
      "simulacao-de-entrevistas",
      "como-estudar-engenharia",
      "ia-como-copiloto-de-engenharia",
    ],
  },
  {
    id: "discordar-em-code-review",
    category: "comportamental",
    level: "junior",
    question: "Como você lida com uma discordância técnica num code review?",
    answer: [
      "Princípios: discutir o código, não a pessoa; perguntar antes de afirmar, para entender o contexto (o que levou a essa escolha?); e apoiar o argumento em evidência, como datasheet, medição, teste, norma ou o guia de estilo do projeto, propondo uma alternativa concreta.",
      "Separe o que bloqueia do que é preferência. Bug, risco de segurança e violação de requisito justificam insistir; estilo deve ser resolvido pelo formatador e pelo guia do time, não por opinião. Quando a troca de comentários empaca, mude para uma conversa síncrona, proponha um experimento que decida a questão ou envolva o responsável técnico.",
      "Depois de decidido, comprometa-se com a decisão mesmo que não fosse a sua. E o outro lado também conta: receber críticas sem defensividade e agradecer revisões cuidadosas. Para a entrevista, ilustre com um caso real em STAR.",
    ],
    followUps: [
      "E se o revisor for mais sênior e você continuar achando que ele está errado?",
      "Como escrever um comentário de review que não soe como ataque?",
      "Quando vale aceitar uma solução que não é a sua preferida?",
    ],
    topicIds: ["simulacao-de-entrevistas", "comunicacao-tecnica-e-documentacao", "git-e-github"],
  },
  {
    id: "perguntas-ao-entrevistador",
    category: "comportamental",
    level: "junior",
    question: "No fim da entrevista: você tem alguma pergunta para nós?",
    answer: [
      "Tenha sempre perguntas preparadas: elas mostram interesse e ajudam você a avaliar a vaga. Evite perguntar o que está no site da empresa e prepare de três a cinco, escolhendo na hora as que ainda fazem sentido.",
      "Técnicas: que famílias de MCU, RTOS ou distribuição Linux o time usa; como o firmware é testado (testes no host, HIL, CI); como funciona a atualização em campo; como bugs de campo chegam ao time. Processo: como é o code review; como os requisitos chegam; como se documenta.",
      "Time e crescimento: como é a integração de quem chega; se há mentoria para júniores; o que se espera de alguém nessa posição depois de seis meses. Encerramento: quais são os próximos passos do processo. Assuntos de remuneração e benefícios costumam ficar para a etapa com o recrutador.",
    ],
    followUps: [
      "Que pergunta você faria para entender como o time lida com bugs em campo?",
      "Como perguntar sobre mentoria sem parecer que você não sabe trabalhar sozinho?",
      "O que fazer se todas as suas perguntas já tiverem sido respondidas durante a conversa?",
    ],
    topicIds: ["simulacao-de-entrevistas", "carreira-no-brasil"],
  },
];
