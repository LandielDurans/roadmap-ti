import type { LessonProofs } from "../../proofs";

const roteiro = (corpo: string) => [`cat > coleta.sh <<'FIM'\n#!/bin/bash\n${corpo}\nFIM`];
const CANO = "| grep -oE 'from [0-9.]+' | sort | uniq -c";

export const proofs: LessonProofs = {
  "conte-o-que-nao-entendeu": {
    accept: [
      // Do avesso: entende primeiro, conta o resto no `elif`.
      {
        answer: `import re

PADRAO = re.compile(r"(Failed|Accepted) \\w+ for (?:invalid user )?(\\S+) from (\\S+) port")


def contar_falhas(linhas):
    falhas, perdidas = {}, 0
    for linha in linhas:
        m = PADRAO.search(linha)
        if m and m.group(1) == "Failed":
            if m.group(3) not in falhas:
                falhas[m.group(3)] = 0
            falhas[m.group(3)] += 1
        elif not m and linha.strip() != "":
            perdidas += 1
    return falhas, perdidas
`,
      },
      // `Counter` e `defaultdict` também são dicionários.
      {
        swap: [
          ["import re\n", "import re\nfrom collections import Counter\n"],
          ["    falhas = {}\n", "    falhas = Counter()\n"],
          ["falhas[ip] = falhas.get(ip, 0) + 1", "falhas[ip] += 1"],
        ],
      },
      {
        swap: [
          ["import re\n", "import re\nfrom collections import defaultdict\n"],
          ["    falhas = {}\n", "    falhas = defaultdict(int)\n"],
          ["falhas[ip] = falhas.get(ip, 0) + 1", "falhas[ip] += 1"],
        ],
      },
    ],
    reject: [
      {
        why: "continua pulando em silêncio",
        swap: [["            nao_entendidas += 1\n", ""]],
      },
      {
        why: "conta a entrada certa como falha",
        swap: [
          [
            '        if resultado == "Failed":\n            falhas[ip]',
            "        if resultado:\n            falhas[ip]",
          ],
        ],
      },
      {
        why: "conta a linha em branco como não entendida",
        swap: [["        if not linha.strip():\n            continue\n", ""]],
      },
      { why: "não soma", swap: [["falhas.get(ip, 0) + 1", "1"]] },
    ],
  },
  "o-relatorio-que-mentia": {
    accept: [
      // Sem rascunho: calcula numa variável e só então grava.
      {
        answer: roteiro(
          `set -euo pipefail\nresultado=$(grep 'Failed password' "$1" ${CANO})\nprintf '%s\\n' "$resultado" > "$2"\necho "pronto: $2"`,
        ),
      },
      // Confere o arquivo antes, na mão.
      {
        answer: roteiro(
          `if [ ! -r "$1" ]; then\n  echo "não li $1" >&2\n  exit 1\nfi\nt=$(mktemp)\ngrep 'Failed password' "$1" ${CANO} > "$t"\ncat "$t" > "$2"\nrm "$t"\necho "pronto: $2"`,
        ),
      },
    ],
    reject: [
      {
        why: "pôs as aspas e esqueceu o erro",
        answer: roteiro(
          `grep 'Failed password' "$1" ${CANO} > /tmp/parcial.txt\ncp /tmp/parcial.txt "$2"\necho "pronto: $2"`,
        ),
      },
      {
        why: "só `set -e`: o erro do grep fica escondido no encanamento",
        answer: roteiro(
          `set -e\nt=$(mktemp)\ntrap 'rm -f "$t"' EXIT\ngrep 'Failed password' "$1" ${CANO} > "$t"\ncp "$t" "$2"\necho "pronto: $2"`,
        ),
      },
      {
        why: "para no erro, mas já esvaziou o destino",
        answer: roteiro(
          `set -euo pipefail\ngrep 'Failed password' "$1" ${CANO} > "$2"\necho "pronto: $2"`,
        ),
      },
      {
        why: "limpa o rascunho só quando dá certo",
        answer: roteiro(
          `set -euo pipefail\nt=$(mktemp)\ngrep 'Failed password' "$1" ${CANO} > "$t"\ncp "$t" "$2"\nrm "$t"\necho "pronto: $2"`,
        ),
      },
      {
        why: "sempre termina com erro",
        answer: roteiro("exit 1"),
      },
    ],
  },
  "um-ping-com-limites": {
    accept: [
      {
        answer: `from ipaddress import ip_address, ip_network


def comando_ping(alvo, permitidas):
    try:
        endereco = ip_address(alvo)
    except ValueError as erro:
        raise ValueError("alvo inválido") from erro
    for faixa in permitidas:
        if endereco in ip_network(faixa):
            return ["ping", "-c", "1", alvo]
    raise ValueError("fora do escopo")
`,
      },
    ],
    reject: [
      {
        why: "valida e devolve um texto para o shell",
        swap: [['["ping", "-c", "1", str(ip)]', '"ping -c 1 " + str(ip)']],
      },
      {
        why: "não confere a faixa",
        swap: [
          [
            '    if not any(ip in ipaddress.ip_network(faixa) for faixa in permitidas):\n        raise ValueError(f"{ip} está fora do escopo")\n',
            "",
          ],
        ],
      },
      {
        why: "compara o endereço como texto",
        swap: [
          ["ip in ipaddress.ip_network(faixa) for", 'alvo.startswith(faixa.rsplit(".", 1)[0]) for'],
        ],
      },
      {
        why: "exige estar em todas as faixas, e lista vazia libera tudo",
        swap: [["not any(", "not all("]],
      },
      {
        why: "devolve None em vez de recusar",
        swap: [['raise ValueError(f"{ip} está fora do escopo")', "return None"]],
      },
    ],
  },
  "so-dentro-da-pasta": {
    accept: [
      {
        answer: `import os


def caminho_do_log(base, nome):
    final = os.path.realpath(os.path.join(base, nome))
    if os.path.commonpath([final, os.path.realpath(base)]) != os.path.realpath(base):
        raise ValueError(nome)
    return final
`,
      },
      {
        answer: `from pathlib import Path


def caminho_do_log(base, nome):
    alvo = Path(base, nome).resolve()
    alvo.relative_to(Path(base).resolve())
    return str(alvo)
`,
      },
    ],
    reject: [
      {
        why: "proíbe `..` no texto do nome",
        swap: [["not caminho.is_relative_to(raiz)", '".." in nome or nome.startswith("/")']],
      },
      {
        why: "compara os caminhos como texto",
        swap: [["not caminho.is_relative_to(raiz)", "not str(caminho).startswith(str(raiz))"]],
      },
      {
        why: "confere sem resolver os `..`",
        swap: [["(raiz / nome).resolve()", "raiz / nome"]],
      },
      {
        why: "apaga os `../` e segue",
        answer: `from pathlib import Path


def caminho_do_log(base, nome):
    return str(Path(base) / nome.replace("../", ""))
`,
      },
    ],
  },
  "quem-entrou-nessa-noite": {
    accept: [
      // Sem expressão regular: corta pelo último `from`.
      {
        answer: `from collections import Counter
from datetime import datetime


def ler(linha):
    for resultado in ("Failed", "Accepted"):
        antes, marca, resto = linha.partition(f": {resultado} ")
        if not marca:
            continue
        _, marca, resto = resto.partition(" for ")
        conta, marca2, fim = resto.rpartition(" from ")
        if marca and marca2 and " port " in fim:
            hora = datetime.fromisoformat(antes.split()[0])
            return hora, resultado, conta.removeprefix("invalid user "), fim.split()[0]
    return None


def analisar(texto, limite, conhecidas):
    linhas = [l for l in texto.split("\\n") if l.strip()]
    lidas = [ler(l) for l in linhas]
    eventos = sorted((e for e in lidas if e), key=lambda e: e[0])
    ips = Counter(ip for _, r, _, ip in eventos if r == "Failed")
    pares, entrou, novas = Counter(), [], []
    for _, r, conta, ip in eventos:
        if r == "Failed":
            pares[conta, ip] += 1
            continue
        if pares[conta, ip] >= limite and (conta, ip) not in entrou:
            entrou.append((conta, ip))
        if conta not in conhecidas and conta not in novas:
            novas.append(conta)
    return {
        "insistentes": {i: n for i, n in ips.items() if n >= limite},
        "entrou_apos_falhas": sorted(entrou),
        "contas_novas": sorted(novas),
        "nao_entendidas": lidas.count(None),
    }
`,
      },
      // Devolve `Counter` e pares em lista, com as chaves em outra ordem.
      {
        swap: [
          ["import re\n", "import re\nfrom collections import Counter\n"],
          [
            '        "insistentes": {ip: n for ip, n in por_ip.items() if n >= limite},\n        "entrou_apos_falhas": sorted(entrou),\n',
            '        "entrou_apos_falhas": [list(p) for p in sorted(entrou)],\n        "insistentes": Counter({ip: n for ip, n in por_ip.items() if n >= limite}),\n',
          ],
        ],
      },
    ],
    reject: [
      {
        why: "devolve os pares na ordem do conjunto",
        swap: [["sorted(entrou)", "list(entrou)"]],
      },
      {
        why: "devolve os pares de trás para a frente",
        swap: [["sorted(entrou)", "sorted(entrou, reverse=True)"]],
      },
      {
        why: "repete o par de quem entrou duas vezes",
        swap: [
          ["    entrou = set()\n", "    entrou = []\n"],
          ["entrou.add((conta, ip))", "entrou.append((conta, ip))"],
        ],
      },
      {
        why: "devolve as contas novas sem ordenar",
        swap: [
          ["    novas = set()\n", "    novas = []\n"],
          [
            "            if conta not in conhecidas:\n                novas.add(conta)",
            "            if conta not in conhecidas and conta not in novas:\n                novas.append(conta)",
          ],
          ["sorted(novas)", "novas"],
        ],
      },
      {
        why: "confia no primeiro `from`",
        swap: [["(.*) from (\\S+) port", "(.*?) from (\\S+) port"]],
      },
      { why: "não ordena", swap: [["    eventos.sort(key=lambda e: e[0])\n", ""]] },
      {
        why: "ordena a hora como texto",
        swap: [["datetime.fromisoformat(hora)", "hora"]],
      },
      {
        why: "junta as falhas do endereço, seja qual for a conta",
        swap: [["por_par.get((conta, ip), 0) >= limite", "por_ip.get(ip, 0) >= limite"]],
      },
      {
        why: "usa maior que o limite, e não a partir dele",
        swap: [["por_par.get((conta, ip), 0) >= limite", "por_par.get((conta, ip), 0) > limite"]],
      },
      {
        why: "esquece as linhas que não entendeu",
        swap: [["            nao_entendidas += 1\n", ""]],
      },
      {
        why: "chama de nova a conta que só falhou",
        swap: [
          [
            "            por_ip[ip] = por_ip.get(ip, 0) + 1\n",
            "            por_ip[ip] = por_ip.get(ip, 0) + 1\n            novas.add(conta)\n",
          ],
        ],
      },
    ],
  },
};
