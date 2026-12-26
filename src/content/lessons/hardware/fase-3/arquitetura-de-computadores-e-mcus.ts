import type { Lesson } from "@/domain/lesson";

// Conferido em: ST RM0383 (STM32F411: endereços, wait states, escala de tensão, PLL, DMA, baixo
// consumo e boot), cabeçalho CMSIS do STM32F411 (nomes dos bits; o trecho do clock compila com o gcc
// da Arm), core_cm7.h e cachel1_armv7.h (cache do M7), Arm DDI0403 e Cortex-M4 TRM (pipeline, ciclos, latência, bit 0 do vetor), datasheet do RP2040 e
// "Modbus over Serial Line" (ordem dos bytes). O assembly é saída real do clang para cortex-m4 -O1.
export const lesson: Lesson = {
  topicId: "arquitetura-de-computadores-e-mcus",
  opening:
    "Um programa grava `0x20` no endereço `0x40020014` de um STM32F411 e um LED acende. Não há driver nem biblioteca no caminho: aquele endereço está ligado a um fio. Alguém copia o código para outro projeto e deixa uma linha para trás. Compila, grava, não trava, e o LED fica apagado. A linha que faltou não falava de LED nenhum.",
  goal: "No fim você acende um LED só com endereços tirados do manual, monta mensagens na ordem certa de bytes, conta pulsos com interrupção, lê o que o DMA recebeu e escreve a checagem que um bootloader faz antes de entregar o chip ao firmware.",
  chapters: [
    {
      id: "o-mapa-de-memoria",
      title: "Um endereço pode ser um fio",
      covers: ["arquitetura-de-computadores-e-mcus--mapa-de-memoria"],
      blocks: [
        {
          k: "texto",
          text: "Para a CPU, o chip inteiro é uma lista de endereços de 32 bits. Ela não sabe o que existe do outro lado. Quem decide é o fabricante: uma faixa chega na flash, outra na SRAM, outra nos periféricos. Esse desenho é o mapa de memória.",
        },
        {
          k: "diagrama",
          caption:
            "O mapa do STM32F411, do endereço mais alto para o mais baixo. A Arm fixa o papel de cada faixa em todo Cortex-M; o fabricante escolhe o que coloca dentro dela.",
          diagram: {
            type: "camadas",
            layers: [
              {
                label: "0xE0000000: o próprio núcleo",
                text: "SysTick, NVIC e depuração. Igual em qualquer fabricante.",
              },
              {
                label: "0x40000000: periféricos",
                text: "GPIOA em 0x40020000, RCC em 0x40023800.",
                accent: true,
              },
              { label: "0x20000000: SRAM, 128 KB", text: "Variáveis e pilha. Some sem energia." },
              { label: "0x08000000: flash, 512 KB", text: "Código e constantes. Fica gravada." },
              {
                label: "0x00000000: espelho da memória de boot",
                text: "É daqui que a CPU lê os primeiros bytes ao ligar.",
              },
            ],
          },
        },
        {
          k: "texto",
          text: "Escrever na faixa dos periféricos aciona hardware. Isso é MMIO, periférico mapeado em memória. O manual de referência dá o endereço base de cada periférico e a distância (offset) de cada registrador até ela. Você soma os dois. O RCC do STM32F411 começa em `0x40023800` e o registrador que liga o clock das portas está em `0x30`: `0x40023830`.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "O LED da abertura, sem biblioteca",
          code: `#include <stdint.h>

int main(void) {
    *(volatile uint32_t *)0x40023830 |= 1u << 0;
    *(volatile uint32_t *)0x40020000 |= 1u << 10;
    *(volatile uint32_t *)0x40020014 |= 1u << 5;
    while (1) {
    }
}`,
          notes: [
            {
              from: 4,
              text: "RCC, registrador `AHB1ENR`: liga o clock da porta A. Foi esta linha que ficou para trás.",
            },
            {
              from: 5,
              text: "GPIOA, registrador `MODER`: 2 bits por pino, e `01` é saída. O pino 5 usa os bits 11 e 10.",
            },
            {
              from: 6,
              text: "GPIOA, registrador `ODR`, offset `0x14`: um bit por pino, 1 é nível alto.",
            },
          ],
        },
        {
          k: "texto",
          text: "O clock explica o LED apagado: para poupar energia, o chip liga com quase todos os periféricos parados. Periférico sem clock ignora a escrita e devolve 0, sem erro nenhum. Quando um registrador se recusar a guardar o que você grava, desconfie primeiro do clock.",
        },
        {
          k: "tabela",
          caption:
            "Endereços da FSK32, a placa simulada desta plataforma. Ela não existe na loja, mas se comporta como um Cortex-M",
          head: ["Endereço", "O que é", "Bits"],
          rows: [
            ["`0x40021000`", "RCC, `AHBENR` (offset `0x00`)", "0 liga a porta A, 1 a B, 2 a C"],
            ["`0x48000000`", "base da porta A", "`MODER` em `0x00`, `ODR` em `0x14`"],
            ["`0x48000400`", "base da porta B", "mesmos offsets da porta A"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "led-por-endereco",
            title: "Mude o LED de porta",
            prompt:
              "O código abaixo acende um LED em PA5 na FSK32. Nesta placa o LED está em PB3 e acende em nível alto. Adapte as três linhas usando a tabela de endereços do capítulo. Deixe a porta A desligada e os outros pinos da porta B como estavam.",
            level: "pratica",
            board: { durationMs: 100 },
            starter: `#include <stdint.h>

int main(void) {
    *(volatile uint32_t *)0x40021000 |= 1u << 0;   // clock da porta A
    *(volatile uint32_t *)0x48000000 |= 1u << 10;  // PA5 como saída
    *(volatile uint32_t *)0x48000014 |= 1u << 5;   // PA5 em 1
    while (1) {
    }
}
`,
            solution: `#include <stdint.h>

int main(void) {
    *(volatile uint32_t *)0x40021000 |= 1u << 1;   // clock da porta B
    *(volatile uint32_t *)0x48000400 |= 1u << 6;   // PB3 como saída
    *(volatile uint32_t *)0x48000414 |= 1u << 3;   // PB3 em 1
    while (1) {
    }
}
`,
            tests: [
              {
                name: "PB3 está aceso",
                pin: { pin: 19, check: "nivel", atMs: 50, level: 1 },
                hint: "Confira nesta ordem: clock da porta B, modo do pino 3, saída do pino 3.",
              },
              {
                name: "só a porta B está ligada",
                expr: "*(volatile uint32_t *)0x40021000",
                expect: "2",
                hint: "No `AHBENR`, cada porta tem o próprio bit.",
              },
              {
                name: "só o pino 3 virou saída",
                expr: "*(volatile uint32_t *)0x48000400",
                expect: "64",
                hint: "O pino N usa os bits 2N+1 e 2N do `MODER`.",
              },
            ],
            hints: [
              "A porta B começa `0x400` depois da porta A, e os offsets são os mesmos.",
              "O pino 3 usa os bits 7 e 6 do `MODER`: saída é ligar o bit 6. No `ODR`, é o bit 3.",
              "Endereços: `0x40021000` com o bit 1, `0x48000400` com o bit 6 e `0x48000414` com o bit 3.",
            ],
            explain:
              "`GPIOB->ODR` faz essa mesma conta: base mais offset, escondida numa `struct`. Saber fazer à mão permite conferir um exemplo da internet com o manual do seu chip. Os endereços mudam de família para família, e um valor copiado de outro chip costuma cair num registrador que existe e faz outra coisa.",
          },
        },
      ],
    },
    {
      id: "o-ciclo-da-cpu",
      title: "O que a CPU faz com uma linha de C",
      covers: [
        "arquitetura-de-computadores-e-mcus--harvard-von-neumann-e-registradores",
        "arquitetura-de-computadores-e-mcus--isa-e-ciclo-de-instrucao",
      ],
      blocks: [
        {
          k: "texto",
          text: "A CPU não conhece C. Ela conhece um conjunto pequeno de instruções, a ISA, e repete três passos: busca a instrução no endereço do contador de programa, decodifica, executa. Isto é o que um compilador produz para um laço que soma `n` leituras de 16 bits num Cortex-M4.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Um laço de soma, em Thumb-2",
          code: ` 0:  subs   r2, r0, #2
 2:  movs   r0, #0
 4:  ldrsh  r3, [r2, #2]!
 8:  subs   r1, #1
 a:  add    r0, r3
 c:  bne    0x4
 e:  bx     lr`,
          notes: [
            {
              from: 3,
              text: "Load: traz 16 bits da memória para `r3`. Ocupa 4 bytes; as vizinhas ocupam 2. Essa mistura é o Thumb-2.",
            },
            { from: 5, text: "A soma só mexe em registradores." },
            { from: 6, text: "Desvio: se o contador não chegou a zero, volta para o endereço 4." },
            { from: 7, text: "Retorna para quem chamou: o endereço de volta está em `lr`." },
          ],
        },
        {
          k: "texto",
          text: "Nenhuma conta lê a memória direto. Um load traz o valor, a conta acontece entre registradores e um store devolve. É a arquitetura load/store, típica das CPUs RISC, como Arm e RISC-V. Numa CISC, como o x86, uma instrução só pode ler a memória e somar.",
        },
        {
          k: "texto",
          text: "Registrador da CPU é uma gaveta de 32 bits dentro do núcleo, sem endereço. O Cortex-M tem `r0` a `r12` para dados, `sp` (topo da pilha), `lr` (endereço de retorno) e `pc` (próxima instrução).",
        },
        {
          k: "texto",
          text: "A CPU sobrepõe os passos: enquanto executa uma instrução, já decodifica a seguinte e busca a próxima. Isso é o pipeline, de três estágios no Cortex-M4. Um desvio tomado joga fora o que já foi buscado e custa, no M4, de 1 a 3 ciclos a mais.",
        },
        {
          k: "comparacao",
          left: {
            title: "Um barramento só (Von Neumann)",
            verdict: "neutro",
            text: "Cortex-M0 e M0+, como no RP2040. Buscar instrução e acessar dado disputam o mesmo caminho. Menos silício, menos energia.",
          },
          right: {
            title: "Barramentos separados (Harvard modificada)",
            verdict: "neutro",
            text: "Cortex-M3, M4 e M7. Uma instrução vem da flash enquanto um dado vai para a SRAM. O mapa de endereços continua único.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "cpu-de-16-bits",
            title: "Escreva a CPU",
            prompt:
              "Complete `passo`, que executa uma instrução de uma CPU de brinquedo. Cada instrução tem 16 bits: operação (15 a 12), `d` (11 a 8), `a` (7 a 4) e `b` (3 a 0). Toda instrução gasta 1 ciclo e devolve `true`, menos `PARA`, que devolve `false`.\n- `LDR`: `r[d] = ram[r[a]]`.\n- `STR`: `ram[r[a]] = r[d]`.\n- `SOMA`: `r[d] = r[a] + r[b]`.\n- `DESVIA`: se `r[d]` não é zero, `pc` recebe `imm` e o desvio custa mais 2 ciclos.",
            level: "pratica",
            starter: `#include <stdbool.h>
#include <stdint.h>

enum { PARA, MOVI, LDR, STR, SOMA, DESVIA };

typedef struct {
    uint32_t r[16];
    uint32_t pc;
    uint32_t ciclos;
    uint32_t ram[16];
} Cpu;

bool passo(Cpu *c, const uint16_t *flash) {
    uint16_t instr = flash[c->pc++];   // busca

    uint32_t op = instr >> 12;         // decodifica
    uint32_t d = (instr >> 8) & 0xFu;
    uint32_t a = (instr >> 4) & 0xFu;
    uint32_t b = instr & 0xFu;
    uint32_t imm = instr & 0xFFu;

    c->ciclos++;
    switch (op) {                      // executa
    case MOVI:
        c->r[d] = imm;
        return true;
    // Faltam LDR, STR, SOMA e DESVIA.
    default:
        (void)a;
        (void)b;
        return false;
    }
}
`,
            solution: `#include <stdbool.h>
#include <stdint.h>

enum { PARA, MOVI, LDR, STR, SOMA, DESVIA };

typedef struct {
    uint32_t r[16];
    uint32_t pc;
    uint32_t ciclos;
    uint32_t ram[16];
} Cpu;

bool passo(Cpu *c, const uint16_t *flash) {
    uint16_t instr = flash[c->pc++];   // busca

    uint32_t op = instr >> 12;         // decodifica
    uint32_t d = (instr >> 8) & 0xFu;
    uint32_t a = (instr >> 4) & 0xFu;
    uint32_t b = instr & 0xFu;
    uint32_t imm = instr & 0xFFu;

    c->ciclos++;
    switch (op) {                      // executa
    case MOVI:
        c->r[d] = imm;
        return true;
    case LDR:
        c->r[d] = c->ram[c->r[a]];
        return true;
    case STR:
        c->ram[c->r[a]] = c->r[d];
        return true;
    case SOMA:
        c->r[d] = c->r[a] + c->r[b];
        return true;
    case DESVIA:
        if (c->r[d] != 0) {
            c->pc = imm;
            c->ciclos += 2;
        }
        return true;
    default:
        return false;
    }
}
`,
            tests: [
              {
                name: "SOMA: 5 + 7 fica em r2",
                expr: "({ const uint16_t f[] = {0x1005, 0x1107, 0x4201, 0}; Cpu c = {0}; while (passo(&c, f)) {} c.r[2]; })",
                expect: "12",
                hint: "`0x4201` é SOMA com d = 2, a = 0 e b = 1.",
              },
              {
                name: "LDR e STR: ram[3] passa de 40 para 42",
                expr: "({ const uint16_t f[] = {0x1003, 0x2100, 0x1202, 0x4312, 0x3300, 0}; Cpu c = {0}; c.ram[3] = 40; while (passo(&c, f)) {} c.ram[3]; })",
                expect: "42",
                hint: "O endereço está dentro do registrador `a`, e não no número do registrador.",
              },
              {
                name: "DESVIA: o laço soma 5 + 4 + 3 + 2 + 1",
                expr: "({ const uint16_t f[] = {0x1000, 0x1105, 0x2200, 0x4001, 0x4112, 0x5103, 0}; Cpu c = {0}; c.ram[0] = UINT32_MAX; while (passo(&c, f)) {} c.r[0]; })",
                expect: "15",
                hint: "O desvio só acontece quando `r[d]` é diferente de zero.",
              },
              {
                name: "o mesmo laço gasta 27 ciclos",
                expr: "({ const uint16_t f[] = {0x1000, 0x1105, 0x2200, 0x4001, 0x4112, 0x5103, 0}; Cpu c = {0}; c.ram[0] = UINT32_MAX; while (passo(&c, f)) {} c.ciclos; })",
                expect: "27",
                hint: "São 19 instruções e 4 desvios tomados. O que cai fora do laço não paga os 2 ciclos.",
              },
            ],
            hints: [
              "Cada operação é um `case` com uma ou duas linhas e `return true`.",
              "`LDR` usa o valor de `r[a]` como posição da memória: `c->r[d] = c->ram[c->r[a]];`.",
              "Em `DESVIA`, dentro do `if`: `c->pc = imm; c->ciclos += 2;`. O `pc` já tinha avançado na busca.",
            ],
            explain:
              "Emuladores como o QEMU fazem isso, com muito mais instruções. No laço, 8 dos 27 ciclos foram gastos enchendo o pipeline. É por isso que o compilador desenrola laços curtos quando você pede velocidade, e que o tempo de um trecho não sai de contar linhas de C.",
          },
        },
      ],
    },
    {
      id: "a-flash-e-lenta",
      title: "A flash não acompanha a CPU",
      covers: ["arquitetura-de-computadores-e-mcus--barramentos-cache-e-wait-states"],
      blocks: [
        {
          k: "texto",
          text: "Você sobe o clock de 16 para 100 MHz e o firmware trava na linha seguinte. A CPU aguenta; a flash não responde nesse ritmo. É preciso esperar alguns ciclos por leitura, os wait states, e quem configura essa espera é você.",
        },
        {
          k: "tabela",
          caption: "Wait states da flash do STM32F411, alimentado com 2,7 a 3,6 V (RM0383)",
          head: ["Clock da CPU", "Wait states", "Uma leitura da flash leva"],
          rows: [
            ["até 30 MHz", "0", "1 ciclo"],
            ["30 a 64 MHz", "1", "2 ciclos"],
            ["64 a 90 MHz", "2", "3 ciclos"],
            ["90 a 100 MHz", "3", "4 ciclos"],
          ],
        },
        {
          k: "texto",
          text: "Cada leitura traz 128 bits de uma vez, até oito instruções de 2 bytes. O chip também tem uma busca antecipada e dois caches pequenos, de instruções e de dados, que escondem quase toda a espera. Os três nascem desligados: quem liga são os bits `PRFTEN`, `ICEN` e `DCEN` do `FLASH_ACR`. Rotina de tempo exato vai para a SRAM, que não tem espera.",
        },
        {
          k: "texto",
          text: "Os periféricos também têm limite. Flash, SRAM, DMA e GPIO ficam no barramento rápido, o AHB. Timers, seriais e I2C ficam no APB2, até 100 MHz, ou no APB1, que só aguenta 50. O procedimento inteiro para levar o STM32F411 a 100 MHz:",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Com a PLL desligada, dê clock ao `PWR` e escolha em `VOS` a escala de tensão 1, obrigatória acima de 84 MHz. Com a PLL ligada, o chip não aceita essa troca.",
            "Ligue a PLL e espere `PLLRDY`.",
            "Escreva 3 em `LATENCY`, no `FLASH_ACR`, e leia de volta até o 3 aparecer.",
            "Divida o APB1 por 2, no campo `PPRE1` do `RCC_CFGR`.",
            "Escolha a PLL em `SW` e espere `SWS` confirmar.",
            "Recalcule o que depende do clock: SysTick, timers e divisor da serial.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "subir-o-clock",
            title: "Funciona na bancada, trava no verão",
            prompt:
              "Este código leva um STM32F411 de 16 para 100 MHz. A PLL já está configurada e ainda desligada. Os nomes e os valores estão certos, mas duas linhas estão no lugar errado: o que elas fazem precisava ter acontecido antes. Marque as duas.",
            level: "pratica",
            lang: "c",
            code: `void clock_100mhz(void) {
    RCC->APB1ENR |= RCC_APB1ENR_PWREN;
    RCC->CR |= RCC_CR_PLLON;
    while (!(RCC->CR & RCC_CR_PLLRDY)) { }
    PWR->CR |= PWR_CR_VOS;
    FLASH->ACR |= FLASH_ACR_LATENCY_3WS;
    while ((FLASH->ACR & FLASH_ACR_LATENCY) != 3) { }
    RCC->CFGR |= RCC_CFGR_SW_PLL;
    while ((RCC->CFGR & RCC_CFGR_SWS) != RCC_CFGR_SWS_PLL) { }
    RCC->CFGR |= RCC_CFGR_PPRE1_DIV2;
    SystemCoreClockUpdate();
}`,
            lines: [5, 10],
            hints: [
              "Compare o código com a lista, passo a passo. Qual passo só vale com a PLL desligada?",
              "Entre a linha que troca o clock e a linha que divide o APB1, a que velocidade ele roda?",
            ],
            explain:
              "Na linha 5 a PLL já está ligada, o chip ignora a escala nova e fica na 2, garantida só até 84 MHz. Entre as linhas 8 e 10, o APB1 roda a 100 MHz, o dobro do limite. Fora da faixa o chip pode até funcionar na sua mesa e falhar com calor ou em outra unidade do lote. Ao descer o clock a ordem se inverte: primeiro a CPU desacelera, depois saem os wait states.",
          },
        },
        {
          k: "texto",
          text: "O Cortex-M7 pode ter caches dentro do núcleo e também TCM, uma memória colada a ele com tempo fixo, boa para tratador de interrupção. O cache de dados traz um problema novo, que aparece no capítulo do DMA.",
        },
      ],
    },
    {
      id: "a-ordem-dos-bytes",
      title: "Qual byte vem primeiro",
      covers: ["arquitetura-de-computadores-e-mcus--endianness"],
      blocks: [
        {
          k: "texto",
          text: "Um inteiro de 32 bits ocupa quatro endereços. Em praticamente todo Cortex-M à venda, no ESP32 e no PC, o byte menos significativo fica no endereço menor: little-endian. Protocolos de rede fazem o contrário, com o mais significativo na frente: big-endian, a ordem de rede. Dentro do chip você nem nota. O problema começa quando os bytes saem dele.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "bytes-crus",
            title: "O que vai para o fio?",
            prompt:
              "Um colega copia o inteiro para o quadro com `memcpy`, e o receptor junta os dois primeiros bytes em ordem de rede. Escreva as duas linhas que o programa imprime.",
            level: "aquecimento",
            lang: "c",
            code: `#include <stdint.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    uint32_t leitura = 0x12345678;
    uint8_t quadro[4];

    memcpy(quadro, &leitura, sizeof leitura);
    for (int i = 0; i < 4; i++) {
        printf("%02X ", quadro[i]);
    }
    printf("\\n");

    uint16_t alto = (uint16_t)((quadro[0] << 8) | quadro[1]);
    printf("%04X\\n", alto);
    return 0;
}`,
            accept: ["78 56 34 12\n7856"],
            hints: [
              "O menor endereço guarda o byte menos significativo.",
              "O receptor esperava `1234`, os 16 bits altos. O que ele encontra nas posições 0 e 1?",
            ],
            explain:
              "Os dois lados fizeram a sua parte, e o número chegou trocado. Copiar a memória crua leva para o fio a ordem do seu processador e, numa `struct`, também os bytes de preenchimento. Um protocolo define a ordem no papel, e quem monta o quadro obedece byte a byte.",
          },
        },
        {
          k: "texto",
          text: "Deslocamento resolve em qualquer máquina, porque trabalha com o valor e não com a memória: `v >> 8` é sempre a parte alta de um número de 16 bits, seja qual for a ordem do chip.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "pedido-modbus",
            title: "Duas ordens no mesmo quadro",
            prompt:
              "Um medidor de energia fala Modbus RTU. Complete `monta_pedido`, que preenche os 8 bytes do pedido de leitura:\n- 1 byte com o endereço do medidor e 1 byte com a função `0x03`;\n- registrador inicial, 2 bytes, o alto primeiro;\n- quantidade, 2 bytes, o alto primeiro;\n- CRC dos 6 bytes anteriores, 2 bytes, o baixo primeiro.\nA função `uint16_t crc16(const uint8_t *dados, size_t n)` já existe.",
            level: "pratica",
            setup: `#include <stddef.h>
#include <stdint.h>
#include <stdio.h>
static uint16_t crc16(const uint8_t *dados, size_t n) {
    uint16_t crc = 0xFFFF;
    for (size_t i = 0; i < n; i++) {
        crc ^= dados[i];
        for (int b = 0; b < 8; b++) {
            crc = (crc & 1u) ? (uint16_t)((crc >> 1) ^ 0xA001u) : (uint16_t)(crc >> 1);
        }
    }
    return crc;
}
static const char *hex(const uint8_t *q) {
    static char t[32];
    char *p = t;
    for (int i = 0; i < 8; i++) {
        p += sprintf(p, i ? " %02X" : "%02X", q[i]);
    }
    return t;
}
`,
            starter: `#include <stdint.h>
#include <string.h>

void monta_pedido(uint8_t q[8], uint8_t medidor, uint16_t inicio, uint16_t quantidade) {
    q[0] = medidor;
    q[1] = 0x03;
    // Leva a ordem do processador para o fio.
    memcpy(&q[2], &inicio, 2);
    memcpy(&q[4], &quantidade, 2);
    uint16_t crc = crc16(q, 6);
    q[6] = (uint8_t)(crc >> 8);
    q[7] = (uint8_t)crc;
}
`,
            solution: `#include <stdint.h>

void monta_pedido(uint8_t q[8], uint8_t medidor, uint16_t inicio, uint16_t quantidade) {
    q[0] = medidor;
    q[1] = 0x03;
    q[2] = (uint8_t)(inicio >> 8);
    q[3] = (uint8_t)inicio;
    q[4] = (uint8_t)(quantidade >> 8);
    q[5] = (uint8_t)quantidade;
    uint16_t crc = crc16(q, 6);
    q[6] = (uint8_t)crc;
    q[7] = (uint8_t)(crc >> 8);
}
`,
            tests: [
              {
                name: "medidor 1, a partir do registrador 0, 10 registradores",
                expr: "({ uint8_t q[8] = {0}; monta_pedido(q, 1, 0, 10); hex(q); })",
                expect: "01 03 00 00 00 0A C5 CD",
                hint: "A quantidade 10 aparece como `00 0A`: byte alto na frente.",
              },
              {
                name: "medidor 17, registrador 107, 3 registradores",
                expr: "({ uint8_t q[8] = {0}; monta_pedido(q, 17, 107, 3); hex(q); })",
                expect: "11 03 00 6B 00 03 76 87",
                hint: "Se só os dois últimos bytes estão trocados, olhe a ordem do CRC.",
              },
              {
                name: "registrador 300 usa os dois bytes",
                expr: "({ uint8_t q[8] = {0}; monta_pedido(q, 7, 300, 2); hex(q); })",
                expect: "07 03 01 2C 00 02 04 58",
              },
              {
                name: "quantidade maior que 255 não perde o byte alto",
                expr: "({ uint8_t q[8] = {0}; monta_pedido(q, 7, 1, 258); q[4] == 1 && q[5] == 2; })",
                expect: "1",
                hint: "A quantidade também tem 16 bits.",
              },
            ],
            hints: [
              "Troque cada `memcpy` por duas atribuições: `>> 8` para o byte alto, conversão para `uint8_t` para o baixo.",
              "`q[2] = (uint8_t)(inicio >> 8); q[3] = (uint8_t)inicio;`, e o mesmo com a quantidade.",
              "No CRC a ordem é a outra: `q[6]` leva o byte baixo e `q[7]`, o alto.",
            ],
            explain:
              "Um único protocolo usa as duas ordens, e por isso o manual manda mais que o costume. Teste com um quadro de exemplo da documentação antes de ligar o equipamento. Com o CRC trocado, o medidor fica em silêncio; com o registrador trocado, ele responde erro ou, pior, o valor de outra grandeza.",
          },
        },
      ],
    },
    {
      id: "quem-chama-a-cpu",
      title: "O periférico chama, a CPU atende",
      covers: [
        "arquitetura-de-computadores-e-mcus--perifericos-tipicos",
        "arquitetura-de-computadores-e-mcus--interrupcoes-e-nvic",
      ],
      blocks: [
        {
          k: "texto",
          text: "Periférico é um circuito que trabalha ao lado da CPU. Você conversa com ele por três tipos de registrador: configuração, status e dados. Reconheceu os três no manual, você já sabe por onde começar com um periférico que nunca viu.",
        },
        {
          k: "tabela",
          caption: "Os periféricos que quase todo microcontrolador tem",
          head: ["Periférico", "Para que serve"],
          rows: [
            ["GPIO", "ler e comandar pinos"],
            ["Timer", "contar tempo, medir um pulso, agir num instante marcado, gerar PWM"],
            ["UART, SPI, I2C", "falar com outros chips"],
            ["ADC", "transformar tensão em número"],
            ["Watchdog", "reiniciar o chip se o programa parar de responder"],
            ["RTC", "manter data e hora com o resto dormindo"],
          ],
        },
        {
          k: "texto",
          text: "Ler o status num laço funciona enquanto o laço é rápido. Se ele demora 40 ms desenhando uma tela, um pulso de 2 ms passa sem ninguém ver. Com a interrupção, o periférico avisa, a CPU roda uma função sua e volta ao ponto em que parou.",
        },
        {
          k: "diagrama",
          caption: "Do pulso no pino até a sua função, num Cortex-M",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "pino", label: "Pino desce", hint: "o periférico marca o pedido" },
              { id: "nvic", label: "NVIC", hint: "habilitada? qual a prioridade?", accent: true },
              { id: "pilha", label: "Núcleo salva 8 registradores", hint: "na pilha, sozinho" },
              { id: "vetor", label: "Tabela de vetores", hint: "endereço da função" },
              { id: "isr", label: "Sua função", hint: "apaga o pedido e sai" },
            ],
            edges: [
              { from: "pino", to: "nvic" },
              { from: "nvic", to: "pilha" },
              { from: "pilha", to: "vetor" },
              { from: "vetor", to: "isr" },
            ],
          },
        },
        {
          k: "texto",
          text: "O NVIC, o controlador de interrupções do núcleo, decide se o pedido passa e quem ganha quando há dois. A tabela de vetores é uma lista de endereços, um por interrupção. Do evento à primeira instrução da função, o Cortex-M4 leva no máximo 12 ciclos com memória sem espera. Somam a isso os wait states, um trecho com interrupções desligadas e outra interrupção de prioridade maior.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Quatro chaves, e basta uma desligada",
          text: "O periférico precisa de clock, a condição precisa estar configurada, o periférico precisa de licença para pedir e o NVIC precisa aceitar aquele número. Faltou uma, nada acontece e nada avisa. E se a função não apagar o pedido, ela é chamada de novo assim que termina, para sempre.",
        },
        {
          k: "tabela",
          caption: "EXTI da FSK32: interrupção por pino",
          head: ["Registrador", "O que faz"],
          rows: [
            ["`EXTI->IMR`", "bit N em 1 deixa a linha N pedir interrupção"],
            ["`EXTI->FTSR`", "bit N em 1 dispara quando o pino desce"],
            ["`EXTI->EXTICR[1]`", "bits 3 a 0 escolhem a porta da linha 4: 0 é A, 1 é B, 2 é C"],
            ["`EXTI->PR`", "pedido pendente; apaga escrevendo 1 no bit N"],
          ],
        },
        {
          k: "texto",
          text: "A placa simulada esconde uma chave. No STM32F411 o `EXTICR` fica em outro periférico, o `SYSCFG`, que também precisa de clock (bit `SYSCFGEN` do `RCC_APB2ENR`). Sem ele, a escolha da porta B é ignorada e a linha 4 continua ligada em PA4.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "medidor-de-vazao",
            title: "Quinze litros, zero contados",
            prompt:
              "Um medidor de vazão derruba o pino PB4 por 2 ms a cada litro. O laço principal passa 40 ms desenhando a tela e perde os pulsos. Conte com interrupção, em `litros`:\n- configure o EXTI na linha 4 para a descida de PB4;\n- libere no NVIC com `NVIC_EnableIRQ(EXTI4_IRQn)`;\n- escreva `void EXTI4_IRQHandler(void)`;\n- deixe o laço só com `desenha_tela()`, que continua rodando sem parar.\nNo fim `litros` deve valer 15. O último pulso ainda está em nível baixo quando a simulação acaba.",
            level: "pratica",
            setup: `#include <Arduino.h>
static uint32_t telas_;
static void desenha_tela(void) {
    delay(40);
    telas_++;
}
`,
            board: {
              durationMs: 382,
              inputs: [
                {
                  pin: 20,
                  label: "medidor",
                  events: [
                    100, 118, 131, 164, 172, 190, 233, 239, 260, 297, 305, 318, 342, 366, 381,
                  ].flatMap((t) => [
                    { atMs: t, level: 0 as const },
                    { atMs: t + 2, level: 1 as const },
                  ]),
                },
              ],
            },
            starter: `#include <fsk32.h>

static volatile uint32_t litros;

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOBEN;
    GPIOB->PUPDR = (GPIOB->PUPDR & ~(3u << 8)) | (1u << 8);  // pull-up em PB4

    uint32_t anterior = 1;
    while (1) {
        // Só olha o pino a cada 40 ms.
        uint32_t agora = (GPIOB->IDR >> 4) & 1u;
        if (agora == 0 && anterior == 1) {
            litros++;
        }
        anterior = agora;
        desenha_tela();
    }
}
`,
            solution: `#include <fsk32.h>

static volatile uint32_t litros;

void EXTI4_IRQHandler(void) {
    EXTI->PR = 1u << 4;
    litros++;
}

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOBEN;
    GPIOB->PUPDR = (GPIOB->PUPDR & ~(3u << 8)) | (1u << 8);  // pull-up em PB4

    EXTI->EXTICR[1] = (EXTI->EXTICR[1] & ~0xFu) | 1u;
    EXTI->FTSR |= 1u << 4;
    EXTI->IMR |= 1u << 4;
    NVIC_EnableIRQ(EXTI4_IRQn);

    while (1) {
        desenha_tela();
    }
}
`,
            tests: [
              {
                name: "nenhum pulso perdido",
                expr: "litros",
                expect: "15",
                hint: "Zero: alguma das chaves está desligada. 14: a interrupção está na subida, e não na descida. Mais de 15: o laço também está contando.",
              },
              {
                name: "a tela continua sendo desenhada",
                expr: "telas_ >= 9",
                expect: "1",
                hint: "O laço só chama `desenha_tela()`. Quem conta é a interrupção.",
              },
            ],
            hints: [
              "No `main`, antes do laço: porta B em `EXTICR[1]`, bit 4 em `FTSR` e em `IMR`, e o NVIC.",
              "Na função: `EXTI->PR = 1u << 4;` apaga o pedido, e depois `litros++`.",
              "Para escolher a porta sem mexer nas outras linhas: `EXTI->EXTICR[1] = (EXTI->EXTICR[1] & ~0xFu) | 1u;`. Tire a contagem do laço.",
            ],
            explain:
              "A tela continua lenta e a contagem ficou exata, porque quem vigia o pino agora é o hardware. A função é curta de propósito: enquanto ela roda, as interrupções de mesma prioridade esperam. Trabalho demorado fica no laço, que lê o contador quando puder.",
          },
        },
      ],
    },
    {
      id: "copiar-sem-a-cpu",
      title: "DMA: copiar sem ocupar a CPU",
      covers: ["arquitetura-de-computadores-e-mcus--dma"],
      blocks: [
        {
          k: "texto",
          text: "Interrupção tem preço. Um ADC a 48 mil amostras por segundo pediria uma a cada 20,8 µs só para mover um número. O DMA é um periférico que faz essa cópia: você diz de onde, para onde e quantos itens, e ele move cada um quando o ADC avisa que terminou. Esse aviso é a requisição. Em muitos chips cada canal só aceita algumas, e a lista está no manual.",
        },
        {
          k: "texto",
          text: "No modo circular, ao chegar ao fim do buffer o DMA volta ao começo e continua. Ele avisa na metade e no fim. Enquanto o DMA enche uma metade, você processa a outra. Alguns chips fazem o mesmo com dois buffers separados, o buffer duplo ou ping-pong.",
        },
        {
          k: "diagrama",
          caption: "Modo circular: quem escreve e quem lê nunca estão na mesma metade",
          diagram: {
            type: "sequencia",
            actors: ["ADC", "DMA", "SRAM", "CPU"],
            messages: [
              { from: 0, to: 1, label: "amostra pronta (128 vezes)" },
              { from: 1, to: 2, label: "grava em 0 a 127" },
              { from: 1, to: 3, label: "interrupção de metade", dashed: true },
              { from: 3, to: 2, label: "processa 0 a 127" },
              { from: 1, to: 2, label: "grava em 128 a 255" },
              { from: 1, to: 3, label: "interrupção de fim", dashed: true },
            ],
          },
        },
        {
          k: "texto",
          text: "Na serial, a mensagem pode acabar no meio do buffer. Aí você pergunta ao DMA onde ele está. No STM32F411, o registrador `NDTR` conta quantos itens faltam até o fim: começa no tamanho, cai a cada byte e recarrega sozinho. A posição de escrita é `tamanho - NDTR`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "serial-por-dma",
            title: "O que chegou desde a última vez?",
            prompt:
              "O DMA enche `buf` em modo circular com os bytes da serial. Complete `leitor_puxa`:\n- copia para `saida` só os bytes que chegaram desde a última chamada, na ordem de chegada;\n- atualiza `lido` e devolve quantos copiou.\n`ndtr` é quantos itens faltam até o fim do buffer, de `tam` até 1, e por um instante pode ser lido como 0. O DMA nunca dá uma volta inteira entre duas chamadas.",
            level: "pratica",
            setup: `#include <stdint.h>
#include <string.h>
static uint8_t SAIDA[17];
static const char *texto(uint32_t n) {
    SAIDA[n] = 0;
    return (const char *)SAIDA;
}
`,
            starter: `#include <stdint.h>

typedef struct {
    const uint8_t *buf;
    uint32_t tam;
    uint32_t lido;   // próxima posição a ler
} Leitor;

uint32_t leitor_puxa(Leitor *l, uint32_t ndtr, uint8_t *saida) {
    // Copia desde o começo toda vez.
    uint32_t escrito = l->tam - ndtr;
    for (uint32_t i = 0; i < escrito; i++) {
        saida[i] = l->buf[i];
    }
    return escrito;
}
`,
            solution: `#include <stdint.h>

typedef struct {
    const uint8_t *buf;
    uint32_t tam;
    uint32_t lido;   // próxima posição a ler
} Leitor;

uint32_t leitor_puxa(Leitor *l, uint32_t ndtr, uint8_t *saida) {
    uint32_t escrito = (l->tam - ndtr) % l->tam;
    uint32_t n = 0;
    while (l->lido != escrito) {
        saida[n++] = l->buf[l->lido];
        l->lido = (l->lido + 1) % l->tam;
    }
    return n;
}
`,
            tests: [
              {
                name: "primeira leitura: 3 bytes",
                expr: '({ Leitor l = {(const uint8_t *)"OK!.....", 8, 0}; texto(leitor_puxa(&l, 5, SAIDA)); })',
                expect: "OK!",
              },
              {
                name: "a segunda leitura não repete a primeira",
                expr: '({ Leitor l = {(const uint8_t *)"OK!SIM..", 8, 0}; leitor_puxa(&l, 5, SAIDA); texto(leitor_puxa(&l, 2, SAIDA)); })',
                expect: "SIM",
                hint: "Comece em `lido`, e guarde onde parou.",
              },
              {
                name: "mensagem que passa do fim e continua no começo",
                expr: '({ Leitor l = {(const uint8_t *)"US23,4GR", 8, 6}; texto(leitor_puxa(&l, 6, SAIDA)); })',
                expect: "GRUS",
                hint: "Depois da última posição vem a posição 0.",
              },
              {
                name: "nada novo devolve 0",
                expr: '({ Leitor l = {(const uint8_t *)"OK!.....", 8, 3}; leitor_puxa(&l, 5, SAIDA); })',
                expect: "0",
              },
              {
                name: "NDTR lido como 0 é o começo do buffer",
                expr: '({ Leitor l = {(const uint8_t *)"......FI", 8, 6}; texto(leitor_puxa(&l, 0, SAIDA)); })',
                expect: "FI",
                hint: "`tam - 0` cai fora do vetor. Use o resto da divisão por `tam`.",
              },
            ],
            hints: [
              "A posição do DMA é `(tam - ndtr) % tam`. Compare com `lido`.",
              "Ande com `lido` até alcançar a posição do DMA, copiando um byte por vez.",
              "`l->lido = (l->lido + 1) % l->tam;` dá a volta no fim.",
            ],
            explain:
              "Assim funciona a recepção serial de muitos drivers: nenhuma interrupção por byte, e a CPU passa quando quer. O preço está no enunciado: se o laço atrasar mais que uma volta, dados novos cobrem os que ninguém leu, sem aviso. O tamanho do buffer sai da pior demora do laço.",
          },
        },
        {
          k: "pense",
          question:
            "Num Cortex-M7 com cache de dados, o DMA gravou leituras novas na SRAM e a CPU continua vendo as antigas. O DMA está certo. O que aconteceu?",
          answer:
            "A CPU leu a cópia do cache, e o DMA escreve na SRAM sem avisar. Antes de ler, invalide aquela faixa com `SCB_InvalidateDCache_by_Addr`; antes de o DMA enviar um buffer seu, use `SCB_CleanDCache_by_Addr`. O cache trabalha em linhas de 32 bytes: alinhe o buffer a 32 e dê a ele um tamanho múltiplo de 32. Senão, invalidar joga fora também a variável vizinha que ainda não tinha descido para a SRAM.",
        },
      ],
    },
    {
      id: "relogio-e-sono",
      title: "Clock é velocidade e é consumo",
      covers: ["arquitetura-de-computadores-e-mcus--clock-e-baixo-consumo"],
      blocks: [
        {
          k: "texto",
          text: "Todo clock do chip nasce em um oscilador e vai sendo multiplicado e dividido: é a árvore de clock. O oscilador interno do STM32F411, de 16 MHz, sai de fábrica ajustado para 1% a 25 °C e se desloca com a temperatura. Cristal externo é bem mais preciso, e USB e rádio costumam exigir. A PLL multiplica uma dessas fontes, e os prescalers dividem para cada barramento.",
        },
        {
          k: "lista",
          items: [
            "Cristal de 25 MHz dividido por 25 dá 1 MHz na entrada da PLL. Vezes 192 e dividido por 2, a CPU recebe 96 MHz.",
            "O APB1 aceita até 50 MHz, então o prescaler dele fica em 2: 48 MHz.",
            "Os timers do APB1 recebem o dobro quando o prescaler não é 1: voltam a 96 MHz. Quem calcula com 48 vê o LED piscar no dobro da velocidade.",
          ],
        },
        {
          k: "texto",
          text: "Um circuito digital gasta energia quando muda de estado, e o clock faz tudo mudar. Por isso você desliga o clock de quem não está em uso e põe o chip para dormir. Quanto mais fundo o sono, menos corrente, menos coisa continua viva e mais tempo para acordar.",
        },
        {
          k: "tabela",
          caption: "Os três degraus do STM32F411",
          head: ["Modo", "O que para", "Quem acorda", "Ao acordar"],
          rows: [
            ["Sleep", "só a CPU", "qualquer interrupção", "segue na instrução seguinte"],
            [
              "Stop",
              "todos os clocks rápidos",
              "linha do EXTI, alarme do RTC",
              "SRAM intacta, mas o clock volta ao oscilador interno: refaça a PLL",
            ],
            [
              "Standby",
              "quase tudo, inclusive a SRAM",
              "pino WKUP, RTC, reset",
              "recomeça do reset",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "serial-depois-do-stop",
            title: "Depois do primeiro sono, só lixo na serial",
            prompt:
              "Um aparelho com STM32F411 roda a 96 MHz e fala a 115200 baud por uma serial do APB2, com esse barramento sem divisão. O divisor da serial foi calculado uma vez, na partida. Ao acordar do Stop, o firmware volta a transmitir na hora, sem refazer nada, e o terminal mostra lixo. A quantos baud a serial está transmitindo de verdade?",
            level: "pratica",
            answer: 19200,
            tolerance: 50,
            unit: "baud",
            hints: [
              "Olhe a linha do Stop na tabela: em que oscilador a CPU acorda? A velocidade dele está no primeiro parágrafo do capítulo.",
              "O divisor é o mesmo e o clock caiu de 96 para 16 MHz. A velocidade cai na mesma proporção.",
            ],
            explain:
              "96 dividido por 16 é 6, e 115200 / 6 = 19200. O terminal, que espera 115200, lê cada bit várias vezes e monta outros caracteres. A cura é refazer a PLL ao acordar, na ordem do capítulo da flash, antes de tocar na serial. O mesmo descuido faz o relógio do SysTick atrasar seis vezes.",
          },
        },
      ],
    },
    {
      id: "do-reset-ao-main",
      title: "Do reset ao `main`, e que chip escolher",
      covers: ["arquitetura-de-computadores-e-mcus--reset-boot-e-mcu-x-mpu"],
      blocks: [
        {
          k: "texto",
          text: "Quando a energia sobe, a CPU ainda não tem pilha nem sabe onde está o programa. O Cortex-M resolve com duas leituras de 32 bits no começo da memória de boot. A primeira vai para o `sp`: é o topo da pilha. A segunda vai para o `pc`: é o vetor de reset, o endereço da função que prepara as variáveis e chama `main`.",
        },
        {
          k: "diagrama",
          caption:
            "Os 8 primeiros bytes de uma imagem para o STM32F411, lidos em little-endian: pilha no fim da SRAM e código logo depois da tabela.",
          diagram: {
            type: "memoria",
            cells: [
              { label: "pilha", value: "00 00 02 20", address: "0x08000000" },
              { label: "reset", value: "99 01 00 08", address: "0x08000004", accent: true },
            ],
          },
        },
        {
          k: "texto",
          text: "Lidos na ordem certa, são `0x20020000` e `0x08000199`. O segundo é ímpar, e nenhuma instrução mora em endereço ímpar. O bit 0 diz que o código é Thumb, o único tipo que um Cortex-M executa. Se ele for 0, a primeira instrução já provoca uma falha.",
        },
        {
          k: "texto",
          text: "Os pinos escolhem a memória de boot. No STM32F411, com `BOOT0` em 0 o chip parte da sua flash. Com `BOOT0` em 1 e `BOOT1` em 0, parte de um bootloader gravado pela ST, que recebe firmware por serial ou USB. É a saída quando o seu programa impede o gravador de entrar.",
        },
        {
          k: "tabela",
          caption: "Três nomes que aparecem no datasheet",
          head: ["Nome", "O que traz", "Quando pedir"],
          rows: [
            ["MCU", "CPU, flash, SRAM e periféricos num chip só", "sensor, motor, bateria"],
            [
              "MPU",
              "CPU com MMU, que separa os processos, e memória fora do chip",
              "Linux, tela grande, vídeo",
            ],
            [
              "SoC",
              "a CPU junto com rádio, GPU ou processador de sinal",
              "o bloco extra é o motivo da escolha",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "qual-chip-para-a-fechadura",
            title: "Fechadura com câmera?",
            prompt:
              'Uma fechadura eletrônica funciona com quatro pilhas por um ano, lê um teclado, aciona um motor e abre pelo celular por Bluetooth. O chefe pede "algo que rode Linux, para o time de aplicativos conseguir ajudar". O que você propõe?',
            level: "pratica",
            options: [
              {
                text: "Um chip com MCU e rádio Bluetooth integrados.",
                correct: true,
                feedback:
                  "Ele dorme entre os toques no teclado, com o sono em microampères, e responde em milissegundos. O rádio já vem no chip.",
              },
              {
                text: "Um MPU com Linux, desligado por completo entre os usos.",
                correct: false,
                feedback:
                  "A partida do Linux leva segundos, e a pessoa está parada na porta. Mantê-lo acordado gasta as pilhas em dias.",
              },
              {
                text: "Um MCU sem rádio e um MPU com Linux só para o Bluetooth.",
                correct: false,
                feedback:
                  "O MPU traz memória externa, mais trilhas e mais consumo para fazer o que um rádio integrado resolve.",
              },
              {
                text: "Um MCU Cortex-M7 a 480 MHz, para ter folga no futuro.",
                correct: false,
                feedback:
                  "Velocidade não era o problema. Falta o rádio, e núcleo maior com cache costuma pagar com corrente de sono mais alta.",
              },
            ],
            hints: ["Qual requisito elimina mais opções: a velocidade, o Linux ou as pilhas?"],
            explain:
              "O requisito mais duro escolhe o chip, e aqui são as pilhas. Linux faz sentido quando o produto precisa de rede completa, tela e vários programas, com energia sobrando. O pedido do chefe se resolve de outro jeito: um protocolo Bluetooth bem documentado para o time do aplicativo.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "c",
    id: "bootloader-confere-imagem",
    title: "O bootloader que não confia em ninguém",
    prompt:
      "Seu bootloader recebeu um firmware pela rede e decide se pode saltar para ele. O pacote tem 4 bytes com o tamanho da imagem, em ordem de rede, e depois a imagem, que vai ser gravada em `0x08008000`. A SRAM vai de `0x20000000` até antes de `0x20020000`. Escreva `confere_pacote`, que devolve o primeiro problema, nesta ordem:\n1. `IMG_CURTA`: o pacote tem menos de 12 bytes.\n2. `IMG_TAMANHO`: o tamanho anunciado, de 32 bits, não é o da imagem que chegou.\n3. `IMG_PILHA`: o topo da pilha não é múltiplo de 8, não é maior que `0x20000000` ou passa de `0x20020000`, que ainda vale.\n4. `IMG_RESET`: o vetor de reset é par, aponta para fora da imagem ou para os 8 primeiros bytes dela.\nSem problema, devolve `IMG_OK`.",
    level: "desafio",
    setup: `#include <stdint.h>
#include <string.h>
static uint8_t PACOTE[28];
static const uint8_t *pacote(uint32_t tam, uint32_t pilha, uint32_t reset) {
    memset(PACOTE, 0xBF, sizeof PACOTE);
    for (int i = 0; i < 4; i++) {
        PACOTE[i] = (uint8_t)(tam >> (24 - 8 * i));
        PACOTE[4 + i] = (uint8_t)(pilha >> (8 * i));
        PACOTE[8 + i] = (uint8_t)(reset >> (8 * i));
    }
    return PACOTE;
}
`,
    starter: `#include <stdint.h>

#define BASE 0x08008000u
#define RAM_INICIO 0x20000000u
#define RAM_FIM 0x20020000u

typedef enum { IMG_OK, IMG_CURTA, IMG_TAMANHO, IMG_PILHA, IMG_RESET } Veredito;

// p: pacote recebido; n: quantos bytes chegaram.
Veredito confere_pacote(const uint8_t *p, uint32_t n) {
    // O tamanho vem em ordem de rede; a imagem é little-endian.
    (void)p;
    (void)n;
    return IMG_OK;
}
`,
    solution: `#include <stdint.h>

#define BASE 0x08008000u
#define RAM_INICIO 0x20000000u
#define RAM_FIM 0x20020000u

typedef enum { IMG_OK, IMG_CURTA, IMG_TAMANHO, IMG_PILHA, IMG_RESET } Veredito;

static uint32_t le_be32(const uint8_t *p) {
    return ((uint32_t)p[0] << 24) | ((uint32_t)p[1] << 16) | ((uint32_t)p[2] << 8) | p[3];
}

static uint32_t le_le32(const uint8_t *p) {
    return ((uint32_t)p[3] << 24) | ((uint32_t)p[2] << 16) | ((uint32_t)p[1] << 8) | p[0];
}

// p: pacote recebido; n: quantos bytes chegaram.
Veredito confere_pacote(const uint8_t *p, uint32_t n) {
    if (n < 12) {
        return IMG_CURTA;
    }
    uint32_t tam = le_be32(p);
    if (tam != n - 4) {
        return IMG_TAMANHO;
    }

    uint32_t pilha = le_le32(p + 4);
    if (pilha <= RAM_INICIO || pilha > RAM_FIM || pilha % 8 != 0) {
        return IMG_PILHA;
    }

    uint32_t reset = le_le32(p + 8);
    uint32_t alvo = reset & ~1u;
    if ((reset & 1u) == 0 || alvo < BASE + 8 || alvo >= BASE + tam) {
        return IMG_RESET;
    }
    return IMG_OK;
}
`,
    tests: [
      {
        name: "imagem boa, com a pilha no fim da SRAM",
        expr: "confere_pacote(pacote(24, 0x20020000, 0x08008009), 28) == IMG_OK",
        expect: "1",
        hint: "A pilha cresce para baixo: o topo inicial é o primeiro endereço depois da SRAM.",
      },
      {
        name: "11 bytes é curto; 12 bytes já se analisa",
        expr: "confere_pacote(pacote(7, 0x20020000, 0x08008009), 11) == IMG_CURTA && confere_pacote(pacote(9, 0x20020000, 0x08008009), 12) == IMG_TAMANHO",
        expect: "1",
        hint: "Teste `n < 12` antes de ler qualquer byte.",
      },
      {
        name: "o tamanho anunciado precisa bater com o que chegou",
        expr: "confere_pacote(pacote(400, 0x20020000, 0x08008009), 28) == IMG_TAMANHO && confere_pacote(pacote(28, 0x20020000, 0x08008009), 28) == IMG_TAMANHO",
        expect: "1",
        hint: "O campo de tamanho vem com o byte alto na frente, e não conta os próprios 4 bytes.",
      },
      {
        name: "tamanho 0x00010018: os 32 bits contam",
        expr: "confere_pacote(pacote(0x00010018, 0x20020000, 0x08008009), 28) == IMG_TAMANHO",
        expect: "1",
        hint: "Os dois primeiros bytes também fazem parte do número.",
      },
      {
        name: "flash apagada (tudo FF) não passa",
        expr: "confere_pacote(pacote(24, 0xFFFFFFFF, 0xFFFFFFFF), 28) == IMG_PILHA",
        expect: "1",
      },
      {
        name: "pilha desalinhada não passa",
        expr: "confere_pacote(pacote(24, 0x2001FFFC, 0x08008009), 28) == IMG_PILHA",
        expect: "1",
        hint: "Múltiplo de 8: os três bits baixos são zero.",
      },
      {
        name: "pilha abaixo da SRAM ou depois do fim não passa",
        expr: "confere_pacote(pacote(24, 0x10000000, 0x08008009), 28) == IMG_PILHA && confere_pacote(pacote(24, 0x20020008, 0x08008009), 28) == IMG_PILHA",
        expect: "1",
        hint: "São dois limites: compare com os dois.",
      },
      {
        name: "pilha no primeiro endereço da SRAM não passa; 8 bytes acima passa",
        expr: "confere_pacote(pacote(24, 0x20000000, 0x08008009), 28) == IMG_PILHA && confere_pacote(pacote(24, 0x20000008, 0x08008009), 28) == IMG_OK",
        expect: "1",
        hint: "O topo precisa ser maior que `RAM_INICIO`: o primeiro valor empilhado vai abaixo dele.",
      },
      {
        name: "com pilha e reset ruins, o problema devolvido é o da pilha",
        expr: "confere_pacote(pacote(24, 0x2001FFFC, 0x08008008), 28) == IMG_PILHA",
        expect: "1",
        hint: "Siga a ordem do enunciado.",
      },
      {
        name: "vetor de reset par não é Thumb",
        expr: "confere_pacote(pacote(24, 0x20020000, 0x08008008), 28) == IMG_RESET",
        expect: "1",
        hint: "Olhe o bit 0 antes de compará-lo com a faixa.",
      },
      {
        name: "reset dentro da própria tabela não passa",
        expr: "confere_pacote(pacote(24, 0x20020000, 0x08008001), 28) == IMG_RESET && confere_pacote(pacote(24, 0x20020000, 0x08008007), 28) == IMG_RESET",
        expect: "1",
        hint: "Os 8 primeiros bytes são a pilha e o próprio vetor. O código começa depois deles.",
      },
      {
        name: "firmware compilado para o começo da flash não passa",
        expr: "confere_pacote(pacote(24, 0x20020000, 0x08000199), 28) == IMG_RESET",
        expect: "1",
        hint: "O alvo precisa cair dentro da imagem gravada em `BASE`.",
      },
      {
        name: "a última instrução da imagem vale; o endereço seguinte não",
        expr: "confere_pacote(pacote(24, 0x20020000, 0x08008017), 28) == IMG_OK && confere_pacote(pacote(24, 0x20020000, 0x08008019), 28) == IMG_RESET",
        expect: "1",
        hint: "A imagem ocupa de `BASE` até antes de `BASE + tamanho`.",
      },
    ],
    hints: [
      "Escreva duas funções pequenas: uma lê 4 bytes em ordem de rede, a outra em little-endian. As duas só com deslocamentos.",
      "A imagem começa em `p + 4`: a pilha está em `p + 4` e o vetor de reset em `p + 8`. Tire o bit 0 do vetor antes de comparar endereços.",
      "Vale quando `reset & 1u` é 1 e `(reset & ~1u)` está entre `BASE + 8`, inclusive, e `BASE + tam`, exclusive.",
    ],
    explain:
      "Um bootloader que salta sem conferir transforma uma atualização interrompida em placa morta. Com estas regras, flash apagada, pacote cortado e firmware compilado para o endereço errado são recusados antes do salto. Um produto acrescenta um CRC, que pega byte trocado no meio, e uma assinatura digital, que pega firmware de quem não deveria.",
  },
  recap: [
    "Endereço do registrador é base mais offset, e os dois estão no manual do seu chip exato.",
    "Periférico que ignora o que você grava está, quase sempre, sem clock.",
    "Antes de subir o clock: escala de tensão, wait states da flash e prescaler do APB1. Só depois a CPU.",
    "Para mandar um número para fora do chip, desloque byte a byte na ordem que o protocolo define.",
    "Evento curto pede interrupção; muito dado pede DMA; espera longa pede sono.",
    "Um Cortex-M parte de duas palavras: topo da pilha e vetor de reset, este com o bit 0 em 1.",
  ],
};
