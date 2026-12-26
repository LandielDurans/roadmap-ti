#include <stdlib.h>
int main(void){ int *p=malloc(12);
 p[3]=1; free(p); return 0; }
