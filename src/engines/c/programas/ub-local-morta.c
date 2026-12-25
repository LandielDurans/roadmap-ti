#include <stdio.h>
int *f(void){ int x=3; return &x; }
int main(void){ int *p=f();
 printf("%d\n",*p); return 0; }
