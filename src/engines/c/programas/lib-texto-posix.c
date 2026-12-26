#define _DEFAULT_SOURCE
#include <stdio.h>
#include <string.h>
#include <strings.h>
#include <stdlib.h>

int main(void) {
  char b[6];
  size_t n = strlcpy(b, "temperatura", sizeof b);
  printf("%zu %s\n", n, b);
  strcpy(b, "ab");
  n = strlcat(b, "cdefg", sizeof b);
  printf("%zu %s %d\n", n, b, n >= sizeof b);
  printf("%d %d %d\n", strcasecmp("GET", "get"), strncasecmp("Host:", "HOST ", 4), strcasecmp("a", "B") < 0);
  printf("%d %d %lld\n", ffs(0x40), ffs(0), atoll("-9007199254740993"));
  return 0;
}
