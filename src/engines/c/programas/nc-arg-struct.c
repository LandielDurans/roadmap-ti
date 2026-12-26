struct P { int x; };
int f(struct P *p) { return p->x; }
int main(void) {
    struct P p = {0};
    return f(p);
}
