import type { Lesson } from "@/domain/lesson";

// O navegador não tem a biblioteca `cryptography` nem o `hashlib.pbkdf2_hmac`. Os dois são recriados
// aqui, em Python puro e com a mesma interface, para a pessoa escrever o código que usaria no
// trabalho. Conferidos byte a byte com a biblioteca de verdade. Didáticos: não resistem a quem mede
// o tempo, e por isso não servem fora da aula.
const AESGCM_PURO = `def _instalar_cryptography():
    import sys as _s, types as _t, os as _o

    def _x(a):
        return ((a << 1) ^ 0x1B) & 255 if a & 128 else a << 1

    def _caixa():
        p = q = 1
        s = [0] * 256
        while True:
            p ^= _x(p)
            q ^= q << 1
            q ^= q << 2
            q ^= q << 4
            q &= 255
            if q & 128:
                q ^= 9
            r = lambda n: ((q << n) | (q >> (8 - n))) & 255
            s[p] = q ^ r(1) ^ r(2) ^ r(3) ^ r(4) ^ 99
            if p == 1:
                s[0] = 99
                return s

    _S = _caixa()

    def _chaves(k):
        n = len(k) // 4
        w = [list(k[4 * i : 4 * i + 4]) for i in range(n)]
        c = 1
        for i in range(n, 4 * (n + 7)):
            t = list(w[-1])
            if i % n == 0:
                t = [_S[b] for b in t[1:] + t[:1]]
                t[0] ^= c
                c = _x(c)
            elif n > 6 and i % n == 4:
                t = [_S[b] for b in t]
            w.append([a ^ b for a, b in zip(w[i - n], t)])
        return [sum(w[i : i + 4], []) for i in range(0, len(w), 4)]

    def _bloco(rk, b):
        s = [a ^ k for a, k in zip(b, rk[0])]
        for r, k in enumerate(rk[1:], 1):
            s = [_S[s[(i + 4 * (i % 4)) % 16]] for i in range(16)]
            if r < len(rk) - 1:
                m = []
                for c in range(0, 16, 4):
                    a = s[c : c + 4]
                    t = a[0] ^ a[1] ^ a[2] ^ a[3]
                    m += [a[i] ^ t ^ _x(a[i] ^ a[(i + 1) % 4]) for i in range(4)]
                s = m
            s = [a ^ b for a, b in zip(s, k)]
        return bytes(s)

    def _vezes(x, h):
        z = 0
        for i in range(127, -1, -1):
            if x >> i & 1:
                z ^= h
            h = (h >> 1) ^ (0xE1 << 120 if h & 1 else 0)
        return z

    class InvalidTag(Exception):
        pass

    class AESGCM:
        def __init__(self, key):
            if len(key) not in (16, 24, 32):
                raise ValueError("AESGCM key must be 128, 192, or 256 bits.")
            self._k = _chaves(bytes(key))
            self._h = int.from_bytes(_bloco(self._k, bytes(16)), "big")

        @staticmethod
        def generate_key(bit_length):
            if bit_length not in (128, 192, 256):
                raise ValueError("bit_length must be 128, 192, or 256")
            return _o.urandom(bit_length // 8)

        def _soma(self, a, c):
            y = 0
            dados = a + bytes(-len(a) % 16) + c + bytes(-len(c) % 16)
            dados += (8 * len(a)).to_bytes(8, "big") + (8 * len(c)).to_bytes(8, "big")
            for i in range(0, len(dados), 16):
                y = _vezes(y ^ int.from_bytes(dados[i : i + 16], "big"), self._h)
            return y

        def _fluxo(self, n, dados):
            saida = b""
            for i in range(0, len(dados), 16):
                f = _bloco(self._k, n + (i // 16 + 2).to_bytes(4, "big"))
                saida += bytes(a ^ b for a, b in zip(dados[i : i + 16], f))
            return saida

        def _selo(self, n, a, c):
            m = int.from_bytes(_bloco(self._k, n + b"\\0\\0\\0\\1"), "big")
            return (self._soma(a, c) ^ m).to_bytes(16, "big")

        def _confere(self, n):
            if len(n) != 12:
                raise ValueError("Aqui o nonce tem 12 bytes")

        def encrypt(self, nonce, data, associated_data):
            self._confere(nonce)
            n, a = bytes(nonce), bytes(associated_data or b"")
            c = self._fluxo(n, bytes(data))
            return c + self._selo(n, a, c)

        def decrypt(self, nonce, data, associated_data):
            self._confere(nonce)
            n, a = bytes(nonce), bytes(associated_data or b"")
            c, selo = bytes(data[:-16]), bytes(data[-16:])
            if len(data) < 16 or self._selo(n, a, c) != selo:
                raise InvalidTag()
            return self._fluxo(n, c)

    _n = "cryptography"
    for _p in ("", ".hazmat", ".hazmat.primitives", ".hazmat.primitives.ciphers"):
        _s.modules[_n + _p] = _t.ModuleType(_n + _p)
        _s.modules[_n + _p].__path__ = []
    _a = _t.ModuleType(_n + ".hazmat.primitives.ciphers.aead")
    _a.AESGCM = AESGCM
    _e = _t.ModuleType(_n + ".exceptions")
    _e.InvalidTag = InvalidTag
    _s.modules[_a.__name__], _s.modules[_e.__name__] = _a, _e


_instalar_cryptography()
`;

const PBKDF2_PURO = `import hashlib as _hl, hmac as _hm


def _pbkdf2(hash_name, password, salt, iterations, dklen=None):
    base = _hm.new(bytes(password), None, hash_name)
    dklen = dklen or base.digest_size
    saida, parte = b"", 1
    while len(saida) < dklen:
        h = base.copy()
        h.update(bytes(salt) + parte.to_bytes(4, "big"))
        u = h.digest()
        t = int.from_bytes(u, "big")
        for _ in range(iterations - 1):
            h = base.copy()
            h.update(u)
            u = h.digest()
            t ^= int.from_bytes(u, "big")
        saida += t.to_bytes(len(u), "big")
        parte += 1
    return saida[:dklen]


_hl.pbkdf2_hmac = _pbkdf2
`;

/** Conta as chamadas a `compare_digest`, venha ela de `hmac` ou de `secrets`. */
const ESPIA_DA_COMPARACAO = `import hmac as _hm, secrets as _sc

# Os módulos continuam na memória entre uma execução e outra: guarda a função original uma vez só.
_hm._original = getattr(_hm, "_original", _hm.compare_digest)
_comparacoes = [0]


def _espia(a, b):
    _comparacoes[0] += 1
    return _hm._original(a, b)


_hm.compare_digest = _sc.compare_digest = _espia


def _em_tempo_constante(chamada):
    antes = _comparacoes[0]
    chamada()
    return _comparacoes[0] > antes
`;

/** Conta os bytes que o código pede ao gerador do sistema, por `os`, `secrets` ou `SystemRandom`. */
const ESPIA_DO_SORTEIO = `import os as _os, random as _rd

_os._original = getattr(_os, "_original", _os.urandom)
_sorteados = [0]


def _urandom_contado(tamanho):
    _sorteados[0] += tamanho
    return _os._original(tamanho)


_os.urandom = _rd._urandom = _urandom_contado


def _bytes_do_sistema(chamada):
    antes = _sorteados[0]
    chamada()
    return _sorteados[0] - antes
`;

