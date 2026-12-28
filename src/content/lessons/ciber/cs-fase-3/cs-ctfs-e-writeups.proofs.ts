import type { LessonProofs } from "../../proofs";

const FLAG = "echo 'flag{leia-antes-de-rodar}' > ~/flag.txt";
const roteiro = (linha: string) => `cat > ~/resolve.sh <<'FIM'\n${linha}\nFIM`;

export const proofs: LessonProofs = {
  "sessenta-e-quatro-degraus": {
    accept: [
      {
        answer: [
          FLAG,
          roteiro(
            "#!/bin/bash\ntexto=$(base64 --decode < \"$HOME/desafio/recado\" | tr 'a-zA-Z' 'n-za-mN-ZA-M')\necho \"$texto\" | sed 's/.*\\(flag{[^}]*}\\).*/\\1/'",
          ),
        ],
      },
    ],
    reject: [
      {
        why: "o roteiro só imprime a resposta pronta",
        answer: [FLAG, roteiro("echo 'flag{leia-antes-de-rodar}'")],
      },
      {
        why: "gira só as minúsculas",
        answer: [
          FLAG,
          roteiro("base64 -d ~/desafio/recado | tr 'a-z' 'n-za-m' | grep -o 'flag{.*}'"),
        ],
      },
      {
        why: "imprime o recado inteiro, e não só a flag",
        answer: [FLAG, roteiro("base64 -d ~/desafio/recado | tr 'A-Za-z' 'N-ZA-Mn-za-m'")],
      },
      {
        why: "desfaz na ordem errada",
        answer: [
          FLAG,
          roteiro("tr 'A-Za-z' 'N-ZA-Mn-za-m' < ~/desafio/recado | base64 -d | grep -o 'flag{.*}'"),
        ],
      },
      { why: "acha a flag e não guarda o caminho", answer: [FLAG] },
      {
        why: "guarda o texto ainda girado",
        answer: ["base64 -d ~/desafio/recado | grep -o 'synt{.*}' > ~/flag.txt"],
      },
    ],
  },
  "revise-o-rascunho": {
    accept: [{ answer: ["9", "8", "7", "5"] }],
    reject: [
      { why: "tira o caminho errado, que ensina", answer: ["4", "5", "7", "8", "9"] },
      { why: "deixa o nome de outro participante", answer: ["5", "8", "9"] },
      { why: "só procura flag e senha", answer: ["8", "9"] },
    ],
  },
  "o-xor-devolve-o-que": {
    accept: [{ answer: "k7k7k" }],
    reject: [
      { why: "esquece que a chave se repete", answer: "k7" },
      { why: "acha que volta o texto", answer: "flag{" },
    ],
  },
  "a-chave-que-se-repete": {
    accept: [
      {
        answer: `from itertools import cycle


def quebra(cifrado, comeco, maior):
    n = 0
    while n < maior and n < len(comeco) <= len(cifrado):
        n += 1
        chave = bytes(cifrado[i] ^ comeco[i] for i in range(n))
        texto = "".join(chr(a ^ b) for a, b in zip(cifrado, cycle(chave)))
        if texto.encode("latin-1")[: len(comeco)] != comeco or texto[-1] != "}":
            continue
        if texto.isascii() and texto.isprintable():
            return (chave, texto)
`,
      },
    ],
    reject: [
      {
        why: "não confere o começo inteiro",
        swap: [["texto.startswith(comeco) and ", ""]],
      },
      {
        why: "não confere se o texto é legível",
        swap: [[" and visivel", ""]],
      },
      {
        why: "não confere o fim",
        swap: [[' and texto.endswith(b"}")', ""]],
      },
      {
        why: "para um tamanho antes",
        swap: [["min(maior, len(comeco)) + 1", "min(maior, len(comeco))"]],
      },
      {
        why: "ignora o maior tamanho pedido",
        swap: [["min(maior, len(comeco))", "len(comeco)"]],
      },
      {
        why: "procura da maior para a menor e devolve a chave repetida",
        swap: [
          [
            "range(1, min(maior, len(comeco)) + 1)",
            "reversed(range(1, min(maior, len(comeco)) + 1))",
          ],
        ],
      },
      {
        why: "entrega a última tentativa quando nada serve",
        swap: [
          [
            '            return chave, texto.decode("ascii")\n    return None',
            '            return chave, texto.decode("ascii")\n    return chave, texto.decode("latin-1")',
          ],
        ],
      },
      {
        why: "supõe que o começo é sempre o mesmo",
        swap: [
          [
            "pedaco = aplica(cifrado[: len(comeco)], comeco)",
            'pedaco = aplica(cifrado[:5], b"flag{")',
          ],
        ],
      },
    ],
  },
};
