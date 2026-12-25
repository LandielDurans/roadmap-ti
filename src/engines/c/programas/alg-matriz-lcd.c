#include <stdio.h>
#include <stdint.h>
#include <string.h>
#define W 16
#define H 8
static uint8_t fb[W * H / 8];
static void px(int x, int y, int on) { if (x < 0 || y < 0 || x >= W || y >= H) return; if (on) fb[x + (y / 8) * W] |= 1 << (y % 8); else fb[x + (y / 8) * W] &= ~(1 << (y % 8)); }
static void linha(int x0, int y0, int x1, int y1) { int dx = x1 > x0 ? x1 - x0 : x0 - x1, sx = x0 < x1 ? 1 : -1, dy = -(y1 > y0 ? y1 - y0 : y0 - y1), sy = y0 < y1 ? 1 : -1, e = dx + dy; for (;;) { px(x0, y0, 1); if (x0 == x1 && y0 == y1) break; int e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
int main(void) {
    linha(0, 0, 15, 7); linha(0, 7, 15, 0); px(0, 0, 0);
    for (int y = 0; y < H; y++) { for (int x = 0; x < W; x++) putchar(fb[x] >> y & 1 ? '#' : '.'); putchar('\n'); }
    return 0;
}
