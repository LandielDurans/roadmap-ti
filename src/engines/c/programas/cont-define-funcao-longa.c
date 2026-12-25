#include <stdio.h>
#define CHECA(c, msg)            \
    do {                         \
        if (!(c)) {              \
            printf("%s\n", msg); \
            falhas++;            \
        }                        \
    } while (0)
static int falhas;
#define VERIFICA(e) CHECA(e, "falhou: " #e)
int main(void) {
    VERIFICA(1 + 1 == 2);
    if (falhas == 0)
        VERIFICA(2 * 2 == 5);
    else
        puts("nao");
    printf("%d\n", falhas);
    return falhas == 1 ? 0 : 1;
}
