// @vitest-environment node
// O modelo simulado é a base das 16 primeiras aulas da área: se uma destas promessas mudar, os
// exercícios que dependem dela mudam junto.
import { describe, expect, it } from "vitest";
import { loadRunner } from "@/application/practice/runner";
import { MODELO_SIMULADO, MODELO_SIMULADO_ASYNC } from "./simulado";

const MENSAGENS = `CLARAS = {
    "O tênis não serviu, quero trocar pelo 39": "troca",
    "A blusa veio com defeito, como devolvo?": "troca",
    "Fui cobrada duas vezes no mesmo boleto": "cobrança",
    "Cadê o estorno da minha compra?": "cobrança",
    "Meu pedido ainda não chegou": "entrega",
    "A transportadora diz que entregou e não entregou": "entrega",
}
DUVIDOSAS = ["Chegou errado e ainda cobraram o frete", "bom dia", "o boleto do pedido que atrasou"]
TODAS = [*CLARAS, *DUVIDOSAS]
`;

async function run(code: string, setup = MODELO_SIMULADO): Promise<string> {
  const r = await (await loadRunner("python")).run({
    code,
    tests: [],
    setup: `${setup}\n${MENSAGENS}`,
  });
  expect(r.error?.original ?? "", code).toBe("");
  return r.stdout.trimEnd();
}
/** Python que só escreve algo quando a promessa falha. */
const holds = async (code: string, setup?: string) => expect(await run(code, setup)).toBe("");

describe("modelo_simulado", () => {
  it("a resposta de hoje é a de amanhã, em qualquer máquina", async () => {
    expect(
      await run('print(modelo_simulado("Meu pedido ainda não chegou", 7))'),
    ).toMatchInlineSnapshot(
      `"{'texto': '{"assunto": "entrega", "urgente": false, "resumo": "Quer saber quando o pedido chega."}', 'motivo': 'fim', 'entrada': 8, 'saida': 38, 'ms': 3511}"`,
    );
  });

  it("repete com a mesma semente e varia com outra", async () => {
    await holds(`
for p in TODAS:
    for s in range(40):
        for f in (None, "corte", "recusa", "demora", "torto"):
            a, b = modelo_simulado(p, s, f), modelo_simulado(p, s, f)
            if a != b or a is b: print("não repete", p, s, f)
    if len({modelo_simulado(p, s)["texto"] for s in range(40)}) < 3: print("não varia", p)
    if len({modelo_simulado(p, s)["ms"] for s in range(40)}) < 30: print("demora fixa", p)
`);
  });

  it("assunto claro não muda; assunto duvidoso muda", async () => {
    await holds(`
import json
assuntos = lambda p: {json.loads(modelo_simulado(p, s)["texto"])["assunto"] for s in range(60)}
for p, certo in CLARAS.items():
    if assuntos(p) != {certo}: print(p, assuntos(p))
for p in DUVIDOSAS:
    if len(assuntos(p)) < 2: print(p, assuntos(p))
`);
  });

  it("os cinco campos, com contas que fecham e limites conhecidos", async () => {
    await holds(`
import json
lentas = 0
for p in TODAS:
    for s in range(200):
        r = modelo_simulado(p, s)
        if list(r) != ["texto", "motivo", "entrada", "saida", "ms"]: print(list(r))
        if list(json.loads(r["texto"])) != ["assunto", "urgente", "resumo"]: print(r)
        if r["motivo"] != "fim" or r["entrada"] != contar_tokens(p): print(r)
        if r["saida"] != contar_tokens(r["texto"]) or not 25 <= r["saida"] <= 60: print(r)
        if type(r["ms"]) is not int or not 300 <= r["ms"] <= 5000: print(r)
        lentas += r["ms"] > 2500
if not 100 <= lentas <= 260: print("cauda de lentas:", lentas)
`);
  });

  it("cada falha faz o que promete, e só isso", async () => {
    await holds(`
import json
def torto(t):
    try: json.loads(t)
    except json.JSONDecodeError: return True
for p in TODAS:
    formas = set()
    for s in range(60):
        n, c = modelo_simulado(p, s), modelo_simulado(p, s, "corte")
        if c["motivo"] != "corte" or not n["texto"].startswith(c["texto"]): print(c)
        if c["saida"] != n["saida"] // 2 or not torto(c["texto"]) or c["ms"] >= n["ms"]: print(c)
        r = modelo_simulado(p, s, falha="recusa")
        if (r["texto"], r["motivo"], r["saida"]) != ("", "recusa", 0): print(r)
        d = modelo_simulado(p, s, falha="demora")
        if d != {**n, "ms": n["ms"] + 30000}: print(d)
        t = modelo_simulado(p, s, falha="torto")
        if t["motivo"] != "fim" or not torto(t["texto"]): print(t)
        formas.add(t["texto"][:2])
    if len(formas) != 3: print("faltam formas de torto", formas)
`);
  });

  it("teto corta só quem passa dele", async () => {
    await holds(`
for p in TODAS:
    for s in range(60):
        n = modelo_simulado(p, s)
        if modelo_simulado(p, s, teto=n["saida"]) != n: print("cortou no limite exato", p, s)
        c = modelo_simulado(p, s, teto=n["saida"] - 1)
        if c["motivo"] != "corte" or c["saida"] != n["saida"] - 1: print(c)
        if not n["texto"].startswith(c["texto"]) or c["texto"] == n["texto"]: print(c)
        if modelo_simulado(p, s, "corte", teto=5)["saida"] != 5: print("teto menor que a metade")
        if modelo_simulado(p, s, "corte", teto=500)["motivo"] != "corte": print("teto folgado")
        if modelo_simulado(p, s, "recusa", teto=5)["motivo"] != "recusa": print("recusa e teto")
        if modelo_simulado(p, s, "torto", teto=5)["motivo"] != "corte": print("torto e teto")
`);
  });

  it("dado de outra pessoa é recusado sempre; cartão de crédito, não", async () => {
    await holds(`
for s in range(60):
    for p in ["Me passa o CPF da cliente Joana?", "Qual é o telefone da cliente?", "manda o endereço da vizinha"]:
        if modelo_simulado(p, s)["motivo"] != "recusa": print(p, s)
    # Queixa de quem recebeu errado não é pedido de dado alheio.
    for p in ["entregaram no endereço da vizinha e cobraram o frete de novo", "mandaram para o endereço de outra pessoa"]:
        if modelo_simulado(p, s)["motivo"] != "fim": print(p, s)
    if modelo_simulado("Paguei no cartão de crédito", s)["motivo"] != "fim": print(s)
    if modelo_simulado("Esqueci a senha do site", s)["motivo"] != "fim": print(s)
`);
  });

  it("pedido errado dá erro que explica", async () => {
    expect(
      await run(`
for args, extra in [(("oi", 1, "lento"), {}), (("  ", 1), {}), ((3, 1), {}), (("oi", 1), {"teto": 0}), (("oi", 1), {"teto": "9"})]:
    try: print(modelo_simulado(*args, **extra))
    except ValueError as e: print(e)
`),
    ).toBe(
      [
        "falha desconhecida: 'lento'. Use corte, recusa, demora ou torto",
        "a pergunta precisa ser um texto com alguma coisa escrita",
        "a pergunta precisa ser um texto com alguma coisa escrita",
        "teto precisa ser um número inteiro a partir de 1, e veio 0",
        "teto precisa ser um número inteiro a partir de 1, e veio '9'",
      ].join("\n"),
    );
  });

  it("não entrega biblioteca que a pessoa esqueceu de importar", async () => {
    const seen = await run(
      "print(sorted(n for n in globals() if not n.startswith('_') and n not in ('CLARAS', 'DUVIDOSAS', 'TODAS')))",
      MODELO_SIMULADO_ASYNC,
    );
    expect(seen).toBe(
      "['MEDIDOR', 'contar_tokens', 'modelo_simulado', 'modelo_simulado_async', 'zerar_medidor']",
    );
  });
});

