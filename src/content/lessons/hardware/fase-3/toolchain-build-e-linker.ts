import type { Lesson } from "@/domain/lesson";

// Todas as saídas vieram de execução real: firmware de exemplo compilado com clang 23 e lld para
// cortex-m4, GNU Make 4.4 e CMake 4.5; mensagens de erro do gcc 16 e do GNU ld 2.47 no PC. O linker
// script e o arquivo de toolchain daqui geram um ELF válido. Opções da Arm conferidas no manual do
// GCC (ARM Options); endereços do STM32F411 no RM0383.
export const lesson: Lesson = {
  topicId: "toolchain-build-e-linker",
  opening:
    "O programa tem 172 bytes. O arquivo `.bin` que saiu do build para gravar no chip tem 402.653.188. Ninguém incluiu biblioteca, e o compilador não deu um aviso. Falta uma expressão de duas palavras em um arquivo que quase ninguém abre, e que decide em que endereço cada byte do seu firmware vai morar.",
  goal: "No fim você lê um erro de build e sabe qual ferramenta reclamou, escreve o linker script e a partida de um Cortex-M, descobre quem está comendo a flash e a RAM, e monta um projeto que compila igual em qualquer máquina.",
  chapters: [
    {
      id: "quatro-programas",
      title: "Um comando, quatro programas",
      covers: ["toolchain-build-e-linker--etapas-da-compilacao"],
      blocks: [
        {
          k: "texto",
          text: "`gcc main.c` parece uma ferramenta só, mas é um gerente que chama outras quatro. O pré-processador cola os `.h` e troca as macros. O compilador transforma C em assembly. O assembler transforma assembly em código de máquina, num objeto `.o`. O linker junta os objetos e dá um endereço a tudo.",
        },
        {
          k: "tabela",
          caption: "Como parar em cada etapa e olhar o resultado",
          head: ["Etapa", "Pare com", "Sai"],
          rows: [
            ["pré-processador", "`-E`", "C puro, com os cabeçalhos colados"],
            ["compilador", "`-S`", "`main.s`, assembly que você consegue ler"],
            ["assembler", "`-c`", "`main.o`, código sem endereço final"],
            ["linker", "sem opção", "`firmware.elf`, pronto para o gravador"],
          ],
        },
        {
          k: "texto",
          text: "`-save-temps` guarda todos os arquivos do caminho de uma vez. O mais curioso deles é o objeto. Este é o de um `main.c` que chama três funções escritas em `sensor.c`:",
        },
        {
          k: "terminal",
          title: "O que há dentro de um objeto",
          lines: [
            { cmd: "llvm-nm main.o" },
            {
              out: "00000000 T main\n00000000 D periodo_ms\n         U sensor_guarda\n         U sensor_le\n         U sensor_media\n00000000 B ultima",
            },
          ],
        },
        {
          k: "texto",
          text: "Os endereços são todos zero, e as funções do outro arquivo aparecem com `U`, de undefined. O assembler deixou buracos no código e uma lista de pendências: neste ponto entra o endereço de `sensor_le`. Cada pendência é uma relocação, e quem as resolve é o linker. Se ele termina e sobra um `U`, você recebe `undefined reference`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "quem-reclamou",
            title: "Qual ferramenta reclamou?",
            prompt:
              "Estas mensagens são reais, só as aspas foram simplificadas. Ligue cada uma ao que ela está dizendo. Saber quem reclamou já descarta metade das causas.",
            level: "aquecimento",
            pairs: [
              {
                left: "`main.c:1:10: fatal error: placa.h: No such file or directory`",
                right: "pré-processador: falta um caminho de `-I`",
              },
              {
                left: "`main.c:2:15: error: 'PINO_LED' undeclared (first use in this function)`",
                right: "compilador: o nome não existe neste arquivo",
              },
              {
                left: "`main.c:(.text.startup+0x2): undefined reference to 'led_liga'`",
                right: "linker: a função foi declarada, mas nenhum objeto a contém",
              },
              {
                left: "`(.data+0x0): multiple definition of 'contador'`",
                right: "linker: dois objetos definem a mesma variável",
              },
              {
                left: "`region 'RAM' overflowed by 8928 bytes`",
                right: "linker: as variáveis não cabem no chip",
              },
            ],
            hints: [
              "Mensagem com linha e coluna do seu `.c` vem de quem ainda estava lendo C.",
              "Quem fala em seção (`.text`, `.data`) ou em região de memória é o linker.",
            ],
            explain:
              "`undefined reference` não se resolve mexendo em `#include`: o cabeçalho já convenceu o compilador. Falta o `.c` na lista do build ou a biblioteca no comando. E `multiple definition` costuma ser uma variável definida dentro de um `.h`; no cabeçalho vai `extern`, e a definição fica num único `.c`.",
          },
        },
      ],
    },
    {
      id: "compilar-para-outro-chip",
      title: "Compilar aqui, rodar lá",
      covers: ["toolchain-build-e-linker--cross-compilacao-e-flags"],
      blocks: [
        {
          k: "texto",
          text: "O `gcc` do seu PC gera código para o seu PC. Para o microcontrolador você usa outro, com o alvo no nome: `arm-none-eabi-gcc`. Leia por partes: processador Arm, nenhum sistema operacional, e a EABI, o acordo da Arm sobre como as funções passam argumentos. Os companheiros têm o mesmo prefixo: `arm-none-eabi-size`, `arm-none-eabi-objdump`.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Um arquivo para um Cortex-M4 com unidade de ponto flutuante",
          code: `arm-none-eabi-gcc \\
  -mcpu=cortex-m4 -mthumb \\
  -mfpu=fpv4-sp-d16 -mfloat-abi=hard \\
  -Os -g -Wall -Wextra \\
  -c main.c -o main.o`,
          notes: [
            {
              from: 2,
              text: "Qual núcleo e qual conjunto de instruções. Cortex-M só executa Thumb.",
            },
            {
              from: 3,
              text: "Usa a FPU e passa `float` pelos registradores dela. Com `soft`, cada conta vira a chamada de uma função.",
            },
            {
              from: 4,
              text: "`-Os` otimiza para tamanho. `-g` guarda o mapa entre código e linha: fica no `.elf` e não ocupa flash.",
            },
          ],
        },
        {
          k: "tabela",
          caption:
            "O mesmo firmware em quatro níveis (clang para cortex-m4; no gcc os números mudam, a tendência não)",
          head: ["Opção", "Código e constantes", "Para quê"],
          rows: [
            ["`-O0`", "636 bytes", "depurar com tudo no lugar; lento e grande"],
            ["`-Og`", "564 bytes", "depurar sem ficar tão longe do real"],
            ["`-Os`", "552 bytes", "o padrão de firmware"],
            ["`-O2`", "828 bytes", "velocidade: desenrola laços e cresce"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "objeto-de-outra-tribo",
            title: "Um objeto não fala a língua dos outros",
            prompt:
              "O chip é um Cortex-M4 com FPU. A ligação falha por causa de um destes objetos. Marque a linha que o gerou.",
            level: "aquecimento",
            lang: "bash",
            code: `CC="arm-none-eabi-gcc -mcpu=cortex-m4 -mthumb"
$CC -mfpu=fpv4-sp-d16 -mfloat-abi=hard -Os -g -c main.c
$CC -mfpu=fpv4-sp-d16 -mfloat-abi=hard -O2 -c filtro.c
$CC -mfloat-abi=soft -Os -g -c motor.c
$CC -mfpu=fpv4-sp-d16 -mfloat-abi=hard -Os -c serial.c`,
            lines: [4],
            hints: [
              "Níveis de otimização diferentes convivem no mesmo firmware. A forma de passar argumentos, não.",
              "Compare o `-mfloat-abi` de cada linha.",
            ],
            explain:
              "`main.o` entregaria um `float` num registrador da FPU, e `motor.o` o procuraria num registrador comum. O linker recusa a mistura, e ainda bem. O caso típico é uma biblioteca pronta compilada com outra opção: confira qual versão o fornecedor oferece antes de mudar o projeto inteiro.",
          },
        },
        {
          k: "texto",
          text: "A biblioteca C também precisa ser do alvo. O pacote da Arm traz a newlib e uma versão enxuta, a newlib-nano, que você escolhe na ligação com `--specs=nano.specs`. O `printf` dela já vem sem `float`: se `%f` imprimir vazio, é isso. `-u _printf_float` na ligação traz o suporte de volta e custa alguns KB de flash.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Dá para acompanhar sem placa",
          text: "As saídas desta aula vieram de `clang` e `lld`, que já sabem gerar código para Cortex-M: basta `--target=thumbv7em-none-eabi`. Com o pacote da Arm, troque `llvm-size` por `arm-none-eabi-size`, e assim por diante. Quase todas as opções são iguais.",
        },
      ],
    },
    {
      id: "secoes-e-dois-enderecos",
      title: "Seções, e a variável que tem dois endereços",
      covers: ["toolchain-build-e-linker--secoes-elf"],
      blocks: [
        {
          k: "texto",
          text: "Dentro de um ELF, os bytes ficam agrupados por tipo. Cada grupo é uma seção, e o tipo diz onde ela precisa estar quando o programa roda.",
        },
        {
          k: "tabela",
          caption: "As seções de um firmware",
          head: ["Seção", "O que tem", "Guardada em", "Usada em"],
          rows: [
            ["`.isr_vector`", "tabela de vetores", "flash", "flash"],
            ["`.text`", "código", "flash", "flash"],
            ["`.rodata`", "`const` globais e textos", "flash", "flash"],
            ["`.data`", "variáveis com valor inicial", "flash", "RAM"],
            ["`.bss`", "variáveis que começam em zero", "em lugar nenhum", "RAM"],
          ],
        },
        {
          k: "texto",
          text: "Olhe a linha de `.data`. `uint32_t periodo_ms = 250;` precisa do 250 depois de desligar e ligar, e só a flash guarda isso. Mas o programa pode mudar a variável, e para isso ela tem de estar na RAM. Então ela tem dois endereços. LMA é onde os bytes ficam guardados; VMA é onde o código os procura enquanto roda. Alguém copia de um para o outro antes do `main`.",
        },
        {
          k: "diagrama",
          caption:
            "O firmware de exemplo no chip. A seta liga os mesmos 260 bytes: guardados na flash, usados na RAM.",
          diagram: {
            type: "memoria",
            cells: [
              { label: ".isr_vector", value: "16 bytes", address: "0x08000000" },
              { label: ".text", value: "280 bytes", address: "0x08000010" },
              { label: ".rodata", value: "256 bytes", address: "0x08000128" },
              { label: ".data (LMA)", value: "260 bytes", address: "0x08000228", accent: true },
              { label: ".data (VMA)", value: "260 bytes", address: "0x20000000", accent: true },
              { label: ".bss", value: "1032 bytes", address: "0x20000104" },
            ],
            pointers: [{ from: 3, to: 4 }],
          },
        },
        {
          k: "terminal",
          title: "A conta em uma linha",
          lines: [
            { cmd: "llvm-size firmware.elf" },
            {
              out: "   text\t   data\t    bss\t    dec\t    hex\tfilename\n    552\t    260\t   1032\t   1844\t    734\tfirmware.elf",
            },
          ],
        },
        {
          k: "texto",
          text: "No `size`, a coluna text soma `.isr_vector`, `.text` e `.rodata`. A data conta nos dois lados: flash é text + data, 812 bytes, e RAM é data + bss, 1292. Pilha e heap não aparecem. Eles ficam com o que sobrar da RAM, e ninguém confere se é suficiente.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "sobra-para-a-pilha",
            title: "Quanto sobra para a pilha?",
            prompt:
              "O `size` de um firmware mostra text = 24316, data = 1208 e bss = 9860. O chip tem 64 KB de flash e 20 KB de RAM (1 KB = 1024 bytes). Quantos bytes de RAM sobram para pilha e heap?",
            level: "pratica",
            answer: 9412,
            tolerance: 0,
            unit: "bytes",
            hints: ["Só duas das três colunas ocupam RAM.", "20 × 1024 menos (data + bss)."],
            explain:
              "RAM estática: 1208 + 9860 = 11068, e 20480 - 11068 = 9412. A flash usada é 24316 + 1208 = 25524 bytes, menos da metade. O build passa mesmo que sobrem 200 bytes de pilha, e o defeito aparece em campo. Muitos linker scripts reservam uma seção de pilha com tamanho mínimo só para o linker recusar esse caso.",
          },
        },
      ],
    },
    {
      id: "o-linker-script",
      title: "O arquivo que decide os endereços",
      covers: ["toolchain-build-e-linker--linker-script"],
      blocks: [
        {
          k: "texto",
          text: "O linker não sabe onde fica a flash do seu chip. Quem conta é o linker script. Ele tem duas partes: `MEMORY` descreve as memórias, e `SECTIONS` diz o que entra em cada uma, em ordem.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "stm32f411.ld, completo e funcionando",
          code: `ENTRY(Reset_Handler)

MEMORY
{
  FLASH (rx)  : ORIGIN = 0x08000000, LENGTH = 512K
  RAM   (rwx) : ORIGIN = 0x20000000, LENGTH = 128K
}

_estack = ORIGIN(RAM) + LENGTH(RAM);

SECTIONS
{
  .isr_vector : { KEEP(*(.isr_vector)) } > FLASH
  .text       : { *(.text*)   . = ALIGN(4); } > FLASH
  .rodata     : { *(.rodata*) . = ALIGN(4); } > FLASH

  .data :
  {
    _sdata = .;
    *(.data*)
    . = ALIGN(4);
    _edata = .;
  } > RAM AT > FLASH
  _sidata = LOADADDR(.data);

  .bss :
  {
    _sbss = .;
    *(.bss*) *(COMMON)
    . = ALIGN(4);
    _ebss = .;
  } > RAM
}`,
          notes: [
            {
              from: 13,
              text: "A tabela de vetores vem primeiro, porque o núcleo a procura no começo da flash.",
            },
            {
              from: 14,
              text: "O ponto é o endereço atual. `*(.text*)` puxa a seção `.text` de todos os objetos.",
            },
            {
              from: 19,
              text: "Um símbolo com o endereço deste ponto. O código de partida vai usar todos eles.",
            },
            {
              from: 23,
              text: "Roda na RAM, fica guardada na flash. Aqui moram os dois endereços.",
            },
            { from: 24, text: "O LMA de `.data`: de onde copiar." },
          ],
        },
        {
          k: "texto",
          text: "Agora o arquivo de 402 MB. Sem o `AT > FLASH`, os 4 bytes de `.data` daquele programa ficaram guardados em `0x20000000`, na RAM. O `objcopy` monta o `.bin` do primeiro ao último endereço de carga e preenche o meio com zeros. De `0x08000000` a `0x20000000` são 402.653.184 bytes, mais 4 de dados. O tamanho absurdo foi sorte: se o gravador aceitasse, o defeito seria uma variável com lixo. Para conferir antes, `readelf -l firmware.elf` mostra os dois endereços lado a lado, `VirtAddr` (VMA) e `PhysAddr` (LMA).",
        },
        {
          k: "pense",
          question:
            "Com `-Wl,--gc-sections` o linker joga fora toda seção que ninguém usa. Nenhum código seu chama a tabela de vetores. O que acontece se você tirar o `KEEP`?",
          answer:
            "Ela some, e o build passa sem erro. No nosso exemplo, sem o `KEEP`, o `main` foi parar em `0x08000000`. O chip leria as primeiras instruções dele como se fossem o topo da pilha e o vetor de reset, e travaria antes de executar a primeira linha. `KEEP` marca o que o hardware usa e o linker não enxerga.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "script-do-chip-pequeno",
            title: "Outro chip, outro script",
            prompt:
              "O projeto vai para um chip com 64 KB de flash em `0x08000000` e 20 KB de SRAM em `0x20000000`. Complete o linker script. A tabela de vetores precisa sobreviver ao `--gc-sections`, e `.data` precisa ficar guardada na flash.",
            level: "pratica",
            lang: "texto",
            template: `MEMORY
{
  FLASH (rx)  : ORIGIN = {{1}}, LENGTH = 64K
  RAM   (rwx) : ORIGIN = 0x20000000, LENGTH = {{2}}
}

SECTIONS
{
  .isr_vector : { {{3}}(*(.isr_vector)) } > FLASH
  .text       : { *(.text*) *(.rodata*) } > FLASH
  .data       : { _sdata = .; *(.data*) _edata = .; } > RAM AT > {{4}}
  _sidata = {{5}}(.data);
  .bss        : { _sbss = .; *(.bss*) *(COMMON) _ebss = .; } > RAM
}`,
            blanks: [
              { accept: ["0x08000000", "0x8000000"], ignoreCase: true },
              { accept: ["20K", "20480", "20k", "0x5000"] },
              { accept: ["KEEP"] },
              { accept: ["FLASH"] },
              { accept: ["LOADADDR"] },
            ],
            hints: [
              "As duas primeiras estão no enunciado. A terceira é a palavra que protege a tabela.",
              "Depois de `AT >` vai a memória onde os valores iniciais ficam guardados. A última função devolve o endereço de carga da seção.",
            ],
            explain:
              "Trocar de chip na mesma família costuma ser mudar duas linhas de `MEMORY`. Se você errar para mais no tamanho da RAM, o build passa e o topo da pilha aponta para uma memória que não existe: a falha vem na primeira chamada de função.",
          },
        },
        {
          k: "texto",
          text: "Um último recurso que você vai encontrar: `PROVIDE(nome = valor);` cria o símbolo só se nenhum objeto já o tiver definido. Serve para valores padrão, como o tamanho do heap, que o seu código pode trocar.",
        },
      ],
    },
    {
      id: "antes-do-main",
      title: "O código que roda antes do `main`",
      covers: ["toolchain-build-e-linker--startup-e-reset-handler"],
      blocks: [
        {
          k: "texto",
          text: "Ao ligar, a RAM tem lixo. As suas globais ainda não valem nada. O núcleo carrega o topo da pilha da primeira posição da tabela de vetores e salta para a segunda, o `Reset_Handler`. É ele que arruma a casa.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "O começo de um startup.c",
          code: `extern uint32_t _estack;
void Reset_Handler(void);

void Default_Handler(void) {
    while (1) {
    }
}
void HardFault_Handler(void) __attribute__((weak, alias("Default_Handler")));
void SysTick_Handler(void) __attribute__((weak, alias("Default_Handler")));

__attribute__((section(".isr_vector"), used))
static void (*const vetores[])(void) = {
    (void (*)(void))&_estack,
    Reset_Handler,
    Default_Handler,    // NMI
    HardFault_Handler,
    // ... uma entrada por exceção, na ordem do manual
};`,
          notes: [
            {
              from: 8,
              to: 9,
              text: "Símbolo fraco: vale até alguém definir outro com o mesmo nome. Escreveu o seu `SysTick_Handler`, ele ocupa o lugar.",
            },
            {
              from: 11,
              text: "Põe o vetor na seção que o linker script coloca no início da flash.",
            },
            {
              from: 13,
              text: "`_estack` não é uma variável. É um endereço que o linker criou, e só o `&` dele faz sentido.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O tratador com nome quase certo",
          text: "Você escreve `Systick_Handler`, com o `t` minúsculo. Compila e liga, porque o nome fraco continua lá para ocupar a vaga. Na primeira interrupção o chip entra em `Default_Handler` e fica no laço infinito. Programa parado ali: pare no depurador, leia qual exceção está ativa e compare o nome da sua função com o da tabela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "prepara-a-memoria",
            title: "Escreva a partida",
            prompt:
              "Complete `prepara_memoria`, o miolo do `Reset_Handler`: copie `.data` da flash para a RAM e zere `.bss`. Os símbolos vêm do linker script: `_sidata` (de onde copiar), `_sdata` e `_edata` (início e fim de `.data` na RAM), `_sbss` e `_ebss`. Os de fim marcam a primeira palavra depois da seção. O que vem depois de `.bss` é pilha e não pode ser tocado.",
            level: "pratica",
            setup: `#include <stdint.h>
static const uint32_t FLASH_SIM[] = {0xB510B510u, 250u, 1000u, 7u, 0xFFFFFFFFu, 0xFFFFFFFFu};
static uint32_t RAM_SIM[8] = {
    0xDEADBEEFu, 0xDEADBEEFu, 0xDEADBEEFu, 0xDEADBEEFu,
    0xDEADBEEFu, 0xDEADBEEFu, 0xDEADBEEFu, 0xDEADBEEFu};
#define _sidata FLASH_SIM[1]
#define _sdata RAM_SIM[0]
#define _edata RAM_SIM[3]
#define _sbss RAM_SIM[3]
#define _ebss RAM_SIM[6]
`,
            starter: `#include <stdint.h>

void prepara_memoria(void) {
    const uint32_t *origem = &_sidata;
    uint32_t *destino = &_sdata;
    // Copia uma palavra só. Falta o resto de .data, e falta .bss.
    *destino = *origem;
}
`,
            solution: `#include <stdint.h>

void prepara_memoria(void) {
    const uint32_t *origem = &_sidata;
    for (uint32_t *p = &_sdata; p < &_edata; p++) {
        *p = *origem++;
    }
    for (uint32_t *p = &_sbss; p < &_ebss; p++) {
        *p = 0;
    }
}
`,
            tests: [
              {
                name: "a primeira variável recebe o valor inicial",
                expr: "({ prepara_memoria(); RAM_SIM[0]; })",
                expect: "250",
              },
              {
                name: "as três variáveis de .data foram copiadas",
                expr: "({ prepara_memoria(); RAM_SIM[0] == 250 && RAM_SIM[1] == 1000 && RAM_SIM[2] == 7; })",
                expect: "1",
                hint: "Ande com os dois ponteiros até chegar em `&_edata`.",
              },
              {
                name: ".bss inteira começa em zero",
                expr: "({ prepara_memoria(); RAM_SIM[3] | RAM_SIM[4] | RAM_SIM[5]; })",
                expect: "0",
                hint: "De `&_sbss` até antes de `&_ebss`.",
              },
              {
                name: "a palavra depois de .bss não foi tocada",
                expr: "({ prepara_memoria(); RAM_SIM[6] == 0xDEADBEEFu; })",
                expect: "1",
                hint: "`_ebss` já está fora da seção: compare com `<`, e não com `<=`.",
              },
            ],
            hints: [
              "São dois laços. O primeiro copia enquanto o ponteiro de destino for menor que `&_edata`.",
              "`for (uint32_t *p = &_sdata; p < &_edata; p++) { *p = *origem++; }`",
              "O segundo é igual, de `&_sbss` a `&_ebss`, gravando 0.",
            ],
            explain:
              "Estes dois laços existem em todo firmware, em C ou em assembly. Se uma global inicializada aparece com lixo, um deles falhou ou recebeu o endereço errado. Repare que o `Reset_Handler` roda sem globais prontas: qualquer função chamada antes da cópia não pode contar com elas.",
          },
        },
        {
          k: "texto",
          text: "Num projeto com o código do fabricante, o `Reset_Handler` faz mais duas coisas: chama `SystemInit`, que mexe em clock e FPU, em muitos chips antes mesmo da cópia, e `__libc_init_array`, que roda os construtores dos objetos globais de C++. Só então vem o `main`.",
        },
      ],
    },
    {
      id: "quem-ocupa-a-memoria",
      title: "Quem está comendo a memória",
      covers: [
        "toolchain-build-e-linker--map-e-binutils",
        "toolchain-build-e-linker--secoes-por-funcao-e-lto",
      ],
      blocks: [
        {
          k: "texto",
          text: "O firmware não cabe mais. Antes de cortar no escuro, pergunte ao ELF. `size` dá o total, `nm --size-sort -S` lista cada símbolo com o tamanho, e o `.map`, que você pede com `-Wl,-Map=firmware.map`, diz de qual objeto cada pedaço veio e o que foi descartado.",
        },
        {
          k: "tabela",
          caption:
            "As letras do `nm`. Minúscula é o mesmo tipo, com o nome restrito ao arquivo (`static`)",
          head: ["Letra", "Seção", "Gasta"],
          rows: [
            ["`T`", "código", "flash"],
            ["`R`", "constantes", "flash"],
            ["`D`", "variáveis com valor inicial", "flash e RAM"],
            ["`B`", "variáveis zeradas", "RAM"],
            ["`W`", "símbolo fraco, que ninguém substituiu", "flash"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "paga-duas-vezes",
            title: "Quem paga duas vezes?",
            prompt:
              "Saída real de `nm --size-sort -S`, com endereço, tamanho em hexadecimal, tipo e nome. Marque todas as linhas de símbolos que ocupam flash e RAM ao mesmo tempo. Depois pense em qual delas dá para consertar com uma palavra.",
            level: "pratica",
            lang: "texto",
            code: `20000104 00000002 B ultima
20000000 00000004 D periodo_ms
20000508 00000004 b total
08000084 00000020 T sensor_guarda
080000a4 00000026 T sensor_media
08000054 00000030 T sensor_le
08000010 00000044 T main
20000004 00000100 D tabela_ganho
08000128 00000100 R tabela_ntc
20000106 00000400 b historico`,
            lines: [2, 8],
            hints: [
              "Procure o tipo que tem valor inicial guardado na flash e vive na RAM.",
              "São as linhas com `D`. Endereço começando em `0x2000` está na RAM, mas `B` e `b` não guardam nada na flash.",
            ],
            explain:
              "`tabela_ganho` e `tabela_ntc` têm 256 bytes cada e nenhuma das duas muda. A segunda foi declarada `const` e mora só na flash. Na primeira esqueceram a palavra, e ela ocupa 256 bytes a mais de RAM. `periodo_ms` é variável de verdade, e paga o preço justo.",
          },
        },
        {
          k: "texto",
          text: "Outro desperdício é código que ninguém chama. O linker descarta seções inteiras, nunca metade de uma, e por padrão todas as funções de um `.c` ficam juntas. `-ffunction-sections -fdata-sections` põe cada uma na sua, e `-Wl,--gc-sections` joga fora as que sobram. Com `-flto`, na compilação e na ligação, a otimização enxerga o programa todo e tira ainda mais.",
        },
        {
          k: "texto",
          text: "Biblioteca estática é um pacote de objetos feito com `ar`. O linker lê a linha da esquerda para a direita e só tira do pacote o que já está faltando naquele momento. Por isso `gcc libmat.a main.o` termina em `undefined reference` e `gcc main.o libmat.a` funciona. Biblioteca vai no fim.",
        },
        {
          k: "texto",
          text: "O ELF também responde de trás para a frente. Um aparelho travou em campo e mandou só um número: o endereço em que estava. `addr2line -f -e firmware.elf 0x080000b0` devolve função, arquivo e linha, desde que você tenha guardado o `.elf` exato daquela versão. Para ver as instruções em volta, `objdump -d -S`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "endereco-vira-funcao",
            title: "Faça o seu addr2line",
            prompt:
              'Escreva `onde`, que recebe o endereço de uma falha, devolve o nome da função e grava em `*desloc` a distância até o início dela. Endereço de retorno guardado em `lr` vem com o bit 0 em 1: ignore esse bit. Se o endereço não cair dentro de nenhuma função, devolva `"?"` e não mexa em `*desloc`.',
            level: "pratica",
            starter: `#include <stdint.h>

typedef struct {
    uint32_t inicio;
    uint32_t tam;
    const char *nome;
} Simbolo;

// Saída do nm, em ordem de endereço.
static const Simbolo TABELA[] = {
    {0x08000010, 0x44, "main"},
    {0x08000054, 0x30, "sensor_le"},
    {0x08000084, 0x20, "sensor_guarda"},
    {0x080000A4, 0x26, "sensor_media"},
    {0x080000CC, 0x02, "Default_Handler"},
    {0x080000D0, 0x56, "Reset_Handler"},
};
#define N (sizeof TABELA / sizeof TABELA[0])

const char *onde(uint32_t pc, uint32_t *desloc) {
    // Pega o último símbolo que começa antes do endereço, mesmo que já tenha acabado.
    const char *nome = "?";
    for (uint32_t i = 0; i < N; i++) {
        if (pc >= TABELA[i].inicio) {
            nome = TABELA[i].nome;
            *desloc = pc - TABELA[i].inicio;
        }
    }
    return nome;
}
`,
            solution: `#include <stdint.h>

typedef struct {
    uint32_t inicio;
    uint32_t tam;
    const char *nome;
} Simbolo;

// Saída do nm, em ordem de endereço.
static const Simbolo TABELA[] = {
    {0x08000010, 0x44, "main"},
    {0x08000054, 0x30, "sensor_le"},
    {0x08000084, 0x20, "sensor_guarda"},
    {0x080000A4, 0x26, "sensor_media"},
    {0x080000CC, 0x02, "Default_Handler"},
    {0x080000D0, 0x56, "Reset_Handler"},
};
#define N (sizeof TABELA / sizeof TABELA[0])

const char *onde(uint32_t pc, uint32_t *desloc) {
    uint32_t alvo = pc & ~1u;
    for (uint32_t i = 0; i < N; i++) {
        if (alvo >= TABELA[i].inicio && alvo - TABELA[i].inicio < TABELA[i].tam) {
            *desloc = alvo - TABELA[i].inicio;
            return TABELA[i].nome;
        }
    }
    return "?";
}
`,
            tests: [
              {
                name: "0x080000B0 caiu em sensor_media",
                expr: "({ uint32_t d = 99; onde(0x080000B0, &d); })",
                expect: "sensor_media",
              },
              {
                name: "e a 12 bytes do início",
                expr: "({ uint32_t d = 99; onde(0x080000B0, &d); d; })",
                expect: "12",
              },
              {
                name: "endereço de retorno com o bit 0 em 1",
                expr: "({ uint32_t d = 99; onde(0x0800002D, &d); d; })",
                expect: "28",
                hint: "Limpe o bit 0 antes de calcular a distância.",
              },
              {
                name: "o buraco entre duas funções não é de ninguém",
                expr: "({ uint32_t d = 99; onde(0x080000CA, &d); })",
                expect: "?",
                hint: "`sensor_media` começa em `0xA4` e tem `0x26` bytes: o último é `0xC9`.",
              },
              {
                name: "ponteiro de função que apontava para a RAM",
                expr: "({ uint32_t d = 99; onde(0x20000105, &d); })",
                expect: "?",
              },
              {
                name: "sem dono, *desloc fica como estava",
                expr: "({ uint32_t d = 99; onde(0x20000105, &d); d; })",
                expect: "99",
              },
            ],
            hints: [
              "Use o tamanho: o endereço pertence à função se a distância até o início for menor que `tam`.",
              "Limpe o bit 0 com `pc & ~1u` e só então compare.",
              'Dentro do `if`: grave `*desloc` e devolva o nome. No fim da função, `return "?";`.',
            ],
            explain:
              "Relatório de falha em produto faz isso no servidor, com o `.elf` de cada versão guardado. O endereço que cai na RAM também é uma resposta: alguém chamou um ponteiro de função estragado. Guarde o `.elf` de todo firmware que sair para o cliente, porque recompilar depois raramente dá os mesmos endereços.",
          },
        },
      ],
    },
    {
      id: "make-so-o-que-mudou",
      title: "Make: refazer só o que mudou",
      covers: ["toolchain-build-e-linker--make"],
      blocks: [
        {
          k: "texto",
          text: "Com 80 arquivos, ninguém digita os comandos. O Make lê regras de três partes: o alvo que você quer, os arquivos de que ele depende e o comando que o constrói. Ele compara datas. Se algum dos pré-requisitos é mais novo que o alvo, roda o comando; senão, não faz nada.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Makefile",
          code: `CC     = arm-none-eabi-gcc
CFLAGS = -mcpu=cortex-m4 -mthumb -Os -g -Wall -Wextra -Werror \\
         -ffunction-sections -fdata-sections
OBJS   = main.o sensor.o startup.o

firmware.elf: $(OBJS) stm32f411.ld
	$(CC) -mcpu=cortex-m4 -mthumb -nostartfiles -T stm32f411.ld \\
	  -Wl,--gc-sections -Wl,-Map=firmware.map $(OBJS) -o $@

%.o: %.c
	$(CC) $(CFLAGS) -c $< -o $@`,
          notes: [
            {
              from: 6,
              text: "O linker script está na lista: mudou o script, liga de novo.",
            },
            {
              from: 8,
              text: "`$@` é o alvo. `$^` seria a lista inteira de pré-requisitos, com o script no meio.",
            },
            {
              from: 10,
              text: "Regra de padrão: ensina a fazer qualquer `.o` a partir do `.c` de mesmo nome.",
            },
            {
              from: 11,
              text: "`$<` é o primeiro pré-requisito. A linha de comando começa com Tab, nunca com espaços.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "mudei-o-cabecalho",
            title: "Mudei o cabeçalho e nada aconteceu",
            prompt:
              "Você troca `N_LEITURAS` de 512 para 1024 em `sensor.h`, usado por `main.c` e `sensor.c`. Roda `make` com o Makefile acima e lê `make: 'firmware.elf' is up to date.` Depois edita só o `sensor.c`, o build passa, e o programa corrompe memória. Qual correção resolve a causa?",
            level: "pratica",
            options: [
              {
                text: "Rodar `make clean` antes de todo `make`.",
                correct: false,
                feedback:
                  "Funciona e esconde o problema. Todo build passa a compilar tudo, e quem esquecer uma vez grava um firmware misturado.",
              },
              {
                text: "Acrescentar `-MMD -MP` às opções e `-include $(OBJS:.o=.d)` no fim do Makefile.",
                correct: true,
                feedback:
                  "O compilador grava, ao lado de cada `.o`, um `.d` com a lista dos cabeçalhos que ele usou. O Make lê esses arquivos e passa a saber.",
              },
              {
                text: "Escrever `main.o: sensor.h` e `sensor.o: sensor.h` à mão.",
                correct: false,
                feedback:
                  "Conserta hoje. No próximo `#include` alguém esquece de atualizar a lista, e o defeito volta, agora com um Makefile que parece certo.",
              },
              {
                text: "Rodar `make -j8`, para o Make conferir mais arquivos.",
                correct: false,
                feedback:
                  "`-j` roda comandos em paralelo. As datas conferidas são as mesmas, e o cabeçalho continua fora da lista.",
              },
            ],
            hints: ["De quais arquivos o Makefile diz que `main.o` depende?"],
            explain:
              "Com o `.d`, que tem uma linha como `main.o: main.c sensor.h`, mexer no cabeçalho recompila os dois. A corrupção vinha de um objeto que ainda acreditava em 512 e outro em 1024. Defeito que some com `make clean` é dependência faltando no Makefile.",
          },
        },
      ],
    },
    {
      id: "cmake-e-o-mesmo-build",
      title: "CMake e o build que não depende da sua máquina",
      covers: ["toolchain-build-e-linker--cmake", "toolchain-build-e-linker--build-reprodutivel"],
      blocks: [
        {
          k: "texto",
          text: "O CMake não compila: ele escreve os arquivos de build de outra ferramenta, em geral o Ninja, e cuida sozinho das dependências de cabeçalho. Você descreve alvos e as opções de cada um. É o que ESP-IDF, Pico SDK e Zephyr usam.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "CMakeLists.txt",
          code: `cmake_minimum_required(VERSION 3.25)
project(sensor C)

add_executable(firmware main.c sensor.c startup.c)

target_compile_options(firmware PRIVATE
  -mcpu=cortex-m4 -mthumb -Wall -Wextra -Werror
  -ffunction-sections -fdata-sections)

target_link_options(firmware PRIVATE
  -mcpu=cortex-m4 -mthumb -nostartfiles
  -T \${CMAKE_SOURCE_DIR}/stm32f411.ld
  -Wl,--gc-sections -Wl,-Map=firmware.map)

set_target_properties(firmware PROPERTIES
  SUFFIX .elf
  LINK_DEPENDS \${CMAKE_SOURCE_DIR}/stm32f411.ld)`,
        },
        {
          k: "texto",
          text: "Falta dizer com que compilador. Isso fica fora do projeto, num arquivo de toolchain, para o mesmo código também compilar no PC e rodar os testes. Há uma armadilha na primeira vez: ao começar, o CMake compila um programinha de teste e tenta ligá-lo. Sem o seu linker script a ligação falha, e ele encerra dizendo que o compilador `is not able to compile a simple test program`. A saída é pedir que o teste vire uma biblioteca, que não passa pelo linker.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "arquivo-de-toolchain",
            title: "Ensine o CMake a mirar no chip",
            prompt:
              "Complete o arquivo de toolchain e o comando que o usa. O alvo não tem sistema operacional, o compilador é o gcc da Arm para esse caso, e o teste inicial do CMake deve gerar uma biblioteca estática.",
            level: "pratica",
            lang: "bash",
            template: `# cortex-m4.cmake
set(CMAKE_SYSTEM_NAME {{1}})
set(CMAKE_SYSTEM_PROCESSOR arm)
set(CMAKE_C_COMPILER {{2}})
set(CMAKE_TRY_COMPILE_TARGET_TYPE {{3}})

# no terminal, com o build fora da pasta do código
cmake -B build -G Ninja -DCMAKE_BUILD_TYPE=MinSizeRel \\
  -D{{4}}=cortex-m4.cmake
cmake --build build`,
            blanks: [
              { accept: ["Generic"] },
              { accept: ["arm-none-eabi-gcc"] },
              { accept: ["STATIC_LIBRARY"] },
              { accept: ["CMAKE_TOOLCHAIN_FILE"] },
            ],
            hints: [
              "Para o CMake, um alvo sem sistema operacional se chama `Generic`.",
              "O tipo do teste é `STATIC_LIBRARY`, e a variável do comando tem `TOOLCHAIN_FILE` no nome.",
            ],
            explain:
              "`-B build` deixa tudo o que é gerado numa pasta só, que você apaga sem medo e não versiona. `MinSizeRel` é o que põe o `-Os`: sem tipo de build, o CMake não pede otimização nenhuma, e o firmware sai maior que o do Make. A toolchain vale desde a primeira configuração: para trocá-la, apague a pasta. Quando o comando ficar comprido, guarde-o num `CMakePresets.json` e use `cmake --preset release`.",
          },
        },
        {
          k: "texto",
          text: "Compila na sua máquina e falha na do colega? Quase sempre são versões diferentes do compilador. Build reprodutível é ter as mesmas entradas em todo lugar: a versão da toolchain escrita no projeto (um contêiner resolve), avisos como erro com `-Werror`, e a integração contínua rodando o mesmo comando que você roda. Evite `__DATE__` e `__TIME__` no código: eles fazem dois builds iguais saírem diferentes, e você perde a prova de que aquele binário veio daquele código.",
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "c",
    id: "o-miolo-de-um-linker",
    title: "O miolo de um linker",
    prompt:
      "Escreva `liga`, que dá endereço às seções na ordem do vetor. Cada região tem `origem`, `tam` e `usado`, que começa em 0. Uma seção entra no primeiro endereço livre da região que seja múltiplo de `alinha`. `NA_FLASH`: um endereço na flash, em `vma` e `lma`. `NA_RAM`: um endereço na RAM, nos dois campos. `COPIADA`: `vma` na RAM e `lma` na flash. Atualize `usado`, contando os bytes pulados no alinhamento. Se uma seção não couber, pare e devolva o nome dela; se tudo couber, devolva `NULL`.",
    level: "desafio",
    setup: `#include <stddef.h>
#include <stdint.h>
`,
    starter: `#include <stddef.h>
#include <stdint.h>

typedef enum { NA_FLASH, NA_RAM, COPIADA } Lugar;

typedef struct {
    const char *nome;
    uint32_t tam;
    uint32_t alinha;   // 1, 2, 4 ou 8
    Lugar lugar;
    uint32_t vma;      // onde roda: preencha
    uint32_t lma;      // onde fica guardada: preencha
} Secao;

typedef struct {
    uint32_t origem;
    uint32_t tam;
    uint32_t usado;
} Regiao;

const char *liga(Secao *s, size_t n, Regiao *flash, Regiao *ram) {
    // Empilha tudo na flash, sem alinhar e sem conferir o tamanho.
    (void)ram;
    for (size_t i = 0; i < n; i++) {
        s[i].vma = flash->origem + flash->usado;
        s[i].lma = s[i].vma;
        flash->usado += s[i].tam;
    }
    return NULL;
}
`,
    solution: `#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

typedef enum { NA_FLASH, NA_RAM, COPIADA } Lugar;

typedef struct {
    const char *nome;
    uint32_t tam;
    uint32_t alinha;   // 1, 2, 4 ou 8
    Lugar lugar;
    uint32_t vma;      // onde roda: preencha
    uint32_t lma;      // onde fica guardada: preencha
} Secao;

typedef struct {
    uint32_t origem;
    uint32_t tam;
    uint32_t usado;
} Regiao;

static bool reserva(Regiao *r, const Secao *s, uint32_t *onde) {
    uint32_t inicio = r->origem + r->usado;
    while (inicio % s->alinha != 0) {
        inicio++;
    }
    uint32_t usado = inicio - r->origem + s->tam;
    if (usado > r->tam) {
        return false;
    }
    r->usado = usado;
    *onde = inicio;
    return true;
}

const char *liga(Secao *s, size_t n, Regiao *flash, Regiao *ram) {
    for (size_t i = 0; i < n; i++) {
        bool coube = true;
        if (s[i].lugar != NA_FLASH) {
            coube = reserva(ram, &s[i], &s[i].vma);
            s[i].lma = s[i].vma;
        }
        if (coube && s[i].lugar != NA_RAM) {
            coube = reserva(flash, &s[i], &s[i].lma);
        }
        if (s[i].lugar == NA_FLASH) {
            s[i].vma = s[i].lma;
        }
        if (!coube) {
            return s[i].nome;
        }
    }
    return NULL;
}
`,
    tests: [
      {
        name: "código e constantes ficam em sequência na flash",
        expr: '({ Secao s[] = {{".isr_vector", 16, 4, NA_FLASH}, {".text", 280, 4, NA_FLASH}, {".rodata", 256, 4, NA_FLASH}}; Regiao f = {0x08000000, 524288, 0}, r = {0x20000000, 131072, 0}; liga(s, 3, &f, &r); s[2].vma == 0x08000128 && s[2].lma == 0x08000128; })',
        expect: "1",
        hint: "16 + 280 = 296, que é `0x128`.",
      },
      {
        name: ".data roda na RAM e fica guardada na flash",
        expr: '({ Secao s[] = {{".text", 552, 4, NA_FLASH}, {".data", 260, 4, COPIADA}}; Regiao f = {0x08000000, 524288, 0}, r = {0x20000000, 131072, 0}; liga(s, 2, &f, &r); s[1].vma == 0x20000000 && s[1].lma == 0x08000228; })',
        expect: "1",
        hint: "Uma seção `COPIADA` reserva espaço nas duas regiões.",
      },
      {
        name: ".bss vem depois de .data na RAM e não gasta flash",
        expr: '({ Secao s[] = {{".text", 552, 4, NA_FLASH}, {".data", 260, 4, COPIADA}, {".bss", 1032, 4, NA_RAM}}; Regiao f = {0x08000000, 524288, 0}, r = {0x20000000, 131072, 0}; liga(s, 3, &f, &r); s[2].vma == 0x20000104 && f.usado == 812 && r.usado == 1292; })',
        expect: "1",
        hint: "Os totais são os do `size`: text + data na flash, data + bss na RAM.",
      },
      {
        name: "13 bytes de texto empurram a próxima seção para um múltiplo de 8",
        expr: '({ Secao s[] = {{".rodata", 13, 1, NA_FLASH}, {".text", 4, 8, NA_FLASH}}; Regiao f = {0x08000000, 1024, 0}, r = {0x20000000, 1024, 0}; liga(s, 2, &f, &r); s[1].vma == 0x08000010 && f.usado == 20; })',
        expect: "1",
        hint: "Os 3 bytes pulados também contam em `usado`.",
      },
      {
        name: "RAM cheia: devolve .bss",
        expr: '({ Secao s[] = {{".data", 260, 4, COPIADA}, {".bss", 1032, 4, NA_RAM}}; Regiao f = {0x08000000, 65536, 0}, r = {0x20000000, 1024, 0}; const char *e = liga(s, 2, &f, &r); e ? e : "nada"; })',
        expect: ".bss",
        hint: "Compare o novo `usado` com o tamanho da região antes de aceitar.",
      },
      {
        name: "a cópia de .data também pode estourar a flash",
        expr: '({ Secao s[] = {{".text", 1000, 4, NA_FLASH}, {".data", 100, 4, COPIADA}}; Regiao f = {0x08000000, 1024, 0}, r = {0x20000000, 1024, 0}; const char *e = liga(s, 2, &f, &r); e ? e : "nada"; })',
        expect: ".data",
      },
      {
        name: "encher até o último byte ainda cabe",
        expr: '({ Secao s[] = {{".text", 1024, 4, NA_FLASH}}; Regiao f = {0x08000000, 1024, 0}, r = {0x20000000, 1024, 0}; const char *e = liga(s, 1, &f, &r); e ? e : "nada"; })',
        expect: "nada",
        hint: "Só é estouro quando passa do tamanho, não quando chega nele.",
      },
    ],
    hints: [
      "Escreva uma função auxiliar que reserva espaço em uma região: alinha, confere, atualiza `usado` e devolve o endereço.",
      "Alinhar é avançar o endereço até `endereco % alinha == 0`. O novo `usado` é a distância da origem até o fim da seção.",
      "`COPIADA` chama a auxiliar duas vezes: na RAM, para `vma`, e na flash, para `lma`. `NA_FLASH` e `NA_RAM` chamam uma vez e repetem o valor no outro campo.",
    ],
    explain:
      "Com as seções do firmware desta aula, o seu código chega aos mesmos endereços que o linker de verdade: `.data` em `0x20000000`, guardada em `0x08000228`, e `.bss` em `0x20000104`. Falta a outra metade do trabalho, que é voltar ao código e escrever esses endereços em cada relocação. Da próxima vez que ler `region 'RAM' overflowed`, você sabe que conta foi feita.",
  },
  recap: [
    "Linha e coluna do seu `.c`: compilador. `undefined reference`, seção ou região: linker.",
    "Flash = text + data. RAM = data + bss, e a pilha fica com o resto.",
    "`.data` é guardada na flash e usada na RAM: `> RAM AT > FLASH`, com a cópia feita antes do `main`.",
    "`KEEP` na tabela de vetores, sempre que houver `--gc-sections`.",
    "`nm --size-sort -S` mostra os grandes; `D` numa tabela que não muda é um `const` esquecido.",
    "Se `make clean` conserta, falta dependência. Se muda de máquina e quebra, falta fixar a toolchain.",
  ],
};
