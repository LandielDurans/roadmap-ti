import type { LessonProofs } from "../../proofs";

const T10 = `def test_dez():
    assert escolher(["1.10.0", "1.9.0"], "1.10.0", 1) == ["1.9.0"]
`;
const TAR = `def test_ar():
    assert "1.2.0" not in escolher(["1.2.0", "1.3.0", "1.4.0"], "1.2.0", 1)
`;
const TMAIS = `def test_quantidade():
    assert escolher(["1.2.0", "1.3.0", "1.4.0"], "1.4.0", 2) == ["1.2.0"]
`;
const TTOTAL = `def test_total():
    assert not escolher(["1.4.0", "1.5.0"], "1.5.0", 3)
`;

export const proofs: LessonProofs = {
  "a-porta-da-faxina": {
    accept: [{ answer: ["int", "store_true", "parse_args", "1"] }],
    reject: [
      { why: "aceita manter zero", answer: ["int", "store_true", "parse_args", "0"] },
      { why: "deixa o número como texto", answer: ["str", "store_true", "parse_args", "1"] },
      { why: "ensaio que pede um valor", answer: ["int", "store", "parse_args", "1"] },
    ],
  },
  "o-ensaio-que-mentiu": {
    accept: [{ answer: ["3"] }],
    reject: [
      { why: "acusa a execução, que está certa", answer: ["6"] },
      { why: "acusa o if", answer: ["2"] },
    ],
  },
  "dez-vem-depois-de-nove": {
    accept: [
      { answer: "['1.10.0', '1.2.0', '1.9.0']\n['1.2.0', '1.9.0', '1.10.0']\n['1.9.0', '1.10.0']" },
    ],
    reject: [
      {
        why: "acha que a ordem de texto já é a de gente",
        answer: "['1.2.0', '1.9.0', '1.10.0']\n['1.2.0', '1.9.0', '1.10.0']\n['1.9.0', '1.10.0']",
      },
      {
        why: "pega os dois primeiros",
        answer: "['1.10.0', '1.2.0', '1.9.0']\n['1.2.0', '1.9.0', '1.10.0']\n['1.2.0', '1.9.0']",
      },
    ],
  },
  "quem-sai-da-pasta": {
    accept: [
      {
        answer: `def escolher(versoes, no_ar, manter):
    novas = sorted(versoes, key=lambda v: [int(x) for x in v.split(".")], reverse=True)
    saem = [v for v in novas[manter:] if v != no_ar]
    saem.reverse()
    return saem`,
      },
    ],
    reject: [
      { why: "ordem alfabética", swap: [["sorted(versoes, key=chave)", "sorted(versoes)"]] },
      { why: "apaga a do ar", swap: [[" and v != no_ar", ""]] },
      {
        why: "a do ar toma o lugar de uma das novas",
        swap: [
          [
            "ordenadas[-manter:]",
            "ordenadas[len(ordenadas) - manter + (no_ar not in ordenadas[-manter:]):]",
          ],
        ],
      },
      {
        why: "conta ao contrário e apaga quando manter passa do total",
        swap: [["v not in ficam", "v in ordenadas[: len(ordenadas) - manter]"]],
      },
      {
        why: "mexe na lista de quem chamou",
        swap: [
          [
            "ordenadas = sorted(versoes, key=chave)",
            "versoes.sort(key=chave)\n    ordenadas = versoes",
          ],
        ],
      },
      {
        why: "compara só as duas primeiras partes",
        swap: [['for p in v.split("."))', 'for p in v.split(".")[:2])']],
      },
      { why: "resposta decorada", answer: 'def escolher(v, a, m): return ["1.2.0"]' },
    ],
  },
  "testes-que-acusam": {
    accept: [
      { answer: [T10, TAR, TMAIS, TTOTAL].join("\n") },
      {
        // Um caso só pega dois medos, com variável no meio.
        answer: `def test_dez_e_ar():
    saiu = escolher(["1.4.0", "1.9.0", "1.10.0"], "1.4.0", 1)
    assert saiu == ["1.9.0"]
def test_manter_demais():
    assert escolher(["1.4.0", "1.5.0"], "1.5.0", 3) == []`,
      },
    ],
    reject: [
      {
        why: "só o teste do ponto de partida, que não acusa nada",
        answer: 'def test_uma():\n    assert escolher(["1.4.0"], "1.4.0", 1) == []',
      },
      { why: "teste que falha sempre", answer: "def test_nada():\n    assert False" },
      { why: "nenhum teste", answer: 'print("quatro testes escritos")' },
      {
        why: "chama e não compara",
        answer: 'def test_dez():\n    escolher(["1.10.0", "1.9.0"], "1.10.0", 1)',
      },
      { why: "falta o medo da ordem", answer: [TAR, TMAIS, TTOTAL].join("\n") },
      { why: "falta o medo do ar", answer: [T10, TMAIS, TTOTAL].join("\n") },
      { why: "falta o medo do total", answer: [T10, TAR, TMAIS].join("\n") },
      { why: "sem ninguém para sair, não vê a que sobra", answer: [TAR, TTOTAL].join("\n") },
      {
        why: "escreve o próprio escolher e testa ele",
        answer: `def meu(versoes, no_ar, manter):
    return ["1.9.0"]
def test_dez():
    assert meu(["1.10.0", "1.9.0"], "1.10.0", 1) == ["1.9.0"]`,
      },
    ],
  },
  "faxina-com-ensaio": {
    accept: [
      {
        // Com `argparse`, que sai sozinho com 2, e expressão regular no filtro.
        answer: `import argparse
import re
import sys

def main(args, disco, no_ar):
    leitor = argparse.ArgumentParser(prog="faxina.py")
    leitor.add_argument("manter", type=int)
    leitor.add_argument("--ensaio", action="store_true")
    o = leitor.parse_args(args)
    if o.manter < 1:
        leitor.error("manter precisa ser 1 ou mais")
    if not no_ar:
        print("sem resposta do serviço", file=sys.stderr)
        return 1
    nomes = disco.listar()
    boas = [n for n in nomes if re.fullmatch(r"[0-9]+[.][0-9]+[.][0-9]+", n)]
    for n in set(nomes) - set(boas):
        print("ignorei", n, file=sys.stderr)
    boas.sort(key=lambda v: tuple(map(int, v.split("."))), reverse=True)
    plano = [v for v in reversed(boas[o.manter:]) if v != no_ar]
    try:
        for v in plano:
            if not o.ensaio:
                disco.apagar(v)
            print(("apagaria " if o.ensaio else "apagou ") + v)
    except OSError as erro:
        print(erro, file=sys.stderr)
        return 1
    return 0`,
      },
    ],
    reject: [
      {
        why: "ensaio que apaga",
        swap: [
          [
            '            print("apagaria", v)\n            continue',
            '            print("apagaria", v)',
          ],
        ],
      },
      { why: "ordem alfabética", swap: [["sorted(versoes, key=chave)", "sorted(versoes)"]] },
      { why: "apaga a do ar", swap: [[" and v != no_ar", ""]] },
      { why: "aceita manter zero", swap: [[" or int(resto[0]) < 1", ""]] },
      { why: "quebra sem argumento", swap: [["len(resto) != 1 or not", "not"]] },
      { why: "aceita argumento a mais", swap: [["len(resto) != 1", "len(resto) < 1"]] },
      {
        why: "opção desconhecida é ignorada",
        swap: [['if a != "--ensaio"]', 'if not a.startswith("--")]']],
      },
      { why: "chamada errada vira 1", swap: [["        return 2", "        return 1"]] },
      {
        why: "serviço mudo: apaga assim mesmo",
        swap: [["if no_ar is None:", "if no_ar is False:"]],
      },
      {
        why: "serviço mudo termina com 0",
        swap: [
          [
            'nada foi apagado", file=sys.stderr)\n        return 1',
            'nada foi apagado", file=sys.stderr)\n        return 0',
          ],
        ],
      },
      { why: "quebra com a pasta backup", swap: [["if parece_versao(nome):", "if True:"]] },
      {
        why: "ignora calado",
        swap: [['print(f"ignorei {nome}: não é versão", file=sys.stderr)', "pass"]],
      },
      {
        why: "aviso no meio do resultado",
        swap: [['não é versão", file=sys.stderr)', 'não é versão")']],
      },
      {
        why: "falha ao apagar não é tratada",
        swap: [["except OSError as erro:", "except ValueError as erro:"]],
      },
      {
        why: "falhou e seguiu como se nada fosse",
        swap: [
          ["file=sys.stderr)\n            return 1", "file=sys.stderr)\n            continue"],
        ],
      },
      {
        why: "diz que apagou antes de apagar",
        swap: [
          [
            "        try:\n            disco.apagar(v)",
            '        print("apagou", v)\n        try:\n            disco.apagar(v)',
          ],
          ['            return 1\n        print("apagou", v)\n', "            return 1\n"],
        ],
      },
      {
        why: "nada para apagar vira erro",
        swap: [
          [
            '        print("apagou", v)\n    return 0',
            '        print("apagou", v)\n    return 0 if escolher(versoes, no_ar, manter) else 1',
          ],
        ],
      },
      {
        why: "só devolve o código certo do exemplo",
        answer: 'def main(args, disco, no_ar):\n    print("apagaria 1.9.0")\n    return 0',
      },
    ],
  },
};
