#include <stdlib.h>
#include <stdio.h>
int main(void){ int *p=malloc(12); p[0]=4;
 free(p);
 printf("%d\n",p[0]); return 0; }