/** Dois cifrados com a mesma chave; o nonce se repete ou não. */
const DUAS_MENSAGENS = `
def _duas(texto1, texto2, repete=True):
    import os
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM

    chave, n1, n2 = os.urandom(32), os.urandom(12), os.urandom(12)
    return (
        AESGCM(chave).encrypt(n1, texto1, None),
        AESGCM(chave).encrypt(n1 if repete else n2, texto2, None),
    )
`;

/** Certificado no formato que o terminal simulado lê. Só tem dados públicos. */
const certificado = (
  subject: string,
  issuer: string,
  validade: [de: string, ate: string],
  names: string[],
  ca = false,
) => {
  const dados = JSON.stringify({
    subject,
    issuer,
    from: Date.parse(validade[0]),
    to: Date.parse(validade[1]),
    names,
    serial: `${subject}${issuer}${validade[0]}`
      .split("")
      .reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
      .toString(16)
      .padStart(40, "5a"),
    bits: 2048,
    ca,
    key: "5a".repeat(32),
  });
  const corpo = btoa(`0\u0082lab:cert:${dados}\0`).replace(/(.{64})/g, "$1\n");
  return `-----BEGIN CERTIFICATE-----\n${corpo}\n-----END CERTIFICATE-----\n`;
};
const AC = "CN = AC Interna da Clinica";
const SITE = "agenda.clinica.test";
/** A linha do arquivo traz este veredito, e nenhum outro. */
const veredito = (arquivo: string, palavra: string) =>
  `[ "$(grep -iE '^[^a-z]*([^ ]*/)?${arquivo}[.]crt' /home/ana/vereditos.txt | grep -oiwE 'aceito|emissor|nome|validade' | tr A-Z a-z | sort -u)" = ${palavra} ]`;

