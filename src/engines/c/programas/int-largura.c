#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>
int main(void) {
    int8_t a = (int8_t)200;
    int16_t b = (int16_t)40000;
    int32_t c = (int32_t)3000000000u;
    printf("%" PRId8 " %" PRId16 " %" PRId32 "\n", a, b, c);
    uint8_t d = 255; d++;
    uint16_t e = 0; e--;
    uint32_t f = 0; f--;
    uint64_t g = 0; g--;
    printf("%" PRIu8 " %" PRIu16 " %" PRIu32 " %" PRIu64 "\n", d, e, f, g);
    printf("%zu %zu %zu %zu\n", sizeof(int8_t), sizeof(int16_t), sizeof(int32_t), sizeof(int64_t));
    printf("%zu %zu %zu\n", sizeof(char), sizeof(short), sizeof(int));
    printf("%zu\n", sizeof(a + a));
    printf("%zu\n", sizeof 1ULL);
    printf("%" PRIx64 "\n", UINT64_C(0xDEADBEEFCAFEBABE));
    printf("%d %d %u\n", INT8_MIN, INT16_MAX, UINT32_MAX);
    printf("%lld\n", (long long)INT64_MIN);
    return 0;
}
