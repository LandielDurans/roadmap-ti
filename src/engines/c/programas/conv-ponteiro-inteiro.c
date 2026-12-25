#include <stdio.h>
#include <stdint.h>
int main(void) {
    int v[2] = {7, 8};
    uintptr_t u = (uintptr_t)&v[0];
    int *q = (int *)(u + sizeof(int));
    printf("%d\n", *q);
    void *p = v;
    printf("%d %d\n", *(int *)p, ((int *)p)[1]);
    printf("%d\n", (int)((uintptr_t)&v[1] - (uintptr_t)&v[0]));
    printf("%zu\n", sizeof(void *) == sizeof(uintptr_t) ? (size_t)1 : (size_t)0);
    char *c = (char *)&v[1];
    *c = 1;
    printf("%d\n", v[1]);
    const int k = 3;
    printf("%d\n", *(const int *)&k);
    return 0;
}
