import type { Topic } from "@/domain/content";
import { defineTopic } from "../defineTopic";

export const FASE_03: Topic[] = [
  defineTopic("arquitetura-de-computadores-e-mcus", {
    summary:
      "Como um microcontrolador funciona por dentro: CPU, registradores, barramentos, mapa de memória, periféricos mapeados em memória, interrupções, DMA, clock e modos de baixo consumo.",
    why: "Firmware é, no fundo, ler e escrever endereços de memória que controlam hardware. Quem entende o mapa de memória, o caminho de uma interrupção e o papel do DMA lê um reference manual com segurança, escolhe o MCU certo para o problema e diagnostica travamentos, latências e consumo excessivo em vez de copiar código de exemplo sem saber por que ele funciona.",
    subtopics: [
      {
        id: "arquitetura-de-computadores-e-mcus--harvard-von-neumann-e-registradores",
        text: "Von Neumann, Harvard e Harvard modificada: Cortex-M3/M4/M7 têm barramentos de instrução e de dados separados num mapa de memória único (Harvard modificada), enquanto Cortex-M0/M0+ usam um barramento só (Von Neumann); registradores da CPU (Arm Cortex-M, RISC-V)",
        legacyRef: "t7#0",
      },
      {
        id: "arquitetura-de-computadores-e-mcus--mapa-de-memoria",
        text: "Mapa de memória: flash (código e constantes), SRAM (variáveis e stack) e periféricos mapeados em memória (MMIO), incluindo a região de periféricos privados do núcleo Cortex-M a partir de `0xE0000000`",
        legacyRef: "t7#1",
      },
      {
        id: "arquitetura-de-computadores-e-mcus--endianness",
        text: "Endianness (little-endian × big-endian) e impacto na transmissão de protocolos: ordem de rede, serialização byte a byte em vez de `memcpy` de structs",
        legacyRef: "t7#2",
      },
      {
        id: "arquitetura-de-computadores-e-mcus--interrupcoes-e-nvic",
        text: "Interrupções (ISR), tabela de vetores, prioridades (NVIC no Cortex-M) e latência de interrupção: do evento no periférico à primeira instrução do handler",
        legacyRef: "t7#3",
      },
      {
        id: "arquitetura-de-computadores-e-mcus--dma",
        text: "DMA: transferências entre periférico e memória sem intervenção da CPU, canais, requisições, modo circular, buffer duplo (ping-pong) e interrupções de meia e de fim de transferência",
        legacyRef: "t7#4",
      },
      {
        id: "arquitetura-de-computadores-e-mcus--clock-e-baixo-consumo",
        text: "Árvore de clock (osciladores internos e cristal, PLL, prescalers, clock por periférico) e modos de baixo consumo, cujos nomes variam por fabricante (ex.: Sleep, Stop e Standby na ST; Light-sleep e Deep-sleep na Espressif)",
        legacyRef: "t7#5",
      },
      {
        id: "arquitetura-de-computadores-e-mcus--isa-e-ciclo-de-instrucao",
        text: "Conjunto de instruções (ISA), RISC × CISC, arquitetura load/store, ciclo busca-decodificação-execução, pipeline e por que um desvio custa ciclos; Thumb-2 no Cortex-M",
      },
      {
        id: "arquitetura-de-computadores-e-mcus--barramentos-cache-e-wait-states",
        text: "Barramentos internos (ex.: AHB e APB na Arm), wait states da flash, aceleradores de leitura, cache e memórias fortemente acopladas (TCM) em núcleos maiores como o Cortex-M7, e a coerência de cache com DMA",
      },
      {
        id: "arquitetura-de-computadores-e-mcus--perifericos-tipicos",
        text: "Periféricos típicos e seus registradores: GPIO, timers (captura de entrada, comparação de saída, PWM), UART, SPI, I2C, ADC, watchdog e RTC; registradores de configuração, de status e de dados",
      },
      {
        id: "arquitetura-de-computadores-e-mcus--reset-boot-e-mcu-x-mpu",
        text: "Sequência de reset e boot (stack pointer inicial, vetor de reset, bootloader em ROM, pinos de boot) e a diferença entre MCU, MPU com MMU capaz de rodar Linux e SoC",
      },
    ],
    tools: [
      "Reference manual e datasheet do MCU escolhido",
      "QEMU e Renode para rodar firmware sem placa",
      "Compiler Explorer para ver o assembly gerado",
      "Depurador com visualizador de registradores de periféricos (arquivos SVD)",
      "Wokwi (Raspberry Pi Pico, ESP32, STM32) para experimentos rápidos",
    ],
    resources: [
      {
        kind: "curso",
        title: "MIT OpenCourseWare 6.004: Computation Structures",
        url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "Raspberry Pi: RP2040 datasheet",
        url: "https://datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf",
        free: true,
        lang: "en",
        note: "Bom exemplo de manual completo e legível: mapa de memória, barramentos, DMA e clocks num só documento.",
      },
      {
        kind: "especificacao",
        title: "Arm: Armv7-M Architecture Reference Manual",
        url: "https://developer.arm.com/documentation/ddi0403/latest/",
        free: true,
        lang: "en",
        note: "Referência da arquitetura dos Cortex-M3/M4/M7; consulta, não leitura linear.",
      },
      {
        kind: "documentacao",
        title: "ESP-IDF: modos de sono (exemplo de nomenclatura de baixo consumo da Espressif)",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/system/sleep_modes.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como guia de leitura do reference manual: peça que ela explique uma seção que você colou e que formule perguntas sobre ela. Nunca aceite um endereço de registrador ou nome de bit vindo da IA sem conferir no manual do seu chip exato; esses detalhes variam entre famílias e a IA os inventa com facilidade.",
      prompt:
        "Atue como professor de arquitetura de microcontroladores. Vou colar abaixo o capítulo de mapa de memória e o de DMA do reference manual do meu MCU. (1) Resuma o mapa de memória numa tabela com região, endereço inicial, tamanho e uso, usando somente o que está no texto colado e marcando o que não estiver claro; (2) explique o caminho de uma transferência de DMA do ADC para um buffer na SRAM: quem dispara, quais registradores configurar e em que ordem, e que interrupções existem; (3) diga se o núcleo tem cache e, se tiver, que cuidado de coerência o DMA exige; (4) termine com 5 perguntas de verificação para eu responder consultando o manual.\n\n(cole o texto do manual aqui)",
    },
    challenge:
      "Escolha um MCU com manual aberto (ex.: RP2040) e desenhe o mapa de memória dele a partir do datasheet. Depois escreva um programa em C que imprima os endereços de uma variável global inicializada, de uma global zerada, de uma constante, de uma variável local e de uma função, e rode no Wokwi (Raspberry Pi Pico) ou no QEMU: explique em que região do mapa cada endereço caiu e por quê. Inclua um teste de endianness que mostre a ordem dos bytes de `0x12345678` na memória.",
    mastery: [
      "Explica a diferença entre Harvard modificada e Von Neumann citando um núcleo de cada tipo.",
      "Localiza no reference manual o endereço base de um periférico e o registrador que liga o clock dele.",
      "Descreve o caminho de uma interrupção do periférico ao handler e o que compõe a latência.",
      "Explica quando usar DMA e qual problema de coerência aparece em núcleos com cache.",
      "Distingue MCU, MPU e SoC e diz qual cada projeto típico pede.",
    ],
    selfCheck: [
      {
        question:
          "Como o valor `0x12345678` fica guardado na memória, byte a byte, num sistema little-endian?",
        answer:
          "Do endereço menor para o maior: `0x78`, `0x56`, `0x34`, `0x12`. O byte menos significativo fica no endereço mais baixo. Por isso, ao enviar inteiros por um protocolo, serialize explicitamente na ordem definida pelo protocolo em vez de copiar a memória crua.",
      },
      {
        question: "O que significa dizer que o Cortex-M4 é Harvard modificada?",
        answer:
          "Ele tem barramentos separados para buscar instruções e para acessar dados, o que permite as duas operações em paralelo, mas os dois enxergam um único espaço de endereçamento de 4 GB. Assim, dados podem ficar na flash e código pode rodar da SRAM. O Cortex-M0/M0+ usa um único barramento (Von Neumann).",
      },
      {
        question:
          "Num Cortex-M7 com cache de dados, o que pode dar errado quando o DMA escreve num buffer que a CPU vai ler?",
        answer:
          "A CPU pode ler valores antigos guardados na cache em vez dos dados novos que o DMA escreveu na SRAM. A solução é invalidar a cache daquela faixa antes de ler, colocar o buffer numa região não cacheável configurada na MPU ou usar memória que não passa pela cache (como a TCM, quando o DMA tem acesso a ela).",
      },
    ],
  }),

  defineTopic("c-para-embarcados", {
    summary:
      "C como se usa em firmware: tipos de tamanho fixo, operações bit a bit em registradores, ponteiros, `volatile`, `static`, structs e alinhamento, sempre com memória determinística.",
    why: "C continua sendo a linguagem mais comum em firmware e nos SDKs dos fabricantes. Entrevistas técnicas da área costumam cobrar manipulação de bits, ponteiros e o uso correto de `volatile`, e a maior parte dos bugs graves de firmware nasce de comportamento indefinido que o compilador aceita em silêncio. Saber o que o padrão garante (e o que não garante) é o que separa um firmware que funciona por sorte de um que funciona por construção.",
    subtopics: [
      {
        id: "c-para-embarcados--tipos-de-tamanho-fixo",
        text: "Tipos de tamanho fixo (`<stdint.h>`: `uint8_t`, `uint32_t`) e `<stdbool.h>`",
        legacyRef: "t10#0",
      },
      {
        id: "c-para-embarcados--operadores-bitwise",
        text: "Operadores bit a bit (`&`, `|`, `^`, `~`, `<<`, `>>`) para setar, limpar e testar bits de registradores",
        legacyRef: "t10#1",
      },
      {
        id: "c-para-embarcados--ponteiros-e-callbacks",
        text: "Ponteiros, aritmética de ponteiros, const correctness e ponteiros de função (callbacks, FSM)",
        legacyRef: "t10#2",
      },
      {
        id: "c-para-embarcados--volatile-static-extern",
        text: "Qualificadores `volatile` (MMIO e flags de ISR; não garante atomicidade), `static` e `extern`",
        legacyRef: "t10#3",
      },
      {
        id: "c-para-embarcados--structs-unions-e-alinhamento",
        text: "Structs, unions, bitfields, alinhamento (padding) e riscos de `__attribute__((packed))`",
        legacyRef: "t10#4",
      },
      {
        id: "c-para-embarcados--boas-praticas-sem-malloc-e-fsm",
        text: "Boas práticas: evitar `malloc()` em tempo de execução, máquinas de estado finitas e modularização (`.h`/`.c`)",
        legacyRef: "t10#5",
      },
      {
        id: "c-para-embarcados--padroes-c11-c17-c23",
        text: "Padrões da linguagem: C11/C17 como base prática, C23 (ISO/IEC 9899:2024) como padrão atual e o suporte variável de cada compilador (`-std=c17`, `-std=c23`)",
      },
      {
        id: "c-para-embarcados--comportamento-indefinido",
        text: "Comportamento indefinido (UB): overflow de inteiro com sinal, acesso fora do array, aliasing estrito, deslocamento maior que a largura do tipo; como `-Wall -Wextra` e sanitizers ajudam a encontrá-lo",
      },
    ],
    tools: [
      "GCC e Arm GNU Toolchain (`arm-none-eabi-gcc`)",
      "Clang (avisos e sanitizers no PC)",
      "Compiler Explorer (godbolt.org) para ver o assembly gerado",
      "Cppcheck e clang-tidy",
      "Wokwi para rodar o código num MCU simulado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "cppreference: referência da linguagem C",
        url: "https://en.cppreference.com/w/c",
        free: true,
        lang: "en",
        note: "Mostra em que padrão (C99, C11, C17, C23) cada recurso entrou.",
      },
      {
        kind: "especificacao",
        title: "WG14 (comitê do padrão C): documentos e rascunhos públicos",
        url: "https://www.open-std.org/jtc1/sc22/wg14/",
        free: true,
        lang: "en",
        note: "O padrão final ISO é pago; os rascunhos de trabalho são públicos e muito próximos dele.",
      },
      {
        kind: "documentacao",
        title: "Manual do GCC: opções de aviso",
        url: "https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Compiler Explorer",
        url: "https://godbolt.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como revisora implacável, não como autora: escreva o código primeiro e peça para ela procurar comportamento indefinido, faltas de `volatile`, problemas de alinhamento e de portabilidade. Confira cada apontamento no cppreference ou compilando no Compiler Explorer com avisos ligados; a IA erra regras finas do padrão com frequência.",
      prompt:
        "Atue como revisor de código C para firmware de produção. Revise o código abaixo e liste, em ordem de gravidade: (1) comportamento indefinido, citando a regra do padrão C11/C17; (2) acessos a registrador ou variáveis compartilhadas com ISR sem `volatile` ou sem proteção contra condição de corrida (lembre que `volatile` não garante atomicidade); (3) problemas de alinhamento, padding e endianness; (4) uso de memória dinâmica. Para cada item, mostre a linha, explique o risco em uma frase e proponha a correção. Não reescreva o arquivo inteiro.\n\n```c\n// cole seu código aqui\n```",
    },
    challenge:
      "Escreva em C, sem `malloc`, um módulo `fsm.c`/`fsm.h` de máquina de estados com tabela de transições e ponteiros de função, e um conjunto de macros ou funções `static inline` para setar, limpar e testar bits de um registrador simulado de 32 bits (`volatile uint32_t`). Compile com `-std=c17 -Wall -Wextra -Werror` e rode no PC com `-fsanitize=undefined,address`, sem nenhum aviso.",
    mastery: [
      "Explica por que `volatile` é necessário em MMIO e por que ele não torna uma variável de 32 bits atômica num MCU de 8 bits.",
      "Calcula o `sizeof` de uma struct com padding antes de compilar e confirma com o compilador.",
      "Escreve set/clear/toggle/test de bits sem consultar referência e sem comportamento indefinido.",
      "Aponta pelo menos quatro formas de comportamento indefinido comuns em firmware.",
      "Organiza um módulo em `.h`/`.c` com interface mínima e estado `static` encapsulado.",
    ],
    selfCheck: [
      {
        question: "O que `uint32_t x = 1u << 31;` e `int32_t y = 1 << 31;` têm de diferente?",
        answer:
          "O primeiro é bem definido: o deslocamento é feito em `unsigned` e o valor cabe no tipo. No segundo, `1` é `int` com sinal e `1 << 31` não cabe num `int` de 32 bits, o que é comportamento indefinido. Use sufixo `u` ou `UINT32_C(1)` ao montar máscaras.",
      },
      {
        question:
          "Uma variável `static` declarada dentro de uma função fica onde na memória e quando é inicializada?",
        answer:
          "Ela tem duração estática: fica em `.data` (se tiver inicializador diferente de zero) ou em `.bss`, é inicializada uma única vez antes de `main` pelo código de startup e mantém o valor entre chamadas. O escopo do nome continua limitado à função.",
      },
      {
        question: "Por que `__attribute__((packed))` pode causar HardFault num Cortex-M0?",
        answer:
          "Porque `packed` remove o padding e campos de 16 ou 32 bits podem ficar desalinhados. Acessar pelo nome do campo é seguro (o compilador gera acessos byte a byte), mas pegar o endereço de um membro empacotado e usá-lo como `uint32_t *` comum gera acesso desalinhado: no Cortex-M0/M0+ isso é HardFault; no M3/M4/M7 `LDR`/`STR` simples toleram (mais lentos), mas `LDRD`/`LDM`/`STM` ainda falham. O GCC avisa com `-Waddress-of-packed-member`; prefira `memcpy` para uma variável alinhada.",
      },
    ],
  }),

  defineTopic("toolchain-build-e-linker", {
    summary:
      "O caminho do código-fonte ao binário gravado na flash: pré-processador, compilador, assembler e linker, linker script, seções, startup, arquivo `.map`, binutils, Make e CMake.",
    why: "Quando o firmware não cabe na flash, a variável inicializada aparece com lixo ou um HardFault aponta para um endereço estranho, a resposta está no build: seções, linker script e startup. Dominar a toolchain tira você da dependência total da IDE, permite builds reprodutíveis em integração contínua e é pré-requisito para bootloaders, Embedded Linux e qualquer projeto profissional.",
    subtopics: [
      {
        id: "toolchain-build-e-linker--etapas-da-compilacao",
        text: "Etapas da compilação: pré-processador (`gcc -E`), compilação para assembly (`-S`), montagem pelo assembler para objeto ELF relocável (`-c`) e ligação pelo linker; `-save-temps` para ver cada etapa",
      },
      {
        id: "toolchain-build-e-linker--cross-compilacao-e-flags",
        text: "Compilação cruzada com `arm-none-eabi-gcc`: triplet do alvo, `-mcpu`, `-mthumb`, `-mfloat-abi` e `-mfpu`, níveis de otimização (`-O0`, `-Og`, `-Os`, `-O2`), `-g`, e newlib-nano (`--specs=nano.specs`)",
      },
      {
        id: "toolchain-build-e-linker--secoes-elf",
        text: "Seções de um ELF: `.isr_vector`, `.text`, `.rodata`, `.data` (endereço de carga na flash, endereço de execução na RAM), `.bss`, stack e heap; símbolos, relocação e endereços LMA × VMA",
      },
      {
        id: "toolchain-build-e-linker--linker-script",
        text: "Linker script: `MEMORY`, `SECTIONS`, `ENTRY()`, `KEEP()`, `> RAM AT > FLASH`, alinhamento, `PROVIDE` e os símbolos exportados para o startup (ex.: início e fim de `.data` e `.bss`; os nomes variam por fabricante)",
      },
      {
        id: "toolchain-build-e-linker--startup-e-reset-handler",
        text: "Código de startup e `Reset_Handler`: tabela de vetores (stack pointer inicial e vetor de reset), cópia de `.data` da flash para a RAM, zeragem de `.bss`, `SystemInit`, construtores C++ (`__libc_init_array`) e chamada de `main`",
      },
      {
        id: "toolchain-build-e-linker--map-e-binutils",
        text: "Arquivo `.map` (`-Wl,-Map=firmware.map`) e binutils: `size` (text, data, bss), `nm --size-sort`, `objdump -d -S`, `readelf -S`, `objcopy -O binary` ou `-O ihex` e `addr2line` para traduzir um endereço de falha em linha de código",
      },
      {
        id: "toolchain-build-e-linker--secoes-por-funcao-e-lto",
        text: "Reduzir tamanho: `-ffunction-sections -fdata-sections` com `-Wl,--gc-sections`, LTO (`-flto`), símbolos fracos (`__attribute__((weak))`) para handlers padrão, bibliotecas estáticas (`ar`) e a ordem dos argumentos na ligação",
      },
      {
        id: "toolchain-build-e-linker--make",
        text: "GNU Make: regras, alvos, pré-requisitos, regras de padrão (`%.o: %.c`), variáveis automáticas (`$@`, `$<`, `$^`), geração automática de dependências (`-MMD -MP`) e build paralelo (`make -j`)",
      },
      {
        id: "toolchain-build-e-linker--cmake",
        text: "CMake: `project`, `add_executable`, `target_compile_options`, `target_link_options`, arquivo de toolchain (`CMAKE_TOOLCHAIN_FILE`, `CMAKE_SYSTEM_NAME Generic`), build fora da árvore, presets e gerador Ninja",
      },
      {
        id: "toolchain-build-e-linker--build-reprodutivel",
        text: "Build reprodutível: versão da toolchain fixada no projeto (contêiner ou arquivo de configuração), avisos como erro (`-Werror`) e o mesmo comando de build na máquina local e na integração contínua",
      },
    ],
    tools: [
      "Arm GNU Toolchain (`arm-none-eabi-gcc`, binutils, GDB)",
      "GNU Make",
      "CMake com Ninja",
      "QEMU (ex.: máquina `mps2-an385`, Cortex-M3) para rodar sem placa",
      "Compiler Explorer",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Manual do GCC: opções gerais e etapas da compilação",
        url: "https://gcc.gnu.org/onlinedocs/gcc/Overall-Options.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do GNU ld (linker e linker scripts)",
        url: "https://sourceware.org/binutils/docs/ld/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual das GNU binutils (objdump, nm, size, objcopy, addr2line)",
        url: "https://sourceware.org/binutils/docs/binutils/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do GNU Make",
        url: "https://www.gnu.org/software/make/manual/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CMake: arquivos de toolchain e compilação cruzada",
        url: "https://cmake.org/cmake/help/latest/manual/cmake-toolchains.7.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para explicar linha a linha um linker script ou um trecho de `.map` que você colou, e para diagnosticar erros de ligação a partir da mensagem completa. Confirme cada explicação com `readelf`, `nm` e o manual do ld; a IA mistura sintaxe de linkers diferentes e inventa nomes de símbolos de startup.",
      prompt:
        "Atue como engenheiro de build de firmware. Vou colar meu linker script, a saída de `arm-none-eabi-size` e um trecho do arquivo `.map`. (1) Explique o que cada bloco de `MEMORY` e `SECTIONS` faz e onde `.data` é carregada (LMA) e executada (VMA); (2) calcule quanto de flash e de RAM estou usando a partir de text, data e bss e explique a conta; (3) aponte no `.map` os cinco maiores consumidores de flash e sugira como reduzi-los (flags, LTO, `--gc-sections`, remover `printf` de ponto flutuante); (4) diga se falta algum `KEEP` que faria a tabela de vetores sumir com `--gc-sections`. Não invente símbolos que não estejam no material colado.\n\n(cole o linker script, a saída do size e o trecho do .map aqui)",
    },
    challenge:
      "Sem usar código do fabricante, escreva para o QEMU `mps2-an385` (Cortex-M3) um linker script, um startup em C com `Reset_Handler` que copia `.data` e zera `.bss`, e um `main` que imprime por semihosting o valor de uma global inicializada e de uma global zerada. Faça o build com um Makefile e também com CMake e arquivo de toolchain; os dois binários devem ter a mesma saída de `arm-none-eabi-size`. Entregue o `.map` com os endereços de `.data` e `.bss` destacados e use `addr2line` para mapear o endereço de `main` à linha do código.",
    mastery: [
      "Escreve do zero um linker script mínimo e um startup que inicializa `.data` e `.bss` corretamente.",
      "Calcula o uso de flash e de RAM a partir da saída de `size` e confirma no `.map`.",
      "Usa `objdump`, `nm` e `addr2line` para investigar tamanho de código e endereços de falha.",
      "Monta o mesmo projeto com Make e com CMake usando arquivo de toolchain para compilação cruzada.",
      "Explica por que `KEEP` é necessário na tabela de vetores quando se usa `--gc-sections`.",
    ],
    selfCheck: [
      {
        question:
          "A saída de `size` mostra text = 20000, data = 400 e bss = 3000. Quanto de flash e de RAM o firmware usa?",
        answer:
          "Flash = text + data = 20 400 bytes, porque os valores iniciais de `.data` ficam gravados na flash. RAM = data + bss = 3 400 bytes estáticos, aos quais se somam stack e heap se não estiverem contados como seções. O startup copia os 400 bytes de `.data` da flash para a RAM antes de `main`.",
      },
      {
        question: "O que são LMA e VMA e por que `.data` tem as duas diferentes?",
        answer:
          "LMA (load memory address) é onde a seção fica gravada; VMA (virtual memory address) é onde o código espera encontrá-la ao executar. `.data` precisa de valor inicial que sobreviva ao desligamento, então é gravada na flash (LMA), mas as variáveis são modificadas em execução e por isso vivem na RAM (VMA). No linker script isso aparece como `> RAM AT > FLASH`.",
      },
      {
        question:
          "Por que a variável global inicializada aparece com lixo quando o startup é escrito à mão?",
        answer:
          "Quase sempre porque o startup não copiou `.data` da flash para a RAM, usou símbolos errados do linker script para início, fim ou endereço de carga, ou a seção não foi marcada com `AT > FLASH`. Conferir com `readelf -S` e com o `.map` mostra os endereços reais.",
      },
    ],
  }),

  defineTopic("arm-cortex-m-em-profundidade", {
    summary:
      "O núcleo Cortex-M por dentro: perfis da arquitetura, modos e privilégios, MSP e PSP, entrada em exceção, NVIC e prioridades, SysTick, falhas e HardFault, MPU e CMSIS.",
    why: "O núcleo Cortex-M é licenciado pela Arm a muitos fabricantes de microcontroladores (ST, NXP, Nordic, Microchip, Raspberry Pi e outros), então o que se aprende aqui vale para chips de origens diferentes. Entender o que o hardware faz numa interrupção, como as prioridades se combinam e como ler um HardFault transforma travamentos misteriosos em bugs localizáveis e é a base para entender como um RTOS troca de tarefa.",
    subtopics: [
      {
        id: "arm-cortex-m-em-profundidade--familia-e-perfis",
        text: "Família Cortex-M: M0/M0+ (Armv6-M), M3/M4/M7 (Armv7-M; extensão DSP no M4/M7 e FPU opcional), M23/M33/M55/M85 (Armv8-M, TrustZone opcional; Helium no M55/M85); o que muda para o firmware entre eles",
      },
      {
        id: "arm-cortex-m-em-profundidade--modos-e-privilegios",
        text: "Modos Thread e Handler, nível privilegiado × não privilegiado, registrador `CONTROL` e chamada de sistema com `SVC`",
      },
      {
        id: "arm-cortex-m-em-profundidade--msp-psp-e-registradores",
        text: "Registradores R0–R12, SP, LR, PC e xPSR; dois stack pointers, MSP (sempre usado em Handler) e PSP (usado pelas tarefas de um RTOS), selecionados por `CONTROL.SPSEL`",
      },
      {
        id: "arm-cortex-m-em-profundidade--entrada-em-excecao",
        text: "Entrada em exceção: empilhamento automático de R0–R3, R12, LR, PC e xPSR, valor `EXC_RETURN` em LR, contexto de FPU com empilhamento preguiçoso (lazy stacking) e retorno com `BX LR`",
      },
      {
        id: "arm-cortex-m-em-profundidade--nvic-prioridades-e-preempcao",
        text: "NVIC: habilitar, pendurar e limpar interrupções; número menor = prioridade maior; bits de prioridade implementados variam por fabricante; agrupamento em preempção e subprioridade (Armv7-M); mascaramento com `PRIMASK`, `BASEPRI` e `FAULTMASK` (os dois últimos ausentes no Armv6-M)",
      },
      {
        id: "arm-cortex-m-em-profundidade--tail-chaining-e-late-arrival",
        text: "Tail-chaining (encadear exceções pendentes sem desempilhar e reempilhar), late arrival (exceção mais prioritária que chega durante o empilhamento) e latência determinística de interrupção",
      },
      {
        id: "arm-cortex-m-em-profundidade--systick-e-pendsv",
        text: "SysTick (contador decrescente de 24 bits, `SysTick_Config`) como base de tempo e PendSV na prioridade mais baixa para a troca de contexto de um RTOS",
      },
      {
        id: "arm-cortex-m-em-profundidade--excecoes-e-hardfault",
        text: "Exceções do sistema (Reset, NMI, HardFault, MemManage, BusFault, UsageFault, SVCall, PendSV, SysTick) e depuração de HardFault: ler o stack frame empilhado, os registradores `CFSR`, `HFSR`, `MMFAR` e `BFAR` (Armv7-M) e mapear o PC com `addr2line`",
      },
      {
        id: "arm-cortex-m-em-profundidade--mpu-e-trustzone",
        text: "MPU: regiões, permissões de acesso e de execução (XN), região de guarda contra estouro de stack e isolamento de tarefas; panorama de TrustZone no Armv8-M",
      },
      {
        id: "arm-cortex-m-em-profundidade--cmsis-barreiras-e-dwt",
        text: "CMSIS-Core (`NVIC_EnableIRQ`, `NVIC_SetPriority`, `__disable_irq`, `__set_BASEPRI`), arquivos CMSIS-SVD, barreiras `__DMB`, `__DSB`, `__ISB`, `__WFI` e sleep-on-exit, e contador de ciclos DWT `CYCCNT` (ausente no M0/M0+)",
      },
    ],
    tools: [
      "CMSIS 6 (CMSIS-Core e arquivos SVD)",
      "Arm GNU Toolchain com GDB",
      "OpenOCD, pyOCD ou probe-rs com sonda SWD",
      "QEMU (`mps2-an385`, `mps2-an386`) e Renode para experimentos sem placa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Arm: Cortex-M4 Devices Generic User Guide",
        url: "https://developer.arm.com/documentation/dui0553/latest/",
        free: true,
        lang: "en",
        note: "Modelo de programação, NVIC, SysTick, MPU e registradores de falha, com linguagem acessível.",
      },
      {
        kind: "especificacao",
        title: "Arm: Armv7-M Architecture Reference Manual",
        url: "https://developer.arm.com/documentation/ddi0403/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CMSIS-Core: documentação oficial",
        url: "https://arm-software.github.io/CMSIS_6/latest/Core/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Renode: simulador de sistemas embarcados",
        url: "https://renode.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para interpretar um dump de HardFault ou uma configuração de prioridades que você colou, sempre pedindo o nome do registrador e do bit consultado. Confira no Generic User Guide do seu núcleo, porque os campos variam entre Armv6-M, Armv7-M e Armv8-M e a IA mistura os três.",
      prompt:
        "Atue como especialista em Cortex-M. Meu firmware num Cortex-M4 caiu no HardFault. Abaixo estão os valores de `HFSR`, `CFSR`, `MMFAR`, `BFAR`, o `EXC_RETURN` em LR e as oito palavras do stack frame empilhado. (1) Decodifique bit a bit `HFSR` e `CFSR`, dizendo qual subcampo (MemManage, BusFault ou UsageFault) está ativo e o que significa; (2) diga se `MMFAR` ou `BFAR` são válidos segundo os bits de validade; (3) a partir de `EXC_RETURN`, diga qual stack pointer estava em uso; (4) identifique o PC e o LR empilhados e diga o que fazer com `addr2line`; (5) liste as três causas mais prováveis e como confirmar cada uma. Se algum valor não bastar para concluir, diga o que falta.\n\n(cole os valores aqui)",
    },
    challenge:
      "No QEMU `mps2-an385` (Cortex-M3) ou no Renode, escreva um firmware que configure o SysTick para 1 ms, crie duas interrupções de prioridades diferentes disparadas por software com `NVIC_SetPendingIRQ` e prove por semihosting que a mais prioritária preempta a outra. Depois provoque uma falha com a instrução indefinida `udf`, escreva um HardFault handler que identifique o stack pointer em uso, extraia o PC empilhado e o imprima, e use `addr2line` para chegar à linha exata do código.",
    mastery: [
      "Explica o que o hardware empilha na entrada de uma exceção e como o `EXC_RETURN` define o retorno.",
      "Configura prioridades no NVIC entendendo o agrupamento de preempção e subprioridade do seu chip.",
      "Diagnostica um HardFault a partir de `CFSR`, `HFSR` e do PC empilhado, sem depender de IDE.",
      "Explica por que um RTOS usa PSP para tarefas e PendSV na menor prioridade para trocar de contexto.",
      "Usa `BASEPRI` para criar uma seção crítica que não bloqueia interrupções mais prioritárias (Armv7-M).",
    ],
    selfCheck: [
      {
        question:
          "Por que o RTOS faz a troca de contexto no PendSV configurado com a menor prioridade?",
        answer:
          "Para que a troca só aconteça depois que todas as outras interrupções terminaram. Assim nenhuma ISR é interrompida no meio para trocar de tarefa e o salvamento do contexto da tarefa (R4–R11 e, se houver, registradores de FPU, além do PSP) acontece num ponto seguro. O SysTick ou uma ISR apenas pendura o PendSV.",
      },
      {
        question: "Qual a diferença entre mascarar interrupções com `PRIMASK` e com `BASEPRI`?",
        answer:
          "`PRIMASK` bloqueia todas as exceções configuráveis (só NMI e HardFault passam). `BASEPRI` bloqueia apenas as de prioridade igual ou menor que um limiar, deixando as mais urgentes funcionarem; não existe no Armv6-M (M0/M0+). Seções críticas de RTOS em Armv7-M costumam usar `BASEPRI`.",
      },
      {
        question:
          "Num chip com 4 bits de prioridade implementados, por que o valor de prioridade aparece deslocado?",
        answer:
          "Os bits implementados ficam nos bits mais significativos do campo de 8 bits de cada interrupção. Com 4 bits, só os bits 7 a 4 contam, e uma prioridade lógica 5 vira `5 << 4` no registrador. As funções do CMSIS, como `NVIC_SetPriority`, já fazem esse deslocamento usando `__NVIC_PRIO_BITS`.",
      },
    ],
  }),

  defineTopic("risc-v-e-outras-arquiteturas", {
    summary:
      "A ISA aberta RISC-V aplicada a microcontroladores: base e extensões, registradores e ABI, modos de privilégio, CSRs, interrupções via CLINT e PLIC, exemplos de MCUs e o ecossistema, com um panorama de outras arquiteturas.",
    why: "RISC-V já aparece em microcontroladores de vários fabricantes, às vezes no mesmo chip que um Cortex-M, e o modelo de interrupções dele é bem diferente do NVIC. Conhecer as duas arquiteturas ajuda a separar o que é conceito geral (pilha, exceção, vetor, privilégio) do que é detalhe de um fabricante, e a ler o código de startup e de RTOS de qualquer porte.",
    subtopics: [
      {
        id: "risc-v-e-outras-arquiteturas--isa-base-registradores-e-abi",
        text: "ISA aberta e modular: bases RV32I e RV64I (RV32E com 16 registradores para núcleos mínimos), registradores `x0`–`x31` com `x0` sempre zero, ABI (`a0`–`a7`, `sp`, `ra`, `s0`–`s11`) e formatos de instrução",
      },
      {
        id: "risc-v-e-outras-arquiteturas--extensoes-e-string-isa",
        text: "Extensões: M (multiplicação e divisão), A (atômicas), F e D (ponto flutuante), C (instruções compactas de 16 bits), Zicsr e Zifencei; leitura de strings como RV32IMAC e RV32IMC; B (manipulação de bits) e V (vetorial) como panorama",
      },
      {
        id: "risc-v-e-outras-arquiteturas--privilegios-e-csrs",
        text: "Modos de privilégio M (machine), S (supervisor) e U (user); CSRs `mstatus`, `mtvec`, `mepc`, `mcause`, `mie` e `mip`; instruções `ecall`, `mret` e `wfi`; o trap não empilha registradores em hardware e o handler salva o contexto em software",
      },
      {
        id: "risc-v-e-outras-arquiteturas--interrupcoes-clint-plic",
        text: "Interrupções: timer (`mtime`/`mtimecmp`) e software pelo CLINT, externas pelo PLIC, CLIC como alternativa com vetoramento e preempção para MCUs, modo direto × vetorado em `mtvec`, e controladores próprios de fabricante (ex.: a matriz de interrupções do ESP32-C3)",
      },
      {
        id: "risc-v-e-outras-arquiteturas--exemplos-de-mcus",
        text: "Exemplos de MCUs: ESP32-C3 (núcleo RV32IMC), outros chips da série ESP32-C, RP2350 (núcleos Hazard3 RISC-V como alternativa aos Cortex-M33), GD32VF103 e família CH32V; confira sempre a string ISA e o controlador de interrupções no datasheet",
      },
      {
        id: "risc-v-e-outras-arquiteturas--ecossistema-e-ferramentas",
        text: "Ecossistema: GCC e LLVM (`-march=rv32imac_zicsr -mabi=ilp32`; o prefixo da toolchain varia, ex.: `riscv64-unknown-elf-` ou `riscv-none-elf-`), QEMU (`virt`), Renode, OpenOCD, suporte em Zephyr e FreeRTOS e especificações ratificadas pela RISC-V International",
      },
      {
        id: "risc-v-e-outras-arquiteturas--comparacao-com-cortex-m",
        text: "Comparação com Cortex-M: sem NVIC padronizado, tabela de vetores e salvamento de contexto diferentes, CSRs × registradores especiais, e licenciamento da ISA aberta × licença de núcleo (núcleos podem ser abertos ou proprietários)",
      },
      {
        id: "risc-v-e-outras-arquiteturas--outras-arquiteturas",
        text: "Outras arquiteturas ainda comuns: AVR de 8 bits (ex.: ATmega328P), PIC, MSP430 de 16 bits voltado a baixo consumo, 8051 em chips de rádio e Xtensa (ESP32 original e ESP32-S3)",
      },
    ],
    tools: [
      "Toolchain GCC ou LLVM para RISC-V",
      "QEMU (`qemu-system-riscv32 -M virt`)",
      "Renode",
      "Wokwi com ESP32-C3",
      "Compiler Explorer com alvo RISC-V para comparar com Arm",
    ],
    resources: [
      {
        kind: "especificacao",
        title:
          "RISC-V International: especificações ratificadas (ISA não privilegiada e privilegiada)",
        url: "https://riscv.org/specifications/ratified/",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "Espressif: ESP32-C3 Technical Reference Manual",
        url: "https://www.espressif.com/sites/default/files/documentation/esp32-c3_technical_reference_manual_en.pdf",
        free: true,
        lang: "en",
        note: "Exemplo real de MCU RISC-V com matriz de interrupções própria do fabricante.",
      },
      {
        kind: "documentacao",
        title: "QEMU: emulação de sistemas RISC-V",
        url: "https://www.qemu.org/docs/master/system/target-riscv.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Renode",
        url: "https://renode.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar o mesmo conceito nas duas arquiteturas (entrada em exceção, timer, seção crítica) e para explicar assembly RISC-V gerado no Compiler Explorer. Confira nomes e campos de CSR na especificação privilegiada e endereços de periféricos no devicetree ou no manual do chip.",
      prompt:
        "Atue como instrutor de arquitetura. Compare, numa tabela e depois em texto curto, o que acontece numa interrupção de timer num Cortex-M4 e num núcleo RISC-V RV32IMAC em modo máquina com CLINT: (1) quem salva o contexto (hardware ou software) e quais registradores; (2) como o endereço do handler é encontrado (tabela de vetores × `mtvec` direto ou vetorado); (3) como se habilita e se reconhece a interrupção (NVIC e SysTick × `mie`, `mstatus.MIE`, `mip` e `mtimecmp`); (4) como se retorna (`EXC_RETURN` × `mret`); (5) como se faz uma seção crítica em cada um. Cite os nomes dos registradores e diga quais detalhes dependem do fabricante do chip.",
    },
    challenge:
      "No QEMU `qemu-system-riscv32 -M virt`, gere o devicetree da máquina com a opção `dumpdtb` e descubra nele os endereços da UART e do CLINT. Escreva um programa bare-metal em C e assembly que configure `mtvec`, imprima pela UART e use `mtimecmp` para gerar uma interrupção de timer por segundo, contando e imprimindo os ticks. Por fim, compile a mesma função em C para Cortex-M4 e para RV32IMC no Compiler Explorer e explique três diferenças no assembly gerado.",
    mastery: [
      "Lê uma string ISA como RV32IMAC e diz o que cada letra acrescenta.",
      "Configura `mtvec` e uma interrupção de timer em modo máquina sem biblioteca do fabricante.",
      "Explica a diferença entre CLINT, PLIC e o controlador de interrupções de um fabricante.",
      "Compara o tratamento de exceções do RISC-V e do Cortex-M apontando o que é hardware e o que é software.",
    ],
    selfCheck: [
      {
        question: "O que significa RV32IMAC?",
        answer:
          "Base inteira de 32 bits (RV32I) com as extensões M (multiplicação e divisão inteiras), A (operações atômicas) e C (instruções compactas de 16 bits, que reduzem o tamanho do código). Não tem ponto flutuante em hardware, que exigiria F ou D.",
      },
      {
        question: "Qual a diferença entre o modo direto e o vetorado de `mtvec`?",
        answer:
          "No modo direto, todas as exceções e interrupções saltam para o mesmo endereço base, e o handler lê `mcause` para descobrir a causa. No modo vetorado, exceções síncronas continuam indo para a base, mas cada interrupção salta para base + 4 × número da causa, o que reduz a latência. O modo fica nos dois bits menos significativos de `mtvec`.",
      },
      {
        question: "Para que servem o CLINT e o PLIC?",
        answer:
          "O CLINT fornece as interrupções locais de cada núcleo: timer (comparando `mtime` com `mtimecmp`) e interrupção de software entre núcleos. O PLIC agrega as interrupções externas dos periféricos, com prioridade e limiar, e entrega ao núcleo a interrupção externa; o handler pergunta ao PLIC qual fonte foi (claim) e avisa ao terminar (complete).",
      },
    ],
  }),

  defineTopic("cpp-embarcado-e-rust", {
    summary:
      "C++ usado com disciplina em firmware (RAII, `constexpr`, templates, sem alocação dinâmica nem exceções) e um panorama prático de Rust `no_std` com o ecossistema embarcado.",
    why: "Frameworks como Arduino e partes de vários SDKs de fabricantes são escritos em C++, e Rust tem um ecossistema embarcado ativo, construído em torno da segurança de memória. Saber o que cada recurso custa em flash, RAM e tempo permite usar abstrações sem perder o controle do hardware, e conhecer as garantias do Rust ajuda a escrever C e C++ mais seguros mesmo sem migrar de linguagem.",
    subtopics: [
      {
        id: "cpp-embarcado-e-rust--cpp-classes-e-raii",
        text: "C++ para embarcados: classes, namespaces, referências e RAII (ex.: lock automático de mutex ou seção crítica que se desfaz ao sair do escopo)",
        legacyRef: "t11#0",
      },
      {
        id: "cpp-embarcado-e-rust--abstracoes-de-custo-zero",
        text: "Abstrações de custo zero: `constexpr`, `enum class`, templates básicos e RTTI/exceções desativados (`-fno-rtti`, `-fno-exceptions`)",
        legacyRef: "t11#1",
      },
      {
        id: "cpp-embarcado-e-rust--footprint-c-x-cpp",
        text: "Diferenças de footprint (flash/RAM) entre C e C++ bem escrito, medidas com `size` e comparação do assembly no Compiler Explorer",
        legacyRef: "t11#2",
      },
      {
        id: "cpp-embarcado-e-rust--rust-no-std-ownership",
        text: "Panorama de Rust `no_std`: ownership, borrow checker e concorrência segura sem coletor de lixo; só a biblioteca `core` (e `alloc`, se houver alocador)",
        legacyRef: "t11#3",
      },
      {
        id: "cpp-embarcado-e-rust--ecossistema-rust-embarcado",
        text: "Ecossistema Rust embarcado: `embedded-hal`, probe-rs e programação assíncrona com Embassy; RTIC como alternativa orientada a interrupções",
        legacyRef: "t11#4",
      },
      {
        id: "cpp-embarcado-e-rust--cpp-moderno-util",
        text: "C++ moderno útil em firmware: `std::array`, `std::span` (C++20), `std::optional`, `static_assert`, `constexpr` e `consteval`, polimorfismo estático (CRTP) × `virtual` (tabela de funções virtuais e chamada indireta)",
      },
      {
        id: "cpp-embarcado-e-rust--cpp-o-que-controlar",
        text: "O que evitar ou controlar em C++ embarcado: `new` e contêineres que alocam, ordem de inicialização de objetos globais, `<iostream>`, estáticos locais thread-safe (`-fno-threadsafe-statics` quando cabível) e construtores chamados pelo startup",
      },
      {
        id: "cpp-embarcado-e-rust--interoperabilidade",
        text: 'Interoperabilidade: `extern "C"`, chamar HALs em C a partir de C++, FFI do Rust com `extern "C"` e `bindgen`, e migração gradual de módulos isolados',
      },
      {
        id: "cpp-embarcado-e-rust--rust-na-pratica",
        text: "Rust na prática: alvos `thumbv7em-none-eabihf` e `riscv32imac-unknown-none-elf`, `cortex-m-rt`, PAC gerado de SVD com `svd2rust`, HAL, `cargo` com probe-rs para gravar e depurar e `defmt` para logs",
      },
      {
        id: "cpp-embarcado-e-rust--rust-unsafe-e-concorrencia",
        text: "`unsafe` e invariantes, estado compartilhado com ISR via seção crítica (`critical-section`, `Mutex<RefCell<T>>`) e como o sistema de tipos impede corridas de dados em tempo de compilação",
      },
    ],
    tools: [
      "`arm-none-eabi-g++` e Clang",
      "Compiler Explorer",
      "rustup e cargo com alvos embarcados",
      "probe-rs",
      "Embassy",
      "QEMU, Renode ou Wokwi para rodar sem placa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "cppreference: referência da linguagem C++",
        url: "https://en.cppreference.com/w/cpp",
        free: true,
        lang: "en",
        note: "Indica em que padrão (C++11 a C++23) cada recurso entrou.",
      },
      {
        kind: "livro-livre",
        title: "The Embedded Rust Book",
        url: "https://docs.rust-embedded.org/book/",
        free: true,
        lang: "en",
        note: "Inclui um capítulo que roda o primeiro programa no QEMU, sem placa.",
      },
      {
        kind: "documentacao",
        title: "Embassy: framework assíncrono para Rust embarcado",
        url: "https://embassy.dev/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "probe-rs",
        url: "https://probe.rs/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "embedded-hal (docs.rs)",
        url: "https://docs.rs/embedded-hal/latest/embedded_hal/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traduzir um módulo pequeno de C para C++ ou Rust e para explicar erros do borrow checker, mas meça sempre: compare `size` e o assembly no Compiler Explorer com as mesmas flags. A IA tende a usar recursos que alocam memória ou dependem de `std`; peça explicitamente `no_std` e sem alocação.",
      prompt:
        "Atue como revisor de firmware em C++ e Rust. Abaixo está um driver de GPIO em C que escreve num registrador `volatile uint32_t`. (1) Reescreva em C++17 sem alocação dinâmica, sem exceções e sem RTTI, usando `enum class` para os pinos e `constexpr` para as máscaras, com uma classe RAII que entra e sai de seção crítica; (2) reescreva em Rust `no_std` usando acesso volátil (`core::ptr::read_volatile` e `write_volatile`) encapsulado numa API segura e explique onde fica o `unsafe` e qual invariante ele assume; (3) diga quais flags de compilação usar em cada linguagem para comparar tamanho de forma justa (`-Os`, LTO, `opt-level`); (4) aponte qualquer recurso que puxaria código grande para a imagem.\n\n```c\n// cole o driver em C aqui\n```",
    },
    challenge:
      "Implemente o mesmo driver de GPIO sobre um registrador simulado em C, em C++ (com `enum class`, `constexpr` e RAII) e em Rust `no_std`. Compile C e C++ com `-Os -fno-exceptions -fno-rtti` e mostre no Compiler Explorer que o assembly das funções principais é equivalente; registre a saída de `size` de cada versão. Em Rust, gere um projeto a partir do modelo do Embedded Rust Book e rode-o no QEMU, imprimindo por semihosting o estado dos pinos após uma sequência de operações.",
    mastery: [
      "Explica o custo real de `virtual`, exceções, RTTI e alocação dinâmica num MCU e decide quando usá-los.",
      "Escreve uma classe RAII para seção crítica e prova que ela não gera código extra além do necessário.",
      "Compila e roda um programa Rust `no_std` no QEMU e explica o papel de `cortex-m-rt` e do PAC.",
      "Explica como ownership e borrowing impedem corridas de dados e onde `unsafe` continua necessário.",
      'Integra código C existente a um projeto C++ ou Rust com `extern "C"`.',
    ],
    selfCheck: [
      {
        question:
          "O que acontece ao compilar com `-fno-exceptions` e por que isso é comum em firmware?",
        answer:
          "O compilador deixa de gerar as tabelas de desempilhamento e o suporte em tempo de execução para `throw` e `catch`, que ocupam flash e tornam o tempo de execução menos previsível. Código que usa `throw` deixa de compilar, e partes da biblioteca padrão que lançam exceções passam a abortar ou precisam ser evitadas. O tratamento de erro vira retorno explícito (códigos, `std::optional`, tipos de resultado).",
      },
      {
        question: "Usar `virtual` em firmware é proibido?",
        answer:
          "Não. O custo é uma tabela de funções virtuais (normalmente em flash), um ponteiro por objeto e uma chamada indireta que impede inlining. Em muitos casos isso é aceitável; quando o tipo é conhecido em tempo de compilação, polimorfismo estático com templates (CRTP) elimina esse custo. O que se mede é tamanho e tempo, não regra dogmática.",
      },
      {
        question: "O que significa `no_std` em Rust?",
        answer:
          "Que o programa não usa a biblioteca padrão `std`, que depende de sistema operacional (arquivos, threads, alocação). Ele usa só `core` (tipos, traits, iteradores, formatação básica) e, opcionalmente, `alloc` se um alocador for fornecido. O programa também precisa definir um handler de pânico e um ponto de entrada, normalmente via `cortex-m-rt` ou equivalente.",
      },
    ],
  }),
];
