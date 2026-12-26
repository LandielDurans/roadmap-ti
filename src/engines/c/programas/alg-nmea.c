#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <stdint.h>
static int confere(const char *s) { if (*s++ != '$') return -1; uint8_t c = 0; while (*s && *s != '*') c ^= (uint8_t)*s++; if (*s != '*') return -2; return strtoul(s + 1, NULL, 16) == c; }
int main(void) { char l[] = "$GPGGA,123519,4807.038,N,01131.000,E,1,08,0.9,545.4,M,46.9,M,,*47"; printf("%d\n", confere(l)); char *campo[20]; int n = 0; for (char *p = strtok(l, ","); p && n < 20; p = strtok(NULL, ",")) campo[n++] = p;
  double lat = atof(campo[2]); int g = (int)(lat / 100); printf("%d %s %.4f %c\n", n, campo[0] + 3, g + (lat - g * 100) / 60, campo[3][0]); 
  char out[64]; int k = 0; for (int i = 0; i < 4; i++) k += snprintf(out + k, sizeof out - (size_t)k, "%s%d", i ? ";" : "", i * i); puts(out); return 0; }
