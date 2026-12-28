import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "perfil-medido": {
    accept: [
      // Por índices, com listas por trecho.
      {
        answer: `def resume(perfil, limite):
    trechos = []
    for i in range(len(perfil) - 1):
        dura = perfil[i + 1][0] - perfil[i][0]
        if dura:
            trechos.append((perfil[i][1], dura))
    q = [c * d for c, d in trechos]
    return (
        sum(q) / sum(d for _, d in trechos),
        max(c for c, _ in trechos),
        sum(c * d for c, d in trechos if c > limite) / sum(q),
    )
`,
      },
    ],
    reject: [
      {
        why: "média simples das amostras",
        swap: [["return total / duracao,", "return sum(u for _, u in perfil) / len(perfil),"]],
      },
      {
        why: "supõe que o ciclo começa em zero",
        swap: [["perfil[-1][0] - perfil[0][0]", "perfil[-1][0]"]],
      },
      {
        why: "conta o último item como pico",
        swap: [["    duracao =", "    pico = max(ua for _, ua in perfil)\n    duracao ="]],
      },
      {
        why: "conta como pico uma corrente que não durou nada",
        swap: [
          [
            "        if t1 > t0:\n            pico = max(pico, ua)\n",
            "        pico = max(pico, ua)\n",
          ],
        ],
      },
      { why: "o limite entra na parte alta", swap: [["ua > limite", "ua >= limite"]] },
      {
        why: "fração do tempo em vez da carga",
        swap: [
          ["alta += carga", "alta += t1 - t0"],
          ["alta / total", "alta / duracao"],
        ],
      },
      { why: "devolve porcentagem", swap: [["alta / total", "100 * alta / total"]] },
      {
        why: "média entre pontos vizinhos, como se a corrente fosse uma rampa",
        swap: [
          ["(t1, _)", "(t1, ub)"],
          ["carga = ua *", "carga = (ua + ub) / 2 *"],
        ],
      },
    ],
  },
  "bits-para-as-duas-pontas": {
    accept: [{ answer: "14 bits" }],
    reject: [
      { why: "12 bits só têm 4096 degraus", answer: "12" },
      { why: "13 bits dão 8192", answer: "13" },
      { why: "respondeu os degraus", answer: "12000" },
    ],
  },
  "depois-do-sono": {
    accept: [
      // Inicialização por literal, switch e deslocamento à mão.
      {
        answer: `Partida acorda(bool do_sono, uint32_t causas, Retido *r) {
    if (do_sono && r->selo == SELO) {
        r->ciclos += 1;
        switch (causas & (CAUSA_TIMER | CAUSA_BOTAO)) {
            case 0: return ESTRANHO;
            case CAUSA_TIMER: return causas == CAUSA_TIMER ? ROTINA : ESTRANHO;
            default: return BOTAO;
        }
    }
    *r = (Retido){.selo = SELO};
    return LIGOU;
}

bool guarda(Retido *r, int16_t leitura) {
    if (r->n == 6) {
        for (int i = 0; i < 5; i++) r->leituras[i] = r->leituras[i + 1];
        r->leituras[5] = leitura;
        return true;
    }
    r->leituras[r->n++] = leitura;
    return r->n >= 6;
}
`,
      },
    ],
    reject: [
      {
        why: "acredita na memória sem conferir o selo",
        swap: [["!do_sono || r->selo != SELO", "!do_sono"]],
      },
      {
        why: "não olha se veio do sono",
        swap: [["!do_sono || r->selo != SELO", "r->selo != SELO"]],
      },
      { why: "não limpa o lixo", swap: [["        memset(r, 0, sizeof *r);\n", ""]] },
      {
        why: "zera os contadores e deixa as leituras velhas",
        swap: [["        memset(r, 0, sizeof *r);\n", "        r->ciclos = 0; r->n = 0;\n"]],
      },
      { why: "esquece de gravar o selo", swap: [["        r->selo = SELO;\n", ""]] },
      {
        why: "perde o botão quando o timer vem junto",
        swap: [["if (causas & CAUSA_BOTAO)", "if (causas == CAUSA_BOTAO)"]],
      },
      {
        why: "o timer passa na frente do botão",
        swap: [
          [
            "    if (causas & CAUSA_BOTAO) {",
            "    if (causas & CAUSA_TIMER) {\n        return ROTINA;\n    }\n    if (causas & CAUSA_BOTAO) {",
          ],
        ],
      },
      {
        why: "trata causa desconhecida como rotina",
        swap: [["causas == CAUSA_TIMER ? ROTINA : ESTRANHO", "ROTINA"]],
      },
      {
        why: "chama de rotina o timer com uma causa desconhecida junto",
        swap: [["causas == CAUSA_TIMER ? ROTINA", "(causas & CAUSA_TIMER) ? ROTINA"]],
      },
      { why: "não conta os ciclos", swap: [["    r->ciclos++;\n", ""]] },
      {
        why: "transmite a cada leitura",
        swap: [["    return r->n == 6;\n", "    return true;\n"]],
      },
      {
        why: "com a lista cheia, joga fora a leitura nova",
        swap: [
          [
            "        memmove(r->leituras, r->leituras + 1, 5 * sizeof r->leituras[0]);\n        r->n = 5;\n",
            "        return true;\n",
          ],
        ],
      },
      {
        why: "com a lista cheia, escreve por cima da última",
        swap: [["        memmove(r->leituras, r->leituras + 1, 5 * sizeof r->leituras[0]);\n", ""]],
      },
      {
        why: "escreve fora da lista",
        swap: [
          [
            "    if (r->n >= 6) {\n        memmove(r->leituras, r->leituras + 1, 5 * sizeof r->leituras[0]);\n        r->n = 5;\n    }\n",
            "",
          ],
        ],
      },
    ],
  },
  "chave-fechada": {
    accept: [{ answer: "297 µA" }],
    reject: [
      { why: "esqueceu os 10% de porta aberta", answer: "330" },
      { why: "contou o tempo aberta", answer: "33" },
      { why: "respondeu em miliamperes", answer: "0,297" },
    ],
  },
  "rapido-ou-devagar": {
    accept: [{ answer: "80 1000\n10 2400\n" }],
    reject: [
      { why: "esqueceu os 2 mA fixos", answer: "80 800\n10 800" },
      { why: "supôs que devagar gasta menos", answer: "80 2400\n10 1000" },
      { why: "não passou para microcoulombs", answer: "80 1\n10 2.4" },
    ],
  },
  "autodescarga-em-microamperes": {
    accept: [{ answer: "100 µA" }],
    reject: [
      { why: "respondeu em mA", answer: "0,1" },
      { why: "esqueceu de dividir pelas horas", answer: "72" },
      { why: "usou dias em vez de horas", answer: "2400" },
    ],
  },
  "laudo-da-camara-fria": {
    accept: [
      { answer: ["90", "25", "72", "1111", "Divisor", "36", "Acordado", "radio"] },
      { answer: ["90", "25", "72", "1.111", "divisor", "36", "acordado", "rádio"] },
    ],
    reject: [
      {
        why: "somou as correntes sem as durações",
        answer: ["170", "25", "72", "1111", "divisor", "36", "acordado", "rádio"],
      },
      {
        why: "esqueceu o consumo dormindo",
        answer: ["90", "25", "25", "3200", "divisor", "36", "acordado", "rádio"],
      },
      {
        why: "autonomia pela bateria toda",
        answer: ["90", "25", "72", "1388", "divisor", "36", "acordado", "rádio"],
      },
      {
        why: "autonomia em horas",
        answer: ["90", "25", "72", "26667", "divisor", "36", "acordado", "rádio"],
      },
      {
        why: "foi atrás do pico, e não da média",
        answer: ["90", "25", "72", "1111", "rádio", "36", "acordado", "rádio"],
      },
      {
        why: "sem o divisor ainda culpa o sono",
        answer: ["90", "25", "72", "1111", "divisor", "36", "dormindo", "rádio"],
      },
      {
        why: "esqueceu a parte acordada depois da mudança",
        answer: ["90", "25", "72", "1111", "divisor", "11", "acordado", "rádio"],
      },
    ],
  },
};
