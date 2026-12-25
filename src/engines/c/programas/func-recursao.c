#include <stdio.h>
unsigned long long fat(int n) { return n < 2 ? 1 : n * fat(n - 1); }
int mdc(int a, int b) { return b ? mdc(b, a % b) : a; }
void hanoi(int n, char a, char b, char c, int *m) { if (!n) return; hanoi(n - 1, a, c, b, m); ++*m; hanoi(n - 1, c, b, a, m); }
int ack(int m, int n) { return !m ? n + 1 : !n ? ack(m - 1, 1) : ack(m - 1, ack(m, n - 1)); }
int par(int); int impar(int n) { return n ? par(n - 1) : 0; }
int par(int n) { return n ? impar(n - 1) : 1; }
void bin(unsigned n) { if (n > 1) bin(n / 2); putchar('0' + n % 2); }
int main(void) {
    int m = 0;
    hanoi(10, 'A', 'B', 'C', &m);
    printf("%llu %d %d %d %d\n", fat(20), mdc(1071, 462), m, ack(2, 5), par(101));
    bin(37); putchar('\n');
    return 0;
}
