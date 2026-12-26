#include <stdio.h>
#include <stdbool.h>
static bool bi(int a) { return (a % 4 == 0 && a % 100 != 0) || a % 400 == 0; }
static int semana(int d, int m, int a) { static const int t[] = {0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4}; if (m < 3) a -= 1; return (a + a / 4 - a / 100 + a / 400 + t[m - 1] + d) % 7; }
static void epoch(unsigned long s) { unsigned long d = s / 86400; int a = 1970; while (d >= (bi(a) ? 366u : 365u)) { d -= bi(a) ? 366 : 365; a++; } int dm[] = {31, bi(a) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31}, m = 0; while (d >= (unsigned long)dm[m]) d -= dm[m++]; printf("%04d-%02d-%02lu %02lu:%02lu:%02lu\n", a, m + 1, d + 1, s % 86400 / 3600, s % 3600 / 60, s % 60); }
int main(void) { printf("%d%d%d%d %d\n", bi(2000), bi(1900), bi(2024), bi(2023), semana(25, 12, 2026)); epoch(0); epoch(951782400); epoch(1767225599); return 0; }
