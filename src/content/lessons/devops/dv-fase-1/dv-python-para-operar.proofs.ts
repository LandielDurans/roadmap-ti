import type { LessonProofs } from "../../proofs";

const CABECA = `nome = input()
ontem = input()
hoje = input()
`;
const PARADOS = `nome = input()
parados = ["aviso", "embarque"]
portas = {"bilhete": 8080, "fila": 8081}
`;

export const proofs: LessonProofs = {
  "some-as-quedas": {
    accept: [
      { answer: `${CABECA}print(nome, "caiu", int(ontem) + int(hoje), "vezes")` },
      {
        answer: `nome = input()
ontem = int(input())
hoje = int(input())
print(nome + " caiu " + str(ontem + hoje) + " vezes")`,
      },
    ],
    reject: [
      { why: "escreve a frase pronta", answer: 'print("bilhete caiu 3 vezes")' },
      { why: "cola os textos", answer: `${CABECA}print(f"{nome} caiu {ontem + hoje} vezes")` },
      {
        why: "nome fixo",
        answer: `${CABECA}print(f"bilhete caiu {int(ontem) + int(hoje)} vezes")`,
      },
      { why: "mostra só as de hoje", swap: [["int(ontem) + int(hoje)", "int(hoje)"]] },
    ],
  },
  "mais-um-na-lista": {
    accept: [
      {
        answer: `${PARADOS}parados = parados + [nome]
print(len(parados))
if nome in portas:
    print(portas[nome])
else:
    print(None)`,
      },
    ],
    reject: [
      { why: "não acrescenta à lista", swap: [["parados.append(nome)\n", ""]] },
      { why: "quebra com serviço desconhecido", swap: [["portas.get(nome)", "portas[nome]"]] },
      { why: "porta fixa", swap: [["portas.get(nome)", "8080"]] },
      { why: "mostra a lista em vez da quantidade", swap: [["len(parados)", "parados"]] },
    ],
  },
  "sobe-ou-chama": {
    accept: [
      {
        answer: `estado = input()
quedas = int(input())
if estado == "parado" and quedas >= 3:
    print("chamar")
elif estado == "parado":
    print("subir")
else:
    print("nada")`,
      },
    ],
    reject: [
      { why: "o três sobe sozinho", swap: [["quedas < 3", "quedas <= 3"]] },
      { why: "corta cedo demais", swap: [["quedas < 3", "quedas < 2"]] },
      { why: "ignora o estado", swap: [['if estado == "no-ar":\n    print("nada")\nelif', "if"]] },
      {
        why: "mostra as duas palavras",
        swap: [['else:\n    print("chamar")', 'if quedas >= 3:\n    print("chamar")']],
      },
    ],
  },
  "volta-por-volta": {
    accept: [{ answer: "bilhete 3\naviso 3\nfila 2\nfim" }],
    reject: [
      { why: "acha que a linha vazia aparece", answer: "bilhete 3\n 1\naviso 3\nfila 2\nfim" },
      { why: "repete o fim a cada volta", answer: "bilhete 3\nfim\naviso 3\nfim\nfila 2\nfim" },
      { why: "conta sempre três partes", answer: "bilhete 3\naviso 3\nfila 3\nfim" },
    ],
  },
  "so-os-parados": {
    accept: [
      {
        answer: `for linha in ler_linhas():
    partes = linha.split(";")
    if len(partes) == 3 and partes[1] == "parado":
        print(partes[0])`,
      },
    ],
    reject: [
      {
        why: "quebra na linha vazia",
        swap: [["    if not linha.strip():\n        continue\n", ""]],
      },
      {
        why: "procura a palavra na linha inteira",
        swap: [['if partes[1] == "parado"', 'if "parado" in linha']],
      },
      {
        why: "para no primeiro",
        swap: [["        print(partes[0])", "        print(partes[0])\n        break"]],
      },
      { why: "mostra a linha inteira", swap: [["print(partes[0])", "print(linha)"]] },
      { why: "resposta decorada", answer: 'print("bilhete\\nfila")' },
    ],
  },
  "a-decisao-com-nome": {
    accept: [
      {
        answer: `def destino(estado, quedas, limite):
    resposta = "chamar"
    if estado == "no-ar":
        resposta = "nada"
    elif not quedas >= limite:
        resposta = "subir"
    return resposta`,
      },
    ],
    reject: [
      {
        why: "mostra em vez de devolver",
        answer: `def destino(estado, quedas, limite):
    if estado == "no-ar":
        print("nada")
    elif quedas < limite:
        print("subir")
    else:
        print("chamar")`,
      },
      { why: "limite fixo", swap: [["quedas < limite", "quedas < 3"]] },
      { why: "o limite entra no subir", swap: [["quedas < limite", "quedas <= limite"]] },
      {
        why: "esquece quem está no ar",
        swap: [['    if estado == "no-ar":\n        return "nada"\n', ""]],
      },
      { why: "sempre a mesma resposta", answer: 'def destino(e, q, l): return "subir"' },
    ],
  },
  "abra-e-percorra": {
    accept: [{ answer: ["open", "argv", "as", "arquivo"] }],
    reject: [
      { why: "percorre o nome do arquivo", answer: ["open", "argv", "as", "sys.argv[1]"] },
      {
        why: "usa a entrada padrão no lugar do argumento",
        answer: ["open", "stdin", "as", "arquivo"],
      },
    ],
  },
  "zero-linhas-sempre": {
    accept: [{ answer: ["5", "6"] }],
    reject: [
      { why: "vê o dedo errado e não quem o escondeu", answer: ["5"] },
      { why: "acusa a lista vazia", answer: ["5", "7"] },
    ],
  },
  "quem-precisa-de-mao": {
    accept: [
      {
        // Com `try` no lugar da conferência e listas filtradas no fim.
        answer: `def decidir(linhas):
    boas, tortas = [], 0
    for linha in linhas:
        if linha.strip() == "":
            continue
        try:
            nome, estado, quedas = [p.strip() for p in linha.split(";")]
            if estado not in ("no-ar", "parado"):
                raise ValueError("estado")
            boas.append((nome, estado, int(quedas)))
        except ValueError:
            tortas += 1
    parados = [b for b in boas if b[1] == "parado"]
    plano = {
        "saida": 0,
        "tortas": tortas,
        "chamar": [n for n, _, q in parados if q >= 3],
        "subir": [n for n, _, q in parados if q < 3],
    }
    if plano["subir"]:
        plano["saida"] = 3
    if plano["chamar"] or tortas:
        plano["saida"] = 4
    return plano`,
      },
    ],
    reject: [
      {
        why: "resposta fixa",
        answer:
          'def decidir(linhas): return {"subir": ["bilhete"], "chamar": ["fila"], "tortas": 0, "saida": 4}',
      },
      { why: "limite trocado por um", swap: [["quedas < 3", "quedas <= 3"]] },
      {
        why: "pula o serviço no ar antes de ver se a linha está torta",
        swap: [
          [
            '        partes = linha.split(";")\n',
            '        partes = linha.split(";")\n        if len(partes) == 3 and partes[1].strip() == "no-ar":\n            continue\n',
          ],
        ],
      },
      {
        why: "quebra, ou conta como torta, a linha vazia",
        swap: [["        if not linha.strip():\n            continue\n", ""]],
      },
      {
        why: "pula a linha torta sem contar",
        swap: [["isdecimal():\n            tortas = tortas + 1\n", "isdecimal():\n"]],
      },
      {
        why: "conta e não segue: usa a linha torta assim mesmo",
        swap: [
          ["tortas = tortas + 1\n            continue", "tortas = tortas + 1\n            break"],
        ],
      },
      {
        why: "não confere a quantidade de partes",
        swap: [["len(partes) != 3 or not", "not"]],
      },
      {
        why: "aceita campo a mais",
        swap: [["len(partes) != 3", "len(partes) < 3"]],
      },
      {
        why: "estado desconhecido vira parado",
        swap: [
          [
            '        if estado != "parado":\n            tortas = tortas + 1\n        elif',
            "        if",
          ],
        ],
      },
      {
        why: "estado desconhecido some calado",
        swap: [
          [
            'if estado != "parado":\n            tortas = tortas + 1',
            'if estado != "parado":\n            continue',
          ],
        ],
      },
      { why: "não tira os espaços do estado", swap: [["partes[1].strip()", "partes[1]"]] },
      { why: "não tira os espaços do nome", swap: [["partes[0].strip()", "partes[0]"]] },
      { why: "a linha torta não muda a saída", swap: [["chamar or tortas > 0", "chamar"]] },
      {
        why: "subir ganha de chamar",
        swap: [
          [
            "if chamar or tortas > 0:\n        saida = 4\n    elif subir:\n        saida = 3",
            "if subir:\n        saida = 3\n    elif chamar or tortas > 0:\n        saida = 4",
          ],
        ],
      },
      {
        why: "usa os códigos 1 e 2, que já têm dono",
        swap: [
          ["saida = 4", "saida = 2"],
          ["saida = 3", "saida = 1"],
        ],
      },
      {
        why: "listas criadas fora da função acumulam",
        swap: [
          [
            "def decidir(linhas):\n    subir = []\n    chamar = []\n",
            "subir = []\nchamar = []\ndef decidir(linhas):\n",
          ],
        ],
      },
      {
        why: "engole a exceção e devolve o que deu",
        answer: `def decidir(linhas):
    subir, chamar = [], []
    try:
        for linha in linhas:
            nome, estado, quedas = linha.split(";")
            if estado == "parado":
                (subir if int(quedas) < 3 else chamar).append(nome)
    except Exception:
        pass
    return {"subir": subir, "chamar": chamar, "tortas": 0, "saida": 4 if chamar else 3 if subir else 0}`,
      },
      {
        why: "mostra em vez de devolver",
        swap: [
          [
            '    return {"subir": subir, "chamar": chamar, "tortas": tortas, "saida": saida}',
            '    print({"subir": subir, "chamar": chamar, "tortas": tortas, "saida": saida})',
          ],
        ],
      },
    ],
  },
};
