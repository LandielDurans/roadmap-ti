#include <stdio.h>
#define PI 3.14159
#define QUAD(x) ((x) * (x))
#define RUIM(x) x * x
#define STR(x) #x
#define XSTR(x) STR(x)
#define JUNTA(a, b) a##b
#define LED 13
#define TROCA(t, a, b) do { t _t = a; a = b; b = _t; } while (0)
#define LOG(fmt, ...) printf("[%s:%d] " fmt "\n", __func__, __LINE__, ##__VA_ARGS__)
#define MIN(a, b) ((a) < (b) ? (a) : (b))
#if LED > 10 && defined(PI)
#define NIVEL "alto"
#elif LED == 3
#define NIVEL "medio"
#else
#define NIVEL "baixo"
#endif
#ifndef NADA
#define NADA
#endif
#undef MIN
#define MIN(a, b) ((b) < (a) ? (b) : (a))
int main(void) {
    printf("%.2f %d %d\n", PI * QUAD(2), QUAD(1 + 2), RUIM(1 + 2));
    printf("%s %s %s\n", STR(LED), XSTR(LED), NIVEL);
    int JUNTA(val, 1) = 5, b = 6;
    if (val1 < b) TROCA(int, val1, b);
    printf("%d %d %d\n", val1, b, MIN(3, 2));
    LOG("sem nada");
    LOG("x=%d %s", 3, "ok");
    NADA
    printf("%d\n", __LINE__);
    return 0;
}
