#include <stdio.h>
#include <stddef.h>
#define ERROS(X) X(OK, "tudo certo") X(TIMEOUT, "demorou") X(CRC, "soma errada")
#define ENUM(n, t) E_##n,
#define TEXTO(n, t) [E_##n] = #n ": " t,
enum erro { ERROS(ENUM) E_TOTAL };
static const char *const nomes[] = { ERROS(TEXTO) };
#define container_of(p, t, m) ((t *)((char *)(p) - offsetof(t, m)))
struct no { struct no *prox; };
struct tarefa { int id; struct no elo; };
int main(void) { for (int i = 0; i < E_TOTAL; i++) puts(nomes[i]);
  struct tarefa t[3] = {{1, {0}}, {2, {0}}, {3, {0}}}; struct no *l = NULL;
  for (size_t i = 0; i < sizeof t / sizeof *t; i++) { t[i].elo.prox = l; l = &t[i].elo; }
  for (struct no *n = l; n; n = n->prox) printf("%d ", container_of(n, struct tarefa, elo)->id); putchar('\n'); return 0; }