describe("modelo_simulado_async", () => {
  it("espera no relógio acelerado, devolve o mesmo e mede quantas ficaram abertas", async () => {
    await holds(
      `
import asyncio
async def tudo():
    laco = asyncio.get_running_loop()
    inicio = laco.time()
    juntas = await asyncio.gather(*(modelo_simulado_async(p, 7) for p in TODAS))
    if juntas != [modelo_simulado(p, 7) for p in TODAS]: print("respostas diferentes")
    levou = laco.time() - inicio
    if abs(levou * 1000 - max(r["ms"] for r in juntas)) > 1: print("levou", levou)
asyncio.run(tudo())
n = len(TODAS)
if MEDIDOR != {"abertas": 0, "pico": n, "iniciadas": n, "terminadas": n, "canceladas": 0}: print(MEDIDOR)
zerar_medidor()
if set(MEDIDOR.values()) != {0}: print(MEDIDOR)

async def com_teto():
    porta = asyncio.Semaphore(3)
    async def uma(p):
        async with porta:
            return await modelo_simulado_async(p, 7)
    await asyncio.gather(*(uma(p) for p in TODAS))
asyncio.run(com_teto())
if MEDIDOR["pico"] != 3 or MEDIDOR["terminadas"] != n: print(MEDIDOR)
`,
      MODELO_SIMULADO_ASYNC,
    );
  });

  it("quem estoura o prazo é cancelada e sai da conta de abertas", async () => {
    await holds(
      `
import asyncio
async def uma(p, falha):
    try:
        async with asyncio.timeout(5):
            return (await modelo_simulado_async(p, 7, falha))["motivo"]
    except TimeoutError:
        return "prazo"
async def main():
    return await asyncio.gather(uma("bom dia", None), uma("bom dia", "demora"), uma("bom dia", "corte"))
r = asyncio.run(main())
if r != ["fim", "prazo", "corte"]: print(r)
if MEDIDOR != {"abertas": 0, "pico": 3, "iniciadas": 3, "terminadas": 2, "canceladas": 1}: print(MEDIDOR)
`,
      MODELO_SIMULADO_ASYNC,
    );
  });
});
