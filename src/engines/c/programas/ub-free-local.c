#include <stdlib.h>
int main(void) {
    int v[4] = {0};
    int *p = v;
    free(p);
    return v[0];
}
