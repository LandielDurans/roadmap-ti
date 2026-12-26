import type { Lesson } from "@/domain/lesson";

// Conferido em: ST PM0214 (Cortex-M4: CONTROL, quadro de exceção, EXC_RETURN, CFSR, HFSR, MPU,
// agrupamento), Arm DDI0403 (Armv7-M), Cortex-M4 TRM (12, 10 e 6 ciclos; 29 com FPU) e core_cm4.h
// do CMSIS 6 (SysTick_Config, NVIC_SetPriority, DCB). Trava do DWT: Armv7-M, apêndice D1, e dwt.h do
// Zephyr. Regra das funções FromISR e do agrupamento: port.c do FreeRTOS (ARM_CM4F). O desvio do
// HardFault foi montado com clang. A listagem do desafio é do gcc da Arm (15.2, -Os); os números do
// relatório foram montados à mão, coerentes com ela.
export const lesson: Lesson = {
  topicId: "arm-cortex-m-em-profundidade",
  opening:
    "O equipamento trava a cada dois ou três dias, sempre longe de você. Quando alguém consegue ligar o depurador, a CPU está presa num laço vazio chamado `HardFault_Handler`, e a tela não diz mais nada. Só que, na hora da queda, o próprio núcleo guardou oito números na pilha. Um deles é o endereço da instrução que falhou.",
  goal: "No fim você escolhe prioridades de interrupção sabendo quem corta quem, calcula a pilha do pior caso, protege a memória com a MPU, escreve o analisador que transforma um HardFault em causa e endereço, e acha a instrução culpada num relatório de campo.",
  chapters: [
    {
      id: "o-que-cada-nucleo-tem",
      title: "Um nome, várias arquiteturas",
      covers: ["arm-cortex-m-em-profundidade--familia-e-perfis"],
      blocks: [
        {
          k: "texto",
          text: "A Arm projeta o núcleo e licencia; ST, NXP, Nordic, Raspberry Pi e outros colocam os periféricos em volta. Por isso o que você aprende aqui vale em chips de marcas diferentes. O que muda é a versão da arquitetura, e ela decide quais registradores existem.",
        },
        {
          k: "tabela",
          caption: "A família por arquitetura",
          head: ["Núcleos", "Arquitetura", "O que traz"],
          rows: [
            [
              "M0, M0+",
              "Armv6-M",
              "o mínimo: 4 níveis de prioridade, sem divisão em hardware, sem `BASEPRI`, sem registrador que explique a falha",
            ],
            ["M3", "Armv7-M", "divisão, `BASEPRI`, falhas detalhadas, contador de ciclos"],
            [
              "M4, M7",
              "Armv7E-M",
              "tudo do M3, mais instruções de DSP e FPU opcional; o M7 pode ter cache",
            ],
            ["M23, M33", "Armv8-M", "sucessores do M0+ e do M4, com TrustZone opcional"],
            ["M55, M85", "Armv8.1-M", "Helium: instruções vetoriais para sinal e redes neurais"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "do-m4-para-o-m0",
            title: "O driver muda de chip",
            prompt:
              "Um driver escrito para Cortex-M4 (4 bits de prioridade) vai para um Cortex-M0+ (2 bits). Marque tudo o que precisa mudar.",
            level: "aquecimento",
            options: [
              {
                text: "A seção crítica feita com `__set_BASEPRI`.",
                correct: true,
                feedback: "`BASEPRI` não existe no Armv6-M. Sobra `PRIMASK`, que bloqueia todas.",
              },
              {
                text: "`NVIC_SetPriority(irq, 5)`.",
                correct: true,
                feedback:
                  "Com 2 bits só há prioridades de 0 a 3. O 5 perde o bit de cima e vira 1, sem erro nenhum.",
              },
              {
                text: "`uint32_t v = *(uint32_t *)(buf + 1);`, que lê um inteiro no meio de um buffer de bytes.",
                correct: true,
                feedback:
                  "O M4 aceita leitura simples desalinhada. O M0+ não: é HardFault na hora. Monte o valor byte a byte.",
              },
              {
                text: "`__disable_irq()` e `__enable_irq()`.",
                correct: false,
                feedback: "Mexem no `PRIMASK`, que existe em todo Cortex-M.",
              },
              {
                text: "`NVIC_EnableIRQ(irq)`.",
                correct: false,
                feedback:
                  "O NVIC faz parte de todos eles. Muda a quantidade de interrupções, não a função.",
              },
            ],
            hints: [
              "Procure na tabela o que o Armv6-M não tem.",
              "São três. Duas não dão erro de compilação.",
            ],
            explain:
              "O caso do 5 que vira 1 é o mais perigoso: compila, roda e troca a ordem de quem interrompe quem. Use `__NVIC_PRIO_BITS`, que o cabeçalho do chip define, para escrever código que se adapta. No outro sentido, do M0+ para o M4, quase tudo funciona sem mudança.",
          },
        },
      ],
    },
    {
      id: "duas-pilhas",
      title: "Dois modos, duas pilhas",
      covers: [
        "arm-cortex-m-em-profundidade--modos-e-privilegios",
        "arm-cortex-m-em-profundidade--msp-psp-e-registradores",
      ],
      blocks: [
        {
          k: "texto",
          text: "O núcleo está sempre em um de dois modos. No Thread roda o seu programa. No Handler rodam as exceções: interrupções, falhas e chamadas de sistema. O modo Handler é sempre privilegiado, ou seja, pode tudo. O Thread pode abrir mão do privilégio, e aí uma escrita no NVIC ou uma instrução que desliga interrupções não tem efeito ou vira falha.",
        },
        {
          k: "texto",
          text: "Os registradores de trabalho são `R0` a `R12`. `LR` guarda para onde voltar, `PC` é a instrução da vez, e o `xPSR` junta as bandeiras da última conta com o número da exceção ativa. O `SP` é especial: existem dois, e só um aparece de cada vez. O `MSP` vale na partida e em todo tratador. O `PSP` serve às tarefas de um RTOS, cada uma com a sua pilha.",
        },
        {
          k: "texto",
          text: "Por que duas? Com uma só, cada tarefa precisaria de folga para todas as interrupções que pudessem chegar enquanto ela roda. Com dez tarefas, dez folgas. Separando, as interrupções usam a `MSP`, dimensionada uma vez. Quem escolhe é o registrador `CONTROL`, escrito por código privilegiado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "registrador",
            id: "control-da-tarefa",
            title: "Solte a tarefa no mundo",
            prompt:
              "O sistema operacional vai entregar a CPU a uma tarefa comum. Ela deve rodar sem privilégio e com a pilha dela, e ainda não fez nenhuma conta com `float`. Ajuste o `CONTROL`.",
            level: "aquecimento",
            register: {
              name: "CONTROL",
              bits: 8,
              initial: 0,
              fields: [
                {
                  name: "FPCA",
                  high: 2,
                  low: 2,
                  values: { "0": "sem contexto de FPU", "1": "a FPU está em uso" },
                  text: "O próprio núcleo liga quando roda uma instrução de ponto flutuante.",
                },
                {
                  name: "SPSEL",
                  high: 1,
                  low: 1,
                  values: { "0": "MSP", "1": "PSP" },
                  text: "Qual pilha o modo Thread usa. No Handler é sempre a MSP.",
                },
                {
                  name: "nPRIV",
                  high: 0,
                  low: 0,
                  values: { "0": "privilegiado", "1": "sem privilégio" },
                  text: "Nível do modo Thread.",
                },
              ],
            },
            target: 0x03,
            hints: [
              "São dois campos: um escolhe a pilha, o outro o nível.",
              "`nPRIV` tem lógica invertida: 1 tira o privilégio. O `FPCA` fica por conta do núcleo.",
            ],
            explain:
              "Depois de escrever no `CONTROL`, o código executa `__ISB()`, para que as próximas instruções já usem a pilha nova. E não há caminho direto de volta: uma tarefa sem privilégio não consegue zerar o próprio `nPRIV`. Ela pede, com `SVC`.",
          },
        },
        {
          k: "texto",
          text: "`SVC` é a porta de serviço. A tarefa executa `svc 3`, o núcleo entra em modo Handler e o sistema operacional decide se atende o pedido 3. Mesma ideia da chamada de sistema do Linux, numa instrução só.",
        },
      ],
    },
    {
      id: "oito-palavras",
      title: "As oito palavras que o núcleo guarda",
      covers: [
        "arm-cortex-m-em-profundidade--entrada-em-excecao",
        "arm-cortex-m-em-profundidade--tail-chaining-e-late-arrival",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um tratador no Cortex-M é uma função C comum. Isso só funciona porque, antes de chamá-lo, o núcleo empilha sozinho os registradores que uma função tem direito de estragar. São oito palavras, 32 bytes, na pilha que estava em uso.",
        },
        {
          k: "diagrama",
          caption:
            "O quadro na pilha, do endereço mais baixo (onde o SP fica apontando) para o mais alto. O PC guardado é por onde o programa vai continuar.",
          diagram: {
            type: "memoria",
            cells: [
              { label: "R0", value: "SP + 0" },
              { label: "R1", value: "SP + 4" },
              { label: "R2", value: "SP + 8" },
              { label: "R3", value: "SP + 12" },
              { label: "R12", value: "SP + 16" },
              { label: "LR", value: "SP + 20" },
              { label: "PC", value: "SP + 24", accent: true },
              { label: "xPSR", value: "SP + 28" },
            ],
          },
        },
        {
          k: "texto",
          text: "E como o núcleo sabe, no fim, que aquilo não é um retorno comum? Ele põe em `LR` um valor que não é endereço, o `EXC_RETURN`. Quando a função faz `BX LR`, o núcleo reconhece o código, desempilha e volta. Três bits contam a história: o bit 2 diz qual pilha tem o quadro (0 é `MSP`, 1 é `PSP`), o bit 3 diz se volta para Thread, e o bit 4 em 0 avisa que há registradores da FPU junto.",
        },
        {
          k: "tabela",
          caption: "Os valores que você vai encontrar no depurador",
          head: ["`EXC_RETURN`", "Volta para", "Quadro em"],
          rows: [
            ["`0xFFFFFFF1`", "outro tratador", "MSP"],
            ["`0xFFFFFFF9`", "programa sem RTOS", "MSP"],
            ["`0xFFFFFFFD`", "tarefa de um RTOS", "PSP"],
            ["`0xFFFFFFED`", "tarefa que usou `float`", "PSP, com FPU"],
          ],
        },
        {
          k: "texto",
          text: "Com a FPU em uso o quadro cresce para 26 palavras, 104 bytes. Copiar tudo levaria a entrada de 12 para até 29 ciclos, então o padrão é o empilhamento preguiçoso: o núcleo só reserva o espaço, e copia se o tratador também usar a FPU. O tempo você economiza. A pilha, não.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "pilha-do-pior-caso",
            title: "O pior caso da pilha",
            prompt:
              "Um Cortex-M4F roda sem RTOS, tudo na `MSP`, e o programa faz contas com `float`. O `main` usa no máximo 600 bytes. Há três prioridades de interrupção que podem cortar uma à outra, e cada tratador usa 80 bytes de variáveis e também mexe com `float`. Quantos bytes de pilha o pior caso pede? Considere tudo já alinhado.",
            level: "pratica",
            answer: 1152,
            tolerance: 0,
            unit: "bytes",
            hints: [
              "No pior instante os três tratadores estão empilhados um sobre o outro.",
              "Cada nível custa um quadro com FPU mais as variáveis: 104 + 80.",
            ],
            explain:
              "600 + 3 × (104 + 80) = 1152. Contando só o quadro básico de 32 bytes você reservaria 936, e a pilha estouraria no dia em que as três chegassem juntas. Repare no que não entra na conta: a quantidade de interrupções. Vinte fontes na mesma prioridade custam um nível só, porque não cortam umas às outras.",
          },
        },
        {
          k: "texto",
          text: "Duas economias acontecem sozinhas. Se um tratador termina e já há outro esperando, o núcleo não desempilha para empilhar de novo: ele emenda um no outro em 6 ciclos. É o tail-chaining. E se uma exceção mais urgente chega durante o empilhamento, o quadro serve para ela, que é atendida primeiro: é o late arrival. O resultado é uma latência que você consegue prever, e isso vale mais que uma média baixa.",
        },
      ],
    },
    {
      id: "quem-corta-quem",
      title: "Quem corta quem",
      covers: ["arm-cortex-m-em-profundidade--nvic-prioridades-e-preempcao"],
      blocks: [
        {
          k: "texto",
          text: "Cada interrupção tem um número de prioridade, e menor é mais urgente. Um tratador só é interrompido por outro de número menor. Com números iguais, o segundo espera na fila, com o pedido pendurado no NVIC. Depois do reset todas valem 0, então nenhuma corta nenhuma até você decidir.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "tres-contra-cinco",
            title: "Três contra cinco",
            prompt:
              "O tratador do TIM2 provoca um pedido do TIM3 enquanto ainda está rodando. Escreva, linha por linha, o que sai na serial.",
            level: "aquecimento",
            lang: "c",
            code: `#include <fsk32.h>
#include <stdio.h>

void TIM2_IRQHandler(void) {
    TIM2->SR = 0;
    printf("TIM2 entra\\n");
    TIM3->EGR = TIM_EGR_UG;   // pede a interrupção do TIM3
    printf("TIM2 sai\\n");
}

void TIM3_IRQHandler(void) {
    TIM3->SR = 0;
    printf("TIM3 roda\\n");
}

int main(void) {
    RCC->APBENR |= RCC_APBENR_TIM2EN | RCC_APBENR_TIM3EN;
    TIM2->DIER = TIM_DIER_UIE;
    TIM3->DIER = TIM_DIER_UIE;
    NVIC_SetPriority(TIM2_IRQn, 3);
    NVIC_SetPriority(TIM3_IRQn, 5);
    NVIC_EnableIRQ(TIM2_IRQn);
    NVIC_EnableIRQ(TIM3_IRQn);

    TIM2->EGR = TIM_EGR_UG;   // pede a interrupção do TIM2
    printf("main segue\\n");
    while (1) {
        __WFI();
    }
}`,
            accept: ["TIM2 entra\nTIM2 sai\nTIM3 roda\nmain segue"],
            hints: [
              "5 é maior que 3. Isso faz do TIM3 mais ou menos urgente?",
              "O TIM3 fica pendurado até o TIM2 terminar, e entra antes de o `main` voltar.",
            ],
            explain:
              "Troque o 5 por 1 e a ordem muda para `TIM2 entra`, `TIM3 roda`, `TIM2 sai`: agora o TIM3 corta. Nos dois casos o `main` só volta quando não há mais ninguém pendurado. A passagem direta do TIM2 para o TIM3 é o tail-chaining do capítulo anterior.",
          },
        },
        {
          k: "texto",
          text: "O campo de prioridade tem 8 bits, mas o fabricante implementa só os de cima. Com 4 bits (16 níveis, o comum nos STM32 com M4), a prioridade 5 vira `5 << 4`, ou `0x50`, no registrador. `NVIC_SetPriority` desloca por você. `__set_BASEPRI` não desloca, e quem esquece passa 5, que vale 0 depois do corte: nada é bloqueado.",
        },
        {
          k: "texto",
          text: "No Armv7-M dá para dividir esses bits em dois campos, com `NVIC_SetPriorityGrouping`. O primeiro decide quem corta quem. O segundo, a subprioridade, só desempata quem está esperando. Se você não tem um motivo, deixe tudo no primeiro: é o que o FreeRTOS pede.",
        },
        {
          k: "comparacao",
          left: {
            title: "Desliga e religa",
            verdict: "evite",
            text: "Se quem chamou já estava com interrupções desligadas, esta função liga todas no meio da seção crítica dele.",
            code: {
              lang: "c",
              code: "__disable_irq();\nsaldo += v;\n__enable_irq();",
            },
          },
          right: {
            title: "Guarda e restaura",
            verdict: "prefira",
            text: "Funciona dentro de outra seção crítica, porque devolve o estado que encontrou.",
            code: {
              lang: "c",
              code: "uint32_t antes = __get_PRIMASK();\n__disable_irq();\nsaldo += v;\n__set_PRIMASK(antes);",
            },
          },
        },
        {
          k: "texto",
          text: "`PRIMASK` bloqueia tudo que tem prioridade ajustável: só NMI e HardFault passam. `FAULTMASK` bloqueia até o HardFault. `BASEPRI` é mais fino: com `0x50`, as prioridades de 5 a 15 esperam e as de 0 a 4 continuam entrando. É assim que um RTOS protege as filas dele sem atrasar a interrupção que controla um motor.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "A interrupção rápida demais para o RTOS",
          text: "Quem fica acima desse limite não é bloqueado, e por isso não pode chamar função nenhuma do RTOS, nem as terminadas em `FromISR`: ela mexeria numa fila pela metade. No FreeRTOS o limite é `configMAX_SYSCALL_INTERRUPT_PRIORITY`. Como toda prioridade nasce em 0, a mais urgente, esquecer o `NVIC_SetPriority` já quebra a regra. Com `configASSERT` definido, o FreeRTOS para ali mesmo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "parada-de-emergencia",
            title: "Parada de emergência",
            prompt:
              "O TIM2 pede uma leitura a cada 20 ms, e `processa_leitura()` demora uns 6 ms. O botão de emergência está em PB4 e precisa desligar o motor (PA5) em menos de 1 ms, inclusive no meio de uma leitura. Hoje quem olha o botão é o `main`, que fica parado enquanto o tratador roda. O EXTI da linha 4 já está configurado.\n- Escreva `EXTI4_IRQHandler`, que apaga o pedido e desliga o motor, e habilite-a no NVIC.\n- Acerte as prioridades para a emergência cortar o TIM2.\n- As leituras continuam todas: são 9 em 200 ms.",
            level: "pratica",
            setup: `#include <stdint.h>
static volatile uint32_t leituras_;
static void processa_leitura(void) {
    for (volatile uint32_t i = 0; i < 8000; i++) {
    }
    leituras_++;
}
#define PRIO_(irq) (*(volatile uint8_t *)(0xE000E400u + (uint32_t)(irq)))
`,
            board: {
              durationMs: 200,
              inputs: [{ pin: 20, label: "emergência", events: [{ atMs: 101, level: 0 }] }],
            },
            starter: `#include <fsk32.h>

#define MOTOR (1u << 5)

void TIM2_IRQHandler(void) {
    TIM2->SR &= ~TIM_SR_UIF;
    processa_leitura();   // uns 6 ms
}

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN | RCC_AHBENR_GPIOBEN;
    RCC->APBENR |= RCC_APBENR_TIM2EN;
    GPIOA->MODER = (GPIOA->MODER & ~(3u << 10)) | (1u << 10);
    GPIOA->BSRR = MOTOR;
    GPIOB->PUPDR = (GPIOB->PUPDR & ~(3u << 8)) | (1u << 8);

    // Linha 4 na porta B, na descida.
    EXTI->EXTICR[1] = (EXTI->EXTICR[1] & ~0xFu) | 1u;
    EXTI->FTSR |= 1u << 4;
    EXTI->IMR |= 1u << 4;

    TIM2->PSC = 16000 - 1;
    TIM2->ARR = 20 - 1;
    TIM2->DIER = TIM_DIER_UIE;
    NVIC_SetPriority(TIM2_IRQn, 0);
    NVIC_EnableIRQ(TIM2_IRQn);
    TIM2->CR1 = TIM_CR1_CEN;

    while (1) {
        if ((GPIOB->IDR & (1u << 4)) == 0) {
            GPIOA->BRR = MOTOR;
        }
    }
}
`,
            solution: `#include <fsk32.h>

#define MOTOR (1u << 5)

void TIM2_IRQHandler(void) {
    TIM2->SR &= ~TIM_SR_UIF;
    processa_leitura();   // uns 6 ms
}

void EXTI4_IRQHandler(void) {
    EXTI->PR = 1u << 4;
    GPIOA->BRR = MOTOR;
}

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN | RCC_AHBENR_GPIOBEN;
    RCC->APBENR |= RCC_APBENR_TIM2EN;
    GPIOA->MODER = (GPIOA->MODER & ~(3u << 10)) | (1u << 10);
    GPIOA->BSRR = MOTOR;
    GPIOB->PUPDR = (GPIOB->PUPDR & ~(3u << 8)) | (1u << 8);

    // Linha 4 na porta B, na descida.
    EXTI->EXTICR[1] = (EXTI->EXTICR[1] & ~0xFu) | 1u;
    EXTI->FTSR |= 1u << 4;
    EXTI->IMR |= 1u << 4;

    TIM2->PSC = 16000 - 1;
    TIM2->ARR = 20 - 1;
    TIM2->DIER = TIM_DIER_UIE;
    NVIC_SetPriority(EXTI4_IRQn, 0);
    NVIC_SetPriority(TIM2_IRQn, 5);
    NVIC_EnableIRQ(EXTI4_IRQn);
    NVIC_EnableIRQ(TIM2_IRQn);
    TIM2->CR1 = TIM_CR1_CEN;

    while (1) {
        __WFI();
    }
}
`,
            tests: [
              {
                name: "o motor liga na partida",
                pin: { pin: 5, check: "nivel", atMs: 50, level: 1 },
              },
              {
                name: "1 ms depois do botão, o motor está parado",
                pin: { pin: 5, check: "nivel", atMs: 102, level: 0 },
                hint: "Se ele só para perto de 106 ms, a emergência está esperando a leitura terminar. Qual número é o mais urgente?",
              },
              {
                name: "as leituras continuam acontecendo",
                expr: "leituras_",
                expect: "9",
                hint: "A emergência só desliga o motor. O TIM2 segue ligado, e o pedido do EXTI precisa ser apagado.",
              },
              {
                name: "a emergência tem prioridade para cortar o TIM2",
                expr: "PRIO_(EXTI4_IRQn) < PRIO_(TIM2_IRQn)",
                expect: "1",
                hint: "Com números iguais, ninguém corta ninguém. O TIM2 está em 0, e não existe número menor.",
              },
            ],
            hints: [
              "O tratador tem duas linhas: apagar o pedido com `EXTI->PR = 1u << 4;` e derrubar o pino com `GPIOA->BRR`.",
              "Para cortar o TIM2, a emergência precisa de um número menor que o dele. O TIM2 está em 0: é ele que tem de ceder.",
              "`NVIC_SetPriority(EXTI4_IRQn, 0);` e `NVIC_EnableIRQ(EXTI4_IRQn);`. Dê ao TIM2 um número maior, como 5, para sobrar espaço entre os dois.",
            ],
            explain:
              "Tudo nasce em 0, e com números iguais a emergência esperaria a leitura terminar. Por isso o projeto define a prioridade de cada interrupção, sem deixar nenhuma no valor de fábrica. Num produto, a parada de emergência não depende de firmware: o botão corta a energia do motor por hardware e usa contato normalmente fechado, para que um fio rompido também pare a máquina. No circuito deste exercício, um fio solto passaria despercebido.",
          },
        },
      ],
    },
    {
      id: "o-tique-e-a-troca",
      title: "SysTick marca, PendSV troca",
      covers: ["arm-cortex-m-em-profundidade--systick-e-pendsv"],
      blocks: [
        {
          k: "texto",
          text: "O SysTick é um contador de 24 bits que desce até zero, recarrega e avisa. `SysTick_Config(SystemCoreClock / 1000)` faz a base de 1 ms que todo projeto usa. Ele tem um teto: 24 bits contam até 16.777.216, o que a 100 MHz dá 168 ms. Peça 1 segundo inteiro e `SysTick_Config` devolve 1 sem ligar nada. Muita gente ignora esse retorno e procura o defeito no tratador.",
        },
        {
          k: "texto",
          text: "Trocar de tarefa é guardar os registradores de uma e carregar os da outra. Fazer isso dentro do SysTick seria perigoso: ele pode ter cortado outro tratador pela metade. A solução é o PendSV, uma exceção que só o software pede, com `SCB->ICSR = SCB_ICSR_PENDSVSET_Msk`. Na prioridade mais baixa, ele roda quando todos os tratadores já terminaram.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "da-tarefa-a-para-a-b",
            title: "Da tarefa A para a tarefa B",
            prompt:
              "Um RTOS vai tirar a tarefa A e colocar a B. Ordene, do tique até a B voltar a rodar. Nenhuma outra interrupção chega no meio.",
            level: "pratica",
            items: [
              "SysTick dispara, e o núcleo empilha R0 a R3, R12, LR, PC e xPSR na pilha da tarefa A",
              "O tratador do SysTick decide que é a vez da B e pendura o PendSV",
              "O SysTick termina, e o PendSV entra emendado, sem desempilhar",
              "O PendSV guarda R4 a R11 na pilha da A e anota onde a PSP dela ficou",
              "O PendSV carrega a PSP da B e recupera R4 a R11 dela",
              "`BX LR` com `0xFFFFFFFD`: o núcleo desempilha o resto e a B continua",
            ],
            hints: [
              "O hardware salva metade dos registradores; o software, a outra metade.",
              "R4 a R11 da A precisam estar guardados antes de a PSP mudar de dono.",
            ],
            explain:
              "A tarefa B volta sem saber que saiu: para ela, foi uma interrupção comum que demorou. E uma tarefa nova começa pelo mesmo caminho, com um quadro inventado na pilha, em que o PC é o endereço da função dela. Se a tarefa usa `float`, os registradores S16 a S31 também entram na troca.",
          },
        },
      ],
    },
    {
      id: "cmsis-e-medir-ciclos",
      title: "CMSIS, barreiras e quantos ciclos custou",
      covers: ["arm-cortex-m-em-profundidade--cmsis-barreiras-e-dwt"],
      blocks: [
        {
          k: "texto",
          text: "O CMSIS-Core é o cabeçalho que a Arm publica para o núcleo: `NVIC_EnableIRQ`, `SysTick_Config`, `SCB->CFSR`, `__WFI`. O fabricante completa com os periféricos dele. O mesmo mapa também existe num arquivo SVD, que o depurador lê para mostrar `GPIOA->ODR` com nome em vez de `0x40020014`.",
        },
        {
          k: "tabela",
          caption: "As barreiras, e quando elas fazem falta",
          head: ["Função em C", "O que garante", "Quando"],
          rows: [
            [
              "`__DMB`",
              "acessos de antes aparecem antes dos de depois",
              "entre encher o buffer e ligar o DMA",
            ],
            [
              "`__DSB`",
              "espera todos os acessos terminarem",
              "ao ligar a MPU e antes de `__WFI()`",
            ],
            ["`__ISB`", "joga fora as instruções já buscadas", "ao mudar `CONTROL` ou a MPU"],
          ],
        },
        {
          k: "texto",
          text: "Uma aplicação do dia a dia: você apaga a bandeira do periférico na última linha do tratador, e ele roda duas vezes. A escrita ainda estava a caminho quando o núcleo olhou o pedido de novo. Apague no começo, ou termine com `__DSB()`. E se o programa só trabalha em interrupções, ligue o sleep-on-exit, no `SCB->SCR`: o núcleo volta a dormir ao sair do tratador, sem passar pelo `main`.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Quantos ciclos (M3 ou maior)",
          code: `DCB->DEMCR |= DCB_DEMCR_TRCENA_Msk;
DWT->CYCCNT = 0;
DWT->CTRL |= DWT_CTRL_CYCCNTENA_Msk;

uint32_t inicio = DWT->CYCCNT;
filtra(amostras, 256);
uint32_t ciclos = DWT->CYCCNT - inicio;`,
          notes: [
            {
              from: 1,
              text: "Liga o bloco de medição. No CMSIS 5 o nome é `CoreDebug->DEMCR`. Em alguns M7 o DWT vem travado, e o contador fica em zero: grave `0xC5ACCE55` em `DWT->LAR` antes da linha 2.",
            },
            {
              from: 7,
              text: "Conta sem sinal: continua certa mesmo se o contador der a volta uma vez.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "ciclos-sem-dwt",
            title: "Meça num chip sem DWT",
            prompt:
              "O M0+ não tem `CYCCNT`, mas o SysTick serve de cronômetro. Ele desce: vai de `load` até 0 e recomeça em `load`, numa volta de `load + 1` ciclos. Escreva `ciclos`, que recebe duas leituras de `SysTick->VAL` e devolve quantos ciclos passaram. O trecho medido é sempre mais curto que uma volta, então duas leituras iguais valem 0.",
            level: "pratica",
            starter: `#include <stdint.h>

uint32_t ciclos(uint32_t inicio, uint32_t fim, uint32_t load) {
    // Conta feita para um contador que sobe.
    (void)load;
    return fim - inicio;
}
`,
            solution: `#include <stdint.h>

uint32_t ciclos(uint32_t inicio, uint32_t fim, uint32_t load) {
    if (fim <= inicio) {
        return inicio - fim;
    }
    return inicio + (load + 1u) - fim;
}
`,
            tests: [
              {
                name: "de 15000 a 14600 passaram 400 ciclos",
                expr: "ciclos(15000, 14600, 15999)",
                expect: "400",
                hint: "O valor diminui com o tempo.",
              },
              {
                name: "passou pelo zero: de 100 a 15900",
                expr: "ciclos(100, 15900, 15999)",
                expect: "200",
                hint: "São 100 até chegar a 0, 1 para recarregar e mais 99 até 15900.",
              },
              {
                name: "de 0 para o valor de recarga é 1 ciclo",
                expr: "ciclos(0, 15999, 15999)",
                expect: "1",
                hint: "A volta inteira tem `load + 1` ciclos, porque o zero também conta.",
              },
              {
                name: "duas leituras iguais: zero",
                expr: "ciclos(700, 700, 15999)",
                expect: "0",
              },
              {
                name: "contador no máximo de 24 bits",
                expr: "ciclos(5, 16777210, 16777215)",
                expect: "11",
              },
            ],
            hints: [
              "Sem passar pelo zero, a resposta é `inicio - fim`.",
              "Se `fim` é maior que `inicio`, o contador recarregou: some uma volta, `load + 1`.",
            ],
            explain:
              "Subtraia ainda o custo de ler o contador duas vezes seguidas, e repita a medida várias vezes. O número que importa para tempo real é o maior que você viu, com a interrupção e os wait states dentro. Na sua mesa, compare com `CYCCNT` num M4 ou com um pino e um osciloscópio.",
          },
        },
      ],
    },
    {
      id: "cercas-na-memoria",
      title: "MPU: uma cerca no fundo da pilha",
      covers: ["arm-cortex-m-em-profundidade--mpu-e-trustzone"],
      blocks: [
        {
          k: "texto",
          text: "Uma pilha que estoura não avisa. Ela cresce para baixo, entra na variável vizinha, e o defeito aparece horas depois em outro lugar. A MPU, unidade de proteção de memória, transforma isso em falha na hora (a sigla é a mesma do microprocessador que roda Linux, e aqui é outra coisa): você marca regiões e diz quem pode ler, escrever e executar em cada uma. A cerca mais barata é uma faixa de 32 bytes, sem acesso nenhum, logo abaixo da pilha.",
        },
        {
          k: "texto",
          text: "No Armv7-M a região tem tamanho potência de 2, de 32 bytes para cima, e começa num endereço múltiplo do próprio tamanho. O `XN` proíbe executar: ligado na RAM inteira, um dado recebido pela rede nunca vira código. Um RTOS refaz as regiões a cada troca, e a tarefa que escreve fora da área dela é parada antes do estrago.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "registrador",
            id: "guarda-da-pilha",
            title: "Monte a cerca",
            prompt:
              "O endereço da região já foi escrito em `MPU->RBAR`. Configure o `MPU->RASR`: 32 bytes, ninguém lê nem escreve, nenhuma execução, região ligada. Ela fica na SRAM interna, que o manual pede com `S` em 1, `C` em 1 e `B` em 0. O tamanho é 2 elevado a `SIZE + 1`.",
            level: "pratica",
            register: {
              name: "MPU->RASR",
              bits: 32,
              initial: 0,
              fields: [
                {
                  name: "XN",
                  high: 28,
                  low: 28,
                  values: { "0": "pode executar", "1": "não pode executar" },
                  text: "Proíbe buscar instruções nesta região.",
                },
                {
                  name: "AP",
                  high: 26,
                  low: 24,
                  values: {
                    "0b000": "ninguém acessa",
                    "0b001": "só código privilegiado",
                    "0b010": "privilegiado lê e escreve, os outros só leem",
                    "0b011": "todos leem e escrevem",
                    "0b101": "só leitura, para privilegiado",
                    "0b110": "só leitura, para todos",
                  },
                  text: "Quem pode ler e escrever.",
                },
                {
                  name: "TEX",
                  high: 21,
                  low: 19,
                  text: "Tipo de memória, junto com S, C e B. Para SRAM interna, 000.",
                },
                {
                  name: "S",
                  high: 18,
                  low: 18,
                  text: "Compartilhada com outros controladores, como o DMA.",
                },
                { name: "C", high: 17, low: 17, text: "Pode passar pelo cache." },
                {
                  name: "B",
                  high: 16,
                  low: 16,
                  text: "A escrita pode ficar esperando num buffer.",
                },
                {
                  name: "SRD",
                  high: 15,
                  low: 8,
                  text: "Desliga oitavos da região. Em região pequena, 0.",
                },
                {
                  name: "SIZE",
                  high: 5,
                  low: 1,
                  values: {
                    "0x4": "32 bytes",
                    "0x5": "64 bytes",
                    "0x7": "256 bytes",
                    "0x9": "1 KB",
                  },
                  text: "O tamanho é 2 elevado a SIZE + 1.",
                },
                {
                  name: "ENABLE",
                  high: 0,
                  low: 0,
                  values: { "0": "região desligada", "1": "região ligada" },
                  text: "Liga esta região. A MPU inteira se liga em outro registrador, o CTRL.",
                },
              ],
            },
            target: 0x10060009,
            hints: [
              "32 é 2 elevado a 5, então `SIZE` é 4. O campo começa no bit 1.",
              "`AP` fica em 000, que é justamente o que você quer. Ligue `XN`, `S`, `C`, `SIZE` e `ENABLE`.",
              "O valor final é `0x10060009`.",
            ],
            explain:
              "Agora a primeira escrita que passar do fundo da pilha vira MemManage, com o endereço exato em `MMFAR`. Uma variável local gigante ainda pode pular a cerca inteira sem tocar nela: por isso compile com `-Wstack-usage=` e escolha uma região maior em tarefa que usa vetor local. No Armv8-M Mainline, como o M33, há um registrador de limite para cada pilha, sem gastar região.",
          },
        },
        {
          k: "texto",
          text: "O TrustZone, opcional no Armv8-M, divide o chip em dois mundos. No seguro ficam chaves e a verificação do firmware. O resto do programa roda no não seguro, não enxerga aquela memória e só entra por portas marcadas com a instrução `SG`. Pense em um cofre com um guichê: você pede uma assinatura, e a chave não sai de lá.",
        },
      ],
    },
    {
      id: "ler-um-hardfault",
      title: "Ler um HardFault",
      covers: ["arm-cortex-m-em-profundidade--excecoes-e-hardfault"],
      blocks: [
        {
          k: "texto",
          text: "As exceções do núcleo têm posição fixa na tabela: Reset, NMI, HardFault, MemManage (violação da MPU), BusFault (endereço que não responde), UsageFault (instrução ou estado inválido), SVCall, PendSV e SysTick. As três falhas específicas nascem desligadas. Enquanto você não as liga no `SCB->SHCSR`, tudo sobe para o HardFault, e o bit `FORCED` do `HFSR` conta que foi esse o caminho.",
        },
        {
          k: "texto",
          text: "A causa fica no `CFSR`, em `0xE000ED28`: os bits 0 a 7 falam da MPU, os 8 a 15 do barramento e os de 16 para cima do uso. Dois deles são avisos de validade. `MMARVALID` diz que o `MMFAR` tem um endereço de verdade; `BFARVALID` diz o mesmo do `BFAR`. Sem o aviso, ignore o registrador: o que está nele é sobra.",
        },
        {
          k: "tabela",
          caption: "Os bits do CFSR que resolvem quase todos os casos",
          head: ["Bit", "Nome", "O que houve"],
          rows: [
            ["1", "`DACCVIOL`", "leitura ou escrita proibida pela MPU"],
            ["4", "`MSTKERR`", "a MPU barrou o empilhamento: pilha estourada"],
            ["7", "`MMARVALID`", "o endereço em `MMFAR` vale"],
            ["9", "`PRECISERR`", "acesso a um endereço que não responde"],
            ["10", "`IMPRECISERR`", "igual, mas percebido tarde: o PC já andou"],
            ["12", "`STKERR`", "o empilhamento caiu fora da memória"],
            ["15", "`BFARVALID`", "o endereço em `BFAR` vale"],
            ["16", "`UNDEFINSTR`", "instrução que não existe"],
            ["17", "`INVSTATE`", "salto para endereço com o bit 0 em 0"],
            ["25", "`DIVBYZERO`", "divisão por zero, se você ligou essa checagem"],
          ],
        },
        {
          k: "texto",
          text: "O caso impreciso engana mais. No M3 e no M4, a escrita vai para um buffer e o núcleo segue em frente; quando o erro volta, o PC guardado já está numa instrução inocente, um pouco adiante. Leitura não passa pelo buffer: se o endereço dela é ruim, a falha é precisa. Para confirmar na bancada, ligue o bit `DISDEFWBUF` do `ACTLR` e repita: sem o buffer, a mesma falha vira precisa, e o endereço aparece no `BFAR`.",
        },
        {
          k: "texto",
          text: "Falta chegar ao quadro. O tratador precisa ler o `LR` antes que qualquer função o estrague, então o começo dele é em assembly: escolhe a pilha pelo bit 2 e entrega o endereço a uma função C.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "O desvio, para M3 ou maior",
          code: `__attribute__((naked)) void HardFault_Handler(void) {
    __asm volatile(
        "tst   lr, #4       \\n"
        "ite   eq           \\n"
        "mrseq r0, msp      \\n"
        "mrsne r0, psp      \\n"
        "mov   r1, lr       \\n"
        "b     relata_falha \\n");
}`,
          notes: [
            {
              from: 1,
              text: "`naked`: o compilador não empilha nada antes, e o `SP` fica intacto.",
            },
            { from: 3, text: "Testa o bit 2 do `EXC_RETURN`." },
            {
              from: 8,
              text: "Salta para `void relata_falha(const uint32_t *quadro, uint32_t exc_return)`, em C.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "analisador-de-hardfault",
            title: "O analisador de HardFault",
            prompt:
              'Escreva `analisa`, que recebe o que o tratador capturou e devolve o relatório. Complete a tabela `CAUSAS` com os bits do capítulo, na ordem dos comentários, e siga estas regras:\n1. `causa` é o nome do primeiro item de `CAUSAS` cujo bit está ligado no `cfsr`, ou `"desconhecida"`.\n2. Com a causa `"pilha"`, o quadro não é confiável: não leia a pilha e devolva `pc` e `lr` em 0.\n3. Nos outros casos, tire `pc` e `lr` do quadro. O bit 2 do `exc_return` diz em qual pilha ele está.\n4. `endereco` é o `mmfar` se o bit 7 do `cfsr` estiver ligado; senão, o `bfar` se for o bit 15. `tem_endereco` conta se um dos dois valeu; sem nenhum, `false` e 0.',
            level: "pratica",
            setup: `#include <stdbool.h>
#include <stdint.h>
static const uint32_t NA_MSP[8] = {1, 2, 3, 4, 12, 0x08000201, 0x080000B0, 0x61000000};
static const uint32_t NA_PSP[8] = {9, 8, 7, 6, 12, 0x08000403, 0x08000310, 0x61000000};
#define CAUSA_(bits) ({ Falha f_ = {0xFFFFFFF9, NA_MSP, NA_PSP, (bits), 0, 0}; analisa(&f_).causa; })
#define RELATO_(ret, bits) ({ Falha f_ = {(ret), NA_MSP, NA_PSP, (bits), 0x20000FE0, 0x60000000}; analisa(&f_); })
`,
            starter: `#include <stdbool.h>
#include <stdint.h>

typedef struct {
    uint32_t exc_return;
    const uint32_t *msp;   // onde cada pilha apontava na falha
    const uint32_t *psp;
    uint32_t cfsr, mmfar, bfar;
} Falha;

typedef struct {
    const char *causa;
    uint32_t pc, lr;
    bool tem_endereco;
    uint32_t endereco;
} Relato;

static const struct {
    uint8_t bit;
    const char *nome;
} CAUSAS[] = {
    {12, "pilha"},            // o empilhamento caiu fora da memória
    {4, "pilha"},             // a MPU barrou o empilhamento
    {1, "MPU"},
    // Faltam, nesta ordem:
    // "barramento" (precisa), "barramento atrasado" (imprecisa),
    // "instrucao", "estado", "divisao por zero".
};

Relato analisa(const Falha *f) {
    // Supõe que o quadro está sempre na MSP, e acredita em BFAR.
    Relato r = {"desconhecida", f->msp[6], f->msp[5], true, f->bfar};
    return r;
}
`,
            solution: `#include <stdbool.h>
#include <stdint.h>

typedef struct {
    uint32_t exc_return;
    const uint32_t *msp;   // onde cada pilha apontava na falha
    const uint32_t *psp;
    uint32_t cfsr, mmfar, bfar;
} Falha;

typedef struct {
    const char *causa;
    uint32_t pc, lr;
    bool tem_endereco;
    uint32_t endereco;
} Relato;

static const struct {
    uint8_t bit;
    const char *nome;
} CAUSAS[] = {
    {12, "pilha"},            // o empilhamento caiu fora da memória
    {4, "pilha"},             // a MPU barrou o empilhamento
    {1, "MPU"},
    {9, "barramento"},
    {10, "barramento atrasado"},
    {16, "instrucao"},
    {17, "estado"},
    {25, "divisao por zero"},
};

Relato analisa(const Falha *f) {
    Relato r = {"desconhecida", 0, 0, false, 0};
    bool pilha_ruim = false;

    for (uint32_t i = 0; i < sizeof CAUSAS / sizeof CAUSAS[0]; i++) {
        if (f->cfsr & (1u << CAUSAS[i].bit)) {
            r.causa = CAUSAS[i].nome;
            pilha_ruim = CAUSAS[i].bit == 12 || CAUSAS[i].bit == 4;
            break;
        }
    }

    if (!pilha_ruim) {
        const uint32_t *quadro = (f->exc_return & (1u << 2)) ? f->psp : f->msp;
        r.lr = quadro[5];
        r.pc = quadro[6];
    }

    if (f->cfsr & (1u << 7)) {
        r.tem_endereco = true;
        r.endereco = f->mmfar;
    } else if (f->cfsr & (1u << 15)) {
        r.tem_endereco = true;
        r.endereco = f->bfar;
    }
    return r;
}
`,
            tests: [
              {
                name: "bit 9: barramento",
                expr: "CAUSA_(1u << 9)",
                expect: "barramento",
                hint: "`PRECISERR` é o bit 9.",
              },
              {
                name: "bit 10: barramento atrasado",
                expr: "CAUSA_(1u << 10)",
                expect: "barramento atrasado",
                hint: "`IMPRECISERR` é o bit 10.",
              },
              { name: "bit 16: instrucao", expr: "CAUSA_(1u << 16)", expect: "instrucao" },
              { name: "bit 17: estado", expr: "CAUSA_(1u << 17)", expect: "estado" },
              {
                name: "bit 25: divisao por zero",
                expr: "CAUSA_(1u << 25)",
                expect: "divisao por zero",
              },
              { name: "bit 1: MPU", expr: "CAUSA_(1u << 1)", expect: "MPU" },
              {
                name: "nenhum bit da tabela: desconhecida",
                expr: "CAUSA_(1u << 24)",
                expect: "desconhecida",
              },
              {
                name: "com vários bits ligados, vale o primeiro da tabela",
                expr: "CAUSA_(0x02030600)",
                expect: "barramento",
                hint: "Pare no primeiro item que casar, e mantenha a ordem dos comentários.",
              },
              {
                name: "sem RTOS, PC e LR vêm da MSP",
                expr: "({ Relato r = RELATO_(0xFFFFFFF9, 0x8200); r.pc == 0x080000B0 && r.lr == 0x08000201; })",
                expect: "1",
                hint: "O PC é a sétima palavra do quadro, e o LR, a sexta.",
              },
              {
                name: "em tarefa de RTOS, PC e LR vêm da PSP",
                expr: "({ Relato r = RELATO_(0xFFFFFFFD, 0x10000); r.pc == 0x08000310 && r.lr == 0x08000403; })",
                expect: "1",
                hint: "Bit 2 do `EXC_RETURN` em 1: o quadro está na PSP.",
              },
              {
                name: "bit 4, pilha barrada pela MPU: não lê o quadro",
                expr: '({ Falha f = {0xFFFFFFFD, 0, 0, 1u << 4, 0, 0}; Relato r = analisa(&f); r.pc == 0 && r.lr == 0 ? r.causa : "leu o quadro"; })',
                expect: "pilha",
                hint: "Descubra a causa antes de tocar na pilha: aqui o ponteiro nem é válido.",
              },
              {
                name: "bit 12, pilha fora da memória: não lê o quadro",
                expr: '({ Falha f = {0xFFFFFFFD, 0, 0, 1u << 12, 0, 0}; Relato r = analisa(&f); r.pc == 0 && r.lr == 0 ? r.causa : "leu o quadro"; })',
                expect: "pilha",
                hint: "São dois os bits com o nome `pilha`.",
              },
              {
                name: "bit 15: o endereço vem de BFAR",
                expr: "({ Relato r = RELATO_(0xFFFFFFF9, 0x8200); r.tem_endereco && r.endereco == 0x60000000; })",
                expect: "1",
              },
              {
                name: "bit 7: o endereço vem de MMFAR, mesmo com o 15 ligado",
                expr: "({ Relato r = RELATO_(0xFFFFFFF9, 0x82), s = RELATO_(0xFFFFFFF9, 0x8282); r.tem_endereco && r.endereco == 0x20000FE0 && s.endereco == 0x20000FE0; })",
                expect: "1",
                hint: "O bit 7 valida `MMFAR`; o 15 valida `BFAR`. O 7 é testado primeiro.",
              },
              {
                name: "sem bit de validade, não há endereço",
                expr: "({ Relato r = RELATO_(0xFFFFFFF9, 0x400); !r.tem_endereco && r.endereco == 0; })",
                expect: "1",
                hint: "O que está em `BFAR` é sobra de outra falha.",
              },
              {
                name: "pilha estourada com endereço válido ainda entrega o endereço",
                expr: "({ Relato r = RELATO_(0xFFFFFFF9, 0x90); r.tem_endereco && r.endereco == 0x20000FE0 && r.pc == 0; })",
                expect: "1",
                hint: "A regra 4 vale para qualquer causa.",
              },
            ],
            hints: [
              "Comece pela causa: percorra `CAUSAS` e pare no primeiro bit ligado. Só depois decida se pode ler a pilha.",
              "No quadro, a posição 5 é o `LR` e a 6 é o `PC`. A pilha certa sai de `exc_return & (1u << 2)`.",
              "Bits que faltam na tabela: 9, 10, 16, 17 e 25. Para o endereço, teste o bit 7 e, se ele não estiver ligado, o 15.",
            ],
            explain:
              "Com o `desconhecida` e o `tem_endereco`, o relatório admite o que não sabe, e isso evita horas atrás de um endereço que era lixo. No chip, preencha `Falha` com `SCB->CFSR`, `SCB->MMFAR` e `SCB->BFAR` antes de limpar qualquer um deles, e guarde o resultado fora da área que o startup zera.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Grave antes de reiniciar",
          text: "Em produto não há depurador ligado. O `relata_falha` guarda PC, LR, `CFSR` e os dois endereços numa área da RAM que o startup não zera, e chama `NVIC_SystemReset()`. Na partida seguinte o programa encontra o registro, grava na flash e envia. No PC, `addr2line` com o `.elf` daquela versão diz a linha.",
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "relatorio-de-campo",
    title: "O relatório que voltou do campo",
    prompt:
      "Um aparelho com Cortex-M4 e um RTOS caiu no cliente e gravou o relatório abaixo antes de reiniciar. Depois dele está um pedaço do programa, desmontado com `objdump`. Marque a linha da instrução que causou a falha.\n- `ldr` lê 32 bits, `str` grava 32 e `strh` grava 16.\n- `[r3, #0]` é o endereço guardado em `r3`, mais 0.",
    level: "desafio",
    lang: "texto",
    code: `EXC_RETURN 0xFFFFFFFD    HFSR 0x40000000
CFSR       0x00000400
MMFAR      0xE000EDF8    BFAR 0xE000EDF8
quadro     na MSP        na PSP
R0         0x00000001    0x20000000
R1         0x20000004    0x00000ACF
R2         0x20000008    0x2000000C
R3         0x0004E21F    0x0000012D
R12        0x00000000    0x00000000
LR         0x08000085    0x08000077
PC         0x08000046    0x08000060
xPSR       0x61000000    0x01000000

08000040 <SysTick_Handler>:
 8000040: ldr   r2, [pc, #8]   @ 0x20000008
 8000042: ldr   r3, [r2, #0]
 8000044: adds  r3, #1
 8000046: str   r3, [r2, #0]
 8000048: bx    lr
08000050 <canal_grava>:
 8000050: ldr   r3, [r0, #0]
 8000052: ldr   r2, [pc, #16]  @ 0x2000000C
 8000054: add   r3, r1
 8000056: str   r3, [r0, #0]
 8000058: ldr   r3, [r0, #4]
 800005a: strh  r1, [r3, #0]
 800005c: ldr   r3, [r2, #0]
 800005e: adds  r3, #1
 8000060: str   r3, [r2, #0]
 8000062: bx    lr`,
    lines: [26],
    hints: [
      "Comece pelo `EXC_RETURN`: o bit 2 diz qual das duas colunas vale. O PC dela cai em `canal_grava`.",
      "O `CFSR` tem só o bit 10. Se a falha é imprecisa, o PC já andou, a culpada ficou para trás e é uma escrita.",
      "Antes do PC há duas escritas na função. Uma usa o endereço em `r0`, que está no quadro e é SRAM. De onde veio o endereço da outra?",
    ],
    explain:
      "`0xFFFFFFFD` tem o bit 2 em 1: vale a PSP, com PC em `0x08000060`. O `CFSR` diz erro impreciso, e por isso `BFAR` é sobra. A culpada é uma escrita anterior. `str r3, [r0]` grava em `0x20000000`, SRAM válida, e a leitura do mesmo endereço, duas instruções antes, não falhou. Sobra o `strh`, que grava num ponteiro tirado da estrutura: em C, `*c->saida = v;`, com `saida` nunca preenchida. O `addr2line` no PC apontaria a linha seguinte, `amostras++`, que não tem defeito nenhum. O caso foi montado para o exercício: o programa foi compilado de verdade, e os números do relatório foram escritos para combinar com ele.",
  },
  recap: [
    "O modo Handler usa sempre a MSP. Tarefa de RTOS usa a PSP, e assim cada pilha tem o seu tamanho.",
    "Na entrada, o núcleo guarda 8 palavras; o PC está na sétima. Com FPU, são 104 bytes reservados.",
    "Número menor é mais urgente, e só corta quem tem número maior. Acima do limite do RTOS, nada de `FromISR`.",
    "Seção crítica guarda o estado das interrupções e restaura; não liga às cegas.",
    "Troca de tarefa mora no PendSV, na prioridade mais baixa.",
    "Num HardFault: `EXC_RETURN` diz a pilha, `CFSR` a causa, e os bits de validade se o endereço presta. Se for impreciso, a culpada é uma escrita antes do PC.",
  ],
};
