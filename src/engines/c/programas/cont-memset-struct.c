#include <stdio.h>
#include <string.h>
#include <stdint.h>
typedef struct { uint8_t t; uint16_t v; } M;
int main(void) {
    M a, b;
    memset(&a, 0, sizeof a); memset(&b, 0, sizeof b);
    a.t = b.t = 3; a.v = b.v = 500;
    printf("%d\n", memcmp(&a, &b, sizeof a));
    uint8_t cru[sizeof(M)]; memcpy(cru, &a, sizeof a);
    printf("%d %d %d\n", cru[0], cru[2], cru[3]);
    M v[3]; memset(v, 0xFF, sizeof v);
    printf("%d %d\n", v[2].t, v[1].v);
    int w[4]; memset(w, 0, sizeof w); printf("%d\n", w[3]);
    memset(w, 1, sizeof w); printf("%d\n", w[0]);
    return 0;
}
