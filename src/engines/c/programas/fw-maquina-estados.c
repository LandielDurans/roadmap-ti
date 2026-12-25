#include <stdio.h>
#include <stdint.h>
typedef enum { ST_IDLE, ST_LEN, ST_DATA, ST_CRC } Estado;
typedef struct { Estado st; uint8_t len, i, crc, buf[16]; } Parser;
typedef enum { NADA, OK, ERRO } Res;
Res passo(Parser *p, uint8_t b) {
    switch (p->st) {
    case ST_IDLE: if (b == 0x7E) p->st = ST_LEN; return NADA;
    case ST_LEN: if (b == 0 || b > sizeof p->buf) { p->st = ST_IDLE; return ERRO; } p->len = b; p->i = 0; p->crc = b; p->st = ST_DATA; return NADA;
    case ST_DATA: p->buf[p->i++] = b; p->crc ^= b; if (p->i == p->len) p->st = ST_CRC; return NADA;
    case ST_CRC: p->st = ST_IDLE; return b == p->crc ? OK : ERRO;
    }
    return NADA;
}
int main(void) {
    static const uint8_t rx[] = {0x00, 0x7E, 3, 1, 2, 3, 3 ^ 1 ^ 2 ^ 3, 0x7E, 2, 9, 9, 0xFF, 0x7E, 40, 0x7E, 1, 5, 4};
    Parser p = {0};
    for (unsigned i = 0; i < sizeof rx; i++) { Res r = passo(&p, rx[i]); if (r) printf("%u:%s ", i, r == OK ? "ok" : "erro"); }
    putchar('\n');
    return 0;
}
