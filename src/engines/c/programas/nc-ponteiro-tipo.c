int main(void) {
    int x = 3;
    int *p = &x;
    float *q;
    q = p;
    return q != 0;
}
