#include <stdio.h>
typedef struct { int a; char b[3]; struct { short x, y; } p[2]; } T;
static T g = {1, "ab", {{1, 2}, {.y = 4}}};
static int m[][2] = {{1}, {2, 3}, [4] = {9, 8}};
static char txt[] = "abc", ch[5] = {'x', [3] = 'y'};
static const char *const p[] = {[2] = "c", [0] = "a"};
int main(void) {
    printf("%d %s %d %d %d %d\n", g.a, g.b, g.p[0].x, g.p[0].y, g.p[1].x, g.p[1].y);
    printf("%zu %d %d %d\n", sizeof m / sizeof m[0], m[0][1], m[1][1], m[4][0]);
    printf("%zu %c%d%c\n", sizeof txt, ch[0], ch[1], ch[3]);
    printf("%s %d %s\n", p[0], p[1] == NULL, p[2]);
    T l = {.p[1].x = 7, 8, .a = 3};
    printf("%d %d %d %d\n", l.a, l.b[0], l.p[1].x, l.p[1].y);
    int v[4] = {1, 2, 3, 4,};
    int z[2][2] = {{1, 2}, {3, 4}};
    printf("%d %d\n", v[3], z[1][0]);
    T c[2] = {{0}, g};
    printf("%d\n", c[1].p[1].y);
    char s[2][4] = {"oi", {'t', 'u'}};
    printf("%s%s\n", s[0], s[1]);
    return 0;
}
