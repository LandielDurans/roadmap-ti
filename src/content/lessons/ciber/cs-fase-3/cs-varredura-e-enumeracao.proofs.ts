import type { LessonProofs } from "../../proofs";

const anota = (a: string, b: string, c: string, d: string) => [
  `printf '2222: ${a}\\n8009: ${b}\\n9100: ${c}\\nsem-senha: ${d}\\n' > ~/servicos.txt`,
];

/** Erro comum: uma hora só por porta, e a varredura que repete uma delas escapa. */
const soUmaVez = (guarda: string) => `def quem_varre(conexoes, limite, janela):
    grupos = {}
    for t, o, d, p in sorted(conexoes):
        a = grupos.setdefault(("portas", o, d), {})
        b = grupos.setdefault(("maquinas", o, p), {})
        ${guarda}
    r = {}
    for (nome, o, _), vistos in grupos.items():
        ts = sorted(vistos.values())
        if any(ts[i + limite - 1] - ts[i] <= janela for i in range(len(ts) - limite + 1)):
            r.setdefault(o, set()).add(nome)
    return r
`;

export const proofs: LessonProofs = {
  "a-varredura-combinada": {
    accept: [
      { answer: ["-sS", "-p-", "-T2", "-oA"] },
      { answer: ["-sS", "-p1-65535", "-T polite", "-oA"] },
    ],
    reject: [
      { why: "conexão completa em vez de SYN", answer: ["-sT", "-p-", "-T2", "-oA"] },
      { why: "só as cem portas mais comuns", answer: ["-sS", "-F", "-T2", "-oA"] },
      { why: "ritmo normal, com aparelho antigo na rede", answer: ["-sS", "-p-", "-T3", "-oA"] },
      { why: "grava um formato só", answer: ["-sS", "-p-", "-T2", "-oG"] },
      { why: "varredura UDP", answer: ["-sU", "-p-", "-T2", "-oA"] },
    ],
  },
  "quanto-dura-o-udp": {
    accept: [{ answer: "18,2" }, { answer: "18.2" }],
    reject: [
      { why: "dividiu por 60 uma vez só", answer: "1092" },
      { why: "conta a varredura das mil portas comuns", answer: "0,3" },
    ],
  },
  "confirme-os-nomes": {
    accept: [
      {
        answer: [
          'for p in 2222 8009 9100; do echo "$p: $(sudo ss -Htlnp "sport = :$p" | sed \'s/.*(("//; s/".*//\')"; done > ~/servicos.txt',
          "for p in 8009 9100; do curl -s localhost:$p | grep -q 'Directory listing' && echo \"sem-senha: $p\"; done >> ~/servicos.txt",
        ],
      },
    ],
    reject: [
      {
        why: "copia os nomes que a varredura chutou",
        answer: anota("EtherNetIP-1", "ajp13", "jetdirect", "8009"),
      },
      {
        why: "aponta a porta das métricas",
        answer: anota("sshd", "python3", "node_exporter", "9100"),
      },
      { why: "não conversou com as portas", answer: anota("sshd", "python3", "node_exporter", "") },
      { why: "trocou dois programas", answer: anota("sshd", "node_exporter", "python3", "8009") },
      {
        why: "dá as três portas como resposta",
        answer: [
          ...anota("sshd", "python3", "node_exporter", "8009"),
          "echo 'sem-senha: 9100' >> ~/servicos.txt",
        ],
      },
    ],
  },
  "o-que-pede-explicacao": {
    accept: [{ answer: ["13", "10", "12"] }],
    reject: [
      { why: "compara só com fevereiro e perde a 8000", answer: ["10", "13"] },
      { why: "acusa o banco, que está no inventário", answer: ["10", "11", "12", "13"] },
    ],
  },
  "quem-esta-varrendo": {
    accept: [
      {
        answer: `from collections import defaultdict


def quem_varre(conexoes, limite, janela):
    resposta = defaultdict(set)
    ordenado = sorted(conexoes)
    for i, (t0, origem, destino, porta) in enumerate(ordenado):
        portas, maquinas = set(), set()
        for t, o, d, p in ordenado[i:]:
            if t - t0 > janela:
                break
            if o == origem and d == destino:
                portas.add(p)
            if o == origem and p == porta:
                maquinas.add(d)
        if len(portas) >= limite:
            resposta[origem].add("portas")
        if len(maquinas) >= limite:
            resposta[origem].add("maquinas")
    return resposta
`,
      },
    ],
    reject: [
      {
        why: "conta repetição da mesma porta",
        swap: [
          [
            "vistos = {alvo for t, alvo in eventos if inicio <= t <= inicio + janela}",
            "vistos = [alvo for t, alvo in eventos if inicio <= t <= inicio + janela]",
          ],
        ],
      },
      {
        why: "ignora a janela",
        swap: [[" if inicio <= t <= inicio + janela", ""]],
      },
      {
        why: "deixa de fora o último segundo da janela",
        swap: [["inicio <= t <= inicio + janela", "inicio <= t < inicio + janela"]],
      },
      {
        why: "só olha a janela que começa na primeira conexão",
        swap: [
          [
            "        if len(vistos) >= limite:\n            return True\n    return False",
            "        return len(vistos) >= limite",
          ],
        ],
      },
      {
        why: "exige mais que o limite",
        swap: [["len(vistos) >= limite", "len(vistos) > limite"]],
      },
      {
        why: "soma portas de destinos diferentes",
        swap: [
          [
            "por_destino.setdefault((origem, destino), [])",
            'por_destino.setdefault((origem, ""), [])',
          ],
        ],
      },
      {
        why: "não percebe a varredura de máquinas",
        swap: [
          ['(("portas", por_destino), ("maquinas", por_porta))', '(("portas", por_destino),)'],
        ],
      },
      {
        why: "guarda só o último tipo de quem fez os dois",
        swap: [["achados.setdefault(origem, set()).add(nome)", "achados[origem] = {nome}"]],
      },
      {
        why: "guarda só a primeira vez de cada porta",
        answer: soUmaVez("a.setdefault(p, t); b.setdefault(d, t)"),
      },
      {
        why: "guarda só a última vez de cada porta",
        answer: soUmaVez("a[p] = t; b[d] = t"),
      },
      {
        why: "usa a janela nas portas e esquece dela nas máquinas",
        swap: [
          [
            "if muitos(eventos, limite, janela):",
            'if muitos(eventos, limite, janela if nome == "portas" else 10**9):',
          ],
        ],
      },
    ],
  },
  "a-varredura-do-mes": {
    accept: [
      {
        answer: `import re


def abertas(texto):
    saida = []
    for linha in texto.split("\\n"):
        m = re.match(r"Host: (\\S+) .*?Ports: ([^\\t]*)", linha)
        if m:
            for n, proto in re.findall(r"(\\d+)/open/(\\w+)/", m.group(2)):
                saida.append((m.group(1), n + "/" + proto))
    return set(saida)


def comparar(antes, depois, inventario):
    antes, depois = abertas(antes), abertas(depois)
    return dict(
        novas={x for x in depois if x not in antes},
        fecharam={x for x in antes if x not in depois},
        sem_dono={x for x in depois if x not in inventario},
        faltando={x for x in inventario if x not in depois},
    )
`,
      },
    ],
    reject: [
      {
        why: "conta `open|filtered` como aberta",
        swap: [['campos[1] == "open"', '"open" in campos[1]']],
      },
      {
        why: "conta tudo que apareceu, em qualquer estado",
        swap: [[' and campos[1] == "open"', ""]],
      },
      {
        why: "supõe que tudo é TCP",
        swap: [['f"{campos[0]}/{campos[2]}"', 'f"{campos[0]}/tcp"']],
      },
      {
        why: "lê o comentário como se fosse máquina",
        swap: [['not linha.startswith("Host:") or ', ""]],
      },
      {
        why: "cobra dono só das portas novas",
        swap: [['"sem_dono": d - donos', '"sem_dono": d - a - donos']],
      },
      {
        why: "troca abriram com fecharam",
        swap: [
          ['"novas": d - a', '"novas": a - d'],
          ['"fecharam": a - d', '"fecharam": d - a'],
        ],
      },
      {
        why: "não percebe o que sumiu do inventário",
        swap: [['"faltando": donos - d', '"faltando": set()']],
      },
      {
        why: "guarda só a porta e mistura as máquinas",
        swap: [["pares.add((endereco, ", 'pares.add(("", ']],
      },
    ],
  },
};
