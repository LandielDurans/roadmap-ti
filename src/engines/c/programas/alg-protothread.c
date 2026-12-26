#include <stdio.h>
#include <stdint.h>
struct pt { uint16_t lc; };
#define PT_BEGIN(pt) switch ((pt)->lc) { case 0:
#define PT_WAIT_UNTIL(pt, c) do { (pt)->lc = __LINE__; case __LINE__: if (!(c)) return 0; } while (0)
#define PT_END(pt) } (pt)->lc = 0; return 1
static struct pt a; static int tick;
static int tarefa(struct pt *pt) { PT_BEGIN(pt); puts("inicio");
 PT_WAIT_UNTIL(pt, tick >= 3); puts("tres");
 PT_WAIT_UNTIL(pt, tick >= 5); puts("cinco"); PT_END(pt); }
int main(void) { while (!tarefa(&a)) { tick++; printf("t%d ", tick); } return 0; }
