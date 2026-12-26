#include <stdio.h>
#include <ctype.h>
#include <stdbool.h>
void copia(char *d, const char *s) { while ((*d++ = *s++)) ; }
void maiuscula(char *s) { for (; *s; s++) *s = toupper((unsigned char)*s); }
bool palindromo(const char *s) { const char *f = s; while (f[1]) f++; while (s < f) { while (!isalpha((unsigned char)*s) && s < f) s++; while (!isalpha((unsigned char)*f) && s < f) f--; if (tolower(*s++) != tolower(*f--)) return false; } return true; }
int conta(const char *s, char c) { int n = 0; while (*s) n += *s++ == c; return n; }
void cesar(char *s, int k) { for (; *s; s++) if (islower((unsigned char)*s)) *s = 'a' + (*s - 'a' + k) % 26; }
int numero(const char *s) { int n = 0, neg = 0; if (*s == '-') { neg = 1; s++; } while (*s >= '0' && *s <= '9') n = n * 10 + (*s++ - '0'); return neg ? -n : n; }
int main(void) {
    char b[40];
    copia(b, "firmware embarcado"); maiuscula(b); puts(b);
    printf("%d %d\n", palindromo("Socorram-me, subi no onibus em Marrocos"), palindromo("abca"));
    printf("%d\n", conta("banana", 'a'));
    char m[] = "xyz abc"; cesar(m, 3); puts(m);
    printf("%d\n", numero("-1234x") + 1);
    int f[26] = {0};
    for (const char *p = "mississippi"; *p; p++) f[*p - 'a']++;
    for (int i = 0; i < 26; i++) if (f[i]) printf("%c%d ", 'a' + i, f[i]);
    putchar('\n');
    return 0;
}