export const lesson: Lesson = {
  topicId: "cs-criptografia-aplicada",
  opening:
    "O sistema de uma clínica guarda o CPF dos pacientes criptografado. Está no contrato, e a tela mostra um cadeado. Na auditoria, alguém copia um valor do banco, cola no terminal e lê o CPF em dois segundos, sem chave e sem senha. O sistema passava em todos os testes. O que faltou perguntar a esse código?",
  goal: "No fim você lê um trecho de código e acha o uso errado de criptografia, confere um certificado por conta própria e escreve um cofre de arquivos que recusa dado alterado e aceita trocar de chave.",
  chapters: [
    {
      id: "sem-chave",
      title: "Se não tem chave, não é cifra",
      covers: [
        "cs-criptografia-aplicada--codificar-hash-cifrar",
        "cs-criptografia-aplicada--hash-e-integridade",
      ],
      blocks: [
        {
          k: "texto",
          text: "O valor no banco era `NTI5OTgyMjQ3MjU=`. O sinal de igual no fim é uma pista: isso é Base64, um jeito de escrever bytes usando só letras, algarismos e dois símbolos. Ele existe para um dado atravessar um meio que só aceita texto. Desfazer é parte do serviço.",
        },
        {
          k: "terminal",
          title: "Dois segundos de auditoria",
          lines: [{ cmd: "echo NTI5OTgyMjQ3MjU= | base64 -d" }, { out: "52998224725" }],
        },
        {
          k: "texto",
          text: "A pergunta que separa uma coisa da outra é curta: quem consegue desfazer isto? Quatro operações deixam o dado ilegível para os olhos, e cada uma responde de um jeito.",
        },
        {
          k: "tabela",
          caption: "Quatro operações que parecem iguais na tela",
          head: ["Operação", "Precisa de segredo?", "Volta ao original?", "O que promete"],
          rows: [
            ["Codificar (Base64)", "Não", "Sim, por qualquer um", "Nada de segurança"],
            [
              "Resumir (SHA-256)",
              "Não",
              "Não",
              "Entrada igual dá resumo igual; um bit diferente muda tudo",
            ],
            [
              "Resumir com segredo (HMAC)",
              "Sim",
              "Não",
              "Só quem tem o segredo produz aquele resumo",
            ],
            ["Cifrar (AES-GCM)", "Sim", "Sim, com a chave", "Sigilo, e recusa do que foi alterado"],
          ],
        },
        {
          k: "terminal",
          title: "Um algarismo de diferença",
          lines: [
            { cmd: "printf 'pedido 71 pago' | sha256sum" },
            { out: "523eec42c9b8afe888a5fdcf2cd10af515e4b97e915eddd4d660ac14877111e8  -" },
            { cmd: "printf 'pedido 72 pago' | sha256sum" },
            { out: "9a5d87f783d3ffe861a8e4fd748c5e35b8218f541c7175b1114495335988e161  -" },
          ],
        },
        {
          k: "texto",
          text: "Um hash como o SHA-256 pega o acidente: disco ruim, download cortado, cópia incompleta. Contra uma pessoa ele não segura nada, porque quem altera o arquivo recalcula o resumo e troca os dois. Para isso existe o HMAC, que mistura um segredo na conta. Sem o segredo, ninguém gera o resumo do texto alterado.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O mesmo texto, com e sem segredo",
          code: `import hashlib
import hmac

texto = b"pedido 71 pago"
print(hashlib.sha256(texto).hexdigest()[:16])
print(hmac.new(b"segredo-da-clinica", texto, hashlib.sha256).hexdigest()[:16])
print(hmac.new(b"outro-segredo", texto, hashlib.sha256).hexdigest()[:16])`,
          output: "523eec42c9b8afe8\nee6e224c975bb330\n8a5c9046aacdcee0",
          notes: [
            {
              from: 5,
              text: "Quem tem o texto chega neste resumo. Compare com o do terminal acima.",
            },
            {
              from: 6,
              to: 7,
              text: "O segredo vem primeiro, depois o texto e o algoritmo. Muda o segredo, muda tudo.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "MD5 e SHA-1 ficaram no passado",
          text: "Já se fabricam dois arquivos diferentes com o mesmo resumo nos dois algoritmos. Um atestado de integridade feito com eles pode valer para o arquivo errado. O NIST marcou 31 de dezembro de 2030 como fim da transição para fora do SHA-1. Em código novo, use SHA-256 ou SHA-3.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "o-aviso-de-pagamento",
            title: "Esse aviso veio mesmo do banco?",
            level: "pratica",
            runtime: "python",
            prompt:
              "A clínica recebe avisos de pagamento pela internet, num endereço que qualquer um pode chamar. O banco e a clínica dividem um segredo, e cada aviso traz a assinatura no formato `sha256=` seguido de um HMAC-SHA256 em hexadecimal. Hoje a função confere só um hash, e um aviso falso passa. Reescreva `aviso_autentico(corpo, assinatura, segredo)`:\n- calcule o HMAC-SHA256 do `corpo` com o `segredo` (os dois chegam em bytes)\n- compare com `hmac.compare_digest`, que gasta o mesmo tempo esteja o erro no começo ou no fim\n- devolva `False` se a assinatura não começar com `sha256=`",
            setup: ESPIA_DA_COMPARACAO,
            starter: `import hashlib
import hmac


def aviso_autentico(corpo, assinatura, segredo):
    esperado = "sha256=" + hashlib.sha256(corpo).hexdigest()
    return esperado == assinatura


corpo = b'{"pedido": 71, "situacao": "pago"}'
falso = "sha256=" + hashlib.sha256(corpo).hexdigest()
print("aviso falso aceito?", aviso_autentico(corpo, falso, b"segredo-combinado"))
`,
            solution: `import hashlib
import hmac


def aviso_autentico(corpo, assinatura, segredo):
    esperado = "sha256=" + hmac.new(segredo, corpo, hashlib.sha256).hexdigest()
    return hmac.compare_digest(esperado.encode(), assinatura.encode())


corpo = b'{"pedido": 71, "situacao": "pago"}'
falso = "sha256=" + hashlib.sha256(corpo).hexdigest()
print("aviso falso aceito?", aviso_autentico(corpo, falso, b"segredo-combinado"))
`,
            tests: [
              {
                name: "aceita o aviso assinado com o segredo certo",
                hint: "`hmac.new(segredo, corpo, hashlib.sha256)` recebe o segredo primeiro. Depois vem `.hexdigest()`.",
                expr: `aviso_autentico(b'{"pedido": 71}', "sha256=a450bf5054aa5a95fd76c7cd8a78f345f40d6c823d5dfd55daf22e17b9fa52d6", b"segredo-combinado")`,
                expect: "True",
              },
              {
                name: "recusa quem só calculou o hash, sem segredo",
                hint: "Qualquer pessoa calcula o SHA-256 do corpo. O segredo precisa entrar na conta.",
                expr: `(lambda h, c: aviso_autentico(c, "sha256=" + h.sha256(c).hexdigest(), b"segredo-combinado"))(__import__("hashlib"), b'{"pedido": 71}')`,
                expect: "False",
              },
              {
                name: "recusa o corpo alterado depois de assinado",
                expr: `aviso_autentico(b'{"pedido": 72}', "sha256=a450bf5054aa5a95fd76c7cd8a78f345f40d6c823d5dfd55daf22e17b9fa52d6", b"segredo-combinado")`,
                expect: "False",
              },
              {
                name: "recusa a assinatura feita com outro segredo",
                expr: `aviso_autentico(b'{"pedido": 71}', "sha256=a450bf5054aa5a95fd76c7cd8a78f345f40d6c823d5dfd55daf22e17b9fa52d6", b"outro-segredo")`,
                expect: "False",
              },
              {
                name: "recusa a assinatura sem o começo `sha256=`",
                hint: "O resumo certo sem o prefixo também precisa voltar `False`.",
                expr: `aviso_autentico(b'{"pedido": 71}', "a450bf5054aa5a95fd76c7cd8a78f345f40d6c823d5dfd55daf22e17b9fa52d6", b"segredo-combinado")`,
                expect: "False",
              },
              {
                name: "compara em tempo constante",
                hint: "O `==` para no primeiro caractere diferente. Troque por `hmac.compare_digest(a, b)`.",
                expr: `_em_tempo_constante(lambda: aviso_autentico(b'{"pedido": 71}', "sha256=" + "0" * 64, b"segredo-combinado"))`,
                expect: "True",
              },
            ],
            hints: [
              "Duas linhas mudam: a que calcula e a que compara.",
              "O hash comum recebe só o corpo. O HMAC recebe o segredo, o corpo e o algoritmo: `hmac.new(segredo, corpo, hashlib.sha256)`.",
              'Monte o texto esperado inteiro, `"sha256=" + hmac.new(...).hexdigest()`, e passe os dois para `hmac.compare_digest`, com `.encode()` em cada um.',
            ],
            explain:
              "O segredo dentro da conta é o que prova a origem. E o `==` entrega informação: ele para no primeiro caractere errado, e quem mede o tempo de muitas respostas descobre a assinatura aos poucos. Vários serviços de pagamento e de repositório assinam seus avisos deste jeito. Leia sempre os bytes do corpo como chegaram: se você converter o JSON e escrever de novo, um espaço muda o resumo. O `.encode()` na comparação cobre um detalhe: com texto, `compare_digest` só aceita ASCII, e uma assinatura com acento viraria erro em vez de recusa.",
          },
        },
      ],
    },
    {
      id: "senha-lenta",
      title: "Senha pede uma conta demorada",
      covers: ["cs-criptografia-aplicada--senhas-com-hash-lento"],
      blocks: [
        {
          k: "texto",
          text: "O sistema nunca precisa ler a senha de volta, só reconhecê-la. Então ela não se cifra, se resume. O problema é que o SHA-256 foi feito para ser rápido, e a pessoa que rouba o banco usa essa velocidade a favor dela: testa milhões de palpites e compara com o que levou.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quanto-dura-a-senha",
            title: "Quanto dura uma senha de oito letras?",
            level: "aquecimento",
            prompt:
              "Suponha um computador que testa 1 bilhão de resumos SHA-256 por segundo. A senha tem oito letras minúsculas, de `a` a `z`. Em quantos segundos ele testa todas as combinações?",
            answer: 208.8,
            tolerance: 1.2,
            unit: "s",
            hints: [
              "Cada posição tem 26 opções, e são oito posições: 26 multiplicado por si mesmo oito vezes.",
              "26 elevado a 8 dá 208.827.064.576. Divida por 1 bilhão.",
            ],
            explain:
              "Pouco mais de três minutos para o espaço inteiro. Se cada palpite custar 600 mil resumos em vez de um, a mesma máquina leva quase quatro anos. O login de verdade continua rápido, porque faz essa conta uma vez só.",
          },
        },
        {
          k: "texto",
          text: "Duas peças resolvem. O sal é um valor aleatório, diferente para cada conta e guardado ao lado do resumo, sem segredo nenhum: com ele, duas pessoas com a mesma senha têm registros diferentes, e uma tabela calculada de antemão não serve. A lentidão vem de funções feitas para isso, com um botão de custo que você aumenta com os anos.",
        },
        {
          k: "tabela",
          caption: "Mínimos da folha do OWASP, conferida em dezembro de 2026",
          head: ["Função", "Uma configuração mínima", "Quando escolher"],
          rows: [
            [
              "Argon2id",
              "19 MiB de memória, 2 passagens, 1 linha",
              "Primeira escolha em sistema novo",
            ],
            ["scrypt", "N = 2^17, r = 8, p = 1 (128 MiB)", "Quando não há Argon2id"],
            ["bcrypt", "Custo 10 ou mais", "Sistema que já usa. Limite de 72 bytes na senha"],
            ["PBKDF2 com HMAC-SHA256", "600.000 voltas", "Quando a norma exige algoritmo aprovado"],
          ],
        },
        {
          k: "texto",
          text: "Argon2id e scrypt gastam também memória. Uma placa de vídeo tem milhares de núcleos, mas não tem 19 MiB sobrando para cada um, e aí a vantagem dela encolhe. Guarde o algoritmo e o custo dentro do próprio registro: é o que permite subir o custo depois. No próximo login certo, a senha está na sua mão por um instante, e você refaz o registro.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "registro-que-se-explica",
            title: "Um registro de senha que se explica",
            level: "pratica",
            runtime: "python",
            prompt:
              'Troque o SHA-256 puro por PBKDF2, que vem na biblioteca padrão do Python. O registro tem quatro campos separados por cifrão: `pbkdf2_sha256$voltas$sal$resumo`, com sal e resumo em hexadecimal.\n- `guardar(senha, voltas)` sorteia um sal de 16 bytes no gerador do sistema, a cada chamada, e devolve o registro.\n- `conferir(senha, registro)` refaz a conta com o sal e as voltas que estão no registro.\n- `precisa_refazer(registro, minimo)` devolve `True` se o registro usa outro algoritmo ou menos voltas que o mínimo.\nA conta é `hashlib.pbkdf2_hmac("sha256", senha_em_bytes, sal_em_bytes, voltas)`. Os testes usam poucas voltas para você não esperar.',
            setup: `${ESPIA_DA_COMPARACAO}\n${ESPIA_DO_SORTEIO}\n${PBKDF2_PURO}`,
            starter: `import hashlib
import hmac
import secrets


def guardar(senha, voltas):
    return "sha256$" + hashlib.sha256(senha.encode()).hexdigest()


def conferir(senha, registro):
    return guardar(senha, 0) == registro


def precisa_refazer(registro, minimo):
    return False


print(guardar("girafa azul no telhado", 1000))
print(guardar("girafa azul no telhado", 1000))
`,
            solution: `import hashlib
import hmac
import secrets


def guardar(senha, voltas):
    sal = secrets.token_bytes(16)
    resumo = hashlib.pbkdf2_hmac("sha256", senha.encode(), sal, voltas)
    return f"pbkdf2_sha256\${voltas}\${sal.hex()}\${resumo.hex()}"


def conferir(senha, registro):
    _, voltas, sal, resumo = registro.split("$")
    conta = hashlib.pbkdf2_hmac("sha256", senha.encode(), bytes.fromhex(sal), int(voltas))
    return hmac.compare_digest(conta.hex(), resumo)


def precisa_refazer(registro, minimo):
    campos = registro.split("$")
    return campos[0] != "pbkdf2_sha256" or int(campos[1]) < minimo


print(guardar("girafa azul no telhado", 1000))
print(guardar("girafa azul no telhado", 1000))
`,
            tests: [
              {
                name: "o registro tem os quatro campos, com 16 bytes de sal",
                hint: "`secrets.token_bytes(16)` dá os bytes, e `.hex()` escreve 32 algarismos.",
                expr: `(lambda c: (c[0], c[1], len(c[2]), len(c[3])))(guardar("abc", 700).split("$"))`,
                expect: "('pbkdf2_sha256', '700', 32, 64)",
              },
              {
                name: "a mesma senha guardada duas vezes dá registros diferentes",
                hint: "O sal precisa ser sorteado dentro da função, a cada chamada.",
                expr: `guardar("abc", 5) != guardar("abc", 5) and guardar("abc", 5).split("$")[2] != guardar("abc", 5).split("$")[2]`,
                expect: "True",
              },
              {
                name: "o sal vem do gerador do sistema",
                hint: "`secrets` e `os.urandom` leem o gerador do sistema. O módulo `random` foi feito para simulação, e o que ele sorteia dá para prever.",
                expr: `_bytes_do_sistema(lambda: guardar("abc", 5)) >= 16`,
                expect: "True",
              },
              {
                name: "reconhece a senha certa e recusa a errada",
                expr: `(lambda r: [conferir("girafa azul", r), conferir("girafa azuL", r), conferir("", r)])(guardar("girafa azul", 300))`,
                expect: "[True, False, False]",
              },
              {
                name: "confere um registro feito em outra máquina, com outro custo",
                hint: "Leia as voltas do registro. O sal entra na conta em bytes: `bytes.fromhex(sal)`.",
                expr: `[conferir("maré cheia", "pbkdf2_sha256$1234$8f1c0a5be27d43960b7e15d2c4a83f60$2da0e0d2166ec59669e9ba8b3d83d3555aaab1b31a559a10ee361dec2d687a25"), conferir("maré alta", "pbkdf2_sha256$1234$8f1c0a5be27d43960b7e15d2c4a83f60$2da0e0d2166ec59669e9ba8b3d83d3555aaab1b31a559a10ee361dec2d687a25")]`,
                expect: "[True, False]",
              },
              {
                name: "pede para refazer abaixo do mínimo, e só abaixo",
                hint: "No mínimo exato o registro ainda serve.",
                expr: `[precisa_refazer(f"pbkdf2_sha256\${v}$00$00", 1000) for v in (999, 1000, 1001)]`,
                expect: "[True, False, False]",
              },
              {
                name: "registro antigo, em SHA-256 puro, também precisa ser refeito",
                hint: "O registro antigo tem dois campos. Olhe o primeiro antes de converter o segundo em número.",
                expr: `precisa_refazer("sha256$9f86d081", 1000)`,
                expect: "True",
              },
              {
                name: "`conferir` compara em tempo constante",
                hint: "Use `hmac.compare_digest`, como no aviso de pagamento.",
                expr: `(lambda r: _em_tempo_constante(lambda: conferir("x", r)))(guardar("abc", 5))`,
                expect: "True",
              },
            ],
            hints: [
              "Comece por `guardar`: sorteie o sal, faça a conta e junte os quatro campos num texto.",
              'Em `conferir`, `registro.split("$")` devolve os quatro campos. As voltas chegam como texto e o sal, em hexadecimal.',
              "Em `precisa_refazer`, junte as duas condições com `or`, com a do algoritmo na frente.",
            ],
            explain:
              "Você nunca comparou o registro novo com o antigo: o sal sorteado faria os dois diferentes. O que se compara é o resultado da mesma receita, e a receita mora no registro. Na sua máquina, `hashlib.pbkdf2_hmac` já vem pronta e muito mais rápida que a daqui. Em sistema novo, prefira Argon2id por uma biblioteca, que já devolve um registro neste espírito.",
          },
        },
      ],
    },
    {
      id: "esconder-e-selar",
      title: "Esconder e lacrar, na mesma chamada",
      covers: [
        "cs-criptografia-aplicada--cifra-simetrica-e-modos",
        "cs-criptografia-aplicada--nonce-e-chave",
      ],
      blocks: [
        {
          k: "texto",
          text: "O CPF precisa voltar, então ele pede cifra. O AES embaralha blocos de 16 bytes com uma chave. O modo diz como os blocos se encadeiam, e é nele que quase todo mundo erra. O mais simples, ECB, cifra cada bloco sozinho. Veja três funcionárias, com o cargo cifrado das duas formas:",
        },
        {
          k: "terminal",
          title: "Mesma chave, dois modos (começo de cada valor cifrado)",
          lines: [
            { cmd: "python3 cargos.py" },
            {
              out: "ana ECB 22f97b8763a3c7fa64e11e90\nana GCM 2ab2406966516b93cac1b966\nlia ECB 088eec8548c573378f0d02cd\nlia GCM 628c5e972f0916caf7c67e09\nbia ECB 22f97b8763a3c7fa64e11e90\nbia GCM 8c60181afe989813be91a32d",
            },
          ],
        },
        {
          k: "pense",
          question:
            "Sem a chave, o que dá para saber do cargo da Ana e da Bia olhando as linhas de ECB?",
          answer:
            "Que as duas têm o mesmo cargo. Bloco igual dá cifrado igual, e o padrão atravessa a cifra. Num banco com milhares de linhas, contar as repetições já diz qual é o cargo mais comum. Numa imagem, o desenho continua visível.",
        },
        {
          k: "texto",
          text: "O modo CBC encadeia os blocos e esconde o padrão, só que aceita calado um texto alterado: quem mexe em alguns bytes muda o conteúdo decifrado, e o programa segue. Por isso a escolha de hoje é a cifra autenticada, AES-GCM ou ChaCha20-Poly1305. Ela esconde e devolve junto um selo de 16 bytes. Na abertura, o selo é conferido antes; se um bit mudou, vem um erro em vez do dado.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O uso normal, com a biblioteca `cryptography`",
          code: `import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

chave = AESGCM.generate_key(bit_length=256)
nonce = os.urandom(12)
cifrado = AESGCM(chave).encrypt(nonce, b"529.982.247-25", b"paciente 71")
cpf = AESGCM(chave).decrypt(nonce, cifrado, b"paciente 71")`,
          notes: [
            {
              from: 5,
              text: "Número usado uma vez só. São 12 bytes, sorteados pelo sistema operacional. Não é segredo: vai guardado junto do cifrado.",
            },
            {
              from: 6,
              text: "O terceiro argumento é o dado associado: fica à vista, e o selo o protege.",
            },
            {
              from: 7,
              text: "Se o cifrado, o nonce ou o dado associado mudar, `decrypt` lança `InvalidTag`. Um CPF copiado para a linha de outro paciente não abre.",
            },
          ],
        },
        {
          k: "texto",
          text: "O GCM usa a chave e o nonce para produzir uma tira de bytes que parece aleatória, e soma essa tira à mensagem com a operação XOR. Mesmo nonce e mesma chave, mesma tira. Aí basta somar dois cifrados para a tira se cancelar e sobrar a relação entre as duas mensagens. O NIST avisa de um estrago maior: com a repetição, é provável que alguém recupere a parte que gera o selo, e então forje mensagens que passam.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Sorteado ou contado",
          text: "Com nonce sorteado de 12 bytes, a norma do GCM limita cada chave a 2^32 mensagens, perto de 4,3 bilhões. Abaixo disso, `os.urandom(12)` a cada chamada resolve. Contador também serve, mas ele não pode voltar ao zero quando o serviço reinicia ou quando a máquina virtual é restaurada de uma cópia.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "o-que-o-nonce-repetido-conta",
            title: "O que o nonce repetido conta",
            level: "pratica",
            runtime: "python",
            prompt:
              "Um serviço seu grava, para cada mensagem, um par com o número da chave e o nonce. Escreva a auditoria e a prova do estrago:\n- `repetidos(registros)` recebe uma lista de pares `(chave, nonce)` e devolve o conjunto dos pares que aparecem mais de uma vez. O mesmo nonce com chaves diferentes não é problema.\n- `revelar(cifrado1, cifrado2, conhecido1)` recebe dois cifrados feitos com a mesma chave e o mesmo nonce, e o texto da primeira mensagem. Devolve, em bytes, o trecho da segunda que dá para ler sem a chave, do tamanho do texto conhecido.\nO XOR de dois bytes em Python é `a ^ b`, e `bytes([72, 105])` monta bytes a partir de números.",
            setup: AESGCM_PURO + DUAS_MENSAGENS,
            starter: `import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def repetidos(registros):
    return set(registros)


def revelar(cifrado1, cifrado2, conhecido1):
    return b""


chave = AESGCM.generate_key(bit_length=256)
nonce = os.urandom(12)
um = AESGCM(chave).encrypt(nonce, b"consulta na terca", None)
dois = AESGCM(chave).encrypt(nonce, b"resultado positivo", None)
print(revelar(um, dois, b"consulta na terca"))
`,
            solution: `import os
from collections import Counter

from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def repetidos(registros):
    return {par for par, vezes in Counter(registros).items() if vezes > 1}


def revelar(cifrado1, cifrado2, conhecido1):
    return bytes(a ^ b ^ c for a, b, c in zip(cifrado1, cifrado2, conhecido1))


chave = AESGCM.generate_key(bit_length=256)
nonce = os.urandom(12)
um = AESGCM(chave).encrypt(nonce, b"consulta na terca", None)
dois = AESGCM(chave).encrypt(nonce, b"resultado positivo", None)
print(revelar(um, dois, b"consulta na terca"))
`,
            tests: [
              {
                name: "acha o par repetido, e ele aparece uma vez no resultado",
                hint: "Conte cada par inteiro. `Counter(registros)` faz isso.",
                expr: `repetidos([(1, b"aaa"), (1, b"bbb"), (1, b"aaa"), (1, b"aaa")])`,
                expect: "{(1, b'aaa')}",
              },
              {
                name: "o mesmo nonce com outra chave não conta",
                hint: "O que não pode repetir é a dupla. Compare os dois campos juntos.",
                expr: `repetidos([(1, b"aaa"), (2, b"aaa"), (3, b"ccc")])`,
                expect: "set()",
              },
              {
                name: "lê a segunda mensagem sem usar a chave",
                hint: "Cifrado 1 com cifrado 2 cancela a tira. O que sobra, com o texto conhecido, dá o outro texto.",
                expr: `revelar(*_duas(b"saldo de 100 reais", b"senha: peixe-boi-7"), b"saldo de 100 reais")`,
                expect: "b'senha: peixe-boi-7'",
              },
              {
                name: "para no tamanho do texto conhecido",
                hint: "`zip` termina na sequência mais curta.",
                expr: `revelar(*_duas(b"bom dia", b"transferir para a conta 9"), b"bom dia")`,
                expect: "b'transfe'",
              },
              {
                name: "com nonces diferentes não sai nada legível",
                hint: "O resultado precisa vir da conta com os cifrados, e não da chave.",
                expr: `revelar(*_duas(b"consulta na terca", b"resultado positiv", repete=False), b"consulta na terca") == b"resultado positiv"`,
                expect: "False",
              },
            ],
            hints: [
              "As duas funções são curtas. Na primeira, o par já é uma tupla e pode ser contado inteiro.",
              "Cifrado 1 é texto 1 com a tira, cifrado 2 é texto 2 com a mesma tira. XOR dos dois cancela a tira.",
              "`bytes(a ^ b ^ c for a, b, c in zip(cifrado1, cifrado2, conhecido1))`.",
            ],
            explain:
              "Nenhuma linha sua tocou na chave, e a mensagem apareceu. Quem conhece um texto, como um cabeçalho fixo ou um recibo padrão, lê o trecho correspondente de todos os outros com o mesmo nonce. O selo do GCM, que vai no fim do cifrado, não impede isso. A auditoria que você escreveu serve de alarme: um único par repetido já pede troca de chave.",
          },
        },
      ],
    },
    {
      id: "duas-chaves",
      title: "Duas chaves, e quem usa qual",
      covers: ["cs-criptografia-aplicada--assimetrica-e-assinatura"],
      blocks: [
        {
          k: "texto",
          text: "Até aqui os dois lados dividiam um segredo. Com um milhão de clientes desconhecidos, isso não escala. Na criptografia de chave pública cada um tem um par: a pública se espalha, a privada nunca sai de casa. O que uma faz, só a outra completa.",
        },
        {
          k: "tabela",
          caption: "Qual chave entra em cada operação",
          head: ["Você quer", "Usa a chave", "O outro lado usa", "Algoritmos de hoje"],
          rows: [
            [
              "Assinar um arquivo",
              "Privada, sua",
              "A sua pública, para conferir",
              "Ed25519, ECDSA, RSA-PSS",
            ],
            [
              "Mandar algo que só a Ana leia",
              "Pública, da Ana",
              "A privada dela, para abrir",
              "X25519 com cifra simétrica",
            ],
          ],
        },
        {
          k: "texto",
          text: "Assinar prova de quem veio e que nada mudou, e deixa o conteúdo à vista. Cifrar esconde, e não diz quem mandou: a chave pública é pública. Quando as duas propriedades importam, use as duas. E a chave pública raramente cifra o arquivo em si. Ela combina uma chave simétrica nova, e quem cifra os dados é o AES-GCM.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-laudo-do-laboratorio",
            title: "O laudo que sai do laboratório",
            level: "aquecimento",
            prompt:
              "O laboratório envia laudos à clínica por um canal que outras pessoas leem. A clínica exige duas coisas: ninguém no caminho lê o laudo, e dá para provar que ele saiu do laboratório. O que o laboratório faz?",
            options: [
              {
                text: "Assina com a privada dele e cifra com a pública da clínica",
                correct: true,
                feedback:
                  "A assinatura só ele produz, e qualquer um com a pública dele confere. A cifra só a privada da clínica abre.",
              },
              {
                text: "Cifra com a pública da clínica, que só ela consegue abrir com a privada",
                correct: false,
                feedback:
                  "Garante o sigilo e não prova nada sobre a origem. Qualquer pessoa tem a chave pública da clínica e manda um laudo falso igualmente cifrado.",
              },
              {
                text: "Assina com a pública da clínica e cifra com a privada dele",
                correct: false,
                feedback:
                  "Os papéis estão invertidos. Assinar pede uma chave que só você tem, e o que se fecha com a privada qualquer um abre com a pública.",
              },
              {
                text: "Envia o laudo junto com o SHA-256 dele, calculado na origem",
                correct: false,
                feedback:
                  "Quem alterar o laudo no caminho recalcula o hash. E o conteúdo continua legível.",
              },
            ],
            hints: [
              "Separe os dois pedidos: sigilo é um, prova de origem é outro.",
              "Para provar origem, use algo que só o laboratório tem. Para o sigilo, algo que só a clínica consegue abrir.",
            ],
            explain:
              "Na prática você usa um formato pronto que já faz as duas coisas, como mensagens S/MIME ou uma biblioteca com troca de chaves autenticada. Montar a combinação na mão abre espaço para erro de ordem. A pergunta que fica com você é outra: como a clínica sabe que aquela chave pública é mesmo do laboratório?",
          },
        },
      ],
    },
    {
      id: "o-certificado",
      title: "O certificado e as três perguntas",
      covers: ["cs-criptografia-aplicada--tls-e-certificados"],
      blocks: [
        {
          k: "texto",
          text: "Um certificado responde a isso: é um documento que diz qual chave pública pertence a qual nome, assinado por uma autoridade. O navegador já traz uma lista de autoridades de confiança, as raízes. A raiz assina uma intermediária, a intermediária assina o site, e a conferência sobe elo por elo.",
        },
        {
          k: "diagrama",
          caption: "A cadeia: cada elo é assinado pelo de cima",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Raiz", text: "Já está no sistema ou no navegador. Assina a si mesma" },
              {
                label: "Intermediária",
                text: "Assinada pela raiz. O servidor precisa enviá-la junto",
              },
              {
                label: "Site",
                text: "Assinado pela intermediária. Traz os nomes e o prazo",
                accent: true,
              },
            ],
          },
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Emissor: a cadeia chega a uma raiz em que você confia?",
            "Nome: o endereço que você abriu está na lista de nomes, o campo Subject Alternative Name? O campo CN, no assunto, não vale para isso.",
            "Validade: hoje está entre as duas datas?",
          ],
        },
        {
          k: "texto",
          text: "As três importam ao mesmo tempo. Quem escreve `curl -k` ou `verify=False` pula todas e continua vendo um tráfego cifrado, só que cifrado com quem estiver no meio do caminho. O sintoma some e a proteção vai embora com ele.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "qual-certificado-instalar",
            title: "Qual destes certificados serve?",
            level: "pratica",
            prompt:
              "Em `/srv/certs` há quatro certificados para `agenda.clinica.test` e ninguém lembra qual instalar. A autoridade em que os computadores da clínica confiam é `ca.crt`. Examine os quatro e grave em `~/vereditos.txt` uma linha por arquivo, com o nome dele e uma palavra:\n- `aceito`, se passa nas três perguntas\n- `emissor`, se não foi assinado pela autoridade da clínica\n- `nome`, se não vale para `agenda.clinica.test`\n- `validade`, se está fora do prazo\nPor exemplo: `teste.crt emissor`. Dois comandos bastam: `openssl verify -CAfile ca.crt ARQUIVO` confere emissor e prazo, e `openssl x509 -in ARQUIVO -noout -subject -dates -ext subjectAltName` mostra os campos.",
            setup: {
              cwd: "/srv/certs",
              files: {
                "/srv/certs/ca.crt": certificado(
                  AC,
                  AC,
                  ["2024-01-10T00:00:00Z", "2034-01-10T00:00:00Z"],
                  [],
                  true,
                ),
                "/srv/certs/janeiro.crt": certificado(
                  `CN = ${SITE}`,
                  AC,
                  ["2025-12-05T09:00:00Z", "2026-03-05T09:00:00Z"],
                  [SITE],
                ),
                "/srv/certs/fevereiro.crt": certificado(
                  `CN = ${SITE}`,
                  AC,
                  ["2026-02-02T09:00:00Z", "2026-05-03T09:00:00Z"],
                  ["exames.clinica.test"],
                ),
                "/srv/certs/marco.crt": certificado(
                  "CN = portal",
                  AC,
                  ["2026-03-02T09:00:00Z", "2026-05-31T09:00:00Z"],
                  [SITE, `www.${SITE}`],
                ),
                "/srv/certs/teste.crt": certificado(
                  `CN = ${SITE}`,
                  `CN = ${SITE}`,
                  ["2026-03-01T09:00:00Z", "2027-03-01T09:00:00Z"],
                  [SITE],
                ),
              },
            },
            goals: [
              {
                name: "`janeiro.crt` tem o veredito certo",
                check: veredito("janeiro", "validade"),
                hint: "Compare as duas datas com a de hoje, que o comando `date` mostra. O `openssl verify` também reclama.",
              },
              {
                name: "`fevereiro.crt` tem o veredito certo",
                check: veredito("fevereiro", "nome"),
                hint: "O `openssl verify` diz OK porque ele não pergunta para que site é. Leia o Subject Alternative Name.",
              },
              {
                name: "`marco.crt` tem o veredito certo",
                check: veredito("marco", "aceito"),
                hint: "O assunto parece errado. Para o navegador, o que vale é a lista de nomes.",
              },
              {
                name: "`teste.crt` tem o veredito certo",
                check: veredito("teste", "emissor"),
                hint: "Compare `subject` e `issuer`. Quem assinou este certificado?",
              },
            ],
            solution: [
              "openssl verify -CAfile ca.crt janeiro.crt fevereiro.crt marco.crt teste.crt",
              "for c in janeiro fevereiro marco teste; do openssl x509 -in $c.crt -noout -subject -issuer -dates -ext subjectAltName; done",
              "printf 'janeiro.crt validade\\nfevereiro.crt nome\\nmarco.crt aceito\\nteste.crt emissor\\n' > ~/vereditos.txt",
            ],
            hints: [
              "Comece pelo `openssl verify` nos quatro. Ele derruba dois, com o motivo escrito.",
              "Dos dois que passaram, só um tem `agenda.clinica.test` no Subject Alternative Name.",
              "Para gravar: `echo 'teste.crt emissor' >> ~/vereditos.txt`, uma vez para cada arquivo.",
            ],
            explain:
              "`fevereiro.crt` é o que costuma ir parar em produção: assinatura boa, prazo bom e o nome certo no lugar errado. O nome no assunto ficou como lembrança de outra época, e os clientes atuais olham só a lista de nomes alternativos. No servidor de verdade, `openssl s_client -connect endereco:443` mostra a cadeia que ele envia.",
          },
        },
        {
          k: "texto",
          text: "O prazo está encurtando. Pela regra das autoridades públicas, um certificado emitido a partir de 15 de março de 2026 vale no máximo 200 dias. O teto cai para 100 dias em março de 2027 e para 47 em março de 2029. Renovar na mão deixou de ser plano: automatize com ACME e ponha um alerta que dispare se a renovação falhar.",
        },
        {
          k: "texto",
          text: "Ao redor do certificado está o TLS. A versão 1.3 jogou fora as peças que geraram ataques: só sobraram cifras autenticadas, e saiu a troca de chave com RSA fixo, em que o vazamento da chave do servidor abria todo o tráfego gravado antes. Use 1.3, aceite 1.2 se algum cliente ainda precisar e desligue 1.0 e 1.1. A recomendação atual do OWASP para a troca de chaves é o par X25519 com ML-KEM, para que o tráfego gravado hoje resista a um computador quântico no futuro.",
        },
      ],
    },
    {
      id: "onde-mora-a-chave",
      title: "Onde a chave mora, e os erros que voltam sempre",
      covers: [
        "cs-criptografia-aplicada--gestao-de-chaves",
        "cs-criptografia-aplicada--erros-que-se-repetem",
      ],
      blocks: [
        {
          k: "texto",
          text: "Cifrar o banco e deixar a chave no mesmo servidor muda pouco: quem levar um leva o outro. A chave nasce do gerador do sistema operacional, mora num cofre de segredos ou num módulo de hardware, e o programa a recebe ao iniciar. Uma chave por finalidade. A que assina o cookie não cifra o banco, e assim um vazamento não derruba tudo.",
        },
        {
          k: "texto",
          text: "Chave que entrou no Git está vazada, mesmo que você apague o arquivo no commit seguinte: o histórico, os clones e as cópias continuam com ela. O conserto é trocar a chave, e por isso o dado cifrado precisa dizer com qual chave foi feito. Com esse número na frente, a antiga abre o que é velho, a nova fecha o que é novo, e uma rotina converte o resto. Trocar protege daqui para a frente: o que alguém já copiou com a chave antiga continua legível para ele.",
        },
        {
          k: "diagrama",
          caption: "O pacote que você vai montar no desafio",
          diagram: {
            type: "memoria",
            cells: [
              { label: "Número da chave", value: "1 byte" },
              { label: "Nonce", value: "12 bytes" },
              { label: "Dado cifrado", value: "tamanho do original" },
              { label: "Selo", value: "16 bytes", accent: true },
            ],
          },
        },
        {
          k: "tabela",
          caption: "Erros que passam no teste funcional",
          head: ["O que se vê no código", "Por que derruba", "O que fazer"],
          rows: [
            [
              "Algoritmo da casa",
              "Ninguém de fora tentou quebrar",
              "Biblioteca conhecida, função de nível mais alto",
            ],
            [
              "Senha curta usada direto como chave",
              "Dá para adivinhar tentando",
              "Argon2id, e só então a cifra",
            ],
            [
              "Mensagens como `selo inválido` e `preenchimento inválido`",
              "Cada resposta conta um pouco: vira um oráculo",
              "Uma mensagem só para qualquer falha",
            ],
            [
              "Dado sigiloso dentro do JWT",
              "O JWT é assinado e legível",
              "Só o que a pessoa pode ler",
            ],
          ],
        },
        {
          k: "terminal",
          title: "O meio de um JWT, sem chave nenhuma",
          lines: [
            { cmd: "echo eyJzdWIiOiJhbmEiLCJwZXJmaWwiOiJyZWNlcGNhbyJ9 | base64 -d" },
            { out: '{"sub":"ana","perfil":"recepcao"}' },
          ],
        },
        {
          k: "texto",
          text: "Com um token de verdade, o mesmo comando pode reclamar: `invalid input`. O JWT usa a variante base64url, que troca `+` e `/` por `-` e `_` e corta o `=` do final. Continua sendo só codificação: refaça as trocas e o texto aparece.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "revise-antes-de-aprovar",
            title: "Revise antes de aprovar",
            level: "pratica",
            prompt:
              "Este arquivo chegou para revisão. Todos os testes funcionais passam. Cinco linhas usam criptografia errado: marque as cinco.",
            lang: "python",
            code: `import hashlib, hmac, os, random, secrets
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

CHAVE = bytes.fromhex("00112233445566778899aabbccddeeff")

def cifrar_exame(texto, paciente):
    nonce = b"clinica-2026"
    return nonce + AESGCM(CHAVE).encrypt(nonce, texto, paciente)

def novo_convite():
    return str(random.randrange(10**12))

def novo_token():
    return secrets.token_urlsafe(32)

def registro_da_senha(senha):
    sal = os.urandom(16)
    return sal + hashlib.sha256(sal + senha).digest()

def selo_confere(recebido, corpo, segredo):
    certo = hmac.new(segredo, corpo, hashlib.sha256).digest()
    return recebido == certo`,
            lines: [4, 7, 11, 18, 22],
            hints: [
              "Percorra o ciclo: de onde vem a chave, de onde vem o acaso, o que se repete, o que é rápido demais, como se compara.",
              "Um dos sorteios serve para segurança e o outro, só para simulação. O sal está certo, mas a função depois dele não.",
              "Uma está no topo do arquivo, uma na cifra, uma no convite, uma na senha e a última na comparação.",
            ],
            explain:
              "A chave mora no código. O nonce é o mesmo para todos os exames. `random` é previsível, e quem vê alguns convites calcula os próximos: `secrets`, logo abaixo, é o certo. SHA-256 com sal continua rápido. E o `==` devolve a resposta em tempos diferentes. Nenhum teste funcional pegaria isso, porque com dado bom tudo funciona.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    id: "um-cofre-de-arquivos",
    title: "Um cofre que recusa e que troca de chave",
    level: "desafio",
    runtime: "python",
    prompt:
      "Escreva o cofre da clínica. `carregar_chaves()` já existe: devolve um dicionário com o número e os bytes de cada chave, vindos do cofre de segredos. O pacote guardado segue o desenho do último capítulo: um byte com o número da chave, 12 bytes de nonce e o cifrado com o selo.\n- `guardar(nome, dados)` cifra com a chave `ATUAL`, com um nonce novo a cada chamada, sorteado no gerador do sistema. O nome do arquivo, em UTF-8, entra como dado associado.\n- `abrir(nome, pacote)` usa a chave indicada no primeiro byte e devolve os dados. Pacote alterado, curto, de outro arquivo ou com chave desconhecida lança `ArquivoRecusado`, sempre com o texto `arquivo recusado`.\n- `trocar_chave(nome, pacote)` devolve um pacote com o mesmo conteúdo, cifrado com a chave `ATUAL`. Um pacote que não abre também lança `ArquivoRecusado`.",
    setup: `${ESPIA_DO_SORTEIO}
${AESGCM_PURO}

def carregar_chaves():
    return {1: b"chave antiga, so para a aula...!", 2: b"chave atual, tambem so da aula.!"}


def _erro(chamada):
    try:
        chamada()
        return "abriu"
    except Exception as e:
        return f"{type(e).__name__}: {e}"


def _feito_com(numero, nome, dados):
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM

    n = bytes(range(12))
    return bytes([numero]) + n + AESGCM(carregar_chaves()[numero]).encrypt(n, dados, nome.encode())


def _um_byte_trocado(pacote, i):
    return pacote[:i] + bytes([pacote[i] ^ 1]) + pacote[i + 1 :]
`,
    starter: `import os

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

CHAVES = carregar_chaves()
ATUAL = 2


class ArquivoRecusado(Exception):
    pass


def guardar(nome, dados):
    nonce = bytes(12)
    return AESGCM(CHAVES[ATUAL]).encrypt(nonce, dados, None)


def abrir(nome, pacote):
    return AESGCM(CHAVES[ATUAL]).decrypt(bytes(12), pacote, None)


def trocar_chave(nome, pacote):
    return pacote


pacote = guardar("exame-71.txt", b"glicemia 92")
print(len(pacote), abrir("exame-71.txt", pacote))
`,
    solution: `import os

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

CHAVES = carregar_chaves()
ATUAL = 2


class ArquivoRecusado(Exception):
    pass


def guardar(nome, dados):
    nonce = os.urandom(12)
    cifrado = AESGCM(CHAVES[ATUAL]).encrypt(nonce, dados, nome.encode())
    return bytes([ATUAL]) + nonce + cifrado


def abrir(nome, pacote):
    if len(pacote) < 1 + 12 + 16 or pacote[0] not in CHAVES:
        raise ArquivoRecusado("arquivo recusado")
    chave, nonce, cifrado = CHAVES[pacote[0]], pacote[1:13], pacote[13:]
    try:
        return AESGCM(chave).decrypt(nonce, cifrado, nome.encode())
    except InvalidTag:
        raise ArquivoRecusado("arquivo recusado") from None


def trocar_chave(nome, pacote):
    return guardar(nome, abrir(nome, pacote))


pacote = guardar("exame-71.txt", b"glicemia 92")
print(len(pacote), abrir("exame-71.txt", pacote))
`,
    tests: [
      {
        name: "o que entra é o que sai, inclusive arquivo vazio e nome com acento",
        expr: `[abrir("exame.txt", guardar("exame.txt", b"glicemia 92")), abrir("vazio", guardar("vazio", b"")), abrir("laudo da Inês.pdf", guardar("laudo da Inês.pdf", b"ok"))]`,
        expect: "[b'glicemia 92', b'', b'ok']",
      },
      {
        name: "o pacote começa pelo número da chave e tem 29 bytes a mais que o dado",
        hint: "`bytes([ATUAL]) + nonce + cifrado`. O cifrado já traz os 16 bytes do selo.",
        expr: `(lambda p: (p[0], len(p)))(guardar("a.txt", b"0123456789"))`,
        expect: "(2, 39)",
      },
      {
        name: "guardar duas vezes o mesmo arquivo dá pacotes diferentes",
        hint: "O nonce precisa ser sorteado dentro de `guardar`.",
        expr: `(lambda a, b: a != b and a[1:13] != b[1:13])(guardar("a.txt", b"igual"), guardar("a.txt", b"igual"))`,
        expect: "True",
      },
      {
        name: "o nonce vem do gerador do sistema",
        hint: "`os.urandom(12)` ou `secrets.token_bytes(12)`. O módulo `random` é previsível, e um contador em memória volta ao zero quando o programa reinicia.",
        expr: `_bytes_do_sistema(lambda: guardar("a.txt", b"igual")) >= 12`,
        expect: "True",
      },
      {
        name: "o nome do arquivo está protegido pelo selo",
        hint: "Passe `nome.encode()` como terceiro argumento, em `encrypt` e em `decrypt`.",
        expr: `_erro(lambda: abrir("exame-72.txt", guardar("exame-71.txt", b"glicemia 92")))`,
        expect: "'ArquivoRecusado: arquivo recusado'",
      },
      {
        name: "abre pacote feito por outro programa com o mesmo formato",
        hint: "Primeiro byte, depois 12 de nonce, depois o resto. O nome entra em UTF-8.",
        expr: `[abrir("velho.txt", _feito_com(1, "velho.txt", b"de 2024")), abrir("novo.txt", _feito_com(2, "novo.txt", b"de 2026"))]`,
        expect: "[b'de 2024', b'de 2026']",
      },
      {
        name: "trocar um byte em qualquer posição faz a leitura falhar, com a mesma mensagem",
        hint: "Trocar o primeiro byte aponta para uma chave que não existe, e isso também é recusa. `InvalidTag` não pode escapar.",
        expr: `(lambda p: {_erro(lambda: abrir("a.txt", _um_byte_trocado(p, i))) for i in range(len(p))})(guardar("a.txt", b"abc"))`,
        expect: "{'ArquivoRecusado: arquivo recusado'}",
      },
      {
        name: "pacote curto ou vazio é recusado do mesmo jeito",
        hint: "Confira o tamanho antes de ler `pacote[0]`.",
        expr: `{_erro(lambda: abrir("a.txt", p)) for p in (b"", b"\\x02", bytes([2]) + bytes(11), bytes([2]) + bytes(27), bytes([1]) + bytes(40), bytes([99]) + bytes(40))}`,
        expect: "{'ArquivoRecusado: arquivo recusado'}",
      },
      {
        name: "trocar de chave muda o número e o nonce, e mantém o conteúdo",
        hint: "Abra com a chave antiga e guarde de novo. As duas funções que você já escreveu bastam.",
        expr: `(lambda v: (lambda n: (n[0], abrir("velho.txt", n), n[1:13] != v[1:13]))(trocar_chave("velho.txt", v)))(_feito_com(1, "velho.txt", b"de 2024"))`,
        expect: "(2, b'de 2024', True)",
      },
      {
        name: "trocar a chave de um pacote alterado é recusado",
        hint: "Se `trocar_chave` não conferir o selo antigo, ela carimba como bom um arquivo adulterado.",
        expr: `_erro(lambda: trocar_chave("velho.txt", _um_byte_trocado(_feito_com(1, "velho.txt", b"de 2024"), 20)))`,
        expect: "'ArquivoRecusado: arquivo recusado'",
      },
    ],
    hints: [
      "Comece por `guardar`: sorteie o nonce, passe o nome como dado associado e monte o pacote na ordem do desenho.",
      "Em `abrir`, valide tamanho e número da chave antes de fatiar. O pacote mínimo tem 1 + 12 + 16 bytes.",
      "`trocar_chave` cabe em uma linha com as outras duas. Se `abrir` recusar, o erro sobe sozinho.",
    ],
    explain:
      "O nome dentro do selo impede uma troca que a cifra sozinha não veria: o exame de um paciente no lugar do exame de outro. A mensagem única evita ajudar quem testa pacotes. Leve para a sua máquina com `pip install cryptography`: o código é o mesmo, só `carregar_chaves` muda. Falta ao cofre o que ele nem tenta proteger: o nome e o tamanho dos arquivos continuam visíveis, e quem controla o computador com a chave na memória lê tudo.",
  },
  recap: [
    "Pergunte quem consegue desfazer. Base64 qualquer um, hash ninguém, cifra só quem tem a chave.",
    "Senha vai para função lenta com sal próprio, e o registro guarda algoritmo e custo para você poder subir depois.",
    "Cifre com modo autenticado. Nonce novo a cada mensagem: repetido com a mesma chave, ele revela o texto e abre caminho para forjar o selo.",
    "Certificado se confere em três pontos: emissor, nome e validade. Desligar a conferência cifra a conversa com qualquer um.",
    "O dado cifrado diz com qual chave foi feito. Chave que passou pelo Git se troca, não se apaga.",
  ],
};
