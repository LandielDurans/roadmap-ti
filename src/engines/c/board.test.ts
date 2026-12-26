// @vitest-environment node
import { describe, expect, it } from "vitest";
import { passed } from "@/application/practice/runner";
import type { BoardSpec, CodeTest } from "@/domain/lesson";
import { runC } from ".";

const run = (
  code: string,
  board: Partial<BoardSpec> = {},
  tests: (Omit<CodeTest, "name"> & { name?: string })[] = [],
  setup?: string,
) =>
  runC({
    code,
    setup,
    board: { durationMs: 1000, ...board },
    tests: tests.map((t, i) => ({ name: `t${i}`, ...t })),
  });
const alterna = (pin: number, halfPeriodMs: number, tolerancePct = 2) => ({
  pin: { pin, check: "alterna" as const, halfPeriodMs, tolerancePct },
});
const bordas = (pin: number, count: number) => ({ pin: { pin, check: "bordas" as const, count } });
const nivel = (pin: number, atMs: number, level: 0 | 1) => ({
  pin: { pin, check: "nivel" as const, atMs, level },
});
const duty = (pin: number, pct: number, tolerancePct = 1) => ({
  pin: { pin, check: "duty" as const, pct, tolerancePct },
});

const LED = `#include <fsk32.h>
static void led_ini(void) { RCC->AHBENR |= RCC_AHBENR_GPIOAEN; GPIOA->MODER = (GPIOA->MODER & ~(3u << 26)) | (1u << 26); }
`;
const BLINK = `void setup() { pinMode(LED_BUILTIN, OUTPUT); }
void loop() { digitalWrite(LED_BUILTIN, HIGH); delay(100); digitalWrite(LED_BUILTIN, LOW); delay(100); }`;

