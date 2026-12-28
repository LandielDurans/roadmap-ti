import type { LessonProofs } from "../../proofs";

const DESC =
  "description: Escreve a carta de empréstimo de uma peça para outro museu. Use quando pedirem carta, termo ou pedido de empréstimo de peça. Não use para carta de agradecimento.";

export const proofs: LessonProofs = {
  "quanto-uma-skill-ocupa": {
    accept: [{ answer: "4200" }, { answer: "4.200" }],
    reject: [
      { why: "conta só a descrição da skill usada", answer: "3100" },
      { why: "esquece as descrições", answer: "3000" },
      { why: "carrega os doze corpos", answer: "37200" },
      { why: "conta só as descrições", answer: "1200" },
    ],
  },
  "a-descricao-da-ficha": {
    accept: [
      {
        answer: `descricao = "Gera o registro de catalogação das peças que entram no acervo. Use quando alguém pedir para registrar, catalogar ou fazer a ficha de um objeto. Não use em legenda, rede social ou oficina."
mostrar(descricao)
`,
      },
      {
        answer: `descricao = """Cataloga peça do museu e entrega a ficha pronta.
Usar quando pedirem ficha, catalogação, registro ou entrada de doação.
Não usar para inscrição em oficina."""
mostrar(descricao)
`,
      },
      {
        answer: `descricao = "Cria fichas técnicas de objetos do acervo. Use quando for preciso catalogar, registrar ou descrever peça, vaso, quadro ou relógio. Não use para legendas, posts ou fichas de inscrição de oficina."
mostrar(descricao)
`,
      },
      {
        answer: `descricao = "Escreve fichas de catalogação. Use quando pedirem ficha, registro ou catalogação de peça, objeto ou doação. Não use para legenda de vitrine, post nem inscrição em oficina."
mostrar(descricao)
`,
      },
    ],
    reject: [
      {
        why: "descrição vaga",
        answer: 'descricao = "Ajuda com o acervo do museu."\nmostrar(descricao)\n',
      },
      {
        why: "não fecha para a inscrição da oficina",
        swap: [["Não use para legenda de vitrine, post nem inscrição em oficina.", ""]],
      },
      {
        why: "lista objetos, e abre na legenda do vaso",
        swap: [
          ["peça, objeto ou doação", "vaso, relógio, quadro ou doação"],
          ["legenda de vitrine, post nem inscrição", "inscrição"],
        ],
      },
      {
        why: "esquece a doação e o registro",
        swap: [["ficha, registro ou catalogação de peça, objeto ou doação", "ficha de peça"]],
      },
      {
        why: "não diz o que faz",
        swap: [["Escreve a ficha de catalogação de uma peça do museu. ", ""]],
      },
      {
        why: "não diz quando usar",
        swap: [["Use quando pedirem ficha", "Serve para ficha"]],
      },
    ],
  },
  "o-que-cortar-do-corpo": {
    accept: [{ answer: ["6", "3", "1"] }],
    reject: [
      { why: "corta a regra que nasceu de um erro", answer: ["1", "3", "4", "6"] },
      { why: "deixa um conselho geral", answer: ["1", "3"] },
      { why: "corta a pergunta sobre conservação", answer: ["1", "3", "5", "6"] },
    ],
  },
  "onde-mexer": {
    accept: [
      { answer: ["Descrição", "Corpo", "descricao", "apague"] },
      { answer: ["na descrição", "no corpo", "na descrição", "apagar o passo"] },
    ],
    reject: [
      {
        why: "reescreve o corpo de uma skill que não abriu",
        answer: ["corpo", "corpo", "descrição", "apagar"],
      },
      {
        why: "mexe na descrição quando a ficha é que saiu errada",
        answer: ["descrição", "descrição", "descrição", "apagar"],
      },
      {
        why: "guarda o passo que não muda nada",
        answer: ["descrição", "corpo", "descrição", "manter"],
      },
    ],
  },
  "leia-antes-de-ligar": {
    accept: [{ answer: ["13", "8", "12"] }],
    reject: [
      { why: "olha só o programa", answer: ["12", "13"] },
      { why: "não vê a leitura da pasta pessoal", answer: ["8", "12"] },
      { why: "acusa o passo que só roda o programa", answer: ["7", "8", "12", "13"] },
    ],
  },
  "a-carta-de-emprestimo": {
    accept: [
      {
        swap: [
          [
            DESC,
            'description: "Escreve a carta de empréstimo de uma peça. Use quando pedirem: carta, termo ou empréstimo."',
          ],
        ],
      },
      {
        swap: [
          [
            DESC,
            "description: >\n  Prepara a carta para emprestar peça a outro museu.\n  Use quando pedirem empréstimo ou cessão temporária.\nlicense: uso interno",
          ],
        ],
      },
      {
        answer: `skill = """---
name: "carta-de-emprestimo"
description: Redige a carta de empréstimo de peças do acervo. Usar quando alguém pedir empréstimo.
---
# Carta

1) Escreva a data em que a peça será devolvida. Se não souber, pare e pergunte.
2) Diga quem paga o seguro na ida e na volta.
3) Identifique a peça pelo número de registro.
4) Use o texto de references/modelo-de-carta.md.

**Pronto quando** os quatro itens acima aparecem na carta.
"""
conferir(skill)
`,
      },
      {
        answer: `skill = """---
name: carta-de-emprestimo
description: Escreve a carta de empréstimo de uma peça. Use quando pedirem empréstimo.
---
- 1. Confira a data de devolução.
- 2. Diga quem paga o seguro.
- 3. Escreva o número de registro.
- 4. Siga references/modelo-de-carta.md.

Pronto quando cada item está na carta.
"""
conferir(skill)
`,
      },
    ],
    reject: [
      {
        why: "nome com acento",
        swap: [["name: carta-de-emprestimo", "name: carta-de-empréstimo"]],
      },
      {
        why: "nome diferente da pasta",
        swap: [["name: carta-de-emprestimo", "name: carta-emprestimo"]],
      },
      {
        why: "nome com maiúscula e espaço",
        swap: [["name: carta-de-emprestimo", "name: Carta de Emprestimo"]],
      },
      {
        why: "dois-pontos na descrição sem aspas",
        swap: [["Use quando pedirem carta", "Use quando: pedirem carta"]],
      },
      { why: "descrição vaga", swap: [[DESC, "description: Ajuda com cartas."]] },
      { why: "não diz quando usar", swap: [["Use quando pedirem carta", "Faz carta"]] },
      {
        why: "esquece a devolução nos passos",
        swap: [["a data de devolução ou quem paga", "quem paga"]],
      },
      { why: "esquece o seguro nos passos", swap: [[" ou quem paga o seguro,", ","]] },
      {
        why: "esquece o registro nos passos",
        swap: [['com o número de registro, como em "vaso, registro 1042"', "pelo nome"]],
      },
      {
        why: "não manda abrir o modelo",
        swap: [["Abra references/modelo-de-carta.md", "Abra o modelo"]],
      },
      { why: "sem critério de pronto", swap: [["Pronto quando a carta traz", "A carta traz"]] },
      {
        why: "deixa a senha",
        swap: [
          ["4. Deixe a assinatura", "Senha do e-mail do museu: acervo123\n4. Deixe a assinatura"],
        ],
      },
      {
        why: "troca a senha e continua guardando",
        swap: [["4. Deixe a assinatura", "Senha do e-mail: outra987\n4. Deixe a assinatura"]],
      },
      {
        why: "um texto corrido no lugar dos passos",
        swap: [
          ["1. Reúna", "Reúna"],
          ["2. Abra", "Abra"],
          ["3. Cite", "Cite"],
        ],
      },
      {
        why: "texto antes do cabeçalho",
        swap: [['skill = """\n---', 'skill = """\nMinha skill\n---']],
      },
    ],
  },
};
