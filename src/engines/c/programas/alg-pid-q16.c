#include <stdio.h>
#include <stdint.h>
typedef int32_t q16; 
#define Q(x) ((q16)((x) * 65536.0 + ((x) >= 0 ? 0.5 : -0.5)))
static inline q16 qmul(q16 a, q16 b) { return (q16)(((int64_t)a * b) >> 16); }
static inline q16 qdiv(q16 a, q16 b) { return (q16)(((int64_t)a * 65536) / b); }
typedef struct { q16 kp, ki, kd, integ, ant, lim; } pid;
static q16 passo(pid *p, q16 e) { p->integ += qmul(p->ki, e); if (p->integ > p->lim) p->integ = p->lim; if (p->integ < -p->lim) p->integ = -p->lim; q16 d = e - p->ant; p->ant = e; return qmul(p->kp, e) + p->integ + qmul(p->kd, d); }
int main(void) { pid p = {.kp = Q(1.5), .ki = Q(0.1), .kd = Q(0.05), .lim = Q(20)}; q16 t = Q(20); for (int i = 0; i < 8; i++) { q16 u = passo(&p, Q(25) - t); t += qdiv(u, Q(10)); printf("%d.%03d\n", (int)(t >> 16), (int)(((int64_t)(t & 0xFFFF) * 1000) >> 16)); } return 0; }