describe("estilo Arduino", () => {
  it("pisca no tempo certo sem esperar de verdade", async () => {
    const t0 = performance.now();
    const r = await run(BLINK, { durationMs: 60_000 }, [
      alterna(13, 100),
      duty(13, 50),
      nivel(13, 50, 1),
      nivel(13, 150, 0),
      bordas(13, 300),
    ]);
    expect(r.tests.map((t) => t.pass)).toEqual([true, true, true, true, true]);
    expect(performance.now() - t0).toBeLessThan(10_000);
    expect(r.pins?.[0]).toMatchObject({ pin: 13, label: "pino 13" });
    expect(r.pins?.[0]?.events[0]?.level).toBe(1);
  }, 20_000);

  it("explica o que mediu quando o tempo está errado", async () => {
    const r = await run(BLINK, {}, [alterna(13, 500), alterna(12, 100)]);
    expect(r.status).toBe("ok");
    expect(passed(r)).toBe(false);
    expect(r.tests[0]?.got).toContain("100 ms em 1 e 100 ms em 0");
    expect(r.tests[1]?.got).toContain("só usou como saída: pino 13");
  });

  it("acusa o pino que nunca virou saída", async () => {
    const r = await run(
      "void setup() {}\nvoid loop() {\n digitalWrite(13, HIGH); delay(100); digitalWrite(13, LOW); delay(100); }",
      {},
      [alterna(13, 100)],
    );
    expect(r.tests[0]?.pass).toBe(false);
    expect(r.tests[0]?.got).toContain("linha 3");
    expect(r.tests[0]?.got).toContain("pinMode(13, OUTPUT)");
  });

  it("millis sem delay não prende o laço", async () => {
    const code = `unsigned long t0; bool on;
void setup() { pinMode(13, OUTPUT); }
void loop() { if (millis() - t0 >= 250) { t0 += 250; on = !on; digitalWrite(13, on); } }`;
    expect(passed(await run(code, { durationMs: 3000 }, [alterna(13, 250)]))).toBe(true);
  });

  const BOTAO = {
    pin: 2,
    label: "botão",
    events: [200, 203, 205, 209, 212, 500, 502, 504].map((atMs, i) => ({
      atMs,
      level: (i % 2) as 0 | 1,
    })),
  };
  it("a trepidação engana quem não filtra e não engana quem filtra", async () => {
    const naive = `int antes = HIGH, n = 0;
void setup() { pinMode(2, INPUT_PULLUP); }
void loop() { int b = digitalRead(2); if (b == LOW && antes == HIGH) n++; antes = b; }`;
    const good = `int antes = HIGH, estavel = HIGH, n = 0; unsigned long t0;
void setup() { pinMode(2, INPUT_PULLUP); }
void loop() { int b = digitalRead(2); if (b != antes) { t0 = millis(); antes = b; }
 if (b != estavel && millis() - t0 >= 20) { estavel = b; if (b == LOW) n++; } }`;
    const test = [{ expr: "n", expect: "1" }];
    const bad = await run(naive, { inputs: [BOTAO] }, test);
    expect(bad.tests[0]).toMatchObject({ pass: false, got: "4" });
    expect(passed(await run(good, { inputs: [BOTAO] }, test))).toBe(true);
    expect(bad.pins?.[0]).toMatchObject({ pin: 2, label: "botão" });
  });

  it("interrupção externa com variável volatile", async () => {
    const code = `volatile int n; void sobe() { n++; }
void setup() { pinMode(2, INPUT_PULLUP); attachInterrupt(digitalPinToInterrupt(2), sobe, FALLING); }
void loop() { delay(1000); }`;
    expect(passed(await run(code, { inputs: [BOTAO] }, [{ expr: "n", expect: "4" }]))).toBe(true);
  });

  it("delay dentro da interrupção é explicado", async () => {
    const code = `void f() { delay(10); }
void setup() { pinMode(2, INPUT_PULLUP); attachInterrupt(2, f, FALLING); }
void loop() { }`;
    const r = await run(code, { inputs: [BOTAO] });
    expect(r).toMatchObject({ status: "erro-execucao", error: { line: 1 } });
    expect(r.error?.message).toContain("dentro de uma interrupção");
  });

  it("lê o analógico, converte e imprime", async () => {
    const code = `void setup() { Serial.begin(9600); int v = analogRead(A0); Serial.println(v);
 Serial.println(v * 3.3 / 1023); analogReadResolution(12); Serial.println(analogRead(A0));
 delay(500); Serial.println(analogRead(0)); Serial.print('A'); Serial.print(65); Serial.println(255, HEX); }
void loop() {}`;
    const analog = [
      {
        channel: 0,
        label: "LM35",
        points: [
          { atMs: 0, volts: 1.65 },
          { atMs: 100, volts: 1.65 },
          { atMs: 400, volts: 3.3 },
        ],
      },
    ];
    const r = await run(code, { analog }, [{ stdout: "512\n1.65\n2048\n4095\nA65FF\n" }]);
    expect(r.tests[0]?.got).toBe("512\n1.65\n2048\n4095\nA65FF\n");
    expect(passed(r)).toBe(true);
  });

  it("funções de texto e de número do Arduino", async () => {
    const code = `void setup() { Serial.begin(9600); char b[12];
 itoa(-3, b, 10); Serial.println(b); itoa(-1, b, 16); Serial.println(b); dtostrf(3.14159, 8, 2, b); Serial.println(b);
 Serial.println(word(1, 2)); Serial.println(B00001111); Serial.println(isDigit('7')); Serial.printf("%02X\\n", 10);
 Serial.setTimeout(50); unsigned long t = millis(); Serial.parseInt(); Serial.println(millis() - t); }
void loop() {}`;
    const r = await run(code);
    expect(r.stdout).toBe("-3\nffffffff\n    3.14\n258\n15\n1\n0A\n50\n");
  });

  it("PWM do analogWrite tem o ciclo de trabalho pedido", async () => {
    const code = "void setup() { analogWrite(5, 64); analogWrite(6, 255); }\nvoid loop() {}";
    expect(passed(await run(code, {}, [duty(5, 25), duty(6, 100)]))).toBe(true);
  });

  it("recebe bytes pela serial", async () => {
    const code = `void setup() { Serial.begin(115200); }
void loop() { if (Serial.available()) { char c = Serial.read(); if (c == '1') Serial.println("liga"); } }`;
    const r = await run(code, { uartRx: [{ atMs: 10, bytes: [48, 49, 49] }] }, [
      { stdout: "liga\nliga" },
    ]);
    expect(passed(r)).toBe(true);
  });

  it("aceita chamar uma função que só aparece mais abaixo, como a IDE", async () => {
    const code = `void setup() { Serial.begin(9600); Serial.println(dobro(4)); }
int dobro(int x) { return 2 * x; }
void loop() {}`;
    expect(passed(await run(code, {}, [{ stdout: "8" }]))).toBe(true);
  });

  it("o que é de C++ ou de outro dispositivo é não suportado, e não erro", async () => {
    for (const [code, word] of [
      ['void setup() { String s = "a"; }\nvoid loop() {}', "String"],
      ["#include <Wire.h>\nvoid setup() { Wire.begin(); }\nvoid loop() {}", "Wire.h"],
      ["#include <Servo.h>\nServo s;\nvoid setup() { s.attach(9); }\nvoid loop() {}", "Servo.h"],
      ["void f(int &x) { x++; }\nvoid setup() {}\nvoid loop() {}", "Referência"],
      ["void setup() { int v[] = {1, 2}; for (int x : v) x++; }\nvoid loop() {}", "pelo índice"],
      ["int f(int a, int b = 2) { return a + b; }\nvoid setup() {}\nvoid loop() {}", "padrão"],
      ["void setup() { attachInterrupt(2, [](){}, FALLING); }\nvoid loop() {}", "sem nome"],
      ["struct L { int p; void on() {} };\nvoid setup() {}\nvoid loop() {}", "por ponteiro"],
      ["struct L { int p; L(int x) { p = x; } };\nvoid setup() {}\nvoid loop() {}", "Construtor"],
      ["void setup() { DDRB |= 1; }\nvoid loop() {}", "DDRB"],
    ] as const) {
      const r = await run(code, {}, [bordas(13, 1)]);
      expect(r.status, code).toBe("nao-suportado");
      expect(r.error?.message).toContain(word);
    }
  });
});

