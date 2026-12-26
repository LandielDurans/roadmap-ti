import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "a-copia-que-recusa": {
    accept: [
      // Conta à mão, sem `strlen`.
      {
        swap: [
          [
            "    size_t n = strlen(digitada);\n    if (n >= sizeof(s->senha))\n        return -1;\n    memcpy(s->senha, digitada, n + 1);\n",
            "    size_t n = 0;\n    while (digitada[n] != '\\0') {\n        n++;\n        if (n == sizeof(s->senha))\n            return -1;\n    }\n    for (size_t i = 0; i <= n; i++)\n        s->senha[i] = digitada[i];\n",
          ],
        ],
      },
      {
        swap: [
          ["n >= sizeof(s->senha)", "n + 1 > sizeof(s->senha)"],
          ["memcpy(s->senha, digitada, n + 1);", "strcpy(s->senha, digitada);"],
          ["guarda_senha(s, digitada) != 0", "guarda_senha(s, digitada) < 0"],
        ],
      },
    ],
    reject: [
      { why: "esquece o zero do fim na conta", swap: [["n >= sizeof", "n > sizeof"]] },
      {
        why: "corta em silêncio com strncpy",
        swap: [
          [
            "    if (n >= sizeof(s->senha))\n        return -1;\n    memcpy(s->senha, digitada, n + 1);\n",
            "    (void)n;\n    strncpy(s->senha, digitada, sizeof(s->senha) - 1);\n    s->senha[sizeof(s->senha) - 1] = '\\0';\n",
          ],
        ],
      },
      {
        why: "`tenta` ignora a recusa e compara a senha antiga",
        swap: [
          [
            "    if (guarda_senha(s, digitada) != 0)\n        return 0;\n",
            "    guarda_senha(s, digitada);\n",
          ],
        ],
      },
      {
        why: "só abre, nunca fecha: errar depois de acertar continua dentro",
        swap: [
          ["    s->liberado = 0;\n", ""],
          [
            '    s->liberado = strcmp(s->senha, "girafa") == 0;\n    return s->liberado;\n',
            '    if (strcmp(s->senha, "girafa") == 0)\n        s->liberado = 1;\n    return s->liberado != 0;\n',
          ],
        ],
      },
      {
        why: "marca como liberado quando a cópia é recusada",
        swap: [
          [
            "    if (guarda_senha(s, digitada) != 0)\n        return 0;\n",
            "    if (guarda_senha(s, digitada) != 0) {\n        s->liberado = 1;\n        return 0;\n    }\n",
          ],
        ],
      },
      {
        why: "limpa a senha antes de conferir o tamanho",
        swap: [
          [
            "    size_t n = strlen(digitada);\n",
            "    size_t n = strlen(digitada);\n    s->senha[0] = '\\0';\n",
          ],
        ],
      },
    ],
  },
  "o-nome-do-usuario": {
    accept: [
      {
        swap: [
          [
            "    char *nova = malloc(strlen(texto) + 1);\n    strcpy(nova, texto);\n    return nova;\n",
            "    size_t n = strlen(texto) + 1;\n    char *nova = malloc(n);\n    if (nova != NULL)\n        memcpy(nova, texto, n);\n    return nova;\n",
          ],
          [
            "    char *nova = copia(novo);\n    free(u->nome);\n    u->nome = nova;\n",
            "    char *antigo = u->nome;\n    u->nome = copia(novo);\n    free(antigo);\n",
          ],
        ],
      },
      {
        swap: [
          [
            "    char *nova = copia(novo);\n",
            "    if (novo == u->nome)\n        return;\n    char *nova = copia(novo);\n",
          ],
        ],
      },
    ],
    reject: [
      { why: "falta o byte do zero", swap: [["strlen(texto) + 1", "strlen(texto)"]] },
      { why: "reserva um tamanho fixo que parece grande", swap: [["strlen(texto) + 1", "64"]] },
      {
        why: "reserva o dobro por garantia",
        swap: [["strlen(texto) + 1", "strlen(texto) * 2 + 1"]],
      },
      {
        why: "libera o antigo antes de copiar o novo",
        swap: [
          [
            "    char *nova = copia(novo);\n    free(u->nome);\n    u->nome = nova;\n",
            "    free(u->nome);\n    u->nome = copia(novo);\n",
          ],
        ],
      },
      {
        why: "perde o nome antigo",
        swap: [["    free(u->nome);\n    u->nome = nova;", "    u->nome = nova;"]],
      },
      {
        why: "apaga a struct antes do nome",
        swap: [["    free(u->nome);\n    free(u);\n", "    free(u);\n    free(u->nome);\n"]],
      },
      {
        why: "esquece de apagar o nome",
        swap: [["    free(u->nome);\n    free(u);\n", "    free(u);\n"]],
      },
      {
        why: "guarda o ponteiro de quem chamou",
        swap: [["    u->nome = copia(nome);\n", "    u->nome = (char *)nome;\n"]],
      },
    ],
  },
  "reserva-sem-dar-a-volta": {
    accept: [
      // A conta em 64 bits.
      {
        swap: [
          [
            "    if (quantos > LIMITE / tamanho)\n        return NULL;\n    return malloc((size_t)quantos * tamanho);\n",
            "    uint64_t total = (uint64_t)quantos * tamanho;\n    if (total > LIMITE)\n        return NULL;\n    return malloc(total);\n",
          ],
        ],
      },
      {
        swap: [
          [
            "    if (quantos > LIMITE / tamanho)\n        return NULL;\n    return malloc((size_t)quantos * tamanho);\n",
            "    if (quantos > LIMITE || tamanho > LIMITE / quantos)\n        return NULL;\n    return calloc(quantos, tamanho);\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "converte para 64 bits depois de já ter estourado",
        swap: [
          [
            "    if (quantos > LIMITE / tamanho)\n        return NULL;\n    return malloc((size_t)quantos * tamanho);\n",
            "    uint64_t total = (uint64_t)(quantos * tamanho);\n    if (total > LIMITE)\n        return NULL;\n    return malloc(total);\n",
          ],
        ],
      },
      { why: "divide por zero", swap: [["quantos == 0 || tamanho == 0", "quantos == 0"]] },
      {
        why: "recusa o limite exato",
        swap: [["quantos > LIMITE / tamanho", "quantos >= LIMITE / tamanho"]],
      },
      {
        why: "limita cada número e esquece o produto",
        swap: [["quantos > LIMITE / tamanho", "quantos > LIMITE || tamanho > LIMITE"]],
      },
    ],
  },
  "o-tamanho-declarado": {
    accept: [
      {
        swap: [
          [
            "    size_t restam = tam - *pos - 1;\n    if (n > restam)\n        return -1;\n    if (n >= cabe)\n        return -1;\n",
            "    if (*pos + 1 + n > tam || n + 1 > cabe)\n        return -1;\n",
          ],
        ],
      },
      // O tamanho num inteiro com sinal, lido de um byte sem sinal.
      {
        swap: [
          ["    size_t n = msg[*pos];\n", "    int n = msg[*pos];\n"],
          ["n > restam", "(size_t)n > restam"],
          ["n >= cabe", "(size_t)n >= cabe"],
          ["*pos += 1 + n", "*pos += 1 + (size_t)n"],
          ["return (int)n", "return n"],
        ],
      },
      // Copia byte a byte, depois das conferências.
      {
        swap: [
          [
            "    memcpy(saida, msg + *pos + 1, n);\n",
            "    for (size_t i = 0; i < n; i++)\n        saida[i] = (char)msg[*pos + 1 + i];\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "acredita no tamanho declarado",
        swap: [["    if (n > restam)\n        return -1;\n", "    (void)restam;\n"]],
      },
      {
        why: "conta o byte do tamanho como dado",
        swap: [["tam - *pos - 1", "tam - *pos"]],
      },
      { why: "esquece o lugar do zero", swap: [["n >= cabe", "n > cabe"]] },
      {
        why: "guarda o tamanho num `char` com sinal",
        swap: [
          ["    size_t n = msg[*pos];\n", "    char lido = (char)msg[*pos];\n    int n = lido;\n"],
          ["n > restam", "n > (int)restam"],
          ["n >= cabe", "n >= (int)cabe"],
        ],
      },
      {
        why: "esvazia `saida` antes de recusar",
        swap: [
          ["    size_t n = msg[*pos];\n", "    size_t n = msg[*pos];\n    saida[0] = '\\0';\n"],
        ],
      },
      {
        why: "recusa todo campo com mais de sete letras",
        swap: [["n >= cabe", "n >= cabe || n > 7"]],
      },
      {
        why: "corta o campo para caber",
        swap: [
          [
            "    if (n >= cabe)\n        return -1;\n",
            "    if (cabe == 0)\n        return -1;\n    if (n >= cabe)\n        n = cabe - 1;\n",
          ],
        ],
      },
      {
        why: "lê antes de conferir se a mensagem acabou",
        swap: [["    if (*pos >= tam)\n        return -1;\n", ""]],
      },
      {
        why: "avança a posição mesmo quando recusa",
        swap: [
          [
            "    if (n > restam)\n        return -1;\n",
            "    if (n > restam) {\n        *pos = tam;\n        return -1;\n    }\n",
          ],
        ],
      },
      {
        why: "trata campo vazio como fim",
        swap: [["    size_t restam", "    if (n == 0)\n        return -1;\n    size_t restam"]],
      },
    ],
  },
};
