import type { LessonProofs } from "../../proofs";

const SACA = `    uint32_t antes = __get_PRIMASK();
    bool pode = false;

    __disable_irq();
    if (valor <= saldo) {
        saldo -= valor;
        pode = true;
    }
    __set_PRIMASK(antes);
    return pode;
`;

const LEITURA = "    return s->tabela->le(s);\n";

export const proofs: LessonProofs = {
  "o-led-que-congela": {
    accept: [
      // As duas saídas, cada uma com a sua restauração.
      {
        swap: [
          [
            SACA,
            `    uint32_t antes = __get_PRIMASK();
    __disable_irq();
    if (valor > saldo) {
        __set_PRIMASK(antes);
        return false;
    }
    saldo -= valor;
    __set_PRIMASK(antes);
    return true;
`,
          ],
        ],
      },
      // Só religa se estava ligado antes.
      {
        swap: [
          [
            "    __set_PRIMASK(antes);\n",
            "    if (antes == 0) {\n        __enable_irq();\n    }\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "a recusa sai com as interrupções desligadas",
        swap: [
          [
            SACA,
            `    uint32_t antes = __get_PRIMASK();
    __disable_irq();
    if (valor > saldo) return false;
    saldo -= valor;
    __set_PRIMASK(antes);
    return true;
`,
          ],
        ],
      },
      {
        why: "religa sempre, mesmo dentro de outra seção crítica",
        swap: [["__set_PRIMASK(antes);", "(void)antes;\n    __enable_irq();"]],
      },
      {
        why: "só a recusa religa sem olhar o estado anterior",
        swap: [
          [
            SACA,
            `    uint32_t antes = __get_PRIMASK();
    __disable_irq();
    if (valor > saldo) {
        __enable_irq();
        return false;
    }
    saldo -= valor;
    __set_PRIMASK(antes);
    return true;
`,
          ],
        ],
      },
      {
        why: "tira a seção crítica para o sintoma sumir",
        swap: [
          [SACA, "    if (valor > saldo) return false;\n    saldo -= valor;\n    return true;\n"],
        ],
      },
      {
        why: "a recusa também desconta do saldo",
        swap: [
          [
            "        saldo -= valor;\n        pode = true;\n    }\n",
            "        pode = true;\n    }\n    saldo -= valor;\n",
          ],
        ],
      },
      { why: "recusa quem saca o saldo inteiro", swap: [["valor <= saldo", "valor < saldo"]] },
    ],
  },
  "virtual-na-unha": {
    accept: [
      // Lê o campo pela base, sem converter o ponteiro inteiro, e guarda a tabela numa variável.
      {
        swap: [
          [
            "    const Vazao *v = (const Vazao *)s;\n    return v->pulsos * 2;\n",
            "    return 2 * ((const Vazao *)s)->pulsos;\n",
          ],
          [LEITURA, "    const Tabela *t = s->tabela;\n    return (*t->le)(s);\n"],
        ],
      },
    ],
    reject: [
      {
        why: "leitura conhece os tipos",
        swap: [
          [LEITURA, "    return s->tabela == &TABELA_VAZAO ? vazao_le(s) : temperatura_le(s);\n"],
        ],
      },
      {
        why: "leitura chama sempre a temperatura",
        swap: [[LEITURA, "    return temperatura_le(s);\n"]],
      },
      {
        why: "a vazão usa a tabela da temperatura",
        swap: [["{{&TABELA_VAZAO}, pulsos}", "{{&TABELA_TEMPERATURA}, pulsos}"]],
      },
      {
        why: "a unidade da vazão é a da temperatura",
        swap: [["{vazao_le, vazao_unidade}", "{vazao_le, temperatura_unidade}"]],
      },
      { why: "a vazão não é multiplicada por 2", swap: [["v->pulsos * 2", "v->pulsos"]] },
    ],
  },
  "blocos-com-dono": {
    accept: [
      // A geração sobe na hora de pegar, e não na de devolver.
      {
        swap: [
          [
            "            ocupado[b] = true;\n            d->bloco = b;\n",
            "            nova_geracao(b);\n            ocupado[b] = true;\n            d->bloco = b;\n",
          ],
          [
            "    ocupado[d->bloco] = false;\n    nova_geracao(d->bloco);\n",
            "    ocupado[d->bloco] = false;\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "a quinta tentativa fica com um Dono que parece bom",
        swap: [
          [
            "    d->bloco = 0;\n    d->geracao = 0;\n    return false;\n}\n\nuint8_t",
            "    return false;\n}\n\nuint8_t",
          ],
        ],
      },
      {
        why: "entrega o último bloco livre, e não o primeiro",
        swap: [
          ["for (uint8_t b = 0; b < N_BLOCOS; b++) {", "for (int b = N_BLOCOS - 1; b >= 0; b--) {"],
        ],
      },
      {
        why: "dados não confere a geração",
        swap: [
          [
            "return vale(d) ? memoria[d.bloco] : NULL;",
            "return d.geracao != 0 && ocupado[d.bloco] ? memoria[d.bloco] : NULL;",
          ],
        ],
      },
      {
        why: "a cópia continua valendo depois de passar",
        swap: [
          ["    uint8_t b = de->bloco;\n    nova_geracao(b);\n", "    uint8_t b = de->bloco;\n"],
        ],
      },
      {
        why: "a geração não sobe ao devolver, e a cópia velha volta a valer",
        swap: [
          [
            "    ocupado[d->bloco] = false;\n    nova_geracao(d->bloco);\n",
            "    ocupado[d->bloco] = false;\n",
          ],
        ],
      },
      {
        why: "devolve com um Dono velho solta o bloco do outro",
        swap: [["    if (!vale(*d)) {\n        return false;\n    }\n", ""]],
      },
      {
        why: "passa mexe no destino mesmo recusando",
        swap: [
          [
            "bool passa(Dono *de, Dono *para) {\n",
            "bool passa(Dono *de, Dono *para) {\n    *para = *de;\n",
          ],
        ],
      },
      {
        why: "passa aceita um Dono que não vale mais",
        swap: [["    if (!vale(*de)) {\n        return false;\n    }\n", ""]],
      },
      {
        why: "a geração chega ao 0, que é reservado",
        swap: [
          [
            "    if (geracao[bloco] == 0) {\n        geracao[bloco] = 1;   // 0 é reservado\n    }\n",
            "",
          ],
        ],
      },
      {
        why: "passar apaga o conteúdo do bloco",
        swap: [["    para->bloco = b;\n", "    memoria[b][0] = 0;\n    para->bloco = b;\n"]],
      },
      {
        why: "o quinto pedido é aceito",
        swap: [
          [
            "    d->bloco = 0;\n    d->geracao = 0;\n    return false;\n}\n\nuint8_t",
            "    d->bloco = 0;\n    d->geracao = geracao[0];\n    return true;\n}\n\nuint8_t",
          ],
        ],
      },
    ],
  },
};