describe("registradores", () => {
  it("GPIO pisca com TIM2 por espera ativa", async () => {
    const code = `${LED}
static void espera(uint32_t ms) { TIM2->PSC = 15999; TIM2->ARR = ms - 1; TIM2->EGR = 1; TIM2->SR = 0;
  TIM2->CR1 = TIM_CR1_CEN | TIM_CR1_OPM; while (!(TIM2->SR & TIM_SR_UIF)) {} }
int main(void) { led_ini(); RCC->APBENR |= RCC_APBENR_TIM2EN;
  for (;;) { GPIOA->BSRR = 1u << 13; espera(50); GPIOA->BRR = 1u << 13; espera(50); } }`;
    const r = await run(code, {}, [alterna(13, 50, 1)]);
    expect(r.tests[0]?.got).toContain("PA13 fica 50 ms em 1");
    expect(passed(r)).toBe(true);
  });

  it("clock desligado: a escrita some, e a resposta diz por quê", async () => {
    const code = `#include <fsk32.h>
int main(void) {
  GPIOA->MODER |= 1u << 26;
  while (1) GPIOA->ODR ^= 1u << 13;
}`;
    const r = await run(code, { durationMs: 5 }, [bordas(13, 3)]);
    expect(r.tests[0]?.got).toContain("clock do GPIOA desligado");
    expect(r.tests[0]?.got).toContain("linha 3");
  });

  it("SysTick, prioridade e WFI", async () => {
    const code = `${LED}
static volatile uint32_t ms;
void SysTick_Handler(void) { ms++; }
int main(void) { led_ini(); if (SysTick_Config(SystemCoreClock / 1000)) return 1;
  uint32_t t0 = 0; while (1) { if (ms - t0 >= 100) { t0 += 100; GPIOA->ODR ^= 1u << 13; } __WFI(); } }`;
    expect(
      passed(
        await run(code, {}, [
          alterna(13, 100, 1),
          { expr: "ms >= 998 && ms <= 1000", expect: "1" },
        ]),
      ),
    ).toBe(true);
  });

  it("temporizador por interrupção, com pedido apagado", async () => {
    const code = `${LED}
void TIM3_IRQHandler(void) { TIM3->SR &= ~TIM_SR_UIF; GPIOA->ODR ^= 1u << 13; }
int main(void) { led_ini(); RCC->APBENR |= RCC_APBENR_TIM3EN; TIM3->PSC = 15999; TIM3->ARR = 24;
  TIM3->DIER = TIM_DIER_UIE; TIM3->CR1 = TIM_CR1_CEN; NVIC_EnableIRQ(TIM3_IRQn); while (1) {} }`;
    expect(passed(await run(code, {}, [alterna(13, 25, 1)]))).toBe(true);
    const stuck = await run(code.replace("TIM3->SR &= ~TIM_SR_UIF;", ""));
    expect(stuck.status).toBe("erro-execucao");
    expect(stuck.error?.message).toContain("bandeira dela continua ligada");
    const missing = await run(code.replace("void TIM3_IRQHandler", "void TIM3_IRQhandler"));
    expect(missing.error?.message).toContain("Você escreveu `TIM3_IRQhandler`");
  });

  it("a interrupção de número menor passa na frente e interrompe a outra", async () => {
    const code = (tim: number, tick: number) => `#include <fsk32.h>
static volatile uint32_t ms, visto;
void SysTick_Handler(void) { ms++; }
void TIM2_IRQHandler(void) { TIM2->SR = 0; uint32_t t0 = ms; for (volatile int i = 0; i < 20000; i++) {} visto = ms - t0; }
int main(void) { RCC->APBENR = 1; NVIC_SetPriority(SysTick_IRQn, ${tick}); NVIC_SetPriority(TIM2_IRQn, ${tim});
  TIM2->PSC = 15999; TIM2->ARR = 49; TIM2->DIER = 1; NVIC_EnableIRQ(TIM2_IRQn); SysTick_Config(16000); NVIC_SetPriority(SysTick_IRQn, ${tick});
  TIM2->CR1 = 1; while (1) __WFI(); }`;
    const seen = async (tim: number, tick: number) =>
      Number(
        (await run(code(tim, tick), { durationMs: 80 }, [{ expr: "visto", expect: "" }])).tests[0]
          ?.got,
      );
    expect(await seen(5, 1)).toBeGreaterThan(5);
    expect(await seen(1, 5)).toBe(0);
  });

  it("PWM do TIM2 no PA0: modos 1 e 2, polaridade e troca do ciclo", async () => {
    const pwm = (extra: string) => `#include <fsk32.h>
int main(void) { RCC->AHBENR |= 1; RCC->APBENR |= 1; GPIOA->MODER |= 2u;
  TIM2->PSC = 15; TIM2->ARR = 999; TIM2->CCR1 = 300; TIM2->CCMR1 = 6u << 4; TIM2->CCER = 1; ${extra} TIM2->CR1 = 1; while (1) {} }`;
    expect(passed(await run(pwm(""), { durationMs: 50 }, [duty(0, 30), bordas(0, 50)]))).toBe(true);
    expect(
      passed(await run(pwm("TIM2->CCMR1 = 7u << 4;"), { durationMs: 50 }, [duty(0, 70)])),
    ).toBe(true);
    expect(passed(await run(pwm("TIM2->CCER = 3;"), { durationMs: 50 }, [duty(0, 70)]))).toBe(true);
    expect(passed(await run(pwm("TIM2->CCR1 = 1000;"), { durationMs: 50 }, [duty(0, 100)]))).toBe(
      true,
    );
  });

  it("EXTI por borda de descida e bandeira que se apaga com 1", async () => {
    const code = `${LED}
void EXTI15_10_IRQHandler(void) { if (EXTI->PR & (1u << 13)) { EXTI->PR = 1u << 13; GPIOA->ODR ^= 1u << 13; } }
int main(void) { led_ini(); RCC->AHBENR |= RCC_AHBENR_GPIOCEN; GPIOC->PUPDR |= 1u << 26;
  EXTI->EXTICR[3] |= 2u << 4; EXTI->IMR |= 1u << 13; EXTI->FTSR |= 1u << 13; NVIC_EnableIRQ(EXTI15_10_IRQn); while (1) __WFI(); }`;
    const inputs = [
      {
        pin: 45,
        label: "botão",
        events: [
          { atMs: 100, level: 0 as const },
          { atMs: 150, level: 1 as const },
          { atMs: 300, level: 0 as const },
        ],
      },
    ];
    expect(
      passed(await run(code, { inputs }, [nivel(13, 200, 1), nivel(13, 400, 0), bordas(13, 1)])),
    ).toBe(true);
  });

  const UART = `#include <fsk32.h>
static void uart(uint32_t brr) { RCC->AHBENR |= 1; RCC->APBENR |= RCC_APBENR_USART1EN; GPIOA->MODER |= 2u << 18;
  USART1->BRR = brr; USART1->CR1 = USART_CR1_UE | USART_CR1_TE | USART_CR1_RE; }
static void envia(char c) { while (!(USART1->SR & USART_SR_TXE)) {} USART1->DR = c; }
`;
  it("USART: eco, onda no TX e taxa errada", async () => {
    const code = `${UART}int main(void) { uart(16000000 / 9600); envia('U'); while (1) if (USART1->SR & USART_SR_RXNE) envia(USART1->DR + 1); }`;
    const r = await run(code, { uartRx: [{ atMs: 20, bytes: [65, 66] }] }, [
      { stdout: "UBC" },
      // 'U' = 0x55: uma subida de repouso e cinco no quadro.
      nivel(9, 10, 1),
    ]);
    expect(passed(r)).toBe(true);
    const bad = await run(`${UART}int main(void) { uart(1000); envia('U'); while (1) {} }`);
    expect(bad.stdout).toBe("?");
    expect(bad.warnings?.[0]?.message).toContain("16000 bits por segundo");
  });

  it("USART muda: diz o que falta", async () => {
    const code = `${UART}int main(void) { uart(139); envia('A'); while (1) {} }`;
    const why = async (from: string, to: string) =>
      (await run(code.replace(from, to), {}, [{ stdout: "A" }])).tests[0]?.got;
    expect(await why("", "")).toBe("A");
    expect(await why("GPIOA->MODER |= 2u << 18;", "")).toContain(
      "PA9 não está em função alternativa",
    );
    expect(await why("USART_CR1_UE | ", "")).toContain("UE e TE");
    expect(await why("USART1->BRR = brr;", "")).toContain("BRR = clock / taxa");
    expect(await why("RCC->APBENR |= RCC_APBENR_USART1EN;", "")).toContain("clock do USART1");
  });

  it("temporizador sem clock e pino sem canal são explicados", async () => {
    const pwm = (pin: number, apb: number) => `#include <fsk32.h>
int main(void) { RCC->AHBENR = 7; RCC->APBENR = ${apb}; GPIOA->MODER = 2u << ${2 * pin};
  TIM2->PSC = 15; TIM2->ARR = 999; TIM2->CCR1 = 300; TIM2->CCMR1 = 6u << 4; TIM2->CCER = 1; TIM2->CR1 = 1; while (1) {} }`;
    const got = async (pin: number, apb: number) =>
      (await run(pwm(pin, apb), {}, [duty(pin, 30)])).tests[0]?.got;
    expect(await got(0, 0)).toContain("clock do TIM2 desligado");
    expect(await got(5, 1)).toContain("nenhum periférico sai por ele");
  });

  it("USART: escrever sem esperar TXE perde bytes; ler devagar perde na chegada", async () => {
    const lost = await run(
      `${UART}int main(void) { uart(139); for (char c = 'a'; c < 'f'; c++) USART1->DR = c; while (1) {} }`,
    );
    expect(lost.stdout).toBe("ae");
    const slow = await run(
      `${UART}int main(void) { uart(139); while (USART1->SR == 0xC0) {} for (volatile int i = 0; i < 5000; i++) {}
 envia(USART1->SR & USART_SR_ORE ? 'P' : 'N'); envia(USART1->DR); while (1) {} }`,
      { uartRx: [{ atMs: 1, bytes: [49, 50, 51] }] },
    );
    expect(slow.stdout).toBe("P1");
  });

  it("ADC: precisa do pino em modo analógico", async () => {
    const adc = (moder: string) => `#include <fsk32.h>
#include <stdio.h>
int main(void) { RCC->AHBENR |= 2; RCC->APBENR |= RCC_APBENR_ADC1EN; GPIOB->MODER |= ${moder};
  ADC1->CR = ADC_CR_ADEN; ADC1->CHSEL = 1; ADC1->CR |= ADC_CR_START; while (!(ADC1->SR & ADC_SR_EOC)) {}
  printf("%u", ADC1->DR); while (1) {} }`;
    const analog = [{ channel: 1, label: "pot", points: [{ atMs: 0, volts: 1.1 }] }];
    expect((await run(adc("3u << 2"), { analog })).stdout).toBe("1365");
    expect((await run(adc("0"), { analog })).stdout).toBe("0");
  });

  it("cão de guarda reinicia o programa", async () => {
    const code = `#include <fsk32.h>
#include <stdio.h>
int main(void) { printf(RCC->CSR & RCC_CSR_IWDGRSTF ? "W" : "P"); RCC->CSR = RCC_CSR_RMVF;
  IWDG->KR = 0x5555; IWDG->PR = 0; IWDG->RLR = 799; IWDG->KR = 0xCCCC; while (1) {} }`;
    // (799 + 1) × 4 / 32 kHz = 100 ms
    expect((await run(code, { durationMs: 350 })).stdout).toBe("PWWW");
    expect(
      (await run(code.replace("while (1) {}", "while (1) IWDG->KR = 0xAAAA;"), { durationMs: 50 }))
        .stdout,
    ).toBe("P");
  });

  it("espera por variável não volatile é acusada", async () => {
    const code = `#include <fsk32.h>
static int pronto;
void SysTick_Handler(void) { pronto = 1; }
int main(void) {
  SysTick_Config(16000);
  while (!pronto) { }
  while (1) { }
}`;
    const r = await run(code);
    expect(r).toMatchObject({ status: "tempo-esgotado", error: { line: 6 } });
    expect(r.error?.message).toContain("volatile");
    expect((await run(code.replace("static int", "static volatile int"))).status).toBe("ok");
  });

  it("endereço que não existe é falha de barramento; IDR não se escreve", async () => {
    const at = await run(
      "#include <fsk32.h>\nint main(void) {\n *(volatile uint32_t *)0x40099000 = 1; }",
    );
    expect(at).toMatchObject({ status: "erro-execucao", error: { line: 3 } });
    expect(at.error?.message).toContain("0x40099000");
    const idr = await run("#include <fsk32.h>\nint main(void) {\n GPIOA->IDR = 1; }");
    expect(idr).toMatchObject({ status: "erro-compilacao", error: { line: 3 } });
  });

  it("na placa, long e ponteiro têm 4 bytes, como num Cortex-M", async () => {
    const r = await run("#include <Arduino.h>\nint x;", {}, [
      { expr: "sizeof(long) * 10 + sizeof(int *)", expect: "44" },
      { expr: "1L << 31", expect: "?" },
    ]);
    expect(r.tests[0]?.pass).toBe(true);
    expect(r.tests[1]?.got).toContain("não cabe em `long int`");
  });

  it("struct de campos de bits por cima de um registrador", async () => {
    const code = `#include <fsk32.h>
typedef struct { volatile uint32_t p0 : 1, p1 : 1, : 11, p13 : 1; } Bits;
int main(void) { RCC->AHBENR = 1; GPIOA->MODER = 1u << 26; ((Bits *)&GPIOA->ODR)->p13 = 1; while (1) {} }`;
    expect(
      passed(
        await run(code, {}, [
          nivel(13, 10, 1),
          { expr: "((Bits *)&GPIOA->ODR)->p13", expect: "1" },
        ]),
      ),
    ).toBe(true);
  });
});
