#include <stdio.h>
#include <stddef.h>

int main(int argc, char *argv[]) {
  printf("%d %d\n", argc, argv[argc] == NULL);
  for (int i = 1; i < argc; i++) printf("%s\n", argv[i]);
  return argc - 1;
}
