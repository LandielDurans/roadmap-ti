#include <stdio.h>
#include <string.h>
int main(void) {
    char a[32] = "Ola", *b = "mundo";
    strcat(a, ", "); strcat(a, b);
    printf("%s %zu %zu\n", a, strlen(a), sizeof a);
    printf("%d %d %d\n", strcmp("a", "b") < 0, strcmp("b", "a") > 0, strcmp("ab", "ab"));
    printf("%d %d\n", strncmp("abcd", "abxx", 2), strncmp("abcd", "abxx", 3) < 0);
    printf("%s %s\n", strchr(a, 'm'), strstr(a, "un"));
    printf("%d %d\n", *strrchr("a/b/c", 0x2f) == 0x2f, strchr(a, 'z') == NULL);
    char c[8]; memset(c, 'x', 7); c[7] = 0; puts(c);
    strncpy(c, "ab", 5); printf("%d %d %c\n", c[2], c[4], c[5]);
    memcpy(c, "1234", 4); printf("%.4s\n", c);
    memmove(c + 1, c, 4); printf("%.5s\n", c);
    printf("%d\n", memcmp("abc", "abd", 3) < 0);
    printf("%zu %zu\n", strspn("123abc", "0123456789"), strcspn("abc;def", ";"));
    char t[] = "um dois,tres"; 
    for (char *p = strtok(t, " ,"); p; p = strtok(NULL, " ,")) printf("<%s>", p);
    putchar('\n');
    strncat(a, "!!!!", 2); puts(a);
    return 0;
}
