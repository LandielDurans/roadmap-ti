// O que `#include <fsk32.h>` traz: tipos e endereços dos periféricos e os nomes dos bits.
// Os deslocamentos seguem a tabela de docs/motores/c.md e a de board.ts.
import { IRQ_NUMBERS } from "./board";

const bits = (prefix: string, names: Record<string, number>) =>
  Object.entries(names)
    .map(([n, b]) => `#define ${prefix}_${n} (1u << ${b})\n`)
    .join("");
const at = (name: string, type: string, addr: number) =>
  `#define ${name} ((${type}_TypeDef *)0x${addr.toString(16)}u)\n`;

export const fskMacros = `
${at("RCC", "RCC", 0x40021000)}${["A", "B", "C"].map((p, i) => at(`GPIO${p}`, "GPIO", 0x48000000 + i * 0x400)).join("")}
${at("TIM2", "TIM", 0x40000000)}${at("TIM3", "TIM", 0x40000400)}${at("USART1", "USART", 0x40013800)}
${at("ADC1", "ADC", 0x40012400)}${at("EXTI", "EXTI", 0x40010400)}${at("IWDG", "IWDG", 0x40003000)}
#define SysTick ((SysTick_Type *)0xE000E010u)
#define NVIC ((NVIC_Type *)0xE000E100u)
#define SystemCoreClock 16000000u
#define SET_BIT(reg, bit) ((reg) |= (bit))
#define CLEAR_BIT(reg, bit) ((reg) &= ~(bit))
#define READ_BIT(reg, bit) ((reg) & (bit))
#define MODIFY_REG(reg, clear, set) ((reg) = (((reg) & ~(clear)) | (set)))
${bits("RCC_AHBENR", { GPIOAEN: 0, GPIOBEN: 1, GPIOCEN: 2 })}
${bits("RCC_APBENR", { TIM2EN: 0, TIM3EN: 1, USART1EN: 2, ADC1EN: 3 })}
${bits("RCC_CSR", { PORRSTF: 0, IWDGRSTF: 1, SFTRSTF: 2, RMVF: 7 })}
${bits("TIM_CR1", { CEN: 0, OPM: 3, ARPE: 7 })}
${bits("TIM_DIER", { UIE: 0, CC1IE: 1, CC2IE: 2, CC3IE: 3, CC4IE: 4 })}
${bits("TIM_SR", { UIF: 0, CC1IF: 1, CC2IF: 2, CC3IF: 3, CC4IF: 4 })}
${bits("TIM_EGR", { UG: 0 })}
${bits("TIM_CCER", { CC1E: 0, CC1P: 1, CC2E: 4, CC2P: 5, CC3E: 8, CC3P: 9, CC4E: 12, CC4P: 13 })}
${[1, 2, 3, 4]
  .map((c) => {
    const reg = `TIM_CCMR${c < 3 ? 1 : 2}_OC${c}`;
    const sh = c & 1 ? 0 : 8;
    return `#define ${reg}M (7u << ${sh + 4})\n${bits(reg, { PE: sh + 3, M_0: sh + 4, M_1: sh + 5, M_2: sh + 6 }).replaceAll(`${reg}_`, reg)}`;
  })
  .join("")}
${bits("USART_SR", { ORE: 3, RXNE: 5, TC: 6, TXE: 7 })}
${bits("USART_CR1", { RE: 2, TE: 3, RXNEIE: 5, TCIE: 6, TXEIE: 7, UE: 13 })}
${bits("ADC_SR", { EOC: 1 })}
${bits("ADC_CR", { ADEN: 0, START: 2, EOCIE: 5 })}
${bits("SysTick_CTRL", { ENABLE_Msk: 0, TICKINT_Msk: 1, CLKSOURCE_Msk: 2, COUNTFLAG_Msk: 16 })}
`;

const type = (name: string, regs: string) => {
  let hole = 0;
  const body = regs.split(" ").map((r) => {
    if (r === "_") return `const volatile uint32_t RESERVED${hole++};`;
    return r.startsWith("!") ? `const volatile uint32_t ${r.slice(1)};` : `volatile uint32_t ${r};`;
  });
  return `typedef struct { ${body.join(" ")} } ${name};\n`;
};
/** Declarações em C. `!`: só de leitura; `_`: reservado. */
export const fskDecls = `
${type("RCC_TypeDef", "AHBENR APBENR CSR")}
${type("GPIO_TypeDef", "MODER OTYPER OSPEEDR PUPDR !IDR ODR BSRR _ _ _ BRR")}
${type("TIM_TypeDef", "CR1 _ _ DIER SR EGR CCMR1 CCMR2 CCER CNT PSC ARR _ CCR1 CCR2 CCR3 CCR4")}
${type("USART_TypeDef", "SR DR BRR CR1")}
${type("ADC_TypeDef", "SR CR CHSEL SMPR !DR")}
${type("EXTI_TypeDef", "IMR RTSR FTSR PR EXTICR[4]")}
${type("IWDG_TypeDef", "KR PR RLR !SR")}
${type("SysTick_Type", "CTRL LOAD VAL")}
${type("NVIC_Type", `ISER[8] ${"_ ".repeat(24)}ICER[8]`)}
typedef enum { SysTick_IRQn = -1, ${Object.entries(IRQ_NUMBERS)
  .map(([n, v]) => `${n}_IRQn = ${v}`)
  .join(", ")} } IRQn_Type;
`;

export const arduinoMacros = `
#define HIGH 1
#define LOW 0
#define INPUT 0
#define OUTPUT 1
#define INPUT_PULLUP 2
#define INPUT_PULLDOWN 3
#define LED_BUILTIN 13
#define RISING 1
#define FALLING 2
#define CHANGE 3
${Array.from({ length: 8 }, (_, i) => `#define A${i} ${16 + i}\n`).join("")}
#define DEC 10
#define HEX 16
#define OCT 8
#define BIN 2
#define LSBFIRST 0
#define MSBFIRST 1
#define PI 3.1415926535897932384626433832795
#define HALF_PI 1.5707963267948966192313216916398
#define TWO_PI 6.283185307179586476925286766559
#define DEG_TO_RAD 0.017453292519943295769236907684886
#define RAD_TO_DEG 57.295779513082320876798154814105
#define radians(deg) ((deg) * DEG_TO_RAD)
#define degrees(rad) ((rad) * RAD_TO_DEG)
#define bit(b) (1UL << (b))
#define bitRead(value, bit) (((value) >> (bit)) & 0x01)
#define bitSet(value, bit) ((value) |= (1UL << (bit)))
#define bitClear(value, bit) ((value) &= ~(1UL << (bit)))
#define bitToggle(value, bit) ((value) ^= (1UL << (bit)))
#define bitWrite(value, bit, bitvalue) ((bitvalue) ? bitSet(value, bit) : bitClear(value, bit))
#define lowByte(w) ((uint8_t)((w) & 0xff))
#define highByte(w) ((uint8_t)((w) >> 8))
#define min(a, b) ((a) < (b) ? (a) : (b))
#define max(a, b) ((a) > (b) ? (a) : (b))
#define abs(x) ((x) > 0 ? (x) : -(x))
#define constrain(amt, low, high) ((amt) < (low) ? (low) : ((amt) > (high) ? (high) : (amt)))
#define sq(x) ((x) * (x))
#define F(s) (s)
#define word(...) __word(__VA_ARGS__)
#define PROGMEM
#define pgm_read_byte(p) (*(const uint8_t *)(p))
#define pgm_read_word(p) (*(const uint16_t *)(p))
#define IRAM_ATTR
#define ICACHE_RAM_ATTR
`;
