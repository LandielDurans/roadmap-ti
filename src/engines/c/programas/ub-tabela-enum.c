#include <stdio.h>
enum { A, B, C, N };
static const char *nome[N] = {"a", "b", "c"};
static const char *pega(int i) {
    return nome[i];
}
int main(void) {
    puts(pega(B));
    puts(pega(N));
    return 0;
}
