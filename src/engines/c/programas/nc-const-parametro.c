int zera(const int *p) {
    *p = 0;
    return 0;
}
int main(void) { int x = 1; return zera(&x); }
