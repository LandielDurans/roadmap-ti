#include <stdarg.h>
#include <stdio.h>
int soma(int n, ...) { va_list ap; va_start(ap, n); int s = 0; while (n--) s += va_arg(ap, int); va_end(ap); return s; }
double media(int n, ...) { va_list ap; va_start(ap, n); double s = 0; for (int i = 0; i < n; i++) s += va_arg(ap, double); va_end(ap); return s / n; }
void log_(const char *nivel, const char *fmt, ...) {
    char b[64]; va_list ap; va_start(ap, fmt); vsnprintf(b, sizeof b, fmt, ap); va_end(ap);
    printf("[%s] %s\n", nivel, b);
}
int main(void) {
    printf("%d %.2f\n", soma(4, 1, 2, 3, 4), media(3, 1.0, 2.5, 4.0));
    log_("ERRO", "sensor %d leu %.1f %s", 3, 27.35, "C");
    char c = 'x'; short h = 5; float f = 1.5f;
    printf("%c %d %f\n", c, h, f);
    return 0;
}
