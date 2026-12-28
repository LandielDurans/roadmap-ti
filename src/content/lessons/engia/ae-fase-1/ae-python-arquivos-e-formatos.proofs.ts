import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ida-e-volta": {
    accept: [{ answer: "{'429': 3, '500': 1}\n[300, 900]\nFalse" }],
    reject: [
      { why: "acha que a chave continua número", answer: "{429: 3, 500: 1}\n[300, 900]\nTrue" },
      { why: "acha que a tupla volta tupla", answer: "{'429': 3, '500': 1}\n(300, 900)\nFalse" },
    ],
  },
  "mais-uma-linha": {
    accept: [{ answer: ["'a'", "encoding", "dumps", "'\\n'"] }],
    reject: [
      { why: "apaga o diário a cada chamada", answer: ['"w"', "encoding", "dumps", '"\\n"'] },
      { why: "usa a função de leitura", answer: ['"a"', "encoding", "loads", '"\\n"'] },
    ],
  },
  "quantas-sumiram": {
    accept: [{ answer: "19" }],
    reject: [
      { why: "esquece as linhas em branco", answer: "37" },
      { why: "soma tortas e em branco como perda", answer: "89" },
    ],
  },
  "leitor-que-presta-conta": {
    accept: [
      // Outro caminho: `else` do try, sem `continue`, contando no fim.
      {
        answer: `import json


def ler_jsonl(caminho):
    r = {"lidas": 0, "bons": [], "tortas": [], "em_branco": 0}
    with open(caminho, "r", encoding="utf8") as f:
        for linha in f:
            r["lidas"] = r["lidas"] + 1
            if not linha.strip():
                r["em_branco"] += 1
            else:
                try:
                    dado = json.loads(linha)
                    if not isinstance(dado, dict):
                        raise ValueError("esperava um objeto")
                    r["bons"].append(dado)
                except ValueError as e:
                    r["tortas"].append({"motivo": f"{e}", "linha": r["lidas"]})
    return r
`,
      },
      // Lê tudo, mas corta só no fim de linha de verdade.
      {
        answer: `import json
from pathlib import Path


def ler_jsonl(caminho):
    linhas = Path(caminho).read_text(encoding="utf-8").split("\\n")
    if linhas[-1] == "":
        linhas.pop()
    bons, tortas, vazias = [], [], 0
    for i, linha in enumerate(linhas):
        if linha.isspace() or linha == "":
            vazias += 1
            continue
        try:
            dado = json.loads(linha)
        except json.JSONDecodeError as erro:
            tortas.append({"linha": i + 1, "motivo": erro.msg})
            continue
        if type(dado) is dict:
            bons.append(dado)
        else:
            tortas.append({"linha": i + 1, "motivo": "tipo " + type(dado).__name__})
    return {"bons": bons, "tortas": tortas, "em_branco": vazias, "lidas": len(linhas)}
`,
      },
    ],
    reject: [
      {
        why: "engole a linha torta e segue",
        swap: [['                tortas.append({"linha": numero, "motivo": str(erro)})\n', ""]],
      },
      { why: "não escreve a codificação", swap: [['caminho, encoding="utf-8"', "caminho"]] },
      {
        why: "corta a mensagem com separador raro",
        swap: [["enumerate(arquivo, start=1)", "enumerate(arquivo.read().splitlines(), start=1)"]],
      },
      { why: "numera a partir de zero", swap: [["start=1", "start=0"]] },
      {
        why: "aceita 42 e null como registro",
        swap: [["if isinstance(registro, dict):", "if True:"]],
      },
      {
        why: "conta como lida só a linha que não está em branco",
        swap: [
          ["            lidas += 1\n            if linha", "            if linha"],
          ["            try:\n", "            lidas += 1\n            try:\n"],
        ],
      },
      {
        why: "joga a linha em branco nas tortas",
        swap: [
          ["                em_branco += 1\n                continue", "                pass"],
        ],
      },
      {
        why: "perde a última linha quando falta o fim de linha",
        swap: [
          ["enumerate(arquivo, start=1)", 'enumerate(arquivo.read().split("\\n")[:-1], start=1)'],
        ],
      },
      {
        why: "apaga calado o byte que não entende",
        swap: [['encoding="utf-8"', 'encoding="utf-8", errors="ignore"']],
      },
      {
        why: "troca por outro sinal o byte que não entende",
        swap: [['encoding="utf-8"', 'encoding="utf-8", errors="replace"']],
      },
      { why: "deixa o motivo vazio", swap: [['"motivo": str(erro)', '"motivo": ""']] },
    ],
  },
  "gravar-sem-medo": {
    accept: [
      {
        answer: `import json
import os
import tempfile


def gravar_jsonl(caminho, registros):
    pasta = os.path.dirname(os.path.abspath(caminho))
    f = tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=pasta, delete=False)
    try:
        with f:
            for r in registros:
                f.write(json.dumps(r, ensure_ascii=False))
                f.write("\\n")
            f.flush()
        os.replace(f.name, caminho)
    except BaseException:
        os.unlink(f.name)
        raise
`,
      },
      {
        answer: `import json
from os import replace


def gravar_jsonl(caminho, registros):
    texto = "".join(json.dumps(r, ensure_ascii=False) + "\\n" for r in registros)
    novo = caminho + ".novo"
    with open(novo, "w", encoding="utf-8") as saida:
        saida.write(texto)
    replace(novo, caminho)
`,
      },
      {
        answer: `import json
from pathlib import Path


def gravar_jsonl(caminho, registros):
    final = Path(caminho)
    tmp = final.with_suffix(".tmp")
    with tmp.open("w", encoding="utf-8") as f:
        for r in registros:
            print(json.dumps(r, ensure_ascii=False), file=f)
    tmp.replace(final)
`,
      },
    ],
    reject: [
      {
        why: "junta tudo na memória e grava direto no arquivo final",
        answer: `import json


def gravar_jsonl(caminho, registros):
    texto = "".join(json.dumps(r, ensure_ascii=False) + "\\n" for r in registros)
    with open(caminho, "w", encoding="utf-8") as arquivo:
        arquivo.write(texto)
`,
      },
      {
        why: "troca antes de fechar, com texto ainda na memória",
        swap: [["    os.replace(temporario, caminho)", "        os.replace(temporario, caminho)"]],
      },
      {
        why: "põe o temporário em outra pasta",
        swap: [['f"{caminho}.tmp"', '"/tmp/gravar.tmp"']],
      },
      {
        why: "põe o temporário sempre na pasta em que o programa rodou",
        swap: [['f"{caminho}.tmp"', '"temporario.jsonl"']],
      },
      { why: "grava o acento como código", swap: [["registro, ensure_ascii=False", "registro"]] },
      { why: "gruda os registros", swap: [[' + "\\n"', ""]] },
      { why: "acumula no temporário que sobrou", swap: [['temporario, "w"', 'temporario, "a"']] },
      {
        why: "esconde o erro de quem chamou e troca pela metade",
        swap: [
          [
            '        for registro in registros:\n            arquivo.write(json.dumps(registro, ensure_ascii=False) + "\\n")',
            '        try:\n            for registro in registros:\n                arquivo.write(json.dumps(registro, ensure_ascii=False) + "\\n")\n        except Exception:\n            pass',
          ],
        ],
      },
    ],
  },
  "numero-da-planilha": {
    accept: [
      {
        answer: `import re

NUMERO_BR = re.compile(r"-?(\\d{1,3}(\\.\\d{3})+|\\d+)(,\\d+)?")


def numero_br(texto):
    limpo = texto.strip()
    if limpo and not NUMERO_BR.fullmatch(limpo):
        raise ValueError(limpo)
    return float(limpo.replace(".", "").replace(",", ".")) if limpo else None
`,
      },
    ],
    reject: [
      {
        why: "tenta um jeito e, se falhar, o outro",
        answer: `def numero_br(texto):
    if texto.strip() == "":
        return None
    try:
        return float(texto)
    except ValueError:
        return float(texto.replace(".", "").replace(",", "."))
`,
      },
      {
        why: "adivinha o padrão americano",
        swap: [
          [
            '    if NUMERO_BR.fullmatch(texto) is None:\n        raise ValueError(f"esperava algo como 1.234,56 e veio {texto!r}")\n',
            "",
          ],
        ],
      },
      {
        why: "grava zero no lugar da ausência",
        swap: [["        return None", "        return 0.0"]],
      },
      {
        why: "devolve None para texto errado",
        swap: [
          ['raise ValueError(f"esperava algo como 1.234,56 e veio {texto!r}")', "return None"],
        ],
      },
      { why: "devolve texto em vez de número", swap: [["return float(", "return ("]] },
      { why: "confere só o começo do texto", swap: [["fullmatch(texto)", "match(texto)"]] },
    ],
  },
  "cinco-perdas-num-importador": {
    accept: [{ answer: ["8", "10", "17", "18", "20"] }, { answer: ["20", "18", "17", "10", "8"] }],
    reject: [
      { why: "marca a linha em branco, que foi contada", answer: ["8", "10", "13", "18", "20"] },
      { why: "marca o except, que está certo", answer: ["8", "10", "16", "18", "20"] },
      { why: "esquece a gravação direta", answer: ["8", "10", "17", "18"] },
      {
        why: "marca a leitura inteira, que gasta memória e não perde dado",
        answer: ["8", "9", "17", "18", "20"],
      },
    ],
  },
};
