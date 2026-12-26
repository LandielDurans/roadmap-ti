#include <stdio.h>
typedef struct { float kp, ki, kd, i, e0, lo, hi; } Pid;
static float pid(Pid *c, float alvo, float y, float dt) { float e = alvo - y; c->i += e * dt; float u = c->kp * e + c->ki * c->i + c->kd * (e - c->e0) / dt; c->e0 = e; if (u > c->hi) { u = c->hi; c->i -= e * dt; } else if (u < c->lo) { u = c->lo; c->i -= e * dt; } return u; }
int main(void) { Pid c = {2.0f, 0.5f, 0.1f, 0, 0, 0, 100}; float t = 25; for (int k = 0; k < 60; k++) { float u = pid(&c, 60, t, 0.5f); t += 0.5f * (u * 0.4f - (t - 25) * 0.2f); if (k % 10 == 9) printf("%d %.3f %.3f\n", k, t, u); } return 0; }
