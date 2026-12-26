#include <stdio.h>
#include <string.h>
struct Ponto { int x, y; };
typedef struct { char nome[16]; float nota; struct Ponto p; } Aluno;
struct Ponto soma(struct Ponto a, struct Ponto b) { a.x += b.x; a.y += b.y; return a; }
void move(struct Ponto *p, int d) { p->x += d; (*p).y -= d; }
int main(void) {
    struct Ponto a = {1, 2}, b = {.y = 5, .x = 4}, c = soma(a, b);
    printf("%d %d %d\n", c.x, c.y, a.x);
    move(&c, 10);
    printf("%d %d\n", c.x, c.y);
    Aluno t[2] = {{"Ana", 9.5f, {1, 1}}, {.nome = "Bia", .p.y = 3}};
    t[1].nota = t[0].nota - 1;
    Aluno d = t[1];
    strcpy(d.nome, "Caio");
    printf("%s %s %.1f %d\n", t[1].nome, d.nome, d.nota, d.p.y);
    printf("%d\n", soma((struct Ponto){1, 1}, (struct Ponto){2, 2}).y);
    struct Ponto *q = &t[0].p;
    q->x = 99;
    printf("%d %zu\n", t[0].p.x, sizeof(Aluno));
    b = c = a;
    printf("%d %d\n", b.x, c.y);
    return 0;
}
