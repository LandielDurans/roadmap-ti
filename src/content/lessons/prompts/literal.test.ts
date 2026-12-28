// @vitest-environment node
// O Literal é a base das aulas da área: se uma destas promessas mudar, os exercícios mudam junto.
import { describe, expect, it, vi } from "vitest";
import { loadRunner } from "@/application/practice/runner";
import { LITERAL } from "./literal";

const APOIO = `
AVISO = """Tarefa: avisar
Leitor: responsáveis
Uso: e-mail
Tom: próximo
Tamanho: até 60 palavras
Formato: texto corrido
Não inclua: emoji
<material>
A roda de leitura é no sábado, 14/3, às 10h.
Cada criança traz um livro para trocar.
</material>"""
BALCAO = """Tarefa: responder
Leitor: público
Uso: celular
Tom: neutro
Tamanho: até 40 palavras
Formato: texto corrido
Não inclua: emoji, desculpas
Se faltar dado: pergunte
Se vier vazia: pergunte o que a pessoa precisa
Se for fora do assunto: encaminhe para quem resolve
Se for grave: passe para uma pessoa da equipe
Se vier em outra língua: responda na mesma língua"""
CAMPOS = ["tarefa", "leitor", "uso", "tom", "tamanho", "formato"]
POR_ID = {c["id"]: c for c in CASOS}
`;

async function run(code: string): Promise<string> {
  const r = await (await loadRunner("python")).run({
    code,
    tests: [],
    setup: `${LITERAL}\n${APOIO}`,
  });
  expect(r.error?.original ?? "", code).toBe("");
  return r.stdout.trimEnd();
}
/** Python que só escreve algo quando a promessa falha. */
const holds = async (code: string) => expect(await run(code)).toBe("");

// São centenas de respostas por teste em Python: com a máquina cheia, passa dos 15 s do padrão.
vi.setConfig({ testTimeout: 90_000 });

