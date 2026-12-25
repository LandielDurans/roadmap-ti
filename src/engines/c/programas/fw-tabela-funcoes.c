#include <stdio.h>
#include <string.h>
#include <stdlib.h>
typedef void (*Handler)(int argc, char **argv);
static int led;
static void c_led(int n, char **a) { if (n < 2) { puts("uso: led on|off"); return; } led = !strcmp(a[1], "on"); printf("led=%d\n", led); }
static void c_soma(int n, char **a) { int s = 0; for (int i = 1; i < n; i++) s += atoi(a[i]); printf("%d\n", s); }
static const struct { const char *nome; Handler h; } T[] = {{"led", c_led}, {"soma", c_soma}};
static void exec(const char *linha) {
    char b[32], *argv[6]; int argc = 0;
    strncpy(b, linha, sizeof b - 1); b[sizeof b - 1] = '\0';
    for (char *p = strtok(b, " \r\n"); p && argc < 6; p = strtok(NULL, " \r\n")) argv[argc++] = p;
    if (!argc) return;
    for (size_t i = 0; i < sizeof T / sizeof T[0]; i++) if (!strcmp(T[i].nome, argv[0])) { T[i].h(argc, argv); return; }
    printf("comando desconhecido: %s\n", argv[0]);
}
int main(void) { exec("led on\n"); exec("led"); exec("soma 1 2 39"); exec("reset now"); exec("  "); exec("led off"); return 0; }
