#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
#include <limits.h>
void itoa_(int v, char *s, int base) { char t[34]; int i = 0, neg = v < 0; unsigned u = neg ? -(unsigned)v : (unsigned)v; do { t[i++] = "0123456789abcdef"[u % base]; } while (u /= base); if (neg) t[i++] = '-'; while (i) *s++ = t[--i]; *s = 0; }
int main(void) {
    printf("%d %d %d\n", atoi("42abc"), atoi("  -7"), atoi("x"));
    char *fim;
    long v = strtol("0x1fz", &fim, 16);
    printf("%ld [%s]\n", v, fim);
    printf("%ld %ld %ld\n", strtol("077", NULL, 0), strtol("0b", NULL, 0), strtol("101", NULL, 2));
    errno = 0;
    long g = strtol("99999999999999999999", NULL, 10);
    printf("%d %d\n", g == LONG_MAX, errno == ERANGE);
    printf("%.3f %.2f\n", atof("3.14159"), strtod("2.5e3xyz", &fim));
    printf("%s\n", fim);
    char b[40];
    itoa_(-255, b, 10); puts(b);
    itoa_(255, b, 16); puts(b);
    itoa_(INT_MIN, b, 10); puts(b);
    printf("%lu\n", strtoul("4294967295", NULL, 10));
    return 0;
}
