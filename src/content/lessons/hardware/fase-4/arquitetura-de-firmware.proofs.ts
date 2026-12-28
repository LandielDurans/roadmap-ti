import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "quem-roda-agora": {
    accept: [{ answer: "0 sensor\n1 tela\n16 sensor\n20 sensor\n30 sensor\n" }],
    reject: [
      {
        why: "o atraso se acumulou: 16, 26, 36",
        answer: "0 sensor\n1 tela\n16 sensor\n26 sensor\n36 sensor",
      },
      {
        why: "a tela não atrasou ninguém",
        answer: "0 sensor\n1 tela\n10 sensor\n20 sensor\n30 sensor",
      },
      { why: "a leitura atrasada foi pulada", answer: "0 sensor\n1 tela\n20 sensor\n30 sensor" },
    ],
  },
  "pior-atraso": {
    accept: [{ answer: "29 ms" }, { answer: "28" }],
    reject: [
      { why: "só a tela", answer: "18" },
      { why: "esqueceu o período de espera", answer: "19" },
      { why: "somou também o motor", answer: "31" },
      { why: "só o período", answer: "10" },
    ],
  },
  "regras-do-portao": {
    accept: [
      // A falha escrita estado por estado, sem usar QUALQUER.
      {
        swap: [
          [
            "    {QUALQUER, MOTOR_TRAVOU, FALHA,    motor_para},\n",
            "    {FECHADO, MOTOR_TRAVOU, FALHA, motor_para},\n    {ABRINDO, MOTOR_TRAVOU, FALHA, motor_para},\n    {ABERTO, MOTOR_TRAVOU, FALHA, motor_para},\n    {FECHANDO, MOTOR_TRAVOU, FALHA, motor_para},\n    {FALHA, MOTOR_TRAVOU, FALHA, motor_para},\n",
          ],
        ],
      },
      // Sai com break e guarda a ação antes de mudar o estado.
      {
        swap: [
          [
            "            estado = r->para;\n            r->acao();\n            return;\n",
            "            void (*faz)(void) = r->acao;\n            faz();\n            estado = r->para;\n            break;\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "o pedido do cliente ficou de fora",
        swap: [["    {FECHANDO, OBSTACULO,    ABRINDO,  motor_abre},\n", ""]],
      },
      {
        why: "a função não entende QUALQUER",
        swap: [["(r->de == estado || r->de == QUALQUER)", "r->de == estado"]],
      },
      { why: "não para na primeira regra", swap: [["            return;\n", ""]] },
      { why: "muda o estado e esquece o motor", swap: [["            r->acao();\n", ""]] },
      {
        why: "qualquer evento serve",
        swap: [
          [
            "(r->de == estado || r->de == QUALQUER) && r->quando == e",
            "r->de == estado || r->de == QUALQUER",
          ],
        ],
      },
      {
        why: "obstáculo com o portão aberto também age",
        swap: [
          [
            "    {FECHANDO, OBSTACULO,    ABRINDO,  motor_abre},\n",
            "    {QUALQUER, OBSTACULO, ABRINDO, motor_abre},\n",
          ],
        ],
      },
      {
        why: "regra a mais: o obstáculo tira da falha e liga o motor",
        swap: [
          [
            "    {FALHA,    CONTROLE,     ABRINDO,  motor_abre},\n",
            "    {FALHA,    CONTROLE,     ABRINDO,  motor_abre},\n    {FALHA,    OBSTACULO,    ABRINDO,  motor_abre},\n",
          ],
        ],
      },
      {
        why: "não sai da falha",
        swap: [["    {FALHA,    CONTROLE,     ABRINDO,  motor_abre},\n", ""]],
      },
    ],
  },
  "fila-de-eventos": {
    accept: [
      // Máscara em vez de resto, e a diferença guardada em uma variável de 8 bits.
      {
        swap: [
          [
            "    if ((uint8_t)(f->escreve - f->le) == N) {\n",
            "    uint8_t usados = f->escreve - f->le;\n    if (usados >= N) {\n",
          ],
          ["f->dados[f->escreve % N] = e;", "f->dados[f->escreve & (N - 1)] = e;"],
        ],
      },
      // Compara o índice deslocado, sem subtrair.
      { swap: [["(uint8_t)(f->escreve - f->le) == N", "f->escreve == (uint8_t)(f->le + N)"]] },
    ],
    reject: [
      {
        why: "sem voltar a 8 bits, a fila cheia passa despercebida depois da volta",
        swap: [["(uint8_t)(f->escreve - f->le) == N", "f->escreve - f->le == (int)N"]],
      },
      {
        why: "desperdiça uma posição: cabem só 7",
        swap: [["== N) {", "== N - 1) {"]],
      },
      { why: "perde calada", swap: [["        f->perdidos++;\n", ""]] },
      {
        why: "avança o índice mesmo recusando",
        swap: [["        f->perdidos++;\n", "        f->perdidos++;\n        f->escreve++;\n"]],
      },
      {
        why: "mexe na variável com a fila vazia",
        swap: [
          [
            "    if (f->le == f->escreve) {\n",
            "    *e = f->dados[f->le % N];\n    if (f->le == f->escreve) {\n",
          ],
        ],
      },
      {
        why: "não confere a fila vazia",
        swap: [["    if (f->le == f->escreve) {\n        return false;\n    }\n", ""]],
      },
    ],
  },
  "sensor-falso": {
    accept: [
      // O índice corre até n, e a repetição é resolvida na leitura.
      {
        swap: [
          [
            "    const Passo *p = &r->passos[r->i];\n    if (r->i < r->n - 1) {\n        r->i++;\n    }\n",
            "    int qual = r->i < r->n ? r->i++ : r->n - 1;\n    const Passo *p = &r->passos[qual];\n",
          ],
        ],
      },
      // Um caminho só, com o resultado guardado.
      {
        swap: [
          [
            "    if (s->le_mm(s->ctx, &mm) != LEU_OK) {\n        if (*falhas < 255) {\n            (*falhas)++;\n        }\n        return false;\n    }\n    *falhas = 0;\n    return mm >= limite;\n",
            "    bool ok = s->le_mm(s->ctx, &mm) == LEU_OK;\n    *falhas = ok ? 0 : (*falhas == 255 ? 255 : *falhas + 1);\n    return ok && mm >= limite;\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "ignora o erro do sensor",
        swap: [
          [
            "    if (s->le_mm(s->ctx, &mm) != LEU_OK) {",
            "    s->le_mm(s->ctx, &mm);\n    if (0) {",
          ],
        ],
      },
      { why: "trata só um dos erros", swap: [["&mm) != LEU_OK", "&mm) == LEU_TEMPO"]] },
      {
        why: "o contador dá a volta",
        swap: [
          [
            "        if (*falhas < 255) {\n            (*falhas)++;\n        }\n",
            "        (*falhas)++;\n",
          ],
        ],
      },
      { why: "uma leitura boa não zera as falhas", swap: [["    *falhas = 0;\n", ""]] },
      { why: "no limite não é livre", swap: [["return mm >= limite;", "return mm > limite;"]] },
      {
        why: "o falso escreve a distância mesmo com erro",
        swap: [
          [
            "    if (p->resultado == LEU_OK) {\n        *mm = p->mm;\n    }\n",
            "    *mm = p->mm;\n",
          ],
        ],
      },
      {
        why: "o falso volta ao começo do roteiro",
        swap: [
          [
            "    if (r->i < r->n - 1) {\n        r->i++;\n    }\n",
            "    r->i = (r->i + 1) % r->n;\n",
          ],
        ],
      },
    ],
  },
  "diagrama-do-portao": {
    accept: [{ answer: ["fechado", "fim_aberto", "fechando", "abrindo", "controle", "abrindo"] }],
    reject: [
      {
        why: "começa aberto",
        answer: ["ABERTO", "FIM_ABERTO", "FECHANDO", "ABRINDO", "CONTROLE", "ABRINDO"],
      },
      {
        why: "o obstáculo só para o portão",
        answer: ["FECHADO", "FIM_ABERTO", "FECHANDO", "ABERTO", "CONTROLE", "ABRINDO"],
      },
      {
        why: "abre e fica aberto sem fim de curso",
        answer: ["FECHADO", "CONTROLE", "FECHANDO", "ABRINDO", "CONTROLE", "ABRINDO"],
      },
    ],
  },
  "revisao-do-portao": {
    accept: [{ answer: ["36", "34", "27", "16", "5"] }],
    reject: [
      { why: "não viu a espera de 2 s", answer: ["5", "16", "27", "36"] },
      {
        why: "marcou também uma linha certa, a que registra o evento",
        answer: ["5", "11", "16", "27", "34", "36"],
      },
      {
        why: "culpou a comparação em vez da leitura sem conferência",
        answer: ["5", "16", "28", "34", "36"],
      },
      { why: "culpou o motor em vez da troca de estado", answer: ["5", "16", "27", "34", "37"] },
    ],
  },
};
