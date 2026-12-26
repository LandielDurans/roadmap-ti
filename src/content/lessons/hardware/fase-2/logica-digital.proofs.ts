import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "porta-que-sobrou": {
    accept: [
      // Inversor com a outra entrada na alimentação.
      { swap: [["nand(porta_n, porta_n)", "nand(porta_n, 1)"]] },
      // Sem inversor: `armado` entra em duas portas.
      {
        answer: `def alarme(armado, porta_n, fumaca_n):
    x = nand(armado, porta_n)
    y = nand(armado, x)
    return nand(y, fumaca_n)
`,
      },
    ],
    reject: [
      {
        why: "toca com a porta aberta e o alarme desarmado",
        answer: `def alarme(armado, porta_n, fumaca_n):
    return nand(nand(nand(porta_n, fumaca_n), 1), 1)
`,
      },
      {
        why: "esquece que `porta_n` é ativo em 0",
        swap: [["nand(armado, porta)", "nand(armado, porta_n)"]],
      },
      {
        why: "a fumaça só toca com o alarme armado",
        answer: `def alarme(armado, porta_n, fumaca_n):
    evento = nand(porta_n, fumaca_n)
    toca_n = nand(armado, evento)
    return nand(toca_n, toca_n)
`,
      },
      {
        why: "gasta cinco portas",
        answer: `def alarme(armado, porta_n, fumaca_n):
    porta = nand(porta_n, porta_n)
    fumaca = nand(fumaca_n, fumaca_n)
    de_novo = nand(fumaca, fumaca)
    invadiu_n = nand(armado, porta)
    return nand(de_novo, invadiu_n)
`,
      },
      {
        why: "usa `if` e `not` no lugar das portas",
        answer: `def alarme(armado, porta_n, fumaca_n):
    if not fumaca_n:
        return 1
    return int(armado and not porta_n)
`,
      },
      {
        why: "usa aritmética no lugar das portas",
        answer: `def alarme(armado, porta_n, fumaca_n):
    return 1 - fumaca_n * (1 - armado * (1 - porta_n))
`,
      },
    ],
  },
  "soma-com-flags": {
    accept: [
      // Converte os padrões e testa a faixa; devolve booleanos em uma lista.
      {
        answer: `def soma8(a, b):
    com_sinal = lambda x: x - 256 if x >= 128 else x
    s = com_sinal(a) + com_sinal(b)
    return [(a + b) % 256, a + b >= 256, not -128 <= s <= 127]
`,
      },
      {
        answer: `def soma8(a, b):
    r = (a + b) & 255
    mesmo_sinal = (a >> 7) == (b >> 7)
    trocou = (r >> 7) != (a >> 7)
    return r, 1 if r < a else 0, 1 if mesmo_sinal and trocou else 0
`,
      },
    ],
    reject: [
      { why: "o resultado sai com mais de 8 bits", swap: [["total & 0xFF", "total"]] },
      { why: "255 já conta como carry", swap: [["total > 255", "total >= 255"]] },
      {
        why: "overflow é qualquer total acima de 127",
        swap: [["(a ^ r) & (b ^ r) & 0x80 != 0", "total > 127"]],
      },
      {
        why: "só vê o overflow para cima, entre dois positivos",
        swap: [["(a ^ r) & (b ^ r) & 0x80 != 0", "a < 128 and b < 128 and r > 127"]],
      },
      {
        why: "só vê o overflow para baixo, entre dois negativos",
        swap: [["(a ^ r) & (b ^ r) & 0x80 != 0", "a > 127 and b > 127 and r < 128"]],
      },
      {
        why: "olha uma entrada só, e sinais diferentes viram overflow",
        swap: [["(a ^ r) & (b ^ r) & 0x80 != 0", "(a ^ r) & 0x80 != 0"]],
      },
      { why: "overflow copiado do carry", swap: [["return r, c, v", "return r, c, c"]] },
      { why: "os avisos saem trocados", swap: [["return r, c, v", "return r, v, c"]] },
    ],
  },
  "linha-de-interrupcao": {
    accept: [{ answer: { r: 6200 } }, { answer: { r: 7500 } }],
    reject: [
      { why: "gasta mais de 0,5 mA com a linha presa", answer: { r: 5600 } },
      { why: "sobe devagar demais", answer: { r: 8200 } },
      { why: "o pull-up de quem só pensa em economia", answer: { r: 100000 } },
    ],
  },
  "semaforo-com-pedestre": {
    accept: [
      // Sem tabela: monta o ciclo e recorta.
      {
        answer: `def semaforo(botoes):
    saida = ""
    while len(saida) < len(botoes):
        verde = botoes[len(saida):len(saida) + 5]
        saida += "VVVVVAARRR"
        if "1" in verde:
            saida += "TTTT"
    return saida[:len(botoes)]
`,
      },
      // Conta para cima e apaga o pedido ao voltar para o verde.
      {
        answer: `DURA = dict(V=5, A=2, R=3, T=4)


def semaforo(botoes):
    e, n, p, fora = "V", 0, 0, []
    for b in botoes:
        fora.append(e)
        if e == "V":
            p = p or int(b)
        n += 1
        if n >= DURA[e]:
            n = 0
            if e == "V":
                e = "A"
            elif e == "A":
                e = "R"
            elif e == "R" and p:
                e = "T"
            else:
                e, p = "V", 0
    return "".join(fora)
`,
      },
    ],
    reject: [
      { why: "não guarda o pedido", swap: [["            pedido = True\n", "            pass\n"]] },
      {
        why: "olha o botão só no fim do vermelho",
        swap: [["com_pedido if pedido else", 'com_pedido if botao == "1" else']],
      },
      { why: "o botão vale em qualquer estado", swap: [['estado == "V" and botao', "botao"]] },
      {
        why: "o botão vale também no amarelo",
        swap: [['estado == "V" and', 'estado in "VA" and']],
      },
      {
        why: "o botão vale também na travessia",
        swap: [['estado == "V" and', 'estado in "VT" and']],
      },
      {
        why: "o último pulso do verde não aceita o botão",
        swap: [['botao == "1":', 'botao == "1" and resta > 1:']],
      },
      {
        why: "o pedido nunca é apagado",
        swap: [["                pedido = False\n", "                pass\n"]],
      },
      { why: "um pulso a mais em cada estado", swap: [["if resta == 0:", "if resta < 0:"]] },
      { why: "a travessia dura 3 pulsos", swap: [['"T": (4,', '"T": (3,']] },
      { why: "depois da travessia vem o vermelho", swap: [['(4, "V", "V")', '(4, "R", "R")']] },
      {
        why: "a letra é a do estado seguinte",
        swap: [
          ["        saida += estado\n", ""],
          [
            "                pedido = False\n",
            "                pedido = False\n        saida += estado\n",
          ],
        ],
      },
      {
        why: "a chamada seguinte lembra da anterior",
        swap: [
          [
            "def semaforo(botoes):\n",
            'estado, resta, pedido = "V", 5, False\n\n\ndef semaforo(botoes):\n    global estado, resta, pedido\n',
          ],
          [
            '    estado = "V"\n    resta = 5  # pulsos que faltam neste estado\n    pedido = False\n',
            "",
          ],
        ],
      },
    ],
  },
};
