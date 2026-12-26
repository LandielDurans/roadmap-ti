import type { LessonProofs } from "../../proofs";

const VEREDITOS = "~/vereditos.txt";
const CERTOS = [
  "janeiro.crt validade",
  "fevereiro.crt nome",
  "marco.crt aceito",
  "teste.crt emissor",
];
const gravar = (linhas: string[]) => [`printf '${linhas.join("\\n")}\\n' > ${VEREDITOS}`];
const trocando = (i: number, linha: string) => gravar(CERTOS.map((l, n) => (n === i ? linha : l)));

export const proofs: LessonProofs = {
  "quanto-dura-a-senha": {
    accept: [
      { answer: "208,827064576" },
      { answer: "208.8" },
      { answer: "209" },
      { answer: "208" },
    ],
    reject: [
      { why: "multiplica 26 por 8 em vez de elevar", answer: "0,000000208" },
      { why: "conta 26 elevado a 7", answer: "8,03" },
      { why: "responde em minutos, e a pergunta é em segundos", answer: "3,48" },
    ],
  },
  "revise-antes-de-aprovar": {
    accept: [{ answer: ["22", "18", "11", "7", "4"] }],
    reject: [
      {
        why: "acusa o `secrets.token_urlsafe`, que é o certo, e deixa passar o `random`",
        answer: ["4", "7", "14", "18", "22"],
      },
      { why: "deixa passar a comparação com ==", answer: ["4", "7", "11", "18"] },
      { why: "marca também o sal, que está certo", answer: ["4", "7", "11", "17", "18", "22"] },
    ],
  },
  "o-aviso-de-pagamento": {
    accept: [
      {
        answer: `import hmac


def aviso_autentico(corpo, assinatura, segredo):
    tipo, _, recebido = assinatura.partition("=")
    if tipo != "sha256":
        return False
    return hmac.compare_digest(hmac.digest(segredo, corpo, "sha256").hex(), recebido)
`,
      },
      {
        answer: `import hashlib
from secrets import compare_digest
import hmac


def aviso_autentico(corpo, assinatura, segredo):
    if not assinatura.startswith("sha256="):
        return False
    conta = hmac.new(segredo, msg=corpo, digestmod="sha256")
    return compare_digest(conta.hexdigest().encode(), assinatura[7:].encode())
`,
      },
    ],
    reject: [
      {
        why: "calcula só o hash, que qualquer pessoa refaz",
        swap: [["hmac.new(segredo, corpo, hashlib.sha256)", "hashlib.sha256(corpo)"]],
      },
      {
        why: "cola o segredo no corpo em vez de usar HMAC",
        swap: [["hmac.new(segredo, corpo, hashlib.sha256)", "hashlib.sha256(segredo + corpo)"]],
      },
      {
        why: "segredo e corpo trocados de lugar",
        swap: [["hmac.new(segredo, corpo,", "hmac.new(corpo, segredo,"]],
      },
      {
        why: "compara com ==, que para no primeiro caractere errado",
        swap: [
          ["hmac.compare_digest(esperado.encode(), assinatura.encode())", "esperado == assinatura"],
        ],
      },
      {
        why: "aceita a assinatura sem o começo combinado",
        swap: [
          ['"sha256=" + hmac.new', "hmac.new"],
          ["assinatura.encode()", 'assinatura.removeprefix("sha256=").encode()'],
        ],
      },
      {
        why: "ignora o segredo recebido e usa um fixo",
        swap: [["hmac.new(segredo,", 'hmac.new(b"segredo-combinado",']],
      },
      {
        why: "nega tudo, mesmo comparando em tempo constante",
        swap: [
          [
            "return hmac.compare_digest(esperado.encode(), assinatura.encode())",
            'return hmac.compare_digest(esperado, "x")',
          ],
        ],
      },
    ],
  },
  "registro-que-se-explica": {
    accept: [
      {
        answer: `import hashlib, hmac, os


def _resumo(senha, sal, voltas):
    return hashlib.pbkdf2_hmac("sha256", senha.encode("utf-8"), sal, voltas).hex()


def guardar(senha, voltas):
    sal = os.urandom(16)
    return "$".join(["pbkdf2_sha256", str(voltas), sal.hex(), _resumo(senha, sal, voltas)])


def conferir(senha, registro):
    algoritmo, voltas, sal, guardado = registro.split("$")
    return hmac.compare_digest(_resumo(senha, bytes.fromhex(sal), int(voltas)), guardado)


def precisa_refazer(registro, minimo):
    if not registro.startswith("pbkdf2_sha256$"):
        return True
    return int(registro.split("$")[1]) < minimo
`,
      },
      {
        // A chamada da documentação do Python, com o tamanho pedido.
        swap: [["senha.encode(), sal, voltas)", "senha.encode(), sal, voltas, dklen=32)"]],
      },
      {
        // Argumentos com nome, como na documentação do Python.
        swap: [
          [
            '"sha256", senha.encode(), sal, voltas)',
            'hash_name="sha256", password=senha.encode(), salt=sal, iterations=voltas)',
          ],
        ],
      },
      { swap: [["secrets.token_bytes(16)", "bytes.fromhex(secrets.token_hex(16))"]] },
      {
        swap: [
          ["import secrets\n", "import random\n"],
          ["secrets.token_bytes(16)", "random.SystemRandom().randbytes(16)"],
        ],
      },
    ],
    reject: [
      {
        why: "um sal só para todo mundo",
        swap: [
          ["    sal = secrets.token_bytes(16)\n", "    sal = SAL\n"],
          ["import secrets\n", 'import secrets\n\nSAL = b"clinica-sal-2026"\n'],
        ],
      },
      {
        why: "sorteia o sal com `random`, que é previsível",
        swap: [
          ["import secrets\n", "import random\n"],
          ["secrets.token_bytes(16)", "random.randbytes(16)"],
        ],
      },
      {
        why: "sorteia o sal com `random` e semente fixa: reiniciou, repetiu",
        swap: [
          ["import secrets\n", "import random\n\nSORTEIO = random.Random(7)\n"],
          ["secrets.token_bytes(16)", "SORTEIO.randbytes(16)"],
        ],
      },
      { why: "sal de 8 bytes", swap: [["token_bytes(16)", "token_bytes(8)"]] },
      {
        why: "ignora as voltas do registro",
        swap: [["bytes.fromhex(sal), int(voltas))", "bytes.fromhex(sal), 1000)"]],
      },
      {
        why: "usa o sal como texto hexadecimal na conta",
        swap: [
          ["senha.encode(), sal, voltas)", "senha.encode(), sal.hex().encode(), voltas)"],
          ["bytes.fromhex(sal), int(voltas))", "sal.encode(), int(voltas))"],
        ],
      },
      { why: "refaz também no mínimo exato", swap: [["< minimo", "<= minimo"]] },
      {
        why: "não pede para refazer o registro em SHA-256 puro",
        swap: [
          [
            'campos[0] != "pbkdf2_sha256" or int(campos[1]) < minimo',
            'campos[0] == "pbkdf2_sha256" and int(campos[1]) < minimo',
          ],
        ],
      },
      {
        why: "quebra com o registro antigo",
        swap: [
          [
            'campos[0] != "pbkdf2_sha256" or int(campos[1]) < minimo',
            "int(campos[1]) < minimo or len(campos) != 4",
          ],
        ],
      },
      {
        why: "compara com ==",
        swap: [["hmac.compare_digest(conta.hex(), resumo)", "conta.hex() == resumo"]],
      },
      {
        why: "pede para refazer sempre",
        swap: [['campos[0] != "pbkdf2_sha256" or int(campos[1]) < minimo', "True"]],
      },
      {
        why: "um resumo rápido no lugar do lento",
        swap: [
          [
            'resumo = hashlib.pbkdf2_hmac("sha256", senha.encode(), sal, voltas)',
            "resumo = hashlib.sha256(sal + senha.encode()).digest()",
          ],
          [
            'conta = hashlib.pbkdf2_hmac("sha256", senha.encode(), bytes.fromhex(sal), int(voltas))',
            "conta = hashlib.sha256(bytes.fromhex(sal) + senha.encode()).digest()",
          ],
        ],
      },
    ],
  },
  "o-que-o-nonce-repetido-conta": {
    accept: [
      {
        answer: `def repetidos(registros):
    vistos, achados = set(), set()
    for par in registros:
        if par in vistos:
            achados.add(par)
        vistos.add(par)
    return achados


def revelar(cifrado1, cifrado2, conhecido1):
    saida = []
    for i in range(min(len(conhecido1), len(cifrado1), len(cifrado2))):
        tira = cifrado1[i] ^ conhecido1[i]
        saida.append(cifrado2[i] ^ tira)
    return bytes(saida)
`,
      },
    ],
    reject: [
      {
        why: "olha só o nonce e acusa chaves diferentes",
        swap: [
          [
            "Counter(registros).items() if vezes > 1",
            "Counter((1, n) for _, n in registros).items() if vezes > 1",
          ],
        ],
      },
      { why: "devolve todos os pares", swap: [["if vezes > 1", "if vezes > 0"]] },
      { why: "só acusa quem aparece exatamente duas vezes", swap: [["vezes > 1", "vezes == 2"]] },
      {
        why: "esquece o texto conhecido: mostra a diferença, não a mensagem",
        swap: [
          [
            "a ^ b ^ c for a, b, c in zip(cifrado1, cifrado2, conhecido1)",
            "a ^ b for a, b, c in zip(cifrado1, cifrado2, conhecido1)",
          ],
        ],
      },
      { why: "devolve a tira em vez da mensagem", swap: [["a ^ b ^ c for", "a ^ c for"]] },
      {
        why: "não para no tamanho do texto conhecido",
        swap: [
          [
            "zip(cifrado1, cifrado2, conhecido1)",
            'zip(cifrado1, cifrado2, conhecido1 + b" " * 99)',
          ],
        ],
      },
      {
        why: "devolve a resposta do exemplo",
        swap: [
          [
            "return bytes(a ^ b ^ c for a, b, c in zip(cifrado1, cifrado2, conhecido1))",
            'return b"resultado positivo"[: len(conhecido1)]',
          ],
        ],
      },
    ],
  },
  "qual-certificado-instalar": {
    accept: [
      {
        answer: [
          "echo 'teste.crt: emissor' > ~/vereditos.txt",
          "echo 'marco.crt = ACEITO' >> ~/vereditos.txt",
          "echo '- janeiro.crt validade' >> ~/vereditos.txt",
          "echo 'fevereiro.crt   nome' >> ~/vereditos.txt",
        ],
      },
      {
        answer: [
          "cat > ~/vereditos.txt <<'FIM'",
          "fevereiro.crt,nome",
          "janeiro.crt,validade",
          "marco.crt,aceito",
          "teste.crt,emissor",
          "FIM",
        ],
      },
      { answer: gravar(CERTOS.map((l) => `/srv/certs/${l}`)) },
    ],
    reject: [
      {
        why: "confia no `openssl verify` e aceita o certificado de outro site",
        answer: trocando(1, "fevereiro.crt aceito"),
      },
      {
        why: "olha o assunto e recusa o que tem o nome certo na lista",
        answer: trocando(2, "marco.crt nome"),
      },
      { why: "não vê que o certificado venceu", answer: trocando(0, "janeiro.crt aceito") },
      {
        why: "aceita um certificado que assinou a si mesmo",
        answer: trocando(3, "teste.crt aceito"),
      },
      {
        why: "escreve as quatro palavras em todas as linhas",
        answer: gravar(CERTOS.map((l) => `${l.split(" ")[0]} aceito emissor nome validade`)),
      },
      { why: "deixa um arquivo sem veredito", answer: gravar(CERTOS.slice(1)) },
    ],
  },
  "um-cofre-de-arquivos": {
    accept: [
      {
        answer: `import secrets

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

CHAVES = carregar_chaves()
ATUAL = max(CHAVES)


class ArquivoRecusado(Exception):
    def __init__(self):
        super().__init__("arquivo recusado")


def guardar(nome, dados):
    nonce = secrets.token_bytes(12)
    return ATUAL.to_bytes(1, "big") + nonce + AESGCM(CHAVES[ATUAL]).encrypt(nonce, dados, nome.encode("utf-8"))


def abrir(nome, pacote):
    try:
        chave = AESGCM(CHAVES[pacote[0]])
        return chave.decrypt(pacote[1:13], pacote[13:], nome.encode("utf-8"))
    except Exception:
        raise ArquivoRecusado()


def trocar_chave(nome, pacote):
    dados = abrir(nome, pacote)
    return guardar(nome, dados)
`,
      },
      {
        // Pacote que já está na chave atual volta como veio, depois de conferido.
        swap: [
          [
            "    return guardar(nome, abrir(nome, pacote))",
            "    dados = abrir(nome, pacote)\n    return pacote if pacote[0] == ATUAL else guardar(nome, dados)",
          ],
        ],
      },
    ],
    reject: [
      { why: "nonce fixo", swap: [["nonce = os.urandom(12)", 'nonce = b"clinica-2026"']] },
      {
        why: "sorteia o nonce com `random`, que é previsível",
        swap: [
          ["import os\n", "import random\n"],
          ["nonce = os.urandom(12)", "nonce = random.randbytes(12)"],
        ],
      },
      {
        why: "conta o nonce em memória: reiniciou, voltou ao zero e repetiu",
        swap: [
          ["import os\n", "import itertools\n\nCONTADOR = itertools.count()\n"],
          ["nonce = os.urandom(12)", 'nonce = next(CONTADOR).to_bytes(12, "big")'],
        ],
      },
      {
        why: "o nome fica fora do selo",
        swap: [
          ["encrypt(nonce, dados, nome.encode())", "encrypt(nonce, dados, None)"],
          ["decrypt(nonce, cifrado, nome.encode())", "decrypt(nonce, cifrado, None)"],
        ],
      },
      {
        why: "abre sempre com a chave atual",
        swap: [["CHAVES[pacote[0]], pacote[1:13]", "CHAVES[ATUAL], pacote[1:13]"]],
      },
      {
        why: "deixa escapar o `InvalidTag`",
        swap: [
          [
            '    try:\n        return AESGCM(chave).decrypt(nonce, cifrado, nome.encode())\n    except InvalidTag:\n        raise ArquivoRecusado("arquivo recusado") from None',
            "    return AESGCM(chave).decrypt(nonce, cifrado, nome.encode())",
          ],
        ],
      },
      {
        why: "cada falha tem a própria mensagem",
        swap: [
          [
            'pacote[0] not in CHAVES:\n        raise ArquivoRecusado("arquivo recusado")',
            'pacote[0] not in CHAVES:\n        raise ArquivoRecusado("chave desconhecida")',
          ],
        ],
      },
      {
        why: "não confere o tamanho e quebra com pacote vazio",
        swap: [["len(pacote) < 1 + 12 + 16 or pacote[0]", "pacote[0]"]],
      },
      {
        why: "a troca de chave não muda nada",
        swap: [
          ["return guardar(nome, abrir(nome, pacote))", "abrir(nome, pacote)\n    return pacote"],
        ],
      },
      {
        why: "a troca só carimba o número novo, sem cifrar de novo",
        swap: [
          [
            "return guardar(nome, abrir(nome, pacote))",
            "abrir(nome, pacote)\n    return bytes([ATUAL]) + pacote[1:]",
          ],
        ],
      },
      {
        why: "a troca reaproveita o nonce antigo",
        swap: [
          [
            "return guardar(nome, abrir(nome, pacote))",
            "dados = abrir(nome, pacote)\n    return bytes([ATUAL]) + pacote[1:13] + AESGCM(CHAVES[ATUAL]).encrypt(pacote[1:13], dados, nome.encode())",
          ],
        ],
      },
      {
        why: "guarda com a chave antiga",
        swap: [["ATUAL = 2", "ATUAL = 1"]],
      },
      {
        why: "a ordem do pacote não é a combinada",
        swap: [
          ["return bytes([ATUAL]) + nonce + cifrado", "return bytes([ATUAL]) + cifrado + nonce"],
          ["pacote[1:13], pacote[13:]", "pacote[-12:], pacote[1:-12]"],
        ],
      },
    ],
  },
};
