#include <stdio.h>
#include <ctype.h>
#include <stdint.h>
static void dump(const void *p, size_t n) { const uint8_t *b = p; for (size_t i = 0; i < n; i += 16) { printf("%04zx  ", i); for (size_t j = 0; j < 16; j++) if (i + j < n) printf("%02x ", b[i + j]); else printf("   "); printf(" |"); for (size_t j = 0; j < 16 && i + j < n; j++) putchar(isprint(b[i + j]) ? b[i + j] : '.'); printf("|\n"); } }
int main(void) { static const char t[] = "Boot v1.2\r\nCRC ok\x01\x02\xff fim"; dump(t, sizeof t); return 0; }
