struct P { int x; };
int f(void) { struct P p = {1}; return p; }
int main(void) { return f(); }
