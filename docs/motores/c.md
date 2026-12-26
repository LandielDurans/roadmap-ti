# Motor C: manual de quem escreve aula

O motor executa C11 dentro do navegador e, quando o exercício pede, simula uma placa com pinos, temporizadores, serial e conversor analógico. Código em `src/engines/c/`; contrato em `src/application/practice/runner.ts`; formato do exercício em `src/domain/lesson.ts`.

- [O que ele garante](#o-que-ele-garante)
- [Dois modos](#dois-modos)
- [Testes](#testes)
- [Placa FSK32: manual de referência](#placa-fsk32-manual-de-referência)
- [Funções no estilo Arduino](#funções-no-estilo-arduino)
- [Três exercícios prontos](#três-exercícios-prontos)
- [O que não é simulado](#o-que-não-é-simulado)
- [Onde ele difere do gcc](#onde-ele-difere-do-gcc)
- [Como conferir](#como-conferir)

## O que ele garante

- **Aritmética igual à do `gcc`:** promoção para `int`, conversões entre com e sem sinal, deslocamento, divisão de negativo, `float` e `double`, `struct` com preenchimento, campos de bits.
- **Comportamento indefinido para o programa, na linha certa, com explicação em português:** estouro de inteiro com sinal, deslocamento inválido, divisão por zero, acesso fora do vetor, ponteiro nulo ou desalinhado, uso depois do `free`, `free` duas vezes, variável sem valor inicial, `return` que falta, duas alterações da mesma variável na mesma expressão, texto literal alterado, `memcpy` com sobreposição.
- **O que ele não conhece vira `nao-suportado`,** dizendo o quê. Isso nunca conta como erro da pessoa. Se um exercício seu cair nisso, mude o exercício.
- **Tempo virtual.** `delay(500)` não faz ninguém esperar: 60 segundos de LED piscando simulam em menos de 1 segundo.

Laço que não muda nada é reconhecido na hora. Os outros param no limite de passos, com mensagem, e a página continua respondendo enquanto isso.

A mensagem original (`error: …`, `runtime error: …`) acompanha a explicação, para a pessoa aprender a ler a do compilador.

## Dois modos

| | Só linguagem | Com placa |
|---|---|---|
| Quando | nenhum dos casos ao lado | há `board` no exercício, ou o código inclui `<fsk32.h>` ou `<Arduino.h>`, ou tem `setup` e `loop` sem `main` |
| `int` | 32 bits | 32 bits |
| `long`, `size_t`, ponteiro | 64 bits, como no Linux de 64 bits | 32 bits, como num Cortex-M |
| Entrada | `scanf`, `getchar`, `fgets` leem `stdin` | `Serial` ou `USART1` leem `board.uartRx` |
| Fim | quando `main` termina, ou no limite de passos (perto de 10 milhões de voltas de um laço simples) | sempre em `board.durationMs` |
| Laço infinito | erro didático de laço que não termina | normal: a simulação acaba no fim do tempo |

`char` tem sinal e os bytes vão do menos para o mais significativo nos dois modos.

Sem `board`, uma placa pedida pelo próprio código roda 2000 ms.

## Testes

Cada teste usa **um** entre `expr`, `stdout` e `pin`. Com um teste de cada tipo no mesmo exercício, a placa é simulada uma vez só.

### `expr`

Avaliada depois do código da pessoa, com acesso a tudo o que ele declara, inclusive `static`.

- **Sem placa, ou com placa mas sem `main` e sem `setup`/`loop`:** cada teste começa com o programa zerado, e `main` não roda. Serve para testar funções.
- **Com placa e programa:** a expressão é avaliada no fim da simulação. Serve para ler contadores e registradores.

| Tipo do resultado | Vira texto como |
|---|---|
| inteiros, `bool`, `char`, `enum` | número decimal (`char` também: `'A'` é `65`) |
| `float`, `double` | `%g` (`0.1 + 0.2` é `0.3`) |
| `char *` | o texto |
| ponteiro nulo | `(nil)` |
| `void` | texto vazio |

Para mais de um passo, use o bloco `({ … })`: o valor é o da última expressão.

```c
({ int v[3] = {5, 1, 4}; ordena(v, 3); v[0] * 100 + v[1] * 10 + v[2]; })
```

`heap_em_uso()` devolve quantos bytes de `malloc` ainda não voltaram. Só existe dentro dos testes.

```c
({ Fila *f = fila_cria(8); fila_destroi(f); heap_em_uso(); })
```

### `stdout`

Compara a saída inteira, sem contar espaço no fim da linha nem linha vazia no fim. `stdin` do teste alimenta o programa. Na placa, a saída é o que saiu pela serial, por `Serial.print` ou por `printf`.

`main` que devolve algo diferente de 0 é erro de execução.

### `pin`

Mede a onda de um pino e responde com números ("PA5 fica 50 ms em 1 e 500 ms em 0").

| Medida | Passa quando |
|---|---|
| `alterna` | todo trecho entre duas trocas dura `halfPeriodMs`, com a folga, e o pino não para antes do fim |
| `nivel` | o pino está em `level` no instante `atMs` |
| `bordas` | o pino subiu de 0 para 1 exatamente `count` vezes |
| `duty` | a fração do tempo em 1, entre a primeira e a última subida, bate com `pct` |

O número do pino é `porta × 16 + bit`: PA5 é 5, PB0 é 16, PC13 é 45. No estilo Arduino é o próprio número.

Regras que evitam teste injusto:

- `durationMs` de pelo menos 4 meios períodos em `alterna`, e até 10 000 ms no geral.
- Folga de 1% com temporizador ou `millis`, 2% com `delay` e 5% ou mais com laço de espera feito à mão.
- Em `nivel`, escolha instantes longe das trocas: quem filtra o botão em 20 ms e quem filtra em 30 ms têm de passar.
- Nunca peça "exatamente em 0 ms": configurar a placa leva alguns microssegundos.

### `setup`

Código escondido, que vem antes do código da pessoa e não desloca o número das linhas dela. Bom para `typedef`, protótipo e dados. Erro de compilação ali avisa que é do exercício.

## Placa FSK32: manual de referência

A FSK32 não existe. Ela foi desenhada para esta plataforma, no estilo de um STM32 com núcleo Cortex-M, porque ler um mapa de registradores também é exercício. Mostre à pessoa só as tabelas que o exercício usa.

`#include <fsk32.h>` traz os periféricos (`GPIOA->ODR`), os nomes dos bits (`RCC_AHBENR_GPIOAEN`) e as funções do núcleo.

### Relógio e memória

- CPU a 16 MHz, sem PLL: `SystemCoreClock` vale 16000000. Um milissegundo são 16000 ciclos.
- 64 KB de pilha. Estouro de pilha é explicado.
- Cada operação simples custa cerca de 2 ciclos. Laço de espera calibrado à mão dá um tempo da ordem do real, e não igual ao de um chip.

| Endereço | Periférico | Clock |
|---|---|---|
| `0x40000000` | TIM2 | `RCC->APBENR` bit 0 |
| `0x40000400` | TIM3 | `RCC->APBENR` bit 1 |
| `0x40003000` | IWDG | sempre ligado |
| `0x40010400` | EXTI | sempre ligado |
| `0x40012400` | ADC1 | `RCC->APBENR` bit 3 |
| `0x40013800` | USART1 | `RCC->APBENR` bit 2 |
| `0x40021000` | RCC | sempre ligado |
| `0x48000000` | GPIOA | `RCC->AHBENR` bit 0 |
| `0x48000400` | GPIOB | `RCC->AHBENR` bit 1 |
| `0x48000800` | GPIOC | `RCC->AHBENR` bit 2 |
| `0xE000E010` | SysTick | sempre ligado |
| `0xE000E100` | NVIC | sempre ligado |

**Periférico sem clock ignora toda escrita e devolve 0 na leitura**, como no chip real. O teste que falhar por isso diz qual clock faltou e em que linha.

Endereço fora desta tabela é falha de barramento. Todos os registradores têm 32 bits; bit não descrito é reservado.

### RCC: clock e causa da partida

| Deslocamento | Registrador | Bits |
|---|---|---|
| `0x00` | `AHBENR` | 0 `GPIOAEN`, 1 `GPIOBEN`, 2 `GPIOCEN` |
| `0x04` | `APBENR` | 0 `TIM2EN`, 1 `TIM3EN`, 2 `USART1EN`, 3 `ADC1EN` |
| `0x08` | `CSR` | 0 `PORRSTF` (ligou a energia), 1 `IWDGRSTF` (cão de guarda), 2 `SFTRSTF` (reset por software), 7 `RMVF` (escreva 1 para apagar os três) |

### GPIO: portas A, B e C

| Deslocamento | Registrador | Uso |
|---|---|---|
| `0x00` | `MODER` | 2 bits por pino: `00` entrada, `01` saída, `10` função alternativa, `11` analógico. Começa em 0 |
| `0x04` | `OTYPER` | 1 bit por pino: 0 empurra e puxa, 1 dreno aberto |
| `0x08` | `OSPEEDR` | aceito, sem efeito |
| `0x0C` | `PUPDR` | 2 bits por pino: `00` nada, `01` pull-up, `10` pull-down |
| `0x10` | `IDR` | nível de cada pino, só leitura |
| `0x14` | `ODR` | saída de cada pino |
| `0x18` | `BSRR` | bits 0 a 15 ligam o pino; bits 16 a 31 desligam. Escrever 0 não muda nada |
| `0x28` | `BRR` | bits 0 a 15 desligam o pino |

Pino em função alternativa sai direto do periférico, sem registrador de escolha: TIM2 canais 1 a 4 em PA0 a PA3, TIM3 canais 1 a 4 em PA6, PA7, PB0 e PB1, transmissão do USART1 em PA9.

### TIM2 e TIM3: temporizadores de 32 bits

| Deslocamento | Registrador | Bits |
|---|---|---|
| `0x00` | `CR1` | 0 `CEN` liga a contagem, 3 `OPM` para na primeira volta, 7 `ARPE` aceito |
| `0x0C` | `DIER` | 0 `UIE`, 1 a 4 `CC1IE` a `CC4IE`: pedidos de interrupção |
| `0x10` | `SR` | 0 `UIF`, 1 a 4 `CC1IF` a `CC4IF`. Apaga escrevendo 0 no bit |
| `0x14` | `EGR` | 0 `UG`: zera a contagem e liga `UIF` |
| `0x18` | `CCMR1` | 4 a 6 `OC1M`, 12 a 14 `OC2M`: modo do canal |
| `0x1C` | `CCMR2` | 4 a 6 `OC3M`, 12 a 14 `OC4M` |
| `0x20` | `CCER` | 0, 4, 8, 12 `CCxE` liga a saída; 1, 5, 9, 13 `CCxP` inverte |
| `0x24` | `CNT` | contagem atual |
| `0x28` | `PSC` | divide o clock por `PSC + 1` (16 bits) |
| `0x2C` | `ARR` | a contagem vai de 0 a `ARR` e volta |
| `0x34` a `0x40` | `CCR1` a `CCR4` | ponto de comparação de cada canal |

- Período em segundos: `(PSC + 1) × (ARR + 1) / 16000000`.
- Modos do canal: `110` PWM 1 (em 1 enquanto `CNT < CCRx`), `111` PWM 2 (o contrário), `011` troca o pino a cada comparação, `100` e `101` forçam 0 e 1.
- `PSC`, `ARR` e `CCRx` valem na hora. No STM32 `PSC` só vale na próxima volta, a não ser que se escreva `UG`: ensine a escrever `UG`, que funciona nos dois.

### USART1: serial

| Deslocamento | Registrador | Bits |
|---|---|---|
| `0x00` | `SR` | 3 `ORE` (byte perdido), 5 `RXNE` (chegou), 6 `TC` (terminou de sair), 7 `TXE` (pode escrever) |
| `0x04` | `DR` | escrever transmite; ler recebe e apaga `RXNE` e `ORE` |
| `0x08` | `BRR` | clock dividido pela taxa: 16000000 / 115200 = 139 |
| `0x0C` | `CR1` | 2 `RE`, 3 `TE`, 5 `RXNEIE`, 6 `TCIE`, 7 `TXEIE`, 13 `UE` |

- 8 bits, sem paridade, 1 bit de parada. A onda sai no PA9, que precisa estar em função alternativa.
- O terminal mostra `?` quando a taxa fica a mais de 3% de um valor padrão.
- Quem escreve em `DR` sem esperar `TXE` perde bytes. Quem demora a ler perde na chegada e vê `ORE`.

### ADC1: conversor de 12 bits

| Deslocamento | Registrador | Bits |
|---|---|---|
| `0x00` | `SR` | 1 `EOC` (terminou). Ler `DR` apaga |
| `0x04` | `CR` | 0 `ADEN` liga, 2 `START` começa uma conversão, 5 `EOCIE` pede interrupção |
| `0x08` | `CHSEL` | número do canal, de 0 a 7 |
| `0x0C` | `SMPR` | 0 a 7: tempo de amostra maior |
| `0x10` | `DR` | resultado, de 0 a 4095 |

Canal N é o pino PBN, que precisa estar em modo analógico, senão a leitura é 0. Referência de 3,3 V: `DR = tensão / 3,3 × 4095`. Tensões do exercício vêm de `board.analog`, com variação em linha reta entre os pontos.

### EXTI: interrupção por pino

| Deslocamento | Registrador | Uso |
|---|---|---|
| `0x00` | `IMR` | 1 no bit N deixa a linha N pedir interrupção |
| `0x04` | `RTSR` | dispara na subida |
| `0x08` | `FTSR` | dispara na descida |
| `0x0C` | `PR` | pedido pendente. **Apaga escrevendo 1** |
| `0x10` a `0x1C` | `EXTICR[0]` a `EXTICR[3]` | 4 bits por linha: porta A = 0, B = 1, C = 2. Linhas 0 a 3 no primeiro, 4 a 7 no segundo, e assim por diante |

### IWDG: cão de guarda

| Deslocamento | Registrador | Uso |
|---|---|---|
| `0x00` | `KR` | `0x5555` libera `PR` e `RLR`, `0xCCCC` liga, `0xAAAA` alimenta |
| `0x04` | `PR` | divide 32 kHz por 4, 8, 16, 32, 64, 128 ou 256 (valores 0 a 6) |
| `0x08` | `RLR` | contagem de 0 a 4095 |
| `0x0C` | `SR` | sempre 0 |

Tempo até o reset: `(RLR + 1) × divisor / 32000` segundos. O programa recomeça do início, com `IWDGRSTF` ligado em `RCC->CSR`.

### Núcleo: SysTick, NVIC e interrupções

`SysTick->CTRL` (bit 0 liga, 1 pede interrupção, 2 usa o clock da CPU, 16 passou por zero), `LOAD` (24 bits) e `VAL` (qualquer escrita zera). `SysTick_Config(n)` faz tudo.

Funções: `NVIC_EnableIRQ`, `NVIC_DisableIRQ`, `NVIC_SetPriority` (0 a 15; o menor número atende primeiro e interrompe um tratador de número maior), `NVIC_ClearPendingIRQ`, `NVIC_SystemReset`, `__disable_irq`, `__enable_irq`, `__get_PRIMASK`, `__set_PRIMASK`, `__WFI`, `__NOP`, `__DSB`, `__ISB`, `__DMB`.

O tratador é uma função `void` com o nome exato: `SysTick_Handler`, `EXTI0_IRQHandler` a `EXTI4_IRQHandler`, `EXTI9_5_IRQHandler`, `EXTI15_10_IRQHandler`, `TIM2_IRQHandler`, `TIM3_IRQHandler`, `USART1_IRQHandler`, `ADC1_IRQHandler`. O número de cada uma é `TIM2_IRQn` e assim por diante.

Erros que a placa reconhece e explica: tratador com nome errado, bandeira que ninguém apaga, interrupção mais rápida que o atendimento, `delay` dentro da interrupção, espera em variável que não é `volatile`, `Serial` antes do `begin`.

### Entradas do exercício

`board.inputs` dá o nível de um pino ao longo do tempo. Antes do primeiro evento vale o pull configurado; sem pull, o contrário do primeiro nível. Botão para o GND com pull-up: o primeiro evento é `level: 0`.

`board.uartRx` entrega bytes a partir de `atMs`, um a cada 10 tempos de bit.

## Funções no estilo Arduino

Pinos 0 a 47, `LED_BUILTIN` no 13, `A0` a `A7` nos pinos 16 a 23. `int` tem 32 bits, como no ESP32 e nas placas ARM, e **não** 16 bits como no Uno: diga isso quando o exercício falar de estouro.

`pinMode`, `digitalWrite`, `digitalRead`, `analogRead` (10 bits; `analogReadResolution` muda), `analogWrite` (500 Hz, 0 a 255), `tone`, `noTone`, `delay`, `delayMicroseconds`, `millis`, `micros`, `pulseIn`, `attachInterrupt`, `detachInterrupt`, `noInterrupts`, `interrupts`, `shiftOut`, `shiftIn`, `map`, `constrain`, `min`, `max`, `random`, `randomSeed`, `bitRead` e parentes, `itoa`, `dtostrf`, `isDigit` e parentes.

`Serial`: `begin`, `end`, `print`, `println`, `printf`, `write`, `flush`, `available`, `read`, `peek`, `parseInt`, `readBytes`, `readBytesUntil`, `setTimeout`. `println` termina a linha só com `\n`.

Função chamada antes de ser escrita vale, como na IDE. O resto é C: classe, `String`, referência, sobrecarga e `for (int x : v)` respondem `nao-suportado` com o equivalente em C.

Registradores e funções Arduino convivem no mesmo programa: inclua os dois cabeçalhos.

## Três exercícios prontos

### 1. Só linguagem

Cada teste mira um erro comum: deslocar errado, deixar o lixo entrar, esquecer o sinal.

```ts
{
  kind: "codigo",
  runtime: "c",
  id: "junta-12-bits",
  level: "pratica",
  title: "Junte os dois bytes do sensor",
  prompt:
    "O sensor de temperatura entrega a leitura em dois bytes. São 12 bits em complemento de dois, alinhados à esquerda: `msb` traz os 8 bits altos e os 4 bits altos de `lsb` trazem o resto. Os 4 bits baixos de `lsb` são sempre lixo. Escreva `int16_t junta12(uint8_t msb, uint8_t lsb)`, que devolve a leitura com sinal, de -2048 a 2047.",
  starter: `#include <stdint.h>

int16_t junta12(uint8_t msb, uint8_t lsb) {
    // msb: bits 11 a 4. lsb: bits 3 a 0, na metade de cima.
    return (msb << 8) | lsb;
}
`,
  solution: `#include <stdint.h>

int16_t junta12(uint8_t msb, uint8_t lsb) {
    uint16_t cru = (uint16_t)((msb << 4) | (lsb >> 4));
    if (cru & 0x800u) {
        cru |= 0xF000u;
    }
    return (int16_t)cru;
}
`,
  tests: [
    {
      name: "0x19 e 0x00 dão 400 (25 °C)",
      expr: "junta12(0x19, 0x00)",
      expect: "400",
      hint: "O número tem 12 bits, e não 16: quanto falta deslocar?",
    },
    {
      name: "os 4 bits baixos de lsb não entram na conta",
      expr: "junta12(0x19, 0x0F)",
      expect: "400",
    },
    {
      name: "0xFF e 0xF0 dão -1",
      expr: "junta12(0xFF, 0xF0)",
      expect: "-1",
      hint: "O bit 11 é o sinal. Num `int16_t` ele precisa ser copiado para os bits 12 a 15.",
    },
    { name: "o menor valor é -2048", expr: "junta12(0x80, 0x00)", expect: "-2048" },
    { name: "o maior valor é 2047", expr: "junta12(0x7F, 0xF0)", expect: "2047" },
  ],
  hints: [
    "Monte primeiro o valor de 12 bits sem sinal: `msb` sobe 4 posições e `lsb` desce 4.",
    "Se o bit 11 estiver ligado, o número é negativo: ligue também os bits 12 a 15.",
  ],
  explain:
    "Um `int16_t` só reconhece o sinal no bit 15. Copiar o bit 11 para cima é a extensão de sinal, e quase todo sensor I2C de 12 ou 14 bits precisa dela. Sem isso, a temperatura abaixo de zero aparece como um número perto de 4096.",
}
```

### 2. Estilo Arduino

O ponto de partida é o código que todo mundo escreve primeiro. Ele funciona na mesa e falha com a trepidação que o exercício injeta.

```ts
{
  kind: "codigo",
  runtime: "c",
  id: "botao-alterna-led",
  level: "desafio",
  title: "Um aperto, uma troca",
  prompt:
    "Um botão liga o pino 2 ao GND, e o LED está no pino 13. Cada aperto deve trocar o estado do LED, que começa apagado. O contato trepida por até 8 ms ao apertar e ao soltar, e um ruído de menos de 20 ms não é aperto. Use `INPUT_PULLUP`, trate a trepidação com `millis()` e não use `delay`.",
  starter: `const uint8_t BOTAO = 2;
const uint8_t LED = 13;

int anterior = HIGH;

void setup() {
    pinMode(BOTAO, INPUT_PULLUP);
    pinMode(LED, OUTPUT);
}

void loop() {
    int leitura = digitalRead(BOTAO);
    // Troca a cada descida: conta também as trepidações.
    if (leitura == LOW && anterior == HIGH) {
        digitalWrite(LED, !digitalRead(LED));
    }
    anterior = leitura;
}
`,
  solution: `const uint8_t BOTAO = 2;
const uint8_t LED = 13;
const uint32_t ESTAVEL_MS = 20;

int leituraAnterior = HIGH;
int estado = HIGH;
uint32_t mudouEm = 0;

void setup() {
    pinMode(BOTAO, INPUT_PULLUP);
    pinMode(LED, OUTPUT);
}

void loop() {
    int leitura = digitalRead(BOTAO);
    if (leitura != leituraAnterior) {
        leituraAnterior = leitura;
        mudouEm = millis();
    }
    if (leitura != estado && millis() - mudouEm >= ESTAVEL_MS) {
        estado = leitura;
        if (estado == LOW) {
            digitalWrite(LED, !digitalRead(LED));
        }
    }
}
`,
  board: {
    durationMs: 1500,
    inputs: [
      {
        pin: 2,
        label: "botão",
        events: [
          { atMs: 200, level: 0 },
          { atMs: 202, level: 1 },
          { atMs: 203, level: 0 },
          { atMs: 206, level: 1 },
          { atMs: 208, level: 0 },
          { atMs: 400, level: 1 },
          { atMs: 403, level: 0 },
          { atMs: 405, level: 1 },
          { atMs: 700, level: 0 },
          { atMs: 706, level: 1 },
          { atMs: 1000, level: 0 },
          { atMs: 1004, level: 1 },
          { atMs: 1005, level: 0 },
          { atMs: 1200, level: 1 },
        ],
      },
    ],
  },
  tests: [
    {
      name: "o primeiro aperto acende",
      pin: { pin: 13, check: "nivel", atMs: 300, level: 1 },
      hint: "Compare a onda do botão com a do LED: quantas descidas há em 200 ms?",
    },
    {
      name: "soltar não muda nada",
      pin: { pin: 13, check: "nivel", atMs: 600, level: 1 },
    },
    {
      name: "o ruído de 6 ms é ignorado",
      pin: { pin: 13, check: "nivel", atMs: 900, level: 1 },
      hint: "Só vale a leitura que ficou igual por 20 ms seguidos.",
    },
    {
      name: "o segundo aperto apaga",
      pin: { pin: 13, check: "nivel", atMs: 1400, level: 0 },
    },
    {
      name: "o LED acende uma vez só",
      pin: { pin: 13, check: "bordas", count: 1 },
    },
  ],
  hints: [
    "Guarde duas coisas: a última leitura e o instante em que ela mudou.",
    "Quando a leitura muda, só anote o instante. Quando ela está parada há 20 ms e é diferente do estado aceito, aceite.",
    "A troca do LED fica dentro do `if` que aceita o estado novo, e só quando ele é `LOW`.",
  ],
  explain:
    "O filtro só acredita no botão depois de 20 ms sem mudança, então cada aperto vira um único evento. `millis() - mudouEm` continua certo mesmo quando o contador dá a volta, porque a conta é feita em 32 bits sem sinal. E o `loop` segue livre para outras tarefas, o que um `delay(20)` impediria.",
}
```

### 3. Registrador

O enunciado diz o periférico e manda ler o mapa. O teste mede a onda, e não o caminho: qualquer combinação certa de `PSC` e `ARR` passa.

```ts
{
  kind: "codigo",
  runtime: "c",
  id: "tim3-pisca-pc13",
  level: "desafio",
  title: "LED a 5 Hz com o TIM3",
  prompt:
    "O LED da placa está no pino PC13. Faça-o piscar a 5 Hz (100 ms aceso, 100 ms apagado) usando a interrupção de atualização do TIM3, sem laço de espera. O clock é de 16 MHz, e o mapa de registradores está no manual da FSK32. O `main` fica livre: só configura e entra em `while (1) { __WFI(); }`.",
  starter: `#include <fsk32.h>

void TIM3_IRQHandler(void) {
    // Falta trocar o PC13 e apagar a bandeira.
}

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOCEN;
    // Falta: PC13 como saída, clock do TIM3, PSC, ARR, DIER, NVIC e CR1.

    while (1) {
        __WFI();
    }
}
`,
  solution: `#include <fsk32.h>

void TIM3_IRQHandler(void) {
    TIM3->SR &= ~TIM_SR_UIF;
    GPIOC->ODR ^= 1u << 13;
}

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOCEN;
    RCC->APBENR |= RCC_APBENR_TIM3EN;

    GPIOC->MODER = (GPIOC->MODER & ~(3u << 26)) | (1u << 26);

    TIM3->PSC = 16000 - 1;
    TIM3->ARR = 100 - 1;
    TIM3->DIER = TIM_DIER_UIE;
    NVIC_EnableIRQ(TIM3_IRQn);
    TIM3->CR1 = TIM_CR1_CEN;

    while (1) {
        __WFI();
    }
}
`,
  board: { durationMs: 2000 },
  tests: [
    {
      name: "PC13 troca a cada 100 ms",
      pin: { pin: 45, check: "alterna", halfPeriodMs: 100, tolerancePct: 1 },
      hint: "O período é (PSC + 1) × (ARR + 1) / 16 MHz. Confira os dois `- 1`.",
    },
    {
      name: "só o bit 13 da porta C muda",
      expr: "GPIOC->ODR & ~(1u << 13)",
      expect: "0",
    },
  ],
  hints: [
    "Ligue os dois clocks antes de tudo: sem `RCC`, a escrita no periférico é ignorada.",
    "`PSC = 15999` faz o contador andar uma vez por milissegundo. Quantas contagens cabem em 100 ms?",
    "No tratador, apague `UIF` com `TIM3->SR &= ~TIM_SR_UIF;` e troque o pino com `GPIOC->ODR ^= 1u << 13;`.",
  ],
  explain:
    "PSC e ARR contam a partir de zero, por isso o `- 1`. O período não depende de quanto o `main` trabalha, e entre uma interrupção e outra `__WFI` deixa a CPU parada. No STM32 a sequência é a mesma: clock, pino, período, `UIE`, NVIC e, por último, `CEN`.",
}
```

## O que não é simulado

Tudo aqui responde `nao-suportado`, com a explicação.

- **Linguagem:** `long double`, números complexos, `wchar_t`, `setjmp`, assembly (`__asm__("nop")` é aceito), VLA com mais de uma dimensão, campo de bits com mais de 32 bits, parâmetros no estilo K&R, `auto` com tipo deduzido, `_Thread_local`.
- **Biblioteca:** arquivos, data e hora, threads, sinais, `div`, `atexit`, `ungetc`, `%n` e `%a`.
- **Vários arquivos:** o editor tem um só. Para ensinar `.h` e `.c`, mostre os dois em blocos de código e ponha o cabeçalho em `setup`.
- **Placa:** I2C, SPI e DMA por hardware, captura de entrada, contagem para baixo, os modos `001` e `010` dos canais do temporizador, modos de baixo consumo, prioridade com subgrupo. Protocolo feito à mão, pino a pino, funciona.
- **Mundo real:** otimização do compilador, tempo exato por instrução, cache, ruído elétrico.

Função dentro de função, que é uma extensão do `gcc`, dá erro de compilação de propósito: quase sempre é uma chave esquecida.

## Onde ele difere do gcc

- `bool`, `true` e `false` valem sem `<stdbool.h>`, como no C23, que é o padrão do `gcc` atual. Com `-std=c11` o `gcc` recusa.
- Variável local lida antes de receber valor é erro sempre. O `gcc` às vezes só avisa.
- Interrupção entra entre instruções, nunca no meio de uma. Leitura de 64 bits partida ao meio por uma interrupção não acontece aqui.
- O conjunto dos argumentos é avaliado da direita para a esquerda, como o `gcc` faz no x86. Exercício nenhum deve depender disso.
- Avisos do compilador (`-Wall`) saem em `warnings`, um campo que o contrato `RunResult` ainda não tem.

## Como conferir

```bash
# 225 programas compilados com gcc -std=c11 -fsanitize=address,undefined e comparados
node scripts/compare-c-gcc.mjs

# programas sorteados (inteiros, deslocamentos, conversões)
node scripts/compare-c-gcc.mjs --sorteio 300

npx vitest run src/engines/c
TOPIC=<id> npx vitest run src/content/lessons/hardware.test.ts
```

O primeiro comando regrava `src/engines/c/programas/gcc.json`, que o teste usa para comparar sem precisar do `gcc`.
