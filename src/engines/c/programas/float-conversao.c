#include <stdio.h>
#include <stdint.h>
int main(void) {
    int adc = 2048;
    float v = adc * 3.3f / 4095;
    printf("%.4f\n", v);
    int errado = adc / 4095 * 3300;
    int certo = adc * 3300 / 4095;
    printf("%d %d\n", errado, certo);
    int32_t mv = (int32_t)((int64_t)adc * 3300 * 1000 / 4095);
    printf("%d\n", mv);
    float t = 25.7f;
    int16_t t10 = (int16_t)(t * 10);
    printf("%d.%d\n", t10 / 10, t10 % 10);
    double big = 16777217;
    float menor = big;
    printf("%.0f\n", menor);
    unsigned u = 3000000000u;
    printf("%.1f %.1f\n", (float)u, (double)u);
    long long ll = 9007199254740993ll;
    printf("%.0f\n", (double)ll);
    return 0;
}