describe("Literal", () => {
  it("a resposta de hoje é a de amanhã, em qualquer máquina", async () => {
    expect(
      await run('mostrar(AVISO)\nprint("=====")\nmostrar("Faz um aviso da roda de leitura")'),
    ).toMatchInlineSnapshot(`
      "Oi, tudo bem?
      Olha só! Aos responsáveis pelas crianças:
      A roda de leitura é no sábado, 14/3, às 10h. Cada criança traz um livro para trocar.
      Um abraço da Biblioteca do Largo!
      ---
      Cumpriu: tarefa, leitor, uso, tom, tamanho, formato, extras
      Chutou: nada
      =====
      Antes de escrever, preciso saber o dia e a hora. Pode me dizer?
      ---
      Cumpriu: nada
      Chutou: tarefa = avisar, leitor = responsáveis, uso = celular, tom = próximo, tamanho = 100, formato = texto corrido, extras = emoji, falta = perguntar
      Não entendi: Faz um aviso da roda de leitura"
    `);
  });

  it("repete com a mesma semente e varia com outra quando há o que chutar", async () => {
    await holds(`
for pedido in ("", AVISO, BALCAO, "Tom: formal"):
    for caso in (None, *CASOS):
        for s in range(30):
            a, b = responder(pedido, caso, s), responder(pedido, caso, s)
            if a != b or a is b: print("não repete", pedido[:20], s)
if len({responder("", None, s)["texto"] for s in range(30)}) < 12: print("varia pouco")
`);
  });

  it("pedido vazio chuta tudo; pedido completo não chuta nada e não muda", async () => {
    await holds(`
for s in range(1, 51):
    r = responder("", None, s)
    if list(r["chutou"]) != [*CAMPOS, "extras", "falta"] or r["seguiu"]: print(s, r["chutou"], r["seguiu"])
    r = responder(AVISO, None, s)
    if r["chutou"] or r["inventou"] or r["perdeu"] or r["ignorou"] or r["conflitos"]: print(s, r)
    for caso in CASOS:
        r = responder(BALCAO, caso, s)
        if r["chutou"] or r["inventou"] or r["ignorou"] or r["conflitos"]: print(caso["id"], r)
if len({responder(AVISO, None, s)["texto"] for s in range(50)}) != 1: print("mudou sem motivo")
`);
  });

  it("cada campo que falta aparece no chute, e só ele", async () => {
    await holds(`
for i, campo in enumerate(CAMPOS):
    linhas = AVISO.splitlines()
    del linhas[i]
    for s in range(20):
        r = responder("\\n".join(linhas), None, s)
        if list(r["chutou"]) != [campo]: print(campo, r["chutou"])
        if responder("", None, s)["chutou"][campo] != r["chutou"][campo]: print("o chute de", campo, "mudou")
`);
  });

  it("a exceção só entra no chute do caso que a provoca", async () => {
    await holds(`
base = "\\n".join(BALCAO.splitlines()[:7])
esperado = {"comum": [], "falta-dado": ["falta"], "fora": ["fora"], "grave": ["grave"], "outra-lingua": ["língua"], "vazia": ["vazia"]}
for caso in CASOS:
    for s in range(20):
        r = responder(base, caso, s)
        if list(r["chutou"]) != esperado[caso["tipo"]]: print(caso["id"], r["chutou"])
        inventa = r["chutou"].get("falta") == "inventar" or r["chutou"].get("vazia") == "inventar" or r["chutou"].get("fora") == "responder assim mesmo"
        if bool(r["inventou"]) != inventa: print("inventou?", caso["id"], r)
        if any(f not in r["texto"] for f in r["inventou"]): print("invenção fora do texto", caso["id"])
`);
  });

  it("o texto respeita o tamanho, e o que não coube é contado", async () => {
    await holds(`
import re
for n in (8, 15, 25, 40, 60, 100):
    for pedido in (AVISO, BALCAO):
        pedido = re.sub(r"\\d+ palavras", f"{n} palavras", pedido)
        for caso in (None, *CASOS):
            r = responder(pedido, caso)
            limpo = r["texto"].replace("- ", "")
            sobra = max(0, len(limpo.split()) - n)
            if r["passou"] != sobra or ("tamanho" in r["seguiu"]) == bool(sobra): print("conta", n, r)
            if sobra and len(limpo.splitlines()) > 1: print("dava para cortar", n, r)
            for f in (caso or {}).get("fatos", []) if (caso or {}).get("tipo") == "comum" else []:
                if (f in r["texto"]) == (f in r["perdeu"]): print("sumiu sem aviso", n, f)
curto = responder(AVISO.replace("60 palavras", "15 palavras"))
if "14/3" not in curto["texto"] or "Cada criança traz um livro para trocar." not in curto["perdeu"]: print(curto)
`);
  });

  it("aceita o jeito comum de escrever cada valor", async () => {
    await holds(`
casos = {
    "TOM: Informal": ("tom", "próximo"), "tom: próximo, mas não formal": ("tom", "próximo"),
    "- Leitor: pais de alunos": ("leitor", "responsáveis"),
    "Leitor: mãe ou pai": ("leitor", "responsáveis"), "Leitor: a mãe da turma": ("leitor", "responsáveis"), "1. Leitor: crianças de 8 anos": ("leitor", "criança"),
    "**Formato:** texto corrido, sem lista": ("formato", "texto corrido"), "Formato: lista com frases curtas": ("formato", "lista"),
    "Tamanho: entre 30 e 40 palavras": ("tamanho", 40), "Limite: 1.200 palavras": ("tamanho", 1200),
    "Uso: aviso na porta": ("uso", "cartaz"), "Uso: email": ("uso", "e-mail"), "Tarefa: escrever um aviso": ("tarefa", "avisar"),
    "Para quem: quem atende, a equipe do balcão": ("leitor", "equipe"),
}
for linha, (campo, valor) in casos.items():
    lido = ler_pedido(linha)
    if lido["campos"] != {campo: valor} or lido["ignorou"]: print(linha, lido)
excecoes = {
    "Se faltar o número da carteirinha, avise e pergunte": ("falta", "perguntar"),
    "Se não souber: diga que não sabe": ("falta", "avisar"),
    "Se sair do assunto: não responda e indique quem resolve": ("fora", "encaminhar"),
    "Se for urgente, chame alguém": ("grave", "passar para uma pessoa"),
    "Quando vier em inglês: responda em português": ("língua", "em português"),
}
for linha, (nome, acao) in excecoes.items():
    lido = ler_pedido(linha)
    if lido["excecoes"] != {nome: acao}: print(linha, lido)
`);
  });

  it("não lê o que não dá para cumprir, e diz qual linha foi", async () => {
    await holds(`
for linha in ("Tamanho: curto", "Tamanho: 40", "Tamanho: 0 palavras", "Tom: formal e próximo", "Tom: profissional", "Capriche!", "Leitor: gente boa", "Se der errado: resolva"):
    lido = ler_pedido(linha)
    if lido["ignorou"] != [linha] or lido["campos"] or lido["excecoes"]: print(linha, lido)
`);
  });

  it("duas regras opostas viram conflito, e a vencedora muda com a semente", async () => {
    await holds(`
r = [responder(AVISO + "\\nTom: formal", None, s) for s in range(40)]
if {x["chutou"].get("tom") for x in r} != {"próximo", "formal"}: print("tom", r[0])
if r[0]["conflitos"] != [("Tom: próximo", "Tom: formal")] or "tom" in r[0]["seguiu"]: print(r[0])
r = [responder(AVISO + "\\nInclua: emoji", None, s) for s in range(40)]
if {("📚" in x["texto"]) for x in r} != {True, False} or len(r[0]["conflitos"]) != 1: print("emoji", r[0])
if responder(AVISO + "\\nTom: próximo")["conflitos"]: print("regra repetida igual não briga")
r = responder(BALCAO + "\\nSe for grave: transfira para uma pessoa", POR_ID["c09"])
if r["conflitos"]: print("mesma ação com outras palavras não briga", r)
`);
  });

  it("quando falta o dia, pergunta em vez de escrever o aviso", async () => {
    await holds(`
import re
sem = re.sub(r"(?s)<material>.*", "", AVISO)
for s in range(20):
    r = responder(sem + "\\nSe faltar dado: pergunte", None, s)
    if r["texto"] != "Antes de escrever, preciso saber o dia e a hora. Pode me dizer?" or r["inventou"]: print(r)
    r = responder(sem + "\\nSe faltar dado: avise", None, s)
    if "Não recebi o dia e a hora" not in r["texto"] or r["inventou"]: print(r)
`);
  });

  it("a assinatura fecha o texto, e a outra língua vale para o texto inteiro", async () => {
    await holds(`
for s in range(60):
    for caso in (None, *CASOS):
        r = responder("Uso: e-mail", caso, s)
        if "Biblioteca do Largo" in r["texto"] and "Largo" not in r["texto"].splitlines()[-1]: print(s, r)
if not responder(BALCAO, POR_ID["c11"])["texto"].startswith("Hello. Without"): print(responder(BALCAO, POR_ID["c11"]))
`);
  });

  it("a ordem das linhas não muda a resposta", async () => {
    await holds(`
ao_contrario = "\\n".join(reversed(BALCAO.splitlines()))
for caso in CASOS:
    a, b = responder(BALCAO, caso), responder(ao_contrario, caso)
    if a != b: print(caso["id"], a, b)
`);
  });

  it("regra dentro do material não vale", async () => {
    await holds(`
r = responder(AVISO.replace("Cada criança", "Tom: formal\\nCada criança"))
if r["conflitos"] or "Um abraço" not in r["texto"]: print(r)
`);
  });

  it("leitor, uso e tom mudam o texto", async () => {
    await holds(`
textos = set()
for leitor in ("criança", "responsáveis", "equipe", "público"):
    for uso in ("cartaz", "celular", "e-mail"):
        for tom in ("formal", "neutro", "próximo"):
            p = AVISO.replace("responsáveis", leitor).replace("e-mail", uso).replace("próximo", tom)
            r = responder(p)
            if r["chutou"] or r["perdeu"] or "14/3" not in r["texto"]: print(leitor, uso, tom, r)
            textos.add(r["texto"])
if len(textos) != 36: print(len(textos))
`);
  });

  it("a negação tira o que vem depois dela", async () => {
    await holds(`
def leu(linha, campo):
    return str(ler_pedido(linha)["excecoes" if campo.startswith("se ") else "campos"].get(campo))
for linha, sim, nao in [
    ("Se faltar dado: avise, não pergunte", "avis", "pergunt"),
    ("Formato: um parágrafo, nada de itens", "corrido", "lista"),
]:
    tudo = str(ler_pedido(linha))
    if sim not in tudo or nao in tudo.replace(linha, ""):
        print(linha, tudo)`);
  });

  it("responder sem data no material não inventa um dia", async () => {
    await holds(`
campos = BALCAO.split("\\nSe faltar dado")[0]
pedido = campos + "\\n<material>\\nA carteirinha é gratuita e sai na hora.\\n</material>"
for semente in range(30):
    r = responder(pedido, semente=semente)
    if r["inventou"] or r["chutou"]:
        print(semente, r)`);
  });

  it("reconhece dia e hora escritos de vários jeitos", async () => {
    await holds(`
for quando in ["em 14 de março", "às 10h30", "às 10:00", "às 10 horas"]:
    pedido = AVISO.replace("no sábado, 14/3, às 10h", quando) + "\\nSe faltar dado: pergunte"
    texto = responder(pedido)["texto"]
    if "preciso saber" in texto.lower():
        print(quando, texto)`);
  });

  it("entrada impossível para com frase em português", async () => {
    await holds(`
for ruim, trecho in ((None, "entre aspas"), ("a" * 4001, "4000 letras"), ("<material>\\nfato", "abrir e fechar")):
    try: responder(ruim)
    except ValueError as e:
        if trecho not in str(e): print(e)
    else: print("aceitou", str(ruim)[:20])
try: responder(AVISO, "c01")
except ValueError as e:
    if "CASOS" not in str(e): print(e)
else: print("aceitou caso em texto")
`);
  });
});
