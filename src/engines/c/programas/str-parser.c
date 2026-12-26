#include <stdio.h>
#include <string.h>
#include <stdint.h>
#include <stdbool.h>
static bool hex(char c, uint8_t *v) { if (c >= '0' && c <= '9') *v = c - '0'; else if (c >= 'A' && c <= 'F') *v = c - 'A' + 10; else return false; return true; }
static bool nmea(const char *s, uint8_t *cs) { uint8_t x = 0; if (*s++ != '$') return false; while (*s && *s != '*') x ^= (uint8_t)*s++; if (*s != '*') return false; uint8_t a, b; if (!hex(s[1], &a) || !hex(s[2], &b)) return false; *cs = x; return x == ((a << 4) | b); }
static int campo(const char *s, int n, char *out, size_t max) { while (n && *s) if (*s++ == ',') n--; size_t i = 0; while (*s && *s != ',' && *s != '*' && i + 1 < max) out[i++] = *s++; out[i] = 0; return (int)i; }
int main(void) {
    const char *m = "$GPGLL,4916.45,N,12311.12,W,225444,A*31";
    uint8_t cs = 0;
    printf("%d %02X\n", nmea(m, &cs), cs);
    char b[12];
    for (int i = 0; i < 6; i++) printf("%d:%s ", campo(m, i, b, sizeof b), b);
    putchar('\n');
    return 0;
}
