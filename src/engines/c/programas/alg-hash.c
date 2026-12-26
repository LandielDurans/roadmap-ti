#include <stdio.h>
#include <stdint.h>
#include <string.h>
#define T 16
static struct { const char *k; int v; } t[T];
static uint32_t h(const char *s) { uint32_t x = 5381; while (*s) x = x * 33 ^ (uint8_t)*s++; return x; }
static void poe(const char *k, int v) { uint32_t i = h(k) % T; while (t[i].k && strcmp(t[i].k, k)) i = (i + 1) % T; t[i].k = k; t[i].v = v; }
static int pega(const char *k) { for (uint32_t i = h(k) % T, n = 0; n < T && t[i].k; i = (i + 1) % T, n++) if (!strcmp(t[i].k, k)) return t[i].v; return -1; }
int main(void) { const char *w[] = {"adc", "gpio", "uart", "spi", "i2c", "pwm", "dma", "rtc"}; for (int i = 0; i < 8; i++) poe(w[i], i); poe("spi", 33); printf("%d %d %d %d\n", pega("adc"), pega("spi"), pega("rtc"), pega("can")); printf("%u\n", h("firmware")); return 0; }
