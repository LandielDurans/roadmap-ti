import type { LessonProofs } from "../../proofs";

const TITULO = "fix: espera 20 ms antes da primeira leitura";

export const proofs: LessonProofs = {
  "a-mudanca-que-ficou-de-fora": {
    accept: [{ answer: "periodo = 5\nperiodo = 1\n" }],
    reject: [
      { why: "achou que o commit leva o que está na pasta", answer: "periodo = 1\nperiodo = 1" },
      { why: "trocou os dois", answer: "periodo = 1\nperiodo = 5" },
    ],
  },
  "a-mensagem-que-explica": {
    accept: [
      {
        answer:
          "fix(sensor): aumenta a espera depois de ligar\n\nSe a leitura vem antes de 20 ms, o sensor responde zero.",
      },
      {
        answer:
          "fix: aguarda o sensor acordar\n\nO sensor devolve 0 quando é lido logo depois de ligado. Com 20 ms ele já responde certo.",
      },
      {
        answer:
          "fix: corrige leitura zerada ao ligar o sensor\n\nCom 5 ms de espera, a leitura vinha cedo demais e o registrador ainda valia 0.\nO sensor só fica pronto depois de 20 ms.",
      },
      {
        answer: `${TITULO}\n\n- lido com menos de 20 ms, devolve 0\n- a folha pede essa espera`,
      },
      {
        answer:
          "fix: quando liga o sensor, espera 20 ms\n\nRecém-ligado, ele responde 0. Depois de 20 ms ele não devolve mais 0.",
      },
      {
        answer:
          "fix(leitura): espera o sensor ficar pronto\n\nAbaixo de 20 ms a leitura sai zerada.",
      },
    ],
    reject: [
      {
        why: "repete o diff e não diz o motivo",
        answer: `${TITULO}\n\nMuda espera_ms de 5 para 20.`,
      },
      {
        why: "só a primeira linha",
        answer: TITULO,
      },
      {
        why: "diz o que aparece, e não quando",
        answer: `${TITULO}\n\nO sensor devolvia 0.`,
      },
      {
        why: "título com substantivo no lugar do verbo",
        answer: "fix: correção do tempo do sensor\n\nLido antes de 20 ms, o sensor devolve 0.",
      },
      {
        why: "título com particípio",
        answer: "fix: corrigido o tempo do sensor\n\nLido antes de 20 ms, o sensor devolve 0.",
      },
      {
        why: "título com gerúndio",
        answer: "fix: aumentando a espera\n\nLido antes de 20 ms, o sensor devolve 0.",
      },
      {
        why: "título no passado",
        answer: "fix: aumentei a espera\n\nLido antes de 20 ms, o sensor devolve 0.",
      },
      {
        why: "sem o tipo",
        answer: "Espera 20 ms antes da leitura\n\nfix: lido antes de 20 ms, o sensor devolve 0.",
      },
      {
        why: "título e corpo grudados",
        answer: `${TITULO}\nLido antes de 20 ms, o sensor devolve 0.`,
      },
      {
        why: "título comprido demais",
        answer:
          "fix: espera 20 ms antes da primeira leitura porque o sensor devolve zero se for lido cedo\n\nLido antes de 20 ms, o sensor devolve 0.",
      },
      {
        why: "título com ponto final",
        answer: `${TITULO}.\n\nLido antes de 20 ms, o sensor devolve 0.`,
      },
    ],
  },
  "o-proximo-numero": {
    accept: [
      {
        answer: `import re

def proxima(versao, commits):
    a, b, c = map(int, versao.split("."))
    peso = 0
    for m in commits:
        cab = re.match(r"(\\w+)(\\([^)]*\\))?(!)?:", m)
        if (cab and cab[3]) or "\\nBREAKING CHANGE:" in m:
            peso = max(peso, 3)
        elif cab and cab[1] == "feat":
            peso = max(peso, 2)
        elif cab and cab[1] == "fix":
            peso = max(peso, 1)
    return [versao, f"{a}.{b}.{c+1}", f"{a}.{b+1}.0", f"{a+1}.0.0"][peso]
`,
      },
    ],
    reject: [
      {
        why: "esquece de zerar os números da direita",
        swap: [["{a}.{b + 1}.0", "{a}.{b + 1}.{c}"]],
      },
      { why: "a versão que quebra não zera", swap: [["{a + 1}.0.0", "{a + 1}.{b}.{c}"]] },
      {
        why: "só vê o `!`",
        swap: [[' or "BREAKING CHANGE:" in mensagem', ""]],
      },
      {
        why: "só vê o rodapé",
        swap: [['tipo.endswith("!") or ', ""]],
      },
      {
        why: "procura a exclamação na mensagem toda",
        swap: [['tipo.endswith("!")', '"!" in mensagem']],
      },
      {
        why: "procura `feat` em qualquer lugar da mensagem",
        swap: [['tipo.startswith("feat")', '"feat" in mensagem']],
      },
      {
        why: "não reconhece `fix(serial)` como conserto",
        swap: [['tipo.startswith("fix")', 'tipo == "fix"']],
      },
      {
        why: "sobe sempre, mesmo só com documentação",
        swap: [["return versao", 'return f"{a}.{b}.{c + 1}"']],
      },
      {
        why: "conserto vence a novidade",
        swap: [
          [
            'if novidade:\n        return f"{a}.{b + 1}.0"',
            'if conserto:\n        return f"{a}.{b}.{c + 1}"',
          ],
          [
            'if conserto:\n        return f"{a}.{b}.{c + 1}"\n    return versao',
            'if novidade:\n        return f"{a}.{b + 1}.0"\n    return versao',
          ],
        ],
      },
    ],
  },
  "o-que-nao-deveria-entrar": {
    accept: [{ answer: ["9", "7", "5", "3", "2"] }],
    reject: [
      { why: "deixou passar o arquivo local do KiCad", answer: ["2", "3", "5", "9"] },
      { why: "tirou a própria placa", answer: ["2", "3", "5", "6", "7", "9"] },
      { why: "tirou a lista de pacotes", answer: ["2", "3", "5", "7", "9", "10"] },
    ],
  },
  "o-conflito-do-alarme": {
    accept: [
      {
        answer:
          "int alarme(int decimos, int ligado) {\n    return decimos > (ligado ? 309 : 320);\n}\n",
      },
      {
        answer: `int alarme(int decimos, int ligado) {
    const int limite = 320;
    return decimos > limite || (ligado && decimos >= limite - 10);
}
`,
      },
    ],
    reject: [
      {
        why: "ficou só com a `main`",
        answer:
          "int alarme(int decimos, int ligado) {\n    (void)ligado;\n    return decimos > 320;\n}\n",
      },
      {
        why: "ficou só com o branch",
        swap: [
          ["310", "290"],
          ["320", "300"],
        ],
      },
      { why: "juntou os textos e esqueceu o segundo número", swap: [["310", "290"]] },
      { why: "para em 31,0, e não abaixo", swap: [[">= 310", "> 310"]] },
    ],
  },
  "dois-commits-que-sumiram": {
    accept: [
      { answer: ["HEAD@{1}", "revert"] },
      { answer: ["3bb997b", "revert"] },
      { answer: ["ORIG_HEAD", "revert"] },
    ],
    reject: [
      { why: "deu nome ao mais antigo dos dois", answer: ["5b9e83c", "revert"] },
      { why: "deu nome ao commit que já tinha", answer: ["f699bc6", "revert"] },
      { why: "encolhe a história dos colegas", answer: ["3bb997b", "reset"] },
    ],
  },
  "a-maquina-limpa": {
    accept: [{ answer: ["pull_request", "checkout", "./testa"] }],
    reject: [
      { why: "compila e não roda", answer: ["pull_request", "checkout", "testa"] },
      { why: "trocou o evento", answer: ["merge", "checkout", "./testa"] },
    ],
  },
  "quanto-tempo-ate-o-culpado": {
    accept: [{ answer: "28" }, { answer: "28 minutos" }],
    reject: [
      { why: "parou nos seis passos da conta para baixo", answer: "24" },
      { why: "deu o número de testes, e não os minutos", answer: "7" },
      { why: "um por um", answer: "480" },
      { why: "um teste a mais", answer: "32" },
    ],
  },
  "a-tarde-de-experimentos": {
    accept: [{ answer: "1\n5\n3\n9\n" }],
    reject: [
      { why: "achou que o `restore` traz de volta o 2", answer: "2\n5\n3\n9" },
      { why: "achou que o `revert` apaga o commit", answer: "1\n5\n1\n9" },
      { why: "contou o commit do outro branch", answer: "1\n5\n4\n9" },
      { why: "achou que o `revert` mexe no `teste`", answer: "1\n5\n3\n5" },
      { why: "o `switch` levou o 9 para a `main`", answer: "9\n1\n3\n9" },
    ],
  },
};
