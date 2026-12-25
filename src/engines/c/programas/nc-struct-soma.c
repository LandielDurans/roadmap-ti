struct P { int x; };
int main(void) {
    struct P a = {1}, b = {2}, c;
    c = a + b;
    return c.x;
}
