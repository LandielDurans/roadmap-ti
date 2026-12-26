#include <stdio.h>
#include <stdatomic.h>
#include <stdbool.h>
#include <stdint.h>
static _Atomic uint32_t cont;
static atomic_bool pronto;
static atomic_flag trava = ATOMIC_FLAG_INIT;
_Static_assert(sizeof(uint32_t) == 4, "largura");
int main(void) {
    atomic_store(&cont, 5);
    printf("%u\n", atomic_fetch_add(&cont, 3));
    cont++;
    printf("%u %d\n", atomic_load(&cont), atomic_load(&pronto));
    atomic_store_explicit(&pronto, true, memory_order_release);
    if (atomic_load_explicit(&pronto, memory_order_acquire)) puts("pronto");
    uint32_t esp = 9;
    bool ok = atomic_compare_exchange_strong(&cont, &esp, 100);
    printf("%d %u\n", ok, atomic_load(&cont));
    ok = atomic_compare_exchange_strong(&cont, &esp, 1);
    printf("%d %u\n", ok, esp);
    printf("%d %d\n", atomic_flag_test_and_set(&trava), atomic_flag_test_and_set(&trava));
    atomic_flag_clear(&trava);
    printf("%u\n", atomic_exchange(&cont, 7));
    printf("%u\n", atomic_fetch_or(&cont, 8));
    printf("%u\n", cont);
    return 0;
}
