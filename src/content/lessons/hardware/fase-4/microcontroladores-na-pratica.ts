import type { Lesson } from "@/domain/lesson";

// Conferido em: ST RM0383 rev. 4 (IWDG, WWDG, RCC_CSR e DMA do STM32F411), RP2040 Datasheet (boot, PLL,
// PIO e errata E11), ESP-IDF v6.1.1 (partida, Kconfig do watchdog, calibração do ADC, NVS e idf.py),
// esptool (modo de boot), CMSIS-Core 6 (cache do M7), HAL do STM32F4 e documentação do Wokwi.
export const lesson: Lesson = {
  topicId: "microcontroladores-na-pratica",
  opening:
    "O controlador de irrigação travou às duas da manhã com a bomba ligada e alagou a estufa até o dia clarear. O watchdog existe para isso, e estava ligado. Ele foi alimentado a noite inteira, de 100 em 100 ms, pelo próprio firmware travado. Como um programa parado conseguiu dizer que estava vivo?",
  goal: "No fim você faz o firmware contar toques por interrupção, comandar um PWM pelo ADC, escolher os números da PLL e sair sozinho de um travamento, sem repetir o que o causou.",
  chapters: [
    {
      id: "projeto-que-compila-fora",
      title: "Um projeto que compila em outra máquina",
      covers: [
        "microcontroladores-na-pratica--ambiente-profissional",
        "microcontroladores-na-pratica--simulacao-sem-hardware",
      ],
      blocks: [
        {
          k: "texto",
          text: "Daqui a dois anos alguém vai corrigir um defeito nesse irrigador e precisa gerar o mesmo binário. Por isso três coisas ficam no repositório: a versão do SDK, a configuração em arquivo de texto e um comando de terminal que compila tudo. O editor cada um escolhe.",
        },
        {
          k: "tabela",
          caption: "O que muda de nome em cada família",
          head: ["Família", "SDK", "Configuração que se versiona", "Compilar e gravar"],
          rows: [
            ["ESP32", "ESP-IDF", "`sdkconfig.defaults`", "`idf.py build flash monitor`"],
            [
              "STM32",
              "STM32Cube: CMSIS, LL e HAL",
              "O `.ioc` do STM32CubeMX",
              "CMake, no STM32CubeIDE ou no VS Code",
            ],
            [
              "RP2040",
              "Pico SDK",
              "`CMakeLists.txt`",
              "CMake, e o `.uf2` arrastado para a placa ou SWD",
            ],
          ],
        },
        {
          k: "texto",
          text: "Sem placa, dá para começar pelo simulador. O Wokwi desenha o circuito no navegador, com ESP32, RP2040 e alguns STM32, e tem um analisador lógico virtual. O Renode roda no seu computador o mesmo binário que iria para o chip. Os dois aceitam testes automáticos: um roteiro mexe nas entradas e confere as saídas a cada mudança no código. Este é um roteiro do Wokwi, para um alarme que apita quando a umidade passa do limite:",
        },
        {
          k: "codigo",
          lang: "yaml",
          title: "alarme.test.yaml",
          code: `name: 'Umidade alta liga o alarme'
version: 1
steps:
  - wait-serial: 'pronto'
  - set-control:
      part-id: dht
      name: humidity
      value: 85
  - delay: 2s
  - expect-pin:
      part-id: esp
      name: 4
      value: 1`,
          notes: [
            { from: 4, text: "Espera o firmware dizer que terminou de iniciar." },
            { from: 5, to: 8, text: "Mexe em um controle do sensor de id `dht`." },
            { from: 10, to: 13, text: "Reprova se o pino 4 da placa não estiver em 1." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "roteiro-do-botao",
            title: "Um toque sem dedo",
            level: "aquecimento",
            prompt:
              "Escreva o teste do botão do irrigador. O controle `pressed` do botão vale 1 apertado e 0 solto. O roteiro segura o botão por 60 ms, solta, espera meio segundo e confere que o LED do pino 2 acendeu e continua aceso. Escreva os tempos em `ms`, sem espaço.",
            lang: "yaml",
            template: `steps:
  - wait-serial: 'pronto'
  - set-control:
      part-id: btn1
      name: pressed
      value: {{1}}
  - delay: {{2}}
  - set-control:
      part-id: btn1
      name: pressed
      value: {{3}}
  - delay: {{4}}
  - {{5}}:
      part-id: esp
      name: 2
      value: {{6}}`,
            blanks: [
              { accept: ["1"] },
              { accept: ["60ms", "'60ms'", '"60ms"'] },
              { accept: ["0"] },
              { accept: ["500ms", "'500ms'", '"500ms"'] },
              { accept: ["expect-pin"] },
              { accept: ["1"] },
            ],
            hints: [
              "Siga o tempo: apertar, segurar, soltar, esperar, conferir.",
              "O passo que confere uma saída está no roteiro do alarme.",
            ],
            explain:
              "Esse arquivo vira parte do projeto e roda a cada envio de código. O simulador confirma a lógica. Ruído, consumo e tempo de subida só aparecem na placa. Os roteiros do Wokwi ainda estão em versão alfa, então confira a documentação se um passo mudar de nome.",
          },
        },
      ],
    },
    {
      id: "do-reset-ao-main",
      title: "Do reset até o seu código",
      covers: ["microcontroladores-na-pratica--clock-reset-e-boot"],
      blocks: [
        {
          k: "texto",
          text: "Você já viu o Cortex-M buscar a pilha e o vetor de reset na flash. No STM32 é quase só isso. No RP2040 não há flash interna: uma ROM copia 256 bytes do chip de flash ao lado, confere um CRC32 e só então salta para eles. Se nada válido aparece em meio segundo, o RP2040 vira um pendrive e espera um arquivo.",
        },
        {
          k: "texto",
          text: "No ESP32 a ROM carrega um segundo bootloader, que lê a tabela de partições, escolhe o programa e entrega a um FreeRTOS já rodando. Seu código começa em `app_main`, dentro de uma tarefa. Antes disso a ROM olha alguns pinos, os de strapping. Com `GPIO0` em 0 no reset, o ESP32 entra em modo de gravação. Um sensor ligado nesse pino pode impedir a placa de ligar, só às vezes.",
        },
        {
          k: "tabela",
          caption: "Por que o chip reiniciou? A primeira pergunta do `main`",
          head: ["Chip", "Onde ler", "O que distingue"],
          rows: [
            [
              "STM32F411",
              "`RCC->CSR`",
              "Energia, brown-out, pino, software, IWDG, WWDG. Apague depois com `RMVF`",
            ],
            [
              "ESP32",
              "`esp_reset_reason()`",
              "`ESP_RST_BROWNOUT`, `ESP_RST_PANIC`, `ESP_RST_TASK_WDT` e outros",
            ],
            ["RP2040", "`watchdog_caused_reboot()`", "Se foi o watchdog"],
          ],
        },
        {
          k: "texto",
          text: "Falta o clock. O oscilador interno sai de graça e erra mais; o cristal externo é estável, e USB e rádio costumam exigi-lo. Uma PLL multiplica essa referência. No RP2040, `clk_sys = 12 MHz × FBDIV / (PD1 × PD2)`. O valor do meio, `12 MHz × FBDIV`, é a frequência do VCO e tem de ficar entre 750 e 1600 MHz. `PD1` e `PD2` vão de 1 a 7. Com VCO mais alto o clock treme menos; com VCO mais baixo, gasta menos energia.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "pll-do-rp2040",
            title: "96 MHz com o menor tremor",
            level: "pratica",
            prompt:
              "Um projeto com RP2040 e cristal de 12 MHz precisa de `clk_sys` de exatos 96 MHz, com o menor tremor possível: o VCO mais alto que a faixa permite. Qual é o `FBDIV`? Ele é inteiro, e `PD1` e `PD2` também.",
            answer: 128,
            tolerance: 0,
            unit: "×",
            hints: [
              "O VCO é 96 MHz vezes `PD1 × PD2`. Qual é o maior produto que não passa de 1600 MHz?",
              "1600 / 96 dá 16,7. Um produto de 16 existe: 4 × 4.",
              "VCO de 96 × 16 = 1536 MHz. Divida pelos 12 MHz do cristal.",
            ],
            explain:
              "O VCO fica em 1536 MHz, dividido por 4 e por 4. O `vcocalc.py`, que vem no Pico SDK, chega ao mesmo resultado, e agora você sabe conferir o que ele escolheu. A opção `-l` dele pede o contrário: o VCO mais baixo, para poupar energia.",
          },
        },
      ],
    },
    {
      id: "interrupcao-anota",
      title: "A interrupção anota, o laço decide",
      covers: ["microcontroladores-na-pratica--gpio-exti-e-timers"],
      blocks: [
        {
          k: "texto",
          text: "O contato de um botão quica por alguns milissegundos, e cada quique é uma borda. Uma interrupção que soma 1 por descida conta cinco toques onde houve um. O erro mais escondido vem depois: ao soltar, o contato quica também, e esses quiques têm descidas.",
        },
        {
          k: "diagrama",
          caption:
            "Um toque só. Há descidas ao apertar e ao soltar; a decisão vem quando o pino fica quieto por 20 ms.",
          diagram: {
            type: "onda",
            signals: [
              { name: "pino", bits: "1101000000000101111111" },
              { name: "quieto", bits: "1100000011111100000111" },
            ],
          },
        },
        {
          k: "texto",
          text: "Divida o trabalho. A interrupção dispara nas duas bordas, apaga o pedido, guarda o instante e sai. O laço pergunta se já passaram 20 ms desde a última borda e só então lê o pino. Assim ela dura microssegundos e não atrasa as outras. Nada de esperar, imprimir ou calcular ali dentro.",
        },
        {
          k: "texto",
          text: "O que as duas partes dividem é `volatile`, para o compilador reler sempre, e de até 32 bits, que o Cortex-M lê de uma vez. O mesmo relógio de milissegundos serve ao resto: em vez de `delay(500)`, compare `ms - inicio >= 500` e siga trabalhando.",
        },
        {
          k: "tabela",
          caption: "Registradores da FSK32, a placa simulada, para uma linha de interrupção",
          head: ["Registrador", "O que faz"],
          rows: [
            ["`EXTI->EXTICR[1]`", "Bits 0 a 3 escolhem a porta da linha 4: 1 é a porta B"],
            ["`EXTI->RTSR` e `EXTI->FTSR`", "Bit 4 em 1: pede na subida e na descida"],
            ["`EXTI->IMR`", "Bit 4 em 1 libera o pedido"],
            ["`EXTI->PR`", "Pedido pendente. Apaga escrevendo 1"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "tres-toques",
            title: "Três toques, vinte e duas bordas",
            level: "pratica",
            prompt:
              "O botão liga PB4 ao GND e quica por até 9 ms ao apertar e ao soltar. A interrupção já está configurada para as duas bordas, e `ms` já conta. Complete o tratador e o laço:\n- `toques` sobe 1 a cada aperto, e soltar não conta;\n- o pino precisa ficar 20 ms sem mudar para a leitura valer;\n- um pulso de 6 ms é ruído e não conta;\n- um aperto de 40 ms conta;\n- `desenha_tela()` continua sendo chamada a cada volta.",
            setup: `#include <fsk32.h>
static uint32_t telas;
void desenha_tela(void) { telas++; for (volatile int i = 0; i < 6000; i++) { } }
`,
            starter: `#include <fsk32.h>
#include <stdbool.h>

#define BOTAO (1u << 4)

volatile uint32_t ms;
uint32_t toques;

void SysTick_Handler(void) { ms++; }

void EXTI4_IRQHandler(void) {
    EXTI->PR = BOTAO;
    toques++;   // conta cada quique
}

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOBEN;
    GPIOB->PUPDR |= 1u << 8;             // pull-up em PB4
    EXTI->EXTICR[1] = (EXTI->EXTICR[1] & ~0xFu) | 1u;
    EXTI->RTSR |= BOTAO;
    EXTI->FTSR |= BOTAO;
    EXTI->IMR |= BOTAO;
    NVIC_EnableIRQ(EXTI4_IRQn);
    SysTick_Config(SystemCoreClock / 1000);

    while (1) {
        desenha_tela();
    }
}
`,
            solution: `#include <fsk32.h>
#include <stdbool.h>

#define BOTAO (1u << 4)

volatile uint32_t ms;
volatile uint32_t mudou_em;
volatile bool mudou;
uint32_t toques;

void SysTick_Handler(void) { ms++; }

void EXTI4_IRQHandler(void) {
    EXTI->PR = BOTAO;
    mudou_em = ms;
    mudou = true;
}

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOBEN;
    GPIOB->PUPDR |= 1u << 8;             // pull-up em PB4
    EXTI->EXTICR[1] = (EXTI->EXTICR[1] & ~0xFu) | 1u;
    EXTI->RTSR |= BOTAO;
    EXTI->FTSR |= BOTAO;
    EXTI->IMR |= BOTAO;
    NVIC_EnableIRQ(EXTI4_IRQn);
    SysTick_Config(SystemCoreClock / 1000);

    bool apertado = false;
    while (1) {
        if (mudou && ms - mudou_em >= 20) {
            mudou = false;
            bool agora = (GPIOB->IDR & BOTAO) == 0;
            if (agora && !apertado) {
                toques++;
            }
            apertado = agora;
        }
        desenha_tela();
    }
}
`,
            board: {
              durationMs: 1215,
              inputs: [
                {
                  pin: 20,
                  label: "botão",
                  events: [
                    { atMs: 100, level: 0 },
                    { atMs: 102, level: 1 },
                    { atMs: 103, level: 0 },
                    { atMs: 107, level: 1 },
                    { atMs: 108, level: 0 },
                    { atMs: 300, level: 1 },
                    { atMs: 303, level: 0 },
                    { atMs: 305, level: 1 },
                    { atMs: 500, level: 0 },
                    { atMs: 506, level: 1 },
                    { atMs: 700, level: 0 },
                    { atMs: 701, level: 1 },
                    { atMs: 704, level: 0 },
                    { atMs: 744, level: 1 },
                    { atMs: 746, level: 0 },
                    { atMs: 747, level: 1 },
                    { atMs: 900, level: 0 },
                    { atMs: 905, level: 1 },
                    { atMs: 906, level: 0 },
                    { atMs: 1200, level: 1 },
                    { atMs: 1208, level: 0 },
                    { atMs: 1209, level: 1 },
                  ],
                },
              ],
            },
            tests: [
              {
                name: "três apertos, três toques",
                expr: "toques",
                expect: "3",
                hint: "Compare com a onda do pino: há descidas também quando o botão é solto, e um pulso isolado em 500 ms.",
              },
              {
                name: "a tela continua sendo desenhada",
                expr: "telas > 200",
                expect: "1",
                hint: "O laço não pode ficar preso esperando os 20 ms.",
              },
            ],
            hints: [
              "No tratador, troque a contagem por duas anotações: o instante da borda e o aviso de que houve borda.",
              "No laço: se houve borda e já passaram 20 ms desde a última, baixe o aviso e leia o pino.",
              "Guarde o último estado aceito. Só conta quem estava solto e agora está apertado.",
            ],
            explain:
              "Cada borda nova empurra a decisão 20 ms para a frente, então o ruído nunca chega a ser lido. O `mudou = false` vem antes da leitura de propósito: se uma borda chegar no meio, o aviso sobe de novo e nada se perde. A interrupção não decide nada, e por isso pode disparar 22 vezes sem atrapalhar.",
          },
        },
      ],
    },
    {
      id: "pwm-e-adc",
      title: "Do potenciômetro à bomba",
      covers: ["microcontroladores-na-pratica--pwm-e-adc"],
      blocks: [
        {
          k: "texto",
          text: "No PWM o pino liga e desliga tão rápido que o motor só sente a média. Quem alterna é o timer, sem a CPU: ele conta de 0 a `ARR` e mantém o pino em 1 enquanto a contagem está abaixo de `CCR`. A frequência é `clock / ((PSC + 1) × (ARR + 1))`, e o ciclo de trabalho, `CCR / (ARR + 1)`.",
        },
        {
          k: "pense",
          question:
            "Um timer de 84 MHz gera PWM de 20 kHz, acima do que você ouve. Quantos degraus de ajuste sobram? E a 200 kHz?",
          answer:
            "84 MHz / 20 kHz dá 4200 contagens por período, com `PSC` em 0: ajuste de 0,02%. A 200 kHz sobram 420. Frequência e resolução dividem o mesmo clock.",
        },
        {
          k: "texto",
          text: "Do outro lado, o ADC compara a entrada com uma referência, e o erro dela entra em toda leitura. No ESP32 a referência é de 1100 mV no projeto e fica entre 1000 e 1200 mV conforme a peça. Por isso o ESP-IDF tem um driver de calibração, que usa valores gravados na fábrica: `adc_cali_raw_to_voltage` devolve milivolts corrigidos.",
        },
        {
          k: "tabela",
          caption: "TIM3 da FSK32: PWM no pino PA6 (16 MHz de clock)",
          head: ["Registrador", "O que escrever"],
          rows: [
            ["`RCC->APBENR` e `RCC->AHBENR`", "`RCC_APBENR_TIM3EN` e `RCC_AHBENR_GPIOAEN`"],
            ["`GPIOA->MODER`", "Bits 13 e 12 em `10`: o pino sai do timer"],
            ["`TIM3->CCMR1`", "Bits 6 a 4 em `110`: em 1 enquanto a contagem é menor que `CCR1`"],
            ["`TIM3->CCER` e `TIM3->CR1`", "Bit 0 em cada um: liga a saída e a contagem"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "bomba-pelo-potenciometro",
            title: "A bomba segue o botão giratório",
            level: "pratica",
            prompt:
              "Complete o `main`. O potenciômetro é lido por `adc_le()`, que já existe e devolve de 0 a 4095.\n- PWM de 500 Hz em PA6, com pelo menos 1000 degraus de ajuste.\n- O ciclo de trabalho acompanha o potenciômetro: 0 é desligado e 4095 é ligado o tempo todo.\n- Girar o botão muda a bomba na hora, sem reiniciar.",
            setup: `#include <fsk32.h>
uint32_t adc_le(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOBEN;
    RCC->APBENR |= RCC_APBENR_ADC1EN;
    GPIOB->MODER |= 3u << 4;
    ADC1->CR |= 1u;
    ADC1->CHSEL = 2;
    ADC1->CR |= 4u;
    while (!(ADC1->SR & 2u)) { }
    return ADC1->DR;
}
`,
            starter: `#include <fsk32.h>

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN;
    // Falta: clock do TIM3, PA6 no modo do timer, PSC, ARR, CCMR1, CCER e CR1.

    while (1) {
        uint32_t leitura = adc_le();
        (void)leitura;   // Falta: transformar de 0 a 4095 em CCR1.
    }
}
`,
            solution: `#include <fsk32.h>

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN;
    RCC->APBENR |= RCC_APBENR_TIM3EN;

    GPIOA->MODER = (GPIOA->MODER & ~(3u << 12)) | (2u << 12);

    TIM3->PSC = 16 - 1;
    TIM3->ARR = 2000 - 1;
    TIM3->CCMR1 = 6u << 4;
    TIM3->CCER |= 1u;
    TIM3->CR1 |= 1u;

    while (1) {
        uint32_t leitura = adc_le();
        TIM3->CCR1 = leitura * 2000 / 4095;
    }
}
`,
            board: {
              durationMs: 600,
              analog: [
                {
                  channel: 2,
                  label: "potenciômetro",
                  points: [
                    { atMs: 0, volts: 0.66 },
                    { atMs: 299, volts: 0.66 },
                    { atMs: 300, volts: 2.64 },
                    { atMs: 500, volts: 2.64 },
                    { atMs: 501, volts: 3.3 },
                    { atMs: 600, volts: 3.3 },
                  ],
                },
              ],
            },
            tests: [
              {
                name: "a frequência é de 500 Hz",
                expr: "(TIM3->PSC + 1) * (TIM3->ARR + 1)",
                expect: "32000",
                hint: "16 MHz / 500 Hz dá 32000 contagens por período. Confira os dois `- 1`.",
              },
              {
                name: "há 1000 degraus ou mais",
                expr: "TIM3->ARR + 1 >= 1000",
                expect: "1",
                hint: "Os degraus são `ARR + 1`. Deixe o `PSC` menor.",
              },
              {
                name: "a bomba gira conforme o botão, que muda no meio",
                pin: { pin: 6, check: "duty", pct: 44, tolerancePct: 4 },
                hint: "O botão começa em 20% e passa para 80%. O pino precisa estar em função alternativa, e `CCR1` é refeito a cada volta.",
              },
              {
                name: "no fim do curso, ligada o tempo todo",
                pin: { pin: 6, check: "nivel", atMs: 580, level: 1 },
                hint: "Com 4095, `CCR1` precisa passar do último valor da contagem.",
              },
              {
                name: "no fim do curso, `CCR1` cobre o período inteiro",
                expr: "TIM3->CCR1 > TIM3->ARR",
                expect: "1",
                hint: "`leitura * ARR / 4095` para um degrau antes. Use `ARR + 1`.",
              },
            ],
            hints: [
              "Uma contagem de 1 µs facilita: que `PSC` transforma 16 MHz em 1 MHz? E quantos microssegundos há em 500 Hz?",
              "`PSC = 15` e `ARR = 1999`. Depois ligue os bits da tabela, um por linha.",
              "No laço: `TIM3->CCR1 = leitura * 2000 / 4095;`. Multiplique antes de dividir, senão sai sempre 0.",
            ],
            explain:
              "Depois de configurado, o PWM continua sozinho: se a CPU travar, a bomba fica na última velocidade. Isso é ótimo para um LED e péssimo para uma bomba, e volta no desafio final. No chip real falta mais um passo que a placa simulada poupa: escolher em `AFR` qual função alternativa o pino recebe.",
          },
        },
      ],
    },
    {
      id: "dma-e-buffers",
      title: "Encher uma metade, processar a outra",
      covers: ["microcontroladores-na-pratica--dma-e-buffers"],
      blocks: [
        {
          k: "texto",
          text: "Ler o ADC em um laço, o polling, serve para um potenciômetro. Para medir a vibração da bomba a 10 mil amostras por segundo, quem copia é o DMA. Em modo circular ele volta ao começo do buffer sozinho e avisa duas vezes por volta: na metade e no fim.",
        },
        {
          k: "diagrama",
          caption: "Enquanto o DMA escreve em uma metade, a outra é sua.",
          diagram: {
            type: "linha-do-tempo",
            events: [
              { label: "Metade", text: "A 1ª metade está pronta. O DMA escreve na 2ª" },
              { label: "Fim", text: "A 2ª metade está pronta. O DMA volta para a 1ª" },
              { label: "Metade", text: "Prazo: a 2ª já precisa estar processada" },
            ],
          },
        },
        {
          k: "codigo",
          lang: "c",
          title: "Com a HAL do STM32",
          code: `static uint16_t amostras[600];
static uint16_t *volatile pronta;

void HAL_ADC_ConvHalfCpltCallback(ADC_HandleTypeDef *h) { pronta = &amostras[0]; }
void HAL_ADC_ConvCpltCallback(ADC_HandleTypeDef *h)     { pronta = &amostras[300]; }

/* no main: */
HAL_ADC_Start_DMA(&hadc1, (uint32_t *)amostras, 600);`,
          notes: [
            {
              from: 4,
              to: 5,
              text: "As duas funções rodam dentro da interrupção: só dizem qual metade ficou pronta. O laço processa e põe `pronta` de volta em `NULL`.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "prazo-da-metade",
            title: "Quanto tempo você tem?",
            level: "pratica",
            prompt:
              "O ADC varre 3 canais em sequência, a 10 000 varreduras por segundo, e o DMA grava tudo no buffer circular de 600 posições. Depois de cada aviso, em quantos milissegundos a metade pronta precisa ser processada?",
            answer: 10,
            tolerance: 0.1,
            unit: "ms",
            hints: [
              "Cada varredura ocupa 3 posições, uma por canal.",
              "São 30 000 posições por segundo, e o prazo é o tempo de encher 300.",
            ],
            explain:
              "300 posições a 30 000 por segundo dão 10 ms. Passou disso, o DMA começa a escrever em cima do que você ainda lê, sem erro nenhum: aparecem só amostras misturadas. Meça o pior caso da sua função com um pino no analisador e deixe folga. Buffer maior alonga o prazo e atrasa a resposta.",
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O cache que esconde a amostra nova",
          text: "No Cortex-M7 com cache de dados ligado, a CPU pode ler uma cópia velha enquanto o DMA grava na RAM. Antes de ler o que chegou, chame `SCB_InvalidateDCache_by_Addr`; antes de mandar algo para o DMA enviar, `SCB_CleanDCache_by_Addr`. As duas pedem endereço alinhado em 32 bytes. Deixe o tamanho do buffer múltiplo de 32 também, senão a operação atinge a variável vizinha.",
        },
      ],
    },
    {
      id: "o-que-sobrevive",
      title: "O que sobrevive ao desligar",
      covers: ["microcontroladores-na-pratica--armazenamento-nao-volatil"],
      blocks: [
        {
          k: "texto",
          text: "O limite de umidade escolhido pelo cliente vai para a flash. No ESP-IDF, para a NVS: pares de chave e valor, com `nvs_get_u16` para ler e `nvs_set_u16` seguido de `nvs_commit` para gravar. Se a chave nunca foi gravada, a leitura devolve `ESP_ERR_NVS_NOT_FOUND`, e isso é o normal no primeiro boot, não um defeito.",
        },
        {
          k: "texto",
          text: "Duas situações derrubam quem só pensou na gravação. A primeira é a flash vazia, em que todo byte lido vale `0xFF`. A segunda aparece meses depois: a versão 2 do firmware ganhou um campo, e o aparelho do cliente tem dados da versão 1. Guarde a versão do layout junto, comece dos valores padrão e copie por cima só o que aquela versão tinha.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "tres-paginas",
            title: "Três aparelhos, um firmware",
            level: "pratica",
            prompt:
              "O mesmo firmware liga em três aparelhos: um novo, um que tinha a versão 1 e um que já rodou uma versão 3 de teste. Escreva as três linhas que saem.",
            lang: "c",
            code: `#include <stdint.h>
#include <stdio.h>

#define VERSAO 2

typedef struct { uint16_t limite; uint16_t periodo; } Config;

/* Layout: versão, limite, período (o período só existe da versão 2 em diante) */
Config carrega(const uint16_t *flash) {
    Config c = {.limite = 1800, .periodo = 60};
    uint16_t versao = flash[0];
    if (versao == 0xFFFF || versao > VERSAO) {
        return c;
    }
    c.limite = flash[1];
    if (versao >= 2) {
        c.periodo = flash[2];
    }
    return c;
}

int main(void) {
    const uint16_t aparelhos[3][3] = {
        {0xFFFF, 0xFFFF, 0xFFFF},
        {1, 2200, 0xFFFF},
        {3, 900, 15},
    };
    for (int i = 0; i < 3; i++) {
        Config c = carrega(aparelhos[i]);
        printf("%d %d\\n", c.limite, c.periodo);
    }
    return 0;
}`,
            accept: ["1800 60\n2200 60\n1800 60"],
            hints: [
              "`0xFFFF` na versão quer dizer flash apagada. O que a função devolve?",
              "Na versão 1 o limite vem da flash. E o período, que ela não tinha?",
            ],
            explain:
              "O segundo aparelho guardou a escolha do cliente e ganhou o período padrão. O terceiro voltou ao padrão porque o firmware não sabe ler um layout mais novo que ele, e adivinhar seria pior. Falta uma defesa: dado gravado pela metade, quando a energia cai. O tópico de memória flash resolve com CRC e duas cópias.",
          },
        },
      ],
    },
    {
      id: "familias-e-camadas",
      title: "Três famílias, os mesmos periféricos",
      covers: [
        "microcontroladores-na-pratica--niveis-de-abstracao",
        "microcontroladores-na-pratica--familias-e-diferencas",
      ],
      blocks: [
        {
          k: "comparacao",
          left: {
            title: "Registrador, pelos nomes do CMSIS",
            verdict: "neutro",
            text: "Você sabe cada ciclo e cada bit. Só vale para aquela família, e quem lê precisa do manual aberto.",
            code: { lang: "c", code: "GPIOA->BSRR = 1u << 5;" },
          },
          right: {
            title: "HAL do fabricante",
            verdict: "neutro",
            text: "Muda menos entre chips da marca, confere estados e tem espera com prazo. Custa flash e alguns ciclos.",
            code: {
              lang: "c",
              code: "HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_SET);",
            },
          },
        },
        {
          k: "texto",
          text: "A ST ainda oferece a LL, funções finas que quase viram o registrador. ESP-IDF e Pico SDK ficam na altura da HAL. Comece por cima e desça quando houver motivo: um recurso que a biblioteca não expõe, um tempo que ela não cumpre ou um defeito que você precisa enxergar. Ao descer, confira três documentos do chip exato: o datasheet, o manual de referência e a errata, a lista de defeitos conhecidos. A do RP2040, por exemplo, avisa no item E11 que o ADC erra mais perto de 512, 1536, 2560 e 3584, e que não há conserto.",
        },
        {
          k: "tabela",
          caption: "O que pesa na escolha",
          head: ["Família", "Ponto forte", "Conte com isto"],
          rows: [
            [
              "STM32",
              "Muitas linhas, de Cortex-M0 a M7, M33 e M55, com periféricos ricos",
              "Registradores mudam entre linhas: código de F1 não serve em G0",
            ],
            [
              "ESP32",
              "Wi-Fi e Bluetooth no chip, núcleo Xtensa ou RISC-V",
              "O FreeRTOS está sempre por baixo, e o rádio puxa picos de corrente",
            ],
            [
              "RP2040",
              "Dois Cortex-M0+ e o PIO: 8 pequenas máquinas que geram e leem sinais em pinos",
              "Flash em outro chip, sem rádio e com um ADC modesto",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "qual-familia",
            title: "Cada pedido, uma família",
            level: "aquecimento",
            prompt:
              "Ligue cada projeto à escolha mais direta, usando a tabela. Pense no que faltaria nas outras.",
            pairs: [
              {
                left: "Mandar leituras da estufa para um servidor, pela rede sem fio da casa",
                right: "ESP32, com o ESP-IDF",
              },
              {
                left: "Conversar com 4 painéis de LED de protocolo próprio, com pulsos de centenas de nanossegundos",
                right: "RP2040, com programas de PIO",
              },
              {
                left: "Trocar o chip de um produto por outro da marca com mais flash, sem redesenhar o firmware",
                right: "STM32, com o código sobre a HAL",
              },
              {
                left: "Reagir a uma borda em prazo contado em ciclos, no chip da ST que já está na placa",
                right: "STM32, no registrador",
              },
            ],
            hints: [
              "Dois projetos usam a mesma família em níveis diferentes: um quer portabilidade, o outro quer tempo exato.",
              "Quem gera sinal com tempo exato sem ocupar a CPU?",
            ],
            explain:
              "Nenhuma família ganha em tudo. O PIO resolve protocolos estranhos que em outro chip ocupariam a CPU ou um DMA bem armado. O rádio do ESP32 poupa um módulo e cobra em consumo. E a HAL paga o próprio custo no dia em que a peça some do mercado.",
          },
        },
      ],
    },
    {
      id: "quem-vigia",
      title: "Quem vigia o vigia",
      covers: ["microcontroladores-na-pratica--watchdog"],
      blocks: [
        {
          k: "texto",
          text: "O watchdog é um contador que reinicia o chip se ninguém o recarregar a tempo. No irrigador, quem recarregava era a interrupção do timer. O laço parou em um `while` esperando um sensor que nunca respondeu, e as interrupções continuaram entrando. O aviso de vida vinha de quem não estava travado.",
        },
        {
          k: "texto",
          text: "Alimente em um lugar só, e só depois que cada parte importante deu sinal. Com várias tarefas, cada uma liga um bit; quando todos estão ligados, uma delas recarrega e zera os bits.",
        },
        {
          k: "tabela",
          caption: "Três watchdogs que não fazem a mesma coisa",
          head: ["Watchdog", "Clock", "Reclama quando"],
          rows: [
            [
              "IWDG (STM32)",
              "Oscilador próprio, vivo mesmo sem o clock principal",
              "A recarga atrasa. Depois de ligado, o programa não o desliga",
            ],
            [
              "WWDG (STM32)",
              "Barramento APB1",
              "A recarga atrasa ou chega cedo demais: há uma janela",
            ],
            [
              "TWDT (ESP-IDF)",
              "Timer do chip",
              "Uma tarefa inscrita não chama `esp_task_wdt_reset()`. De fábrica, vigia só as tarefas ociosas, em 5 s, e apenas imprime um aviso",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "tarefa-que-espera",
            title: "Parada e sem alarme",
            level: "pratica",
            prompt:
              "Em um ESP32 com a configuração de fábrica, a tarefa que controla a bomba fica bloqueada para sempre, esperando um semáforo que ninguém devolve. As outras tarefas seguem normais. O Task Watchdog não diz nada. O que resolve?",
            options: [
              {
                text: "Inscrevê-la com `esp_task_wdt_add` e ligar o pânico no estouro",
                correct: true,
                feedback:
                  "Inscrita, ela precisa provar que está viva. O pânico troca o aviso na serial por um reset, que é o que um aparelho sem ninguém por perto precisa.",
              },
              {
                text: "Diminuir o prazo do watchdog de 5 s para 1 s na configuração",
                correct: false,
                feedback:
                  "O prazo vale para quem está inscrito. A tarefa ociosa continua rodando em dia, porque a tarefa bloqueada não ocupa a CPU.",
              },
              {
                text: "Aumentar a prioridade da tarefa da bomba, para ela rodar antes",
                correct: false,
                feedback:
                  "Prioridade decide quem usa a CPU entre as tarefas prontas. Uma tarefa bloqueada não está pronta, com prioridade alta ou baixa.",
              },
              {
                text: "Chamar `esp_task_wdt_reset()` em um timer periódico do sistema",
                correct: false,
                feedback:
                  "É o defeito da abertura: um timer que dá sinal de vida por outra pessoa. A função recarrega em nome de quem a chama, e quem precisa provar que vive é a tarefa da bomba.",
              },
            ],
            hints: [
              "Quem o TWDT vigia quando você não mexe em nada?",
              "Uma tarefa bloqueada libera a CPU, e a ociosa roda feliz.",
            ],
            explain:
              "Travar girando e travar esperando são defeitos diferentes. O primeiro deixa a tarefa ociosa sem CPU, e o padrão pega. O segundo só aparece se a tarefa certa estiver inscrita. Além do watchdog, dê prazo a toda espera: `xSemaphoreTake` com tempo limite devolve o controle a você, em vez de reiniciar tudo.",
          },
        },
        {
          k: "texto",
          text: "Reiniciar é metade da saída. Se o sensor continua quebrado, o aparelho trava, reinicia e trava de novo, com a bomba ligada entre um e outro. No boot, leia a causa do reset. Se foi o watchdog, entre em modo seguro: atuador desligado, falha sinalizada e o watchdog ainda alimentado.",
        },
        {
          k: "tabela",
          caption: "IWDG da FSK32, igual em espírito ao do STM32 (relógio de 32 kHz)",
          head: ["Passo", "Escrita"],
          rows: [
            ["Liberar a configuração", "`IWDG->KR = 0x5555`"],
            ["Divisor", "`IWDG->PR`: 0 divide por 4, 1 por 8, 2 por 16, e assim até 6, por 256"],
            ["Contagem", "`IWDG->RLR`, até 4095. Prazo em segundos: `(RLR + 1) × divisor / 32000`"],
            ["Ligar", "`IWDG->KR = 0xCCCC`"],
            ["Alimentar", "`IWDG->KR = 0xAAAA`"],
          ],
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "c",
    id: "irrigador-que-nao-alaga",
    title: "O irrigador que não alaga",
    level: "desafio",
    prompt:
      "Este é o firmware da abertura, com o defeito. `secura_le()` já existe: devolve de 0 (encharcado) a 4095 (seco), espera a amostra seguinte, a cada 100 ms, e trava para sempre se o sensor parar de responder. Conserte:\n- A bomba (PWM em PA6, `ARR` de 999, já configurado) gira na proporção da secura: 4095 é 100%.\n- O watchdog reinicia o chip 300 ms depois da última recarga.\n- Só o laço alimenta o watchdog. O TIM2 continua ligado: é ele que dá o ritmo de 100 ms ao sensor.\n- Se a partida veio do watchdog (`RCC->CSR & RCC_CSR_IWDGRSTF`), entre em modo seguro e fique nele: bomba parada, LED de falha (PA5) aceso e nenhum reset novo.\n- Na partida normal o LED fica apagado.",
    setup: `#include <fsk32.h>
#include <stdbool.h>
#include <stdint.h>
/* Sensor de solo em PB2, com a linha "ocupado" em PB4. */
static uint32_t secura_le(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOBEN;
    RCC->APBENR |= RCC_APBENR_ADC1EN;
    GPIOB->MODER |= 3u << 4;
    do { __WFI(); } while (GPIOB->IDR & (1u << 4));
    ADC1->CR |= 1u;
    ADC1->CHSEL = 2;
    ADC1->CR |= 4u;
    while (!(ADC1->SR & 2u)) { }
    return ADC1->DR;
}
static bool bomba_parada(void) {
    uint32_t modo = (GPIOA->MODER >> 12) & 3u;
    bool pwm = (TIM3->CR1 & 1u) && (TIM3->CCER & 1u) && TIM3->CCR1 > 0;
    return !(modo == 2u && pwm) && !(modo == 1u && (GPIOA->ODR & (1u << 6)));
}
`,
    starter: `#include <fsk32.h>

#define FALHA (1u << 5)   // LED em PA5

void TIM2_IRQHandler(void) {
    TIM2->SR &= ~TIM_SR_UIF;
    IWDG->KR = 0xAAAA;    // a cada 100 ms, aconteça o que acontecer
}

void placa_inicia(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN;
    RCC->APBENR |= RCC_APBENR_TIM2EN | RCC_APBENR_TIM3EN;
    GPIOA->MODER |= (1u << 10) | (2u << 12);   // PA5 saída, PA6 do TIM3

    TIM2->PSC = 15999;    // interrupção a cada 100 ms: dá o ritmo ao sensor
    TIM2->ARR = 99;
    TIM2->DIER = TIM_DIER_UIE;
    NVIC_EnableIRQ(TIM2_IRQn);
    TIM2->CR1 = TIM_CR1_CEN;

    TIM3->PSC = 15;       // PWM de 1 kHz
    TIM3->ARR = 999;
    TIM3->CCMR1 = 6u << 4;
    TIM3->CCER = 1u;
    TIM3->CR1 = TIM_CR1_CEN;
}

void watchdog_inicia(void) {
    IWDG->KR = 0x5555;
    IWDG->PR = 6;
    IWDG->RLR = 4095;
    IWDG->KR = 0xCCCC;
}

int main(void) {
    placa_inicia();
    watchdog_inicia();

    while (1) {
        secura_le();
        TIM3->CCR1 = 500;
    }
}
`,
    solution: `#include <fsk32.h>

#define FALHA (1u << 5)   // LED em PA5

void TIM2_IRQHandler(void) {
    TIM2->SR &= ~TIM_SR_UIF;
}

void placa_inicia(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN;
    RCC->APBENR |= RCC_APBENR_TIM2EN | RCC_APBENR_TIM3EN;
    GPIOA->MODER |= (1u << 10) | (2u << 12);   // PA5 saída, PA6 do TIM3

    TIM2->PSC = 15999;    // interrupção a cada 100 ms: dá o ritmo ao sensor
    TIM2->ARR = 99;
    TIM2->DIER = TIM_DIER_UIE;
    NVIC_EnableIRQ(TIM2_IRQn);
    TIM2->CR1 = TIM_CR1_CEN;

    TIM3->PSC = 15;       // PWM de 1 kHz
    TIM3->ARR = 999;
    TIM3->CCMR1 = 6u << 4;
    TIM3->CCER = 1u;
    TIM3->CR1 = TIM_CR1_CEN;
}

void watchdog_inicia(void) {
    IWDG->KR = 0x5555;
    IWDG->PR = 1;         // 32 kHz / 8: 4 contagens por milissegundo
    IWDG->RLR = 1200 - 1;
    IWDG->KR = 0xCCCC;
}

int main(void) {
    placa_inicia();
    watchdog_inicia();

    if (RCC->CSR & RCC_CSR_IWDGRSTF) {
        TIM3->CCR1 = 0;
        GPIOA->BSRR = FALHA;
        while (1) {
            IWDG->KR = 0xAAAA;
            __WFI();
        }
    }

    while (1) {
        TIM3->CCR1 = secura_le() * 1000 / 4095;
        IWDG->KR = 0xAAAA;
    }
}
`,
    board: {
      durationMs: 1300,
      inputs: [
        {
          pin: 20,
          label: "sensor sem resposta",
          events: [
            { atMs: 0, level: 0 },
            { atMs: 650, level: 1 },
          ],
        },
      ],
      analog: [
        {
          channel: 2,
          label: "secura",
          points: [
            { atMs: 0, volts: 0.99 },
            { atMs: 249, volts: 0.99 },
            { atMs: 250, volts: 2.64 },
            { atMs: 1300, volts: 2.64 },
          ],
        },
      ],
    },
    tests: [
      {
        name: "a bomba acompanha a secura",
        pin: { pin: 6, check: "duty", pct: 67, tolerancePct: 3 },
        hint: "A secura começa em 30% e passa para 80%. `CCR1` vai de 0 a 1000 e é refeito a cada volta.",
      },
      {
        name: "sem falha, o LED fica apagado",
        pin: { pin: 5, check: "nivel", atMs: 640, level: 0 },
        hint: "Se ele acendeu antes da hora, o watchdog reiniciou um laço que estava bem. Quem o alimenta? E o TIM2 continua ligado?",
      },
      {
        name: "o watchdog não reinicia antes de 300 ms",
        pin: { pin: 5, check: "nivel", atMs: 850, level: 0 },
        hint: "A última recarga é em 600 ms. Refaça a conta do prazo.",
      },
      {
        name: "300 ms depois da última recarga, o aviso de falha está aceso",
        pin: { pin: 5, check: "nivel", atMs: 950, level: 1 },
        hint: "O sensor para em 650 ms. Alguém ainda está alimentando o watchdog, ou o prazo ficou longo.",
      },
      {
        name: "o modo seguro não reinicia de novo",
        pin: { pin: 5, check: "bordas", count: 1 },
        hint: "O watchdog continua ligado no modo seguro, e lá também precisa ser alimentado.",
      },
      {
        name: "no modo seguro a bomba está parada",
        expr: "bomba_parada()",
        expect: "1",
        hint: "Olhe `CCR1` depois do reset. Quem chama `secura_le()` no modo seguro trava outra vez.",
      },
    ],
    hints: [
      "Comece tirando a recarga do tratador do TIM2. Depois faça a conta do prazo: com divisor 8 são 4 contagens por milissegundo.",
      "300 ms com divisor 8 são 1200 contagens: `PR = 1` e `RLR = 1199`. No laço, `CCR1 = secura_le() * 1000 / 4095` e, em seguida, a recarga.",
      "Antes do laço, teste `RCC->CSR & RCC_CSR_IWDGRSTF`. Dentro do `if`: `CCR1 = 0`, LED aceso e um `while (1)` que só alimenta o watchdog.",
    ],
    explain:
      "Quando o sensor trava, o PWM continua por mais 300 ms no máximo, e depois a bomba para e o LED conta o que houve. No STM32 real o oscilador do IWDG varia bastante de uma peça para outra: calcule o prazo com a frequência mínima e a máxima do datasheet e deixe folga dos dois lados. O passo seguinte é dar prazo a `secura_le()`, para que um sensor morto vire um erro tratado, e o watchdog fique para o que você não previu.",
  },
  recap: [
    "Versão do SDK, configuração e comando de build ficam no repositório.",
    "A interrupção anota o instante; o laço decide quando o pino fica quieto.",
    "Frequência e resolução do PWM dividem o mesmo clock, e o PWM continua mesmo com a CPU travada.",
    "No DMA circular, o prazo é o tempo de encher metade do buffer.",
    "Dado salvo tem versão, e a leitura começa pelos valores padrão.",
    "Quem alimenta o watchdog é o trabalho feito. No boot, a causa do reset decide se o atuador volta a ligar.",
  ],
};
