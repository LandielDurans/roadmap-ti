#include <stdint.h>
typedef struct { uint8_t a; uint32_t b; } R;
_Static_assert(sizeof(R) == 5, "layout do registrador");
int main(void) { return 0; }
