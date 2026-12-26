#include <stdio.h>
#include <string.h>
int main(void) {
    char b[10];
    int n = snprintf(b, sizeof b, "temperatura=%d", 25);
    printf("%d [%s] %d\n", n, b, n >= (int)sizeof b);
    n = snprintf(b, sizeof b, "%02d:%02d", 7, 5);
    printf("%d [%s]\n", n, b);
    char l[64]; int p = 0;
    for (int i = 0; i < 5; i++) p += snprintf(l + p, sizeof l - p, "%s%d", i ? "," : "", i * 11);
    puts(l);
    printf("%d\n", snprintf(NULL, 0, "%s", "medida"));
    sprintf(l, "%5s|%-5s|%.2s", "ab", "cd", "xyz"); puts(l);
    int c; sscanf("id=12 v=3.5 nome=bomba", "id=%d v=%*f nome=%s", &c, l);
    printf("%d %s\n", c, l);
    unsigned h; float f;
    printf("%d\n", sscanf("ff 2.25", "%x %f", &h, &f));
    printf("%u %.2f\n", h, f);
    return 0;
}
